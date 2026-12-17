import {validateFormPlan} from './form-plan.mjs';

const object=v=>v!==null&&typeof v==='object'&&!Array.isArray(v);
const keys=(v,allowed)=>object(v)&&Object.keys(v).every(k=>allowed.includes(k));
const text=(v,max=6000)=>typeof v==='string'&&Boolean(v.trim())&&v.length<=max;
const strings=v=>Array.isArray(v)&&v.length<=256&&v.every(s=>text(s));
function bad(message){const e=new Error(message);e.status=400;throw e;}
function snapshot(value){
  if(!keys(value,['snapshotId','rootId','pinned','elements','views','removed','deferred','limitations'])||!text(value.snapshotId,256)||!text(value.rootId,256)||value.pinned!==true||!Array.isArray(value.elements)||!value.elements.length||value.elements.length>512||!strings(value.limitations))bad('Нужен закреплённый снимок E5.');
  const ids=new Set();
  for(const e of value.elements){
    if(!keys(e,['id','nodeId','labelId','component','label','editable','visible','screen'])||!text(e.id,128)||ids.has(e.id)||!text(e.nodeId,256)||(e.labelId!==undefined&&!text(e.labelId,256))||!text(e.component,256)||!text(e.label,3000)||typeof e.editable!=='boolean'||typeof e.visible!=='boolean'||e.screen!==undefined&&!['form','review','signature','result'].includes(e.screen))bad('Повреждён реестр элементов E5.');
    ids.add(e.id);
  }
  if(value.removed!==undefined){
    // Elements the designer deleted after E4: known to the plan, absent from the canvas.
    if(!Array.isArray(value.removed)||value.removed.length>512)bad('Неверный список удалённых элементов E5.');
    for(const e of value.removed){
      if(!keys(e,['id','component','label'])||!text(e.id,128)||ids.has(e.id)||!text(e.component,256)||!text(e.label,3000))bad('Неверный список удалённых элементов E5.');
      ids.add(e.id);
    }
  }
  if(value.deferred!==undefined){
    // Planned StatusTracker screens intentionally not placed by this E4 pass.
    if(!Array.isArray(value.deferred)||value.deferred.length>512)bad('Неверный список отложенных элементов E5.');
    for(const e of value.deferred){
      if(!keys(e,['id','component','label','reason'])||!text(e.id,128)||ids.has(e.id)||!text(e.component,256)||!text(e.label,3000)||!text(e.reason,3000))bad('Неверный список отложенных элементов E5.');
      ids.add(e.id);
    }
  }
  if(value.views!==undefined){
    const viewIds=new Set(),entries=new Map(value.elements.map(e=>[e.id,e]));
    if(!Array.isArray(value.views)||value.views.length>512)bad('Неверные представления экрана E5.');
    for(const view of value.views){
      if(!keys(view,['id','screen','contextIds','panelIds'])||!text(view.id,256)||viewIds.has(view.id)||!['form','review','signature','result'].includes(view.screen))bad('Неверное представление экрана E5.');
      viewIds.add(view.id);
      for(const field of ['contextIds','panelIds'])if(!Array.isArray(view[field])||view[field].length>512||new Set(view[field]).size!==view[field].length||view[field].some(id=>!entries.has(id)))bad('Неверные ссылки представления E5.');
      if(view.contextIds.some(id=>view.panelIds.includes(id)||entries.get(id).screen!=='form'||['Button','SMSField','StatusTracker','Title','Tooltip'].includes(entries.get(id).component)))bad('Неверные данные для чтения в представлении E5.');
      if(view.panelIds.some(id=>(entries.get(id).screen||'form')!==view.screen))bad('Панель не соответствует экрану E5.');
    }
  }
  return value;
}
export function pipelineInput(stage,input){
  if(stage==='E6'){
    if(!keys(input,['snapshot','targetIds','change'])||!text(input.change)||!Array.isArray(input.targetIds)||!input.targetIds.length||input.targetIds.length>32||new Set(input.targetIds).size!==input.targetIds.length)bad('Для E6 нужны область правки и текст изменения.');
    const current=snapshot(input.snapshot);
    const selected=current.elements.filter(e=>input.targetIds.includes(e.id));
    if(selected.length!==input.targetIds.length||selected.some(e=>!e.editable))bad('E6 может менять только выбранные редактируемые подписи.');
    const data={snapshotId:current.snapshotId,elements:selected,change:input.change,allowedOperations:['setText']};
    return {data,context:{snapshotId:current.snapshotId,targetIds:[...input.targetIds]}};
  }
  if(!keys(input,['snapshot','requirements','plan'])||!Array.isArray(input.requirements)||!input.requirements.length||input.requirements.length>256)bad('Для E7 нужны снимок E5, требования и принятый план.');
  const current=snapshot(input.snapshot),ids=new Set();
  for(const r of input.requirements){
    if(!keys(r,['id','kind','text','sourceRefs'])||!text(r.id,128)||ids.has(r.id)||!text(r.text,12000)||!['field','rule','constraint','outcome','other'].includes(r.kind)||!Array.isArray(r.sourceRefs)||r.sourceRefs.length!==1||r.sourceRefs[0]!=='brief')bad('Неверные требования E7.');
    ids.add(r.id);
  }
  // Validate the full plan again; the canvas snapshot supplies current, possibly edited labels.
  const gone=[...(current.removed||[]),...(current.deferred||[])];
  const names=[...new Set([...current.elements,...gone].map(e=>e.component))];
  if(!validateFormPlan(input.plan,{requirementIds:[...ids],componentNames:names}).valid)bad('План E7 не соответствует требованиям и реестру E5.');
  const registry=new Map([...current.elements,...gone].map(e=>[e.id,e]));
  if([...input.plan.groups,...input.plan.items].some(e=>!registry.has(e.id)))bad('В снимке E5 отсутствуют элементы плана.');
  return {data:{snapshot:current,requirements:input.requirements,rules:input.plan.rules,questions:input.plan.questions,limitations:input.plan.limitations,screenAssignments:current.elements.map(e=>({id:e.id,screen:e.screen||'form'}))},context:{snapshotId:current.snapshotId,requirementIds:[...ids],elements:current.elements,views:current.views||[],deferred:current.deferred||[]}};
}
export function validateRevision(value,context){
  const errors=[];
  if(!keys(value,['changes','questions','limitations'])||!Array.isArray(value.changes)||value.changes.length>32||!strings(value.questions)||!strings(value.limitations))return {valid:false,errors:['E6 ожидает changes, questions, limitations.']};
  const ids=new Set();
  for(const c of value.changes){
    if(!keys(c,['op','id','text'])||c.op!=='setText'||!context.targetIds.includes(c.id)||ids.has(c.id)||!text(c.text,3000))errors.push('Правка вне выбранной области, повторный ID или недопустимая операция E6.');
    ids.add(c.id);
  }
  if(!value.changes.length&&!value.questions.length&&!value.limitations.length)errors.push('Пустая правка должна быть объяснена.');
  return {valid:!errors.length,errors,parsed:value,scope:{canvasWritten:false,snapshotId:context.snapshotId}};
}
export function validateUserflow(value,context){
  const errors=[];
  if(!keys(value,['entryId','nodes','edges','questions','limitations'])||!text(value.entryId,128)||!Array.isArray(value.nodes)||!value.nodes.length||value.nodes.length>128||!Array.isArray(value.edges)||value.edges.length>256||!strings(value.questions)||!strings(value.limitations))return {valid:false,errors:['E7 ожидает entryId, nodes, edges, questions, limitations.']};
  const ids=new Set(),nodes=new Map(),covered=new Set(),elements=new Map(context.elements.map(e=>[e.id,e]));
  const refs=r=>{if(!Array.isArray(r)||!r.length||new Set(r).size!==r.length||r.some(id=>!context.requirementIds.includes(id)))errors.push('Неверные ссылки на требования E7.');else r.forEach(id=>covered.add(id));};
  for(const n of value.nodes){
    if(!keys(n,['id','title','kind','itemIds','requirementIds'])||!text(n.id,128)||ids.has(n.id)||!text(n.title,1000)||!['form','status'].includes(n.kind)||!Array.isArray(n.itemIds)||!n.itemIds.length||n.itemIds.length>512||new Set(n.itemIds).size!==n.itemIds.length||n.itemIds.some(id=>!elements.has(id))){errors.push('Некорректное состояние E7.');continue;}
    ids.add(n.id);nodes.set(n.id,n);refs(n.requirementIds);
    const screenNames=new Set(n.itemIds.map(id=>elements.get(id)?.screen).filter(Boolean));
    const matchingView=(context.views||[]).some(view=>view.panelIds.some(id=>n.itemIds.includes(id))&&n.itemIds.every(id=>view.panelIds.includes(id)||view.contextIds.includes(id)));
    if(screenNames.size>1&&!matchingView)errors.push('В состоянии смешаны разные экраны без подтверждённого контекста для чтения.');
    if(n.id===value.entryId&&[...screenNames].some(screen=>screen!=='form'))errors.push('Вход должен соответствовать экрану form.');
    const statuses=n.itemIds.filter(id=>elements.get(id).component==='StatusTracker');
    if(n.kind==='status'&&statuses.length!==1)errors.push('Каждый финальный экран должен содержать один альтернативный StatusTracker.');
    if(n.kind==='form'&&statuses.length)errors.push('Финальный StatusTracker не должен показываться в исходной форме.');
  }
  for(const e of value.edges){
    if(!keys(e,['id','from','to','event','condition','requirementIds'])||!text(e.id,128)||ids.has(e.id)||!nodes.has(e.from)||!nodes.has(e.to)||!text(e.event,2000)||typeof e.condition!=='string'||e.condition.length>3000)errors.push('Некорректный переход E7.');
    ids.add(e.id);refs(e.requirementIds);
  }
  const entry=nodes.get(value.entryId);
  if(entry?.kind!=='form')errors.push('Вход E7 должен быть состоянием формы.');
  for(const e of context.elements.filter(e=>!['Island','Group','StatusTracker'].includes(e.component)&&e.visible&&(!e.screen||e.screen==='form')))if(!entry?.itemIds.includes(e.id))errors.push('В исходном состоянии потерян элемент '+e.id+'.');
  const reached=new Set([value.entryId]);let changed=true;
  while(changed){changed=false;for(const e of value.edges)if(reached.has(e.from)&&!reached.has(e.to)){reached.add(e.to);changed=true;}}
  for(const id of nodes.keys())if(!reached.has(id))errors.push('В графе есть недостижимое состояние.');
  for(const id of context.requirementIds)if(!covered.has(id))errors.push('Не покрыто требование '+id+'.');
  for(const e of context.elements.filter(e=>e.component!=='Island'&&e.component!=='Group'&&e.visible))if(!value.nodes.some(n=>n.itemIds?.includes(e.id)))errors.push('В графе потерян элемент '+e.id+'.');
  return {valid:!errors.length,errors:[...new Set(errors)],parsed:value,scope:{canvasWritten:false,snapshotId:context.snapshotId}};
}

