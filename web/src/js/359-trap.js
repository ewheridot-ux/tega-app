/* ===================== b456: he reads you. The day decides what you bring, the fight decides whether you win.
   You play one card at a time. The first always lands, and he reads you from it. After that he is waiting for one of the types he has his eye on, and every card
   shows its odds: the type he usually goes for 60%, the others share the rest (more of them on the last card).
   b457: getting caught is never the end of a card you had no say in. You choose: finish the hit and he keeps the card, or keep the card and the hit is halved.
   And a card he holds comes home by real life: do the same kind of thing on a later day and it is back in your hand. Stopping his move or beating him wins it back too.
   While he holds a card it blocks part of every hit. If he gets away he keeps them, and brings them back the next time it is his week.
   A Mind card, played safely, shows you his next trap. A night played this way stores `x`: c = the card he took, h = you held on to it. ===================== */
const XCH={big:'He grabs for your strongest card.', pair:'He waits for the second half of a pair.', most:'He bets on what you have most of.', last:'He expects more of what you just did.'};
const XCK={leak:'big', social:'pair', datum:'most', hustle:'last', content:'last', mind:'big', warden:'pair', sb1:'most', sb2:'pair', sb3:'big', sb4:'big', oldyear:'last'};
Object.assign(RULES,{xcSure:.6, xcHold:.35, xcCap:.4, xcHalf:.5, xcWorth:.8});
function xcHow(B){ return XCK[B.v4]||XCK[B.k]||'big'; }
function xcFog(B){ return (B.v4||B.k)==='mind'; }
/* what he watches for before your next card: `show` is what you see, `trap` is what he really guessed */
function xcMarks(B,d,played,rest,seen){ const T=[...new Set(rest.map(c=>c.t3))]; if (!T.length||!played.length) return {show:[],trap:[],odds:{}}; const pt=played.map(c=>c.t3), n=played.length, seed=[B.w,d,n,...played.map(c=>c.key)].join('|'), H=s=>hashN(seed+s)%1000/1000, str=t=>Math.max(...rest.filter(c=>c.t3===t).map(c=>c.dmg)), cnt=t=>rest.filter(c=>c.t3===t).length, by=f=>T.slice().sort((a,b)=>f(b)-f(a)||str(b)-str(a)||(a<b?-1:1));
  const how=xcHow(B), gain=t=>p3Mult([...pt,t])-p3Mult(pt), prev=pt[n-1];
  const order=how==='pair'?by(t=>gain(t)*100+(T.includes(T3PAIR[t])?10:0)):how==='most'?by(cnt):how==='last'?by(t=>t===prev?1:0):by(str), first=order[0], others=by(t=>gain(t)*50+str(t)).filter(t=>t!==first);
  const k=n>1||xcFog(B)?3:2, show=[first,...others].slice(0,Math.min(k,T.length)); let trap;
  const odds={}; show.forEach(t=>odds[t]=T.length===1?50:Math.round(100*(t===first?RULES.xcSure:(1-RULES.xcSure)/(show.length-1))));
  if (T.length===1) trap=H('one')<.5?[first]:[]; else { const sure=H('sure')<RULES.xcSure, o=show.slice(1), alt=o[Math.floor(H('alt')*o.length)]; trap=[sure?first:alt]; }
  return {show:seen?trap.slice():show.sort((a,b)=>T3.indexOf(a)-T3.indexOf(b)), trap, seen:!!seen, first, odds}; }
