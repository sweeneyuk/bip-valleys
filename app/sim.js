// Signalling world: a speaker sees where food is, makes a noise; a listener walks somewhere.
const WORDS=['bip','zo','mu','ka','tee','wub'], DIRS=4;
function rng(seed){let a=seed>>>0;return()=>{a=(a+0x6D2B79F5)|0;let t=Math.imul(a^(a>>>15),1|a);t=(t+Math.imul(t^(t>>>7),61|t))^t;return((t^(t>>>14))>>>0)/4294967296}}
function makeWorld({seed=1,valleys=3,size=60,mutation=0.008,share=1,migration=0,talks=12}={}){
  const R=rng(seed), int=n=>Math.floor(R()*n);
  const creature=()=>({say:Array.from({length:DIRS},()=>int(WORDS.length)),hear:Array.from({length:WORDS.length},()=>int(DIRS)),food:0});
  const W={opt:{share,migration,mutation,talks},gen:0,R,
    valleys:Array.from({length:valleys},()=>Array.from({length:size},creature)),understood:Array(valleys).fill(0.25)};
  W.step=()=>{
    const o=W.opt;
    W.valleys.forEach((pop,v)=>{
      let hits=0,n=0; pop.forEach(c=>c.food=0);
      for(const s of pop) for(let k=0;k<o.talks;k++){
        let l=pop[int(pop.length)]; if(l===s) l=pop[(pop.indexOf(s)+1)%pop.length];
        const d=int(DIRS), ok=l.hear[s.say[d]]===d; n++;
        if(ok){hits++;l.food+=1;s.food+=o.share;}
      }
      W.understood[v]=hits/n;
    });
    W.valleys=W.valleys.map(pop=>{
      const lo=Math.min(...pop.map(c=>c.food));
      const wt=pop.map(c=>Math.pow(c.food-lo+1,2)), tot=wt.reduce((a,b)=>a+b,0);
      const pick=()=>{let x=R()*tot,i=0;while((x-=wt[i])>0&&i<pop.length-1)i++;return pop[i]};
      return pop.map(()=>{const p=pick();
        return{say:p.say.map(g=>R()<o.mutation?int(WORDS.length):g),hear:p.hear.map(g=>R()<o.mutation?int(DIRS):g),food:0}});
    });
    // walkers cross the passes
    const V=W.valleys.length;
    for(let v=0;v<V;v++) for(let i=0;i<W.valleys[v].length;i++) if(R()<o.migration){
      const u=(v+1+int(V-1))%V, j=int(W.valleys[u].length);
      [W.valleys[v][i],W.valleys[u][j]]=[W.valleys[u][j],W.valleys[v][i]];
    }
    W.gen++;
  };
  // the commonest word each valley uses per direction, and how agreed they are
  W.phrasebook=v=>Array.from({length:DIRS},(_,d)=>{const c=Array(WORDS.length).fill(0);
    W.valleys[v].forEach(x=>c[x.say[d]]++);const w=c.indexOf(Math.max(...c));return{word:w,agree:c[w]/W.valleys[v].length}});
  return W;
}
if(typeof module!=='undefined')module.exports={makeWorld,WORDS};
