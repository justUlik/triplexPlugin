const {test}=require('node:test');const assert=require('node:assert/strict');
const {fixture}=require('./helpers/canvas.cjs');
const {labCreateCanvasRuntime,labCanvasTree,labRecommendBinding}=require('../main.js');
async function prepared(f,libraryKeys=['lib']){const runtime=labCreateCanvasRuntime(f.api),preview=await runtime.run('prepare',{plan:f.plan,frameId:f.source.id,libraryKeys});const input={draftId:preview.draftId,bindings:Object.fromEntries(preview.choices.map(c=>[c.id,c.selectedKey]))};return {runtime,preview,input};}
async function applied(f=fixture()){const p=await prepared(f);const result=await p.runtime.run('apply',p.input);return {...p,f,result};}
function labelNode(f,result,id){const entry=result.snapshot.elements.find(e=>e.id===id);if(entry.labelId){const labeled=f.api.getNodeById(entry.labelId);if(labeled)return labeled;}const node=f.api.getNodeById(entry.nodeId);const walk=n=>(n.children||[]).flatMap(c=>c.type==='TEXT'?[c]:walk(c));return walk(node).find(n=>n.visible!==false);}
test('E4 preview reads real candidates without importing or writing; ambiguity remains explicit',async()=>{
  const f=fixture(),before=labCanvasTree(f.page),p=await prepared(f);
  assert.equal(labCanvasTree(f.page),before);assert.equal(f.imports.length,0);assert.equal(p.preview.choices.length,4);assert.equal(p.preview.deferred.length,2);assert.ok(!p.preview.choices.some(c=>c.component==='StatusTracker'));
  const read=f.api.getLibraryByKeyAsync;f.api.getLibraryByKeyAsync=async key=>{const data=await read(key);return {componentList:[...data.componentList,{key:'other',name:'TextField',type:'COMPONENT'}]};};
  const again=await p.runtime.run('prepare',{plan:f.plan,frameId:f.source.id,libraryKeys:['lib']});assert.ok(again.choices.find(c=>c.component==='TextField').selectedKey);assert.equal(again.choices.find(c=>c.component==='TextField').confidence,'low');
  await assert.rejects(p.runtime.run('apply',p.input),/Сначала/);
  await assert.rejects(p.runtime.run('apply',{draftId:again.draftId,bindings:{}}),/Не выбран/);
});
test('E4 creates semantic Islands on the form and defers StatusTracker screens',async()=>{
  const f=fixture(),original=labCanvasTree(f.source),{runtime,result}=await applied(f);
  assert.equal(labCanvasTree(f.source),original);assert.equal(f.page.selection[0],f.source);
  const root=f.api.getNodeById(result.rootId);assert.equal(root.children.length,1);assert.equal(root.children[0].name,'Исходная форма');
  const form=root.children[0];assert.equal(form.children.length,2);assert.ok(form.children[1].y>=form.children[0].y+form.children[0].height);
  assert.equal(result.snapshot.elements.filter(e=>e.component==='Island').length,2);
  assert.equal(result.snapshot.elements.some(e=>e.component==='StatusTracker'),false);
  assert.equal(result.deferred.length,2);assert.equal(result.snapshot.deferred.length,2);assert.match(result.snapshot.limitations.join('\n'),/отложен/);
  assert.equal(result.snapshot.pinned,false);assert.equal(result.checks.sourceReferenceUnchanged,true);
  await assert.rejects(runtime.run('apply',{}),/Сначала|уже/);
  await runtime.run('rollback');assert.equal(root.removed,true);assert.equal(labCanvasTree(f.source),original);
});
test('E4 blocks a page change during imports and serializes concurrent commands',async()=>{
  const f=fixture(),{runtime,input}=await prepared(f);let release;
  f.api.importComponentByKeyAsync=key=>new Promise(resolve=>{release=()=>{f.api.currentPage=new f.Node('PAGE','Other');resolve(f.library.get(key));};});
  const applying=runtime.run('apply',input);await assert.rejects(runtime.run('audit'),/уже выполняется/);release();await assert.rejects(applying,/другая страница/);
  assert.equal(f.page.children.length,1);
});
test('E4 removes every newly created node if rendering fails midway',async()=>{
  const f=fixture(),{runtime,input}=await prepared(f),baseline=[...f.page.children];let count=0;
  const create=f.api.createFrame;f.api.createFrame=()=>{if(++count===2)throw new Error('Frame failure');return create();};
  await assert.rejects(runtime.run('apply',input),/Frame failure/);assert.deepEqual(f.page.children,baseline);
  await assert.rejects(runtime.run('audit'),/недоступен/);
});
test('E5 rejects stale pins, rereads manual changes and never rolls them back after pinning',async()=>{
  const {f,runtime,result}=await applied();
  const label=labelNode(f,result,'name');label.characters='Ручная подпись';
  await assert.rejects(runtime.run('pin',{snapshotId:result.snapshot.snapshotId}),/изменён/);
  const audit=await runtime.run('audit');assert.equal(audit.manualChanges,true);assert.equal(audit.snapshot.elements.find(e=>e.id==='name').label,'Ручная подпись');
  const pin=await runtime.run('pin',{snapshotId:audit.snapshot.snapshotId});assert.equal(pin.snapshot.pinned,true);
  await assert.rejects(runtime.run('rollback'),/ручные изменения/);
});
test('E6 changes only an explicitly scoped label and invalidates the pinned snapshot',async()=>{
  const {runtime,result}=await applied();const pin=await runtime.run('pin',{snapshotId:result.snapshot.snapshotId});
  await assert.rejects(runtime.run('revise',{snapshotId:pin.snapshot.snapshotId,targetIds:['name'],changes:[{op:'setText',id:'address',text:'Вне области'}]}),/области/);
  const updated=await runtime.run('revise',{snapshotId:pin.snapshot.snapshotId,targetIds:['name'],changes:[{op:'setText',id:'name',text:'Получатель'}]});
  assert.equal(updated.snapshot.elements.find(e=>e.id==='name').label,'Получатель');assert.equal(updated.snapshot.elements.find(e=>e.id==='address').label,'Адрес');assert.equal(updated.snapshot.pinned,false);
  await assert.rejects(runtime.run('current',{snapshotId:pin.snapshot.snapshotId}),/устарел/);
  await runtime.run('pin',{snapshotId:updated.snapshot.snapshotId});await runtime.run('rollback');
});
test('E6 preserves manual work in unrelated elements and refuses stale model proposals',async()=>{
  const {f,runtime,result}=await applied();const root=f.api.getNodeById(result.rootId);
  root.name='Ручное название';const audit=await runtime.run('audit'),pin=await runtime.run('pin',{snapshotId:audit.snapshot.snapshotId});
  const updated=await runtime.run('revise',{snapshotId:pin.snapshot.snapshotId,targetIds:['name'],changes:[{op:'setText',id:'name',text:'Новое имя'}]});assert.equal(root.name,'Ручное название');
  await runtime.run('pin',{snapshotId:updated.snapshot.snapshotId});await assert.rejects(runtime.run('rollback'),/ручные/);
  root.x+=10;await assert.rejects(runtime.run('revise',{snapshotId:updated.snapshot.snapshotId,targetIds:['name'],changes:[{op:'setText',id:'name',text:'Устаревшее'}]}),/изменён/);
});
test('E6 rechecks its snapshot after loading fonts and does not overwrite intervening edits',async()=>{
  const {f,runtime,result}=await applied();const pin=await runtime.run('pin',{snapshotId:result.snapshot.snapshotId});
  f.api.loadFontAsync=async()=>{f.api.getNodeById(result.rootId).x+=1;};
  await assert.rejects(runtime.run('revise',{snapshotId:pin.snapshot.snapshotId,targetIds:['name'],changes:[{op:'setText',id:'name',text:'Не применять'}]}),/изменён/);
});
test('E4 refuses cycles, forged keys, deleted parents and invalid rules before any writes',async()=>{
  for(const edit of [p=>p.groups[0].parentId='g1',p=>p.items[0].key='fake',p=>p.items[0].parentId='missing',p=>p.rules[0].targets=['unknown']]){
    const f=fixture();edit(f.plan);await assert.rejects(labCreateCanvasRuntime(f.api).run('prepare',{frameId:f.source.id,plan:f.plan}));assert.equal(f.page.children.length,1);
  }
});

