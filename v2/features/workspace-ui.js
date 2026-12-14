// Main product workflow. Uses actual backend commands and the existing authenticated bridge.
(() => {
  const panel=document.createElement('section');panel.id='featureWorkspace';
  panel.innerHTML=`<h2>Форма и сценарная карта</h2>
    <label>Сценарий работы<select id="featureMode"><option value="create">Спроектировать с нуля</option><option value="edit">Доработать выбранную форму</option></select></label>
    <div id="featureConnection"></div><div id="featureFrameSlot"></div><div id="featureBriefSlot"></div>
    <label>Уточнения, которые нужно сохранять<textarea id="featureConstraints" maxlength="8000" placeholder="Обязательные решения и правки"></textarea></label>
    <label>Бизнес-требования файлом<input id="featureFile" type="file" accept=".txt,.md,.docx,.pdf,text/plain,text/markdown,application/pdf,application/vnd.openxmlformats-officedocument.wordprocessingml.document"></label>
    <p class="hint">TXT, Markdown, DOCX и текстовый PDF. Для скана нужен распознанный текст. Документ обрабатывается по частям с сохранением прогресса.</p>
    <div id="featureDocuments"></div>
    <button id="featureAdopt" type="button" hidden>Прочитать выбранный макет</button>
    <p class="hint" id="featureModeHint">Выберите размер LightBox, опишите задачу или загрузите требования.</p>
    <button id="featurePlan" class="primary" type="button">Спроектировать форму</button>
    <div id="featureFormPreview"></div>
    <button id="featureApply" class="primary" type="button" hidden>Поставить форму с текстами</button>
    <label>Доработка формы<textarea id="featureRevision" maxlength="6000" placeholder="Что изменить в текущем макете"></textarea></label>
    <button id="featureRevise" type="button">Подготовить изменения</button>
    <hr><p>Когда default-макет готов, закрепите его и постройте последовательную карту.</p>
    <button id="featureLock" type="button">Закрепить default-макет</button>
    <button id="featureUnlock" type="button" hidden>Изменить default-макет</button>
    <label>Уточнение сценария<textarea id="featureFlowFeedback" maxlength="6000" placeholder="Порядок действий, ветки, ошибки и исходы"></textarea></label>
    <button id="featureFlow" class="primary" type="button">Спроектировать userflow</button>
    <div id="featureFlowPreview"></div>
    <button id="featureRender" class="primary" type="button" hidden>Нарисовать сценарную карту</button>
    <p id="featureProgress" class="hint" role="status" aria-live="polite"></p>
    <button id="featureRetryReply" type="button" hidden>Повторить сохранение полученного ответа</button>
    <div id="featureQuestions"></div>`;
  $('saveStatus').after(panel);
  $('featureConnection').appendChild($('modelSettings'));
  $('featureFrameSlot').appendChild($('sizeField'));
  $('featureFrameSlot').appendChild($('place'));
  const briefLabel=$('task').closest('label');
  $('featureBriefSlot').appendChild(briefLabel);$('task').maxLength=12000;
  // The earlier component-by-component workflow remains available as an explicit advanced path.
  const legacy=document.createElement('details');legacy.id='featureLegacy';
  const caption=document.createElement('summary');caption.textContent='Пошаговая настройка компонентов';legacy.appendChild(caption);
  $('formSetup').before(legacy);legacy.appendChild($('formSetup'));
  const featureButtons=()=>panel.querySelectorAll('button,input,textarea,select');
  let running=false,lastWorkspace=null,modelInFlight=null,lastFeatureReply=null;
  const progress=(message,error=false)=>{const p=$('featureProgress');p.textContent=message||'';p.classList.toggle('error',error);};
  function featureBusy(value){running=value;setBusy(value);featureButtons().forEach(b=>b.disabled=value||historyReadOnly);}
  function context(){post('featureSetContext',{brief:$('task').value.trim(),constraints:$('featureConstraints').value.trim(),mode:$('featureMode').value});}
  function start(type,data={}){if(running||historyReadOnly)return;if(type==='featurePlanForm')$('featureApply').hidden=true;if(type==='featurePlanFlow')$('featureRender').hidden=true;context();featureBusy(true);progress('Обрабатываю…');post(type,data);}
  const list=(target,title,values)=>{
    if(!Array.isArray(values)||!values.length)return;
    const heading=document.createElement('h3');heading.textContent=title;target.appendChild(heading);
    const ul=document.createElement('ul');for(const value of values){const li=document.createElement('li');li.textContent=typeof value==='string'?value:value.text||value.title||value.name||JSON.stringify(value);ul.appendChild(li);}target.appendChild(ul);
  };
  function questions(items=[]){
    items=items.filter(q=>q?.status!=='resolved');
    const target=$('featureQuestions');target.replaceChildren();list(target,'Нужно уточнить',items);
    for(const question of items){
      if(!question||typeof question!=='object'||!question.id)continue;
      const label=document.createElement('label');label.textContent='Ответ: '+question.text;
      const answer=document.createElement('textarea');answer.maxLength=8000;label.appendChild(answer);
      const button=document.createElement('button');button.type='button';button.textContent='Сохранить ответ';button.disabled=running||historyReadOnly;
      button.onclick=()=>{if(!answer.value.trim()){progress('Введите ответ на вопрос.',true);return;}start('featureAnswerQuestion',{id:question.id,answer:answer.value.trim()});};
      target.append(label,button);
    }
  }
  function showDocuments(documents){
    const target=$('featureDocuments');target.replaceChildren();
    for(const doc of documents||[]){
      const row=document.createElement('p');const chunks=Array.isArray(doc.chunks)?doc.chunks:[];
      const complete=doc.completed??chunks.filter(c=>['complete','done','processed'].includes(c.status)).length;
      const total=doc.total??chunks.length;
      row.textContent=doc.name+' · '+(doc.status||'загружен')+(total?' · '+complete+'/'+total:'');
      const resume=document.createElement('button');resume.type='button';resume.textContent='Обработать / продолжить';resume.disabled=running;
      resume.onclick=()=>start('featureExtractDocument',{documentId:doc.id,id:doc.id});row.appendChild(resume);target.appendChild(row);
    }
  }
  function restoreWorkspace(data){
    lastWorkspace=data;questions(data.questions);
    const draft=data.uiDraft||{};
    $('featureMode').value=draft.mode||data.mode||'create';
    $('task').value=draft.brief??data.brief??'';
    $('featureConstraints').value=draft.constraints??((data.decisions||[]).filter(d=>d.status==='accepted'&&d.kind==='designer-constraints').at(-1)?.text||'');
    $('featureRevision').value=draft.formRevision||'';$('featureFlowFeedback').value=draft.flowFeedback||'';
    showDocuments(data.documents||[]);
    $('featureUnlock').hidden=!data.flowBaseline;$('featureLock').hidden=Boolean(data.flowBaseline);
    $('featureRender').hidden=!data.graph||Boolean(data.graph.generatedNodeIds?.length);
    if(data.warning)progress(data.warning,true);
    modeChanged();
  }
  function modeChanged(){const edit=$('featureMode').value==='edit';$('featureAdopt').hidden=!edit;$('featureFrameSlot').hidden=edit;$('featurePlan').textContent=edit?'Подготовить правки макета':'Спроектировать форму';$('featureModeHint').textContent=edit?'Выделите фрейм на холсте и прочитайте его. Неизвестные элементы сохраняются.':'Выберите размер LightBox, опишите задачу или загрузите требования.';}
  $('featureMode').onchange=modeChanged;
  let draftTimer;
  const saveDraft=()=>{clearTimeout(draftTimer);if(running||historyReadOnly)return;draftTimer=setTimeout(()=>post('featureSaveDraft',{brief:$('task').value,constraints:$('featureConstraints').value,formRevision:$('featureRevision').value,flowFeedback:$('featureFlowFeedback').value,mode:$('featureMode').value}),500);};
  for(const id of ['task','featureConstraints','featureRevision','featureFlowFeedback','featureMode'])$(id).addEventListener('input',saveDraft);
  $('featureAdopt').onclick=()=>start('featureAdoptForm');
  $('featurePlan').onclick=()=>start('featurePlanForm',{task:$('task').value.trim(),mode:$('featureMode').value});
  $('featureRevise').onclick=()=>{
    const task=$('featureRevision').value.trim();if(!task){progress('Опишите, что изменить.',true);return;}
    $('featureMode').value='edit';modeChanged();
    start('featurePlanForm',{task,mode:'edit',revision:task});
  };
  $('featureApply').onclick=()=>start('featureApplyForm');
  $('featureLock').onclick=()=>start('featureLockLayout');
  $('featureUnlock').onclick=()=>start('featureUnlockLayout');
  $('featureFlow').onclick=()=>start('featurePlanFlow',{task:$('task').value.trim(),feedback:$('featureFlowFeedback').value.trim()});
  $('featureRender').onclick=()=>start('featureCreateFlow');
  $('featureRetryReply').onclick=()=>{if(running||!lastFeatureReply)return;featureBusy(true);$('featureRetryReply').hidden=true;post(lastFeatureReply.type,lastFeatureReply.data);};
  function base64(bytes){let binary='';for(let i=0;i<bytes.length;i+=32768)binary+=String.fromCharCode(...bytes.subarray(i,i+32768));return btoa(binary);}
  $('featureFile').onchange=async()=>{
    const file=$('featureFile').files?.[0];if(!file||running)return;
    if(file.size>12*1024*1024){progress('Файл больше 12 МиБ. Разделите документ на самостоятельные части.',true);return;}
    context();featureBusy(true);progress('Читаю документ…');
    try{
      const format=file.name.split('.').at(-1).toLowerCase();let text;
      if(['txt','md'].includes(format))text=await file.text();
      else if(['docx','pdf'].includes(format)){
        const response=await fetch('http://127.0.0.1:43127/extract',{method:'POST',redirect:'error',headers:{'Content-Type':'application/json',Authorization:'Bearer '+$('token').value.trim()},body:JSON.stringify({name:file.name,format,dataBase64:base64(new Uint8Array(await file.arrayBuffer()))})});
        const data=await response.json();if(!response.ok)throw new Error(data.error||'Не удалось прочитать файл.');text=data.text;
      }else throw new Error('Поддерживаются TXT, Markdown, DOCX и текстовый PDF.');
      if(typeof text!=='string'||!text.trim())throw new Error('В файле нет читаемого текста. Для скана нужен OCR.');
      post('featureImportDocument',{name:file.name,format,text});
    }catch(error){featureBusy(false);progress(error.message,true);}
    finally{$('featureFile').value='';}
  };
  window.addEventListener('message',async event=>{
    if(event.source&&event.source!==parent)return;const m=event.data?.pluginMessage;if(!m)return;
    if(m.type==='error'&&running){featureBusy(false);$('featureRetryReply').hidden=!(m.retryFeatureReply&&lastFeatureReply?.data.requestId===m.requestId);progress(m.message,true);return;}
    if(m.type==='sessionRestored'){clearTimeout(draftTimer);lastFeatureReply=null;$('featureRetryReply').hidden=true;post('featureGetWorkspace');return;}
    if(m.type==='featureModelRequest'){
      if(modelInFlight){post('featureModelFailure',{requestId:m.requestId,message:'Дождитесь завершения текущего запроса.'});return;}
      featureBusy(true);modelInFlight=m.requestId;progress('GigaCode обрабатывает '+({documents:'фрагмент требований',form:'форму',flow:'сценарную карту'}[m.kind]||'задачу')+'…');
      $('featureRetryReply').hidden=true;
      try{const raw=await requestModel(m.prompt,m.kind);lastFeatureReply={type:{documents:'featureReviewDocument',form:'featureReviewForm',flow:'featureReviewFlow'}[m.kind],data:{requestId:m.requestId,raw,context:m.context}};post(lastFeatureReply.type,lastFeatureReply.data);}
      catch(error){post('featureModelFailure',{requestId:m.requestId,message:error.message});featureBusy(false);progress(error.message,true);}
      finally{modelInFlight=null;}
      return;
    }
    if(m.type==='featureWorkspaceRestored'){featureBusy(false);restoreWorkspace(m);return;}
    if(m.type==='featureOperationFailed'){featureBusy(false);progress(m.message,true);return;}
    if(m.type==='featureDocumentsUpdated'){
      showDocuments(m.documents||lastWorkspace?.documents||[]);questions(m.questions||[]);
      const unfinished=m.processing===true||m.status==='processing';
      if(!unfinished)featureBusy(false);
      progress(m.message||('Требования сохранены'+(m.requirements?.length?': '+m.requirements.length:'')));
      return;
    }
    if(m.type==='featureDocumentImported'){
      if(m.documentId||m.document?.id){post('featureExtractDocument',{documentId:m.documentId||m.document.id,id:m.documentId||m.document.id});}
      else{featureBusy(false);post('featureGetWorkspace');}
      return;
    }
    if(m.type==='featureFormAdopted'){
      featureBusy(false);$('featureMode').value='edit';formPlaced=true;hasSource=true;modeChanged();
      progress('Макет прочитан. Опишите адресные изменения; остальные элементы будут сохранены.');post('featureGetWorkspace');return;
    }
    if(m.type==='featureFormProposed'){
      featureBusy(false);const target=$('featureFormPreview');target.replaceChildren();
      list(target,'Группы',m.groups||m.plan?.groups);list(target,'Компоненты',(m.items||m.plan?.items||[]).map(i=>(i.text||i.id)+' · '+(i.component||i.name||'')));
      list(target,'Изменения',(m.changes||m.plan?.changes||[]).map(c=>({update:'Изменить',insert:'Добавить',remove:'Удалить',move:'Переместить'}[c.op]||c.op)+' «'+(c.text||c.id)+'»'+(c.parentId?' → '+c.parentId:'')));list(target,'Ограничения',m.limitations||[]);
      $('featureApply').textContent=m.mode==='edit'?'Применить показанные изменения':'Поставить форму с текстами';
      $('featureApply').hidden=false;progress(m.reply||'План проверен. Можно применить его к макету.');return;
    }
    if(m.type==='featureFormApplied'){
      featureBusy(false);$('featureApply').hidden=true;formPlaced=true;hasSource=true;
      progress('Форма применена: '+(m.count??m.items?.length??'')+' компонентов. Проверьте тексты и раскладку, затем закрепите default.');
      const target=$('featureFormPreview');list(target,'Ограничения',m.limitations||[]);post('featureGetWorkspace');return;
    }
    if(m.type==='featureFlowLocked') {featureBusy(false);$('featureLock').hidden=true;$('featureUnlock').hidden=false;progress('Default-макет закреплён. Можно проектировать userflow.');return;}
    if(m.type==='featureFlowUnlocked'){featureBusy(false);$('featureLock').hidden=false;$('featureUnlock').hidden=true;$('featureRender').hidden=true;progress('Макет доступен для правок. После изменений закрепите его заново.');return;}
    if(m.type==='featureFlowProposed'){
      featureBusy(false);const target=$('featureFlowPreview');target.replaceChildren();
      list(target,'Экраны',(m.states||m.graph?.states||[]).map(s=>(s.name||s.id)+' · '+s.kind));
      list(target,'Переходы',(m.transitions||m.graph?.transitions||[]).map(t=>t.from+' → '+t.to+': '+t.event));
      list(target,'Ограничения',m.limitations||[]);questions(m.questions||[]);
      $('featureRender').hidden=Boolean(m.questions?.length);progress('Сценарная карта проверена. Просмотрите путь и ветки.');return;
    }
    if(m.type==='featureFlowCreated'){
      featureBusy(false);$('featureRender').hidden=true;progress('Создана сценарная карта: '+m.count+' экранов, '+(m.edges??m.transitions??0)+' переходов.');
      list($('featureFlowPreview'),'Ограничения отображения',m.limitations||[]);return;
    }
  });
  post('featureGetWorkspace');
})();
