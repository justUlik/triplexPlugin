const {test}=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const path=require('node:path');
const vm=require('node:vm');
const {labInspect}=require('../main.js');

const reportedLibraries=[
  {key:'flow',name:'03 user flow',subscribed:true},
  {key:'illustrations',name:'4 illustrations',subscribed:true},
  {key:'icons',name:'3 icons',subscribed:true},
  {key:'components',name:'1 components',subscribed:true},
  {key:'decoration',name:'оформление pixso',subscribed:true}
];
function freeze(value){
  if(!value||typeof value!=='object')return value;
  for(const key of Object.keys(value))value[key]=freeze(value[key]);
  return new Proxy(value,{set(){throw new Error('Pixso mutation');},deleteProperty(){throw new Error('Pixso mutation');}});
}
function fixture({name='Доставка',fields=[{key:'field-key',label:'Адрес'}],libraries=reportedLibraries,catalogs={},failures=[]}={}){
  const children=fields.map((field,index)=>({id:'i'+index,type:'INSTANCE',name:field.label,componentProperties:{'Label#1':{type:'TEXT',value:field.label}},mainComponent:{key:field.key,name:'TextField',...(field.owner!==undefined?{getLibraryInfoAsync:async()=>({key:field.owner})}:{}),...(field.ownerFails?{getLibraryInfoAsync:async()=>{throw new Error('Unavailable owner API');}}:{})},children:[]}));
  const frame=freeze({id:'frame',type:'FRAME',name,width:600,height:400,locked:false,children});
  const calls=[];
  const api={currentPage:{selection:[frame]},getLibraryListAsync:async()=>libraries,getLibraryByKeyAsync:async key=>{
    calls.push(key);if(failures.includes(key))throw new Error('Unreadable unrelated catalog');
    return{componentList:catalogs[key]||[{key:key+'-asset',name:'Body',type:'COMPONENT'}]};
  }};
  return{api,frame,calls};
}
const ambiguity=error=>{
  assert.equal(error.code,'LIBRARY_SELECTION_REQUIRED');assert.match(error.message,/Неоднозначная/);
  assert.deepEqual(error.libraries,reportedLibraries.map(({key,name})=>({key,name})));
  return true;
};

test('reported five libraries return structured choices rather than guessing components from a name',async()=>{
  const {api,calls}=fixture();
  await assert.rejects(labInspect(api),ambiguity);
  assert.deepEqual(calls,reportedLibraries.map(item=>item.key));
});

test('explicit choice reads only selected catalog for two different forms without any Pixso mutations',async()=>{
  for(const [name,label] of [['Доставка','Адрес получения'],['Оборудование','Дата возврата']]){
    const {api,frame,calls}=fixture({name,fields:[{key:'field-key',label}],failures:['flow','icons','illustrations','decoration']});
    const before=JSON.stringify(frame);
    const result=await labInspect(api,{libraryKey:'components'});
    assert.deepEqual(calls,['components']);assert.equal(result.readOnly,true);
    assert.equal(result.nodes[1].properties['Label#1'].value,label);
    assert.deepEqual(result.librarySelection,{key:'components',name:'1 components',method:'explicit'});
    assert.equal(JSON.stringify(frame),before);
  }
});

test('real component library owner wins before exact-key/name guesses and reads no unrelated catalogs',async()=>{
  const libraries=[{key:'owner',name:'Triplex old',subscribed:true},{key:'named',name:'Triplex new',subscribed:true}];
  const {api,calls}=fixture({libraries,fields:[{key:'field-key',label:'Имя',owner:'owner'}],catalogs:{named:[{key:'field-key',name:'TextField'}]},failures:['named']});
  const result=await labInspect(api);
  assert.equal(result.catalog.key,'owner');assert.equal(result.librarySelection.method,'instance-library');
  assert.deepEqual(calls,['owner']);
});

