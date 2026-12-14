'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');

function fixture(second = false) {
  const messages = [], all = new Map(); let seq = 0, requests = 0;
  const page = {id:'page',type:'PAGE',children:[],selection:[],appendChild(n){if(n.parent)n.parent.children=n.parent.children.filter(c=>c!==n);this.children.push(n);n.parent=this;}};
  function make(type, name, parent = page) {
    const n = {id:'n'+(++seq),type,name,x:0,y:0,width:400,height:40,visible:true,locked:false,children:[],data:{},fills:[],
      appendChild(c){if(c.parent)c.parent.children=c.parent.children.filter(x=>x!==c);this.children.push(c);c.parent=this;},
      getPluginData(k){return this.data[k] || '';},setPluginData(k,v){this.data[k]=v;},
      resizeWithoutConstraints(w,h){this.width=w;this.height=h;},resize(w,h){this.width=w;this.height=h;},
      remove(){this.removed=true;for(const c of [...this.children])c.remove();if(this.parent)this.parent.children=this.parent.children.filter(c=>c!==this);},
      clone(){const c=make(this.type,this.name,this.parent);c.x=this.x;c.y=this.y;c.width=this.width;c.height=this.height;c.data={...this.data};c.visible=this.visible;c.locked=this.locked;c.mainComponent=this.mainComponent;c.componentProperties=JSON.parse(JSON.stringify(this.componentProperties||{}));c.setProperties=this.setProperties;c.swapComponent=this.swapComponent;for(const child of [...this.children]){const cloned=child.clone();c.appendChild(cloned);}return c;}
    };
    all.set(n.id,n);if(parent)parent.appendChild(n);return n;
  }
  const source=make('FRAME','Заявка');source.width=640;source.height=600;source.x=20;source.y=30;
  const group=make('FRAME','Данные',source);group.setPluginData('ctd-semantic-id','group');group.setPluginData('ctd-semantic-kind','group');
  const main={id:'component',type:'COMPONENT',name:'State=Default,Size=MD',key:'default'};
  const variants=['Default','Error','Focus','Opened'].map((state,i)=>i===0?main:{id:'variant'+i,key:state.toLowerCase(),type:'COMPONENT',name:'State='+state+',Size=MD'});
  const set={type:'COMPONENT_SET',name:'TextField',children:variants};for(const v of variants)v.parent=set;
  const ids=second?['appointment','agreed']:['contact','account'];
  const leaves=ids.map((id,i)=>{
    const node=make('INSTANCE',second&&i===1?'Checkbox':'TextField',group);node.mainComponent=main;
    node.setPluginData('ctd-semantic-id',id);node.setPluginData('ctd-semantic-kind','component');node.setPluginData('triplex-field-id',id);node.setPluginData('triplex-component-name',node.name);node.setPluginData('triplex-field-label',id);
    node.componentProperties={'Label#p':{type:'TEXT',value:id},'Value#p':{type:'TEXT',value:''},'Description#p':{type:'TEXT',value:''},'Error#p':{type:'BOOLEAN',value:false},'ShowDescription#p':{type:'BOOLEAN',value:false}};
    if(second&&i===1)node.componentProperties['Checked#p']={type:'BOOLEAN',value:false};
    node.setProperties=function(values){if(Object.values(values).includes(pixso.failValue)&&pixso.failValue!==undefined)throw Error('setter failed');for(const[k,v]of Object.entries(values)){if(!this.componentProperties[k])throw Error('unknown property');this.componentProperties[k].value=v;}if(pixso.onSet)pixso.onSet(this,values);};
    node.swapComponent=function(component){this.mainComponent=component;};return node;
  });
  const button=make('INSTANCE','Button',source);button.setPluginData('ctd-semantic-id','submit');button.setPluginData('ctd-semantic-kind','component');button.setPluginData('triplex-field-id','submit');button.setPluginData('triplex-component-name','Button');button.componentProperties={'Text#button':{type:'TEXT',value:'Ручная подпись'}};button.mainComponent={id:'button',key:'button',type:'COMPONENT',name:'Button'};button.setProperties=leaves[0].setProperties;
  const pixso={showUI(){},ui:{postMessage:m=>messages.push(m)},currentPage:page,getNodeById:id=>all.get(id),viewport:{scrollAndZoomIntoView(){}},loadFontAsync:async()=>{if(pixso.failFont)throw Error('font failed');},createText:()=>make('TEXT','Text'),createFrame:()=>make('FRAME','Frame'),createLine:()=>make('LINE','Line')};
  const state={revision:1,brief:second?'Запись с подтверждением':'Форма заявки',form:{rootId:source.id},requirements:[],decisions:[],questions:[],graph:null};
  const workspaceV3={state,persist(){},emit:(type,data)=>messages.push({type,...data}),requirementsContext:()=>JSON.stringify({requirements:[],decisions:[]}),requestModel(kind,prompt,context){if(prompt.length>48000)throw Error('prompt over budget');const requestId='request-'+(++requests);messages.push({type:'featureModelRequest',kind,prompt,context,requestId});return requestId;}};
  const ctx=vm.createContext({pixso,workspaceV3,__html__:'',console,setTimeout,clearTimeout});
  const mainSource=fs.readFileSync('v2/main.js','utf8').split('// BEGIN GENERATED WORKSPACE FEATURES')[0];vm.runInContext(mainSource,ctx);
  vm.runInContext(fs.readFileSync('v2/features/forms.js','utf8'),ctx);
  vm.runInContext(fs.readFileSync('v2/features/userflow.js','utf8'),ctx);
  const run=s=>vm.runInContext(s,ctx);const json=(name,value)=>{ctx.input=JSON.stringify(value);run(`${name}=JSON.parse(input)`);};
  return {run,json,ctx,pixso,state,source,page,leaves,button,messages,ids,all};
}
function plan(ids=['contact','account']) {
  const [a,b]=ids;
  return {entryStateIds:['start'],states:[
    {id:'start',name:'Начало',kind:'default',baseStateId:null},
    {id:'first',name:'Первое значение',kind:'interaction',baseStateId:'start',values:{[a]:'Анна'}},
    {id:'second',name:'Второе значение',kind:'interaction',baseStateId:'first',values:{[b]:'123'}},
    {id:'invalid',name:'Ошибка группы',kind:'validation',baseStateId:'first',errors:[{field:'group',text:'Проверьте данные'}]},
    {id:'fixed',name:'Исправили',kind:'interaction',baseStateId:'invalid',values:{[b]:'456'},errors:[]},
    {id:'technical',name:'Системная ошибка',kind:'system-error',baseStateId:'second',notification:{message:'Не удалось выполнить операцию. Повторите попытку.'}},
    {id:'processing',name:'Обработка',kind:'processing',baseStateId:'second',notification:null,status:{title:'Заявка обрабатывается',message:'Результат появится в списке заявок',actions:['К списку заявок']}},
    {id:'done',name:'Готово',kind:'success',baseStateId:'processing',status:{title:'Заявка принята',message:'Данные сохранены',actions:['Новая заявка']}}
  ],transitions:[
    {id:'t1',from:'start',to:'first',event:'Заполнить первое поле'},
    {id:'t2',from:'first',to:'second',event:'Заполнить второе поле'},
    {id:'t3',from:'first',to:'invalid',event:'Отправить',condition:'Данные не прошли проверку'},
    {id:'t4',from:'invalid',to:'fixed',event:'Исправить данные'},
    {id:'t5',from:'fixed',to:'second',event:'Продолжить'},
    {id:'t6',from:'second',to:'technical',event:'Отправить',condition:'Технический сбой'},
    {id:'t7',from:'technical',to:'second',event:'Повторить'},
    {id:'t8',from:'second',to:'processing',event:'Отправить',condition:'Запрос принят'},
    {id:'t9',from:'processing',to:'done',event:'Система завершила обработку'}
  ],questions:[],limitations:[]};
}
function validate(app,p){app.json('candidate',p);return app.run('featureUserflow.validate(candidate,pixso.getNodeById(workspaceV3.state.form.rootId))');}
async function ready(app,p=plan(app.ids)){app.run('featureUserflow.lock()');app.json('candidate',p);app.run('workspaceV3.state.graph={version:1,frameId:workspaceV3.state.form.rootId,signature:workspaceV3.state.flowBaseline.signature,revision:1,...featureUserflow.validate(candidate,pixso.getNodeById(workspaceV3.state.form.rootId))}');}

