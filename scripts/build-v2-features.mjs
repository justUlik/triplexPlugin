import {readFileSync,writeFileSync} from 'node:fs';
const root=new URL('../',import.meta.url);
const check=process.argv.includes('--check');
if(process.argv.slice(2).some(a=>a!=='--check'))throw new Error('Unknown build argument');
function embed(path,start,end,files,insert){
  const target=new URL(path,root),source=readFileSync(target,'utf8');
  const body=files.map(file=>`// Source: ${file}\n`+readFileSync(new URL(file,root),'utf8').trim()).join('\n\n');
  const block=`${start}\n${body}\n${end}`;
  const a=source.indexOf(start),b=source.indexOf(end);
  if((a<0)!==(b<0))throw new Error('Incomplete generated feature block: '+path);
  const next=a>=0?source.slice(0,a)+block+source.slice(b+end.length):insert(source,block);
  if(check){if(next!==source)throw new Error('Features stale: run node scripts/build-v2-features.mjs');}
  else writeFileSync(target,next);
}
embed('v2/main.js','// BEGIN GENERATED WORKSPACE FEATURES','// END GENERATED WORKSPACE FEATURES',
  ['v2/features/workspace.js','v2/features/documents.js','v2/features/forms.js','v2/features/userflow.js'],(source,block)=>source.trimEnd()+'\n\n'+block+'\n');
embed('v2/ui.html','// BEGIN GENERATED WORKSPACE UI','// END GENERATED WORKSPACE UI',
  ['v2/features/workspace-ui.js'],(source,block)=>{
    const at=source.lastIndexOf('</script>');if(at<0)throw new Error('Missing UI script');
    return source.slice(0,at)+block+'\n'+source.slice(at);
  });
console.log(check?'Workspace feature build is current.':'Workspace features embedded into v2/main.js and ui.html.');
