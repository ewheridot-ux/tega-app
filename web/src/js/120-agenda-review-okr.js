/* ===================== home agenda: everything scheduled, one calendar ===================== */
let hDay=null;
function agendaFor(from, to){
  const out=[];
  try { for (const e of mAll()) { if (['cancelled','released','declined','nobook'].includes(e.s)) continue; for (const k of e.d) if (k>=from && k<=to) out.push({d:k, c:(MT[e.t]||['','#94a3b8'])[1], tag:(MT[e.t]||[e.t])[0], text:e.c+(e.t==='selftape'&&e.s==='sent'?' · sent ✓':e.tm&&e.d.length===1?' · '+e.tm:'')+(mTestCost(e)?' · you pay '+money0(mTestCost(e)):''), go:`mSheet('${e.id}')`}); } } catch(err){}
  try { for (const x of dlAll()) if (!x.done && x.d>=from && x.d<=to) out.push({d:x.d, c:x.src==='check'?'#22c55e':'#f97316', tag:x.src==='check'?'Pay':'Due', text:x.text, own:x.src==='own'?x.id:'', go:x.src==='own'?`dlSheetOpen('${x.id}')`:(x.go||"dlSheetOpen()")}); } catch(err){}
  try { for (const b of BILLS){ let k=billNext(b.day, from); while (k<=to){ const paid = k.slice(0,7)===TODAY.slice(0,7) && billPaidThisCycle(b); if (!out.some(y=>y.d===k&&y.tag==='Due'&&y.text.toLowerCase().includes(b.who.split(' ')[0].toLowerCase()))) out.push({d:k, c:'#ef4444', tag:'Bill', text:`${b.name} $${(+S.money.s[b.key]||0).toLocaleString('en-US',{maximumFractionDigits:0})}${b.auto?' · autopay':''}${paid?' · ✓ paid':''}`, go:"moneyTab='bills';go('money')"}); k=billNext(b.day, addDays(k,1)); } } } catch(err){}
  try { for (const e of (S.events||[])) if (e.d>=from && e.d<=to) out.push({d:e.d, c:'#c084fc', tag:'Appt', text:e.t+(e.tm?' · '+e.tm:'')+(e.where?' · '+e.where:''), own:'', go:`rdEvent('${e.id}')`}); } catch(err){}
  try { const seen=new Set(out.map(o=>o.d+'|'+o.text.toLowerCase().slice(0,12))); for (const e of (S.ical||[])) if (e.d>=from && e.d<=to && !out.some(o=>o.d===e.d && (o.text.toLowerCase().includes(e.t.toLowerCase().slice(0,10))||e.t.toLowerCase().includes(o.text.toLowerCase().slice(0,10))))) out.push({d:e.d, c:'#8fb8ff', tag:'Cal', text:e.t+(e.tm?' · '+e.tm:''), go:''}); } catch(err){}
  const rank={Job:0,Fitting:0,Option:1,Casting:2,'Self-tape':2,Test:3,Digitals:3,Appt:4,Due:4,Pay:5,Bill:6,Cal:7};
  return out.sort((a,b)=>a.d.localeCompare(b.d)||(rank[a.tag]??9)-(rank[b.tag]??9));
}
function homeAgenda(){
  const start=addDays(TODAY,-1), end=addDays(TODAY,30), all=agendaFor(start,end), sel=hDay||TODAY;
  const cells=[...Array(32)].map((_,i)=>addDays(start,i)), on=k=>all.filter(x=>x.d===k);
  const row=x=>x.own?`<div class="ag-r ag-dl"><button class="krbox" onclick="dlToggle('${x.own}')" aria-label="Mark done"></button><span class="mm-b" style="--c:${x.c}">${x.tag}</span><button class="ag-t" onclick="${x.go}">${esc(x.text)}</button><i>›</i></div>`:`<button class="ag-r" onclick="${x.go}"><span class="mm-b" style="--c:${x.c}">${x.tag}</span><span class="ag-t">${esc(x.text)}</span><i>›</i></button>`;
  const next=all.filter(x=>x.d>sel).slice(0,3);
  return `<div class="card sec mm-cal"><div class="row between" style="padding:0 16px 8px"><span class="tag">Calendar</span><span class="row" style="gap:8px;flex-wrap:nowrap;align-items:center"><span class="sub" style="font-size:13px">${all.filter(x=>x.d>=TODAY&&x.d<=addDays(TODAY,6)).length} this week</span><button class="btn ghost sm" onclick="dlSheetOpen()" aria-label="All deadlines">Deadlines${dlLateCount()?` · <b style="color:var(--bad)">${dlLateCount()}</b>`:''}</button><button class="iconbtn" onclick="dlAddOpen()" aria-label="Add a deadline">＋</button></span></div>${agOverdue()}
    <div class="mm-strip">${cells.map(k=>{ const ev=on(k), d=parseD(k); return `<button class="${k===sel?'on':''} ${k===TODAY?'today':''} ${d.getDate()===1?'m1':''}" onclick="hDay='${k}';render()"><small>${d.getDate()===1?d.toLocaleDateString('en-US',{month:'short'}):'SMTWTFS'[d.getDay()]}</small><b class="num">${d.getDate()}</b><span>${[...new Set(ev.map(e=>e.c))].slice(0,3).map(c=>`<i style="background:${c}"></i>`).join('')}</span></button>`; }).join('')}</div>
    <div class="mm-day"><div class="tag">${sel===TODAY?'Today':niceLong(sel)}</div>${on(sel).length?on(sel).map(row).join(''):'<div class="sub" style="padding:4px 4px 8px">Free day — nothing booked.</div>'}
      ${next.length?`<div class="tag" style="margin-top:6px">Next up</div>${next.map(x=>`<button class="ag-r" onclick="${x.go}"><span class="ag-d num">${nice(x.d)}</span><span class="mm-b" style="--c:${x.c}">${x.tag}</span><span class="ag-t">${esc(x.text)}</span></button>`).join('')}`:''}</div></div>`;
}


/* ===================== Sunday Review: recap → scorecard → reflect → clean up → (month) → plan → card ===================== */
let srStep=0, srStory=0;
function wkData(w){
  const r=weekRecap(w), days=weekDays(w), inW=k=>days.includes(k);
  const E=(()=>{ try { return mAll(); } catch(e){ return []; } })(), live=e=>!['cancelled','released','declined','nobook'].includes(e.s);
  const mJobs=E.filter(e=>e.t==='job'&&live(e)&&e.d.some(inW)), mDays=fact('setdays',days[0],days[6]);
  const mCast=E.filter(e=>['casting','selftape','test','fitting','digitals'].includes(e.t)&&e.d.some(inW)).length, mOpt=E.filter(e=>e.t==='option'&&e.d.some(inW)).length;
  const mBooked=fact('booked',days[0],days[6]);
  const T=S.money.budget?.txns||[], spent=fact('spent',days[0],days[6]), budget=S.money.s.flexPerCheck/2;
  const billsPaid=T.filter(t=>inW(t.d)&&t.cat==='fixed'&&t.amt<0).reduce((a,t)=>a-t.amt,0);
  const hd=id=>days.filter(k=>S.days[k]?.habits?.[id]).length;
  const fol=src=>{ const h=(src&&src.hist)||{}, ks=Object.keys(h).filter(inW).sort(); return ks.length>1 ? h[ks[ks.length-1]]-h[ks[0]] : null; };
  const relDone=days.reduce((a,k)=>a+(S.days[k]?.top3||[]).filter(t=>t.done&&t.track==='relationships').length,0);
  const feels=days.map(k=>S.days[k]?.checkin?.feel).filter(v=>v!==undefined);
  return {...r, mJobs:mJobs.length, mDays, mCast, mOpt, mBooked, spent, budget, billsPaid, gym:hd('gym'), journal:hd('journal'), read:hd('read'), datumDays:hd('datum'), igD:fol(S.ig), tkD:fol(S.tk), checkins:feels.length, relDone, wins:S.wins.filter(x=>inW(x.d)).length};
}
const SRV_G={ok:1,warn:.5,bad:0};
function srGrades(w){
  const d=wkData(w), sug=trackSuggest(w), g={};
  const lv=(x,a,b)=>x>=a?'ok':x>=b?'warn':'bad';
  g.modeling = d.mJobs||d.mCast||d.out ? 'ok' : d.mOpt ? 'warn' : (sug.modeling?.v||'warn');
  g.grillz = d.bench>=60||d.datumDays>=2 ? 'ok' : d.bench>0||d.datumDays ? 'warn' : 'bad';
  g.content = lv(d.posts,2,1);
  g.cad = d.props ? lv(d.props,3,1) : (sug.cad?.v||'bad');
  g.financial = d.spent<=d.budget ? 'ok' : d.spent<=d.budget*2 ? 'warn' : 'bad';
  g.personal = lv(d.journal+d.read,4,1);
  g.relationships = lv(d.relDone,2,1);
  g.fitness = lv(d.gym,3,1);
  g.learning = sug.learning?.v || lv(d.read,3,1);
  return g;
}
function srScore(w){ const rv=week(w).review||{}, auto=srGrades(w), d=wkData(w);
  const tr=TRACKS.map(t=>SRV_G[(rv.tracks||{})[t.key]||auto[t.key]]??.5), tAvg=tr.reduce((a,b)=>a+b,0)/tr.length;
  const s=tAvg*.5 + (d.n?d.active/d.n:0)*.3 + (d.t3w?d.t3d/d.t3w:0)*.2;
  const L=s>=.8?'A':s>=.65?'B':s>=.5?'C':s>=.33?'D':'F'; return {s, L, bonus:{A:50,B:30,C:15}[L]||0}; }
