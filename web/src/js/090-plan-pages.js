/* ---------- WEEK ---------- */
let wkMode=null, wkTrack=null, wkModeFor=null;
function wkAutoMode(w){ const dow=parseD(TODAY).getDay(); if (w===THIS_WEEK) return dow===0 ? 'review' : 'plan'; return 'review'; }
function trackSuggest(w){ const wk=week(w), out={}; for (const t of TRACKS){ const L=weekInits(w).filter(i=>i.track===t.key); if(!L.length) continue; const n=L.filter(i=>wk.inits[i.id]).length; out[t.key]={v:n===L.length?'ok':n>0?'warn':'bad', n, of:L.length}; } return out; }
function madeSuggest(w){ const bits=[]; for (const p of ensureDatum().prototypes) for (const l of (p.log||[])) if (isoWeek(l.d)===w && l.t && !/^📷/.test(l.t)) bits.push(l.t); const posts=(S.logs||[]).filter(l=>l.kind==='post'&&isoWeek(l.d)===w).length; if (posts) bits.push(`${posts} post${posts===1?'':'s'}`); return bits.slice(0,4).join('; '); }
function carryOver(w){ const pw=weekShift(w,-1), P=week(pw), wk=ensureWeek(w); let n=0; for (const i of (P.extra||[])) if (!P.inits[i.id] && !wk.extra.some(x=>x.text===i.text)){ wk.extra.push({id:uid(),track:i.track,text:i.text}); n++; } commit({skipXp:true}); toast(n?`Carried over ${n}`:'Nothing to carry over'); }
function toggleOne(w){ const wk=ensureWeek(w); wk.oneDone=!wk.oneDone; commit({skipXp:true}); if (wk.oneDone) toast('That was the one thing. Done.'); }
/* b360: planning boards (canvas WeekB / QuarterB / YearB / FiveB) — each level is a map: the road to Sunday, 13 weeks to the season boss, 4 seasons around the Old Year, one world per year. Same data, read as a game. */
/* b364: plan tabs — the map is the page; a plaque opens that period's goals in a sheet */
function pbPlaque(t, sub, act){ return `<button class="pb-pq td1" onclick="${act}"><b>${t}</b><small>${sub}</small><i>›</i></button>`; }
function plOpen(kind, key){ if (key==null) key=kind==='q'?curQ:kind==='y'||kind==='v'?curY:curWeek; const fn=()=>{ window.__pbSheet=kind; const keep={w:curWeek,q:curQ,y:curY}; try { if (kind==='wq'||kind==='wr'){ curWeek=key; return `<div class="pb-sh td1"><small>WEEK ${+key.split('-W')[1]}</small><h2>${kind==='wq'?'QUESTS':'REVIEW'}</h2></div>`+vWeek(); }
    if (kind==='q'){ curQ=key; return `<div class="pb-sh td1"><small>${key}</small><h2>GOALS</h2></div>`+vQuarter(); } if (kind==='y'){ curY=key; return `<div class="pb-sh td1"><small>${key}</small><h2>YEAR GOALS</h2></div>`+vYear(); }
    if (kind==='v'){ window.__pbY=key; return `<div class="pb-sh td1"><small>WORLD ${['2026','2027','2028','2029','2030','2031'].indexOf(String(key))+1}</small><h2>${key}</h2></div>`+vVision(); } return ''; } finally { window.__pbSheet=null; curWeek=keep.w; curQ=keep.q; curY=keep.y; } };
  gSheetLive(()=>`<div class="pb-body">${fn()}</div>`); }
/* b365: plan pages = map + 3 tiles + the goals themselves (picked B). No number on a tile repeats one on the map or header. */
function pbTiles(T){ return `<div class="pb-tiles td1">${T.map(([n,l,c])=>`<div${c?` style="--c:${c}"`:''}><b class="num">${n}</b><small>${l}</small></div>`).join('')}</div>`; }
function pbInline(kind, fn){ const k=window.__pbSheet; window.__pbSheet=kind; try { return `<div class="pb-body pb-in">${fn()}</div>`; } finally { window.__pbSheet=k; } }
function pbPct(v){ return Math.round(clamp(v||0,0,1)*100); }
function pbQPct(q){ const Q=S.quarters[q]; return Q&&Q.objectives.length?Q.objectives.reduce((s,o)=>s+objPct(o),0)/Q.objectives.length:0; }
function pbYPct(y){ const Y=S.years[y]; return Y&&Y.objectives.length?Y.objectives.reduce((s,o)=>s+objPct(o),0)/Y.objectives.length:0; }
function pbHead(tag,title,sub,nav,bld){ const b=bld?bldSrc(bld):''; return `<div class="pb-hd td1 ${b?'has-b':''} ${nav?'':'no-nav'}"><div><small>${tag}</small><h2>${title}</h2>${sub?`<p>${sub}</p>`:''}</div>${b?`<img class="pb-bld" src="${b}" alt="">`:''}${nav?`<div class="pb-nav">${nav}</div>`:''}</div>`; }
/* b387: every page is a place in the city — its building is the picture in the header, never a second name */
function bldSrc(k){ try { if (!window.PXT) return ''; for (let t=5;t>=1;t--){ const x=hqK(k+'_'+t); if (x&&PXT[x]) return PXT[x].src; } const x=hqK(k); return x&&PXT[x]?PXT[x].src:''; } catch(e){ return ''; } }
function pbWeek(w){ const days=weekDays(w), B=(()=>{ try { return wkBoss(w); } catch(e){ return {none:1}; } })(), left=Math.max(0,daysBetween(TODAY,days[6])), L=weekInits(w), wk=week(w), dn=L.filter(i=>wk.inits[i.id]).length;
  const P=[[9,72],[23,40],[37,72],[51,40],[65,72],[79,40]], pts=[...P,[92,56]];
  const node=(k,i)=>{ const [x,y]=P[i], on=dayActive(k), now=k===TODAY, fut=k>TODAY, xp=on?dayXpFor(k):0, l=parseD(k).toLocaleDateString('en-US',{weekday:'narrow'});
    return now?`<button class="pb-me" style="left:${x}%;top:${y}%" onclick="curDay='${k}';go('today')" aria-label="Today">${meArt(40)}<small>today</small></button>`
      :`<button class="pb-n ${on?'on':fut?'fut':'miss'}" style="left:${x}%;top:${y}%" ${fut?'disabled':''} onclick="curDay='${k}';go('today')" aria-label="${nice(k)}">${l}${on&&xp?`<small class="num">+${xp}</small>`:''}</button>`; };
  return `${pbHead('THE ROAD',`WEEK ${+w.split('-W')[1]}`,`${nice(days[0])} – ${nice(days[6])}${w===THIS_WEEK?` · ${left} day${left===1?'':'s'} left`:''}`,`<button onclick="curWeek=weekShift(curWeek,-1);render()" aria-label="Previous week">‹</button><button onclick="curWeek=weekShift(curWeek,1);render()" ${w>=THIS_WEEK?'disabled':''} aria-label="Next week">›</button>`)}
  <div class="pb-chips td1"><span class="c1">WEEK ${pbPct(weekPct(w))}%</span><span class="c2">SEASON ${pbPct(pbQPct(quarterOf(days[0])))}%</span><span class="c3">YEAR ${pbPct(pbYPct(days[0].slice(0,4)))}%</span></div>
  <div class="pb-road td1 ${pxc(PXW.arena_forest?'arena_forest':'arena_night')}"><div class="pb-top"><b>THE ROAD TO SUNDAY</b><b>SUN · BOSS</b></div>

    <svg class="pb-path" viewBox="0 0 100 100" preserveAspectRatio="none"><polyline points="${pts.map(([x,y])=>x+','+y).join(' ')}"/></svg>
    ${days.slice(0,6).map(node).join('')}
    <div class="pb-boss ${B.dead?'dead':''}" style="left:92%;top:56%">${B.none?'<b>?</b>':bigStill(B.k)?`<img src="${bigStill(B.k)}" alt="${esc(B.n)}">`:esc(B.ic||'')}${days[6]===TODAY?'<small>today</small>':''}</div></div>`; }
