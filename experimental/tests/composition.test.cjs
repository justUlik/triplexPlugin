const {test}=require('node:test');
const assert=require('node:assert/strict');
const {fixture}=require('./helpers/canvas.cjs');
const {labCreateCanvasRuntime,labValidateCanvasPlan,labPickTypographyKey}=require('../main.js');

function scenario(width=1100){
  const f=fixture();f.source.resize(width,708);
  function component(type,slots){
    const c=new f.Node('COMPONENT',type);c.key=type+'-key';
    c.createInstance=()=>{const n=new f.Node('INSTANCE',type);n.mainComponent=c;for(const [name,value] of slots){const t=new f.Node('TEXT',name);t.characters=value;t.fontSize=type==='Title'?28:16;t.fills=[{type:'SOLID',color:{r:.2,g:.3,b:.4}}];n.appendChild(t);}f.page.appendChild(n);return n;};
    f.library.set(c.key,c);return c;
  }
  component('Text',[['Label','Label'],['Value','Value']]);component('Title',[['Title','Title']]);
  component('NumberField',[['Label','Label']]);component('SelectField',[['Label','Label']]);component('SMSField',[['Placeholder','Type code']]);component('Button',[['Button text','Button text']]);
  const item=(id,component,label,parentId,role,order,extra={})=>({id,component,label,parentId,role,order,requirementIds:['r1'],...extra});
  f.plan={schemaVersion:2,composition:'form-with-signature-panel',groups:[
    {id:'fields',title:'Количество и расчёт',component:'Island',parentId:null,screen:'form',order:20,requirementIds:['r1']},
    {id:'params',title:'Параметры выпуска',component:'Island',parentId:null,screen:'form',order:10,layout:'readonly-grid',requirementIds:['r1']},
    {id:'sign',title:'Подписать СМС-кодом',component:'Island',parentId:null,screen:'signature',order:10,requirementIds:['r1']}
  ],items:[
    item('create','Button','Создать заявление',null,'primary-action',0,{screen:'form'}),
    item('wallet','SelectField','Кошелёк','fields','field',20),
    item('sms','SMSField','СМС-код','sign','signature-code',10),
    item('issuer','Text','Эмитент','params','readonly',10),
    item('rate','Text','Ставка дохода','params','readonly',20),
    item('quantity','NumberField','Количество активов','fields','field',10),
    // Deliberately use Text and put the title last: role, not insertion/type, controls placement.
    item('title','Text','Инвестирование в актив ЦФА',null,'page-title',100,{screen:'form'})
  ],rules:[{id:'next',kind:'other',text:'После создания заявления — подпись СМС-кодом',targets:['create','sms'],requirementIds:['r1']}],questions:[],limitations:[]};
  return f;
}
async function apply(f,mockData=true){
  const runtime=labCreateCanvasRuntime(f.api),preview=await runtime.run('prepare',{plan:f.plan,frameId:f.source.id,libraryKeys:['lib'],mockData});
  const result=await runtime.run('apply',{draftId:preview.draftId,bindings:Object.fromEntries(preview.choices.map(c=>[c.id,c.selectedKey]))});
  return {runtime,result,root:f.api.getNodeById(result.rootId),node:id=>f.api.getNodeById(result.snapshot.elements.find(e=>e.id===id).nodeId)};
}
function texts(n){return [n,...(n.children||[]).flatMap(texts)].filter(n=>n.type==='TEXT'&&n.visible!==false);}

test('v2 composition orders header, cards, fields and actions independently of input order',async()=>{
  const f=scenario(),{root,node,result}=await apply(f);
  const [form,signature]=root.children;
  assert.ok(node('title').y<node('params').y);assert.ok(node('params').y<node('fields').y);assert.ok(node('create').y>=node('fields').y+node('fields').height+16);
  assert.ok(node('quantity').y<node('wallet').y);assert.equal(node('title').mainComponent.name,'Title');
  assert.equal(texts(root).filter(t=>t.characters==='Инвестирование в актив ЦФА').length,2);
  assert.equal(form.children.some(n=>n===node('sms')),false);assert.equal(result.snapshot.elements.find(e=>e.id==='sms').screen,'signature');
  assert.ok(signature.children.some(n=>n.name==='Панель состояния'));assert.equal(result.layoutChecks.geometryValid,true,JSON.stringify(result.layoutChecks.issues));
  assert.equal(result.layoutChecks.visualAcceptance,'pending-pixso-reference-comparison');
});