test('exact component key membership takes precedence over an unrelated Triplex name',async()=>{
  const libraries=[{key:'exact',name:'1 components',subscribed:true},{key:'named',name:'Triplex illustrative',subscribed:true}];
  const {api}=fixture({libraries,catalogs:{exact:[{key:'field-key',name:'TextField'}]}});
  const result=await labInspect(api);
  assert.equal(result.catalog.key,'exact');assert.equal(result.librarySelection.method,'component-key');
});

test('mixed component owners require explicit selection without choosing the majority',async()=>{
  const fields=[{key:'a',label:'Имя',owner:'components'},{key:'b',label:'Дата',owner:'components'},{key:'c',label:'Иконка',owner:'icons'}];
  const {api,calls}=fixture({fields});
  await assert.rejects(labInspect(api),ambiguity);assert.deepEqual(calls,[]);
  const result=await labInspect(api,{libraryKey:'components'});assert.equal(result.catalog.key,'components');
});

test('failed owner info falls back to actual component key; multiple exact catalogs still require selection',async()=>{
  const libraries=[{key:'one',name:'One',subscribed:true},{key:'two',name:'Two',subscribed:true}];
  const {api}=fixture({libraries,fields:[{key:'field-key',label:'Имя',ownerFails:true}],catalogs:{one:[{key:'field-key',name:'TextField'}]}});
  assert.equal((await labInspect(api)).catalog.key,'one');
  const duplicate=fixture({libraries,catalogs:{one:[{key:'field-key',name:'TextField'}],two:[{key:'field-key',name:'TextField'}]}});
  await assert.rejects(labInspect(duplicate.api),error=>error.code==='LIBRARY_SELECTION_REQUIRED');
});

test('stale or malformed explicit keys fail before reading any catalogs and never fall back',async()=>{
  for(const libraryKey of ['gone','',null,42,'   ']){
    const {api,calls}=fixture();
    await assert.rejects(labInspect(api,{libraryKey}),/библиотек/);
    assert.deepEqual(calls,[]);
  }
  const unsubscribed=fixture({libraries:[...reportedLibraries,{key:'inactive',name:'Inactive',subscribed:false}]});
  await assert.rejects(labInspect(unsubscribed.api,{libraryKey:'inactive'}),/не подключена/);assert.deepEqual(unsubscribed.calls,[]);
});

test('explicit empty/unreadable library errors identify the selected library without a fallback',async()=>{
  const empty=fixture({catalogs:{components:[]}});
  await assert.rejects(labInspect(empty.api,{libraryKey:'components'}),error=>error.code==='LIBRARY_CATALOG_EMPTY'&&/1 components/.test(error.message));
  assert.deepEqual(empty.calls,['components']);
  const failed=fixture({failures:['components']});
  await assert.rejects(labInspect(failed.api,{libraryKey:'components'}),error=>error.code==='LIBRARY_CATALOG_UNAVAILABLE'&&/1 components/.test(error.message));
  assert.deepEqual(failed.calls,['components']);
});

test('remaining auto fallbacks are sequential and unavailable API retains its explicit error',async()=>{
  const unique=fixture({libraries:[{key:'name',name:'Triplex.Next',subscribed:true},{key:'other',name:'Icons',subscribed:true}]});
  assert.equal((await labInspect(unique.api)).librarySelection.method,'unique-triplex-name');
  const only=fixture({libraries:[{key:'single',name:'Fields',subscribed:true}]});
  assert.equal((await labInspect(only.api)).librarySelection.method,'only-catalog');
  const missing=fixture();missing.api.getLibraryByKeyAsync=undefined;
  await assert.rejects(labInspect(missing.api,{libraryKey:'components'}),/API/);
});