/* the ones real life wins back: the same kind of thing, done on a later day (for a card from an old week, any day of this one) */
function xcReal(tk,deck,d,m){ const back=[], left=[]; for (const c of tk){ const e=deck.find(e=>e.t3===c.t3&&e.d<=d&&(c.tk?e.d>c.tk:e.d>=m)&&!e.grudge&&e.key!==c.key&&!/^(bomb|quest|ally)$/.test(e.kind||'')); if (e) back.push({c,by:e.l}); else left.push(c); } return {back,left}; }
/* the cards he holds take a bite out of every hit */
function xcArm(tk,dmg){ return tk&&tk.length?Math.min(Math.round(dmg*RULES.xcCap),Math.round(tk.reduce((a,c)=>a+c.dmg,0)*RULES.xcHold)):0; }
function xcTop(tk){ return tk.reduce((a,c)=>!a||c.dmg>a.dmg?c:a,null); }
/* one night's result: the hit after what he holds, and the card he drops */
function xcNight(s,I,tk){ const back=s.stop&&I&&I.k!=='open'?xcTop(tk):null, left=back?tk.filter(c=>c!==back):tk, arm=xcArm(left,s.dmg); return {dmg:s.dmg-arm, arm, back, left}; }
function xcFree(B){ const k=new Set((B.taken||[]).map(c=>c.key)); return k.size?{...B,deck:B.deck.filter(c=>!k.has(c.key))}:B; }

/* a fight you are in the middle of: kept, so closing the app never takes a card back */
function xcId(B){ const c=B.ctx||{kind:'wk',id:B.w}; return c.kind+':'+c.id; }
function xcGoing(B,d){ const x=R_().x5; return x&&x.d===(d||TODAY)&&x.id===xcId(B)&&!(B.n3||{})[x.d]?x:null; }
function xcKeep(B,sel,ask,cl){ const T=p3T(sel,null,B,cl,{c:null,ask}); R_().x5={id:xcId(B), k:(B.ctx||{}).kind||'wk', i:(B.ctx||{}).id||B.w, d:TODAY, hand:B.cards.map(x=>x.key), T}; try { saveLocal(); } catch(e){} }
/* left open overnight: the cards you put down still count */
function xcStale(){ const R=R_(), x=R.x5; if (!x||x.d>=TODAY) return; delete R.x5; if (!x.T||!((x.T.p||[]).length||x.T.x.c)) return; const N=x.k==='wk'?((R.n3 ||= {})[x.i] ||= {}):((R.n3f ||= {})[x.k+':'+x.i] ||= {}); if (x.T.x&&x.T.x.ask) x.T.x={c:null,h:1}; if (!N[x.d]) N[x.d]=x.T; _mVer++; if (x.k!=='wk') try { if (finBoss3(x.k,x.i).dead) finKill(x.k,x.i); } catch(e){} }
const _p3DrawX=p3Draw;
p3Draw=function(B,d){ const x=d===TODAY&&B.live!==false&&B.ctx?xcGoing(B,d):null; if (x){ const L=x.hand.map(k=>B.deck.find(c=>c.key===k)).filter(Boolean); if (L.length) return L; } return _p3DrawX(xcFree(B),d); };
const _p3LeftX=p3Left; p3Left=function(B,d){ return _p3LeftX(xcFree(B),d); };

/* a player who plays by himself, for the balance tests: how='reads' knows what each villain tends to do, 'marks' only trusts the marks, 'blind' ignores them */
function xcAuto(B,d,hand,how,cl,cx,rl){ const I=p3Intent(B.w,d,B,B.max), tk=B.taken||[], by={}; for (const c of B.deck) by[c.key]=c; rl=rl||(B.fin?[]:relicsFor(B.w)); cx=cx||{...p3Ctx(B.n3||{},by,d,B.m,Date.now(),{cl:cl||'',gr:grNow()}),sh:q5Up(B.w)};
  const V=(L,held)=>{ if (!L.length) return 0; const s=p3Score(L,d,I,rl,held?{...cx,held:1}:cx), n=xcNight(s,I,tk); return n.dmg+(s.stop&&(I.k==='heal'||I.k==='flood')?I.v:0)+(n.back?n.back.dmg*.6:0); };
  const cur=[]; let seen=cl==='sage', caught=null, L=hand.slice(); while (cur.length<3&&L.length){ const m=xcMarks(B,d,cur,L,seen), v0=V(cur), vb=V(cur,1), lose=c=>Math.max(vb,v0-c.dmg*RULES.xcWorth); let best=null; for (const c of L){ const t=m.show.includes(c.t3); let r=!t?0:how==='blind'?0:m.seen?1:how==='marks'?(m.show.length<2?.5:1/m.show.length):m.show.length<2?.5:c.t3===m.first?RULES.xcSure:(1-RULES.xcSure)/(m.show.length-1);
      let v1=V([...cur,c]); if (cur.length<2){ let f=v1; for (const e of L) if (e!==c) f=Math.max(f,.62*V([...cur,c,e])+.38*Math.max(V([...cur,c],1),V([...cur,c])-e.dmg*RULES.xcWorth)); v1=f; } const ev=(1-r)*v1+r*lose(c); if (!best||ev>best.ev) best={c,ev}; }
    if (!best||(cur.length&&best.ev<=v0)) break; L=L.filter(x=>x!==best.c); if (m.trap.includes(best.c.t3)){ caught=best.c; break; } cur.push(best.c); seen=cl==='sage'||best.c.t3==='mind'; }
  const h=L.sort((a,b)=>b.dmg-a.dmg)[0]; const hold=!!caught&&V(cur,1)>=V(cur)-caught.dmg*RULES.xcWorth; return {p:cur.map(c=>c.key), h:hold?caught.key:h?h.key:null, x:hold?{c:null,h:1}:{c:caught?caught.key:null}}; }

