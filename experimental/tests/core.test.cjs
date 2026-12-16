const {test}=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const path=require('node:path');

const core=import('../core.mjs');
const bridge=import('../bridge.mjs');
const brief='Форма заявки: имя обязательно. При доставке показать адрес; при самовывозе скрыть адрес.';
function output(text=brief) {return {requirements:[{id:'r1',kind:'rule',text,sourceRefs:['brief']}],questions:[]};}
function client(server) {
  return (body={},options={})=>new Promise(resolve=>{
    const bytes=Buffer.from(options.rawBody??JSON.stringify(body));
    const request={url:options.url||'/prepare',method:options.method||'POST',headers:{host:options.host||'127.0.0.1:43128',origin:options.origin??'null',authorization:options.auth===false?'':'Bearer test-token'},async *[Symbol.asyncIterator](){yield bytes;}};
    const response={status:200,headers:{},setHeader(k,v){this.headers[k]=v;},writeHead(status,headers){this.status=status;Object.assign(this.headers,headers);},end(data){resolve({status:this.status,headers:this.headers,data:data?JSON.parse(data):null});}};
    server.emit('request',request,response);
  });
}

test('prepare explicitly loads only selected versioned skill and keeps data bounded',async()=>{
  const {prepare,loadSkill}=await core;
  const probe=prepare({stage:'E0'});
  assert.equal(probe.skill.name,'bridge-probe');
  assert.equal(probe.skill.version,'1.0.0');
  assert.equal(probe.skill.loadingMode,'explicit-prompt');
  assert.match(probe.skill.hash,/^[a-f0-9]{64}$/);
  assert.equal(probe.promptCharacters,probe.prompt.length);
  assert.doesNotMatch(probe.prompt,/Извлечение требований E2|План новой формы/);
  const req=prepare({stage:'E2',input:{text:brief}});
  assert.match(req.prompt,/Извлечение требований E2/);
  assert.match(req.prompt,/адрес/);
  assert.doesNotMatch(req.prompt,/Проверка канала E0|Сценарная карта/);
  for(const payload of [{stage:'E3'},{stage:['E0']},{stage:['E2'],input:{text:brief}},{stage:'__proto__'},{stage:'E2',input:{text:''}},{stage:'E2',input:{text:'x'.repeat(12001)}},{stage:'E2',input:{text:brief,history:'large'}},{stage:'E0',input:{text:'custom'}}])assert.throws(()=>prepare(payload));
  assert.throws(()=>loadSkill('../core.mjs'));
  assert.equal(prepare({stage:'E2',input:{text:'x'.repeat(12000)}}).promptCharacters<48000,true);
});

test('E2 supports two different domains and source provenance without requiring report fields',async()=>{
  const {evaluate}=await core;
  for(const text of [brief,'Выбор учебного курса: язык обучения; если онлайн, указать часовой пояс.']) {
    const result=evaluate({stage:'E2',input:{text},raw:JSON.stringify({result:JSON.stringify(output(text))})});
    assert.equal(result.validation.valid,true);
    assert.equal(result.validation.parsed.requirements[0].text,text);
    assert.deepEqual(result.validation.parsed.requirements[0].sourceRefs,['brief']);
  }
});

test('CLI envelopes, event streams and fenced JSON preserve raw answer; invalid output is diagnostic',async()=>{
  const {evaluate}=await core;
  for(const raw of [JSON.stringify({ok:true}),JSON.stringify({response:'{"ok":true}'}),JSON.stringify([{type:'result',result:'{"ok":true}'}]),JSON.stringify([{role:'assistant',content:[{type:'text',text:'```json\n{"ok":true}\n```'}]}]),'```json\n{"ok":true}\n```']){
    const result=evaluate({stage:'E0',raw});assert.equal(result.raw,raw);assert.equal(result.validation.valid,true);
  }
  for(const raw of ['not json',JSON.stringify({is_error:true,result:'{"ok":true}'}),JSON.stringify([{type:'tool',text:'no answer'}]),JSON.stringify({ok:false}),JSON.stringify({ok:true,other:'field'})]) {
    const result=evaluate({stage:'E0',raw});assert.equal(result.validation.valid,false);assert.equal(result.raw,raw);assert.equal(result.validation.errors.length>0,true);
  }
  assert.throws(()=>evaluate({stage:'E0',raw:'x'.repeat(512*1024+1)}),/512/);
});

