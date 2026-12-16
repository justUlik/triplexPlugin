const {test}=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const path=require('node:path');
const {JSDOM,VirtualConsole}=require('jsdom');
const vm=require('node:vm');
const {mountLabUI}=require('../ui/ui.js');
const root=path.join(__dirname,'..');
const bridge=import('../bridge.mjs');
const pause=ms=>new Promise(resolve=>setTimeout(resolve,ms));
async function until(predicate){const end=Date.now()+2500;while(!predicate()){if(Date.now()>end)throw new Error('UI did not reach expected state');await pause(5);}}
const input=(win,id,value)=>{const el=win.document.getElementById(id);el.value=value;el.dispatchEvent(new win.Event('input',{bubbles:true}));};
const requirements=text=>({requirements:[{id:'r1',kind:'rule',text,sourceRefs:['brief']}],questions:[]});

async function rendered(){
  const {createBridgeServer}=await bridge;
  const calls=[],sent=[],blobs=[],errors=[];let runnerCalls=0,reply={ok:true};
  const server=createBridgeServer('ui-test-code',{runner:async()=>{runnerCalls++;return JSON.stringify({result:JSON.stringify(reply)});}});
  const fetch=async(url,options)=>{
    calls.push({url,body:JSON.parse(options.body)});
    const bytes=Buffer.from(options.body);
    return new Promise(resolve=>server.emit('request',{
      url:new URL(url).pathname,method:options.method,headers:{host:'127.0.0.1:43128',origin:'null',authorization:options.headers.Authorization},
      async *[Symbol.asyncIterator](){yield bytes;}
    },{setHeader(){},writeHead(status){this.status=status;},end(raw){const status=this.status;resolve({ok:status===200,status,json:async()=>JSON.parse(raw)});}}));
  };
  const manifest=JSON.parse(fs.readFileSync(path.join(root,'manifest.built.json'),'utf8'));
  const html=fs.readFileSync(path.resolve(root,manifest.ui),'utf8');
  const console=new VirtualConsole();console.on('jsdomError',error=>errors.push(error.message));
  const dom=new JSDOM(html,{url:'http://127.0.0.1:5201/',runScripts:'dangerously',pretendToBeVisual:true,virtualConsole:console,beforeParse(win){
    win.fetch=fetch;win.AbortController=AbortController;win.Blob=Blob;
    win.URL.createObjectURL=blob=>{blobs.push(blob);return 'blob:test-'+blobs.length;};win.URL.revokeObjectURL=()=>{};
    win.HTMLAnchorElement.prototype.click=function(){};
    win.postMessage=data=>sent.push(data.pluginMessage);
  }});
  const win=dom.window,$=id=>win.document.getElementById(id);
  await until(()=>$('connectionStatus')?.textContent.includes('ещё не проверена'));
  return{dom,win,$,calls,sent,blobs,errors,fetch,setReply:value=>reply=value,get runnerCalls(){return runnerCalls;}};
}
async function click(ui,id){ui.$(id).click();await until(()=>!ui.$('health').disabled);}
async function pass0(ui){input(ui.win,'token','ui-test-code');await click(ui,'run0');assert.equal(ui.$('accept0').disabled,false);await click(ui,'accept0');}
function receive(ui,requestId,body={result:{readOnly:true,frame:{id:'f'}}}){ui.win.dispatchEvent(new ui.win.MessageEvent('message',{source:ui.win.parent,data:{pluginMessage:{type:'labInspection',requestId,...body}}}));}