test('readonly grid keeps paired values in columns and falls back to one column on narrow forms',async()=>{
  for(const width of [1100,600]){
    const f=scenario(width),{node,result}=await apply(f);
    if(width===1100){assert.equal(node('issuer').y,node('rate').y);assert.ok(node('rate').x>=node('issuer').x+node('issuer').width+24);}
    else {assert.equal(node('issuer').x,node('rate').x);assert.ok(node('rate').y>=node('issuer').y+node('issuer').height+16);}
    assert.equal(result.layoutChecks.geometryValid,true,JSON.stringify(result.layoutChecks.issues));
  }
});

test('E3 and E4 reject the same invalid presentation before importing or writing',async()=>{
  const {validateFormPlan}=await import('../form-plan.mjs');
  const edits=[p=>p.schemaVersion=3,p=>p.composition='invented',p=>delete p.items[0].order,p=>p.items[0].role='invented',p=>p.items[0].order=-1,p=>delete p.groups[0].screen,p=>p.items.find(i=>i.id==='sms').parentId='fields',p=>p.items.find(i=>i.id==='wallet').role='readonly',p=>p.groups[0].layout='readonly-grid',p=>p.items.find(i=>i.id==='title').parentId='fields'];
  for(const edit of edits){
    const f=scenario();edit(f.plan);const before=f.nodes.size;
    assert.equal(validateFormPlan(f.plan,{requirementIds:['r1'],componentNames:[...f.library.values()].map(c=>c.name)}).valid,false);
    await assert.rejects(labCreateCanvasRuntime(f.api).run('prepare',{plan:f.plan,frameId:f.source.id,libraryKeys:['lib']}));assert.equal(f.imports.length,0);assert.equal(f.nodes.size,before);
  }
});

test('legacy SMS on form is rejected with a regeneration message, not silently moved',()=>{
  const f=scenario();delete f.plan.schemaVersion;delete f.plan.composition;f.plan.groups.find(g=>g.id==='sign').screen='form';
  assert.throws(()=>labValidateCanvasPlan(f.plan),/СМС-код.*signature.*Пересоздайте E3/);
});

test('library value colors and font sizes survive mock filling',async()=>{
  const {node}=await apply(scenario());
  const value=texts(node('issuer')).find(t=>t.characters==='ООО «Демо Компания»');assert.ok(value);
  assert.equal(value.fontSize,16);assert.deepEqual(value.fills,[{type:'SOLID',color:{r:.2,g:.3,b:.4}}]);
});

test('typography chooses page and section variants by role and rejects disabled-only matches',()=>{
  const candidates=new Map(['H1 / Default','H2 / Default','H1 / Disabled'].map((path,i)=>[String(i),{key:String(i),path,knowledgeName:'Title'}]));
  assert.equal(labPickTypographyKey(candidates,'Title','page-title'),'0');assert.equal(labPickTypographyKey(candidates,'Title','section-title'),'1');
  assert.equal(labPickTypographyKey(new Map([['x',{key:'x',path:'H1 / Disabled',knowledgeName:'Title'}]]),'Title','page-title'),null);
});

test('missing Title falls back to explicit heading text, never a Caption instance',async()=>{
  const f=scenario();f.library.delete('Title-key');const {node,result}=await apply(f);
  assert.equal(node('title').type,'TEXT');assert.equal(node('title').fontSize,28);assert.ok(result.warnings.some(w=>w.includes('обычным текстовым блоком')));
});

test('SelectField grows clipped internal containers before subsequent fields are laid out',async()=>{
  const f=scenario(),c=f.library.get('SelectField-key');
  c.createInstance=()=>{
    const n=new f.Node('INSTANCE','SelectField');n.height=20;n.clipsContent=true;
    const wrap=new f.Node('FRAME','Control');wrap.height=20;wrap.y=24;wrap.clipsContent=true;
    const label=new f.Node('TEXT','Label');label.characters='Label';label.y=8;label.height=32;
    wrap.appendChild(label);n.appendChild(wrap);f.page.appendChild(n);return n;
  };
  const {node,result}=await apply(f),wallet=node('wallet'),wrap=wallet.children[0];
  assert.ok(wrap.height>=40);assert.ok(wallet.height>=wrap.y+wrap.height);assert.ok(node('fields').height>=wallet.y+wallet.height+24);
  assert.equal(wallet.clipsContent,true);assert.equal(wrap.clipsContent,true);assert.equal(result.layoutChecks.geometryValid,true,JSON.stringify(result.layoutChecks.issues));
});

