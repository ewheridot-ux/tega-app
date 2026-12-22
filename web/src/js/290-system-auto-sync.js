/* ===================== one system (b185): 7 areas, one level each, shown the same everywhere ===================== */
// Character sheet (last 30 days), HQ buildings, skill trees and goal tracks all use these seven.
const AREAS=[
  {k:'MODEL',st:'CHA',tracks:['modeling'],vil:{k:'gate',n:'The Gatekeeper',ic:'🚪',t:'Keeper of the Closed Door',lore:'It stands between you and the next booking and wins every week you send nothing out.'},n:PUBLIC?'Gigs':'Modeling',track:'modeling',c:'#ff3df2',trees:['model'],go:"go('model')"},
  {k:'DATUM',st:'DEX',tracks:['grillz','cad'],vil:{k:'datum'},n:PUBLIC?'Projects':'Datum',track:'grillz',c:'#ffe14d',trees:['datum'],go:"go('datum')"},
  {k:'CONTENT',st:'DEX',tracks:['content'],vil:{k:'content'},n:'Content',track:'content',c:'#4dd8ff',trees:['content','draw','gtr'],go:"go('content')"},
  {k:'BODY',st:'STR',tracks:['fitness'],vil:{k:'warden',n:'The Iron Warden',ic:'🗿',t:'Keeper of the Gate',lore:'A stone sentinel that grows every week you skip the work. Every session chips it.'},n:'Body',track:'fitness',c:'#ff5a5a',trees:['body'],go:"go('gym')"},
  {k:'MONEY',st:'LUCK',tracks:['financial'],vil:{k:'leak',n:'The Leak',ic:'🕳️',t:'Drain of the Small Purchases',lore:'It lives in the gaps of your budget and drinks a little every day nobody looks.'},n:'Money',track:'financial',c:'#39ff9f',trees:['money'],go:"go('money')"},
  {k:'SOCIAL',st:'CHA',tracks:['relationships'],vil:{k:'social'},n:'Social',track:'relationships',c:'#b98cff',trees:['social'],go:"go('social')"},
  {k:'MIND',st:'WIS',tracks:['personal','learning','hustle'],vil:{k:'mind'},n:'Mind & Learning',track:'personal',c:'#ff9ad5',trees:['mind','disc','hustle'],go:"go('learn')"}];   // b317: the old hustle tree lives here now
const AREA_STEPS=[1,4,10,18,28];   // skill nodes unlocked across the area's trees → level 1..5
function areaInfo(k){ return rpgC('area:'+k,()=>{ const a=AREAS.find(x=>x.k===k); if(!a) return null; const T=a.trees.map(skBuild), on=T.reduce((s,t)=>s+t.on,0), tot=T.reduce((s,t)=>s+t.nodes.length,0), lvl=AREA_STEPS.filter(x=>on>=x).length;
  const next=T.flatMap(t=>t.nodes.filter(n=>n.avail&&!n.on).map(n=>({...n,tree:t.name}))).sort((x,y)=>y.pct-x.pct)[0];
  return {...a, n:areaName(a.k), T, on, tot, lvl, rank:T[0].ranks[lvl], next, toNext:AREA_STEPS[lvl]!=null?AREA_STEPS[lvl]-on:0}; }); }
let skArea=null;
function areaOpen(k){ const A=areaInfo(k); if(!A) return; const v=(Object.entries(AREA_VIEW).find(([,a])=>a===k)||[])[0]; if (v) go(v); else charGo('overview'); }   // b418: talent trees are gone   // b326: the tree lives on the Character screen now
function areaSheet(){ const A=areaInfo(skArea); if(!A) return; const st=(()=>{ try { return statAttrs().find(x=>x.n===A.k); } catch(e){ return null; } })();
  gSheet(`<div class="ar-hd" style="--c:${A.c}"><div><small>${esc(A.n.toUpperCase())}</small><h2 class="g-sh-t" style="margin:0">${esc(A.rank)}</h2></div><span class="ar-lv">LV ${A.lvl}</span></div>
    <div class="ar-row"><span>Feats</span><b class="num">${A.on}/${A.tot}</b></div>${A.toNext>0?`<small class="sub">${A.toNext} to LV ${A.lvl+1}</small>`:'<small class="sub">Max level</small>'}
    ${st?`<div class="ar-row"><span>Last 30 days</span><b class="num">${st.v}%</b></div><small class="sub">${esc(st.sub)}</small>`:''}
    ${(AREA_VIEW[view]===A.k)?'':`<button class="btn ghost sm" style="margin:10px 0 4px" onclick="gSheetClose();${A.go}">Go to ${esc(A.n==='Social'?'Circle':A.n==='Mind'?'Today':A.n==='Body'?'Gym':A.n)} ›</button>`}
    ${areaExtra(A.k)}<div style="margin-top:14px">${featBar(A.k)}</div>`); document.querySelector('#g-sheet .g-sheet')?.classList.add('ar-sheet'); }

/* ===================== automations (b185): things the app now just does ===================== */
const AUTO_LOG = (S0=>S0)(null);
/* b333: Roth / SEP "this year" counters start fresh each Jan 1; last year's totals stay in S.money.s.retBy */
function rollYear(){ const s=S.money?.s; if (!s) return; const y=String(THIS_Y); if (!s.ytdYear){ s.ytdYear=y; return; } if (String(s.ytdYear)===y) return;
  const was=s.ytdYear; (s.retBy ||= {})[was]={roth:+s.rothYtd||0, sep:+s.sepYtd||0}; s.rothYtd=0; s.sepYtd=0; s.ytdYear=y; try { autoNote('year',`New year: Roth & SEP restart (${was} kept)`); } catch(e){} }
