/* ===================== b412: cards evolve — the name earns a title (Steady → Iron → Titan), the picture comes alive (sparks → embers → gold + holo); the moment is saved for the Sunday review ===================== */
/* Same thresholds and bonuses as before (7 / 21 / 66 uses → +10 / +20 / +30%), so the economy is unchanged: this is how evolving looks. */
const EVO_T=['','',' ★',' ★★',' ★★★'];   /* the name earns its stars: Gym → Gym ★ → Gym ★★ → Gym ★★★ */
const evoTierU=n=>n>=66?4:n>=21?3:n>=7?2:1;
function evoName(c,t){ return String(c.l||'').replace(/^(Top 3|Main): ?/,'')+(EVO_T[t]||''); }
/* the picture comes alive: the exact pixel effects from the chosen mock (#26), drawn on a 62×38 canvas over the art window, scaled up pixelated.
   2 = first sparks (a few 1×2 embers drift up), 3 = embers + dithered glow from below + pulsing edge in the class colour, 4 = the same in gold + holo sweep + star glints.
   One shared loop draws every evolved card on screen (≤ ~9 tiny canvases) and stops when none are left. */
const EVO_K={str:['#e8434f','#ffb0a8'],dex:['#f08a2c','#ffd0a0'],int:['#3f7cf0','#b0ccff'],cha:['#e04fb8','#ffb0e6'],wis:['#8a5cf0','#d2bcff'],luck:['#2fb96a','#aef0c8']};
function evoFx(t){ return t<2?'':`<canvas class="evx" data-t="${t}" width="62" height="38" aria-hidden="true"></canvas>`; }
const EVO_ST=new WeakMap(); let evoRaf=0, evoT0=0;
function evoDraw(cv,stage,t,state){ const c=cv.getContext('2d'), w=62, h=38, rnd=Math.random, [K,KL]=state.k; c.clearRect(0,0,w,h); state.p ||= [];
  if (stage===2){ c.fillStyle=K; for (let y=h-6;y<h;y++){ c.globalAlpha=(y-h+7)/7*.3; for (let x=(y%2);x<w;x+=2) c.fillRect(x,y,1,1); } c.globalAlpha=1;
    if (rnd()<.4) state.p.push({x:rnd()*w,y:h+1,vy:-(9+rnd()*10),vx:(rnd()-.5)*3,life:1.8+rnd()*1.2,age:0}); for (const p of state.p){ p.age+=1/60; p.y+=p.vy/60; p.x+=p.vx/60; } state.p=state.p.filter(p=>p.age<p.life&&p.y>-2);
    for (const p of state.p){ c.globalAlpha=Math.min(1,(1-p.age/p.life)*1.5); c.fillStyle=K; c.fillRect(p.x|0,p.y|0,1,3); c.fillStyle='#fff2a8'; c.fillRect(p.x|0,p.y|0,1,1); } c.globalAlpha=1; return; }
  const pulse=.5+.5*Math.sin(t*3); c.fillStyle=stage===4?'#ffcf3a':K; for (let y=0;y<h;y++){ const a=Math.max(0,(y-h*.45)/(h*.55))*(.5+.3*pulse); if (a<=0) continue; c.globalAlpha=a; for (let x=(y%2);x<w;x+=2) c.fillRect(x,y,1,1); } c.globalAlpha=1;
  for (let n=0;n<2;n++) if (rnd()<.7) state.p.push({x:rnd()*w,y:h+1,vy:-(10+rnd()*14),vx:(rnd()-.5)*4,life:1.4+rnd(),age:0,hot:rnd()<.4});
  for (const p of state.p){ p.age+=1/60; p.y+=p.vy/60; p.x+=p.vx/60+Math.sin(t*4+p.y*.3)*.05; } state.p=state.p.filter(p=>p.age<p.life&&p.y>-2);
  for (const p of state.p){ const f=1-p.age/p.life; c.globalAlpha=Math.min(1,f*1.5); c.fillStyle=p.hot?(stage===4?'#fffbd0':'#fff2a8'):(stage===4?'#ffcf3a':K); c.fillRect(p.x|0,p.y|0,1,p.hot?2:3); } c.globalAlpha=1;
  c.fillStyle=stage===4?'#fff2a8':KL; c.globalAlpha=.5+.5*pulse; c.fillRect(0,0,w,1); c.fillRect(0,h-2,w,2); c.fillRect(0,0,2,h); c.fillRect(w-2,0,2,h); c.globalAlpha=1;
  if (stage===4){ const band=((t*.45)%1.6)-.3, cols=['#ff6ad8','#ffd36b','#6af0ff','#b46cff'];
    for (let y=0;y<h;y++) for (let x=0;x<w;x++){ const u=(x/w+y/h*.5)/1.5-band; if (u<0||u>.22||(x+y)%2) continue; c.globalAlpha=.8*(1-Math.abs(u-.11)/.11); c.fillStyle=cols[((x+y)>>2)%4]; c.fillRect(x,y,1,1); } c.globalAlpha=1;
    for (let k=0;k<8;k++){ const ph=(t*1.3+k*.37)%1, x=((k*37+11)%(w-6))+3, y=((k*23+7)%(h-6))+3; if (ph>.5) continue; const s=ph<.25?1:2; c.fillStyle='#ffffff'; c.fillRect(x-s,y,s*2+1,1); c.fillRect(x,y-s,1,s*2+1); } } }