test('scenario graph supports unrelated form fields and a real boolean selection',()=>{
  const a=fixture();assert.equal(validate(a,plan()).states.length,8);
  const b=fixture(true),p=plan(b.ids);p.states.find(s=>s.id==='second').values.agreed=true;p.states.find(s=>s.id==='fixed').values.agreed=false;
  assert.equal(validate(b,p).states.length,8);
  assert.notDeepEqual(a.ids,b.ids);
});
test('materialization retains previous values and clears corrected validation explicitly',()=>{
  const app=fixture();app.json('candidate',plan());
  const state=app.run("featureUserflow.materialize(candidate,'fixed')");
  assert.deepEqual(JSON.parse(JSON.stringify(state.values)),{contact:'Анна',account:'456'});assert.equal(state.errors.length,0);
  const data=app.run("featureUserflow.materialize(candidate,'done')");assert.equal(data.values.contact,'Анна');assert.equal(data.status.title,'Заявка принята');assert.equal(data.notification,null);
});
test('renders full cumulative screens, branch arrows, notifications and separate status screens without changing source',async()=>{
  const app=fixture();await ready(app);const childIds=app.source.children.map(n=>n.id),groupIds=app.source.children[0].children.map(n=>n.id);const before=app.run('layoutSignature(pixso.getNodeById(workspaceV3.state.form.rootId))');
  const result=await app.run('featureUserflow.create()');assert.equal(result.count,8);assert.equal(result.edges,9);
  const screens=app.page.children.filter(n=>n.getPluginData?.('ctd-flow-state-id'));
  const second=screens.find(n=>n.getPluginData('ctd-flow-state-id')==='second');
  const lookup=(r,id)=>{let hit;function visit(n){if(n.getPluginData?.('ctd-semantic-id')===id)hit=n;for(const c of n.children||[])visit(c);}visit(r);return hit;};
  assert.equal(lookup(second,'contact').componentProperties['Value#p'].value,'Анна');assert.equal(lookup(second,'account').componentProperties['Value#p'].value,'123');
  assert.equal(lookup(second,'submit').componentProperties['Text#button'].value,'Ручная подпись');
  const technical=screens.find(n=>n.getPluginData('ctd-flow-state-id')==='technical');assert.equal(lookup(technical,'contact').componentProperties['Value#p'].value,'Анна');assert.ok(technical.children.some(n=>n.name==='Системное уведомление'));
  const processing=screens.find(n=>n.getPluginData('ctd-flow-state-id')==='processing');assert.equal(lookup(processing,'contact'),undefined);assert.ok(processing.children.some(n=>n.characters==='Заявка обрабатывается'));
  assert.equal(app.run('layoutSignature(pixso.getNodeById(workspaceV3.state.form.rootId))'),before);assert.equal(app.source.locked,true);assert.deepEqual(app.source.children.map(n=>n.id),childIds);assert.deepEqual(app.source.children[0].children.map(n=>n.id),groupIds);
  assert.equal(app.page.children.filter(n=>n.type==='LINE').length,9);assert.ok(result.limitations.length);
});
for(const[name,change,pattern]of[
 ['unknown target',p=>p.states[1].values={missing:'x'},/неизвестная цель/],
 ['unsupported property',p=>p.states[1].properties=[{field:'contact',values:{Imaginary:true}}],/недоступное свойство/],
 ['wrong property type',p=>p.states[1].properties=[{field:'contact',values:{'Error#p':'yes'}}],/недоступное свойство/],
 ['unsupported variant',p=>p.states[1].variants=[{field:'contact',key:'missing',variant:'missing'}],/вариант|состояни/],
 ['dangling transition',p=>p.transitions[0].to='missing',/переход/],
 ['inheritance cycle',p=>p.states[1].baseStateId='second',/цикл/],
 ['unreachable state',p=>p.states.push({id:'orphan',name:'Лишний',kind:'interaction'}),/недостижим/],
 ['invented multiselect chip rendering',p=>p.states[1].values.contact=['one','two'],/нескольких выбранных/],
 ['modified default',p=>p.states[0].values={contact:'Invented'},/default/],
 ['processing without status',p=>delete p.states[6].status,/статусный экран/],
 ['validation without message',p=>p.states[3].errors=[],/валидации/]
])test('rejects '+name,()=>{const app=fixture(),p=plan();change(p);assert.throws(()=>validate(app,p),pattern);});
test('layout signature invalidates graph after actual source changes',async()=>{
  const app=fixture();await ready(app);app.source.width+=20;
  await assert.rejects(app.run('featureUserflow.create()'),/макет изменился/);assert.equal(app.state.graph,null);assert.equal(app.state.flowBaseline,null);assert.equal(app.source.locked,false);assert.equal(app.page.children.length,1);
});
test('unknown questions block creation rather than inventing rules',async()=>{
  const app=fixture(),p=plan();p.questions=['Как определяется обязательность второго поля?'];await ready(app,p);
  await assert.rejects(app.run('featureUserflow.create()'),/уточните/);assert.equal(app.page.children.length,1);
});
test('mid-render failure removes every generated screen, text and connector',async()=>{
  const app=fixture(),p=plan();p.states[1].values.contact='boom';await ready(app,p);app.pixso.failValue='boom';
  await assert.rejects(app.run('featureUserflow.create()'),/setter failed/);assert.equal(app.page.children.length,1);assert.equal(app.page.children[0],app.source);assert.equal(app.leaves[0].componentProperties['Value#p'].value,'');
});
test('one automatic correction only, stale tokens and reset are rejected',()=>{
  const app=fixture();app.run('featureUserflow.lock();featureUserflow.request({})');let id=app.messages.at(-1).requestId;
  app.ctx.raw='{broken';app.ctx.token=id;assert.equal(app.run('featureUserflow.review({requestId:token,raw})').repairing,true);
  id=app.messages.filter(m=>m.type==='featureModelRequest').at(-1).requestId;app.ctx.token=id;
  assert.throws(()=>app.run('featureUserflow.review({requestId:token,raw})'),/JSON/);
  assert.equal(app.messages.filter(m=>m.type==='featureModelRequest').length,2);
  assert.throws(()=>app.run('featureUserflow.review({requestId:token,raw})'),/устарел/);
  app.run('featureUserflow.request({});featureUserflow.reset()');assert.throws(()=>app.run('featureUserflow.review({requestId:token,raw})'),/устарел/);
});
test('valid model reply persists graph while a changed revision rejects a response',()=>{
  const app=fixture();app.run('featureUserflow.lock();featureUserflow.request({})');app.ctx.token=app.messages.at(-1).requestId;app.ctx.raw=JSON.stringify(plan());
  app.run('featureUserflow.review({requestId:token,raw})');assert.equal(app.state.graph.states.length,8);assert.equal(app.messages.at(-1).type,'featureFlowProposed');
  app.run('featureUserflow.request({})');app.ctx.token=app.messages.at(-1).requestId;app.state.revision++;
  assert.throws(()=>app.run('featureUserflow.review({requestId:token,raw})'),/требования или макет изменились/);
});
test('safe JSON and transitions never execute source text',()=>{
  const app=fixture(),p=plan();p.transitions[0].condition='console.log("this is source data")';assert.equal(validate(app,p).transitions[0].condition,p.transitions[0].condition);
  p.states[1].values=JSON.parse('{"__proto__":{"polluted":true}}');assert.throws(()=>validate(app,p),/недопустимый ключ/);assert.equal({}.polluted,undefined);
});

