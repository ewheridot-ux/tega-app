/* ===================== b196: the things every app does ===================== */
const IS_APP = () => !!(window.claude && window.claude.native);
const nat = (fn, ...a) => { try { const n=window.native; if (n && typeof n[fn]==='function') return n[fn](...a); } catch(e){} };
// ---- haptics: a light tap on every button, a success buzz on celebrations
let _hapT=0; document.addEventListener('click', e=>{ const b=e.target.closest('button,[role=button],.check,.hdot,.krbox,a.btn,label.btn'); if (!b) return; _userAct=Date.now(); const now=Date.now(); if (now-_hapT<60) return; _hapT=now; nat('haptic','light'); }, true);
const _confetti0 = confetti; confetti = function(){ nat('haptic','success'); return _confetti0.apply(this, arguments); };
const _lvl0 = levelScene; levelScene = function(){ nat('haptic','heavy'); return _lvl0.apply(this, arguments); };
// ---- undo: every tick / delete you make can be taken back for 6 seconds
let _userAct=0, _undoBase=null, _undoPrev=null, _undoT=null;
// Undo only pops up when something got deleted (a list got shorter) — ticks and edits stay quiet
let _undoN=-1;
function itemCount(o, d){ if (!o || typeof o!=='object' || d>5) return 0; let n=0; if (Array.isArray(o)){ n+=o.length; for (const x of o) if (x && typeof x==='object') n+=itemCount(x,d+1); } else for (const k in o){ const v=o[k]; if (v && typeof v==='object') n+=itemCount(v,d+1); } return n; }
/* a fight you are in the middle of is not something you made: finishing it is not a delete */
function undoCount(){ let x=0; try { x=itemCount(R_().x5,0); } catch(e){} return itemCount(S,0)-x; }
function undoCapture(opts){ if (opts && opts.noUndo){ _undoBase=JSON.stringify(S); _undoN=undoCount(); return; }
  const user = Date.now()-_userAct < 1500, n=undoCount();
  if (user && _undoBase && _undoN>=0 && n<_undoN){ _undoPrev=_undoBase; setTimeout(undoShow,0); }
  _undoN=n; setTimeout(()=>{ try { _undoBase=JSON.stringify(S); } catch(e){} },0); }
function undoShow(){ let el=document.getElementById('undo'); if(!el){ el=document.createElement('div'); el.id='undo'; document.body.appendChild(el); }
  el.innerHTML=`<span>Deleted</span><button onclick="undoNow()">Undo</button>`; el.className='show'; clearTimeout(_undoT); _undoT=setTimeout(()=>{ el.className=''; _undoPrev=null; },6000); }
function undoNow(){ if (!_undoPrev) return; try { S=migrate(JSON.parse(_undoPrev)); _undoPrev=null; document.getElementById('undo').className=''; gSheetClose(); commit({skipXp:true, noUndo:true}); render(); toast('Undone'); nat('haptic','medium'); } catch(e){ toast('Couldn’t undo'); } }
// ---- pull down to refresh (top of any page)
(function(){ let y0=null, pulling=false, dist=0; const ind=()=>{ let e=document.getElementById('ptr'); if(!e){ e=document.createElement('div'); e.id='ptr'; e.innerHTML='<i></i>'; document.body.appendChild(e); } return e; };
  document.addEventListener('touchstart', e=>{ if (window.scrollY>2 || document.querySelector('#g-sheet,.modal,#navqa,#ci,#lvs,#g-live,#lockscr') || (e.target.closest&&e.target.closest('.nav,.mm-strip,[style*="overflow-x"]')) || e.touches.length>1) { y0=null; return; } y0=e.touches[0].clientY; dist=0; pulling=false; }, {passive:true});
  document.addEventListener('touchmove', e=>{ if (y0==null) return; dist=e.touches[0].clientY-y0; if (dist>12 && window.scrollY<=0){ pulling=true; const el=ind(); el.style.transform=`translateY(${Math.min(80,dist*.5)}px) rotate(${dist*2}deg)`; el.classList.toggle('arm', dist>110); el.classList.add('vis'); } }, {passive:true});
  document.addEventListener('touchend', ()=>{ if (y0==null) return; const el=document.getElementById('ptr'); if (pulling && dist>110){ el.classList.add('spin'); nat('haptic','medium'); liveRefresh('pull'); try { if (view==='learn') lrNewsLoad(true); } catch(e){} setTimeout(()=>{ el.classList.remove('spin','vis','arm'); el.style.transform=''; toast('Up to date'); }, 1800); } else if (el){ el.classList.remove('vis','arm'); el.style.transform=''; } y0=null; pulling=false; }, {passive:true}); })();

// ---- b290: swipe left / right anywhere on a page to move through that section's tabs (Bench → Casters → …), like flicking between feeds.
// Works off whatever tab bar the page shows, so any section that gets tabs later swipes too. Edge swipe from the left stays "back".
let _swAnim=0, _swBusy=false;
const SW_EASE='cubic-bezier(.22,.8,.22,1)';
function swBar(){ return [...document.querySelectorAll('#view .seg, #view [role=tablist]')].find(b=>b.offsetParent&&b.querySelector('button.on')); }
function swInfo(){ const bar=swBar(); if (!bar) return null; const B=[...bar.querySelectorAll('button')].filter(b=>!b.disabled), i=B.findIndex(b=>b.classList.contains('on')); return i<0?null:{bar,B,i}; }
// b298: page change by swipe or tab tap — the old page never leaves the screen until the new one has rendered.
// The old #view is kept as an inert snapshot (.sw-ghost, no ids, so there is only ever one #view), both slide once,
// then the snapshot is dropped and #view is left with no transform (a transform on #view breaks position:fixed inside it).
let _swOld=null, _swLive=new Set();
// b299: only what changes slides. Everything up to and including the tab bar (header, Life hero, the tabs themselves) stays put;
// what comes after the bar, at every level up to #view, moves. Works for any page with a tab bar, nothing hard-coded.
const SW_BARS='.seg, [role=tablist]';
function swParts(root, bar){ if (!root||!bar) return []; const out=[]; for (let e=bar; e&&e!==root; e=e.parentElement) for (let s=e.nextElementSibling; s; s=s.nextElementSibling) out.push(s); return out; }
function swMove(L, x, tr){ for (const e of L){ e.style.transition=tr||'none'; e.style.transform=x==null?'':`translate3d(${x}px,0,0)`; if (x!=null) _swLive.add(e); } }
function swGrab(dx){ const v=document.getElementById('view'); if (!v) return; const bar=swBar(); _swY=scrollY; _swYt=Date.now(); _swOld={el:v, r:v.getBoundingClientRect(), dx:dx||0, t:Date.now(), bi:bar?[...v.querySelectorAll(SW_BARS)].indexOf(bar):-1, oi:(swInfo()||{}).i}; }
function swipeTab(dir, dx){ const I=swInfo(); if (!I||_swBusy) return false; const j=I.i+dir, v=document.getElementById('view');
  if (j<0||j>=I.B.length){ swSnap(v); return false; }
  _swBusy=true; nat('haptic','light'); swGrab(dx); _swAnim=dir;
  I.B[j].click();   // renders now (or on the next hashchange); the dragged content stays where your finger left it until then
  setTimeout(()=>{ if (_swAnim){ _swAnim=0; _swOld=null; swSnap(v); } _swBusy=false; }, 1500); return true; }
let _swY=null, _swYt=0;   // b300: where you were scrolled when the tab changed — the next tab opens at the same height
function swClear(v){ for (const e of _swLive){ e.style.transition=''; e.style.transform=''; } _swLive.clear(); if (v){ v.style.transition=''; v.style.transform=''; v.style.opacity=''; v.style.willChange=''; } }
function swSnap(v){ const L=[..._swLive]; swMove(L, 0, `transform .3s ${SW_EASE}`); setTimeout(()=>swClear(v),320); }
// called at the end of render(): the old content slides out and the new content slides in, together, once.
// b301 modes: 'peek' = a drag just started — the neighbour tab is rendered beside the current content and both follow the finger;
// 'quiet' = a drag was let go early — the original tab is back, the snapshot goes, nothing animates.
let _swMode=null, _swPair=null, _swDx=0;
function swGhost(O){ const g=O.el, G0=O.bi>=0 ? swParts(g, g.querySelectorAll(SW_BARS)[O.bi]) : [], whole=!G0.length;
  g.removeAttribute('id'); g.querySelectorAll('[id]').forEach(e=>e.removeAttribute('id')); g.classList.remove('pg-in'); g.className+=' sw-ghost'; g.setAttribute('inert',''); g.setAttribute('aria-hidden','true');
  g.style.cssText=`position:fixed;left:${O.r.left}px;top:${O.r.top}px;width:${O.r.width}px;margin:0;pointer-events:none;z-index:1;transition:none;${whole?'':'visibility:hidden'}`;
  const G=whole?[g]:G0; for (const e of G){ if (!whole) e.style.visibility='visible'; e.style.transition='none'; e.style.transform=`translate3d(${O.dx}px,0,0)`; }   // the snapshot shows only the part that leaves
  (document.getElementById('app')||document.body).appendChild(g); return {g, G}; }
function swAnimApply(){ if (!_swAnim) return; const v=document.getElementById('view'), d=_swAnim, O=_swOld, mode=_swMode; _swAnim=0; _swOld=null; _swMode=null; if (mode!=='peek') _swBusy=false; if (!v) return;
  for (const e of _swLive) if (!e.isConnected) _swLive.delete(e);
  if (_swY!=null && Date.now()-_swYt<1500){ scrollTo(0,_swY); setTimeout(()=>{ _swY=null; },0); }
  if (mode==='quiet'){ if (_swPair&&_swPair.g) _swPair.g.remove(); _swPair=null; swClear(v); document.documentElement.classList.remove('sw-run'); return; }
  const W=innerWidth, reduce=matchMedia('(prefers-reduced-motion: reduce)').matches;
  let P=swParts(v, swBar()); if (!P.length) P=[v];
  let g=null, G=[];
  if (O && O.el && O.el!==v && !O.el.isConnected && Date.now()-O.t<2000 && (!reduce||mode==='peek')) ({g, G}=swGhost(O));
  if (mode==='peek'){   // keep the highlight on the tab you started from until the move is final
    const I=swInfo(); if (I && O && O.oi!=null && I.B[O.oi]){ I.B[I.i].classList.remove('on'); I.B[O.oi].classList.add('on'); }
    document.documentElement.classList.add('sw-run'); _swPair={g, G, P, side:d, v, oi:O&&O.oi, ni:O&&O.ni}; swPairAt(_swDx); swPairReady(); return; }
  if (reduce){ swClear(v); return; }
  { const I=swInfo(); if (I && O && O.oi!=null && O.oi!==I.i) segGlide(I.bar, I.B[O.oi], I.B[I.i]); }
  swMove(P, g?O.dx+d*W:d*W*0.3); void v.offsetWidth;
  document.documentElement.classList.add('sw-run');
  const tr=`transform .28s ${SW_EASE}`;
  requestAnimationFrame(()=>{ swMove(P, 0, tr); for (const e of G){ e.style.transition=tr; e.style.transform=`translate3d(${-d*W}px,0,0)`; } });
  let done=false; const fin=()=>{ if (done) return; done=true; if (g) g.remove(); swClear(v); document.documentElement.classList.remove('sw-run'); };
  setTimeout(fin, 340); }