function autoNote(k,msg){ const A=(S.autoLog ||= []); A.unshift({d:TODAY,k,msg}); S.autoLog=A.slice(0,40); }
// 1) Top 3: empty slots get pre-filled each morning from what's due, booked and behind (marked so you can see it)
// today's slots stay empty until you write them: anything the app filled in by itself (and you haven't done) is cleared once
function t3Clear(){ if (S.t3clear===TODAY) return; S.t3clear=TODAY; for (const [k,d] of Object.entries(S.days||{})) if (k>=TODAY) for (const t of d.top3||[]) if (t.auto && !t.done){ t.text=''; t.track=''; delete t.auto; } }
function autoTop3(){ const d=ensureDay(TODAY); if (d.t3auto) return; const free=d.top3.filter(t=>!t.text.trim()).length; if (!free) { d.t3auto=1; return; }
  let sg=[]; try { sg=t3Sug(TODAY).filter(x=>!d.top3.some(t=>t.text===x.text)); } catch(e){}
  const money=sg.find(x=>['modeling','financial','grillz','cad'].includes(x.track)); const order=[...(money?[money]:[]), ...sg.filter(x=>x!==money)];
  let n=0; for (const t of d.top3){ if (t.text.trim()) continue; const x=order.shift(); if (!x) break; t.text=x.text; t.track=x.track||''; t.auto=1; n++; }
  d.t3auto=1; if (n) autoNote('top3',`Filled ${n} of today's Top 3`); }
// 2) habits that tick themselves
/* b317: one thing you did ticks everything that's about it — habits with a matching name and Top 3 items say the same thing.
   Each activity is matched by words, so habits you add later (“Stretch”, “Mobility”, “Practice guitar”) link up by themselves. */
const ACT_LINKS=[
  [/stretch|mobility|yoga|flexib/i, k=>yogaMinsOn(k)>=5 || G_().sessions.some(s=>s.d===k&&s.ex.some(e=>GX[e.x]?.k==='stretch'))],
  [/\bgym\b|work ?out|lift|train/i, k=>G_().sessions.some(s=>s.d===k)],
  [/guitar|practi[cs]e/i, k=>(S.gtr?.log||[]).some(l=>l.d===k)],
  [/bench|datum|wax|carv/i, k=>(ensureDatum().prototypes||[]).some(p=>(p.log||[]).some(l=>l.d===k)) || (ensureDatum().road||[]).some(r=>r.d===k)],
  [/\bpost(ed)?\b|film/i, k=>(S.logs||[]).some(l=>l.kind==='post'&&l.d===k)],
  [/\bread/i, k=>((S.learn||{}).subjects||[]).some(x=>x.type==='book'&&(x.lessons||[]).some(l=>l.done===k))],   // reading = a book session
  [/study|lesson|learn|daily ?10|flash ?card/i, k=>lrActDays().has(k)],
];
const actDoneOn = (text, k) => ACT_LINKS.some(([re,f])=>{ try { return re.test(text||'') && f(k); } catch(e){ return false; } });
function autoLinks(){ for (const k of [TODAY, addDays(TODAY,-1)]){ const d=S.days?.[k]; if (!d) continue; d.habits ||= {}; d.hAuto ||= {};
    for (const h of (S.habits||[])){ if (['gym','datum','guitar','content','journal','morning'].includes(h.id)) continue;   // these already have their own rules
      const on=actDoneOn(h.name,k); if (on && !d.habits[h.id] && !d.hAuto[h.id+'Off']){ d.habits[h.id]=true; d.hAuto[h.id]=1; }
      else if (!on && d.hAuto[h.id]===1 && d.habits[h.id]){ d.habits[h.id]=false; delete d.hAuto[h.id]; } }
    (d.top3||[]).forEach((t,i)=>{ if ((t.text||'').trim() && !t.done && !t.autoOff && actDoneOn(t.text,k)){ t.done=true; t.autoDone=1; try { krCredit('t3:'+k+':'+i, t.text, t.track, true); } catch(e){} } }); } }
function autoHabits(){ try { autoLinks(); } catch(e){} for (const k of [TODAY, addDays(TODAY,-1)]){ const d=S.days?.[k]; if (!d) continue; d.habits ||= {};
    if (S.habits.some(h=>h.id==='morning') && d.checkin && d.checkin.at && d.checkin.at<'09:30' && !d.habits.morning && !(d.hAuto||{}).morningOff){ d.habits.morning=true; (d.hAuto ||= {}).morning=1; }
    if (S.habits.some(h=>h.id==='journal') && d.close && d.close.at && (S.wins||[]).some(w=>w.d===k) && !d.habits.journal && !(d.hAuto||{}).journalOff){ d.habits.journal=true; (d.hAuto ||= {}).journal=1; }
    if (S.habits.some(h=>h.id==='content') && (S.logs||[]).some(l=>l.kind==='post'&&l.d===k) && !d.habits.content){ d.habits.content=true; (d.hAuto ||= {}).content=1; }
    { const q=Object.values(S.drawLearn||{}).includes(k) || ((S.learn||{}).subjects||[]).some(x=>x.link==='guitar'&&(x.lessons||[]).some(l=>l.done===k));
      if (S.habits.some(h=>h.id==='guitar') && q && !d.habits.guitar && !(d.hAuto||{}).guitarOff){ d.habits.guitar=true; (d.hAuto ||= {}).guitar=1; }
      else if (!q && (d.hAuto||{}).guitar===1 && d.habits.guitar && !(S.gtr?.log||[]).some(l=>l.d===k) && !(S.art||[]).some(a=>a.d===k)){ d.habits.guitar=false; delete d.hAuto.guitar; } } } }
// 3) write-offs you always confirm the same way confirm themselves
const dedKey = x => String(x.desc||'').toUpperCase().replace(/[^A-Z ]+/g,' ').trim().split(/\s+/).slice(0,2).join(' ');
function autoDeduct(){ const D=S.money?.budget?.deductibles; if (!D) return; const seen={}; for (const x of D) if (x.ok && !x.auto){ const k=dedKey(x)+'|'+x.cat; seen[k]=(seen[k]||0)+1; }
  let n=0; for (const x of D) if (!x.ok && !x.noAuto && (seen[dedKey(x)+'|'+x.cat]||0)>=3){ x.ok=true; x.auto=1; n++; } if (n) autoNote('ded',`Confirmed ${n} write-off${n===1?'':'s'} you always confirm`); }
