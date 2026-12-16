import {spawn} from 'node:child_process';
import {openSync,closeSync,readFileSync,statSync} from 'node:fs';
import {join} from 'node:path';

// A regular stdout file avoids Node CLI process.exit() dropping an unflushed pipe tail.
// This executor retains execFile's callback interface for the isolated CLI runner.
export function executeCliToFile(command,args,options,callback){
  const path=join(options.cwd,'cli-stdout.json');
  let fd;
  try{fd=openSync(path,'w',0o600);}catch(error){callback(error,'');return;}
  let child,finished=false,failure=null,timeout,poll,force;
  const stop=error=>{if(finished||failure)return;failure=error;child.kill();force=setTimeout(()=>{if(!finished)child.kill('SIGKILL');},1000);};
  function done(error){
    if(finished)return;finished=true;
    clearTimeout(timeout);clearInterval(poll);clearTimeout(force);
    try{closeSync(fd);}catch{}
    let stdout='';
    try{
      if(statSync(path).size>options.maxBuffer)error=Object.assign(new Error('CLI stdout limit'),{code:'ERR_CHILD_PROCESS_STDIO_MAXBUFFER'});
      else stdout=readFileSync(path,'utf8');
    }catch(readError){error=error||readError;}
    callback(error,stdout);
  }
  try{child=spawn(command,args,{cwd:options.cwd,env:options.env,windowsHide:options.windowsHide,stdio:['ignore',fd,'pipe']});}
  catch(error){done(error);return;}
  let stderrBytes=0;
  child.stderr.on('data',chunk=>{stderrBytes+=chunk.length;if(stderrBytes>options.maxBuffer)stop(Object.assign(new Error('CLI stderr limit'),{code:'ERR_CHILD_PROCESS_STDIO_MAXBUFFER'}));});
  child.once('error',error=>done(error));
  child.once('close',(code,signal)=>done(failure||(code===0?null:Object.assign(new Error('CLI process failed'),{code,signal}))));
  timeout=setTimeout(()=>stop(Object.assign(new Error('CLI timeout'),{killed:true})),options.timeout);
  poll=setInterval(()=>{
    try{if(statSync(path).size>options.maxBuffer)stop(Object.assign(new Error('CLI stdout limit'),{code:'ERR_CHILD_PROCESS_STDIO_MAXBUFFER'}));}
    catch(error){stop(error);}
  },25);
}
