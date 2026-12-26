const G=require('./engine.js');const R=Math.random;
const val=S=>S.over===1?1e3+S.me.hp:S.over===-1?-1e3:(S.me.hp-S.he.hp*30/S.he.max*1.15)+(S.me.front?S.me.front.p*.9:0)-(S.he.front?S.he.front.p*.9:0)+S.me.hand.length*.6;
function best(S,deep){let b=null,bv=-1e9;const L=S.me.hand.filter(c=>!c.tired);for(const c of [null,...L]){if(!c&&!S.me.front)continue;const Q=G.cp(S);if(c)G.send(Q,'me',Q.me.hand.find(x=>x.id===c.id),R);
   if(!Q.over){if(c&&Q.me.plays>0&&Q.me.hand.some(x=>!x.tired)){const n=deep?best(Q,0):null;if(n&&n.c)G.send(Q,'me',Q.me.hand.find(x=>x.id===n.c.id),R)}if(!Q.over)G.clash(Q,'me')}if(deep&&!Q.over)G.heGoes(Q,()=>.5);const v=val(Q)+(deep?R()*.01:0);if(v>bv){bv=v;b=c}}return{c:b,v:bv}}
function pick(S,st){const L=S.me.hand.filter(c=>!c.tired);if(!L.length)return null;if(st==='random')return L[R()*L.length|0];
  if(st==='color'){const m=L.filter(c=>G.match(c,S.he.front)),f=L.filter(c=>G.fit(S.me.front,c));const P=m.length?m:f.length?f:S.me.front&&!S.he.front?[null]:L;return P[0]&&P.sort((a,b)=>b.p-a.p)[0]}
  return best(S,st==='plan').c}
function fight(o,st){const S=G.start(o);let n=0;while(!S.over&&n++<60){let g=0;while(S.me.plays>0&&!S.over&&g++<12){const c=pick(S,st);if(!c)break;G.send(S,'me',c,R)}if(S.over)break;if(S.me.front)G.clash(S,'me');if(S.over)break;G.heGoes(S,R)}return S}
module.exports={fight,pick,best};
if(require.main===module){const C=Object.keys(G.CLASS),N=+process.argv[2]||200;
 for(const st of['random','color','greedy','plan']){let o=st.padEnd(7);for(const rank of[0,2,5,8,11,17]){let w=0,t=0,n=st==='plan'?Math.min(N,80):N;for(let i=0;i<n;i++){const m=G.makeDeck(R);for(const k in m.g)m.g[k]+=rank*1.6;const S=fight({rank,cl:C[i%6],deck:m.d,grow:m.g},st);w+=S.over===1;t+=S.t}o+=` | r${rank+1} ${Math.round(w/n*100)}% ${(t/n).toFixed(1)}t`}console.log(o)}
 for(const c of C){let w=0;for(let i=0;i<N;i++){const m=G.makeDeck(R);for(const k in m.g)m.g[k]+=8*1.6;w+=fight({rank:8,cl:c,deck:m.d,grow:m.g},'greedy').over===1}console.log(c,Math.round(w/N*100)+'%')}}
