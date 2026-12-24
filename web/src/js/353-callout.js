/* ===================== b450: THE CALLOUT. The week is a quest line that ends in its boss (the user's call, Dec 23).
   Monday: the villain calls you out on up to three of your own weekly goals. Each goal holds up one of his shields, and every shield still
   standing takes RULES.shieldPct off your hits. Finish the goal in real life and the shield breaks. The nightly card fight itself is unchanged.
   STATS are back: six of them, grown only by days you really did the thing, plus one point for every villain of that kind you beat. Every five
   points add +1 to that stat's cards. A week fights with the stats you had when it began, and each played night remembers the shields it faced,
   so no past fight can change. ===================== */
function ST5(){ return [['STR','Strength','training','#e8434f'],['DEX','Dexterity','making things','#f08a2c'],['INT','Intellect','study','#4f8cff'],['CHA','Charisma','people','#e04fb8'],['WIS','Wisdom','reflection and rest','#a07af0'],['LUCK','Luck','money care','#2fb96a']]; }
function st5Name(k){ return (ST5().find(s=>s[0]===k)||['','Wisdom'])[1]; }
function st5Pts(days){ return Math.floor((Math.sqrt(8*days+1)-1)/2); }   /* point n costs n more days: 1, 3, 6, 10, 15, 21… */
function st5Bonus(pts){ return Math.max(0,Math.min(RULES.statMax, Math.floor((+pts||0)/RULES.statStep))); }
/* every stat: days, points, what the next point needs. Reads all history, so only the stat screen and the weekly snapshot call it */
function st5All(){ return rpgC('st5',()=>{ const by={}; for (const [k] of ST5()) by[k]=new Set(); const y=+TODAY.slice(0,4), m=+TODAY.slice(5,7);
  for (let i=35;i>=0;i--){ const t=y*12+m-1-i, a=(t/12|0)+'-'+String(t%12+1).padStart(2,'0')+'-01', n=t+1, b=addDays((n/12|0)+'-'+String(n%12+1).padStart(2,'0')+'-01',-1); for (const e of actionsIn(a,b<TODAY?b:TODAY)) if (e.kind!=='bomb'&&!dkSkip(e)&&by[e.st]) by[e.st].add(e.d); }
  const won={}; try { for (const B of wkKills(WEEKLY_START,TODAY)) won[B.st]=(won[B.st]||0)+1; } catch(e){}
  return ST5().map(([k,n,src,c])=>{ const days=by[k].size, p=st5Pts(days), w=(won[k]||0)+sdWins(k), lo=p*(p+1)/2; return {k,n,src,c,days,won:w,pts:p+w,b:st5Bonus(p+w),need:p+1-(days-lo),part:(days-lo)/(p+1)}; }); }); }
function st5For(w){ return ((R_().st5||{})[w])||{}; }

/* it starts this week if you haven't fought yet, otherwise on Monday; a week already in play never changes */
function q5From(){ const R=R_(); if (!R.q5From){ const n=Object.keys((R.n3||{})[THIS_WEEK]||{}).length, B=(()=>{ try { return wkBoss(); } catch(e){ return {}; } })(); R.q5From=!n&&B.P3&&!B.dead&&!B.heals?THIS_WEEK:weekShift(THIS_WEEK,1); _mVer++; } return R.q5From; }
function q5On(w){ return typeof w==='string'&&/^\d{4}-W/.test(w)&&!!R_().q5From&&w>=R_().q5From; }
function q5Done(w,i){ if ((S.weeks?.[w]?.inits||{})[i.id]) return true; if (!i.src) return false; try { return (wkProg(w,i)||0)>=wkTargetOf(i,w); } catch(e){ return false; } }
/* called on every draw (from rlSnap): fixes the week's three quests and the stats it fights with, once */
function q5Snap(){ try { const w=THIS_WEEK; q5From(); if (!q5On(w)) return; const R=R_(), X=(R.q5 ||= {}), Q=weekInits(w).filter(i=>String(i.text||'').trim());
  if (!(R.st5 ||= {})[w]){ R.st5[w]=Object.fromEntries(st5All().map(s=>[s.k,s.pts])); _mVer++; }
  const cur=((X[w]||{}).ids||[]).filter(id=>Q.some(i=>i.id===id)); if (cur.length<RULES.shields&&!wkBoss(w).dead){ const ar=(wkBoss(w)||{}).area, sc=i=>(q5Done(w,i)?8:0)+(i.tgt==='due'?4:0)+(areaOfTrack(i.track)===ar?0:2)+(i.src?0:1);
    for (const i of Q.filter(i=>!cur.includes(i.id)).sort((a,b)=>sc(a)-sc(b))){ if (cur.length>=RULES.shields) break; cur.push(i.id); } }
  if (!X[w]||X[w].ids.join()!==cur.join()){ X[w]={...(X[w]||{}), ids:cur}; _mVer++; } } catch(e){ console.warn('q5',e); } }
