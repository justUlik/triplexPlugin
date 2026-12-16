const {test}=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const os=require('node:os');
const path=require('node:path');
const runtime=import('../cli-runtime.mjs');

test('minimal profile is restrictive, versioned and leaves inherited policies unmodified',async()=>{
  const {loadCliProfile,getProfileDescriptor}=await runtime;
  const {settings,descriptor}=loadCliProfile();
  assert.equal(settings.memory.enableManagedAutoMemory,false);
  assert.equal(settings.memory.enableManagedAutoDream,false);
  assert.equal(settings.memory.enableAutoSkill,false);
  assert.equal(settings.memory.enableTeamMemory,false);
  assert.equal(settings.memory.enableTeamMemorySync,false);
  assert.equal(settings.model.skipStartupContext,true);
  assert.equal(typeof settings.context.fileName,'string');
  assert.equal(settings.context.loadFromIncludeDirectories,false);
  assert.deepEqual(settings.skills.disabledLevels,['project','user','extension','bundled']);
  assert.deepEqual(settings.mcp.excluded,['*']);
  assert.equal(settings.ide.enabled,false);
  assert.equal(settings.tools.todoWrite.enabled,false);
  for(const tool of ['run_shell_command','read_file','exec','tool_call','agent','skill','write_file','edit'])assert.equal(settings.tools.disabled.includes(tool),true);
  assert.equal(Object.hasOwn(settings,'permissions'),false);
  assert.equal(Object.hasOwn(settings,'hooks'),false);
  assert.equal(Object.hasOwn(settings,'extensions'),false);
  assert.equal(descriptor.version,'1.0.0');assert.match(descriptor.hash,/^[a-f0-9]{64}$/);
  assert.deepEqual(getProfileDescriptor(),{id:'plugin-cli-v1',version:'1.0.0',hash:descriptor.hash,template:'cli-profile.json'});
});

test('runner writes only a fresh local profile and runtime, preserves auth/env and cleans success',async()=>{
  const {createCliRunner,loadCliProfile}=await runtime;
  const isolated=fs.mkdtempSync(path.join(os.tmpdir(),'chattodesign-test-'));
  const fakeHome=path.join(isolated,'home');fs.mkdirSync(path.join(fakeHome,'.gigacode'),{recursive:true});
  const globalFile=path.join(fakeHome,'.gigacode','settings.json');const globalContent='{"permissions":{"deny":["Read"]}}';fs.writeFileSync(globalFile,globalContent);
  const env={PATH:'/minimal/path',HOME:fakeHome,GIGACODE_HOME:path.join(fakeHome,'.gigacode'),API_TOKEN:'do-not-log',GIGACODE_RUNTIME_DIR:'/old-runtime'};
  const originalEnv={...env};let cwd;
  try{
    const runner=createCliRunner({env,homeDir:fakeHome,tempRoot:isolated,execute(command,args,options,callback){
      cwd=options.cwd;
      assert.equal(command,'gigacode');assert.deepEqual(args,['-p','Только JSON','--output-format','json']);
      assert.equal(cwd.startsWith(isolated+path.sep+'chattodesign-cli-'),true);
      assert.notEqual(cwd,process.cwd());
      assert.deepEqual(JSON.parse(fs.readFileSync(path.join(cwd,'.gigacode','settings.json'),'utf8')),loadCliProfile().settings);
      assert.equal(fs.existsSync(path.join(cwd,loadCliProfile().settings.context.fileName)),false);
      assert.equal(options.env.HOME,env.HOME);assert.equal(options.env.GIGACODE_HOME,env.GIGACODE_HOME);assert.equal(options.env.API_TOKEN,env.API_TOKEN);
      assert.equal(options.env.GIGACODE_RUNTIME_DIR,path.join(cwd,'.runtime'));
      assert.equal(options.timeout,300000);assert.equal(options.maxBuffer,512*1024);
      assert.equal(options.env!==env,true);
      callback(null,'{"ok":true}');
    }});
    assert.equal(await runner('Только JSON'),'{"ok":true}');
    assert.equal(fs.existsSync(cwd),false);
    assert.deepEqual(env,originalEnv);assert.equal(fs.readFileSync(globalFile,'utf8'),globalContent);
    assert.deepEqual(fs.readdirSync(isolated),['home']);
  }finally{fs.rmSync(isolated,{recursive:true,force:true});}
});

