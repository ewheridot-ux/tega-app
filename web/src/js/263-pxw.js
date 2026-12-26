/* b357: gear icons + skill-board art (~1 MB) ride in a JSON block that is parsed after the first frame, so they don't slow the app's first paint */
function pxLate(){ if (window._pxLate) return; window._pxLate=1; try { const el=document.getElementById('px-late'); if (el){ Object.assign(PXW, JSON.parse(el.textContent)); if (typeof view!=='undefined' && (view==='evolve' || view==='today' || document.getElementById('bt') || document.getElementById('g-sheet'))) render(); } } catch(e){ console.warn('px-late',e); } }
setTimeout(()=>{ try { (window.requestIdleCallback||((f)=>setTimeout(f,0)))(pxLate,{timeout:3000}); } catch(e){ pxLate(); } }, 1800);   /* b360: after the first screen has settled; anything that needs the art loads it first (pxNeed) */
function pxNeed(){ if (!window._pxLate) pxLate(); }
/* b351: battle kit — arenas, pixel UI frames, illustrated card frames + art, hit effects (PixelLab) */