// 4) a new week: unfinished one-off goals carry over by themselves
function autoCarry(){ const wk=ensureWeek(THIS_WEEK); if (wk.carried) return; wk.carried=1; const pw=weekShift(THIS_WEEK,-1), P=week(pw); let n=0;
  for (const i of (P.extra||[])) if (!i.gen && !P.inits[i.id] && !(wk.extra||[]).some(x=>x.text===i.text)){ wk.extra.push({id:uid(),track:i.track,text:i.text,carried:1}); n++; } if (n) autoNote('carry',`Carried ${n} unfinished goal${n===1?'':'s'} into this week`); }
// 5) a workout left open for 6+ hours closes itself (sets you ticked are kept; an empty one goes to Recently deleted)
function autoCloseWorkout(){ const g=S.gym; if (!g||!g.live||Date.now()-g.live.t0<6*3600e3) return; try { const n=g.live.ex.reduce((a,e)=>a+e.sets.filter(z=>z.ok).length,0);
    if (n) { if (!autoCloseWorkout.q){ autoCloseWorkout.q=1; setTimeout(()=>{ try { gFinish(); autoNote('gym','Closed a workout left open'); } catch(e){} autoCloseWorkout.q=0; },0); } }
    else { g.trash ||= []; g.trash.push({...g.live, d:g.live.d||TODAY, deletedAt:TODAY, discarded:1}); g.live=null; autoNote('gym','Cleared an empty workout left open'); } } catch(e){ console.warn('autoclose',e); } }
function autoToday(){ const L=(S.autoLog||[]).filter(x=>x.d===TODAY); if (!L.length) return ''; return `<div class="auto-l">✦ ${L.map(x=>esc(x.msg)).join(' · ')}</div>`; }
// chase the agency: once a month, when the oldest unpaid job is 9+ months old, a draft is queued for the daily sync to put in Gmail
function autoChase(){ try { const st=stmtNow(), P=mPipe(), E=mAll(), un=E.filter(e=>P[e.id]&&P[e.id].stage==='invoiced').sort((a,b)=>a.start.localeCompare(b.start)), old=un[0];
  if (!old || daysBetween(old.start,TODAY)<270) { S.chaseQ=null; return; }
  const body=`Hi Roza and Jawahar,\n\nPer my financial statement dated ${nice(st.asOf)}, ${st.asOf.slice(0,4)}, my account balance is ${money0(st.balance)}. The oldest unpaid job is ${old.c} on ${parseD(old.start).toLocaleDateString('en-US',{month:'short',day:'numeric',year:'numeric'})}, and ${un.length} jobs are still outstanding.\n\nCould you share a payment schedule for the remaining balance? Since I'm modeling full time, consistent payments twice a month would really help.\n\nThank you,\nTega`;
  S.chaseQ={key:TODAY.slice(0,7), to:['roza@onemanagement.com','JC@onemanagement.com'], subject:'Payment schedule for outstanding jobs', body}; } catch(e){} }
// b317: a goal that counts a habit you'd switched off could never move — switch that habit back on
function krHabitsOn(){ const off=S.habitsOff||[]; if (!off.length) return; const need=new Set(); for (const Q of Object.values(S.quarters||{})) for (const o of (Q.objectives||[])) for (const k of (o.krs||[])) if (/^habit:/.test(k.src||'')) need.add(k.src.slice(6));
  for (const id of need){ const h=off.find(x=>x.id===id); if (h){ S.habits.push(h); S.habitsOff=S.habitsOff.filter(x=>x.id!==id); try { autoNote('habit:'+id, `“${h.name}” is back in your habits — a goal counts it`); } catch(e){} } } }
function runAutos(){ for (const f of [krHabitsOn, autoCloseWorkout, autoCarry, autoHabits, autoDeduct, autoChase, t3Clear]) { try { f(); } catch(e){ console.warn('auto',f.name,e); } } }

/* ===================== phone sync (b185): Apple Health, location, iPhone Calendar ===================== */
const NS_CITIES=[['Chicago',41.88,-87.63],['New York',40.71,-74.0],['Los Angeles',34.05,-118.24],['London',51.51,-0.13],['Milan',45.46,9.19],['Indianapolis',39.77,-86.16],['Miami',25.76,-80.19],['Paris',48.86,2.35],['Atlanta',33.75,-84.39]];
const kmBetween=(a,b,c,d)=>{ const R=6371, t=x=>x*Math.PI/180, dA=t(c-a), dB=t(d-b); const h=Math.sin(dA/2)**2+Math.cos(t(a))*Math.cos(t(c))*Math.sin(dB/2)**2; return 2*R*Math.asin(Math.sqrt(h)); };
const H_=()=>(S.health ||= {sleep:{},steps:{},cardio:{},workouts:[]});
const isStrength=t=>/strength|functional|hiit|highintensity|cross|core|traditional|weight/i.test(String(t||''));
async function nsHealth(){ if (!window.native?.health) return; const H=H_(); if (H.at && Date.now()-H.at<3*3600e3) return; H.at=Date.now();
  let r; try { r=await window.native.health(14); } catch(e){ return; } if (!r||!r.ok) { H.off=r&&r.reason; return; }
  const dk=iso=>{ const d=new Date(iso); return `${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}`; };
  let gymN=0;
  for (const w of r.workouts||[]){ if (H.workouts.some(x=>x.start===w.start)) continue; const k=dk(w.start), mins=Math.round((new Date(w.end)-new Date(w.start))/60000);
    H.workouts.push({start:w.start, d:k, type:w.type, mins, cal:Math.round(w.cal||0)});
    if (isStrength(w.type)) { const d=ensureDay(k); d.habits ||= {}; if (!d.habits.gym && !(d.hAuto||{}).gymOff){ d.habits.gym=true; (d.hAuto ||= {}).gym=1; gymN++; } }
    else H.cardio[k]=(H.cardio[k]||0)+mins; }
  H.workouts=H.workouts.sort((a,b)=>b.start.localeCompare(a.start)).slice(0,60);
  // sleep: asleep time that ends on each morning
  const night={}; for (const x of r.sleep||[]){ if (/awake|inbed|in_bed/i.test(x.state)) continue; const e=new Date(x.end), k=dk(e.getHours()<16?e:new Date(e.getTime()+864e5)); night[k]=(night[k]||0)+(new Date(x.end)-new Date(x.start))/3600e3; }
  for (const [k,h] of Object.entries(night)) if (h>1.5){ H.sleep[k]=Math.round(h*10)/10; const d=S.days[k]; if (d&&d.checkin&&d.checkin.sleep==null) d.checkin.sleep=h<5?0:h<6?1:h<7?2:h<8?3:4; }
  for (const x of r.steps||[]) H.steps[dk(x.start)]=Math.round(x.value||0);
  const w0=(r.weight||[])[0]; if (w0){ const lb=/kg/i.test(w0.unit||'')?w0.value*2.20462:w0.value, g=G_(); const last=(g.bwLog||[]).slice(-1)[0]; if (!last || Math.abs(last.lb-lb)>.4){ g.bwLog=(g.bwLog||[]).filter(x=>x.d!==dk(w0.d)); g.bwLog.push({d:dk(w0.d), lb:Math.round(lb*10)/10, src:'health'}); } }
  if (gymN) autoNote('health',`${gymN} workout${gymN===1?'':'s'} from Apple Health`); commit({skipXp:true}); }
