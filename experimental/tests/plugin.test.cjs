const {test}=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const vm=require('node:vm');
const path=require('node:path');
const {labInspect,labCatalog}=require('../main.js');

function readonly(value){
  if(!value||typeof value!=='object')return value;
  for(const key of Object.keys(value))value[key]=readonly(value[key]);
  return new Proxy(value,{set(){throw new Error('Unexpected Pixso mutation');},deleteProperty(){throw new Error('Unexpected Pixso mutation');}});
}
function fixture(name,field,library='Triplex.Next'){
  const frame=readonly({id:'f',name,type:'FRAME',width:600,height:400,locked:false,children:[{id:'i',name:field,type:'INSTANCE',width:300,height:50,mainComponent:{key:'text-key',name:'TextField'},componentProperties:{'Label#1':{type:'TEXT',value:field}},children:[{id:'t',type:'TEXT',name:'Label',characters:field}]}]});
  const api={currentPage:{selection:[frame]},getLibraryListAsync:async()=>[{key:'lib',name:library,subscribed:true}],getLibraryByKeyAsync:async()=>({componentList:[{key:'set',name:'TextField',type:'COMPONENT_SET',variants:[{key:'text-key',name:'Default',type:'COMPONENT'}]}]})};
  return {api,frame};
}
test('E1 reads two distinct forms/catalogs without mutating Pixso objects',async()=>{
  for(const [name,field] of [['Доставка','Адрес получения'],['Бронирование','Дата возврата']]){
    const {api,frame}=fixture(name,field);const before=JSON.stringify(frame);
    const result=await labInspect(api);
    assert.equal(result.readOnly,true);assert.equal(result.nodes[1].properties['Label#1'].value,field);
    assert.equal(result.nodes[2].text,field);assert.equal(result.catalog.components[1].key,'text-key');
    assert.equal(JSON.stringify(frame),before);
  }
});
test('E1 refuses unsupported selection, unavailable and ambiguous libraries',async()=>{
  const {api}=fixture('Форма','Имя');
  for(const selection of [[],[{type:'INSTANCE'}],[{type:'FRAME'},{type:'FRAME'}]])await assert.rejects(labInspect({...api,currentPage:{selection}}),/FRAME/);
  await assert.rejects(labInspect({...api,getLibraryListAsync:undefined}),/API/);
  await assert.rejects(labInspect({...api,getLibraryListAsync:async()=>[]}),/каталог/);
  await assert.rejects(labInspect({...api,getLibraryListAsync:async()=>[{key:'one',name:'Triplex A',subscribed:true},{key:'two',name:'Triplex B',subscribed:true}]}),/Неоднозначная/);
});
test('E1 detects changed selection during async read and does not truncate huge text',async()=>{
  const {api}=fixture('Форма','Имя');
  api.getLibraryByKeyAsync=async()=>{api.currentPage.selection=[];return{componentList:[{key:'x',name:'TextField'}]};};
  await assert.rejects(labInspect(api),/Выделение изменилось/);
  const huge=fixture('Форма','x'.repeat(12001));await assert.rejects(labInspect(huge.api),/12000/);
  const cyclic={key:'a',name:'A'};cyclic.variants=[cyclic];assert.equal(labCatalog([cyclic],'lib').length,1);
});

