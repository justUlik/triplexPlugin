// Explicit live checks, independent from Pixso gates. Never run from unit tests.
import {writeFileSync} from 'node:fs';
import {randomBytes} from 'node:crypto';
import {createBridgeServer} from '../experimental/bridge.mjs';
import {getProfileDescriptor} from '../experimental/cli-runtime.mjs';

const args=process.argv.slice(2);
if(!args.includes('--live'))throw new Error('Для реального обращения к модели укажите --live.');
for(let i=0;i<args.length;i++){
  if(args[i]==='--live')continue;
  if(['--case','--out'].includes(args[i])&&args[i+1]){i++;continue;}
  throw new Error('Неизвестный аргумент: '+args[i]);
}
const option=(name,fallback)=>{const index=args.indexOf(name);return index<0?fallback:args[index+1];};
const name=option('--case','E0');
const cases={
  E0:{stage:'E0',input:{}},
  delivery:{stage:'E2',input:{text:'Нужна форма заявки на доставку. Имя получателя обязательно. Способ получения — самовывоз или курьер. Адрес показывается и обязателен только для курьера. После отправки показать подтверждение заявки.'}},
  equipment:{stage:'E2',input:{text:'Нужна форма бронирования оборудования. Выбор оборудования, начало и окончание бронирования обязательны. Требование А: бронирование подтверждается сразу. Требование Б: каждое бронирование сначала согласовывает администратор.'}}
};
if(!Object.hasOwn(cases,name))throw new Error('Допустимые --case: E0, delivery, equipment.');
const token=randomBytes(24).toString('hex');
const profileBefore={...getProfileDescriptor(),source:'template-before-run',effectiveSettingsVerified:false};
const server=createBridgeServer(token);
const response=await new Promise(resolve=>{
  const bytes=Buffer.from(JSON.stringify(cases[name]));
  const request={url:'/run',method:'POST',headers:{host:'127.0.0.1:43128',origin:'null',authorization:'Bearer '+token},async *[Symbol.asyncIterator](){yield bytes;}};
  const reply={setHeader(){},writeHead(status){this.status=status;},end(raw){resolve({status:this.status,data:JSON.parse(raw)});}};
  server.emit('request',request,reply);
});
const {data}=response;
let events=[];
try{const parsed=JSON.parse(data.raw);events=Array.isArray(parsed)?parsed:[parsed];}catch{}
const init=events.find(e=>e.type==='system'&&e.subtype==='init');
const result=events.findLast(e=>e.type==='result');
const models=Object.fromEntries(Object.entries(result?.stats?.models||{}).map(([key,value])=>[key,{api:value.api,tokens:value.tokens,bySource:value.bySource}]));
const report={
  checkedAt:new Date().toISOString(),case:name,httpTransport:'server.emit (no socket / Pixso UI)',status:response.status,
  profile:profileBefore,profileTemplateChangedDuringRun:getProfileDescriptor().hash!==profileBefore.hash,skill:data.skill,promptCharacters:data.promptCharacters,metrics:data.metrics,
  validation:data.validation,error:data.error,
  cli:{model:init?.model,tools:init?.tools,agents:init?.agents,usage:result?.usage,durationMs:result?.duration_ms,durationApiMs:result?.duration_api_ms,models,toolCalls:result?.stats?.tools?.totalCalls,nativeSkillCalls:result?.stats?.skills?.totalCalls}
};
if(option('--out'))writeFileSync(option('--out'),JSON.stringify(report,null,2)+'\n');
console.log(JSON.stringify(report,null,2));
if(response.status!==200||!data.validation?.valid)process.exitCode=1;
