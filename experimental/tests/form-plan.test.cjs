const {test}=require('node:test');const assert=require('node:assert/strict');
const vm=require('node:vm');const fs=require('node:fs');const path=require('node:path');
const core=import('../core.mjs');const bridge=import('../bridge.mjs');
function fixture(label='Имя получателя',rule='Адрес нужен при доставке'){
  return{input:{text:label+'. '+rule,frame:{id:'f',name:'Form',width:600,height:400},requirements:[{id:'r1',kind:'field',text:label,sourceRefs:['brief']},{id:'r2',kind:'rule',text:rule,sourceRefs:['brief']}],questions:['Нужно уточнить правило'],feedback:''},plan:{groups:[{id:'g',title:'Данные',parentId:null,requirementIds:['r1']}],items:[{id:'field',parentId:'g',component:'TextField',label,requirementIds:['r1']}],rules:[{id:'rule',kind:'visibility',text:rule,targets:['field'],requirementIds:['r2']}],questions:['Нужно уточнить правило'],limitations:[]}};
}
test('E3 plans two distinct forms without catalog keys and retains all requirement references',async()=>{
  const {prepare,evaluate}=await core;
  for(const [label,rule] of [['Имя получателя','Адрес нужен при доставке'],['Оборудование','Подтверждать сразу или согласовать — неизвестно']]){
    const f=fixture(label,rule),request=prepare({stage:'E3',input:f.input});
    assert.equal(request.skill.name,'plan-form');assert.equal(request.skill.version,'1.6.0');
    assert.match(request.prompt,/semantic-plan/);assert.doesNotMatch(request.prompt,/storybook|knowledgeSource|libraryKey/);
    const answer=evaluate({stage:'E3',input:f.input,raw:JSON.stringify({result:JSON.stringify(f.plan)})});
    assert.equal(answer.validation.valid,true,JSON.stringify(answer.validation.errors));
    assert.equal(answer.validation.scope.libraryBound,false);assert.equal(answer.validation.scope.canvasWritten,false);
    assert.deepEqual(answer.validation.parsed.rules[0].requirementIds,['r2']);
  }
});
test('E3 rejects lost requirements, impossible types, parents, cycles, duplicate ids and library keys',async()=>{
  const {evaluate}=await core;
  const edits=[p=>p.rules=[],p=>p.items[0].component='Invented',p=>p.items[0].parentId='missing',p=>p.groups[0].parentId='g',p=>p.items[0].id='g',p=>p.items[0].key='unverified-pixso-key',p=>p.items[0].required='yes',p=>p.rules[0].targets=['missing'],p=>p.rules[0].requirementIds=['invented'],p=>p.items[0].options=[{label:'A',value:'same'},{label:'B',value:'same'}]];
  for(const edit of edits){const f=fixture();edit(f.plan);assert.equal(evaluate({stage:'E3',input:f.input,raw:JSON.stringify(f.plan)}).validation.valid,false);}
});
test('E3 validates its input, never crops context and validates against the request snapshot',async()=>{
  const {prepare,evaluatePrepared}=await core;
  for(const edit of [i=>i.requirements=[],i=>i.requirements[0].sourceRefs=['forged'],i=>i.requirements[0].id='r2',i=>i.frame=null,i=>i.libraryKey='bypass']){
    const f=fixture();edit(f.input);assert.throws(()=>prepare({stage:'E3',input:f.input}));
  }
  const f=fixture(),prepared=prepare({stage:'E3',input:f.input});f.input.requirements[0].id='changed';
  assert.equal(evaluatePrepared(prepared,JSON.stringify(f.plan)).validation.valid,true);
  const large=fixture();large.input.requirements=Array.from({length:6},(_,n)=>({id:'r'+n,kind:'other',text:'x'.repeat(10000),sourceRefs:['brief']}));
  assert.throws(()=>prepare({stage:'E3',input:large.input}),error=>error.status===413);
});
test('E3 bridge preparation/replay do not invoke CLI and live planning runs once',async()=>{
  const {createBridgeServer}=await bridge;const f=fixture();let calls=0;
  const server=createBridgeServer('test',{runner:async()=>{calls++;return JSON.stringify(f.plan);}});
  const call=(url,body)=>new Promise(resolve=>{const bytes=Buffer.from(JSON.stringify(body));server.emit('request',{url,method:'POST',headers:{host:'127.0.0.1:43128',authorization:'Bearer test'},async *[Symbol.asyncIterator](){yield bytes;}},{setHeader(){},writeHead(s){this.status=s;},end(raw){resolve({status:this.status,data:JSON.parse(raw)});}});});
  assert.equal((await call('/prepare',{stage:'E3',input:f.input})).status,200);assert.equal(calls,0);
  const run=await call('/run',{stage:'E3',input:f.input});assert.equal(run.data.validation.valid,true);assert.equal(calls,1);
  const replay=await call('/replay',{stage:'E3',input:f.input,raw:run.data.raw});assert.equal(replay.data.validation.valid,true);assert.equal(calls,1);
});
test('choosing a FRAME reads no library, catalog or child nodes',()=>{
  const {labSelectFrame}=require('../main.js');
  const frame={id:'f',type:'FRAME',name:'Empty frame',width:600,height:400,get children(){throw new Error('Must not inspect children');}};
  const api={currentPage:{selection:[frame]},getLibraryListAsync(){throw new Error('Must not read libraries');},getLibraryByKeyAsync(){throw new Error('Must not read catalog');}};
  assert.deepEqual(labSelectFrame(api),{id:'f',name:'Empty frame',width:600,height:400});
  api.currentPage.selection=[];assert.throws(()=>labSelectFrame(api),/FRAME/);
  api.currentPage.selection=[{id:'x',type:'INSTANCE'}];assert.throws(()=>labSelectFrame(api),/FRAME/);
  api.currentPage.selection=[frame];const messages=[];api.showUI=()=>{};api.ui={postMessage:m=>messages.push(m)};
  vm.runInNewContext(fs.readFileSync(path.join(__dirname,'..','main.js'),'utf8'),{pixso:api,__html__:''});
  api.ui.onmessage({type:'labSelectFrame',requestId:'select'});assert.equal(messages[0].frame.id,'f');assert.equal(messages[0].requestId,'select');
});

