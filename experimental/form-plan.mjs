import canvasRuntime from './main.js';
import {readFileSync} from 'node:fs';
const object=v=>v!==null&&typeof v==='object'&&!Array.isArray(v);
const text=(v,max=12000)=>typeof v==='string'&&Boolean(v.trim())&&v.length<=max;
const knownKeys=(v,keys)=>object(v)&&Object.keys(v).every(k=>keys.includes(k));
function bad(message){const e=new Error(message);e.status=400;throw e;}

export function formInput(input){
  if(!knownKeys(input,['text','requirements','questions','frame','feedback']))bad('Неверные поля входа E3.');
  if(!text(input.text)||!knownKeys(input.frame,['id','name','width','height'])||!text(input.frame.id,256))bad('Для E3 нужны задача и выбранный FRAME.');
  if(input.frame.name!==undefined&&(typeof input.frame.name!=='string'||input.frame.name.length>500))bad('Неверное имя FRAME.');
  for(const k of ['width','height'])if(input.frame[k]!==undefined&&(!Number.isFinite(input.frame[k])||input.frame[k]<0))bad('Неверный размер FRAME.');
  if(input.feedback!==undefined&&(typeof input.feedback!=='string'||input.feedback.length>6000))bad('Уточнение формы — до 6000 символов.');
  if(!Array.isArray(input.requirements)||!input.requirements.length||input.requirements.length>256)bad('Сначала подтвердите непустые требования E2.');
  const ids=new Set();
  for(const r of input.requirements){
    if(!knownKeys(r,['id','kind','text','sourceRefs'])||!text(r.id,128)||ids.has(r.id)||!text(r.text)||!['field','rule','constraint','outcome','other'].includes(r.kind)||!Array.isArray(r.sourceRefs)||r.sourceRefs.length!==1||r.sourceRefs[0]!=='brief')bad('E3 получил некорректные требования E2.');
    ids.add(r.id);
  }
  if(!Array.isArray(input.questions)||input.questions.length>256||input.questions.some(q=>!text(q)))bad('Неверные вопросы E2.');
  const knowledge=JSON.parse(readFileSync(new URL('./knowledge/triplex-components.json',import.meta.url),'utf8'));
  const componentNames=knowledge.components.map(c=>c.name);
  const componentGuidance=knowledge.components.filter(c=>['Island','StatusTracker','MarkerStatus','Text','Title','Amount','TextField','NumberField','AmountField','SelectField','SMSField','Button','Checkbox'].includes(c.name)).map(({name,use,avoid})=>({name,use,avoid}));
  const data={...input,mode:'semantic-plan',componentNames,componentGuidance,presentation:{schemaVersion:2,compositions:['stacked-form','form-with-signature-panel','investment-application'],roles:['page-title','section-title','readonly','field','paragraph','primary-action','secondary-action','signature-code','content'],groupLayouts:['stack','readonly-grid','form-grid']},libraryBound:false};
  const context=Object.freeze({requirementIds:Object.freeze([...ids]),componentNames:Object.freeze(componentNames)});
  return {data,context};
}