test('E4 requires explicit library selection before catalog reads and never silently falls back',async()=>{
  const f=fixture(),runtime=labCreateCanvasRuntime(f.api);let reads=0;
  f.api.getLibraryListAsync=async()=>{reads++;throw new Error('Unavailable');};
  for(const libraryKeys of [undefined,[]])await assert.rejects(runtime.run('prepare',{plan:f.plan,frameId:f.source.id,libraryKeys}),/отметьте/);
  assert.equal(reads,0);
  await assert.rejects(runtime.run('prepare',{plan:f.plan,frameId:f.source.id,libraryKeys:['lib']}),/Unavailable/);
});
test('E5/E6 require explicit snapshot IDs and manual alignment changes prevent rollback',async()=>{
  const {f,runtime,result}=await applied();
  await assert.rejects(runtime.run('pin',{}),/ID/);await assert.rejects(runtime.run('current',{}),/ID/);
  f.api.getNodeById(result.rootId).primaryAxisAlignItems='CENTER';await assert.rejects(runtime.run('rollback'),/ручные/);
});

test('a caption moved outside the generated result stops being editable and is never written in the original frame',async()=>{
  const {f,runtime,result}=await applied();const root=f.api.getNodeById(result.rootId);
  const island=root.children[0].children[0],instance=f.api.getNodeById(result.snapshot.elements.find(e=>e.id==='name').nodeId),label=labelNode(f,result,'name');f.source.appendChild(label);
  const audit=await runtime.run('audit'),entry=audit.snapshot.elements.find(e=>e.id==='name');
  assert.equal(audit.manualChanges,true);assert.deepEqual(audit.snapshot.removed,[]);assert.equal(entry.editable,false);assert.equal(entry.label,'Имя');
  const pin=await runtime.run('pin',{snapshotId:audit.snapshot.snapshotId});
  await assert.rejects(runtime.run('revise',{snapshotId:pin.snapshot.snapshotId,targetIds:['name'],changes:[{op:'setText',id:'name',text:'Получатель'}]}),/вынесен из результата/);
  assert.equal(label.characters,'Имя');
  // Returning the caption restores the managed label without repeating E4.
  island.appendChild(label);assert.equal((await runtime.run('audit')).snapshot.elements.find(e=>e.id==='name').editable,true);
});
test('E6 rolls back a multi-label edit if any text setter fails',async()=>{
  const {f,runtime,result}=await applied();const pin=await runtime.run('pin',{snapshotId:result.snapshot.snapshotId});
  const name=labelNode(f,result,'name'),address=labelNode(f,result,'address');
  let value=address.characters;Object.defineProperty(address,'characters',{get(){return value;},set(v){if(v==='New address')throw new Error('Setter failure');value=v;}});
  await assert.rejects(runtime.run('revise',{snapshotId:pin.snapshot.snapshotId,targetIds:['name','address'],changes:[{op:'setText',id:'name',text:'New name'},{op:'setText',id:'address',text:'New address'}]}),/Setter failure/);
  assert.equal(name.characters,'Имя');assert.equal(address.characters,'Адрес');
});

