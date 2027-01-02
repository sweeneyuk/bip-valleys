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
  // a settled world saved by the first version (no `before`) still loads, and reports what survived hard times
  const W=makeWorld({seed:3});for(let i=0;i<1500;i++)W.step();
  const known=W.valleys.map((_,v)=>W.phrasebook(v).map(x=>x.word));
  fs.writeFileSync(path.join(dir,'world.json'),JSON.stringify({gen:W.gen,valleys:W.valleys,understood:W.understood,opt:W.opt,history:[],chronicle:[],known,born:123}));
  const press=()=>fetch(url.replace('state','do/rivals'),{method:'POST',headers:{'x-bip':'1'}});
  p=start();await sleep(500);assert.strictEqual((await state()).born,123,'old save was not loaded');
  await press();await press();
  let told=[];                               // the world is random after loading, so wait for each valley to settle
  for(let i=0;i<300&&told.length<3;i++){await sleep(100);
    told=(await state()).chronicle.filter(e=>/since before the hard times: [0-4] of 4/.test(e.text))}
  p.kill('SIGTERM');assert.strictEqual(told.length,3,'expected one recovery line per valley');
  console.log('OK');
})().catch(e=>{console.error(e);process.exit(1)});
