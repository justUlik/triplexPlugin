import {randomBytes} from 'node:crypto';
import {createServer} from 'node:http';
import {fileURLToPath} from 'node:url';
import {prepare,evaluate,evaluatePrepared,assertPayload,limits} from './core.mjs';
import {runGigaCode} from './cli-runtime.mjs';
export {runGigaCode} from './cli-runtime.mjs';

export const host='127.0.0.1',port=43128;
function reply(response,status,body) {response.writeHead(status,{'Content-Type':'application/json','Cache-Control':'no-store'});response.end(JSON.stringify(body));}
export function createBridgeServer(connectionToken,{runner=runGigaCode}={}) {
  if(typeof connectionToken!=='string'||!connectionToken)throw new Error('Нужен непустой токен подключения.');
  let running=false;
  return createServer(async(request,response)=>{
    const origin=request.headers.origin;
    if(request.headers.host!==host+':'+port || (origin&&origin!=='null'&&!/^https?:\/\/(?:127\.0\.0\.1|localhost)(?::\d+)?$/.test(origin))){reply(response,403,{error:'Доступен только локальный интерфейс плагина.'});return;}
    if(origin)response.setHeader('Access-Control-Allow-Origin',origin);
    response.setHeader('Vary','Origin');
    if(!['/health','/prepare','/run','/replay'].includes(request.url)){reply(response,404,{error:'Маршрут не найден.'});return;}
    if(request.method==='OPTIONS'){response.writeHead(204,{'Access-Control-Allow-Methods':'POST','Access-Control-Allow-Headers':'Authorization, Content-Type','Access-Control-Allow-Private-Network':'true'});response.end();return;}
    if(request.method!=='POST'||request.headers.authorization!=='Bearer '+connectionToken){reply(response,401,{error:'Введите действующий код подключения экспериментального моста.'});return;}
    let body;
    try {
      const chunks=[];let bytes=0;
      const bodyLimit=request.url==='/replay'?limits.replayBody:limits.body;
      for await(const chunk of request){bytes+=chunk.length;if(bytes>bodyLimit){const e=new Error('Тело запроса превышает лимит маршрута '+bodyLimit+' байт.');e.status=413;throw e;}chunks.push(chunk);}
      body=JSON.parse(Buffer.concat(chunks).toString('utf8'));
      if(!body||typeof body!=='object'||Array.isArray(body))throw new Error('Нужен JSON-объект запроса.');
    }catch(error){reply(response,error.status||400,{error:error.status?error.message:'Некорректный JSON запроса.'});return;}
    if(request.url==='/health'){
      if(Object.keys(body).length){reply(response,400,{error:'health принимает только пустой объект.'});return;}
      reply(response,200,{ok:true,service:'ChatToDesign experimental',stages:['E0','E2','E3','E6','E7'],canvasStages:['E1','E4','E5'],running});return;
    }
    let prepared;
    try {
      assertPayload(body,{replay:request.url==='/replay'});
      if(request.url==='/replay'){reply(response,200,{...evaluate(body),metrics:{elapsedMs:0,cliCalled:false}});return;}
      prepared=prepare(body);
      if(request.url==='/prepare'){reply(response,200,prepared);return;}
    }catch(error){reply(response,error.status||400,{error:error.message});return;}
    if(running){reply(response,409,{error:'GigaCode уже обрабатывает запрос.'});return;}
    running=true;const startedAt=Date.now();
    try {
      const raw=await runner(prepared.prompt);
      const answer=evaluatePrepared(prepared,raw);
      reply(response,200,{...answer,metrics:{elapsedMs:Date.now()-startedAt,promptCharacters:prepared.promptCharacters,resultCharacters:answer.result.length,rawCharacters:raw.length,cliCalled:true}});
    }catch(error){
      const message=error.status?error.message:'Не удалось получить ответ GigaCode CLI. Проверьте запуск, авторизацию и доступность модели.';
      let diagnostics={};
      if(typeof error.raw==='string'&&Buffer.byteLength(error.raw,'utf8')<=limits.raw){
        diagnostics=evaluatePrepared(prepared,error.raw);
        diagnostics.validation={...diagnostics.validation,valid:false,errors:[...diagnostics.validation.errors,'CLI завершился с ошибкой; частичный stdout не подтверждает успех.']};
      }
      reply(response,error.status||502,{...prepared,...diagnostics,error:message,...(error.cliOutputCode?{cliFailureCode:error.cliOutputCode}:{}),metrics:{elapsedMs:Date.now()-startedAt,cliCalled:true}});
    }
    finally{running=false;}
  });
}
if(process.argv[1]&&fileURLToPath(import.meta.url)===process.argv[1]) {
  const token=randomBytes(24).toString('hex');
  const server=createBridgeServer(token);
  server.on('error',error=>{console.error('Не удалось запустить экспериментальный мост:',error.message);process.exitCode=1;});
  server.listen(port,host,()=>{console.log('Экспериментальный мост: http://'+host+':'+port);console.log('Код подключения: '+token);});
}