test('wrapped typography is measured at final column width and advances following content',async()=>{
  const f=scenario(600),c=f.library.get('Title-key');
  c.createInstance=()=>{const n=new f.Node('INSTANCE','Title'),t=new f.Node('TEXT','Title');t.characters='Title';t.resize=function(w){this.width=w;this.height=Math.ceil(this.characters.length*12/w)*24;};n.appendChild(t);f.page.appendChild(n);return n;};
  f.plan.items.find(i=>i.id==='title').label='Очень длинный заголовок заявления с пояснением продукта '.repeat(3);
  const {node,result}=await apply(f);assert.ok(node('title').height>48);assert.ok(node('params').y>=node('title').y+node('title').height+16);assert.equal(result.layoutChecks.geometryValid,true);
});

test('unsupported minimum width fails atomically instead of cropping a control',async()=>{
  const f=scenario(600),c=f.library.get('SelectField-key'),create=c.createInstance;
  c.createInstance=()=>{const n=create();n.minWidth=900;return n;};
  const before=f.page.children.map(n=>n.id);await assert.rejects(apply(f),/минимальная ширина/);assert.deepEqual(f.page.children.map(n=>n.id),before);
});

test('v2 plan survives E5 pin, E6 mirrored label edits and E7 validation with metadata intact',async()=>{
  const f=scenario(),before=JSON.stringify(f.plan),{runtime,result}=await apply(f);const pin=await runtime.run('pin',{snapshotId:result.snapshot.snapshotId});
  const revision=await runtime.run('revise',{snapshotId:pin.snapshot.snapshotId,targetIds:['issuer'],changes:[{op:'setText',id:'issuer',text:'Организация-эмитент'}]});
  const repin=await runtime.run('pin',{snapshotId:revision.snapshot.snapshotId});
  const {pipelineInput}=await import('../pipeline.mjs');
  const input=pipelineInput('E7',{snapshot:repin.snapshot,plan:f.plan,requirements:[{id:'r1',kind:'field',text:'Инвестирование с подписью',sourceRefs:['brief']}]});
  assert.ok(input.data.screenAssignments.some(a=>a.id==='sms'&&a.screen==='signature'));assert.equal(JSON.stringify(f.plan),before);
});

test('an explicit signature heading belongs to its header and is not duplicated inside the panel',async()=>{
  const f=scenario();f.plan.items.push({id:'sign-title',parentId:null,component:'Text',label:'Подпись заявления',role:'page-title',order:0,screen:'signature',requirementIds:['r1']});
  const {root,node,result}=await apply(f),signature=root.children[1],header=signature.children.find(n=>n.name==='Шапка заявления');
  assert.equal(node('sign-title').parent,header);assert.equal(texts(signature).filter(t=>t.characters==='Подпись заявления').length,1);assert.equal(result.layoutChecks.geometryValid,true);
});

test('readonly values without mocks remain explicit unknowns on both stages',async()=>{
  const {root,node,result}=await apply(scenario(),false);
  assert.ok(texts(node('issuer')).some(t=>t.characters==='—'));assert.equal(texts(root).some(t=>/Демо|Примеров/.test(t.characters)),false);assert.equal(result.mockValues.length,0);
});

test('digital ruble retains readonly organisation, consent and a token action without adding SMS',async()=>{
  const f=scenario();f.library.delete('SMSField-key');
  const checkbox=new f.Node('COMPONENT','Checkbox');checkbox.key='Checkbox-key';checkbox.createInstance=()=>{const n=new f.Node('INSTANCE','Checkbox'),t=new f.Node('TEXT','Label');t.characters='Label';n.appendChild(t);f.page.appendChild(n);return n;};f.library.set(checkbox.key,checkbox);
  f.plan.groups=f.plan.groups.filter(g=>g.id!=='fields');
  f.plan.items=f.plan.items.filter(i=>['title','issuer','rate'].includes(i.id));
  f.plan.items.find(i=>i.id==='title').label='Открытие счёта цифрового рубля';f.plan.items.find(i=>i.id==='issuer').label='Организация';f.plan.items.find(i=>i.id==='rate').label='ИНН';
  f.plan.items.push({id:'agree',parentId:null,component:'Checkbox',label:'Согласие с условиями',screen:'form',role:'field',order:30,requirementIds:['r1']},{id:'token',parentId:'sign',component:'Button',label:'Подписать токеном',role:'primary-action',order:10,requirementIds:['r1']});f.plan.rules=[];
  const {result,root,node}=await apply(f);assert.ok(texts(node('issuer')).some(t=>t.characters==='ООО «Демо Компания»'));
  assert.ok(result.snapshot.elements.some(e=>e.id==='agree'&&e.screen==='form'));assert.ok(result.snapshot.elements.some(e=>e.id==='token'&&e.screen==='signature'));
  assert.equal(texts(root.children[1]).some(t=>t.characters==='Согласие с условиями'),false);assert.equal(result.snapshot.elements.some(e=>e.component==='SMSField'),false);assert.equal(result.layoutChecks.geometryValid,true);
});