function evoTick(now){ evoRaf=0; const L=document.querySelectorAll('canvas.evx'); if (!L.length) return; const t=(now-evoT0)/1000, still=window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
  for (const cv of L){ let st=EVO_ST.get(cv); if (!st){ const m=(cv.closest('.btc')?.className.match(/\bcs-(\w+)/)||[])[1]; st={k:EVO_K[m]||EVO_K.str}; EVO_ST.set(cv,st); if (still){ for (let i=0;i<90;i++) evoDraw(cv,+cv.dataset.t,i/60,st); continue; } }
    if (!still && cv.getBoundingClientRect().bottom>0) evoDraw(cv,+cv.dataset.t,t,st); }
  if (!still) evoRaf=requestAnimationFrame(evoTick); }
function evoKick(){ if (!evoRaf){ evoT0 ||= performance.now(); evoRaf=requestAnimationFrame(evoTick); } }
try { new MutationObserver(()=>{ if (!evoRaf&&document.querySelector('canvas.evx')) evoKick(); }).observe(document.documentElement,{childList:true,subtree:true}); } catch(e){}
/* what has evolved since you last saw it (started from today's tiers, so nothing old pops up at once) */
function evoState(){ const R=R_(); if (!R.evo){ R.evo={seen:{},from:TODAY}; for (const [k,L] of Object.entries(mastMap())) R.evo.seen[k]=evoTierU(L.length); } return R.evo; }
function evoPending(){ const E=evoState(), M=mastMap(), out=[]; for (const [k,L] of Object.entries(M)){ const t=evoTierU(L.length), s=E.seen[k]||1; if (t>s) out.push({k,from:s,to:t,n:L.length}); } return out.sort((a,b)=>b.to-a.to); }
function evoCard(k){ const L=actionsIn(addDays(TODAY,-90),TODAY).filter(e=>mastKey(e)===k); return L[L.length-1]||null; }
setTimeout(()=>{ try { if (!R_().evo){ evoState(); commit({skipXp:true}); } } catch(e){} }, 2500);

/* ---- the moment: "X is evolving!" — the card flips with a white silhouette, faster and faster, then bursts into its new form ---- */
let EV=null;
function evoShow(list, done){ list=(list||evoPending()).filter(p=>evoCard(p.k)); if (!list.length){ done&&done(); return; } evoEnd(true);
  const el=document.createElement('div'); el.id='cev'; el.className='td1'; document.body.appendChild(el);
  EV={el,list,i:0,done,raf:0}; evoNext(); }
function evoNext(){ const G=EV; if (!G) return; const p=G.list[G.i]; if (!p){ const E=evoState(); for (const q of G.list) E.seen[q.k]=Math.max(E.seen[q.k]||1,q.to); commit({skipXp:true}); const d=G.done; evoEnd(true); d&&d(); return; }
  const c=evoCard(p.k), B=wkBoss(), W=innerWidth, H=innerHeight, cw=Math.min(190,W*.48), old=btCard({...c,rar:'R',evoT:p.from},0,1,B), nw=btCard({...c,rar:'R',evoT:p.to},0,1,B);
  const N=['','NEW','HABIT','ROUTINE','MASTERED'][p.to], base=String(c.l||'').replace(/^(Top 3|Main): ?/,'');
  G.el.innerHTML=`<canvas class="evo-fx" width="${Math.ceil(W/3)}" height="${Math.ceil(H/3)}"></canvas>
    <div class="evo-m1">What? <b>${esc(evoName(c,p.from))}</b> is evolving!</div>
    <div class="evo-c evo-old" style="width:${cw}px">${old}</div><div class="evo-c evo-new" style="width:${cw}px;opacity:0">${nw}</div>
    <div class="evo-m2">${esc(evoName(c,p.to).toUpperCase())}</div><div class="evo-m3">${N} · ${p.n} TIMES · <b>+${p.to-1} power in the weekly fight</b></div>
    <div class="evo-fl"></div><button class="evo-go" onclick="EV&&(EV.i++,evoNext())">${G.i<G.list.length-1?`NEXT · ${G.list.length-G.i-1} MORE ▶`:'CONTINUE ▶'}</button><button class="evo-skip" onclick="EV&&(EV.i=EV.list.length,evoNext())">SKIP ▸▸</button>`;
  G.t=0; G.fired=0; G.lastBeat=-1; G.parts=[]; G.cx=G.el.querySelector('.evo-fx').getContext('2d'); G.cx.imageSmoothingEnabled=false; G.H=H; G.W=W;
  if (window.matchMedia?.('(prefers-reduced-motion: reduce)').matches){ G.t=9; evoStep(0); return; }
  cancelAnimationFrame(G.raf); let last=performance.now(); const loop=now=>{ if (EV!==G) return; const dt=Math.min(.05,(now-last)/1000); last=now; evoStep(dt); G.raf=requestAnimationFrame(loop); }; G.raf=requestAnimationFrame(loop); }