function q5Quests(w){ if (!q5On(w)) return []; const Q=weekInits(w); return (((R_().q5||{})[w]||{}).ids||[]).map(id=>Q.find(i=>i.id===id)).filter(Boolean).map(i=>{ const n=i.src?(wkProg(w,i)||0):null, t=i.src?wkTargetOf(i,w):1, done=q5Done(w,i); return {id:i.id, area:areaOfTrack(i.track), text:String(i.text).trim(), n, t, done}; }); }
/* shields up on a night: what the night wrote down when it was played, or what stands right now */
function q5Up(w,t){ if (t&&t.sh!=null) return t.sh; return q5Quests(w).filter(q=>!q.done).length; }
/* he brings less HP for each shield, so a week with your goals half done is as winnable as before, and finishing them all is a real edge */
function q5Hp(w){ return 1-RULES.shieldHp*q5Quests(w).length; }

/* ---------- what he says about your goal: he mocks the goal, never you, and goes easy on a hard week ---------- */
const Q5_SAY={leak:['“{g}? Sure. Right after one small treat.”','“{g}. Cute. I’ll be here when you get bored of it.”'], warden:['“{g}? Your couch has concerns.”','“{g}. In this weather? Start Monday. Another Monday.”'],
  datum:['“{g}? Are you in the mood? No? Then wait.”','“{g}. It won’t be good enough. Better not to start.”'], hustle:['“{g}. Lovely. Let’s put it under someday.”','“{g}? This week’s busy. They’re all busy.”'],
  content:['“{g}? And then people will see it. Think about that.”','“{g}. Give it one more week. Then one more.”'], social:['“{g}? Everyone’s busy. Stay in with me.”','“{g}. They’d have called if they wanted to.”'], mind:['“{g}. Which one was that again? It’s gone foggy.”','“{g}? Think it over first. All week, ideally.”']};
function q5Hard(){ let n=0; for (let i=0;i<7;i++){ const d=addDays(TODAY,-i); if (dayHard(d)||(S.days[d]||{}).gentle) n++; } return n>=3; }
function q5Short(s,n){ s=String(s).replace(/\s*\([^)]*\)\s*$/,'').replace(/[.!]+$/,''); return s.length>n?s.slice(0,n).replace(/\s+\S*$/,'')+'…':s; }
function q5Line(B,Q){ if (q5Hard()) return '“Rough week. Fine. Start with the small one. I’ll wait.”'; const q=Q.find(x=>!x.done); if (!q) return Q.length?'“All three? Already? …That wasn’t the deal.”':'“No goals? Then what exactly are we fighting about?”'; const L=Q5_SAY[B.k]||Q5_SAY.mind; return L[hashN(B.w+'say')%L.length].replace('{g}',()=>q5Short(q.text,42)); }
function q5Row(q){ return `<button class="q5-r ${q.done?'ok':''}" onclick="q5Go()"><i>${f3Ico('shield',q.done?'#3f8a5a':'#8fb8ff',22)}</i><span><b>${esc(q5Short(q.text,60))}</b><em>${q.done?'Shield broken':q.n!=null?`${Math.min(q.t,Math.floor(q.n*10)/10)} of ${q.t}`:'Finish it to break this shield'}</em></span></button>`; }
function q5Go(){ document.getElementById('q5')?.remove(); try { fightEnd(); } catch(e){} curWeek=THIS_WEEK; go('week'); }

/* ---------- the callout: full screen, once a week before the first fight, and any time from the Arena ---------- */
function calloutOpen(then){ const B=wkBoss(); if (B.none||!q5On(B.w)) return toast('The first callout is on Monday'); document.getElementById('q5')?.remove(); const Q=q5Quests(B.w), R=R_(), left=Q.filter(q=>!q.done).length, fr=(PXW[ONE_SEA(+THIS_Q.slice(-1))[2]]||{}).src, src=bigStill(B.k);
  if (R.q5[B.w]&&!R.q5[B.w].seen){ R.q5[B.w].seen=TODAY; S.updatedAt=Date.now(); saveLocal(); scheduleDbWrite(); }
  const el=document.createElement('div'); el.id='q5'; el.className='modal q5'; el.setAttribute('role','dialog'); el.setAttribute('aria-label',`${B.n} calls you out`);
  el.innerHTML=`<div class="q5-in"><div class="q5-top" style="${fr?`background-image:url(${fr})`:''}">${src?`<img src="${src}" alt="">`:''}<button class="q5-x" onclick="this.closest('#q5').remove()" aria-label="Close">✕</button></div>
    <small>${B.dead?'BEATEN':'YOU’VE BEEN CALLED OUT'}</small><h2>${esc(B.n)}</h2><p class="q5-say">${esc(B.dead?vPick(B,'fall'):q5Line(B,Q))}</p>
    ${Q.length?`<div class="q5-h"><b>YOUR QUESTS</b><span>${Q.length-left} of ${Q.length} done</span></div>${Q.map(q5Row).join('')}<p class="q5-n">${left?`Every shield still up takes ${Math.round(RULES.shieldPct*100)}% off your hits. Finish the goal and it breaks.`:'No shields left. Your cards land in full.'}</p>`:`<p class="q5-n">Set up to three goals for this week. Each one becomes a quest, and finishing it weakens him.</p><button class="btn ghost" onclick="q5Go()">SET MY GOALS</button>`}
    <div class="q5-w"><span>BEAT HIM</span><b>+${B.bounty} XP</b><b>+1 ${esc(st5Name(B.st))}</b><b>Chest</b></div>
    <button class="btn q5-f">${B.dead||B.turned?'BACK':'FIGHT'}</button></div>`;
  document.body.appendChild(el); el.querySelector('.q5-f').onclick=()=>{ el.remove(); if (!B.dead&&!B.turned) (typeof then==='function'?then:vsFight)(); }; }