const GCOL={A:'#22c55e',B:'#84cc16',C:'#f5a524',D:'#f97316',F:'#ef4444'};
function srArrow(a,b,good=1){ if (b===undefined||b===null||a===b) return ''; const up=a>b, ok=good?up:!up; return `<span class="sr-ar" style="color:${ok?'var(--good)':'var(--bad)'}">${up?'▲':'▼'} ${Math.abs(Math.round((a-b)*10)/10)}</span>`; }
function srStories(w){
  const d=wkData(w), p=wkData(weekShift(w,-1)), hrs=m=>m>=60?(Math.round(m/6)/10)+'h':m+'m';
  const st=(ic,title,big,sub,rows,bg)=>`<div class="sr-story" style="--sbg:${bg}"><div class="sr-sh"><span>${ic}</span>${title}</div><div class="sr-big num">${big}</div><div class="sr-sub">${sub}</div><div class="sr-rows">${rows.map(([l,v,a])=>`<div><span>${l}</span><b class="num">${v}</b>${a||''}</div>`).join('')}</div></div>`;
  return [
    st('🗓️','The week',`${d.active}<small>/${d.n}</small>`,'days you showed up',[['Top 3 done',`${d.t3d}/${d.t3w}`,srArrow(d.t3d,p.t3d)],['Habit ticks',d.habDone,srArrow(d.habDone,p.habDone)],['Wins logged',d.wins,srArrow(d.wins,p.wins)],['Quests cleared',d.quests,srArrow(d.quests,p.quests)]],'#2a1b5c'),
    st('📸','Modeling',`${d.mDays}<small> day${d.mDays===1?'':'s'}</small>`,'on set',[['Castings & tests',d.mCast,srArrow(d.mCast,p.mCast)],['Options',d.mOpt,''],['Booked',money0(d.mBooked),srArrow(d.mBooked,p.mBooked)],['Outreach',d.out,srArrow(d.out,p.out)]],'#3b2410'),
    st('💵','Money',money0(d.spent),`spent of ${money0(d.budget)} budget`,[['vs last week',money0(p.spent),srArrow(d.spent,p.spent,0)],['Bills paid',money0(d.billsPaid),''],['Checks landed',money0(d.landed),srArrow(d.landed,p.landed)]],'#0f3324'),
    st('◆','Datum',d.bench?hrs(d.bench):`${d.datumDays}<small> days</small>`,d.bench?'at the bench':'Datum sessions',[['Session days',d.datumDays,srArrow(d.datumDays,p.datumDays)],['Bench time',hrs(d.bench),srArrow(d.bench,p.bench)]],'#3a2a06'),
    st('📱','Content',`${d.posts}<small>/2</small>`,'posts',[['Instagram',d.igD===null?'—':(d.igD>=0?'+':'')+d.igD,''],['TikTok',d.tkD===null?'—':(d.tkD>=0?'+':'')+d.tkD,''],['Proposals',d.props,srArrow(d.props,p.props)]],'#36102c'),
    st('💪','Body & mind',`${d.gym}<small>/3</small>`,'gym days',[['Journal',d.journal,srArrow(d.journal,p.journal)],['Read',d.read,srArrow(d.read,p.read)],['Check-ins',d.checkins,srArrow(d.checkins,p.checkins)]],'#0d2a3a')
  ];
}
function srMonthly(R){ const sun=addDays(weekMonday(R),6), nxt=addDays(sun,7); return sun.slice(0,7)!==nxt.slice(0,7); }
function srPlan(P){
  const days=weekDays(P), items=agendaFor(days[0],days[6]), away=new Set(), byDay={};
  for (const x of items){ (byDay[x.d] ||= []).push(x); if (['Job','Fitting','Casting','Test'].includes(x.tag)) away.add(x.d); }
  const free=days.filter(k=>!away.has(k)), bench=free.find(k=>{ const g=parseD(k).getDay(); return g>=1&&g<=5; })||free[0];
  const bills=items.filter(x=>x.tag==='Bill'), checks=items.filter(x=>x.tag==='Pay'), dues=items.filter(x=>x.tag==='Due');
  const sug=[]; const r=weekRecap(weekShift(P,-1));
  if (dues[0]) sug.push(dues[0].text.replace(/\s*\(.*\)$/,''));
  if (bench) sug.push(`Bench day ${parseD(bench).toLocaleDateString('en-US',{weekday:'long'})}`);
  sug.push(r.focus);
  if (away.size) sug.push(`Datum road sessions on ${[...away].map(k=>parseD(k).toLocaleDateString('en-US',{weekday:'short'})).join(', ')}`);
  return {days, byDay, away, bench, bills, checks, dues, sug:[...new Set(sug)].slice(0,4)};
}
function openReview(w){ rsW=w||resetWeek(); srStep=0; srStory=0; rsCarry={}; rsKill={}; rsPush={}; rsQuest={}; for (const i of rsLeft(rsW).ex) rsCarry[i.id]=true; cerOpen(rsW); }   /* b381: the review is its own ceremony now */
function closeReview(){ const m=document.getElementById('srv'); if (m) m.remove(); }
function srSet(f,v){ ensureWeek(rsW).review[f]=typeof v==='string'?v.trim():v; commit({skipXp:true}); }
function srTrack(k,v){ const wk=ensureWeek(rsW); wk.review.tracks ||= {}; wk.review.tracks[k]=v; commit({skipXp:true}); renderReview(); }
function srAddInit(text){ const nw=ensureWeek(weekShift(rsW,1)); if (!nw.extra.some(x=>x.text===text)) nw.extra.push({id:uid(),track:/datum|bench/i.test(text)?'grillz':'personal',text}); commit({skipXp:true}); toast('Added to next week'); renderReview(); }
function renderReview(){
  let m=document.getElementById('srv'); if(!m){ m=document.createElement('div'); m.id='srv'; document.body.appendChild(m); }
  const R=rsW, P=weekShift(R,1), wk=ensureWeek(R), rv=wk.review, L=rsLeft(R), auto=srGrades(R), sc=srScore(R), monthly=srMonthly(R);
  const tog=(on,label,side,act)=>`<div class="check ${on?'on':''}" onclick="${act};renderReview()" role="button"><div class="box">${on?'✓':''}</div><div class="txt" style="text-decoration:none;color:var(--fg)">${label}</div><div class="side">${side}</div></div>`;
  const steps=[];
  const stories=srStories(R);
  steps.push(['Recap',`<div class="sr-reel" id="srReel" onscroll="srStory=Math.round(this.scrollLeft/this.clientWidth);document.querySelectorAll('.sr-dots i').forEach((d,i)=>d.classList.toggle('on',i===srStory))">${stories.join('')}</div><div class="sr-dots">${stories.map((_,i)=>`<i class="${i===srStory?'on':''}"></i>`).join('')}</div><div class="sub" style="text-align:center;font-size:13px">swipe · ▲▼ vs last week</div>`]);
  steps.push(['Scorecard',`${srVerdict(R)}<div class="sr-grade" style="--g:${GCOL[sc.L]}"><b>${sc.L}</b><span>week grade<br><small>+${50+sc.bonus} XP when you lock it</small></span></div>
    <div class="stack" style="gap:6px">${TRACKS.map(t=>{ const cur=(rv.tracks||{})[t.key]||auto[t.key], mine=!!(rv.tracks||{})[t.key]; return `<div class="sr-tr"><span>${t.icon} ${t.name}${mine?'':' <small>auto</small>'}</span><div class="sel">${[['ok','🟢'],['warn','🟡'],['bad','🔴']].map(([v,ic])=>`<button class="${cur===v?'on':''}" onclick="srTrack('${t.key}','${v}')">${ic}</button>`).join('')}</div></div>`; }).join('')}</div>
    <div class="row" style="gap:6px;margin-top:12px"><span class="chip">🔁 review streak ${weekStreak(reviewDone)}w</span><span class="chip">💪 gym ${streaks().gym}w</span><span class="chip">📱 posting ${streaks().post}w</span></div>`]);
  steps.push(['Reflect',[['best','best moment of the week? small counts.',("the "+ME.clientS+" shoot · finally cleaned the bench")],['blocker','what got in the way? be honest. i remember.','travel ate my mornings'],['stop','what are we not doing again?','booking flights the night before']].map(([k,q,ph])=>`<div class="sr-q"><div class="quip say">${q}</div><textarea class="inp" rows="2" placeholder="${ph}" onchange="srSet('${k}',this.value)">${esc(rv[k]||'')}</textarea></div>`).join('')]);
  const nothing=!L.ex.length&&!L.stale.length&&!L.late.length&&!L.t3.length;
  steps.push(['Clean up',`${nothing?'<div class="empty">🤨 Nothing left over</div>':''}
     ${L.ex.length?`<div class="tag" style="margin-bottom:6px">Unfinished</div><div class="stack" style="margin-bottom:14px">${L.ex.map(i=>tog(rsCarry[i.id],esc(i.text),rsCarry[i.id]?'carry':'drop',`rsCarry['${i.id}']=!rsCarry['${i.id}']`)).join('')}</div>`:''}
     ${L.t3.length?`<div class="tag" style="margin-bottom:6px">Never done</div><div class="stack" style="margin-bottom:14px">${L.t3.map((t,i)=>tog(rsQuest[i],esc(t.text.trim()),rsQuest[i]?'→ quest':'let go',`rsQuest[${i}]=!rsQuest[${i}]`)).join('')}</div>`:''}
     ${L.late.length?`<div class="tag" style="margin-bottom:6px">Overdue · push a week?</div><div class="stack" style="margin-bottom:14px">${L.late.map(x=>tog(rsPush[x.id],esc(x.text),rsPush[x.id]?`→ ${nice(addDays(TODAY,7))}`:`${daysBetween(x.d,TODAY)}d late`,`rsPush['${x.id}']=!rsPush['${x.id}']`)).join('')}</div>`:''}
     ${L.stale.length?`<div class="tag" style="margin-bottom:6px">Old quests · delete?</div><div class="stack">${L.stale.map(q=>tog(rsKill[q.id],esc(q.text),rsKill[q.id]?'delete':'keep',`rsKill['${q.id}']=!rsKill['${q.id}']`)).join('')}</div>`:''}`]);
  if (monthly){ const Q=S.quarters[THIS_Q], [qs,qe]=qRange(THIS_Q), el=clamp(daysBetween(qs,TODAY)/Math.max(1,daysBetween(qs,qe)),0,1);
    steps.push(['Month check',`<div class="sub" style="margin-bottom:10px">Last week of the month — quick look at the season. ${Math.round(el*100)}% of ${THIS_Q} is gone.</div>${Q?Q.objectives.map(o=>{ const p=objPct(o), behind=p<el-.15; return `<div class="sr-okr"><div class="row between"><span>${esc(o.title)}</span><b class="num" style="color:${behind?'var(--bad)':'var(--fg)'}">${Math.round(p*100)}%</b></div>${bar(p, behind?'var(--bad)':'var(--good)')}</div>`; }).join(''):'<div class="empty">No goals this season.</div>'}<button class="btn ghost sm" style="margin-top:10px" onclick="closeReview();go('quarter')">Open season goals</button>`]); }
  const pl=srPlan(P);
  steps.push(['Build next week',`${srBuild(R,P)}<div class="tag sr-sub2">NEXT WEEK AT A GLANCE</div><div class="sr-week">${pl.days.map(k=>{ const it=pl.byDay[k]||[], aw=pl.away.has(k), b=k===pl.bench; return `<div class="sr-day ${aw?'away':''} ${b?'bench':''}"><small>${parseD(k).toLocaleDateString('en-US',{weekday:'short'})}</small><b class="num">${+k.slice(8)}</b><span>${aw?'✈️':b?'◆':''}</span>${it.slice(0,3).map(x=>`<i style="background:${x.c}" title="${esc(x.text)}"></i>`).join('')}</div>`; }).join('')}</div>
    <div class="stack" style="gap:4px;font-size:13px;margin:10px 0">${[...pl.dues,...pl.checks,...pl.bills].slice(0,6).map(x=>`<div class="row between" style="flex-wrap:nowrap;gap:8px"><span style="min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap"><span class="mm-b" style="--c:${x.c}">${x.tag}</span> ${esc(x.text)}</span><span class="sub">${nice(x.d)}</span></div>`).join('')||'<div class="sub">Nothing due next week.</div>'}</div>
    ${pl.away.size?`<div class="sr-tip">✈️ Away ${pl.away.size} day${pl.away.size===1?'':'s'} → Datum road sessions (design, wax, outreach, admin) count those days.${pl.bench?` ◆ ${parseD(pl.bench).toLocaleDateString('en-US',{weekday:'long'})} is your bench day.`:''}</div>`:''}
    <div class="tag" style="margin:12px 0 6px">Next week's one thing</div>
    <input class="inp" style="width:100%;box-sizing:border-box" placeholder="if you could only do one" value="${esc(rv.oneThing||'')}" onchange="srSet('oneThing',this.value)">
    <div class="stack" style="gap:6px;margin-top:8px">${pl.sug.map(s=>`<div class="sr-sug"><button onclick="srSet('oneThing',${JSON.stringify(s).replace(/"/g,'&quot;')});renderReview()">${rv.oneThing===s?'✓ ':''}${esc(s)}</button><button class="btn ghost sm" onclick="srAddInit(${JSON.stringify(s).replace(/"/g,'&quot;')})">+ week</button></div>`).join('')}</div>`]);
  steps.push(['Lock it',`<div id="srCardWrap">${srCardHtml(R)}</div><div class="row" style="gap:6px;margin-top:10px;justify-content:center"><button class="btn ghost sm" onclick="srSaveCard('${R}')">⬇︎ Save card</button></div>`]);
  if (srStep>=steps.length) srStep=steps.length-1;
  const [title, body]=steps[srStep], last=srStep===steps.length-1;
  m.className='modal'; m.innerHTML=`<div class="card ci-card sr-card">
    <div class="row between"><span class="tag" style="color:var(--accent2)">Sunday Review · ${nice(weekMonday(R))}–${nice(addDays(weekMonday(R),6))}</span><button class="x" onclick="closeReview()" aria-label="Close">✕</button></div>
    <div class="sr-prog">${steps.map((s,i)=>`<i class="${i<=srStep?'on':''}"></i>`).join('')}</div>
    <h2 style="font-size:24px;margin:2px 0 12px">${title}</h2>${body}
    <div class="row between" style="margin-top:16px">${srStep>0?`<button class="btn ghost sm" onclick="srStep--;renderReview()">‹ Back</button>`:'<span></span>'}${last?`<button class="btn good" onclick="srFinish()">🔒 Lock the week</button>`:`<button class="btn" onclick="srStep++;renderReview()">Next ›</button>`}</div></div>`;
  m.querySelector('.card').scrollTop=0;
  if (srStep===0){ const reel=document.getElementById('srReel'); if (reel) reel.scrollLeft=srStory*reel.clientWidth; }
}
function srCardHtml(w){ const rv=week(w).review||{}, sc=srScore(w), d=wkData(w);
  return `<div class="sr-wc" style="--g:${GCOL[sc.L]}"><div class="row between"><span class="tag">Tega.exe · week ${w.split('-W')[1]}</span><span class="sub">${nice(weekMonday(w))}–${nice(addDays(weekMonday(w),6))}</span></div>
    <div class="sr-wcg"><b>${sc.L}</b><div><div class="sr-wcs"><span><b class="num">${d.active}/${d.n}</b> days</span><span><b class="num">${d.mDays}</b> on set</span><span><b class="num">${d.posts}</b> posts</span><span><b class="num">${d.gym}</b> gym</span></div></div></div>
    ${rv.best?`<div class="sr-wcl"><small>Best moment</small>${esc(rv.best)}</div>`:''}
    ${rv.oneThing?`<div class="sr-wcl"><small>Next week's one thing</small><b>${esc(rv.oneThing)}</b></div>`:''}</div>`; }
async function srSaveCard(w){
  const rv=week(w).review||{}, sc=srScore(w), d=wkData(w), c=document.createElement('canvas'); c.width=1080; c.height=1350; const x=c.getContext('2d');
  const g=x.createLinearGradient(0,0,1080,1350); g.addColorStop(0,'#1b1036'); g.addColorStop(1,'#050508'); x.fillStyle=g; x.fillRect(0,0,1080,1350);
  x.fillStyle='rgba(255,255,255,.6)'; x.font='600 34px "Jersey 15", sans-serif'; x.fillText(`TEGA.EXE · WEEK ${w.split('-W')[1]}`,80,110); x.fillText(`${nice(weekMonday(w))} – ${nice(addDays(weekMonday(w),6))}`,80,160);
  x.fillStyle=GCOL[sc.L]; x.font='900 420px "Jersey 15", sans-serif'; x.fillText(sc.L,70,560);
  x.fillStyle='#fff'; x.font='800 54px "Jersey 15", sans-serif'; [[`${d.active}/${d.n}`,'days showed up'],[`${d.mDays}`,'days on set'],[`${d.posts}`,'posts'],[`${d.gym}`,'gym days']].forEach(([v,l],i)=>{ const y=700+i*90; x.fillText(v,80,y); x.fillStyle='rgba(255,255,255,.6)'; x.font='500 40px "Jersey 15", sans-serif'; x.fillText(l,300,y); x.fillStyle='#fff'; x.font='800 54px "Jersey 15", sans-serif'; });
  const wrap=(t,y)=>{ x.font='600 44px "Jersey 15", sans-serif'; let line='', yy=y; for (const wd of String(t).split(' ')){ const tt=line?line+' '+wd:wd; if (x.measureText(tt).width>920){ x.fillText(line,80,yy); line=wd; yy+=56; } else line=tt; } x.fillText(line,80,yy); return yy; };
  let y=1090; if (rv.oneThing){ x.fillStyle='rgba(255,255,255,.6)'; x.font='500 34px "Jersey 15", sans-serif'; x.fillText("NEXT WEEK'S ONE THING",80,y); x.fillStyle='#fff'; wrap(rv.oneThing,y+60); }
  const blob=await new Promise(r=>c.toBlob(r,'image/png'));
  if (await shareCanvas(c, `week-${w}.png`, `Week ${w.split('-W')[1]} · Tega.exe`)) return;
  try { if (!dlLib) throw 0; await dlLib.save({filename:`week-${w}.png`, data:blob}); toast('Card saved'); }
  catch(e){ const url=c.toDataURL('image/png'), wrapEl=document.getElementById('srCardWrap'); if (wrapEl) wrapEl.innerHTML=`<img src="${url}" alt="Week card" style="width:100%;border-radius:18px"><div class="sub" style="text-align:center;font-size:13px;margin-top:6px">Press and hold the image to save it</div>`; }
}
function srFinish(){
  const R=rsW, P=weekShift(R,1), L=rsLeft(R), wk=ensureWeek(R), nw=ensureWeek(P);
  for (const i of L.ex) if (rsCarry[i.id] && !nw.extra.some(x=>x.text===i.text)) nw.extra.push({id:uid(),track:i.track,text:i.text});
  L.t3.forEach((t,i)=>{ if (rsQuest[i]) (S.quests ||= []).push({id:uid(), text:t.text.trim(), size:'S', track:t.track||'', defn:'', created:TODAY, done:''}); });
  for (const x of L.late) if (rsPush[x.id]){ x.d=addDays(TODAY,7); x.moved=(x.moved||0)+1; }
  const kill=new Set(L.stale.filter(q=>rsKill[q.id]).map(q=>q.id)); if (kill.size) S.quests=S.quests.filter(q=>!kill.has(q.id));
  const auto=srGrades(R); wk.review.tracks ||= {}; for (const t of TRACKS) if (!wk.review.tracks[t.key]) wk.review.tracks[t.key]=auto[t.key];
  const sc=srScore(R); wk.review.grade=sc.L; wk.review.bonus=sc.bonus; if (!wk.review.oneThing) wk.review.oneThing=weekRecap(R).focus;
  wk.review.done=true; wk.review.at ||= TODAY; wk.reset=TODAY;
  closeReview(); commit(); confetti(); toast(`🔒 Week locked · grade ${sc.L} · +${50+sc.bonus} XP`);
  setTimeout(()=>{ try { evoShow(); } catch(e){} }, 1400);   /* b412: cards that evolved this week */
}
function srTab(w){
  const rv=week(w).review||{}, past=Object.keys(S.weeks||{}).filter(k=>k<w&&S.weeks[k].review?.done).sort().slice(-6);
  const grades=past.length?`<div class="sr-hist">${past.map(k=>{ const L=S.weeks[k].review.grade||srScore(k).L; return `<button onclick="curWeek='${k}';render()"><b style="color:${GCOL[L]}">${L}</b><small>W${k.split('-W')[1]}</small></button>`; }).join('')}</div>`:'';
  if (rv.done) return `<div class="card sec">${srCardHtml(w)}
      ${rv.blocker||rv.stop?`<div class="stack" style="gap:6px;margin-top:12px;font-size:14px">${rv.blocker?`<div><span class="sub">Got in the way:</span> ${esc(rv.blocker)}</div>`:''}${rv.stop?`<div><span class="sub">Not doing again:</span> ${esc(rv.stop)}</div>`:''}</div>`:''}
      <div class="row" style="gap:6px;margin-top:12px"><button class="btn ghost sm" onclick="openReview('${w}')">Open review</button><button class="btn ghost sm" onclick="srSaveCardFromTab('${w}')">⬇︎ Card</button></div></div>${grades}`;
  const sc=srScore(w);
  return `<div class="card sec sr-start"><div class="tag">Sunday Review</div><h2 style="font-size:26px;margin:6px 0 4px">How did week ${w.split('-W')[1]} go?</h2><div class="sub">about 3 min</div>
      <div class="sr-grade" style="--g:${GCOL[sc.L]};margin:14px 0"><b>${sc.L}</b><span>tracking toward<br><small>${w===THIS_WEEK?'week still going':'not locked yet'}</small></span></div>
      <button class="btn" style="width:100%;justify-content:center;padding:14px" onclick="openReview('${w}')">Start the review</button></div>${grades}`;
}
function srSaveCardFromTab(w){ rsW=w; srSaveCard(w).then(()=>{}); }


/* ===================== OKRs fill themselves: data-backed KRs + credit from anything you tick done ===================== */
const KR_STOP=new Set('with that this from your have done make made first each into week weeks every plus more than real sets your their them then'.split(' '));
const krWords=t=>((t||'').toLowerCase().replace(/\([^)]*\)/g,' ').match(/[a-z0-9&]{4,}/g)||[]).filter(w=>!KR_STOP.has(w)).map(w=>w.length>5?w.replace(/(ing|ed|es)$/,''):w).map(w=>w.length>4?w.replace(/s$/,''):w);
function krDataKey(k){ const t=k.text||''; return /hangouts|nights out/i.test(t)?'events':/new people met/i.test(t)?'people':/days on set/i.test(t)?'setdays':/^booked \(\$\)|^booked/i.test(t)?'booked':/castings attended/i.test(t)?'castings':/weeks under spending budget/i.test(t)?'budgetweeks':/datum posts/i.test(t)?'datumposts':/^check-ins/i.test(t)?'checkins':/datum session days/i.test(t)?'datumdays':/gym sessions/i.test(t)?'gym':/journal days/i.test(t)?'journal':/weekly reviews/i.test(t)?'reviews':/combined followers/i.test(t)?'followers':/paid orders/i.test(t)?'orders':/^revenue/i.test(t)?'revenue':/sets made end-to-end/i.test(t)?'sets':null; }
function krDataCount(key,q){ const [a,b]=qRange(q), cur=q===THIS_Q, inQ=k=>k>=a&&k<=b;
  const FK={events:'events', people:'people', setdays:'setdays', booked:'booked', castings:'castings', checkins:'checkins', datumdays:'habit:datum', datumposts:'posts:datum', gym:'gym', journal:'habit:journal', budgetweeks:'budgetweeks', reviews:'reviews', revenue:'revenue', orders:'orders', sets:'sets'};
  if (FK[key] && !['revenue','orders','sets'].includes(key)) return fact(FK[key], a, b);
  if (key==='reviews') return Object.entries(S.weeks||{}).filter(([w,x])=>x.review?.done&&inQ(addDays(weekMonday(w),6))).length;
  if (!cur) return null;
  const D=ensureDatum();
  if (key==='orders') return D.orders.filter(o=>['deposit','in-production','delivered','closed'].includes(o.status)).length;
  if (key==='revenue') return fact('revenue');
  if (key==='sets') return D.prototypes.filter(p=>p.status==='complete').length;
  if (key==='followers'){ const tot=src=>{ const h=(src&&src.hist)||{}, ks=Object.keys(h).filter(inQ).sort(); return ks.length?[h[ks[0]],h[ks[ks.length-1]]]:null; }; const i=tot(S.ig), t=tot(S.tk); if(!i&&!t) return null; return Math.max(0,((i?i[1]-i[0]:0)+(t?t[1]-t[0]:0))); }
  return null; }