test('requirements validator rejects malformed ids, refs, kinds, questions, unknowns and unexplained emptiness',async()=>{
  const {evaluate}=await core;
  const invalid=[
    {requirements:[],questions:[]},
    {requirements:[output().requirements[0],output().requirements[0]],questions:[]},
    {requirements:[{...output().requirements[0],sourceRefs:['forged']}],questions:[]},
    {requirements:[{...output().requirements[0],kind:'guessed'}],questions:[]},
    {requirements:[{...output().requirements[0],id:5}],questions:[]},
    {requirements:[{...output().requirements[0],text:''}],questions:[]},
    {requirements:[{...output().requirements[0],required:true}],questions:[]},
    {...output(),questions:['']},{...output(),questions:[{}]},{...output(),extra:true},
    {requirements:[],questions:[],noRequirementsReason:''}
  ];
  for(const value of invalid)assert.equal(evaluate({stage:'E2',input:{text:brief},raw:JSON.stringify(value)}).validation.valid,false,JSON.stringify(value));
  const empty={requirements:[],questions:[],noRequirementsReason:'Исходный текст содержит только приветствие.'};
  assert.equal(evaluate({stage:'E2',input:{text:'Здравствуйте'},raw:JSON.stringify(empty)}).validation.valid,true);
});

test('server health, preparation and replay never call CLI; run sends exact prepared prompt',async()=>{
  const {createBridgeServer}=await bridge;
  const prompts=[];
  const call=client(createBridgeServer('test-token',{runner:async prompt=>{prompts.push(prompt);return JSON.stringify({result:'{"ok":true}'});}}));
  assert.equal((await call({},{url:'/health'})).data.ok,true);
  const prepared=await call({stage:'E0'});
  assert.equal(prepared.status,200);
  const replay=await call({stage:'E0',raw:'{"ok":true}'},{url:'/replay'});
  assert.equal(replay.data.validation.valid,true);assert.equal(replay.data.metrics.cliCalled,false);
  assert.equal(prompts.length,0);
  const run=await call({stage:'E0'},{url:'/run'});
  assert.equal(run.status,200);assert.equal(run.data.validation.valid,true);
  assert.equal(prompts.length,1);assert.equal(prompts[0],prepared.data.prompt);
  assert.deepEqual(run.data.skill,prepared.data.skill);
  assert.equal(run.data.metrics.cliCalled,true);
  assert.equal(JSON.stringify(run.data).includes('test-token'),false);
});

test('server retains malformed model output for replay and does not auto-correct',async()=>{
  const {createBridgeServer}=await bridge;let count=0;
  const call=client(createBridgeServer('test-token',{runner:async()=>{count++;return 'broken model output';}}));
  const response=await call({stage:'E2',input:{text:brief}},{url:'/run'});
  assert.equal(response.status,200);assert.equal(response.data.raw,'broken model output');
  assert.equal(response.data.validation.valid,false);assert.equal(response.data.skill.name,'extract-requirements');
  const replay=await call({stage:'E2',input:{text:brief},raw:response.data.raw},{url:'/replay'});
  assert.deepEqual(replay.data.validation,response.data.validation);assert.equal(count,1);
});

test('HTTP auth, origin, methods, body budgets and stage allowlist reject before CLI',async()=>{
  const {createBridgeServer}=await bridge;let calls=0;
  const call=client(createBridgeServer('test-token',{runner:async()=>{calls++;return '{"ok":true}';}}));
  assert.equal((await call({},{auth:false,url:'/health'})).status,401);
  assert.equal((await call({},{origin:'https://evil.example'})).status,403);
  assert.equal((await call({},{host:'evil:43128'})).status,403);
  assert.equal((await call({},{method:'GET'})).status,401);
  assert.equal((await call({},{url:'/plan'})).status,404);
  assert.equal((await call({},{rawBody:'{broken'})).status,400);
  assert.equal((await call({},{rawBody:'[]'})).status,400);
  assert.equal((await call({},{rawBody:'x'.repeat(1024*1024+1)})).status,413);
  for(const stage of ['E1','E4','E5','E6','E7'])assert.equal((await call({stage},{url:'/run'})).status,400);
  const options=await call({},{method:'OPTIONS',auth:false});assert.equal(options.status,204);assert.equal(options.headers['Access-Control-Allow-Private-Network'],'true');
  assert.equal(calls,0);
});