test('stacked composition keeps signature panel below data even on a wide screen',async()=>{
  const f=scenario();f.plan.composition='stacked-form';const {root,result}=await apply(f),screen=root.children[1],panel=screen.children.find(n=>n.name==='Панель состояния'),cards=screen.children.filter(n=>n.name.startsWith('Сведения'));
  assert.ok(panel.y>=Math.max(...cards.map(c=>c.y+c.height))+24);assert.equal(result.layoutChecks.geometryValid,true);
});

test('E4 reports clipped horizontal content and removes the invalid v2 composition',async()=>{
  const f=scenario(),c=f.library.get('SelectField-key');c.createInstance=()=>{const n=new f.Node('INSTANCE','SelectField');n.clipsContent=true;const t=new f.Node('TEXT','Label');t.characters='Label';t.x=1200;n.appendChild(t);f.page.appendChild(n);return n;};
  const before=f.page.children.map(n=>n.id);await assert.rejects(apply(f),/Композиция E4 не помещается.*Выход за границы/);assert.deepEqual(f.page.children.map(n=>n.id),before);
});

test('compact quantity keeps its library width while wallet fills the column',async()=>{
  const {node}=await apply(scenario());assert.equal(node('quantity').width,300);assert.ok(node('wallet').width>node('quantity').width);
});

test('signature summaries preserve semantic group and item order rather than source array order',async()=>{
  const f=scenario();f.plan.items.reverse();const {root}=await apply(f),signature=root.children[1],cards=signature.children.filter(n=>n.name.startsWith('Сведения'));
  assert.deepEqual(cards.map(n=>n.name),['Сведения · Параметры выпуска','Сведения · Количество и расчёт']);
  const issuer=texts(cards[0]).find(t=>t.characters==='Эмитент'),rate=texts(cards[0]).find(t=>t.characters==='Ставка дохода');assert.ok(issuer.parent.x<rate.parent.x||issuer.parent.y<rate.parent.y);
});

function instructionFixture(){
  const f=scenario(1000);f.plan.composition='investment-application';f.plan.rules=[];
  f.plan.groups=f.plan.groups.filter(g=>g.id!=='sign');
  f.plan.groups.find(g=>g.id==='fields').title='Расчёт условий';f.plan.groups.find(g=>g.id==='fields').layout='form-grid';
  f.plan.items=f.plan.items.filter(i=>['title','issuer','quantity','create'].includes(i.id));
  f.plan.items.find(i=>i.id==='title').label='Заявление на инвестирование';
  f.plan.items.find(i=>i.id==='quantity').description='Доступно от 1 до 998796 шт.';
  f.plan.items.push({id:'cancel',component:'Button',label:'Отмена',parentId:null,screen:'form',role:'secondary-action',order:0,requirementIds:['r1']});
  const row=(id,label,parentId,order)=>({id,component:'Text',label,parentId,role:'readonly',order,requirementIds:['r1']});
  f.plan.items.push(row('identifier','Идентификатор','params',20),row('offer','Срок предложения','params',30),row('distribution','Распределение активов','params',40),row('total','Сумма инвестирования','fields',20),row('income','Ожидаемый доход','fields',30),row('price','Цена 1 актива','fields',40),row('yield','Ставка дохода','fields',50));
  return f;
}

test('regression: typography specimens do not preserve huge empty right margins or squeeze text to a few characters',async()=>{
  const f=scenario();
  for(const type of ['Text','Caption','Title']){
    const c=f.library.get(type+'-key');c.createInstance=()=>{
      const n=new f.Node('INSTANCE',type);n.mainComponent=c;n.width=1800;
      const wrapper=new f.Node('FRAME','Typography content');wrapper.width=1600;wrapper.x=600;wrapper.y=300;
      const t=new f.Node('TEXT',type==='Title'?'Title':'Label');t.characters='Label';t.width=28;t.x=500;t.y=300;t.fontSize=type==='Title'?28:14;
      t.resize=function(w){this.width=w;this.height=Math.ceil(this.characters.length*7/w)*20;};
      wrapper.appendChild(t);n.appendChild(wrapper);f.page.appendChild(n);return n;
    };
  }
  const {root}=await apply(f);
  for(const t of texts(root).filter(t=>t.characters==='Моковые данные · пример заполнения'||t.characters==='Эмитент'||t.characters==='Инвестирование в актив ЦФА')){
    assert.ok(t.width>=150,`${t.characters}: ${t.width}px`);assert.ok(t.height<100,`${t.characters}: ${t.height}px`);
  }
});

