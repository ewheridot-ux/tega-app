/* ===================== b455: tonight. The game answers your day.
   Until now real life fed the fight but the fight never pushed back: the hand was a blind five from the week, and Camp only said who he was.
   Now what you do today is dealt tonight, his move is known from the morning,
   and Camp says what it is, what stops it and what you are bringing. It never says how the fight ends (b456). ===================== */
/* tonight's hand. The week deals its five without looking at today; then everything made today is dealt too, and the five that stay always hold the
   strongest play there is among them. So one more real thing can only ever make tonight better, never push a good card out. */
const _p3DrawT=p3Draw;
function tnCtx(B,d,deck){ const by={}; for (const c of deck) by[c.key]=c; return [d,p3Intent(B.w||isoWeek(d),d,B,B.max),B.fin?[]:relicsFor(B.w||isoWeek(d)),{...p3Ctx(B.n3||{},by,d,B.m||weekMonday(isoWeek(d)),Date.now(),{gr:d===TODAY?grNow():null}), sh:q5Up(B.w||isoWeek(d))}]; }
/* every play of up to three from L that uses all of `must` */
function tnBest(L,must,X){ const I=X[1]; let best={dmg:0,v:-1,p:[],stop:false}; const go=(i,cur)=>{ if (cur.length){ const s=p3Score(cur,...X), v=s.dmg+(s.stop&&(I.k==='heal'||I.k==='flood')?I.v:0); if (v>best.v) best={dmg:s.dmg,v,p:cur.slice(),stop:!!s.stop}; } if (cur.length>=3) return; for (let j=i;j<L.length;j++){ cur.push(L[j]); go(j+1,cur); cur.pop(); } }; go(0,must.slice()); return best; }
function tnPool(B,d){ const base=_p3DrawT({...B,deck:B.deck.filter(c=>c.d!==d||/^(bomb|quest)$/.test(c.kind))},d), used=new Set(); for (const [k,t] of Object.entries(B.n3||{})) if (k<d) for (const x of t.p||[]) used.add(x);
  const won=new Set((B.back||[]).filter(b=>b.d===d&&b.by).map(b=>b.c.key)), mine=B.deck.filter(c=>(c.d===d||won.has(c.key))&&!used.has(c.key)&&!base.includes(c)).sort((a,b)=>b.dmg-a.dmg||(a.key<b.key?-1:1)).slice(0,14); return {base,mine}; }
p3Draw=function(B,d){ if (B.fin||!B.deck||!B.max) return _p3DrawT(B,d); try { const {base,mine}=tnPool(B,d); if (!mine.length) return base; const n=Math.max(5,base.length), rl=relicsFor(B.w||isoWeek(d)); let out;
    if (base.length+mine.length<=n) out=[...base,...mine]; else { const hk=(B.n3?.[addDays(d,-1)]||{}).h, won=new Set((B.back||[]).filter(b=>b.d===d&&b.by).map(b=>b.c.key)), keep=[...base,...mine].filter(c=>c.key===hk||won.has(c.key)||/^(bomb|quest)$/.test(c.kind)), P=tnBest([...base,...mine],[],tnCtx(B,d,B.deck)).p, out0=[...new Set([...P,...keep,...mine.slice(0,3),...base,...mine])].slice(0,n); out=[...base,...mine].filter(c=>out0.includes(c)); }
    return d===TODAY&&B.live!==false?cbSort(out,rl):out; } catch(e){ console.warn('hand',e); return _p3DrawT(B,d); } };

/* the card a thing on your list would become, exactly as the week's deck would deal it */
function tnCard(t,w){ const h=t.id.startsWith('h:')&&(S.habits||[]).find(x=>'h:'+x.id===t.id), kind=h?(h.id==='gym'?'gym':h.id==='datum'?'bench':h.id==='content'?'post':/read/i.test(h.name)?'lesson':'daily'):'main';
  const e={d:TODAY, l:String(t.l).slice(0,42), dmg:h?RULES.dailyP:RULES.mainP, area:t.area, crit:0, kind}; e.st=cardStat(e); const kk=kindKey(e); if (dkOut(kk,w)) return null; const up=dkUps(kk,w), ev=evOn(w)?cardTier(e)-1:0, st=q5On(w)?st5For(w):{}, sb=st5Bonus(st[e.st])+ev;
  const c={...e, ev, sb, up, key:'tn|'+t.id, rar:cardRar(e), dmg:dkPow(e.dmg,up,w)+sb}; c.t3=c3Type(c); return c; }
