/* ===================== b456: he reads you. The day decides what you bring, the fight decides whether you win.
   You play one card at a time. The first always lands, and he reads you from it. Before each card after that he watches for one of the types shown in the next slot, and one of them is a trap (more types
   on the last card). Play the type he guessed and he takes that card: the night ends there, your combo breaks (what was down still lands, at ×1), and the card
   blocks part of every hit until you get it back. Every villain guesses in his own way (XCH), so he can be read too. A Mind card, played safely,
   shows you his next trap. Stop his move and he drops the strongest card he holds; beat him and they all come home. If he gets away he keeps them,
   and brings them back the next time it is his week. A night played this way stores `x`, so older nights keep their old rules. ===================== */
const XCH={big:'He grabs for your strongest card.', pair:'He waits for the second half of a pair.', most:'He bets on what you have most of.', last:'He expects more of what you just did.'};
const XCK={leak:'big', social:'pair', datum:'most', hustle:'last', content:'last', mind:'big', warden:'pair', sb1:'most', sb2:'pair', sb3:'big', sb4:'big', oldyear:'last'};
Object.assign(RULES,{xcSure:.6, xcHold:.35, xcCap:.4});
function xcHow(B){ return XCK[B.v4]||XCK[B.k]||'big'; }
function xcFog(B){ return (B.v4||B.k)==='mind'; }
/* what he watches for before your next card: `show` is what you see, `trap` is what he really guessed */
function xcMarks(B,d,played,rest,seen){ const T=[...new Set(rest.map(c=>c.t3))]; if (!T.length||!played.length) return {show:[],trap:[]}; const pt=played.map(c=>c.t3), n=played.length, seed=[B.w,d,n,...played.map(c=>c.key)].join('|'), H=s=>hashN(seed+s)%1000/1000, str=t=>Math.max(...rest.filter(c=>c.t3===t).map(c=>c.dmg)), cnt=t=>rest.filter(c=>c.t3===t).length, by=f=>T.slice().sort((a,b)=>f(b)-f(a)||str(b)-str(a)||(a<b?-1:1));
  const how=xcHow(B), gain=t=>p3Mult([...pt,t])-p3Mult(pt), prev=pt[n-1];
  const order=how==='pair'?by(t=>gain(t)*100+(T.includes(T3PAIR[t])?10:0)):how==='most'?by(cnt):how==='last'?by(t=>t===prev?1:0):by(str), first=order[0], others=by(t=>gain(t)*50+str(t)).filter(t=>t!==first);
  const k=n>1||xcFog(B)?3:2, show=[first,...others].slice(0,Math.min(k,T.length)); let trap;
  if (T.length===1) trap=H('one')<.5?[first]:[]; else { const sure=H('sure')<RULES.xcSure, o=show.slice(1), alt=o[Math.floor(H('alt')*o.length)]; trap=[sure?first:alt]; }
  return {show:seen?trap.slice():show.sort((a,b)=>T3.indexOf(a)-T3.indexOf(b)), trap, seen:!!seen, first}; }
/* the cards he holds take a bite out of every hit */
function xcArm(tk,dmg){ return tk&&tk.length?Math.min(Math.round(dmg*RULES.xcCap),Math.round(tk.reduce((a,c)=>a+c.dmg,0)*RULES.xcHold)):0; }
function xcTop(tk){ return tk.reduce((a,c)=>!a||c.dmg>a.dmg?c:a,null); }
/* one night's result: the hit after what he holds, and the card he drops */
function xcNight(s,I,tk){ const back=s.stop&&I&&I.k!=='open'?xcTop(tk):null, left=back?tk.filter(c=>c!==back):tk, arm=xcArm(left,s.dmg); return {dmg:s.dmg-arm, arm, back, left}; }
function xcFree(B){ const k=new Set((B.taken||[]).map(c=>c.key)); return k.size?{...B,deck:B.deck.filter(c=>!k.has(c.key))}:B; }

