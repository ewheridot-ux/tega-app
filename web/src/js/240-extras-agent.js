/* ===================== App extras · b159: coach, comp card, orders, capture, travel, prep, receipts, sleep, buddy ===================== */
const isNative = () => !!(window.claude && window.claude.native);
const SLEEP = ['<5h','5–6h','6–7h','7–8h','8h+'];
let ciSleep = null;

/* ---------- 1. Talk to Tega (coach chat) ---------- */
function coachData(){ const out=[], T=TODAY; const tryp=f=>{ try { const v=f(); if (v) out.push(v); } catch(e){} };
  tryp(()=>`Today is ${niceLong(T)}. Level ${levelFor(computeXP())}, ${dailyStreak()}-day streak.`);
  tryp(()=>{ const d=S.days[T]; return `Check-in: ${d&&d.checkin?`done, energy ${d.checkin.feel}/4${d.checkin.sleep!=null?`, slept ${SLEEP[d.checkin.sleep]}`:''}`:'not yet'}. Top 3: ${d?d.top3.filter(t=>t.text.trim()).map(t=>(t.done?'[done] ':'')+t.text).join('; ')||'not set':'not set'}.`; });
  tryp(()=>`Money: ${ME.agency} owes him ${money0(mOwed(mPipe()))}. Tax buffer holds ${money0(bal('tax'))}. Expected checks: ${S.money.checks.filter(c=>!c.got).slice(0,3).map(c=>`${money0(c.amt)} on ${c.d}`).join(', ')||'none'}.`);
  tryp(()=>{ const up=mAll().filter(e=>e.start>=T&&!['cancelled','released','declined','nobook'].includes(e.s)).sort((a,b)=>a.start.localeCompare(b.start)).slice(0,5); return `Bookings ahead: ${up.map(e=>`${e.t} for ${e.c} on ${e.start}${e.loc?' in '+e.loc:''}`).join('; ')||'none'}.`; });
  tryp(()=>`Deadlines in the next 2 weeks: ${dlAll().filter(x=>!x.done&&x.d<=addDays(T,14)).slice(0,6).map(x=>`${x.text} (${x.d})`).join('; ')||'none'}.`);
  tryp(()=>S.gym&&S.gym.setup&&S.gym.setup.done?`Gym: ${gWeekCount()}/${G_().setup.days} workouts this week, goal ${GGOAL[G_().setup.goal].n}. Last workout: ${(G_().sessions.slice(-1)[0]||{}).name||'none yet'}.`:'');
  tryp(()=>{ const D=ensureDatum(); return `Datum (grillz): pieces ${D.prototypes.map(p=>`${p.id} ${p.name} (${p.status})`).join(', ')||'none'}; open orders ${D.orders.filter(o=>!['delivered','closed'].includes(o.status)).length}.`; });
  tryp(()=>`Posts this week: ${weekRecap(THIS_WEEK).posts} of 2.`);
  tryp(()=>`Key results: ${allKRs().filter(k=>k.target).slice(0,10).map(k=>`${k.text.replace(/\s*\([^)]*\)/,'')} ${k.current||0}/${k.target}`).join('; ')}.`);
  tryp(()=>S.travel&&S.travel.on?`Travel mode is on${S.travel.city?' in '+S.travel.city:''}.`:'');
  return out.join('\n'); }
let coachBusy=false;
function C_(){ return (S.coach ||= {msgs:[]}); }
/* b330: the coach knows where you are — it opens with suggestions for the page you were on and tells the model which page/tab it is */
const PAGE_NAME={today:'Today',week:'Week',quarter:'Quarterly goals',year:'Yearly goals',vision:'5-year vision',social:'Circle',learn:'Learning',model:'Modeling',content:'Content',datum:'Datum',gym:'Gym',money:'Money',evolve:'Character',city:'City',bosses:'Bosses'};
const PAGE_SUGG={money:['How much can I spend this week?','How much should go to taxes from my next check?'],model:['When is my next shoot?','Who still owes me money?'],learn:['What should I learn today?','Quiz me on what I learned last'],
  gym:['What should I train today?','How has my training been this month?'],content:['Give me 3 post ideas for this week','What did my best post have in common?'],datum:['What’s my next step at the bench?','How do I price my next order?'],
  social:['Who haven’t I seen in a while?','Plan a hangout for this weekend'],quarter:['Am I on track this season?','Which goal is furthest behind?'],week:['Plan my week','What should my one thing be?'],evolve:['What should I spend skill points on?','Which area is weakest?']};
let coachFrom=null;
function coachWhere(){ const f=coachFrom; if (!f||!PAGE_NAME[f.v]) return ''; return `He opened you from the ${PAGE_NAME[f.v]} page${f.tab?` (${f.tab} tab)`:''} — start from that if his question is vague.`; }
function coachOpen(){ if (!document.getElementById('g-sheet')||!document.querySelector('#g-sheet .co-list')) { let tab=''; try { const I=swInfo(); if (I) tab=I.B[I.i].textContent.trim().replace(/\s+\d+$/,'').slice(0,20); } catch(e){} coachFrom={v:view, tab:tab&&tab!==(PAGE_NAME[view]||'')?tab:''}; }
  gSheet(coachHTML()); const s=document.querySelector('#g-sheet .g-sheet'); if (s) s.classList.add('co-sheet'); setTimeout(()=>{ const l=document.getElementById('co-list'); if(l) l.scrollTop=l.scrollHeight; },30); }
function coachHTML(){ const M=C_().msgs.slice(-30), here=coachFrom&&PAGE_SUGG[coachFrom.v]||[], sugg=[...here,...['How much spending money do I have left?','When is my next shoot?','Add a quest: edit Datum photos','Add a learning goal for this season','Something in the app is broken'].filter(x=>!here.includes(x))].slice(0,5);
  return `<div class="row" style="gap:10px;align-items:center;flex-wrap:nowrap">${pfpMini(stageOf(levelFor(computeXP())))}<div style="min-width:0"><h2 class="g-sh-t" style="margin:0">Talk to Tega</h2><small class="sub">Sees your whole app${coachFrom&&PAGE_NAME[coachFrom.v]?` · you’re on ${esc(PAGE_NAME[coachFrom.v])}${coachFrom.tab?' · '+esc(coachFrom.tab):''}`:' · can change it for you'}</small></div></div>
  <div class="co-list" id="co-list">${M.length?M.map((m,ix)=>{ const mi=C_().msgs.length-M.length+ix; return `<div class="co-m ${m.r}">${esc(m.t).replace(/\n/g,'<br>')}${m.acts&&m.acts.length?`<div class="co-acts ${m.undone?'undone':''}">${m.acts.map(x=>`<span>✓ ${esc(x)}</span>`).join('')}${m.undo&&!m.undone&&agUndo&&agUndo.i===mi?`<button onclick="agUndoRun()">↩︎ Undo</button>`:''}${m.undone?'<small>undone</small>':''}</div>`:''}${m.pend&&m.pend.length?`<div class="co-pend">${m.pend.map((p,pi)=>`<button class="${p.go?'':'danger'}" onclick="agConfirm(${mi},${pi})">${esc(p.label)}</button>`).join('')}</div>`:''}</div>`; }).join(''):`<div class="co-sugg">${sugg.map(s=>`<button onclick="coachSend(${JSON.stringify(s).replace(/"/g,'&quot;')})">${s}</button>`).join('')}</div>`}${coachBusy?'<div class="co-m a co-typing"><i></i><i></i><i></i></div>':''}</div>
  <form class="co-f" onsubmit="event.preventDefault();coachSend(document.getElementById('co-in').value)"><input id="co-in" class="inp" placeholder="Ask anything…" autocomplete="off" enterkeyhint="send"><button class="btn" aria-label="Send">↑</button></form>
  ${M.length?`<button class="co-clear" onclick="C_().msgs=[];commit({skipXp:true});coachOpen()">Clear chat</button>`:''}`; }
/* ===================== Tega the agent (b254): reads your whole app and makes changes for you ===================== */
const AG_LV={quarter:'q',year:'y'};
function agPeriod(level,period){ return level==='year' ? (/^\d{4}$/.test(period||'')?period:THIS_Y) : (/^\d{4}-Q[1-4]$/.test(period||'')?period:THIS_Q); }
function agStore(level,period,make){ const k=agPeriod(level,period); if (level==='year'){ if(!S.years[k]&&make) S.years[k]={objectives:[]}; return S.years[k]; } if(!S.quarters[k]&&make) S.quarters[k]={objectives:[],review:{}}; return S.quarters[k]; }
function agGoals(){ const L=[], kr=k=>`      · [kr ${k.id}] ${k.text} ${k.target===1?(krHit(k)?'(done)':'(not done)'):`${k.current||0}/${k.target}${k.unit==='$'?' $':''}`}${k.due?' due '+k.due:''}`;
  const per=(lab,st)=>{ if(!st||!st.objectives?.length){ L.push(`${lab}: none yet`); return; } L.push(`${lab}:`); for (const o of st.objectives){ L.push(`  - [obj ${o.id}] (${o.track}) ${o.title} — ${Math.round(objPct(o)*100)}%`); for (const k of o.krs||[]) L.push(kr(k)); } };
  per(`Season ${THIS_Q}`, S.quarters[THIS_Q]); if (S.quarters[qShift(THIS_Q,1)]) per(`Season ${qShift(THIS_Q,1)}`, S.quarters[qShift(THIS_Q,1)]);
  per(`Year ${THIS_Y}`, S.years[THIS_Y]); if (S.years[String(+THIS_Y+1)]) per(`Year ${+THIS_Y+1}`, S.years[String(+THIS_Y+1)]);
  const W=week(THIS_WEEK); L.push(`This week's goals (${THIS_WEEK}): ${weekInits(THIS_WEEK).map(i=>`[wk ${i.id}] ${i.text}${W.inits?.[i.id]?' (done)':''}`).join('; ')||'none'}`);
  L.push(`5-year milestones: ${(S.vision?.milestones||[]).map(m=>`[ms ${m.id}] ${m.year} ${m.text}${m.done?' (done)':''}`).join('; ')||'none'}`);
  return L.join('\n'); }
