/* ===================== pixel character: redraws the avatar / room media at low resolution, scaled up with hard pixels ===================== */
const PX_SEL='.av-stack .av-still, .av-stack video, .pfp-v:not(.pfp-b), video.anim, .room-art';   // .pfp-b: the baked avatar is already pixel art
function pxOn(){ try { const sk=document.documentElement.getAttribute('data-skin'); return (sk==='crt' || (['holo','chrome','lab','arise','vf'].includes(sk) && baseSkin()==='crt')) && (S ? S.pxChar!==false : true); } catch(e){ return false; } }
const pxItems=new Set(); let pxT=0, pxLast=0;
function pxAttach(m){ if (m.controls) return; if (m._px){ if (!m._px.isConnected || m.nextElementSibling!==m._px) m.insertAdjacentElement('afterend', m._px); pxItems.add(m); return; } const c=document.createElement('canvas'); c.className='px-c'; c.setAttribute('aria-hidden','true'); m._px=c; m.classList.add('px-src'); m.insertAdjacentElement('afterend', c); pxItems.add(m); }
function pxDetach(m){ try { m._px?.remove(); } catch(e){} m._px=null; m.classList.remove('px-src'); pxItems.delete(m); }
function pxScan(){ const on=pxOn(); document.documentElement.classList.toggle('px-on', on);
  if (!on){ for (const m of [...pxItems]) pxDetach(m); return; }
  for (const m of document.querySelectorAll(PX_SEL)) pxAttach(m);
  for (const m of [...pxItems]) if (!m.isConnected) pxDetach(m); }
// size a canvas to real device pixels so the browser never smooths (blurs) our pixels when it scales them
function devFit(c, w, h){ const r=Math.min(3, window.devicePixelRatio||1), W=Math.max(1,Math.round(w*r)), H=Math.max(1,Math.round(h*r)); if (c.width!==W) c.width=W; if (c.height!==H) c.height=H; return r; }
function pxDraw(m){ const c=m._px; if(!c) return; const op=m.offsetParent; if(!op){ c.style.display='none'; return; }
  if (sprOn() && m.classList.contains('pfp-v') && typeof PXL!=='undefined' && PXL.idle && pxlDraw(c, m, 'idle')) return;
  if (sprOn() && m.closest('.av-stack')){ if (m.tagName==='VIDEO'){ c.style.display='none'; return; } if (m.classList.contains('av-still') && sprDraw(m)) return; }
  const W=m.offsetWidth, H=m.offsetHeight; if (!W||!H){ c.style.display='none'; return; }
  const isV=m.tagName==='VIDEO', ready=isV ? (m.readyState>=2 && (!m.classList.contains('av-v') || m.classList.contains('on'))) : (m.complete && m.naturalWidth>0);
  c.style.display=ready?'block':'none'; c._ok=0; if(!ready) return;
  Object.assign(c.style,{left:m.offsetLeft+'px', top:m.offsetTop+'px', width:W+'px', height:H+'px', borderRadius:getComputedStyle(m).borderRadius});
  const cols = Math.max(24, Math.min(96, Math.round(W/2.2))), rows=Math.max(1,Math.round(cols*H/W));
  const o=pxDraw.o ||= document.createElement('canvas'); if (o.width!==cols) o.width=cols; if (o.height!==rows) o.height=rows; devFit(c, W, H);
  const nw=isV?m.videoWidth:m.naturalWidth, nh=isV?m.videoHeight:m.naturalHeight; if(!nw||!nh) return;
  const fit=getComputedStyle(m).objectFit, ar=W/H, nar=nw/nh; let sx=0,sy=0,sw=nw,sh=nh;
  if (fit==='cover'){ if (nar>ar){ sw=nh*ar; sx=(nw-sw)/2; } else { sh=nw/ar; const pos=parseFloat((getComputedStyle(m).objectPosition.split(' ')[1])||'50')/100; sy=(nh-sh)*(isNaN(pos)?.5:pos); } }
  const ox=o.getContext('2d'); ox.imageSmoothingEnabled=true; ox.clearRect(0,0,cols,rows); try { ox.filter='contrast(1.12) saturate(1.25)'; } catch(e){}
  try { ox.drawImage(m,sx,sy,sw,sh,0,0,cols,rows); } catch(e){}
  const x=c.getContext('2d'); x.imageSmoothingEnabled=false; x.clearRect(0,0,c.width,c.height); x.drawImage(o,0,0,c.width,c.height); c._ok=1; }
