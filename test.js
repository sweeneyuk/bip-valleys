// node test.js : words emerge, and a saved world survives a restart.
const assert=require('assert'),fs=require('fs'),os=require('os'),path=require('path'),{spawn}=require('child_process');
const {makeWorld}=require('./app/sim.js');
for(let seed=1;seed<=10;seed++){const W=makeWorld({seed});for(let i=0;i<1500;i++)W.step();
  W.valleys.forEach((_,v)=>assert.strictEqual(new Set(W.phrasebook(v).map(p=>p.word)).size,4,'seed '+seed))}
const dir=fs.mkdtempSync(path.join(os.tmpdir(),'bip-')),port=18787,url='http://127.0.0.1:'+port+'/state';
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
const start=()=>spawn(process.execPath,[path.join(__dirname,'app/server.js')],{env:{...process.env,PORT:port,DATA_DIR:dir,SECONDS_PER_GENERATION:'0.02'},stdio:'inherit'});
const state=async()=>(await fetch(url)).json();
(async()=>{
  let p=start();await sleep(1500);const a=await state();p.kill('SIGTERM');await new Promise(r=>p.on('exit',r));
  p=start();await sleep(500);const b=await state();p.kill('SIGTERM');
  assert(a.gen>0&&b.gen>=a.gen&&a.born===b.born,'world was not restored');
  console.log('OK');
})().catch(e=>{console.error(e);process.exit(1)});
