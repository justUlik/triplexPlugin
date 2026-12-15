import {readFileSync,writeFileSync} from 'node:fs';
import {fileURLToPath} from 'node:url';

const root=new URL('../',import.meta.url);
const start='// BEGIN GENERATED LAB TRIPLEX KNOWLEDGE';
const end='// END GENERATED LAB TRIPLEX KNOWLEDGE';
const normalize=value=>value.trim().toLowerCase().replace(/[\s_-]+/g,'');
export function validateKnowledge(knowledge){
  if(!knowledge||typeof knowledge!=='object'||Array.isArray(knowledge))throw new Error('Knowledge must be an object.');
  for(const key of ['version','libraryVersion','source'])if(typeof knowledge[key]!=='string'||!knowledge[key].trim())throw new Error('Missing knowledge metadata: '+key);
  if(!Array.isArray(knowledge.components)||!knowledge.components.length)throw new Error('Knowledge components must be a non-empty array.');
  const names=new Set(),aliases=new Map();
  for(const entry of knowledge.components){
    if(!entry||typeof entry!=='object'||Array.isArray(entry))throw new Error('Invalid component entry.');
    for(const key of ['name','use','source','storybook'])if(typeof entry[key]!=='string'||!entry[key].trim())throw new Error('Missing component field: '+key);
    if(names.has(entry.name))throw new Error('Duplicate component: '+entry.name);
    names.add(entry.name);
    if(entry.aliases!==undefined&&(!Array.isArray(entry.aliases)||entry.aliases.some(a=>typeof a!=='string'||!a.trim())))throw new Error('Invalid aliases: '+entry.name);
    for(const alias of [entry.name,...(entry.aliases||[])]){
      const key=normalize(alias),owner=aliases.get(key);
      if(owner&&owner!==entry.name)throw new Error('Ambiguous component alias: '+alias);
      aliases.set(key,entry.name);
    }
  }
  return knowledge;
}
export function replaceKnowledgeBlock(source,knowledge){
  validateKnowledge(knowledge);
  const count=marker=>source.split(marker).length-1;
  if(count(start)!==count(end)||count(start)>1)throw new Error('Incomplete or duplicate generated knowledge markers.');
  const first=source.indexOf(start),last=source.indexOf(end);
  if(first>=0&&last<first)throw new Error('Knowledge markers are reversed.');
  const block=start+'\n// Source: knowledge/triplex-components.json; run npm run sync:knowledge.\nconst labTriplexKnowledge = '+JSON.stringify(knowledge,null,2)+';\n'+end;
  return first<0?block+'\n\n'+source:source.slice(0,first)+block+source.slice(last+end.length);
}
if(process.argv[1]&&fileURLToPath(import.meta.url)===process.argv[1]){
  if(process.argv.slice(2).some(a=>a!=='--check'))throw new Error('Only --check is supported; this script targets experimental only.');
  const path=new URL('main.js',root);
  const source=readFileSync(path,'utf8');
  const knowledge=JSON.parse(readFileSync(new URL('knowledge/triplex-components.json',root),'utf8'));
  const next=replaceKnowledgeBlock(source,knowledge);
  if(process.argv.includes('--check')){if(source!==next)throw new Error('Experimental knowledge is stale. Run npm run sync:knowledge.');}
  else writeFileSync(path,next);
  console.log('Experimental Triplex knowledge: '+knowledge.components.length+' components ('+knowledge.version+').');
}
