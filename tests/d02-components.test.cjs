'use strict';
const {test} = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');
const {execFileSync} = require('node:child_process');

function fixture() {
  const messages = [], inserted = [];
  let imports = 0;
  const page = {id:'page', selection:[]};
  const frame = {id:'frame',type:'FRAME',parent:page,width:800,height:600,layoutMode:'VERTICAL',counterAxisSizingMode:'FIXED'};
  const body = {id:'body',name:'BodyPage',type:'FRAME',parent:frame,layoutMode:'VERTICAL',appendChild(node){node.parent=this;inserted.push(node);}};
  const definitions = {
    text:{name:'TextField',props:{'Label#field':{type:'TEXT',defaultValue:'Поле'},'Required#field':{type:'BOOLEAN',defaultValue:false}}},
    number:{name:'NumberField',props:{'Label#field':{type:'TEXT',defaultValue:'Число'}}},
    button:{name:'Button',props:{'Text#button':{type:'TEXT',defaultValue:'Button'},'Disabled#button':{type:'BOOLEAN',defaultValue:false}}}
  };
  const components = Object.fromEntries(Object.entries(definitions).map(([key, spec]) => [key, {
    id:'component-'+key,key,type:'COMPONENT',name:spec.name,componentPropertyDefinitions:spec.props,
    createInstance() {
      const data = {};
      return {type:'INSTANCE',kind:spec.name,width:160,height:48,
        componentProperties:Object.fromEntries(Object.entries(spec.props).map(([name, p]) => [name,{type:p.type,value:p.defaultValue}])),
        setProperties(values){for(const [name,value] of Object.entries(values))this.componentProperties[name].value=value;},
        setPluginData(key,value){data[key]=value;},getPluginData(key){return data[key] || '';},remove(){this.removed=true;}};
    }
  }]));
  const pixso = {showUI(){},ui:{postMessage:m=>messages.push(m)},currentPage:page,
    getNodeById:id=>id==='frame'?frame:id==='body'?body:null,
    importComponentByKeyAsync:async key=>{imports++;if(!components[key])throw Error('Missing component');return components[key];}};
  const ctx=vm.createContext({pixso,__html__:'',setTimeout,clearTimeout,console});
  vm.runInContext(fs.readFileSync('v2/main.js','utf8'),ctx);
  ctx.assets=Object.entries(definitions).map(([key,d])=>({key,type:'COMPONENT',name:d.name}));
  const run=code=>vm.runInContext(code,ctx);
  run(`prepared={frameId:'frame',bodyId:'body',task:'Форма заявки',catalog:formCatalog(assets),stage:'list',requireCatalogIdentity:true};activeFormId='frame';publishPreview=async(type,item,message,suggest)=>{const description=describeItem(item,suggest);send(type,{...message,item:description});return description;};`);
  return {run,ctx,messages,inserted,components,get imports(){return imports;}};
}
function plan(count=25) {
  return Array.from({length:count},(_,i)=> i===count-1
    ? {key:'button',component:'Button',text:'Отправить заявку'}
    : {key:i%2?'number':'text',component:i%2?'NumberField':'TextField',text:'Поле '+(i+1)});
}
async function seed(app,count=25) { app.ctx.plan=plan(count); await app.run('review(JSON.stringify({items:plan}))'); }
const snapshot=app=>app.run('JSON.stringify({items:prepared.items,itemSequence,stage:prepared.stage,index:prepared.index,conversation})');

test('v2 initial and repair requests include Button without project prohibitions and advertise complete-list bounds',async()=>{
  const app=fixture();
  app.run('sendPlanRequest()');
  const prompt=app.messages.at(-1).prompt;
  assert.match(prompt,/Button/);
  assert.match(prompt,/64 компонентов/);
  assert.match(prompt,/30000 символов/);
  assert.doesNotMatch(prompt,/Кнопки запрещены|кнопки исключены|Запрещён к предложению|запрет кнопок|запрещённую кнопку|запрещённые кнопки/i);
  assert.ok(prompt.length<=48000);
  const knowledge=JSON.parse(prompt.split('\n').at(-1)).triplexKnowledge;
  assert.ok(knowledge.components.some(d=>d.name==='Button'));
  app.run(`requestLabelRepair({type:'review',raw:'{}'},Object.assign(new Error('Label missing'),{code:'MODEL_LABEL'}))`);
  assert.match(app.messages.at(-1).prompt,/64 компонентов и 30000 символов/);
});