test('a failed form catalog never makes a remaining icons catalog an automatic choice',async()=>{
  const libraries=[{key:'form',name:'1 components',subscribed:true},{key:'icons',name:'3 icons',subscribed:true}];
  const {api}=fixture({libraries,failures:['form']});
  await assert.rejects(labInspect(api),error=>error.code==='LIBRARY_SELECTION_REQUIRED'&&error.libraries.length===2);
  const exact=fixture({libraries,failures:['icons'],catalogs:{form:[{key:'field-key',name:'TextField'}]}});
  const result=await labInspect(exact.api);assert.equal(result.catalog.key,'form');assert.equal(result.librarySelection.method,'component-key');
});

test('repeated component owners are read once and stale choices return refreshed valid library options',async()=>{
  let ownerCalls=0;
  const component={key:'same-key',name:'TextField',getLibraryInfoAsync:async()=>{ownerCalls++;return{key:'components'};}};
  const {api}=fixture();
  api.currentPage.selection=[{id:'frame',type:'FRAME',name:'Form',children:[{id:'one',type:'INSTANCE',mainComponent:component},{id:'two',type:'INSTANCE',mainComponent:{...component}}]}];
  assert.equal((await labInspect(api)).catalog.key,'components');assert.equal(ownerCalls,1);
  const clean=fixture({libraries:[...reportedLibraries,{key:4,name:'Bad',subscribed:true},{key:'inactive',name:'Inactive',subscribed:false}]});
  await assert.rejects(labInspect(clean.api,{libraryKey:'gone'}),error=>{
    assert.equal(error.code,'LIBRARY_SELECTION_REQUIRED');assert.deepEqual(error.libraries,reportedLibraries.map(({key,name})=>({key,name})));return true;
  });
});

test('Pixso message handler forwards explicit choice and structured selection errors',async()=>{
  const {api}=fixture();const messages=[];
  const pixso={...api,showUI(){},ui:{postMessage:message=>messages.push(message)}};
  vm.runInNewContext(fs.readFileSync(path.join(__dirname,'..','main.js'),'utf8'),{pixso,__html__:'',module:{exports:{}}});
  await pixso.ui.onmessage({type:'labInspect',requestId:'choices'});
  assert.equal(messages[0].code,'LIBRARY_SELECTION_REQUIRED');assert.equal(messages[0].libraries.length,5);assert.equal(messages[0].requestId,'choices');
  await pixso.ui.onmessage({type:'labInspect',requestId:'selected',libraryKey:'components'});
  assert.equal(messages[1].requestId,'selected');assert.equal(messages[1].result.catalog.key,'components');assert.equal(messages[1].result.librarySelection.method,'explicit');
});

test('partial owner metadata cannot silently choose icons and successful auto reads retain manual choices',async()=>{
  const partial=fixture({fields:[{key:'form-field',label:'Имя',ownerFails:true},{key:'icon',label:'Иконка',owner:'icons'}],catalogs:{components:[{key:'form-field',name:'TextField'}],icons:[{key:'icon',name:'Icon'}]}});
  await assert.rejects(labInspect(partial.api),error=>error.code==='LIBRARY_SELECTION_REQUIRED');
  const known=fixture({fields:[{key:'form-field',label:'Имя',owner:'components'}]});
  const result=await labInspect(known.api);
  assert.equal(result.catalog.key,'components');assert.equal(result.librarySelection.method,'instance-library');
  assert.deepEqual(result.libraries,reportedLibraries.map(({key,name})=>({key,name})));
});

test('library listing is independent of selection/catalog APIs and reports filtered metadata counts',async()=>{
  const {labLibraries}=require('../main.js');const diagnostics={};
  const list=await labLibraries({getLibraryListAsync:async()=>[{key:'components',name:'Components',subscribed:true},{key:'off',name:'Off',subscribed:false},{name:'No key',subscribed:true}]},diagnostics);
  assert.deepEqual(list,[{key:'components',name:'Components'}]);
  assert.deepEqual(diagnostics,{responseType:'array',listedCount:3,subscribedCount:2,usableCount:1});
  await assert.rejects(labLibraries({}),/API/);
});