function syncDataKRs(){ for (const [q,Q] of Object.entries(S.quarters||{})) for (const o of Q.objectives||[]) for (const k of o.krs||[]){ if (k.src) continue; const key=krDataKey(k); if(!key) continue; const n=krDataCount(key,q); if(n===null||n===undefined) continue; k.autoN ||= {}; const was=k.autoN[key]; if (was===undefined) k.current=Math.max(+k.current||0,n); else if (n!==was) k.current=Math.max(0,(+k.current||0)+n-was); k.autoN[key]=n; } }
function krCredit(src, text, track, on, kid){
  S.krCred ||= {};
  if (!on){ const c=S.krCred[src]; if(!c) return; for (const o of S.quarters[c.q]?.objectives||[]) for (const k of o.krs) if (k.id===c.kid) k.current=Math.max(0,(+k.current||0)-c.add); delete S.krCred[src]; return; }
  if (S.krCred[src]) return;
  if (kid){ /* b386: the quest is tagged to this key result — count it there (auto-counted key results count themselves) */
    for (const o of S.quarters[THIS_Q]?.objectives||[]) for (const k of o.krs||[]) if (k.id===kid){ if (k.src||krDataKey(k)) return; if (k.target && (+k.current||0)>=k.target) return; k.current=(+k.current||0)+1; S.krCred[src]={q:THIS_Q,kid:k.id,add:1}; setTimeout(()=>toast(`📈 +1 · ${k.text.replace(/\s*\([^)]*\)\s*$/,'')}`),2300); return; }
  }
  const words=new Set(krWords(text)); if(!words.size) return;
  let best=null;
  for (const o of S.quarters[THIS_Q]?.objectives||[]) for (const k of o.krs||[]){
    if (k.src || krDataKey(k) || /checks received|posts published|weeks with 2 posts|proposals sent|outreach/i.test(k.text)) continue;
    if (k.target && (+k.current||0)>=k.target) continue;
    const kw=krWords(k.text), hit=kw.filter(w=>words.has(w)), same=track&&o.track===track;
    const ok = hit.length>=2 || (hit.length===1 && same && (hit[0].length>=5 || kw.length<=2));
    const score=hit.length+(same?.5:0); if (ok && (!best||score>best.score)) best={k,score}; }
  if (!best) return; const k=best.k, add=(+k.target||1)>1 ? 1 : Math.max(0,(+k.target||1)-(+k.current||0)); if(!add) return;
  k.current=(+k.current||0)+add; S.krCred[src]={q:THIS_Q,kid:k.id,add};
  setTimeout(()=>toast(`📈 Counted toward “${k.text.replace(/\s*\([^)]*\)\s*$/,'')}”`),2300);
}