/* ---------- the screen ---------- */
function xcOn(){ return !!(F3&&F3.xc); }
function xcCoach(t){ const el=F3&&F3.el&&F3.el.querySelector('.xc-c'); if (el) el.innerHTML=t?`<span>${t}</span>`:''; }
function xcRest(){ return F3.B.cards.filter(c=>!F3.sel.includes(c.key)); }
/* he looks at your hand and settles on a guess */
function xcRound(first){ const B=F3.B, el=F3.el, n=F3.sel.length, X=F3.xc; el.querySelectorAll('.sl').forEach((s,i)=>{ s.classList.remove('eye','sure'); if (i>=n) s.innerHTML=''; }); const rest=xcRest();
  X.mk=n<3&&rest.length?xcMarks(B,TODAY,f3Cards(F3.sel),rest,X.seen):null; const m=X.mk, sl=el.querySelector(`.sl[data-i="${n}"]`);
  if (m&&sl&&n&&m.show.length){ sl.classList.add('eye'); if (m.seen) sl.classList.add('sure'); sl.innerHTML=`<div class="xc-e">${f3Ico('eye',m.seen?'#6af0ff':'#ff6a4a',48)}</div><small>${m.seen?'YOU SEE IT':'TRAP?'}</small>`; sl.setAttribute('aria-label',m.seen?`His trap is ${m.show.map(t=>T3N[t]).join('')}`:`He is watching for ${m.show.map(t=>T3N[t]+' '+m.odds[t]+'%').join(', ')}`); }
  xcCoach(!xcNew()||!m?'':n?'Hit now, or risk one more?':'Your first card always lands'); xcTags(); }