function uiFixture(){
  const ids=[...fs.readFileSync(path.join(__dirname,'..','ui','App.jsx'),'utf8').matchAll(/\bid="([^"]+)"/g)].map(m=>m[1]);
  const elements=Object.fromEntries(ids.map(id=>[id,{id,value:id==='replayStage'?'E0':'',textContent:'',disabled:false,className:'',replaceChildren(...children){this.children=children;this.value=children[0]?.value||'';}}]));
  const calls=[],sent=[],listeners={},timers=new Map();let timerId=0;
  const queue=[];
  const parent={postMessage:message=>sent.push(message.pluginMessage)};
  const context={document:{getElementById:id=>elements[id],createElement:()=>({children:[],appendChild(child){this.children.push(child);},click(){}})},parent,
    window:{parent,addEventListener:(type,fn)=>listeners[type]=fn,removeEventListener:(type)=>delete listeners[type]},
    fetch:async(url,options)=>{calls.push({url,body:JSON.parse(options.body),headers:options.headers});const response=queue.shift();if(!response)throw new Error('No fake response');return{ok:response.ok!==false,status:response.status||200,json:async()=>response.data};},
    AbortController,Blob,URL,Date,JSON,setTimeout:fn=>{timers.set(++timerId,fn);return timerId;},clearTimeout:id=>timers.delete(id)};
  Object.assign(context.window,{AbortController,Blob,URL,setTimeout:context.setTimeout,clearTimeout:context.clearTimeout});
  context.module={exports:{}};
  vm.runInNewContext(fs.readFileSync(path.join(__dirname,'..','ui','ui.js'),'utf8'),context);
  const mount=()=>context.module.exports.mountLabUI({document:context.document,window:context.window,fetch:context.fetch});
  mount();
  const click=async id=>{if(elements[id].disabled)return;return elements[id].onclick();};
  const input=(id,value)=>{elements[id].value=value;elements[id].oninput?.();};
  const receive=data=>listeners.message({source:parent,data:{pluginMessage:data}});
  const change=(id,value)=>{elements[id].value=value;elements[id].onchange?.();};
  return{elements,calls,sent,queue,click,input,change,receive,remount:mount,expireTimers(){for(const callback of [...timers.values()])callback();timers.clear();}};
}
function answer(stage,valid=true){return{stage,prompt:'SKILL '+stage,skill:{name:'test',version:'1.0.0',hash:'abc'},raw:stage==='E0'?' {"ok":true}':'{"requirements":[],"questions":[]}',validation:{valid,errors:valid?[]:['bad']},metrics:{cliCalled:true}};}
async function pass0(ui){ui.input('token','secret');ui.queue.push({data:answer('E0')});await ui.click('run0');await ui.click('accept0');}
async function pass1(ui){await ui.click('inspect');ui.receive({type:'labInspection',requestId:ui.sent.at(-1).requestId,result:{readOnly:true,frame:{id:'f'}}});await ui.click('accept1');}
test('UI requires actual E0 response/manual acceptance and actual E1 before E2',async()=>{
  const ui=uiFixture();assert.equal(ui.elements.inspect.disabled,true);assert.equal(ui.elements.run2.disabled,true);
  ui.input('token','secret');ui.queue.push({data:{ok:true}});await ui.click('health');assert.equal(ui.elements.accept0.disabled,true);
  await pass0(ui);assert.equal(ui.elements.inspect.disabled,false);assert.equal(ui.elements.run2.disabled,true);
  await pass1(ui);ui.input('task','Нужна доставка');assert.equal(ui.elements.run2.disabled,false);
  ui.queue.push({data:answer('E2')});await ui.click('run2');await ui.click('accept2');assert.match(ui.elements.notice.textContent,/Запишите/);
  ui.input('review','Сверены поля и ветки');await ui.click('accept2');assert.match(ui.elements.status2.textContent,/Принято/);
  ui.input('task','Бронирование оборудования');assert.equal(ui.elements.accept2.disabled,true);assert.doesNotMatch(ui.elements.status2.textContent,/Принято/);
  assert.equal(ui.elements.review.value,'');assert.equal(ui.elements.inspect.disabled,false);
  ui.input('token','another');assert.equal(ui.elements.inspect.disabled,true);assert.equal(ui.elements.run2.disabled,true);
});
test('UI replay/preparation never qualifies as passed CLI, failure preserves prompt diagnostics',async()=>{
  const ui=uiFixture();await pass0(ui);
  ui.queue.push({data:answer('E0')});await ui.click('prepare0');assert.equal(ui.elements.accept0.disabled,true);assert.equal(ui.elements.inspect.disabled,true);
  ui.elements.raw.value='{"ok":true}';ui.queue.push({data:{...answer('E0'),contextSource:'current-skill'}});await ui.click('replay');assert.equal(ui.calls.at(-1).url.endsWith('/replay'),true);assert.equal(ui.calls.at(-1).body.raw,'{"ok":true}');assert.equal(ui.elements.accept0.disabled,true);
  assert.match(ui.elements.promptTitle.textContent,/не исходный/);assert.match(ui.elements.identity.textContent,/current-skill/);
  ui.queue.push({ok:false,status:502,data:{...answer('E0'),error:'CLI unavailable'}});await ui.click('run0');assert.equal(ui.elements.prompt.textContent,'SKILL E0');assert.equal(ui.elements.accept0.disabled,true);assert.match(ui.elements.notice.textContent,/CLI unavailable/);
});
test('UI ignores a stale Pixso response and refuses invalid CLI answers',async()=>{
  const ui=uiFixture();await pass0(ui);await ui.click('inspect');
  ui.receive({type:'labInspection',requestId:999,result:{}});assert.equal(ui.elements.accept1.disabled,true);
  ui.receive({type:'labInspection',requestId:ui.sent.at(-1).requestId,error:'Missing catalog'});assert.equal(ui.elements.accept1.disabled,true);
  ui.queue.push({data:answer('E0',false)});await ui.click('run0');assert.equal(ui.elements.accept0.disabled,true);assert.equal(ui.elements.inspect.disabled,true);
});