async function nsLocation(){ if (!window.native?.locate) return; const T=T_(); if (T.locAt && Date.now()-T.locAt<3600e3) return; T.locAt=Date.now();
  let ll; try { ll=await window.native.locate(); } catch(e){ return; } const [la,lo]=String(ll||'').split(',').map(Number); if (!isFinite(la)) return;
  const home=NS_CITIES[0], away=kmBetween(la,lo,home[1],home[2]);
  if (away>150 && !T.on){ const near=NS_CITIES.slice(1).map(c=>[c[0],kmBetween(la,lo,c[1],c[2])]).sort((a,b)=>a[1]-b[1])[0]; T.city=near&&near[1]<120?near[0]:''; T.autoOn=1; autoNote('travel',`Travel mode on${T.city?' · '+T.city:''}`); travelSet(true); }
  else if (away<60 && T.on && T.autoOn){ T.autoOn=0; autoNote('travel','Back home — travel mode off'); travelSet(false); } }
const SOC_RE=/dinner|drinks|party|birthday|bday|club|brunch|lunch|hang|movie|concert|show\b|game night|kickback|date\b|partiful|opentable|resy|reservation|table for|rsvp|happy hour|pregame|festival|pop-?up|launch|gala|mixer|celebration|wedding|shower|potluck|cookout|bbq|day party|rooftop|listening|screening|tasting|meetup/i;
async function nsCalendar(){ if (!window.native?.calendar) return; if (S.icalAt && Date.now()-S.icalAt<6*3600e3) return; S.icalAt=Date.now();
  let r; try { r=await window.native.calendar(Date.now()-14*864e5, Date.now()+30*864e5); } catch(e){ return; } if (!r||!r.ok) return;
  const dk=ms=>{ const d=new Date(ms); return `${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}`; };
  S.ical=(r.events||[]).filter(e=>e.title).slice(0,120).map(e=>({id:e.id, d:dk(e.start), t:e.title.slice(0,80), tm:e.allDay?'':new Date(e.start).toLocaleTimeString('en-US',{hour:'numeric',minute:'2-digit'}), loc:e.loc.slice(0,60)}));
  const C=(S.circle ||= {ev:[],people:[]}); let n=0; const isSoc=e=>socIsSocial(e.t+' '+(e.loc||'')) || (!SOC_WORK.test(e.t) && socPeopleIn(e.t).length>0); for (const e of S.ical) if (e.d<=addDays(TODAY,30) && isSoc(e) && !C.ev.some(x=>x.id==='cal:'+e.id || (x.d===e.d && x.name===e.t))){ C.ev.push({id:'cal:'+e.id, d:e.d, name:e.t, where:e.loc||'', src:'from your calendar'}); n++; }
  for (const e of S.ical) if (e.d<=TODAY && isSoc(e)){ C.seenK ||= {}; for (const nm of socPeopleIn(e.t)){ const k='cal:'+e.id+':'+nm; if (!C.seenK[k]){ C.seenK[k]=1; socSeen(nm, e.d); } } const m=/\b(?:w\/|with)\s+([A-Z][a-z]+(?:\s*(?:,|&|and)\s*[A-Z][a-z]+)*)/.exec(e.t); if (!m) continue;
    for (const nm of m[1].split(/\s*(?:,|&|and)\s*/)) { const k='cal:'+e.id+':'+nm; C.seenK ||= {}; if (!C.seenK[k]){ C.seenK[k]=1; socSeen(nm, e.d); } } }   // b317
  if (n) autoNote('cal',`${n} hangout${n===1?'':'s'} from your calendar`); commit({skipXp:true}); }
async function nativeSync(){ if (!window.native) return; for (const f of [nsLocation, nsHealth, nsCalendar]) { try { await f(); } catch(e){ console.warn('native sync',f.name,e); } } }
window.tegaNativeSync = ()=>liveRefresh('resume');

/* ===================== b186: one place for everything ===================== */
// every section belongs to one of the 7 areas; its chip opens that area's level + skill trees
const AREA_VIEW={learn:'MIND',model:'MODEL',datum:'DATUM',content:'CONTENT',gym:'BODY',money:'MONEY',social:'SOCIAL'};
function areaChipOld(k){ try { const A=areaInfo(k); if(!A) return ''; const span=A.toNext>0?(AREA_STEPS[A.lvl]-(AREA_STEPS[A.lvl-1]||0)):1, got=A.toNext>0?span-A.toNext:1;
  return `<button class="ar-chip sec" style="--c:${A.c}" onclick="areaOpen('${k}')" aria-label="${esc(A.n)} level ${A.lvl}, open its page"><b>${A.k}</b><span class="num">LV ${A.lvl}</span><small>${esc(k==='money'?(()=>{ try { const R=moneyRank(); return R.r[1]; } catch(e){ return A.rank||''; } })():(A.rank||''))}${tFree(k)?` · <b class="tt-dot">${tFree(k)} pt${tFree(k)===1?'':'s'}</b>`:''}</small><i><u style="width:${Math.round(got/span*100)}%"></u></i><em>›</em></button>`; } catch(e){ return ''; } }