/* a line of help for your first few nights, then it gets out of the way */
function xcNew(){ return rpgC('xcnew',()=>Object.values(R_().n3||{}).reduce((n,W)=>n+Object.values(W).filter(t=>t.x).length,0)<4); }
function xcName(c){ return String(c.l||'card').slice(0,28); }
function xcTags(){ const X=F3.xc; if (!X) return; F3.el.querySelectorAll('.hand .c4').forEach(w=>{ const c=F3.B.cards.find(x=>x.key===w.dataset.key), on=!!(X.mk&&c&&X.mk.show.includes(c.t3)); w.classList.toggle('risk',on); w.classList.toggle('up',X.up===w.dataset.key); w.querySelector('.xc-t')?.remove(); if (X.mk&&c&&F3.sel.length&&X.mk.show.length){ const b=document.createElement('i'), k=X.mk.odds[c.t3]; b.className='xc-t'+(on?X.mk.seen||k>=50?'':' lo':' ok'); b.innerHTML=!on?'SAFE':X.mk.seen?'TRAP':f3Ico('eye','#fff',14)+k+'%'; w.appendChild(b); } }); }
/* the cards he is holding, by his side */
function xcHeld(B,el){ el.querySelector('.tk5')?.remove(); const L=B.dead?[]:B.taken||[]; if (!L.length) return; const d=document.createElement('button'); d.className='tk5'; const a=xcArm(L,1e6); d.innerHTML=`<span>${L.slice(-3).map(()=>'<i></i>').join('')}</span><b>−${a}</b>`; d.setAttribute('aria-label',`He holds ${L.map(xcName).join(', ')}. That blocks up to ${a} of your hit`); d.querySelectorAll(':scope>span>i').forEach((h,i)=>{ const c=L.slice(-3)[i], w=f3Card(c,{...B,taken:[]},TODAY); w.onclick=null; h.appendChild(w); });
  d.onclick=()=>gSheet(`<h2 class="g-sh-t">What he took from you</h2><div class="tnw-l">${L.map(c=>`<div class="tnw"><span class="tnw-m"><b>${esc(xcName(c))}</b><em>${esc(nice(c.at0||c.d))}${c.grudge?'. He got away with it last time':''}</em></span><span class="tnw-s num">${c.dmg}</span></div>`).join('')}</div><div class="tnp">${[...new Set(L.map(c=>c.t3))].map(t=>`<p>${tnType(t)} wins it back. ${TNT[t]}.</p>`).join('')}<p>Until then it blocks up to ${a} of your hit.</p></div>`); el.querySelector('.f3s').appendChild(d); }
const _f3MountX=f3Mount;
f3Mount=function(B){ const r=_f3MountX(B); try { if (!F3||!F3.el||!B.P3) return r; const el=F3.el; xcHeld(B,el);
    if (B.turned){ const x=(B.n3[TODAY]||{}).x, sp=el.querySelector('.aft span'); const c=x&&x.c&&!B.dead&&B.deck.find(k=>k.key===x.c); if (c&&sp) sp.insertAdjacentHTML('afterend',`<p class="xc-w">${tnType(c.t3)} tomorrow wins your card back</p>`); return r; }
    if (B.dead||!(B.cards||[]).length) return r; F3.xc={up:null,seen:false,mk:null}; el.classList.add('xc'); el.querySelector('.f3s').insertAdjacentHTML('beforeend','<div class="xc-c" aria-live="polite"></div>');
    const g=xcGoing(B); if (g){ if (g.T.cl) F3.cl=g.T.cl; for (const k of g.T.p){ const w=el.querySelector(`.hand .c4[data-key="${CSS.escape(k)}"]`), s=el.querySelector(`.sl[data-i="${F3.sel.length}"]`); if (!w||!s) continue; w.classList.remove('deal','was'); s.classList.remove('empty'); s.innerHTML=''; s.appendChild(w); F3.sel.push(k); } F3.xc.fore=g.T.cl==='sage'; F3.xc.seen=F3.xc.fore||(f3Cards(F3.sel).slice(-1)[0]||{}).t3==='mind'; f3Refan();
      if (g.T.x&&g.T.x.ask){ F3.busy=true; f3Render(); xcAsk(g.T.x.ask); return r; } }
    xcRound(true); f3Render(); const W=(B.back||[]).filter(b=>b.d===TODAY&&b.by); if (W.length&&!g) setTimeout(()=>{ if (F3&&F3.el===el){ f3Pop('CARD BACK',195,232,'xok'); try { SFX.play('coin'); } catch(e){} } },700); } catch(e){ console.warn('trap',e); } return r; };
const _f3TapX=f3Tap;
f3Tap=function(key){ if (!xcOn()||F3.holding) { const h=F3&&F3.holding; _f3TapX(key); if (h&&xcOn()) xcTags(); return; } if (F3.busy||F3.B.turned||F3.B.dead) return; const X=F3.xc; if (F3.sel.includes(key)) return toast('Played cards stay played'); if (F3.sel.length>=3) return;
  if (X.up!==key){ X.up=key; try { hapHit('light'); SFX.play('tick'); } catch(e){} f3Render(); xcTags(); xcCoach(xcNew()?'Tap again to play it':''); return; }
  return xcPlay(key); };