test('manifest-built React UI shows bridge status and prepared prompt locally, then supports two E2 tasks',async t=>{
  const ui=await rendered();t.after(()=>ui.dom.window.close());
  input(ui.win,'token','ui-test-code');
  await click(ui,'prepare0');assert.match(ui.$('prompt0Text').textContent,/ok/);
  assert.equal(ui.$('prompt0Preview').hidden,false);assert.equal(ui.$('prompt0Preview').open,true);assert.equal(ui.runnerCalls,0);
  await click(ui,'health');assert.match(ui.$('connectionStatus').textContent,/Мост отвечает/);assert.match(ui.$('status0').textContent,/Связь с мостом проверена/);assert.equal(ui.runnerCalls,0);
  await pass0(ui);ui.$('inspect').click();await until(()=>ui.sent.length===1);receive(ui,ui.sent[0].requestId);await click(ui,'accept1');
  for(const [text,answer] of [
    ['Доставка: при курьере нужен адрес.',requirements('Адрес обязателен только для курьера.')],
    ['Бронирование оборудования: сразу подтвердить; нужно согласование.',{requirements:[{id:'r1',kind:'rule',text:'Подтверждать сразу',sourceRefs:['brief']},{id:'r2',kind:'rule',text:'Требовать согласования',sourceRefs:['brief']}],questions:['Какой порядок подтверждения верный?']}]
  ]){
    input(ui.win,'task',text);assert.equal(ui.$('accept2').disabled,true);
    ui.setReply(answer);await click(ui,'run2');assert.equal(ui.$('accept2').disabled,false);
    assert.match(ui.$('result').textContent,/"valid": true/);
    input(ui.win,'review','Сверены условия и неизвестные');await click(ui,'accept2');assert.match(ui.$('status2').textContent,/Принято/);
  }
  ui.$('export').click();assert.equal(ui.blobs.length,1);
  const exported=await ui.blobs[0].text();assert.doesNotMatch(exported,/ui-test-code|Authorization/);assert.match(exported,/manual-acceptance/);
  const before=ui.runnerCalls;ui.$('raw').value='{';await click(ui,'replay');assert.equal(ui.runnerCalls,before);assert.equal(ui.$('accept2').disabled,true);
  assert.deepEqual(ui.errors,[]);
});

test('controller remount removes listeners and ignores an old Pixso reply',async t=>{
  const original=await rendered();
  const shell=original.win.document.body.innerHTML.replace(/<script[\s\S]*?<\/script>/gi,'');original.dom.window.close();
  const dom=new JSDOM(shell,{url:'http://127.0.0.1:5201/'});t.after(()=>dom.window.close());
  const win=dom.window,$=id=>win.document.getElementById(id),sent=[],listeners=new Set();
  const add=win.addEventListener.bind(win),remove=win.removeEventListener.bind(win);
  win.addEventListener=(type,fn,...args)=>{if(type==='message')listeners.add(fn);return add(type,fn,...args);};
  win.removeEventListener=(type,fn,...args)=>{if(type==='message')listeners.delete(fn);return remove(type,fn,...args);};
  win.postMessage=data=>sent.push(data.pluginMessage);
  const fetch=async()=>({ok:true,json:async()=>({stage:'E0',validation:{valid:true},raw:'{"ok":true}'})});
  const ui={win,$,sent};
  const first=mountLabUI({document:win.document,window:win,fetch});t.after(first);await pass0(ui);$('inspect').click();const stale=sent.at(-1).requestId;
  first();assert.equal(listeners.size,0);
  const second=mountLabUI({document:win.document,window:win,fetch});t.after(second);assert.equal(listeners.size,1);
  await pass0(ui);$('inspect').click();const current=sent.at(-1).requestId;assert.notEqual(stale,current);
  receive(ui,stale);assert.equal($('accept1').disabled,true);
  receive(ui,current);assert.equal($('accept1').disabled,false);
  second();assert.equal(listeners.size,0);
});

test('disposing aborts a pending fetch and prevents late UI updates',async t=>{
  const original=await rendered();
  const shell=original.win.document.body.innerHTML.replace(/<script[\s\S]*?<\/script>/gi,'');original.dom.window.close();
  const dom=new JSDOM(shell);t.after(()=>dom.window.close());
  const win=dom.window,$=id=>win.document.getElementById(id);let resolve,signal;
  const pending=new Promise(done=>resolve=done);
  const dispose=mountLabUI({document:win.document,window:win,fetch:async(url,options)=>{signal=options.signal;return pending;}});t.after(dispose);
  input(win,'token','ui-test-code');$('health').click();assert.equal(signal.aborted,false);
  dispose();assert.equal(signal.aborted,true);
  $('connectionStatus').textContent='New screen';
  resolve({ok:true,json:async()=>({ok:true})});await pause(10);
  assert.equal($('connectionStatus').textContent,'New screen');
});