/* b339: one HUD on every area page, in that page's color — the area's level (feats to the next LV), its boss, and the quests waiting here.
   Every page keeps its own world; this part never moves, so your eye always knows where the game is. */
function zoneBoss(k){ try { const W=wkBoss();
  if (!W.none&&(W.area===k||areaOf(k).st===W.st)) return {ic:W.dead?'💀':W.ic, n:W.n.replace(/^The /,''), hp:W.hp, max:W.max, dead:W.dead, txt:W.dead?'beaten':`${Math.round(W.hp)} / ${W.max} HP · weekly`, go:'vsFight()'};   /* b361: this week's villain stands on its own area first */
  if (k==='MONEY'||k==='MODEL'){ const Q=moneyQuests().filter(q=>!q.done&&(k==='MODEL'?/owed/.test(q.n):!/owed/.test(q.n)))[0]; if (Q) return {ic:'💰', n:Q.n, hp:Q.of-Q.have, max:Q.of, dead:false, txt:`${money0(Q.have)} / ${money0(Q.of)}`, go:"go('money')"}; }
  if (!W.none){ if (W.area===k||areaOf(k).st===W.st) return {ic:W.dead?'💀':W.ic, n:W.n.replace(/^The /,''), hp:W.hp, max:W.max, dead:W.dead, txt:W.dead?'beaten':`${Math.round(W.hp)} / ${W.max} HP · weekly`, go:'vsFight()'};
    const t=cityTrophies()[k]; return t?{ic:'🏆', n:`${t} trophy${t===1?'':'s'}`, hp:0, max:1, dead:true, txt:'this season', go:'vsFight()'}:null; }
  if (k==='MONEY'||k==='MODEL') return null;
  const ab=x=>{ const B=aBossState(x); return {ic:B.dead?'💀':B.ic, n:B.name.replace(/^The /,''), hp:B.hp, max:B.max, dead:B.dead, txt:B.dead?'defeated':`${Math.round(B.hp)} / ${B.max} HP`, go:`bossSheet('${x}')`}; };
  if (k==='MIND') return ab('mind'); if (k==='SOCIAL') return ab('social'); if (k==='CONTENT') return ab('content'); if (k==='DATUM') return ab('datum');
  if (k==='BODY'){ return null; const B=aBoss(); if (!B.max) return null; return {ic:B.dead?'💀':'🗿', n:'Iron Warden', hp:B.hp, max:B.max, dead:B.dead, txt:B.dead?'defeated':`${Math.round(gShowW(B.hp)).toLocaleString()} ${gU()} left`, go:"bossSheet('warden')"}; }
  if (k==='MODEL'){ const V=vault(); if (!V.max) return null; return {ic:'🏦', n:'The Vault', hp:V.hp, max:V.max, dead:V.hp<=0.5, txt:V.hp<=0.5?'cleared':`${money0(V.hp)} still owed`, go:"bossSheet('vault')"}; }
  if (k==='MONEY'){ const L=[]; try { const W=wyrm(); if (W.need>1) L.push({ic:'🐉', n:'Tax Wyrm', hp:W.hp, max:W.max, dead:W.hp<=0.5, txt:W.hp<=0.5?'slain':`${money0(W.hp)} to set aside`, go:"bossSheet('wyrm')"}); } catch(e){}
    try { for (const c of cardBosses()) if (!c.dead) L.push({ic:c.ic, n:c.name, hp:c.hp, max:c.max, dead:false, txt:`${money0(c.hp)} left`, go:"bossSheet('cards')"}); } catch(e){}
    const alive=L.filter(b=>!b.dead).sort((a,b)=>a.hp/a.max-b.hp/b.max); return alive[0]||L[0]||null; }
  } catch(e){} return null; }
function zoneHud(k){ try { const A=areaInfo(k); if (!A) return ''; const span=A.toNext>0?(AREA_STEPS[A.lvl]-(AREA_STEPS[A.lvl-1]||0)):1, got=A.toNext>0?span-A.toNext:span, pts=tFree(k);
  const rank=k==='MONEY'?(()=>{ try { return moneyRank().r[1]; } catch(e){ return A.rank||''; } })():(A.rank||'');
  const tr=new Set([A.track].concat(k==='MIND'?['learning']:[])), Q=(S.quests||[]).filter(q=>!q.done && tr.has(q.track));
  const B=zoneBoss(k), bp=B?Math.max(B.dead?0:2,Math.round(B.hp/Math.max(1,B.max)*100)):0;
  const bk=(()=>{ for (let t=Math.min(5,Math.max(1,A.lvl)); t>=1; t--){ const x=hqK(A.track+'_'+t); if (x) return x; } return null; })(), st=(AREAS.find(a=>a.k===k)||{}).st||'', next=A.toNext>0?A.toNext:0;   /* b360: canvas ZoneA — the zone's own building grows with its level */
  return `<div class="zhud za sec td1" style="--c:${A.c}" data-zone="${k}">
    <button class="zh-top" onclick="areaOpen('${k}')" aria-label="${esc(A.n)} level ${A.lvl}, open its page">
      <div class="za-tags"><b class="za-n">${esc(areaShort(k))}</b><span class="za-r">${esc(String(rank).toUpperCase())} · LV <span class="num">${A.lvl}</span></span></div>
      ${bk&&PXT[bk]?`<img class="za-b" src="${PXT[bk].src}" alt="">`:''}
      <div class="za-st"><span></span><small>${next?`${next} to next rank`:'top rank'}</small></div>
      <div class="zh-bar"><u style="width:${Math.round(got/span*100)}%"></u></div>
    </button>
    ${B?`<button class="zh-boss za-boss ${B.dead?'dead':''}" onclick="${B.go}" aria-label="Boss ${esc(B.n)}: ${esc(B.txt)}"><span class="zh-bi">${B.ic}</span><span class="zh-bm"><b>${esc(String(B.n).toUpperCase())}${B.dead?' · BEATEN':''}</b><span class="zh-hp"><u style="width:${bp}%"></u></span><small>${esc(B.txt)}</small></span></button>`:''}
    </div>`; } catch(e){ return areaChipOld(k); } }