export function validateFormPlan(value,context){
  const errors=[];
  if(!knownKeys(value,['schemaVersion','composition','groups','items','rules','questions','limitations']))return {valid:false,errors:['E3 ожидает groups, items, rules, questions, limitations.']};
  if(!context?.requirementIds?.length)return {valid:false,errors:['Нет контекста подтверждённых требований E2.']};
  for(const k of ['groups','items','rules'])if(!Array.isArray(value[k])||value[k].length>256)errors.push(k+' должен быть массивом до 256 элементов.');
  for(const k of ['questions','limitations'])if(!Array.isArray(value[k])||value[k].length>256||value[k].some(v=>!text(v)))errors.push(k+' должен быть массивом строк.');
  if(errors.length)return {valid:false,errors};
  const ids=new Set(),covered=new Set(),requirements=new Set(context.requirementIds),components=new Set(context.componentNames);
  const groups=new Map(),items=new Set();
  const base=(entry,keys)=>{
    if(!knownKeys(entry,keys)||!text(entry.id,128)||ids.has(entry.id)){errors.push('Некорректный или повторный ID/поля элемента.');return false;}
    ids.add(entry.id);
    if(entry.screen!==undefined&&!['form','review','signature'].includes(entry.screen))errors.push('Неизвестный экран '+entry.id+'.');
    if(!Array.isArray(entry.requirementIds)||!entry.requirementIds.length||new Set(entry.requirementIds).size!==entry.requirementIds.length||entry.requirementIds.some(id=>!requirements.has(id)))errors.push('Неверные ссылки на требования у '+entry.id+'.');
    else for(const id of entry.requirementIds)covered.add(id);
    return true;
  };
  for(const g of value.groups){
    if(!base(g,['id','title','parentId','component','screen','order','layout','requirementIds']))continue;
    if(!text(g.title,3000)||!(g.parentId===null||text(g.parentId,128)))errors.push('Неверная группа '+g.id+'.');
    if(g.component!==undefined&&g.component!=='Island')errors.push('Контейнер смысловой группы должен быть Island: '+g.id+'.');
    groups.set(g.id,g.parentId);
  }
  for(const i of value.items){
    if(!base(i,['id','parentId','component','label','description','required','options','value','screen','role','order','requirementIds']))continue;
    if(!text(i.label,3000)||!components.has(i.component)||!(i.parentId===null||text(i.parentId,128)))errors.push('Неверный компонент/подпись/родитель '+i.id+'.');
    if(i.description!==undefined&&(typeof i.description!=='string'||i.description.length>6000))errors.push('Неверное пояснение '+i.id+'.');
    if(i.value!==undefined&&(!text(i.value,3000)||i.component!=='Amount'))errors.push('value поддержан только для подтверждённой суммы Amount.');
    if(i.required!==undefined&&typeof i.required!=='boolean')errors.push('required должен быть boolean.');
    if(i.options!==undefined&&(!Array.isArray(i.options)||i.options.length>256||i.options.some(o=>!knownKeys(o,['value','label'])||!text(o.value,500)||!text(o.label,1000))||new Set(i.options.map(o=>o?.value)).size!==i.options.length))errors.push('Неверные варианты выбора '+i.id+'.');
    items.add(i.id);
  }
  for(const [id,parent] of groups){
    const seen=new Set([id]);let next=parent;
    while(next!==null){if(!groups.has(next)||seen.has(next)){errors.push('Отсутствующий родитель или цикл групп.');break;}seen.add(next);next=groups.get(next);}
  }
  for(const i of value.items)if(i&&i.parentId!==null&&!groups.has(i.parentId))errors.push('Родитель поля не найден.');
  const groupRecords=new Map(value.groups.filter(object).map(g=>[g.id,g]));
  function screenOf(e,seen=new Set()){if(!e||seen.has(e.id))return 'form';seen.add(e.id);const parent=groupRecords.get(e.parentId),inherited=parent?screenOf(parent,seen):'form';if(parent&&e.screen&&e.screen!==inherited)errors.push('Вложенный элемент меняет экран: '+e.id+'.');return e.screen||inherited;}
  [...value.groups,...value.items].forEach(e=>screenOf(e));
  if(!errors.length)try{canvasRuntime.labValidatePresentation(value);}catch(error){errors.push(error.message);}
  for(const r of value.rules){
    if(!base(r,['id','kind','text','targets','requirementIds']))continue;
    if(!text(r.text)||!['visibility','validation','outcome','other'].includes(r.kind)||!Array.isArray(r.targets)||new Set(r.targets).size!==r.targets.length||r.targets.some(id=>!items.has(id)&&!groups.has(id)))errors.push('Неверное правило '+r.id+'.');
  }
  for(const id of requirements)if(!covered.has(id))errors.push('Не покрыто требование '+id+'.');
  if(!value.items.length)errors.push('План формы должен содержать элементы.');
  return {valid:errors.length===0,errors:[...new Set(errors)],parsed:value,scope:{canvasWritten:false,libraryBound:false,mode:'semantic-plan'}};
}