test('E4 aggregates several libraries and applies components from different catalogs',async()=>{
  const f=fixture(),reads=[];
  f.api.getLibraryListAsync=async()=>[{key:'fields',name:'Fields',subscribed:true},{key:'layout',name:'Layout',subscribed:true},{key:'statuses',name:'Statuses',subscribed:true}];
  const catalogs={fields:['TextField-key'],layout:['Island-key'],statuses:['StatusTracker-key']};
  f.api.getLibraryByKeyAsync=async key=>{reads.push(key);return {componentList:catalogs[key].map(k=>({key:k,name:f.library.get(k).name,type:'COMPONENT'}))};};
  const {runtime,preview,input}=await prepared(f,['fields','layout','statuses']);
  assert.deepEqual(reads,['fields','layout','statuses']);assert.equal(preview.catalogs.length,3);
  assert.equal(preview.choices.find(c=>c.component==='TextField').selectedCandidate.libraryKeys[0],'fields');
  const result=await runtime.run('apply',input);assert.equal(result.created,true);assert.ok(f.imports.includes('Island-key'));assert.equal(f.imports.includes('StatusTracker-key'),false);assert.ok(result.deferred.some(e=>e.id==='success'));
});
test('E4 can explicitly select multiple libraries, validates keys and keeps duplicates ambiguous',async()=>{
  const f=fixture(),reads=[];
  f.api.getLibraryListAsync=async()=>['fields','layout','duplicate'].map(key=>({key,name:key,subscribed:true}));
  f.api.getLibraryByKeyAsync=async key=>{reads.push(key);return {componentList:key==='layout'?[{key:'Island-key',name:'Island',type:'COMPONENT'}]:[{key:key==='fields'?'TextField-key':'another-field',name:'TextField',type:'COMPONENT'}]};};
  const runtime=labCreateCanvasRuntime(f.api);
  const selected=await runtime.run('prepare',{plan:f.plan,frameId:f.source.id,libraryKeys:['fields','layout']});assert.deepEqual(reads,['fields','layout']);assert.equal(selected.choices.find(c=>c.component==='TextField').selectedKey,'TextField-key');
  const all=await runtime.run('prepare',{plan:f.plan,frameId:f.source.id,libraryKeys:['fields','layout','duplicate']});assert.ok(all.choices.find(c=>c.component==='TextField').selectedKey);assert.equal(all.choices.find(c=>c.component==='TextField').confidence,'low');
  for(const libraryKeys of [['missing'],['fields','fields'],'fields'])await assert.rejects(runtime.run('prepare',{plan:f.plan,frameId:f.source.id,libraryKeys}),/библиотек/);
});
test('E4 ignores unrelated large page branches and does not enumerate their descendants',async()=>{
  const f=fixture();
  const unrelated=new f.Node('FRAME','Unrelated');f.page.appendChild(unrelated);
  Object.defineProperty(unrelated,'children',{get(){throw new Error('Must never inspect unrelated children');}});
  for(let i=0;i<6000;i++)f.page.appendChild(new f.Node('TEXT','Other node'));
  const {preview}=await prepared(f);assert.equal(preview.scanScope,'libraries-only');assert.equal(preview.scannedNodes,0);assert.equal(preview.choices.find(c=>c.component==='TextField').selectedKey,'TextField-key');
});
test('E4 reads only marked catalogs and blocks a failed marked catalog',async()=>{
  const f=fixture(),catalog=f.api.getLibraryByKeyAsync,reads=[];
  f.api.getLibraryListAsync=async()=>[{key:'good',name:'Components',subscribed:true},{key:'broken',name:'Broken',subscribed:true}];
  f.api.getLibraryByKeyAsync=async key=>{reads.push(key);if(key==='broken')throw new Error('Denied');return catalog(key);};
  const {runtime,preview,input}=await prepared(f,['good']);assert.equal(preview.catalogs.length,1);assert.deepEqual(reads,['good']);
  assert.equal((await runtime.run('apply',input)).created,true);await runtime.run('rollback');
  await assert.rejects(runtime.run('prepare',{plan:f.plan,frameId:f.source.id,libraryKeys:['good','broken']}),/Broken/);
});
test('E4 prepare, apply and E5 never read the source FRAME children',async()=>{
  const f=fixture();
  Object.defineProperty(f.source,'children',{get(){throw new Error('Must never inspect source children');}});
  const {runtime,preview,input}=await prepared(f);assert.equal(preview.scannedNodes,0);
  const result=await runtime.run('apply',input);assert.equal(result.checks.sourceReferenceUnchanged,true);
  const audit=await runtime.run('audit');assert.equal(audit.checks.sourceReferenceUnchanged,true);
  await runtime.run('pin',{snapshotId:audit.snapshot.snapshotId});await runtime.run('rollback');
});
test('E4 version probe reads neither the canvas nor library APIs',async()=>{
  const api=new Proxy({},{get(){throw new Error('Probe must not access the document');}});
  const info=await labCreateCanvasRuntime(api).run('version');assert.equal(info.runtimeRevision,'e4-composition-v13');assert.equal(info.scanScope,'libraries-only');
});