export function userflowDocuments(graph,input){
  const checked=validateUserflow(graph,{requirementIds:input.requirements.map(r=>r.id),elements:input.snapshot.elements,views:input.snapshot.views||[]});
  if(!checked.valid)bad(checked.errors.join(' '));
  const line=s=>String(s).replace(/[\r\n]+/g,' ').replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;').replace(/`/g,'&#96;').replace(/\\/g,'&#92;').replace(/\[/g,'&#91;').replace(/\]/g,'&#93;').replace(/\(/g,'&#40;').replace(/\)/g,'&#41;').replace(/\|/g,'&#124;');
  const names=new Map(graph.nodes.map((n,i)=>[n.id,'n'+i]));
  const mermaid=['flowchart TD',...graph.nodes.map(n=>'  '+names.get(n.id)+'["'+line(n.title)+'"]'),...graph.edges.map(e=>'  '+names.get(e.from)+' -->|"'+line(e.event+(e.condition?' · '+e.condition:''))+'"| '+names.get(e.to))].join('\n');
  const markdown=['# Описание сценария','', 'Снимок: '+line(input.snapshot.snapshotId),'','## Требования',...input.requirements.map(r=>'- '+line(r.id)+': '+line(r.text)),'','## Состояния',...graph.nodes.map(n=>'- '+line(n.id)+' · '+line(n.title)+' · '+line(n.kind)+': '+n.itemIds.map(line).join(', ')),'','## Элементы',...input.snapshot.elements.map(e=>'- '+line(e.id)+' · '+line(e.component)+' · '+line(e.label)+(e.visible?'':' (скрыт)')),...(input.snapshot.removed?.length?['','## Удалено вручную',...input.snapshot.removed.map(e=>'- '+line(e.id)+' · '+line(e.component)+' · '+line(e.label))]:[]),...(input.snapshot.deferred?.length?['','## Отложено на холсте',...input.snapshot.deferred.map(e=>'- '+line(e.id)+' · '+line(e.component)+' · '+line(e.label)+': '+line(e.reason))]:[]),'','## Композиция экранов',...(input.snapshot.views||[]).map(view=>'- '+line(view.screen)+': данные для чтения — '+view.contextIds.map(line).join(', ')+'; панель — '+view.panelIds.map(line).join(', ')),'','## Правила',...input.plan.rules.map(r=>'- '+line(r.text)),'','## Переходы',...graph.edges.map(e=>'- '+line(e.from)+' → '+line(e.to)+': '+line(e.event)+(e.condition?' — '+line(e.condition):'')),'','## Открытые вопросы',...[...new Set([...input.plan.questions,...graph.questions])].map(q=>'- '+line(q)),'','## Ограничения',...[...new Set([...input.snapshot.limitations,...input.plan.limitations,...graph.limitations])].map(q=>'- '+line(q)),'','## Userflow','```mermaid',mermaid,'```',''].join('\n');
  return {markdown,mermaid};
}
