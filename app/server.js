// Keeps the world alive, saves it, and serves the page. No dependencies.
const http=require('http'),fs=require('fs'),path=require('path');
const {makeWorld,WORDS}=require('./sim.js');
const PORT=+process.env.PORT||8787, DATA=process.env.DATA_DIR||'/data';
const SECONDS=+process.env.SECONDS_PER_GENERATION||2;
const FILE=path.join(DATA,'world.json'), PAGE=fs.readFileSync(path.join(__dirname,'index.html'));
const DIR=['north','east','south','west'], NAMES=['Alder','Bracken','Cove'];
let W,history,chronicle,known,born,before;   // before: each valley's words when hard times began

function fresh(){
  born=Date.now(); W=makeWorld({seed:(Math.random()*2**31)|0}); history=[]; known=[[],[],[]]; before=[null,null,null];
  chronicle=[{gen:0,text:'A new world. Nobody means anything yet.'}];
}
function load(){
  try{
    const s=JSON.parse(fs.readFileSync(FILE,'utf8'));
    W=makeWorld({seed:(Math.random()*2**31)|0});
    Object.assign(W,{gen:s.gen,valleys:s.valleys,understood:s.understood}); Object.assign(W.opt,s.opt);
    ({history,chronicle,known,born}=s);
    before=s.before||[null,null,null];            // absent in worlds saved by the first version
  }catch(e){
    if(e.code!=='ENOENT'){console.error('Could not read saved world, keeping a copy:',e.message);
      try{fs.renameSync(FILE,FILE+'.bad-'+Date.now())}catch{}}
    fresh();
  }
}
function save(){
  try{
    fs.mkdirSync(DATA,{recursive:true});
    fs.writeFileSync(FILE+'.tmp',JSON.stringify({gen:W.gen,valleys:W.valleys,understood:W.understood,opt:W.opt,history,chronicle,known,born,before}));
    fs.renameSync(FILE+'.tmp',FILE);
  }catch(e){console.error('Save failed:',e.message)}
}
const note=text=>{chronicle.push({gen:W.gen,text});if(chronicle.length>200)chronicle.shift()};

// a language counts as settled when all four words are agreed on and mostly understood
const settled=v=>W.understood[v]>=0.75&&W.phrasebook(v).every(p=>p.agree>=0.75);
// once the liars are gone and a valley has settled again, say how much of its old language survived
function recovery(v){
  if(W.opt.share<0||!before[v]||!settled(v)) return;
  const kept=W.phrasebook(v).filter((p,d)=>p.word===before[v][d]).length;
  note(`${NAMES[v]} understands itself again. Words unchanged since before the hard times: ${kept} of 4.`);
  before[v]=null;
}
function tick(){
  W.step();
  W.valleys.forEach((_,v)=>W.phrasebook(v).forEach((p,d)=>{
    if(p.agree<0.75) return;                       // not settled yet
    const old=known[v][d];
    if(old===p.word) return;
    note(old===undefined?`${NAMES[v]} settles on "${WORDS[p.word]}" for ${DIR[d]}.`
      :`${NAMES[v]} drops "${WORDS[old]}" and now says "${WORDS[p.word]}" for ${DIR[d]}.`);
    known[v][d]=p.word;
  }));
  W.valleys.forEach((_,v)=>recovery(v));
  if(W.gen%5===0){history.push(W.understood.map(x=>Math.round(x*100)));if(history.length>400)history.shift()}
}
function state(){
  return{gen:W.gen,born,passes:W.opt.migration>0,rivals:W.opt.share<0,words:WORDS,names:NAMES,
    understood:W.understood,history,chronicle:chronicle.slice(-40),
    books:W.valleys.map((_,v)=>W.phrasebook(v)),
    // a handful of real creatures, so the page shows what they would actually do
    folk:W.valleys.map(pop=>pop.filter((_,i)=>i%3===0).map(c=>({say:c.say,hear:c.hear})))};
}
const actions={
  passes(){W.opt.migration=W.opt.migration?0:0.02;note(W.opt.migration?'The passes open. Walkers cross between valleys.':'Snow closes the passes.')},
  rivals(){W.opt.share=W.opt.share<0?1:-1;
    // remember the old words; a valley that never recovered from the last spell keeps the older memory
    // `known` holds the last settled word, so a valley that happens to be mid-change still gets remembered
    if(W.opt.share<0) before=before.map((b,v)=>b||([0,1,2,3].every(d=>known[v][d]!=null)?known[v].slice():null));
   note(W.opt.share<0?'Hard times: now it pays to send others the wrong way.':'Plenty returns: food found is food shared.')},
  reset(){fresh();save()},
};
load();
setInterval(tick,SECONDS*1000); setInterval(save,30000);
for(const s of ['SIGTERM','SIGINT']) process.on(s,()=>{save();process.exit(0)});
http.createServer((req,res)=>{
  const send=(code,type,body)=>{res.writeHead(code,{'content-type':type,'cache-control':'no-store'});res.end(body)};
  if(req.method==='GET'&&req.url==='/') return send(200,'text/html; charset=utf-8',PAGE);
  if(req.method==='GET'&&req.url==='/state') return send(200,'application/json',JSON.stringify(state()));
  // the custom header stops other websites pressing these buttons from your browser
  const m=req.method==='POST'&&req.url.match(/^\/do\/(passes|rivals|reset)$/);
  if(m&&req.headers['x-bip']){actions[m[1]]();return send(200,'application/json',JSON.stringify(state()))}
  send(404,'text/plain','not found');
}).listen(PORT,()=>console.log('Bip valleys on port '+PORT+', generation '+W.gen));