test('run is single-flight, health remains available and failure releases lock',async()=>{
  const {createBridgeServer}=await bridge;let release,calls=0;
  const call=client(createBridgeServer('test-token',{runner:()=>{calls++;return new Promise(resolve=>{release=resolve;});}}));
  const first=call({stage:'E0'},{url:'/run'});
  // Await a non-CLI request to allow the earlier async request body to finish.
  await call({},{url:'/health'});
  assert.equal((await call({},{url:'/health'})).data.running,true);
  assert.equal((await call({stage:'E0'},{url:'/run'})).status,409);
  release('{"ok":true}');assert.equal((await first).data.validation.valid,true);assert.equal(calls,1);
  assert.equal((await call({},{url:'/health'})).data.running,false);
  let rejectCalls=0;
  const failing=client(createBridgeServer('test-token',{runner:async()=>{rejectCalls++;throw new Error('SECRET CLI DETAILS');}}));
  for(let i=0;i<2;i++){
    const error=await failing({stage:'E0'},{url:'/run'});assert.equal(error.status,502);assert.equal(error.data.promptCharacters>0,true);assert.equal(JSON.stringify(error.data).includes('SECRET'),false);
  }
  assert.equal(rejectCalls,2);
});

test('E6 and E7 skills are concise versioned assets available to the runtime loader',async()=>{
  const {loadSkill}=await core;
  for(const name of ['revise-form','plan-userflow']) {
    const source=fs.readFileSync(path.join(__dirname,'..','skills',name,'SKILL.md'),'utf8');
    assert.match(source,new RegExp('name: '+name));assert.match(source,/version: 1\.[13]\.0/);assert.match(source,/disable-model-invocation: true/);
    assert.equal(source.split('\n').length<500,true);assert.equal(loadSkill(name).version,name==='plan-userflow'?'1.3.0':'1.1.0');
  }
});

test('evaluation retains prepared prompt and skill snapshot rather than reading current skill',async()=>{
  const {evaluatePrepared,evaluate,prepare}=await core;
  const original=prepare({stage:'E0'});
  const snapshot={...original,skill:{...original.skill,version:'0.0.1',hash:'snapshot-hash'},prompt:'ACTUALLY SENT SNAPSHOT',promptCharacters:22};
  const answer=evaluatePrepared(snapshot,'{"ok":true}');
  assert.equal(answer.validation.valid,true);
  assert.equal(answer.prompt,'ACTUALLY SENT SNAPSHOT');
  assert.equal(answer.skill.hash,'snapshot-hash');
  assert.equal(answer.skill.version,'0.0.1');
  assert.equal(answer.contextSource,'request-snapshot');
  const replay=evaluate({stage:'E0',raw:'{"ok":true}'});
  assert.equal(replay.contextSource,'current-skill');
  assert.notEqual(replay.skill.hash,snapshot.skill.hash);
});

test('oversized skill bodies and extra top-level input are rejected explicitly',async()=>{
  const {parseSkill,prepare,evaluate}=await core;
  const skill='---\nname: test\ndescription: Tests explicit limits\nversion: 1.0.0\n---\n';
  assert.equal(parseSkill(skill+'x'.repeat(12000),'test').body.length,12000);
  assert.throws(()=>parseSkill(skill+'x'.repeat(12001),'test'),/12000/);
  for(const key of ['prompt','skill','command','path','raw'])assert.throws(()=>prepare({stage:'E0',[key]:'ignored'}),/Неизвестные/);
  assert.throws(()=>evaluate({stage:'E0',raw:'{"ok":true}',prompt:'ignored'}),/Неизвестные/);
});

test('HTTP rejects raw outside replay and arbitrary instructions before runner',async()=>{
  const {createBridgeServer}=await bridge;let count=0;
  const call=client(createBridgeServer('test-token',{runner:async()=>{count++;return '{"ok":true}';}}));
  for(const url of ['/run','/prepare'])for(const key of ['raw','prompt','path','skill','command'])assert.equal((await call({stage:'E0',[key]:'unexpected'},{url})).status,400);
  assert.equal((await call({stage:'E0',raw:'{"ok":true}',path:'/tmp/test'},{url:'/replay'})).status,400);
  assert.equal((await call({prompt:'unexpected'},{url:'/health'})).status,400);
  assert.equal(count,0);
});