function statPick(html, titles){ const t=document.createElement('template'); t.innerHTML=html; return [...t.content.children].filter(e=>titles.includes((e.querySelector('h2')?.textContent||'').trim())).map(e=>e.outerHTML).join(''); }
function statDrop(html, titles){ const t=document.createElement('template'); t.innerHTML=html; return [...t.content.children].filter(e=>!titles.includes((e.querySelector('h2')?.textContent||'').trim())).map(e=>e.outerHTML).join(''); }
// stats that belong to one area live in that area's sheet, not on Character
function areaExtra(k){ try {
  if (k==='MONEY') return statPick(vStats(),['Money']);
  if (k==='DATUM') return statPick(vStats(),['Bench time']);
  if (k==='BODY') return sleepCard();
  return ''; } catch(e){ return ''; } }
// Social's page: the Circle (people, hangouts) + the accountability buddy
function vSocial(){ return vCircle() + buddyCard(); }
// Settings: the app, plus the character's Build / Style / Cards
let setTab='app';
function vSettingsAll(){ const T=[['app','App'],['build','Build'],['custom','Style'],['trophies','Cards']]; if (!T.some(([k])=>k===setTab)) setTab='app';
  const seg=`<div class="seg sec" style="display:flex;width:100%;overflow:hidden">${T.map(([k,l])=>`<button class="${setTab===k?'on':''}" style="flex:1;min-width:0;padding:8px 2px;font-size:12px" onclick="setTab='${k}';render()">${l}</button>`).join('')}</div>`;
  if (setTab==='app') return seg+vSettings();
  chMode=setTab; ME_MERGED=true; try { return seg+vCharacter(); } finally { ME_MERGED=false; } }
// deadlines: only in Today's calendar. Overdue ones sit on the card; the full list opens as a sheet.
function dlLateCount(){ try { return dlAll().filter(x=>!x.done&&x.d<TODAY).length; } catch(e){ return 0; } }
function agOverdue(){ try { const L=dlAll().filter(x=>!x.done&&x.d<addDays(TODAY,-1)); if(!L.length) return '';
  return `<div class="ag-late">${L.slice(0,3).map(x=>`<div class="ag-r ag-dl">${x.src==='own'?`<button class="krbox" onclick="dlToggle('${x.id}')" aria-label="Mark done"></button>`:'<span class="ag-dot"></span>'}<span class="mm-b" style="--c:var(--bad)">${daysBetween(x.d,TODAY)}d late</span><button class="ag-t" onclick="${x.src==='own'?`dlSheetOpen('${x.id}')`:(x.go||'dlSheetOpen()')}">${esc(x.text)}</button><i>›</i></div>`).join('')}${L.length>3?`<button class="ag-r" onclick="dlSheetOpen()"><span class="ag-t sub">${L.length-3} more overdue</span><i>›</i></button>`:''}</div>`; } catch(e){ return ''; } }
function dlSheetOpen(id){ if (id) dlOpen=id; gSheet(`<div class="dl-sheet">${vDeadlines()}</div>`); const m=document.getElementById('g-sheet'); if (m) m.dataset.k='dl'; }
function dlSheetRefresh(){ const m=document.querySelector('#g-sheet[data-k="dl"] .dl-sheet'); if (!m) return; const sc=m.closest('.g-sheet'), y=sc?sc.scrollTop:0; m.innerHTML=vDeadlines(); if (sc) sc.scrollTop=y; }
function dlAddOpen(){ dFold.dladd=true; dlSheetOpen(); setTimeout(()=>document.querySelector('#g-sheet .dl-sheet form input')?.focus(),60); }
function lootGroup(L){ const m=new Map(); for (const it of L){ const k=it.n+'|'+it.r; if (m.has(k)) m.get(k)[1]++; else m.set(k,[it,1]); } return [...m.values()]; }
function dreamCard(){ try { const R=R_(); return `<div class="card sec"><div class="hdr"><h2>Dream clients</h2><span class="sub">${R.dream.filter(d=>dreamCaught(d)).length}/${R.dream.length} booked</span></div>
  <div class="bgrid">${R.dream.map((d,i)=>{ const c=dreamCaught(d); return `<div data-hold="dream:${i}" class="bcard dream ${c?'got':''}" style="--rc:${c?'#f5c542':'#444'}"><div class="bc-r">${c?'BOOKED':'NOT YET'}</div><b class="bc-n">${esc(d)}</b><button class="x" onclick="dreamDel(${i})" aria-label="Remove">✕</button></div>`; }).join('')}</div>
  <form class="ct-add" style="margin-top:8px" onsubmit="return dreamAdd(event)"><input class="inp" placeholder="a client you want (e.g. Prada)"><button class="btn sm">Add</button></form></div>`; } catch(e){ return ''; } }

/* ===================== Content · Viewfinder (b188) ===================== */
// the next post: the idea furthest along, on the next open post day
function vfNext(I){ const live=(I||[]).filter(x=>x.st!=='posted'), ord=x=>CSTAGES.findIndex(([k])=>k===x.st);
  const x=live.slice().sort((a,b)=>ord(b)-ord(a)||String(a.d||'').localeCompare(String(b.d||'')))[0]||null;
  let away=new Set(); try { for (const e of mAll()) if (e.t==='job'&&e.s!=='cancelled') for (const k of e.d) away.add(k); } catch(err){}
  const posted=new Set((S.logs||[]).filter(l=>l.kind==='post').map(l=>l.d));
  let day=null; for (let i=0;i<14&&!day;i++){ const k=addDays(TODAY,i), dw=parseD(k).getDay(); if ((dw===2||dw===5) && !away.has(k) && !posted.has(k)) day=k; }
  return {x, day}; }