test('E4 retains all selected large catalogs and pages the complete candidate index',async()=>{
  const f=fixture(),reads=[],keys=['a','b','c'];
  f.api.getLibraryListAsync=async()=>keys.map(key=>({key,name:'Library '+key,subscribed:true}));
  f.api.getLibraryByKeyAsync=async library=>{
    reads.push(library);
    const base=[...f.library.values()].map(c=>({key:c.key,name:c.name,type:'COMPONENT'}));
    const extra=Array.from({length:2200},(_,i)=>({key:library+'-'+i,name:library==='c'&&i===2199?'Особый инвестиционный ввод':'Unmapped '+library+' '+i+' '+ 'x'.repeat(100),type:'COMPONENT'}));
    return {componentList:base.concat(extra)};
  };
  const {runtime,preview,input}=await prepared(f,keys);
  assert.deepEqual(reads,keys);assert.equal(preview.catalogs.length,3);assert.ok(JSON.stringify(preview).length<10000);
  assert.ok(preview.choices.find(c=>c.component==='TextField').candidateCount>6000);
  assert.ok(preview.choices.every(c=>!Object.hasOwn(c,'candidates')));
  const request={draftId:preview.draftId,component:'TextField'};
  const first=await runtime.run('candidates',request);assert.equal(first.items.length,100);assert.equal(first.nextOffset,100);
  const last=await runtime.run('candidates',{...request,offset:Math.floor((first.total-1)/100)*100});assert.ok(last.items.some(c=>c.key==='c-2199'));assert.equal(last.nextOffset,null);
  const found=await runtime.run('candidates',{...request,query:'инвестиционный'});assert.equal(found.total,1);assert.equal(found.items[0].key,'c-2199');assert.deepEqual(found.items[0].libraryKeys,['c']);
  const inLibrary=await runtime.run('candidates',{...request,query:'Library b'});assert.ok(inLibrary.total>=2200);
  assert.deepEqual(reads,keys);assert.equal((await runtime.run('apply',input)).created,true);
});
test('E4 candidate search validates pages and refuses an obsolete draft',async()=>{
  const f=fixture(),{runtime,preview}=await prepared(f),request={draftId:preview.draftId,component:'TextField'};
  for(const patch of [{offset:-1},{offset:0.5},{query:'x'.repeat(201)},{query:{}},{component:'Fake'}])await assert.rejects(runtime.run('candidates',{...request,...patch}),/Неверные/);
  const empty=await runtime.run('candidates',{...request,query:'No matching name'});assert.equal(empty.total,0);assert.deepEqual(empty.items,[]);
  await runtime.run('prepare',{plan:f.plan,frameId:f.source.id,libraryKeys:['lib']});await assert.rejects(runtime.run('candidates',request),/устарело/);
});

