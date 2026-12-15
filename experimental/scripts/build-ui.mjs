import {build} from 'esbuild';
import {readFileSync,writeFileSync} from 'node:fs';
import {fileURLToPath} from 'node:url';

const args=process.argv.slice(2);
if(args.some(arg=>arg!=='--check'))throw new Error('Unknown build argument');
const check=args.includes('--check');
const root=new URL('../',import.meta.url);
const css=readFileSync(new URL('ui/app.css',root),'utf8');
if(!css.includes('button.primary'))throw new Error('ui/app.css is missing laboratory styles');
const result=await build({
  absWorkingDir:fileURLToPath(root),
  entryPoints:['ui/index.jsx'],
  outfile:'lab-bundle.js',
  bundle:true,format:'iife',platform:'browser',target:'chrome90',
  minify:true,legalComments:'none',write:false,jsx:'automatic',
  define:{'process.env.NODE_ENV':'"production"'},
  loader:{'.css':'empty'}
});
const js=result.outputFiles.find(file=>file.path.endsWith('lab-bundle.js'))?.text;
if(!js)throw new Error('Expected bundled JS');
if(!js.includes('43128'))throw new Error('Bundle lost the experimental bridge address');
const html='<!doctype html>\n<html lang="ru"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>ChatToDesign · лаборатория</title>\n<style>'+css.replace(/<\/style/gi,'<\\/style')+'</style></head><body><div id="root"></div>\n<script>'+js.replace(/<\/script/gi,'<\\/script')+'</script></body></html>\n';
const target=new URL('ui/ui.built.html',root);
const manifest=JSON.parse(readFileSync(new URL('manifest.json',root),'utf8'));
const builtManifest=JSON.stringify({...manifest,ui:'./ui/ui.built.html'},null,2)+'\n';
const builtManifestPath=new URL('manifest.built.json',root);
if(check){
  if(readFileSync(target,'utf8')!==html)throw new Error('UI is stale. Run npm run build.');
  if(readFileSync(builtManifestPath,'utf8')!==builtManifest)throw new Error('Built manifest is stale. Run npm run build.');
}else{
  writeFileSync(target,html);
  writeFileSync(builtManifestPath,builtManifest);
}
console.log(check?'Experimental React UI is current.':'Experimental React UI built.');
