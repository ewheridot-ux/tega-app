const G=require('./engine.js');
function play(mode,week,r,style){const S=G.start(mode,week,r);let t=0,b=0,best=0;
 while(!S.over&&t<60){t++;for(;;){
   const s=G.strikes(S),h=G.hit(S);let stop=h>=S.hp;
   if(style==='careful')stop=stop||(s&&h>0);
   if(style==='greedy')stop=stop||false;
   if(style==='sharp'){ // compare expected gain of a flip with what a bust loses
     const o=G.odds(S),pool=S.deck.length?S.deck:S.used;let g=0;
     for(const c of pool)if(!c.x){const m=S.open.some(x=>G.goes(S,x,c));g+=(S.sum+c.p)*(S.mult+(m?1:0))-h}
     g/=pool.length||1;stop=stop||(s>=1&&!S.saves.length&&g*1.25<o*h)}
   if(stop){G.end(S);break}
   const L=G.flip(S);best=Math.max(best,S.best);
   if(L.bust){if(S.saves.length){G.save(S);continue}b++;G.end(S,1);break}
   if(S.combo>200){G.end(S);break}}}
 return{w:S.over>0,t,b,best}}
for(const mode of[1,2,3])for(const week of['quiet','normal','busy'])for(const st of['careful','greedy','sharp']){
 let o='';for(const r of[1,4,8,12]){let w=0,t=0,b=0,c=0,N=500;for(let i=0;i<N;i++){const x=play(mode,week,r,st);w+=x.w;t+=x.t;b+=x.b;c+=x.best}o+=` r${r} ${Math.round(w/N*100)}% ${(t/N).toFixed(1)}t bust${(b/t*100).toFixed(0)}% combo${(c/N).toFixed(1)} |`}
 console.log(mode,week.padEnd(6),st.padEnd(7),o)}
