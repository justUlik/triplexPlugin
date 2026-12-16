import {validateFormPlan} from './form-plan.mjs';

const object=v=>v!==null&&typeof v==='object'&&!Array.isArray(v);
const keys=(v,allowed)=>object(v)&&Object.keys(v).every(k=>allowed.includes(k));
const text=(v,max=6000)=>typeof v==='string'&&Boolean(v.trim())&&v.length<=max;
const strings=v=>Array.isArray(v)&&v.length<=256&&v.every(s=>text(s));
function bad(message){const e=new Error(message);e.status=400;throw e;}
function snapshot(value){
  if(!keys(value,['snapshotId','rootId','pinned','elements','limitations'])||!text(value.snapshotId,256)||!text(value.rootId,256)||value.pinned!==true||!Array.isArray(value.elements)||!value.elements.length||value.elements.length>512||!strings(value.limitations))bad('Нужен закреплённый снимок E5.');
  const ids=new Set();
  for(const e of value.elements){
    if(!keys(e,['id','nodeId','component','label','editable','visible','screen'])||!text(e.id,128)||ids.has(e.id)||!text(e.nodeId,256)||!text(e.component,256)||!text(e.label,3000)||typeof e.editable!=='boolean'||typeof e.visible!=='boolean'||e.screen!==undefined&&!['form','review','signature','result'].includes(e.screen))bad('Повреждён реестр элементов E5.');
    ids.add(e.id);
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
  const names=[...new Set(current.elements.map(e=>e.component))];
  if(!validateFormPlan(input.plan,{requirementIds:[...ids],componentNames:names}).valid)bad('План E7 не соответствует требованиям и реестру E5.');
  const registry=new Map(current.elements.map(e=>[e.id,e]));
  if([...input.plan.groups,...input.plan.items].some(e=>!registry.has(e.id)))bad('В снимке E5 отсутствуют элементы плана.');
  return {data:{snapshot:current,requirements:input.requirements,rules:input.plan.rules,questions:input.plan.questions,limitations:input.plan.limitations,screenAssignments:current.elements.map(e=>({id:e.id,screen:e.screen||'form'}))},context:{snapshotId:current.snapshotId,requirementIds:[...ids],elements:current.elements}};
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
    if(screenNames.size>1)errors.push('В состоянии смешаны разные экраны.');
    if(n.id===value.entryId&&screenNames.size&&!screenNames.has('form'))errors.push('Вход должен соответствовать экрану form.');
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
  const checked=validateUserflow(graph,{requirementIds:input.requirements.map(r=>r.id),elements:input.snapshot.elements});
  if(!checked.valid)bad(checked.errors.join(' '));
  const line=s=>String(s).replace(/[\r\n]+/g,' ').replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;').replace(/`/g,'&#96;').replace(/\\/g,'&#92;').replace(/\[/g,'&#91;').replace(/\]/g,'&#93;').replace(/\(/g,'&#40;').replace(/\)/g,'&#41;').replace(/\|/g,'&#124;');
  const names=new Map(graph.nodes.map((n,i)=>[n.id,'n'+i]));
  const mermaid=['flowchart TD',...graph.nodes.map(n=>'  '+names.get(n.id)+'["'+line(n.title)+'"]'),...graph.edges.map(e=>'  '+names.get(e.from)+' -->|"'+line(e.event+(e.condition?' · '+e.condition:''))+'"| '+names.get(e.to))].join('\n');
  const markdown=['# Описание сценария','', 'Снимок: '+line(input.snapshot.snapshotId),'','## Требования',...input.requirements.map(r=>'- '+line(r.id)+': '+line(r.text)),'','## Состояния',...graph.nodes.map(n=>'- '+line(n.id)+' · '+line(n.title)+' · '+line(n.kind)+': '+n.itemIds.map(line).join(', ')),'','## Элементы',...input.snapshot.elements.map(e=>'- '+line(e.id)+' · '+line(e.component)+' · '+line(e.label)+(e.visible?'':' (скрыт)')),'','## Правила',...input.plan.rules.map(r=>'- '+line(r.text)),'','## Переходы',...graph.edges.map(e=>'- '+line(e.from)+' → '+line(e.to)+': '+line(e.event)+(e.condition?' — '+line(e.condition):'')),'','## Открытые вопросы',...[...new Set([...input.plan.questions,...graph.questions])].map(q=>'- '+line(q)),'','## Ограничения',...[...new Set([...input.snapshot.limitations,...input.plan.limitations,...graph.limitations])].map(q=>'- '+line(q)),'','## Userflow','```mermaid',mermaid,'```',''].join('\n');
  return {markdown,mermaid};
}
