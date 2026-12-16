const {test}=require('node:test');const assert=require('node:assert/strict');
const {fixture}=require('./helpers/canvas.cjs');const {labCreateCanvasRuntime,labCanvasTree,labMockValue}=require('../main.js');
function presentationFixture(width=1100){
 const f=fixture();f.source.resize(width,708);
 function component(type,slots){const c=new f.Node('COMPONENT',type);c.key=type+'-key';c.createInstance=()=>{const n=new f.Node('INSTANCE',type);for(const [name,text] of slots){const t=new f.Node('TEXT',name);t.characters=text;n.appendChild(t);}f.page.appendChild(n);return n;};f.library.set(c.key,c);}
 component('Text',[['Label','Label'],['Value','Value']]);component('NumberField',[['Label','Label'],['Value','Typed value']]);component('Amount',[['Amount','8 967 452,31 ₽']]);component('SMSField',[['Placeholder','Type code']]);component('StatusTracker',[['Title','Title'],['Description','Description']]);
 f.plan={groups:[{id:'params',title:'Параметры',component:'Island',parentId:null,requirementIds:['r1']},{id:'sign',title:'Подпись',component:'Island',parentId:null,screen:'signature',requirementIds:['r2']}],items:[{id:'issuer',component:'Text',label:'Эмитент',parentId:'params',requirementIds:['r1']},{id:'quantity',component:'NumberField',label:'Количество',parentId:'params',requirementIds:['r1']},{id:'total',component:'Amount',label:'Итоговая сумма',parentId:'params',requirementIds:['r1']},{id:'sms',component:'SMSField',label:'СМС-код',parentId:'sign',requirementIds:['r2']},{id:'sent',component:'StatusTracker',label:'Заявление отправлено',description:'Статус доступен в истории операций.',parentId:null,requirementIds:['r3']}],rules:[],questions:[],limitations:[]};return f;
}
async function apply(f,mockData=true){const runtime=labCreateCanvasRuntime(f.api),preview=await runtime.run('prepare',{plan:f.plan,frameId:f.source.id,libraryKeys:['lib'],mockData});const result=await runtime.run('apply',{draftId:preview.draftId,bindings:Object.fromEntries(preview.choices.map(c=>[c.id,c.selectedKey]))});return {runtime,result,root:f.api.getNodeById(result.rootId)};}
function texts(node){return [node,...(node.children||[]).flatMap(texts)].filter(n=>n.type==='TEXT'&&n.visible!==false);}
test('synthetic samples follow field meaning across products; legal copy and actions are not data',()=>{
 for(const label of ['Эмитент','Получатель','Поставщик','Организация'])assert.match(labMockValue({component:'Text',label}).value,/Демо Компания/);
 assert.equal(labMockValue({component:'Text',label:'ИНН эмитента'}).value,'0000000000');
 assert.equal(labMockValue({component:'Amount',label:'Сумма',value:'150 ₽'}).source,'plan');
 assert.equal(labMockValue({component:'Text',label:'Инвестирование производится по условиям эмитента.'}),null);
 for(const component of ['StatusTracker','Button','SMSField','AlertContext'])assert.equal(labMockValue({component,label:'Эмитент'}),null);
});
test('mock issuer is written inside Text and shared across read-only signature/result views',async()=>{
 const f=presentationFixture(),before=labCanvasTree(f.source),plan=JSON.stringify(f.plan),{result,root}=await apply(f);
 const issuer=f.api.getNodeById(result.snapshot.elements.find(e=>e.id==='issuer').nodeId);assert.ok(texts(issuer).some(n=>n.characters==='ООО «Демо Компания»'));
 assert.equal(result.mockData,true);assert.equal(JSON.stringify(f.plan),plan);assert.equal(labCanvasTree(f.source),before);
 assert.equal(new Set(result.snapshot.elements.map(e=>e.id)).size,result.snapshot.elements.length);
 for(const screen of root.children.filter(n=>n!==root.children[0])){
  const pane=screen.children.find(n=>n.name==='Панель состояния'),card=screen.children.find(n=>n.name==='Сведения · Параметры');
  assert.ok(pane.x>=card.x+card.width+24);assert.equal(card.y,pane.y);
  assert.ok(texts(card).some(n=>n.characters==='ООО «Демо Компания»'));assert.ok(texts(card).some(n=>n.characters==='10'));assert.ok(texts(card).some(n=>n.characters==='10 000,00 ₽'));
  assert.equal(card.children.some(n=>n.type==='INSTANCE'),false);
 }
 assert.ok(result.snapshot.views.filter(v=>v.screen!=='form').every(v=>v.contextIds.includes('issuer')));
});
test('disabling mocks leaves data unknown and an explicit Amount value always wins',async()=>{
 const f=presentationFixture();f.plan.items.find(i=>i.id==='total').value='150 ₽';const {result,root}=await apply(f,false);
 assert.equal(result.mockValues.length,0);assert.equal(texts(root).some(n=>n.characters==='ООО «Демо Компания»'),false);assert.ok(texts(root).some(n=>n.characters==='150 ₽'));
});
test('narrow result screens stack status below the same data without horizontal overflow',async()=>{
 const f=presentationFixture(600),{root}=await apply(f);
 const screen=root.children.find(n=>n.name.startsWith('Результат')),card=screen.children.find(n=>n.name.startsWith('Сведения')),pane=screen.children.find(n=>n.name==='Панель состояния');
 assert.ok(pane.y>=card.y+card.height+24);for(const n of [card,pane])assert.ok(n.x+n.width<=screen.width-24);
});
test('scoped E6 label edits synchronize managed context labels and keep mock values unchanged',async()=>{
 const f=presentationFixture(),{runtime,result,root}=await apply(f),pin=await runtime.run('pin',{snapshotId:result.snapshot.snapshotId});
 const before=texts(root).filter(n=>n.characters==='Эмитент').length;assert.equal(before,3);
 await runtime.run('revise',{snapshotId:pin.snapshot.snapshotId,targetIds:['issuer'],changes:[{op:'setText',id:'issuer',text:'Организация-эмитент'}]});
 assert.equal(texts(root).filter(n=>n.characters==='Организация-эмитент').length,3);assert.equal(texts(root).filter(n=>n.characters==='ООО «Демо Компания»').length,3);
});
test('E7 accepts retained context in its matching result view but not arbitrary stage mixing',async()=>{
 const f=presentationFixture(),{runtime,result}=await apply(f),pin=await runtime.run('pin',{snapshotId:result.snapshot.snapshotId});
 const {prepare,evaluatePrepared}=await import('../core.mjs');const requirements=['Данные','Подпись','Отправка'].map((text,i)=>({id:'r'+(i+1),kind:'field',text,sourceRefs:['brief']}));
 const request=prepare({stage:'E7',input:{snapshot:pin.snapshot,plan:f.plan,requirements}});
 const graph={entryId:'form',nodes:[{id:'form',kind:'form',title:'Форма',itemIds:['issuer','quantity','total'],requirementIds:['r1']},{id:'signature',kind:'form',title:'Подпись',itemIds:['issuer','sms'],requirementIds:['r2']},{id:'sent',kind:'status',title:'Отправлено',itemIds:['issuer','quantity','total','sent'],requirementIds:['r3']}],edges:[{id:'e1',from:'form',to:'signature',event:'Создать',condition:'',requirementIds:['r2']},{id:'e2',from:'signature',to:'sent',event:'Подписать',condition:'',requirementIds:['r3']}],questions:[],limitations:[]};
 assert.equal(evaluatePrepared(request,JSON.stringify(graph)).validation.valid,true);
 graph.nodes[2].itemIds.push('sms');assert.equal(evaluatePrepared(request,JSON.stringify(graph)).validation.valid,false);
 assert.doesNotMatch(request.prompt,/ООО «Демо Компания»/);
});
test('samples cover ordinary field kinds of any product: the kind of value wins over its subject',()=>{
 const value=(component,label,context,extra={})=>labMockValue({component,label,...extra},context)?.value??null;
 assert.equal(value('Text','Ф. И. О. подписанта'),'Примеров Алексей Иванович');
 assert.equal(value('Text','Наименование','Заявитель'),'ООО «Демо Компания»');assert.equal(value('Text','Наименование'),'Пример наименования');assert.equal(value('TextField','Наименование банка получателя'),'АО «Демо Банк»');
 assert.equal(value('Text','Ставка дохода'),'12,5 %');assert.equal(value('Text','Выплата дохода'),'Ежемесячно');assert.equal(value('Amount','Ожидаемый доход'),'1 250,00 ₽');assert.equal(value('Text','Дата выплаты дохода'),'15.01.2027');
 assert.equal(value('Text','Краткое описание'),'Пример текста описания');assert.equal(value('Text','Полные условия'),'Смотреть');assert.equal(value('TextField','Условия поставки'),'Пример значения');
 assert.equal(value('TextField','Адрес доставки'),'г. Москва, ул. Примерная, д. 1');assert.equal(value('TextField','Номер телефона'),'+7 900 000-00-00');assert.equal(value('TextField','Номер счёта получателя'),'40702810000000000000');assert.equal(value('SelectField','Тип оборудования'),'Пример варианта');
 // A component accepts only a value of its own kind.
 assert.equal(value('NumberField','Ставка, %'),'12,5');assert.equal(value('NumberField','Срок, мес.'),'10');assert.equal(value('Amount','Ставка'),'10 000,00 ₽');assert.equal(value('DateField','Период'),'15.01.2027');
 assert.equal(value('SelectField','Счёт списания','',{options:[{value:'a',label:'Основной счёт'}]}),'Основной счёт');
 // Word starts only: «Расчёт» is not «счёт», «инновации» is not «ИНН».
 assert.equal(value('Text','Расчёт'),'Пример значения');assert.equal(value('Text','Инновационный продукт'),'Пример значения');
 for(const label of ['Введите код, полученный вами в СМС-сообщении.','Проверьте данные перед отправкой заявления в банк!'])assert.equal(value('Text',label),null);
 assert.equal(value('Text','Сведения','',{description:'Подробное пояснение'}),null);
});
function applicationFixture(width=1100,singleSlot=false){
 const f=presentationFixture(width);
 function component(type,slots){const c=new f.Node('COMPONENT',type);c.key=type+'-key';c.createInstance=()=>{const n=new f.Node('INSTANCE',type);for(const [name,text] of slots){const t=new f.Node('TEXT',name);t.characters=text;n.appendChild(t);}f.page.appendChild(n);return n;};f.library.set(c.key,c);}
 component('Title',[['Title','Title']]);component('Checkbox',[['Label','Label']]);if(singleSlot)component('Text',[['Text','Text']]);
 const text=(id,label,parentId)=>({id,component:'Text',label,parentId,requirementIds:['r1']});
 f.plan={groups:[{id:'applicant',title:'Заявитель',component:'Island',parentId:null,requirementIds:['r1']},{id:'calc',title:'Расчёт условий',component:'Island',parentId:null,requirementIds:['r1']},{id:'sign',title:'СМС-код отправлен',component:'Island',parentId:null,screen:'signature',requirementIds:['r2']}],items:[{id:'title',component:'Title',label:'Заявление',parentId:null,requirementIds:['r1']},text('name','Наименование','applicant'),text('signer','Ф. И. О. подписанта','applicant'),{id:'quantity',component:'NumberField',label:'Количество',parentId:'calc',requirementIds:['r1']},text('rate','Ставка дохода','calc'),text('legal','Операция выполняется по условиям договора.','calc'),{id:'agree',component:'Checkbox',label:'Я принимаю условия',parentId:'calc',requirementIds:['r1']},{id:'sms',component:'SMSField',label:'СМС-код',parentId:'sign',requirementIds:['r2']},{id:'sent',component:'StatusTracker',label:'Заявление отправлено',description:'Обработка занимает несколько минут.',parentId:null,requirementIds:['r3']}],rules:[],questions:[],limitations:[]};return f;
}
function overlaps(parent){const kids=(parent.children||[]).filter(n=>n.visible!==false),found=[];for(let i=0;i<kids.length;i++)for(let j=i+1;j<kids.length;j++){const a=kids[i],b=kids[j];if(a.x<b.x+b.width&&b.x<a.x+a.width&&a.y<b.y+b.height&&b.y<a.y+a.height)found.push((a.characters||a.name)+' / '+(b.characters||b.name));}for(const n of kids)if(n.type!=='INSTANCE')found.push(...overlaps(n));return found;}
test('signature and result screens are a header, read-only data cards and a state panel card',async()=>{
 const f=applicationFixture(),{result,root}=await apply(f),[form,signature,sent]=root.children;
 assert.deepEqual(root.children.map(n=>n.name),['Исходная форма','Подпись','Результат · Заявление отправлено']);
 for(const screen of [signature,sent]){
  const header=screen.children.find(n=>n.name==='Шапка заявления'),cards=screen.children.filter(n=>n.name.startsWith('Сведения')),pane=screen.children.find(n=>n.name==='Панель состояния');
  assert.equal(header.width,screen.width-48);assert.ok(texts(header).some(n=>n.characters==='Заявление'&&n.fontSize===24));
  assert.deepEqual(cards.map(n=>n.name),['Сведения · Заявитель','Сведения · Расчёт условий']);assert.ok(cards[0].y>=header.y+header.height+24);assert.equal(pane.y,cards[0].y);
  assert.ok(pane.width>=320&&pane.x+pane.width===screen.width-24&&pane.x===cards[0].x+cards[0].width+24);
  // Label above its value, two columns, every accepted field has an example.
  const all=texts(cards[0]),label=all.find(n=>n.characters==='Наименование'),value=all.find(n=>n.characters==='ООО «Демо Компания»'),second=all.find(n=>n.characters==='Ф. И. О. подписанта');
  assert.ok(label.fontSize<value.fontSize&&value.y>=label.y+label.height&&value.x===label.x);assert.ok(second.x>label.x&&second.y===label.y);
  assert.ok(texts(cards[0]).some(n=>n.characters==='Примеров Алексей Иванович'));assert.ok(texts(cards[1]).some(n=>n.characters==='12,5 %'));assert.equal(texts(screen).some(n=>n.characters==='—'),false);
  // Consent controls and legal copy are not data of the application.
  assert.equal(texts(screen).some(n=>/принимаю условия|по условиям договора/.test(n.characters)),false);
  assert.deepEqual(overlaps(screen),[]);
 }
 // An Island of the signature step already is the panel card; a loose final status gets its own white card.
 const signPane=signature.children.find(n=>n.name==='Панель состояния'),sentPane=sent.children.find(n=>n.name==='Панель состояния');
 assert.deepEqual(signPane.fills,[]);assert.equal(signPane.children[0].name,'СМС-код отправлен');assert.equal(signPane.children[0].width,signPane.width);assert.equal(signPane.height,signPane.children[0].height);
 assert.equal(sentPane.fills.length,1);assert.equal(sentPane.cornerRadius,24);
 const status=f.api.getNodeById(result.snapshot.elements.find(e=>e.id==='sent').nodeId);assert.equal(status.parent,sentPane);assert.equal(status.x,24);assert.equal(status.y,24);assert.ok(status.x+status.width<=sentPane.width-24&&sentPane.height>=status.y+status.height+24);
 // Number and date of the sent document are an example of the final screen only.
 const stamp=n=>n.name==='Пример номера и даты';assert.equal(texts(sent).filter(stamp).length,1);assert.equal(texts(signature).some(stamp),false);assert.equal(texts(form).some(stamp),false);
 const context=result.snapshot.views.find(v=>v.screen==='result').contextIds;assert.deepEqual(context,['name','signer','quantity','rate']);
});
test('without mocks status screens keep the structure and invent neither values nor a document number',async()=>{
 const f=applicationFixture(),{root}=await apply(f,false),sent=root.children.find(n=>n.name.startsWith('Результат'));
 assert.equal(texts(root).some(n=>/Демо|DEMO|Примеров|Моковые/.test(n.characters)||n.name==='Пример номера и даты'),false);
 assert.equal(texts(sent.children.find(n=>n.name==='Сведения · Заявитель')).filter(n=>n.characters==='—').length,2);assert.deepEqual(overlaps(sent),[]);
});
test('a sample outside a single-slot Text stays attached to its muted label on the form',async()=>{
 const f=applicationFixture(1100,true),{result,root}=await apply(f),island=root.children[0].children.find(n=>n.name==='Заявитель');
 const instance=f.api.getNodeById(result.snapshot.elements.find(e=>e.id==='name').nodeId),value=island.children.find(n=>n.name==='Пример значения · name'),next=f.api.getNodeById(result.snapshot.elements.find(e=>e.id==='signer').nodeId);
 assert.equal(value.characters,'ООО «Демо Компания»');assert.equal(value.y,instance.y+instance.height+4);assert.equal(next.y,value.y+value.height+16);
 assert.equal(texts(instance)[0].fontSize,14);assert.deepEqual(overlaps(root.children[0]),[]);
});
test('manual deletions and additions after pinning are edits: E5 rereads them and E6/E7 continue without a new E4',async()=>{
 const f=applicationFixture(),{runtime,result,root}=await apply(f),pinned=await runtime.run('pin',{snapshotId:result.snapshot.snapshotId}),[form,signature,sent]=root.children;
 const node=id=>f.api.getNodeById(result.snapshot.elements.find(e=>e.id===id).nodeId);
 node('rate').remove();
 sent.children.find(n=>n.name==='Сведения · Заявитель').children.find(n=>n.characters==='Наименование').remove();
 const extra=new f.Node('TEXT','Комментарий дизайнера');extra.characters='Добавлено вручную';form.appendChild(extra);
 await assert.rejects(runtime.run('current',{snapshotId:pinned.snapshot.snapshotId}),/изменён после снимка/);
 const audit=await runtime.run('audit');
 assert.equal(audit.manualChanges,true);assert.deepEqual(audit.snapshot.removed,[{id:'rate',component:'Text',label:'Ставка дохода'}]);
 assert.deepEqual(audit.snapshot.elements.map(e=>e.id),result.snapshot.elements.map(e=>e.id).filter(id=>id!=='rate'));
 assert.match(audit.snapshot.limitations[0],/Удалены вручную.*«Ставка дохода» \[Text\]/);assert.equal(extra.parent,form);assert.equal(extra.characters,'Добавлено вручную');
 const view=name=>audit.snapshot.views.find(v=>v.screen===name);
 assert.deepEqual(view('signature').contextIds,['name','signer','quantity']);assert.deepEqual(view('result').contextIds,['signer','quantity']);
 const pin=await runtime.run('pin',{snapshotId:audit.snapshot.snapshotId});
 // E7 works on the edited layout and refuses to resurrect the deleted element.
 const {prepare,evaluatePrepared}=await import('../core.mjs');const requirements=['Данные','Подпись','Отправка'].map((text,i)=>({id:'r'+(i+1),kind:'field',text,sourceRefs:['brief']}));
 const request=prepare({stage:'E7',input:{snapshot:pin.snapshot,plan:f.plan,requirements}});
 const graph={entryId:'form',nodes:[{id:'form',kind:'form',title:'Форма',itemIds:['title','name','signer','quantity','legal','agree'],requirementIds:['r1']},{id:'signature',kind:'form',title:'Подпись',itemIds:['name','signer','quantity','sms'],requirementIds:['r2']},{id:'sent',kind:'status',title:'Отправлено',itemIds:['signer','quantity','sent'],requirementIds:['r3']}],edges:[{id:'e1',from:'form',to:'signature',event:'Создать',condition:'',requirementIds:['r2']},{id:'e2',from:'signature',to:'sent',event:'Подписать',condition:'',requirementIds:['r3']}],questions:[],limitations:[]};
 const answer=evaluatePrepared(request,JSON.stringify(graph));assert.deepEqual(answer.validation.errors,[]);assert.match(answer.documents.markdown,/## Удалено вручную\n- rate · Text · Ставка дохода/);
 graph.nodes[0].itemIds.push('rate');assert.equal(evaluatePrepared(request,JSON.stringify(graph)).validation.valid,false);
 assert.throws(()=>prepare({stage:'E7',input:{snapshot:{...pin.snapshot,removed:[{id:'name',component:'Text',label:'Наименование'}]},plan:f.plan,requirements}}));
 // E6 edits what is left and skips the copy that was deleted on the result screen.
 const revised=await runtime.run('revise',{snapshotId:pin.snapshot.snapshotId,targetIds:['name'],changes:[{op:'setText',id:'name',text:'Организация'}]});
 assert.equal(texts(root).filter(n=>n.characters==='Организация').length,2);assert.equal(texts(sent).some(n=>n.characters==='Организация'),false);assert.deepEqual(revised.snapshot.removed.map(e=>e.id),['rate']);
 await assert.rejects(runtime.run('rollback'),/ручные изменения/);
});
test('a deleted result screen leaves the scenario without that state; an emptied result explains what to do',async()=>{
 const f=applicationFixture(),{runtime,result,root}=await apply(f),sent=root.children[2];
 sent.remove();
 const audit=await runtime.run('audit');
 assert.deepEqual(audit.snapshot.removed.map(e=>e.id),['sent']);assert.equal(audit.snapshot.views.length,2);assert.equal(audit.snapshot.views.some(v=>v.screen==='result'),false);
 for(const entry of result.snapshot.elements){const n=f.api.getNodeById(entry.nodeId);if(n&&!n.removed)n.remove();}
 await assert.rejects(runtime.run('audit'),/не осталось элементов.*Откат/);
});