function pbBehind(){ const Q=S.quarters[THIS_Q]; if (!Q) return ''; const [qs,qe]=qRange(THIS_Q), el=clamp(daysBetween(qs,TODAY)/Math.max(1,daysBetween(qs,qe)),0,1), wl=Math.max(1,daysBetween(TODAY,qe)/7);
  const L=Q.objectives.flatMap(o=>o.krs.filter(k=>k.target>1&&!krHit(k)&&krPct(k)<el-.15)).sort((a,b)=>krPct(a)-krPct(b)).slice(0,3); if (!L.length) return '';
  return `<div class="pb-fb td1"><b>NEEDS A PUSH</b>${L.map(k=>`<div><span>${esc(k.text)}</span><em class="num">${k.unit==='$'?money0(k.current):k.current}/${k.unit==='$'?money0(k.target):k.target} · need ${k.unit==='$'?money0((k.target-k.current)/wl):Math.ceil((k.target-k.current)/wl)}/wk</em></div>`).join('')}</div>`; }
function pbQuarter(q){ const W=qWeeks(q), n=+q.slice(-1), SB=seasonBoss(q), pos=[[10,14],[28,14],[46,14],[64,14],[82,14],[90,38],[82,62],[64,62],[46,62],[28,62],[10,62],[10,86],[28,86],[46,86]];
  const st=w=>{ if (w===THIS_WEEK) return 'now'; if (weekMonday(w)>TODAY) return 'fut'; try { const B=wkBoss(w); return B.none?'miss':B.dead?'won':'esc'; } catch(e){ return 'miss'; } };
  const S0=W.map(st), c=k=>S0.filter(x=>x===k).length;
  return `<div class="pb-map td1 ${pxc(SEASON_AR[n]||'arena_night')}"><div class="pb-top"><b>${W.length} WEEKS TO THE ${esc(String(SB.n).split(' ').pop().toUpperCase())}</b></div>
    <svg class="pb-path" viewBox="0 0 100 100" preserveAspectRatio="none"><polyline points="${W.map((_,i)=>pos[Math.min(i,pos.length-1)].join(',')).join(' ')} 68,84"/></svg>
    ${W.map((w,i)=>{ const [x,y]=pos[Math.min(i,pos.length-1)], k=S0[i]; return k==='now'?`<button class="pb-me sm" style="left:${x}%;top:${y}%" onclick="curWeek='${w}';go('week')" aria-label="This week">${meArt(30)}</button>`:`<button class="pb-n w ${k}" style="left:${x}%;top:${y}%" ${k==='fut'?'disabled':''} onclick="curWeek='${w}';go('week')" aria-label="Week ${+w.split('-W')[1]}">${+w.split('-W')[1]}</button>`; }).join('')}
    <button class="pb-sb ${SB.dead?'dead':''}" style="left:68%;top:84%" onclick="seasonFight('${q}')" aria-label="${esc(SB.n)}">${bigStill(sbKey(q))?`<img src="${bigStill(sbKey(q))}" alt="">`:''}${pxImg('chest_L','pb-ch')}</button></div>
    <div class="pb-leg td1"><span class="won">beaten ×${c('won')}</span><span class="esc">escaped ×${c('esc')}</span><span class="now">this week</span></div>`; }
function pbYear(y){ const qs=[1,2,3,4].map(i=>y+'-Q'+i), Y=yearBoss(y), N=['FROST','BLOOM','HEAT','HARVEST'];
  const tile=(q,i)=>{ const SB=seasonBoss(q), Q=S.quarters[q], now=q===THIS_Q, p=pbQPct(q), bg=PXW[SEASON_AR[i+1]]; return `<button class="pb-t ${now?'now':''} ${SB.dead?'dead':''}" style="${bg?`--bg:url(${bg.src})`:''}" onclick="plOpen('q','${q}')" aria-label="${q} goals">${bigStill(SEASON_SK[i+1])?`<img class="pb-tb" src="${bigStill(SEASON_SK[i+1])}" alt="">`:''}${now?`<span class="pb-tm">${meArt(30)}</span>`:''}<span class="pb-tl"><b>0${i+1} · ${N[i]}</b><em>${SB.dead?'BEATEN':Q?`${pbPct(p)}% · ${Q.objectives.length} goal${Q.objectives.length===1?'':'s'}`:'not set'}</em></span></button>`; };
  return `<div class="pb-yr td1">${tile(qs[0],0)}${tile(qs[1],1)}<button class="pb-oy" onclick="yearFight()" aria-label="The Old Year">${bigStill('oldyear')?`<img src="${bigStill('oldyear')}" alt="">`:'⌛'}<b>THE OLD YEAR</b><small>${Y.dead?'beaten':`showdown ${nice(Y.opens)}`}</small></button>${tile(qs[2],2)}${tile(qs[3],3)}</div>`; }
function pbFive(){ const ms=S.vision.milestones, yrs=['2026','2027','2028','2029','2030','2031'], BG=['arena_harvest','arena_frost','arena_bloom','arena_heat','arena_night','arena_forest'];
  return `<div class="pb-five td1">${yrs.map((y,i)=>{ const L=ms.filter(m=>m.year===y), d=L.filter(m=>m.done).length, open=y<=THIS_Y||yrs.slice(0,i).every(z=>{ const l=ms.filter(m=>m.year===z); return !l.length||l.every(m=>m.done); }), now=y===THIS_Y, last=i===yrs.length-1;
    return `<button class="pb-w ${now?'now':''} ${open?'':'lock'} ${last?'vis':''}" onclick="plOpen('v','${y}')" aria-label="${y} milestones"><span class="pb-wi" style="${PXW[BG[i]]?`--bg:url(${PXW[BG[i]].src})`:''}">${now?meArt(40):last?'👑':open?'':'🔒'}</span><div><small>${last?'THE VISION':'WORLD '+(i+1)}</small><b>${y}</b><span>${last?'where it all leads':now?'you are here':!open?'locked · clear the year before':L.length&&d===L.length?'cleared':'open'}</span></div></button>`; }).join('')}</div>`; }   /* b363: the year cards below hold the milestones — the map only says where you stand */