// both pages at the finger: the leaving content at x, the arriving content one screen beside it
function swPairAt(x){ const R=_swPair; if (!R) return; const W=innerWidth; for (const e of R.G){ e.style.transition='none'; e.style.transform=`translate3d(${x}px,0,0)`; } swMove(R.P, x+R.side*W); }
let _swOnReady=null; function swPairReady(){ const f=_swOnReady; _swOnReady=null; if (f) f(); }
// let go: finish the move (dir matches the side shown) or spring back; speed follows the flick
function swPairEnd(go, vel){ const R=_swPair; if (!R) return; const W=innerWidth, x=_swDx, to=go?-R.side*W:0, rem=Math.abs(to-x), dur=Math.round(Math.max(160, Math.min(320, rem/Math.max(Math.abs(vel)||0, .9))));
  const tr=`transform ${dur}ms cubic-bezier(.2,.75,.25,1)`; _swBusy=true;
  for (const e of R.G){ e.style.transition=tr; e.style.transform=`translate3d(${to}px,0,0)`; } swMove(R.P, to+R.side*W, tr);
  if (go){ nat('haptic','light'); const I=swInfo(); if (I && R.ni!=null && I.B[R.ni]){ const from=I.B[I.i]; from.classList.remove('on'); I.B[R.ni].classList.add('on'); segGlide(I.bar, from, I.B[R.ni], dur); } }
  setTimeout(()=>{ if (go && R.pre) swFinishPre(R);
    else if (go || R.pre){ if (R.g) R.g.remove(); _swPair=null; swClear(R.v); document.documentElement.classList.remove('sw-run'); _swBusy=false; }   // a remembered copy let go early: nothing was redrawn, nothing to undo
    else swRevert(); }, dur+20); }
// b302: the copy you swiped to is on screen; now switch the tab for real underneath it (same content, so nothing visibly changes)
function swFinishPre(R){ const I=swInfo(), b=I && R.ni!=null && I.B[R.ni];
  if (!b){ if (R.g) R.g.remove(); _swPair=null; swClear(R.v); document.documentElement.classList.remove('sw-run'); _swBusy=false; return; }
  _swY=scrollY; _swYt=Date.now(); _swMode='quiet'; _swAnim=1; b.classList.remove('on'); b.click();
  setTimeout(()=>{ if (_swMode==='quiet'){ _swMode=null; _swAnim=0; if (_swPair&&_swPair.g) _swPair.g.remove(); _swPair=null; swClear(document.getElementById('view')); document.documentElement.classList.remove('sw-run'); } _swBusy=false; }, 1200); }
// put the tab you started from back (the snapshot covers the swap, so nothing flickers)
function swRevert(){ const R=_swPair; if (!R){ _swBusy=false; return; } const I=swInfo(), b=I&&R.oi!=null&&I.bar.querySelectorAll('button')[R.oi];
  if (!b){ if (R.g) R.g.remove(); _swPair=null; swClear(R.v); document.documentElement.classList.remove('sw-run'); _swBusy=false; return; }
  _swY=scrollY; _swYt=Date.now(); _swMode='quiet'; _swAnim=1; b.classList.remove('on'); b.click();
  setTimeout(()=>{ if (_swMode==='quiet'){ _swMode=null; _swAnim=0; if (_swPair&&_swPair.g) _swPair.g.remove(); _swPair=null; swClear(document.getElementById('view')); document.documentElement.classList.remove('sw-run'); } _swBusy=false; }, 1200); }