/* b380: the review builds the week — the result (villain beaten or escaped), then next week's quests: what's already set, suggestions from the
   season objectives that are behind, a WHEN cue on each (if/then). They become next week's quest board cards. */
function srVerdict(R){ try { const B=wkBoss(R); if (B.none) return ''; return `<div class="sr-vd ${B.dead?'win':'lose'}"><img src="${bigStill(B.k)||''}" alt=""><span><b>${B.dead?'VICTORY':R===THIS_WEEK?'STILL STANDING':'ESCAPED'}</b><small>${esc(B.n)}${B.dead?' is down.':R===THIS_WEEK?` · ${Math.round(B.hp)} HP left before Sunday ends`:' got away this week.'}</small></span></div>`; } catch(e){ return ''; } }
function srSugs(P){ const have=new Set(weekInits(P).map(i=>i.text.toLowerCase())), Q=S.quarters[THIS_Q], [qs,qe]=qRange(THIS_Q), el=clamp(daysBetween(qs,TODAY)/Math.max(1,daysBetween(qs,qe)),0,1), out=[];
  for (const o of (Q?.objectives||[]).map(o=>({o,p:objPct(o)})).filter(x=>x.p<1).sort((a,b)=>(a.p-el)-(b.p-el))) { const k=(o.o.krs||[]).filter(k=>!krHit(k)).sort((a,b)=>((+a.current||0)/(+a.target||1))-((+b.current||0)/(+b.target||1)))[0]; if (!k) continue;
    const t=String(k.text).replace(/\s*\(.*\)$/,''); if (have.has(t.toLowerCase())) continue; out.push({t, track:o.o.track, why:`${o.o.title} · ${Math.round(o.p*100)}%${o.p<el-.05?' · behind':''}`}); if (out.length>=4) break; }
  return out; }
