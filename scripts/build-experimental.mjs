import {readFileSync,writeFileSync} from 'node:fs';
const check=process.argv.includes('--check');
if(process.argv.slice(2).some(a=>a!=='--check'))throw new Error('Unknown argument');
const target=new URL('../experimental/ui.html',import.meta.url);
const source=readFileSync(target,'utf8');
const body=readFileSync(new URL('../experimental/ui.js',import.meta.url),'utf8').trim();
const start='// BEGIN LAB UI',end='// END LAB UI';
const a=source.indexOf(start),b=source.indexOf(end);
if(a<0||b<a)throw new Error('Missing lab UI markers');
const next=source.slice(0,a)+start+'\n'+body+'\n'+source.slice(b);
if(check){if(next!==source)throw new Error('Run node scripts/build-experimental.mjs');}
else writeFileSync(target,next);
console.log(check?'Experimental UI is current.':'Experimental UI built.');
