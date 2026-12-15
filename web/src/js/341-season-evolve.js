/* ===================== b416: season bosses get stronger each year (#29). 2026 = year one; every year after, each season boss evolves:
   II (2027)  — new parts (crowns, cloaks, flame crowns, vines) · needs 75% of the season's key results · heals once at half HP
   III (2028) — more parts (horns, chains, wings) · 80% · also blocks the card type you hold most of, on the first showdown day
   IV (2029+) — the ancient form · 80% · heals and blocks, plus a 4th phase (one more card)
   Beating an evolved boss: a legendary chest (one tier up) and a numbered title ("Frost Giant II Slayer").
   2026 seasons never change. The art for each form is baked by scripts/bossevo/gen.py and arrives with its year (art/pxs-evo.js, loaded only when needed). ===================== */
const SB_BASE=2026, SB_NUM=['','','II','III','IV'], SB_BAKED=[2];   /* which forms are in art/pxs-evo.js — III and IV are baked when their year comes */
function sbLv(q){ return Math.max(1, Math.min(4, 1+(+String(q||THIS_Q).slice(0,4)-SB_BASE))); }
function sbPct(q){ const v=sbLv(q); return v>=3?.8:v===2?.75:.7; }
function sbArtLv(q){ const v=sbLv(q); let a=1; for (const b of SB_BAKED) if (b<=v) a=Math.max(a,b); return a; }
let sbArtState=0, sbHealNow=false;   /* 0 not asked · 1 loading · 2 here */
function sbArt(cb){ if (sbArtState===2 || PXW.frost2_still){ sbArtState=2; cb&&cb(); return; } if (sbArtState===1) return; sbArtState=1;
  const s=document.createElement('script'); s.src='art/pxs-evo.js'; s.onload=()=>{ sbArtState=2; try { cb&&cb(); } catch(e){} }; s.onerror=()=>{ sbArtState=0; }; document.head.appendChild(s); }
/* the sprite key for a season's boss: its evolved form once that art is here (asks for it otherwise and shows the base form meanwhile) */
function sbKey(q){ const n=+String(q).slice(-1), k=SEASON_SK[n], a=sbArtLv(q); if (a<2) return k; if (PXW[k+a+'_still']) return k+a; sbArt(()=>{ try { render(); } catch(e){} }); return k; }
/* the moves, worked out from what you've played — nothing extra stored except which day the block fell on */
function sbMoves(q, used, need){ const v=sbLv(q), heal=v>=2 && used>=Math.ceil(need/2), phase4=v>=4;
  return {v, heal, phase4, segs:phase4?4:3, needEff:need+(heal?1:0)+(phase4?1:0), blocks:v>=3}; }
function sbBlock(q, deck){ if (sbLv(q)<3) return null; const R=R_(), B=((R.sbblock ||= {})[q]);
  if (B) return B.d===TODAY?B.t:null;
  const ally=deck.filter(c=>!c.played&&/^wb-/.test(c.k.id)).length, goal=deck.filter(c=>!c.played&&!/^wb-/.test(c.k.id)).length;
  const t=goal>=ally?'GOAL':'ALLY'; R.sbblock[q]={d:TODAY,t}; commit({skipXp:true}); return t; }
/* the evolved art arrives before you need it: fetched in idle time once the current season's boss has evolved */
setTimeout(()=>{ try { if (sbArtLv(THIS_Q)>=2) (window.requestIdleCallback||setTimeout)(()=>sbArt(()=>{ try { if (document.querySelector('#bt')) seasonFight(); else render(); } catch(e){} })); } catch(e){} }, 3000);