test('E4 proposes normal field variants and defers StatusTracker while still recommending outcomes for later',async()=>{
  const f=fixture();
  const variants=(type,entries)=>({key:type+'-set',name:type,type:'COMPONENT_SET',variants:entries.map(([key,name])=>{
    const c=new f.Node('COMPONENT',name);c.key=key;c.createInstance=()=>{const n=new f.Node('INSTANCE',name);n.mainComponent=c;f.page.appendChild(n);return n;};f.library.set(key,c);return {key,name,type:'COMPONENT'};
  })});
  const fields=variants('TextField',[['field-default','State=Default, Disabled=False, ReadOnly=False'],['field-disabled','State=Disabled'],['field-error','State=Error'],['field-readonly','State=ReadOnly']]);
  const statuses=variants('StatusTracker',[['status-default','State=Default'],['status-sent','Status=Sent'],['status-error','Status=Error'],['status-success','Status=Success']]);
  f.api.getLibraryByKeyAsync=async()=>({componentList:[{key:'Island-key',name:'Island',type:'COMPONENT'},fields,statuses]});
  f.plan.items.find(e=>e.id==='address').description='Поле только для чтения';
  const {runtime,preview,input}=await prepared(f),proposals=Object.fromEntries(preview.choices.map(c=>[c.id,c]));
  assert.equal(proposals.name.selectedKey,'field-default');assert.equal(proposals.address.selectedKey,'field-readonly');
  assert.equal(proposals.success,undefined);assert.equal(preview.deferred.map(e=>e.id).sort().join(','),'failure,success');
  assert.equal(preview.recommendationSummary.missing,0);assert.equal(f.imports.length,0);
  const candidates=new Map([['status-sent',{key:'status-sent',knowledgeName:'StatusTracker',path:'Status=Sent'}],['status-error',{key:'status-error',knowledgeName:'StatusTracker',path:'Status=Error'}]]);
  assert.equal(labRecommendBinding(f.plan.items.find(e=>e.id==='success'),f.plan,candidates).candidate.key,'status-sent');
  assert.equal(labRecommendBinding(f.plan.items.find(e=>e.id==='failure'),f.plan,candidates).candidate.key,'status-error');
  const result=await runtime.run('apply',input);
  assert.equal(result.snapshot.elements.some(e=>e.component==='StatusTracker'),false);
  assert.equal(result.appliedBindings.find(e=>e.id==='address').key,'field-readonly');
});
test('E4 recognizes named component families and proposes an equivalent alternative with a review note',async()=>{
  const f=fixture();
  f.api.getLibraryByKeyAsync=async()=>({componentList:[{key:'island',name:'Карточка формы',type:'COMPONENT_SET',variants:[{key:'island-normal',name:'Обычный',type:'COMPONENT'}]},{key:'input',name:'Текстовое поле',type:'COMPONENT_SET',variants:[{key:'input-default',name:'Обычный',type:'COMPONENT'},{key:'input-hover',name:'Hover',type:'COMPONENT'}]},{key:'status',name:'Экран результата',type:'COMPONENT_SET',variants:[{key:'status-created',name:'Created',type:'COMPONENT'},{key:'status-done',name:'Success',type:'COMPONENT'},{key:'status-error',name:'Error',type:'COMPONENT'}]}]});
  const {preview}=await prepared(f);
  assert.equal(preview.choices.find(e=>e.id==='name').selectedKey,'input-default');
  assert.equal(preview.choices.find(e=>e.id==='g1').selectedKey,'island-normal');
  assert.equal(preview.choices.find(e=>e.id==='success'),undefined);assert.equal(preview.deferred.length,2);
  assert.notEqual(preview.choices.find(e=>e.id==='name').confidence,'high');
  const candidates=new Map([['status-done',{key:'status-done',knowledgeName:'StatusTracker',path:'Success'}],['status-error',{key:'status-error',knowledgeName:'StatusTracker',path:'Error'}]]);
  assert.equal(labRecommendBinding(f.plan.items.find(e=>e.id==='success'),f.plan,candidates).candidate.key,'status-done');
  assert.equal(labRecommendBinding(f.plan.items.find(e=>e.id==='failure'),f.plan,candidates).candidate.key,'status-error');
});
test('E4 never proposes an unrelated icon or opposite outcome just to fill a missing binding',async()=>{
  const f=fixture();f.api.getLibraryByKeyAsync=async()=>({componentList:[{key:'icon',name:'Decorative star',type:'COMPONENT'},{key:'error-set',name:'StatusTracker',type:'COMPONENT_SET',variants:[{key:'error-only',name:'Error',type:'COMPONENT'}]}]});
  const {preview}=await prepared(f);
  assert.equal(preview.choices.find(e=>e.id==='name').selectedKey,'');assert.equal(preview.choices.find(e=>e.id==='name').confidence,'missing');
  assert.equal(preview.choices.find(e=>e.id==='success'),undefined);
  const candidates=new Map([['error-only',{key:'error-only',knowledgeName:'StatusTracker',path:'Error'}],['icon',{key:'icon',knowledgeName:null,bindingType:null,path:'Decorative star'}]]);
  assert.equal(labRecommendBinding(f.plan.items.find(e=>e.id==='success'),f.plan,candidates).candidate,null);
  assert.equal(labRecommendBinding(f.plan.items.find(e=>e.id==='failure'),f.plan,candidates).candidate.key,'error-only');
});
test('E4 proposals are stable across catalog order and preserve manual per-element overrides',async()=>{
  const f=fixture(),base=f.api.getLibraryByKeyAsync;let reverse=false;
  f.api.getLibraryByKeyAsync=async key=>{const data=await base(key);const list=data.componentList.concat({key:'other-field',name:'TextField',type:'COMPONENT'});return {componentList:reverse?list.reverse():list};};
  const {runtime,preview}=await prepared(f);reverse=true;
  const again=await runtime.run('prepare',{plan:f.plan,frameId:f.source.id,libraryKeys:['lib']});
  assert.equal(preview.choices.find(e=>e.id==='name').selectedKey,again.choices.find(e=>e.id==='name').selectedKey);assert.equal(again.choices.find(e=>e.id==='name').confidence,'low');
  const bindings=Object.fromEntries(again.choices.map(e=>[e.id,e.component==='TextField'?'TextField-key':e.selectedKey]));
  const result=await runtime.run('apply',{draftId:again.draftId,bindings});assert.equal(result.appliedBindings.find(e=>e.id==='name').key,'TextField-key');
  assert.equal(f.imports.filter(key=>key==='TextField-key').length,1);
});

test('E4 distinguishes submit/cancel roles and avoids preselected checkbox variants',async()=>{
  const f=fixture(),base=f.api.getLibraryByKeyAsync;
  f.plan.items.push({id:'submit',parentId:null,component:'Button',label:'Отправить заявку',requirementIds:['r1']},{id:'cancel',parentId:null,component:'Button',label:'Отмена',requirementIds:['r1']},{id:'consent',parentId:'g1',component:'Checkbox',label:'Согласие',requirementIds:['r1']});
  f.api.getLibraryByKeyAsync=async key=>({componentList:(await base(key)).componentList.filter(c=>c.name!=='Button').concat(
    {key:'buttons',name:'Button',type:'COMPONENT_SET',variants:[{key:'primary',name:'Type=Primary, State=Default',type:'COMPONENT'},{key:'secondary',name:'Type=Secondary, State=Default',type:'COMPONENT'},{key:'disabled',name:'Type=Primary, Disabled=True',type:'COMPONENT'}]},
    {key:'checks',name:'Checkbox',type:'COMPONENT_SET',variants:[{key:'checked',name:'State=Default, Checked=True',type:'COMPONENT'},{key:'unchecked',name:'State=Default, Checked=False',type:'COMPONENT'}]})});
  const {preview}=await prepared(f),choices=Object.fromEntries(preview.choices.map(e=>[e.id,e]));
  assert.equal(choices.submit.selectedKey,'primary');assert.equal(choices.cancel.selectedKey,'secondary');assert.equal(choices.consent.selectedKey,'unchecked');
});
test('E4 outcome proposals work for different domains without importing unrelated business rules',async()=>{
  for(const domain of ['Доставка','Бронирование оборудования']){
    const f=fixture();
    f.plan.groups[0].title=domain;f.plan.items.find(e=>e.id==='success').label='Подтверждено';f.plan.items.find(e=>e.id==='failure').label='Отказано';
    const candidates=new Map([['ok',{key:'ok',knowledgeName:'StatusTracker',path:'Success'}],['error',{key:'error',knowledgeName:'StatusTracker',path:'Error'}]]);
    assert.equal(labRecommendBinding(f.plan.items.find(e=>e.id==='success'),f.plan,candidates).candidate.key,'ok');
    assert.equal(labRecommendBinding(f.plan.items.find(e=>e.id==='failure'),f.plan,candidates).candidate.key,'error');
  }
});