test('status-only failure rolls back every earlier generated screen and preserves source',async()=>{
  const app=fixture();await ready(app);
  const childIds=app.source.children.map(n=>n.id), before=app.run('layoutSignature(pixso.getNodeById(workspaceV3.state.form.rootId))');
  const makeFrame=app.pixso.createFrame;app.pixso.createFrame=()=>{app.pixso.failFont=true;return makeFrame();};
  await assert.rejects(app.run('featureUserflow.create()'),/font failed/);
  assert.equal(app.page.children.length,1);assert.deepEqual(app.source.children.map(n=>n.id),childIds);
  assert.equal(app.run('layoutSignature(pixso.getNodeById(workspaceV3.state.form.rootId))'),before);
});
test('rendered second form keeps boolean choices and transition loops are finite',async()=>{
  const app=fixture(true),p=plan(app.ids);p.states.find(s=>s.id==='second').values.agreed=true;p.states.find(s=>s.id==='fixed').values.agreed=false;
  p.transitions.push({id:'repeat',from:'done',to:'start',event:'Начать заново'});await ready(app,p);
  const result=await app.run('featureUserflow.create()');assert.equal(result.edges,10);
  const second=app.page.children.find(n=>n.getPluginData?.('ctd-flow-state-id')==='second');
  const choice=second.children[0].children.find(n=>n.getPluginData('ctd-semantic-id')==='agreed');
  assert.equal(choice.componentProperties['Checked#p'].value,true);assert.equal(app.leaves[1].componentProperties['Checked#p'].value,false);
});
test('duplicate semantic identities are rejected before creating any canvas nodes',async()=>{
  const app=fixture();app.leaves[1].setPluginData('ctd-semantic-id','contact');
  assert.throws(()=>app.run('featureUserflow.lock()'),/Повторяется ID/);assert.equal(app.page.children.length,1);
});

