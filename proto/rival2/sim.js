const G=require('./engine.js'),R=Math.random;const cc=c=>({...c,parts:c.parts&&c.parts.map(x=>({...x}))}),cp=S=>({...S,played:{},grow:{...S.grow},me:{...S.me,hand:S.me.hand.map(cc),used:S.me.used.map(cc),deck:[],out:S.me.out&&cc(S.me.out)},he:{...S.he,out:{...S.he.out},next:S.he.next.map(c=>({...c}))}});
const pairs=H=>{const o=[];for(let i=0;i<H.length;i++)for(let j=i+1;j<H.length;j++)if(G.fit(H[i],H[j]))o.push([H[i].id,H[j].id]);return o};
const by=(S,id)=>S.me.hand.find(c=>c.id===id);
/* all ways to answer: a card, or one combine first */
function opts(S,two){const o=S.me.out?[{c:S.me.out.id,o:1}]:[];S.me.hand.forEach(c=>o.push({c:c.id}));if(!S.me.out||1)for(const p of pairs(S.me.hand)){o.push({j:p});}return S.me.out?o.filter(x=>x.o):o}
function go(S,x){if(x.o)return G.play(S,S.me.out,R);let c=x.j?G.join(S,by(S,x.j[0]),by(S,x.j[1])):by(S,x.c);return G.play(S,c,R)}
const val=S=>S.over===1?900+S.me.hp*3:S.over===-1?-900:S.me.hp*1.1-S.he.hp+S.me.hand.reduce((a,c)=>a+c.p,0)*.75+(S.block?3:0)+(S.me.out?S.me.out.p*.8:0);
function plan(S,d){let b=null,bv=-1e9;for(const x of opts(S)){const Q=cp(S),R0=go(Q,x);let v=val(Q)+(R0.draw||0)*0;if(!Q.over){v+=(1+(R0.win?1:0)+(x.j?0:0))*3.2;if(d>1)v=plan(Q,d-1).v+(R0.win?3:0)}if(v>bv){bv=v;b=x}}return{x:b,v:bv}}
function pick(S,st){const O=opts(S);if(S.me.out)return O[0];if(st==='random')return O[R()*O.length|0];
  if(st==='biggest'){const c=S.me.hand.slice().sort((a,b)=>G.worth(S,b)-G.worth(S,a))[0];return{c:c.id}}
  if(st==='instinct'){const w=S.me.hand.filter(c=>G.worth(S,c)>S.he.out.p).sort((a,b)=>G.worth(S,b)-G.worth(S,a));if(w.length)return{c:w[0].id};const j=O.filter(x=>x.j);if(j.length)return j[R()*j.length|0];return{c:S.me.hand.slice().sort((a,b)=>a.p-b.p)[0].id}}
  return plan(S,3).x}
function fight(o,st){const S=G.start(o);let n=0,c=0;while(!S.over&&n++<80){const x=pick(S,st);if(x.j)c++;go(S,x)}S.combos=c;return S}
module.exports={fight};
if(require.main===module){const C=Object.keys(G.CLASS),N=+process.argv[2]||300;for(const st of['random','biggest','instinct','plan']){let o=st.padEnd(9);for(const rank of[0,1,2,3,4,5,8,11,17]){let w=0,t=0,c=0,n=st==='plan'?Math.min(N,60):N;for(let i=0;i<n;i++){const m=G.makeDeck(R);for(const k in m.g)m.g[k]+=rank*1.4;const S=fight({rank,cl:C[i%6],deck:m.d,grow:m.g},st);w+=S.over===1;t+=S.t;c+=S.combos}o+=` r${rank+1} ${Math.round(w/n*100)}%/${(t/n).toFixed(0)}/${(c/n).toFixed(1)}`}console.log(o)}
 for(const c of C){let w=0;for(let i=0;i<60;i++){const m=G.makeDeck(R);for(const k in m.g)m.g[k]+=8;w+=fight({rank:5,cl:c,deck:m.d,grow:m.g},'plan').over===1}console.log(c,Math.round(w/60*100))}}