/* tonight, worked out once per change: his move, your hit now, what each open thing adds, and the two or three that matter most */
function tnNow(){ return rpgC('tn:'+TODAY,()=>{ let B; try { B=wkBoss(); } catch(e){ return null; } if (!B||B.none||!B.P3||!B.live) return null; const nx=addDays(TODAY,1), tm=nx<=B.end?p3Intent(B.w,nx,B,B.max):null;
  if (B.dead||B.turned) return {B, done:B.dead?'dead':'played', tm};
  const {base,mine}=tnPool(xcFree(B),TODAY), L=[...base,...mine], T=campTodos().filter(t=>!t.done).map(t=>({t,c:tnCard(t,B.w)})).filter(x=>x.c).slice(0,12), X=tnCtx(B,TODAY,[...B.deck,...T.map(x=>x.c)]), I=B.intent, now=tnBest(L,[],X), by={}, max=(a,b)=>b.v>a.v?b:a, one={};
  for (const x of T){ const r=one[x.t.id]=max(now,tnBest(L,[x.c],X)); by[x.t.id]={g:Math.max(0,r.dmg-now.dmg), v:r.v-now.v, stop:!I.small&&f3Stops(I,x.c,TODAY), back:(B.taken||[]).some(c=>c.t3===x.c.t3&&!(c.tk>=TODAY)), c:x.c}; }
  let best={ids:[],...now}; for (const x of T) if (one[x.t.id].v>best.v) best={ids:[x.t.id],...one[x.t.id]};
  T.forEach((a,i)=>T.slice(i+1).forEach((b,j)=>{ const r=tnBest(L,[a.c,b.c],X); if (r.v>best.v) best={ids:[a.t.id,b.t.id],...r}; T.slice(i+j+2).forEach(c=>{ const q=tnBest([],[a.c,b.c,c.c],X); if (q.v>best.v*1.1) best={ids:[a.t.id,b.t.id,c.t.id],...q}; }); }));
  const can=I.stop&&!I.small?L.some(c=>f3Stops(I,c,TODAY)):now.stop;
  return {B, I, now, by, best, can, tm}; }); }
const TNW={heal:'HEALS',flood:'FLOODS',block:'BLOCKS',hide:'HIDES',lock:'LOCKS',web:'WEAVES',armour:'ARMOURS UP',gate:'GUARDS',open:'’S WINDED',idle:'WAITS'};
const TNT={action:'Train, walk or do anything that moves you',rest:'Take a rest day, stretch, or sleep 7 hours',money:'Pay, move or check your money',make:'Make or post something',social:'Call or see someone',mind:'Read, study or journal',work:'Do something for work'};
function tnVerb(I){ return TNW[I.k]||I.n||'MOVES'; }
function tnText(I){ return I.k==='heal'||I.k==='flood'?`Heals ${I.v} overnight`:I.t||'Your hit is halved'; }
function tnType(t){ return `<span class="tn-ty" style="--t:${T3C[t]}"><img src="${BADGES3['D'+t]}" alt="">${T3N[t]}</span>`; }
function tnStop(I){ return I.small?'two small cards stop it':I.stop?`${tnType(I.stop)} stops it`:''; }
let _tnLast=null; try { _tnLast=JSON.parse(localStorage.getItem('tn-last')||'null'); } catch(e){}
function tnSeen(v,w){ _tnLast={d:TODAY,w,v}; try { localStorage.setItem('tn-last',JSON.stringify(_tnLast)); } catch(e){} }
/* tonight's hand as five seals, partners side by side */
function tnHand(B){ return (B.cards||[]).slice(0,6).map(c=>({k:c.key,t:c.t3,today:c.d===TODAY})); }