const _vsFight5=vsFight;
vsFight=function(){ try { const w=THIS_WEEK, X=(R_().q5||{})[w]; if (q5On(w)&&X&&!X.seen&&!window.__noIntro&&!(navigator.webdriver&&!window.__vTest)) return calloutOpen(_vsFight5); } catch(e){} return _vsFight5(); };

/* ---------- the Arena: this week's quests sit right under the boss ---------- */
function vArena(){ const w=THIS_WEEK, Q=q5Quests(w), B=(()=>{ try { return wkBoss(); } catch(e){ return {none:1}; } })(); return (q5On(w)&&!B.none?`<div class="q5-a sec"><div class="q5-h"><b>THIS WEEK’S QUESTS</b><button onclick="calloutOpen()">CALLOUT</button></div>${Q.length?Q.map(q5Row).join(''):`<p class="q5-n">No goals set for this week.</p><button class="btn ghost" onclick="q5Go()">SET MY GOALS</button>`}</div>`:'')+chDoor(); }

/* ---------- in the fight: his shields under the health bar, and the crack when one breaks ---------- */
function q5Fight(B,el){ if (B.fin||!q5On(B.w)||B.dead) return; const Q=q5Quests(B.w); if (!Q.length) return; const up=q5Up(B.w,(B.n3||{})[TODAY]), X=R_().q5[B.w]||{}, was=X.shown==null?Q.length:Math.min(X.shown,Q.length);
  const d=document.createElement('div'); d.className='q5-s'; d.setAttribute('aria-label',`${up} of ${Q.length} shields up`); d.innerHTML=Q.map((_,i)=>`<i class="${i<up?'':'out'} ${i>=up&&i<was?'crk':''}">${f3Ico('shield',i<up?'#8fb8ff':'#4a4058',18)}</i>`).join('')+`<b>${up?`−${Math.round(up*RULES.shieldPct*100)}% hits`:'No shields'}</b>`; el.querySelector('.f3s').appendChild(d);
  if (up<was&&!B.turned){ const n=was-up; setTimeout(()=>vCut(B,n===1?'A SHIELD BREAKS':`${n} SHIELDS BREAK`,up?'“That goal was mine to keep.”':'“That was my last one. …Hello.”'),500); } if (X.shown!==up){ X.shown=up; R_().q5[B.w]=X; S.updatedAt=Date.now(); saveLocal(); scheduleDbWrite(); } }
const _f3Mount5=f3Mount;
f3Mount=function(B){ const r=_f3Mount5(B); try { if (F3&&F3.el) q5Fight(B,F3.el); } catch(e){} return r; };

/* ---------- the stats on your character sheet ---------- */
function st5Html(){ const A=st5All(), mx=Math.max(10,...A.map(s=>s.pts)); return `<div class="st5"><div class="q5-h"><b>STATS</b><span>only real days raise them</span></div>${csRadar(A.map(s=>({n:s.k,v:Math.round(s.pts/mx*100),c:s.c})))}
  <div class="st5-g">${A.map(s=>`<button class="cs-s5" style="--c:${s.c}" onclick="toast('${s.n}: ${s.days} day${s.days===1?'':'s'} of ${s.src}${s.won?`, ${s.won} boss${s.won===1?'':'es'} beaten`:''}. Next point in ${s.need} day${s.need===1?'':'s'}.')"><b>${s.n}</b><span class="num">${s.pts}</span><i><u style="width:${Math.round(s.part*100)}%"></u></i><em>${s.b?`+${s.b} on every ${s.n} card`:`+1 on its cards at ${RULES.statStep}`}</em></button>`).join('')}</div></div>`; }