/* a fight you are in the middle of: kept, so closing the app never takes a card back */
function xcId(B){ const c=B.ctx||{kind:'wk',id:B.w}; return c.kind+':'+c.id; }
function xcGoing(B,d){ const x=R_().x5; return x&&x.d===(d||TODAY)&&x.id===xcId(B)&&!(B.n3||{})[x.d]?x:null; }
function xcKeep(B,sel,c,cl){ const T=p3T(sel,null,B,cl,{c:c||null}); R_().x5={id:xcId(B), k:(B.ctx||{}).kind||'wk', i:(B.ctx||{}).id||B.w, d:TODAY, hand:B.cards.map(x=>x.key), T}; try { saveLocal(); } catch(e){} }
/* left open overnight: the cards you put down still count */
function xcStale(){ const R=R_(), x=R.x5; if (!x||x.d>=TODAY) return; delete R.x5; if (!x.T||!((x.T.p||[]).length||x.T.x.c)) return; const N=x.k==='wk'?((R.n3 ||= {})[x.i] ||= {}):((R.n3f ||= {})[x.k+':'+x.i] ||= {}); if (!N[x.d]) N[x.d]=x.T; _mVer++; if (x.k!=='wk') try { if (finBoss3(x.k,x.i).dead) finKill(x.k,x.i); } catch(e){} }
const _p3DrawX=p3Draw;
p3Draw=function(B,d){ const x=d===TODAY&&B.live!==false&&B.ctx?xcGoing(B,d):null; if (x){ const L=x.hand.map(k=>B.deck.find(c=>c.key===k)).filter(Boolean); if (L.length) return L; } return _p3DrawX(xcFree(B),d); };
const _p3LeftX=p3Left; p3Left=function(B,d){ return _p3LeftX(xcFree(B),d); };

/* a player who plays by himself, for the balance tests: how='reads' knows what each villain tends to do, 'marks' only trusts the marks, 'blind' ignores them */
function xcAuto(B,d,hand,how,cl,cx,rl){ const I=p3Intent(B.w,d,B,B.max), tk=B.taken||[], by={}; for (const c of B.deck) by[c.key]=c; rl=rl||(B.fin?[]:relicsFor(B.w)); cx=cx||{...p3Ctx(B.n3||{},by,d,B.m,Date.now(),{cl:cl||'',gr:grNow()}),sh:q5Up(B.w)};
  const V=(L,brk)=>{ if (!L.length) return 0; const s=p3Score(L,d,I,rl,brk?{...cx,brk:1}:cx), n=xcNight(s,I,tk); return n.dmg+(s.stop&&(I.k==='heal'||I.k==='flood')?I.v:0)+(n.back?n.back.dmg*.6:0); };
  const cur=[]; let seen=cl==='sage', caught=null, L=hand.slice(); while (cur.length<3&&L.length){ const m=xcMarks(B,d,cur,L,seen), v0=V(cur), vb=V(cur,1); let best=null; for (const c of L){ const t=m.show.includes(c.t3); let r=!t?0:how==='blind'?0:m.seen?1:how==='marks'?(m.show.length<2?.5:1/m.show.length):m.show.length<2?.5:c.t3===m.first?RULES.xcSure:(1-RULES.xcSure)/(m.show.length-1);
      let v1=V([...cur,c]); if (cur.length<2){ let f=v1; for (const e of L) if (e!==c) f=Math.max(f,.62*V([...cur,c,e])+.38*V([...cur,c],1)); v1=f; } const ev=(1-r)*v1+r*(vb-c.dmg*.5); if (!best||ev>best.ev) best={c,ev}; }
    if (!best||(cur.length&&best.ev<=v0)) break; L=L.filter(x=>x!==best.c); if (m.trap.includes(best.c.t3)){ caught=best.c; break; } cur.push(best.c); seen=cl==='sage'||best.c.t3==='mind'; }
  const h=L.sort((a,b)=>b.dmg-a.dmg)[0]; return {p:cur.map(c=>c.key), h:h?h.key:null, x:{c:caught?caught.key:null}}; }

