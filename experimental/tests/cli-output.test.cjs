const {test}=require('node:test');const assert=require('node:assert/strict');
const fs=require('node:fs');const os=require('node:os');const path=require('node:path');
const executor=import('../cli-output.mjs');
async function run(t,script,overrides={}){
 const cwd=fs.mkdtempSync(path.join(os.tmpdir(),'cli-file-test-'));t.after(()=>fs.rmSync(cwd,{recursive:true,force:true}));
 const {executeCliToFile}=await executor;
 return new Promise(resolve=>executeCliToFile(process.execPath,['-e',script],{cwd,env:process.env,maxBuffer:512*1024,timeout:5000,windowsHide:true,...overrides},(error,stdout)=>resolve({error,stdout,cwd})));
}
test('direct file stdout preserves a long JSON envelope when the CLI exits without draining a pipe',async t=>{
 const {error,stdout}=await run(t,`process.stdout.write(JSON.stringify([{type:'assistant',message:{content:[{type:'thinking',thinking:'Ж'.repeat(24000)}]}},{type:'result',result:'{"ok":true}'}]));process.exit(0);`);
 assert.equal(error,null);assert.ok(Buffer.byteLength(stdout)>8192);
 const {evaluate}=await import('../core.mjs');assert.equal(evaluate({stage:'E0',raw:stdout}).validation.valid,true);
});
test('file executor rejects oversized output and never reads an unbounded file into memory',async t=>{
 const {error,stdout}=await run(t,`require('node:fs').writeSync(1,'x'.repeat(600000));process.exit(0);`);
 assert.equal(error.code,'ERR_CHILD_PROCESS_STDIO_MAXBUFFER');assert.equal(stdout,'');
});
test('file executor reports timeout and preserves completed stdout for diagnostics',async t=>{
 const {error,stdout}=await run(t,`process.stdout.write('partial');setInterval(()=>{},1000);`,{timeout:500});
 assert.equal(error.killed,true);assert.equal(stdout,'partial');
});
test('file executor preserves failing exit status without exposing stderr',async t=>{
 const {error,stdout}=await run(t,`require('node:fs').writeSync(1,'partial');process.stderr.write('private detail');process.exit(2);`);
 assert.equal(error.code,2);assert.equal(stdout,'partial');assert.doesNotMatch(error.message,/private detail/);
});

test('isolated CLI runner reads the file completely before removing its temporary workdir',async t=>{
 const {createCliRunner}=await import('../cli-runtime.mjs'),{executeCliToFile}=await executor;
 let workdir;
 const runner=createCliRunner({execute:(command,args,options,callback)=>{workdir=options.cwd;executeCliToFile(process.execPath,['-e',`process.stdout.write(JSON.stringify({result:JSON.stringify({ok:true}),padding:'x'.repeat(24000)}));process.exit(0);`],options,callback);}});
 const stdout=await runner('Проверка транспорта без модели');assert.equal(JSON.parse(stdout).result,'{"ok":true}');assert.ok(stdout.length>8192);assert.equal(fs.existsSync(workdir),false);
});
