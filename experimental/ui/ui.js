let labMountSequence=0;
const mountedDocuments=new WeakMap();
function mountLabUI({document:doc=globalThis.document,window:win=globalThis.window,fetch:fetchFn=globalThis.fetch,bridgeUrl='http://127.0.0.1:43128'}={}) {
  if(!doc||!win)throw new Error('mountLabUI requires a mounted document and window.');
  mountedDocuments.get(doc)?.();
  const $ = id => doc.getElementById(id);
  const base = bridgeUrl;
  const mountId=++labMountSequence;
  const timers=new Set(),controllers=new Set(),urls=new Set(),handlers=[];
  let disposed=false;
  const schedule=(callback,delay)=>{const id=setTimeout(()=>{timers.delete(id);if(!disposed)callback();},delay);timers.add(id);return id;};
  const cancelTimer=id=>{clearTimeout(id);timers.delete(id);};
  const bind=(id,event,handler)=>{const target=$(id),key='on'+event,previous=target[key];target[key]=handler;handlers.push(()=>{if(target[key]===handler)target[key]=previous;});};
  const state = {busy:false,accepted:[false,false,false,false],valid:[false,false,false,false],evidence:[null,null,null,null],frame:null,frameEvidence:null,frameRequest:null,records:[],pending:null,pendingLibrary:null,libraryRequest:null,libraryCount:0,sequence:0,recordSequence:0};
  const uiLibraryProtocol='libraries-v2';
  let libraryTimer;
  let inspectionTimer;
  $('status0').textContent='Ещё не проверено.';
  $('connectionStatus').textContent='Связь с мостом ещё не проверена.';
  $('prompt0Preview').hidden=true;$('prompt0Text').textContent='';
  $('status1').textContent='Сначала примите E0.';
  $('libraryStatus').textContent='Нажмите «Загрузить библиотеки». Это чтение Pixso без FRAME и GigaCode. UI: '+uiLibraryProtocol+'.';
  $('frameStatus').textContent='Выделите FRAME и нажмите «Использовать выбранный FRAME».';
  $('status2').textContent='Опишите задачу и проверьте E0. FRAME понадобится для E3.';
  $('status3').textContent='Сначала подтвердите требования E2.';
  $('notice').textContent='';$('promptTitle').textContent='Prompt';
  const show = (message,error=false) => { $('notice').textContent=message;$('notice').className=error?'error':''; };
  function controls() {
    for (const id of ['health','prepare0','run0','replay','export','token','task','raw','replayStage','review','selectFrame','formFeedback']) $(id).disabled=state.busy;
    $('inspect').disabled=state.busy||Boolean(state.libraryRequest)||!state.accepted[0];
    $('library').disabled=state.busy||Boolean(state.libraryRequest)||state.libraryCount===0;
    $('loadLibraries').disabled=state.busy||Boolean(state.libraryRequest);
    $('prepare2').disabled=$('run2').disabled=state.busy||!state.accepted[0]||!$('task').value.trim();
    $('prepare3').disabled=$('run3').disabled=state.busy||!state.accepted[2]||!state.frame||!state.evidence[2]?.validation?.parsed?.requirements?.length;
    for (let i=0;i<4;i++) $('accept'+i).disabled=state.busy||!state.valid[i]||state.accepted[i]||(i===2?!state.accepted[0]:i>0&&!state.accepted[i-1]);
    $('export').disabled=state.busy||!state.records.length;
  }
  function invalidate(from) {
    for (let i=from;i<4;i++) {state.valid[i]=false;state.accepted[i]=false;state.evidence[i]=null;}
    if(from<=0){$('status0').textContent='E0 нужно проверить заново.';$('prompt0Preview').hidden=true;$('prompt0Text').textContent='';}
    if(from<=1)$('status1').textContent='E1 нужно прочитать и принять заново.';
    if(from<=2)$('status2').textContent='E2 нужно проверить и принять для актуальной задачи.';
    $('status3').textContent='План E3 нужно получить и принять заново.';$('formPlan').textContent='';
    controls();
  }
  function invalidateCatalog(){if(!state.frame){state.valid[1]=false;state.accepted[1]=false;state.evidence[1]=null;}controls();}
  function libraryOptions(items) {
    const current=$('library').value||'';
    const choices=new Map();
    for(const item of items)if(item&&typeof item.key==='string'&&item.key.trim())choices.set(item.key,typeof item.name==='string'&&item.name.trim()?item.name:item.key);
    const counts=new Map();for(const name of choices.values())counts.set(name,(counts.get(name)||0)+1);
    const auto=doc.createElement('option');auto.value='';auto.textContent=choices.size?'Определить автоматически':'Pixso вернул пустой список';
    const options=[auto];
    for(const [key,name] of choices){const option=doc.createElement('option');option.value=key;option.textContent=counts.get(name)>1?name+' ('+key+')':name;options.push(option);}
    $('library').replaceChildren(...options);$('library').value=choices.has(current)?current:'';
    $('libraryChoice').hidden=false;state.libraryCount=choices.size;
    if(current&&$('library').value!==current)invalidateCatalog();
    return choices.size;
  }
  function libraryData(data){
    if(Array.isArray(data?.libraries))return data.libraries;
    if(typeof data?.librariesJson==='string'){try{const parsed=JSON.parse(data.librariesJson);if(Array.isArray(parsed))return parsed;}catch{}}
    return null;
  }
  function libraryLoaded(items,runtimeRevision,diagnostics){
    const count=libraryOptions(items);
    $('libraryStatus').textContent=(count?'Получено библиотек: '+count+'. Выберите нужную в списке.':'Pixso вернул пустой список подключённых библиотек.')+' UI: '+uiLibraryProtocol+'; main: '+(runtimeRevision||'версия не передана')+'.';
    if(!count&&diagnostics)$('libraryStatus').textContent+=' В ответе API записей: '+diagnostics.listedCount+', подключённых: '+diagnostics.subscribedCount+', с доступным ключом: '+diagnostics.usableCount+'.';
    $('libraryStatus').className=count?'':'error';
    controls();
  }
  function requestLibraries(){
    if(disposed||state.busy||state.libraryRequest)return;
    invalidateCatalog();const requestId='libraries-'+mountId+'-'+(++state.sequence);state.libraryRequest=requestId;
    if(!state.accepted[0])$('status1').textContent='Список библиотек можно проверить отдельно. Для чтения фрейма сначала примите E0.';
    $('libraryStatus').textContent='Запрашиваю список библиотек у main.js…';$('libraryStatus').className='';controls();
    libraryTimer=schedule(()=>{
      if(state.libraryRequest!==requestId)return;state.libraryRequest=null;
      $('libraryStatus').textContent='main.js не ответил на запрос списка за 10 секунд. UI: '+uiLibraryProtocol+'. Проверьте, что загружены main.js и интерфейс из одной сборки.';$('libraryStatus').className='error';controls();
    },10000);
    win.parent.postMessage({pluginMessage:{type:'labListLibraries',requestId}},'*');
  }
  function record(data) {
    // Only explicit diagnostics; never include connection settings or HTTP headers.
    data={...data,id:'record-'+(++state.recordSequence)};
    state.records.push(data);if(state.records.length>20)state.records.shift();
    $('prompt').textContent=data.prompt||'';
    if(data.stage==='E0'&&data.source==='prepare'){
      $('prompt0Text').textContent=data.prompt||'';
      $('prompt0Preview').hidden=false;$('prompt0Preview').open=true;
    }
    $('promptTitle').textContent=data.source==='replay'?'Текущий контекст проверки — не исходный запрос CLI':data.source==='prepare'?'Подготовленный запрос':data.source==='cli'?'Фактически отправленный запрос':'Prompt';
    $('raw').value=typeof data.raw==='string'?data.raw:'';
    $('identity').textContent=JSON.stringify({stage:data.stage,source:data.source,contextSource:data.contextSource,runtimeRevision:data.runtimeRevision,skill:data.skill,metrics:data.metrics});
    $('result').textContent=JSON.stringify(data.validation||data.inspection||data.health||data.error||(data.libraries?{libraries:data.libraries,libraryDiagnostics:data.libraryDiagnostics}:undefined),null,2);
    if(['E0','E2','E3'].includes(data.stage))$('replayStage').value=data.stage;
    controls();
    return data;
  }
  async function call(path,body) {
    if(!$('token').value.trim())throw new Error('Введите код подключения экспериментального моста.');
    const controller=new AbortController(),timer=schedule(()=>controller.abort(),330000);
    controllers.add(controller);
    try {
      const response=await fetchFn(base+path,{method:'POST',redirect:'error',headers:{'Content-Type':'application/json',Authorization:'Bearer '+$('token').value.trim()},body:JSON.stringify(body),signal:controller.signal});
      const data=await response.json();
      if(!response.ok){const error=new Error(data.error||'Ошибка моста: '+response.status);error.diagnostics=data;throw error;}
      return data;
    } catch(error) {if(error.name==='AbortError')throw new Error('Истекло ожидание 330 секунд. Проверьте терминал моста.');throw error;}
    finally {cancelTimer(timer);controllers.delete(controller);}
  }
  function payload(stage) {
    if(stage==='E3')return {stage,input:{text:$('task').value.trim(),frame:state.frame,requirements:state.evidence[2]?.validation?.parsed?.requirements||[],questions:state.evidence[2]?.validation?.parsed?.questions||[],feedback:$('formFeedback').value.trim()}};
    return {stage,input:stage==='E2'?{text:$('task').value.trim()}: {}};
  }
  function planPreview(plan){
    const lines=['Группы'];
    for(const g of plan.groups)lines.push('• '+g.title+(g.component?' ['+g.component+']':''));
    lines.push('\nКомпоненты');
    for(const i of plan.items){lines.push('• '+i.label+' — '+i.component+(i.required===true?' (обязательное)':''));if(i.description)lines.push('  '+i.description);if(i.options?.length)lines.push('  Варианты: '+i.options.map(o=>o.label).join(', '));}
    if(plan.rules.length){lines.push('\nПравила');for(const r of plan.rules)lines.push('• '+r.text);}
    if(plan.questions.length){lines.push('\nНужно уточнить');for(const q of plan.questions)lines.push('• '+q);}
    lines.push('\nПлан не привязан к библиотеке и не применён к холсту.');
    for(const limitation of plan.limitations)lines.push('• '+limitation);
    return lines.join('\n');
  }
  async function action(stage,path) {
    if(disposed||state.busy)return;
    if(stage==='E2'&&!state.accepted[0])return;
    if(stage==='E3'&&(!state.accepted[2]||!state.frame))return;
    const index=stage==='E0'?0:stage==='E2'?2:3;
    invalidate(index);state.busy=true;controls();show(path==='/run'?'Ожидаем GigaCode. Автоматического повтора нет.':'Обрабатываем…');
    try {
      const data=await call(path,{...payload(stage),...(path==='/replay'?{raw:$('raw').value}:{})});
      if(disposed)return;
      const evidence=record({...data,source:path==='/replay'?'replay':path==='/run'?'cli':'prepare',input:payload(stage).input,at:new Date().toISOString()});
      state.valid[index]=path==='/run'&&data.validation?.valid===true;
      if(state.valid[index])state.evidence[index]=evidence;
      if(stage==='E3'&&state.valid[index])$('formPlan').textContent=planPreview(data.validation.parsed);
      $('status'+index).textContent=path==='/prepare'?(stage==='E0'?'Запрос E0 показан выше. CLI ещё не вызывался.':'Запрос подготовлен, CLI ещё не вызывался.'):path==='/replay'?'Повторная проверка не заменяет приёмку реального вызова.':state.valid[index]?'Структура ответа корректна. Требуется ваша ручная сверка.':'Ответ не прошёл проверку — смотрите диагностику.';
      if(stage==='E3'&&data.validation?.valid===false)$('status3').textContent='План не прошёл проверку: '+data.validation.errors.join(' ');
      show(path==='/prepare'?'Показан запрос с одним выбранным skill.':'Результат доступен в диагностике.');
    }catch(error){if(disposed)return;record({...error.diagnostics,stage,source:path,error:error.message,at:new Date().toISOString()});$('status'+index).textContent=error.message;show(error.message,true);}
    finally{if(!disposed){state.busy=false;controls();}}
  }
  bind('health','click',async()=>{
    if(disposed||state.busy)return;state.busy=true;controls();
    $('connectionStatus').textContent='Проверяю связь с мостом…';$('connectionStatus').className='';
    try{
      const data=await call('/health',{});if(disposed)return;
      record({stage:'E0',source:'health',health:data,at:new Date().toISOString()});
      $('connectionStatus').textContent='Мост отвечает. Кнопка «Показать запрос E0» покажет текст; «Вызвать GigaCode» проверит модель.';
      if(!state.valid[0])$('status0').textContent='Связь с мостом проверена. Вызов GigaCode ещё не выполнен.';
      show('Мост отвечает. Теперь отдельно проверьте вызов GigaCode.');
    }
    catch(error){if(disposed)return;invalidate(0);$('connectionStatus').textContent=error.message;$('connectionStatus').className='error';show(error.message,true);}finally{if(!disposed){state.busy=false;controls();}}
  });
  for(const [id,stage,path] of [['prepare0','E0','/prepare'],['run0','E0','/run'],['prepare2','E2','/prepare'],['run2','E2','/run'],['prepare3','E3','/prepare'],['run3','E3','/run']])bind(id,'click',()=>action(stage,path));
  bind('replay','click',()=>action($('replayStage').value,'/replay'));
  bind('loadLibraries','click',requestLibraries);
  bind('selectFrame','click',()=>{
    if(disposed||state.busy)return;
    invalidate(3);state.valid[1]=false;state.accepted[1]=false;state.evidence[1]=null;state.frame=null;state.frameEvidence=null;state.busy=true;const requestId='frame-'+mountId+'-'+(++state.sequence);state.frameRequest=requestId;
    $('frameStatus').textContent='Получаю выбранный FRAME…';controls();
    inspectionTimer=schedule(()=>{if(state.frameRequest!==requestId)return;state.frameRequest=null;state.busy=false;$('frameStatus').textContent='main.js не ответил на выбор FRAME за 10 секунд.';controls();},10000);
    win.parent.postMessage({pluginMessage:{type:'labSelectFrame',requestId}},'*');
  });
  bind('inspect','click',()=>{
    if(disposed||state.busy||!state.accepted[0])return;
    invalidateCatalog();state.busy=true;const requestId='lab-'+mountId+'-'+(++state.sequence);state.pending=requestId;state.pendingLibrary=$('library').value||'';controls();show('Читаем Pixso без вызова модели…');
    $('status1').textContent='Читаю выделенный фрейм и каталог библиотеки…';
    inspectionTimer=schedule(()=>{if(state.pending!==requestId)return;state.pending=null;state.pendingLibrary=null;state.busy=false;controls();$('status1').textContent='Pixso не ответил за 30 секунд. Повторите чтение.';show($('status1').textContent,true);},30000);
    win.parent.postMessage({pluginMessage:{type:'labInspect',requestId,...(state.pendingLibrary?{libraryKey:state.pendingLibrary}:{})}},'*');
  });
  const onMessage=event=>{
    if(disposed||event.source&&event.source!==win.parent)return;
    let data=event.data?.pluginMessage;
    if(typeof data==='string'){try{data=JSON.parse(data);}catch{return;}}
    if(data?.type==='labFrameSelected'&&state.frameRequest&&data.requestId===state.frameRequest){
      cancelTimer(inspectionTimer);state.frameRequest=null;state.busy=false;
      if(data.error||!data.frame||typeof data.frame.id!=='string')$('frameStatus').textContent=data.error||'В ответе нет выбранного FRAME.';
      else {state.frame=data.frame;state.valid[1]=true;state.accepted[1]=true;state.evidence[1]=record({stage:'E1',source:'frame-selection',inspection:{frame:data.frame,libraryRequired:false}});state.frameEvidence=state.evidence[1];$('frameStatus').textContent='Выбран FRAME «'+(data.frame.name||data.frame.id)+'». Можно перейти к E2.';}
      controls();return;
    }
    if(data?.type==='labLibraries'&&state.libraryRequest&&data.requestId===state.libraryRequest){
      cancelTimer(libraryTimer);state.libraryRequest=null;
      const items=libraryData(data);
      if(data.error||!items){$('libraryStatus').textContent=data.error||'Ответ main.js не содержит списка библиотек. UI: '+uiLibraryProtocol+'; main: '+(data.runtimeRevision||'версия не передана')+'.';$('libraryStatus').className='error';}
      else libraryLoaded(items,data.runtimeRevision,data.libraryDiagnostics);
      record({stage:'E1',source:'pixso-libraries',runtimeRevision:data.runtimeRevision,libraries:items,libraryDiagnostics:data.libraryDiagnostics,error:data.error||(!items?'Ответ без списка библиотек':undefined)});controls();return;
    }
    if(data?.type!=='labInspection'||!state.pending||data.requestId!==state.pending)return;
    cancelTimer(inspectionTimer);state.pending=null;state.busy=false;
    if(($('library').value||'')!==state.pendingLibrary){state.pendingLibrary=null;invalidateCatalog();$('status1').textContent='Выбор библиотеки изменился во время чтения. Повторите дополнительную проверку.';show($('status1').textContent,true);return;}
    state.pendingLibrary=null;
    if(data.error){
      const items=libraryData(data);
      if(items)libraryLoaded(items,data.runtimeRevision);
      record({stage:'E1',source:'pixso',error:data.error,code:data.code,libraries:data.libraries});
      $('status1').textContent=data.error;show(data.error,true);
      if(!items){$('libraryStatus').textContent='Ответ на чтение не содержал списка. Запрашиваю библиотеки отдельно…';requestLibraries();$('status1').textContent=data.error;}
    }
    else {const items=libraryData(data.result)||libraryData(data);if(items)libraryLoaded(items,data.runtimeRevision);state.valid[1]=true;state.evidence[1]=record({stage:'E1',source:'pixso',inspection:data.result,at:new Date().toISOString()});$('status1').textContent='Данные прочитаны'+(data.result?.catalog?.name?': '+data.result.catalog.name:'')+'. Сверьте с выбранным фреймом и библиотекой.';show('E1 не изменял холст.');}
    controls();
  };
  win.addEventListener('message',onMessage);
  for(let i=0;i<4;i++)bind('accept'+i,'click',()=>{
    if(disposed||!state.valid[i]||state.busy||(i===2?!state.accepted[0]:i>0&&!state.accepted[i-1]))return;
    if(i===2&&!$('review').value.trim()){show('Запишите результат ручной сверки требований.',true);return;}
    state.accepted[i]=true;$('status'+i).textContent='Принято вручную для текущего теста.';
    if(i===0&&state.frameEvidence){state.valid[1]=true;state.accepted[1]=true;state.evidence[1]=state.frameEvidence;}
    if(i===1&&!state.frame){state.frame=state.evidence[1]?.inspection?.frame||null;state.frameEvidence=state.evidence[1];}
    state.records.push({stage:'E'+i,source:'manual-acceptance',evidence:state.evidence[i],at:new Date().toISOString(),...(i===2?{text:$('task').value.trim(),review:$('review').value.trim()}: {})});
    if(state.records.length>20)state.records.shift();
    controls();show(i===2?'Требования приняты. Можно проектировать форму в E3.':'Этап принят.');
  });
  bind('token','input',()=>{invalidate(0);$('connectionStatus').textContent='Код изменился. Проверьте связь с мостом заново.';$('connectionStatus').className='';});
  bind('library','change',()=>{
    if(disposed||state.busy)return;
    invalidateCatalog();$('status1').textContent='Библиотека изменена для дополнительной диагностики. На E2/E3 это не влияет.';show($('status1').textContent);
  });
  bind('task','input',()=>{invalidate(2);$('review').value='';});
  bind('review','input',()=>{state.accepted[2]=false;invalidate(3);});
  bind('formFeedback','input',()=>invalidate(3));
  bind('export','click',()=>{
    const blob=new Blob([JSON.stringify({version:1,records:state.records},null,2)],{type:'application/json'});
    const url=URL.createObjectURL(blob),anchor=doc.createElement('a');urls.add(url);anchor.href=url;anchor.download='chattodesign-lab-diagnostics.json';anchor.click();schedule(()=>{URL.revokeObjectURL(url);urls.delete(url);},1000);
  });
  controls();
  function dispose() {
    if(disposed)return;
    disposed=true;state.pending=null;state.pendingLibrary=null;state.libraryRequest=null;state.frameRequest=null;
    win.removeEventListener('message',onMessage);
    for(const cleanup of handlers)cleanup();
    for(const controller of controllers)controller.abort();controllers.clear();
    for(const timer of timers)clearTimeout(timer);timers.clear();
    for(const url of urls)URL.revokeObjectURL(url);urls.clear();
    if(mountedDocuments.get(doc)===dispose)mountedDocuments.delete(doc);
  }
  mountedDocuments.set(doc,dispose);
  return dispose;
}
if(typeof module!=='undefined')module.exports={mountLabUI};