test('PATH failure retries ~/.local/bin only for ENOENT and cleans all attempts',async()=>{
  const {createCliRunner}=await runtime;const commands=[];let cwd;
  const runner=createCliRunner({env:{PATH:'/missing'},homeDir:'/sample-user',execute(command,args,options,callback){
    commands.push(command);cwd=options.cwd;
    if(commands.length===1){const error=new Error('not found');error.code='ENOENT';callback(error,'');}
    else callback(null,'done');
  }});
  assert.equal(await runner('probe'),'done');assert.deepEqual(commands,['gigacode','/sample-user/.local/bin/gigacode']);assert.equal(fs.existsSync(cwd),false);
  let attempts=0;
  const noRetry=createCliRunner({env:{},execute(command,args,options,callback){attempts++;const error=new Error('auth');error.code=1;callback(error,'partial');}});
  await assert.rejects(noRetry('probe'),error=>error.raw==='partial');assert.equal(attempts,1);
});

test('explicit binary must be absolute, never falls back, and failure keeps bounded stdout without secrets',async()=>{
  const {createCliRunner}=await runtime;let called=false;
  const invalid=createCliRunner({env:{CHAT_TO_DESIGN_GIGACODE_BIN:'relative/gigacode'},execute(){called=true;}});
  await assert.rejects(invalid('probe'),/абсолютным/);assert.equal(called,false);
  let cwd,count=0;
  const explicit=createCliRunner({env:{CHAT_TO_DESIGN_GIGACODE_BIN:'/custom/gigacode'},execute(command,args,options,callback){
    count++;cwd=options.cwd;assert.equal(command,'/custom/gigacode');const error=new Error('secret stderr');error.code='ENOENT';callback(error,'{"ok":true}');
  }});
  await assert.rejects(explicit('probe'),error=>{assert.equal(error.raw,'{"ok":true}');assert.doesNotMatch(error.message,/secret/);return true;});
  assert.equal(count,1);assert.equal(fs.existsSync(cwd),false);
});

test('timeout, synchronous spawn failure and oversized partial stdout clean working directories',async()=>{
  const {createCliRunner}=await runtime;
  for(const kind of ['timeout','throw','oversize']){
    let cwd;
    const runner=createCliRunner({env:{},execute(command,args,options,callback){
      cwd=options.cwd;const error=new Error('private-detail');
      if(kind==='throw')throw error;
      error.killed=kind==='timeout';callback(error,kind==='oversize'?'x'.repeat(512*1024+1):'partial');
    }});
    await assert.rejects(runner('probe'),error=>{assert.doesNotMatch(error.message,/private-detail/);if(kind==='timeout')assert.match(error.message,/5 минут/);if(kind==='oversize')assert.equal(error.raw,undefined);return true;});
    assert.equal(fs.existsSync(cwd),false);
  }
});

test('bridge preserves public runner API and rejects blank or oversized input before spawn',async()=>{
  const {createCliRunner,runGigaCode}=await runtime;
  const bridge=await import('../bridge.mjs');assert.equal(bridge.runGigaCode,runGigaCode);
  let called=false;const runner=createCliRunner({execute(){called=true;}});
  await assert.rejects(runner(' '),/prompt/);await assert.rejects(runner('x'.repeat(48001)),/prompt/);assert.equal(called,false);
});

test('oversized CLI stdout reports the buffer limit rather than authorization or timeout',async()=>{
 const {createCliRunner}=await runtime;
 const runner=createCliRunner({execute:(command,args,options,callback)=>callback(Object.assign(new Error('private stderr'),{code:'ERR_CHILD_PROCESS_STDIO_MAXBUFFER'}),'partial')});
 await assert.rejects(runner('probe'),error=>{assert.equal(error.cliOutputCode,'STDIO_LIMIT');assert.equal(error.status,502);assert.match(error.message,/512 КиБ/);assert.doesNotMatch(error.message,/private stderr/);return true;});
});