function evoStep(dt){ const G=EV; if (!G) return; G.t+=dt; const t=G.t, el=G.el, $=s=>el.querySelector(s), O=$('.evo-old'), Nw=$('.evo-new'), seg=(a,b)=>Math.max(0,Math.min(1,(t-a)/(b-a))), snd=k=>{ try { SFX.play(k); } catch(e){} };
  $('.evo-m1').style.opacity=seg(.3,.6)*(1-seg(4.6,4.9));
  if (t>1&&t<4.8){ const p=(t-1)/3.8, f=1.2+p*p*11, ph=Math.sin((t-1)*f*Math.PI*2*(.5+p)), showNew=ph>0&&p>.15, sil=p>.12&&ph>-.2;
    O.style.opacity=showNew?0:1; Nw.style.opacity=showNew?1:0; for (const e of [O,Nw]) e.style.filter=sil?`brightness(0) invert(1) drop-shadow(0 0 ${6+p*14}px #fff6c0)`:'none';
    const b=Math.floor((t-1)*f); if (b!==G.lastBeat){ G.lastBeat=b; snd('tick'); } }
  if (t>=4.8&&!G.fired){ G.fired=1; O.style.opacity=0; Nw.style.opacity=1; Nw.style.filter='none'; snd('boom'); setTimeout(()=>snd('fanfare'),120); try { hapHit('kill'); } catch(e){}
    const cx=G.W/6, cy=G.H*.45/3; for (let i=0;i<60;i++){ const a=Math.random()*Math.PI*2, v=40+Math.random()*110; G.parts.push({x:cx,y:cy,vx:Math.cos(a)*v,vy:Math.sin(a)*v-20,life:1+Math.random()*.9,age:0,c:['#ffd36b','#fff6c0','#e8434f','#ffffff'][i%4]}); } }
  $('.evo-fl').style.opacity=t>=4.8&&t<5.15?1-(t-4.8)/.35:0;
  if (t>=4.8){ const k=Math.min(1,(t-4.8)/.4); Nw.style.transform=`translate(-50%,-50%) scale(${1+(1-k)*.25}) translateY(${-Math.sin(k*Math.PI)*12}px)`; }
  $('.evo-m2').style.opacity=seg(5.1,5.35); $('.evo-m2').style.transform=`scale(${1+.6*(1-seg(5.1,5.5))})`; $('.evo-m3').style.opacity=seg(5.5,5.8); $('.evo-go').style.opacity=seg(6,6.3); $('.evo-go').style.pointerEvents=t>6?'auto':'none';
  const c=G.cx, w=c.canvas.width, h=c.canvas.height, cx=w/2, cy=G.H*.45/3; c.clearRect(0,0,w,h); const ra=t<4.8?seg(1,4.8)*.5:1; c.fillStyle='#ffe9a0';
  for (let i=0;i<14;i++){ const a=t*(t<4.8?.3+seg(1,4.8)*2:.35)+i/14*Math.PI*2, b=a+.12; c.globalAlpha=ra*(.12+.06*Math.sin(t*3+i)); c.beginPath(); c.moveTo(cx,cy); c.lineTo(cx+Math.cos(a)*400,cy+Math.sin(a)*400); c.lineTo(cx+Math.cos(b)*400,cy+Math.sin(b)*400); c.fill(); }
  if (t<4.8&&t>1.2&&Math.random()<.6){ const a=Math.random()*Math.PI*2; G.parts.push({x:cx+Math.cos(a)*60,y:cy+Math.sin(a)*70,vx:-Math.cos(a)*40,vy:-Math.sin(a)*40,life:1.2,age:0,c:'#fff6c0',in:1}); }
  for (const q of G.parts){ q.age+=dt; if (!q.in) q.vy+=60*dt; q.x+=q.vx*dt; q.y+=q.vy*dt; } G.parts=G.parts.filter(q=>q.age<q.life);
  for (const q of G.parts){ c.globalAlpha=Math.min(1,(1-q.age/q.life)*1.5); c.fillStyle=q.c; c.fillRect(q.x|0,q.y|0,1,1); } c.globalAlpha=1; }
function evoEnd(quiet){ if (!EV) return; cancelAnimationFrame(EV.raf); EV.el.remove(); EV=null; if (!quiet) render(); }