function vWeek(){
  const w=curWeek, wk=week(w), days=weekDays(w), inits=weekInits(w), st=streaks(), rv=wk.review||{};
  if (wkModeFor!==w){ wkModeFor=w; wkMode=null; wkTrack=null; }
  if (wkMode==='deadlines') wkMode=null;
  const mode = window.__pbSheet==='wr' ? 'review' : window.__pbSheet==='wq' ? 'plan' : (wkMode || wkAutoMode(w));
  const dPct=dailyPct(w), doneN=inits.filter(i=>wk.inits[i.id]).length;
  const pw=weekShift(w,-1), one=(week(pw).review||{}).oneThing||'';
  const sug=trackSuggest(w), recap=weekRecap(w), madeS=madeSuggest(w);
  const wins=S.wins.filter(x=>isoWeek(x.d)===w).sort((a,b)=>a.d.localeCompare(b.d));
  const dlLateN=(S.dl||[]).filter(x=>!x.done&&x.d<TODAY).length;
  if (!window.__pbSheet){ const B=(()=>{ try { return wkBoss(w); } catch(e){ return {none:1}; } })(), dp=dailyPct(w);
    return wbPage(w); }   /* b375: Quest board — villain bar · this week · quest cards · review */
  const head = `
  ${w===THIS_WEEK&&false?`<button class="nextup sec" onclick="openReset()"><span class="nu-ic">🔁</span><span class="nu-t"><b>Weekly reset</b><small>${week(resetWeek()).reset?'Done · run it again any time':'Recap, clean up, next week, money in one pass'}</small></span><span class="nu-go">›</span></button>`:''}
`;
  if (mode==='plan'){
    
    const list=inits.filter(i=>!wkTrack||i.track===wkTrack), open=list.filter(i=>!wk.inits[i.id]), done=list.filter(i=>wk.inits[i.id]);
    const row=i=>`<div class="check ${wk.inits[i.id]?'on':''}" onclick="toggleInit('${w}','${i.id}')"><div class="box">${wk.inits[i.id]?'✓':''}</div><div class="txt">${esc(i.text)}</div><div class="side">${wkSide(w,i)}${tIcon(i.track)}</div></div>`;
    const carry=(week(pw).extra||[]).filter(i=>!week(pw).inits[i.id] && !(wk.extra||[]).some(x=>x.text===i.text)).length;
    return head + `
  ${one?`<div class="check sec ${wk.oneDone?'on':''}" onclick="toggleOne('${w}')" style="background:var(--card);padding:14px 16px"><div class="box">${wk.oneDone?'✓':''}</div><div class="txt" style="text-decoration:none;color:var(--fg)"><div class="tag">This week's one thing</div><b style="${wk.oneDone?'text-decoration:line-through;color:var(--muted)':''}">${esc(one)}</b></div></div>`:''}
  <div class="card sec">
    <div class="hdr qt-week">${qHead('week','📅','Weekly quests',`${open.length?open.length+' left':'🏆'}`)}<span class="row" style="gap:6px"><button class="btn ${wkEdit?'':'ghost'} sm" onclick="wkEdit=!wkEdit;render()">${wkEdit?'Done':'Edit'}</button></span></div>${wkEdit?wkEditHTML(w):`
    <div class="stack qt qt-week" style="margin-top:10px">${open.map(row).join('')||`<div class="empty">${list.length?'🏆 Week cleared':'Nothing set yet'}</div>`}</div>
    ${done.length?`<details style="margin-top:12px"><summary>✓ ${done.length} done</summary><div class="stack qt qt-week" style="margin-top:8px">${done.map(row).join('')}</div></details>`:''}
    ${carry?`<button class="btn ghost sm" style="margin-top:12px" onclick="carryOver('${w}')">↩ Carry over ${carry} unfinished from last week</button>`:''}`}
  </div>
`;
  }
  return head + srTab(w);
}
function setTrackStatus(w,t,v){ const wk=ensureWeek(w); wk.review.tracks ||= {}; wk.review.tracks[t] = wk.review.tracks[t]===v ? '' : v; commit({skipXp:true}); }
function setReview(w,f,v){ const wk=ensureWeek(w); wk.review[f]=v; commit({skipXp:true}); }
function markReview(w){ const wk=ensureWeek(w), rv=wk.review; rv.done=!rv.done;
  if (rv.done){ rv.at=TODAY; rv.tracks ||= {}; const sug=trackSuggest(w); for (const k in sug) if (!rv.tracks[k]) rv.tracks[k]=sug[k].v; if (!rv.made) rv.made=madeSuggest(w); if (!rv.oneThing) rv.oneThing=weekRecap(w).focus; }
  commit(); if (rv.done){ ensureWeek(weekShift(w,1)); } }
function addInit(e,w){ e.preventDefault(); const text=document.getElementById('niText').value.trim(), track=document.getElementById('niTrack').value, scope=document.getElementById('niScope').value; if(!text) return false; const it={id:uid(),track,text}; if(scope==='tpl') S.weeklyTemplate.push(it); else ensureWeek(w).extra.push(it); commit({skipXp:true}); return false; }
function delTemplate(id){ S.weeklyTemplate=S.weeklyTemplate.filter(i=>i.id!==id); commit({skipXp:true}); }

/* ---------- QUARTER ---------- */
let qOpen=null, qEdit=false, qBehind=false, qAdd=false, qRev=null, qAddTrack='';
const MON3=['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'];
function krMeta(k,q){ const [,qe]=qRange(q), wl=Math.max(1,daysBetween(TODAY,qe)/7), left=Math.max(0,(+k.target||0)-(+k.current||0));
  const how=k.how||(krAuto(k)?'counts itself':''), pace=k.target>1&&left>0&&TODAY<=qe ? `need ${k.unit==='$'?money0(left/wl):Math.ceil(left/wl*10)/10}/wk` : '';
  return how||pace ? `<div class="krmeta">${how?`<span>${esc(how)}</span>`:''}${pace?`<b>${pace}</b>`:''}</div>` : ''; }
function okrBanner(q,Q){ const [,qe]=qRange(q), nq=qShift(q,1), left=daysBetween(TODAY,qe);
  const next = q===THIS_Q && left<=21 && !S.quarters[nq] ? `<button class="card sec okr-ban" onclick="openOkrSug('${nq}')"><span>💡</span><span><b>Plan ${nq}</b><small>Suggested goals from where you are now · ${left} days left in ${q}</small></span><i>›</i></button>` : '';
  return next + `<div class="row sec" style="gap:6px"><button class="btn ghost sm" onclick="openOkrSug('${q}')">💡 Suggested goals for ${q}</button>${q===THIS_Q&&!S.quarters[nq]&&!next?`<button class="btn ghost sm" onclick="openOkrSug('${nq}')">Plan ${nq}</button>`:''}</div>`; }
function krDue(k, q){ if (k.due) return k.due; const m=/\b(Jan|Feb|Mar|Apr|May|Jun|Jul|Aug|Sep|Oct|Nov|Dec)[a-z]*\.?\s+(\d{1,2})\b/.exec(k.text||''); if(!m) return ''; const md='-'+pad(MON3.indexOf(m[1])+1)+'-'+pad(+m[2]), y=+q.slice(0,4), d=y+md; return d<qRange(q)[0] ? (y+1)+md : d; }
const krAuto = k => !!k.src || /posts published|weeks with 2 posts|proposals sent|outreach|checks received/i.test(k.text||'') || !!krDataKey(k);
const krHit = k => k.target && k.current>=k.target;
function vQuarter(){
  const q=curQ, Q=S.quarters[q], [qs,qe]=qRange(q);
  const chN=Object.keys(S.quarters||{}).sort().indexOf(q)+1;
  const nav=`${pbHead(`SEASON ${+q.slice(-1)} · ${['FROST','BLOOM','HEAT','HARVEST'][+q.slice(-1)-1]} · ${q.slice(0,4)}`,Q?`CHAPTER ${chN}`:q,'',`<button onclick="curQ=qShift(curQ,-1);qOpen=null;render()" aria-label="Previous season">‹</button><button onclick="curQ=qShift(curQ,1);qOpen=null;render()" aria-label="Next season">›</button>`)}${Q?`<input class="chap pb-chap" value="${esc(Q.chapter?.title||'')}" placeholder="✎ Tap to name this chapter" onchange="setChapter('${q}','title',this.value)" aria-label="Chapter title">`:''}`;
  if(!Q) return (window.__pbSheet==='q'?'':nav+pbQuarter(q))+`<div class="card"><div class="empty">No goals yet for this season.</div><button class="btn good" style="width:100%;justify-content:center;margin-bottom:8px" onclick="openOkrSug('${q}')">💡 See suggested goals for ${q}</button><button class="btn ghost" onclick="newQuarter('${q}')">Write ${q} goals (copies the structure from last season)</button></div>`;
  const elapsed = clamp(daysBetween(qs,TODAY)/Math.max(1,daysBetween(qs,qe)),0,1), rv=Q.review||{}, gsTop = q===THIS_Q ? gsCard() : '';
  const rows = Q.objectives.map(o=>{ const p=objPct(o), gap=p-elapsed; return {o, p, gap, st: p>=1?'done':gap>=-.05?'on pace':gap>=-.2?'behind':'well behind'}; }).sort((a,b)=>(a.st==='done')-(b.st==='done') || a.gap-b.gap);
  const total = rows.length ? rows.reduce((s,r)=>s+r.p,0)/rows.length : 0;
  const cnt = s => rows.filter(r=>r.st===s).length, nBehind = cnt('behind')+cnt('well behind');
  const show = qBehind ? rows.filter(r=>r.st==='behind'||r.st==='well behind') : rows;
  const lastWeek = (TODAY<=qe && daysBetween(TODAY,qe)<=7) || (TODAY>qe && !rv.closed);
  const revOpen = qRev===null ? lastWeek : qRev;
  const kr = (o,k) => { const hit=krHit(k), due=krDue(k,q), dd=due?daysBetween(TODAY,due):null, args=`'q','${q}','${o.id}','${k.id}'`;
    const dueLab = due&&!hit ? `<span class="krdue" style="${dd<0?'color:var(--bad)':dd<=7?'color:var(--warn)':''}">${dd<0?`${-dd}d late`:dd===0?'due today':dd<=7?`due in ${dd}d`:nice(due)}</span>` : '';
    const name = qEdit ? `<textarea class="inp grow" rows="1" style="padding:6px 10px;font-size:14px" onchange="setKr(${args},'text',this.value)">${esc(k.text)}</textarea>` : `<span class="krn">${esc(due&&!hit?k.text.replace(/\s*\([A-Z][a-z]{2,8}\.? \d{1,2}\)\s*$/,''):k.text)}</span>`;
    const ed = qEdit ? `<div class="kr-src" style="grid-column:1/-1"><select class="inp" onchange="setKrSrc(${args},this.value)" aria-label="Updates from">${srcOpts(k.src)}</select><span class="sub" style="font-size:13px;align-self:center">goal</span><input class="inp num" type="number" min="1" value="${k.target}" onchange="setKr(${args},'target',this.value)" aria-label="Target"></div>` : '';
    if (k.target===1) return `<div class="krl ${hit?'hit':''}"><button class="krbox ${hit?'on':''}" onclick="setKr(${args},'current',${hit?0:1})" aria-label="${hit?'Undo':'Mark done'}">${hit?'✓':''}</button><div class="krt">${name}${dueLab}</div>${qEdit?`<button class="x" onclick="delKr(${args})">✕</button>`:''}${ed}</div>`;
    if (hit && !qEdit) return `<div class="krl hit"><span class="krbox on">✓</span><div class="krt">${name}</div><span class="sub num">${k.unit==='$'?money0(k.current):k.current}</span></div>`;
    return `<div class="krl ${qEdit?'ed':''}"><div class="krt">${(k.gs||{}).dead?'💤 ':''}${name}<span class="row" style="gap:6px;flex-wrap:nowrap;min-width:0">${k.src?`<span class="krauto" title="Updates from ${esc(srcLab(k.src))}">🔗 ${esc((ksrc(k.src)||[])[2]||'auto')}</span>`:krAuto(k)?'<span class="krauto">auto</span>':''}${dueLab}</span>${bar(krPct(k),tColor(o.track))}${krMeta(k,q)}</div>
      <div class="krc">${qEdit?`<button class="btn ghost sm" onclick="bumpKr(${args},-1)" aria-label="Minus one">−</button>`:''}<input class="krv num" type="number" inputmode="decimal" value="${k.current}" onchange="setKr(${args},'current',this.value)" aria-label="Current value"><span class="sub num">/ ${k.unit==='$'?money0(k.target):k.target}</span><button class="btn sm" onclick="bumpKr(${args},1)" aria-label="Plus one">+</button>${qEdit?`<button class="x" onclick="delKr(${args})">✕</button>`:''}</div>${ed}</div>`; };
  if (window.__pbSheet!=='q'){ const K=Q.objectives.flatMap(o=>o.krs||[]), SB=seasonBoss(q), wl=Math.max(0,Math.ceil(daysBetween(TODAY,qRange(q)[1])/7));
    return sbPage(q,Q,rows,elapsed,lastWeek); }   /* b376: Season pass — boss bar · a chest per week · objectives · plan + close */
  return gsTop + okrBanner(q,Q) + `
  <div class="card sec">
    ${Q.theme?`<div class="tag" style="margin-bottom:4px">${esc(Q.theme)}</div>`:''}<div class="row between" style="align-items:baseline"><h2 class="num">${Math.round(total*100)}%</h2><span class="sub">${Math.round(elapsed*100)}% of the season gone</span></div>
    <div class="pace" style="margin-top:8px"><div class="bar" style="height:8px"><b style="width:${Math.round(total*100)}%"></b></div><i style="left:${Math.round(elapsed*100)}%;height:14px"></i></div>
    <div class="row" style="gap:6px;margin-top:12px"><span class="chip">${cnt('on pace')} on pace</span><span class="chip" style="${nBehind?'color:var(--warn)':''}">${nBehind} need a push</span><span class="chip">${cnt('done')} done</span></div>
  </div>
  <div class="row between sec" style="flex-wrap:nowrap;gap:8px"><div class="seg" style="width:auto;flex:1">${[[false,'All'],[true,`Behind · ${nBehind}`]].map(([v,l])=>`<button class="${qBehind===v?'on':''}" style="flex:1" onclick="qBehind=${v};render()">${l}</button>`).join('')}</div><button class="btn ${qEdit?'':'ghost'} sm" onclick="qEdit=!qEdit;render()">${qEdit?'Done':'Edit'}</button></div>
  ${show.map(({o,p,st})=>{ const open=qOpen===o.id, t=T[o.track]||{}, hits=o.krs.filter(krHit).length;
    return `<div class="card sec objc" style="--tc:${tColor(o.track)}">
      <button class="objh" onclick="qOpen=qOpen==='${o.id}'?null:'${o.id}';render()" aria-expanded="${open}"><span class="objt"><span>${tIcon(o.track)}</span><b>${esc(o.title)}</b></span><span class="objs"><b class="num" style="${st==='well behind'?'color:var(--bad)':st==='behind'?'color:var(--warn)':st==='done'?'color:var(--good)':''}">${st==='done'?'✓':Math.round(p*100)+'%'}</b></span>
        <span class="pace" style="grid-column:1/-1;margin-top:2px"><span class="bar" style="display:block;height:6px"><b style="width:${Math.round(p*100)}%;background:${tColor(o.track)}"></b></span><i style="left:${Math.round(elapsed*100)}%"></i></span></button>
      ${open?`<div class="objb">${o.track==='hustle'?`<button class="btn ghost sm" style="margin-bottom:8px" onclick="go('hustle')">${T.hustle.icon} Open ${esc(T.hustle.name)} ›</button>`:''}${o.why||o.done?`<div class="obj-why">${o.why?`<div><small>Why</small>${esc(o.why)}</div>`:''}${o.done?`<div><small>Done looks like</small>${esc(o.done)}</div>`:''}</div>`:''}
        ${qEdit?`<div class="row" style="gap:6px;flex-wrap:nowrap;margin-bottom:8px"><textarea class="inp grow" rows="1" style="flex:1;min-width:0" onchange="setObjTitle('q','${q}','${o.id}',this.value)" aria-label="Objective title">${esc(o.title)}</textarea><button class="btn danger sm" onclick="delObj('q','${q}','${o.id}')">Delete</button></div>`:`<div class="sub" style="margin-bottom:6px">${esc(t.name||'')} · ${hits}/${o.krs.length} key results hit</div>`}
        ${o.krs.filter(k=>qEdit||!krHit(k)||k.target===1).map(k=>kr(o,k)).join('')}
        ${!qEdit?o.krs.filter(k=>krHit(k)&&k.target!==1).map(k=>kr(o,k)).join(''):''}
        ${o.krs.length?'':'<div class="empty">🎯 No key results yet</div>'}
        ${qEdit?`<form class="kr-add" onsubmit="return addKr(event,'q','${q}','${o.id}')"><div class="row" style="gap:6px;flex-wrap:nowrap"><input class="inp" style="flex:1;min-width:0" placeholder="new key result" required><input class="inp num" type="number" placeholder="target" style="width:76px" value="1" min="1"></div><div class="row" style="gap:6px;flex-wrap:nowrap"><select class="inp" style="flex:1;min-width:0">${srcOpts('')}</select><button class="btn sm">Add</button></div></form>`:''}
      </div>`:''}</div>`; }).join('') || `<div class="card sec"><div class="empty">${qBehind?'Everything is on pace. Keep the load.':'No objectives yet.'}</div></div>`}
  ${qAdd?`<div class="card sec"><div class="row between" style="margin-bottom:8px"><h3>Add an objective</h3><button class="x" onclick="qAdd=false;render()">✕</button></div><form class="stack" onsubmit="qAdd=false;return addObj(event,'q','${q}')"><select class="inp" name="track">${TRACKS.map(t=>`<option value="${t.key}" ${qAddTrack===t.key?'selected':''}>${t.icon} ${t.name}</option>`).join('')}</select><input class="inp" name="title" placeholder="objective — the outcome, not the task" required><button class="btn">Add objective</button></form></div>`:`<button class="btn ghost sm sec" style="width:100%;justify-content:center" onclick="qAdd=true;render()">＋ Add an objective</button>`}
  <button class="card sec qc-ban ${rv.closed?'done':''}" onclick="openQClose('${q}')"><span>🏁</span><span><b>${rv.closed?'Chapter closed · relive it':'Season Close'}</b><small>${rv.closed?nice(rv.closed):lastWeek?'🔓':'🔒'}</small></span><i>›</i></button>
  <details class="card sec fold" ${revOpen?'open':''} ontoggle="qRev=this.open" style="${rv.closed?'box-shadow:inset 0 0 0 1.5px var(--good)':''}"><summary><span>Season review</span><span class="sub">${rv.closed?'✅':lastWeek?'now ›':nice(addDays(qe,-3))+' ›'}</span></summary>
    <div class="review-q" style="margin-top:12px"><label>How does this chapter end? One line.</label><input class="inp" value="${esc(Q.chapter?.ending||'')}" placeholder="the sentence you'd write on the last page" onchange="setChapter('${q}','ending',this.value)"></div>
    <div class="help keep" style="margin:12px 0 10px">Score every key result first. Anything under 30% either gets cut or becomes <i>the</i> focus — never carried forward as-is.</div>
    ${[['hit','What actually moved the needle — and why?'],['miss','What did I keep not doing? What was the real reason?'],['change','Which goal was wrong (too big, too small, wrong track)?'],['next','If next season had one theme, what is it?']].map(([k,qq])=>`<div class="review-q"><label>${qq}</label><textarea class="inp" onchange="setQReview('${q}','${k}',this.value)">${esc(rv[k]||'')}</textarea></div>`).join('')}
    <div class="row" style="margin-top:8px"><button class="btn ${rv.closed?'ghost':'good'}" onclick="closeQuarter('${q}')">${rv.closed?'Reopen season':'🏁 Close the season'}</button>${S.quarters[qShift(q,1)]?'':`<button class="btn ghost" onclick="newQuarter('${qShift(q,1)}')">Write ${qShift(q,1)} goals →</button>`}</div>
  </details>`;
}
const objStore = (kind,key) => kind==='q' ? S.quarters[key] : S.years[key];
function setObjTitle(kind,key,oid,v){ const o=objStore(kind,key).objectives.find(o=>o.id===oid); if(o) o.title=v; commit({skipXp:true}); }
function delObj(kind,key,oid){ const st=objStore(kind,key); if(!st._confirm||st._confirm!==oid){ st._confirm=oid; toast('Tap ✕ again to delete the objective'); setTimeout(()=>{delete st._confirm;},3000); return; } delete st._confirm; st.objectives=st.objectives.filter(o=>o.id!==oid); commit({skipXp:true}); }
function addObj(e,kind,key){ e.preventDefault(); const f=e.target; objStore(kind,key).objectives.push({id:uid(),track:f.track.value,title:f.title.value.trim(),krs:[]}); commit({skipXp:true}); return false; }
function setKr(kind,key,oid,kid,f,v){ const o0=objStore(kind,key).objectives.find(o=>o.id===oid), k=o0?.krs.find(k=>k.id===kid); if(!k) return; if(f==='current'){ v=Math.max(0,+v||0); const was=k.current; k.current=v; if (k.src) k.base=v-(+k.srcN||0); if (o0.track==='grillz' && k.target===1) dFromKR(k, v>=1); if (kind==='y') k.auto=0; commit(); if(k.target && was<k.target && v>=k.target){ toast(`🎯 KR hit: ${k.text}`); confetti(); } } else { k[f]= f==='target' ? Math.max(1,+v||1) : v; commit({skipXp:true}); } }
function bumpKr(kind,key,oid,kid,n){ const k=objStore(kind,key).objectives.find(o=>o.id===oid)?.krs.find(k=>k.id===kid); if(k) setKr(kind,key,oid,kid,'current',k.current+n); }
function delKr(kind,key,oid,kid){ const o=objStore(kind,key).objectives.find(o=>o.id===oid); if(o) o.krs=o.krs.filter(k=>k.id!==kid); commit({skipXp:true}); }
function addKr(e,kind,key,oid){ e.preventDefault(); const [t,n]=e.target.querySelectorAll('input'), sel=e.target.querySelector('select'); const o=objStore(kind,key).objectives.find(o=>o.id===oid); if(o&&t.value.trim()){ const k={id:uid(),text:t.value.trim(),target:Math.max(1,+n.value||1),current:0,unit:''}; if (sel){ if (sel.value){ k.src=sel.value; k.base=0; if (ksrc(sel.value)?.[4]==='$') k.unit='$'; } else k.srcOff=1; } o.krs.push(k); } commit({skipXp:true}); return false; }
function setQReview(q,k,v){ S.quarters[q].review ||= {}; S.quarters[q].review[k]=v; commit({skipXp:true}); }
function closeQuarter(q){ const r=S.quarters[q].review ||= {}; r.closed = r.closed ? '' : TODAY; commit(); }
function newQuarter(q){ const prev=S.quarters[qShift(q,-1)]; S.quarters[q]={objectives:(prev?prev.objectives:[]).map(o=>({id:uid(),track:o.track,title:o.title,krs:o.krs.map(k=>({id:uid(),text:k.text,target:k.target,current:0,unit:k.unit}))})),review:{}}; curQ=q; commit({skipXp:true}); toast('Copied last season — now rewrite the ones that were wrong.'); }

/* ---------- YEAR ---------- */
function vYear(){
  const y=curY, Y=S.years[y];
  if(!Y) return `<div class="hdr"><h2>${y}</h2><div class="daynav"><button class="btn ghost sm" onclick="curY=String(+curY-1);render()">‹</button><button class="btn ghost sm" onclick="curY=String(+curY+1);render()">›</button></div></div><div class="card"><div class="empty">No yearly goals for ${y} yet.</div><div class="row" style="gap:8px"><button class="btn" onclick="openOkrSug('${y}')">✨ Suggested ${y} goals</button><button class="btn ghost" onclick="newYear('${y}')">Write my own</button></div></div>`;
  const total = Y.objectives.length ? Y.objectives.reduce((s,o)=>s+objPct(o),0)/Y.objectives.length : 0;
  const qs = Object.keys(S.quarters).filter(q=>q.startsWith(y)).sort();
  if (window.__pbSheet!=='y'){ const dl=Math.max(0,daysBetween(TODAY,y+'-12-31')), KR=Y.objectives.flatMap(o=>o.krs||[]);
    return yrPage(y,Y); }   /* b378: Year — Old Year bar · four seasons · objectives · plaques */
  return `
  ${!Y.objectives.length?`<div class="card"><div class="empty">No goals for ${y} yet.</div><button class="btn good" style="width:100%;justify-content:center" onclick="openOkrSug('${y}')">💡 Suggested goals for ${y}</button></div>`:''}${y===THIS_Y&&TODAY.slice(5,7)>='10'&&!S.years[String(+y+1)]?`<button class="btn sec" style="width:100%;justify-content:center" onclick="openOkrSug('${+y+1}')">✨ Plan ${+y+1} with Tega</button>`:''}
  <div class="grid g2">
    ${Y.objectives.map(o=>{ const p=objPct(o); return `<div class="card obj" style="--tc:${tColor(o.track)}">
      <div class="row between" style="margin-bottom:6px">${trackChip(o.track)}<span class="row"><span class="chip">${p>=1?'✅ done':p>=.6?'🟢 on track':p>=.3?'🟡 at risk':'⚪ early'}</span><button class="x" onclick="delObj('y','${y}','${o.id}')">✕</button></span></div>
      <h3><textarea class="grow bare" rows="1" style="background:transparent;border:0;width:100%;outline:none;font:inherit;padding:0;color:inherit" onchange="setObjTitle('y','${y}','${o.id}',this.value)">${esc(o.title)}</textarea></h3>
      ${bar(p,tColor(o.track))}
      <details class="yr-d"><summary>${o.krs.filter(k=>k.target&&k.current>=k.target).length}/${o.krs.length} key results</summary>
      <div style="margin-top:8px">${o.krs.map(k=>`<div class="kr ${k.target&&k.current>=k.target?'hit':''}"><div class="t"><textarea class="grow" rows="1" onchange="setKr('y','${y}','${o.id}','${k.id}','text',this.value)">${esc(k.text)}</textarea></div>
        <div class="ctl">${k.target===1?`<button class="btn sm ${k.current>=1?'good':'ghost'}" onclick="setKr('y','${y}','${o.id}','${k.id}','current',${k.current>=1?0:1})">${k.current>=1?'✓ done':'mark done'}</button>`:`<input class="mini num" type="number" value="${k.current}" onchange="setKr('y','${y}','${o.id}','${k.id}','current',this.value)"><span class="num">/</span><input class="mini num" type="number" min="1" value="${k.target}" onchange="setKr('y','${y}','${o.id}','${k.id}','target',this.value)" aria-label="Target">`}<button class="x" onclick="delKr('y','${y}','${o.id}','${k.id}')">✕</button></div>
        <div class="kr-src" style="grid-column:1/-1"><select class="inp" onchange="setKrSrc('y','${y}','${o.id}','${k.id}',this.value)" aria-label="Updates from">${srcOpts(k.src)}</select></div></div>`).join('')}</div>
      <form class="kr-add" onsubmit="return addKr(event,'y','${y}','${o.id}')"><div class="row" style="gap:6px;flex-wrap:nowrap"><input class="inp" style="flex:1;min-width:0" placeholder="new key result" required><input class="inp num" type="number" placeholder="target" style="width:76px" value="1" min="1"></div><div class="row" style="gap:6px;flex-wrap:nowrap"><select class="inp" style="flex:1;min-width:0">${srcOpts('')}</select><button class="btn ghost sm">Add</button></div></form></details>
    </div>`;}).join('')}
    ${addFold('yobj'+y,'Objective',`<form class="stack" onsubmit="return addObj(event,'y','${y}')"><select class="inp" name="track">${TRACKS.map(t=>`<option value="${t.key}" ${qAddTrack===t.key?'selected':''}>${t.icon} ${t.name}</option>`).join('')}</select><input class="inp" name="title" placeholder="objective" required><button class="btn">Add objective</button></form>`)}
  </div>`;
}
function newYear(y){ S.years[y]={objectives:TRACKS.map(t=>({id:uid(),track:t.key,title:'',krs:[]}))}; commit({skipXp:true}); }

/* ---------- VISION ---------- */
function vVision(){
  const ms=S.vision.milestones, years=['2026','2027','2028','2029','2030','2031'];
  const done=ms.filter(m=>m.done).length;
  if (window.__pbSheet==='v') return `<div class="grid g2">
    ${[window.__pbY].map(y=>`<details class="card vy" open><summary class="hdr"><h2>${y}${y===THIS_Y?' · this year':''}</h2><span class="sub">${ms.filter(m=>m.year===y&&m.done).length}/${ms.filter(m=>m.year===y).length} ›</span></summary>
      <div class="stack">${ms.filter(m=>m.year===y).map(m=>`<div class="check ${m.done?'on':''}" onclick="toggleMilestone('${m.id}')"><div class="box">${m.done?'✓':''}</div><div class="txt">${esc(m.text)}${(()=>{ const o=(S.quarters[THIS_Q]?.objectives||[]).find(o=>o.track===m.track); return o&&!m.done?`<small class="ms-link">↳ ${THIS_Q}: ${esc(o.title)} · ${Math.round(objPct(o)*100)}%</small>`:''; })()}</div><span class="side">${tIcon(m.track)}</span><button class="x" onclick="event.stopPropagation();delMilestone('${m.id}')">✕</button></div>`).join('')||'<div class="empty">🏁 No milestones yet</div>'}</div>
      ${addFold('ms'+y,'Milestone',`<form class="inline" onsubmit="return addMilestone(event,'${y}')" data-vy="1"><select class="inp" style="width:auto">${TRACKS.map(t=>`<option value="${t.key}">${t.icon}</option>`).join('')}</select><input class="inp" placeholder="milestone for ${y}" required><button class="btn ghost sm">+</button></form>`)}
    </details>`).join('')}
  </div>`;
  return vsPage(ms,years,done);   /* b379: Vision — the 2031 banner · six worlds · this year's milestones as banners */
}
function toggleMilestone(id){ const m=S.vision.milestones.find(m=>m.id===id); m.done=!m.done; if (m.done) m.doneOn ||= TODAY; commit(); if(m.done){ toast('🗺️ Milestone done. +200 XP'); try { lgMint(m.id); } catch(e){ confetti(); } } }   /* b415: a Legendary card is minted
function delMilestone(id){ S.vision.milestones=S.vision.milestones.filter(m=>m.id!==id); commit({skipXp:true}); }
function addMilestone(e,y){ e.preventDefault(); const [sel,inp]=[e.target.querySelector('select'),e.target.querySelector('input')]; S.vision.milestones.push({id:uid(),year:y,track:sel.value,text:inp.value.trim(),done:false}); commit({skipXp:true}); return false; }


/* b375: Week = Quest board. The villain bar (tap → the fight), the week's calendar, your weekly quests as cards, the Sunday review. */
function wbPage(w){ const days=weekDays(w), left=Math.max(0,daysBetween(TODAY,days[6])), L=weekInits(w), wk=week(w), rv=wk.review||{};
  const Q=L.map(i=>{ const t=i.src?wkTargetOf(i,w):1, n0=i.src?((wk.prog||{})[i.id]??wkProg(w,i)??0):0, done=!!wk.inits[i.id]||(i.src&&n0>=t), cue=(wk.when||{})[i.id]||i.when||(String(i.text).match(/\(([^)]*)\)\s*$/)||[])[1]||''; return {i,t,n:Math.min(n0,t),done,cue,txt:String(i.text).replace(/\s*\([^)]*\)\s*$/,'')}; });
  const dn=Q.filter(x=>x.done).length;
  return `${pbHead('THE BOARD',`WEEK ${+w.split('-W')[1]}`,`${nice(days[0])} – ${nice(days[6])}${w===THIS_WEEK?` · ${left} day${left===1?'':'s'} left`:''}`,`<button onclick="curWeek=weekShift(curWeek,-1);render()" aria-label="Previous week">‹</button><button onclick="curWeek=weekShift(curWeek,1);render()" ${w>=THIS_WEEK?'disabled':''} aria-label="Next week">›</button>`,'place_arena')}
  ${wbBoss(w,Q.length-dn)}
  ${w===THIS_WEEK?'':'<div class="wb-lab td1"><b>THAT WEEK</b></div>'}
  <div class="wb-lab td1"><b>QUEST BOARD</b><span class="num">${dn}/${Q.length}</span><button class="wb-ed" onclick="plOpen('wq','${w}')">EDIT</button></div>
  ${Q.length?`<div class="on-l">${Q.map(x=>wbRow(w,x)).join('')}</div>`:`<button class="wb-empty td1" onclick="plOpen('wq','${w}')">No quests yet — set this week’s moves ›</button>`}
  ${w===THIS_WEEK?homeAgenda().replace('class="card sec mm-cal','class="td1 card sec mm-cal wb-cal'):wbDays(days)}
  <div class="pb-pls">${pbPlaque(`SUNDAY REVIEW${rv.done?' ✓':''}`, rv.done?'done':'builds next week', `plOpen('wr','${w}')`)}</div>`; }
function wbBoss(w,left){ const B=(()=>{ try { return wkBoss(w); } catch(e){ return {none:1}; } })(); if (B.none) return '';
  const max=B.max||B.full||Math.max(1,B.hp), pct=B.dead?0:Math.max(0,Math.min(1,B.hp/max)), live=w===THIS_WEEK;
  return `<button class="wb-boss td1 ${B.dead?'dead':''}" ${live?'onclick="vsFight()"':''} aria-label="${esc(B.n)}"><img src="${bigStill(B.k)||''}" alt=""><span class="wb-bt"><b>${esc(String(B.n).toUpperCase())}</b>${B.armor&&!B.dead?`<i class="wb-arm">${[...Array(B.armor)].map((_,k)=>`<u class="${k<B.armorLeft?'on':''}"></u>`).join('')}</i>`:''}<i class="wb-hp"><u style="width:${Math.round(pct*100)}%"></u><em class="num">${B.dead?'BEATEN':Math.round(B.hp)+' HP'}</em></i>${week(w).weak&&!B.dead?`<small class="wb-wk">WEAKNESS · ${esc(week(w).weak)}</small>`:''}<small>${B.dead?'Down this week. Everything now is bonus.':left?`${left} quest${left===1?'':'s'} left before Sunday${live?' · tap to fight':''}`:'Every quest done. Finish it.'}</small></span></button>`; }
function wbDays(days){ return `<div class="wb-days td1">${days.map((k,j)=>{ const on=dayActive(k); return `<button class="${on?'on':''}" onclick="curDay='${k}';go('today')"><small>${'MTWTFSS'[j]}</small><b class="num">${on?'✓':parseD(k).getDate()}</b></button>`; }).join('')}</div>`; }
/* b445: a quest is a row like a Top 3 (one design for things you tick) */
function wbRow(w,x){ const t=TRACKS.find(t=>t.key===x.i.track)||{}; return `<div class="on-q"><button class="on-r wb-c ${x.done?'on done':''}" onclick="toggleInit('${w}','${x.i.id}')" aria-pressed="${x.done}"><span class="on-ck"><i class="on-box ${x.done?'on':''}" aria-hidden="true"></i></span><span class="on-t">${esc(x.txt)}${x.cue?`<small>${esc(x.cue)}</small>`:''}</span><span class="on-ar" style="--c:${t.key?tColor(t.key):'#b9a9d3'}"><b>${esc(String(t.name||'').split(' ')[0])}</b>${x.t>1?`<small>${Math.round(x.n*10)/10}/${x.t}</small>`:''}</span></button>${wbKR(w,x.i)}</div>`; }
function wbCard(w,x){ const r=x.done?'L':x.cue?'E':'R', art=(PXW['cart_'+(T3_ART[x.i.track]||'main')]||{}).src||'', area=(TRACKS.find(t=>t.key===x.i.track)||{}).name||x.i.track||'quest', big=x.t>8;
  return `<div role="button" tabindex="0" class="wb-c tc r-${r} ${x.done?'done':''} ${pxc('card2_'+r)}" onclick="toggleInit('${w}','${x.i.id}')" aria-label="${esc(x.txt)}"><i class="tc-cb" aria-hidden="true"></i><span class="tc-n">${esc(String(area).toUpperCase())}</span><span class="tc-a">${art?`<img src="${art}" alt="">`:''}</span>${x.done?'<b class="tc-st">CLEARED</b>':''}<span class="tc-x"><span>${esc(x.txt)}</span>${x.cue?`<small>${esc(x.cue)}</small>`:''}</span><span class="wb-pp">${big?`<em class="num">${Math.round(x.n*10)/10}/${x.t}</em>`:[...Array(Math.max(1,x.t))].map((_,k)=>`<i class="${k<x.n||x.done?'f':''}"></i>`).join('')}</span></div>`; }

/* b376: Season = season pass. Boss bar (key results hit / needed, tap → the finale), a chest per week (won / escaped / now / ahead),
   objectives as rows with a ring and pace, then plan-next-season and Season Close. Tap an objective → its key results. */
function sbPage(q,Q,rows,el,lastWeek){ const n=+q.slice(-1), SB=seasonBoss(q), W=qWeeks(q), [qs,qe]=qRange(q), left=Math.max(0,daysBetween(TODAY,qe)), rv=Q.review||{}, nq=qShift(q,1), NM=['FROST','BLOOM','HEAT','HARVEST'][n-1];
  const st=w=>{ if (w===THIS_WEEK) return 'now'; if (weekMonday(w)>TODAY) return 'fut'; try { const B=wkBoss(w); return B.none?'miss':B.dead?'won':'esc'; } catch(e){ return 'miss'; } };
  const S0=W.map(st), won=S0.filter(x=>x==='won').length, i0=Math.max(0,S0.indexOf('now'));
  const chest=k=>(PXW[k==='won'?'chest_E':k==='now'?'chest_R':'chest_C']||{}).src||'';
  const nav=`${pbHead(`SEASON ${n} · ${q.slice(0,4)}`,NM,`${q<THIS_Q?'Ended':`${left} day${left===1?'':'s'} left`} · ${Math.round(el*100)}% gone`,`<button onclick="curQ=qShift(curQ,-1);qOpen=null;render()" aria-label="Previous season">‹</button><button onclick="curQ=qShift(curQ,1);qOpen=null;render()" aria-label="Next season">›</button>`,'place_season')}`;
  const hp=Math.max(1,SB.need||1), boss=`<button class="wb-boss sb-boss td1 ${SB.dead?'dead':''}" onclick="seasonFight('${q}')" aria-label="${esc(SB.n)}"><img src="${bigStill(sbKey(q))||''}" alt=""><span class="wb-bt"><b>${esc(String(SB.n).toUpperCase())}</b><i class="sb-seg">${[...Array(Math.min(hp,12))].map((_,k)=>`<u class="${k<(SB.hits||0)||SB.dead?'x':''}"></u>`).join('')}</i><small>${SB.dead?'Beaten this season.':`${SB.hits||0}/${SB.need||0} key results hit · waits at the end of week ${+W[W.length-1].split('-W')[1]}`}</small></span></button>`;
  const pass=`<div class="wb-lab td1"><b>SEASON PASS</b><span>${won} chest${won===1?'':'s'} won · a chest for every week you win</span></div>
    <div class="sb-pass td1" data-i="${i0}">${W.map((w,j)=>{ const k=S0[j]; return `<button class="sb-t ${k}" onclick="curWeek='${w}';go('week')" ${k==='fut'?'disabled':''} aria-label="Week ${+w.split('-W')[1]}: ${k}"><span class="sb-b">${chest(k)?`<img src="${chest(k)}" alt="">`:''}${k==='won'?'<i>✓</i>':k==='esc'?'<i>✕</i>':''}</span><b>W${+w.split('-W')[1]}</b></button>`; }).join('')}<button class="sb-t boss" onclick="seasonFight('${q}')" aria-label="Season finale"><span class="sb-b">☠</span><b>FINAL</b></button></div>`;
  const nB=rows.filter(r=>r.st==='behind'||r.st==='well behind').length;
  const obj=rows.length?rows.map(r=>sbObj(r,el,`plOpen('q','${q}')`)).join('')
    :S.fresh?`<button class="wb-empty td1" onclick="setupGoal()">No goals yet — set your first one ›</button>`:`<button class="wb-empty td1" onclick="openOkrSug('${q}')">No objectives yet — see suggestions ›</button>`;
  return `${nav}${boss}${pass}<div class="wb-lab td1"><b>OBJECTIVES</b><span>${nB?`${nB} need a push`:'all on pace'}</span><button class="wb-ed" onclick="plOpen('q','${q}')">EDIT</button></div>${obj}
    <div class="pb-pls">${q>=THIS_Q?pbPlaque('PLAN NEXT SEASON',nq,`openOkrSug('${nq}')`):''}${pbPlaque(`SEASON CLOSE${rv.closed?' ✓':''}`, rv.closed?'relive it':lastWeek?'open now':nice(addDays(qe,-3)), `openQClose('${q}')`)}</div>`; }
function sbScroll(){ try { const p=document.querySelector('#view .sb-pass'); if (!p) return; const t=p.children[+p.dataset.i||0]; if (t) p.scrollLeft=Math.max(0,t.offsetLeft-p.clientWidth/2+t.offsetWidth/2); } catch(e){} }

function sbObj(r,el,on){ const bad=r.st==='behind'||r.st==='well behind', done=r.st==='done', ic=(PXW['cart_'+(T3_ART[r.o.track]||'main')]||{}).src||'', area=(TRACKS.find(t=>t.key===r.o.track)||{}).name||r.o.track||'', pc=Math.round(Math.min(1,r.p)*100), fl=done&&sbFlipOnce(r.o.id);
  return `<button class="sb-o td1 ${bad?'bad':''} ${done?'done':''}" onclick="${on}" aria-label="${esc(r.o.title||'Objective')}">${ic?`<img class="sb-art" src="${ic}" alt="">`:'<i class="sb-art"></i>'}<span class="sb-bd"><span class="sb-ar">${esc(String(area).toUpperCase())}</span><span class="sb-tl">${esc(String(r.o.title||'Objective').toUpperCase())}</span><span class="sb-sg">${[...Array(10)].map((_,k)=>`<u class="${k<Math.round(pc/10)?'f':''}"></u>`).join('')}<i style="left:${Math.round(el*100)}%"></i></span><span class="sb-ft"><span>${done?'card earned':bad?'needs a push':'on pace'}</span><b class="num">${pc}%</b></span></span>
    <span class="sb-cd ${done?'up':''} ${fl?'flip':''}" style="--p:${pc}%" aria-hidden="true"><span class="sb-cb"><i class="sb-fill"></i><i class="sb-gem">${done?'':'?'}</i></span>${done?`<span class="sb-cf">${ic?`<img src="${ic}" alt="">`:''}<i>★</i></span>`:''}</span>${bad?'<em class="sb-rb">PUSH</em>':''}</button>`; }
function sbFlipOnce(id){ try { const k='tega-cf-'+id, t=+localStorage.getItem(k)||0, now=Date.now(); if (!t){ localStorage.setItem(k,String(now)); return true; } return now-t<1100; } catch(e){ return false; } }   /* b377: an objective's card flips over once, the first time you see it done */

/* b378: Year, same game as Week and Season: the Old Year bar (deck cards played / needed, tap → showdown), the year's four seasons as a pass
   (beaten / escaped / now / ahead, tap → that season), objectives as banners whose card fills and flips at 100%. */
function yrPage(y,Y){ const YB=yearBoss(y), N=['FROST','BLOOM','HEAT','HARVEST'], dl=Math.max(0,daysBetween(TODAY,y+'-12-31')), el=y<THIS_Y?1:y>THIS_Y?0:Math.max(0,Math.min(1,daysBetween(y+'-01-01',TODAY)/365));
  const need=Math.max(1,YB.need), nav=pbHead('THE YEAR',y,y<THIS_Y?'Ended':`${dl} day${dl===1?'':'s'} left · ${Math.round(el*100)}% gone`,`<button onclick="curY=String(+curY-1);render()" aria-label="Previous year">‹</button><button onclick="curY=String(+curY+1);render()" aria-label="Next year">›</button>`,'place_titles');
  const boss=`<button class="wb-boss sb-boss td1 ${YB.dead?'dead':''}" onclick="yearFight()" aria-label="The Old Year"><img src="${bigStill('oldyear')||''}" alt=""><span class="wb-bt"><b>THE OLD YEAR</b><i class="sb-seg">${[...Array(Math.min(need,12))].map((_,k)=>`<u class="${YB.dead||k<Math.round(YB.used/need*Math.min(need,12))?'x':''}"></u>`).join('')}</i><small>${YB.dead?'Beaten. The year is yours.':`${YB.deck.length} card${YB.deck.length===1?'':'s'} in your deck · need ${need} · showdown ${nice(YB.opens)}`}</small></span></button>`;
  const st=q=>{ const now=q===THIS_Q; if (now) return 'now'; if (q>THIS_Q) return 'fut'; try { return seasonBoss(q).dead?'won':'esc'; } catch(e){ return 'esc'; } };
  const seas=`<div class="wb-lab td1"><b>FOUR SEASONS</b><span>beat one = 3 Old Year cards</span></div><div class="yr-pass td1">${[1,2,3,4].map(i=>{ const q=y+'-Q'+i, k=st(q), bg=(PXW[SEASON_AR[i]]||{}).src||'', sk=bigStill(SEASON_SK[i])||''; return `<button class="yr-s ${k}" onclick="plOpen('q','${q}')" aria-label="${q} ${N[i-1]}" style="${bg?`--bg:url(${bg})`:''}">${sk?`<img src="${sk}" alt="">`:''}<b>${N[i-1]}</b><em>${k==='won'?'✓ BEATEN':k==='esc'?'✕ ESCAPED':k==='now'?'NOW':'AHEAD'}</em></button>`; }).join('')}</div>`;
  const rows=Y.objectives.map(o=>{ const p=objPct(o), gap=p-el; return {o,p,gap,st:p>=1?'done':gap>=-.05?'on pace':gap>=-.2?'behind':'well behind'}; }).sort((a,b)=>(a.st==='done')-(b.st==='done')||a.gap-b.gap);
  const nB=rows.filter(r=>r.st==='behind'||r.st==='well behind').length;
  const obj=rows.length?rows.map(r=>sbObj(r,el,`plOpen('y','${y}')`)).join(''):`<button class="wb-empty td1" onclick="openOkrSug('${y}')">No yearly objectives yet — see suggestions ›</button>`;
  return `${nav}${boss}${seas}<div class="wb-lab td1"><b>YEAR OBJECTIVES</b><span>${nB?`${nB} need a push`:rows.length?'all on pace':''}</span><button class="wb-ed" onclick="plOpen('y','${y}')">EDIT</button></div>${obj}
    <div class="pb-pls">${pbPlaque('NEXT YEAR', String(+y+1), `openOkrSug('${+y+1}')`)}</div>`; }

/* b379: 5-Year, same game as the other pages but no boss: the Vision banner (your 2031 line, milestones won), six worlds (cleared / now / open / locked),
   this year's milestones as banners — tap one to claim it and its card flips. */
function vsPage(ms,years,done){ const BG=['arena_harvest','arena_frost','arena_bloom','arena_heat','arena_night','arena_forest'], yi=Math.max(0,years.indexOf(THIS_Y));
  const open=i=>years[i]<=THIS_Y||years.slice(0,i).every(z=>{ const l=ms.filter(m=>m.year===z); return !l.length||l.every(m=>m.done); });
  const tot=Math.max(1,ms.length), seg=Math.min(12,tot), stmt=S.vision.statement||'';
  const hero=`<div class="vs-hero td1" style="${PXW.arena_forest?`--bg:url(${PXW.arena_forest.src})`:''}"><span class="vs-cr">👑</span><span class="vs-bt"><small>THE VISION · 2031</small>
    <textarea class="vs-st" rows="3" placeholder="✎ Tap to write where you’ll be in 2031" onchange="S.vision.statement=this.value;commit({skipXp:true})">${esc(stmt)}</textarea>
    <i class="sb-seg vs-seg">${[...Array(seg)].map((_,k)=>`<u class="${k<Math.round(done/tot*seg)?'g':''}"></u>`).join('')}</i><em>${done}/${ms.length} milestone${ms.length===1?'':'s'} won · ${Math.max(0,2031-+THIS_Y)} years to go</em></span></div>`;
  const worlds=`<div class="wb-lab td1"><b>SIX WORLDS</b><span>clear a year’s milestones to open the next</span></div><div class="vs-w td1">${years.map((y,i)=>{ const L=ms.filter(m=>m.year===y), d=L.filter(m=>m.done).length, op=open(i), now=y===THIS_Y, last=i===years.length-1, clr=L.length&&d===L.length&&y<THIS_Y, bg=(PXW[BG[i]]||{}).src||'';
      return `<button class="yr-s vs-t ${now?'now':clr?'won':op?'':'fut lock'}" onclick="plOpen('v','${y}')" aria-label="${y} milestones" style="${bg?`--bg:url(${bg})`:''}"><span class="vs-ic">${now?meArt(44):last?'👑':!op?'🔒':clr?'✓':''}</span><b>${last?'VISION ':'WORLD '+(i+1)+' · '}${y}</b><em>${now?'NOW':!op?'LOCKED':clr?'CLEARED':L.length?`${d}/${L.length}`:'OPEN'}</em></button>`; }).join('')}</div>`;
  const L=ms.filter(m=>m.year===THIS_Y);
  const row=m=>{ const ic=(PXW['cart_'+(T3_ART[m.track]||'main')]||{}).src||'', area=(TRACKS.find(t=>t.key===m.track)||{}).name||m.track||'', fl=m.done&&sbFlipOnce('ms-'+m.id), o=!m.done&&(S.quarters[THIS_Q]?.objectives||[]).find(o=>o.track===m.track);
    return `<button class="sb-o vs-m td1 ${m.done?'done':''}" onclick="toggleMilestone('${m.id}')" aria-label="${esc(m.text)}">${ic?`<img class="sb-art" src="${ic}" alt="">`:'<i class="sb-art"></i>'}<span class="sb-bd"><span class="sb-ar">${esc(String(area).toUpperCase())}</span><span class="sb-tl">${esc(String(m.text).toUpperCase())}</span><span class="sb-ft"><span>${m.done?'card earned':o?`fed by ${THIS_Q}: ${esc(o.title)} · ${Math.round(objPct(o)*100)}%`:'tap when it’s done'}</span></span></span>
      <span class="sb-cd ${m.done?'up':''} ${fl?'flip':''}" style="--p:${m.done?100:0}%" aria-hidden="true"><span class="sb-cb"><i class="sb-fill"></i><i class="sb-gem">${m.done?'':'?'}</i></span>${m.done?`<span class="sb-cf">${ic?`<img src="${ic}" alt="">`:''}<i>★</i></span>`:''}</span></button>`; };
  return `${pbHead('THE CAMPAIGN','2026 → 2031','one world per year','','statue')}${hero}${worlds}
    <div class="wb-lab td1"><b>${THIS_Y} MILESTONES</b><span class="num">${L.filter(m=>m.done).length}/${L.length}</span><button class="wb-ed" onclick="plOpen('v','${THIS_Y}')">EDIT</button></div>
    ${L.length?L.map(row).join(''):`<button class="wb-empty td1" onclick="plOpen('v','${THIS_Y}')">No milestones for ${THIS_Y} yet — add one ›</button>`}`; }

function wbKR(w,i){ const r=qKR(i); return r?`<button class="wb-kr" onclick="qkOpen('${w}','${i.id}')"><i>KR</i><span>${esc(r.k.text.replace(/\s*\([^)]*\)\s*$/,''))}</span><b class="num">${+r.k.current||0}/${+r.k.target||0}</b></button>`:`<button class="wb-kr none" onclick="qkOpen('${w}','${i.id}')"><span>＋ link a key result</span></button>`; }