test('ambiguous libraries offer an explicit E1 choice without disconnecting libraries or losing E0',async t=>{
  const ui=await rendered();t.after(()=>ui.dom.window.close());await pass0(ui);
  ui.$('inspect').click();await until(()=>ui.sent.length===1);
  const libraries=[{key:'flow',name:'03 user flow'},{key:'illustrations',name:'4 illustrations'},{key:'icons',name:'3 icons'},{key:'components',name:'1 components'},{key:'pixso',name:'оформление pixso'}];
  const stale=ui.sent.at(-1).requestId;
  receive(ui,stale,{error:'Выберите библиотеку компонентов в списке E1.',code:'LIBRARY_SELECTION_REQUIRED',libraries});
  assert.equal(ui.$('libraryChoice').hidden,false);assert.equal(ui.$('library').options.length,6);
  assert.equal(ui.$('library').disabled,false);assert.equal(ui.$('accept1').disabled,true);
  assert.equal(ui.$('inspect').disabled,false);assert.match(ui.$('status0').textContent,/Принято/);
  ui.$('library').value='components';ui.$('library').dispatchEvent(new ui.win.Event('change',{bubbles:true}));
  assert.equal(ui.sent.length,1);
  ui.$('inspect').click();const request=ui.sent.at(-1);assert.equal(request.libraryKey,'components');assert.equal(ui.$('library').disabled,true);
  receive(ui,stale);assert.equal(ui.$('accept1').disabled,true);
  receive(ui,request.requestId,{result:{readOnly:true,frame:{id:'f'},catalog:{key:'components',name:'1 components'},librarySelection:{key:'components',method:'explicit'}}});
  await click(ui,'accept1');input(ui.win,'task','Доставка по адресу');assert.equal(ui.$('run2').disabled,false);
  ui.$('library').value='icons';ui.$('library').dispatchEvent(new ui.win.Event('change',{bubbles:true}));
  assert.equal(ui.$('run2').disabled,false);assert.equal(ui.$('accept1').disabled,true);assert.equal(ui.$('inspect').disabled,false);
  assert.match(ui.$('status0').textContent,/Принято/);assert.equal(ui.runnerCalls,1);
  assert.deepEqual(ui.errors,[]);
});

test('successful automatic library selection also exposes a manual override',async t=>{
  const ui=await rendered();t.after(()=>ui.dom.window.close());await pass0(ui);ui.$('inspect').click();
  receive(ui,ui.sent.at(-1).requestId,{result:{frame:{id:'f'},catalog:{key:'components',name:'Components'},librarySelection:{key:'components',method:'instance-library'},libraries:[{key:'components',name:'Components'},{key:'icons',name:'Icons'}]}});
  assert.equal(ui.$('libraryChoice').hidden,false);assert.equal(ui.$('library').options.length,3);assert.equal(ui.$('library').value,'');
  assert.match(ui.$('status1').textContent,/Components/);assert.equal(ui.$('accept1').disabled,false);
  ui.$('library').value='icons';ui.$('library').dispatchEvent(new ui.win.Event('change',{bubbles:true}));
  assert.equal(ui.$('accept1').disabled,true);assert.equal(ui.$('inspect').disabled,false);assert.match(ui.$('status0').textContent,/Принято/);
});

test('real main lists libraries without a FRAME and the rendered UI selects them through JSON-only transport',async t=>{
  const ui=await rendered();t.after(()=>ui.dom.window.close());assert.equal(ui.$('loadLibraries').disabled,false);
  const libraries=[{key:'components',name:'1 components',subscribed:true},{key:'icons',name:'3 icons',subscribed:true}];
  const catalogReads=[];
  const pixso={currentPage:{selection:[]},showUI(){},getLibraryListAsync:async()=>libraries,getLibraryByKeyAsync:async key=>{
    catalogReads.push(key);assert.equal(key,'components');return{componentList:[{key:'field',name:'TextField'}]};
  },ui:{postMessage(data){
    // Exercise JSON compatibility when the transport does not retain array fields.
    const wire=JSON.parse(JSON.stringify(data));delete wire.libraries;if(wire.result)delete wire.result.libraries;
    ui.win.dispatchEvent(new ui.win.MessageEvent('message',{source:ui.win.parent,data:{pluginMessage:JSON.stringify(wire)}}));
  }}};
  vm.runInNewContext(fs.readFileSync(path.join(root,'main.js'),'utf8'),{pixso,__html__:'',module:{exports:{}}});
  const errors=[];ui.win.postMessage=packet=>{Promise.resolve(pixso.ui.onmessage(packet.pluginMessage)).catch(error=>errors.push(error.message));};
  ui.$('loadLibraries').click();await until(()=>ui.$('library').options.length===3);
  assert.match(ui.$('libraryStatus').textContent,/Получено библиотек: 2/);assert.match(ui.$('libraryStatus').textContent,/main: libraries-v2/);
  assert.deepEqual(catalogReads,[]);assert.equal(ui.runnerCalls,0);assert.equal(ui.$('inspect').disabled,true);
  ui.$('library').value='components';ui.$('library').dispatchEvent(new ui.win.Event('change',{bubbles:true}));
  await pass0(ui);
  pixso.currentPage.selection=[{id:'frame',type:'FRAME',name:'Form',children:[]}];ui.$('inspect').click();
  await until(()=>!ui.$('accept1').disabled);
  assert.deepEqual(catalogReads,['components']);assert.match(ui.$('status1').textContent,/1 components/);assert.deepEqual(errors,[]);
});

