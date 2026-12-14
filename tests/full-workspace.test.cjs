const test=require('node:test');
const assert=require('node:assert/strict');
const vm=require('node:vm');
const fs=require('node:fs');
function fixture(){
  const data=new Map(),messages=[];
  const root={getPluginData:key=>data.get(key)||'',setPluginData:(key,value)=>data.set(key,value)};
  const pixso={root,showUI(){},ui:{postMessage:m=>messages.push(m)},currentPage:{id:'page',selection:[]},getNodeById:()=>null};
  const ctx=vm.createContext({pixso,__html__:'',setTimeout,clearTimeout,console});
  vm.runInContext(fs.readFileSync('v2/main.js','utf8').split('// BEGIN GENERATED WORKSPACE FEATURES')[0],ctx);
  vm.runInContext(fs.readFileSync('v2/features/workspace.js','utf8'),ctx);
  return {run:code=>vm.runInContext(code,ctx),messages,data};
}
test('workspace keeps durable requirements and designer decisions across actual chunked session restore',async()=>{
  const app=fixture();
  await app.run(`handleMessage({type:'featureSetContext',brief:'Новая заявка',constraints:'Сохранить поле телефона',mode:'create'})`);
  app.run(`workspaceV3.state.documents=[{id:'doc',name:'Большой документ',format:'txt',text:'Источник '.repeat(5000),chunks:[{id:'chunk',status:'complete'}]}];workspaceV3.state.requirements=[{id:'r',kind:'field',text:'Телефон',sourceRefs:['chunk']}];workspaceV3.persist()`);
  await app.run(`handleMessage({type:'featureSaveDraft',brief:'Неприменённая правка',constraints:'Черновик указаний',formRevision:'Перенести поле',flowFeedback:'Добавить ветку возврата',mode:'edit'})`);
  const saved=app.run('sessionId');
  assert.ok(saved);
  app.run('newSession()');
  assert.equal(app.run('workspaceV3.state.documents.length'),0);
  app.run(`globalThis.savedId=${JSON.stringify(saved)}`);
  await app.run('restoreSession(savedId)');
  assert.equal(app.run('workspaceV3.state.documents[0].text.length'),'Источник '.repeat(5000).length);
  assert.equal(app.run('workspaceV3.state.requirements[0].text'),'Телефон');
  assert.equal(app.run('workspaceV3.state.brief'),'Новая заявка');
  assert.equal(app.run('workspaceV3.state.uiDraft.flowFeedback'),'Добавить ветку возврата');
  assert.equal(app.run('workspaceV3.state.uiDraft.brief'),'Неприменённая правка');
  assert.equal(app.run('workspaceV3.state.decisions.filter(d=>d.status==="accepted")[0].text'),'Сохранить поле телефона');
  await app.run("handleMessage({type:'featureGetWorkspace'})");
  assert.equal(app.messages.at(-1).type,'featureWorkspaceRestored');
});
test('updated constraints supersede old decisions and invalidate derived graph without losing sources',async()=>{
  const app=fixture();
  await app.run(`handleMessage({type:'featureSetContext',brief:'Заявка',constraints:'Телефон обязателен',mode:'create'})`);
  app.run(`workspaceV3.state.graph={states:[1]};workspaceV3.state.flowBaseline={signature:'old'};workspaceV3.state.requirements=[{id:'r',text:'Срок'}]`);
  await app.run(`handleMessage({type:'featureSetContext',brief:'Заявка',constraints:'Телефон необязателен',mode:'create'})`);
  assert.equal(app.run('workspaceV3.state.graph'),null);
  assert.equal(app.run('workspaceV3.state.flowBaseline'),null);
  assert.equal(app.run('workspaceV3.state.requirements.length'),1);
  assert.equal(app.run('workspaceV3.state.decisions.filter(d=>d.status==="accepted").length'),1);
  assert.equal(app.run('workspaceV3.state.decisions[0].status'),'superseded');
});
test('invalidating context and switching session release the prior pinned frame',async()=>{
  const app=fixture();
  app.run(`pixso.getNodeById=()=>pinned;globalThis.pinned={id:'frame',locked:true};workspaceV3.state.flowBaseline={frameId:'frame',signature:'sig'};workspaceV3.changed('constraints')`);
  assert.equal(app.run('pinned.locked'),false);
  assert.equal(app.run('workspaceV3.state.flowBaseline'),null);
  app.run(`pinned.locked=true;workspaceV3.state.flowBaseline={frameId:'frame',signature:'sig'};newSession()`);
  assert.equal(app.run('pinned.locked'),false);
});
test('workspace requests enforce final transport budget and never crop requirements',()=>{
  const app=fixture();
  assert.throws(()=>app.run(`workspaceV3.requestModel('form','x'.repeat(48000))`),/48000/);
  assert.equal(app.messages.some(m=>m.type==='featureModelRequest'),false);
  app.run(`workspaceV3.state.requirements=[{id:'r',text:'x'.repeat(21000)}]`);
  assert.throws(()=>app.run('workspaceV3.requirementsContext()'),/не обрезаны/);
  assert.equal(app.run('workspaceV3.state.requirements[0].text.length'),21000);
});
test('form and flow context never silently use only part of a failed source document',()=>{
  const app=fixture();
  app.run(`workspaceV3.state.documents=[{id:'d',name:'Требования',status:'failed',chunks:[{status:'done'},{status:'failed'}]}];workspaceV3.state.requirements=[{id:'partial',text:'Только начало'}]`);
  assert.throws(()=>app.run('workspaceV3.requirementsContext()'),/Частичные требования/);
  app.run("workspaceV3.state.documents[0].status='done';workspaceV3.state.documents[0].chunks[1].status='done'");
  assert.match(app.run('workspaceV3.requirementsContext()'),/Только начало/);
});
test('answering a source question creates durable decision and removes it from unresolved context',async()=>{
  const app=fixture();
  app.run(`workspaceV3.state.questions=[{id:'q',text:'Телефон обязателен?',requirementIds:['r1','r2']}];workspaceV3.state.graph={states:[1]}`);
  await app.run(`handleMessage({type:'featureAnswerQuestion',id:'q',answer:'Необязателен'})`);
  assert.equal(app.run('workspaceV3.state.questions[0].status'),'resolved');
  assert.equal(app.run('workspaceV3.state.graph'),null);
  const context=JSON.parse(app.run('workspaceV3.requirementsContext()'));
  assert.equal(context.questions.length,0);
  assert.match(context.decisions[0].text,/Необязателен/);
});
test('unsupported saved workspace fails before replacing current valid project',()=>{
  const app=fixture();app.run(`workspaceV3.state.brief='Сохранить меня'`);
  assert.throws(()=>app.run('workspaceV3.restore({version:2})'),/Неподдерживаемый/);
  assert.equal(app.run('workspaceV3.state.brief'),'Сохранить меня');
});
