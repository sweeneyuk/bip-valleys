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
