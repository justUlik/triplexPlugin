const {test}=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const path=require('node:path');
const root=path.join(__dirname,'..');
test('experimental folder matches the laboratory layout and the built UI is standalone',()=>{
  for(const file of ['package.json','package-lock.json','bridge.mjs','cli-profile.json','cli-runtime.mjs','core.mjs','form-plan.mjs','pipeline.mjs','plugin.config.ts','main.js','manifest.json','README.md','knowledge/triplex-components.json','scripts/sync-triplex-knowledge.mjs','ui/app.css','ui/App.jsx','ui/index.jsx','ui/ui.html','ui/ui.js']){
    assert.equal(fs.existsSync(path.join(root,file)),true,file);
  }
  const manifest=JSON.parse(fs.readFileSync(path.join(root,'manifest.json'),'utf8'));
  assert.equal(manifest.ui,'./ui/ui.html');
  assert.equal(manifest.main,'./main.js');
  const template=fs.readFileSync(path.join(root,'ui','ui.html'),'utf8');
  assert.match(template,/<div id="root"><\/div>/);
  assert.doesNotMatch(template,/<script/);
  const builtManifest=JSON.parse(fs.readFileSync(path.join(root,'manifest.built.json'),'utf8'));
  assert.equal(builtManifest.main,manifest.main);
  assert.equal(builtManifest.id,manifest.id);
  assert.equal(builtManifest.ui,'./ui/ui.built.html');
  const built=fs.readFileSync(path.resolve(root,builtManifest.ui),'utf8');
  assert.match(built,/<script>/);
  assert.match(built,/button\.primary/);
  assert.match(built,/43128/);
  assert.doesNotMatch(built,/<script[^>]+src=/);
  assert.equal(fs.existsSync(path.join(root,'ui.html')),false);
  assert.equal(fs.existsSync(path.join(root,'ui.js')),false);
  const pkg=JSON.parse(fs.readFileSync(path.join(root,'package.json'),'utf8'));
  assert.equal(pkg.dependencies.react,'18.3.1');
  assert.equal(pkg.dependencies['react-dom'],'18.3.1');
  assert.equal(pkg.scripts.devb,'plugin-cli dev');
  assert.equal(pkg.devDependencies.esbuild,'0.24.2');
  assert.equal(pkg.devDependencies['@pixso/plugin-cli'],'1.0.10');
});
