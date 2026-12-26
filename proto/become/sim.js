const G=require('./engine.js');
/* f = how often a card that could be kept is thrown instead; smart = throws only when it wins now or saves him a swing */
function turn(S,st){
  const thrAll=()=>S.hand.reduce((a,c)=>a+G.throwHit(S,c),0);
  const lethal=()=>thrAll()+G.sum(G.row(S),'hit')>=S.foe.hp;
  const throwAll=()=>{for(const c of S.hand.slice().sort((a,b)=>b.p-a.p)){if(S.foe.hp<=0||G.sum(G.row(S),'hit')>=S.foe.hp)break;G.toss(S,c)}};
  if(st==='throw'){throwAll();return}
  if(st!=='build'&&st!=='tap'&&lethal()&&(st==='mix'||S.t>=1||S.hp<=G.swing(S)*2)){ // finish now, feed what is left
    throwAll()}
  let go=1,n=0;while(go&&n++<60){go=0;
    for(const c of S.hand.slice()){if(!S.hand.includes(c))continue;
      if(st==='tap'&&Math.random()<.35){G.toss(S,c);go=1;continue}
      const d=S.spots.find(d=>d&&G.merge(d,c,S)&&(st==='tap'||!d.w||!S.spots.some(e=>e&&e!==d&&e.w===G.merge(d,c,S).w)));if(d){G.join(S,c,d);go=1;continue}
      const e=S.spots.indexOf(null);if(e>=0&&!c.g&&(c.w?!S.spots.some(x=>x&&x.w===c.w):true)){G.keep(S,c,e);go=1;continue}
      if(st!=='tap'){const h=S.hand.find(x=>x!==c&&!x.g&&!c.g&&G.merge(x,c,S)&&G.merge(x,c,S).w&&!S.spots.some(y=>y&&y.w===G.merge(x,c,S).w)&&S.spots.some(y=>!y||!y.w));
        if(h){const m=G.join(S,c,h);const w=S.spots.findIndex(y=>!y||!y.w);if(w>=0){if(S.spots[w])G.toss(S,S.spots[w]);G.keep(S,m,w)}go=1;continue}}}}
  if(st!=='build')for(const c of S.hand.slice())if(S.foe.hp>0&&(S.hand.length>5||st==='tap'||!S.spots.some(d=>d&&G.merge(d,c,S))))G.toss(S,c);
}
function run(cl,st,per){const S=G.newRun(cl,G.makeWeek(per));let t=0,who=new Set;
  while(!S.over&&t++<400){turn(S,st);if(S.foe.hp>0)G.go(S);const w=G.full(S);if(w)who.add(w);if(S.over)break;
    if(S.foe.hp<=0){const g=G.gifts(S),k=st==='tap'?g[Math.floor(Math.random()*3)]:g.find(x=>x.w&&S.spots.some(d=>d&&d.w===x.w))||g[2];S.gift=k;G.next(S)}}
  return{v:S.v,t:S.turns,who:who.size}}
if(require.main===module){
const q=(a,p)=>a.sort((x,y)=>x-y)[Math.floor(a.length*p)];
for(const st of['throw','build','tap','mix','smart']){let a=[],t=0,w=0;for(let i=0;i<1500;i++){const r=run(Object.keys(G.CLASS)[i%6],st,4);a.push(r.v);t+=r.t;w+=r.who}
 console.log(st.padEnd(6),'villain reached 10/50/90%:',q(a,.1),q(a,.5),q(a,.9),' turns/run',(t/1500).toFixed(1),'people',(w/1500).toFixed(2))}
for(const cl in G.CLASS){let a=[];for(let i=0;i<800;i++)a.push(run(cl,'smart',4).v);console.log(cl.padEnd(7),q(a,.5),q(a,.9))}
}
module.exports={run};