function srBuild(R,P){ const L=weekInits(P), sug=srSugs(P), ic=t=>(PXW['cart_'+(T3_ART[t]||'main')]||{}).src||'';
  return `<div class="tag sr-sub2">NEXT WEEK’S QUESTS · ${L.length}</div>
    <div class="sr-qs">${L.length?L.map(i=>`<div class="sr-qi">${ic(i.track)?`<img src="${ic(i.track)}" alt="">`:''}<span><b>${esc(String(i.text).replace(/\s*\([^)]*\)\s*$/,''))}</b><input class="sr-when" placeholder="WHEN? e.g. after the gym" value="${esc((week(P).when||{})[i.id]||i.when||(String(i.text).match(/\(([^)]*)\)\s*$/)||[])[1]||'')}" onchange="srWhen('${P}','${i.id}',this.value)"></span></div>`).join(''):'<div class="sr-none">No quests yet — add from below.</div>'}</div>
    ${sug.length?`<div class="tag sr-sub2">FROM YOUR SEASON · tap to add</div><div class="sr-qs">${sug.map(x=>`<button class="sr-qa" onclick='srAddQ("${P}",${JSON.stringify(x.t).replace(/'/g,"&#39;")},"${x.track||''}")'>${ic(x.track)?`<img src="${ic(x.track)}" alt="">`:''}<span><b>${esc(x.t)}</b><small>${esc(x.why)}</small></span><em>+</em></button>`).join('')}</div>`:''}`; }
