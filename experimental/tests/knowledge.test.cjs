const {test}=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const path=require('node:path');
const os=require('node:os');
const {execFileSync}=require('node:child_process');
const root=path.join(__dirname,'..');
const sync=import('../scripts/sync-triplex-knowledge.mjs');

test('local knowledge describes actual catalog entries without inventing available components',()=>{
  const {labCatalog}=require('../main.js');
  const catalog=labCatalog([{key:'set',type:'COMPONENT_SET',name:'Text Field',variants:[{key:'default',name:'Default'}]},{key:'opaque',name:'Custom Widget'}],'library');
  assert.deepEqual(catalog.map(c=>c.key),['set','default','opaque']);
  assert.equal(catalog[0].knowledgeName,'TextField');assert.equal(catalog[1].knowledgeName,'TextField');
  assert.equal(catalog[2].knowledgeName,undefined);
  assert.equal(typeof catalog[0].purpose,'string');assert.match(catalog[0].knowledgeSource,/^https:/);
  const knowledge=JSON.parse(fs.readFileSync(path.join(root,'knowledge','triplex-components.json'),'utf8'));
  assert.equal(knowledge.components.length,137);
  assert.doesNotMatch(knowledge.components.find(c=>c.name==='Button').avoid,/Запрещён/);
});
test('offline sync validates ambiguous names and malformed markers before generating',async()=>{
  const {validateKnowledge,replaceKnowledgeBlock}=await sync;
  const a={name:'Alpha',use:'Purpose',source:'source',storybook:'docs',aliases:['A']};
  const knowledge={version:'test',libraryVersion:'1',source:'local',components:[a]};
  assert.equal(validateKnowledge(knowledge),knowledge);
  assert.throws(()=>validateKnowledge({...knowledge,components:[a,{...a,name:'Beta',aliases:['A']}]}),/Ambiguous/);
  assert.throws(()=>validateKnowledge({...knowledge,components:[a,a]}),/Duplicate/);
  assert.throws(()=>validateKnowledge({...knowledge,version:''}),/metadata/);
  const start='// BEGIN GENERATED LAB TRIPLEX KNOWLEDGE',end='// END GENERATED LAB TRIPLEX KNOWLEDGE';
  for(const source of [start,end,end+'\n'+start,start+'\n'+end+'\n'+start+'\n'+end])assert.throws(()=>replaceKnowledgeBlock(source,knowledge),/markers/);
  const generated=replaceKnowledgeBlock('const untouched = true;\n',knowledge);
  assert.equal(replaceKnowledgeBlock(generated,knowledge),generated);
  assert.match(generated,/const untouched = true/);
});
test('sync --check is cwd-independent and never targets a main.js in working directory',()=>{
  const cwd=fs.mkdtempSync(path.join(os.tmpdir(),'experimental-knowledge-check-'));
  try{
    fs.writeFileSync(path.join(cwd,'main.js'),'do not change');
    execFileSync(process.execPath,[path.join(root,'scripts','sync-triplex-knowledge.mjs'),'--check'],{cwd});
    assert.equal(fs.readFileSync(path.join(cwd,'main.js'),'utf8'),'do not change');
  }finally{fs.rmSync(cwd,{recursive:true,force:true});}
});