test('FRAME selection reaches E2 and E3 with broken library APIs, and edits invalidate dependent plans',async t=>{
  const ui=await rendered();t.after(()=>ui.dom.window.close());let libraryCalls=0;
  const pixso={currentPage:{selection:[{id:'plain',type:'FRAME',name:'Plain frame',width:600,height:400}]},showUI(){},getLibraryListAsync(){libraryCalls++;throw new Error('Unavailable');},getLibraryByKeyAsync(){libraryCalls++;throw new Error('Unavailable');},ui:{postMessage:data=>ui.win.dispatchEvent(new ui.win.MessageEvent('message',{source:ui.win.parent,data:{pluginMessage:data}}))}};
  vm.runInNewContext(fs.readFileSync(path.join(root,'main.js'),'utf8'),{pixso,__html__:''});
  ui.win.postMessage=packet=>pixso.ui.onmessage(packet.pluginMessage);
  ui.$('selectFrame').click();await until(()=>ui.$('frameStatus').textContent.includes('Plain frame'));
  await pass0(ui);input(ui.win,'task','Имя обязательно.');
  assert.equal(ui.$('run2').disabled,false);ui.setReply(requirements('Имя обязательно.'));await click(ui,'run2');
  input(ui.win,'review','Полнота проверена');await click(ui,'accept2');assert.equal(ui.$('run3').disabled,false);
  const plan={groups:[],items:[{id:'name',parentId:null,component:'TextField',label:'Имя',required:true,requirementIds:['r1']}],rules:[],questions:[],limitations:[]};
  ui.setReply(plan);await click(ui,'run3');assert.equal(ui.$('accept3').disabled,false);assert.match(ui.$('formPlan').textContent,/TextField/);
  assert.equal(ui.calls.at(-1).body.stage,'E3');assert.equal(ui.calls.at(-1).body.input.frame.id,'plain');assert.equal(libraryCalls,0);
  await click(ui,'accept3');assert.match(ui.$('status3').textContent,/Принято/);
  input(ui.win,'formFeedback','Уточнить подпись');assert.equal(ui.$('accept3').disabled,true);assert.equal(ui.$('run3').disabled,false);
  input(ui.win,'task','Другая задача');assert.equal(ui.$('run3').disabled,true);
  pixso.currentPage.selection=[];ui.$('selectFrame').click();await until(()=>!ui.$('health').disabled);assert.match(ui.$('frameStatus').textContent,/Выделите один FRAME/);assert.equal(ui.$('run2').disabled,false);assert.equal(ui.$('run3').disabled,true);
  assert.deepEqual(ui.errors,[]);
});

