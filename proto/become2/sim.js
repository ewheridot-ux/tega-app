const G=require('./engine.js');const PB=3,GB=3;
const by=(S,id)=>S.hand.find(c=>c.id===id)||S.spots.find(c=>c&&c.id===id);
function moves(S){const m=[];for(const c of S.hand){m.push(['t',c.id]);if(!c.g)S.spots.forEach((s,i)=>{if(!s)m.push(['k',c.id,i])});for(const d of S.spots)if(d&&G.merge(d,c))m.push(['j',c.id,d.id]);for(const d of S.hand)if(d.id>c.id&&!d.w&&!c.w&&!c.g&&!d.g&&d.k!==c.k&&G.merge(d,c))m.push(['j',c.id,d.id])}return m}
function act(S,m){const c=by(S,m[1]);if(m[0]==='t')G.toss(S,c);else if(m[0]==='k')G.keep(S,c,m[2]);else G.join(S,c,by(S,m[2]))}
/* how good things look: his health left, mine, what I am, what I still hold */
function worth(S,w){if(S.foe.hp<=0)return 1e4+S.hp*8+G.total(S)*w.b+S.hand.length*4;const sw=Math.max(0,G.swing(S)-S.block),me=S.hp-sw;
  let syn=0;S.spots.forEach((c,i)=>{if(c&&c.w){syn+=c.p*({Strong:1.3,Paid:1.2,Team:1.2,Skill:1.3,Give:.9,Calm:.8})[c.w]}else if(c)syn+=c.p*.6});if(G.full(S))syn*=1.25;
  return -100*S.foe.hp/S.foe.max*w.a+(me<=0?-500:me*1.2)+syn*w.b+(G.foeK(S)==='leak'?0:Math.min(4,S.hand.length)*2)}
const cp=S=>({...S,week:S.week,foe:{...S.foe,row:S.foe.row&&S.foe.row.map(o=>({...o}))},hand:S.hand.map(c=>({...c})),spots:S.spots.map(c=>c&&{...c}),deck:S.deck.map(c=>({...c})),used:S.used.slice()});
function turn(S,st){
  if(st==='throw'){let n=0;while(S.hand.length&&S.foe.hp>0&&n++<60)G.toss(S,S.hand[0]);return}
  if(st==='build'){for(let n=0;n<40;n++){const m=moves(S).filter(x=>x[0]!=='t');if(!m.length)break;act(S,m.find(x=>x[0]==='j')||m[0])}return}
  if(st==='tap'){for(let n=0;n<40&&S.hand.length&&S.foe.hp>0;n++){const m=moves(S);if(Math.random()<.08)break;const f=m.filter(x=>x[0]!=='t');act(S,f.length&&Math.random()<.5?f[Math.random()*f.length|0]:m[Math.random()*m.length|0])}return}
  const w={a:1.3,b:st[0]==='w'?+st.slice(1):st==='plan'?PB:GB};
  for(let n=0;n<40&&S.foe.hp>0;n++){let best=null,bv=worth(S,w);
    for(const m of moves(S)){const A=cp(S);act(A,m);let v=worth(A,w);
      if(st==='plan'&&A.foe.hp>0){for(const m2 of moves(A).slice(0,24)){const B=cp(A);act(B,m2);v=Math.max(v,worth(B,w))}}
      if(v>bv+.01){bv=v;best=m}}
    if(!best)break;act(S,best)}}
function run(cl,st,per){const S=G.newRun(cl,G.makeWeek(per));let t=0;while(!S.over&&t++<150){turn(S,st);if(S.foe.hp>0)G.go(S);if(S.over)break;
  if(S.foe.hp<=0){const g=G.gifts(S);S.gift=st==='tap'?g[Math.random()*3|0]:g.find(x=>x.w&&S.spots.some(d=>d&&d.w===x.w))||g[2];G.next(S)}}
  return{v:S.v,t:S.turns,who:S.who?1:0,long:S.long,row:S.spots.map(c=>c?c.w||c.k:'-').join(' ')}}
if(require.main===module){const q=(a,p)=>a.sort((x,y)=>x-y)[Math.floor(a.length*p)],C=Object.keys(G.CLASS);
for(const[st,N]of[['throw',600],['build',600],['tap',600],['greedy',240],['plan',+process.argv[2]||60]]){let a=[],t=0,l=0,rows={};for(let i=0;i<N;i++){const r=run(C[i%6],st,4);a.push(r.v);t+=r.t;l+=r.long;rows[r.row]=(rows[r.row]||0)+1}
 console.log(st.padEnd(7),'falls at 10/50/90%:',q(a,.1),q(a,.5),q(a,.9),' turns',(t/N).toFixed(0),'longest turn',(l/N).toFixed(1),Object.entries(rows).sort((x,y)=>y[1]-x[1]).slice(0,3).map(x=>x.join(':')).join(' | '))}
for(const per of[2,3,6]){let a=[];for(let i=0;i<150;i++)a.push(run(C[i%6],'greedy',per).v);console.log('things a day',per,q(a,.5),q(a,.9))}
for(const c of C){let a=[];for(let i=0;i<100;i++)a.push(run(c,'greedy',4).v);console.log(c,q(a,.5),q(a,.9))}}
module.exports={run};