// tapping a tab slides the same way a swipe would
document.addEventListener('click', e=>{ const btn=e.target.closest&&e.target.closest('#view .seg button, #view [role=tablist] button'); if (!btn||btn.classList.contains('on')) return;
  const oc=btn.getAttribute('onclick')||''; if (!/\bS\s*[.[]|commit|save|Set\(/.test(oc)){ _navR=true; setTimeout(()=>{ _navR=false; },0); }   // a pure tab change reuses cached numbers
  if (_swAnim) return; const bar=btn.parentElement, B=[...bar.querySelectorAll('button')], i=B.findIndex(b=>b.classList.contains('on')), j=B.indexOf(btn); if (i<0||j<0) return; swGrab(0); _swAnim=j>i?1:-1; }, true);
// b302: the tab highlight slides to the new tab (a pill under the labels, styled from the active tab, so every skin gets it)
function segGlide(bar, a, b, ms){ try { if (!bar||!a||!b||a===b||matchMedia('(prefers-reduced-motion: reduce)').matches) return; ms=ms||260;
  const br=bar.getBoundingClientRect(), ra=a.getBoundingClientRect(), rb=b.getBoundingClientRect(); if (!ra.width||!rb.width) return;
  const cs=getComputedStyle(b); if (cs.backgroundColor==='rgba(0, 0, 0, 0)' && cs.backgroundImage==='none') return;
  bar.querySelectorAll(':scope > .seg-pill').forEach(x=>x.remove());
  const ox=br.left+bar.clientLeft-bar.scrollLeft, oy=br.top+bar.clientTop, pill=document.createElement('i'); pill.className='seg-pill'; pill.setAttribute('aria-hidden','true');
  pill.style.cssText=`position:absolute;left:0;top:0;pointer-events:none;z-index:0;width:${ra.width}px;height:${ra.height}px;transform:translate3d(${ra.left-ox}px,${ra.top-oy}px,0);background-color:${cs.backgroundColor};background-image:${cs.backgroundImage};border-radius:${cs.borderRadius};box-shadow:${cs.boxShadow};transition:none`;
  const pos=bar.style.position, iso=bar.style.isolation; if (getComputedStyle(bar).position==='static') bar.style.position='relative'; bar.style.isolation='isolate';
  const Bs=[...bar.querySelectorAll('button')], keep=Bs.map(x=>[x.style.position,x.style.zIndex]); Bs.forEach(x=>{ if (getComputedStyle(x).position==='static') x.style.position='relative'; x.style.zIndex='1'; });
  for (const [k,v] of [['background','transparent'],['box-shadow','none'],['border-color','transparent'],['transition','color .2s']]) b.style.setProperty(k,v,'important');
  bar.appendChild(pill); void pill.offsetWidth;
  const ez='cubic-bezier(.22,.8,.22,1)'; pill.style.transition=`transform ${ms}ms ${ez}, width ${ms}ms ${ez}, height ${ms}ms ${ez}`;
  pill.style.transform=`translate3d(${rb.left-ox}px,${rb.top-oy}px,0)`; pill.style.width=rb.width+'px'; pill.style.height=rb.height+'px';
  setTimeout(()=>{ if (b.isConnected){ b.style.setProperty('transition','none','important'); for (const k of ['background','box-shadow','border-color']) b.style.removeProperty(k); void b.offsetWidth; b.style.removeProperty('transition'); }
    pill.remove(); if (bar.isConnected){ bar.style.position=pos; bar.style.isolation=iso; Bs.forEach((x,i)=>{ x.style.position=keep[i][0]; x.style.zIndex=keep[i][1]; }); } }, ms+30); } catch(e){} }
// b302: a copy of each tab you've seen (kept until your data changes), so a swipe to it shows instantly with nothing to redraw while you drag
const _swCache=new Map();
function swCopyCanvases(from, to){ try { const A=from.querySelectorAll('canvas'), B=to.querySelectorAll('canvas'); A.forEach((c,i)=>{ const d=B[i]; if (d && c.width && c.height){ d.width=c.width; d.height=c.height; d.getContext('2d').drawImage(c,0,0); } }); } catch(e){} }
function swRemember(){ try { if (_swPair||_swGesture||_swAnim) return; const v=document.getElementById('view'), I=swInfo(); if (!v||!I) return;
  const bi=[...v.querySelectorAll(SW_BARS)].indexOf(I.bar), el=v.cloneNode(true); swCopyCanvases(v, el);
  _swCache.delete(secOf(view)+'|'+bi+'|'+I.i); _swCache.set(secOf(view)+'|'+bi+'|'+I.i, {el, ver:_mVer, day:TODAY, bi, w:Math.round(v.getBoundingClientRect().width), n:I.B.length});
  while (_swCache.size>24) _swCache.delete(_swCache.keys().next().value); } catch(e){} }
let _swRemT=0; function swRememberSoon(){ clearTimeout(_swRemT); _swRemT=setTimeout(swRemember, 400); }
function swPeekCopy(dir, oi, dx){ try { const v=document.getElementById('view'), I=swInfo(); if (!v||!I) return false;
  const bi=[...v.querySelectorAll(SW_BARS)].indexOf(I.bar), c=_swCache.get(secOf(view)+'|'+bi+'|'+(oi+dir)), r=v.getBoundingClientRect();
  if (!c || c.ver!==_mVer || c.day!==TODAY || c.bi!==bi || c.n!==I.B.length || Math.abs(c.w-Math.round(r.width))>1) return false;
  const g=c.el.cloneNode(true); swCopyCanvases(c.el, g); g.removeAttribute('id'); g.querySelectorAll('[id]').forEach(e=>e.removeAttribute('id')); g.classList.remove('pg-in'); g.className+=' sw-ghost sw-pre'; g.setAttribute('inert',''); g.setAttribute('aria-hidden','true');
  g.style.cssText=`position:fixed;left:${r.left}px;top:${r.top}px;width:${r.width}px;margin:0;pointer-events:none;z-index:1;transition:none;visibility:hidden`;
  const In=swParts(g, g.querySelectorAll(SW_BARS)[bi]); if (!In.length) return false; for (const e of In) e.style.visibility='visible';
  let Out=swParts(v, I.bar); if (!Out.length) return false;
  (document.getElementById('app')||document.body).appendChild(g); document.documentElement.classList.add('sw-run');
  _swPair={g, G:Out, P:In, side:dir, v, oi, ni:oi+dir, pre:true}; _swDx=dx; swPairAt(dx); return true; } catch(e){ return false; } }
// b302: changing section (bottom bar) — the old page dissolves over the new one instead of the new one fading up from dim
function pgDissolve(o, r){ try { if (!o||!r||matchMedia('(prefers-reduced-motion: reduce)').matches) return false;
  o.removeAttribute('id'); o.querySelectorAll('[id]').forEach(e=>e.removeAttribute('id')); o.classList.remove('pg-in'); o.classList.add('sw-ghost','pg-out'); o.setAttribute('inert',''); o.setAttribute('aria-hidden','true');
  o.style.cssText=`position:fixed;left:${r.left}px;top:${r.top}px;width:${r.width}px;margin:0;pointer-events:none;z-index:1;opacity:1;transition:opacity .17s ease-out`;
  (document.getElementById('app')||document.body).appendChild(o); requestAnimationFrame(()=>requestAnimationFrame(()=>{ o.style.opacity='0'; })); setTimeout(()=>o.remove(),280); return true; } catch(e){ return false; } }
let _swGesture=false;
/* b330: one swipe rule everywhere — swipe moves through the tabs under the header; past the last (or first) tab, or on a page with no
   tabs, it carries on to the next page in the bottom bar. The page follows your finger; let go past a season of the screen to switch. */
const NAV_ORDER=['today','arena','map','market','hall'];   // b421: the five places
const navSec=v=>placeOf(v);
function swPageNext(dir){ const i=NAV_ORDER.indexOf(navSec(view)); if (i<0) return null; return NAV_ORDER[i+dir]||null; }
function swPageGo(dir, d){ const to=swPageNext(dir), v=document.getElementById('view'); if (!to||!v) return false; const W=innerWidth;
  v.style.transition=`transform .2s ${SW_EASE}, opacity .2s`; v.style.transform=`translate3d(${-dir*W}px,0,0)`; v.style.opacity='0'; { const sc=document.querySelector('#app > .camp'); if (sc){ sc.style.transition=v.style.transition; sc.style.transform=v.style.transform; sc.style.opacity='0'; } }
  setTimeout(()=>{ _pgLast=null; go(to); scrollTo(0,0); const n=document.getElementById('view'); if (n && n.animate) n.animate([{transform:`translate3d(${dir*W*.35}px,0,0)`,opacity:0},{transform:'none',opacity:1}],{duration:260,easing:SW_EASE}); { const sc=document.querySelector('#app > .camp'); if (sc){ sc.style.opacity=''; sc.style.transform=''; if (sc.animate) sc.animate([{transform:`translate3d(${dir*W*.35}px,0,0)`,opacity:0},{transform:'none',opacity:1}],{duration:260,easing:SW_EASE}); } } try { nat('haptic','light'); } catch(e){} }, 190); return true; }
const swPure=b=>!/\bS\s*[.[]|commit|save|Set\(/.test(b.getAttribute('onclick')||'');   // a tab button that only changes what you see
(function(){ let sx=null, sy=0, lock=null, I=null, v=null, lastX=0, lastT=0, vel=0, lastD=0, parts=null, oi=0, pend=0, peekOK=false;
  const blocked=el=>{ for (let e=el; e && e!==document.body; e=e.parentElement){ if (e.matches&&e.matches('input,textarea,select,[contenteditable],canvas,[data-noswipe],.nav')) return true;
      const cs=getComputedStyle(e); if (cs.touchAction==='none'||cs.touchAction==='pan-x') return true; if (/(auto|scroll)/.test(cs.overflowX) && e.scrollWidth>e.clientWidth+2) return true; } return false; };
  const overlay=()=>[...document.querySelectorAll('#g-sheet,.modal,#navqa,#ci,#lvs.show,#g-live,#lockscr,#yg-ov')].some(x=>x.offsetWidth>0&&getComputedStyle(x).visibility!=='hidden'&&getComputedStyle(x).display!=='none');
  const has=dir=>{ if (!I) return false; const j=oi+dir; return j>=0 && j<I.B.length; }; let pgMode=false;
  // render the neighbour beside the current content (once per side); switching sides puts the original back first
  const peek=dir=>{ if (pend) return; const j=oi+dir, b=I.B[j]; if (!b) return;
    if (_swPair && _swPair.pre && _swPair.side!==dir){ const R=_swPair; if (R.g) R.g.remove(); _swPair=null; swClear(R.v); }   // a copy: just drop it
    if (_swPair){ if (_swPair.side===dir) return; pend=-1; const R=_swPair; swRevert(); const w=setInterval(()=>{ if (!_swPair||_swPair!==R){ clearInterval(w); pend=0; I=swInfo()||I; if (sx!=null) peek(dir); } },16); return; }
    if (swPeekCopy(dir, oi, lastD)) return;   // b302: seen this tab since your data last changed → its copy slides in, no redraw while you drag
    const cur=swInfo(); if (!cur) return; pend=dir; v=document.getElementById('view'); _swDx=lastD; swGrab(lastD); _swOld.oi=oi; _swOld.ni=j; _swMode='peek'; _swAnim=dir; _swBusy=true;
    _swOnReady=()=>{ pend=0; if (sx==null) release(); };
    cur.B[j].click();
    setTimeout(()=>{ if (pend===dir && !_swPair){ pend=0; _swMode=null; _swAnim=0; _swOnReady=null; _swBusy=false; swSnap(document.getElementById('view')); } }, 1500); };   // the tab never rendered: put things back
  document.addEventListener('touchstart', e=>{ if (sx!=null || _swGesture) lostEnd(); sx=null; lock=null; if (e.touches.length>1||_swBusy||_swPair) return; const t=e.touches[0]; if (t.clientX<24) return;
    const scn=e.target.closest&&e.target.closest('#app > .camp'), scBg=!!scn&&(e.target.classList.contains('z-bg')||e.target.classList.contains('cz'));   /* b425: a swipe on a place's painted scene changes place too */
    if (!e.target.closest||!(e.target.closest('#view')||scBg)||overlay()||(!scBg&&blocked(e.target))) return; I=swInfo(); if (!I && !navSec(view)) return;
    v=document.getElementById('view'); oi=I?I.i:0; parts=null; pend=0; pgMode=false; peekOK=!!I && I.B.every(swPure); sx=lastX=t.clientX; sy=t.clientY; lastT=performance.now(); vel=0; lastD=0; }, {passive:true});
  document.addEventListener('touchmove', e=>{ if (sx==null) return; const t=e.touches[0], dx=t.clientX-sx, dy=t.clientY-sy;
    if (lock==null){ if (Math.hypot(dx,dy)<9) return; lock=Math.abs(dx)>Math.abs(dy)*1.15?'x':'y'; if (lock==='y'){ sx=null; return; } }
    e.preventDefault(); _swGesture=true; _swMoveT=Date.now(); clearTimeout(wd); wd=setTimeout(()=>{ if (_swGesture && Date.now()-_swMoveT>=2400) lostEnd(); }, 2500); const now=performance.now(); vel=(t.clientX-lastX)/Math.max(1,now-lastT); lastX=t.clientX; lastT=now;
    const want=dx<0?1:-1, pg=!has(want) && !_swPair && !pend && !!swPageNext(want), d=has(want)||pg?dx:dx*0.28; lastD=d; _swDx=d;
    if (pg){ if (!pgMode){ pgMode=true; swClear(v); } v.style.transition='none'; v.style.transform=`translate3d(${d}px,0,0)`; v.style.opacity=String(1-Math.min(.5,Math.abs(d)/innerWidth)); _swLive.add(v); const sc=document.querySelector('#app > .camp'); if (sc){ sc.style.transition='none'; sc.style.transform=`translate3d(${d}px,0,0)`; _swLive.add(sc); }   /* b428: a place's scene moves with its page */ return; }
    if (pgMode){ pgMode=false; v.style.transform=''; v.style.opacity=''; }
    if (peekOK && has(want) && Math.abs(dx)>4) peek(want);
    if (_swPair && _swPair.side===want) swPairAt(d);
    else if (!_swPair){ if (!parts){ parts=I?swParts(v, I.bar):[]; if (!parts.length) parts=[v]; } swMove(parts, d); }
    else swPairAt(Math.sign(_swPair.side)===-Math.sign(d)?d:0); }, {passive:false});
  let relArgs=null;
  const release=()=>{ const [dx,fl]=relArgs||[0,false]; relArgs=null; const R=_swPair, side=dx<0?1:-1, go=R && R.side===side && (Math.abs(dx)>innerWidth*0.25||fl) && !(getSelection&&String(getSelection()).length);
    if (R) swPairEnd(go, vel); else { _swBusy=false; swSnap(v); } };
  const end=()=>{ _swGesture=false; if (sx==null||lock!=='x'){ sx=null; return; } const dx=lastX-sx; sx=null; const fling=Math.abs(vel)>0.45&&Math.sign(vel)===Math.sign(dx);
    if (pgMode){ pgMode=false; const dir=dx<0?1:-1; _swLive.delete(v); if ((Math.abs(dx)>innerWidth*0.25||fling) && !(getSelection&&String(getSelection()).length) && swPageGo(dir, dx)) { lastD=0; return; }
      v.style.transition=`transform .3s ${SW_EASE}, opacity .3s`; v.style.transform=''; v.style.opacity=''; setTimeout(()=>{ v.style.transition=''; },320); lastD=0; return; }
    if (peekOK){ relArgs=[dx,fling]; if (pend>0) return; /* the neighbour is still rendering — released when it lands */ if (pend<0){ const w=setInterval(()=>{ if (!pend){ clearInterval(w); release(); } },16); return; } release(); lastD=0; return; }
    if (!I){ swSnap(v); lastD=0; return; }
    // tabs that change data when tapped: nothing renders until you let go (the b298 path)
    if ((Math.abs(dx)>innerWidth*0.25||fling) && !(getSelection&&String(getSelection()).length)) { if (!swipeTab(dx<0?1:-1, lastD)) swSnap(v); } else swSnap(v); lastD=0; };
  document.addEventListener('touchend', end, {passive:true}); document.addEventListener('touchcancel', end, {passive:true});
  // b303: inside the Claude app the page can miss the finger lifting — a swipe then sat half-way and held every redraw.
  // Any of these ends it the way the finger left it: a new touch, no movement for 2.5 s, pointer up/cancel, the page losing focus or going to the background.
  let wd=0; function lostEnd(){ clearTimeout(wd); if (sx==null && !_swGesture) return; if (sx!=null && lock==='x'){ vel=0; end(); } else { sx=null; _swGesture=false; } }   // we don't know when the finger lifted, so its last speed means nothing: decide by distance
  for (const ev of ['pointerup','pointercancel']) document.addEventListener(ev, e=>{ if (e.pointerType==='touch' && _swGesture) setTimeout(()=>{ if (_swGesture) lostEnd(); }, 120); }, {passive:true});
  addEventListener('blur', lostEnd); addEventListener('pagehide', lostEnd); document.addEventListener('visibilitychange', ()=>{ if (document.hidden) lostEnd(); });
  window.swLostEnd=lostEnd; })();
let _swMoveT=0;
// b301: a redraw that arrives from a timer or a sync while your finger is swiping (or the swipe is still settling) waits until it's done —
// it would swap the page under your finger. Your own taps and the swipe's own redraws never wait.
{ let held=false, tH=0;
  const busy=()=>!_swAnim && !_swMode && (_swGesture || !!_swPair) && Date.now()-_swMoveT<3000;   // b303: never held for more than 3 s after the last finger movement
  const flush=()=>{ if (busy()){ tH=setTimeout(flush,60); return; } if (held){ held=false; render(); } };
  const _r=render; render=function(){ if (busy()){ held=true; clearTimeout(tH); tH=setTimeout(flush,60); return; } held=false; return _r.apply(this,arguments); }; }
// ---- swipe right from the left edge = back; swipe a sheet down = close
function goBack(){ if (document.getElementById('g-sheet')) return gSheetClose(); const m=document.querySelector('.modal'); if (m){ const x=m.querySelector('.x,[aria-label=Close]'); if (x) x.click(); else m.remove(); return; }
  if (view==='evolve' && stMode==='settings'){ stMode='progress'; return render(); } if (history.length>1) history.back(); else go('today'); }
/* b335: a sheet drags down to close only when what's under your finger is already at its top — chat lists and other inner scrollers scroll first (Ask Tega couldn't scroll up) */
function sheetInnerScrolled(t,sheet){ for (let el=t; el && el!==sheet.parentNode; el=el.parentElement){ if (el.scrollTop>0) return true; if (el===sheet) break; } return false; }
(function(){ let sx=null, sy=0, edge=false, sheet=null;
  document.addEventListener('touchstart', e=>{ const t=e.touches[0]; sx=t.clientX; sy=t.clientY; edge=sx<24; sheet=e.target.closest('#g-sheet .g-sheet'); if (sheet && sheetInnerScrolled(e.target,sheet)) sheet=null; }, {passive:true});
  document.addEventListener('touchmove', e=>{ if (!sheet) return; const dy=e.touches[0].clientY-sy; if (dy>0 && !sheetInnerScrolled(e.target,sheet)){ sheet.style.transform=`translateY(${dy*.6}px)`; } }, {passive:true});
  document.addEventListener('touchend', e=>{ const t=e.changedTouches[0], dx=t.clientX-sx, dy=t.clientY-sy;
    if (sheet){ const s0=sheet; sheet.style.transform=''; if (dy>120 && !sheetInnerScrolled(e.target,s0)){ gSheetClose(); nat('haptic','light'); } sheet=null; return; }
    if (edge && dx>80 && Math.abs(dy)<60){ nat('haptic','light'); goBack(); } edge=false; }, {passive:true}); })();
// ---- offline: say so, keep going, sync when back
function netState(){ document.body.classList.toggle('offline', !navigator.onLine); }
addEventListener('offline', netState); addEventListener('online', ()=>{ netState(); try { scheduleDbWrite(); } catch(e){} setTimeout(()=>liveRefresh('online'),800); toast('Back online · syncing'); }); setTimeout(netState,500);
// ---- appearance + text size (per phone)
function apprSet(k){ try { localStorage.setItem('tega-appr',k); } catch(e){} if (k==='auto'){ skinSet('classic'); document.documentElement.removeAttribute('data-theme'); try { localStorage.removeItem('okrquest-theme'); } catch(e){} } else skinSet(k); }
function zoomSet(z){ try { localStorage.setItem('tega-zoom',String(z)); } catch(e){} zoomApply(); render(); }
function zoomApply(){ let z=1; try { z=+localStorage.getItem('tega-zoom')||1; } catch(e){} document.documentElement.style.setProperty('--zoom', z); const a=document.getElementById('app'); if (a) a.style.zoom = z===1?'':z; }
setTimeout(zoomApply, 0);
// ---- search everything
let srQ='';
/* b330: every place in the app, findable by name — search shows these first, and an empty search lists the main ones.
   Add a page or tab → add one line here. [name, extra words people might type, how to get there, shown when the box is empty] */
const PLACES=[['Today','home day habits top 3 check in',"go('today')",1],['Week plan','weekly review sunday',"go('week')"],['Quarterly goals','okr okrs this season goals key results season goals',"go('quarter')",1],['Year goals','annual',"go('year')"],['5-year vision','vision five year',"go('vision')"],
  ['Calendar','deadlines due late bills dates',"dlSheetOpen()",1],['Quests','quest log daily weekly',"questLogOpen()"],
  ['Modeling · bookings','jobs castings options model',"mTab='now';go('model')"],['Modeling · clients','client brands',"mTab='clients';go('model')"],['Modeling · statement','book owed unpaid agency',"mTab='book';go('model')"],['Modeling · rate card','card comp',"mTab='card';go('model')"],['Modeling · tapes','self tape vault',"mTab='vault';go('model')"],
  ['Content · plan','posts schedule',"ctTab='plan';go('content')"],['Content · ideas','idea bank',"ctTab='ideas';go('content')"],['Content · create','art drawing guitar',"ctTab='create';go('content')"],['Content · stats','instagram tiktok followers',"ctTab='stats';go('content')"],
  ['Datum · roadmap','grillz phases',"dView='roadmap';go('datum')"],['Datum · bench','bench session timer',"dView='bench';go('datum')"],['Datum · casters','casting house',"dView='casters';go('datum')"],['Datum · orders','sales customers',"dView='biz';go('datum')"],
  ['Gym','workout lift exercises body',"go('gym')",1],['Night stretch','yoga stretch mobility',"gTab='recovery';go('gym')"],
  ['Money','now checks landed split',"moneyTab='now';go('money')",1],['Money · accounts','bank balances net worth',"moneyTab='accounts';go('money')"],['Money · spending','budget transactions',"moneyTab='spending';go('money')"],['Money · taxes','tax buffer deductions',"moneyTab='taxes';go('money')"],
  ['Circle','friends people hangouts social',"go('social')",1],['Learning','learn lessons courses daily 10 review',"go('learn')",1],
  ['Character','avatar level stats',"charGo('overview')",1],['Look','avatar outfit evolve style',"charGo('look')"],['Arena','bosses villains fight',"go('arena')",1],['Map','world city areas kingdom',"go('map')",1],['Market','shop gold rewards',"go('market')",1],['Hall','trophies titles cards',"go('hall')",1],
  ['Shop','gold spend',"shopOpen()"],['Season','season pass tiers',"seasonOpen()"],
  ['Settings','preferences app sync backup theme appearance text size',"stMode='settings';setTab='app';go('evolve')",1],['Coach','ask tega claude chat help',"coachOpen()"]];
function searchOpen(){ srQ=''; gSheet(`<div class="sr-top"><input class="inp" id="sr-in" placeholder="Search anything…" autocomplete="off" oninput="srQ=this.value;searchRender()"></div><div id="sr-out" class="sr-out"></div>`); const m=document.getElementById('g-sheet'); if (m) m.dataset.k='search'; setTimeout(()=>document.getElementById('sr-in')?.focus(),50); searchRender(); }
function searchRender(){ const out=document.getElementById('sr-out'); if (!out) return; const q=srQ.trim().toLowerCase(); const pl=L=>L.map(([t,,act])=>`<button class="sr-r sr-pl" onclick="gSheetClose();${act.replace(/"/g,'&quot;')}"><b>${esc(t)}</b><small>›</small></button>`).join('');
  if (q.length<2){ out.innerHTML=`<div class="sr-g">Jump to</div><div class="sr-pls">${pl(PLACES.filter(x=>x[3]))}</div><div class="sub" style="padding:10px 2px">Or type anything.</div>`; return; }
  const has=t=>String(t||'').toLowerCase().includes(q), G=[], grp=(name,items)=>{ if (items.length) G.push(`<div class="sr-g">${name}</div>`+items.slice(0,6).map(([t,s,act])=>`<button class="sr-r" onclick="gSheetClose();${act.replace(/"/g,'&quot;')}"><b>${esc(t)}</b>${s?`<small>${esc(s)}</small>`:''}</button>`).join('')); };
  const J=v=>JSON.stringify(v);
  { const P=PLACES.filter(([t,w])=>has(t)||has(w)); if (P.length) G.push(`<div class="sr-g">Places</div>${pl(P.slice(0,6))}`); }
  try { const E=mAll(); const cl=[...new Set(E.map(e=>e.c))].filter(has); grp('Clients', cl.map(c=>[c, E.filter(e=>e.c===c&&e.t==='job').length+' jobs', `mClient=${J(c)};mTab='now';mHist='jobs';go('model')`]));
    grp('Bookings', E.filter(e=>has(e.c)||has(e.p)).sort((a,b)=>String(b.start).localeCompare(a.start)).map(e=>[`${e.c}${e.p?' · '+e.p:''}`, `${(MT[e.t]||[e.t])[0]} · ${nice(e.start)}`, `go('model');setTimeout(()=>mSheet(${J(e.id)}),300)`])); } catch(e){}
  try { grp('Ideas', (S.ideas||[]).filter(x=>has(x.text)).map(x=>[x.text, ideaStage(x), `ctTab='ideas';go('content')`])); } catch(e){}
  try { grp('Deadlines', dlAll().filter(x=>has(x.text)).map(x=>[x.text, (x.done?'done · ':'')+dlDate(x.d), `go('today');setTimeout(()=>dlSheetOpen(${J(x.src==='own'?x.id:'')}),300)`])); } catch(e){}
  try { grp('Money', (S.money.budget.txns||[]).filter(t=>has(t.desc)).sort((a,b)=>b.d.localeCompare(a.d)).map(t=>[t.desc, `${nice(t.d)} · ${money0(t.amt)}`, `bSearch=${J(srQ)};moneyTab='budget';go('money')`])); } catch(e){}
  try { grp('People', ((S.circle||{}).people||[]).filter(p=>has(p.name)).map(p=>[p.name, `seen ${nice(p.last)}`, `go('social')`])); grp('Hangouts', socAll().filter(e=>has(e.name)||has(e.where)).map(e=>[e.name, nice(e.d)+(e.where?' · '+e.where:''), `go('social')`])); } catch(e){}
  try { grp('Exercises', Object.values(GX).filter(x=>has(x.n)).map(x=>[x.n, (x.p||[]).map(m=>GMUS[m]).join(', '), `go('gym');setTimeout(()=>gExInfo(${J(x.id)}),300)`])); } catch(e){}
  try { grp('Goals', allKRs().filter(k=>has(k.text)).map(k=>[k.text, `${k.current||0} / ${k.target||'?'}`, `go('quarter')`])); grp('Quests', (S.quests||[]).filter(x=>has(x.text)).map(x=>[x.text, x.done?'cleared':'open', `go('today')`])); grp('Wins', (S.wins||[]).filter(w=>has(w.text)).map(w=>[w.text, nice(w.d), `curDay=${J(w.d)};go('today')`])); } catch(e){}
  out.innerHTML = G.join('') || '<div class="sub" style="padding:10px 2px">Nothing found.</div>'; }
// ---- loading placeholders
const skel = (n=3) => `<div class="card sec skel-card">${'<i class="skel"></i>'.repeat(n)}</div>`;
// ---- phone extras: badge, calendar, widgets, Face ID (no-ops in the browser)
let _phT=null;
function phoneSync(){ if (!IS_APP()) return; clearTimeout(_phT); _phT=setTimeout(()=>{ try {
  const d=S.days[TODAY]||{}, paused=(()=>{ try { return travelPaused(d); } catch(e){ return []; } })();
  const late=(()=>{ try { return dlAll().filter(x=>!x.done&&x.d<TODAY).length; } catch(e){ return 0; } })();
  const habitsLeft=S.habits.filter(h=>!paused.includes(h.id)&&!(d.habits||{})[h.id]).length;
  nat('badge', late+habitsLeft);
  nat('widgetData', widgetSummary());
  if (localStorage.getItem('tega-cal')!=='off') nat('calendarSync', calItems());
} catch(e){} }, 1500); }
function calItems(){ const out=[], end=addDays(TODAY,60);
  try { for (const e of mAll()){ if (['cancelled','released','declined','nobook'].includes(e.s)||!e.start||e.start<TODAY||e.start>end) continue; if (!['job','option','casting','fitting','test','selftape','digitals'].includes(e.t)) continue; out.push({key:'m:'+e.id, title:`${(MT[e.t]||[e.t])[0]}: ${e.c}`, start:e.start, end:(e.d||[]).slice(-1)[0]||e.start, notes:e.p||'', loc:e.loc||'', allDay:true}); } } catch(e){}
  try { for (const x of dlAll()){ if (x.done||x.src==='check'||x.d<TODAY||x.d>end) continue; out.push({key:'d:'+x.id, title:`Due: ${x.text}`, start:x.d, end:x.d, allDay:true}); } } catch(e){}
  return out; }
function widgetSummary(){ const d=S.days[TODAY]||{}; let X={total:1}, se={}, V={}, nx=null; try { X=xpMult(TODAY); } catch(e){} try { V=vault(); } catch(e){}
  try { nx=S.money.checks.filter(c=>!c.got).sort((a,b)=>a.d.localeCompare(b.d))[0]||null; } catch(e){}
  return { at:Date.now(), day:TODAY, streak:(()=>{ try { return streaks().daily; } catch(e){ return 0; } })(), lvl:(()=>{ try { return levelFor(computeXP()); } catch(e){ return 1; } })(),
    mult:+X.total.toFixed(2), top3:(d.top3||[]).filter(t=>t.text).map(t=>({t:String(t.text).slice(0,40), done:!!t.done})), habits:{done:S.habits.filter(h=>(d.habits||{})[h.id]).length, total:S.habits.length},
    boss: V.max?{name:'The Vault', hp:Math.max(0,Math.min(1,V.hp/V.max))}:null, checkedIn: !!d.checkin }; }
// Face ID lock (per phone): asked when the app opens and when it comes back after 2+ minutes
let _hidAt=0;
function lockOn(){ try { return localStorage.getItem('tega-lock')==='on'; } catch(e){ return false; } }
async function lockCheck(){ if (!IS_APP() || !lockOn()) return; let el=document.getElementById('lockscr'); if (!el){ el=document.createElement('div'); el.id='lockscr'; el.innerHTML=`<div>${typeof logoSVG==='function'?logoSVG(36):'Tega.exe'}<button class="btn" onclick="lockCheck()">Unlock</button></div>`; document.body.appendChild(el); }
  const ok=await nat('unlock'); if (ok) el.remove(); }
document.addEventListener('visibilitychange',()=>{ if (document.hidden) _hidAt=Date.now(); else if (_hidAt && Date.now()-_hidAt>120e3) lockCheck(); });
setTimeout(lockCheck, 300);
function lockSet(on){ if (on){ nat('unlock').then(ok=>{ if (ok){ try { localStorage.setItem('tega-lock','on'); } catch(e){} toast('Face ID lock on'); render(); } else toast('Face ID isn’t available'); }); } else { try { localStorage.setItem('tega-lock','off'); } catch(e){} render(); } }
function calSet(on){ try { localStorage.setItem('tega-cal', on?'on':'off'); } catch(e){} if (!on) nat('calendarSync', []); else phoneSync(); render(); }
// quick actions on the app icon + Siri phrases land here
window.tegaShortcut = id => { try { window.tegaDeepLink('tegaexe://'+id); } catch(e){} };

/* ===================== b197: phone pieces — share sheet, lock-screen workout, Health write, share-into-Tega ===================== */
async function shareCanvas(c, file, title){ if (!IS_APP() || !window.native?.share) return false; try { return !!(await window.native.share({dataUrl:c.toDataURL('image/png'), file, title})); } catch(e){ return false; } }
// workout on the lock screen / Dynamic Island
function gLiveInfo(){ const L=G_().live; if(!L) return null; const done=L.ex.reduce((a,e)=>a+e.sets.filter(z=>z.ok).length,0);
  const e=L.ex.find(e=>e.sets.some(z=>!z.ok))||L.ex[L.ex.length-1]; if(!e) return {title:L.name, label:'Workout', detail:'', sets:done};
  const i=e.sets.findIndex(z=>!z.ok), z=e.sets[i<0?e.sets.length-1:i];
  return {title:L.name||'Workout', label:`${GX[e.x]?.n||'Exercise'} ${Math.max(1,(i<0?e.sets.length:i+1))}/${e.sets.length}`, detail:z?`${z.w?Math.round(gShowW(z.w)*10)/10+' '+gU()+' × ':''}${z.r}${GX[e.x]?.k==='t'?'s':''}`:'', sets:done}; }
function gLA(kind){ if (!IS_APP()) return; try { if (kind==='end') return nat('live','end'); const I=gLiveInfo(); if(!I) return; const L=G_().live, rest=Math.max(0,Math.round(((L.restEnd||0)-Date.now())/1000)); nat('live',kind,{...I, rest}); } catch(e){} }
{ const _s=gStart; gStart=function(){ const had=!!G_().live; _s(); if (!had) gLA('start'); else gLA('update'); };
  const _t=gTick1; gTick1=function(i,j){ _t(i,j); gLA('update'); };
  const _r=gRest; gRest=function(d,skip){ _r(d,skip); gLA('update'); };
  const _f=gFinish; gFinish=function(){ const L=G_().live, t0=L&&L.t0; _f(); gLA('end');
    // Apple Health: save the workout (setting under Settings → This phone)
    try { if (IS_APP() && t0 && localStorage.getItem('tega-hw')!=='off'){ const s=G_().sessions.slice(-1)[0]; if (s&&s.t1){ const mins=(s.t1-s.t0)/6e4; nat('saveWorkout',{start:new Date(s.t0).toISOString(), end:new Date(s.t1).toISOString(), cal:Math.round(mins*6), kind:'strength'}); } } } catch(e){} };
  const _c=gLiveClose; gLiveClose=function(){ _c(); if (!G_().live) gLA('end'); }; }
// no workout running (finished here, on another device, or the app was closed mid-way) → clear any leftover lock-screen timer
function gLAsweep(){ try { if (IS_APP() && !G_().live) gLA('end'); } catch(e){} }
setTimeout(gLAsweep, 2500); document.addEventListener('visibilitychange', ()=>{ if (!document.hidden) setTimeout(gLAsweep, 1500); });
function hwSet(on){ try { localStorage.setItem('tega-hw', on?'on':'off'); } catch(e){} render(); }
const hwOn=()=>{ try { return localStorage.getItem('tega-hw')!=='off'; } catch(e){ return true; } };
/* ===================== b332: Read a text — paste or share any message and Tega files it =====================
   A booking or confirmation from your agent, a plan from a friend, an appointment, a bill, a to-do, an idea:
   Tega reads it (AI when reachable, a rule-based reader when not), shows what it found, and adds it in one tap.
   A "you're confirmed" text upgrades the option you already have instead of adding a second one. */
let rdItems=null, rdBusy=false, rdSrc='';
const RD_K={booking:['📸','Modeling'],plan:['🤝','Plan'],event:['📅','Appointment'],due:['⏰','Due'],todo:['✅','To-do'],idea:['💡','Idea']};
function rdOpen(text, auto){ rdSrc=String(text||''); rdItems=null; rdSheet(); if (auto && rdSrc.trim().length>3) rdRead(); }
function rdSheet(){ const busy=rdBusy, it=rdItems;
  gSheet(`<span class="tag">Read a text</span><h2 class="g-sh-t">${it?(it.length?`Found ${it.length===1?'one thing':it.length+' things'}`:'Nothing to add'):'Paste a message'}</h2>
    ${it?rdReview(it):`<p class="help keep" style="margin:2px 0 10px">Bookings, plans, appointments, bills — Tega files them.</p>
    <textarea id="rdIn" class="inp grow" rows="6" style="width:100%;font-size:15px" placeholder="Paste the text here">${esc(rdSrc)}</textarea>
    <div class="row" style="gap:8px;margin-top:10px;flex-wrap:nowrap"><button class="btn ghost" style="flex:none" onclick="rdPaste()">📋 Paste</button>${typeof sampleLib!=='undefined'&&sampleLib&&sampleLib.vision?`<label class="btn ghost" style="flex:none" aria-label="Read a screenshot">🖼️<input type="file" accept="image/*" hidden onchange="rdShot(this)"></label>`:''}<button class="btn" style="flex:1;justify-content:center" ${busy?'disabled':''} onclick="rdRead()">${busy?'Reading…':'Read it'}</button></div>`}`); }
// a screenshot of a text or email: the same reader, from the picture
async function rdShot(input){ const f=input.files&&input.files[0]; input.value=''; if (!f||rdBusy) return; rdBusy=true; rdSheet(); let L=null;
  try { const sh=await rcShrink(f); const r=await sampleLib.vision(rdPrompt('(the message is in the attached screenshot — read it from the image)'), {media_type:'image/jpeg', data:sh.data}), o=r&&(r.items?r:r.value||r.data||r.result)||{}; L=rdClean(o.items); } catch(e){ L=null; }
  rdBusy=false; if (!L){ toast('Couldn’t read that screenshot — paste the text instead'); rdSheet(); return; } rdItems=L.map(x=>({...x,on:true,c0:x.client})); rdSheet(); }
async function rdPaste(){ try { const t=await navigator.clipboard.readText(); if (t){ rdSrc=t; rdSheet(); return; } } catch(e){} toast('Long-press the box and tap Paste'); document.getElementById('rdIn')?.focus(); }
async function rdRead(){ const el=document.getElementById('rdIn'); if (el) rdSrc=el.value; const t=rdSrc.trim(); if (!t){ toast('Paste a message first'); return; } if (rdBusy) return;
  rdBusy=true; rdSheet(); let L=null;
  if (typeof sampleLib!=='undefined' && sampleLib && sampleLib.json){ try { L=await rdAI(t); } catch(e){ L=null; } }
  if (!L) L=rdRules(t);
  rdBusy=false; rdItems=L.map(x=>({...x, on:true, c0:x.client})); rdSheet(); }
function rdPrompt(t){ const wd=new Date(TODAY+'T12:00').toLocaleDateString('en-US',{weekday:'long'});
  return `Today is ${TODAY} (${wd}). The user is a fashion model (agency: ${ME.ag}) who also has a social life and bills. Their clients (write the full name; they use shorthand like initials): ${rdKnown().slice(0,40).map(c=>{ const i=rdInit(c); return i&&i.length>=2?`${c} (${i.toUpperCase()})`:c; }).join(', ')||'none yet'}.${Object.keys(mState().alias||{}).length?` Their own shorthand: ${Object.entries(mState().alias).slice(0,40).map(([k,v])=>`${k} = ${v}`).join('; ')}.`:''} They pasted this message (a text, iMessage, email or invite). Pull out everything worth adding to their planner:
- booking: modeling work — type one of job, option, casting, selftape, fitting, test, digitals, travel; client (brand/company); what (short: campaign, e-com, show…); dates (list of YYYY-MM-DD); time ("8:00 AM" or "9:00 AM – 5:00 PM" or ""); location; rate (as written, or ""); status: confirmed (booked/confirmed/you got it), option (on hold/first option/pencil), cancelled (cancelled/released), or pending.
- plan: a social plan with friends — name, date, time, where, who (names, comma separated).
- event: any other appointment (doctor, haircut, meeting, class) — name, date, time, where.
- due: a bill or deadline — text, date, amount (number or null).
- todo: something they're asked to do with no date — text.
- idea: a link or idea to save — text, url.
Resolve words like "tomorrow", "Thursday", "next week" against today. Use the next upcoming date when only a weekday is given. If there's no date for a plan, booking or event, use "". Skip greetings and small talk. Message:
"""${t.slice(0,4000)}"""
Return JSON only: {"items":[{"kind":"booking|plan|event|due|todo|idea", ...fields}]}`; }
async function rdAI(t){ const r=await sampleLib.json(rdPrompt(t)), o=r&&(r.items?r:r.value||r.data||r.result)||{}; return rdClean(o.items); }
function rdClean(L){ if (!Array.isArray(L)) return null;
  return L.filter(x=>x&&RD_K[x.kind]).map(x=>({...x, client:x.kind==='booking'?rdClient(x.client):x.client, dates:Array.isArray(x.dates)?x.dates.filter(d=>/^\d{4}-\d{2}-\d{2}$/.test(d)):undefined, date:/^\d{4}-\d{2}-\d{2}$/.test(x.date||'')?x.date:''})); }
// b332: your shorthand. "CK" → Calvin Klein: from your past clients' initials, the private alias list, and every correction you make (learned).
function rdLearn(short, full){ const a=String(short||'').trim(), b=String(full||'').trim(); if (!a||!b||a.toLowerCase()===b.toLowerCase()||a.length>24) return; (mState().alias ||= {})[a.toLowerCase()]=b; }
function rdInit(n){ const w=String(n).replace(/&/g,' & ').split(/\s+/).map(x=>x==='&'?x:x.replace(/[^a-z0-9]/gi,'')).filter(x=>x&&!/^(the|of|and|inc|llc|co)$/i.test(x)); return w.length>1?w.map(x=>x==='&'?'&':x[0]).join('').toLowerCase():''; }   // letters only — a bracket in a name can't break the matcher
function rdKnown(){ let L=[]; try { const seen={}; for (const e of mAll().slice().sort((a,b)=>(b.start||'').localeCompare(a.start||''))){ const c=String(e.c||'').trim(); if (c.length>1 && !seen[c.toLowerCase()]){ seen[c.toLowerCase()]=1; L.push(c); } } } catch(err){} return L.slice(0,60); }
function rdClient(raw){ const r=String(raw||'').trim(); if (!r) return ''; const lo=r.toLowerCase(), A=mState().alias||{}; if (A[lo]) return A[lo];
  const K=rdKnown(); const ex=K.find(c=>c.toLowerCase()===lo); if (ex) return ex;
  const ini=K.filter(c=>{ const i=rdInit(c); return i && (i===lo || i.replace(/&/g,'')===lo.replace(/&/g,'')); }); if (ini.length===1) return ini[0];
  if (lo.length>=3){ const pre=K.filter(c=>c.toLowerCase().startsWith(lo)); if (pre.length===1) return pre[0]; }
  const al=MALIAS.find(([re])=>re.test(r)); return al?al[1]:r; }
function rdFindClient(t){ const A=mState().alias||{}, K=rdKnown();
  for (const [k,v] of Object.entries(A)) if (new RegExp('(^|[^a-z0-9])'+k.replace(/[.*+?^${}()|[\]\\]/g,'\\$&')+'([^a-z0-9]|$)','i').test(t)) return v;
  for (const c of K){ if (c.length>=4 && new RegExp('\\b'+c.replace(/[.*+?^${}()|[\]\\]/g,'\\$&')+'\\b','i').test(t)) return c; const i=rdInit(c); if (i && i.length>=2 && new RegExp('\\b'+i.toUpperCase().replace(/[.*+?^${}()|[\]\\]/g,'\\$&').replace(/&/g,'&?')+'\\b').test(t)) return c; }
  return ''; }
// the reader that works with no AI: dates, times and money by pattern, the kind by its words
function rdDates(t){ const out=[], push=k=>{ if (k && !out.includes(k)) out.push(k); }, y=+TODAY.slice(0,4), fix=(m,d)=>{ let k=`${y}-${String(m).padStart(2,'0')}-${String(d).padStart(2,'0')}`; if (k<addDays(TODAY,-60)) k=`${y+1}`+k.slice(4); return k; };
  const WD=['sunday','monday','tuesday','wednesday','thursday','friday','saturday'], MO=Object.keys(MMON);
  for (const x of t.matchAll(/\b(\d{1,2})\/(\d{1,2})(?:\/(\d{2,4}))?\b/g)){ const m=+x[1], d=+x[2]; if (m>=1&&m<=12&&d>=1&&d<=31) push(x[3]?`${x[3].length===2?'20'+x[3]:x[3]}-${String(m).padStart(2,'0')}-${String(d).padStart(2,'0')}`:fix(m,d)); }
  for (const x of t.matchAll(/\b(jan|feb|mar|apr|may|jun|jul|aug|sep|sept|oct|nov|dec)[a-z]*\.?\s+(\d{1,2})(?:st|nd|rd|th)?\b/gi)){ const m=MMON[MO.find(k=>k.startsWith(x[1].toLowerCase().slice(0,3)))]; if (m) push(fix(m,+x[2])); }
  if (/\btoday\b|\btonight\b/i.test(t)) push(TODAY); if (/\btomorrow\b|\btmrw\b|\btmr\b/i.test(t)) push(addDays(TODAY,1));
  if (!out.length) for (const x of t.matchAll(/\b(next\s+)?(sun|mon|tue|tues|wed|thu|thur|thurs|fri|sat)(?:day|nesday|rsday|urday)?\b/gi)){ const w=WD.findIndex(k=>k.startsWith(x[2].toLowerCase().slice(0,3))), now=new Date(TODAY+'T12:00').getDay(); let n=(w-now+7)%7; if (n===0) n=7; if (x[1]) n+=7*(n<7?1:0); push(addDays(TODAY,n)); }
  return out.sort(); }
function rdRules(t){ const dates=rdDates(t), time=(t.match(/\b(\d{1,2}(?::\d{2})?\s*(?:am|pm|a|p))\b(?:\s*(?:-|–|to)\s*(\d{1,2}(?::\d{2})?\s*(?:am|pm|a|p))\b)?/i)||[]), T12=x=>x.toUpperCase().replace(/\s*([AP])M?$/,' $1M'), tm=time[1]?T12(time[1])+(time[2]?' – '+T12(time[2]):''):'';
  const money=(t.match(/\$\s?[\d,]+(?:\.\d{2})?\s*k?/i)||[''])[0], first=t.split(/\n/).map(x=>x.trim()).find(Boolean)||t.slice(0,60);
  const where=(t.match(/\b(?:at|@)\s+([A-Z0-9][^\n,.;!?]{2,40})/)||[])[1]||'';
  if (/\b(booked|booking|confirmed|conf|option|opt|on hold|first option|second option|1st opt|2nd opt|casting|go[\s-]?see|self[\s-]?tape|fitting|call ?time|day rate|rate|usage|client|shoot|campaign|e-?com|lookbook|released)\b/i.test(t) || rdFindClient(t)){
    const typ=/self[\s-]?tape|video|e-?cast/i.test(t)?'selftape':/fitting/i.test(t)?'fitting':/casting|go[\s-]?see/i.test(t)?'casting':/\boption|\bopt\b|on hold|pencil/i.test(t)&&!/confirm|\bconf\b|booked/i.test(t)?'option':/flight|itinerary/i.test(t)?'travel':'job';
    const client=rdFindClient(t)||rdClient((t.match(/\b(?:for|with|client[:\s]+)\s+([A-Z][\w&.'-]*(?:\s+[A-Z][\w&.'-]*){0,3})/)||[])[1]||'');
    return [{kind:'booking', type:typ, client, what:'', dates, time:tm, location:where, rate:money, status:/cancel|released/i.test(t)?'cancelled':/confirm|\bconf\b|booked|you got it|locked/i.test(t)?'confirmed':typ==='option'?'option':'pending'}]; }
  if (/\b(due|bill|payment|autopay|invoice|pay by|balance)\b/i.test(t) && (money||dates.length)) return [{kind:'due', text:first.slice(0,90), date:dates[0]||'', amount:+money.replace(/[^\d.]/g,'')||null}];
  if (SOC_RE.test(t)) return [{kind:'plan', name:first.slice(0,60), date:dates[0]||'', time:tm, where, who:''}];
  if (dates.length||tm) return [{kind:'event', name:first.slice(0,60), date:dates[0]||'', time:tm, where}];
  if (/https?:\/\//.test(t)) return [{kind:'idea', text:first.slice(0,120), url:(t.match(/https?:\/\/\S+/)||[''])[0]}];
  return [{kind:'todo', text:first.slice(0,120)}]; }
// what each found item would become — so the review reads like the result
function rdLine(x){ const d=x.kind==='booking'?(x.dates||[]):[x.date].filter(Boolean), when=[d.length?d.map(nice).join(' · '):'', x.time].filter(Boolean).join(' · ');
  if (x.kind==='booking'){ const ex=rdMatch(x); return {t:`${(MT[x.type]||['Booking'])[0]}${x.client?' · '+x.client:''}`, s:[when||'date ?', x.location, x.rate, x.status!=='pending'?x.status:'', ex?'updates the one you have':''].filter(Boolean).join(' · ')}; }
  if (x.kind==='plan') return {t:x.name||'Plan', s:[when||'today', x.where, x.who].filter(Boolean).join(' · ')};
  if (x.kind==='event') return {t:x.name||'Appointment', s:[when||'date ?', x.where].filter(Boolean).join(' · ')};
  if (x.kind==='due') return {t:x.text||'Due', s:[when||'in a week', x.amount?money0(x.amount):''].filter(Boolean).join(' · ')};
  return {t:x.text||'', s:x.url||''}; }
function rdReview(L){ if (!L.length) return `<p class="sub">Tega couldn’t find a booking, plan, date or to-do in that.</p><div class="row" style="gap:8px;margin-top:12px"><button class="btn ghost" onclick="rdItems=null;rdSheet()">‹ Edit the text</button></div>`;
  return `<div class="rd-l">${L.map((x,i)=>{ const l=rdLine(x), [ic,k]=RD_K[x.kind]; const needD=(x.kind==='booking'?!(x.dates||[]).length:['plan','event','due'].includes(x.kind)&&!x.date);
    return `<div class="rd-i ${x.on?'on':''}"><input type="checkbox" ${x.on?'checked':''} aria-label="Add this" onchange="rdItems[${i}].on=this.checked;this.closest('.rd-i').classList.toggle('on',this.checked);rdCount()"><span class="rd-ic">${ic}</span><span class="rd-b"><small>${k}</small><b>${esc(l.t)}</b><em>${esc(l.s)}</em>${x.ed?rdFields(x,i):needD?`<input class="inp" type="date" onchange="rdSetDate(${i},this.value)" aria-label="Date">`:''}</span><button class="rd-e" onclick="rdItems[${i}].ed=!rdItems[${i}].ed;rdSheet()" aria-label="Edit">${x.ed?'✓':'✏️'}</button></div>`; }).join('')}</div>
    <div class="row" style="gap:8px;margin-top:12px;flex-wrap:nowrap"><button class="btn ghost" style="flex:none" onclick="rdItems=null;rdSheet()">‹ Text</button><button id="rdGo" class="btn" style="flex:1;justify-content:center" onclick="rdApply()">Add ${L.filter(x=>x.on).length}</button></div>`; }
// edit what was read before adding it — the client name you type is remembered as your shorthand
function rdFields(x,i){ const f=(k,ph,v,ty)=>`<label><span>${ph}</span><input class="inp" ${ty?`type="${ty}"`:''} value="${esc(v==null?'':v)}" onchange="rdSet(${i},'${k}',this.value)"></label>`;
  const d=x.kind==='booking'?((x.dates||[])[0]||''):(x.date||'');
  if (x.kind==='booking') return `<div class="rd-f">${f('client','Client',x.client)}<label><span>Type</span><select class="inp" onchange="rdSet(${i},'type',this.value)">${Object.entries(MT).map(([k,[l]])=>`<option value="${k}" ${x.type===k?'selected':''}>${l}</option>`).join('')}</select></label><label><span>Status</span><select class="inp" onchange="rdSet(${i},'status',this.value)">${[['confirmed','Confirmed'],['option','Option'],['pending','Pending'],['cancelled','Cancelled']].map(([k,l])=>`<option value="${k}" ${x.status===k?'selected':''}>${l}</option>`).join('')}</select></label>${f('date','Date',d,'date')}${f('time','Time',x.time)}${f('rate','Rate',x.rate)}${f('location','Where',x.location)}</div>`;
  if (x.kind==='due') return `<div class="rd-f">${f('text','What',x.text)}${f('date','Due',d,'date')}${f('amount','Amount',x.amount)}</div>`;
  if (x.kind==='todo'||x.kind==='idea') return `<div class="rd-f">${f('text','Text',x.text)}</div>`;
  return `<div class="rd-f">${f('name','What',x.name)}${f('date','Date',d,'date')}${f('time','Time',x.time)}${f('where','Where',x.where)}</div>`; }
function rdSet(i,k,v){ const x=rdItems&&rdItems[i]; if (!x) return; if (k==='date'){ rdSetDate(i,v); } else if (k==='amount') x.amount=+String(v).replace(/[^\d.]/g,'')||null; else x[k]=v; const b=document.querySelectorAll('#g-sheet .rd-i')[i]; if (b){ const l=rdLine(x); b.querySelector('.rd-b b').textContent=l.t; b.querySelector('.rd-b em').textContent=l.s; } }
function rdCount(){ const b=document.getElementById('rdGo'); if (b) b.textContent='Add '+(rdItems||[]).filter(x=>x.on).length; }
function rdSetDate(i,v){ const x=rdItems[i]; if (!x||!v) return; if (x.kind==='booking'){ const D=x.dates||[]; x.dates=D.length>1&&D[0]!==v?[v,...D.slice(1).filter(k=>k>v)]:[v]; } else x.date=v; }
// a booking you already have: same client, a date within a day
function rdMatch(x){ const w=(String(x.client||'').toLowerCase().match(/[a-z0-9&]{3,}/)||[''])[0]; if (!w) return null;
  return mAll().find(e=>(e.c+' '+(e.p||'')).toLowerCase().includes(w) && (!(x.dates||[]).length || (e.d||[]).some(a=>(x.dates||[]).some(b=>Math.abs(daysBetween(a,b))<=1)))) || null; }
function rdApply(){ const L=(rdItems||[]).filter(x=>x.on); if (!L.length){ gSheetClose(); return; } const done=[];
  for (const x of L){
    if (x.kind==='booking'){ if (x.c0 && x.client && x.c0!==x.client) rdLearn(x.c0, x.client); x.client=rdClient(x.client); const M=mState(), ex=rdMatch(x), rn=+(String(x.rate||'').replace(/[^\d.k]/gi,'').replace(/(\d)k$/i,'$1000'))||0, typ=MT[x.type]?x.type:'job';
      const st=x.status==='confirmed'?'confirmed':x.status==='cancelled'?'cancelled':x.status==='option'?'option':'unknown', t2=st==='confirmed'&&typ==='option'?'job':typ;
      const mine=ex&&(M.add||[]).find(a=>a.id===ex.id);
      if (mine){ Object.assign(mine, {t:t2, s:st==='unknown'?mine.s:st, d:(x.dates||[]).length?x.dates:mine.d, tm:x.time||mine.tm, r:x.rate||mine.r, rn:rn||mine.rn, loc:x.location||mine.loc}); done.push('updated '+mine.c); }
      else if (ex && st!=='unknown' && !(x.dates||[]).length){ M.st[ex.id]=st; done.push(ex.c+' '+st); }
      else { M.add.push({id:'X'+uid(), t:t2, s:st==='unknown'?(t2==='job'?'confirmed':'unknown'):st, c:x.client||'Booking', d:(x.dates||[]).length?x.dates:[TODAY], tm:x.time||'', r:x.rate||'', rn:rn>=100?rn:undefined, p:x.what||'', loc:x.location||'', ag:'text'}); done.push((ex?'updated ':'')+(x.client||'booking')); } }
    else if (x.kind==='plan'){ const C=(S.circle ||= {ev:[],people:[]}), d=x.date||TODAY; if (!C.ev.some(e=>e.d===d&&e.name.toLowerCase()===String(x.name).toLowerCase())){ C.ev.push({id:'P'+uid(), d, name:String(x.name||'Plan').slice(0,80), where:[x.time,x.where,x.who].filter(Boolean).join(' · ').slice(0,100), src:'text'}); for (const p of String(x.who||'').split(',').map(z=>z.trim()).filter(Boolean)) socSeen(p,d); } done.push('plan'); }
    else if (x.kind==='event'){ (S.events ||= []).push({id:'E'+uid(), d:x.date||TODAY, t:String(x.name||'Appointment').slice(0,80), tm:x.time||'', where:x.where||''}); done.push('appointment'); }
    else if (x.kind==='due'){ (S.dl ||= []).push({id:uid(), d:x.date||addDays(TODAY,7), text:String(x.text||'Due').slice(0,120)+(x.amount?` · ${money0(x.amount)}`:''), type:x.amount?'bill':'other', done:'', src:'text'}); done.push('due date'); }
    else if (x.kind==='todo'){ S.quests.push({id:uid(), text:String(x.text).slice(0,140), size:'S', track:'', defn:'', created:TODAY, done:''}); done.push('to-do'); }
    else if (x.kind==='idea'){ (S.ideas ||= []).push({id:uid(), text:String(x.text||x.url).slice(0,140), url:x.url||undefined, d:TODAY, done:'', stage:'idea', pillar:pillarOf(String(x.text||''))}); done.push('idea'); }
  }
  _mVer++; commit({skipXp:true}); gSheetClose(); rdItems=null; rdSrc=''; toast('✓ Added '+(done.length>2?done.length+' things':done.join(' + '))); }
function rdEvent(id){ const e=(S.events||[]).find(x=>x.id===id); if (!e) return; gSheet(`<span class="tag">Appointment</span><h2 class="g-sh-t">${esc(e.t)}</h2><div class="sub">${esc([niceLong(e.d),e.tm,e.where].filter(Boolean).join(' · '))}</div><div class="g-opts" style="margin-top:12px"><button onclick="rdEventDel('${id}')">Remove</button><button onclick="gSheetClose()">Close</button></div>`); }
function rdEventDel(id){ S.events=(S.events||[]).filter(x=>x.id!==id); commit({skipXp:true}); gSheetClose(); toast('Removed'); }
// Share → Tega.exe from any app: links and text wait in an inbox until you file them
let _inbox=[];
window.tegaInbox = L => { _inbox=_inbox.concat(L||[]).slice(-20); if (_inbox.length) inboxOpen(); };
function inboxOpen(){ if (!_inbox.length) return gSheetClose&&gSheetClose(); const x=_inbox[0], u=x.url||'', t=(x.text||'').trim(), host=(()=>{ try { return new URL(u).hostname.replace(/^www\./,''); } catch(e){ return ''; } })();
  const label=(t&&t!==u?t:host||u).slice(0,120);
  gSheet(`<span class="tag">Shared into Tega${_inbox.length>1?` · 1 of ${_inbox.length}`:''}</span><h2 class="g-sh-t">${esc(label||'Shared item')}</h2>${u?`<div class="sub" style="word-break:break-all">${esc(u.slice(0,140))}</div>`:''}
    <div class="g-opts" style="margin-top:12px">${t.length>8?`<button onclick="inboxRead()" style="order:-2;outline:2px solid var(--good)">✨ Read it for me</button>`:''}<button onclick="inboxFile('hang')" style="${/partiful|opentable|resy|posh|eventbrite|dice\.fm|axs|tock/i.test(u)||SOC_RE.test(t)?'order:-1;outline:2px solid var(--good)':''}">🤝 Hangout</button><button onclick="inboxInspo()">✦ Inspo</button><button onclick="inboxFile('idea')">Content idea</button><button onclick="inboxFile('dl')">Deadline</button><button onclick="inboxFile('note')">Note for today</button><button onclick="inboxFile('skip')">Skip</button></div>`); }
function inboxRead(){ const x=_inbox.shift(); if (!x) return; rdOpen([x.text,x.url&&x.url!==x.text?x.url:''].filter(Boolean).join('\n'), true); }
function inboxInspo(){ const x=_inbox[0]; if (!x) return; const live=lrSubs().filter(z=>!z.archived); gSheet(`<span class="tag">Save as inspo for…</span><h2 class="g-sh-t">Which subject?</h2><div class="g-opts" style="margin-top:12px">${live.map(z=>`<button onclick="inboxInspoTo('${z.id}')">${esc(z.icon||'✦')} ${esc(z.name)}</button>`).join('')}<button onclick="inboxOpen()">‹ Back</button></div>`); }
function inboxInspoTo(sid){ const x=_inbox.shift(); if (!x) return; const u=x.url||((x.text||'').match(/https?:\/\/\S+/)||[''])[0]; const t=(x.text||'').replace(u,'').trim().slice(0,120); (lrSub(sid).inspo ||= []).push(inspoItem(u||x.text,t)); commit(); toast(`Saved to ${lrSub(sid).name} inspo`); if (_inbox.length) inboxOpen(); else gSheetClose(); }
function inboxFile(kind){ const x=_inbox.shift(); if (!x) return; const u=x.url||'', t=((x.text||'').trim()||u).slice(0,140);
  if (kind==='hang'){ socFromText([x.text,x.url].filter(Boolean).join('\n')); }
  else if (kind==='idea'){ (S.ideas ||= []).push({id:uid(), text:t, url:u||undefined, d:TODAY, done:'', stage:'idea', pillar:pillarOf(t)}); commit({skipXp:true}); toast('Added to Content ideas'); }
  else if (kind==='dl'){ (S.dl ||= []).push({id:uid(), d:addDays(TODAY,7), text:t, type:'other', done:'', url:u||undefined}); commit({skipXp:true}); toast('Deadline in a week — change the date in Today'); }
  else if (kind==='note'){ const d=ensureDay(TODAY); d.note=((d.note||'')+(d.note?'\n':'')+t+(u&&u!==t?' '+u:'')).slice(0,2000); commit({skipXp:true}); toast('Saved to today'); }
  if (_inbox.length) inboxOpen(); else gSheetClose(); }


/* ===================== b198: press-and-hold a bottom tab for its quick actions ===================== */
const TAB_GO=(v,set)=>()=>{ try { set&&set(); } catch(e){} go(v); render(); };
const NAV_QA={
  today:[['✓','Check in',()=>{ go('today'); setTimeout(openCheckin,250); }],['!','Add deadline',()=>{ go('today'); setTimeout(dlAddOpen,250); }],['★','New quest',()=>openQuick()],['◎','Season',TAB_GO('quarter')],['↻','Sunday review',()=>openReview()]],
  life:[['◍','Circle',TAB_GO('social')],['✎','Learning',TAB_GO('learn')]],
  model:[['◉','Now',TAB_GO('model',()=>mTab='now')],['▤','Bookings',TAB_GO('model',()=>mTab='book')]],
  content:[['▶','Log a post',()=>{ go('content'); setTimeout(()=>openLog('post'),250); }],['◇','Ideas',TAB_GO('content',()=>ctTab='ideas')],['▦','Plan',TAB_GO('content',()=>ctTab='plan')]],
  datum:[['⚒︎','Bench',TAB_GO('datum',()=>dView='bench')],['◎','Casters',TAB_GO('datum',()=>dView='casters')],['$','Business',TAB_GO('datum',()=>dView='biz')]],
  gym:[['◆','Start workout',()=>window.tegaDeepLink('tegaexe://workout')],['♥','Recovery',TAB_GO('gym',()=>gTab='recovery')],['▦','Plan',TAB_GO('gym',()=>gTab='plan')]],
  money:[['≡','Scan receipt',()=>receiptOpen()],['$','Now',TAB_GO('money',()=>moneyTab='now')],['≈','Spending',TAB_GO('money',()=>moneyTab='spending')],['✂︎','Taxes',TAB_GO('money',()=>moneyTab='taxes')],['▦','Accounts',TAB_GO('money',()=>moneyTab='accounts')]],
};
let _navHold=null, _navHeldAt=0;
function navHeld(){ return Date.now()-_navHeldAt<600; }
function navMenu(btn){ const v=btn.dataset.tab, L=NAV_QA[v]; if(!L) return; navMenuClose(); _navHeldAt=Date.now(); nat('haptic','medium');
  const r=btn.getBoundingClientRect(), nav=btn.closest('.nav'), nr=nav.getBoundingClientRect(), W=Math.min(250, innerWidth-24);
  const m=document.createElement('div'); m.id='navqa'; const pl=Math.max(12,Math.min(innerWidth-W-12, r.left+r.width/2-W/2)); const mat=(v==='life'||LIFE.some(([k])=>k===v))?'street':({model:'holo',content:'vf',datum:'chrome',gym:'arise',money:'lab'})[v]||'crt'; m.dataset.hl=mat;   // b307: Life's menu wears the Life look
  const name=btn.getAttribute('aria-label')||v, hd=({crt:`&gt; ${name}`,holo:name,vf:`<u></u>REC · ${name}`,chrome:name,arise:`◆ SYSTEM · ${name}`,lab:name,street:name})[mat];
  m.innerHTML=`<div class="nq-dim"></div><div class="nq-pop" role="menu" style="left:${pl}px;bottom:${innerHeight-nr.top+14}px;width:${W}px;transform-origin:${Math.round(r.left+r.width/2-pl)}px 100%"><div class="nq-hd">${hd}</div>${L.map((x,i)=>`<button role="menuitem" data-i="${i}"><i>${x[0]}</i><span>${esc(x[1])}</span></button>`).join('')}<button class="nq-open" data-i="go"><i>›</i><span>Open ${esc(btn.getAttribute('aria-label')||v)}</span></button></div><div class="nq-lift" style="left:${r.left}px;top:${r.top}px;width:${r.width}px;height:${r.height}px">${btn.querySelector('svg')?.outerHTML||''}</div>`;
  document.body.appendChild(m); requestAnimationFrame(()=>m.classList.add('on'));
  m.addEventListener('click',e=>{ if (!m.classList.contains('on')&&m.classList.contains('off')) return; const b=e.target.closest('button'); if (!b && navHeld()) return; navMenuClose(); if (!b && e.target.closest('.nq-lift')) return go(v); if(!b) return; if (b.dataset.i==='go') return go(v); try { L[+b.dataset.i][2](); } catch(err){ console.warn(err); go(v); } }); }
function navMenuClose(){ const m=document.getElementById('navqa'); if (!m) return; m.id=''; m.classList.remove('on'); m.classList.add('off'); setTimeout(()=>m.remove(),140); }
// the tab under a finger, even while a menu covers the bar (so holding another tab switches menus)
function navTabAt(e){ const t=e.touches&&e.touches[0]; if(!t) return null; for (const b of document.querySelectorAll('.nav button[data-tab]')){ const r=b.getBoundingClientRect(); if (t.clientX>=r.left&&t.clientX<=r.right&&t.clientY>=r.top-6&&t.clientY<=r.bottom+6) return b; } return null; }
let _navPress=null;
function navPressEnd(){ clearTimeout(_navHold); if (_navPress){ _navPress.classList.remove('nq-press'); _navPress=null; } }
document.addEventListener('touchstart',e=>{ const b=navTabAt(e); if(!b) return; navPressEnd(); _navPress=b; b.classList.add('nq-press');
  _navHold=setTimeout(()=>{ b.classList.remove('nq-press'); _navPress=null; navMenu(b); },420); },{passive:true});
for (const ev of ['touchend','touchmove','touchcancel']) document.addEventListener(ev,navPressEnd,{passive:true});
document.addEventListener('contextmenu',e=>{ const b=e.target.closest&&e.target.closest('.nav button[data-tab]'); if (b){ e.preventDefault(); navMenu(b); return; } if (!e.target.closest('input,textarea,[contenteditable],.ph-stage')) e.preventDefault(); });


/* ===================== b201: re-renders keep every running animation where it was (no jumps, no replays) ===================== */
{ const _r=render; render=function(){ const out=_r.apply(this,arguments); try { pxScan(); for (const m of pxItems) pxDraw(m); } catch(e){} return out; }; }
// …and every sideways strip / inner scroller stays where you left it (tapping a date no longer snaps the strip back)
{ const ck=el=>el.tagName+'.'+(typeof el.className==='string'?el.className.split(' ')[0]:'');
  // b298: only elements you actually scrolled are remembered (was: read scroll on every element of the page each render — ~30% of render time)
  const seen=new Set(), sel=el=>el.tagName.toLowerCase()+(ck(el).split('.')[1]?'.'+CSS.escape(ck(el).split('.')[1]):''), nth=el=>{ const k=ck(el); return [...document.querySelectorAll('#app '+sel(el))].filter(e=>ck(e)===k).indexOf(el); };
  // b303: positions are noted as you scroll, so a redraw never has to lay out the old page just to read them (~19 ms a tap on Today)
  const at=new WeakMap(); document.addEventListener('scroll', e=>{ const t=e.target; if (t && t.nodeType===1 && t.closest && t.closest('#app')){ seen.add(t); at.set(t,[t.scrollLeft,t.scrollTop]); } }, {capture:true, passive:true});
  const _r=render; render=function(){ const pos=[]; try { for (const el of seen){ if (!el.isConnected){ seen.delete(el); continue; } const p=at.get(el); if (p && (p[0]>0||p[1]>0)) pos.push([sel(el), ck(el), nth(el), p[0], p[1]]); } } catch(e){}
    const out=_r.apply(this,arguments);
    for (const [s,k,i,x,y] of pos) try { const el=[...document.querySelectorAll('#app '+s)].filter(e=>ck(e)===k)[i]; if (el){ if (x) el.scrollLeft=x; if (y) el.scrollTop=y; seen.add(el); at.set(el,[x,y]); } } catch(e){}
    return out; }; }
// a sheet left open never sits on top of a different page
{ const stamp=new MutationObserver(l=>{ for (const m of l) for (const n of m.addedNodes) if (n.nodeType===1 && (n.id==='g-sheet'||n.classList.contains('modal'))) n.dataset.at=Date.now(); }); stamp.observe(document.body,{childList:true});
  window.addEventListener('hashchange',()=>{ const old=el=>el && Date.now()-(+el.dataset.at||0)>300; const g=document.getElementById('g-sheet'); if (old(g)) try { gSheetClose(); } catch(e){ g.remove(); } for (const m of document.querySelectorAll('.modal')) if (old(m) && !['lvs','ci'].includes(m.id)) { const x=m.querySelector('.x,[aria-label=Close]'); if (x) x.click(); else m.remove(); } navMenuClose(); }); }
{ const akey=(a,cnt)=>{ const t=a.effect&&a.effect.target; if(!t||!a.animationName) return null; const k=a.animationName+'|'+(a.effect.pseudoElement||'')+'|'+t.tagName+'.'+(typeof t.className==='string'?t.className.replace(/\b(on|show|vis|holding|nq-press)\b/g,'').trim():''); const i=cnt[k]=(cnt[k]||0)+1; return k+'#'+i; };
  // b298: only when the same page re-renders — a page change starts its animations fresh anyway, and reading them costs a full style pass
  let lastV=null; const _r=render; render=function(){ let saved=null; const same=lastV===view;
    if (same) try { const cnt={}; saved=new Map(); for (const a of document.getAnimations()){ if (!a.effect||!a.effect.target||!a.effect.target.closest||!a.effect.target.closest('#app')) continue; const k=akey(a,cnt); if (k&&a.currentTime!=null) saved.set(k,a.currentTime); } } catch(e){ saved=null; }
    const out=_r.apply(this,arguments);
    if (saved&&saved.size) try { const cnt={}; for (const a of document.getAnimations()){ if (!a.effect||!a.effect.target||!a.effect.target.closest||!a.effect.target.closest('#app')) continue; const k=akey(a,cnt), v=k&&saved.get(k); if (v!=null && a.currentTime!=null && a.currentTime<v) a.currentTime=v; } } catch(e){}
    lastV=view; return out; }; }

// background updates (sync, refresh, timers) never wipe what you're typing: they wait until you leave the field
{ const typing=()=>{ const a=document.activeElement; return !!(a && a.matches && a.matches('#app input:not([type=checkbox]):not([type=radio]):not([type=range]), #app textarea, #app select')); };
  let deferred=false; const _r=render;
  for (const ev of ['input','change','submit','keydown']) document.addEventListener(ev, ()=>{ _userAct=Date.now(); }, true);
  render=function(){ if (typing() && Date.now()-_userAct>900){ deferred=true; return; } deferred=false; return _r.apply(this,arguments); };
  document.addEventListener('focusout', ()=>{ if (deferred) setTimeout(()=>{ if (deferred && !typing()) render(); },30); }); }

function t3fit(el){ el.style.height='auto'; el.style.height=el.scrollHeight+'px'; }
// b302: all boxes in one pass — set, then measure, then size (was a forced layout per box, every render)
{ const _r=render; render=function(){ const out=_r.apply(this,arguments); try { const L=[...document.querySelectorAll('.top3 textarea.t3in')]; for (const el of L) el.style.height='auto'; const h=L.map(el=>el.scrollHeight); L.forEach((el,i)=>el.style.height=h[i]+'px'); } catch(e){} return out; }; }