function srAddQ(P,text,track){ const nw=ensureWeek(P); if (!(nw.extra||=[]).some(x=>x.text===text)) nw.extra.push({id:uid(),track:track||'personal',text}); commit({skipXp:true}); document.getElementById('cer')?cerRender():renderReview(); }
function srWhen(P,id,v){ const nw=ensureWeek(P), it=(nw.extra||[]).find(x=>x.id===id); v=String(v||'').trim(); if (it) it.when=v; else { nw.when ||= {}; nw.when[id]=v; } commit({skipXp:true}); }

/* ===================== b381: THE SUNDAY REVIEW — a full-screen end-of-week ceremony in four acts =====================
   LOOK BACK (the result · you vs last week, records, cards played, season W/L) → ASSESS (grade · card of the week · know your enemy)
   → PLAN (clean up · choose next week's villain · draw your hand) → LOCK (XP, a chest sized by your grade, the season shelf). */
let cerI=0, cerV=null, cerAll=false;
const CER_STEPS=[[0,'open'],[0,'back'],[1,'grade'],[1,'mvp'],[1,'enemy'],[2,'clean'],[2,'villain'],[2,'hand'],[3,'lock']];
const CER_BLOCK=['travel','low energy','too much on','phone','sleep','other people'];
function cerOpen(w){ cerI=week(w).review?.done?8:0; cerV=null; cerAll=false; cerRender(); }
function cerClose(){ const m=document.getElementById('cer'); if (m) m.remove(); render(); }
function cerGo(d){ cerI=Math.max(0,Math.min(CER_STEPS.length-1,cerI+d)); cerRender(); }
function cerTier(L){ return L==='A'?2:L==='B'?1:0; }
function cerVilOpts(R){ const P=weekShift(R,1), m=weekMonday(P), out=[];
  for (const [k] of STATS){ const base=wkPower(addDays(m,-56),addDays(m,-1),k)/8, r=base>0?(wkPower(addDays(m,-14),addDays(m,-1),k)/2)/base:1; out.push({k,r}); }
  out.sort((a,b)=>a.r-b.r); let B=null; try { B=wkBoss(R); } catch(e){}
  if (B && !B.none && !B.dead){ const i=out.findIndex(x=>x.k===B.st); if (i>0) out.unshift(out.splice(i,1)[0]); if (i>=0) out[0].back=1; }
  return out.map((x,i)=>({...x, tier:i===0?'hard':i<3?'mid':'easy'})); }
function cerChip(L,cls){ return `<i class="${cls||''}">${L}</i>`; }
function cerCard(text,track,r,extra=''){ const a=(PXW['cart_'+(T3_ART[track]||'main')]||{}).src||'', n=(TRACKS.find(t=>t.key===track)||{}).name||track||'';
  return `<div class="wb-c tc r-${r} ${pxc('card2_'+r)}"><i class="tc-cb" aria-hidden="true"></i><span class="tc-n">${esc(String(n).toUpperCase())}</span><span class="tc-a">${a?`<img src="${a}" alt="">`:''}</span><span class="tc-x"><span>${esc(text)}</span></span>${extra}</div>`; }
/* b394: lose the week, keep the lesson — an insight card from what your log shows about where it won; ×2 against it next time */
function vInsight(B,R){ const mon=weekMonday(R), end=addDays(mon,6)<TODAY?addDays(mon,6):TODAY, on=new Set(actionsIn(mon,end).filter(e=>e.st===B.st).map(e=>e.d)), all=[], empty=[];
  for (let d=mon; d<=end; d=addDays(d,1)){ all.push(d); if (!on.has(d)) empty.push(d); }
  const sh=d=>parseD(d).toLocaleDateString('en-US',{weekday:'short'}), L=[];
  if (B.st==='LUCK'){ const T=(S.money?.budget?.txns||[]).filter(t=>t.d>=mon&&t.d<=end&&t.amt<0&&t.amt>-15&&!/transfer|payment/i.test(t.desc||'')); if (T.length){ const c={}; T.forEach(t=>c[t.d]=(c[t.d]||0)+1); const top=Object.keys(c).sort((a,b)=>c[b]-c[a])[0]; L.push([`${T.length} small swipes · $${Math.round(-T.reduce((x,t)=>x+t.amt,0))}`,`Most on ${parseD(top).toLocaleDateString('en-US',{weekday:'long'})}`]); } }
  if (empty.length&&empty.length===all.length) L.push([`It had all ${all.length} days`,`No ${stW(B.st)} logged all week`]); else if (empty.length) L.push([`It fed on ${empty.slice(0,4).map(sh).join(', ')}${empty.length>4?` +${empty.length-4}`:''}`,`${empty.length} of ${all.length} days with no ${stW(B.st)}`]);
  else L.push([`You hit ${stW(B.st)} every day`,'It got away on HP, not on gaps — hit harder, not more often']);
  const head=B.st==='LUCK'&&L.length>1?'It lives in the small swipes':empty.length>=all.length/2?`It wins the days you skip ${stW(B.st)}`:empty.length?`It slipped in on ${empty.length} quiet day${empty.length>1?'s':''}`:'You were close';
  return {head, L:L.slice(0,2)}; }
function cerInsHtml(B,R){ const I=vInsight(B,R);
  return `<div class="cin"><div class="cin-c ${pxc('card2_R')}"><span class="cin-k">INSIGHT</span><img src="${bigStill(B.k)||''}" alt=""><b>${esc(I.head)}</b><em>×2 vs ${esc(vilShort(B))}</em></div>
    <div class="cin-t"><small>${B.sheltered?'IT WAITED · NO LOSS':R===THIS_WEEK?'STILL STANDING':'IT GOT AWAY'} · YOU KEEP THIS</small>${I.L.map(([t,s])=>`<p><b>${esc(t)}</b><span>${esc(s)}</span></p>`).join('')}<span class="cin-n">Goes in your deck Monday.</span></div></div>`; }
