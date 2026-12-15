'use strict';
const test=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const vm=require('node:vm');

function fixture() {
  const all=new Map(),messages=[],requests=[];let serial=0,fail=null;
  const page={id:'page',type:'PAGE',children:[],selection:[],appendChild(n){attach(this,n);}};
  all.set(page.id,page);
  function attach(parent,n,index) {
    if(fail && fail(parent,n))throw new Error('injected append failure');
    if(n.parent){const i=n.parent.children.indexOf(n);if(i>=0)n.parent.children.splice(i,1);}
    n.parent=parent;if(index===undefined)parent.children.push(n);else parent.children.splice(index,0,n);
  }
  function node(type,name='') {
    const data={};const n={id:'n'+(++serial),type,name,x:0,y:0,width:600,height:48,layoutMode:'VERTICAL',visible:true,locked:false,children:[],fills:[],
      getPluginData:k=>data[k] || '',setPluginData(k,v){data[k]=v;},
      appendChild(child){attach(this,child);},insertChild(i,child){attach(this,child,i);},
      resizeWithoutConstraints(w,h){this.width=w;this.height=h;},
      remove(){if(this.parent){const i=this.parent.children.indexOf(this);if(i>=0)this.parent.children.splice(i,1);}this.parent=null;this.removed=true;for(const c of this.children.slice())c.remove();},
      setProperties(values){for(const [k,v] of Object.entries(values)){if(!Object.hasOwn(this.componentProperties || {},k))throw new Error('Unknown prop');this.componentProperties[k].value=v;}}
    };all.set(n.id,n);page.appendChild(n);return n;
  }
  const specs={
    text:{name:'TextField',props:{'Label#text':{type:'TEXT',defaultValue:'Label'},'Placeholder#text':{type:'TEXT',defaultValue:''},'Value#text':{type:'TEXT',defaultValue:''},'ShowLabel#text':{type:'BOOLEAN',defaultValue:false},'Required#text':{type:'BOOLEAN',defaultValue:false},'Description#text':{type:'TEXT',defaultValue:''},'ShowDescription#text':{type:'BOOLEAN',defaultValue:false},'ReadOnly#text':{type:'BOOLEAN',defaultValue:false}}},
    number:{name:'NumberField',props:{'Label#num':{type:'TEXT',defaultValue:'Number'},'Value#num':{type:'TEXT',defaultValue:''}}},
    button:{name:'Button',props:{'Text#button':{type:'TEXT',defaultValue:'Button'},'Disabled#button':{type:'BOOLEAN',defaultValue:false}}},
    island:{name:'Island',props:{'Title#island':{type:'TEXT',defaultValue:'Заголовок'},'Expanded#island':{type:'BOOLEAN',defaultValue:false}}}
  };
  const components={};for(const [key,s] of Object.entries(specs)) {
    const c=node('COMPONENT',s.name);c.key=key;c.componentPropertyDefinitions=s.props;
    c.createInstance=()=>{
      const n=node('INSTANCE',s.name);n.mainComponent=c;n.componentProperties=Object.fromEntries(Object.entries(s.props).map(([k,p])=>[k,{type:p.type,value:p.defaultValue}]));
      if(key==='island'){const content=node('FRAME','Content');const t=node('TEXT','Placeholder');t.characters='Sample';content.appendChild(t);n.appendChild(content);}
      return n;
    };components[key]=c;
  }
  const root=node('FRAME','Заявка'),body=node('FRAME','BodyPage');root.height=700;root.appendChild(body);page.selection=[root];
  const pixso={showUI(){},ui:{postMessage:m=>messages.push(m)},currentPage:page,getNodeById:id=>all.get(id) || null,createFrame:()=>node('FRAME'),createText:()=>node('TEXT'),loadFontAsync:async()=>{},
    importComponentByKeyAsync:async key=>{if(!components[key])throw new Error('Missing component');return components[key];},viewport:{scrollAndZoomIntoView(){}}};
  const ctx=vm.createContext({pixso,__html__:'',console,setTimeout,clearTimeout});
  let main=fs.readFileSync('v2/main.js','utf8');
  main=main.split('// BEGIN GENERATED WORKSPACE FEATURES')[0];
  vm.runInContext(main,ctx);
  ctx.assets=Object.entries(specs).map(([key,s])=>({key,type:'COMPONENT',name:s.name}));ctx.rootID=root.id;
  vm.runInContext(`activeFormId=rootID;activeLibraryAssets=assets;const workspaceV3={state:{revision:1,brief:'',mode:'create',documents:[],requirements:[],decisions:[],questions:[],form:null,graph:null},persist(){},emit(type,data){send(type,data)},requestModel(kind,prompt,context){const id='request-'+(testRequests.length+1);testRequests.push({id,kind,prompt,context});return id;},requirementsContext(){return '{}'},changed(){this.state.revision++;this.state.graph=null;}};`,Object.assign(ctx,{testRequests:requests}));
  vm.runInContext(fs.readFileSync('v2/features/forms.js','utf8'),ctx);
  return {ctx,run:s=>vm.runInContext(s,ctx),root,body,page,components,messages,requests,node,all,setFail:f=>{fail=f;}};
}
function plan() {return {reply:'Форма заявки',groups:[{id:'recipient',title:'Получатель'},{id:'service',title:'Услуга'}],items:[{id:'name',parentId:'recipient',key:'text',component:'TextField',text:'Имя получателя',placeholder:'Как к вам обращаться',value:''},{id:'amount',parentId:'service',key:'number',component:'NumberField',text:'Количество',value:''},{id:'submit',parentId:'service',key:'button',component:'Button',text:'Отправить заявку'}]};}
test('compact form request keeps every key and purpose without duplicate catalog columns',async()=>{
  const a=fixture();await a.run("featureForms.request({task:'Новая форма',mode:'create'})");
  const prompt=a.requests.at(-1).prompt;
  const lines=prompt.split('\n');
  const data=lines.map(line=>{try{return JSON.parse(line);}catch{return null;}}).find(value=>value?.catalog);
  assert.equal(data.catalog.length,4);
  assert.deepEqual(Array.from(data.catalog.map(row=>row.key)).sort(),['button','island','number','text']);
  assert.ok(data.catalog.every(row=>row.component&&!Object.hasOwn(row,'id')));
  assert.equal(typeof data.requirements,'object');
  const knowledge=JSON.parse(lines.at(-1)).triplexKnowledge;
  assert.equal(knowledge.components.length,4);
  assert.ok(knowledge.components.every(row=>row.use));
  assert.equal(knowledge.distinctions,undefined);
});
test('message text maps to a real display property without assigning input field metadata',()=>{
  const a=fixture();
  a.run(`globalThis.notice={name:'AlertContext',type:'COMPONENT',componentPropertyDefinitions:{'Message#notice':{type:'TEXT',defaultValue:''}}}`);
  assert.equal(a.run(`featureForms.automaticValues({component:'AlertContext',text:'Расчётный счёт не найден'},notice)['Message#notice']`),'Расчётный счёт не найден');
  assert.throws(()=>a.run(`featureForms.automaticValues({component:'TextField',text:'Расчётный счёт не найден'},notice)`),/Доступные TEXT: Message#notice/);
});
test('component identity tolerates canonical formatting but rejects another type with exact diagnostic',async()=>{
  const a=fixture(),p=plan();p.items[0].component=' text field ';p.items[1].component='NUMBER-FIELD';
  await propose(a,p);await a.run('featureForms.apply()');
  assert.equal(a.run('featureForms.fields(pixso.getNodeById(rootID)).length'),3);
  const b=fixture(),bad=plan();bad.items[0].component='Button';b.ctx.payload=bad;
  await b.run("featureForms.request({task:'Форма',mode:'create'})");
  await b.run('featureForms.review({requestId:testRequests.at(-1).id,raw:JSON.stringify(payload)})');
  await assert.rejects(b.run('featureForms.review({requestId:testRequests.at(-1).id,raw:JSON.stringify(payload)})'),/ключ text относится к.*TextField.*Button/);
});
test('nested selected frame is accepted but another page and selected instance are rejected',()=>{
  const a=fixture(),container=a.node('FRAME','Обёртка');container.appendChild(a.root);
  assert.equal(a.run('featureForms.inspect().rootId'),a.root.id);
  const other=a.node('PAGE','Другая страница');other.appendChild(a.root);
  assert.throws(()=>a.run('featureForms.inspect()'),/текущую страницу/);
  a.page.selection=[a.components.button.createInstance()];
  assert.throws(()=>a.run('featureForms.inspect()'),/INSTANCE/);
});
test('empty form reloads the catalog from its placed LightBox or subscribed Triplex library',async()=>{
  const a=fixture();
  a.run(`activeLibraryAssets=[];activeLightboxComponent={getLibraryInfoAsync:async()=>({key:'triplex'})};pixso.getLibraryByKeyAsync=async()=>({componentList:assets})`);
  await a.run(`featureForms.request({task:'Форма заявки',mode:'create'})`);
  assert.ok(a.requests.at(-1).prompt.includes('TextField'));
  a.run(`activeLibraryAssets=[];activeLightboxComponent=null;pixso.getLibraryListAsync=async()=>[{key:'triplex',name:'Triplex',subscribed:true}]`);
  await a.run(`featureForms.request({task:'Ещё форма',mode:'create'})`);
  assert.ok(a.requests.at(-1).prompt.includes('TextField'));
});
async function propose(app,p=plan(),mode='create',task='Создай форму заявки') {
  app.ctx.payload=p;await app.run(`featureForms.request({task:${JSON.stringify(task)},mode:${JSON.stringify(mode)}})`);
  const result=await app.run(`featureForms.review({requestId:testRequests.at(-1).id,raw:JSON.stringify(payload)})`);
  if(result.repairing)return app.run(`featureForms.review({requestId:testRequests.at(-1).id,raw:JSON.stringify(payload)})`);
  return result;
}

test('creates actual Island instances with auto-populated text and Boolean properties, no per-field confirmation',async()=>{
  const a=fixture();await propose(a);await a.run('featureForms.apply()');
  const groups=a.run('featureForms.registry(pixso.getNodeById(rootID)).filter(e=>e.kind==="group")');
  assert.equal(groups.length,2);assert.ok(groups.every(g=>g.node.type==='INSTANCE' && g.node.mainComponent.key==='island'));
  const fields=a.run('featureForms.fields(pixso.getNodeById(rootID))');assert.equal(fields.length,3);
  assert.equal(fields.find(f=>f.field==='submit').label,'Отправить заявку');
  assert.equal(fields.find(f=>f.field==='name').properties['ShowLabel#text'].value,true);
  assert.equal(fields.find(f=>f.field==='name').properties['Placeholder#text'].value,'Как к вам обращаться');
  assert.equal(a.run('workspaceV3.state.form.registry.length'),5);
  assert.equal(a.root.locked,false);
});

test('supports a different form with 25 fields, nested groups and no report-specific identifiers',async()=>{
  const a=fixture(),p={groups:[{id:'contacts',title:'Контакты'},{id:'address',title:'Адрес',parentId:'contacts'}],items:Array.from({length:25},(_,i)=>({id:'f'+i,parentId:i<10?'contacts':'address',key:'text',component:'TextField',text:'Параметр '+i}))};
  await propose(a,p);await a.run('featureForms.apply()');
  const result=a.run('featureForms.fields(pixso.getNodeById(rootID))');assert.equal(result.length,25);
  assert.equal(a.run('workspaceV3.state.form.registry.find(e=>e.id==="address").parentId'),'contacts');
  assert.ok(result.every(f=>f.label.startsWith('Параметр')));
});

test('adoption reads live text, traverses Island but treats unknown instances as opaque',async()=>{
  const a=fixture(),island=a.components.island.createInstance(),field=a.components.text.createInstance(),foreign=a.node('INSTANCE','Custom unknown'),foreignChild=a.components.text.createInstance();
  a.body.appendChild(island);island.children[0].appendChild(field);a.body.appendChild(foreign);foreign.appendChild(foreignChild);field.componentProperties['Label#text'].value='Ручная подпись';
  const before=JSON.stringify({name:a.root.name,children:a.root.children.map(n=>n.id),field:field.componentProperties});
  await a.run('featureForms.adopt({rootId:rootID})');
  assert.equal(a.run('featureForms.fields(pixso.getNodeById(rootID)).length'),1);
  assert.equal(a.run('featureForms.fields(pixso.getNodeById(rootID))[0].label'),'Ручная подпись');
  assert.equal(a.run('workspaceV3.state.form.mode'),'edit');
  assert.equal(JSON.stringify({name:a.root.name,children:a.root.children.map(n=>n.id),field:field.componentProperties}),before);
  assert.equal(foreign.getPluginData('ctd-semantic-kind'),'opaque');
});

test('edit updates addressed field and preserves other fields, text layers and unknown elements',async()=>{
  const a=fixture();await propose(a);await a.run('featureForms.apply()');
  const other=a.run('featureForms.registry(pixso.getNodeById(rootID)).find(e=>e.id==="amount").node');
  other.componentProperties['Label#num'].value='Ручное количество';const foreign=a.node('TEXT','Пояснение');foreign.characters='Не менять';a.body.appendChild(foreign);
  await propose(a,{reply:'Обновление',changes:[{op:'update',id:'name',text:'Имя клиента'}]},'edit','Измени имя получателя на Имя клиента');
  await a.run('featureForms.apply()');
  assert.equal(a.run('featureForms.fields(pixso.getNodeById(rootID)).find(f=>f.field==="name").label'),'Имя клиента');
  assert.equal(other.componentProperties['Label#num'].value,'Ручное количество');assert.equal(foreign.characters,'Не менять');assert.equal(foreign.parent,a.body);
  assert.equal(a.run('featureForms.fields(pixso.getNodeById(rootID)).length'),3);
});

test('create failure inside Island rolls back all new nodes without detaching instances',async()=>{
  const a=fixture();await propose(a);const oldChildren=a.body.children.slice();
  a.setFail((parent,n)=>parent.name==='Content' && n.name==='NumberField');
  await assert.rejects(a.run('featureForms.apply()'),/injected/);
  assert.deepEqual(a.body.children,oldChildren);assert.equal(a.run('workspaceV3.state.form'),null);
});

test('failure after an existing update and move restores properties, order and parent',async()=>{
  const a=fixture();await propose(a);await a.run('featureForms.apply()');
  const target=a.run('featureForms.registry(pixso.getNodeById(rootID)).find(e=>e.id==="name").node'),parent=target.parent,before=JSON.stringify(target.componentProperties),original=parent.children.slice();
  await propose(a,{changes:[{op:'update',id:'name',text:'Новый текст'},{op:'move',id:'amount',parentId:'recipient'}]},'edit','Измени имя и перенеси количество');
  a.setFail((p,n)=>p===parent && n.name==='NumberField');
  await assert.rejects(a.run('featureForms.apply()'),/injected/);
  assert.equal(JSON.stringify(target.componentProperties),before);assert.equal(target.parent,parent);assert.deepEqual(parent.children,original);
});

test('stale canvas or changed requirements cannot apply a previous plan',async()=>{
  const a=fixture();await propose(a);a.root.width++;
  await assert.rejects(a.run('featureForms.apply()'),/Макет изменился/);
  const b=fixture();await propose(b);b.run('workspaceV3.state.revision++');
  await assert.rejects(b.run('featureForms.apply()'),/Требования/);
});

test('invalid identity, cycles, unknown properties and implicit deletion reject before canvas changes',async()=>{
  for(const p of [
    {groups:[],items:[{id:'x',key:'missing',component:'TextField',text:'X'}]},
    {groups:[{id:'a',title:'A',parentId:'b'},{id:'b',title:'B',parentId:'a'}],items:[{id:'x',key:'text',component:'TextField',text:'X'}]},
    {groups:[],items:[{id:'x',key:'text',component:'TextField',text:'X',properties:{Unknown:true}}]}
  ]) {const a=fixture();await assert.rejects(propose(a,p));assert.equal(a.body.children.length,0);}
  const a=fixture();await propose(a);await a.run('featureForms.apply()');
  await assert.rejects(propose(a,{changes:[{op:'remove',id:'name'}]},'edit','Измени имя'),/Удаление/);
  assert.equal(a.run('featureForms.fields(pixso.getNodeById(rootID)).length'),3);
});

test('native semantic sections are explicit when Island is absent, existing Island never detached',async()=>{
  const a=fixture();a.run('activeLibraryAssets=assets.filter(a=>a.key!=="island")');
  await propose(a);await a.run('featureForms.apply()');
  const form=a.run('workspaceV3.state.form');assert.equal(form.limitations.length,2);
  assert.ok(a.run('featureForms.registry(pixso.getNodeById(rootID)).filter(e=>e.kind==="group").every(e=>e.node.type==="FRAME")'));
});

test('adoption repairs duplicated semantic IDs without changing library instances',async()=>{
  const a=fixture(),one=a.components.text.createInstance(),two=a.components.text.createInstance();a.body.appendChild(one);a.body.appendChild(two);
  for(const n of [one,two]){n.setPluginData('ctd-semantic-id','duplicate');n.setPluginData('ctd-semantic-kind','component');}
  await a.run('featureForms.adopt({rootId:rootID})');
  assert.notEqual(one.getPluginData('ctd-semantic-id'),two.getPluginData('ctd-semantic-id'));
  assert.equal(one.type,'INSTANCE');assert.equal(two.type,'INSTANCE');assert.equal(a.run('featureForms.fields(pixso.getNodeById(rootID)).length'),2);
});

test('combined group moves cannot create cycles and edits cannot target removed groups',async()=>{
  const a=fixture();await propose(a);await a.run('featureForms.apply()');
  await assert.rejects(propose(a,{changes:[{op:'move',id:'recipient',parentId:'service'},{op:'move',id:'service',parentId:'recipient'}]},'edit','Переставь группы'),/цикл/);
  await assert.rejects(propose(a,{changes:[{op:'remove',id:'recipient',confirmed:true},{op:'update',id:'name',text:'Новое'}]},'edit','Удали группу и измени поле'),/удаляемой/);
  assert.equal(a.run('featureForms.fields(pixso.getNodeById(rootID)).length'),3);
});

test('explicit deletion removes only the named field and insertion uses stable unique identity',async()=>{
  const a=fixture();await propose(a);await a.run('featureForms.apply()');
  await propose(a,{changes:[{op:'remove',id:'name',confirmed:true},{op:'insert',id:'email',parentId:'recipient',key:'text',component:'TextField',text:'Электронная почта'}]},'edit','Удали имя и добавь электронную почту');
  await a.run('featureForms.apply()');
  const ids=a.run('featureForms.fields(pixso.getNodeById(rootID)).map(f=>f.field)');
  assert.equal(ids.length,3);assert.ok(ids.includes('email'));assert.ok(!ids.includes('name'));assert.ok(ids.includes('amount'));
});

test('late emit failure restores actual deleted nodes and retains retryable plan',async()=>{
  const a=fixture();await propose(a);await a.run('featureForms.apply()');
  const target=a.run('featureForms.registry(pixso.getNodeById(rootID)).find(e=>e.id==="name").node'),parent=target.parent,before=parent.children.slice();
  await propose(a,{changes:[{op:'remove',id:'name',confirmed:true}]},'edit','Удали имя');
  a.run('const savedEmit=workspaceV3.emit;workspaceV3.emit=function(type,data){if(type==="featureFormApplied")throw new Error("emit failed");return savedEmit(type,data)}');
  await assert.rejects(a.run('featureForms.apply()'),/emit failed/);
  assert.notEqual(target.removed,true);assert.equal(target.parent,parent);assert.deepEqual(parent.children,before);
  assert.equal(a.run('featureForms.fields(pixso.getNodeById(rootID)).length'),3);
  a.run('workspaceV3.emit=savedEmit');await a.run('featureForms.apply()');assert.equal(target.removed,true);
});
test('Island without TEXT properties receives a visible native heading',async()=>{
  const a=fixture();delete a.components.island.componentPropertyDefinitions['Title#island'];
  await propose(a);await a.run('featureForms.apply()');
  const group=a.run('featureForms.registry(pixso.getNodeById(rootID)).find(e=>e.id==="recipient").node');
  assert.equal(group.type,'INSTANCE');
  const content=group.children.find(n=>n.name==='Content');
  assert.equal(content.children[0].characters,'Получатель');
  assert.ok(content.children.some(n=>n.type==='INSTANCE'));
  assert.equal(Object.keys(group.componentProperties).some(k=>k.startsWith('Title')),false);
});
test('Island applies validated Boolean properties and rejects contradictory title properties',async()=>{
  const a=fixture(),p=plan();p.groups[0].properties={'Expanded#island':true,'Title#island':'Получатель'};
  await propose(a,p);await a.run('featureForms.apply()');
  const group=a.run('featureForms.registry(pixso.getNodeById(rootID)).find(e=>e.id==="recipient").node');
  assert.equal(group.componentProperties['Expanded#island'].value,true);assert.equal(group.componentProperties['Title#island'].value,'Получатель');
  const b=fixture(),bad=plan();bad.groups[0].properties={'Title#island':'Другой заголовок'};
  await assert.rejects(propose(b,bad),/противоречит/);assert.equal(b.body.children.length,0);
});
test('root-level edit insertion and movement use the same BodyPage as create',async()=>{
  const a=fixture();await propose(a);await a.run('featureForms.apply()');
  await propose(a,{changes:[{op:'insert',id:'email',parentId:null,key:'text',component:'TextField',text:'Почта'},{op:'move',id:'name',parentId:null}]},'edit','Добавь почту и вынеси имя из группы');
  await a.run('featureForms.apply()');
  const entries=a.run('featureForms.registry(pixso.getNodeById(rootID))');
  for(const id of ['email','name'])assert.equal(entries.find(e=>e.id===id).node.parent,a.body);
  assert.equal(a.run('workspaceV3.state.form.bodyId'),a.body.id);
});
test('adopted BodyPage is reused and a foreign saved body cannot receive edits',async()=>{
  const a=fixture();await a.run('featureForms.adopt({rootId:rootID})');
  await propose(a,{changes:[{op:'insert',id:'email',parentId:null,key:'text',component:'TextField',text:'Почта'}]},'edit','Добавь почту');
  await a.run('featureForms.apply()');assert.equal(a.body.children.length,1);
  const foreign=a.node('FRAME','Foreign');a.ctx.foreignID=foreign.id;a.run('workspaceV3.state.form.bodyId=foreignID');
  await propose(a,{changes:[{op:'insert',id:'phone',parentId:null,key:'text',component:'TextField',text:'Телефон'}]},'edit','Добавь телефон');
  await assert.rejects(a.run('featureForms.apply()'),/не принадлежит/);assert.equal(foreign.children.length,0);assert.equal(a.body.children.length,1);
});
test('visibility change invalidates a proposed form plan',async()=>{
  const a=fixture();await propose(a);a.body.visible=false;
  await assert.rejects(a.run('featureForms.apply()'),/Макет изменился/);assert.equal(a.body.children.length,0);
});

test('semantic helper, required and readOnly map to actual properties without assuming Label on Button',async()=>{
  const a=fixture(),p=plan();Object.assign(p.items[0],{description:'Укажите полное имя',required:true,readOnly:true});
  await propose(a,p);assert.match(a.requests.at(-1).prompt,/description/);assert.match(a.requests.at(-1).prompt,/readOnly/);
  await a.run('featureForms.apply()');
  const props=a.run('featureForms.fields(pixso.getNodeById(rootID)).find(f=>f.field==="name").properties');
  assert.equal(props['Description#text'].value,'Укажите полное имя');assert.equal(props['ShowDescription#text'].value,true);
  assert.equal(props['Required#text'].value,true);assert.equal(props['ReadOnly#text'].value,true);
  const button=a.run('featureForms.fields(pixso.getNodeById(rootID)).find(f=>f.field==="submit")');assert.equal(button.label,'Отправить заявку');assert.equal(button.properties['Label#text'],undefined);
});
test('placeholder alone does not enable description and unsupported semantic flags reject',async()=>{
  const a=fixture();await propose(a);await a.run('featureForms.apply()');
  assert.equal(a.run('featureForms.fields(pixso.getNodeById(rootID)).find(f=>f.field==="name").properties["ShowDescription#text"].value'),false);
  for(const field of [{required:true},{readOnly:true},{description:'Пояснение'}]) {
    const b=fixture(),p=plan();Object.assign(p.items[2],field);await assert.rejects(propose(b,p),/поддерживает|свойство/);assert.equal(b.body.children.length,0);
  }
  const b=fixture(),p=plan();Object.assign(p.items[0],{required:true,properties:{'Required#text':false}});await assert.rejects(propose(b,p),/противоречит/);
});

test('one automatic form correction uses authoritative task and accepts corrected valid plan',async()=>{
  const a=fixture();await a.run('featureForms.request({task:"Создай заявку",mode:"create"})');
  a.ctx.bad='{broken';const result=await a.run('featureForms.review({requestId:testRequests.at(-1).id,raw:bad})');assert.equal(result.repairing,true);
  assert.equal(a.requests.length,2);assert.match(a.requests[1].prompt,/Создай заявку/);assert.match(a.requests[1].prompt,/образец ошибочного ответа/);assert.equal(a.body.children.length,0);
  a.ctx.payload=plan();await a.run('featureForms.review({requestId:testRequests.at(-1).id,raw:JSON.stringify(payload)})');await a.run('featureForms.apply()');assert.equal(a.run('featureForms.fields(pixso.getNodeById(rootID)).length'),3);
});
test('second invalid form response stops and stale canvas never starts repair',async()=>{
  const a=fixture();await a.run('featureForms.request({task:"Создай заявку",mode:"create"})');
  await a.run('featureForms.review({requestId:testRequests.at(-1).id,raw:"{broken"})');
  await assert.rejects(a.run('featureForms.review({requestId:testRequests.at(-1).id,raw:"{broken"})'),/JSON/);assert.equal(a.requests.length,2);assert.equal(a.body.children.length,0);
  await assert.rejects(a.run('featureForms.review({requestId:testRequests.at(-1).id,raw:"{}"})'),/устаревшему/);
  const b=fixture();await b.run('featureForms.request({task:"Создай заявку",mode:"create"})');b.root.visible=false;
  await assert.rejects(b.run('featureForms.review({requestId:testRequests.at(-1).id,raw:"{broken"})'),/Макет изменился/);assert.equal(b.requests.length,1);
});

test('form review emit failure never requests a model repair',async()=>{
  const a=fixture();await a.run('featureForms.request({task:"Создай заявку",mode:"create"})');a.ctx.payload=plan();
  a.run('const savedEmit=workspaceV3.emit;workspaceV3.emit=()=>{throw Error("emit failed")}');
  await assert.rejects(a.run('featureForms.review({requestId:testRequests.at(-1).id,raw:JSON.stringify(payload)})'),/emit failed/);assert.equal(a.requests.length,1);assert.equal(a.body.children.length,0);
  a.run('workspaceV3.emit=savedEmit');await a.run('featureForms.review({requestId:testRequests.at(-1).id,raw:JSON.stringify(payload)})');await a.run('featureForms.apply()');
  assert.equal(a.run('featureForms.fields(pixso.getNodeById(rootID)).length'),3);
});