// b298: only moving pictures redraw every frame; a still is drawn once (re-checked each second in case the page moved) — was every still, 33×/s, forever
let pxFull=0;
function pxLoop(t){ requestAnimationFrame(pxLoop); if (!pxItems.size) return; if (t-pxLast<30) return; pxLast=t; const all=t-pxFull>1000; if (all) pxFull=t;
  for (const m of pxItems) if (all || m.tagName==='VIDEO' || !m._px || !m._px._ok) pxDraw(m); }
requestAnimationFrame(pxLoop);
new MutationObserver(()=>{ clearTimeout(pxT); pxT=setTimeout(pxScan,60); }).observe(document.documentElement,{childList:true,subtree:true,attributes:true,attributeFilter:['data-skin']});
// everything else that animates (raid bosses, the room, level-up art) goes through one SVG pixel filter
(function(){ const mk=()=>{ if (document.getElementById('px-defs')) return; document.body.insertAdjacentHTML('beforeend', '<svg id="px-defs" width="0" height="0" style="position:absolute" aria-hidden="true"><filter id="pxf" x="0" y="0" width="1" height="1" color-interpolation-filters="sRGB"><feFlood x="1" y="1" height="1" width="1"/><feComposite width="3" height="3"/><feTile result="t"/><feComposite in="SourceGraphic" in2="t" operator="in"/><feMorphology operator="dilate" radius="1.5"/></filter></svg>'); }; if (document.body) mk(); else document.addEventListener('DOMContentLoaded', mk); })();
function pxToggle(){ S.pxChar = S.pxChar===false; commit({skipXp:true}); pxScan(); }


/* ===================== pixel sprite moods: the avatar becomes a 64px sprite and the app animates it from your real day ===================== */
const SPR={base:null, src:'', w:64, h:0, once:null, onceAt:0};
function sprOn(){ return pxOn() && (S ? S.sprite!==false : true); }
function sprPlay(name){ SPR.once=name; SPR.onceAt=performance.now(); }
const SPR_FX={ idle:[6,140,1], hype:[8,90,0], flex:[8,110,0], tired:[6,260,1], levelup:[12,90,0], money:[8,110,0], locked:[4,160,1], missed:[6,150,0] };
function sprMood(){ return 'idle'; }
function sprMoodAll(){ const now=performance.now();
  if (SPR.once){ const P=PXL[SPR.once], [n,ms]=P?[P.n,P.ms]:SPR_FX[SPR.once]; if (now-SPR.onceAt < n*ms + (P?900:n*ms)) return SPR.once; SPR.once=null; }
  try { if (G_().live || ensureDatum().session) return 'locked'; } catch(e){}
  const h=new Date().getHours(), ci=S.days?.[TODAY]?.checkin; if ((ci && ci.feel!=null && ci.feel<=1) || h<5 || (R_&&R_().deb&&false)) return 'tired';
  return 'idle'; }
