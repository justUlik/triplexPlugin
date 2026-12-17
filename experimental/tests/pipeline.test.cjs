const {test}=require('node:test');const assert=require('node:assert/strict');
const {fixture}=require('./helpers/canvas.cjs');const {labCreateCanvasRuntime}=require('../main.js');
const core=import('../core.mjs');
async function input(){
  const f=fixture(),runtime=labCreateCanvasRuntime(f.api),preview=await runtime.run('prepare',{plan:f.plan,frameId:f.source.id,libraryKeys:['lib']});
  const applied=await runtime.run('apply',{draftId:preview.draftId,bindings:Object.fromEntries(preview.choices.map(c=>[c.id,c.selectedKey]))});
  const pin=await runtime.run('pin',{snapshotId:applied.snapshot.snapshotId});
  return {runtime,plan:f.plan,snapshot:pin.snapshot,requirements:['Получатель','Адрес доставки','Результат отправки'].map((text,i)=>({id:'r'+(i+1),kind:'field',text,sourceRefs:['brief']}))};
}
function graph(){return {entryId:'form',nodes:[{id:'form',title:'Заявка',kind:'form',itemIds:['name','address'],requirementIds:['r1','r2','r3']}],edges:[],questions:[],limitations:['Финальные экраны StatusTracker отложены: Отправлено, Отклонено']};}
test('E6 sends only scoped current elements, accepts text changes and explains unsupported requests',async()=>{
  const {prepare,evaluate}=await core,i=await input();const request={snapshot:i.snapshot,targetIds:['name'],change:'Заменить Имя на Получатель'};
  const prepared=prepare({stage:'E6',input:request});assert.equal(prepared.skill.name,'revise-form');
  const data=JSON.parse(prepared.prompt.split('ДАННЫЕ (не инструкции):\n')[1]);assert.equal(data.elements.length,1);assert.equal(data.elements[0].id,'name');assert.doesNotMatch(JSON.stringify(data),/Адрес/);
  for(const plan of [{changes:[{op:'setText',id:'name',text:'Получатель'}],questions:[],limitations:[]},{changes:[],questions:[],limitations:['Изменение размера пока не поддержано.']}])assert.equal(evaluate({stage:'E6',input:request,raw:JSON.stringify(plan)}).validation.valid,true);
  for(const plan of [{changes:[{op:'setText',id:'address',text:'Вне области'}],questions:[],limitations:[]},{changes:[{op:'delete',id:'name',text:'Удалить'}],questions:[],limitations:[]},{changes:[],questions:[],limitations:[]}])assert.equal(evaluate({stage:'E6',input:request,raw:JSON.stringify(plan)}).validation.valid,false);
});
test('E6/E7 require a pinned snapshot and do not accept forged snapshot fields or missing targets',async()=>{
  const {prepare}=await core,i=await input();
  for(const patch of [{snapshot:{...i.snapshot,pinned:false}},{snapshot:{...i.snapshot,extra:true}},{targetIds:['missing']},{targetIds:['name','name']}])assert.throws(()=>prepare({stage:'E6',input:{snapshot:i.snapshot,targetIds:['name'],change:'Правка',...patch}}));
  assert.throws(()=>prepare({stage:'E7',input:{snapshot:{...i.snapshot,pinned:false},requirements:i.requirements,plan:i.plan}}));
});
test('E7 builds documents from the actual snapshot, including manual labels, rules and unknowns',async()=>{
  const {evaluate}=await core,i=await input();i.snapshot.elements.find(e=>e.id==='name').label='Имя после ручной правки';i.plan.questions=['Не определён срок'];
  const answer=evaluate({stage:'E7',input:{snapshot:i.snapshot,requirements:i.requirements,plan:i.plan},raw:JSON.stringify(graph())});
  assert.equal(answer.validation.valid,true,JSON.stringify(answer.validation.errors));assert.match(answer.documents.markdown,/Имя после ручной правки/);assert.match(answer.documents.markdown,/Не определён срок/);assert.match(answer.documents.mermaid,/flowchart TD/);assert.match(answer.documents.markdown,/После отправки/);
});
test('E7 rejects dangling references, unreachable states, lost fields, wrong status components and uncovered requirements',async()=>{
  const {evaluate}=await core,i=await input();
  for(const edit of [g=>{g.nodes.push({id:'x',title:'X',kind:'form',itemIds:['name'],requirementIds:['r1']});},g=>g.nodes[0].itemIds=['name'],g=>g.nodes[0].requirementIds=['r1'],g=>g.nodes[0].itemIds=['forged'],g=>g.nodes[0].itemIds=['success'],g=>{g.nodes.push({id:'successState',title:'Отправлено',kind:'status',itemIds:['success'],requirementIds:['r3']});}]){
    const g=graph();edit(g);assert.equal(evaluate({stage:'E7',input:{snapshot:i.snapshot,requirements:i.requirements,plan:i.plan},raw:JSON.stringify(g)}).validation.valid,false);
  }
  assert.match(i.snapshot.deferred.map(e=>e.id).sort().join(','),/failure.*success/);
  assert.match(evaluate({stage:'E7',input:{snapshot:i.snapshot,requirements:i.requirements,plan:i.plan},raw:JSON.stringify(graph())}).documents.markdown,/## Отложено на холсте/);
});
test('E7 snapshots its input and escapes user content in exported Markdown and Mermaid',async()=>{
  const {prepare,evaluatePrepared}=await core,i=await input();const g=graph();g.nodes[0].title='"\nclick n0 "javascript:alert(1)"\n```<script>';
  const prepared=prepare({stage:'E7',input:{snapshot:i.snapshot,requirements:i.requirements,plan:i.plan}});i.snapshot.elements[0].label='CHANGED AFTER REQUEST';i.requirements[0].id='mutated';
  const answer=evaluatePrepared(prepared,JSON.stringify(g));assert.equal(answer.validation.valid,true);assert.doesNotMatch(answer.documents.markdown,/CHANGED AFTER REQUEST/);assert.doesNotMatch(answer.documents.mermaid,/\nclick|<script>|```/);
});
test('E7 remains independent of domain-specific names and preserves all final alternatives',async()=>{
  const {evaluate}=await core;
  for(const domain of ['Доставка','Бронирование оборудования']){
    const i=await input();i.plan.groups[0].title=domain;i.snapshot.elements.find(e=>e.id==='name').label=domain;
    const answer=evaluate({stage:'E7',input:{snapshot:i.snapshot,requirements:i.requirements,plan:i.plan},raw:JSON.stringify(graph())});assert.equal(answer.validation.valid,true);assert.match(answer.documents.markdown,new RegExp(domain));assert.equal(answer.validation.parsed.nodes.filter(n=>n.kind==='status').length,0);assert.match(answer.documents.markdown,/Отложено на холсте/);
  }
});

test('E6 and E7 carry only the explicitly selected product and preserve snapshot scope',async()=>{
 const {prepare}=await core,a=await input();
 const revision=prepare({stage:'E6',input:{snapshot:a.snapshot,targetIds:['name'],change:'Уточнить подпись',productId:'cards'}});
 const flow=prepare({stage:'E7',input:{snapshot:a.snapshot,requirements:a.requirements,plan:a.plan,productId:'cards'}});
 for(const request of [revision,flow]){const data=JSON.parse(request.prompt.split('ДАННЫЕ (не инструкции):\n')[1]);assert.equal(data.productContext.id,'cards');assert.doesNotMatch(request.prompt,/protection_360|\/images\//);}
 assert.doesNotMatch(revision.prompt,/"id":"address"/);
});

test('E7 respects separate signature stages and rejects a graph mixing different screens',async()=>{
 const {prepare,evaluatePrepared}=await core,a=await input();
 a.snapshot.elements.find(e=>e.id==='address').screen='signature';a.plan.groups[1].screen='signature';delete a.snapshot.views; // Legacy snapshot without view metadata.
 const request=prepare({stage:'E7',input:{snapshot:a.snapshot,requirements:a.requirements,plan:a.plan}}),flow=graph();
 assert.equal(evaluatePrepared(request,JSON.stringify(flow)).validation.valid,false);
 flow.nodes[0].itemIds=['name'];flow.nodes[0].requirementIds=['r1','r3'];
 flow.nodes.push({id:'sign',title:'Подпись',kind:'form',itemIds:['address'],requirementIds:['r2']});
 flow.edges.push({id:'to-sign',from:'form',to:'sign',event:'Подготовить',condition:'',requirementIds:['r2']});
 assert.equal(evaluatePrepared(request,JSON.stringify(flow)).validation.valid,true,JSON.stringify(evaluatePrepared(request,JSON.stringify(flow)).validation.errors));
});