/* the plank at Camp: his move, and what you are bringing. How it ends is decided in the fight */
function tnMount(host){ const N=tnNow(); if (!N) return; const el=document.createElement('button'); el.className='tn5'; el.onclick=()=>tnOpen();
  if (N.done){ if (!N.tm&&N.done==='played') return; el.classList.add('done'); el.innerHTML=N.done==='dead'?`<span class="tn-m"><b>${esc(vilShort(N.B)).toUpperCase()} IS BEATEN</b><em>Cards you make now count toward your goals. A new villain comes Monday.</em></span>`:`<span class="tn-ic">${f3Ico(...(F3IC[N.tm.k]||F3IC.idle),24)}</span><span class="tn-m"><b>TOMORROW HE${N.tm.k==='open'?'':' '}${tnVerb(N.tm)}</b><i>${N.tm.k==='open'?'Your hit counts ×1.5':tnStop(N.tm)}</i></span>`; host.appendChild(el); return; }
  const I=N.I, H=tnHand(N.B), was=_tnLast&&_tnLast.d===TODAY&&_tnLast.w===N.B.w&&Array.isArray(_tnLast.v)?_tnLast.v:null, fresh=was?H.filter(c=>!was.includes(c.k)):[], tk=(N.B.taken||[]).length;
  el.innerHTML=`<span class="tn-ic">${f3Ico(...(F3IC[I.k]||F3IC.idle),24)}</span><span class="tn-m"><b>TONIGHT HE${I.k==='open'?'':' '}${tnVerb(I)}${I.k==='heal'||I.k==='flood'?' '+I.v:''}</b>${/^(heal|block|open|flood|idle)$/.test(I.k)?'':`<em>${esc(I.t)}</em>`}<i class="${N.can?'ok':''}">${I.k==='open'?'Your hit counts ×1.5':(N.can?'✓ ':'')+tnStop(I)}</i></span><span class="tn-n"><span class="tn-h">${[0,1,2,3,4].map(i=>H[i]?`<i class="${fresh.includes(H[i])?'new':''}" style="--t:${T3C[H[i].t]}"><img src="${BADGES3['D'+H[i].t]}" alt=""></i>`:'<i class="no"></i>').join('')}</span>${tk?`<u>HE HAS ${tk}</u>`:H.length?'':'<u>NO CARDS</u>'}</span>`;
  el.setAttribute('aria-label',`Tonight he ${tnVerb(I).toLowerCase()}. Your hand: ${H.map(c=>T3N[c.t]).join(', ')||'empty'}. See his week`); host.appendChild(el); tnSeen(H.map(c=>c.k),N.B.w);
  if (fresh.length){ setTimeout(()=>{ if (!el.isConnected) return; el.classList.add('hit'); const p=document.createElement('strong'); p.className='tn-up'; p.textContent=fresh.some(c=>(N.B.back||[]).some(b=>b.c.key===c.k&&b.d===TODAY))?'CARD BACK':fresh.some(c=>H.some(h=>h!==c&&T3PAIR[h.t]===c.t))?'NEW PAIR':'NEW CARD'; el.appendChild(p); setTimeout(()=>p.remove(),1500); try { SFX.play('hit'); hapHit('hit'); } catch(e){} },120); } }
/* what a card on the row is worth tonight */
function tnTag(c,id){ const N=tnNow(); if (!N||N.done) return; const x=N.by[id]; if (!x) return; const pick=N.best.ids.includes(id), pair=tnHand(N.B).some(h=>T3PAIR[h.t]===x.c.t3); if (pick||x.stop||x.back) c.classList.add('tn-pick'); if (!x.stop&&!pair&&!x.back) return; const b=document.createElement('b'); b.className='tn-tag'+(x.back?' back':x.stop?' stop':''); b.textContent=x.back?'WINS IT BACK':x.stop?'STOPS HIM':'×2'; c.appendChild(b); }
function tnSort(T){ const N=tnNow(); if (!N||N.done) return T; const r=t=>N.best.ids.includes(t.id)?1000-N.best.ids.indexOf(t.id):N.by[t.id]?.back?700:N.by[t.id]?.stop?500:N.by[t.id]?.g||0; return T.map((t,i)=>[t,r(t),i]).sort((a,b)=>b[1]-a[1]||a[2]-b[2]).map(x=>x[0]); }
/* finishing something: its card flies up into tonight's hit */
const _campLogT=campLog;
campLog=function(id,c){ try { const el=document.querySelector('.tn5 .tn-n'), p=c&&c.querySelector('.pc'); if (el&&p&&p.animate&&!matchMedia('(prefers-reduced-motion: reduce)').matches){ const a=p.getBoundingClientRect(), z=el.getBoundingClientRect(), f=p.cloneNode(true); Object.assign(f.style,{position:'fixed',left:a.left+'px',top:a.top+'px',width:a.width+'px',margin:0,zIndex:9999,pointerEvents:'none'}); document.body.appendChild(f); c.style.visibility='hidden';
      f.animate([{transform:'none'},{transform:'translateY(-26px) scale(1.18)',offset:.35},{transform:`translate(${z.left+z.width/2-a.left-a.width/2}px,${z.top+z.height/2-a.top-a.height/2}px) scale(.16)`}],{duration:430,easing:'cubic-bezier(.4,0,.7,.6)',fill:'forwards'}).finished.catch(()=>{}).then(()=>f.remove()); setTimeout(()=>f.remove(),900); } } catch(e){} return _campLogT(id,c); };