test('CLI failure preserves bounded partial stdout but never treats it as successful',async()=>{
  const {createBridgeServer}=await bridge;
  const call=client(createBridgeServer('test-token',{runner:async()=>{const error=new Error('hidden stderr');error.raw='{"ok":true}';throw error;}}));
  const response=await call({stage:'E0'},{url:'/run'});
  assert.equal(response.status,502);assert.equal(response.data.raw,'{"ok":true}');
  assert.equal(response.data.validation.valid,false);assert.equal(response.data.contextSource,'request-snapshot');
  assert.equal(JSON.stringify(response.data).includes('hidden stderr'),false);
});

test('replay accepts boundary raw with JSON escaping while preserving the raw and ordinary route budgets',async()=>{
  const {limits}=await core;const {createBridgeServer}=await bridge;
  let count=0;
  const call=client(createBridgeServer('test-token',{runner:async()=>{count++;return '{"ok":true}';}}));
  const raw='{"ok":true}'+'\n'.repeat(limits.raw-Buffer.byteLength('{"ok":true}'));
  assert.equal(Buffer.byteLength(raw),limits.raw);
  const body={stage:'E0',input:{},raw};
  assert.equal(Buffer.byteLength(JSON.stringify(body))>limits.body,true);
  const replay=await call(body,{url:'/replay'});
  assert.equal(replay.status,200);assert.equal(replay.data.validation.valid,true);assert.equal(replay.data.raw,raw);
  assert.equal((await call(body,{url:'/run'})).status,413);
  assert.equal((await call({...body,raw:raw+'\n'},{url:'/replay'})).status,413);
  assert.equal(count,0);
});

test('thinking-only output is diagnosed without interpreting JSON or instructions inside reasoning',async()=>{
 const {evaluate}=await core;
 const raw=JSON.stringify([{type:'system',subtype:'init'},{type:'assistant',message:{role:'assistant',content:[{type:'thinking',thinking:'The plan could be {"ok":true}. No final answer was produced.'}]}}]);
 const result=evaluate({stage:'E0',raw});assert.equal(result.validation.valid,false);assert.equal(result.cliDiagnostics.code,'THINKING_ONLY');assert.equal(result.cliDiagnostics.thinkingBlocks,1);assert.equal(result.cliDiagnostics.textBlocks,0);assert.equal(result.cliDiagnostics.hasTerminalResult,false);assert.equal(result.result,'');assert.equal(result.raw,raw);assert.match(result.validation.errors[0],/только рассуждение/);
});
test('explicit generation limits reject even syntactically valid partial JSON and remain distinct from invalid output',async()=>{
 const {evaluate}=await core;
 const raw=JSON.stringify([{type:'assistant',message:{role:'assistant',stop_reason:'max_tokens',content:[{type:'text',text:'{"ok":true}'}]}}]);
 const result=evaluate({stage:'E0',raw});assert.equal(result.validation.valid,false);assert.equal(result.cliDiagnostics.code,'OUTPUT_LIMIT');
 assert.equal(evaluate({stage:'E0',raw:'{truncated'}).cliDiagnostics.code,'INVALID_JSON');
});
test('JSON event arrays and strict newline streams accept final text while excluding thinking blocks',async()=>{
 const {evaluate}=await core;
 const events=[{type:'system',subtype:'init'},{type:'assistant',message:{content:[{type:'thinking',thinking:'{"ok":false}'}]}},{type:'assistant',message:{content:[{type:'text',text:'{"ok":true}'}]}}];
 for(const raw of [JSON.stringify(events),events.map(e=>JSON.stringify(e)).join('\n')]){const result=evaluate({stage:'E0',raw});assert.equal(result.validation.valid,true);assert.equal(result.cliDiagnostics.thinkingBlocks,1);}
 const single=evaluate({stage:'E0',raw:JSON.stringify(events.at(-1))});assert.equal(single.validation.valid,true);
});

test('an event envelope cut inside thinking is reported as truncated JSON without extracting a plan',async()=>{
 const {evaluate}=await core;
 const raw='[{"type":"system","subtype":"init"},{"type":"assistant","message":{"content":[{"type":"thinking","thinking":"The plan is {\\"ok\\":true}';
 const result=evaluate({stage:'E0',raw});assert.equal(result.validation.valid,false);assert.equal(result.cliDiagnostics.code,'TRUNCATED_JSON');assert.equal(result.result,'');assert.equal(result.raw,raw);assert.match(result.validation.errors[0],/обрезан/);
});
