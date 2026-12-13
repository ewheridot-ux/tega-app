/* ===================== QUESTS ===================== */
let qSize = 'S';
const openQuests = () => (S.quests||[]).filter(q=>!q.done);
const activeBoss = () => openQuests().find(q=>q.size==='B');
function questRow(q, k){
  const z = QSIZE[q.size]||QSIZE.S;
  return `<div class="check ${q.done?'on':''} ${q.size==='B'?'qb':''}" data-hold="quest:${q.id}" style="${q.size==='B'?'border-color:var(--bad)':''}">
    <div class="box" onclick="${q.done?`questUndo('${q.id}')`:`questDone('${q.id}','${k}')`}">${q.done?'✓':''}</div>
    <div class="txt"><div>${esc(q.text)}</div>${q.defn?`<div class="sub" style="font-size:12px;margin-top:2px">Done means: ${esc(q.defn)}</div>`:''}${q.done?`<div class="sub" style="font-size:11px">cleared ${nice(q.done)}</div>`:''}
      <div class="q-meta"><span class="chip" style="${q.size==='B'?'background:var(--bad);color:#fff':q.size==='M'?'background:var(--accent);color:#fff':''}">${z.icon}</span>${q.track?trackChip(q.track):''}</div></div>
    <button class="btn danger sm" style="padding:2px 7px" onclick="questDel('${q.id}')" title="remove">✕</button>
  </div>`;
}
let qcAll=false, qcDone=false;
function questsCard(k){
  const boss = activeBoss(), open = openQuests().filter(q=>q.size!=='B' && !q.mq).reverse(), today = questsDoneOn(k);   // the money quest lives under “This week”
  const smalls = today.filter(q=>q.size==='S').length, show = qcAll ? open : open.slice(0,6);
  const recent = (S.quests||[]).filter(q=>q.done).sort((a,b)=>b.done.localeCompare(a.done)).slice(0,12);
  return `<div class="card sec" style="margin-top:14px">
    <div class="hdr qt-side" style="align-items:center">${qHead('side','🗡️','Side quests','')}<span class="row" style="gap:10px;flex-wrap:nowrap"><span class="sub num">${today.length?`✓ ${today.length}`:''}</span><button class="iconbtn" style="background:var(--fg);color:var(--bg);font-size:20px;font-weight:700" onclick="openQuick()" aria-label="New quest">＋</button></span></div>
    ${smalls>0?`<div class="qcombo" aria-label="${Math.min(5,smalls)} of 5 for a combo">${[0,1,2,3,4].map(i=>`<i class="${i<smalls?'on':''}"></i>`).join('')}${smalls>=5?'<b>🔥 combo</b>':''}</div>`:''}
    <div class="stack qt qt-side">${boss?questRow(boss,k):''}${show.map(q=>questRow(q,k)).join('')}</div>
    ${open.length>6?`<button class="btn ghost sm" style="margin-top:10px;width:100%" onclick="qcAll=!qcAll;render()">${qcAll?'Show fewer':`Show all ${open.length}`}</button>`:''}
    ${recent.length?`<details style="margin-top:12px" ${qcDone?'open':''} ontoggle="qcDone=this.open"><summary>Cleared${today.length?` ${k===TODAY?'today':nice(k)} · ${today.length}`:` · ${recent.length} recent`}</summary><div class="stack" style="margin-top:8px">${recent.map(q=>questRow(q,k)).join('')}</div></details>`:''}
  </div>`;
}
/* quick-add sheet: the + in the bar */
let qsSize='S';
function openQuick(){ qsSize='S'; renderQuick('', '', true); }
function closeQuick(){ document.getElementById('qs')?.remove(); }
function renderQuick(text, defn, fresh, added){
  let m=document.getElementById('qs'); if(!m){ m=document.createElement('div'); m.id='qs'; m.addEventListener('click', e=>{ if(e.target===m) closeQuick(); }); document.body.appendChild(m); }
  const blocked=!!activeBoss(), n=openQuests().length;
  m.className='modal'; m.innerHTML=`<div class="card" style="${fresh?'':'animation:none'}"><div class="row between" style="margin-bottom:12px"><h2 style="font-size:20px">New quest</h2><button class="x" onclick="closeQuick()" aria-label="Close">✕</button></div>
    <button type="button" class="tx-cta" onclick="closeQuick();rdOpen()"><span>📋</span><b>Add from a text</b><small>booking, plan, bill…</small></button>
    <form onsubmit="return quickAdd(event)" class="stack" style="gap:10px">
      <input id="qsText" class="inp" style="font-size:17px;padding:14px 16px" placeholder="${qsSize==='B'?'Name the boss…':'What needs doing?'}" autocomplete="off" enterkeyhint="done" value="${esc(text||'')}">
      <div class="row" style="gap:6px">${Object.entries(QSIZE).map(([k,z])=>`<button type="button" class="btn ghost sm ${qsSize===k?'on':''}" style="flex:1;${k==='B'&&blocked?'opacity:.45':''}" onclick="qsSetSize('${k}')" ${k==='B'&&blocked?'disabled':''}>${z.icon} ${z.name}</button>`).join('')}</div>
      ${qsSize==='B'?`<input id="qsDefn" class="inp" placeholder="Done means… (what proves it's dead?)" autocomplete="off" value="${esc(defn||'')}">`:''}
      ${trackSelect('', 'void 0').replace('<select','<select id="qsTrack" class="inp" style="width:100%"')}
      <button class="btn" type="submit" style="width:100%;padding:14px">Add quest</button>
    </form>
    <div class="row between" style="margin-top:12px;flex-wrap:nowrap;gap:10px"><span class="help keep note" style="min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap">${added?`<span style="color:var(--good)">✓ Added</span> ${esc(added)}`:n?`${n} open`:'Add as many as you like'}</span><button class="btn ghost sm" type="button" onclick="closeQuick()">Done</button></div></div>`;
  const el=document.getElementById('qsText'); if(el){ try{ el.focus({preventScroll:true}); el.setSelectionRange(el.value.length, el.value.length); }catch(e){} }
}
function qsSetSize(z){ const t=document.getElementById('qsText')?.value||'', d=document.getElementById('qsDefn')?.value||''; qsSize=z; renderQuick(t,d,false); }
function quickAdd(e){
  e.preventDefault();
  const text=document.getElementById('qsText').value.trim(); if(!text){ document.getElementById('qsText').focus(); return false; }
  const track=document.getElementById('qsTrack')?.value||'', defn=(document.getElementById('qsDefn')?.value||'').trim();
  if (qsSize==='B'){ if (activeBoss()){ toast('One Boss at a time — clear the current one first'); return false; } if (!defn){ toast('A Boss needs a definition of done'); document.getElementById('qsDefn')?.focus(); return false; } }
  S.quests.push({id:uid(), text, size:qsSize, track, defn:qsSize==='B'?defn:'', created:TODAY, done:''});
  if (qsSize==='B') qsSize='S'; commit({skipXp:true}); renderQuick('', '', false, text);
  return false;
}
function setQSize(z){ qSize = z; const t=document.getElementById('qText')?.value||''; render(); const el=document.getElementById('qText'); if(el){ el.value=t; } }
function addQuest(e){
  e.preventDefault();
  const text = document.getElementById('qText').value.trim(); if (!text) return false;
  const track = document.getElementById('qTrack')?.value||'';
  const defn = (document.getElementById('qDefn')?.value||'').trim();
  if (qSize==='B'){ if (activeBoss()) { toast('One Boss at a time — clear the current one first'); return false; } if (!defn) { toast('A Boss needs a definition of done'); document.getElementById('qDefn')?.focus(); return false; } }
  S.quests.push({id:uid(), text, size:qSize, track, defn:qSize==='B'?defn:'', created:TODAY, done:''});
  commit({skipXp:true}); toast(`${QSIZE[qSize].icon} Quest added`);
  return false;
}
function questDone(id, k){
  const q = S.quests.find(q=>q.id===id); if (!q) return;
  q.done = (k && k<=TODAY) ? k : TODAY; krCredit('q:'+id, q.text, q.track, true);
  const smallsNow = questsDoneOn(q.done).filter(x=>x.size==='S').length;
  commit();
  if (q.size==='B'){ confetti(); toast(`👹 Boss down: ${q.text}`); }
  else if (q.size==='S' && smallsNow===5) { confetti(); toast(`🔥 5-small combo! +${XP.questCombo} XP`); }
}
function questUndo(id){ const q = S.quests.find(q=>q.id===id); if (q){ q.done=''; krCredit('q:'+id,'','',false); } commit({skipXp:true}); }
let qDelArmed = null;
function questDel(id){ if (qDelArmed!==id){ qDelArmed=id; toast('Tap ✕ again to remove'); setTimeout(()=>qDelArmed=null,3000); return; } qDelArmed=null; S.quests = S.quests.filter(q=>q.id!==id); commit({skipXp:true}); }
function vQuests(){
  const qs = S.quests||[], boss = activeBoss();
  const open = openQuests().filter(q=>q.size!=='B').sort((a,b)=>(b.size==='M')-(a.size==='M'));
  const done = qs.filter(q=>q.done).sort((a,b)=>b.done.localeCompare(a.done));
  const todayDone = questsDoneOn(TODAY), smalls = todayDone.filter(q=>q.size==='S').length;
  const weekDone = done.filter(q=>isoWeek(q.done)===THIS_WEEK).length;
  const bossBlocked = !!boss;
  return `
  <div class="hero"><div><h2 style="font-size:22px">Quests</h2></div></div>
  <div class="grid g4 sec">
    <div class="stat"><b class="num">${open.length+(boss?1:0)}</b><small>open</small></div>
    <div class="stat"><b class="num">${todayDone.length}</b><small>cleared today</small></div>
    <div class="stat"><b class="num">${weekDone}</b><small>this week</small></div>
    <div class="stat"><b class="num">${done.length}</b><small>all time</small></div>
  </div>
  <div class="card sec">
    <div class="hdr"><h2>New quest</h2><span class="sub">${QSIZE[qSize].icon} ${QSIZE[qSize].name} · ${QSIZE[qSize].hint}</span></div>
    <div class="row" style="gap:6px;margin-bottom:8px;flex-wrap:wrap">${Object.entries(QSIZE).map(([k,z])=>`<button class="btn ghost sm ${qSize===k?'on':''}" style="${k==='B'&&bossBlocked?'opacity:.45':''}" onclick="setQSize('${k}')" ${k==='B'&&bossBlocked?'disabled title="One Boss at a time"':''}>${z.icon} ${z.name}</button>`).join('')}</div>
    <form onsubmit="return addQuest(event)" class="stack" style="gap:8px">
      <div class="row" style="gap:8px"><input id="qText" class="inp" style="flex:1" placeholder="${qSize==='B'?'Name the boss…':qSize==='M'?'What are you taking on?':'Quick one…'}" autocomplete="off">${trackSelect('', 'void 0').replace('<select','<select id="qTrack"')}</div>
      ${qSize==='B'?`<input id="qDefn" class="inp" placeholder="Done means… (required for a Boss — what proves it's dead?)" autocomplete="off">`:''}
      <div class="row"><button class="btn" type="submit">${QSIZE[qSize].icon} Add ${QSIZE[qSize].name}</button>${bossBlocked&&qSize!=='B'?'<span class="sub">Boss slot taken — clear it to open another</span>':''}</div>
    </form>
  </div>
  ${boss?`<div class="card sec" style="border-color:var(--bad)"><div class="hdr"><h2>👹 Active Boss</h2><span class="sub">since ${nice(boss.created)}</span></div>${questRow(boss,TODAY)}</div>`:''}
  <div class="card sec"><div class="hdr"><h2>Open</h2><span class="sub">${smalls>0&&smalls<5?`🗡️ ${smalls}/5 smalls today`:smalls>=5?'🔥 combo banked':''}</span></div>
    <div class="stack">${open.map(q=>questRow(q,TODAY)).join('')||'<div class="empty">All clear ⚔️</div>'}</div></div>
  <div class="card sec"><div class="hdr"><h2>Cleared</h2><span class="sub">last 15</span></div>
    <div class="stack">${done.slice(0,15).map(q=>questRow(q,TODAY)).join('')||'<div class="empty">⚔️ No kills yet</div>'}</div></div>`;
}

