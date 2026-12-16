import {executeCliToFile} from './cli-output.mjs';
import {createHash} from 'node:crypto';
import {existsSync,mkdirSync,mkdtempSync,readFileSync,rmSync,writeFileSync} from 'node:fs';
import {homedir,tmpdir} from 'node:os';
import {isAbsolute,join} from 'node:path';
import {limits} from './core.mjs';

const profileURL=new URL('./cli-profile.json',import.meta.url);
export const profileVersion='1.0.0';
export function loadCliProfile() {
  const source=readFileSync(profileURL,'utf8');
  const settings=JSON.parse(source);
  if(settings.context?.fileName!=='__CHAT_TO_DESIGN_NO_CONTEXT__.md')throw new Error('Профиль CLI должен использовать явное имя пустого контекста.');
  return {settings,descriptor:{name:'chattodesign-minimal',version:profileVersion,hash:createHash('sha256').update(source).digest('hex')}};
}
export function getProfileDescriptor() {
  const {descriptor}=loadCliProfile();
  return {id:'plugin-cli-v1',version:descriptor.version,hash:descriptor.hash,template:'cli-profile.json'};
}

function cliFailure(error,stdout) {
  const oversized=error.code==='ERR_CHILD_PROCESS_STDIO_MAXBUFFER';
  const failure=new Error(oversized?'Ответ GigaCode CLI превысил буфер 512 КиБ. Частичный stdout не принят.':error.code==='ENOENT'?'GigaCode CLI не найден в PATH или ~/.local/bin.':error.killed?'GigaCode CLI не ответил за 5 минут.':'Ошибка запуска GigaCode CLI. Проверьте авторизацию и неинтерактивный запуск.');
  failure.status=502;
  failure.cliOutputCode=oversized?'STDIO_LIMIT':error.killed?'CLI_TIMEOUT':'CLI_PROCESS_ERROR';
  if(typeof stdout==='string'&&Buffer.byteLength(stdout,'utf8')<=limits.raw)failure.raw=stdout;
  return failure;
}

// Settings are additive restrictions in normal mode. User/system policy and auth
// remain inherited; this is a dedicated cwd, not native security containment.
export function createCliRunner({execute=executeCliToFile,env=process.env,homeDir=homedir(),tempRoot=tmpdir()}={}) {
  return async function run(prompt) {
    if(typeof prompt!=='string'||!prompt.trim()||prompt.length>limits.prompt)throw new Error('Нужен непустой prompt в пределах бюджета CLI.');
    const explicit=env.CHAT_TO_DESIGN_GIGACODE_BIN;
    if(explicit!==undefined&&(typeof explicit!=='string'||!isAbsolute(explicit)||explicit.includes('\0')))throw new Error('CHAT_TO_DESIGN_GIGACODE_BIN должен быть абсолютным путём к CLI.');
    const {settings}=loadCliProfile();
    const workdir=mkdtempSync(join(tempRoot,'chattodesign-cli-'));
    try {
      const settingsDir=join(workdir,'.gigacode');
      mkdirSync(settingsDir,{mode:0o700});
      writeFileSync(join(settingsDir,'settings.json'),JSON.stringify(settings,null,2)+'\n',{mode:0o600});
      if(existsSync(join(workdir,settings.context.fileName)))throw new Error('В рабочей папке неожиданно найден файл контекста CLI.');
      const runtimeDir=join(workdir,'.runtime');
      mkdirSync(runtimeDir,{mode:0o700});
      const options={cwd:workdir,env:{...env,GIGACODE_RUNTIME_DIR:runtimeDir},timeout:300000,maxBuffer:limits.raw,windowsHide:true};
      const args=['-p',prompt,'--output-format','json'];
      const fallback=join(homeDir,'.local','bin','gigacode');
      return await new Promise((resolve,reject)=>{
        const invoke=(command,canFallback)=>{
          const done=(error,stdout)=>{
            if(error?.code==='ENOENT'&&canFallback){invoke(fallback,false);return;}
            if(error){reject(cliFailure(error,stdout));return;}
            resolve(stdout);
          };
          try {execute(command,args,options,done);}catch(error){done(error,'');}
        };
        invoke(explicit||'gigacode',!explicit);
      });
    } finally {
      // Only this invocation's fresh mkdtemp directory is removed.
      rmSync(workdir,{recursive:true,force:true});
    }
  };
}

export const runGigaCode=createCliRunner();
