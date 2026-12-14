const test=require('node:test');const assert=require('node:assert/strict');
const vm=require('node:vm');const fs=require('node:fs');
function product(){
  const messages=[],nodes=new Map(),storage=new Map();let sequence=0;
  const page={id:'page',type:'PAGE',children:[],selection:[],appendChild(n){n.parent?.children?.splice(n.parent.children.indexOf(n),1);this.children.push(n);n.parent=this;}};
  function node(type,name,parent=page){
    const data={};const n={id:'node-'+(++sequence),type,name,x:0,y:0,width:600,height:48,visible:true,locked:false,children:[],layoutMode:'VERTICAL',fills:[],
      appendChild(c){if(c.parent){const i=c.parent.children.indexOf(c);if(i>=0)c.parent.children.splice(i,1);}this.children.push(c);c.parent=this;},
      insertChild(i,c){this.appendChild(c);this.children.splice(this.children.indexOf(c),1);this.children.splice(i,0,c);},
      getPluginData:k=>data[k]||'',setPluginData:(k,v)=>{data[k]=v;},
      resizeWithoutConstraints(w,h){this.width=w;this.height=h;},resize(w,h){this.width=w;this.height=h;},
      remove(){for(const c of [...this.children])c.remove();if(this.parent){const i=this.parent.children.indexOf(this);if(i>=0)this.parent.children.splice(i,1);}this.removed=true;},
      setProperties(values){for(const [k,v]of Object.entries(values)){if(!this.componentProperties?.[k])throw Error('Unknown property '+k);this.componentProperties[k].value=v;}},
      clone(){const c=node(this.type,this.name,this.parent);for(const k of ['x','y','width','height','visible','locked','layoutMode'])c[k]=this[k];for(const[k,v]of Object.entries(data))c.setPluginData(k,v);c.componentProperties=JSON.parse(JSON.stringify(this.componentProperties||{}));c.mainComponent=this.mainComponent;for(const child of [...this.children])c.appendChild(child.clone());return c;}
    };nodes.set(n.id,n);parent?.appendChild(n);return n;
  }
  const definitions={
    field:{name:'TextField',properties:{'Label#f':{type:'TEXT',defaultValue:'Поле'},'Value#f':{type:'TEXT',defaultValue:''},'Description#f':{type:'TEXT',defaultValue:''},'ShowDescription#f':{type:'BOOLEAN',defaultValue:false},'Required#f':{type:'BOOLEAN',defaultValue:false}}},
    button:{name:'Button',properties:{'Text#b':{type:'TEXT',defaultValue:'Button'}}},
    island:{name:'Island',properties:{'Title#i':{type:'TEXT',defaultValue:'Группа'},'ShowTitle#i':{type:'BOOLEAN',defaultValue:false}}}
  };
  const components={};for(const[key,d]of Object.entries(definitions)){
    const component={id:'component-'+key,key,name:d.name,type:'COMPONENT',componentPropertyDefinitions:d.properties,
      createInstance(){const n=node('INSTANCE',d.name);n.mainComponent=component;n.componentProperties=Object.fromEntries(Object.entries(d.properties).map(([k,p])=>[k,{type:p.type,value:p.defaultValue}]));return n;}};
    components[key]=component;nodes.set(component.id,component);
  }
  const frame=node('FRAME','Заявка');frame.height=700;const body=node('FRAME','BodyPage',frame);
  const pixso={root:{getPluginData:k=>storage.get(k)||'',setPluginData:(k,v)=>storage.set(k,v)},showUI(){},ui:{postMessage:m=>messages.push(m)},currentPage:page,
    getNodeById:id=>nodes.get(id),importComponentByKeyAsync:async key=>components[key],createFrame:()=>node('FRAME','Frame'),createText:()=>node('TEXT','Text'),createLine:()=>node('LINE','Line'),loadFontAsync:async()=>{},viewport:{center:{x:0,y:0},scrollAndZoomIntoView(){}}};
  const ctx=vm.createContext({pixso,__html__:'',setTimeout,clearTimeout,console});
  vm.runInContext(fs.readFileSync('v2/main.js','utf8'),ctx);
  ctx.assets=Object.entries(definitions).map(([key,d])=>({key,name:d.name,type:'COMPONENT'}));ctx.rootId=frame.id;
  const run=code=>vm.runInContext(code,ctx);
  run('activeLibraryAssets=assets;activeFormId=rootId');
  async function command(type,data={}){ctx.input={type,...data};const before=messages.length;await run('handleMessage(input)');const failure=messages.slice(before).find(m=>m.type==='error');if(failure)throw Error(failure.message);}
  return {run,command,ctx,messages,frame,body,page,nodes,storage};
}
test('assembled product: long document → two Islands with automatic text → cumulative full graph → persisted project',async()=>{
  const app=product();
  await app.command('featureSetContext',{brief:'Создать заявку',constraints:'Телефон обязателен',mode:'create'});
  await app.command('featureImportDocument',{name:'Требования.txt',format:'txt',text:'Исходные требования '.repeat(1600)+'Последнее требование: подтверждение заявки.'});
  const doc=app.run('workspaceV3.state.documents[0].id');await app.command('featureExtractDocument',{documentId:doc});
  for(let n=0;n<20;n++){
    const pending=app.run('workspaceV3.state.documents[0].chunks.find(c=>c.pending)');
    if(pending){await app.command('featureReviewDocument',{requestId:pending.pending.requestId,raw:JSON.stringify({requirements:[{id:'r',kind:'field',text:'Проверяемое требование '+n,sourceRefs:[pending.blockIds[0]]}],questions:[]})});continue;}
    const reconciliation=app.run('workspaceV3.state.documents[0].reconciliation');
    if(reconciliation?.pending){await app.command('featureReviewDocument',{requestId:reconciliation.pending.requestId,raw:JSON.stringify({reviewedRequirementIds:reconciliation.requirementIds,conflicts:[],questions:[]})});continue;}
    break;
  }
  assert.equal(app.run('workspaceV3.state.documents[0].status'),'done');
  assert.ok(app.run('workspaceV3.state.requirements.length')>=3);
  await app.command('featurePlanForm',{mode:'create',task:'Форма заявки с контактом и датой'});
  let request=app.messages.filter(m=>m.type==='featureModelRequest').at(-1);
  await app.command('featureReviewForm',{requestId:request.requestId,raw:JSON.stringify({groups:[{id:'contact-group',title:'Контакт',key:'island',properties:{'ShowTitle#i':true}},{id:'details-group',title:'Детали',key:'island'}],items:[{id:'contact',parentId:'contact-group',key:'field',component:'TextField',text:'Контакт',required:true,description:'Как к вам обращаться'},{id:'date',parentId:'details-group',key:'field',component:'TextField',text:'Дата'},{id:'submit',key:'button',component:'Button',text:'Отправить'}]})});
  await app.command('featureApplyForm');
  assert.equal(app.run('featureForms.fields(pixso.getNodeById(rootId)).length'),3);
  assert.equal(app.run('featureForms.registry(pixso.getNodeById(rootId)).filter(n=>n.kind==="group").length'),2);
  assert.equal(app.run('featureForms.fields(pixso.getNodeById(rootId))[0].currentCopy.label'),'Контакт');
  await app.command('featureLockLayout');const signature=app.run('layoutSignature(pixso.getNodeById(rootId))');
  await app.command('featurePlanFlow');request=app.messages.filter(m=>m.type==='featureModelRequest').at(-1);
  const graph={entryStateIds:['default'],states:[{id:'default',name:'Начало',kind:'default',baseStateId:null},{id:'contact-filled',name:'Контакт',kind:'interaction',baseStateId:'default',values:{contact:'Анна'}},{id:'date-filled',name:'Дата',kind:'interaction',baseStateId:'contact-filled',values:{date:'10.12.2026'}},{id:'failed',name:'Технический сбой',kind:'system-error',baseStateId:'date-filled',notification:{message:'Не удалось отправить. Повторите попытку.'}},{id:'processing',name:'Обработка',kind:'processing',baseStateId:'date-filled',status:{title:'Заявка обрабатывается',message:'Ожидайте результат',actions:['К списку']}}],transitions:[{id:'a',from:'default',to:'contact-filled',event:'Ввести контакт'},{id:'b',from:'contact-filled',to:'date-filled',event:'Ввести дату'},{id:'c',from:'date-filled',to:'failed',event:'Отправка завершилась техническим сбоем'},{id:'d',from:'date-filled',to:'processing',event:'Заявка принята'}],questions:[],limitations:[]};
  await app.command('featureReviewFlow',{requestId:request.requestId,raw:JSON.stringify(graph)});
  await app.command('featureCreateFlow');
  assert.equal(app.messages.filter(m=>m.type==='featureFlowCreated').at(-1).count,5);
  assert.equal(app.run('layoutSignature(pixso.getNodeById(rootId))'),signature);
  assert.equal(app.run("featureUserflow.materialize(workspaceV3.state.graph,'date-filled').values.contact"),'Анна');
  const session=app.run('sessionId');app.run('newSession()');app.ctx.saved=session;await app.run('restoreSession(saved)');
  assert.equal(app.run('workspaceV3.state.graph.states.length'),5);
  assert.equal(app.frame.locked,true);
  assert.equal(app.run('workspaceV3.state.documents[0].status'),'done');
});