test('missing default and unavailable value slot fail preflight without canvas writes',()=>{
  const app=fixture(),p=plan();p.states[0].kind='interaction';assert.throws(()=>validate(app,p),/default/);
  delete app.leaves[0].componentProperties['Value#p'];assert.throws(()=>validate(app,plan()),/слоя значения/);
  assert.equal(app.page.children.length,1);
});
test('a real unambiguous nested value layer remains a supported capability',()=>{
  const app=fixture();delete app.leaves[0].componentProperties['Value#p'];
  const layer=app.pixso.createText();layer.name='Value';layer.characters='';app.leaves[0].appendChild(layer);
  assert.equal(validate(app,plan()).states.length,8);
});

for(const failure of ['persist','emit','viewport'])test('final '+failure+' failure rolls back generated nodes and graph',async()=>{
  const app=fixture();await ready(app);const before=JSON.stringify(app.state.graph),source=app.run('layoutSignature(pixso.getNodeById(workspaceV3.state.form.rootId))');
  if(failure==='persist')app.run('workspaceV3.persist=()=>{throw Error("commit failed")}');
  if(failure==='emit')app.run('workspaceV3.emit=()=>{throw Error("commit failed")}');
  if(failure==='viewport')app.pixso.viewport.scrollAndZoomIntoView=()=>{throw Error('commit failed');};
  await assert.rejects(app.run('featureUserflow.create()'),/commit failed/);assert.equal(app.page.children.length,1);assert.equal(JSON.stringify(app.state.graph),before);
  assert.equal(app.run('layoutSignature(pixso.getNodeById(workspaceV3.state.form.rootId))'),source);
});
test('valid reply storage failure preserves graph and pending request without model repair',()=>{
  const app=fixture();app.run('featureUserflow.lock();featureUserflow.request({})');app.ctx.token=app.messages.at(-1).requestId;app.ctx.raw=JSON.stringify(plan());
  app.run('const savedPersist=workspaceV3.persist;workspaceV3.persist=()=>{throw Error("storage failed")}');
  assert.throws(()=>app.run('featureUserflow.review({requestId:token,raw})'),/storage failed/);assert.equal(app.state.graph,null);
  assert.equal(app.messages.filter(m=>m.type==='featureModelRequest').length,1);
  app.run('workspaceV3.persist=savedPersist;featureUserflow.review({requestId:token,raw})');assert.equal(app.state.graph.states.length,8);
});
test('field errors enable the real description toggle on the clone only',async()=>{
  const app=fixture(),p=plan();p.states.find(s=>s.id==='invalid').errors=[{field:'contact',text:'Проверьте контакт'}];await ready(app,p);await app.run('featureUserflow.create()');
  const screen=app.page.children.find(n=>n.getPluginData?.('ctd-flow-state-id')==='invalid'),field=screen.children[0].children[0];
  assert.equal(field.componentProperties['Description#p'].value,'Проверьте контакт');assert.equal(field.componentProperties['ShowDescription#p'].value,true);
  assert.equal(app.leaves[0].componentProperties['ShowDescription#p'].value,false);
});
test('fallback errors are visible callouts outside the form without overlapping following fields',async()=>{
  const app=fixture(),p=plan();delete app.leaves[0].componentProperties['Description#p'];app.leaves[0].y=0;app.leaves[1].y=56;
  p.states.find(s=>s.id==='invalid').errors=[{field:'contact',text:'Проверьте контакт'}];await ready(app,p);await app.run('featureUserflow.create()');
  const screen=app.page.children.find(n=>n.getPluginData?.('ctd-flow-state-id')==='invalid'),note=app.page.children.find(n=>n.getPluginData?.('ctd-flow-error-owner')===screen.id);
  assert.ok(note);assert.ok(note.x>=screen.x+screen.width);assert.equal(note.parent,app.page);
});
test('async generation rejects an older context without overwriting the fresh graph or pin',async()=>{
  const app=fixture();await ready(app);let changed=false,fresh;
  app.pixso.onSet=()=>{if(changed)return;changed=true;app.run('workspaceV3.state.revision++;featureUserflow.lock();workspaceV3.state.graph={fresh:true}');fresh=app.state.graph;};
  await assert.rejects(app.run('featureUserflow.create()'),/контекст сценария изменился/);assert.equal(app.page.children.length,1);assert.equal(app.state.graph,fresh);assert.equal(app.state.revision,2);assert.ok(app.state.flowBaseline);
});

