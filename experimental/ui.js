(() => {
  const $ = id => document.getElementById(id);
  const base = 'http://127.0.0.1:43128';
  const state = {busy:false,accepted:[false,false,false],valid:[false,false,false],evidence:[null,null,null],records:[],pending:null,sequence:0,recordSequence:0};
  let inspectionTimer;
  const show = (message,error=false) => { $('notice').textContent=message;$('notice').className=error?'error':''; };
  function controls() {
    for (const id of ['health','prepare0','run0','replay','export','token','task','raw','replayStage','review']) $(id).disabled=state.busy;
    $('inspect').disabled=state.busy||!state.accepted[0];
    $('prepare2').disabled=$('run2').disabled=state.busy||!state.accepted[1]||!$('task').value.trim();
    for (let i=0;i<3;i++) $('accept'+i).disabled=state.busy||!state.valid[i]||state.accepted[i]||(i>0&&!state.accepted[i-1]);
    $('export').disabled=state.busy||!state.records.length;
  }
  function invalidate(from) {
    for (let i=from;i<3;i++) {state.valid[i]=false;state.accepted[i]=false;state.evidence[i]=null;}
    if(from<=0)$('status0').textContent='E0 нужно проверить заново.';
    if(from<=1)$('status1').textContent='E1 нужно прочитать и принять заново.';
    $('status2').textContent='E2 нужно проверить и принять для актуальной задачи.';
    controls();
  }
  function record(data) {
    // Only explicit diagnostics; never include connection settings or HTTP headers.
    data={...data,id:'record-'+(++state.recordSequence)};
    state.records.push(data);if(state.records.length>20)state.records.shift();
    $('prompt').textContent=data.prompt||'';
    $('promptTitle').textContent=data.source==='replay'?'Текущий контекст проверки — не исходный запрос CLI':data.source==='prepare'?'Подготовленный запрос':data.source==='cli'?'Фактически отправленный запрос':'Prompt';
    $('raw').value=typeof data.raw==='string'?data.raw:'';
    $('identity').textContent=JSON.stringify({stage:data.stage,source:data.source,contextSource:data.contextSource,skill:data.skill,metrics:data.metrics});
    $('result').textContent=JSON.stringify(data.validation||data.inspection||data.health||data.error,null,2);
    if(['E0','E2'].includes(data.stage))$('replayStage').value=data.stage;
    controls();
    return data;
  }
  async function call(path,body) {
    if(!$('token').value.trim())throw new Error('Введите код подключения экспериментального моста.');
    const controller=new AbortController(),timer=setTimeout(()=>controller.abort(),330000);
    try {
      const response=await fetch(base+path,{method:'POST',redirect:'error',headers:{'Content-Type':'application/json',Authorization:'Bearer '+$('token').value.trim()},body:JSON.stringify(body),signal:controller.signal});
      const data=await response.json();
      if(!response.ok){const error=new Error(data.error||'Ошибка моста: '+response.status);error.diagnostics=data;throw error;}
      return data;
    } catch(error) {if(error.name==='AbortError')throw new Error('Истекло ожидание 330 секунд. Проверьте терминал моста.');throw error;}
    finally {clearTimeout(timer);}
  }
  function payload(stage) {return {stage,input:stage==='E2'?{text:$('task').value.trim()}: {}};}
  async function action(stage,path) {
    if(state.busy)return;
    if(stage==='E2'&&!state.accepted[1])return;
    const index=stage==='E0'?0:2;
    invalidate(index);state.busy=true;controls();show(path==='/run'?'Ожидаем GigaCode. Автоматического повтора нет.':'Обрабатываем…');
    try {
      const data=await call(path,{...payload(stage),...(path==='/replay'?{raw:$('raw').value}:{})});
      const evidence=record({...data,source:path==='/replay'?'replay':path==='/run'?'cli':'prepare',input:payload(stage).input,at:new Date().toISOString()});
      state.valid[index]=path==='/run'&&data.validation?.valid===true;
      if(state.valid[index])state.evidence[index]=evidence;
      $('status'+index).textContent=path==='/prepare'?'Запрос подготовлен, CLI ещё не вызывался.':path==='/replay'?'Повторная проверка не заменяет приёмку реального вызова.':state.valid[index]?'Структура ответа корректна. Требуется ваша ручная сверка.':'Ответ не прошёл проверку — смотрите диагностику.';
      show(path==='/prepare'?'Показан запрос с одним выбранным skill.':'Результат доступен в диагностике.');
    }catch(error){record({...error.diagnostics,stage,source:path,error:error.message,at:new Date().toISOString()});show(error.message,true);}
    finally{state.busy=false;controls();}
  }
  $('health').onclick=async()=>{
    if(state.busy)return;state.busy=true;controls();
    try{const data=await call('/health',{});record({stage:'E0',source:'health',health:data,at:new Date().toISOString()});show('Мост отвечает. Теперь отдельно проверьте вызов GigaCode.');}
    catch(error){invalidate(0);show(error.message,true);}finally{state.busy=false;controls();}
  };
  for(const [id,stage,path] of [['prepare0','E0','/prepare'],['run0','E0','/run'],['prepare2','E2','/prepare'],['run2','E2','/run']])$(id).onclick=()=>action(stage,path);
  $('replay').onclick=()=>action($('replayStage').value,'/replay');
  $('inspect').onclick=()=>{
    if(state.busy||!state.accepted[0])return;
    invalidate(1);state.busy=true;const requestId=++state.sequence;state.pending=requestId;controls();show('Читаем Pixso без вызова модели…');
    inspectionTimer=setTimeout(()=>{if(state.pending!==requestId)return;state.pending=null;state.busy=false;controls();show('Pixso не ответил за 30 секунд. Повторите чтение.',true);},30000);
    parent.postMessage({pluginMessage:{type:'labInspect',requestId}},'*');
  };
  window.addEventListener('message',event=>{
    if(event.source&&event.source!==parent)return;
    const data=event.data?.pluginMessage;
    if(data?.type!=='labInspection'||data.requestId!==state.pending)return;
    clearTimeout(inspectionTimer);state.pending=null;state.busy=false;
    if(data.error){record({stage:'E1',source:'pixso',error:data.error});show(data.error,true);}
    else {state.valid[1]=true;state.evidence[1]=record({stage:'E1',source:'pixso',inspection:data.result,at:new Date().toISOString()});$('status1').textContent='Данные прочитаны. Сверьте с выбранным фреймом и библиотекой.';show('E1 не изменял холст.');}
    controls();
  });
  for(let i=0;i<3;i++)$('accept'+i).onclick=()=>{
    if(!state.valid[i]||state.busy||(i>0&&!state.accepted[i-1]))return;
    if(i===2&&!$('review').value.trim()){show('Запишите результат ручной сверки требований.',true);return;}
    state.accepted[i]=true;$('status'+i).textContent='Принято вручную для текущего теста.';
    state.records.push({stage:'E'+i,source:'manual-acceptance',evidence:state.evidence[i],at:new Date().toISOString(),...(i===2?{text:$('task').value.trim(),review:$('review').value.trim()}: {})});
    if(state.records.length>20)state.records.shift();
    controls();show(i===2?'Текущая задача принята. Для другого примера измените текст и повторите E2.':'Этап принят. Следующий доступен для проверки.');
  };
  $('token').oninput=()=>invalidate(0);
  $('task').oninput=()=>{invalidate(2);$('review').value='';};
  $('review').oninput=()=>{state.accepted[2]=false;controls();};
  $('export').onclick=()=>{
    const blob=new Blob([JSON.stringify({version:1,records:state.records},null,2)],{type:'application/json'});
    const url=URL.createObjectURL(blob),anchor=document.createElement('a');anchor.href=url;anchor.download='chattodesign-lab-diagnostics.json';anchor.click();setTimeout(()=>URL.revokeObjectURL(url),1000);
  };
  controls();
})();