const VF_NEXT={idea:['script','Start the script'],script:['film','Start filming'],film:['edit','Start editing'],edit:['posted','Mark posted']};
function vfRec(W){ return `<div class="vf-rec sec"><span class="vf-dot">REC · WK ${THIS_WEEK.split('-W')[1]}</span><span>${W.done} / 2 POSTS</span>${mcpLib?`<button class="vf-sync" ${igBusy?'disabled':''} onclick="igRefresh(true)" aria-label="Refresh stats">${igBusy?'…':'↻'}</button>`:''}</div>`; }
function vfHero(I,W,ig,tk){ const N=vfNext(I), x=N.x, P=x?(PILLARS.find(p=>p[0]===x.p)||PILLARS[3]):null, nx=x?VF_NEXT[x.st]:null;
  const dayTxt=N.day?parseD(N.day).toLocaleDateString('en-US',{weekday:'short',month:'short',day:'numeric'}).toUpperCase():'THIS WEEK';
  const strip=W.days.map(k=>{ const ps=W.posted.has(k), aw=W.away.has(k), sl=W.slots.has(k)||k===N.day; return `<div class="vf-d ${ps?'on':''} ${k===TODAY?'now':''} ${aw?'away':''} ${sl&&!ps?'slot':''}"><small>${'SMTWTFS'[parseD(k).getDay()]}</small><b class="num">${+k.slice(8)}</b></div>`; }).join('');
  const tkGap=tk.gap, fol=ig.G&&ig.G.followers;
  return `${vfRec(W)}<div class="vf-frame sec"><i class="c tl"></i><i class="c tr"></i><i class="c bl"></i><i class="c br"></i>
    <div class="vf-k">NEXT POST · ${dayTxt}</div>
    ${x?`<div class="vf-t">${esc(x.text)}</div><div class="vf-chips"><span style="background:${P[3]};color:#06121a">${esc(P[1].toUpperCase())}</span><span class="o">${esc((CSTAGES.find(([k])=>k===x.st)||['',''])[1].toUpperCase())}${nx?` → ${esc(CSTAGES.find(([k])=>k===nx[0])[1].toUpperCase())}`:''}</span></div>`
       :`<div class="vf-t">Open slot</div><div class="vf-chips"><span class="o">NO IDEA LINED UP</span></div>`}
    <div class="vf-btns">${x&&nx?`<button class="vf-b1" onclick="ideaMove('${x.id}',1)">${nx[1]}</button>`:`<button class="vf-b1" onclick="ctTab='ideas';render()">+ Add an idea</button>`}<button class="vf-b2" onclick="openLog('post')">Log a post</button></div></div>
  <div class="vf-week sec">${strip}</div>
  <div class="vf-tiles sec"><div><small>IG LAST</small><b>${ig.gap===null?'—':gapTxt(ig.gap).replace(' days','d').replace(' day','d')}</b></div><div class="${tkGap!==null&&tkGap>30?'bad':''}"><small>TIKTOK LAST</small><b>${tkGap===null?'—':gapTxt(tkGap).replace(' days','d').replace(' day','d')}</b></div><div><small>FOLLOWERS</small><b>${fol?(+fol).toLocaleString('en-US'):'—'}</b></div></div>`; }

/* ===================== The Iron Warden as a raid boss (b189) ===================== */
const WARDEN_MAP=["..........kkkkkkkk..........", ".........kllllllllk.........", ".........kleeiieelk.........", ".........kiiiiiiiik.........", "...kkkkk.kddddddddk.kkkkk...", "..klllllkkiiiiiiiikklllllk..", ".kllllllliiiiiiiiiilllllllk.", ".klllllliiiiirriiiiillllllk.", ".kllllliiiiirrrriiiiilllllk.", ".klllldiiiiirrrriiiiidllllk.", ".kdddddkiiiiirriiiiikdddddk.", "kllk.kdiiiiiiiiiiiiiidk.kllk", "kllk.kdiiiidiiiidiiiidk.kllk", "kllk..kiiiiiiiiiiiiiik..kllk", "kllk..kdddddkkkkdddddk..kllk", "kllk...kiiiik..kiiiik...kllk", "kllk...kliiik..kiiilk...kllk", "klllk..kliiik..kiiilk..klllk", "kllllk.kliiik..kiiilk.kllllk", "kddddk.kdddik..kidddk.kddddk", "kddddk.kddddk..kddddk.kddddk", ".kkkk.kllllk....kllllk.kkkk.", "......kddddk....kddddk......", "......kkkkkk....kkkkkk......"];
const WARDEN_CRACK=[[12,6],[13,7],[12,8],[19,12],[8,12],[20,6],[6,9],[21,9],[11,16],[17,17]];
const WARDEN_PH=[[.66,'Dormant','🗿'],[.33,'Awake','⚡'],[.0001,'Cracked','💢'],[0,'Shattered','💀']];
function wardenPhase(pct){ for (const p of WARDEN_PH) if (pct>=p[0]) return p; return WARDEN_PH[3]; }
function wardenArt(B){ const pct=B.max?B.hp/B.max:1, dmg=1-pct, C={k:'#140b22',l:'#a59cc0',i:'#6e6688',d:'#3e3654',e:B.dead?'#3e3654':'#f0d4ff',r:B.dead?'#3e3654':'#c084fc'};
  let r=''; WARDEN_MAP.forEach((row,y)=>{ for (let x=0;x<row.length;x++){ const c=row[x]; if (C[c]) r+=`<rect x="${x}" y="${y}" width="1" height="1" fill="${C[c]}"/>`; } });
  const nC=Math.round(dmg*WARDEN_CRACK.length); WARDEN_CRACK.slice(0,nC).forEach(([x,y])=>{ r+=`<rect x="${x}" y="${y}" width="1" height="1" fill="#140b22"/>`; });
  return `<svg viewBox="-4 -3 36 30" class="bossart warden ${B.dead?'dead':''}" shape-rendering="crispEdges" role="img" aria-label="The Iron Warden, ${wardenPhase(pct)[1].toLowerCase()}"><ellipse cx="14" cy="24.5" rx="13" ry="2" fill="rgba(0,0,0,.35)"/>${B.dead?'':'<ellipse cx="14" cy="9" rx="6" ry="6" fill="rgba(192,132,252,.18)"/>'}${r}</svg>`; }
