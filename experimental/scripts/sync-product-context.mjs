import {readFileSync,writeFileSync} from 'node:fs';
const root=new URL('../',import.meta.url),read=path=>JSON.parse(readFileSync(new URL(path,root),'utf8'));
const catalog=read('docs/research/product-catalog.json');
const patterns=read('docs/research/form-patterns.json').patterns;
const profiles=[...catalog.products,...catalog.supplementalProducts].map(entry=>{
  const p=read('docs/research/'+entry.file);
  return {id:p.id,name:p.name,reviewedAt:p.reviewedAt,coverage:p.coverage,complete:p.complete,
    terminology:[...new Set(p.scenarios.flatMap(s=>s.observedRoles))].filter(v=>/[а-яё]/i.test(v)),
    scenarios:p.scenarios.map(s=>({source:s.source,notes:s.notes,coverage:s.coverage||'text-reviewed'})),
    formObservations:p.visualEvidence.map(v=>({source:v.articleUrl,notes:v.notes})),
    patterns:patterns.filter(pattern=>pattern.products.includes(p.id)).map(({id,roles,rule})=>({id,roles,rule})),
    textStandard:{status:'proposed-local-editorial-guidance-not-official-standard',rules:['Используй подтверждённые термины продукта, когда они соответствуют задаче. Не подменяй термин задачи похожим термином другого сценария.','Подпись называет данные или действие; description содержит только полезное пояснение из задачи. Не добавляй шаблонные тексты.','Тексты действий различают создание, проверку, подпись, отправку, оплату и результат обработки; используй только этапы заданного сценария.','Не переноси демонстрационные суммы, реквизиты, сроки или ограничения в результат.']},
    gaps:p.scenarios.length?['Исследование выборочное; полный официальный текстовый стандарт продукта не получен.']:['Доступен только индекс или ошибка доступа; поля, тексты и сценарии не подтверждены.']};
});
const value=JSON.stringify({schemaVersion:1,profiles},null,2)+'\n';
const target=new URL('knowledge/product-context.json',root);
if(process.argv.includes('--check')){if(readFileSync(target,'utf8')!==value)throw new Error('Product context is stale');}else writeFileSync(target,value);
console.log('Product context: '+profiles.length+' local profiles; maximum '+Math.max(...profiles.map(p=>JSON.stringify(p).length))+' characters.');