f3Untap=function(){ };
async function xcPlay(key){ const el=F3.el, B=F3.B, X=F3.xc, m=X.mk, c=B.cards.find(x=>x.key===key), w=el.querySelector(`.hand .c4[data-key="${CSS.escape(key)}"]`), n=F3.sel.length, sl=el.querySelector(`.sl[data-i="${n}"]`), gone=()=>!F3||F3.el!==el, calm=f3Calm(), wt=ms=>f3Wait(calm?Math.min(ms,40):ms), snd=k=>{ try { SFX.play(k); } catch(e){} }, hap=k=>{ try { hapHit(k); } catch(e){} }; if (!c||!w||!sl||!m) return;
  F3.busy=true; X.up=null; if (F3.hold===key) F3.hold=null; const risk=!m.seen&&m.show.includes(c.t3), hit=m.trap.includes(c.t3); xcKeep(B,hit?F3.sel:[...F3.sel,key],hit?key:null,F3.cl);   /* saved before he shows his hand */
  const r0=w.getBoundingClientRect(); w.classList.remove('deal','drawn','pr','lit','dim','risk','up','g','was'); w.querySelector('.xc-t')?.remove(); sl.classList.remove('empty','eye','sure'); sl.innerHTML=''; sl.appendChild(w); f3Slide(w,r0); f3Refan(); snd('tick'); hap('light'); xcCoach('');
  if (risk){ el.classList.add('hush'); await wt(620); if (gone()) return; el.classList.remove('hush'); } else await wt(200); if (gone()) return;
  if (!hit){ F3.sel.push(key); X.seen=!!X.fore||c.t3==='mind'; if (risk) f3Pop('DODGED',195,232,'xok'); snd(risk?'coin':'tick'); if (risk){ hap('hit'); F3.foe&&F3.foe.tint('#ffffff88',90); } F3.busy=false; xcRound(); f3Render(); return; }
  /* caught: his attack lands, then it is your call */
  const sp=BOSS_SPR[B.k]||B.k, foe=F3.foe, me=F3.me; snd('boom'); hap('kill'); f3Pop('CAUGHT',195,300,'xno'); w.classList.add('got'); if (foe&&PXW[sp+'_attack']) foe.play(sp+'_attack',70); if (me&&meF('hit')) me.play(meF('hit'),85); f3Shake(7,300); await wt(700); if (gone()) return; xcAsk(key); }
function xcHits(){ const B=F3.B, [rl,cx]=f3Rl(B), L=f3Cards(F3.sel), n=h=>xcNight(p3Score(L,TODAY,B.intent,rl,h?{...cx,held:true}:cx),B.intent,B.taken||[]).dmg; return [n(0),n(1)]; }
function xcAsk(key){ const el=F3.el, B=F3.B, c=B.deck.find(x=>x.key===key), n=F3.sel.length, sl=el.querySelector(`.sl[data-i="${n}"]`), [full,half]=xcHits(); el.classList.add('over'); el.querySelectorAll('.sl.eye').forEach(x=>{ x.classList.remove('eye','sure'); x.innerHTML=''; });
  if (sl&&!sl.querySelector('.c4')){ const w=el.querySelector(`.hand .c4[data-key="${CSS.escape(key)}"]`); if (w){ w.classList.remove('deal','was','risk'); w.querySelector('.xc-t')?.remove(); sl.classList.remove('empty'); sl.innerHTML=''; sl.appendChild(w); w.classList.add('got'); f3Refan(); } }
  el.querySelector('.xc-q')?.remove(); const q=document.createElement('div'); q.className='xc-q'; q.innerHTML=`<b class="xc-qt">HE’S GOT YOUR CARD</b><button class="give"><b>HIT ${full}</b><span>He takes the card</span><i>${tnType(c.t3)} wins it back</i></button><button class="keep5"><b>HIT ${half}</b><span>You keep the card</span><i>Half damage</i></button>`;
  q.querySelector('.give').onclick=()=>xcPick(key,false); q.querySelector('.keep5').onclick=()=>xcPick(key,true); el.querySelector('.f3s').appendChild(q); }