test('E4 allows manual correction of inferred component names without weakening canonical type checks',async()=>{
  const f=fixture(),base=f.api.getLibraryByKeyAsync,imported=f.api.importComponentByKeyAsync;
  f.api.getLibraryByKeyAsync=async key=>({componentList:(await base(key)).componentList.concat({key:'generic',name:'Generic Text',type:'COMPONENT'})});
  f.api.importComponentByKeyAsync=async key=>key==='generic'?f.library.get('TextField-key'):imported(key);
  const {runtime,preview,input}=await prepared(f);
  const found=await runtime.run('candidates',{draftId:preview.draftId,component:'TextField',query:'Generic'});assert.equal(found.items[0].key,'generic');
  input.bindings.name='generic';const result=await runtime.run('apply',input);assert.equal(result.appliedBindings.find(e=>e.id==='name').key,'generic');
  await runtime.run('rollback');const again=await runtime.run('prepare',{plan:f.plan,frameId:f.source.id,libraryKeys:['lib']});
  const invalid=Object.fromEntries(again.choices.map(e=>[e.id,e.selectedKey]));invalid.name='Island-key';await assert.rejects(runtime.run('apply',{draftId:again.draftId,bindings:invalid}),/не соответствует/);
});

test('E4 recognizes Input type metadata encoded in variant names',async()=>{
  const f=fixture(),base=f.api.getLibraryByKeyAsync;
  f.plan.items.push({id:'quantity',parentId:'g2',component:'NumberField',label:'Количество',requirementIds:['r2']});
  f.api.getLibraryByKeyAsync=async key=>({componentList:(await base(key)).componentList.filter(c=>c.name!=='TextField').concat({key:'inputs',name:'Input',type:'COMPONENT_SET',variants:[{key:'text-input',name:'Type=Text, State=Default',type:'COMPONENT'},{key:'number-input',name:'Type=Number, State=Default',type:'COMPONENT'},{key:'bad-input',name:'Type=Number, State=Error',type:'COMPONENT'}]})});
  const {preview}=await prepared(f);assert.equal(preview.choices.find(e=>e.id==='name').selectedKey,'text-input');assert.equal(preview.choices.find(e=>e.id==='quantity').selectedKey,'number-input');
});

test('E4 keeps the frame saved in E1 after selection changes or is cleared',async()=>{
  const f=fixture(),other=new f.Node('FRAME','Other frame');other.x=4000;f.page.appendChild(other);f.page.selection=[other];
  const before=labCanvasTree(f.source),{runtime,input}=await prepared(f);f.page.selection=[];
  const result=await runtime.run('apply',input),root=f.api.getNodeById(result.rootId);
  assert.equal(result.sourceFrame.id,f.source.id);assert.equal(root.x,f.source.x+f.source.width+64);assert.notEqual(root.x,other.x+other.width+64);
  assert.equal(labCanvasTree(f.source),before);assert.equal(other.children.length,0);
});
test('E4 uses current geometry and allows renaming, locking and moving the reference within its page',async()=>{
  const f=fixture(),{runtime,input}=await prepared(f);
  const parent=new f.Node('FRAME','Container');f.page.appendChild(parent);parent.appendChild(f.source);
  f.source.name='Renamed';f.source.x=250;f.source.y=120;f.source.resize(900,500);f.source.locked=true;f.source.absoluteTransform=[[1,0,500],[0,1,200]];
  const before=labCanvasTree(f.source),result=await runtime.run('apply',input),root=f.api.getNodeById(result.rootId);
  assert.equal(result.referenceUpdated,true);assert.equal(result.sourceFrame.name,'Renamed');assert.equal(root.x,1464);assert.equal(root.y,200);assert.equal(root.children[0].width,900);assert.equal(labCanvasTree(f.source),before);
});
test('E4 preparation and application do not read live selection at all',async()=>{
  const f=fixture();Object.defineProperty(f.page,'selection',{get(){throw new Error('Do not inspect live selection');}});
  const {runtime,input}=await prepared(f);const result=await runtime.run('apply',input);assert.equal(result.created,true);assert.equal(result.sourceFrame.id,f.source.id);
});
test('E4 survives host-driven selection changes during import, font loading and creation',async()=>{
  const f=fixture(),importComponent=f.api.importComponentByKeyAsync,createFrame=f.api.createFrame;
  f.api.importComponentByKeyAsync=async key=>{const c=await importComponent(key);f.page.selection=[c];return c;};
  f.api.loadFontAsync=async()=>{f.page.selection=[];};
  f.api.createFrame=()=>{const n=createFrame();f.page.selection=[n];return n;};
  const {runtime,input}=await prepared(f);const result=await runtime.run('apply',input);assert.equal(result.created,true);assert.equal(f.page.children.length,2);
});
test('E4 refuses a deleted saved frame instead of using a newly selected one',async()=>{
  const f=fixture(),other=new f.Node('FRAME','Other'),importComponent=f.api.importComponentByKeyAsync;f.page.appendChild(other);
  const {runtime,input}=await prepared(f);let first=true;
  f.api.importComponentByKeyAsync=async key=>{const c=await importComponent(key);if(first){first=false;f.source.remove();f.page.selection=[other];}return c;};
  await assert.rejects(runtime.run('apply',input),/FRAME не найден или удалён/);assert.deepEqual(f.page.children,[other]);assert.equal(other.children.length,0);
});
test('E4 can retry the same proposal after returning to its page',async()=>{
  const f=fixture(),other=new f.Node('PAGE','Other page'),{runtime,input}=await prepared(f);let switchPage=true;
  f.api.loadFontAsync=async()=>{if(switchPage){switchPage=false;f.api.currentPage=other;}};
  await assert.rejects(runtime.run('apply',input),/Повторный подбор не нужен/);assert.equal(other.children.length,0);assert.equal(f.page.children.length,1);
  f.api.currentPage=f.page;f.page.selection=[];assert.equal((await runtime.run('apply',input)).created,true);
});
test('E4 reports relocation to a different page and preserves existing content',async()=>{
  const f=fixture(),other=new f.Node('PAGE','Other page'),{runtime,input}=await prepared(f);other.appendChild(f.source);
  await assert.rejects(runtime.run('apply',input),/перемещён на другую страницу/);assert.deepEqual(other.children,[f.source]);assert.equal(f.page.children.length,0);
});