function agMoney(){ const L=[]; const T=t=>{ try { const v=t(); if (v) L.push(v); } catch(e){} };
  T(()=>{ const F=flexNow(); return F?`Spending money this pay period: ${money0(Math.max(0,F.left))} left of ${money0(F.earned)} (spent ${money0(F.spent)}), ${F.daysLeft} days until ${F.end}. Groceries: ${money0(F.grocSpent)} of ${money0(F.grocBudget)}.`:''; });
  T(()=>{ const Lf=leftover(); return Lf?`Safe to move to cards right now: ${money0(Lf.safe)}; bills still due before next check ${money0(Lf.due.amt)}.`:''; });
  T(()=>{ const nx=S.money.checks.filter(c=>!c.got).sort((a,b)=>a.d.localeCompare(b.d))[0]; return nx?`Next paycheck expected ${nx.d}${nx.amt?` · about ${money0(nx.amt)} (estimate until it lands)`:''}.`:'No paycheck scheduled yet.'; });
  T(()=>{ const last=S.money.checks.filter(c=>c.got).sort((a,b)=>(b.gotOn||b.d).localeCompare(a.gotOn||a.d))[0]; return last?`Last check: ${money0(last.amt)} on ${last.gotOn||last.d}.`:''; });
  T(()=>{ const F=FI_(), A=fiActual(), M=fiThisMonth(); return `Financial independence plan (Mom's roadmap, $1.5M today's $ by 55): portfolio ${money0(A.v)} vs plan ${money0(fiPlanAt(TODAY.slice(0,7)))}; this month invested ${money0(M.got)} of ${money0(M.need)}; at this plan he reaches ${money0(fiAt55().today)} (today's $) at 55. Not financial advice — suggest a CPA for account choices.`; });
  T(()=>{ const R=sbRows(); return R.length?`On schedule (real accounts vs plan): ${R.map(r=>`${r.n} ${money0(r.v)} vs plan ${money0(r.plan)} → ${r.st==='on'?'on track':r.st+' '+money0(Math.abs(r.diff))}`).join('; ')}.`:''; });
  T(()=>{ const L=subsList(); return L.length?`Subscriptions & recurring bills (${money0(L.reduce((a,x)=>a+x.mo,0))}/mo): ${L.slice(0,15).map(x=>`${x.name} ${money0(x.amt)} ${x.cad}`).join('; ')}.`:''; });
  T(()=>{ const O=oneComing(); return O?`${ME.agency} owes ${money0(O.owed)}; ${money0(O.booked)} more booked; hold ${money0(O.tax)} of that for tax.`:''; });
  return L.join('\n'); }