/* ---------- the screen ---------- */
function xcOn(){ return !!(F3&&F3.xc); }
function xcCoach(t){ const el=F3&&F3.el&&F3.el.querySelector('.xc-c'); if (el) el.innerHTML=t?`<span>${t}</span>`:''; }
function xcRest(){ return F3.B.cards.filter(c=>!F3.sel.includes(c.key)); }
/* he looks at your hand and settles on a guess */
function xcRound(first){ const B=F3.B, el=F3.el, n=F3.sel.length, X=F3.xc; el.querySelectorAll('.sl').forEach((s,i)=>{ s.classList.remove('eye','sure'); if (i>=n) s.innerHTML=''; }); const rest=xcRest();
  X.mk=n<3&&rest.length?xcMarks(B,TODAY,f3Cards(F3.sel),rest,X.seen):null; const m=X.mk, sl=el.querySelector(`.sl[data-i="${n}"]`);
  if (m&&sl&&!n) sl.innerHTML='<small class="xc-f">YOUR FIRST<br>CARD LANDS</small>'; else if (m&&sl){ sl.classList.add('eye'); if (m.seen) sl.classList.add('sure'); sl.innerHTML=`<div class="xc-e">${f3Ico('eye',m.seen?'#6af0ff':'#ff6a4a',m.show.length>2?28:42)}</div><small>${m.show.length?m.seen?'YOU SEE IT':m.show.length===1?'MAYBE A TRAP':'ONE IS A TRAP':'NO TRAP'}</small>${m.show.map(t=>`<b style="--t:${T3C[t]}"><img src="${BADGES3['D'+t]}" alt="">${T3N[t]}</b>`).join('')}`; sl.setAttribute('aria-label',`He is watching for ${m.show.map(t=>T3N[t]).join(' or ')}`); }
  const held=(B.taken||[]); xcCoach(!m?(n===3?'All three down. <b>Hit him.</b>':'That’s your whole hand. <b>Hit him.</b>'):n===0?(held.length&&!X.told?`He has <b>${held.length===1?esc(xcName(held[0])):held.length+' of your cards'}</b>. Stop his move or beat him to get ${held.length===1?'it':'them'} back.`:'He’ll read you from your first card. '+XCH[xcHow(B)]):m.seen?'You read him. Play anything else.':`${n===2?'Get caught now and your combo breaks. ':XCH[xcHow(B)]+' '}Hit now?`); X.told=1; xcTags(); }
function xcName(c){ return String(c.l||'card').slice(0,28); }
function xcTags(){ const X=F3.xc; if (!X) return; F3.el.querySelectorAll('.hand .c4').forEach(w=>{ const c=F3.B.cards.find(x=>x.key===w.dataset.key), on=!!(X.mk&&c&&X.mk.show.includes(c.t3)); w.classList.toggle('risk',on); w.classList.toggle('up',X.up===w.dataset.key); w.querySelector('.xc-t')?.remove(); if (on){ const b=document.createElement('i'); b.className='xc-t'; b.innerHTML=f3Ico('eye','#fff',18); w.appendChild(b); } }); }
/* the cards he is holding, by his side */
function xcHeld(B,el){ el.querySelector('.tk5')?.remove(); const L=B.dead?[]:B.taken||[]; if (!L.length) return; const d=document.createElement('button'); d.className='tk5'; const a=xcArm(L,1e6); d.innerHTML=`<span>${L.slice(-3).map(()=>'<i></i>').join('')}</span><b>−${a}</b>`; d.setAttribute('aria-label',`He holds ${L.map(xcName).join(', ')}. That blocks up to ${a} of your hit`); d.querySelectorAll(':scope>span>i').forEach((h,i)=>{ const c=L.slice(-3)[i], w=f3Card(c,{...B,taken:[]},TODAY); w.onclick=null; h.appendChild(w); });
  d.onclick=()=>gSheet(`<h2 class="g-sh-t">What he took from you</h2><div class="tnw-l">${L.map(c=>`<div class="tnw"><span class="tnw-m"><b>${esc(xcName(c))}</b><em>${esc(nice(c.at0||c.d))}${c.grudge?'. He got away with it last time':''}</em></span><span class="tnw-s num">${c.dmg}</span></div>`).join('')}</div><p class="keep">While he holds ${L.length===1?'it':'them'}, up to ${a} of every hit is blocked. Stop his move and he drops the strongest one. Beat him and you get everything back.</p>`); el.querySelector('.f3s').appendChild(d); }
const _f3MountX=f3Mount;
f3Mount=function(B){ const r=_f3MountX(B); try { if (!F3||!F3.el||!B.P3) return r; const el=F3.el; xcHeld(B,el);
    if (B.turned){ const x=(B.n3[TODAY]||{}).x, sp=el.querySelector('.aft span'); if (x&&x.c&&sp&&!B.dead){ const c=B.deck.find(k=>k.key===x.c); if (c) sp.insertAdjacentHTML('beforeend',`<br>He took “${esc(xcName(c))}”. Win it back.`); } if (B.back&&sp&&!B.dead){ const g=B.back.filter(b=>b.d===TODAY)[0]; if (g) sp.insertAdjacentHTML('beforeend',`<br>You won back “${esc(xcName(g.c))}”.`); } return r; }
    if (B.dead||!(B.cards||[]).length) return r; F3.xc={up:null,seen:false,mk:null}; el.classList.add('xc'); el.querySelector('.f3s').insertAdjacentHTML('beforeend','<div class="xc-c" aria-live="polite"></div>');
    const g=xcGoing(B); if (g){ if (g.T.cl) F3.cl=g.T.cl; for (const k of g.T.p){ const w=el.querySelector(`.hand .c4[data-key="${CSS.escape(k)}"]`), s=el.querySelector(`.sl[data-i="${F3.sel.length}"]`); if (!w||!s) continue; w.classList.remove('deal','was'); s.classList.remove('empty'); s.innerHTML=''; s.appendChild(w); F3.sel.push(k); } F3.xc.fore=g.T.cl==='sage'; F3.xc.seen=F3.xc.fore||(f3Cards(F3.sel).slice(-1)[0]||{}).t3==='mind'; f3Refan();
      if (g.T.x&&g.T.x.c){ F3.busy=true; setTimeout(()=>{ if (F3&&F3.el===el) xcDone(g.T.x.c); },500); return r; } }
    xcRound(true); f3Render(); } catch(e){ console.warn('trap',e); } return r; };