test('E4 fills instance content, hides demo slots and preserves functional icons; E6 edits the internal label',async()=>{
  const f=fixture(),create=f.library.get('TextField-key').createInstance;
  f.library.get('TextField-key').createInstance=()=>{
    const n=create();
    for(const [name,text] of [['Label','Label'],['Typed value','Typed value'],['Description','Description'],['Link text','Link text']]){const t=new f.Node('TEXT',name);t.characters=text;n.appendChild(t);}
    const calendar=new f.Node('VECTOR','Calendar icon');n.appendChild(calendar);
    const message=new f.Node('FRAME','Contextual message'),icon=new f.Node('VECTOR','Info icon'),text=new f.Node('TEXT','Message text');text.characters='This message provides context or highlights important information to note.';message.appendChild(icon);message.appendChild(text);n.appendChild(message);
    return n;
  };
  f.plan.items[0].description='Как в документе';
  const {runtime,input}=await prepared(f),result=await runtime.run('apply',input);
  const instance=f.api.getNodeById(result.snapshot.elements.find(e=>e.id==='name').nodeId);
  const slot=name=>instance.children.find(n=>n.name===name);
  assert.equal(slot('Label').characters,'Имя');assert.equal(slot('Description').characters,'Как в документе');
  assert.equal(slot('Typed value').visible,false);assert.equal(slot('Link text').visible,false);assert.equal(slot('Contextual message').visible,false);assert.equal(slot('Calendar icon').visible,true);
  assert.equal(instance.parent.children.some(n=>n.type==='TEXT'&&n.characters==='Имя'),false);
  const pin=await runtime.run('pin',{snapshotId:result.snapshot.snapshotId});
  await runtime.run('revise',{snapshotId:pin.snapshot.snapshotId,targetIds:['name'],changes:[{op:'setText',id:'name',text:'Получатель'}]});assert.equal(slot('Label').characters,'Получатель');
});
test('E4 does not guess among duplicate slots, reports fallback and does not change library master',async()=>{
  const f=fixture(),master=f.library.get('TextField-key'),before=labCanvasTree(master),create=master.createInstance;
  master.createInstance=()=>{const n=create();for(let i=0;i<2;i++){const t=new f.Node('TEXT','Label');t.characters='Label';n.appendChild(t);}return n;};
  const {result}=await applied(f);assert.ok(result.warnings.some(w=>w.includes('не определена однозначно')));assert.equal(labCanvasTree(master),before);
  const instance=f.api.getNodeById(result.snapshot.elements.find(e=>e.id==='name').nodeId);assert.equal(instance.children.filter(n=>n.visible).length,0);assert.ok(instance.parent.children.some(n=>n.characters==='Имя'||(n.children||[]).some(c=>c.characters==='Имя')));
});
test('E4 font failure inside a component removes new output and leaves the source untouched',async()=>{
  const f=fixture(),create=f.library.get('TextField-key').createInstance,original=labCanvasTree(f.source);
  f.library.get('TextField-key').createInstance=()=>{const n=create(),t=new f.Node('TEXT','Label');t.characters='Label';t.fontName={family:'Missing',style:'Regular'};n.appendChild(t);return n;};
  f.api.loadFontAsync=async font=>{if(font.family==='Missing')throw new Error('Missing font');};
  const {runtime,input}=await prepared(f);await assert.rejects(runtime.run('apply',input),/Missing font/);assert.equal(labCanvasTree(f.source),original);assert.equal(f.page.children.length,1);
});
test('E4 fills Button and StatusTracker titles and hides only unassigned demo action containers',async()=>{
  const {labFillComponent}=require('../main.js'),f=fixture();
  const n=new f.Node('INSTANCE','StatusTracker'),title=new f.Node('TEXT','Title text');title.characters='Title';n.appendChild(title);
  const button=new f.Node('FRAME','Button'),text=new f.Node('TEXT','Button text');text.characters='Button text';button.appendChild(text);n.appendChild(button);
  const realLink=new f.Node('TEXT','Link text');realLink.characters='Открыть документ';n.appendChild(realLink);
  const result=await labFillComponent(f.api,n,{component:'StatusTracker',label:'Заявка отправлена'});
  assert.equal(result.label,title);assert.equal(title.characters,'Заявка отправлена');assert.equal(button.visible,false);assert.equal(realLink.visible,true);
  const action=new f.Node('INSTANCE','Button'),label=new f.Node('TEXT','Button text');label.characters='Button text';action.appendChild(label);
  await labFillComponent(f.api,action,{component:'Button',label:'Подписать и отправить'});assert.equal(label.characters,'Подписать и отправить');assert.equal(label.visible,true);
});