function sprBase(img){ const src=img.currentSrc||img.src; if (SPR.base && SPR.src===src) return SPR.base; if (!img.complete || !img.naturalWidth) return null;
  const W=64, H=Math.round(64*img.offsetHeight/Math.max(1,img.offsetWidth)) || 80, c=document.createElement('canvas'); c.width=W; c.height=H; const x=c.getContext('2d');
  const nw=img.naturalWidth, nh=img.naturalHeight, ar=W/H, nar=nw/nh; let sx=0,sy=0,sw=nw,sh=nh; if (nar>ar){ sw=nh*ar; sx=(nw-sw)/2; } else { sh=nw/ar; sy=(nh-sh)*.35; }
  x.imageSmoothingEnabled=true; x.drawImage(img,sx,sy,sw,sh,0,0,W,H);
  let d; try { d=x.getImageData(0,0,W,H); } catch(e){ return null; }
  const p=d.data, q=v=>Math.round(v/36)*36; // posterize to a small palette, then ink the edges
  for (let i=0;i<p.length;i+=4){ p[i]=Math.min(255,q(p[i])); p[i+1]=Math.min(255,q(p[i+1])); p[i+2]=Math.min(255,q(p[i+2])); }
  const L=i=>p[i]*.3+p[i+1]*.59+p[i+2]*.11, o=new Uint8ClampedArray(p);
  for (let y=1;y<H-1;y++) for (let xx=1;xx<W-1;xx++){ const i=(y*W+xx)*4, l=L(i); if (Math.abs(l-L(i+4))>70 || Math.abs(l-L(i+W*4))>70){ if (l<L(i+4)||l<L(i+W*4)){ o[i]=o[i+1]=o[i+2]=Math.max(0,l*.35); } } }
  d.data.set(o); SPR.base=d; SPR.src=src; SPR.h=H; return d; }