test('supplied instruction: centered 800px form, separate header, two-column cards, full-width quantity and right-aligned footer',async()=>{
  const f=instructionFixture(),{root,node,result}=await apply(f,false),form=root.children[0];
  const header=node('title').parent,params=node('params'),calc=node('fields'),footer=node('create').parent;
  assert.notEqual(header,form);assert.notEqual(footer,form);assert.equal(header.width,800);assert.equal(params.width,800);assert.equal(calc.width,800);assert.equal(footer.width,800);
  assert.equal(header.x,100);assert.equal(params.x,100);assert.equal(params.y-header.y-header.height,24);assert.equal(calc.y-params.y-params.height,16);assert.ok(header.y+header.height<params.y);assert.ok(params.y+params.height<calc.y);assert.ok(calc.y+calc.height<=footer.y);
  assert.equal(node('quantity').width,752);assert.ok(node('total').y>node('quantity').y+node('quantity').height);
  assert.equal(node('total').y,node('income').y);assert.equal(node('total').x,24);assert.equal(node('income').x,400);
  assert.equal(node('create').y,node('cancel').y);assert.ok(node('cancel').x<node('create').x);assert.equal(node('create').x+node('create').width,footer.width-24);
  assert.equal(texts(root).some(t=>t.characters.startsWith('Моковые данные')),false);assert.equal(result.layoutChecks.geometryValid,true);
});

test('reference composition remains valid on narrow screens and wraps footer actions when needed',async()=>{
  const f=instructionFixture();f.source.resize(460,708);const {root,node,result}=await apply(f);
  assert.equal(node('fields').width,412);assert.equal(node('quantity').width,364);assert.ok(node('income').y>node('total').y);assert.ok(node('create').y>node('cancel').y);
  for(const t of texts(root).filter(t=>t.characters==='Эмитент'||t.characters==='Моковые данные · пример заполнения'))assert.ok(t.width>=150);
  assert.equal(result.layoutChecks.geometryValid,true);
});

test('reference composition still supports separate SMS and E5/E6/E7 with managed readonly pairs',async()=>{
  const f=instructionFixture();f.plan.groups.push({id:'sign',title:'Подписать СМС-кодом',component:'Island',parentId:null,screen:'signature',order:10,requirementIds:['r1']});
  f.plan.items.push({id:'sms',component:'SMSField',label:'СМС-код',parentId:'sign',role:'signature-code',order:10,requirementIds:['r1']});
  const {root,result,runtime,node}=await apply(f);
  assert.ok(root.children[1]);assert.equal(result.snapshot.elements.find(e=>e.id==='sms').screen,'signature');
  assert.equal(node('issuer').type,'FRAME');const pin=await runtime.run('pin',{snapshotId:result.snapshot.snapshotId});
  const revised=await runtime.run('revise',{snapshotId:pin.snapshot.snapshotId,targetIds:['issuer'],changes:[{id:'issuer',op:'setText',text:'Эмитент актива'}]});
  assert.equal(texts(root).filter(t=>t.characters==='Эмитент актива').length,2);
  const repin=await runtime.run('pin',{snapshotId:revised.snapshot.snapshotId});const {pipelineInput}=await import('../pipeline.mjs');
  assert.doesNotThrow(()=>pipelineInput('E7',{snapshot:repin.snapshot,plan:f.plan,requirements:[{id:'r1',kind:'field',text:'Форма по эталону с отдельной подписью',sourceRefs:['brief']}]}));
});

test('bridge and renderer accept reference layout and reject missing page title or nested form-grid groups',async()=>{
  const {validateFormPlan,formInput}=await import('../form-plan.mjs');const f=instructionFixture(),context={requirementIds:['r1'],componentNames:[...f.library.values()].map(c=>c.name)};
  assert.equal(validateFormPlan(f.plan,context).valid,true);
  f.plan.items=f.plan.items.filter(i=>i.id!=='title');assert.equal(validateFormPlan(f.plan,context).valid,false);assert.throws(()=>labValidateCanvasPlan(f.plan),/page-title/);
  const input=formInput({text:'Заявление',frame:{id:'f'},requirements:[{id:'r1',kind:'field',text:'Параметры',sourceRefs:['brief']}],questions:[]});
  assert.ok(input.data.presentation.compositions.includes('investment-application'));assert.ok(input.data.presentation.groupLayouts.includes('form-grid'));
  const nested=instructionFixture();nested.plan.groups.push({id:'nested',title:'Вложенный',parentId:'fields',order:1,requirementIds:['r1']});assert.equal(validateFormPlan(nested.plan,context).valid,false);
});