test('25 components survive full revision, configuration and real insertion with Button text property',async()=>{
  const app=fixture();await seed(app);
  assert.equal(app.run('prepared.items.length'),25);
  const originalUIDs=app.run('JSON.stringify(prepared.items.map(i=>i.uid))');
  app.run('prepared.revisionPending=true');
  await app.run(`requestConversation({revision:'Измени подпись последней кнопки на Создать заявку'})`);
  assert.match(app.messages.at(-1).prompt,/Button доступны/);
  assert.doesNotMatch(app.messages.at(-1).prompt,/Кнопки запрещены/);
  await app.run(`reviewConversation(JSON.stringify({action:'list',reply:'Готово',items:prepared.items.map((item,index)=>index===24?{uid:item.uid,text:'Создать заявку'}:{uid:item.uid})}))`);
  assert.equal(app.run('prepared.items.length'),25);
  assert.equal(app.run('JSON.stringify(prepared.items.map(i=>i.uid))'),originalUIDs);
  await app.run('openProperties()');
  for(let i=0;i<25;i++) await app.run(`configureItem({index:${i},variant:0,values:Object.fromEntries(describeItem(prepared.items[${i}],true).fields.map(f=>[f.key,f.value]))},true)`);
  assert.equal(app.run('prepared.stage'),'ready');
  assert.equal(app.run("prepared.items[24].values['Text#button']"),'Создать заявку');
  await app.run('apply()');
  assert.equal(app.inserted.length,25);
  assert.equal(app.inserted.at(-1).kind,'Button');
  assert.equal(app.inserted.at(-1).componentProperties['Text#button'].value,'Создать заявку');
  assert.equal(app.inserted.at(-1).getPluginData('triplex-field-label'),'Создать заявку');
  assert.equal(new Set(app.inserted.map(n=>n.getPluginData('triplex-field-id'))).size,25);
});

test('technical 64-component boundary is supported without silently slicing the result',async()=>{
  const app=fixture();await seed(app,64);
  assert.equal(app.run('prepared.items.length'),64);
  assert.equal(app.messages.at(-1).items.length,64);
});

test('oversized initial and revised lists reject atomically before importing or replacing the set',async()=>{
  const app=fixture();await seed(app);
  const before=snapshot(app), imports=app.imports;
  app.ctx.tooMany=plan(65);
  await assert.rejects(app.run('review(JSON.stringify({items:tooMany}))'),/до 64 компонентов/);
  assert.equal(snapshot(app),before);assert.equal(app.imports,imports);
  await assert.rejects(app.run(`reviewConversation(JSON.stringify({action:'list',reply:'Готово',items:[...prepared.items.map(i=>({uid:i.uid})),...tooMany.slice(0,40)]}))`),/до 64 компонентов/);
  assert.equal(snapshot(app),before);assert.equal(app.imports,imports);
});

test('response and accumulated-setting budgets fail without changing current decisions',async()=>{
  const app=fixture();await seed(app);
  let before=snapshot(app);
  await assert.rejects(app.run(`review(JSON.stringify({items:[],reply:'x'.repeat(30001)}))`),/бюджет/);
  assert.equal(snapshot(app),before);
  await app.run('openProperties()');
  app.run(`prepared.items[0].values={'Label#field':'Поле 1'};for(let i=1;i<12;i++)prepared.items[i].values={'Label#field':'x'.repeat(2200)};`);
  before=snapshot(app);
  await assert.rejects(app.run(`configureItem({index:0,variant:0,values:{'Label#field':'x'.repeat(3000)}},true)`),/бюджет/);
  assert.equal(snapshot(app),before);
});

test('input context budget keeps the full accepted list and does not send an incomplete request',async()=>{
  const app=fixture();await seed(app);
  app.run("prepared.standard='x'.repeat(47000)");
  const before=app.run('JSON.stringify(prepared.items)'), sent=app.messages.length;
  await assert.rejects(app.run("requestConversation({revision:'Измени подпись кнопки'})"),/лимит контекста/);
  assert.equal(app.run('JSON.stringify(prepared.items)'),before);
  assert.equal(app.run('conversation.at(-1).text'),'Измени подпись кнопки');
  assert.equal(app.messages.length,sent);
});

test('normalized plan budget rejects before committing fields or allocating UIDs',async()=>{
  const app=fixture();await seed(app);
  app.run('prepared.requireCatalogIdentity=false');
  const before=snapshot(app);
  app.ctx.boundary=Array.from({length:64},()=>({id:1,text:'x'.repeat(120),placeholder:'x'.repeat(120),value:'x'.repeat(120),optionExample:'o'.repeat(10)}));
  assert.ok(app.run('JSON.stringify({items:boundary}).length')<=30000);
  await assert.rejects(app.run('review(JSON.stringify({items:boundary}))'),/бюджет/);
  assert.equal(snapshot(app),before);
});