/* his week: every night's move is already decided, so you can plan real days around it */
function tnOpen(){ const N=tnNow(); if (!N){ toast('A new villain comes Monday.'); return; } const B=N.B, wd=d=>parseD(d).toLocaleDateString('en-US',{weekday:'short'}).toUpperCase(), rows=[]; const todo=campTodos();
  for (let d=TODAY; d<=B.end; d=addDays(d,1)){ const t=(B.n3||{})[d], I=p3Intent(B.w,d,B,B.max), hit=B.plays.filter(p=>p.on===d).reduce((a,p)=>a+p.real,0), past=d<TODAY||!!(t&&t.p&&t.p.length); if (B.dead&&d>B.killedOn) break;
    rows.push(`<div class="tnw ${past?'past':''} ${d===TODAY?'now':''} ${I.k==='open'?'open':''}"><span class="tnw-d"><b>${d===TODAY?'TODAY':wd(d)}</b></span><span class="tn-ic">${f3Ico(...(F3IC[I.k]||F3IC.idle),20)}</span><span class="tnw-m"><b>${esc(I.n||(I.k==='heal'?'HEAL':'BLOCK'))}</b><em>${past?(hit?`You hit for ${hit}`:'Not played'):I.k==='open'?'Your hit counts ×1.5':esc(tnText(I))}</em></span>${past||!I.stop&&!I.small?'':`<span class="tnw-s">${I.small?'2 small':tnType(I.stop)}</span>`}</div>`); }
  let plan=''; if (!N.done){ const P=N.best.ids.map(id=>todo.find(t=>t.id===id)).filter(Boolean), I=N.I, has=N.can||Object.values(N.by).some(x=>x.stop), tk=B.taken||[];
    plan=`<div class="tnp"><p class="tnp-w">${f3Ico('eye','#ff6a4a',22)}<span><b>How he fights</b>${XCH[xcHow(B)]}</span></p>${tk.length?`<p class="tnp-w">${f3Ico('hand','#ff8a7a',22)}<span><b>He has ${tk.length===1?'a card':tk.length+' cards'} of yours</b>${tk.map(c=>`${esc(xcName(c))}: ${tnType(c.t3)} wins it back`).join('<br>')}</span></p>`:''}${P.length?`<h3>Best for tonight</h3>${P.map(t=>{ const x=N.by[t.id]; return `<button class="tnp-r" onclick="gSheetClose();campLog('${esc(t.id)}')"><span class="tnp-c"></span><b>${esc(t.l)}</b>${tnType(x.c.t3)}</button>`; }).join('')}`:''}${!has&&I.stop&&!I.small?`<div class="tnp-a"><p>${tnType(I.stop)} stops him: ${TNT[I.stop].toLowerCase()}.</p><button class="btn sm" onclick="gSheetClose();openQuick()">Add one</button></div>`:''}</div>`; }
  gSheet(`<h2 class="g-sh-t">${esc(vilShort(B))}’s week</h2>${plan}<div class="tnw-l">${rows.join('')}</div>`); }

/* the same thing in a notification: morning says what is coming, evening says what is still possible */
function tnLine(k){ const B=wkBoss(); if (B.none||!B.P3||B.dead||k<B.m||k>B.end) return ''; const I=p3Intent(B.w,k,B,B.max), n=vilShort(B); return I.k==='open'?`⚔️ ${n} is winded tonight: your hit counts ×1.5. Do something big today`:`⚔️ Tonight ${n} ${tnVerb(I).toLowerCase()}.${I.small?' Two small cards stop him':I.stop?` A${I.stop==='action'?'n':''} ${T3N[I.stop]} card stops him`:''}`; }
function tnNudge(B){ const N=tnNow(), I=B.intent; if (!N||N.done||!I) return 'Your turn is waiting.'; const c=N.best.ids.map(id=>campTodos().find(t=>t.id===id)).filter(Boolean)[0], tk=(B.taken||[])[0]; return tk?`I still have your ${xcName(tk).toLowerCase()}. Come and get it.`:I.k==='open'?'I’m winded. Hit me before I get my breath back.':N.can?'You’ve got what stops me. If you show up.':c?`“${String(c.l).slice(0,40)}” would have hurt. Still time.`:'Your hand is ready. So am I.'; }