test('E4 fits cards to content, overrides inherited auto layout and stretches fields inside padding',async()=>{
 const f=fixture(),create=f.library.get('Island-key').createInstance;
 f.library.get('Island-key').createInstance=()=>{const n=create(),detach=n.detachInstance.bind(n);n.detachInstance=()=>{const result=detach();result.layoutMode='HORIZONTAL';result.paddingLeft=0;result.height=900;return result;};return n;};
 const {result}=await applied(f),root=f.api.getNodeById(result.rootId),form=root.children[0],card=form.children[0];
 assert.equal(card.layoutMode,'NONE');assert.equal(card.paddingLeft,24);assert.ok(card.height<300);assert.ok(form.children[1].y>=card.y+card.height+16);
 const instance=f.api.getNodeById(result.snapshot.elements.find(e=>e.id==='name').nodeId);assert.equal(instance.x,24);assert.equal(instance.width,card.width-48);
 assert.equal(labelNode(f,result,'name').characters,'Имя');
});
test('E4 separates signature stage and retains data beside the panel without placing StatusTracker',async()=>{
 const f=fixture();f.plan.groups[1].screen='signature';const {result}=await applied(f),root=f.api.getNodeById(result.rootId);
 assert.equal(result.snapshot.elements.find(e=>e.id==='address').screen,'signature');
 const signature=root.children.find(n=>n.name==='Подпись');assert.ok(signature);assert.ok(signature.children.some(n=>n.name==='Панель состояния'));assert.ok(signature.children.some(n=>n.name.startsWith('Сведения')));
 assert.equal(root.children[0].children.length,1);assert.equal(root.children.some(n=>n.name.startsWith('Результат')),false);
 assert.equal(result.deferred.length,2);assert.equal(result.snapshot.elements.some(e=>e.component==='StatusTracker'),false);
});
test('E4 removes sample monetary values and localizes the SMS placeholder without inventing a calculation',async()=>{
 const {labFillComponent}=require('../main.js'),f=fixture(),n=new f.Node('INSTANCE','Amount'),amount=new f.Node('TEXT','Amount');amount.characters='8 967 452,31 ₽';n.appendChild(amount);
 await labFillComponent(f.api,n,{component:'Amount',label:'Итоговая сумма'});assert.equal(amount.characters,'—');
 await labFillComponent(f.api,n,{component:'Amount',label:'Итоговая сумма',value:'150 ₽'});assert.equal(amount.characters,'150 ₽');
 const sms=new f.Node('INSTANCE','SMSField'),placeholder=new f.Node('TEXT','Placeholder');placeholder.characters='Type code';sms.appendChild(placeholder);
 await labFillComponent(f.api,sms,{component:'SMSField',label:'СМС-код'});assert.equal(placeholder.characters,'Введите код');
});
test('E4 excludes destructive button variants for investment and accepts them for deletion',()=>{
 const {labRecommendBinding}=require('../main.js'),f=fixture();
 const candidates=new Map([['red',{key:'red',knowledgeName:'Button',path:'Button / Primary / Danger / Default'}],['normal',{key:'normal',knowledgeName:'Button',path:'Button / Primary / Default'}]]);
 assert.equal(labRecommendBinding({id:'b',component:'Button',label:'Инвестировать'},f.plan,candidates).candidate.key,'normal');
 assert.equal(labRecommendBinding({id:'b',component:'Button',label:'Инвестировать'},f.plan,new Map([['red',candidates.get('red')]])).candidate,null);
 assert.ok(labRecommendBinding({id:'b',component:'Button',label:'Удалить'},f.plan,candidates).candidate);
});

test('E4 rejects a child moved to another stage before importing components',async()=>{
 const f=fixture();f.plan.groups[0].screen='signature';f.plan.items[0].screen='form';
 await assert.rejects(prepared(f),/меняет экран/);assert.equal(f.imports.length,0);assert.equal(f.page.children.length,1);
});

test('E4 typography keeps assigned content instead of imported tabs and badge samples',async()=>{
 const {labFillComponent}=require('../main.js'),f=fixture(),n=new f.Node('INSTANCE','Title');
 const title=new f.Node('TEXT','Title text');title.characters='An informative title that captures the main idea of this section or feature';n.appendChild(title);
 const badge=new f.Node('TEXT','Badge');badge.characters='100000';n.appendChild(badge);
 const tabs=new f.Node('FRAME','Tabs'),tab=new f.Node('TEXT','Tab');tab.characters='Tab name';tabs.appendChild(tab);n.appendChild(tabs);
 const result=await labFillComponent(f.api,n,{component:'Title',label:'Инвестирование в ЦФА'});
 assert.equal(result.label,title);assert.equal(title.characters,'Инвестирование в ЦФА');assert.equal(badge.visible,false);assert.equal(tabs.visible,false);assert.equal(title.fontSize,undefined);
});