test('reviewCopy command rejects merged settings before publishing preview or committing changes',async()=>{
  const app=fixture();await seed(app);
  await app.run('openProperties()');
  app.run(`for(let i=1;i<12;i++)prepared.items[i].values={'Label#field':'x'.repeat(2200)};`);
  const before=snapshot(app), sent=app.messages.length;
  await app.run(`handleMessage({type:'reviewCopy',raw:JSON.stringify({text:'x'.repeat(3000),texts:{'Label#field':'x'.repeat(3000)}})})`);
  assert.equal(snapshot(app),before);
  const messages=app.messages.slice(sent);
  assert.ok(messages.some(message=>message.type==='error' && /бюджет/.test(message.message)));
  assert.ok(messages.every(message=>message.type!=='copyOpened'));
  assert.doesNotThrow(()=>app.run('checkComponentPlanBudget(prepared.items)'));
  await app.run(`handleMessage({type:'reviewCopy',raw:JSON.stringify({text:'Новое поле',texts:{'Label#field':'Новое поле'}})})`);
  assert.equal(app.run("prepared.items[0].values['Label#field']"),'Новое поле');
  assert.ok(app.messages.some(message=>message.type==='copyOpened'));
  const accepted=snapshot(app), beforeOversize=app.messages.length;
  await app.run(`handleMessage({type:'reviewCopy',raw:JSON.stringify({text:'Поле',reply:'x'.repeat(30001)})})`);
  assert.equal(snapshot(app),accepted);
  assert.ok(app.messages.slice(beforeOversize).every(message=>message.type!=='copyOpened'));
});

test('unknown component references and unavailable Button properties reject without partial changes',async()=>{
  const app=fixture();await seed(app);
  const before=snapshot(app), imports=app.imports;
  await assert.rejects(app.run(`review(JSON.stringify({items:[{key:'invented',component:'Button',text:'Отправить'}]}))`),/Ключ компонента/);
  assert.equal(snapshot(app),before);assert.equal(app.imports,imports);
  await assert.rejects(app.run(`reviewConversation(JSON.stringify({action:'list',reply:'Готово',items:prepared.items.map((item,index)=>index===24?{uid:item.uid,values:{'Imaginary#property':true}}:{uid:item.uid})}))`),/недоступно/);
  assert.equal(snapshot(app),before);
  await assert.rejects(app.run(`reviewConversation(JSON.stringify({action:'list',reply:'Готово',items:[...prepared.items.map(item=>({uid:item.uid})),{key:'button',component:'Button',text:'Дополнительное действие',values:{'Imaginary#property':true}}]}))`),/недоступно/);
  assert.equal(snapshot(app),before);
  await app.run('openProperties()');
  const configuredBefore=snapshot(app);
  await assert.rejects(app.run(`configureItem({index:0,variant:0,values:{'Imaginary#property':true}},true)`),/Проверьте свойства/);
  assert.equal(snapshot(app),configuredBefore);
});

test('Button Text role is component-aware and preserves explicit manual text through chat changes',async()=>{
  const app=fixture();await seed(app,2);
  app.run(`prepared.stage='copy';prepared.index=1;prepared.items[1].values={'Text#button':'Ручная подпись'};syncItemCopy(prepared.items[1])`);
  assert.equal(app.run('prepared.items[1].text'),'Ручная подпись');
  await app.run(`reviewConversation(JSON.stringify({action:'configure',reply:'Готово',updates:[{uid:prepared.items[1].uid,text:'Подтвердить'}]}))`);
  assert.equal(app.run("prepared.items[1].values['Text#button']"),'Подтвердить');
  assert.notEqual(app.run("itemCopyRole({...prepared.items[1],name:'TextField'},'Text#button')"),'label');
});

test('Triplex generation checks both scoped targets and rejects unknown target flags',()=>{
  assert.match(execFileSync(process.execPath,['scripts/sync-triplex-knowledge.mjs','--check'],{encoding:'utf8'}),/legacy/);
  assert.match(execFileSync(process.execPath,['scripts/sync-triplex-knowledge.mjs','--target','v2','--check'],{encoding:'utf8'}),/v2/);
  assert.throws(()=>execFileSync(process.execPath,['scripts/sync-triplex-knowledge.mjs','--target','missing','--check'],{stdio:'pipe'}),/Command failed/);
});