test('distinct consent scenario reveals dependent group, resets it and preserves separate branch visibility',async()=>{
  const app=fixture(true);app.source.appendChild(app.leaves[1]);app.source.children[0].visible=false;
  const p={entryStateIds:['initial'],states:[
    {id:'initial',name:'Согласие не дано',kind:'default',baseStateId:null},
    {id:'consent',name:'Согласие открывает подробности',kind:'interaction',baseStateId:'initial',values:{agreed:true},visible:{group:true}},
    {id:'details',name:'Дата заполнена',kind:'interaction',baseStateId:'consent',values:{appointment:'12 декабря'}},
    {id:'reset',name:'Отказ очищает дату',kind:'interaction',baseStateId:'details',values:{agreed:false,appointment:''},visible:{group:false}},
    {id:'declined',name:'Отказ без подробностей',kind:'interaction',baseStateId:'initial',values:{agreed:false}}
  ],transitions:[
    {id:'accept',from:'initial',to:'consent',event:'Дать согласие'},
    {id:'decline',from:'initial',to:'declined',event:'Отказаться'},
    {id:'fill',from:'consent',to:'details',event:'Выбрать дату'},
    {id:'cancel',from:'details',to:'reset',event:'Снять согласие'},
    {id:'again',from:'reset',to:'consent',event:'Дать согласие повторно'}
  ],questions:[],limitations:[]};
  await ready(app,p);const before=app.run('layoutSignature(pixso.getNodeById(workspaceV3.state.form.rootId))');
  const result=await app.run('featureUserflow.create()');assert.equal(result.count,5);assert.equal(result.edges,5);
  const groupFor=id=>app.page.children.find(n=>n.getPluginData?.('ctd-flow-state-id')===id).children[0];
  assert.equal(groupFor('details').visible,true);assert.equal(groupFor('details').children[0].componentProperties['Value#p'].value,'12 декабря');
  assert.equal(groupFor('reset').visible,false);assert.equal(groupFor('reset').children[0].componentProperties['Value#p'].value,'');
  assert.equal(groupFor('declined').visible,false);assert.equal(groupFor('declined').children[0].componentProperties['Value#p'].value,'');
  assert.equal(app.run('layoutSignature(pixso.getNodeById(workspaceV3.state.form.rootId))'),before);
});