function cerRender(){
  let m=document.getElementById('cer'); if (!m){ m=document.createElement('div'); m.id='cer'; m.setAttribute('role','dialog'); m.setAttribute('aria-label','Sunday review'); (document.getElementById('app')||document.body).appendChild(m); }
  const R=rsW, P=weekShift(R,1), wk=ensureWeek(R), rv=wk.review, [act,kind]=CER_STEPS[cerI], n=+R.split('-W')[1];
  const B=(()=>{ try { return wkBoss(R); } catch(e){ return {none:1}; } })(), sc=srScore(R), d=wkData(R), pd=wkData(weekShift(R,-1));
  const acts=`<div class="cer-acts">${['LOOK BACK','ASSESS','PLAN','LOCK'].map((a,i)=>`<i class="${i<act?'done':i===act?'on':''}">${a}</i>`).join('')}</div>`;
  const top=`<button class="cer-x" onclick="cerClose()" aria-label="Close">✕</button>${acts}`;
  const nav=(label,on)=>`<div class="cer-grow"></div><button class="cer-go" onclick="${on||'cerGo(1)'}">${label}</button>${cerI>0&&kind!=='lock'?`<button class="cer-back" onclick="cerGo(-1)">‹ back</button>`:''}`;
  let h='';
  if (kind==='open'){ const v=B.none?'':B.dead?'VICTORY':R===THIS_WEEK?'STILL STANDING':'IT ESCAPED';
    h=`<div class="cer-kick">${parseD(addDays(weekMonday(R),6)).toLocaleDateString('en-US',{weekday:'long',month:'short',day:'numeric'}).toUpperCase()}</div><h1>WEEK ${n}<br>IS OVER</h1><div class="cer-sub">Seven days. One villain. Let’s see how it went.</div>
      ${B.none?'':`<img class="cer-vil ${B.dead?'dead':''}" src="${bigStill(B.k)||''}" alt=""><div class="cer-verd ${B.dead?'win':''}">${v}</div><div class="cer-sub" style="margin-top:6px">${esc(B.n)}${B.dead?' is down.':R===THIS_WEEK?` · ${Math.round(B.hp)} HP left before tonight`:` got away with ${Math.round(B.hp)} HP`}</div>`}
      ${nav('LOOK BACK ›')}<div class="cer-skip">about 3 minutes</div>`; }
  if (kind==='back'){ const pn=+weekShift(R,-1).split('-W')[1], ar=(a,b,low)=>a===b?'<em>=</em>':((a>b)!==!!low)?`<em class="up">▲${low?money0(Math.abs(a-b)):Math.abs(a-b)}</em>`:`<em class="dn">▼${low?money0(Math.abs(a-b)):Math.abs(a-b)}</em>`;
    const T=[[d.gym,pd.gym,'GYM'],[d.posts||0,pd.posts||0,'POSTS'],[d.mDays,pd.mDays,'ON SET'],[d.spent,pd.spent,'SPENT',1]];
    const prev=qWeeks(THIS_Q).filter(x=>x<R).map(x=>{ try { return wkData(x); } catch(e){ return null; } }).filter(Boolean), recs=[];
    if (prev.length){ const mx=f=>Math.max(...prev.map(x=>+x[f]||0)); if (d.gym>0&&d.gym>mx('gym')) recs.push(`${d.gym} gym days — most this season`); if ((d.posts||0)>0&&d.posts>mx('posts')) recs.push(`${d.posts} posts — most this season`); if (d.mDays>0&&d.mDays>mx('mDays')) recs.push(`${d.mDays} days on set — most this season`); const sp=prev.map(x=>+x.spent||0).filter(x=>x>0); if (d.spent>0&&sp.length&&d.spent<Math.min(...sp)) recs.push(`Lowest spend this season · ${money0(d.spent)}`); if (d.active===d.n&&d.n) recs.push('Showed up every day'); }
    const played=weekInits(R).filter(i=>wk.inits[i.id]);
    const wl=qWeeks(THIS_Q).map(x=>{ let b=null; try { b=wkBoss(x); } catch(e){} const c=x===R?'n':!b||b.none||x>R?'':b.dead?'w':'l'; return `<i class="${c}">${c==='w'?'W':c==='l'?'L':c==='n'?n:''}</i>`; }).join(''), W=(wl.match(/class="w"/g)||[]).length, Ls=(wl.match(/class="l"/g)||[]).length;
    h=`<div class="cer-kick">ACT I · LOOK BACK</div><h1 class="sm">YOU VS WEEK ${pn}</h1>
      <div class="cer-tally">${T.map(([a,b,l,low])=>`<div><b class="num">${low?money0(a):a}</b><small>${l}</small>${ar(a,b,low)}</div>`).join('')}</div>
      ${recs.length?`<div class="cer-lab">RECORDS BROKEN<span>${recs.length}</span></div>${recs.slice(0,3).map(r=>`<div class="cer-rec"><b>NEW BEST</b><span>${esc(r)}</span></div>`).join('')}`:''}
      <div class="cer-lab">CARDS YOU PLAYED<span>${played.length} of ${weekInits(R).length}</span></div>${played.length?`<div class="cer-row">${played.slice(0,3).map(i=>cerCard(String(i.text).replace(/\s*\([^)]*\)\s*$/,''),i.track,'L')).join('')}</div>`:'<div class="cer-none">No quests cleared this week. It happens — next week starts clean.</div>'}
      <div class="cer-lab">SEASON RECORD<span>${W} W · ${Ls} L</span></div><div class="cer-wl">${wl}</div>${nav('ASSESS ›')}`; }
  if (kind==='grade'){ const L=weekInits(R), dn=L.filter(i=>wk.inits[i.id]).length;
    h=`<div class="cer-kick">ACT II · ASSESS</div><h1 class="sm">YOUR GRADE</h1><div class="cer-stamp" style="--g:${GCOL[sc.L]}">${sc.L}</div>
      <div class="cer-why"><div><span>Quests landed</span><b class="num">${dn}/${L.length}</b></div><div><span>Days you showed up</span><b class="num">${d.active}/${d.n}</b></div><div><span>Villain</span><b class="${B.dead?'up':'dn'}">${B.none?'—':B.dead?'beaten':R===THIS_WEEK?'standing':'escaped'}</b></div></div>
      <div class="cer-sub" style="margin-top:12px">+${50+sc.bonus} XP when you lock the week</div>${nav('NEXT ›')}`; }
  if (kind==='mvp'){ const tr=rv.mvpTrack||'personal';
    h=`<div class="cer-kick">ACT II · CARD OF THE WEEK</div><div class="cer-me"><div class="cer-pf">${(()=>{ try { return meArt(84); } catch(e){ return ''; } })()}</div><div class="cer-bub">What was the best moment this week? Small counts.</div></div>
      <textarea class="cer-in" rows="2" placeholder="finally cleaned the bench…" oninput="srSet('best',this.value);const c=document.querySelector('#cer .cer-mvp .tc-x span');if(c)c.textContent=this.value||'Your best moment'">${esc(rv.best||'')}</textarea>
      <div class="cer-chips">${TRACKS.map(t=>`<button class="${t.key===tr?'on':''}" onclick="srSet('mvpTrack','${t.key}');cerRender()">${esc(t.name)}</button>`).join('')}</div>
      <div class="cer-mvp">${cerCard(rv.best||'Your best moment',tr,'L',`<b class="tc-st">WEEK ${n}</b>`)}</div>
      ${nav(rv.best?'MINT THIS CARD ›':'SKIP ›',`if(ensureWeek(rsW).review.best){ensureWeek(rsW).review.mvp={t:ensureWeek(rsW).review.best,track:ensureWeek(rsW).review.mvpTrack||'personal',d:TODAY};commit({skipXp:true});} cerGo(1)`)}`; }
  if (kind==='enemy'){ const bl=rv.blocker||'';
    h=`<div class="cer-kick">ACT II · KNOW YOUR ENEMY</div>${!B.none&&!B.dead?cerInsHtml(B,R):''}<div class="cer-me"><div class="cer-pf">${(()=>{ try { return meArt(84); } catch(e){ return ''; } })()}</div><div class="cer-bub">What got in the way? Be honest — it becomes next week’s battle plan.</div></div>
      <div class="cer-chips">${CER_BLOCK.map(x=>`<button class="${bl===x?'on':''}" onclick="srSet('blocker','${x}');cerRender()">${x}</button>`).join('')}</div>
      <textarea class="cer-in" rows="2" placeholder="or in your words…" onchange="srSet('blocker',this.value);cerRender()">${CER_BLOCK.includes(bl)?'':esc(bl)}</textarea>
      <div class="cer-lab">YOUR COUNTER-MOVE<span>if / then</span></div>
      <textarea class="cer-in cer-if" rows="2" placeholder="IF ${bl?esc(bl):'___'} happens, THEN I…" onchange="srSet('ifthen',this.value)">${esc(rv.ifthen||'')}</textarea>
      <div class="cer-sub" style="margin-top:8px;text-align:left">It rides with next week’s villain as its weakness.</div>${nav('PLAN FORWARD ›')}`; }
  if (kind==='clean'){ const L=rsLeft(R), row=(on,txt,a,b,act)=>`<button class="cer-kd ${on?'keep':''}" onclick="${act};cerRender()"><span>${txt}</span><em>${on?a:b}</em></button>`;
    const none=!L.ex.length&&!L.stale.length&&!L.late.length&&!L.t3.length;
    h=`<div class="cer-kick">ACT III · PLAN FORWARD</div><h1 class="sm">CLEAR THE TABLE</h1><div class="cer-sub">Keep what still matters. Drop the rest.</div>
      ${none?'<div class="cer-none" style="text-align:center;margin-top:30px">Nothing left over. Clean week.</div>':''}
      ${L.ex.length?`<div class="cer-lab">UNFINISHED QUESTS<span>keep → next week</span></div>${L.ex.map(i=>row(rsCarry[i.id],esc(i.text),'KEEP','DROP',`rsCarry['${i.id}']=!rsCarry['${i.id}']`)).join('')}`:''}
      ${L.t3.length?`<div class="cer-lab">TOP 3 NEVER PLAYED<span>→ quest list?</span></div>${L.t3.map((t,i)=>row(rsQuest[i],esc(t.text.trim()),'→ QUEST','LET GO',`rsQuest[${i}]=!rsQuest[${i}]`)).join('')}`:''}
      ${L.late.length?`<div class="cer-lab">OVERDUE<span>push a week?</span></div>${L.late.map(x=>row(rsPush[x.id],esc(x.text),'PUSH','LEAVE',`rsPush['${x.id}']=!rsPush['${x.id}']`)).join('')}`:''}
      ${L.stale.length?`<div class="cer-lab">OLD QUESTS<span>delete?</span></div>${L.stale.map(q=>row(!rsKill[q.id],esc(q.text),'KEEP','DELETE',`rsKill['${q.id}']=!rsKill['${q.id}']`)).join('')}`:''}${nav('CHOOSE YOUR VILLAIN ›')}`; }
  if (kind==='villain'){ const O=cerVilOpts(R); if (!cerV) cerV=(week(P).vil)||O[0].k; const show=cerAll?O:O.slice(0,3);
    const why=x=>x.back?'It escaped — it’s back, stronger':x.r<.6?'The pattern most in your way':x.r<.95?'Slipping a little':'Going well · keep it rolling', loot={hard:'RARE CHEST',mid:'CHEST',easy:'COINS'};
    h=`<div class="cer-kick">ACT III · PLAN FORWARD</div><h1 class="sm">CHOOSE YOUR<br>NEXT VILLAIN</h1><div class="cer-sub">Its stat counts double all week. Harder ones drop better loot.</div>
      <div class="cer-vp">${show.map((x,i)=>{ const V=villain(x.k); return `<button class="cer-vc ${cerV===x.k?'pick':''}" onclick="cerV='${x.k}';cerRender()"><img src="${bigStill(V.k)||''}" alt="">${i===0?'<span class="cer-rc">RECOMMENDED</span>':''}<span><b>${esc(String(V.n).toUpperCase())}</b>${vPat(V.k)?`<em class="cer-pt">${esc(vPat(V.k))} · ${esc(vSay(V.k))}</em>`:''}<small>${why(x)}</small><span class="cer-st"><i class="xh">${x.tier==='hard'?'HARD':x.tier==='mid'?'NORMAL':'EASY'}</i><i>${x.k} ×2</i>${VWEAK[V.k]?`<i class="xw">${ctGem(VWEAK[V.k])}</i>`:''}<i class="xl">${loot[x.tier]}</i></span></span></button>`; }).join('')}</div>
      ${cerAll?'':`<button class="cer-skip" onclick="cerAll=true;cerRender()">see all ${O.length} villains</button>`}
      ${nav(`FIGHT ${esc(String(villain(cerV).n).toUpperCase())} ›`,`cerPickVil()`)}`; }
  if (kind==='hand'){ const V=villain(week(P).vil||cerV||cerVilOpts(R)[0].k);
    h=`<div class="cer-kick">ACT III · PLAN FORWARD</div><h1 class="sm">DRAW YOUR HAND</h1><div class="cer-sub">Week ${+P.split('-W')[1]} vs ${esc(V.n)} · give each card a WHEN</div>
      <div class="cer-hand">${srBuild(R,P)}</div>
      <div class="cer-lab">NEXT WEEK’S ONE THING<span>optional</span></div><input class="cer-in" style="min-height:0" placeholder="if you could only do one" value="${esc(rv.oneThing||'')}" onchange="srSet('oneThing',this.value)">
      ${nav('🔒 LOCK THE WEEK',`cerLock()`)}`; }
  if (kind==='lock'){ const tier=cerTier(rv.grade||sc.L), ch=(PXW['chest_'+'CREL'[tier]]||{}).src||'', key='rv:'+R, c=R_().chests[key], st=weekStreak(reviewDone);
    const shelf=qWeeks(THIS_Q).map(x=>{ const g=S.weeks[x]?.review?.done?(S.weeks[x].review.grade||srScore(x).L):''; return `<i class="${x===R?'now':''}" style="${g?`background:${GCOL[g]}`:''}">${g}</i>`; }).join('');
    h=`<div class="cer-kick">WEEK ${n} · LOCKED</div><h1>SEE YOU<br>MONDAY</h1>
      <button class="cer-chest ${c&&!c.open?'shake':''}" onclick="${c&&!c.open?`cerClose();chestOpen('${key}')`:''}" aria-label="Open the review chest">${ch?`<img src="${ch}" alt="">`:'🎁'}<small>${c&&!c.open?'TAP TO OPEN':c?'OPENED':''}</small></button>
      <div class="cer-tally" style="grid-template-columns:repeat(3,1fr)"><div><b class="num">+${50+(rv.bonus||0)}</b><small>XP</small></div><div><b class="num">${rv.grade||sc.L}</b><small>GRADE</small></div><div><b class="num">${st}</b><small>WEEK STREAK</small></div></div>
      <div class="cer-lab">SEASON SHELF<span>one card per week</span></div><div class="cer-shelf">${shelf}</div>
      ${nav(`START WEEK ${+P.split('-W')[1]} ›`,`cerClose();curWeek='${P}';go('week')`)}<button class="cer-skip" onclick="srSaveCard('${R}')">⬇ save your week card</button>`; }
  m.innerHTML=`<div class="cer-in0 cer-k-${kind}">${top}${h}</div>`;
  const sc0=m.querySelector('.cer-in0'); if (sc0) sc0.scrollTop=0;
}
function cerPickVil(){ const R=rsW, P=weekShift(R,1), O=cerVilOpts(R), x=O.find(o=>o.k===cerV)||O[0], nw=ensureWeek(P); nw.vil=x.k; nw.vilTier=x.tier; commit({skipXp:true}); cerGo(1); }
function cerLock(){ const R=rsW, P=weekShift(R,1), rv=ensureWeek(R).review, nw=ensureWeek(P);
  if (!nw.vil){ const O=cerVilOpts(R); nw.vil=(cerV&&O.find(o=>o.k===cerV)||O[0]).k; nw.vilTier=(O.find(o=>o.k===nw.vil)||{}).tier||'mid'; }
  if (rv.ifthen) nw.weak=rv.ifthen;
  try { const B=wkBoss(R); if (!B.none&&!B.dead){ const C=(R_().counters ||= []); if (!C.some(x=>x.ins===R)) C.push({id:uid(), d:weekMonday(P), k:B.k, st:B.st, text:vInsight(B,R).head, ins:R}); } } catch(e){ console.warn('insight',e); }
  srFinish(); const sc=week(R).review; chestGive('rv:'+R,'Sunday Review',cerTier(sc.grade)); commit({skipXp:true}); cerI=8; cerRender(); }