async function xcPick(key,keep){ const el=F3.el, B=F3.B, q=el.querySelector('.xc-q'), w=el.querySelector('.sl .c4.got'), c=B.deck.find(x=>x.key===key), calm=f3Calm(), gone=()=>!F3||F3.el!==el; if (!q||q.dataset.on) return; q.dataset.on=1; q.remove(); try { hapHit('hit'); SFX.play(keep?'tick':'boom'); } catch(e){}
  if (w&&w.animate&&!calm){ const a=w.getBoundingClientRect(), K=el.querySelector('.f3s').getBoundingClientRect().width/390||1, bx=el.querySelector('.f3s').getBoundingClientRect(), dx=((keep?bx.left+195*K:bx.left+250*K)-a.left-a.width/2)/K, dy=((keep?bx.top+690*K:bx.top+210*K)-a.top-a.height/2)/K; if (keep) w.classList.remove('got'); await w.animate([{transform:'none'},{transform:'translateY(-14px) scale(1.08)',offset:.25},{transform:`translate(${dx}px,${dy}px) scale(${keep?.9:.3})`,opacity:1,offset:.9},{transform:`translate(${dx}px,${dy}px) scale(${keep?.85:.2})`,opacity:0}],{duration:460,easing:'cubic-bezier(.4,0,.7,.6)',fill:'forwards'}).finished.catch(()=>{}); if (gone()) return; }
  if (w) w.remove(); if (keep) F3.hold=key; else xcHeld({...B,taken:[...(B.taken||[]),c]},el); return xcDone(keep?null:key,keep); }
/* the night ends: what is on the table lands, less what he blocks with your own cards */
async function xcDone(caught,held){ if (!F3||F3.B.turned) return; const el=F3.el, B=F3.B, [rl,cx]=f3Rl(B), sel=F3.sel.slice(), s=p3Score(f3Cards(sel),TODAY,B.intent,rl,{...cx,held:!!held}), N=xcNight(s,B.intent,B.taken||[]); F3.busy=true; el.querySelector('.end').classList.add('off'); el.querySelectorAll('.sl.eye').forEach(x=>{ x.classList.remove('eye','sure'); x.innerHTML=''; }); xcCoach('');
  if (N.back){ f3Pop('HE DROPS IT',250,250,'xok'); xcHeld({...B,taken:N.left},el); try { SFX.play('coin'); } catch(e){} await f3Wait(f3Calm()?20:700); if (!F3||F3.el!==el) return; }
  s.dmg=N.dmg; s.arm=N.arm; if (sel.length&&!f3Calm()) await f3Strike(s); if (!F3||F3.el!==el) return;
  const ok=p3Take(sel, F3.hold, B, F3.cl, {c:caught||null,h:held?1:0}); F3.busy=false; if (!ok) return toast('That night is already played'); f3Reopen(B); if (sel.length) try { vAfterHit(B, s.dmg); } catch(e){} }
const _f3EndX=f3End;
f3End=function(){ if (!xcOn()) return _f3EndX(); if (F3.busy) return; if (!F3.sel.length) return toast('Play at least one card'); return xcDone(null); };
const _f3RenderX=f3Render;
f3Render=function(){ _f3RenderX(); if (!xcOn()) return; try { const B=F3.B, el=F3.el, [rl,cx]=f3Rl(B), s=p3Score(f3Cards(F3.sel),TODAY,B.intent,rl,cx), N=xcNight(s,B.intent,B.taken||[]), e=el.querySelector('.end'); e.innerHTML=F3.sel.length?`HIT ${N.dmg}`:'HIT'; e.classList.toggle('off',!F3.sel.length); const dm=el.querySelector('.hdm'), pre=el.querySelector('.hpre'), lo=Math.max(0,B.hp-N.dmg); dm.textContent=N.dmg?'−'+N.dmg:''; pre.style.left=lo/B.max*100+'%'; pre.style.width=(B.hp-lo)/B.max*100+'%'; } catch(e){ console.warn('trap',e); } };

window.pcReady=1; if (_pcLate) try { render(); } catch(e){ console.warn('cards', e); }
