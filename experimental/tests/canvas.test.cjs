const {test}=require('node:test');const assert=require('node:assert/strict');
const {fixture}=require('./helpers/canvas.cjs');
const {labCreateCanvasRuntime,labCanvasTree}=require('../main.js');
async function prepared(f,libraryKeys=['lib']){const runtime=labCreateCanvasRuntime(f.api),preview=await runtime.run('prepare',{plan:f.plan,frameId:f.source.id,libraryKeys});const input={draftId:preview.draftId,bindings:Object.fromEntries(preview.choices.map(c=>[c.component,c.selectedKey]))};return {runtime,preview,input};}
async function applied(f=fixture()){const p=await prepared(f);const result=await p.runtime.run('apply',p.input);return {...p,f,result};}
test('E4 preview reads real candidates without importing or writing; ambiguity remains explicit',async()=>{
  const f=fixture(),before=labCanvasTree(f.page),p=await prepared(f);
  assert.equal(labCanvasTree(f.page),before);assert.equal(f.imports.length,0);assert.equal(p.preview.choices.length,3);
  const read=f.api.getLibraryByKeyAsync;f.api.getLibraryByKeyAsync=async key=>{const data=await read(key);return {componentList:[...data.componentList,{key:'other',name:'TextField',type:'COMPONENT'}]};};
  const again=await p.runtime.run('prepare',{plan:f.plan,frameId:f.source.id,libraryKeys:['lib']});assert.equal(again.choices.find(c=>c.component==='TextField').selectedKey,'');
  await assert.rejects(p.runtime.run('apply',p.input),/Сначала/);
  await assert.rejects(p.runtime.run('apply',{draftId:again.draftId,bindings:{}}),/Выберите/);
});
test('E4 creates semantic Islands and separate final screens while preserving the original',async()=>{
  const f=fixture(),original=labCanvasTree(f.source),{runtime,result}=await applied(f);
  assert.equal(labCanvasTree(f.source),original);assert.equal(f.page.selection[0],f.source);
  const root=f.api.getNodeById(result.rootId);assert.equal(root.children.length,3);
  const form=root.children[0];assert.equal(form.children.length,2);assert.ok(form.children[1].y>=form.children[0].y+form.children[0].height);
  assert.equal(result.snapshot.elements.filter(e=>e.component==='Island').length,2);
  assert.equal(root.children[1].children.filter(n=>n.type==='INSTANCE').length,1);
  assert.equal(result.snapshot.pinned,false);assert.equal(result.checks.sourceReferenceUnchanged,true);
  await assert.rejects(runtime.run('apply',{}),/Сначала|уже/);
  await runtime.run('rollback');assert.equal(root.removed,true);assert.equal(labCanvasTree(f.source),original);
});
test('E4 detects changed selection/page/source during imports and serializes concurrent commands',async()=>{
  const f=fixture(),{runtime,input}=await prepared(f);let release;
  f.api.importComponentByKeyAsync=key=>new Promise(resolve=>{release=()=>{f.source.name='Edited';resolve(f.library.get(key));};});
  const applying=runtime.run('apply',input);await assert.rejects(runtime.run('audit'),/уже выполняется/);release();await assert.rejects(applying,/изменились/);
  assert.equal(f.page.children.length,1);
});
test('E4 removes every newly created node if rendering fails midway',async()=>{
  const f=fixture(),{runtime,input}=await prepared(f),baseline=[...f.page.children];let count=0;
  const create=f.api.createText;f.api.createText=()=>{if(++count===3)throw new Error('Text failure');return create();};
  await assert.rejects(runtime.run('apply',input),/Text failure/);assert.deepEqual(f.page.children,baseline);
  await assert.rejects(runtime.run('audit'),/недоступен/);
});
test('E5 rejects stale pins, rereads manual changes and never rolls them back after pinning',async()=>{
  const {f,runtime,result}=await applied();
  const label=f.api.getNodeById(result.snapshot.elements.find(e=>e.id==='name').nodeId).parent.children.find(n=>n.type==='TEXT'&&n.characters==='Имя');label.characters='Ручная подпись';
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

test('E5 refuses elements moved outside the generated result instead of editing the original frame',async()=>{
  const {f,runtime,result}=await applied();const root=f.api.getNodeById(result.rootId);
  const label=root.children[0].children[0].children.find(n=>n.type==='TEXT'&&n.characters==='Имя');f.source.appendChild(label);
  await assert.rejects(runtime.run('audit'),/элементов удалён/);
});
test('E6 rolls back a multi-label edit if any text setter fails',async()=>{
  const {f,runtime,result}=await applied();const pin=await runtime.run('pin',{snapshotId:result.snapshot.snapshotId});
  const root=f.api.getNodeById(result.rootId),form=root.children[0];
  const name=form.children[0].children.find(n=>n.type==='TEXT'&&n.characters==='Имя'),address=form.children[1].children.find(n=>n.type==='TEXT'&&n.characters==='Адрес');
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
  const result=await runtime.run('apply',input);assert.equal(result.created,true);assert.ok(f.imports.includes('Island-key'));assert.ok(f.imports.includes('StatusTracker-key'));
});
test('E4 can explicitly select multiple libraries, validates keys and keeps duplicates ambiguous',async()=>{
  const f=fixture(),reads=[];
  f.api.getLibraryListAsync=async()=>['fields','layout','duplicate'].map(key=>({key,name:key,subscribed:true}));
  f.api.getLibraryByKeyAsync=async key=>{reads.push(key);return {componentList:key==='layout'?[{key:'Island-key',name:'Island',type:'COMPONENT'}]:[{key:key==='fields'?'TextField-key':'another-field',name:'TextField',type:'COMPONENT'}]};};
  const runtime=labCreateCanvasRuntime(f.api);
  const selected=await runtime.run('prepare',{plan:f.plan,frameId:f.source.id,libraryKeys:['fields','layout']});assert.deepEqual(reads,['fields','layout']);assert.equal(selected.choices.find(c=>c.component==='TextField').selectedKey,'TextField-key');
  const all=await runtime.run('prepare',{plan:f.plan,frameId:f.source.id,libraryKeys:['fields','layout','duplicate']});assert.equal(all.choices.find(c=>c.component==='TextField').selectedKey,'');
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
  const info=await labCreateCanvasRuntime(api).run('version');assert.equal(info.runtimeRevision,'e4-paged-libs-v5');assert.equal(info.scanScope,'libraries-only');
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
