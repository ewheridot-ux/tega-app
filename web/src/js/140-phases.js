/* ===================== Phase 1 · daily loop: away days, road sessions, suggested Top 3 ===================== */
function awayOn(k){ try { return mAll().some(e=>!['cancelled','released','declined','nobook'].includes(e.s) && ['job','fitting','casting','test','travel'].includes(e.t) && e.d.includes(k)); } catch(err){ return false; } }
const ROAD=[['design','✏️','Design / sketch'],['wax','🕯️','Wax carving'],['outreach','💬','Client outreach'],['admin','📋','Admin · price sheet · DBA'],['study','📚','Study a lesson']];
function roadOpen(){ let m=document.getElementById('road'); if(!m){ m=document.createElement('div'); m.id='road'; m.addEventListener('click',e=>{ if(e.target===m) m.remove(); }); document.body.appendChild(m); }
  const D=ensureDatum(), today=(D.road||[]).filter(r=>r.d===curDay);
  m.className='modal'; m.innerHTML=`<div class="card"><div class="row between"><h2 style="font-size:20px">✈️ Datum on the road</h2><button class="x" onclick="document.getElementById('road').remove()">✕</button></div>
    <div class="sub" style="margin:4px 0 12px">Travel day · any of these counts.</div>
    <div class="stack" style="gap:8px">${ROAD.map(([k,ic,l])=>`<button class="road-b ${today.some(r=>r.kind===k)?'on':''}" onclick="roadLog('${k}')"><span>${ic}</span><b>${l}</b>${today.some(r=>r.kind===k)?'<i>✓</i>':''}</button>`).join('')}</div>
    ${today.length?`<button class="btn ghost sm" style="margin-top:10px" onclick="roadUndo()">Undo today's road session</button>`:''}</div>`; }
function roadLog(kind){ const D=ensureDatum(); D.road ||= []; if (!D.road.some(r=>r.d===curDay&&r.kind===kind)) D.road.push({id:uid(), d:curDay, kind}); ensureDay(curDay).habits.datum=true; document.getElementById('road')?.remove(); commit(); toast('◆ Road session counted'); }
function roadUndo(){ const D=ensureDatum(); D.road=(D.road||[]).filter(r=>r.d!==curDay); ensureDay(curDay).habits.datum=false; document.getElementById('road')?.remove(); commit({skipXp:true}); }

/* ===================== Phase 2 · money truth: checks follow the statement, real 2026 tax, debt payoff ===================== */
function syncChecksFromStmt(){
  try { const all=[ONE_STMT, ...((S.model&&S.model.stmts)||[])], st=stmtNow(), C=S.money.checks; let ch=false;
    const paidBy={}; for (const s0 of all) for (const p of s0.pays||[]) for (const j of p.jobs||[]) paidBy[j.inv]=p;
    for (const c of C){ if (c.got) continue; const m=/INV-\d+/.exec(c.note||''); if (m && paidBy[m[0]]){ const p=paidBy[m[0]]; c.got=true; c.gotOn=p.d; c.note=(c.note||'')+' · paid '+p.id; ch=true; } }
    const have=new Set([...C.flatMap(c=>(c.note||'').match(/INV-\d+/g)||[]), ...((S.money.s.planInvs)||[])]);
    const fresh=(st.inv||[]).filter(x=>!have.has(x.inv) && !paidBy[x.inv] && x.d>='2026-01-01');
    const plan=S.money.s.payEvery===14 && S.money.s.payFrom;
    if (fresh.length && plan){ let owed=fresh.reduce((a,x)=>a+x.net+(x.exp||0),0), last=C.filter(c=>!c.got).map(c=>c.d).sort().pop()||addDays(TODAY,0); const per=+S.money.s.payAmt||4000; let open=C.filter(c=>!c.got).sort((a,b)=>b.d.localeCompare(a.d))[0];
      S.money.s.planInvs=[...new Set([...(S.money.s.planInvs||[]), ...fresh.map(x=>x.inv)])];
      if (open && open.amt<per){ const top=Math.min(per-open.amt, owed); open.amt=Math.round((open.amt+top)*100)/100; owed-=top; }
      while (owed>0.5){ last=addDays(last,14); const amt=Math.min(per, Math.round(owed*100)/100); C.push({id:uid(), d:last, amt, note:ME.ag+' · every 2 weeks', got:false}); owed-=amt; }
      return true; }
    if (fresh.length){ let last=C.filter(c=>!c.got).map(c=>c.d).sort().pop()||TODAY; const slot=d=>{ const [y,m,dd]=d.split('-').map(Number); if (dd<15) return `${y}-${String(m).padStart(2,'0')}-15`; const e=new Date(y,m,0).getDate(); return dd<e?`${y}-${String(m).padStart(2,'0')}-${e}`:(m===12?`${y+1}-01-15`:`${y}-${String(m+1).padStart(2,'0')}-15`); };
      const grp={}; for (const x of fresh) (grp[x.inv] ||= []).push(x);
      for (const [inv,L] of Object.entries(grp)){ last=slot(addDays(last,1)); const amt=L.reduce((a,x)=>a+x.net+(x.exp||0),0); C.push({id:uid(), d:last, amt:Math.round(amt*100)/100, note:`${ME.clientS} ${L.map(x=>nice(x.d)).join(', ')} · ${inv}`.replace(new RegExp('^'+ME.clientS), ME.clientRe.test(L[0].client)?ME.clientS:L[0].client), got:false}); ch=true; } }
    return ch; } catch(e){ return false; }
}
function stmtReceived(year){ const st=stmtNow(), all=[ONE_STMT, ...((S.model&&S.model.stmts)||[])], seen=new Set(), rows=[];
  for (const s0 of all) for (const p of s0.pays||[]) if (p.d.startsWith(year) && !seen.has(p.id)){ seen.add(p.id); rows.push({d:p.d, amt:p.amt}); }
  for (const t of agencyDeposits()) if (t.d.startsWith(year) && t.d>st.asOf) rows.push({d:t.d, amt:t.amt});
  return rows; }
// b304: Old tax bills — enter what you owe for an earlier year; the money plan does the rest
function taxDebtCard(){ const L=TD_(), tot=tdTotal(); let clr=null; try { clr=tot>0.5?(projection().rows.find(r=>r.oldLeft!=null&&r.oldLeft<=0.5)||{}).d:null; } catch(e){}
  const row=t=>{ const left=tdLeft(t), paid=tdPaid(t), P=t.plan;
    return `<button class="td-r ${left<=0.5?'done':''}" onclick="tdSheet('${t.id}')"><span class="row between"><b>${esc(t.yr+' · '+t.who)}</b><b class="num">${left<=0.5?'✓ paid':money0(left)+' left'}</b></span>
      <small>${money0(+t.amt||0)} tax${+t.pen?` + ${money0(+t.pen)} penalties & interest`:''}${paid?` · ${money0(paid)} paid`:''} · ${t.filed?'filed '+nice(t.filed):'not filed yet'}${P&&+P.mo>0?` · plan ${money0(+P.mo)}/mo`:''} ›</small></button>`; };
  return `<div class="card sec td-card"><div class="row between"><span class="tag">Old tax bills</span>${tot>0.5?`<b class="num" style="color:var(--bad)">${money0(tot)}</b>`:''}</div>
    ${L.length?L.map(row).join(''):`<div class="help keep" style="margin-top:6px">Owe for an earlier year? Add it — each check pays it right after your credit cards, and investing waits until it's $0.</div>`}
    ${tot>0.5?`<div class="help keep note" style="margin-top:8px">${clr?`Paid off by <b>${nice(clr)}</b> on the checks you're expecting.`:`Your expected checks don't clear it yet — set up a payment plan (tap a bill).`} Investing and the house fund wait until then.</div>`:''}
    ${addFold('tdadd','Old tax bill',`<form class="td-add" onsubmit="return tdAdd(event)"><input class="inp" name="yr" type="number" inputmode="numeric" min="2000" max="2099" placeholder="Year" required>
      <input class="inp" name="who" list="td-who" placeholder="IRS / state" required><datalist id="td-who"><option>IRS</option><option>Illinois</option><option>New York</option></datalist>
      <input class="inp" name="amt" type="number" inputmode="decimal" min="0" step="1" placeholder="Tax owed $" required><input class="inp" name="pen" type="number" inputmode="decimal" min="0" step="1" placeholder="Penalties + interest $">
      <button class="btn sm">Add tax bill</button></form>`)}</div>`; }
function tdAdd(e){ e.preventDefault(); const f=e.target, v=n=>f.querySelector(`[name=${n}]`).value.trim(), yr=+v('yr'), amt=+v('amt');
  if (!yr || !(amt>=0) || !v('who')) return false; const who=/^irs$/i.test(v('who'))?'IRS':v('who');
  TD_().push({id:uid(), yr, who, amt, pen:+v('pen')||0, paid:[], plan:null, filed:'', fileBy:addDays(TODAY,14), added:TODAY}); commit({skipXp:true}); toast(`${yr} ${who} added — the plan pays it after your cards`); return false; }
function tdSheet(id){ const t=TD_().find(x=>x.id===id); if (!t) return; const P=t.plan||{};
  gSheet(`<span class="tag">Old tax bill</span><h2 class="g-sh-t">${esc(t.yr+' · '+t.who)} · ${money0(tdLeft(t))} left</h2>
    <div class="td-f"><label>Tax owed<input class="inp" id="td-amt" type="number" inputmode="decimal" value="${+t.amt||0}"></label><label>Penalties + interest<input class="inp" id="td-pen" type="number" inputmode="decimal" value="${+t.pen||0}"></label>
      <label>Filed on<input class="inp" id="td-filed" type="date" value="${t.filed||''}"></label><label>File by<input class="inp" id="td-by" type="date" value="${t.fileBy||''}"></label>
      <label>Payment plan $/month<input class="inp" id="td-mo" type="number" inputmode="decimal" placeholder="none" value="${+P.mo||''}"></label><label>Day of month<input class="inp" id="td-day" type="number" min="1" max="28" value="${+P.day||28}"></label></div>
    <button class="btn" style="width:100%;margin-top:10px" onclick="tdSave('${id}')">Save</button>
    <div class="tag" style="margin:14px 0 6px">Paid something?</div>
    <div class="row" style="gap:6px"><input class="inp" id="td-pay" type="number" inputmode="decimal" placeholder="$ paid" style="flex:1"><input class="inp" id="td-payd" type="date" value="${TODAY}" style="flex:1"><button class="btn sm" onclick="tdLog('${id}')">Log</button></div>
    ${(t.paid||[]).length?`<div class="st-flow" style="margin-top:10px">${t.paid.slice().reverse().map(p=>`<div><span>${nice(p.d)}${p.src?' · from a check':''}</span><b class="num">${money0(p.amt)}</b></div>`).join('')}</div>`:''}
    <button class="btn ghost sm" style="margin-top:14px" onclick="tdRemove('${id}',this)">Remove this bill</button>`); }
function tdSave(id){ const t=TD_().find(x=>x.id===id); if (!t) return; const g=k=>document.getElementById(k)?.value??'';
  t.amt=Math.max(0,+g('td-amt')||0); t.pen=Math.max(0,+g('td-pen')||0); t.filed=g('td-filed'); t.fileBy=g('td-by')||t.fileBy; const mo=+g('td-mo')||0;
  t.plan=mo>0?{mo, day:Math.min(28,Math.max(1,+g('td-day')||28))}:null; gSheetClose(); commit({skipXp:true}); toast('Saved — the money plan re-ran'); }
function tdLog(id){ const t=TD_().find(x=>x.id===id); if (!t) return; const v=+document.getElementById('td-pay')?.value, d=document.getElementById('td-payd')?.value||TODAY; if (!(v>0)) return toast('Enter what you paid');
  (t.paid ||= []).push({d, amt:r2(v), src:''}); _bossHit.wyrm=v; gSheetClose(); commit(); confetti(); toast(`🗡️ ${money0(v)} paid on ${t.yr} ${t.who}`); }
// nothing is ever thrown away: a removed bill goes to a trash list
function tdRemove(id, btn){ if (!btn.dataset.arm){ btn.dataset.arm='1'; btn.textContent='Tap again to remove'; setTimeout(()=>{ if (btn.isConnected){ delete btn.dataset.arm; btn.textContent='Remove this bill'; } },3000); return; }
  const i=TD_().findIndex(x=>x.id===id); if (i<0) return; (S.money.taxDebtsTrash ||= []).push({...TD_()[i], deletedAt:TODAY}); TD_().splice(i,1); gSheetClose(); commit({skipXp:true}); toast('Removed'); }
function taxCard(){
  const s=S.money.s, y=THIS_Y, R=stmtReceived(y), pre=R.filter(r=>r.d<y+'-09-01').reduce((a,r)=>a+r.amt,0);
  const T=taxState(), rec=T.rec, dInc=T.dInc, ded=T.ded, taxable=T.taxable, need=T.need, paid=T.paid, buf=T.buf, gap=T.gap, rv=((S.money.budget||{}).deductibles||[]).filter(x=>!x.ok&&(x.d||'')>=y+'-01-01').length;
  return `<div class="card sec tx-card"><div class="row between"><span class="tag">Taxes · since Jan 2026</span><span class="sub" style="font-size:17px">Jan 15 est. due</span></div>
    <div class="st-flow" style="margin-top:10px">${[['Modeling paid since Jan 1',rec],...(dInc?[['+ Datum sales',dInc]]:[]),['− write-offs',-ded],['× '+Math.round(s.taxRate*100)+'% on '+money0(taxable),need],['− estimated payments made',-paid],['− in your Tax Buffer',-buf],['= gap · 🐉 Tax Wyrm HP',gap]].map(([l,v])=>`<div><span>${l}</span><b class="num">${v<0?'−'+money0(-v).replace('−',''):money0(v)}</b></div>`).join('')}</div>
    ${ded?`<div class="help keep note" style="margin-top:8px;color:var(--good)">Write-offs cut what you owe by ${money0(Math.min(rec+dInc,ded)*s.taxRate)}.</div>`:''}${rv?`<button class="btn sm ghost" style="margin-top:8px" onclick="dedN=20;setDedFilter('review');setTimeout(()=>document.getElementById('dedList')?.scrollIntoView({behavior:'smooth'}),60)">${rv} write-off${rv===1?'':'s'} to confirm → lowers the tax</button>`:''}
    <div class="help" style="margin-top:8px">You're taxed when ${ME.ag} actually pays you, not when you shoot — so the $${Math.round(agencyOwed()).toLocaleString()} they still owe is taxed in the year it lands. ${pre?`${money0(pre)} landed before September, when the waterfall's set-aside started. `:''}Ask the CPA how much of this your ${ME.employer} W-2 withholding already covers.</div>
    <form class="ct-add" style="margin-top:10px" onsubmit="return wyrmFeed(event)"><input class="inp" type="number" min="1" step="1" inputmode="decimal" placeholder="$ just set aside for taxes"><button class="btn sm">Set aside</button></form></div>`;
}

/* ===================== Phase 3 · plans connect: weekly moves from OKRs, year rolls up, Datum checklist ↔ OKRs ===================== */


function syncYearKRs(){ try {
  for (const [y,Y] of Object.entries(S.years||{})){ const qs=Object.keys(S.quarters||{}).filter(q=>q.startsWith(y));
    for (const o of Y.objectives||[]) for (const k of o.krs||[]){ if (k.src) continue; let v=null;
      const dk=krDataKey(k)||(/journal/i.test(k.text)?'journal':/gym/i.test(k.text)&&/session/i.test(k.text)?'gym':null);
      if (dk){ const vals=qs.map(q=>krDataCount(dk,q)).filter(x=>x!=null); if (vals.length) v=['orders','revenue','sets','followers'].includes(dk)?Math.max(...vals):vals.reduce((a,b)=>a+b,0); }
      else if (/modeling income/i.test(k.text)) { const m=/\((\w{3})[–-](\w{3})\)/.exec(k.text), MM={Jan:1,Feb:2,Mar:3,Apr:4,May:5,Jun:6,Jul:7,Aug:8,Sep:9,Oct:10,Nov:11,Dec:12}; const from=m?`${y}-${String(MM[m[1]]||1).padStart(2,'0')}-01`:`${y}-01-01`; v=Math.round(stmtReceived(y).filter(r=>r.d>=from).reduce((a,r)=>a+r.amt,0)); }
      else { const w=new Set(krWords(k.text)); const hits=qs.flatMap(q=>(S.quarters[q].objectives||[]).flatMap(oo=>oo.krs||[])).filter(x=>{ const h=krWords(x.text).filter(z=>w.has(z)).length; return k.target===1 ? h>=w.size && w.size>0 : h>=Math.min(2,w.size); }); if (hits.length) v=k.target===1?(hits.some(krHit)?1:0):hits.reduce((a,x)=>a+(+x.current||0),0); }
      if (v!==null && v!==undefined){ if (k.auto!==1 && (+k.current||0)>v) continue; k.current=v; k.auto=1; } } }
  } catch(e){} }
function dLink(n,kind,i,on){ try { const p=DPHASES[n-1], t=kind==='krs'?(p.krs[i]||[])[0]:p.tasks[i]; if (t) krCredit(`dp:${n}:${kind}:${i}`, t, 'grillz', on); } catch(e){} }
function dFromKR(k,on){ try { const D=ensureDatum(), w=new Set(krWords(k.text)); for (const p of DPHASES){ const P=D.phases[p.n]; if(!P) continue; (p.krs||[]).forEach(([t],i)=>{ if (krWords(t).filter(z=>w.has(z)).length>=2){ P.krs ||= {}; P.krs[i]=on; } }); (p.tasks||[]).forEach((t,i)=>{ if (krWords(t).filter(z=>w.has(z)).length>=2){ P.tasks ||= {}; P.tasks[i]=on; } }); } } catch(e){} }


/* ===================== Phase 5 · polish: close the day, post links, travel, speed ===================== */
/* b359: evening ritual, canvas R2b — DAY CLEAR: what today earned (adds up to the +XP), what dropped, rate it, who you saw, one win. */
function closeDayOpen(){ pxNeed(); let m=document.getElementById('cday'); if(!m){ m=document.createElement('div'); m.id='cday'; document.body.appendChild(m); }
  const k=TODAY, d=ensureDay(k), win=S.wins.find(w=>w.d===k), now=new Date(), xp=dayXpFor(k), tot=computeXP(), lvl=levelFor(tot), mx=lvl>=MAXLVL, lo=xpForLevel(lvl), hi=xpForLevel(lvl+1), segs=mx?20:Math.round(clamp((tot-lo)/Math.max(1,hi-lo),0,1)*20), segT=mx?0:Math.min(segs,Math.round(clamp(xp/Math.max(1,hi-lo),0,1)*20));
  const t=d.top3.filter(x=>x.done).length, h=Object.values(d.habits||{}).filter(Boolean).length, hb=S.habits.length&&h>=habitNeed(d)?XP.dayBonus:0, base=t*XP.top3+h*XP.habit+hb+(d.checkin?XP.checkin:0), q=questsDoneOn(k), qx=q.reduce((s,x)=>s+(QSIZE[x.size]?.xp||0),0), wn=S.wins.filter(w=>w.d===k).length;
  const rows=[['ck_main','Top 3',`${t} done`,t*XP.top3],['ck_daily','Dailies',`${h} of ${S.habits.length}`,h*XP.habit+hb],['ck_checkin','Check-in','',d.checkin?XP.checkin:0],['ck_side','Quests',`${q.length} done`,qx],['ck_win','Wins',`${wn}`,wn*XP.win],['fx_charge','Bonuses','',rareXp(k,base)+rpgAdj(k,base)]].filter(r=>r[3]);
  const W=(()=>{ try { const B=wkBoss(); return B.none?null:{n:vilShort(B), dmg:(B.plays||[]).filter(p=>p.on===k).reduce((s,p)=>s+p.dmg,0)}; } catch(e){ return null; } })();
  const R=R_(), chests=Object.entries(R.chests||{}).filter(([,c])=>c.d===k), gear=GR_().bag.filter(x=>x.got===k), seen=((S.circle||{}).saw||{})[k]||[], feel=d.close?.feel;
  m.className='modal rt'; m.innerHTML=`<div class="rt-c td1">
    <div class="rt-hd ev" style="--bg:url(${(PXW.arena_night||{}).src||''})"><button class="rt-x" onclick="document.getElementById('cday').remove()" aria-label="Close">✕</button>
      <div class="rt-pic">${meArt(92)}</div><div class="rt-id r"><b class="rt-clr">DAY<br>CLEAR!</b><small>${now.toLocaleDateString('en-US',{weekday:'short'}).toUpperCase()} · ${now.toLocaleTimeString('en-US',{hour:'numeric',minute:'2-digit'}).toUpperCase()}</small></div></div>
    <div class="rt-box"><div class="rt-bh"><b>EXP</b><b class="num rt-xp">+${xp}</b></div>
      <div class="rt-lv"><i>${[...Array(20)].map((_,i)=>`<u class="${i<segs-segT?'f':i<segs?'n':''}"></u>`).join('')}</i><small class="num">${mx?'MAX LEVEL':`${Math.max(0,hi-tot).toLocaleString()} XP TO LV ${lvl+1}`}</small></div>
      ${rows.map(r=>`<div class="rt-r">${pxImg(r[0],'px-i')}<span>${r[1]}${r[2]?` · ${r[2]}`:''}</span><b class="num">+${r[3]}</b></div>`).join('')||'<div class="rt-r"><span>Nothing yet — still time.</span></div>'}
      ${W&&W.dmg?`<div class="rt-r hp">${pxImg('fx_slash_a','px-i')}<span>${esc(W.n)} took a hit</span><b class="num">−${W.dmg} HP</b></div>`:''}
      ${chests.length||gear.length?`<div class="rt-sub">ITEMS OBTAINED</div><div class="rt-items">${chests.sort((a,b)=>!!a[1].open-!!b[1].open).slice(0,4).map(([ck,c])=>`<button class="${c.open?'':'new'}" onclick="${c.open?'':`document.getElementById('cday').remove();chestOpen('${ck}')`}">${pxImg('chest_'+'CREL'[Math.min(3,c.min||0)],'px-i')}<span>${esc(c.src)}</span></button>`).join('')}${gear.map(g=>`<button onclick="document.getElementById('cday').remove();gItemOpen('${g.id}')" style="--c:${RW_C[g.r]}">${gIcon(g,'px-i')}<span>${esc(grName(g))}</span></button>`).slice(0,2).join('')}${chests.length+gear.length>6||chests.length>4||gear.length>2?`<em class="num">+${Math.max(0,chests.length-4)+Math.max(0,gear.length-2)}</em>`:''}</div>`:''}</div>
    <div class="rt-lbl"><b>RATE THE DAY</b><span class="rt-stars">${[0,1,2,3].map(i=>`<button class="${feel!=null&&i<=feel?'on':''}" onclick="closeDaySet(${i})" aria-label="${i+1} of 4">★</button>`).join('')}</span></div>
    <div class="rt-lbl"><b>PARTY TODAY</b></div>
    <div class="cd-saw rt-party" id="cdSaw">${socTop(6).map(p=>`<button type="button" class="${seen.includes(p.name)?'on':''}" data-n="${esc(p.name)}" onclick="this.classList.toggle('on')"><b>${esc(p.name.slice(0,1).toUpperCase())}</b><small>${esc(p.name.split(' ')[0])}</small></button>`).join('')}<label class="rt-add"><input class="inp" id="cdSawNew" placeholder="＋" autocomplete="off" aria-label="Add someone"><small>ADD</small></label></div>
    <input id="cdWin" class="inp rt-win" placeholder="One win today…" value="${esc(win?win.text:'')}" maxlength="140">
    <div class="rt-row"><button class="rt-go sh" onclick="dayShare()" aria-label="Share today">SHARE</button><button class="rt-go" onclick="closeDaySave()">CONTINUE ▶</button></div></div>`; }
function closeDaySet(i){ const d=ensureDay(TODAY); d.close={...(d.close||{}), feel:i}; document.querySelectorAll('#cday .rt-stars button').forEach((b,j)=>b.classList.toggle('on',j<=i)); }
function closeDaySave(){ const d=ensureDay(TODAY), t=(document.getElementById('cdWin')?.value||'').trim(); d.close={...(d.close||{}), at:new Date().toTimeString().slice(0,5)};
  if (t){ const w=S.wins.find(w=>w.d===TODAY); if (w) w.text=t; else S.wins.push({id:uid(), d:TODAY, text:t}); }
  try { const names=[...document.querySelectorAll('#cdSaw button.on')].map(b=>b.dataset.n), nw=(document.getElementById('cdSawNew')?.value||'').split(',').map(x=>x.trim()).filter(Boolean); socSawToday(names.concat(nw)); } catch(e){}
  document.getElementById('cday')?.remove(); commit(); toast(['day closed. sleep like you meant it.','logged. tomorrow’s him problem.','closed out. the streak thanks you.'][new Date().getDate()%3]); }
function ideaLink(id,v){ const x=(S.ideas||[]).find(x=>x.id===id); if(!x) return; x.link=v.trim(); const L=(S.logs||[]).find(l=>l.id===x.logId); if (L) L.b=x.link; commit({skipXp:true}); }
function ideaStats(x){ if (!x.link) return null; const all=[...(igData().posts||[]),...(tkData().posts||[])]; const norm=u=>String(u||'').replace(/[?#].*$/,'').replace(/\/$/,''); return all.find(p=>norm(p.link)===norm(x.link))||null; }
var _mVer=0, _mCacheV=-1, _mCache=null, _pCacheV=-1, _pCache=null;


