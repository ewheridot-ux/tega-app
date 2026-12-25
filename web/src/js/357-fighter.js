/* ===================== b457: you, as a fighter. Your own figure is private: the frames travel in your account (me_<outfit>_<move>), never in the build.
   Each outfit has a fighting body (128 px, drawn at ×2: idle, atk, pow, hit, win) and a calm one for the scenes (64 px: walk, look, stretch, work).
   Anyone without them keeps the look they picked. ===================== */
const FITS=[['b','Scarlet'],['a','Varsity'],['c','Longcoat']];
function fitsOn(){ return FITS.filter(([k])=>PXW['me_'+k+'_idle']); }
function fitNow(){ const L=fitsOn(); if (!L.length) return ''; let f=''; try { f=R_().fit; } catch(e){} return L.some(x=>x[0]===f)?f:L[0][0]; }
/* the fighting sheet for a move, when you are playing as yourself */
function meF(kind){ if (meKey()!=='me') return null; const k='me_'+fitNow()+'_'+kind; return PXW[k]?k:null; }
/* the last boss is you in another outfit */
function chF(who,kind){ if (meKey()!=='me') return null; const L=fitsOn(), i=L.findIndex(x=>x[0]===fitNow()), f=L[who==='he'?(i+2)%L.length:i]; if (!f) return null; const k='me_'+f[0]+'_'+kind; return PXW[k]?k:null; }
/* every scene draws you from the same few names: point them at the outfit you wear */
function fitApply(){ const f=fitNow(); if (!f||(S.me&&S.me.look&&S.fresh)) return false; const g=k=>PXW['me_'+f+'_'+k]||PXW['me_b_'+k]; if (!g('walk')) return false; PXW.me_walk=g('walk'); PXW.me_look=PXW.me_idle=g('look'); PXW.me_side={...g('look'),n:1}; for (const k of ['stretch','work']) if (PXW['me_'+f+'_'+k]) PXW['me_'+k]=PXW['me_'+f+'_'+k]; else PXW['me_'+k]=g('look'); _mVer++; return true; }
function fitWear(k){ R_().fit=k; fitApply(); try { hapHit('light'); SFX.play('coin'); } catch(e){} commit({skipXp:true}); render(); }
/* the outfits, breathing, on the Character page */
function fitRow(){ const L=fitsOn(); if (!L.length) return ''; const on=fitNow(); setTimeout(fitAlive,0); return `<section class="wr sec"><div class="q5-h"><b>OUTFIT</b></div><div class="fit-r">${L.map(([k,n])=>`<button class="fit-b ${k===on?'on':''}" onclick="fitWear('${k}')" aria-pressed="${k===on}" aria-label="${n}"><canvas width="128" height="128" data-f="${k}"></canvas><b>${n}</b></button>`).join('')}</div></section>`; }
function fitAlive(){ document.querySelectorAll('.fit-b canvas').forEach(c=>{ if (c._on) return; c._on=1; const b=new Body5(c,1); b.idle('me_'+c.dataset.f+'_idle',115); }); }
const _seedApplyF=seedApply; seedApply=function(doc){ const r=_seedApplyF(doc); try { if (r) fitApply(); } catch(e){} return r; };
try { fitApply(); } catch(e){}
