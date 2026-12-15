const {test}=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const path=require('node:path');
const root=path.join(__dirname,'..');
test('experimental folder matches the laboratory layout and the built UI is standalone',()=>{
  for(const file of ['package.json','package-lock.json','bridge.mjs','cli-profile.json','cli-runtime.mjs','core.mjs','main.js','manifest.json','README.md','knowledge/triplex-components.json','scripts/sync-triplex-knowledge.mjs','ui/app.css','ui/App.jsx','ui/index.jsx','ui/ui.html','ui/ui.js']){
    assert.equal(fs.existsSync(path.join(root,file)),true,file);
  }
  const manifest=JSON.parse(fs.readFileSync(path.join(root,'manifest.json'),'utf8'));
  assert.equal(manifest.ui,'./ui/ui.html');
  assert.equal(manifest.main,'./main.js');
  const html=fs.readFileSync(path.join(root,'ui','ui.html'),'utf8');
  assert.match(html,/<div id="root"><\/div>/);
  assert.match(html,/button\.primary/);
  assert.match(html,/43128/);
  assert.doesNotMatch(html,/<script[^>]+src=/);
  assert.doesNotMatch(html,/<link[^>]+stylesheet/);
  assert.equal(fs.existsSync(path.join(root,'ui.html')),false);
  assert.equal(fs.existsSync(path.join(root,'ui.js')),false);
  const pkg=JSON.parse(fs.readFileSync(path.join(root,'package.json'),'utf8'));
  assert.equal(pkg.dependencies.react,'18.3.1');
  assert.equal(pkg.dependencies['react-dom'],'18.3.1');
  assert.equal(pkg.devDependencies.esbuild,'0.24.2');
});