test('E2 can be accepted before selecting a FRAME and later frame/library changes keep its result',async t=>{
  const ui=await rendered();t.after(()=>ui.dom.window.close());await pass0(ui);
  input(ui.win,'task','Название заявки обязательно.');ui.setReply(requirements('Название заявки обязательно.'));
  assert.equal(ui.$('run2').disabled,false);await click(ui,'run2');input(ui.win,'review','Проверено');await click(ui,'accept2');
  assert.equal(ui.$('run3').disabled,true);
  const pixso={currentPage:{selection:[{id:'one',type:'FRAME',name:'First',width:600,height:400}]},showUI(){},getLibraryListAsync:async()=>{throw new Error('Libraries unavailable');},ui:{postMessage:data=>ui.win.dispatchEvent(new ui.win.MessageEvent('message',{source:ui.win.parent,data:{pluginMessage:data}}))}};
  vm.runInNewContext(fs.readFileSync(path.join(root,'main.js'),'utf8'),{pixso,__html__:''});ui.win.postMessage=packet=>pixso.ui.onmessage(packet.pluginMessage);
  await click(ui,'selectFrame');assert.equal(ui.$('run3').disabled,false);assert.match(ui.$('status2').textContent,/Принято/);
  pixso.currentPage.selection=[{id:'two',type:'FRAME',name:'Second',width:800,height:500}];await click(ui,'selectFrame');
  assert.equal(ui.$('run3').disabled,false);assert.match(ui.$('frameStatus').textContent,/Second/);assert.match(ui.$('status2').textContent,/Принято/);
  ui.$('loadLibraries').click();await until(()=>ui.$('libraryStatus').textContent==='Libraries unavailable');assert.equal(ui.$('run3').disabled,false);
  assert.equal(ui.calls.filter(call=>call.body.stage==='E2').length,1);assert.deepEqual(ui.errors,[]);
});

test('real main and built React UI complete E4→E5→E6→E5→E7 and block stale exports',async t=>{
  const ui=await rendered();t.after(()=>ui.dom.window.close());
  const {fixture}=require('./helpers/canvas.cjs'),f=fixture();
  const catalogReads=[];
  const api={...f.api,showUI(){},ui:{postMessage:message=>ui.win.dispatchEvent(new ui.win.MessageEvent('message',{source:ui.win.parent,data:{pluginMessage:message}}))},
    getLibraryListAsync:async()=>['fields','layout','icons'].map(key=>({key,name:key,subscribed:true})),
    getLibraryByKeyAsync:async key=>{catalogReads.push(key);assert.notEqual(key,'icons');return {componentList:[...f.library.values()].filter(c=>key==='fields'?c.name==='TextField':['Island','StatusTracker'].includes(c.name)).map(c=>({key:c.key,name:c.name,type:'COMPONENT'}))};}};
  vm.runInNewContext(fs.readFileSync(path.join(root,'main.js'),'utf8'),{pixso:api,__html__:''});
  ui.win.postMessage=data=>{ui.sent.push(data.pluginMessage);api.ui.onmessage(data.pluginMessage);};
  await pass0(ui);
  assert.equal(ui.$('prepare4').disabled,true);assert.equal(ui.$('run7').disabled,true);
  await click(ui,'selectFrame');input(ui.win,'task','Получатель, адрес и два результата отправки');
  const req={requirements:['Получатель','Адрес','Исходы'].map((text,i)=>({id:'r'+(i+1),kind:'field',text,sourceRefs:['brief']})),questions:[]};
  ui.setReply(req);await click(ui,'run2');input(ui.win,'review','Проверены все поля');await click(ui,'accept2');
  ui.setReply(f.plan);await click(ui,'run3');await click(ui,'accept3');
  ui.$('canvasLibraries').click();await until(()=>ui.$('canvasLibrary').querySelectorAll('input').length===3);
  assert.match(ui.$('canvasRuntimeStatus').textContent,/main: e4-component-content-v8/);
  assert.equal(ui.$('prepare4').disabled,true);assert.equal(ui.$('canvasLibrary').querySelectorAll('input:checked').length,0);
  ui.$('canvasSelectAll').click();assert.equal(ui.$('canvasLibrary').querySelectorAll('input:checked').length,3);
  ui.$('canvasSelectNone').click();assert.equal(ui.$('prepare4').disabled,true);
  for(const checkbox of ui.$('canvasLibrary').querySelectorAll('input')){checkbox.checked=checkbox.value!=='icons';checkbox.dispatchEvent(new ui.win.Event('change',{bubbles:true}));}
  f.page.selection=[]; // The frame saved in E1 remains the target after canvas focus changes.
  await click(ui,'prepare4');assert.equal(ui.$('bindings4').querySelectorAll('select').length,6);assert.equal(ui.$('apply4').disabled,false);
  assert.deepEqual(catalogReads,['fields','layout']);assert.match(ui.$('preview4').textContent,/Прочитано библиотек: 2/);
  assert.match(ui.$('bindings4').textContent,/fields \[fields\]/);assert.match(ui.$('bindings4').textContent,/layout \[layout\]/);
  assert.ok([...ui.$('bindings4').querySelectorAll('details')].every(d=>!d.open));assert.ok([...ui.$('bindings4').querySelectorAll('select')].every(s=>s.value));
  assert.equal(ui.sent.filter(m=>m.type==='labCanvas'&&m.command==='candidates').length,0);
  assert.equal(ui.sent.findLast(m=>m.type==='labCanvas'&&m.command==='prepare').input.libraryKeys.join(','),'fields,layout');
  await click(ui,'apply4');assert.equal(f.page.children.length,2);assert.equal(ui.$('run6').disabled,true);
  input(ui.win,'review5','Сверены Island и отдельные финальные статусы; ограничения приняты');await click(ui,'accept5');assert.equal(ui.$('run7').disabled,false);
  ui.$('revisionTarget').value='name';ui.$('revisionTarget').dispatchEvent(new ui.win.Event('change'));input(ui.win,'revisionText','Заменить Имя на Получатель');
  ui.setReply({changes:[{op:'setText',id:'name',text:'Получатель'}],questions:[],limitations:[]});await click(ui,'run6');assert.equal(ui.$('apply6').disabled,false);
  await click(ui,'apply6');assert.equal(ui.$('run7').disabled,true);assert.match(ui.$('auditPreview5').textContent,/Получатель/);
  input(ui.win,'review5','Подпись изменена; адрес сохранён');await click(ui,'accept5');
  ui.setReply({entryId:'form',nodes:[{id:'form',title:'Заявка',kind:'form',itemIds:['name','address'],requirementIds:['r1','r2']},{id:'ok',title:'Отправлено',kind:'status',itemIds:['success'],requirementIds:['r3']},{id:'fail',title:'Отклонено',kind:'status',itemIds:['failure'],requirementIds:['r3']}],edges:[{id:'e1',from:'form',to:'ok',event:'Отправка',condition:'Принято',requirementIds:['r3']},{id:'e2',from:'form',to:'fail',event:'Отказ',condition:'Отклонено',requirementIds:['r3']}],questions:[],limitations:[]});
  await click(ui,'run7');assert.equal(ui.$('accept7').disabled,false);assert.match(ui.$('flowPreview7').textContent,/Получатель/);
  await click(ui,'accept7');await click(ui,'download7');assert.equal(ui.blobs.length,3);assert.match(await ui.blobs[0].text(),/Получатель/);
  f.page.children.find(n=>n.name==='ChatToDesign · E4').x+=10;
  await click(ui,'download7');assert.equal(ui.blobs.length,3);assert.match(ui.$('status7').textContent,/изменён/);
  await click(ui,'audit5');assert.equal(ui.$('download7').disabled,true);
  assert.deepEqual(ui.errors,[]);
});