test('bridge check has its own visible status and prepared E0 prompt appears beside its button',async()=>{
  const ui=uiFixture();ui.input('token','secret');
  ui.queue.push({data:answer('E0')});await ui.click('prepare0');
  assert.equal(ui.calls.at(-1).url.endsWith('/prepare'),true);
  assert.equal(ui.elements.prompt0Preview.hidden,false);assert.equal(ui.elements.prompt0Preview.open,true);
  assert.equal(ui.elements.prompt0Text.textContent,'SKILL E0');
  ui.queue.push({data:{ok:true,service:'ChatToDesign experimental'}});await ui.click('health');
  assert.equal(ui.calls.at(-1).url.endsWith('/health'),true);
  assert.match(ui.elements.connectionStatus.textContent,/Мост отвечает/);
  assert.match(ui.elements.status0.textContent,/Связь с мостом проверена/);
  assert.doesNotMatch(ui.elements.status0.textContent,/Запрос.*подготовлен/);
  assert.equal(ui.elements.accept0.disabled,true);
  ui.queue.push({data:{...answer('E0'),prompt:'Another prepared request'}});await ui.click('prepare0');
  assert.equal(ui.elements.prompt0Text.textContent,'Another prepared request');
  assert.equal(ui.calls.filter(call=>call.url.endsWith('/run')).length,0);
});

test('remount drops the previous controller and ignores its Pixso reply',async()=>{
  const ui=uiFixture();
  await pass0(ui);await ui.click('inspect');
  const stale=ui.sent.at(-1).requestId;
  ui.remount();
  assert.equal(ui.elements.status0.textContent,'Ещё не проверено.');
  assert.equal(ui.elements.inspect.disabled,true);
  ui.receive({type:'labInspection',requestId:stale,result:{readOnly:true,frame:{id:'f'}}});
  assert.equal(ui.elements.accept1.disabled,true);
  assert.equal(ui.elements.status1.textContent,'Сначала примите E0.');
});

test('a missing list in inspection error triggers a separate library request and supports JSON-only replies',async()=>{
  const ui=uiFixture();await pass0(ui);await ui.click('inspect');
  ui.receive({type:'labInspection',requestId:ui.sent.at(-1).requestId,error:'Неоднозначная библиотека'});
  const request=ui.sent.at(-1);assert.equal(request.type,'labListLibraries');
  assert.equal(ui.elements.inspect.disabled,true);assert.match(ui.elements.status1.textContent,/Неоднозначная/);
  ui.receive({type:'labLibraries',requestId:request.requestId,runtimeRevision:'libraries-v2',librariesJson:JSON.stringify([{key:'components',name:'1 components'}])});
  assert.equal(ui.elements.library.children[1].textContent,'1 components');assert.equal(ui.elements.library.disabled,false);
  assert.match(ui.elements.libraryStatus.textContent,/Получено библиотек: 1/);
  assert.equal(ui.elements.inspect.disabled,false);assert.equal(ui.elements.accept1.disabled,true);
});

test('library loading failure and old main timeout are visible and do not leave a fake automatic-only choice',async()=>{
  const ui=uiFixture();await pass0(ui);await ui.click('loadLibraries');const stale=ui.sent.at(-1).requestId;
  ui.expireTimers();assert.match(ui.elements.libraryStatus.textContent,/main.js не ответил/);
  assert.equal(ui.elements.library.disabled,true);assert.equal(ui.elements.loadLibraries.disabled,false);
  ui.receive({type:'labLibraries',requestId:stale,libraries:[{key:'late',name:'Late'}]});assert.equal(ui.elements.library.disabled,true);
  await ui.click('loadLibraries');ui.receive({type:'labLibraries',requestId:ui.sent.at(-1).requestId,librariesJson:'broken'});
  assert.match(ui.elements.libraryStatus.textContent,/не содержит списка/);assert.equal(ui.elements.library.disabled,true);
  await ui.click('loadLibraries');ui.receive({type:'labLibraries',requestId:ui.sent.at(-1).requestId,libraries:[],runtimeRevision:'libraries-v2'});
  assert.match(ui.elements.libraryStatus.textContent,/пустой список/);assert.equal(ui.elements.library.disabled,true);
});