function sprFrame(ctx, base, mood, f){ const W=base.width, H=base.height; const out=ctx.createImageData(W,H), s=base.data, o=out.data;
  const put=(x,y,r,g,b)=>{ if(x<0||y<0||x>=W||y>=H) return; const i=(y*W+x)*4; o[i]=r;o[i+1]=g;o[i+2]=b;o[i+3]=255; };
  const blit=(dy,opts={})=>{ for (let y=0;y<H;y++){ const sy=y-dy-((opts.top&&y<H*opts.top)?opts.topDy||0:0) - ((opts.bottom&&y>=H*opts.bottom)?opts.botDy||0:0); for (let x=0;x<W;x++){ const syy=Math.max(0,Math.min(H-1,sy)), i=(y*W+x)*4, j=(syy*W+x)*4; let r=s[j],g=s[j+1],b=s[j+2];
      if (opts.dim){ r*=opts.dim; g*=opts.dim; b*=opts.dim; } if (opts.gray){ const l=r*.3+g*.59+b*.11; r=r+(l-r)*opts.gray; g=g+(l-g)*opts.gray; b=b+(l-b)*opts.gray; } if (opts.tint){ r=r*.8+opts.tint[0]*.2; g=g*.8+opts.tint[1]*.2; b=b*.8+opts.tint[2]*.2; }
      o[i]=r;o[i+1]=g;o[i+2]=b;o[i+3]=255; } } };
  const star=(cx,cy,c)=>{ put(cx,cy,...c); put(cx-1,cy,...c); put(cx+1,cy,...c); put(cx,cy-1,...c); put(cx,cy+1,...c); };
  const frame=(c,th)=>{ for (let t=0;t<th;t++) for (let x=0;x<W;x++){ put(x,t,...c); put(x,H-1-t,...c); } for (let t=0;t<th;t++) for (let y=0;y<H;y++){ put(t,y,...c); put(W-1-t,y,...c); } };
  const glint=k=>{ const gy=Math.round(H*.40); for (let t=0;t<3;t++){ put(Math.round(W*.25)+k*7+t, gy-t, 255,255,255); } };
  const Z=(x,y)=>{ const c=[200,230,255]; for (let i=0;i<3;i++){ put(x+i,y,...c); put(x+i,y+2,...c); } put(x+1,y+1,...c); };
  switch(mood){
    case 'idle': blit(0,{bottom:.62, botDy:(f===1||f===2)?-1:0}); if (f<3) glint(f); break;
    case 'hype': { const b=[0,-2,-4,-5,-4,-2,-1,0][f]; blit(b,{tint:[255,240,140]}); const C=[255,240,120]; if (f>=3&&f<=6){ star(8,8+f,C); star(W-9,10+f,C); star(W-14,4+f,[120,255,200]); } break; }
    case 'flex': { const b=[0,-1,-2,-3,-3,-3,-2,0][f]; blit(b); const c=[57,255,159]; if (f>=2&&f<=6){ for (let i=0;i<4;i++){ put(3+i,Math.round(H*.6)-i*2-f,...c); put(W-4-i,Math.round(H*.6)-i*2-f,...c); } } if (f>=5){ const dy=(f-5)*3; put(Math.round(W*.72),Math.round(H*.30)+dy,120,200,255); put(Math.round(W*.72),Math.round(H*.30)+dy+1,120,200,255); } break; }
    case 'tired': { const nod=[0,1,2,2,1,0][f]; blit(0,{top:.62, topDy:nod, dim:.78}); Z(W-14+(f%2), 10-f); if (f>2) Z(W-9, 4-(f-3)); break; }
    case 'levelup': { const dy=[0,1,2,-3,-6,-8,-8,-7,-5,-2,0,0][f]; blit(dy,{tint:f>=3&&f<=9?[120,255,200]:null}); if (f>=3&&f<=9) frame([57,255,159], f%2?2:1);
      if (f>=6&&f<=10){ const r=(f-5)*6, cx=W/2, cy=H/2; for (let a=0;a<12;a++){ const an=a/12*Math.PI*2; star(Math.round(cx+Math.cos(an)*r), Math.round(cy+Math.sin(an)*r*1.2), a%2?[255,240,120]:[57,255,159]); } } break; }
    case 'money': { blit(0,{tint:f>=4?[255,220,80]:null}); const cy=[2,10,18,24,24,22,24,24][f], cx=W-12, wdt=[3,3,3,3,1,3,1,3][f]; for (let y=-2;y<=2;y++) for (let x=-wdt;x<=wdt;x++) if (x*x/(wdt*wdt+.1)+y*y/4.4<=1) put(cx+x,cy+y,255,205,60); put(cx,cy,255,245,170); break; }
    case 'locked': { blit(0,{top:.6, topDy:0}); frame(f%2?[77,216,255]:[57,255,159], f%2?1:2); break; }
    case 'missed': { const dr=[0,1,2,3,3,3][f]; blit(0,{top:.6, topDy:dr, gray:Math.min(1,f*.25)}); if (f>=3&&f<=5){ const c=[200,210,220]; for (let i=0;i<f-1;i++) put(Math.round(W*.6)+i*2, Math.round(H*.58)-i, ...c); } break; }
    default: blit(0);
  }
  ctx.putImageData(out,0,0); }
function sprDraw(m){ const c=m._px; { const md=sprMood(); if (PXL[md] && pxlDraw(c, m, md)) return true; if (PXL.idle && pxlDraw(c, m, 'idle')) return true; } const base=sprBase(m); if (!base){ return false; } const mood=sprMood(), [n,ms,loop]=SPR_FX[mood]||SPR_FX.idle;
  const t=performance.now(), f = loop ? Math.floor(t/ms)%n : Math.min(n-1, Math.floor((t-SPR.onceAt)/ms)%(n*2) < n ? Math.floor((t-SPR.onceAt)/ms)%n : n-1);
  const W=m.offsetWidth, H=m.offsetHeight; c.style.display='block'; Object.assign(c.style,{left:m.offsetLeft+'px', top:m.offsetTop+'px', width:W+'px', height:H+'px', borderRadius:getComputedStyle(m).borderRadius});
  if (c.width!==base.width) c.width=base.width; if (c.height!==base.height) c.height=base.height;
  const key=mood+':'+f; if (c._k===key) return true; c._k=key; sprFrame(c.getContext('2d'), base, mood, f); return true; }

/* PixelLab sprite sheets (64px frames). Generated by scripts/pixellab.py in the tega-app repo. */