test('E4 reports an old main before scanning or requesting catalogs',async t=>{
  const ui=await rendered();t.after(()=>ui.dom.window.close());
  const messages=[];
  ui.win.postMessage=data=>{const message=data.pluginMessage;messages.push(message);queueMicrotask(()=>ui.win.dispatchEvent(new ui.win.MessageEvent('message',{source:ui.win.parent,data:{pluginMessage:{type:'labCanvasResult',command:message.command,requestId:message.requestId,error:'Неизвестная операция холста.'}}})));};
  await click(ui,'canvasLibraries');
  assert.equal(messages.length,1);assert.equal(messages[0].command,'version');assert.match(ui.$('status4').textContent,/Версии E4 не совпадают/);assert.match(ui.$('canvasRuntimeStatus').textContent,/версия не подтверждена/);assert.equal(ui.$('prepare4').disabled,true);
  assert.equal(ui.sent.filter(m=>m.type==='labListLibraries').length,0);assert.deepEqual(ui.errors,[]);
});

test('E4 UI searches and pages candidates while preserving the chosen component across pages',async t=>{
  const ui=await rendered();t.after(()=>ui.dom.window.close());
  const {fixture}=require('./helpers/canvas.cjs'),f=fixture();let catalogReads=0;
  const api={...f.api,showUI(){},ui:{postMessage:message=>ui.win.dispatchEvent(new ui.win.MessageEvent('message',{source:ui.win.parent,data:{pluginMessage:message}}))},
    getLibraryByKeyAsync:async()=>{catalogReads++;return {componentList:[...f.library.values()].map(c=>({key:c.key,name:c.name,type:'COMPONENT'})).concat([{key:'other-field',name:'TextField',type:'COMPONENT'}],Array.from({length:250},(_,i)=>({key:'u-'+i,name:'Unmapped '+i,type:'COMPONENT'})))};},
    importComponentByKeyAsync:async key=>(key.startsWith('u-')||key==='other-field')?f.library.get('TextField-key'):f.library.get(key)};
  vm.runInNewContext(fs.readFileSync(path.join(root,'main.js'),'utf8'),{pixso:api,__html__:''});ui.win.postMessage=data=>api.ui.onmessage(data.pluginMessage);
  await pass0(ui);await click(ui,'selectFrame');input(ui.win,'task','Получатель, адрес и исходы');
  ui.setReply({requirements:['Получатель','Адрес','Исходы'].map((text,i)=>({id:'r'+(i+1),kind:'field',text,sourceRefs:['brief']})),questions:[]});
  await click(ui,'run2');input(ui.win,'review','Проверено');await click(ui,'accept2');ui.setReply(f.plan);await click(ui,'run3');await click(ui,'accept3');
  ui.$('canvasLibraries').click();await until(()=>ui.$('canvasLibrary').querySelectorAll('input').length===1);ui.$('canvasSelectAll').click();
  await click(ui,'prepare4');assert.equal(ui.$('apply4').disabled,false);
  const row=ui.$('bindings4').querySelector('[data-binding-id="name"]');row.querySelector('details').open=true;
  const query=row.querySelector('input'),select=row.querySelector('select'),[search,previous,next]=row.querySelectorAll('button');
  const press=async button=>{button.click();await until(()=>!ui.$('health').disabled);};
  const calls=ui.runnerCalls;
  await press(search);assert.ok(select.options.length<=101);assert.equal(previous.disabled,true);assert.match(row.querySelector('[role="status"]').textContent,/Найдено: 252/);
  await press(next);select.value='u-150';select.dispatchEvent(new ui.win.Event('change'));assert.equal(select.value,'u-150');
  await press(next);assert.equal(select.value,'u-150');assert.equal(next.disabled,true);assert.ok(select.options.length<=102);
  query.value='Unmapped 249';query.dispatchEvent(new ui.win.Event('input'));await press(search);assert.equal(select.value,'u-150');assert.ok([...select.options].some(o=>o.value==='u-249'));
  query.value='No matching result';query.dispatchEvent(new ui.win.Event('input'));await press(search);assert.equal(select.value,'u-150');assert.match(row.querySelector('[role="status"]').textContent,/Совпадений нет/);
  assert.equal(catalogReads,1);assert.equal(ui.runnerCalls,calls);assert.equal(ui.$('apply4').disabled,false);
  await click(ui,'apply4');assert.equal(f.page.children.length,2);assert.deepEqual(ui.errors,[]);
});

test('product selection reaches prepared request without CLI and changing it invalidates accepted requirements',async t=>{
 const ui=await rendered();t.after(()=>ui.dom.window.close());await pass0(ui);
 input(ui.win,'task','Количество');ui.$('product').value='cfa';ui.$('product').dispatchEvent(new ui.win.Event('change',{bubbles:true}));
 const before=ui.runnerCalls;await click(ui,'prepare2');assert.equal(ui.runnerCalls,before);
 const request=ui.calls.at(-1).body;assert.equal(request.input.productId,'cfa');assert.match(ui.$('prompt').textContent,/"productContext":\{"id":"cfa"/);
 ui.setReply(requirements('Количество'));await click(ui,'run2');input(ui.win,'review','Проверено');await click(ui,'accept2');assert.equal(ui.$('accept2').disabled,true);
 ui.$('product').value='cards';ui.$('product').dispatchEvent(new ui.win.Event('change',{bubbles:true}));assert.equal(ui.$('review').value,'');assert.match(ui.$('status2').textContent,/актуальной задачи/);assert.equal(ui.$('prepare3').disabled,true);
});