function agSchedule(){ try { return agendaFor(TODAY, addDays(TODAY,30)).map(x=>`${x.d} ${x.tag}: ${x.text}`).slice(0,45).join('\n')||'nothing scheduled'; } catch(e){ return ''; } }
function agCtx(){ return `TODAY ${TODAY} (${niceLong(TODAY)}). Week ${THIS_WEEK}. Season ${THIS_Q}.\n\n${coachData()}\n\nMONEY\n${agMoney()}\n\nSCHEDULE (next 30 days)\n${agSchedule()}\n\nGOALS (ids in brackets)\n${agGoals()}\n\nOPEN QUESTS: ${(S.quests||[]).filter(q=>!q.done).map(q=>`[q ${q.id}] ${q.text} (${q.size}${q.track?' · '+q.track:''})`).slice(0,25).join('; ')||'none'}\nWISHLIST (Money): ${(()=>{ try { return wishL().map(w=>`[w ${w.id}] ${w.name} ${money0(+w.price||0)}${w.need?' need':' want'}${w.where?' · at '+w.where:''}${w.target?' · target':''}${w.claimed?' · claimed':` · saved ${money0(wishSaved(w))}`}`).slice(0,30).join('; ')||'empty'; } catch(e){ return 'empty'; } })()}
TODAY'S TOP 3: ${ensureDay(TODAY).top3.map((t,i)=>`#${i} ${t.text||'(empty)'}${t.done?' (done)':''}`).join('; ')}\nTRACKS (categories): ${TRACKS.map(t=>`${t.key}=${t.name}`).join(', ')}\nPAGES: ${VIEWS.join(', ')}`; }
const AG_DESTRUCT=new Set(['delete_objective','delete_kr','delete_weekly_goal','delete_quest','delete_wish']);
let agUndo=null;
function agSnap(){ return JSON.stringify({quarters:S.quarters, years:S.years, weeks:S.weeks, weeklyTemplate:S.weeklyTemplate, quests:S.quests, wish:S.money.wish||[], dl:S.dl||[], vision:S.vision, days:Object.fromEntries([TODAY,addDays(TODAY,1)].filter(k=>S.days[k]).map(k=>[k,S.days[k]]))}); }
function agUndoRun(){ if (!agUndo) return; const o=JSON.parse(agUndo.snap); Object.assign(S,{quarters:o.quarters, years:o.years, weeks:o.weeks, weeklyTemplate:o.weeklyTemplate, quests:o.quests, dl:o.dl, vision:o.vision}); if (o.wish) S.money.wish=o.wish; for (const [k,v] of Object.entries(o.days)) S.days[k]=v; const m=C_().msgs[agUndo.i]; if (m){ m.undone=1; } agUndo=null; commit({skipXp:true}); toast('↩︎ Undone'); coachOpen(); }
// one action from Tega → a real change in the app; returns a short line for the chat
function agDo(a){ const A=a.args||a, t=a.tool||a.type;
  const findObj=()=>{ const st=agStore(A.level||'quarter',A.period); const o=st?.objectives.find(o=>o.id===A.objective_id||o.id===A.id); return [st,o]; };
  const findKr=()=>{ for (const st of [...Object.values(S.quarters),...Object.values(S.years)]) for (const o of st.objectives||[]) { const k=(o.krs||[]).find(k=>k.id===A.id||k.id===A.kr_id); if (k) return [o,k]; } return []; };
  const mkKr=k=>({id:uid(), text:String(k.text||'').slice(0,90), target:Math.max(1,+k.target||1), current:Math.max(0,+k.current||0), unit:k.unit==='$'?'$':'', due:/^\d{4}-\d{2}-\d{2}$/.test(k.due||'')?k.due:''});
  switch(t){
    case 'add_objective': { const st=agStore(A.level||'quarter',A.period,true), tr=TRACKS.some(x=>x.key===A.track)?A.track:'personal'; const o={id:uid(), track:tr, title:String(A.title||'').slice(0,90), why:String(A.why||'').slice(0,200), done:String(A.done||'').slice(0,200), krs:(A.krs||[]).slice(0,7).map(mkKr).filter(k=>k.text)}; st.objectives.push(o); return `Added ${tIcon(tr)} “${o.title}” to ${agPeriod(A.level||'quarter',A.period)}${o.krs.length?` with ${o.krs.length} key result${o.krs.length>1?'s':''}`:''}`; }
    case 'edit_objective': { const [st,o]=findObj(); if(!o) return null; for (const f of ['title','why','done','track']) if (A[f]!=null&&A[f]!=='') o[f]=String(A[f]).slice(0,200); return `Updated “${o.title}”`; }
    case 'delete_objective': { const [st,o]=findObj(); if(!o) return null; (st.archive ||= []).push({at:TODAY, objectives:[o]}); st.objectives=st.objectives.filter(x=>x!==o); return `Removed “${o.title}” (kept in the archive)`; }
    case 'add_kr': { const [st,o]=findObj(); if(!o) return null; const k=mkKr(A); o.krs.push(k); return `Added key result “${k.text}”`; }
    case 'update_kr': { const [o,k]=findKr(); if(!k) return null; if (A.text) k.text=String(A.text).slice(0,90); if (A.target!=null) k.target=Math.max(1,+A.target||1); if (A.due!=null) k.due=A.due; if (A.current!=null){ k.current=Math.max(0,+A.current||0); if (k.src) k.base=k.current-(+k.srcN||0); } return `Updated “${k.text}”`; }
    case 'delete_kr': { const [o,k]=findKr(); if(!k) return null; o.krs=o.krs.filter(x=>x!==k); return `Removed key result “${k.text}”`; }
    case 'add_weekly_goal': { const w=A.week||THIS_WEEK, it={id:uid(), track:TRACKS.some(x=>x.key===A.track)?A.track:'personal', text:String(A.text||'').slice(0,90)}; ensureWeek(w).extra.push(it); return `Added weekly goal “${it.text}”`; }
    case 'delete_weekly_goal': { const W=ensureWeek(A.week||THIS_WEEK), n=W.extra.length; W.extra=W.extra.filter(i=>i.id!==A.id); return W.extra.length<n?'Removed that weekly goal':null; }
    case 'set_top3': { const d=ensureDay(/^\d{4}-\d{2}-\d{2}$/.test(A.date||'')?A.date:TODAY), items=(A.items||[]).map(x=>String(x).slice(0,80)).filter(Boolean); let put=0; for (const x of items){ const slot=A.replace?d.top3[put]:d.top3.find(t=>!t.text.trim()); if (!slot) break; slot.text=x; slot.done=false; put++; } return put?`Top 3: ${items.slice(0,put).join(' · ')}`:'Top 3 is already full — say “replace” to swap them'; }
    case 'add_quest': { let sz=['S','M','B'].includes(A.size)?A.size:'S'; if (sz==='B' && (activeBoss()||!A.defn)) sz='M'; S.quests.push({id:uid(), text:String(A.text||'').slice(0,90), size:sz, track:TRACKS.some(x=>x.key===A.track)?A.track:'', defn:sz==='B'?String(A.defn).slice(0,160):'', created:TODAY, done:''}); return `${QSIZE[sz].icon} Quest added: ${A.text}`; }
    /* b336: edit / delete quests (done quests keep their size and can't be deleted, so XP never drops) */
    case 'edit_quest': { const q=(S.quests||[]).find(q=>q.id===A.id); if (!q) return null; if (A.text) q.text=String(A.text).slice(0,90); if (A.track!=null && (A.track===''||TRACKS.some(x=>x.key===A.track))) q.track=A.track; if (!q.done && ['S','M'].includes(A.size)) q.size=A.size; if (!q.done && A.size==='B' && !activeBoss() && (A.defn||q.defn)){ q.size='B'; q.defn=String(A.defn||q.defn).slice(0,160); } else if (A.defn!=null && q.size==='B') q.defn=String(A.defn).slice(0,160); return `✏️ Quest updated: ${q.text}`; }
    case 'delete_quest': { const q=(S.quests||[]).find(q=>q.id===A.id&&!q.done); if (!q) return null; S.quests=S.quests.filter(x=>x!==q); return `🗑️ Quest removed: ${q.text}`; }
    /* b336: the Money wishlist */
    case 'add_wish': { const n=String(A.name||A.text||'').trim().slice(0,80), p=Math.round((parseFloat(String(A.price||'').replace(/[^0-9.]/g,''))||0)*100)/100; if (!n || !(p>0)) return null; const L=wishL(); L.push({id:uid(), name:n, price:p, need:!!A.need, d:TODAY, saved:[], where:String(A.where||'').slice(0,60), link:/^https:\/\//.test(A.link||'')?String(A.link).slice(0,300):''}); if (!L.some(w=>w.target&&!w.claimed)) L[L.length-1].target=true; const [rn,,ri]=wishRar(p); return `${ri} Wishlist: ${n} · ${money0(p)} (${rn})`; }
    case 'edit_wish': { const w=wishL().find(w=>w.id===A.id); if (!w || w.claimed) return null; if (A.name) w.name=String(A.name).slice(0,80); const p=parseFloat(String(A.price??'').replace(/[^0-9.]/g,'')); if (p>0) w.price=Math.round(p*100)/100; if (A.need!=null) w.need=!!A.need; if (A.where!=null) w.where=String(A.where).slice(0,60); if (/^https:\/\//.test(A.link||'')) w.link=String(A.link).slice(0,300); if (A.target) for (const z of wishL()) z.target = z===w; return `✏️ Wishlist: ${w.name} · ${money0(w.price)}`; }
    case 'delete_wish': { const w=wishL().find(w=>w.id===A.id&&!w.claimed); if (!w) return null; S.money.wish=wishL().filter(x=>x!==w); if (w.target){ const nx=wishL().find(z=>!z.claimed); if (nx) nx.target=true; } return `🗑️ Removed from wishlist: ${w.name}`; }
    case 'complete_quest': { const q=(S.quests||[]).find(q=>q.id===A.id&&!q.done); if (!q) return null; questDone(q.id); return `${QSIZE[q.size]?.icon||'✓'} Quest done: ${q.text}`; }
    case 'complete_top3': { const d=ensureDay(TODAY), i=Number.isInteger(+A.index)?+A.index:d.top3.findIndex(t=>t.text&&A.text&&t.text.toLowerCase().includes(String(A.text).toLowerCase())); const t=d.top3[i]; if (!t||!t.text||t.done) return null; t.done=true; return `✓ Top 3 done: ${t.text}`; }
    case 'complete_weekly_goal': { const w=A.week||THIS_WEEK, W=ensureWeek(w), it=weekInits(w).find(i=>i.id===A.id); if (!it) return null; (W.inits ||= {})[it.id]=true; return `✓ Weekly goal done: ${it.text}`; }
    case 'add_hangout': { if (!/^\d{4}-\d{2}-\d{2}$/.test(A.date||'')||!A.name) return null; const C=(S.circle ||= {ev:[],people:[]}); C.ev.push({id:'A'+uid(), d:A.date, name:String(A.name).slice(0,80), where:[A.where,A.who].filter(Boolean).join(' · ').slice(0,100), src:'via Tega'}); for (const p of String(A.who||'').split(',').map(x=>x.trim()).filter(Boolean)) socSeen(p, A.date); return `Hangout ${nice(A.date)}: ${A.name}`; }
    case 'add_deadline': { if (!/^\d{4}-\d{2}-\d{2}$/.test(A.date||'')) return null; (S.dl ||= []).push({id:uid(), d:A.date, text:String(A.text||'').slice(0,90), type:A.kind||'other', done:''}); return `Deadline ${nice(A.date)}: ${A.text}`; }
    case 'add_milestone': { (S.vision.milestones ||= []).push({id:uid(), year:String(A.year||+THIS_Y+1), track:A.track||'personal', text:String(A.text||'').slice(0,140), done:false}); return `5-year milestone added: ${A.year} ${A.text}`; }
    case 'report_problem': { (S.fixes ||= []).push({id:uid(), at:new Date().toISOString(), text:String(A.text||'').slice(0,6000), build:BUILD, view}); return `Logged for Claude: “${String(A.text||'').slice(0,60)}”`; }
  } return null; }
/* b336: Tega can search the web on the phone app (the cloud function runs Claude with web search); the web copy can't */
/* b336: what Ask Tega costs this month (tokens + web searches, estimated from the usage the cloud function returns); search turns itself off at your cap */
/* b341: price by the model that answered (the cloud function says which); unknown models fall back to the dearest Sonnet rate so the meter never under-counts */
const AI_RATES = [[/sonnet-5/,2,10],[/haiku-5/,.10,.50],[/haiku-4/,1,5],[/opus-5-5/,4,20],[/opus/,5,25],[/sonnet/,3,15]];
const aiRate = m => { const r=AI_RATES.find(([re])=>re.test(String(m||''))) || [0,3,15]; return { in:r[1]/1e6, out:r[2]/1e6, search:0.01 }; };
function aiUse(){ const m=TODAY.slice(0,7), u=(S.aiUse ||= {cap:5}); if (u.m!==m){ if (u.m) (u.hist ||= {})[u.m]={searches:u.searches||0, cost:u.cost||0}; Object.assign(u,{m, searches:0, cost:0, msgs:0}); } return u; }
function aiTrack(us){ if (!us) return; const u=aiUse(); u.msgs=(u.msgs||0)+1; u.searches+=+us.searches||0; const R=aiRate(us.model); u.cost=Math.round((u.cost+(+us.searches||0)*R.search+(+us.in||0)*R.in+(+us.out||0)*R.out)*10000)/10000; }
const agWebOn = () => !!(window.claude && window.claude.native);
const agWeb = () => agWebOn() && aiUse().cost < (+aiUse().cap||0);
function aiCapSet(v){ const n=Math.max(0, Math.round((parseFloat(String(v).replace(/[^0-9.]/g,''))||0)*100)/100); aiUse().cap=n; commit({skipXp:true}); toast(n?`Search stops at ${money0(n)} a month`:'Web search off'); }
function sfxCard(){ const on=SFX.on(); return `<div class="card sec"><div class="hdr"><h2>🔊 Sounds</h2></div><button class="check ${on?'on':''}" onclick="SFX.set(!SFX.on());render()"><div class="box">${on?'✓':''}</div><div class="txt">Game sounds for XP, coins, boss hits and level-ups<span class="sub"> · the silent switch mutes them</span></div></button></div>`; }
function aiCard(){ if (!agWebOn()) return ''; const u=aiUse(), cap=+u.cap||0, on=u.cost<cap;
  return `<div class="card sec"><div class="hdr"><h2>🔎 Ask Tega · this month</h2><span class="sub" style="color:${on?'#2fbf71':'#ff6b6b'}">${on?'web search on':'search paused till next month'}</span></div>
  <div class="row between"><span class="sub">${u.msgs||0} messages · ${u.searches||0} searches</span><b class="num">≈$${(+u.cost||0).toFixed(2)}</b></div>
  <form class="row" style="gap:8px;margin-top:8px" onsubmit="event.preventDefault();aiCapSet(this.c.value)"><span class="sub" style="flex:1">Stop searching at</span><input class="inp" name="c" inputmode="decimal" style="width:90px" value="${cap}"><button class="btn sm">Save</button></form></div>`; }
async function coachSend(t){ t=String(t||'').trim(); if(!t||coachBusy) return; const C=C_(); C.msgs.push({r:'u',t,at:Date.now()}); coachBusy=true; coachOpen();
  if (!sampleLib){ C.msgs.push({r:'a',t:'I can’t think right now — no connection. Try again in a bit.'}); coachBusy=false; commit({skipXp:true}); coachOpen(); return; }
  const hist=C.msgs.slice(-14).map(m=>(m.r==='u'?'Tega: ':'You: ')+m.t+(m.acts?.length?` [you did: ${m.acts.join('; ')}${m.undone?' — he undid it':''}]`:'')).join('\n');
  const prompt=`You are Tega — the agent living inside Tega.exe, his life-OS app. He's a young fashion model (${ME.client} regular, ${ME.agency}, Chicago + NY), building a grillz business (Datum), posting content, lifting to stay lean, and getting his money in order (32.2% of income goes to the tax buffer). ${coachWhere()} You can SEE everything below and you can CHANGE the app with actions. Talk like a smart, funny friend: direct, casual, short (under 80 words unless he asks for a plan or long text). Use only the real numbers below — never invent amounts or dates; if something isn't in the data, say you don't see it.

WHAT YOU CAN DO (actions):
- add_objective {level:"quarter"|"year", period?:"2026-Q4"|"2027", track, title, why, done, krs:[{text,target,unit:""|"$",due:"YYYY-MM-DD"|""}]}
- edit_objective {level, period?, id, title?, why?, done?, track?}
- delete_objective {level, period?, id}   (destructive)
- add_kr {level, period?, objective_id, text, target, unit, due}
- update_kr {id, text?, target?, current?, due?}
- delete_kr {id}   (destructive)
- add_weekly_goal {text, track, week?}
- delete_weekly_goal {id, week?}   (destructive)
- set_top3 {date?, items:[...], replace?:true}   — ONLY when he explicitly asks you to fill/set his Top 3. If he asks what his priorities are, answer in your reply (2–3 short picks with why, from his deadlines, schedule and goals) and let him write them himself.
- add_quest {text, size:"S"|"M"|"B", track, defn? (B = boss quest, needs a definition of done)}
- complete_quest {id}
- edit_quest {id, text?, size?, track?, defn?}
- delete_quest {id}   (destructive; open quests only)
- add_wish {name, price, need?:true|false, where?, link?}   — the Money wishlist ("add X to my wishlist"); if he gave no price, ask for it instead of guessing
- edit_wish {id, name?, price?, need?, target?:true, where?, link?}
- delete_wish {id}   (destructive; unclaimed items only)
- complete_top3 {index (0-2) or text}
- complete_weekly_goal {id, week?}
- add_deadline {text, date, kind?}
- add_hangout {name, date, where?, who?}   — a social plan or night out (Partiful, dinner, party, date); counts toward Social
- add_milestone {year, track, text}   (5-year plan)
- report_problem {text}   — when he says something in the app is broken/wrong; write it clearly for the developer (what he did, what happened, what he expected). Then tell him it's on his Fix list (Settings → Fix list for Claude → Copy for Claude) so he can paste it to Claude.
- go {view}   — a button that opens a page (${VIEWS.join(', ')})
Rules: When he asks for a change, DO it with actions in this same reply (don't just say "updated"). Call them season/yearly goals, never OKRs or quarterly. For new goals write specific, measurable key results; prefer auto-counted names when they fit (Days on set, Booked ($), Castings attended, Weeks under spending budget, Datum posts, Check-ins, Datum session days, Gym sessions, Journal days, Weekly reviews done, Paid orders, Revenue, Combined followers, Posts published, Weeks with 2 posts). Use the exact ids from the data. Destructive actions are shown to him as a Confirm button, so include them when he asks to replace or remove something. Your reply must describe what you actually did. If he asks for something none of these actions can do, say so in one line, do the closest thing you can, and log it with report_problem as a feature request (what he wanted, what's missing) so it gets built — never pretend it's done.

${agWeb()?`THE INTERNET: you can search the web. Use it whenever an answer depends on the outside world — product picks (skin care, gear, clothes), what something costs right now, where to buy it, reviews, news, places, how-tos. Search, then answer with specifics (names, prices, store) and say prices move. If he wants it, put it in the app in the same reply (add_wish / edit_wish with the price and where, a quest, a deadline). Don't search for things already in his app below.`:(agWebOn()?`THE INTERNET: search is paused — this month's Ask Tega budget (${money0(+aiUse().cap||0)}, set in Settings) is used up. Answer from what you know, say prices may be out of date, and tell him he can raise the cap in Settings.`:`THE INTERNET: not reachable from this copy of the app — answer from what you know and say prices may be out of date; the phone app can search.`)}

HIS APP RIGHT NOW:
${agCtx()}

CONVERSATION:
${hist}

Return JSON only: {"reply": string, "actions": [{"tool": string, "args": {...}}]}`;
  let rep='…', acts=[], pend=[];
  try { const r=await sampleLib.json(prompt, agWeb()?{web:true}:undefined); try { aiTrack(r&&r._usage); } catch(e){} const o=r&&(r.reply!==undefined?r:r.value||r.data||r.result)||{};
    rep=String(o.reply||r?.text||'…');
    const list=(Array.isArray(o.actions)?o.actions:[]).slice(0,25), snap=agSnap();
    for (const a of list){ const tool=a.tool||a.type; if (tool==='go'){ const v=(a.args||a).view; if (VIEWS.includes(v)) pend.push({go:v, label:`Open ${v}`}); continue; }
      if (AG_DESTRUCT.has(tool)){ const A=a.args||a, all=[...Object.values(S.quarters),...Object.values(S.years)].flatMap(st=>st.objectives||[]), nm=tool==='delete_objective'?(all.find(o=>o.id===A.id)||{}).title:tool==='delete_kr'?(all.flatMap(o=>o.krs||[]).find(k=>k.id===A.id)||{}).text:tool==='delete_quest'?((S.quests||[]).find(q=>q.id===A.id&&!q.done)||{}).text:tool==='delete_wish'?(wishL().find(w=>w.id===A.id&&!w.claimed)||{}).name:(weekInits(A.week||THIS_WEEK).find(i=>i.id===A.id)||{}).text; if (!nm) continue; pend.push({a, label:`Confirm: remove “${String(nm).slice(0,40)}”`}); continue; }
      try { const line=agDo(a); if (line) acts.push(line); } catch(e){} }
    if (acts.length){ agUndo={snap, i:C.msgs.length}; }
  } catch(e){ rep='Couldn’t reach my brain just now — try again in a sec.'; }
  C.msgs.push({r:'a', t:rep, at:Date.now(), acts, pend, undo:acts.length>0});
  { const n0=C.msgs.length; C.msgs=C.msgs.slice(-60); if (agUndo) agUndo.i-=n0-C.msgs.length; } coachBusy=false; commit({skipXp:true}); if (acts.length) toast(`✓ Tega did ${acts.length} thing${acts.length>1?'s':''}`); if (document.getElementById('co-list')) coachOpen(); }
function agConfirm(mi, pi){ const m=C_().msgs[mi], p=m&&m.pend&&m.pend[pi]; if (!p) return; if (p.go){ gSheetClose(); go(p.go); return; } const snap=agSnap(); const line=agDo(p.a); m.pend.splice(pi,1); if (line){ (m.acts ||= []).push(line); agUndo={snap, i:mi}; m.undo=true; m.undone=0; } commit({skipXp:true}); coachOpen(); }

/* ---------- 2. Comp card (Modeling → Card) ---------- */
const MEAS_KEYS=[['height','Height'],['chest','Chest'],['waist','Waist'],['hips','Hips'],['inseam','Inseam'],['suit','Suit'],['shoe','Shoe'],['hair','Hair'],['eyes','Eyes']];
function mCard(){ const M=mState(); M.meas ||= {}; return (M.card ||= {imgs:[], name:'', agency:''}); }
function mCardStats(){ const E=mAll(), jobs=E.filter(e=>e.t==='job'&&!['cancelled','released','declined','nobook'].includes(e.s)); const cnt={}; for (const j of jobs) cnt[j.c]=(cnt[j.c]||0)+j.days; return {days:fact('setdays'), clients:Object.entries(cnt).sort((a,b)=>b[1]-a[1]).map(([c])=>c)}; }
function mCardView(){ const K=mCard(), M=mState(), st=mCardStats();
  return `<div class="cc sec"><div class="cc-imgs">${[0,1,2,3].map(i=>K.imgs[i]?`<div class="cc-i" style="background-image:url('${BLOBURL}${K.imgs[i]}')"><button class="x" onclick="mCardDel(${i})" aria-label="Remove photo">✕</button></div>`:`<label class="cc-i cc-add">＋<span>Photo</span><input type="file" accept="image/*" hidden onchange="mCardUp(${i},this)"></label>`).join('')}</div>
    <div class="cc-name">${esc(K.name||'TEGA')}</div><div class="cc-agency">${esc(K.agency||(ME.agency))}</div>
    <div class="cc-meas">${MEAS_KEYS.filter(([k])=>M.meas[k]).map(([k,l])=>`<div><small>${l}</small><b>${esc(M.meas[k])}</b></div>`).join('')||'<div class="sub" style="font-size:13px">Add measurements below</div>'}</div>
    <div class="cc-stats"><div><b class="num">${st.days}</b><small>days on set</small></div><div><b class="num">${st.clients.length}</b><small>clients</small></div></div>
    ${st.clients.length?`<div class="cc-cl">${st.clients.slice(0,8).map(c=>`<span>${esc(c)}</span>`).join('')}</div>`:''}</div>
  <div class="row sec" style="gap:8px"><button class="btn" onclick="mCardSave()">Save card</button><button class="btn ghost" onclick="mCardCopy()">Copy text</button></div>
  <div class="card sec" style="display:grid;gap:10px"><label class="g-q"><span>Name on card</span><input class="inp" value="${esc(K.name)}" placeholder="TEGA" onchange="mCard().name=this.value.trim();commit({skipXp:true})"></label><label class="g-q"><span>Agency / contact</span><input class="inp" value="${esc(K.agency)}" placeholder="${ME.agency} · @yourhandle" onchange="mCard().agency=this.value.trim();commit({skipXp:true})"></label><span class="tag" style="margin-top:4px">Measurements</span><div class="mm-meas">${MEAS_KEYS.map(([k,l])=>`<label><small>${l}</small><input class="inp" value="${esc(M.meas[k]||'')}" placeholder="—" onchange="mMeas('${k}',this.value)"></label>`).join('')}</div></div>`; }
async function mCardUp(i, input){ const f=input.files&&input.files[0]; input.value=''; if(!f) return; if (!benchAssets) return toast('Photo upload isn’t available here'); toast('Uploading…');
  try { const b=typeof artShrink==='function'?await artShrink(f):f; const r=await benchAssets.upload(b, b.type?undefined:{type:'image/jpeg'}); mCard().imgs[i]=r.id; commit({skipXp:true}); toast('Added'); } catch(e){ toast('Upload failed — try again'); } }
function mCardDel(i){ const K=mCard(); (K.old ||= []).push(K.imgs[i]); K.imgs[i]=null; commit({skipXp:true}); }
function mCardText(){ const K=mCard(), M=mState(), st=mCardStats(); return `${K.name||'TEGA'} · ${K.agency||(ME.agency)}\n${MEAS_KEYS.filter(([k])=>M.meas[k]).map(([k,l])=>`${l} ${M.meas[k]}`).join(' · ')}\n${st.days} days on set${st.clients.length?' · '+st.clients.slice(0,6).join(', '):''}`; }
function mCardCopy(){ const t=mCardText(); try { navigator.clipboard.writeText(t).then(()=>toast('Copied'),()=>gSheet(`<h2 class="g-sh-t">Copy this</h2><textarea class="inp" style="min-height:140px">${esc(t)}</textarea>`)); } catch(e){ gSheet(`<h2 class="g-sh-t">Copy this</h2><textarea class="inp" style="min-height:140px">${esc(t)}</textarea>`); } }
async function mCardSave(){ const K=mCard(), M=mState(), st=mCardStats(), c=document.createElement('canvas'); c.width=1080; c.height=1500; const x=c.getContext('2d');
  x.fillStyle='#0b0b0d'; x.fillRect(0,0,1080,1500);
  const load=id=>new Promise(res=>{ if(!id) return res(null); const im=new Image(); im.crossOrigin='anonymous'; im.onload=()=>res(im); im.onerror=()=>res(null); im.src=BLOBURL+id; });
  const ims=await Promise.all([0,1,2,3].map(i=>load(K.imgs[i])));
  ims.forEach((im,i)=>{ const X=40+(i%2)*510, Y=40+Math.floor(i/2)*510, W=490, H=490; x.fillStyle='#1c1c20'; x.fillRect(X,Y,W,H); if(im){ const s=Math.max(W/im.width,H/im.height), w=im.width*s, h=im.height*s; x.save(); x.beginPath(); x.rect(X,Y,W,H); x.clip(); x.drawImage(im,X+(W-w)/2,Y+(H-h)/2,w,h); x.restore(); } });
  x.fillStyle='#fff'; x.font='800 96px "Jersey 15", sans-serif'; x.fillText((K.name||'TEGA').toUpperCase(),40,1160); x.fillStyle='rgba(255,255,255,.6)'; x.font='500 34px "Jersey 15", sans-serif'; x.fillText(K.agency||(ME.agency),44,1215);
  const ms=MEAS_KEYS.filter(([k])=>M.meas[k]); x.font='600 30px "Jersey 15", sans-serif'; ms.forEach(([k,l],i)=>{ const X=44+(i%3)*340, Y=1290+Math.floor(i/3)*70; x.fillStyle='rgba(255,255,255,.5)'; x.fillText(l.toUpperCase(),X,Y); x.fillStyle='#fff'; x.fillText(String(M.meas[k]),X+(l.length>5?150:130),Y); });
  x.fillStyle='rgba(255,255,255,.5)'; x.font='500 28px "Jersey 15", sans-serif'; x.fillText(`${st.days} days on set${st.clients.length?' · '+st.clients.slice(0,4).join(' · '):''}`,44,1470);
  const blob=await new Promise(r=>c.toBlob(r,'image/png'));
  if (await shareCanvas(c, 'tega-comp-card.png', 'Comp card')) return;
  try { if (!dlLib) throw 0; await dlLib.save({filename:'tega-comp-card.png', data:blob}); toast('Card saved'); }
  catch(e){ gSheet(`<h2 class="g-sh-t">Your comp card</h2><img src="${c.toDataURL('image/png')}" alt="Comp card" style="width:100%;border-radius:14px"><div class="help keep">Press and hold the image to save it.</div>`); } }

/* ---------- 3. Datum orders: clients, impressions, deposits, ready message ---------- */
const O_NEXT={inquiry:'deposit',deposit:'in-production','in-production':'delivered',delivered:'closed'};
function oBal(o){ return Math.max(0,(+o.price||0)-(+o.deposit||0)-(o.paid?Math.max(0,(+o.price||0)-(+o.deposit||0)):0)); }
function oCard(o){ const st=OSTAGES.find(s=>s[0]===o.status)||OSTAGES[0], img=(o.imgs||[])[0];
  return `<button class="oc" onclick="oSheet('${o.id}')"><span class="oc-th" ${img?`style="background-image:url('${BLOBURL}${img}')"`:''}>${img?'':'◆'}</span><span class="oc-t"><b>${esc(o.who)}</b><small>${esc(o.spec||'')}${o.metal?' · '+esc(o.metal):''}</small><small>${o.due?'due '+nice(o.due)+' · ':''}${oBal(o)?`<em>${money0(oBal(o))} due</em>`:'paid'}</small></span><span class="oc-r"><b class="num">${money0(o.price)}</b><span class="oc-st s-${o.status}">${st[1]}</span></span></button>`; }
function oSheet(id){ const o=ensureDatum().orders.find(x=>x.id===id); if(!o) return; o.imgs ||= [];
  const set=(f,num)=>`onchange="oSet('${o.id}','${f}',${num?'+this.value||0':'this.value.trim()'})"`;
  gSheet(`<span class="tag">Order · ${nice(o.opened||TODAY)}</span><h2 class="g-sh-t">${esc(o.who)}</h2>
    <div class="o-flow">${OSTAGES.map(([k,l])=>`<button class="${o.status===k?'on':''}" onclick="dSetOrder('${o.id}','status','${k}');oSheet('${o.id}')">${l}</button>`).join('')}</div>
    <div class="o-grid"><label>Name / IG<input class="inp" value="${esc(o.who)}" ${set('who')}></label><label>Phone<input class="inp" inputmode="tel" value="${esc(o.phone||'')}" ${set('phone')}></label>
      <label class="wide">What they want<input class="inp" value="${esc(o.spec||'')}" placeholder="6 top, open face, polished" ${set('spec')}></label>
      <label>Metal<input class="inp" value="${esc(o.metal||'')}" placeholder="sterling .925" ${set('metal')}></label><label>Due<input class="inp" type="date" value="${o.due||''}" ${set('due')}></label>
      <label>Price $<input class="inp" inputmode="decimal" value="${o.price||''}" ${set('price',1)}></label><label>Deposit paid $<input class="inp" inputmode="decimal" value="${o.deposit||''}" ${set('deposit',1)}></label></div>
    <button class="o-paid ${o.paid?'on':''}" onclick="oSet('${o.id}','paid',${!o.paid});oSheet('${o.id}')">${o.paid?'✓ Balance paid':'Mark balance paid'} · ${money0(Math.max(0,(+o.price||0)-(+o.deposit||0)))}</button>
    <div class="g-sh-sec">Impressions & photos</div><div class="o-imgs">${o.imgs.map((m,i)=>`<span style="background-image:url('${BLOBURL}${m}')"></span>`).join('')}<label class="o-add">＋<input type="file" accept="image/*" hidden onchange="oPhoto('${o.id}',this)"></label></div>
    <label class="g-q" style="margin-top:6px"><span>Notes</span><textarea class="inp" ${set('note')} placeholder="mold notes, fit, pickup plans">${esc(o.note||'')}</textarea></label>
    <div class="row" style="gap:8px;margin-top:10px;flex-wrap:wrap"><button class="btn" onclick="oReady('${o.id}')">💬 Ready message</button>${o.status!=='closed'?`<button class="btn ghost" onclick="dSetOrder('${o.id}','status','${O_NEXT[o.status]||'closed'}');oSheet('${o.id}')">Next stage ›</button>`:''}</div>`); }
function oSet(id,f,v){ const o=ensureDatum().orders.find(x=>x.id===id); if(!o) return; o[f]=v; commit({skipXp:true}); }
async function oPhoto(id,input){ const f=input.files&&input.files[0]; input.value=''; if(!f) return; if (!benchAssets) return toast('Photo upload isn’t available here'); toast('Uploading…');
  try { const b=typeof artShrink==='function'?await artShrink(f):f; const r=await benchAssets.upload(b, b.type?undefined:{type:'image/jpeg'}); const o=ensureDatum().orders.find(x=>x.id===id); (o.imgs ||= []).push(r.id); commit({skipXp:true}); oSheet(id); } catch(e){ toast('Upload failed — try again'); } }
function oReady(id){ const o=ensureDatum().orders.find(x=>x.id===id); if(!o) return; const first=String(o.who).split(/[\s@]/).filter(Boolean)[0]||'';
  const bal=Math.max(0,(+o.price||0)-(+o.deposit||0)), t=o.status==='inquiry'||o.status==='deposit'
    ? `Hey ${first}! Locked in your ${o.spec||'grill'}${o.metal?' in '+o.metal:''}. ${o.price?`Total is ${money0(o.price)}, ${money0(Math.round((+o.price||0)/2))} deposit to start.`:''} I'll keep you posted — Datum`
    : `Hey ${first}, your ${o.spec||'grill'} is ready 🔥${bal&&!o.paid?` Balance is ${money0(bal)}.`:''} When works for pickup? — Datum`;
  const ph=String(o.phone||'').replace(/[^\d+]/g,'');
  gSheet(`<span class="tag">Message ${esc(o.who)}</span><textarea class="inp" id="o-msg" style="min-height:120px">${esc(t)}</textarea>
    <div class="row" style="gap:8px;margin-top:8px">${ph?`<a class="btn" href="sms:${ph}&body=${encodeURIComponent(t)}">Text ${esc(ph)}</a>`:''}<button class="btn ghost" onclick="const v=document.getElementById('o-msg').value;try{navigator.clipboard.writeText(v).then(()=>toast('Copied'),()=>{})}catch(e){}">Copy</button></div>
    <div class="help keep note">${ph?'If texting doesn’t open, copy and paste it into Messages or IG.':'Add their phone on the order to text straight from here.'}</div>`); }

/* ---------- 4. Quick capture + deep links (Siri Shortcuts: tegaexe://win?text=…) ---------- */
function capOpen(){ const D=ensureDatum(), act=D.prototypes.filter(p=>!['complete','failed'].includes(p.status));
  gSheet(`<span class="tag">Quick capture</span><h2 class="g-sh-t">What happened?</h2>
    <form class="co-f" onsubmit="event.preventDefault();capWin(this.querySelector('input').value)"><input class="inp" placeholder="★ Log a win…" enterkeyhint="done"><button class="btn">Add</button></form>
    <form class="co-f" onsubmit="event.preventDefault();capIdea(this.querySelector('input').value)"><input class="inp" placeholder="💡 Content idea…" enterkeyhint="done"><button class="btn">Add</button></form>
    <div class="cap-grid">
      <button onclick="gSheetClose();receiptOpen()"><span>🧾</span>Receipt</button>
      <button onclick="gSheetClose();${act.length===1?`benchStart('${act[0].id}');go('datum')`:`dView='bench';go('datum')`}"><span>🔥</span>Bench session</button>
      <button onclick="gSheetClose();dView='bench';go('datum')"><span>📷</span>Bench photo</button>
      <button onclick="gSheetClose();go('gym');setTimeout(()=>{ if (G_().setup.done) gStart(); },60)"><span>💪</span>Workout</button>
      <button onclick="gSheetClose();travelSheet()"><span>✈️</span>Travel ${S.travel&&S.travel.on?'on':'mode'}</button>
    </div>`); setTimeout(()=>document.querySelector('#g-sheet input')?.focus(),60); }
function capWin(t){ t=String(t||'').trim(); if(!t) return; S.wins.push({id:uid(),d:TODAY,text:t.slice(0,200)}); gSheetClose(); commit(); toast('★ Win logged'); window.native?.haptic?.(); }
function capIdea(t){ t=String(t||'').trim(); if(!t) return; (S.ideas ||= []).push({id:uid(), text:t.slice(0,140), d:TODAY, done:''}); gSheetClose(); commit({skipXp:true}); toast('💡 Idea saved'); }
window.tegaDeepLink = function(url){ try { const u=new URL(url), what=(u.host||u.pathname.replace(/^\/+/,'')).toLowerCase(), q=u.searchParams.get('text')||'';
  if (what==='win') return q?capWin(q):capOpen(); if (what==='idea') return q?capIdea(q):capOpen();
  if (what==='add'||what==='text') return rdOpen(q, !!q); if (what==='coach') return coachOpen(); if (what==='receipt') return receiptOpen(); if (what==='gym'){ go('gym'); return; }
  if (what==='start'){ go('today'); setTimeout(()=>{ try { const d=S.days[TODAY]; if (!d||!d.checkin) openCheckin(); } catch(e){} },300); return; }
  if (what==='post'){ go('content'); setTimeout(()=>openLog('post'),300); return; }
  if (what==='workout'){ gTab='workout'; go('gym'); const resume=u.searchParams.get('resume'); setTimeout(()=>{ try { const live=!!G_().live; if (live||!resume) gStart(); else gLA('end'); } catch(e){} },400); return; }
  if (what==='search'){ return searchOpen(); }
  if (what==='open'){ const p=(u.searchParams.get('page')||'today'); if (p.includes('/')){ const [v,t]=p.split('/'); if (v==='money') moneyTab=t; if (v==='gym') gTab=t; if (v==='model') mTab=t; go(v); } else go(p); return; }
  if (what==='bench'){ const act=ensureDatum().prototypes.filter(p=>!['complete','failed'].includes(p.status)); if (act.length===1) benchStart(act[0].id); dView='bench'; go('datum'); return; }
  capOpen(); } catch(e){ capOpen(); } };
window.addEventListener('hashchange', ()=>{ const h=location.hash.slice(1); if (['capture','coach','receipt'].includes(h)){ ({capture:capOpen,coach:coachOpen,receipt:receiptOpen})[h](); } });

/* ---------- 5. Travel mode ---------- */
function T_(){ return (S.travel ||= {on:false, city:'', pause:['datum','guitar']}); }
function travelPaused(d){ return d&&d.travel ? (T_().pause||[]) : []; }
function habitNeed(d){ const p=travelPaused(d); return S.habits.filter(h=>!p.includes(h.id)).length; }
function travelTick(){ const T=T_(); if (T.on){ const d=ensureDay(TODAY); if (!d.travel){ d.travel=T.city||'away'; } } }
function travelSheet(){ const T=T_(), g=S.gym&&S.gym.profiles?S.gym.profiles:[];
  gSheet(`<span class="tag">✈️ Travel mode</span><h2 class="g-sh-t">${T.on?'You’re away':'Going somewhere?'}</h2>
    <div class="help keep">Pauses habits that don’t travel, switches your gym to the hotel setup, and keeps your streak fair.</div>
    <label class="g-q"><span>Where</span><input class="inp" id="tr-city" value="${esc(T.city||'')}" placeholder="New York"></label>
    <div class="g-sh-sec">Pause while away</div><div class="g-opts">${S.habits.map(h=>`<button class="${(T.pause||[]).includes(h.id)?'on':''}" onclick="travelPause('${h.id}')">${h.icon} ${esc(h.name)}</button>`).join('')}</div>
    ${g.length>1?`<div class="g-sh-sec">Gym while away</div><div class="g-opts">${g.map(p=>`<button class="${(T.prof||g.find(x=>x.id!=='main')?.id)===p.id?'on':''}" onclick="T_().prof='${p.id}';travelSheet()">${esc(p.name)}</button>`).join('')}</div>`:''}
    <button class="btn" style="margin-top:12px;width:100%;justify-content:center" onclick="travelSet(${!T.on})">${T.on?'I’m back home':'Turn on travel mode'}</button>`); }
function travelPause(id){ const T=T_(), P=T.pause||[]; T.pause=P.includes(id)?P.filter(x=>x!==id):P.concat(id); commit({skipXp:true}); travelSheet(); }
function travelSet(on){ const T=T_(), city=(document.getElementById('tr-city')||{}).value; if (city!=null) T.city=city.trim(); T.on=on;
  if (S.gym && S.gym.profiles){ if (on){ T.prevProf=S.gym.prof; const p=T.prof||(S.gym.profiles.find(x=>x.id!=='main')||{}).id; if (p){ S.gym.prof=p; S.gym.plan=null; } } else if (T.prevProf){ S.gym.prof=T.prevProf; S.gym.plan=null; } }
  if (on){ T.since=TODAY; ensureDay(TODAY).travel=T.city||'away'; } else { const d=S.days[TODAY]; if (d && d.travel && T.since===TODAY) delete d.travel; }
  gSheetClose(); commit({skipXp:true}); toast(on?`✈️ Travel mode on${T.city?' · '+T.city:''}`:'🏠 Welcome back'); }
function awayCity(){ try { const e=mAll().find(e=>e.d.includes(TODAY)&&!['cancelled','released','declined','nobook'].includes(e.s)&&e.loc&&!/chicago|chi\b|il\b/i.test(e.loc)); return e?e.loc:''; } catch(err){ return ''; } }

/* ---------- 6. Shoot-day prep + calendar ---------- */
const PREP_BASE=['Confirm call time & address','Line-up / haircut','Skin: cleanse + moisturize','Nails clean & short','Sleep 8 hours','Pack ID, charger, comp card','Neutral underwear + plain tee','Leave 20 min early','Water + a snack'];
function prepList(e){ const L=PREP_BASE.slice(); if (e.t==='casting'||e.t==='test') L.splice(6,0,'Digitals outfit: fitted black tee & jeans'); if (e.loc && !/chicago/i.test(e.loc)) L.push('Travel booked & hotel confirmed'); return L; }
function prepUpcoming(days=7){ try { return mAll().filter(e=>['job','casting','fitting','test'].includes(e.t)&&!['cancelled','released','declined','nobook'].includes(e.s)&&e.start>=TODAY&&e.start<=addDays(TODAY,days)).sort((a,b)=>a.start.localeCompare(b.start)); } catch(err){ return []; } }
function prepDone(e){ const P=(S.prep ||= {})[e.id]||{}; return prepList(e).filter((_,i)=>P[i]).length; }
function prepOpen(id){ const e=mAll().find(x=>x.id===id); if(!e) return; const L=prepList(e), P=((S.prep ||= {})[id] ||= {});
  gSheet(`<span class="tag">${esc((MT[e.t]||[e.t])[0]||e.t)} · ${e.start===TODAY?'today':e.start===addDays(TODAY,1)?'tomorrow':nice(e.start)}</span><h2 class="g-sh-t">${esc(e.c)}</h2>
    <div class="sub" style="font-size:13px">${e.loc?'📍 '+esc(e.loc)+' · ':''}${e.d.length>1?`${e.d.length} days`:''}${e.p?' · '+esc(e.p):''}</div>
    <div class="stack" style="gap:6px;margin-top:6px">${L.map((t,i)=>`<button class="check ${P[i]?'on':''}" onclick="prepTick('${id}',${i})"><div class="box">${P[i]?'✓':''}</div><div class="txt">${esc(t)}</div></button>`).join('')}</div>
    <div class="row" style="gap:8px;margin-top:10px"><button class="btn" onclick="icsSave('${id}')">📅 Add to Calendar</button>${e.loc?`<a class="btn ghost" href="https://maps.apple.com/?q=${encodeURIComponent(e.loc)}" target="_blank" rel="noopener">Directions</a>`:''}</div>`); }
function prepTick(id,i){ const P=((S.prep ||= {})[id] ||= {}); P[i]=!P[i]; commit({skipXp:true}); prepOpen(id); }
function prepCard(){ const U=prepUpcoming(7); if(!U.length) return ''; return `<div class="card sec"><div class="hdr"><h2>Next 7 days</h2><span class="sub">tap to prep</span></div><div class="stack" style="gap:6px">${U.map(e=>{ const L=prepList(e), n=prepDone(e); return `<button class="prep-r" onclick="prepOpen('${e.id}')"><span><b>${esc(e.c)}</b><small>${esc((MT[e.t]||[e.t])[0]||e.t)} · ${e.start===TODAY?'today':e.start===addDays(TODAY,1)?'tomorrow':nice(e.start)}${e.loc?' · '+esc(e.loc):''}</small></span><span class="prep-n ${n===L.length?'ok':''}">${n}/${L.length}</span></button>`; }).join('')}</div></div>`; }
async function icsSave(id){ const e=mAll().find(x=>x.id===id); if(!e) return; const ds=d=>d.replace(/-/g,''), end=addDays(e.d[e.d.length-1]||e.start,1), uidv=`${id}@tega.exe`;
  const ics=['BEGIN:VCALENDAR','VERSION:2.0','PRODID:-//Tega.exe//EN','BEGIN:VEVENT',`UID:${uidv}`,`DTSTAMP:${new Date().toISOString().replace(/[-:]/g,'').slice(0,15)}Z`,`DTSTART;VALUE=DATE:${ds(e.start)}`,`DTEND;VALUE=DATE:${ds(end)}`,`SUMMARY:${((MT[e.t]||[e.t])[0]||e.t)} · ${e.c}`.replace(/[,;]/g,' '),e.loc?`LOCATION:${e.loc.replace(/[,;]/g,' ')}`:'',`DESCRIPTION:${(e.p||'').replace(/[,;\n]/g,' ')} — Tega.exe`,'BEGIN:VALARM','TRIGGER:-PT12H','ACTION:DISPLAY','DESCRIPTION:Prep for tomorrow','END:VALARM','END:VEVENT','END:VCALENDAR'].filter(Boolean).join('\r\n');
  const blob=new Blob([ics],{type:'text/calendar'});
  try { if (!dlLib) throw 0; await dlLib.save({filename:`${e.c.replace(/\W+/g,'-')}-${e.start}.ics`, data:blob}); toast('Open it to add to Calendar'); }
  catch(err){ toast('Calendar export isn’t available here'); } }
// reminders the iPhone app schedules (the night before each booking)
// the 9am "Start the day" notification on the phone carries a real brief, built from the phone's own data
// a build without the private seed (the public repo copy) must never pass silently
if (typeof SEED_STUB!=='undefined' && SEED_STUB) setTimeout(()=>{ if (seedFrom==='account' || !S.hadSeed) return; try { toast('⚠️ Couldn’t load your private data from your account — check you’re online and signed in'); } catch(e){} },3000);
window.tegaBrief = function(k){ const L=[]; try {
    for (const e of mAll()) if (e.t==='job'&&e.s!=='cancelled'&&(e.d||[]).includes(k)) L.push(`📸 ${e.c} shoot${e.tm?' '+e.tm:''}`);
    const c=curCheck(); if (c&&c.split){ const left=Object.entries(c.split).filter(([x,v])=>v>0&&['tax','ef','cards','house','ret'].includes(x)&&!(c.done||{})[x]).reduce((a,[,v])=>a+v,0); if (left>=1) L.push(`💵 ${money0(left)} still to move from your last check`); }
    for (const x of (S.money.checks||[])) if (!x.got && x.d===k) L.push('💸 Check expected today');
    const dl=(typeof dlAll==='function'?dlAll():[]).filter(x=>!x.done&&x.src!=='check'), due=dl.filter(x=>x.d===k), late=dl.filter(x=>x.d<k);
    if (due.length) L.push(`📌 Due: ${due.slice(0,2).map(x=>x.text).join(', ')}`); if (late.length) L.push(`⏰ ${late.length} overdue`);
    try { const due=lrDue().length, c=lrContinue(); if (due) L.push(`🃏 ${due} card${due===1?'':'s'} to review`); else if (c) L.push(`📚 Learn: ${c.s.t.slice(0,48)}`); } catch(e){}
    const y=addDays(k,-1); if (!(S.days[y]&&S.days[y].checkin)) L.push('Yesterday was missed — don’t make it two');
  } catch(e){} return L.slice(0,4).join('\n'); };
/* b360: NPC nudges — the villain, the shopkeep and the strategist speak only when it's true, two a day at most */
function npcNudges(){ const out=[], [y,m,d]=TODAY.split('-').map(Number), at=(h,mi)=>new Date(y,m-1,d,h,mi||0,0);
  try { const B=wkBoss(); if (!B.none&&B.live&&!B.dead&&!(B.plays||[]).some(p=>p.on===TODAY)&&!wlGentle()) out.push({id:5700, title:`${B.ic||'👾'} ${vilShort(B)}`, body:`Nobody hit me today. I heal ${Math.round(RULES.healPct*100)}% at midnight.`, at:at(19)}); } catch(e){}
  try { const SB=seasonBoss(); if (SB.fight&&!SB.dead) out.push({id:5701, title:'🗺️ Strategist', body:`The ${String(SB.n).replace(/^The /,'')} showdown is open — ${seasonDeck(SB.q).filter(c=>!c.played).length} cards in your deck.`, at:at(10)}); } catch(e){}
  try { const n=chestsWaiting().length; if (n) out.push({id:5702, title:'💰 Shopkeep', body:`${n} chest${n===1?'':'s'} waiting in the Vault.`, at:at(12,30)}); } catch(e){}
  return out.slice(0,2); }
/* a day you can share: plain text, no private numbers beyond XP */
function dayShare(){ const d=S.days[TODAY]||{}, t=(d.top3||[]).filter(x=>x.done).length, h=Object.values(d.habits||{}).filter(Boolean).length, txt=`Tega.exe · ${nice(TODAY)} · DAY CLEAR\n+${dayXpFor(TODAY)} XP · Top 3 ${t}/3 · dailies ${h}/${S.habits.length} · Lv ${levelFor(computeXP())}`;
  try { if (navigator.share) return navigator.share({text:txt}).catch(()=>{}); } catch(e){} try { navigator.clipboard.writeText(txt).then(()=>toast('Copied'),()=>toast(txt)); } catch(e){ toast(txt); } }
window.tegaReminders = function(){ const out=[]; prepUpcoming(14).forEach((e,i)=>{ const [y,m,d]=addDays(e.start,-1).split('-').map(Number), at=new Date(y,m-1,d,20,0,0); if (at>new Date()) out.push({id:5000+i, title:`Tomorrow: ${e.c}`, body:`${((MT[e.t]||[e.t])[0]||e.t)}${e.loc?' · '+e.loc:''} · open your prep checklist`, at}); }); 
  // b185: smarter nudges, each only when it's still true
  const now=new Date(), mk=(k,h,mi)=>{ const [y,m,d]=k.split('-').map(Number); return new Date(y,m-1,d,h,mi||0,0); }, add=(id,title,body,at)=>{ if (at>now) out.push({id,title,body,at}); };
  try { BILLS.filter(b=>!b.auto).forEach((b,i)=>{ const due=billNext(b.day), paid=billPaidThisCycle(b); if (paid) return; const amt=S.money.s[b.key]; add(5100+i*2,`${b.icon} ${b.name} due ${daysBetween(TODAY,due)<=1?'tomorrow':'in 2 days'}`,`${amt?money0(amt)+' · ':''}${b.who} · not on autopay`,mk(addDays(due,-2),10)); add(5101+i*2,`${b.icon} ${b.name} is due today`,`${amt?money0(amt)+' · ':''}pay ${b.who} by hand`,mk(due,9,30)); }); } catch(e){}
  try { (S.money.checks||[]).filter(c=>c.got && (c.gotOn||c.d)>=addDays(TODAY,-3)).forEach((c,i)=>{ let mv=[]; try { mv=openMoves(c); } catch(e){} if (!mv.length) return; const tax=Math.round(c.amt*.322); add(5200+i,`💵 ${money0(c.amt)} landed — split it`,`Move ${money0(tax)} to the Tax Buffer, then tick it off`,new Date(Math.max(now.getTime()+60e3, mk(TODAY,12).getTime()))); }); } catch(e){}
  if (!a11y('quiet') && !shelterOn()) try { for (let i=0;i<7;i++){ const k=addDays(TODAY,i), dw=parseD(k).getDay(); if ((dw===2||dw===5) && !(S.logs||[]).some(l=>l.kind==='post'&&l.d===k)) add(5300+i,'📱 Post day','Tuesday and Friday are post days — one clip is enough',mk(k,12)); } } catch(e){}
  if (!a11y('quiet') && !shelterOn()) try { const su=(S.gym||{}).setup||{}, n=su.days||3, wc=gWeekCount(), dow=(parseD(TODAY).getDay()+6)%7, need=n-wc, left=7-dow; if (need>0 && !(S.gym.sessions||[]).some(x=>x.d===TODAY)) add(5400,'💪 Gym today?',`${wc}/${n} this week · ${left} day${left===1?'':'s'} left`,mk(TODAY,17,30)); } catch(e){}
  if (!a11y('quiet') && !shelterOn()) try { for (let i=0;i<3;i++){ const k=addDays(TODAY,i); if (!yogaDoneOn(k)) add(5500+i,'🌙 Night stretch',`${Math.round(yogaSecs('wind')/60)} min of yoga before bed${yogaStreak()?` · keep the ${yogaStreak()}-night streak`:''}`,mk(k,21,30)); } } catch(e){}
  if (!a11y('quiet') && !shelterOn()) try { const d=S.days[TODAY]||{}, done=Object.values(d.habits||{}).filter(Boolean).length; if (done<3) add(5500,'🌙 Habits check',`${done}/${S.habits.length} done today — a quick one still counts`,mk(TODAY,20,30)); } catch(e){}
  try { const L=(S.gym||{}).live; if (L) add(5600,'💪 Workout still open',`Started ${new Date(L.t0).toLocaleTimeString('en-US',{hour:'numeric',minute:'2-digit'})} — finish or discard it`,new Date(Math.max(L.t0+2*3600e3, now.getTime()+60e3))); } catch(e){}
  if (!a11y('quiet') && !shelterOn()) try { for (const n of npcNudges()) add(n.id, n.title, n.body, n.at); } catch(e){}   // b360: the game's characters talk, two a day at most
  for (const r of out){ const id=r.id; r.go = id>=5700?'city':id<5100?'model':id<5200?'money/bills':id<5300?'money/waterfall':id<5400?'content':id<5500?'gym':id<5600?'today':'gym'; r.act = id>=5300&&id<5400?'post':id>=5500&&id<5600?'today':''; }
  return out; };
// actions pressed on a notification (Done / Snooze / Log it) arrive here from the phone
window.tegaNotifAction = function(action, extra){ try { extra=extra||{};
  if (action==='log' && extra.act==='post'){ go('content'); setTimeout(()=>openLog('post'),300); return; }
  if (action==='done' && extra.dl){ const x=(S.dl||[]).find(x=>x.id===extra.dl); if (x&&!x.done){ x.done=TODAY; commit({skipXp:true}); } return; }
  if (action==='done' && extra.bill){ go('money'); moneyTab='bills'; render(); return; }
  if (extra.go){ const [v,t]=String(extra.go).split('/'); if (v==='money'&&t) moneyTab=t; if (v==='gym'&&t) gTab=t; go(v); } } catch(e){} };

/* ---------- 7. Receipt scanner (Money) ---------- */
let rcDraft=null;
function receiptOpen(){ rcDraft=null; gSheet(`<span class="tag">🧾 Receipt</span><h2 class="g-sh-t">Snap a receipt</h2><div class="help keep">${isNative()?'Tega reads the amount, store and date for you.':'Add the photo, then fill in the amount.'} It’s filed as a write-off.</div>
  <label class="btn" style="justify-content:center;margin-top:8px">📷 Take or choose photo<input type="file" accept="image/*" capture="environment" hidden onchange="receiptFile(this)"></label>
  <button class="btn ghost" style="justify-content:center" onclick="rcDraft={d:TODAY,cat:'datum'};receiptForm()">Type it in instead</button>`); }
function rcShrink(file){ return new Promise((res,rej)=>{ const im=new Image(), url=URL.createObjectURL(file); im.onload=()=>{ const s=Math.min(1,1400/Math.max(im.width,im.height)), c=document.createElement('canvas'); c.width=Math.round(im.width*s); c.height=Math.round(im.height*s); c.getContext('2d').drawImage(im,0,0,c.width,c.height); URL.revokeObjectURL(url); c.toBlob(b=>res({blob:b, data:c.toDataURL('image/jpeg',.82).split(',')[1]}),'image/jpeg',.82); }; im.onerror=rej; im.src=url; }); }
async function receiptFile(input){ const f=input.files&&input.files[0]; input.value=''; if(!f) return; gSheet(`<h2 class="g-sh-t">Reading receipt…</h2><div class="co-m a co-typing"><i></i><i></i><i></i></div>`);
  rcDraft={d:TODAY, cat:'other'};
  try { const sh=await rcShrink(f);
    if (benchAssets){ try { const r=await benchAssets.upload(sh.blob,{type:'image/jpeg'}); rcDraft.img=r.id; } catch(e){} }
    if (sampleLib && sampleLib.vision){ const cats=Object.keys(DCATS).join(', ');
      const r=await sampleLib.vision(`Read this receipt. Return JSON {"vendor": string, "date": "YYYY-MM-DD" or null, "total": number (final amount paid), "category": one of [${cats}] — use "datum" for jewelry/dental/casting/wax/tools/supplies, "ride" for Uber/Lyft, "lodging" for hotels, "eats" for food delivery in NY, else "other", "business": true if it's plausibly a work expense for a model or a grillz maker}. Today is ${TODAY}.`, {media_type:'image/jpeg', data:sh.data});
      const j=r||{}; Object.assign(rcDraft, {desc:j.vendor||'', amt:+j.total||'', d:/^\d{4}-\d{2}-\d{2}$/.test(j.date||'')?j.date:TODAY, cat:DCATS[j.category]?j.category:'other', biz:j.business!==false}); } }
  catch(e){ toast('Couldn’t read it — fill it in'); }
  receiptForm(); }
function receiptForm(){ const R=rcDraft||{d:TODAY,cat:'other'};
  gSheet(`<span class="tag">🧾 Receipt</span><h2 class="g-sh-t">Check it</h2>${R.img?`<div class="rc-img" style="background-image:url('${BLOBURL}${R.img}')"></div>`:''}
    <div class="o-grid"><label class="wide">Store / what<input class="inp" id="rc-desc" value="${esc(R.desc||'')}" placeholder="Rio Grande jewelry supply"></label><label>Amount $<input class="inp" id="rc-amt" inputmode="decimal" value="${R.amt||''}"></label><label>Date<input class="inp" id="rc-d" type="date" value="${R.d||TODAY}"></label>
    <label class="wide">Category<select class="inp" id="rc-cat">${Object.entries(DCATS).map(([k,l])=>`<option value="${k}" ${R.cat===k?'selected':''}>${l}</option>`).join('')}</select></label></div>
    <button class="btn" style="margin-top:10px;width:100%;justify-content:center" onclick="receiptSave()">Save write-off</button>`); }
function receiptSave(){ const desc=document.getElementById('rc-desc').value.trim(), amt=+document.getElementById('rc-amt').value||0, d=document.getElementById('rc-d').value||TODAY, cat=document.getElementById('rc-cat').value;
  if (!amt) return toast('Add the amount'); S.money.budget.deductibles.push({id:uid(), txn:null, d, desc:desc||'Receipt', amt, acct:'receipt', cat, ok:true, note:'scanned', img:(rcDraft||{}).img}); rcDraft=null; gSheetClose(); commit(); toast(`🧾 ${money0(amt)} filed as a write-off`); }

/* ---------- 8. Sleep & energy insights (Me → Progress) ---------- */
function sleepCard(){ const days=[...Array(14)].map((_,i)=>addDays(TODAY,-13+i)), ck=k=>S.days[k]&&S.days[k].checkin;
  const any=days.some(k=>ck(k)&&ck(k).sleep!=null); const all=Object.keys(S.days).filter(k=>ck(k)&&ck(k).sleep!=null);
  const t3=k=>S.days[k].top3.filter(t=>t.done).length, gym=k=>S.days[k].habits&&S.days[k].habits.gym?1:0, avg=a=>a.length?a.reduce((x,y)=>x+y,0)/a.length:0;
  const good=all.filter(k=>ck(k).sleep>=3), bad=all.filter(k=>ck(k).sleep<=1); let tip='';
  if (good.length>=3&&bad.length>=3){ const a=avg(good.map(t3)), b=avg(bad.map(t3)), ga=avg(good.map(gym)), gb=avg(bad.map(gym)); tip=`After 7h+ sleep you finish <b>${a.toFixed(1)}</b> of your Top 3 vs <b>${b.toFixed(1)}</b> on short nights${ga>gb+.15?`, and you hit the gym ${Math.round((ga-gb)*100)}% more often`:''}.`; }
  return `<div class="card sec"><div class="hdr"><h2>Sleep & energy</h2><span class="sub">last 14 days</span></div>
    ${any?`<div class="sl-bars">${days.map(k=>{ const c=ck(k); return `<div title="${nice(k)}"><i class="e" style="height:${c?(c.feel+1)*18:0}%"></i><i class="s" style="height:${c&&c.sleep!=null?(c.sleep+1)*18:0}%"></i><small>${parseD(k).toLocaleDateString('en-US',{weekday:'narrow'})}</small></div>`; }).join('')}</div><div class="g-legend"><span style="--c:var(--accent2)">Energy</span><span style="--c:var(--accent)">Sleep</span></div>`:''}
    <div class="help keep note" style="margin-top:8px">${tip||'Log sleep in your morning check-in. After a week or two this shows how sleep changes your days.'}</div></div>`; }

/* ---------- 9. Accountability buddy (Me → Settings) ---------- */
function B_(){ return (S.buddy ||= {name:'', phone:''}); }
function buddyCard(){ const B=B_(); return `<details class="card sec addf-card" ${B.name&&!dFold.buddy?'':dFold.buddy?'open':''} ontoggle="dFold.buddy=this.open"><summary>🤝 ${B.name?esc(B.name.split(' ')[0]):'Accountability buddy'}<span class="sub">${B.name?(B.sent===THIS_WEEK?'card sent ✓':'send this week’s card'):'＋'}</span></summary>
  <div class="o-grid"><label>Name<input class="inp" value="${esc(B.name)}" placeholder="Name" onchange="B_().name=this.value.trim();commit({skipXp:true})"></label><label>Phone<input class="inp" inputmode="tel" value="${esc(B.phone)}" placeholder="for texting" onchange="B_().phone=this.value.trim();commit({skipXp:true})"></label></div>
  <button class="btn ghost sm" style="margin-top:10px" onclick="buddySend()" ${B.name?'':'disabled'}>Send this week’s card</button></details>`; }
function buddyText(){ const B=B_(), d=wkData(THIS_WEEK); return `${B.name?B.name.split(' ')[0]+', ':''}my week: showed up ${d.active}/${d.n} days, ${d.gym} gym, ${d.posts} posts, ${d.mDays} days on set. Hold me to it 👊`; }
function buddySend(){ const B=B_(), t=buddyText(), ph=String(B.phone||'').replace(/[^\d+]/g,''); B.sent=THIS_WEEK; commit({skipXp:true});
  try { srSaveCard(THIS_WEEK); } catch(e){}
  gSheet(`<span class="tag">Send to ${esc(B.name)}</span><textarea class="inp" id="bd-msg" style="min-height:110px">${esc(t)}</textarea><div class="row" style="gap:8px;margin-top:8px">${ph?`<a class="btn" href="sms:${ph}&body=${encodeURIComponent(t)}">Text ${esc(B.name.split(' ')[0])}</a>`:''}<button class="btn ghost" onclick="try{navigator.clipboard.writeText(document.getElementById('bd-msg').value).then(()=>toast('Copied'),()=>{})}catch(e){}">Copy</button></div><div class="help keep">Your week card is saved too — attach it to the text.</div>`); }

/* ---------- native-only helpers ---------- */
async function cstLocate(){ if (!window.native || !window.native.locate) return toast('Location works in the app'); try { const p=await window.native.locate(); const C=cstCRM(); C.where=p; commit({skipXp:true}); toast('📍 Using your location'); } catch(e){ toast('Couldn’t get your location'); } }


/* ---------- posted list (Content → Plan): small fold, tap a row to edit ---------- */
let pdOpen=false;
const PICON={TikTok:'🎵',Instagram:'📷','Instagram collab':'🤝',YouTube:'▶️',Other:'📱'};
function postedCard(){ const L=(S.logs||[]).filter(l=>l.kind==='post').sort((a,b)=>b.d.localeCompare(a.d)), mo=L.filter(l=>l.d.slice(0,7)===TODAY.slice(0,7)).length, show=L.slice(0,12);
  const k=n=>n>=1000?(Math.round(n/100)/10)+'k':String(n);
  return `<details class="card sec fold pd" ${pdOpen?'open':''} ontoggle="pdOpen=this.open"><summary><span>Posted</span><span class="sub">${mo} this month ›</span></summary>
    ${show.length?`<div class="pd-list">${show.map(l=>`<button class="pd-row" onclick="postEdit('${l.id}')"><span>${PICON[l.a]||'📱'}</span><b>${nice(l.d)}</b><small>${esc(l.a)}${l.auto?' · auto':''}</small><em>${l.views?`👁 ${k(l.views)} `:''}${l.likes?`♥ ${k(l.likes)}`:''}</em></button>`).join('')}</div>${L.length>12?`<div class="sub" style="font-size:13px;margin-top:6px">Showing the latest 12 of ${L.length}</div>`:''}`:`<div class="help keep note">Nothing logged yet.</div>`}</details>`; }
function postEdit(id){ const l=(S.logs||[]).find(x=>x.id===id); if(!l) return; const opts=LOGK.post.opts.includes(l.a)?LOGK.post.opts:[l.a,...LOGK.post.opts];
  gSheet(`<h2 class="g-sh-t">${PICON[l.a]||'📱'} Post</h2><div class="stack" style="gap:8px">
    <div class="row" style="gap:8px;flex-wrap:nowrap"><select id="pe-a" class="inp" style="flex:1;min-width:0">${opts.map(o=>`<option ${o===l.a?'selected':''}>${esc(o)}</option>`).join('')}</select><input id="pe-d" class="inp" type="date" style="flex:1;min-width:0" value="${l.d}" max="${TODAY}"></div>
    <select id="pe-p" class="inp" style="width:100%">${PILLARS.map(([k,l,ic])=>`<option value="${k}" ${k===(l.pillar||pillarOf(l.a||''))?'selected':''}>${ic} ${l}</option>`).join('')}</select>
    <input id="pe-b" class="inp" placeholder="Link" inputmode="url" value="${esc(l.b||'')}">
    <div class="row" style="gap:8px;flex-wrap:nowrap"><input id="pe-v" class="inp" style="flex:1;min-width:0" type="number" inputmode="numeric" placeholder="Views" value="${l.views||''}"><input id="pe-l" class="inp" style="flex:1;min-width:0" type="number" inputmode="numeric" placeholder="Likes" value="${l.likes||''}"></div>
    <div class="row" style="gap:8px">${safeUrl(l.b)?`<a class="btn ghost sm" href="${esc(safeUrl(l.b))}" target="_blank" rel="noopener">Open</a>`:''}<button class="btn ghost sm danger" id="pe-del" onclick="postDel('${id}')">Delete</button><span style="flex:1"></span><button class="btn sm" onclick="postSave('${id}')">Save</button></div></div>`); }
function postSave(id){ const l=(S.logs||[]).find(x=>x.id===id); if(!l) return; const v=x=>document.getElementById(x).value.trim(), oldLink=l.b;
  l.a=v('pe-a')||l.a; l.pillar=v('pe-p')||l.pillar; const d=v('pe-d'); if(d) l.d=d>TODAY?TODAY:d; l.b=v('pe-b'); l.views=+v('pe-v')||0; l.likes=+v('pe-l')||0; delete l.auto;
  if (l.a==='Instagram collab' && S.ig){ const P=(S.ig.posts||[]).find(p=>p.collab&&(p.link===oldLink.split('?')[0]||p.link===l.b.split('?')[0])); if(P){ P.ts=l.d; P.views=l.views; P.likes=l.likes; if(safeUrl(l.b)) P.link=l.b.split('?')[0]; } }
  gSheetClose(); commit({skipXp:true}); toast('Saved'); }
let peArmed=0;
function postDel(id){ const b=document.getElementById('pe-del'); if(Date.now()-peArmed>3000){ peArmed=Date.now(); if(b) b.textContent='Tap again to delete'; return; }
  const l=(S.logs||[]).find(x=>x.id===id); S.logs=(S.logs||[]).filter(x=>x.id!==id);
  if (l && l.a==='Instagram collab' && S.ig) S.ig.posts=(S.ig.posts||[]).filter(p=>!(p.collab&&p.ts===l.d&&(!l.b||p.link===l.b.split('?')[0])));
  gSheetClose(); commit({skipXp:true}); toast('Post removed'); }


/* b389: Easier to use — five one-tap switches, kept on this phone. Bigger text uses the app's text size; quiet mode mutes sounds, vibration and the game's nudges (bills and bookings still remind you). */
const A11Y=[['big','Bigger text','Messages and labels one size up'],['hc','High contrast','Brighter text, stronger borders'],['cb','Colour-blind rarities','Shapes on card frames: ● common ▲ rare ◆ epic ★ legend'],['rm','Reduce motion','Stops the animations (also follows your iPhone)'],['quiet','Quiet mode','No sounds, no vibration, no game nudges']];
function a11y(k){ try { return localStorage.getItem('tega-a11y-'+k)==='1'; } catch(e){ return false; } }
function a11yApply(){ const h=document.documentElement; for (const [k] of A11Y) h.classList.toggle('a11y-'+k, a11y(k)); }
function a11ySet(k){ const on=!a11y(k); try { localStorage.setItem('tega-a11y-'+k, on?'1':'0'); } catch(e){}
  if (k==='big'){ try { localStorage.setItem('tega-zoom', on?'1.1':'1'); } catch(e){} try { zoomApply(); } catch(e){} }
  a11yApply(); try { if (window.TegaNative && k==='quiet') { const A=a11y('quiet'); window.tegaQuiet=A; } } catch(e){} render(); }
function a11yCard(){ return `<div class="card sec a11y-card"><div class="hdr"><h2>Easier to use</h2></div><div class="a11y-l">${A11Y.map(([k,t,d])=>`<button class="a11y-r ${a11y(k)?'on':''}" onclick="a11ySet('${k}')" role="switch" aria-checked="${a11y(k)}"><span><b>${t}</b><small>${d}</small></span><i><u></u></i></button>`).join('')}</div></div>`; }
(()=>{ try { a11yApply(); const v=navigator.vibrate?.bind(navigator); if (v) navigator.vibrate=(...x)=>a11y('quiet')?false:v(...x); } catch(e){} })();