/* b386: quests ↔ key results. Each weekly quest can be tagged to the season key result it moves; the Week card shows it under the card. */
function qKR(i){ if (!i||!i.kr) return null; for (const o of S.quarters[THIS_Q]?.objectives||[]) for (const k of o.krs||[]) if (k.id===i.kr) return {k,o}; return null; }
function qKRs(){ const out=[]; for (const o of S.quarters[THIS_Q]?.objectives||[]) for (const k of o.krs||[]) out.push({k,o}); return out; }
function qItem(w,id){ return weekInits(w).find(i=>i.id===id); }
function qkOpen(w,id){ const i=qItem(w,id); if (!i) return; const L=qKRs().sort((a,b)=>(b.o.track===i.track)-(a.o.track===i.track)), cue=(week(w).when||{})[id]||i.when||(String(i.text).match(/\(([^)]*)\)\s*$/)||[])[1]||'';
  gSheet(`<div class="qk td1"><small class="qk-k">EDIT QUEST</small><b class="qk-t">${esc(String(i.text).replace(/\s*\([^)]*\)\s*$/,''))}</b>
    <small class="qk-k">MOVES WHICH KEY RESULT <span>finishing it counts automatically</span></small>
    <div class="qk-l">${L.map(({k,o})=>`<button class="${i.kr===k.id?'on':''}" onclick="qkSet('${w}','${id}','${k.id}')"><span>${esc(k.text.replace(/\s*\([^)]*\)\s*$/,''))}<i>${esc(o.title||'')}</i></span><b class="num">${+k.current||0}/${+k.target||0}</b></button>`).join('')}
      <button class="${!i.kr?'on':''}" onclick="qkSet('${w}','${id}','')"><span>none — just a habit</span></button></div>
    <small class="qk-k">WHEN</small><input class="qk-w" placeholder="e.g. Mon + Fri after work" value="${esc(cue)}" onchange="srWhen('${w}','${id}',this.value)">
    <button class="qk-done" onclick="gSheetClose();render()">DONE</button></div>`); }
function qkSet(w,id,kid){ const i=qItem(w,id); if (!i) return; i.kr=kid||''; commit({skipXp:true}); qkOpen(w,id); }
