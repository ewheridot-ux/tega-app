const G=require('./engine.js'),R=Math.random;
const BAN=new Set();const pairs=H=>{const o=[];for(let i=0;i<H.length;i++)for(let j=i+1;j<H.length;j++)if(G.fit(H[i],H[j])&&!BAN.has(G.fit(H[i],H[j])))o.push([H[i],H[j],G.fit(H[i],H[j])]);return o};
/* one choice on my turn: {c} {p:[a,b]} or stop */
function pick(S,st){const H=S.me.hand;if(!H.length)return'stop';const need=S.he.tot-S.me.tot,h=G.heat(S.n),W=H.slice().sort((a,b)=>G.worth(S,a)-G.worth(S,b)),one=W.find(c=>G.worth(S,c)>need),P=pairs(H),open=!S.n;
  if(st==='random'){if(!open&&R()<.25)return'stop';if(P.length&&R()<.3)return{p:P[R()*P.length|0]};return{c:H[R()*H.length|0]}}
  if(st==='stopper'){if(open)return{c:W[0]};return'stop'}
  if(st==='allin'){return{c:one||W[W.length-1]}}
  if(st==='nopower'){if(open)return{c:W[0]};if(!one)return h>=9&&W.reduce((a,c)=>a+G.worth(S,c),0)>need+4?{c:W[W.length-1]}:'stop';return h<4&&G.worth(S,one)>8?'stop':{c:one}}
  const by=w=>P.filter(p=>p[2]===w),pv=p=>G.worth(S,p[0])+G.worth(S,p[1]),tp=G.top(S.he);
  if(st==='simple'){if(open)return{c:W[0]};const u=P.filter(p=>pv(p)>need-(p[2]==='Strong'||p[2]==='Give'?tp.v:0));if(one&&R()<.75)return{c:one};if(u.length)return{p:u[R()*u.length|0]};return one?{c:one}:'stop'}
  /* thinker: how many cards does he hold, is this one worth it */
  const him=S.he.hand.length,sz=4.5+S.rank*.5;if(open){if(him<=2&&P.length){const p=by('Calm')[0]||by('Skill')[0];if(p)return{p}}return{c:W[0]}}
  let best=null,bv=-h*(S.me.hp<=h?9:1)-(0);/* stopping */ const val=(cards,lead,froz,bonus)=>{const hh=G.heat(S.n+cards),win=froz?1:Math.min(.97,Math.max(.06,.2+lead/(sz*2.2)+(him<=1?.45:him===2?.25:him===3?.08:-.04)+(FN[S.f]||0)));return win*hh*(S.he.hp<=hh?5:1)-(1-win)*hh*.7*(S.me.hp<=hh?4:1)-cards*1.7+bonus};
  for(const c of W){const l=G.worth(S,c)-need;if(l>0){const v=val(1,l,0,-G.worth(S,c)*.12);if(v>bv){bv=v;best={c}}}}
  for(const p of P){let l=pv(p)-need,f=0,b=0;const w=p[2];if(w==='Strong')l+=tp.v;if(w==='Give')l+=2*tp.v;if(w==='Calm')f=1;if(w==='Skill')l+=S.me.tot+pv(p);if(w==='Paid')b=(S.me.cap-H.length+2)*1.6;if(w==='Team'){const d=(S.me.tot+pv(p))*.45;b=d>=S.he.hp?99:d}if(l>0||w==='Paid'){const v=val(2,Math.max(l,-3),f&&l>0,b);if(v>bv){bv=v;best={p}}}}
  return best||'stop'}
const FN=[.22,-.05,0,-.15,0,0];
function fight(o,st){const S=G.start(o);let n=0,pw=0;while(!S.over&&n++<900){if(S.turn==='he'){const m=G.heDo(S,R);if(m.t==='stop'||m.t==='frozen')G.settle(S,'he',R);continue}const x=pick(S,st);if(x==='stop'){G.settle(S,'me',R);continue}if(x.p){pw++;G.power(S,x.p[0],x.p[1],R)}else G.play(S,x.c)}S.pw=pw;return S}
module.exports={fight,BAN};
if(require.main===module){const C=Object.keys(G.CLASS),N=+process.argv[2]||400;for(const st of['random','stopper','allin','nopower','simple','think']){let o=st.padEnd(9);for(const rank of[0,1,2,3,4,5,8,11,17]){let w=0,t=0,p=0,l=0;for(let i=0;i<N;i++){const m=G.makeDeck(R);for(const k in m.g)m.g[k]+=rank*1.4;const S=fight({rank,cl:C[i%6],deck:m.d,grow:m.g},st);w+=S.over===1;t+=S.t;p+=S.pw;l+=S.long}o+=` r${rank+1} ${Math.round(w/N*100)}/${(t/N).toFixed(0)}/${(p/N).toFixed(1)}/${(l/N).toFixed(0)}`}console.log(o)}
 let o='';for(const c of C){let w=0;for(let i=0;i<N;i++){const m=G.makeDeck(R);for(const k in m.g)m.g[k]+=7;w+=fight({rank:5,cl:c,deck:m.d,grow:m.g},'think').over===1}o+=c+' '+Math.round(w/N*100)+'  '}console.log(o)}
