const {makeWorld,WORDS}=require('./app/sim.js');
const D=['N','E','S','W'];
const book=(W,v)=>W.phrasebook(v).map((p,d)=>D[d]+'='+WORDS[p.word]).join(' ');
const u=W=>W.understood.map(x=>(x*100).toFixed(0)).join('/');
const run=(W,n)=>{for(let i=0;i<n;i++)W.step()};
console.log('--- friends, isolated');
for(let s=1;s<=5;s++){const W=makeWorld({seed:s});run(W,100);const a=u(W);run(W,1900);console.log(s,a,'->',u(W),[0,1,2].map(v=>book(W,v)).join(' | '))}
// stats over many seeds
let full=0,merged=0,syn=0,T=100;
for(let s=1;s<=T;s++){const W=makeWorld({seed:s});run(W,1500);
  [0,1,2].forEach(v=>{const n=new Set(W.phrasebook(v).map(p=>p.word)).size;n===4?full++:syn++});
  run(W,0);}
console.log('full 4-word languages',full,'of',T*3,'; with a shared word',syn);
console.log('--- passes opened at 2000');
let one=0,win=[0,0];
for(let s=1;s<=100;s++){const W=makeWorld({seed:s});run(W,2000);const before=[0,1,2].map(v=>book(W,v));
  W.opt.migration=0.02;run(W,2000);const after=[0,1,2].map(v=>book(W,v));
  if(new Set(after).size===1){one++; if(before.includes(after[0]))win[0]++;else win[1]++}
  if(s<=3)console.log(before,after,u(W))}
console.log('one tongue',one,'of 100; an existing dialect',win[0],'; a new mix',win[1]);
console.log('--- rivals');
for(const share of [0.3,0,-0.3,-1]){let m=0,n=0;for(let s=1;s<=30;s++){const W=makeWorld({seed:s});run(W,1000);W.opt.share=share;run(W,500);for(let i=0;i<500;i++){W.step();m+=W.understood.reduce((a,b)=>a+b)/3;n++}}console.log('share',share,'understood',(100*m/n).toFixed(1))}
{const W=makeWorld({seed:2});run(W,1000);W.opt.share=-1;for(let i=0;i<10;i++){run(W,i<5?5:100);console.log(W.gen,u(W),book(W,0),W.phrasebook(0).map(p=>p.agree.toFixed(1)).join(','))}}
console.log('--- after hard times: words kept (chance is 16.7%)');
{const words=(W,v)=>W.phrasebook(v).map(p=>p.word);
const trial=(len,share,wipe)=>{let same=0,n=0,said=0;
  for(let s=1;s<=100;s++){const W=makeWorld({seed:s});run(W,1000);const before=[0,1,2].map(v=>words(W,v));
    W.opt.share=share;run(W,len);
    W.valleys.forEach((pop,v)=>before[v].forEach((w,d)=>said+=pop.filter(c=>c.say[d]===w).length/pop.length));
    for(const pop of W.valleys)for(const c of pop){
      if(wipe==='speakers')c.say=c.say.map(()=>Math.floor(W.R()*WORDS.length));
      if(wipe==='listeners')c.hear=c.hear.map(()=>Math.floor(W.R()*4));}
    W.opt.share=1;run(W,500);
    for(let v=0;v<3;v++)words(W,v).forEach((w,d)=>{n++;if(w===before[v][d])same++});}
  return'kept '+(100*same/n).toFixed(1)+', speakers still saying the old word at the end of the spell '+(100*said/n).toFixed(1)};
for(const len of [10,20,50,100,300,1000])console.log('hard',len,trial(len,-1),'| calm',trial(len,1));
for(const len of [10,20,30,50])for(const wipe of ['speakers','listeners'])console.log('hard',len,'wipe',wipe,trial(len,-1,wipe));}
