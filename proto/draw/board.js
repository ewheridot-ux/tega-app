/* the board: 5 by 5, row 0 is the floor. A cell is null or {k}: 0-3 = a colour, 9 = star (joins any colour), 20 = slime, 21 = iron, and f = under fog */
const W=5, H=5, SLIME=20, IRON=21, STAR=9;
const NB=[...Array(W*H)].map((_,i)=>{ const x=i%W, y=i/W|0, L=[]; if (x) L.push(i-1); if (x<W-1) L.push(i+1); if (y) L.push(i-W); if (y<H-1) L.push(i+W); return L; });
const live=t=>!!t&&t.k<=STAR&&!t.f, joins=(a,b)=>live(a)&&live(b)&&(a.k===b.k||a.k===STAR||b.k===STAR);
const topOf=(B,c)=>{ for (let r=0;r<H;r++) if (!B[r*W+c]) return r*W+c; return -1; };
const power=n=>n<2?0:n*n;
/* after a line: its cards leave, slime next to it washes off, iron breaks if the line was 4 or more, fog lifts, and everything falls */
function useLine(B,p){ const gone=[], near=new Set(p.flatMap(i=>NB[i]).filter(i=>!p.includes(i))); for (const i of near){ const t=B[i]; if (!t) continue; if (t.f) t.f=0; else if (t.k===SLIME||t.k===IRON&&p.length>3){ gone.push(i); } } for (const i of [...p,...gone]) B[i]=null; if (p.length>4) B[p[p.length-1]]={k:STAR,id:'s'+Math.random()}; fall(B); return gone; }
function fall(B){ for (let c=0;c<W;c++){ const L=[]; for (let r=0;r<H;r++) if (B[r*W+c]) L.push(B[r*W+c]); for (let r=0;r<H;r++) B[r*W+c]=L[r]||null; } }
/* his turn */
function hisTurn(B,k,n,R){ const out=[], add=t=>{ const C=[0,1,2,3,4].filter(c=>topOf(B,c)>=0); if (!C.length) return; const i=topOf(B,C[R(C.length)]); B[i]={k:t,id:'j'+Math.random()}; out.push(i); }; if (k==='leak') add(SLIME); if (k==='warden'){ if (n%2===0) add(IRON); } if (k==='mind'){ const L=B.map((t,i)=>i).filter(i=>live(B[i])); for (let q=0;q<2&&L.length;q++){ const i=L.splice(R(L.length),1)[0]; B[i].f=1; out.push(i); } } return out; }
/* the longest line there is (searched up to a cap) */
function bestLines(B,cap){ const out=[], seen=new Set(); for (let i=0;i<W*H;i++) if (live(B[i])&&!seen.has(i)){ const G=[i], q=[i]; seen.add(i); while(q.length){ const a=q.pop(); for (const b of NB[a]) if (!seen.has(b)&&joins(B[a],B[b])){ seen.add(b); G.push(b); q.push(b); } } if (G.length<2) continue; let best=[], n=0; const go=(p,s)=>{ if (p.length>best.length) best=p.slice(); if (best.length===G.length||++n>(cap||400)) return; const a=p[p.length-1]; for (const b of NB[a]) if (!s.has(b)&&joins(B[a],B[b])){ s.add(b); p.push(b); go(p,s); p.pop(); s.delete(b); } }; for (const a of G){ n=0; go([a],new Set([a])); } if (best.length>1) out.push(best); } return out.sort((a,b)=>b.length-a.length); }
