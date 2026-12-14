import { readFileSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
const root = new URL('../', import.meta.url);
const args = process.argv.slice(2);
let target = 'legacy';
let check = false;
for (let i = 0; i < args.length; i++) {
  if (args[i] === '--check') check = true;
  else if (args[i] === '--target') target = args[++i];
  else if (args[i].startsWith('--target=')) target = args[i].slice('--target='.length);
  else throw Error('Unknown argument: ' + args[i]);
}
if (!['legacy', 'v2'].includes(target)) throw Error('Target must be legacy or v2.');
const knowledge = JSON.parse(readFileSync(new URL('knowledge/triplex-components.json', root), 'utf8'));
const names = new Set();
for (const entry of knowledge.components) {
  if (!entry.name || !entry.use || !entry.source || !entry.storybook || names.has(entry.name)) throw Error('Invalid knowledge entry: ' + entry.name);
  names.add(entry.name);
}
if (target === 'v2') {
  const overrides = JSON.parse(readFileSync(new URL('v2/knowledge/triplex-overrides.json', root), 'utf8'));
  const hasOnly = (value, allowed) => value && typeof value === 'object' && !Array.isArray(value) && Object.keys(value).every(key => allowed.includes(key));
  if (!hasOnly(overrides, ['baseVersion', 'version', 'components']) || overrides.baseVersion !== knowledge.version ||
      typeof overrides.version !== 'string' || !overrides.version.trim() || !Array.isArray(overrides.components)) throw Error('Invalid or stale v2 Triplex overrides.');
  const seen = new Set();
  for (const override of overrides.components) {
    const entry = knowledge.components.find(component => component.name === override?.name);
    if (!hasOnly(override, ['name', 'expectedAvoid', 'avoid']) || !entry || seen.has(override.name) ||
        typeof override.avoid !== 'string' || !override.avoid.trim() || typeof override.expectedAvoid !== 'string' ||
        entry.avoid !== override.expectedAvoid) throw Error('Invalid, duplicate or stale v2 component override: ' + override?.name);
    seen.add(override.name);
    entry.avoid = override.avoid;
  }
  if (knowledge.components.some(entry => /запрещ|запрет/i.test(entry.avoid || ''))) throw Error('Unresolved project prohibition in v2 Triplex knowledge.');
  knowledge.version = overrides.version;
}
const path = fileURLToPath(new URL(target === 'v2' ? 'v2/main.js' : 'main.js', root));
const start = '// BEGIN GENERATED TRIPLEX KNOWLEDGE';
const end = '// END GENERATED TRIPLEX KNOWLEDGE';
const instruction = target === 'v2'
  ? '// Edit knowledge/triplex-components.json and v2/knowledge/triplex-overrides.json, then run node scripts/sync-triplex-knowledge.mjs --target v2.'
  : '// Edit knowledge/triplex-components.json, then run node scripts/sync-triplex-knowledge.mjs.';
const block = `${start}\n${instruction}\nconst triplexKnowledge = ${JSON.stringify(knowledge, null, 2)};\n${end}`;
const source = readFileSync(path, 'utf8');
const first = source.indexOf(start), last = source.indexOf(end);
if ((first < 0) !== (last < 0)) throw Error('Incomplete generated block');
const updated = first < 0 ? block + '\n\n' + source : source.slice(0, first) + block + source.slice(last + end.length);
if (check) {
  if (updated !== source) throw Error('Embedded Triplex knowledge is stale. Run node scripts/sync-triplex-knowledge.mjs' + (target === 'v2' ? ' --target v2' : '') + '.');
} else writeFileSync(path, updated);
console.log(`Triplex knowledge (${target}): ${names.size} components (${knowledge.version})`);