/* ---------- STATS: progress across everything, sits above the evolution tree ---------- */
let statDay=null, statMonth=null;
function statMonthShift(n){ const [y,m]=(statMonth||TODAY.slice(0,7)).split('-').map(Number); const d=new Date(y,m-1+n,1); const k=d.getFullYear()+'-'+pad(d.getMonth()+1); if (k>TODAY.slice(0,7)) return; statMonth=k; render(); }
function dayPts(k){ const d=S.days[k]; const q=questsDoneOn(k).length; if(!d) return q; return d.top3.filter(t=>t.done).length + Object.values(d.habits||{}).filter(Boolean).length + (d.checkin?1:0) + q; }
const dayLvl = p => p>=8?4:p>=5?3:p>=2?2:p>=1?1:0;
let stMode='progress', ringAll=false, routeEd=null, chMode='room';
function resetLook(){ S.dbLook=null; avatarCache.clear(); commit({skipXp:true}); if (prefsRef) prefsRef.set({dbLook:null, evo:S.evo||{}, updatedAt:Date.now()}).catch(()=>{}); toast('Look reset'); }
function weekXp(w){ const wk=S.weeks[w]; return weekDays(w).reduce((a,k)=>a+dayXpFor(k),0) + (wk?Object.values(wk.inits||{}).filter(Boolean).length*XP.init + (wk.review?.done?XP.review:0):0); }
function benchMinsByWeek(){ const m={}; for (const p of ensureDatum().prototypes) for (const l of (p.log||[])) { const w=isoWeek(l.d); m[w]=(m[w]||0)+(+l.mins||0); } return m; }
function vStats(){
  const xp=computeXP(), lvl=levelFor(xp), st=streaks(), lo=xpForLevel(lvl), hi=lvl<MAXLVL?xpForLevel(lvl+1):xp;
  const op=[0,.22,.45,.7,1];
  const sm=statMonth||TODAY.slice(0,7), [sy,smo]=sm.split('-').map(Number), dim=new Date(sy,smo,0).getDate(), lead=(new Date(sy,smo-1,1).getDay()+6)%7;
  const heat='<i></i>'.repeat(lead)+[...Array(dim)].map((_,i)=>{ const k=sm+'-'+pad(i+1), fut=k>TODAY, p=fut?0:dayPts(k), l=dayLvl(p); return `<button class="cal-c ${k===TODAY?'today':''} ${statDay===k?'sel':''} ${fut?'fut':''}" ${fut?'disabled':''} onclick="statDay=statDay==='${k}'?null:'${k}';render()" aria-label="${nice(k)}, ${p} done">${l?`<i style="opacity:${op[l]}"></i>`:''}<span>${i+1}</span></button>`; }).join('');
  const d7=[...Array(7)].map((_,i)=>addDays(TODAY,i-6)), p7=d7.map(k=>addDays(k,-7)), last30=[...Array(30)].map((_,i)=>addDays(TODAY,-i));
  const act7=d7.filter(dayActive).length, actP=p7.filter(dayActive).length, act30=last30.filter(dayActive).length;
  const lw=weekShift(THIS_WEEK,-1), xw=weekXp(THIS_WEEK), xl=weekXp(lw);
  const qd=(S.quests||[]).filter(q=>q.done), q7=qd.filter(q=>q.done>=d7[0]).length, qP=qd.filter(q=>q.done>=p7[0]&&q.done<d7[0]).length;
  const sd=statDay&&S.days[statDay], sdq=statDay?questsDoneOn(statDay).length:0;
  const [qs,qe]=qRange(THIS_Q), pace=clamp(daysBetween(qs,TODAY)/Math.max(1,daysBetween(qs,qe)),0,1), objs=S.quarters[THIS_Q]?.objectives||[];
  const tr=TRACKS.map(t=>{ const os=objs.filter(o=>o.track===t.key); return os.length?{t,p:os.reduce((s,o)=>s+objPct(o),0)/os.length}:null; }).filter(Boolean);
  const overall=tr.length?tr.reduce((s,x)=>s+x.p,0)/tr.length:0, worst=tr.slice().sort((a,b)=>(a.p-pace)-(b.p-pace)).filter(x=>x.p<1).slice(0,3), nBehind=tr.filter(x=>x.p<1&&x.p-pace<-.05).length;
  const M=S.money, recv=fact('income',THIS_Y+'-01-01',TODAY), owed=agencyOwed(), tot=Math.max(1,recv+owed);
  const bw=[...Array(8)].map((_,i)=>weekShift(THIS_WEEK,i-7)), bm=benchMinsByWeek(), bmax=Math.max(60,...bw.map(w=>bm[w]||0)), bTot=bw.reduce((a,w)=>a+(bm[w]||0),0);
  const xws=bw.map(w=>weekXp(w)), xmax=Math.max(50,...xws);
  const allW=[...new Set([...Object.keys(S.weeks||{}),...Object.keys(S.days||{}).map(isoWeek)])], bestW=allW.map(w=>[w,weekXp(w)]).sort((a,b)=>b[1]-a[1])[0], bestB=Object.entries(bm).sort((a,b)=>b[1]-a[1])[0];
  const hrs=m=>m>=60?(Math.round(m/6)/10)+'h':m+'m';
  const delta=(n,pv,unit)=>{ const d=n-pv; return `<span style="color:${d>0?'var(--good)':d<0?'var(--bad)':'var(--muted)'}">${d>0?'▲ '+d:d<0?'▼ '+(-d):'same'}</span> vs last ${unit}`; };
  const wkLab=w=>{ const m=weekMonday(w); return (w===bw[0]||m.slice(8)<='07'?parseD(m).toLocaleDateString('en-US',{month:'short'})+' ':'')+(+m.slice(8)); };
  const cols=(vals,fmt,color)=>`<div class="cols">${bw.map((w,i)=>`<div class="col" title="Week of ${nice(weekMonday(w))} · ${fmt(vals[i])}"><span class="num">${vals[i]?fmt(vals[i]):''}</span><i style="height:${vals[i]?Math.max(4,Math.round(vals[i]/Math.max(1,...vals,color==='var(--grillz)'?60:50)*100)):0}%;background:${color}"></i><small>${wkLab(w)}</small></div>`).join('')}</div>`;
  return `
  <div class="card sec"><div class="hdr"><h2>XP per week</h2><span class="sub">last 8 weeks</span></div>${cols(xws,v=>v,'var(--fg)')}</div>
  <div class="card sec"><div class="hdr" style="align-items:center"><h2>Consistency</h2><div class="row" style="gap:6px;align-items:center;flex-wrap:nowrap"><button class="btn ghost sm" onclick="statMonthShift(-1)" aria-label="Previous month">‹</button><b style="min-width:92px;text-align:center;font-size:14px">${new Date(sy,smo-1,1).toLocaleDateString('en-US',{month:'short',year:'numeric'})}</b><button class="btn ghost sm" onclick="statMonthShift(1)" ${sm>=TODAY.slice(0,7)?'disabled':''} aria-label="Next month">›</button></div></div>
    <div class="cal cal-h">${['M','T','W','T','F','S','S'].map(x=>`<span>${x}</span>`).join('')}</div>
    <div class="cal">${heat}</div>
    <div class="row between" style="margin-top:10px;flex-wrap:nowrap"><span class="sub" style="font-size:12px;min-width:0">${statDay?`<b style="color:var(--fg)">${nice(statDay)}</b> · ${sd?`${sd.top3.filter(t=>t.done).length}/3 Top 3 · ${Object.values(sd.habits||{}).filter(Boolean).length} habits${sd.checkin?' · checked in':''}`:'nothing logged'}${sdq?` · ${sdq} quest${sdq===1?'':'s'}`:''}`:'Tap a day for what you did'}</span><span class="row" style="gap:3px;flex-wrap:nowrap;font-size:11px;color:var(--muted)">less ${op.map((o,i)=>`<i class="hm-c" style="width:10px;height:10px;${i?`background:var(--good);opacity:${o}`:''}"></i>`).join('')} more</span></div>
    <div class="tag" style="margin:16px 0 8px">Habits · last 7 days</div>
    <div class="dgrid"><span></span>${d7.map(k=>`<span class="dg-h ${k===TODAY?'today':''}" style="padding:4px 0"><b>${parseD(k).toLocaleDateString('en-US',{weekday:'narrow'})}</b><small class="num">${+k.slice(8)}</small></span>`).join('')}
      ${S.habits.map(h=>`<span class="dg-l">${h.icon} ${esc(hShort(h))}</span>${d7.map(k=>`<span class="dg-c">${S.days[k]?.habits?.[h.id]?'<i class="on"></i>':'<i></i>'}</span>`).join('')}`).join('')}</div>
  </div>
  <div class="card sec"><div class="hdr"><h2>Furthest behind</h2><span class="sub">${THIS_Q} is ${Math.round(pace*100)}% gone</span></div>
    ${worst.length?`<div class="stack" style="gap:12px;grid-template-columns:minmax(0,1fr)">${worst.map(({t,p})=>{ const gap=p-pace, lab=gap>=-.05?'on pace':gap>=-.2?'behind':'well behind'; return `<div><div class="row between" style="gap:8px;flex-wrap:nowrap"><span style="min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap">${t.icon} ${t.name}</span><span class="sub" style="white-space:nowrap;font-size:12px">${lab} · <b class="num" style="color:var(--fg)">${Math.round(p*100)}%</b></span></div><div class="pace"><div class="bar" style="height:6px"><b style="width:${Math.round(p*100)}%;background:${t.color}"></b></div><i style="left:${Math.round(pace*100)}%"></i></div></div>`; }).join('')}</div>`:'<div class="empty">🏆 Every goal cleared</div>'}
    <button class="btn ghost sm" style="margin-top:12px;width:100%;justify-content:center" onclick="go('quarter')">See all goals →</button>
  </div>
  <div class="card sec"><div class="hdr"><h2>Money</h2><span class="sub">${THIS_Y}</span></div>
    <div class="row between" style="font-size:13px"><span>Received <b class="num">${money0(recv)}</b></span><span class="sub">still owed <b class="num" style="color:var(--fg)">${money0(owed)}</b></span></div>
    <div class="split"><b style="width:${Math.max(recv?2:0,Math.round(recv/tot*100))}%"></b></div>
    <div class="tag" style="margin:16px 0 8px">Set aside</div>
    ${bucketChart()}
  </div>
  <div class="card sec"><div class="hdr"><h2>Bench time</h2><span class="sub">last 8 weeks · ${hrs(bTot)}</span></div>${cols(bw.map(w=>bm[w]||0),hrs,'var(--grillz)')}</div>
  <div class="card sec"><div class="hdr"><h2>Records</h2></div>
    <div class="home3"><div><b class="num">${bestDailyStreak()}</b><small>longest streak</small></div><div><b class="num">${bestW&&bestW[1]?bestW[1]:0}</b><small>best week XP${bestW&&bestW[1]?' · '+nice(weekMonday(bestW[0])):''}</small></div><div><b class="num">${bestB?hrs(bestB[1]):'0'}</b><small>most bench in a week</small></div></div>
    <div class="help keep note" style="margin-top:10px">🛡️ Streak shields: <b>${shieldsLeft()}</b> of 3. Earn one with a week where all seven days are active; spend one to cover a missed day.</div>
  </div>`;
}
function lazyFold(key, title, sub, bodyFn){ const open=!!dFold[key]; return `<details class="infold" ${open?'open':''} ontoggle="if(dFold['${key}']!==this.open){dFold['${key}']=this.open;render()}"><summary><span>${title}</span><span class="sub">${sub||''} ›</span></summary>${open?`<div class="infold-b">${bodyFn()}</div>`:''}</details>`; }
function vCharacter(){
  routeInit();
  const xp=computeXP(), real=levelFor(xp), lvl=stageOf(real), st=streaks();
  const unlocked=BADGES.filter(b=>S.badges[b.key]).length;
  const have=RINGS.map((r,i)=>[r,i]).filter(([r])=>r.lv<=real), next3=RINGS.map((r,i)=>[r,i]).filter(([r])=>r.lv>real).slice(0,3), ringList=ringAll?RINGS.map((r,i)=>[r,i]):[...have,...next3];
  const l=Math.min(10,Math.max(2,routeEd||Math.min(10,lvl+1))), locked=(S.evo||{})[l], sel=routePicks[l], upto=Object.fromEntries(Object.entries(routePicks).filter(([k])=>+k<l));
  const pure = p => Object.fromEntries([2,3,4,5,6,7,8,9,10].map(x=>[x,p]));
  const look=dbLook(), tabs=[['build','Build'],['custom','Style'],['trophies','Cards']]; if (!['build','custom','trophies'].includes(chMode)) chMode='build';
  const top = (ME_MERGED?'':`
  <div class="card sec"><div class="row" style="align-items:center;gap:16px;flex-wrap:nowrap">
      <div class="avatar ringed" style="cursor:default;--ringc:${ringCss(real)}">${avatarSVG(lvl,'smile',120,S.evo||{})}<span class="lvlpip num">${real}</span></div>
      <div style="min-width:0"><h2>Lv ${real} · ${titleOf(real)}</h2>${titleNow()?`<div class="ttl-now">« ${esc(titleNow())} »</div>`:''}<div class="sub" style="margin-top:4px">${real<45?`${(xpForLevel(lvl*5)-xp).toLocaleString()} XP to the next evolution at Lv ${lvl*5}`:real<MAXLVL?`${(xpForLevel(MAXLVL)-xp).toLocaleString()} XP to Apex`:'Max level'}</div></div></div>
    ${infold('cbuild','Your build',`${[2,3,4,5,6,7,8,9,10].filter(x=>(S.evo||{})[x]).length}/9 picked`,`<div class="stack" style="gap:4px">${[2,3,4,5,6,7,8,9,10].map(l=>{const pk=(S.evo||{})[l]; const it=pk&&EVO[l][pk]; return `<div class="row between" style="font-size:13px;${l>lvl?'opacity:.45':''}"><span>Lv ${evoLevel(l)} · ${it?`${PATHS[pk].icon} <b>${esc(it.name)}</b>`:l<=lvl?'<span class="chip" style="background:var(--gold);color:#1a1200">choose now</span>':`🔒 ${Object.values(EVO[l]).map(o=>o.name).join(' / ')}`}</span>${l<=lvl&&!it?`<button class="btn sm" onclick="openEvo(${l})">pick</button>`:''}</div>`;}).join('')}</div>`)}
  </div>`)+`
  ${ME_MERGED?'':`<div class="seg sec" style="display:flex;width:100%;overflow:hidden">${tabs.map(([k,t])=>`<button class="${chMode===k?'on':''}" style="flex:1;min-width:0;padding:9px 1px;font-size:12px;letter-spacing:-.01em" onclick="chMode='${k}';render()">${t}</button>`).join('')}</div>`}`;
  if (chMode==='custom') return top + `

  <div class="card sec"><div class="hdr"><h2>Rings</h2><span class="sub">${have.length}/${RINGS.length} unlocked</span></div>
    <div class="rings"><button class="ringsw ${S.ring==null?'on':''}" onclick="setRing(-1)" title="Path default"><i style="background:linear-gradient(135deg,#f9ce34,#ee2a7b,#6228d7)"></i><small>auto</small></button>${ringList.map(([r,i])=>`<button class="ringsw ${S.ring===i?'on':''} ${r.lv>real?'lock':''}" onclick="setRing(${i})" title="${r.lv>real?'Locked':r.name}"><i style="background:${r.lv>real?'var(--muted)':r.css}"></i><small>${r.lv>real?'???':esc(r.name)}</small></button>`).join('')}</div>
    <button class="btn ghost sm" style="margin-top:10px;width:100%;justify-content:center" onclick="ringAll=!ringAll;render()">${ringAll?'Show fewer':`Show all ${RINGS.length}`}</button>
    <div class="help keep" style="margin-top:8px">A new ring unlocks at every level between evolutions.</div>
  </div>
  ${bgsCard(real)}
  `;
  if (chMode==='trophies') return top + vCards() + `
  <div class="card sec"><div class="hdr"><h2>Trophies</h2><span class="sub">${unlocked}/${BADGES.filter(b=>!b.secret).length} badges</span></div>
    <div class="home3" style="margin-bottom:12px"><div><b class="num">${bestDailyStreak()}</b><small>best streak</small></div><div><b class="num">${S.wins.length}</b><small>wins logged</small></div><div><b class="num">${allKRs().filter(k=>k.target&&k.current>=k.target).length}</b><small>key results hit</small></div></div>
    ${infold('cbadge','Badges',`${unlocked} unlocked`,`<div class="badges">${BADGES.filter(b=>!b.secret||S.badges[b.key]).map(b=>{ const on=!!S.badges[b.key], myst=!on&&!b.manual; return `<div class="bdg ${on?'on':''}"><div class="ic" style="${myst?'filter:brightness(0) invert(.35);':''}">${PXB[b.key]?`<img class="pxb" src="${PXB[b.key]}" alt="">`:b.icon}</div><div class="nm">${myst?'???':b.name}${b.secret?' <span class="krauto">secret</span>':''}</div><div class="hint">${on?'unlocked '+nice(S.badges[b.key])+' · '+esc(b.hint):myst?esc(BADGE_MYST[b.key]||'Keep going.'):esc(b.hint)}</div>${b.manual?`<button class="btn sm ${on?'ghost':''}" style="margin-top:6px" onclick="claimBadge('${b.key}')">${on?'undo':'claim'}</button>`:''}</div>`;}).join('')}</div><div class="help note" style="margin-top:10px">${BADGES.filter(b=>b.secret&&!S.badges[b.key]).length} secret badge${BADGES.filter(b=>b.secret&&!S.badges[b.key]).length===1?'':'s'} out there. They aren't listed until you trip them.</div>`)}
    ${infold('crew','Streak rewards','write yours',`<div class="help" style="margin-bottom:8px">Write the reward before you start so it's real. Any streak hitting 4 → claim it.</div><div class="stack">${[['review4','🔁 4 Sunday reviews in a row',st.review],['gym4','💪 4 weeks gym 3×',st.gym],['post4','📱 4 weeks posting 2×',st.post],['fullstack','⭐ Full Stack Week (every track ✅)',Object.keys(S.weeks).filter(fullStackWeek).length],['closer','🏁 Quarter closer',Object.values(S.quarters).filter(q=>q.review?.closed).length]].map(([k,l,n])=>`<div><div class="row between"><b style="font-size:13px">${l}</b><span class="chip num ${n>=4||(k==='fullstack'||k==='closer')&&n>0?'t':''}" style="${n>=4||((k==='fullstack'||k==='closer')&&n>0)?'background:var(--gold);color:#1a1200':''}">${n}${k==='fullstack'||k==='closer'?'×':' / 4'}</span></div><input class="inp" placeholder="your reward…" value="${esc(S.rewards[k]||'')}" onchange="S.rewards['${k}']=this.value;commit({skipXp:true})"></div>`).join('')}</div>`)}
  </div>`;
  return top + `
  <div class="card sec"><div class="hdr"><h2>Route builder</h2><span class="sub">preview any build</span></div>
    <div class="row between" style="flex-wrap:nowrap;gap:8px;margin-bottom:10px"><button class="btn ghost sm" onclick="routeEd=${l-1};render()" ${l<=2?'disabled':''} aria-label="Previous evolution">‹</button><div style="text-align:center"><b>Lv ${evoLevel(l)} · ${LEVELS[l-1]}</b><div class="sub" style="font-size:11px">evolution ${l-1} of 9${l>lvl?' · 🔒 not reached':''}${locked?' · locked in':''}</div></div><button class="btn ghost sm" onclick="routeEd=${l+1};render()" ${l>=10?'disabled':''} aria-label="Next evolution">›</button></div>
    <div class="evo-row" style="grid-template-columns:repeat(3,minmax(0,1fr))">${Object.entries(PATHS).map(([k,p])=>`<button class="evo-opt ${sel===k?'on':''} ${locked?'fixed':''}" onclick="routeSet(${l},'${k}')" title="${esc(EVO[l][k].name)}" ${locked&&sel!==k?'disabled':''}>
      <span class="mini">${avatarSVG(l,'smile',64,{...upto,[l]:k})}</span><span class="lbl">${p.icon} ${esc(EVO[l][k].name)}</span>${locked&&sel===k?'<span class="chip" style="background:var(--gold);color:#1a1200;font-size:10px">locked</span>':''}</button>`).join('')}</div>
    <div class="row" style="gap:6px;margin:12px 0;flex-wrap:nowrap"><span class="tag" style="white-space:nowrap">Fill all:</span>${Object.entries(PATHS).map(([k,p])=>`<button class="btn ghost sm" style="flex:1;min-width:0" onclick="routeAll('${k}')">${p.icon} ${p.name}</button>`).join('')}</div>
    <div class="evo-preview" style="position:static">
      <div class="tag" id="routeTag" style="margin-bottom:6px">This route at Lv ${evoLevel(routeLvl)}</div>
      <div id="routePrev" style="width:100%;display:grid;justify-items:center">${routePrevInner()}</div>
      <input type="range" min="1" max="10" value="${routeLvl}" oninput="routeLevel(this.value)" style="width:100%;margin:10px 0 4px;accent-color:var(--accent)" aria-label="Preview level">
      <div id="routeList" class="help keep note">${routeListInner()}</div>
    </div>
    ${['M','E','D'].map(pp=>lazyFold('all'+pp,`${PATHS[pp].icon} All-in ${PATHS[pp].name}`,'every level',()=>`<div class="evo-strip">${[1,2,3,4,5,6,7,8,9,10].map(x=>evoTile(x,lvl,pure(pp),64)).join('')}</div><div class="help keep note" style="margin-top:8px">${[2,3,4,5,6,7,8,9,10].map(x=>`<b>${evoLevel(x)}</b> ${esc(EVO[x][pp].name)}`).join(' · ')}</div>`)).join('')}
    <div class="help" style="margin-top:10px">Nine evolutions, one every fifth level from 5 to 45. You can preview any of them here; a pick only locks when you earn that level.</div>
  </div>
  `;
}
let snapBusy=false;
async function restoreSnap(){ if(!dbHandle){ toast('Cloud snapshots need the app signed in'); return; } if(snapBusy) return; snapBusy=true; try { const s=await dbHandle.doc('okr/auto-backup').get(); if(!s.exists){ toast('No cloud snapshot yet — the first one is taken within a week'); } else { const o=thaw(s.data()); if(!o||o.v!==2||!o.days) toast('The snapshot couldn\'t be read'); else { restorePending=o; render(); } } } catch(e){ toast('Couldn\'t reach the cloud snapshot just now'); } snapBusy=false; }
function habitRestore(id,on){ if (on){ const h=(S.habitsOff||[]).find(h=>h.id===id); if(h){ S.habits.push(h); S.habitsOff=S.habitsOff.filter(x=>x.id!==id); } } else { const h=S.habits.find(h=>h.id===id); if(h){ (S.habitsOff ||= []).push(h); S.habits=S.habits.filter(x=>x.id!==id); } } commit({skipXp:true}); }
// ---- sync status: when each cloud source last reached the phone; red when it's stale ----
let syncSt=null, syncStAt=0;
async function syncStLoad(force){ if (!IS_APP()||!window.native?.syncStatus) return; if (!force && syncSt && Date.now()-syncStAt<5*6e4) return; try { syncSt=await window.native.syncStatus(); syncStAt=Date.now(); render(); } catch(e){} }
function syncRows(){ if (!syncSt) return null; const st=syncSt.stamps||{}, ago=t=>t?(Date.now()-new Date(t).getTime())/36e5:null;
  const fmt=h=>h==null?'never':h<1?'just now':h<24?`${Math.round(h)}h ago`:`${Math.round(h/24)}d ago`;
  const rows=[['📧','Agency email',ago(st.gmail_agency),24],['🏦','Bank',ago(st.era_tx),12],['📸','Instagram',ago(st.ig),48]].map(([i,n,h,lim])=>({i,n,txt:fmt(h),bad:h==null||h>lim}));
  try { const a=mState().agLast; if (a) rows.splice(1,0,{i:'✉️',n:'Newest agency email',txt:nice(a),bad:mAgQuiet()}); } catch(e){}
  const u=syncSt.upload; rows.push({i:'🖼️',n:'Photo uploads',txt:!u?'none yet':u.ok?`working · ${fmt((Date.now()-u.ok)/36e5)}`:`failed ${fmt((Date.now()-u.fail)/36e5)}`,bad:!!(u&&u.fail)});
  if (!syncSt.signedIn) rows.unshift({i:'🔑',n:'Cloud sign-in',txt:'signed out',bad:true});
  return rows; }
function syncCard(){ if (!IS_APP()) return ''; syncStLoad(); const R=syncRows(); if (!R) return `<div class="card sec"><div class="hdr"><h2>Sync status</h2><span class="sub">checking…</span></div></div>`;
  const bad=R.filter(r=>r.bad).length;
  return `<div class="card sec"><div class="hdr"><h2>Sync status</h2><span class="sub" style="color:${bad?'#ff6b6b':'#2fbf71'}">${bad?`${bad} need${bad===1?'s':''} attention`:'all good'}</span></div>
    <div class="stack" style="gap:6px">${R.map(r=>`<div class="row between ss-r"><span>${r.i} ${r.n}</span><b style="color:${r.bad?'#ff6b6b':'var(--muted)'};font-weight:${r.bad?700:500}">${r.bad?'● ':''}${r.txt}</b></div>`).join('')}</div>
    <button class="btn ghost sm" style="margin-top:10px" onclick="window.native?.pull?.();syncStLoad(true);toast('Checking…')">Check now</button></div>`; }
// on Today: one slim warning line only when something is broken
function syncWarn(){ if (!IS_APP()) return ''; syncStLoad(); const R=syncRows(); if (!R) return ''; const b=R.filter(r=>r.bad&&r.txt!=='none yet'); if (!b.length) return '';
  return `<button class="sync-warn sec" onclick="stMode='settings';setTab='app';go('evolve')">⚠️ ${b.map(r=>`${r.n} · ${r.txt}`).join(' · ')}<em>›</em></button>`; }
// problems you told Tega about — one tap copies them for Claude (kept private: the code repo is public, so they never go there)
function fixCard(){ const F=(S.fixes||[]).filter(f=>!f.done); if (!F.length) return '';
  return `<div class="card sec"><div class="hdr"><h2>🛠️ Fix list for Claude</h2><span class="sub">${F.length} open</span></div>${F.slice(-6).reverse().map(f=>`<div class="sub" style="font-size:13px;padding:6px 0;border-top:1px solid var(--line)">${esc(f.text)}<br><small>${new Date(f.at).toLocaleDateString('en-US',{month:'short',day:'numeric'})} · ${esc(f.build||'')}</small></div>`).join('')}
    <div class="row" style="gap:6px;margin-top:8px"><button class="btn sm" onclick="fixCopy()">📋 Copy for Claude</button><button class="btn ghost sm" onclick="fixClear()">Mark all fixed</button></div></div>`; }
function fixCopy(){ const F=(S.fixes||[]).filter(f=>!f.done), t='Tega.exe fix list ('+BUILD+'):\n'+F.map((f,i)=>`${i+1}. ${f.text} [${f.at.slice(0,10)} · ${f.build} · on ${f.view}]`).join('\n'); try { navigator.clipboard.writeText(t); toast('Copied — paste it to Claude'); } catch(e){ toast('Couldn’t copy'); } }
function fixClear(){ for (const f of (S.fixes||[])) f.done=TODAY; commit({skipXp:true}); toast('Fix list cleared'); }
const LIFE_PALS=[['blush','Blush',['#fbedf1','#e9a6b8','#6d8bd1']],['sage','Sage',['#e6f1e6','#98c4a2','#c4855a']],['sand','Sand',['#f8eed7','#e6bd6c','#5e7fae']],['lavender','Lavender',['#eeebfb','#b1a4e3','#de8aa2']],
  ['sky','Sky',['#e5f1fa','#8dbbdd','#df9a6e']],['peach','Peach',['#fdeee4','#f2ad86','#5f9d93']],['night','Night',['#1f222b','#c3a6ee','#7fd1c0']],['pop','Pop',['#ffe3ee','#ff4f8b','#2b59ff']]];
function palSet(k){ S.lifePal=k; commit({skipXp:true}); toast('Circle, Hustle and Learning use '+(LIFE_PALS.find(p=>p[0]===k)||[,k])[1]); }
const palCard=()=>`<div class="tag" style="margin:14px 0 6px">Circle · Hustle · Learning colors</div><div class="pal-row">${LIFE_PALS.map(([k,l,c])=>`<button class="pal-b ${(S.lifePal||'blush')===k?'on':''}" onclick="palSet('${k}')"><i>${c.map(x=>`<b style="background:${x}"></b>`).join('')}</i>${l}</button>`).join('')}</div>`;
function vSettings(){ const sk=document.documentElement.getAttribute('data-skin')||'classic'; let ap='crt', zm=1; try { ap=localStorage.getItem('tega-appr')||(sk==='crt'?'crt':'classic'); zm=+localStorage.getItem('tega-zoom')||1; } catch(e){}
  const phone=IS_APP() ? `<div class="card sec"><div class="hdr"><h2>This phone</h2></div>
    <button class="check ${lockOn()?'on':''}" style="width:100%" onclick="lockSet(${!lockOn()})"><div class="box">${lockOn()?'✓':''}</div><div class="txt">Face ID to open the app</div></button>
    <button class="check ${hwOn()?'on':''}" style="width:100%;margin-top:8px" onclick="hwSet(${!hwOn()})"><div class="box">${hwOn()?'✓':''}</div><div class="txt">Save workouts to Apple Health</div></button>
    <button class="check ${(()=>{ try { return localStorage.getItem('tega-cal')!=='off'; } catch(e){ return true; } })()?'on':''}" style="width:100%;margin-top:8px" onclick="calSet(${(()=>{ try { return localStorage.getItem('tega-cal')==='off'; } catch(e){ return false; } })()})"><div class="box">${(()=>{ try { return localStorage.getItem('tega-cal')!=='off'; } catch(e){ return true; } })()?'✓':''}</div><div class="txt">Put bookings and deadlines in my iPhone calendar</div></button></div>` : '';
  return `${dataCard()}${a11yCard()}${syncCard()}${reportCard()}${sfxCard()}${aiCard()}${fixCard()}${holdTrashCard()}${sageCard()}<div class="card sec"><div class="hdr"><h2>Appearance</h2></div><div class="seg" style="display:flex">${[['crt','Night CRT'],['classic','Classic'],['auto','Match iPhone']].map(([k,l])=>`<button class="${ap===k?'on':''}" style="flex:1" onclick="apprSet('${k}')">${l}</button>`).join('')}</div>
    <div class="tag" style="margin:12px 0 6px">Text size</div><div class="seg" style="display:flex">${[[.9,'S'],[1,'M'],[1.1,'L'],[1.2,'XL']].map(([z,l])=>`<button class="${Math.abs(zm-z)<.01?'on':''}" style="flex:1" onclick="zoomSet(${z})">${l}</button>`).join('')}</div>${sk==='crt'?`<div class="tag" style="margin:12px 0 6px">Character</div>`:''}${sk==='crt'?`<button class="check ${S.pxChar!==false?'on':''}" style="margin-top:10px;width:100%" onclick="pxToggle()"><div class="box">${S.pxChar!==false?'✓':''}</div><div class="txt">Pixel character</div></button>${S.pxChar!==false?`<button class="check ${S.sprite!==false?'on':''}" style="margin-top:8px;width:100%" onclick="sprToggle()"><div class="box">${S.sprite!==false?'✓':''}</div><div class="txt">Animated character</div></button>`:''}`:''}</div>${phone}<div class="card sec"><div class="hdr"><h2>Habits on Today</h2><span class="sub">${S.habits.length} shown</span></div>
    <div class="stack" style="gap:6px">${[...S.habits.map(h=>[h,1]),...(S.habitsOff||[]).map(h=>[h,0])].map(([h,on])=>`<div class="check ${on?'on':''}" onclick="habitRestore('${h.id}',${on?0:1})"><div class="box">${on?'✓':''}</div><div class="txt" style="text-decoration:none;color:var(--fg)">${h.icon} ${esc(h.name)}</div></div>`).join('')}</div>
    <div class="help" style="margin-top:8px">Hidden habits keep all their history.</div></div>${vBackup()}<div class="help sec keep" style="text-align:center">Tega.exe · build ${BUILD}</div>`; }
function vBackup(){
  return backupCard() + `
  <div class="card sec" style="padding:4px 18px">
    ${infold('bksnap','Cloud snapshot',S.lastSnap?nice(S.lastSnap):'none yet',`<div class="help" style="margin-bottom:10px">The app saves a second copy of everything to the cloud once a week${S.lastSnap?` — the last one was ${nice(S.lastSnap)}`:''}. Restoring shows you what's in it and asks before replacing anything.</div><button class="btn ghost sm" onclick="restoreSnap()">Restore from cloud snapshot</button>`)}
    ${infold('bkpaste','Paste a backup','',`<textarea class="inp" id="impTxt" placeholder="paste the copied backup here"></textarea><button class="btn sm" style="margin-top:8px" onclick="importJson()">Import</button>`)}
    ${infold('bkreset','Reset everything','danger',`<div class="help keep" style="margin-bottom:10px">Wipes all data in the app and starts over. Save a backup file first.</div><button class="btn danger sm" onclick="resetAll()">Reset everything</button>`)}
  </div>
  <div class="help keep note" style="margin:4px 4px 0">${dbStatus==='cloud'?'Your data is saved to the cloud and synced across your devices.':'Your data is saved in this browser only right now.'}</div>`;
}
function foldCards(html, order, openKey, subs={}){ const t=document.createElement('template'); t.innerHTML=html; const top=[], folds={};
  for (const el of [...t.content.children]){ const hdr=el.classList&&el.classList.contains('card')?el.querySelector(':scope > .hdr'):null, h2=hdr&&hdr.querySelector('h2');
    if (!h2){ top.push(el.outerHTML); continue; }
    const title=h2.textContent.trim(), subEl=hdr.querySelector(':scope > .sub'), sub=subs[h2.textContent.trim()]||(subEl?subEl.textContent.trim():''); h2.remove(); if (subEl) subEl.remove(); if (!hdr.children.length) hdr.remove(); else hdr.style.justifyContent='flex-end';
    const key='st_'+title.toLowerCase().replace(/[^a-z]+/g,'_'); folds[title]=infold(key, esc(title), esc(sub), el.innerHTML, title===openKey); }
  const names=[...order.filter(n=>folds[n]), ...Object.keys(folds).filter(n=>!order.includes(n))];
  return top.join('')+`<div class="card sec" style="padding-top:6px;padding-bottom:6px">${names.map(n=>folds[n]).join('')}</div>`; }
let ME_MERGED=false;
/* b326: one Character screen. Everything about YOU in one place, four tabs:
   Overview — level, XP, streak/shields/gold/season, and one row per area (level + stat + last 30 days + talent points)
   Skills   — the talent tree right on the page, the 7 areas as tabs (feats one tap away)
   Look     — build, style, rings, backgrounds
   Collection — cards & loot, trophies & titles, quest log, shop, season, bosses, your City
   The avatar (top left), the Lv pill, the area chip on every page and the old links all land here. Nothing was removed — it was moved. */
let chTab='overview';
function charGo(t,a){ try { gSheetClose(); } catch(e){} chTab=t||'overview'; if (a){ skArea=a; try { const A=areaInfo(a); if (A&&!A.trees.includes(skTree)) skTree=A.trees[0]; } catch(e){} } stMode='progress';
  if (view==='evolve'){ render(); window.scrollTo(0,0); } else go('evolve'); }
function charHead(){ const xp=computeXP(), lv=levelFor(xp), lo=xpForLevel(lv), hi=xpForLevel(Math.min(MAXLVL,lv+1));   // streak, shields, gold and season live in the pills up top — not repeated here
  const pct=lv>=MAXLVL?100:Math.round((xp-lo)/Math.max(1,hi-lo)*100);
  // b331: the 30-day shape sits beside you — the overview reads at a glance
  const R=(()=>{ try { return csRadar(statAttrs()); } catch(e){ return ''; } })();
  return `<div class="card sec ch-hd"><div class="ch-hd-r"><button class="avatar ringed ch-av" style="--ringc:${ringCss(lv)}" onclick="levelScene(${lv})" aria-label="Replay your level-up">${avatarSVG(stageOf(lv),'smile',84,S.evo||{})}<span class="lvlpip num">${lv}</span></button>
    ${R?`<div class="ch-rad cs" aria-label="Last 30 days by area">${R}<small>last 30 days</small></div>`:''}
    <button class="iconbtn ch-gear" onclick="stMode='settings';setTab='app';render();window.scrollTo(0,0)" aria-label="Settings">⚙️</button>
    <div class="ch-hd-t"><b>Lv ${lv} · ${esc(titleOf(lv))}</b>${titleNow()?`<div class="ttl-now">« ${esc(titleNow())} »</div>`:''}<div class="ch-xp"><u style="width:${pct}%"></u></div><small class="sub">${lv>=MAXLVL?'Max level':`${(hi-xp).toLocaleString()} XP to Lv ${lv+1} · ${weekXp(THIS_WEEK).toLocaleString()} this week`}</small></div></div>
    </div>`; }
/* b330: one timeline — everything you did, from every page, newest first, coloured by area. Built from the records each page already
   keeps (nothing new is stored, nothing counted twice): wins, gym and stretch sessions, Top 3 done, posts and outreach, art, guitar,
   lessons, days on set, check-ins. */
let actN=7;
function actItems(from){ const out=[], A=k=>AREAS.find(x=>x.k===k)||{c:'#888',n:''}, add=(d,a,ic,t)=>{ if (d&&d>=from&&d<=TODAY&&t) out.push({d,a,ic,t:String(t).slice(0,90)}); };
  try { for (const w of S.wins||[]) add(w.d,null,'★',w.text); } catch(e){}
  try { for (const g of (S.gym||{}).sessions||[]) add(g.d,'BODY','🏋️',g.name||g.title||`Workout${(g.prs||[]).length?` · ${(g.prs||[]).length} PR`:''}`); } catch(e){}
  try { for (const y of (S.yoga||{}).log||[]) add(y.d,'BODY','🌙',`Night stretch${y.mins?` · ${y.mins} min`:''}`); } catch(e){}
  try { for (const [k,D] of Object.entries(S.days)) { if (k<from) continue; for (const t of D.top3||[]) if (t.done&&(t.text||'').trim()) add(k, tTrackArea(t.track), '✓', t.text); if (D.checkin) add(k,'MIND','☀️','Checked in'); } } catch(e){}
  try { for (const l of S.logs||[]) add(l.d, l.kind==='post'?'CONTENT':'MODEL', l.kind==='post'?'📱':'📨', `${l.kind==='post'?'Posted':l.kind==='proposal'?'Sent a proposal':'Outreach'}${l.text||l.t?` · ${l.text||l.t}`:''}`); } catch(e){}
  try { for (const a of S.art||[]) add(a.d,'CONTENT','🎨',a.title||'Art'); } catch(e){}
  try { for (const g of (S.gtr||{}).log||[]) add(g.d,'CONTENT','🎸',`Guitar · ${g.mins} min${g.t?` · ${g.t}`:''}`); } catch(e){}
  try { for (const x of lrSubs()) for (const z of lrSteps(x)) if (z.done) add(String(z.done).slice(0,10),'MIND','📚',`${x.name} · ${z.t}`); } catch(e){}
  try { for (const e of liveBookings()) if (e.t==='job') for (const d of e.d||[]) add(d,'MODEL','📸',`On set · ${e.c||''}`); } catch(e){}
  return out.map(x=>({...x, A:x.a?A(x.a):null})).sort((p,q)=>q.d.localeCompare(p.d)); }
function actFeed(){ const from=addDays(TODAY,-(actN-1)), L=actItems(from); if (!L.length) return '';
  const by={}; for (const x of L) (by[x.d] ||= []).push(x);
  return `<div class="card sec act"><div class="hdr"><h2>Timeline</h2><span class="sub">${actN} days</span></div>
    ${Object.entries(by).map(([d,xs])=>`<div class="act-d"><div class="act-h">${d===TODAY?'Today':d===addDays(TODAY,-1)?'Yesterday':esc(new Date(d+'T12:00').toLocaleDateString('en-US',{weekday:'short',month:'short',day:'numeric'}))}<small>${xs.length}</small></div>
      ${xs.slice(0,8).map(x=>`<div class="act-i" style="--c:${x.A?x.A.c:'var(--muted)'}"><i>${esc(x.ic)}</i><span>${esc(x.t)}</span>${x.A?`<em>${esc(x.A.n.split(' ')[0])}</em>`:''}</div>`).join('')}${xs.length>8?`<div class="sub" style="padding:4px 0 0 34px">+${xs.length-8} more</div>`:''}</div>`).join('')}
    <button class="btn ghost sm" style="width:100%;justify-content:center;margin-top:8px" onclick="actN=${actN>=30?7:actN*2>30?30:actN*2};render()">${actN>=30?'Show less':'Show more'}</button></div>`; }
function charAreas(){ const L=statAttrs(), A30=Object.fromEntries(L.map(a=>[a.n,a])), top=L.slice().sort((x,y)=>y.v-x.v)[0], low=L.slice().sort((x,y)=>x.v-y.v)[0];
  const rows=AREAS.map(x=>{ const I=areaInfo(x.k), a=A30[x.k]||{v:0,sub:''}, stk=Object.keys(T_STAT).find(k=>T_STAT[k].includes(x.k)), f=tFree(x.k);
    const rank=x.k==='MONEY'?(()=>{ try { return moneyRank().r[1]; } catch(e){ return I.rank||''; } })():(I.rank||'');
    return `<button class="ch-row" style="--c:${x.c}" onclick="charGo('skills','${x.k}')" aria-label="${esc(x.n)}, level ${I.lvl}, open its talent tree"><span class="ch-r1"><b>${esc(x.n)}</b><span class="num">LV ${I.lvl}</span><small>${esc(rank)}</small>${stk?`<em>${stk} ${Math.max(0,statVal(stk))}</em>`:''}${f?`<i class="ch-pt">${f} pt${f===1?'':'s'}</i>`:'<i class="ch-go">›</i>'}</span>
      <span class="ch-bar"><u style="width:${a.v}%"></u></span></button>`; }).join('');
  return `<div class="card sec"><div class="hdr"><h2>Areas</h2></div><div class="ch-ar">${rows}</div>
</div>`; }
function charSkillsTab(){ const a=AREAS.some(x=>x.k===skArea)?skArea:AREAS[0].k; skArea=a; const A=areaInfo(a); if (A&&!A.trees.includes(skTree)) skTree=A.trees[0];
  const go=(AREA_VIEW&&Object.entries(AREA_VIEW).find(([v,k])=>k===a)||[])[0], cls=classFor(THIS_Q), cq=classQuest(THIS_Q);
  return `<div class="ch-ats sec" role="tablist">${AREAS.map(x=>`<button role="tab" aria-selected="${x.k===a}" class="${x.k===a?'on':''}" style="--c:${x.c}" onclick="skArea='${x.k}';render()">${esc(x.n.split(' ')[0])}${tFree(x.k)?`<i>${tFree(x.k)}</i>`:''}</button>`).join('')}</div>
    <div class="card sec ch-sk"><div class="row between" style="align-items:baseline;margin-bottom:10px"><div><b style="font-size:17px">${esc(A.n)}</b> <span class="sub">LV ${A.lvl} · ${esc(A.rank||'')}</span></div>${go?`<button class="linkbtn" onclick="go('${go}')">Go to ${esc(A.n==='Social'?'Circle':A.n.split(' ')[0])} ›</button>`:''}</div>
      ${featBar(a)}${tTree(a)}</div>${gForgeStrip(a)}
    ${areaExtra(a)}
    ${cls?`<div class="card sec"><div class="hdr"><h2>Class · ${THIS_Q}</h2><span class="chip">${cls.ic} ${cls.name}</span></div><div class="sub">${esc(cls.sig)}</div>${cq?`<div class="row between" style="font-size:13px;margin-top:8px"><span>🗡️ Class quest · ${esc(cq.label)}</span><b class="num">${cq.n}/${cq.target}</b></div>`:''}<div class="help" style="margin-top:6px">From next season your gear sets do this job — wear all 6 of one set for its class.</div></div>`:''}`; }
/* b331: Look is one screen — your evolutions as a row of nine (picked ones show, the next one glows; tap any to see its three looks),
   then rings and backgrounds. The old Build/Style split and the route builder are gone. */
function charLookTab(){ chMode='custom'; ME_MERGED=true; try { return lookEvo()+vCharacter(); } finally { ME_MERGED=false; } }
function lookEvo(){ const real=levelFor(computeXP()), E=S.evo||{}, L=[2,3,4,5,6,7,8,9,10], nxt=L.find(l=>!E[l]);
  const slot=l=>{ const pk=E[l], cur=l===nxt; return `<button class="lk-s ${pk?'on':''} ${cur?'cur':''}" onclick="lookPick(${l})" aria-label="Evolution at level ${evoLevel(l)}${pk?', '+esc(EVO[l][pk].name):''}"><span class="mini">${pk?avatarSVG(l,'smile',44,E):'<b>?</b>'}</span><small>Lv ${evoLevel(l)}</small></button>`; };
  return `<div class="card sec lk"><div class="hdr"><h2>Evolutions</h2><span class="sub">${L.filter(l=>E[l]).length}/9</span></div><div class="lk-strip">${L.map(slot).join('')}</div>
    ${nxt?`<div class="sub" style="font-size:12.5px;margin-top:8px">${real>=evoLevel(nxt)?`Lv ${evoLevel(nxt)} evolution ready`:`Next at Lv ${evoLevel(nxt)} · ${Math.max(0,xpForLevel(evoLevel(nxt))-computeXP()).toLocaleString()} XP away`}</div>`:''}</div>`; }
function lookPick(l){ const E=S.evo||{}, pk=E[l], real=levelFor(computeXP());
  gSheet(`<div class="hdr"><h2>Lv ${evoLevel(l)} · ${esc(LEVELS[l-1]||'')}</h2><span class="sub">${pk?'picked':real>=evoLevel(l)?'ready':'preview'}</span></div>
    <div class="lk-opts">${Object.entries(PATHS).map(([k,p])=>`<div class="lk-o ${pk===k?'on':''} ${pk&&pk!==k?'off':''}"><span class="mini">${avatarSVG(l,'smile',96,{...E,[l]:k})}</span><b>${p.icon} ${esc(EVO[l][k].name)}</b><small>${esc(p.name)}</small></div>`).join('')}</div>
    <div class="sub" style="margin-top:10px">${pk?'Locked in.':`You pick when you reach Lv ${evoLevel(l)}.`}</div>`); }
function charCollTab(){ const ch=(()=>{ try { return chestsWaiting().length; } catch(e){ return 0; } })(), Q=(()=>{ try { return questLogData(); } catch(e){ return {}; } })();
  const b=(ic,t,sub,on,badge)=>`<button class="ch-tile" onclick="${on}"><span>${ic}</span><b>${t}</b><small>${sub}</small>${badge?`<i>${badge}</i>`:''}</button>`;
  const grid=`<div class="ch-tiles sec">${b('🏆','Trophies & titles',`${titlesAll().filter(t=>t[2]).length} titles`,'gSheetLive(trophiesBody)')}${b('📜','Quest log',`${Q.t3d||0}/3 today`,'questLogOpen()')}${b('💰','Shop',`${(()=>{ try { return goldNow(); } catch(e){ return 0; } })()} gold`,'shopOpen()')}${b(season().ic,'Season',`tier ${(()=>{ try { return seasonTrack().tier; } catch(e){ return 0; } })()}/13`,'seasonOpen()')}${b('⚔️','Bosses','who’s awake',"go('bosses')")}${b('🏙️','Your City','year by year',"go('city')")}</div>`;
  chMode='trophies'; ME_MERGED=true; try { return grid+(ch?`<div class="help note" style="margin:2px 4px 8px">🎁 ${ch} chest${ch===1?'':'s'} waiting below</div>`:'')+vCharacter(); } finally { ME_MERGED=false; } }
function vEvolve(){
  if (stMode==='art'){ stMode='progress'; ctTab='create'; setTimeout(()=>go('content'),0); }
  if (stMode==='backup') stMode='settings';
  if (stMode==='circle'){ stMode='progress'; setTimeout(()=>go('social'),0); }
  if (stMode==='settings' && (setTab==='build'||setTab==='custom')){ chTab='look'; chMode=setTab; stMode='progress'; setTab='app'; }
  if (stMode==='settings' && setTab==='trophies'){ chTab='collection'; stMode='progress'; setTab='app'; }
  if (!['progress','settings'].includes(stMode)) stMode='progress';
  if (stMode==='settings') return `<div class="row between sec" style="margin-bottom:6px"><button class="linkbtn" onclick="stMode='progress';render();window.scrollTo(0,0)">‹ Character</button><span class="st-hd">${bldSrc('place_vault')?`<img class="pb-bld sm" src="${bldSrc('place_vault')}" alt="">`:''}<span class="tag">Settings</span></span></div>`+vSettings();
  if (chTab==='collection') chTab='world'; if (!['overview','skills','look','world'].includes(chTab)) chTab='overview';
  const pts=ptsFree(), T=[['overview','Overview'],['skills',`Skills${pts?` <i class="ch-tp">${pts}</i>`:''}`],['look','Look'],['world','World']]; if (chTab==='collection') chTab='world';
  const seg=`<div class="seg sec ch-tabs" role="tablist" style="display:flex;width:100%;overflow:hidden">${T.map(([k,l])=>`<button role="tab" aria-selected="${chTab===k}" class="${chTab===k?'on':''}" style="flex:1 1 auto;min-width:0;padding:9px 4px;font-size:12px" onclick="chTab='${k}';render();window.scrollTo(0,0)">${l}</button>`).join('')}</div>`;
  const body = chTab==='skills'?charSkillsTab():chTab==='look'?'<div class="evp evl">'+charLookTab()+'</div>':chTab==='world'?vCity():
    gearPanel()+'<div class="evp">'+charAreas()+actFeed()+foldCards(statDrop(vStats(),['Furthest behind','Money','Bench time'])+tellsCard()+rivalCard(), ['Consistency','XP per week','Shadow','Your tells','Records'], '', {Consistency:`${[...Array(30)].filter((_,i)=>dayActive(addDays(TODAY,-i))).length} of the last 30 days`, Records:`best streak ${bestDailyStreak()}`})+'</div>'
    +`<button class="btn ghost sm sec" style="width:100%;justify-content:center;margin-top:4px" onclick="stMode='settings';setTab='app';render();window.scrollTo(0,0)">⚙️ Settings</button>`;
  return seg+body;
}
function vTrophies(){ stMode='settings'; setTab='trophies'; return vEvolve(); }
/* ---------- backup: a file you keep + a weekly cloud snapshot ---------- */
let dlLib=null, restorePending=null, dbHandle=null;
(async()=>{ try { if (window.claude && typeof claude.use==='function') dlLib = await claude.use('downloads'); } catch(e){} })();
async function backupSave(){
  const txt=JSON.stringify(S);
  if (!dlLib){ exportJson(); toast('Saving a file isn\'t available in this view — the backup was copied to your clipboard instead'); return; }
  try { await dlLib.save({filename:`tega-exe-backup-${TODAY}.json`, data:txt}); S.lastBackup=TODAY; commit({skipXp:true}); toast('Backup saved'); }
  catch(e){ const c=e&&e.code; toast(c==='declined'?'Backup cancelled':c==='rate_limited'?'A save prompt is already open':'Couldn\'t save a file here — use Copy instead'); }
}
function backupPick(inp){ const f=inp.files&&inp.files[0]; inp.value=''; if(!f) return; const r=new FileReader(); r.onload=()=>{ try{ const o=JSON.parse(r.result); if(!o||o.v!==2||!o.days||!o.money) throw 0; restorePending=o; render(); }catch(e){ toast('That file isn\'t an Tega.exe backup'); } }; r.onerror=()=>toast('Couldn\'t read that file'); r.readAsText(f); }
function backupRestore(ok){ const o=restorePending; restorePending=null; if(!ok||!o){ render(); return; } S=migrate(o); avatarCache.clear(); lastProg=snapshotProgress(); lastGame=gameBase(true); commit({skipXp:true}); toast('Backup restored'); }
function autoSnap(db){ try { if (S.lastSnap && daysBetween(S.lastSnap,TODAY)<7) return; if (richness(S)<3) return; db.doc('okr/auto-backup').set(JSON.parse(JSON.stringify(S))).then(()=>{ S.lastSnap=TODAY; saveLocal(); scheduleDbWrite(); }).catch(()=>{}); } catch(e){} }
function backupCard(){
  const age=S.lastBackup?daysBetween(S.lastBackup,TODAY):null;
  return `<div class="card sec"><div class="hdr"><h2>Backup</h2><span class="sub">${S.lastBackup?`file saved ${age===0?'today':nice(S.lastBackup)}`:'no file saved yet'}</span></div>
    <div class="help" style="margin-bottom:10px">Saves everything in the app to one file you keep. ${age===null||age>14?'<b style="color:var(--warn)">Worth doing now.</b> ':''}${S.lastSnap?`A cloud snapshot is also kept weekly — last one ${nice(S.lastSnap)}.`:'A cloud snapshot is also kept weekly.'}</div>
    ${restorePending?`<div style="padding:12px 14px;border-radius:var(--r2);background:var(--card2);margin-bottom:10px"><b>Replace everything with this backup?</b><div class="sub" style="margin:4px 0 10px">${Object.keys(restorePending.days||{}).length} days logged · last changed ${restorePending.updatedAt?new Date(restorePending.updatedAt).toLocaleDateString('en-US',{month:'short',day:'numeric',year:'numeric'}):'unknown'}. What's in the app now will be overwritten.</div><div class="row" style="gap:6px"><button class="btn danger sm" onclick="backupRestore(true)">Restore it</button><button class="btn ghost sm" onclick="backupRestore(false)">Cancel</button></div></div>`:''}
    ${rescueCard()}${cloudHist()}
    <div class="row" style="gap:6px"><button class="btn sm" onclick="backupSave()">Save backup file</button><label class="btn ghost sm" style="cursor:pointer">Restore from file<input type="file" accept=".json,application/json" style="display:none" onchange="backupPick(this)"></label><button class="btn ghost sm" onclick="exportJson()">Copy</button></div></div>`;
}

/* ---------- activity log: posts, proposals, outreach → feed the season's goals ---------- */
const safeUrl = u => { u=(u||'').trim(); return /^https?:\/\//i.test(u) ? u : ''; };
const LOGK = {
  post:{label:'Post', icon:'📱', a:'Platform', opts:['TikTok','Instagram','Instagram collab','YouTube','Other'], b:'Link (optional)'},
  proposal:{label:'Proposal', icon:'📨', a:'Client or job', b:'Link (optional)'},
  outreach:{label:'Outreach', icon:'🤝', a:'Who you contacted', b:'Note (optional)'},
};
function logCounts(q){ const [a,b]=qRange(q), L=(S.logs||[]).filter(l=>l.d>=a&&l.d<=b), posts=L.filter(l=>l.kind==='post'), wk={}; for(const p of posts) wk[isoWeek(p.d)]=(wk[isoWeek(p.d)]||0)+1; return {post:posts.length, weeks2:Object.values(wk).filter(n=>n>=2).length, proposal:L.filter(l=>l.kind==='proposal').length, outreach:L.filter(l=>l.kind==='outreach').length}; }
// the log moves the matching key results by the difference since last time, so hand edits to a KR are kept
function syncLogKRs(){ if(!(S.logs||[]).length && !S.logSynced) return; S.logSynced=true;
  for (const [q,Q] of Object.entries(S.quarters||{})){ const c=logCounts(q);
    for (const o of Q.objectives||[]) for (const k of o.krs||[]){ if (k.src) continue; const key=/weeks with 2 posts/i.test(k.text)?'weeks2':/posts published/i.test(k.text)?'post':/proposals sent/i.test(k.text)?'proposal':/outreach/i.test(k.text)?'outreach':null; if(!key) continue; const n=c[key], was=k.logN||0; if(n!==was){ k.current=Math.max(0,(+k.current||0)+n-was); k.logN=n; } } } }
let lgKind=null;
function openLog(kind){ lgKind=kind; const K=LOGK[kind]; let m=document.getElementById('lg'); if(!m){ m=document.createElement('div'); m.id='lg'; m.addEventListener('click',e=>{ if(e.target===m) closeLog(); }); document.body.appendChild(m); }
  m.className='modal'; m.innerHTML=`<div class="card"><div class="row between" style="margin-bottom:12px"><h2 style="font-size:20px">${K.icon} Log ${K.label.toLowerCase()}</h2><button class="x" onclick="closeLog()" aria-label="Close">✕</button></div>
    <form onsubmit="return addLog(event)" class="stack" style="gap:10px">
      ${K.opts?`<select id="lgA" class="inp" style="width:100%">${K.opts.map(o=>`<option>${o}</option>`).join('')}</select>`:`<input id="lgA" class="inp" style="font-size:17px;padding:14px 16px" placeholder="${K.a}" autocomplete="off">`}
      ${kind==='post'?`<select id="lgP" class="inp" style="width:100%">${PILLARS.map(([k,l,ic])=>`<option value="${k}" ${k===('model')?'selected':''}>${ic} ${l}</option>`).join('')}</select>`:''}
      <input id="lgB" class="inp" placeholder="${K.b}" autocomplete="off" ${kind==='outreach'?'':'inputmode="url"'}>
      <input id="lgD" class="inp" type="date" value="${TODAY}" max="${TODAY}">
      <button class="btn" type="submit" style="width:100%;padding:14px">Add</button></form></div>`;
  if(!K.opts) try{ document.getElementById('lgA').focus({preventScroll:true}); }catch(e){} }
function closeLog(){ document.getElementById('lg')?.remove(); }
function addLog(e){ e.preventDefault(); const a=document.getElementById('lgA').value.trim(), b=document.getElementById('lgB').value.trim(), d=document.getElementById('lgD').value||TODAY; if(!a){ document.getElementById('lgA').focus(); return false; }
  const pl=document.getElementById('lgP')?.value; (S.logs ||= []).push({id:uid(), d: d>TODAY?TODAY:d, kind:lgKind, a, b, ...(lgKind==='post'&&pl?{pillar:pl}:{})});
  if (lgKind==='post'){ const h=S.habits.find(h=>/post/i.test(h.name)); if(h) ensureDay(d>TODAY?TODAY:d).habits[h.id]=true;
    if (a==='Instagram collab'){ const G=S.ig||(S.ig=thaw(IG_SEED)); const link=safeUrl(b)?b.split('?')[0]:'collab-'+uid(); G.posts=[{ts:d>TODAY?TODAY:d,type:'COLLAB',collab:1,cap:'Collab post',link,views:0,reach:0,likes:0,comments:0,saves:0,shares:0},...(G.posts||[]).filter(x=>x.link!==link)]; } }
  closeLog(); commit(); toast(`${LOGK[lgKind].icon} ${LOGK[lgKind].label} logged`); return false; }
let lgDelArmed=null;
function delLog(id){ if(lgDelArmed!==id){ lgDelArmed=id; toast('Tap ✕ again to remove'); setTimeout(()=>{ if(lgDelArmed===id) lgDelArmed=null; },3000); return; } lgDelArmed=null; S.logs=(S.logs||[]).filter(l=>l.id!==id); commit({skipXp:true}); }
function logsCard(){ const c=logCounts(THIS_Q), recent=(S.logs||[]).slice().sort((a,b)=>b.d.localeCompare(a.d)).slice(0,5);
  return `<div class="card sec"><div class="hdr"><h2>📝 Log</h2><span class="sub">${[c.post&&`${c.post} posts`,c.proposal&&`${c.proposal} pitches`,c.outreach&&`${c.outreach} outreach`].filter(Boolean).join(' · ')||THIS_Q}</span></div>
    <div class="row" style="gap:6px">${Object.entries(LOGK).map(([k,K])=>`<button class="btn ghost sm" style="flex:1" onclick="openLog('${k}')">${K.icon} ${K.label}</button>`).join('')}</div>
    ${recent.length?`<div class="stack" style="margin-top:10px;gap:6px;grid-template-columns:minmax(0,1fr)">${recent.map(l=>{ const K=LOGK[l.kind]||LOGK.post, u=safeUrl(l.b); return `<div class="row between" style="gap:10px;flex-wrap:nowrap;font-size:14px;padding:10px 12px;border-radius:var(--r2);background:var(--card2)"><span style="min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap">${K.icon} <b>${esc(l.a)}</b> <span class="sub">· ${nice(l.d)}${l.b&&!u?' · '+esc(l.b):''}</span></span><span class="row" style="gap:8px;flex-wrap:nowrap">${u?`<a href="${esc(u)}" target="_blank" rel="noopener" style="font-size:12px">open</a>`:''}<button class="x" onclick="delLog('${l.id}')" aria-label="Remove">✕</button></span></div>`; }).join('')}</div>`:`<div class="help" style="margin-top:10px">Log a post, a proposal or an outreach and the matching goal on the Quarter tab moves by itself.</div>`}</div>`; }

/* ---------- bucket history: one point per day the balances change ---------- */
function recordBuckets(){ const M=S.money, s=M.s; M.hist ||= []; const A=(M.budget.accounts||[]).filter(a=>a.bal!=null);
  const p={d:TODAY, ef:bal('ef'), tax:bal('tax'), roth:+s.rothYtd||0, cu:+s.cushNow||0, house:bal('house'), net:A.length?Math.round(A.reduce((a,x)=>a+x.bal,0)):null};
  const same=(a,b)=>a&&['ef','tax','roth','cu','house','net'].every(k=>a[k]===b[k]); const last=M.hist[M.hist.length-1];
  if (last && last.d===TODAY){ const prev=M.hist[M.hist.length-2]; if (same(prev,p)) M.hist.pop(); else M.hist[M.hist.length-1]=p; }
  else if (!same(last,p)) M.hist.push(p);
  if (M.hist.length>500) M.hist.splice(0, M.hist.length-500); }
const setAside = p => p.ef+p.tax+p.roth+p.cu+p.house;
function bucketChart(){ const H=(S.money.hist||[]); if (H.length<2) return `<div class="help">Tracking started ${H[0]?nice(H[0].d):'today'}. A line appears here once your bucket balances change on another day.</div>`;
  const W=320, Ht=90, pad=6, t0=parseD(H[0].d).getTime(), t1=Math.max(parseD(TODAY).getTime(), t0+864e5), vmax=Math.max(1,...H.map(setAside)), x=d=>pad+(parseD(d).getTime()-t0)/(t1-t0)*(W-2*pad), y=v=>Ht-pad-(v/vmax)*(Ht-2*pad);
  let dp=''; H.forEach((p,i)=>{ const X=x(p.d).toFixed(1), Y=y(setAside(p)).toFixed(1); dp += i ? ` H${X} V${Y}` : `M${X} ${Y}`; }); dp += ` H${(W-pad).toFixed(1)}`;
  const lastP=H[H.length-1];
  return `<svg viewBox="0 0 ${W} ${Ht}" style="width:100%;height:auto;display:block" role="img" aria-label="Money set aside over time, now ${money0(setAside(lastP))}"><line x1="${pad}" y1="${Ht-pad}" x2="${W-pad}" y2="${Ht-pad}" stroke="var(--line)" stroke-width="1"/><path d="${dp}" fill="none" stroke="var(--good)" stroke-width="2" stroke-linejoin="round" stroke-linecap="round"/>${H.map(p=>`<circle cx="${x(p.d).toFixed(1)}" cy="${y(setAside(p)).toFixed(1)}" r="7" fill="transparent"><title>${nice(p.d)} · ${money0(setAside(p))}</title></circle>`).join('')}<circle cx="${(W-pad).toFixed(1)}" cy="${y(setAside(lastP)).toFixed(1)}" r="4" fill="var(--good)" stroke="var(--card)" stroke-width="2"/></svg>
    <div class="row between" style="font-size:11px;color:var(--muted);margin-top:4px"><span>${nice(H[0].d)} · ${money0(setAside(H[0]))}</span><span>today · <b class="num" style="color:var(--fg)">${money0(setAside(lastP))}</b></span></div>`; }

/* ---------- weekly recap ---------- */
function weekRecap(w){
  const days=weekDays(w).filter(k=>k<=TODAY), D=days.map(k=>S.days[k]).filter(Boolean);
  const t3w=D.reduce((a,d)=>a+d.top3.filter(t=>t.text.trim()).length,0), t3d=D.reduce((a,d)=>a+d.top3.filter(t=>t.done).length,0);
  const hab=S.habits.map(h=>[h, days.filter(k=>S.days[k]?.habits?.[h.id]).length]);
  const quests=(S.quests||[]).filter(q=>q.done&&isoWeek(q.done)===w).length;
  let bench=(benchMinsByWeek()[w]||0);
  const landed=fact('income',...wRange(w));
  const flex=fact('spent',...wRange(w));
  const L=(S.logs||[]).filter(l=>isoWeek(l.d)===w), posts=L.filter(l=>l.kind==='post').length;
  const slipped=[]; const zero=hab.filter(([,n])=>n===0).map(([h])=>h);
  if (t3w>t3d) slipped.push(`${t3w-t3d} Top 3 item${t3w-t3d===1?'':'s'} written but not done`);
  if (zero.length) slipped.push(`No days of: ${zero.slice(0,4).map(h=>h.name).join(', ')}${zero.length>4?` +${zero.length-4} more`:''}`);
  if (posts<2) slipped.push(`${posts} of 2 posts`);
  if (!bench) slipped.push('No bench time');
  const low=hab.slice().sort((a,b)=>a[1]-b[1])[0];
  const focus = !bench ? 'One bench session, timer on' : posts<2 ? 'Two posts published' : low && low[1]<3 ? `${low[0].name} on 3 days` : 'Same again — hold the streak';
  return {active:days.filter(dayActive).length, n:days.length, t3w, t3d, habDone:hab.reduce((a,[,n])=>a+n,0), quests, bench, landed, flex, posts, props:L.filter(l=>l.kind==='proposal').length, out:L.filter(l=>l.kind==='outreach').length, slipped, focus, best:hab.slice().sort((a,b)=>b[1]-a[1])[0]};
}
function recapCard(w, slim){ const r=weekRecap(w), rv=week(w).review||{}, hrs=m=>m>=60?(Math.round(m/6)/10)+'h':m+'m';
  const tile=(v,l)=>`<div class="stat"><b class="num">${v}</b><small>${l}</small></div>`;
  return `<div class="card sec" style="margin-top:14px"><div class="hdr"><h2>Week recap</h2><span class="sub">${nice(weekMonday(w))} – ${nice(addDays(weekMonday(w),6))}${w===THIS_WEEK?' · so far':''}</span></div>
    ${slim?'':`<div class="grid g4 acct-tiles" style="margin-bottom:12px">${tile(`${r.active}<span class="sub" style="font-size:14px;font-weight:600"> /${r.n}</span>`,'active days')}${tile(`${r.t3d}<span class="sub" style="font-size:14px;font-weight:600"> /${r.t3w}</span>`,'Top 3 done')}${tile(r.habDone,'habit ticks')}${tile(r.quests,'quests cleared')}</div>`}
    <div class="row" style="gap:6px;margin-bottom:12px">${slim?`<span class="chip">Top 3 ${r.t3d}/${r.t3w}</span><span class="chip">⚔️ ${r.quests} quest${r.quests===1?'':'s'}</span>`:''}<span class="chip">◆ Bench ${r.bench?hrs(r.bench):'0'}</span><span class="chip">📱 ${r.posts} post${r.posts===1?'':'s'}</span><span class="chip">📨 ${r.props} proposal${r.props===1?'':'s'}</span><span class="chip">🤝 ${r.out} outreach</span>${r.landed?`<span class="chip">💵 ${money0(r.landed)} landed</span>`:''}<span class="chip">Spending money ${money0(r.flex)}</span></div>
    ${r.best&&r.best[1]?`<div style="font-size:14px;margin-bottom:8px"><b>Held up:</b> ${r.best[0].icon} ${esc(r.best[0].name)} on ${r.best[1]} day${r.best[1]===1?'':'s'}</div>`:''}
    ${r.slipped.length?`<div class="tag" style="margin-bottom:6px">What slipped</div><ul style="margin:0 0 12px;padding-left:18px;font-size:14px;line-height:1.6">${r.slipped.map(x=>`<li>${esc(x)}</li>`).join('')}</ul>`:`<div style="font-size:14px;margin-bottom:12px">Nothing slipped. Clean week.</div>`}
    <div class="row between" style="gap:10px;padding:12px 14px;border-radius:var(--r2);background:var(--card2);flex-wrap:nowrap"><div style="min-width:0"><div class="tag">Next week’s one thing</div><b>${esc(r.focus)}</b></div>${rv.oneThing===r.focus?'<span class="chip">✓ set</span>':`<button class="btn sm" onclick="setReview('${w}','oneThing',${JSON.stringify(r.focus).replace(/"/g,'&quot;')})">Use it</button>`}</div></div>`; }

/* ---------- TROPHIES ---------- */
function claimBadge(k){ if(S.badges[k]) delete S.badges[k]; else { S.badges[k]=TODAY; toast('🏆 '+BADGES.find(b=>b.key===k).name); confetti(); } commit({skipXp:true}); }
function exportJson(){ const txt=JSON.stringify(S); const ok=()=>toast('Copied'); if(navigator.clipboard?.writeText) navigator.clipboard.writeText(txt).then(ok).catch(()=>fallbackCopy(txt)); else fallbackCopy(txt); }
function fallbackCopy(t){ const ta=document.createElement('textarea'); ta.value=t; document.body.appendChild(ta); ta.select(); try{document.execCommand('copy');toast('Copied');}catch(e){toast('Select and copy manually');} ta.remove(); }
function importJson(){ try{ const o=JSON.parse(document.getElementById('impTxt').value); if(o.v!==2) throw 0; S=migrate(o); commit({skipXp:true}); toast('Imported'); }catch(e){ toast('That isn\'t a valid backup'); } }
let resetArmed=false; function resetAll(){ if(!resetArmed){ resetArmed=true; toast('Tap Reset again to wipe everything'); setTimeout(()=>resetArmed=false,3000); return; } S=seed(); evoSnooze=false; closeEvo(); commit({skipXp:true}); }

/* ---------- theme ---------- */
function toggleTheme(){ const r=document.documentElement; const dark = r.getAttribute('data-theme')==='dark' || (!r.getAttribute('data-theme') && !matchMedia('(prefers-color-scheme: light)').matches); r.setAttribute('data-theme', dark?'light':'dark'); try{localStorage.setItem('okrquest-theme', dark?'light':'dark');}catch(e){} }
try{ const t=localStorage.getItem('okrquest-theme'); if(t) document.documentElement.setAttribute('data-theme',t); }catch(e){}
function skinGet(){ let k=null; try{ k=localStorage.getItem('okrquest-skin'); }catch(e){} return k || (S&&S.skin) || 'crt'; }
function skinSet(k){ document.documentElement.setAttribute('data-skin',k); try{ localStorage.setItem('okrquest-skin',k); }catch(e){} if (S){ S.skin=k; commit({skipXp:true}); } else render(); }
try{ document.documentElement.setAttribute('data-skin', (localStorage.getItem('okrquest-skin'))||'crt'); }catch(e){ document.documentElement.setAttribute('data-skin','crt'); }

/* ---------- boot ---------- */
evalBadges();
lastProg = snapshotProgress(); lastGame=gameBase();
(function recapWhenReady(n){ setTimeout(()=>{ if (!dbReady && dbStatus!=='local' && n<20) return recapWhenReady(n+1); try { seasonRecapCheck(); } catch(e){} }, n?1500:3500); })(0);
render();
if (!PXA.me) loadDiceBear();   // b302: your pixel avatar doesn't need it; it was an extra full redraw + a CDN fetch on every start
try { screen.orientation?.lock?.('portrait').catch(()=>{}); } catch(e){} // honored on Android in fullscreen/PWA; silently ignored elsewhere
var _dbSettled=false; const _settle=()=>{ if(_dbSettled) return; _dbSettled=true; render(); };
if (window.claude && typeof claude.use === 'function') initDb().finally(_settle); else _dbSettled=true;
setTimeout(_settle, 12000);

// b270: text boxes that grow to fit what you type (nothing gets cut off); Enter saves instead of adding a line
(function(){ const fit=t=>{ if (!t.isConnected) return; t.style.height='auto'; t.style.height=(t.scrollHeight+2)+'px'; };
  const all=()=>document.querySelectorAll('textarea.grow').forEach(fit);
  document.addEventListener('input',e=>{ if (e.target.matches&&e.target.matches('textarea.grow')) fit(e.target); });
  document.addEventListener('keydown',e=>{ if (e.key==='Enter'&&!e.shiftKey&&e.target.matches&&e.target.matches('textarea.grow')){ e.preventDefault(); e.target.blur(); } });
  new MutationObserver(()=>requestAnimationFrame(all)).observe(document.documentElement,{childList:true,subtree:true});
  addEventListener('resize',all); })();

// b273: every emoji on screen shows as its PixelLab pixel icon (🛡️ uses the streak-shield art)
window.PXM={"wyrm":"data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAABwAAAAcCAYAAAByDd+UAAAE80lEQVR42tWWaUyUVxSGn3FAREAZxoEiAzJsFquyBEowYBfqbkVtEDRVsbXxT13axjYNAWpbrNVAtKY0UbZ0JBE0TUpqhdZiFVvFYFlMBBGGxYEBBhl2pANz+2NkLNUoVNKk59d37j3fee/53nPe78J/bJJneTnA8zkBMDg8gzu6xgnlmjaZ5I6zXcWYH7t8jSi7vI0Pt7kzNK1naj9D7PI1oig1RPgqAwVAQlyQMHatF0WpIWKsyin9pL7KQMFoN/ckJgDar8WRn3GRW7UjXKixp7SiZMLUWE0kaEg04ejmwebjCwDo0OgpuNDPz40DvBoRSmlFCVMGqHSTieizK8etrT5czr2mNtw3BXGn9vqk6Hlq0wx7Kx5Zi0j0Rx4TZHb8nAgLjBRTVqGxsg+VmE2DxNyJ+R/dYLTuPqYBI/N2+CO1hc66uqmrUOnrbAG7WtBO8+cDyHqNVPbIkNo+SOJgMzWAUfGrRPxX4RawEb2Juada6Nqi4/DVAEvcWPeOmWKpnyhKDRHe9q5i0hWq82sBGB2C5jO3sarxY8uOzVwtaGd0CPrUXfg6z7PEO852FUu3q9hfbY9d3Hxil/iLCc/h/uSjIvNkGqYBIwDdPTpJwOpAIQ1wQpNezTQ7a2S9Rur7dZJ/CoWtUkFZVTnSCDlBvR7kZOVIJq2lTnM9hGnAiNLXGYDpy+Ro0qtZERZM3k/nHsm1MCRATF8mp+PbcrQtBsmktBRgmacd+ptbSd1sjcvCuQB4xMynxqqFKJVqHGe+rp6i7EoGAIPCYXJKM3batIPBAHT2SDC4DhO+zuXBrisA+kwd3qcRhlnWOGz34oPyNEaH/sXfQukmE9o7HTh7KejQ6MlqnoPKx5qSTB1X8totcZFvu2KYZY17oJOlswH2btvwZMDcpFAxYnQVxq71IjcpVACseMER7GtZHX8ex0gTdTeNaH/UILWFkkwdLyk9AXDf5EP/5YeHuJtfR/KhY5LHAu5PPirej3ESsYlaRF8YxdlastSdfHriS6oXuKBQlfLiO9GWRKYBI5r0anS1rVzSNo6rFkCTXk1Xa7PksWMRu8RfjCoj2fB8OZt2voL6i0LqDVJO/9BGb7ADxso+sxikLeb2N200V3WQUR/PofTScTy1/qFl+FofiulmBQqIXA7A2fwTD8ciIS5IJOacwEq6jvbfVrJ0bSEAtw0g+sJQJ2goqjSyIsCaY+c72LvKGRuFDbsz2hnpNFrA/Bf44Ok8C8e2Jna958ii6DnmjX4/OjR63F7OlljlJoWKja+1Ih1MobFKxuW8G4QsdiT3UjcjowVoq7YDVpRVdVPTKshO9kHfdZ+oPVpiE8Ff5cLHr5vYmuJFcbaWqD1mIff36OeThmH8VTYsioZfi1vMHCalabEON6FO0DDPay0paj1vvWFnnhnpOtK/bqPeIDUftFNCdcMwCqcZAOR9piTYY5jcwj6Ks7WWSqtOeWPqG+ZGdT2L36ynqcosj2GBkUIydoUwdT8kvObWVorPFNPZY6Y4S93J6IicIbktu8J7LNW01P0JQIpaj6diBoWXYrj5y+9UXO+18D9mc3x8KK0okViaZue7By0q0XDuJI36+5Zgd5kbPtEbAbiYc/yRMXolfjd133/HXUPLOIBFEassvkw+kyMH9kkkTxLuv/uGe4NPFQiZfKbl+ciBfc905/3/2l9k0wiCxbdrQgAAAABJRU5ErkJggg==","spider":"data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAABwAAAAcCAYAAAByDd+UAAADnklEQVR42u2Vf0icdRzHX4+7oa49jOKZzz1Ob152eZzjzqmg5vQfdyoJFjhihWXGoFhQfwRB1BpFIxhJUKAtinKx6I/W2I9KXYL/DHTpMFOnuOE4d97uOBN3Zt5wfvqjnqc77opkQf/4/uv5fvj8+n4+7/f3gU1sYoNQNuJs1wwxv9fi6wDYMjO4FQ396zy2f0q+Fl8nGgsrAJqqi7PQRX1JJQ+WFABw8uwZVhbjrMXXxfQDcOS55c7qUtpGUgztB9rkfG8PHcePMtA/xPneHnzVXox5nVBumJXFONvuz2RieJy1+DplOeXc1mLMTE4TjYWVqopaaW6o4YfLl4kH4VpoPKlwSkFN1cVX7QVgYnich4w9XAuN83zL0/SNDvLxhXxGl0/x6cAf/pnvNDGXFSISCOKr9vLTpTHcBV6mbozh8hThzncydPVnJieupI69u6tTHHlu0VRdNFWXhsIm0VRd6hr90t3VKZqqS2DhO9FUXe7Ltkl9L6Kpuhxqb5G6Rn9SjLmWqopaSayRkXh45dW3AIjGwko0FlZGIsMA7Nu9l/lQEIBnzj3Kb2sLXL15zoq7G9uOY3suACORYWvvt6IhZfb6DO0H2iRtQYDAzSnFrhmiqbpFhL7RQXKNXbg8Rfx42MYbv+xkaf0Ulx634fIUsUVdZmZ63mpWU3Wxa4bYNUOmp8b4fqAv9YYNhU1iksa3o5RGpz9JBl++9y3NDTU8efAxAJ748Bu83keoL6lkNnQ7hQMvH36OB3SDQuee9KTRVF06jh/lyLEPWFlaxJaZgW9HKXNZIfJXDSr3FxNYCFusBSyCFCg6V+5OEgkEyXHsIhIIWg0cqX6JE3OnLdIoAFUVtfLCswf56POvcOc7+ezrbkt7AC5PEcWenayOZHM9O8DM5DSmfWl5mUggiMtTZNnNVZhafvGpNrL0rbz29jHFSmwGm51oqi5lOeWYxElMWJZTzq/b7jB1Ywwg6VaNTj89sxeTHgxftZeJ4T/12N3VKYfaWwTg3TdfFwBPcam0elvF3KEplcTxO/LcSWfT164Z0uptteRg1wxx5LmlqqJW2g+0iWIWiASCSV0ljiZxCkDSSJsbauh4/5OU2HTx0Vj4r5EmBjQ6/YRyw/T3XFTSPd77c+vY+vAW+geHLCkl+tU1+mXf7r2cOP2FxVC7ZkjaR15Tdenu6pRESWwUds342xwZ6QJOnj1zz/+9DeW4l9v9lzk2sYn/B78DPr+669l1QaYAAAAASUVORK5CYII=","fog":"data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAABsAAAAbCAYAAACN1PRVAAADfElEQVR42u2V329aZRjHPweWczBUbBdWCqWWGeAouKbLsnVzMjpIaufwYos3zptdeNmYLNFkd96aXfgveK1xMZk/wuq22ulitgQ1EGgPJV3J6CjJ4vCEOiBhrxcLByhQqdmdPsmbnPP8ON/n+T7v8xz4T8pW6LLYCl0Wz8vXtFswwJsbXw+UWKQY74jrJdI/AeUeaNKgTHgnVPGz5xwAYz99Kg1UWXT1q39Fu6y8sGt8F5htaFhcMZ0AQKk29gRWrz0B4IrpBE67QwzcM4Cbr75LwDttBDntDmEbGu44Tdt08JhBYT/Zt1OhV8oSVkQiu8kR/zi3nPMcLhcFwOSkimw2U2+0Ks5oSWG1KMT3RwBIZDcBKD4qDdazDxqLXbrjR8MAXDgzy8VYlIuxKNVqlWhobqD4vmDFRyXpve1vSGQ3mf/jFuGTcyiy0pee40fDHF753ADqVVVPGtvl4xdTTHkPtW6b2YxeeWK8WywWI4nwyTki6Tjb1Rp7mjOn3SFGhp1MBQ912R4WC8azy+nusNXqNbS1LIWtjWe9343G5m3brtZQfX4AkulUF0DzNGWjkGf5ziKKrBhxO29rB41zs2+J6l916o0GGS2JIisk0yni4zagwXw61bPS5TuL3A2qEFQ7fALqFLLZDCBu31uSjMoC3mlxPvwGF87M9uR69NIC8XEbqzmtQ59Mp7gbVBm9tNAVU61WiYVmiIVmOHXstAAweSdU8eH75/jx9xzX76U7PqT6/LyeSCIipzkQiXDNbjEAW1VDxRtgflNH9fk7ErqR+I1fMuvEQjM47Q4heSdU0dxpTSlsbeAe86D6/CiywmpOw2a1GsOc0ZIE1Cn0P3Xs+0eoNxp43JMArOY01vNZ3GOejm8+LhfZl3ugSbahYfHKpJ/1fLbvtb1+40scLh+lh2s4XD6Wlq7icPlI/PoDDpfPAGtPuNm7jJZEr5QlU3NFlUp59EpZ0itlyWp5NjvaWpZavcbBlz04XD4WPrpGYuUpVotCYuUpn3yWxuHy8Xb0HYPa9rWnV8pSPq8ZY9D3X2UbGhY7qZAVmdEDI63sCyWD8na69rxB9EpZsr1kExktiXvMY9Cynm/5NBlo0ma1KH2BdgW7vZwQALGzUUP37Xc3u/xiZ6PIigzAF1e/BxCnwkekgdfVTsDsyn38rx3s69du7wf0vzw3+Ru3EnsGeB+5agAAAABJRU5ErkJggg==","warden":"data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAB0AAAAdCAYAAABWk2cPAAAERUlEQVR42q2WbUibVxTHf2nHxGgwoK4mTFt0wwZZpI+juOpkkWX9kA+NTCdEhhtOxMLooH4bhda9wEClpWAUJ1thCrbC7NhgrVCL085tms1I0CE6l7RGp4F02rTq6N2X3ktcp4kv98vz3Bfuuf9z/ud/DuxiFDnqRZGjXrDL8cxODmdmlwgAs8lMa7OLYtuCAPjd87Vu343mamUCoKrSSUd7JwDutiEi4RCeX7/A6coQAMPfueMyfiAeV1o1DYCunr6n9k+f7eZkSSF93Q3qcXtCKi/xejykmTLwT/qoravBkn+Y117JBHiC3I67bYihgSaKbYhY7j4Qz8uqKp0A1NbV0NHeydXeH3C3DdHR3klLa6M6524b2ltMjen5IhIO4Q+H6AouUFXp5MbgCBL5fHAegMnxP2ltdgFQbGtQhAvMDup2hVRvTCXLkrcpnoWldiLh0CZXF9saFMo0U8be2bscXFAu7urp44P3KwGoKFjH5irG6Wp6EssGqiqdTEz78U/69sbeuSlvFGHg4uUeAGyudzh9thsA7di7AHxyoZF9SZnEpGTG7rYAEAmHGB24yXxwnts/BpgPzitUY3dbSExK3h9xMBhSsFDN5OoVAJ5PcioC+Sd9at2SXI29tDwuo7pYspdlyVNoArODutXn/hCW5Or/nReW2hm51c92zN3WvQn6HFFbV4Pv5zvojanqEdJA9FxvTKWltRGvx0NhqT2mMm1pdC0yo5PkATaJwH/Hx5+e4eLlHhYDs4zc6o9ZAHSxZHAxMIvBkILemIpV03jpxSzF5Nq6GsVsvTGVSDhEliUvpvBvq0gyN+emvLBwT+1JY5b8wyqFFgOz2E+V09rsQjvm21aRdPEI/tyUlyNHrWpdqk60cLQ0tZB3/ARmk5lrn5/bveBHwiH1vxiYVQZkKauqdJJmylASKR+x65SJLtwT0376r/diP1WuhN5sMgPwVvmr1L59hkOZ2ci623+9l/DS+JZ3H9yqcJc5Xuen4WGeTUnjm+4v+WdjnbWNx+gNyZwsKeT8hw70oTEuffULS/cCLAcDrG08ZjEY5DdPJ3cmNs4HpkcvxO1e6SaZewArBwsUwhuDI7jbhpj6+wUA/nqUq8Jh1TScrqadd3rXvr8tihz1ouK9j0SCPkdIsUjQ54jM7BJx1X1OPPK9KTKzS4Rcz9XK1LfIUS+W7s+Ixs+uiLhiKnMz7/gJRgdushaZ0UUrTCQcUgoV/S+7wgR9jnjZ9sYm6YybSMb0fBFeGtcZ0/PFocxs0kwZLAcXFIsBHj5Y5chRK1ZNw+vxMDflZS0yo0vQ54i1yMzOO4do9smmTLIzvDSuCy+N6xKTkrFqGiO3+rFqmipt2xmMKQ4SscGQouYrK/fVg+SedLFEuqfSVuSoF2aTmYqCdS59u4x/0vdUjKT7Zcc4Me2PqUjbbkrmyg5iq4Q3pueLhw9WY56T418YnAyK/TBV7QAAAABJRU5ErkJggg==","hermit":"data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAB4AAAAeCAYAAAA7MK6iAAAEg0lEQVR42q2Wb0xTVxjGf5dboSoLfxU6LaYZY4GLUWITsoIxS/zAFjMdLlm2yUyWGDaN0cVMs5ElZoQtcTExIYsz++SmWUycJvvDgJg45dLhViMbLQ1aUgGhMCiUrGMIvbn7gPdCpfe2zJ1P957zvuc5z3Pe874vmAxH0VbVUbRVTbQmlbhUqcSlGvkVO5yq2d5pRgvFDqeaVW43dCzMz+fh/FzCNVG08OrHBzA6mCFwscOpVte/zvTYJMHBbiGRzejEhOGhAkGP0PrND6SV2zBSbMUSazLvO3te3Vy7VzVjZbaPxUiqzFIbxaJFDQQ9gqaCtj4zOwNAfrmTP73f4yjaqoqiBc1Ws88stTEfCCc8lGB2x5mlNqL+EACKEiNvh0S49z4bnVsA2F9bxfkrnQCE2n+N89d8lx4mJeCl4C+8IXHtyj2iA6Nkbirkrd0uvnP3A1BVvYUfr7Yjzs6hWNN133/uDBiCJgXW7nNmdoaNL7qIjI9xpL6Wi52DvFlVBMDFzkE22J5moPsW+2uraDrwGYBhUKYMrAVJpvMZALLXFdBweB89t38BYPO252lqvrDAcmaa8A1fUlDD4ErEOOrpRxQtbKt38WA4qEsNEBkfI+rp1wOz2OFUzWROylgqcanvNR9CvjNKf3BhY0vBQlKpfDYXgE75dyLjY3F+GWutSZmbMn44P8cXF1oI3/DFzR9srKPl3qQeXJcazsY7PrqW/5QydfC/Z/Xvl2Q/q7dv0GWe8ri5dOYr9vj97PH7WclIescZa61EH4Eet/ngUwmAlupS/TAAR9N9/PzKPiJXZ1MCNmWsKDGd8fUPdnIqJHG/pZKW6lJE0YIoWmjbsZm5MJwKSTycyPv/GOsJoWP4EeAMomjh2OF6AE43n9PZw3DKwKZl8WBjHRlrrfoz0QCPHa5HlruQ5S4aT57gk8aGZf4NX75vWhZNc7W9bi9DX3+LosQ4fvQQAL7ePq7fdLOqOI+8iMBAaITMUhuSdT27dtfw4UdNAGSV25kPhPHddQsrlnrC60FRYric25CkMt5+5wiALrM2Tp35nFtiiF27axbjw5pu2CiYSq0osYTzjSdPALC9pprtNdUAuhorGYYdyGtN7+r/Obk5eqmLhCNIUhkdrTIdrTKSVEZ2XvZCFuu4xdJ2aXXFJox6L9PnpOVfbdTvfNnQtrJioUZL1vVxvkbKpSXKz6srNnGt/WbcvM/Xayqd23N72Vz2ugKyyu0JozstUX7OXldARO5bttHp5nPL5nLtuXh7FrKXVPZc3NqDn9w8ZbenlkAyVqXz19CQ/nYBpian8PX26bINj47o9j2/eeO7T2Fa99NKZkpS++66hWnvkA4SCHqEbu9iAbjc2RZn7+3x0xX8YxG4Z4RA0CMoSgxFiRH19Cd8y2lGXeYa65q4nmlqckpnEglHErKQ5S79OzjYLWj7pJxAHu8efHfdQmF+vhoIegQlN0O9TBuFahY5uTnII31E/SENKK7zeKJmz+idV1ZsYXR0nIHQCMnanCeqTo8rkrEqXU3Gymz8Cw+e7UptOiqjAAAAAElFTkSuQmCC","drake":"data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAABoAAAAaCAYAAACpSkzOAAADAUlEQVR42o2Wu2vbUBTGPxkLN1kERiQWEYaGKENwQUNNlgwaSokKpdAM3e9SOvhf6FICXUOmLBqylVJKO0TpJoLJUC+GlhYq4xij4NgYFy8pwQF1SM7N1SvWWfzQved3z3ceV0CGlVUzRA7Lu66QtdlS5Dz7YSky1rVaLlgCcvX9XRg/aVk1w7TTZ63PFVGaszclCczQc0uVC+Tu9zE42ok4vaquwPGDSF7KqhkOjnbg7vfng8qqGaZp7O73eQTM0AEA9GkpMsqqGTp2PRWSJnMBAH58ecUTOhm3Jea2YDeqEeeOH2BrTQMzdHjTGZih361xW5iM2xIArGu1cHC0k4BLdDK7UYX27BMAoNl4Cuf4FwBga01DszPIlMTxAzh2HcxtAQBIShEOABKFKsIoCgKRZQEdPwAzdLDtDfzp/E1AOEhMMEFEwDwQ2ddeD+NZMQGJVJ340PEDLkWzM0CzM8DhaZsfYGtNu5HstgrJ4hCxIApilTh2nW8a9k7A3Ba6oyEAYHVpmSeeuS0MeycJ+eLOzyoV/rsgjpLD0za6oyFU+Rqzb48BAN50xp11R0MOoOcEsRQZ4tgqq2ZYeNK8+06yiQ5riwsAgNfPSxG5CBAcXPLDdUdDDvh5+Q+TcVuiSfL+o4GzSiVaDPFh6k1nEKWMG3NbENeKeS6rZnhWqeDhxQX/T5o3ueNAEUDP41WWCyQm1FJkXgRinuK5i1ct+WCGDscPMBm3pWIaiDZ5MENvGmTeQwS0FBkezDCtf8iK9zUgJZYZeqSBqcdE+SiKLFhh3j1kKXJiStBgXV1avhk9t9NkMm5L61otpKojmXNffABgN6p8WtNsoyYt9c/5lV5bXIClyPj9oJgvIorGm844gE8GYegC4E5riwuRIhErMvPlRJWvI5cgADx68SEBofEkVqc3nSXKPrWPmKGj1D/HVXUlIlXa9QAAjl1HszNAdzRM7at7pXv7+SUcP8Du3mbE6e7e5g14ewMAEBxcgrktvi7LpDwvheJoSSv/+xqX7D/fJrCFvGD+UQAAAABJRU5ErkJggg==","algo":"data:image/png;base64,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","stinger":"data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAABoAAAAaCAYAAACpSkzOAAAELUlEQVR42q2W329TZRjHP293+ntrCisrQ0ZXlO6XCQOZyYyLLEaFRU2AxETRC6MJiddeeOF/4IVX/gl6YaKGxAyI8iNuA6QbTHEHVjoPXcdGYbhS1p6eH93rxWhdRzdg8lyd97zveb95vu/zfN4jAOrqFDYasR3dEsDhdLJkWSSmx8XK+VLJBmDjCsDAa+9KvWBXxsGQxFfvl+PqiFi91rFRkZZQTPb2dVfGF68OAxCNBHhz/wH5zIQABgeHUG9MkNSS6MWcOH9BZWnJhSJdtDZ3VYlt2Lr0fEKk5xMSqLIplZ5n25ZGnmlGq0UAOjueI6lN43I6q97XATgc/1cPwsGItGwT01KYuz3DzN2kAJBy6eky6u8ZkP09A7JWUYSDEQnQFmsHwO9pqJ364/qov2dAno0PipZQTNY5ndycmxAAHxx5T+YXDSaTs9zJzKDbefRirsrSch85nsSShfx9Wpu7ZHo+IXR9kYC/UboVn+zoaOf4qeMAHPv0Q8KbWtY/zLUyagnFZHo+IbyegNSLOQFIgM8+OUY2u4Cm3WXPnhhnzl3m0Dv7SaVTfPfD9zUzWlPo6OEB+e2Pg6K1uUvenJsQbsUnv/zicy6PxTl/QaV523a8Hhd60aRomBQLBYKbggCsJMNjhdqf75HXp+ICwOsJyI+Pvs+tmds4HCZGwUnrC80kp1L0vfoyX339DQCGoWPYhSq31hQqQ3JlHDn8RuXZV+/lwtA4SW2ajo4IQyOXsKXJzkg7k39fpWxxbEc3ielxUROqvXv7ZdOWAFZRcnrk14fs6uKPK5NcHItX1h14qw8zYXHy9C+8smc/SS3JtcQVHEplO+Gr98uaZAgHI7JpS2AZkGNxDLsgDLuAx+0iqU0TaNhMW6wdp+JCvXZr2Sq7gHpjAtM2MOyC8Cp+yj3l95qPIqi1uUu+tHt35aVTcS3jRFMYV0fY1xND1xeZmPwTyzZpamqgZFm4FR+ZbEq4FDcA/yzOVYpgZCwuevf2yyqhkmXR29fNvp7dnB0eJpNNrWSY+PnkaTLZlNj+130AvG43+eIDDLsg1utBvWhW09u0Dc6cGqVY0rFKFp2aItWoLdSoLTo1RVpbM2y/7ZFq1Bab65GTydlHSB4ORmQmmxKWbdYUVQAs2+RsfJCAvxG9mBPZhpJ8yFvUqC126Ug1aouAv1GWeXYnUzuLfPF+5XllPznKk52aQi5/T3Rqigw+cFd9fMOriHAoIN8+8Do7W71sDXuemu7Kw+oRWkdAbptfkFlKzIbqqrw/dPCgbG97EV+9l+vqKKPxqaqDXxlrnZvjv4PLidlQnVgt0qkp8qcTJzj32ygA8dFZTNt4ZKNVBfR0N2y5KMrjoeFL6IXCYzdd07r14iPblmNpD5d3/Y7b7SWXvyc2fOevd/G5FZ+MRrpq/hw+SZRZ9y+L0+lT9krKYwAAAABJRU5ErkJggg==","golem":"data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAABwAAAAcCAYAAAByDd+UAAAFR0lEQVR42q2WfUxVZRzHP+eec+4LcFPTtWzipnZhMKZBSogOBRpkzZQCElf5gppzWqs2XJu6bDq2ZsstcqBu8pcskUk6c76gkQJ6VRBREGjSbL6gFij3wr33nMPTH0evlwSk5bPd7Z7z/J7zfX7f3/f3IvGc1rTYdAFgs8u4649JQ9lZngdYelK22OXqZKruxeP1DWur/F+w+YmZoiTlGgv3WrjX78Nuk4a1/88ezk/4WDz+nzhhqiiZe5P1lRFEh4WhKiotHXXScwNMT8oWuz+vJz0pWyTHpYqDRYL1lREAXNAkZPnZhEkjFkXUbLHCEQAgZ3MfAF+vD8MrzE+c8xm03TgvPRfAabHp4mH3X8Fnq9SPkG1Ihh8h2wDIX7SYihNHhlXoiEQTNXGGmBufzMKcyCFtSotaKC3fx9KcXHq6esRwcRxyIzEhQ3i8PhZnLmBWmnNIsOqjXQB0PfRwrPYEhqGjOByoop/GtjPSiEQzLWq2KIq8hSqr6JpO9dGu4C90uWu9jB5nXqa704NVlTm9tY/yn0pY4QgQM2mmGDGlLygGAAeqj4HuJ6AZGIbO3sMgGX4Ain9cS+NFHYC6tjOkOcz7j/0jl7xvdXavGzvCGCo2PmgaS85bb7MirRT79HIA9KtZANzfCfPqbFSW/8nCnEhqTipouoZdUgHwVAo2147CFhE2sjxsbK6SAppB9s3dKA4d/WpWEAxAccpkOm38ev7UU2cLtzooOuvA7e0dVLGDehjvShP9UgDFKQPGU/uj8wzsZ/vhUYR0zaT1l17QdC3oS8ykmU8p1jKYOt+f9w4BzWBzbQR6n0LNRomajU/OFX1pCsUirAA01XeQEJkEwGf5q0iJTSUlNhXD0IenNGriDLEqL4tX40YR+9I0LmgS720Yx/jxFqIjBfd3gnFXDto7bAJ3rZfEOdHms91GQ107S9fG4IqdQLjNSbwrTQyah7HRKeJ1EeCKeBJor7+HbzZ8QuG20qBKQ1fBuuX8XFYHwA3PdRrbzkgxk2aKjOQ3g4WiqLCe5ruNwaKuACTHpYrtU+4xcZmE4nhAWYETd5+FC4+KcVb6fNYuLA0C1WyUuDZ3JUf2NwLwe1d78IOGoXP8QjW/uRX6VYlAXy9WVR5IqW5VmbzGQHHodJfJA7zYtKUEh9PK9R3m++s7ZK7NXUlz/Q2abl+k9X4LhqEPSPJc1ccCm4eKxE4OzenB531IbHSKeEqlgSqZbXXhZhXx9mKxhpO/aDHu6lYSv/qU4sM9NNxphzutNN2+yJoly4Jn91RUmGOG7mf1lgcoDpP+sgIneWNgnxYSw8SEDHEo72/Olveyv/sFzvkMDs7wAJB3eTyTX4wi/g0XAKrdgrvaBFQcDkRAwzD0kHSA2RF2vv/hgZkyfQrFGxwc6HfS2FwlBUWTHJcqvP0WNENDBDROF3dzfydsbRrFZSUci2Yy5tP78PnNfhj38lR2bWrAUyk40hDGcf8Y2v0Pma4K1sV4mLzGzOFZy1Vab16WBlBae+WUFJqL3WU9bL8STrgkeNwLO25dkh6nj6Zr7Ck8/+iEjLvPQpOnk45blyS7K02sbFHYtaN75O0pauKMoAjCbU4a2k9K/+4oWdYAa7/robtMZnNtxICuH+9KE36LjiqrNDZXScMCJiZkiHdnZ9Jwrj34LjSXQi8VGjtVUZ85ZlgG64VfrM5FtQ/cGqxMAaz+cAn52R+REJmELCuD9sBhKZ30ymtCVcw2I8sKhqEjy8qg3hWsW84Ul0zNyZ4gG023Lw7r5YintqEmg4BmIFnNCw41VoSufwCCQEzwkAIVWAAAAABJRU5ErkJggg==","vault":"data:image/png;base64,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"};