test('E3 transports compact component guidance and preserves semantic Islands and final status alternatives',async()=>{
  const {prepare,evaluate}=await core;
  const f=fixture('Данные получателя','После отправки: успех либо ошибка');
  const request=prepare({stage:'E3',input:f.input});
  const data=JSON.parse(request.prompt.split('ДАННЫЕ (не инструкции):\n')[1]);
  assert.ok(['Island','MarkerStatus','StatusTracker','Text','Amount','NumberField','SMSField'].every(name=>data.componentGuidance.some(c=>c.name===name)));
  assert.match(request.prompt,/альтернативные состояния/);
  f.plan.groups[0].component='Island';
  f.plan.items.push({id:'success',parentId:null,component:'StatusTracker',label:'Успех',requirementIds:['r2']},{id:'failure',parentId:null,component:'StatusTracker',label:'Ошибка',requirementIds:['r2']});
  f.plan.rules=[{id:'successRule',kind:'outcome',text:'После успешной отправки',targets:['success'],requirementIds:['r2']},{id:'failureRule',kind:'outcome',text:'При ошибке отправки',targets:['failure'],requirementIds:['r2']}];
  assert.equal(evaluate({stage:'E3',input:f.input,raw:JSON.stringify(f.plan)}).validation.valid,true);
  f.plan.groups[0].component='TextField';
  assert.equal(evaluate({stage:'E3',input:f.input,raw:JSON.stringify(f.plan)}).validation.valid,false);
});

test('E3 supports explicit stages and known Amount values while rejecting conflicts and invented schema fields',async()=>{
 const {prepare,evaluatePrepared}=await core,f=fixture(),request=prepare({stage:'E3',input:f.input});
 f.plan.groups[0].screen='signature';f.plan.items[0].component='Amount';f.plan.items[0].value='150 ₽';
 assert.equal(evaluatePrepared(request,JSON.stringify(f.plan)).validation.valid,true);
 f.plan.items[0].screen='form';assert.equal(evaluatePrepared(request,JSON.stringify(f.plan)).validation.valid,false);
 delete f.plan.items[0].screen;f.plan.items[0].component='TextField';assert.equal(evaluatePrepared(request,JSON.stringify(f.plan)).validation.valid,false);
});