const _f3TapX=f3Tap;
f3Tap=function(key){ if (!xcOn()||F3.holding) { const h=F3&&F3.holding; _f3TapX(key); if (h&&xcOn()) xcTags(); return; } if (F3.busy||F3.B.turned||F3.B.dead) return; const X=F3.xc; if (F3.sel.includes(key)) return toast('Played cards stay played'); if (F3.sel.length>=3) return;
  if (X.up!==key){ X.up=key; try { hapHit('light'); SFX.play('tick'); } catch(e){} f3Render(); xcTags(); const c=F3.B.cards.find(x=>x.key===key), t=X.mk&&X.mk.show.includes(c.t3), S1=f3Cards(F3.sel), [rl,cx]=f3Rl(F3.B), m0=S1.length?p3Score(S1,TODAY,F3.B.intent,rl,cx).mult:1, m1=p3Score([...S1,c],TODAY,F3.B.intent,rl,cx).mult; xcCoach(`${t?(X.mk.seen?`<b class="bad">${T3N[c.t3]} is the trap.</b> `:`<b class="bad">Could be the trap.</b> `):'<b class="ok">He isn’t watching this.</b> '}${m1>m0&&S1.length?`Lands as ×${m1}. `:''}Tap again to play.`); return; }
  return xcPlay(key); };
f3Untap=function(){ };
async function xcPlay(key){ const el=F3.el, B=F3.B, X=F3.xc, m=X.mk, c=B.cards.find(x=>x.key===key), w=el.querySelector(`.hand .c4[data-key="${CSS.escape(key)}"]`), n=F3.sel.length, sl=el.querySelector(`.sl[data-i="${n}"]`), gone=()=>!F3||F3.el!==el, calm=f3Calm(), wt=ms=>f3Wait(calm?Math.min(ms,40):ms), snd=k=>{ try { SFX.play(k); } catch(e){} }, hap=k=>{ try { hapHit(k); } catch(e){} }; if (!c||!w||!sl||!m) return;
  F3.busy=true; X.up=null; if (F3.hold===key) F3.hold=null; const risk=m.show.includes(c.t3), hit=m.trap.includes(c.t3); xcKeep(B,hit?F3.sel:[...F3.sel,key],hit?key:null,F3.cl);   /* saved before he shows his hand */
  const r0=w.getBoundingClientRect(); w.classList.remove('deal','drawn','pr','lit','dim','risk','up','g','was'); w.querySelector('.xc-t')?.remove(); sl.classList.remove('empty','eye','sure'); sl.innerHTML=''; sl.appendChild(w); f3Slide(w,r0); f3Refan(); snd('tick'); hap('light'); xcCoach(risk?'…':'');
  if (risk){ el.classList.add('hush'); await wt(620); if (gone()) return; el.classList.remove('hush'); } else await wt(200); if (gone()) return;
  if (!hit){ F3.sel.push(key); X.seen=!!X.fore||c.t3==='mind'; f3Pop(risk?'HE GUESSED WRONG':'SAFE',195,risk?232:330,'xok'); snd(risk?'coin':'tick'); if (risk){ hap('hit'); F3.foe&&F3.foe.tint('#ffffff88',90); } F3.busy=false; xcRound(); f3Render(); return; }
  /* caught */
  const sp=BOSS_SPR[B.k]||B.k, foe=F3.foe; snd('boom'); hap('kill'); f3Pop('CAUGHT',195,300,'xno'); w.classList.add('got'); el.classList.add('over'); { const L=f3Cards(F3.sel), [rl,cx]=f3Rl(B), s=p3Score(L,TODAY,B.intent,rl,{...cx,brk:true}), N=xcNight(s,B.intent,B.taken||[]), had=el.querySelectorAll('.cmb5').length, mu=el.querySelector('.mu'), dm=el.querySelector('.hdm'), pre=el.querySelector('.hpre'), lo=Math.max(0,B.hp-N.dmg); X.broke=had>0; F3.pairs=[]; el.querySelectorAll('.cmb5').forEach(e=>{ e.classList.add('brk'); setTimeout(()=>e.remove(),500); }); el.querySelectorAll('.sl .cmbd').forEach(e=>e.classList.remove('cmbd','lit')); mu.querySelector('b').textContent=s.mult; mu.classList.remove('kick'); void mu.offsetWidth; mu.classList.add('kick'); el.querySelector('.end').innerHTML=`HIT FOR ${N.dmg}`; dm.textContent=N.dmg?'−'+N.dmg:''; pre.style.left=lo/B.max*100+'%'; pre.style.width=(B.hp-lo)/B.max*100+'%'; } if (foe&&PXW[sp+'_attack']) foe.play(sp+'_attack',70); f3Shake(7,300); await wt(420); if (gone()) return;
  if (!calm&&w.animate){ const a=w.getBoundingClientRect(), bx=el.querySelector('.f3s').getBoundingClientRect(), K=bx.width/390||1, dx=(bx.left+250*K-a.left-a.width/2)/K, dy=(bx.top+210*K-a.top-a.height/2)/K; await w.animate([{transform:'none'},{transform:'translateY(-14px) scale(1.08)',offset:.25},{transform:`translate(${dx}px,${dy}px) scale(.3)`,opacity:1,offset:.9},{transform:`translate(${dx}px,${dy}px) scale(.2)`,opacity:0}],{duration:520,easing:'cubic-bezier(.4,0,.7,.6)',fill:'forwards'}).finished.catch(()=>{}); if (gone()) return; foe&&foe.tint('#ff4a3a99',160); }
  w.remove(); xcHeld({...B,taken:[...(B.taken||[]),c]},el); xcCoach(`${X.broke?'Your combo breaks. ':''}He keeps <b>${esc(xcName(c))}</b>.`); await wt(900); if (gone()) return; xcDone(key); }
