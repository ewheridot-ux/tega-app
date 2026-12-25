/* the line: cards go off left to right, each kind does one thing to the cards around it */
const T7=['action','rest','money','make','social','mind','work'];
const RL={act:3,rest:2,money:2,make:4,work:2};
function lineRun(L,S,o){ o=o||{}; const R={...RL,...(o.R||{})}, n=L.length, out=[]; const eye=L.map(c=>c&&c.t==='mind'), slot=i=>{ const s=S[i]; if (!s||s.k==='weak'||s.k==='move') return s; if (o.clear&&eye.some(e=>e)) return null; for (let j=0;j<=i;j++) if (eye[j]) return null; return s; };
  const on=i=>L[i]&&slot(i)?.k!=='mute', kinds=new Set(L.filter(Boolean).map(c=>c.t)).size; let cash=0, seen=0, stop=false, sum=0; const f3=L.findIndex(c=>c&&c.t==='rest'), fs=L.findIndex(c=>c&&c.t==='social');
  for (let i=0;i<n;i++){ const c=L[i]; if (!c){ out.push(null); continue; } const s=slot(i), a=on(i), F=[]; let v=c.p;
    if (seen){ v+=seen; F.push(['mind',seen]); } if (cash){ v+=cash; F.push(['money',cash]); } for (const j of [i-1,i+1]) if (L[j]&&L[j].t==='make'&&on(j)){ v+=R.make; F.push(['make',R.make,j]); }
    if (a&&c.t==='action'){ const k=L.slice(0,i).filter(Boolean).length*R.act; if (k){ v+=k; F.push(['action',k]); } } if (a&&c.t==='work'){ v+=kinds*R.work; F.push(['work',kinds*R.work]); }
    let m=1; if (i&&L[i-1]&&L[i-1].t==='rest'&&on(i-1)){ const r=o.rest3&&i-1===f3?3:R.rest; m*=r; F.push(['rest',r,i-1]); } if (S[i]?.k==='weak'){ m*=2; F.push(['weak',2]); } if (s?.k==='guard'){ m*=.5; F.push(['guard',.5]); }
    v=Math.round(v*m); const own=v; if (a&&c.t==='social'&&out[i-1]){ const e=out[i-1].own*(o.echo2&&i===fs?2:1); v+=e; F.push(['social',e,i-1]); }
    if (s?.k==='move'&&c.t===s.t) stop=true; if (a&&c.t==='money') cash+=R.money; if (a&&c.t==='mind') seen=0; sum+=v; out.push({v,own,F,on:a}); }
  return {out,sum,stop}; }
function lineBest(H,S,o,slots){ let best={s:-1,L:null}; const n=Math.min(slots,H.length), used=Array(H.length).fill(0), cur=Array(slots).fill(null), mv=S.find(x=>x&&x.k==='move'); let cnt=0;
  const go=i=>{ if (i===n){ cnt++; const r=lineRun(cur,S,o), s=r.sum+(r.stop?mv.v:0); if (s>best.s) best={s,L:cur.slice(),r}; return; } for (let k=0;k<H.length;k++) if (!used[k]){ used[k]=1; cur[i]=H[k]; go(i+1); used[k]=0; cur[i]=null; } }; go(0); best.cnt=cnt; return best; }