function wardenCard(){ try { const B=aBoss(); if (!B.max) return ''; const pct=B.hp/B.max, ph=wardenPhase(pct), u=gU(), w=v=>Math.round(gShowW(v)).toLocaleString();
  const hits=B.hits.slice().sort((a,b)=>b.d.localeCompare(a.d)).slice(0,5);
  return `<div class="card sec boss warden"><div class="row between"><span class="tag">Raid boss · ${MON3[+B.m.slice(5)-1]}</span><span class="chip">${ph[2]} ${ph[1]}</span></div>
    <h2 style="margin:6px 0 2px">The Iron Warden</h2><div class="sub" style="font-size:12.5px">Every ${u} you lift is damage. PRs crit. New gate every month.</div>
    <div class="arena">${PXW.warden_idle?(pxOn()?bossSprite('warden',{hp:B.hp,max:B.max,pct:B.hp/B.max},false):`<img class="bossimg ${B.dead?'dead':''}" src="${PXW.warden_still.src}" alt="The Iron Warden">`):wardenArt(B)}</div>
    <div class="hp big"><b style="width:${Math.max(B.hp>0?1:0,Math.round(pct*100))}%"></b><span class="num">${w(B.hp)} / ${w(B.max)} ${u}</span></div>
    ${hits.length?`<div class="hits">${hits.map(h=>`<div><span class="sub num">${nice(h.d)}</span><b class="num" style="color:var(--good)">−${w(h.dmg)}</b>${h.crit?`<small class="sub">${h.crit} crit${h.crit>1?'s':''}</small>`:''}</div>`).join('')}</div>`:`<div class="help keep note" style="margin-top:8px">No hits this month yet.</div>`}
    <button class="btn ghost sm" style="margin-top:10px" onclick="go('gym')">⚔️ Train to hit it ›</button></div>`; } catch(e){ return ''; } }
function bossOpen(){ bossGo(''); }

/* ===================== b192: one live loop + XP multiplier ===================== */
// Every source refreshes when the app opens or comes back, so bosses, levels, rings, the city and Circle all move with new data
let _lrAt=0;
function liveRefresh(why){ const now=Date.now(), force=why==='pull'||why==='online'; if (why==='resume' && now-_lrAt<20*60e3) { try { if (window.native) nativeSync(); } catch(e){} return; } _lrAt=now;
  const q=[];
  if (force) nat('pull');
  if (window.native) q.push(()=>nativeSync());
  if (typeof mcpLib!=='undefined' && mcpLib){
    try { if (modOn('bank') && (force || bankStale()) && !bankBusy) q.push(()=>bankRefresh(false)); } catch(e){}
    try { if ((force || Date.now()-(mState().syncAt||0)>30*60e3) && !mBusy) q.push(()=>mSync(false)); } catch(e){}
    try { if (!igBusy && (force || now-(igData().t||0)>6*3600e3)) q.push(()=>{ igLastTry=Date.now(); return igRefresh(false); }); } catch(e){}
    try { if (force || (S.circle||{}).syncDay!==TODAY) q.push(()=>socSync(false)); } catch(e){}
  }
  (async()=>{ for (const f of q){ try { await f(); } catch(e){} await new Promise(r=>setTimeout(r,400)); } try { commit({skipXp:true}); } catch(e){} })(); }
document.addEventListener('visibilitychange',()=>{ if (document.visibilityState==='visible' && typeof _dbSettled!=='undefined' && _dbSettled) setTimeout(()=>liveRefresh('resume'),800); });
// one number for today's XP: base × (1 + 2× day + every buff and debuff)
function xpMult(k){ const parts=[]; const r=rareDay(k); if (r&&r.type==='double') parts.push({ic:'⚡',n:'2× XP day',m:1,t:'Random double-XP day'});
  try { if ((R_().spent||[]).some(x=>x.item==='xp2'&&x.d===k)) parts.push({ic:'⚡',n:'Double XP (shop)',m:1,t:'Bought in the shop'}); } catch(e){}
  for (const f of rpgFx(k)) if (f.m) parts.push({ic:f.ic,n:f.n,m:f.m,t:f.t});
  const raw=1+parts.reduce((a,p)=>a+p.m,0); return {parts, total:Math.max(.5,Math.min(5,raw))}; }
function xpSheet(){ const X=xpMult(TODAY), pc=m=>`${m>0?'+':'−'}${Math.round(Math.abs(m)*100)}%`;
  gSheet(`<h2 class="g-sh-t">XP ×${X.total.toFixed(2).replace(/\.?0+$/,'')} today</h2>
    <div class="sub" style="font-size:12.5px">Applies to today's Top 3, habits and check-in.</div>
    <div class="xp-rows">${X.parts.length?X.parts.map(p=>`<div class="xp-row"><span>${p.ic}</span><div><b>${esc(p.n)}</b><small>${esc(p.t||'')}</small></div><em class="num ${p.m>0?'up':'down'}">${pc(p.m)}</em></div>`).join(''):'<div class="empty">😐 No buffs today</div>'}
    <div class="xp-row tot"><span>＝</span><div><b>Total</b></div><em class="num">×${X.total.toFixed(2).replace(/\.?0+$/,'')}</em></div></div>`); }
// bosses hover over their buildings in the town, HP live
function hqBossMarks(){ const out=[]; try { const V=vault(); if (V.max&&V.hp>0) out.push({k:'financial',pct:V.hp/V.max,col:'#ff5a5a',row:0}); } catch(e){}
  try { const W=wyrm(); if (W.max&&W.need>1&&W.hp>0) out.push({k:'financial',pct:W.hp/W.max,col:'#39ff9f',row:1}); } catch(e){}
  try { const A=aBoss(); if (A.max&&!A.dead) out.push({k:'fitness',pct:A.hp/A.max,col:'#b57bff',row:0}); } catch(e){}
  return out; }