/* the night ends: what is on the table lands, less what he blocks with your own cards */
async function xcDone(caught){ if (!F3||F3.B.turned) return; const el=F3.el, B=F3.B, [rl,cx]=f3Rl(B), sel=F3.sel.slice(), s=p3Score(f3Cards(sel),TODAY,B.intent,rl,{...cx,brk:!!caught}), N=xcNight(s,B.intent,B.taken||[]); F3.busy=true; el.querySelector('.end').classList.add('off'); el.querySelectorAll('.sl.eye').forEach(x=>{ x.classList.remove('eye','sure'); x.innerHTML=''; }); xcCoach('');
  if (N.back){ f3Pop('HE DROPS IT',250,250,'xok'); xcHeld({...B,taken:N.left},el); try { SFX.play('coin'); } catch(e){} await f3Wait(f3Calm()?20:700); if (!F3||F3.el!==el) return; }
  s.dmg=N.dmg; s.arm=N.arm; if (sel.length&&!f3Calm()) await f3Strike(s); if (!F3||F3.el!==el) return;
  const ok=p3Take(sel, F3.hold, B, F3.cl, {c:caught||null}); F3.busy=false; if (!ok) return toast('That night is already played'); f3Reopen(B); if (sel.length) try { vAfterHit(B, s.dmg); } catch(e){} }
const _f3EndX=f3End;
f3End=function(){ if (!xcOn()) return _f3EndX(); if (F3.busy) return; if (!F3.sel.length) return toast('Play at least one card'); return xcDone(null); };
const _f3RenderX=f3Render;
f3Render=function(){ _f3RenderX(); if (!xcOn()) return; try { const B=F3.B, el=F3.el, [rl,cx]=f3Rl(B), s=p3Score(f3Cards(F3.sel),TODAY,B.intent,rl,cx), N=xcNight(s,B.intent,B.taken||[]), e=el.querySelector('.end'); e.innerHTML=F3.sel.length?`HIT FOR ${N.dmg}`:'PLAY A CARD'; e.classList.toggle('off',!F3.sel.length); const dm=el.querySelector('.hdm'), pre=el.querySelector('.hpre'), lo=Math.max(0,B.hp-N.dmg); dm.textContent=N.dmg?'−'+N.dmg:''; pre.style.left=lo/B.max*100+'%'; pre.style.width=(B.hp-lo)/B.max*100+'%'; } catch(e){ console.warn('trap',e); } };

window.pcReady=1; if (_pcLate) try { render(); } catch(e){ console.warn('cards', e); }
