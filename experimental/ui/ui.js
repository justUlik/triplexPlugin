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
  const state = {busy:false,accepted:Array(8).fill(false),valid:Array(8).fill(false),evidence:Array(8).fill(null),canvasPending:null,canvasDraft:null,mappingRows:[],canvasRevision:null,canvasLibraryLoaded:false,rootId:null,snapshot:null,frame:null,frameEvidence:null,frameRequest:null,records:[],pending:null,pendingLibrary:null,libraryRequest:null,libraryCount:0,sequence:0,recordSequence:0};
  const uiLibraryProtocol='libraries-v2';
  const canvasRevision='e4-reference-v14';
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
  for(let i=4;i<8;i++)$('status'+i).textContent='Сначала завершите предыдущий шаг.';
  $('canvasRuntimeStatus').textContent='UI: '+canvasRevision+' · main: ещё не проверен.';
  $('canvasLibraryStatus').textContent='Загрузите список и отметьте нужные библиотеки галочками.';
  $('canvasLibrary').replaceChildren();clearMappings();
  $('notice').textContent='';$('promptTitle').textContent='Prompt';
  const show = (message,error=false) => { $('notice').textContent=message;$('notice').className=error?'error':''; };
  function controls() {
    for (const id of ['health','prepare0','run0','replay','export','token','task','raw','replayStage','review','selectFrame','formFeedback','product']) $(id).disabled=state.busy;
    $('inspect').disabled=state.busy||Boolean(state.libraryRequest)||!state.accepted[0];
    $('library').disabled=state.busy||Boolean(state.libraryRequest)||state.libraryCount===0;
    $('loadLibraries').disabled=state.busy||Boolean(state.libraryRequest);
    $('prepare2').disabled=$('run2').disabled=state.busy||!state.accepted[0]||!$('task').value.trim();
    $('prepare3').disabled=$('run3').disabled=state.busy||!state.accepted[2]||!state.frame||!state.evidence[2]?.validation?.parsed?.requirements?.length;
    for (let i=0;i<4;i++) $('accept'+i).disabled=state.busy||!state.valid[i]||state.accepted[i]||(i===2?!state.accepted[0]:i>0&&!state.accepted[i-1]);
    $('export').disabled=state.busy||!state.records.length;
    for(const id of ['canvasLibraries','canvasLibrary','mockData4','review5','revisionText','revisionTarget'])$(id).disabled=state.busy;
    $('canvasLibraries').disabled=state.busy||Boolean(state.libraryRequest);
    for(const checkbox of $('canvasLibrary').querySelectorAll?.('input')||[])checkbox.disabled=state.busy||Boolean(state.libraryRequest);
    $('canvasSelectAll').disabled=$('canvasSelectNone').disabled=state.busy||Boolean(state.libraryRequest)||!state.canvasLibraryLoaded||!state.libraryCount;
    $('prepare4').disabled=state.busy||Boolean(state.libraryRequest)||!state.accepted[3]||Boolean(state.rootId)||state.canvasRevision!==canvasRevision||!state.canvasLibraryLoaded||!canvasLibraryKeys().length;
    const selects=$('bindings4').querySelectorAll?.('select')||[];
    for(const select of selects)select.disabled=state.busy;
    for(const row of state.mappingRows){const inactive=state.busy||state.canvasDraft?.draftId!==row.draftId;row.query.disabled=row.search.disabled=row.select.disabled=inactive;row.previous.disabled=inactive||row.loadedQuery===null||!row.page||row.page.offset===0;row.next.disabled=inactive||row.loadedQuery===null||!row.page||row.page.nextOffset===null;}
    $('apply4').disabled=state.busy||!state.accepted[3]||!state.canvasDraft||Boolean(state.rootId)||!selects.length||[...selects].some(s=>!s.value);
    $('rollback4').disabled=state.busy||!state.rootId;
    $('audit5').disabled=state.busy||!state.accepted[4];
    $('accept5').disabled=state.busy||!state.valid[5]||state.accepted[5]||!$('review5').value.trim();
    $('prepare6').disabled=$('run6').disabled=state.busy||!state.accepted[5]||!$('revisionTarget').value||!$('revisionText').value.trim();
    $('apply6').disabled=state.busy||!state.accepted[5]||!state.valid[6]||!state.evidence[6]?.validation?.parsed?.changes?.length;
    $('prepare7').disabled=$('run7').disabled=state.busy||!state.accepted[5];
    $('accept7').disabled=state.busy||!state.valid[7]||state.accepted[7]||!state.accepted[5];
    $('download7').disabled=state.busy||!state.accepted[7];
  }
  function invalidate(from) {
    for (let i=from;i<8;i++) {state.valid[i]=false;state.accepted[i]=false;state.evidence[i]=null;}
    if(from<=0){$('status0').textContent='E0 нужно проверить заново.';$('prompt0Preview').hidden=true;$('prompt0Text').textContent='';}
    if(from<=1)$('status1').textContent='E1 нужно прочитать и принять заново.';
    if(from<=2)$('status2').textContent='E2 нужно проверить и принять для актуальной задачи.';
    if(from<=3){$('status3').textContent='План E3 нужно получить и принять заново.';$('formPlan').textContent='';}
    if(from<=4){state.canvasDraft=null;clearMappings();$('preview4').textContent='';$('status4').textContent=state.rootId?'Для другого плана сначала откатите предыдущий результат E4.':'Сначала примите E3.';}
    if(from<=5){state.snapshot=null;$('auditPreview5').textContent='';$('review5').value='';$('revisionTarget').replaceChildren();$('status5').textContent='Прочитайте и закрепите актуальный макет.';}
    if(from<=6){$('revisionPreview6').textContent='';$('status6').textContent='Для правки нужен закреплённый E5.';}
    if(from<=7){$('flowPreview7').textContent='';$('status7').textContent='Граф нужно получить и принять для актуального снимка.';}
    controls();
  }
  function invalidateCatalog(){if(!state.frame){state.valid[1]=false;state.accepted[1]=false;state.evidence[1]=null;}controls();}
  function canvasLibraryKeys(){
    return [...($('canvasLibrary').querySelectorAll?.('input[type="checkbox"]:checked')||[])].map(o=>o.value).sort();
  }
  function canvasLibrariesChanged(){
    if(disposed||state.busy)return;
    state.canvasDraft=null;clearMappings();
    const count=canvasLibraryKeys().length;
    $('canvasLibraryStatus').textContent='Отмечено библиотек: '+count+(count?'. Будут прочитаны только они.':'. Выберите хотя бы одну.');
    $('status4').textContent='После выбора библиотек подготовьте сопоставление заново.';
    controls();
  }
  function libraryOptions(items) {
    const current=$('library').value||'';
    const choices=new Map();
    for(const item of items)if(item&&typeof item.key==='string'&&item.key.trim())choices.set(item.key,typeof item.name==='string'&&item.name.trim()?item.name:item.key);
    const counts=new Map();for(const name of choices.values())counts.set(name,(counts.get(name)||0)+1);
    const auto=doc.createElement('option');auto.value='';auto.textContent=choices.size?'Определить автоматически':'Pixso вернул пустой список';
    const canvasCurrent=canvasLibraryKeys();
    const canvasOptions=[];
    for(const [key,name] of choices){
      const label=doc.createElement('label'),checkbox=doc.createElement('input'),caption=doc.createElement('span');
      checkbox.type='checkbox';checkbox.value=key;checkbox.checked=canvasCurrent.includes(key);
      caption.textContent=name+' ['+key+']';label.appendChild(checkbox);label.appendChild(caption);canvasOptions.push(label);
    }
    $('canvasLibrary').replaceChildren(...canvasOptions);
    state.canvasLibraryLoaded=true;
    if(JSON.stringify(canvasCurrent)!==JSON.stringify(canvasLibraryKeys())){state.canvasDraft=null;clearMappings();}
    $('canvasLibraryStatus').textContent=choices.size?'Получено библиотек: '+choices.size+'. Отметьте нужные галочками.':'Pixso вернул пустой список библиотек.';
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
    invalidateCatalog();state.canvasLibraryLoaded=false;const requestId='libraries-'+mountId+'-'+(++state.sequence);state.libraryRequest=requestId;
    if(!state.accepted[0])$('status1').textContent='Список библиотек можно проверить отдельно. Для чтения фрейма сначала примите E0.';
    $('canvasLibraryStatus').textContent='Получаю список библиотек из Pixso…';
    $('libraryStatus').textContent='Запрашиваю список библиотек у main.js…';$('libraryStatus').className='';controls();
    libraryTimer=schedule(()=>{
      if(state.libraryRequest!==requestId)return;state.libraryRequest=null;
      $('libraryStatus').textContent='main.js не ответил на запрос списка за 10 секунд. UI: '+uiLibraryProtocol+'. Проверьте, что загружены main.js и интерфейс из одной сборки.';$('canvasLibraryStatus').textContent=$('libraryStatus').textContent;$('libraryStatus').className='error';controls();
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
    if(['E0','E2','E3','E6','E7'].includes(data.stage))$('replayStage').value=data.stage;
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
    const request=basePayload(stage);
    if(stage!=='E0'&&$('product').value)request.input.productId=$('product').value;
    return request;
  }
  function basePayload(stage) {
    if(stage==='E6')return {stage,input:{snapshot:state.snapshot,targetIds:[$('revisionTarget').value],change:$('revisionText').value.trim()}};
    if(stage==='E7')return {stage,input:{snapshot:state.snapshot,requirements:state.evidence[2]?.validation?.parsed?.requirements||[],plan:state.evidence[4]?.plan}};
    if(stage==='E3')return {stage,input:{text:$('task').value.trim(),frame:state.frame,requirements:state.evidence[2]?.validation?.parsed?.requirements||[],questions:state.evidence[2]?.validation?.parsed?.questions||[],feedback:$('formFeedback').value.trim()}};
    return {stage,input:stage==='E2'?{text:$('task').value.trim()}: {}};
  }
  function planPreview(plan){
    const composition={'investment-application':'Заявление на инвестирование: шапка, две карточки и нижние действия','stacked-form':'Вертикальная форма','form-with-signature-panel':'Форма с отдельной панелью подписи'}[plan.composition];
    const lines=[...(composition?['Композиция: '+composition,'']:[]),'Группы'];
    for(const g of plan.groups)lines.push('• '+g.title+(g.component?' ['+g.component+']':'')+(g.screen?' · экран '+g.screen:'')+(g.layout==='readonly-grid'?' · сведения в две колонки':g.layout==='form-grid'?' · поле на всю строку, показатели в две колонки':''));
    lines.push('\nКомпоненты');
    for(const i of plan.items){lines.push('• '+i.label+' — '+i.component+(i.screen?' · экран '+i.screen:'')+(i.required===true?' (обязательное)':''));if(i.value)lines.push('  Значение: '+i.value);if(i.description)lines.push('  '+i.description);if(i.options?.length)lines.push('  Варианты: '+i.options.map(o=>o.label).join(', '));}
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
    const index=Number(stage.slice(1));
    if(['E6','E7'].includes(stage)&&!state.accepted[5])return;
    invalidate(index);state.busy=true;controls();show(path==='/run'?'Ожидаем GigaCode. Автоматического повтора нет.':'Обрабатываем…');
    try {
      const request=payload(stage);
      if(['E6','E7'].includes(stage))await canvas('current',{snapshotId:request.input.snapshot.snapshotId});
      if(disposed)return;
      const data=await call(path,{...request,...(path==='/replay'?{raw:$('raw').value}:{})});
      if(disposed)return;
      const evidence=record({...data,source:path==='/replay'?'replay':path==='/run'?'cli':'prepare',input:request.input,at:new Date().toISOString()});
      state.valid[index]=path==='/run'&&data.validation?.valid===true;
      if(state.valid[index])state.evidence[index]=evidence;
      if(stage==='E3'&&state.valid[index])$('formPlan').textContent=planPreview(data.validation.parsed);
      if(stage==='E6'&&state.valid[index])$('revisionPreview6').textContent=JSON.stringify(data.validation.parsed,null,2);
      if(stage==='E7'&&state.valid[index])$('flowPreview7').textContent=data.documents.markdown;
      $('status'+index).textContent=path==='/prepare'?(stage==='E0'?'Запрос E0 показан выше. CLI ещё не вызывался.':'Запрос подготовлен, CLI ещё не вызывался.'):path==='/replay'?'Повторная проверка не заменяет приёмку реального вызова.':state.valid[index]?'Структура ответа корректна. Требуется ваша ручная сверка.':'Ответ не прошёл проверку — смотрите диагностику.';
      if(stage==='E3'&&data.validation?.valid===false)$('status3').textContent='План не прошёл проверку: '+data.validation.errors.join(' ');
      show(path==='/prepare'?'Показан запрос с одним выбранным skill.':'Результат доступен в диагностике.');
    }catch(error){if(disposed)return;record({...error.diagnostics,stage,source:path,error:error.message,at:new Date().toISOString()});$('status'+index).textContent=error.message;show(error.message,true);}
    finally{if(!disposed){state.busy=false;controls();}}
  }
  function canvas(command,input={}){
    if(state.canvasPending)return Promise.reject(new Error('Операция Pixso уже выполняется.'));
    const requestId='canvas-'+mountId+'-'+(++state.sequence);
    return new Promise((resolve,reject)=>{
      const writes=['apply','revise','rollback'].includes(command);
      const timer=schedule(()=>{
        if(state.canvasPending?.requestId!==requestId)return;
        if(writes){show('Pixso ещё выполняет запись. Дождитесь ответа; повторный запуск заблокирован.',true);return;}
        state.canvasPending=null;reject(new Error('main.js не ответил за 30 секунд. Проверьте обновление main.js и перезапустите плагин.'));
      },writes?60000:30000);
      state.canvasPending={requestId,command,timer,resolve,reject};
      win.parent.postMessage({pluginMessage:{type:'labCanvas',requestId,command,input}},'*');
    });
  }
  function download(name,content,type){
    const url=URL.createObjectURL(new Blob([content],{type})),a=doc.createElement('a');urls.add(url);a.href=url;a.download=name;a.click();schedule(()=>{URL.revokeObjectURL(url);urls.delete(url);},1000);
  }
  function setSnapshot(snapshot){
    state.snapshot=snapshot;
    const options=snapshot.elements.filter(e=>e.editable).map(e=>{const o=doc.createElement('option');o.value=e.id;o.textContent=e.label+' ['+e.component+']';return o;});
    $('revisionTarget').replaceChildren(...options);
    $('auditPreview5').textContent=snapshot.elements.map(e=>e.id+' · '+e.component+' · '+e.label+(e.screen?' ['+e.screen+']':'')+(e.visible?'':' (скрыт)')).join('\n')+'\n\nОграничения:\n'+snapshot.limitations.join('\n');
  }
  function clearMappings(){state.mappingRows=[];$('bindings4').replaceChildren();}
  function mappingPreview(data){
    clearMappings();
    const catalogs=new Map(data.catalogs.map(l=>[l.key,l.name]));
    const describe=c=>(c.variant||c.label)+' · '+c.libraryKeys.map(key=>(catalogs.get(key)||key)+' ['+key+']').join(', ')+(c.knowledgeName?' · '+c.knowledgeName:'');
    const rows=data.choices.map(choice=>{
      const container=doc.createElement('fieldset'),legend=doc.createElement('legend');
      container.dataset.bindingId=choice.id;legend.textContent=choice.label+' · '+choice.component;container.appendChild(legend);
      const proposal=doc.createElement('p');proposal.dataset.role='recommendation';
      const explanation=doc.createElement('p');explanation.className='hint';explanation.textContent=choice.reason;
      const manual=doc.createElement('details'),manualTitle=doc.createElement('summary');manualTitle.textContent='Изменить компонент';manual.open=!choice.selectedCandidate;manual.appendChild(manualTitle);
      container.appendChild(proposal);container.appendChild(explanation);container.appendChild(manual);
      const query=doc.createElement('input');query.type='search';query.maxLength=200;query.placeholder='Поиск по названию, ключу или библиотеке';query.setAttribute('aria-label','Поиск '+choice.component);
      const search=doc.createElement('button');search.textContent='Найти варианты';
      const previous=doc.createElement('button');previous.textContent='Предыдущие 100';
      const next=doc.createElement('button');next.textContent='Следующие 100';
      const status=doc.createElement('p');status.setAttribute('role','status');status.textContent='Доступно вариантов: '+choice.candidateCount+'. Поиск нужен, если хотите заменить предложение.';
      const select=doc.createElement('select');select.dataset.component=choice.component;select.dataset.bindingId=choice.id;select.setAttribute('aria-label','Компонент '+choice.label);
      const row={select,query,search,previous,next,status,selected:choice.selectedCandidate,page:null,loadedQuery:null,draftId:data.draftId};
      function options(items){
        const blank=doc.createElement('option');blank.value='';blank.textContent='Выберите компонент';
        const available=new Map(items.map(c=>[c.key,c]));if(row.selected)available.set(row.selected.key,row.selected);
        select.replaceChildren(blank,...[...available.values()].map(c=>{const o=doc.createElement('option');o.value=c.key;o.textContent=describe(c);return o;}));
        select.value=row.selected?.key||'';
        proposal.textContent=row.selected?'Предложено: '+describe(row.selected)+(choice.confidence==='high'?'':' · проверьте вариант'):'Подходящий компонент не найден — откройте ручной поиск.';
        select.onchange=()=>{if(disposed||state.busy)return;row.selected=available.get(select.value)||null;proposal.textContent=row.selected?'Выбрано вами: '+describe(row.selected):'Компонент не выбран.';explanation.textContent='Выбор изменён вручную для этого элемента.';controls();};
      }
      options([]);
      async function load(offset){
        if(disposed||state.busy||state.canvasDraft?.draftId!==row.draftId)return;
        state.busy=true;controls();status.textContent='Ищу варианты в выбранных библиотеках…';
        try{
          const page=await canvas('candidates',{draftId:row.draftId,component:choice.component,query:query.value.trim(),offset});
          if(disposed||state.canvasDraft?.draftId!==row.draftId)return;
          row.page=page;row.loadedQuery=query.value.trim();options(page.items);
          status.textContent=page.total?'Найдено: '+page.total+'. Показаны '+(page.items.length?page.offset+1:0)+'–'+(page.offset+page.items.length)+'. Выбранный компонент сохраняется при смене страницы.':'Совпадений нет. Измените поиск; текущий выбор сохранён.';
        }catch(error){if(disposed)return;status.textContent=error.message;show(error.message,true);}
        finally{if(!disposed){state.busy=false;controls();}}
      }
      search.onclick=()=>load(0);previous.onclick=()=>load(Math.max(0,(row.page?.offset||0)-100));next.onclick=()=>{if(row.page?.nextOffset!==null&&row.page?.nextOffset!==undefined)return load(row.page.nextOffset);};
      query.oninput=()=>{row.loadedQuery=null;controls();};query.onkeydown=event=>{if(event.key==='Enter'){event.preventDefault();load(0);}};
      for(const node of [query,search,status,select,previous,next])manual.appendChild(node);
      state.mappingRows.push(row);return container;
    });
    $('bindings4').replaceChildren(...rows);
    $('preview4').textContent=['Подобрано '+data.recommendationSummary.proposed+' из '+data.recommendationSummary.total+' элементов. Проверьте варианты: '+data.recommendationSummary.review+'. Не найдено: '+data.recommendationSummary.missing+'. Прочитано библиотек: '+data.catalogs.length+'. Дерево страницы и исходного FRAME не читается.',...data.catalogs.map(l=>l.name+': '+l.componentCount+' компонентов'),...data.warnings,...data.limitations].join('\n');
  }
  function bindings(){
    const out=Object.create(null);for(const select of $('bindings4').querySelectorAll('select'))out[select.dataset.bindingId]=select.value;return out;
  }
  async function canvasAction(stage,command,input,done){
    if(disposed||state.busy)return;
    state.busy=true;controls();$('status'+stage).textContent='Выполняется в Pixso…';
    try{
      const result=await canvas(command,input);if(disposed)return;
      record({stage:'E'+stage,source:'pixso-'+command,inspection:result,at:new Date().toISOString()});
      done(result);show('Операция Pixso завершена.');
    }catch(error){if(disposed)return;record({stage:'E'+stage,source:'pixso-'+command,error:error.message});$('status'+stage).textContent=error.message;show(error.message,true);}
    finally{if(!disposed){state.busy=false;controls();}}
  }
  bind('canvasLibraries','click',async()=>{
    if(disposed||state.busy||state.libraryRequest)return;
    state.busy=true;state.canvasRevision=null;state.canvasLibraryLoaded=false;state.canvasDraft=null;clearMappings();controls();
    $('canvasRuntimeStatus').textContent='UI: '+canvasRevision+' · проверяю main.js…';
    let ready=false;
    try{
      const info=await canvas('version');if(disposed)return;
      if(info?.runtimeRevision!==canvasRevision||info.scanScope!=='libraries-only')throw new Error('Pixso использует другую версию main.js. Перезапустите npm run devb и закройте/откройте плагин.');
      state.canvasRevision=info.runtimeRevision;ready=true;
      $('canvasRuntimeStatus').textContent='UI: '+canvasRevision+' · main: '+info.runtimeRevision+'.';
    }catch(error){if(disposed)return;$('canvasRuntimeStatus').textContent='UI: '+canvasRevision+' · main: версия не подтверждена.';$('status4').textContent=error.message;show(error.message,true);}
    finally{if(!disposed){state.busy=false;controls();}}
    if(ready&&!disposed)requestLibraries();
  });
  bind('canvasLibrary','change',canvasLibrariesChanged);
  bind('canvasSelectAll','click',()=>{if(disposed||state.busy||!state.canvasLibraryLoaded)return;for(const checkbox of $('canvasLibrary').querySelectorAll('input'))checkbox.checked=true;canvasLibrariesChanged();});
  bind('canvasSelectNone','click',()=>{if(disposed||state.busy)return;for(const checkbox of $('canvasLibrary').querySelectorAll('input'))checkbox.checked=false;canvasLibrariesChanged();});
  bind('mockData4','change',()=>{state.canvasDraft=null;clearMappings();$('status4').textContent=state.rootId?'Для изменения примеров сначала откатите результат E4.':'Подготовьте сопоставление для выбранного режима примеров.';controls();});
  bind('prepare4','click',()=>{
    if(!state.accepted[3]||state.rootId||state.canvasRevision!==canvasRevision||!state.canvasLibraryLoaded||!canvasLibraryKeys().length)return;
    state.canvasDraft=null;clearMappings();
    canvasAction(4,'prepare',{plan:state.evidence[3].validation.parsed,frameId:state.frame.id,libraryKeys:canvasLibraryKeys(),mockData:$('mockData4').checked},result=>{state.canvasDraft=result;mappingPreview(result);$('status4').textContent=result.recommendationSummary.missing?'Есть элементы без подходящего компонента — они отмечены в списке. Остальные предложения готовы.':'Компоненты подобраны. Проверьте предложения и примените; менять каждую позицию вручную не требуется.';});
  });
  bind('apply4','click',()=>{
    if(!state.accepted[3]||!state.canvasDraft||state.rootId)return;
    const input={draftId:state.canvasDraft.draftId,bindings:bindings()};
    canvasAction(4,'apply',input,result=>{
      state.rootId=result.rootId;state.accepted[4]=true;state.canvasDraft=null;state.valid[5]=true;
      state.evidence[4]={plan:state.evidence[3].validation.parsed,result};state.evidence[5]=result;
      setSnapshot(result.snapshot);$('preview4').textContent=[...result.warnings,...result.snapshot.limitations].filter((v,i,a)=>a.indexOf(v)===i).join('\n');$('status4').textContent='Создан отдельный результат рядом с FRAME «'+(result.sourceFrame?.name||state.frame.name||state.frame.id)+'». Исходный FRAME сохранён.'+(result.referenceUpdated?' Использованы его актуальные размеры и положение.':'');$('status5').textContent='Прочитайте макет, ограничения и закрепите E5.';
    });
  });
  bind('rollback4','click',()=>{
    if(!state.rootId)return;
    canvasAction(4,'rollback',{},()=>{state.rootId=null;invalidate(4);$('status4').textContent='Результат E4 удалён. Можно повторить применение.';});
  });
  bind('audit5','click',()=>{
    if(!state.accepted[4])return;
    invalidate(5);
    canvasAction(5,'audit',{},result=>{setSnapshot(result.snapshot);state.valid[5]=true;state.evidence[5]=result;$('status5').textContent=(result.manualChanges?'Прочитаны ручные изменения. Проверьте их и закрепите новый снимок.':'Макет прочитан. Проверьте результат и ограничения.')+(result.snapshot.removed?.length?' Удалено вручную: '+result.snapshot.removed.length+' — эти элементы исключены из реестра, остальные сохранены.':'');});
  });
  bind('accept5','click',()=>{
    if(!state.valid[5]||!state.snapshot||!$('review5').value.trim())return;
    canvasAction(5,'pin',{snapshotId:state.snapshot.snapshotId},result=>{setSnapshot(result.snapshot);state.accepted[5]=true;record({stage:'E5',source:'manual-acceptance',review:$('review5').value.trim(),inspection:result});$('status5').textContent='Текущий макет закреплён. Доступны E6 и E7.';});
  });
  bind('review5','input',()=>{state.accepted[5]=false;invalidate(6);});
  bind('revisionText','input',()=>invalidate(6));
  bind('revisionTarget','change',()=>invalidate(6));
  for(const [id,stage,path] of [['prepare6','E6','/prepare'],['run6','E6','/run'],['prepare7','E7','/prepare'],['run7','E7','/run']])bind(id,'click',()=>action(stage,path));
  bind('apply6','click',()=>{
    const evidence=state.evidence[6];if(!state.accepted[5]||!state.valid[6]||!evidence?.validation.parsed.changes.length)return;
    canvasAction(6,'revise',{snapshotId:evidence.input.snapshot.snapshotId,targetIds:evidence.input.targetIds,changes:evidence.validation.parsed.changes},result=>{
      invalidate(5);setSnapshot(result.snapshot);state.valid[5]=true;state.evidence[5]=result;state.accepted[6]=true;
      $('status6').textContent='Показанные подписи заменены. Проверьте и закрепите новый E5.';$('status5').textContent='Макет изменён E6 — нужно закрепить новый снимок.';
    });
  });
  bind('accept7','click',()=>{
    if(!state.accepted[5]||!state.valid[7])return;
    canvasAction(7,'current',{snapshotId:state.evidence[7].input.snapshot.snapshotId},()=>{state.accepted[7]=true;record({stage:'E7',source:'manual-acceptance',evidence:state.evidence[7]});$('status7').textContent='Граф принят для текущего снимка. Можно скачать документы.';});
  });
  bind('download7','click',()=>{
    if(!state.accepted[7])return;
    const evidence=state.evidence[7];
    canvasAction(7,'current',{snapshotId:evidence.input.snapshot.snapshotId},()=>{
      download('chattodesign-scenario.md',evidence.documents.markdown,'text/markdown');
      download('chattodesign-userflow.mmd',evidence.documents.mermaid,'text/plain');
      download('chattodesign-userflow.json',JSON.stringify({snapshot:evidence.input.snapshot,graph:evidence.validation.parsed},null,2),'application/json');
      $('status7').textContent='Описание, Mermaid и JSON скачаны для проверенного снимка.';
    });
  });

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
    if(data?.type==='labCanvasResult'&&state.canvasPending&&data.requestId===state.canvasPending.requestId){
      const pending=state.canvasPending;state.canvasPending=null;cancelTimer(pending.timer);
      if(data.runtimeRevision!==canvasRevision){state.canvasRevision=null;$('canvasRuntimeStatus').textContent='UI: '+canvasRevision+' · main: '+(data.runtimeRevision||'старая версия, номер не передан')+'.';pending.reject(new Error('Версии E4 не совпадают. Pixso использует другой main.js: перезапустите npm run devb и закройте/откройте плагин.'));}
      else if(data.command!==pending.command)pending.reject(new Error('Pixso вернул ответ другой операции.'));
      else if(data.error)pending.reject(new Error(data.error));else pending.resolve(data.result);
      return;
    }
    if(data?.type==='labFrameSelected'&&state.frameRequest&&data.requestId===state.frameRequest){
      cancelTimer(inspectionTimer);state.frameRequest=null;state.busy=false;
      if(data.error||!data.frame||typeof data.frame.id!=='string')$('frameStatus').textContent=data.error||'В ответе нет выбранного FRAME.';
      else {state.frame=data.frame;state.valid[1]=true;state.accepted[1]=true;state.evidence[1]=record({stage:'E1',source:'frame-selection',inspection:{frame:data.frame,libraryRequired:false}});state.frameEvidence=state.evidence[1];$('frameStatus').textContent='Выбран FRAME «'+(data.frame.name||data.frame.id)+'». Можно перейти к E2.';}
      controls();return;
    }
    if(data?.type==='labLibraries'&&state.libraryRequest&&data.requestId===state.libraryRequest){
      cancelTimer(libraryTimer);state.libraryRequest=null;
      const items=libraryData(data);
      if(data.error||!items){$('canvasLibraryStatus').textContent=data.error||'Ответ main.js не содержит списка библиотек.';$('libraryStatus').textContent=data.error||'Ответ main.js не содержит списка библиотек. UI: '+uiLibraryProtocol+'; main: '+(data.runtimeRevision||'версия не передана')+'.';$('libraryStatus').className='error';}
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
  bind('product','change',()=>{invalidate(2);$('review').value='';$('productStatus').textContent=$('product').value?'Выбран продукт: '+$('product').selectedOptions[0].textContent+'. Подготовьте запрос для просмотра перед отправкой. Исследование выборочное; задача имеет приоритет.':'Продуктовый контекст отключён.';});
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
    disposed=true;if(state.canvasPending){state.canvasPending.reject(new Error('Интерфейс закрыт.'));state.canvasPending=null;}state.pending=null;state.pendingLibrary=null;state.libraryRequest=null;state.frameRequest=null;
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
