/* ===================== modeling (pulled from Gmail, Oct 2026) ===================== */
const MT = {job:['Job','#22c55e'],option:['Option','#f5a524'],casting:['Casting','#38bdf8'],selftape:['Self-tape','#38bdf8'],test:['Test','#a78bfa'],fitting:['Fitting','#22c55e'],digitals:['Digitals','#a78bfa'],travel:['Travel','#94a3b8']};
const MS = {completed:'Done',confirmed:'Confirmed',scheduled:'Scheduled',pending:'Pending',submitted:'Sent',attended:'Went',released:'Released',declined:'Declined',cancelled:'Cancelled',booked:'Booked',nobook:'Didn\'t book',unknown:''};
let mTab='now', mClient='', mType='', mOpen=null, mBusy=false, mTried=false;
function mState(){ return (S.model ||= {st:{}, add:[], auto:{}, meas:{}}); }
function mAll(){ if (_mCacheV===_mVer && _mCache) return _mCache; _mCacheV=_mVer; return (_mCache=mAll0()); }
function mAll0(){
  const M=mState(), seedTh=new Set(MODEL_SEED.map(e=>e.th).filter(Boolean));
  const known=MODEL_SEED.concat(M.add||[]), w1=c=>(String(c).toLowerCase().match(/[a-z0-9&]{3,}/)||[''])[0];
  const dup=e=>known.some(k=>{ const kc=(k.c+' '+(k.p||'')).toLowerCase(); if(!w1(e.c)||!kc.includes(w1(e.c))) return false; return (k.d||[]).some(x=>e.d.some(y=>Math.abs(daysBetween(x,y))<=1)); });
  const auto=Object.values(M.auto||{}).filter(e=>!seedTh.has(e.th) && e.d && e.d.length && !dup(e));
  const SI=stmtIndex();
  return [...MODEL_SEED.map(e=>MODEL_FIX[e.id]?{...e,...MODEL_FIX[e.id]}:e), ...MODEL_STMT_ADD, ...TRAVEL_ADD, ...auto, ...(M.add||[])].map(e0=>{ let e=M.ed&&M.ed[e0.id]?{...e0,...M.ed[e0.id]}:e0; if (e.t==='job'){ const key=stmtClient(e.c)+'|'+(e.d||[])[0], iv=SI.inv[key], pd=SI.paid[key]; if (iv||pd){ e={...e, inv:(iv&&iv.inv)||(pd&&pd.inv), stNet:iv?iv.net:undefined, paidOn:pd?pd.on:undefined, payId:pd?pd.pay:undefined}; if (!e.rn && iv) e.rn=Math.round(iv.net/0.8/100)*100; if (e.s==='unknown') e.s='completed'; } } const s=M.st[e.id]||e.s; const d=(e.d||[]).slice().sort(); const end=d[d.length-1]||'';
    let s2=s; if ((s==='confirmed'||s==='scheduled') && end && end<TODAY) s2 = e.t==='job'?'completed':'attended';
    const al=!(M.ed&&M.ed[e.id]&&M.ed[e.id].c)&&MALIAS.find(([re])=>re.test(e.c||'')); return {...e, c: al?al[1]:e.c, d, s:s2, start:d[0]||'', end, days:e.n||d.length||1}; });
}
const mShortRate = r => { const m=String(r).match(/(£|€|\$)?\s?\d[\d,.]*\s?(k|K)?(\s?(euros|eur))?/); return m ? (m[1]||(/£|€|euro/i.test(r)?'':'$'))+m[0].replace(/^(£|€|\$)?\s?/,'').replace(/\s?euros?/i,'€').trim() : r.slice(0,10); };
/* MALIAS: in the private seed block (b330) */
const mGross = e => e.rn ? e.rn*e.days : 0;
const mDates = e => { if(!e.d.length) return 'date ?'; const a=e.d[0], b=e.end; const y=a.slice(0,4)!==TODAY.slice(0,4)?', '+a.slice(0,4):''; return a===b?nice(a)+y : (e.d.length>2 && daysBetween(a,b)+1!==e.d.length ? e.d.map(nice).join(' · ') : nice(a)+' – '+nice(b))+y; };
const mBadge = e => { const [l,c]=MT[e.t]||[e.t,'#94a3b8']; return `<span class="mm-b" style="--c:${c}">${l}</span>`; };
const mLink = e => e.url ? `<a class="btn sm" href="${e.url}" target="_blank" rel="noopener">📎 Email</a>` : '';
function mSet(id, s){ const M=mState(); if (M.st[id]===s) delete M.st[id]; else M.st[id]=s; commit({skipXp:true}); }
/* ---- pipeline: option → confirmed → shot → invoiced → paid ---- */
const PIPE = [['option','Option'],['confirmed','Confirmed'],['shot','Shot'],['invoiced','Invoiced'],['paid','Paid']];
const PAID_THRU = '2025-08-25'; // you said this was the last job paid as of Sep 2026 — older work assumed settled
const mNet = j => (j.rn || (ME.clientRe.test(j.c)?5000:0)) * j.days * 0.8;
function mPipe(){ const k=_mVer+'|'+TODAY+'|'+Math.floor(Date.now()/600000); if (_pCacheV===k && _pCache) return _pCache; _pCacheV=k; return (_pCache=mPipe0()); }
// a shoot day is done once its booked end time passes (no time given → 6pm)
function shootOver(j){ const m=String(j.tm||'').match(/(\d{1,2}):(\d{2})\s*([ap])m\s*$/i), n=new Date(); let h=18, mi=0; if (m){ h=(+m[1]%12)+(/p/i.test(m[3])?12:0); mi=+m[2]; } return n.getHours()*60+n.getMinutes()>=h*60+mi; }
function mPipe0(){
  const M=mState(), E=mAll(), st=stmtNow(), jobs=E.filter(e=>e.t==='job' && e.s!=='cancelled').sort((a,b)=>a.start.localeCompare(b.start)), out={};
  const yago=addDays(TODAY,-365), rs=jobs.filter(j=>j.rn&&j.start>=yago).map(j=>j.rn).sort((a,b)=>a-b), typ=rs.length?rs[Math.floor(rs.length/2)]:0;
  const lastRate=c=>{ const r=jobs.filter(j=>j.rn&&j.c===c).pop(); return r?r.rn:0; };
  for (const j of jobs){ let net=j.stNet||mNet(j), est=!j.stNet&&!j.rn&&net>0; if (!net){ const r=lastRate(j.c)||typ; if (r){ net=r*j.days*0.8; est=true; } }   // no rate in the email → their last rate, else your usual day rate (marked ~)
    const o={net, est}, dd=(j.d||[]).filter(x=>x<TODAY||(x===TODAY&&shootOver(j))).length;
    if (M.pipe?.[j.id]) { o.stage=M.pipe[j.id]; o.mine=1; }
    else if (j.end>TODAY || (j.end===TODAY && !shootOver(j))) { o.stage='confirmed'; if (dd>0) o.doneDays=dd; }
    else if (j.paidOn) { o.stage='paid'; o.on=j.paidOn; }
    else if (j.inv || (j.start>='2025-06-30' && j.start<(st.from||st.asOf))) { o.stage='invoiced'; o.unpaid=1; }
    else if (j.start>=(st.from||'') && j.start<=st.asOf) { o.stage='shot'; o.notOnStmt=1; }
    else if (j.start<'2025-06-30') { o.stage='paid'; o.guess=1; }
    else o.stage='shot';
    out[j.id]=o; }
  return out;
}
const agencyOwed = () => { try { return mOwed(mPipe()); } catch(e){ return 0; } };
// what the agency owes now = last statement − checks since + every shoot day done since the statement (whole jobs, plus finished days of a job still going)
const mOwedParts = P => { const st=stmtNow(), after=agencyDeposits().filter(t=>t.d>st.asOf).reduce((a,t)=>a+t.amt,0), E=mAll(), L=[];
  for (const e of E){ const o=P[e.id]; if (!o||e.start<=st.asOf) continue; if (o.stage==='shot'||o.stage==='invoiced') L.push({e, amt:o.net, est:o.est}); else if (o.stage==='confirmed'&&o.doneDays) L.push({e, amt:o.net/Math.max(1,e.days)*o.doneDays, est:o.est, part:o.doneDays}); }
  const newer=L.reduce((a,x)=>a+x.amt,0); return {balance:st.balance, after, newer, L, owed:Math.max(0, st.balance-after+newer)}; };
const mOwed = P => mOwedParts(P).owed;
function mPipeSet(id, st){ const M=mState(); M.pipe ||= {}; if (M.pipe[id]===st) delete M.pipe[id]; else M.pipe[id]=st; commit({skipXp:true}); mSheet(id); }
const STC = {option:'#f5a524',confirmed:'#38bdf8',shot:'#f97316',invoiced:'#a78bfa',paid:'#22c55e'};

/* ---- rows, tiles, sheet ---- */
function mRow(e){
  const st=MS[e.s]||'', right = e.t==='test'&&mTestCost(e) ? `<b class="num mm-rt">−${money0(mTestCost(e))}</b>` : e.t==='job' ? (mGross(e)?`<b class="num">${money0(mGross(e))}</b>`:`<b class="mm-q">rate ?</b>`) : (e.r?`<b class="num mm-rt">${esc(mShortRate(e.r))}</b>`:'');
  return `<button class="mm-h" onclick="mSheet('${e.id}')">
      <span class="mm-d num">${e.start?parseD(e.start).toLocaleDateString('en-US',{month:'short'}).toUpperCase():''}<b>${e.start?+e.start.slice(8):'?'}</b></span>
      <span class="mm-t"><span class="row" style="gap:6px;flex-wrap:nowrap;min-width:0">${mBadge(e)}<b class="mm-c">${esc(e.c)}</b></span><small>${esc([e.d.length>1?mDates(e):'', e.p, st].filter(Boolean).join(' · '))}</small></span>
      <span class="mm-x">${right}</span></button>`;
}
function mTile(j, P){
  const o=P[j.id]||{}, big=j.c.length>14?' sm':'';
  return `<button class="mm-tile" onclick="mSheet('${j.id}')">
    <span class="mm-tt"><span class="num">${j.start?parseD(j.start).toLocaleDateString('en-US',{month:'short',day:'numeric'}):'?'}${j.days>1?` · ${j.days}d`:''}</span><i style="background:${STC[o.stage]||'var(--muted)'}" title="${o.stage||''}"></i></span>
    <b class="mm-tn${big}">${esc(j.c)}</b>
    <small>${esc(j.p||'')}</small>
    <span class="mm-tr num">${mGross(j)?money0(mGross(j)):'rate ?'}</span></button>`;
}
function mSheetClose(){ const m=document.getElementById('mms'); if(m) m.remove(); }
function mSheet(id){
  const e=mAll().find(x=>x.id===id); if(!e) return mSheetClose();
  let m=document.getElementById('mms'); if(!m){ m=document.createElement('div'); m.id='mms'; m.addEventListener('click',ev=>{ if(ev.target===m) mSheetClose(); }); document.body.appendChild(m); }
  const M=mState(), N=(M.notes||{})[id]||{}, P=e.t==='job'?mPipe()[id]:null;
  const det=[['What',e.p],e.t==='test'&&mTestCost(e)?['You pay',money0(mTestCost(e))+(e.start<=TODAY&&!TEST_DEAD.includes(e.s)?' · write-off ✓':' · write-off on the day')]:['Rate',e.r],['When',e.tm],['Where',e.loc],['Usage',e.u],['Travel',e.tr],['Booker',e.bk],['Paid',e.pd],['Notes',e.nt],['Agency',e.ag]].filter(([,v])=>v).map(([k,v])=>[k,String(v).replace(/\s*\((?:thread|threads?)\s[^)]*\)/gi,'')]);
  const curStage = P ? P.stage : (e.t==='option' ? (e.s==='booked'?'confirmed':'option') : '');
  const pipe = e.t==='job'||e.t==='option' ? `<div class="mm-pipe">${PIPE.map(([k,l],i)=>{ const idx=PIPE.findIndex(([x])=>x===curStage); return `<button class="${i<=idx?'on':''}" style="--c:${STC[k]}" ${e.t==='job'&&k!=='option'?`onclick="mPipeSet('${id}','${k}')"`:''}><i></i><span>${l}</span></button>`; }).join('')}</div>
    ${P?`<div class="sub" style="font-size:12px;margin-top:-4px">${P.stage==='paid'?(P.on?`Paid ${nice(P.on)}, ${P.on.slice(0,4)} · ${esc(e.payId||'')} · ${money0(P.net)} to you`:'Before the statement period — assumed paid.'):P.stage==='invoiced'?`<b style="color:var(--warn)">Unpaid</b> · ${e.inv?esc(e.inv)+' · ':''}${money0(P.net)} owed to you · ${Math.round(daysBetween(e.start,TODAY)/30)} months waiting`:P.stage==='shot'&&P.notOnStmt?`Not on ${ME.ag}'s ${nice(stmtNow().asOf)} statement — ask ${ME.ag} (or the agency that booked it) whether it was invoiced.`:P.stage==='shot'&&P.net?`≈ ${money0(P.net)} coming to you once ${ME.ag} invoices it.`:''}</div>`:''}`:'';
  const outcome = e.end<TODAY && ['option','casting','selftape','test'].includes(e.t) ? `<div class="row" style="gap:6px"><button class="btn ghost sm ${e.s==='booked'?'on':''}" onclick="mSet('${id}','booked');mSheet('${id}')">Booked it</button><button class="btn ghost sm ${e.s==='nobook'?'on':''}" onclick="mSet('${id}','nobook');mSheet('${id}')">Didn't book</button></div>` : e.t==='selftape' ? `<div class="row" style="gap:6px"><button class="btn ${e.s==='sent'?'good':'ghost'} sm" onclick="mSet('${id}','sent');mSheet('${id}')">${e.s==='sent'?'✓ Sent':'Mark as sent'}</button></div>` : '';
  const noteBox = (e.t==='job'||e.t==='test') && e.start<=TODAY ? `<div class="mm-note"><div class="tag">Shoot note</div>
      <div class="mm-vibe">${['😬','😐','🙂','🔥','🐐'].map((v,i)=>`<button class="${N.v===i+1?'on':''}" onclick="mNote('${id}','v',${i+1})">${v}</button>`).join('')}</div>
      <input class="inp" placeholder="Team — photographer, stylist, MUA" value="${esc(N.team||'')}" onchange="mNote('${id}','team',this.value)">
      <textarea class="inp" rows="3" placeholder="How it went, what you learned, who to thank" onchange="mNote('${id}','txt',this.value)">${esc(N.txt||'')}</textarea></div>` : '';
  m.className='modal'; m.innerHTML=`<div class="card mm-sheet">
    <div class="row between"><span class="row" style="gap:8px">${mBadge(e)}<span class="sub">${mDates(e)}</span></span><button class="x" onclick="mSheetClose()" aria-label="Close">✕</button></div>
    <h2 class="mm-sh">${esc(e.c)}</h2>
    ${e.t==='job'&&mGross(e)?`<div class="mm-shr num">${money0(mGross(e))}<small>${e.days>1?` · ${e.days} days`:''} before ${ME.ag}'s cut</small></div>`:''}
    ${pipe}${outcome}
    <div class="mm-kvs">${det.map(([k,v])=>`<div class="mm-kv"><span>${k}</span><span>${esc(v)}</span></div>`).join('')}</div>
    ${noteBox}
    <div class="row" style="gap:6px;flex-wrap:wrap">${e.url?`<a class="btn" href="${e.url}" target="_blank" rel="noopener">📎 Open the email</a>`:''}${e.t==='job'&&e.end<TODAY?`<button class="btn ghost sm" onclick="mSet('${id}','cancelled');mSheetClose()">${e.s==='cancelled'?'Undo':'Didn\'t happen'}</button>`:''}<button class="btn ghost sm" onclick="mEdit('${id}')">✏️ Edit</button>${/^[UX]/.test(id)?`<button class="btn ghost sm" onclick="mDel('${id}');mSheetClose()">Delete</button>`:''}</div>
  </div>`;
}
// b332: edit any booking. Added ones change in place; ones from email/history keep your changes in M.ed (the next sync can't undo them).
const M_STAT=[['confirmed','Confirmed'],['option','Option / hold'],['unknown','Pending'],['cancelled','Cancelled']];
function mEdit(id){ const e=mAll().find(x=>x.id===id); if (!e) return; const m=document.getElementById('mms'); if (!m) return; const d=e.d||[], st=M_STAT.some(([k])=>k===e.s)?e.s:(e.s==='completed'||e.s==='attended'?'confirmed':'unknown');
  m.innerHTML=`<div class="card mm-sheet"><div class="row between"><span class="tag">Edit booking</span><button class="x" onclick="mSheet('${id}')" aria-label="Back">✕</button></div>
    <form class="mm-ed" onsubmit="return mEditSave(event,'${id}')">
      <label>Client<input class="inp" name="c" value="${esc(e.c||'')}" required></label>
      <label>Type<select class="inp" name="t">${Object.entries(MT).map(([k,[l]])=>`<option value="${k}" ${e.t===k?'selected':''}>${l}</option>`).join('')}</select></label>
      <label>Status<select class="inp" name="s">${M_STAT.map(([k,l])=>`<option value="${k}" ${st===k?'selected':''}>${l}</option>`).join('')}</select></label>
      <label>What<input class="inp" name="p" value="${esc(e.p||'')}" placeholder="e-com, campaign…"></label>
      <label>First day<input class="inp" type="date" name="d1" value="${d[0]||''}"></label>
      <label>Last day<input class="inp" type="date" name="d2" value="${d[d.length-1]||''}"></label>
      <label>Time<input class="inp" name="tm" value="${esc(e.tm||'')}" placeholder="8:00 AM – 5:00 PM"></label>
      <label>${e.t==='test'?'You pay':'Rate'}<input class="inp" name="r" value="${esc(e.r||'')}" placeholder="${e.t==='test'?'$150':'$3,000'}"></label>
      <label class="w">Where<input class="inp" name="loc" value="${esc(e.loc||'')}"></label>
      <button class="btn w" style="justify-content:center">Save</button></form></div>`; }
function mEditSave(ev,id){ ev.preventDefault(); const f=ev.target, g=n=>f.querySelector(`[name=${n}]`).value.trim(), M=mState(), e0=mAll().find(x=>x.id===id); if (!e0) return false;
  const d1=g('d1'), d2=g('d2')||d1, keep=e0.d||[], d=[]; if (d1){ if (keep.length>2 && keep[0]===d1 && keep[keep.length-1]===d2) d.push(...keep); else { let x=d1; while (x<=d2 && d.length<31){ d.push(x); x=addDays(x,1); } } }
  const r=g('r'), rn=+(r.replace(/[^\d.k]/gi,'').replace(/(\d)k$/i,'$1000'))||0, ch={c:g('c'), t:g('t'), p:g('p'), d:d.length?d:keep, tm:g('tm'), r, rn:rn>=100&&g('t')!=='test'?rn:undefined, loc:g('loc')};
  if (e0.c && ch.c && e0.c!==ch.c) rdLearn(e0.c, ch.c);
  const mine=(M.add||[]).find(a=>a.id===id); if (mine) Object.assign(mine, ch, {s:g('s')}); else { (M.ed ||= {})[id]={...(M.ed[id]||{}), ...ch}; M.st[id]=g('s'); }
  _mVer++; commit({skipXp:true}); toast('Saved'); mSheet(id); return false; }
function mNote(id,k,v){ const M=mState(); M.notes ||= {}; const n=(M.notes[id] ||= {}); n[k]=v; n.at=TODAY; commit({skipXp:true}); if(k==='v') mSheet(id); }

/* ---- page ---- */
let mDay=null, mHist='jobs';
function mPaint(){ render(); }
function mHide(ids){ const M=mState(); M.hide ||= {}; for (const id of [].concat(ids)) M.hide[id]=TODAY; commit({skipXp:true}); }
function mYear(y, jobs){ const ys=jobs.filter(j=>j.start.startsWith(y)); const bm={}; for(const j of ys){ const k=j.start.slice(5,7); bm[k]=(bm[k]||0)+j.days; } const best=Object.entries(bm).sort((a,b)=>b[1]-a[1])[0]; const bc={}; for(const j of ys) bc[j.c]=(bc[j.c]||0)+j.days; const top=Object.entries(bc).sort((a,b)=>b[1]-a[1])[0];
  return {y, days:ys.reduce((a,j)=>a+j.days,0), g:ys.reduce((a,j)=>a+mGross(j),0), cl:Object.keys(bc).length, best:best?parseD(`${y}-${best[0]}-01`).toLocaleDateString('en-US',{month:'long'}):'', top:top?top[0]:''}; }
function mNow(E, P){
  const live=e=>!['cancelled','released','declined','nobook'].includes(e.s);
  const start=addDays(TODAY,-2), cells=[...Array(35)].map((_,i)=>addDays(start,i));
  const on=k=>E.filter(e=>live(e)&&e.d.includes(k));
  const sel=mDay||TODAY, selE=on(sel);
  const up=E.filter(e=>e.end>=TODAY && live(e) && !e.d.every(d=>d<TODAY)).sort((a,b)=>a.start.localeCompare(b.start));
  const wait=E.filter(e=>e.end<TODAY && daysBetween(e.end,TODAY)<=60 && ['option','casting','selftape','test'].includes(e.t) && !['booked','nobook','declined','released','cancelled'].includes(e.s) && !(mState().hide||{})['w'+e.id]).sort((a,b)=>b.end.localeCompare(a.end));
  const owed=mOwed(P), cnt=k=>Object.values(P).filter(o=>o.stage===k).length;
  const notes=mState().notes||{}, needNote=E.filter(e=>e.t==='job'&&e.s!=='cancelled'&&e.end<TODAY&&daysBetween(e.end,TODAY)<=30&&!notes[e.id]&&!(mState().hide||{})[e.id]).sort((a,b)=>b.end.localeCompare(a.end))[0];
  return `<div class="card sec mm-cal"><div class="mm-strip">${cells.map(k=>{ const ev=on(k), d=parseD(k); return `<button class="${k===sel?'on':''} ${k===TODAY?'today':''} ${d.getDate()===1?'m1':''}" onclick="mDay='${k}';render()"><small>${d.getDate()===1?d.toLocaleDateString('en-US',{month:'short'}):'SMTWTFS'[d.getDay()]}</small><b class="num">${d.getDate()}</b><span>${ev.slice(0,3).map(e=>`<i style="background:${(MT[e.t]||[0,'#94a3b8'])[1]}"></i>`).join('')}</span></button>`; }).join('')}</div>
      <div class="mm-day"><div class="tag">${sel===TODAY?'Today':niceLong(sel)}</div>${selE.length?selE.map(mRow).join(''):`<div class="sub" style="padding:6px 2px">🌴 Free day</div>`}</div></div>
    <div class="card sec mm-list"><div class="tag mm-lab">Scheduled</div>${up.length?up.map(mRow).join(''):'<div class="sub" style="padding:6px 10px 10px">📭 Nothing booked — test shoot time?</div>'}</div>`;
}
function mHistory(E, P){ return rpgC('mHistory|'+mHist+'|'+(mClient||''), ()=>mHistory0(E,P)); }   // b300: built once per data version and filter (the biggest part of Model)
function mHistory0(E, P){
  const notes=mState().notes||{}, needNote=E.filter(e=>e.t==='job'&&e.s!=='cancelled'&&e.end<TODAY&&daysBetween(e.end,TODAY)<=30&&!notes[e.id]&&!(mState().hide||{})[e.id]).sort((a,b)=>b.end.localeCompare(a.end))[0];
  const wait=E.filter(e=>e.end<TODAY && daysBetween(e.end,TODAY)<=60 && ['option','casting','selftape','test'].includes(e.t) && !['booked','nobook','declined','released','cancelled'].includes(e.s) && !(mState().hide||{})['w'+e.id]).sort((a,b)=>b.end.localeCompare(a.end));
  const jobs=E.filter(e=>e.t==='job'&&e.s!=='cancelled');
  const years=[...new Set(jobs.map(j=>j.start.slice(0,4)))].filter(Boolean).sort().reverse();
  const wraps=years.map(y=>mYear(y,jobs));
  const chips=[['jobs','Jobs'],['owed','Unpaid'],['option','Options'],['casting','Castings'],['test','Tests']];
  const cf=j=>!mClient||j.c===mClient;
  let body='';
  if (mHist==='jobs'||mHist==='owed'){
    const L=jobs.filter(cf).filter(j=>mHist!=='owed'||['shot','invoiced'].includes(P[j.id]?.stage)).sort((a,b)=>b.start.localeCompare(a.start));
    body=[...new Set(L.map(j=>j.start.slice(0,4)))].map(y=>{ const ys=L.filter(j=>j.start.startsWith(y)); const hd=`<div class="mm-yh"><span class="tag">${y}</span><span class="sub num">${ys.reduce((a,j)=>a+j.days,0)} days${mHist==='owed'?` · ≈ ${money0(ys.reduce((a,j)=>a+(P[j.id].net-(P[j.id].part||0)),0))} owed`:''} ${y===TODAY.slice(0,4)||mHist==='owed'||mClient?'':'›'}</span></div>`, gr=(ys.length>6&&!mClient&&mHist!=='owed')?`<div class="mm-grid">${ys.slice(0,6).map(j=>mTile(j,P)).join('')}</div><details class="mm-more"><summary>Show ${ys.length-6} more</summary><div class="mm-grid">${ys.slice(6).map(j=>mTile(j,P)).join('')}</div></details>`:`<div class="mm-grid">${ys.map(j=>mTile(j,P)).join('')}</div>`; return y===TODAY.slice(0,4)||mHist==='owed'||mClient ? hd+gr : `<details class="mm-yd"><summary>${hd}</summary>${gr}</details>`; }).join('') || '<div class="empty">🍃 Empty for now</div>';
    if (mHist==='owed') body=`<div class="help keep note" style="margin:0 4px 10px">From ${ME.ag}'s financial statement (${nice(stmtNow().asOf)}): every job here is invoiced but not paid yet.</div>`+body;
  } else {
    const L=E.filter(e=>(e.t===mHist||(mHist==='casting'&&(e.t==='selftape'||e.t==='digitals'))||(mHist==='test'&&e.t==='fitting'))&&cf(e)).sort((a,b)=>b.start.localeCompare(a.start));
    body=[...new Set(L.map(e=>e.start.slice(0,4)))].map(y=>{ const ys=L.filter(e=>e.start.slice(0,4)===y); return `<div class="card sec mm-list"><div class="row between mm-lab"><span class="tag">${y||'No date'}</span><span class="sub num">${ys.length}</span></div>${ys.map(mRow).join('')}</div>`; }).join('') || '<div class="empty">🍃 Empty for now</div>';
  }
  return `${needNote?`<button class="card sec mm-prompt" onclick="mSheet('${needNote.id}')"><span>📝</span><span><b>How was ${esc(needNote.c)}?</b><small>${nice(needNote.start)} · add a shoot note</small></span><span class="mm-dis" role="button" aria-label="Dismiss" onclick="event.stopPropagation();mHide(${JSON.stringify(E.filter(e=>e.t==='job'&&e.end<TODAY&&daysBetween(e.end,TODAY)<=30).map(e=>e.id)).replace(/"/g,'&quot;')})">✕</span></button>`:''}
    ${wait.length?`<div class="card sec mm-list"><div class="row between mm-lab"><span class="tag">Waiting to hear</span><button class="mm-clr" onclick="mHide(${JSON.stringify(wait.map(e=>'w'+e.id)).replace(/"/g,'&quot;')})">Clear</button></div>${wait.map(e=>`<div class="mm-sw">${mRow(e)}<button class="mm-dis" aria-label="Dismiss" onclick="mHide('w${e.id}')">✕</button></div>`).join('')}</div>`:''}
    <div class="mm-wraps">${wraps.map(w=>`<div class="mm-wrap"><span class="tag">${w.y}</span><b class="num">${w.days}<small> days</small></b><span>${w.cl} client${w.cl===1?'':'s'} · ${money0(w.g)}+</span><span>Best month ${w.best}</span><span>Top ${esc(w.top)}</span></div>`).join('')}</div>
    <div class="mm-chips">${mClient?`<button class="on" onclick="mClient='';render()">${esc(mClient)} ✕</button>`:''}${chips.map(([k,l])=>`<button class="${mHist===k?'on':''}" onclick="mHist='${k}';render()">${l}</button>`).join('')}</div>${body}`;
}
function mClients(E){
  const by={}; for (const e of E){ if (e.t==='travel') continue; (by[e.c] ||= []).push(e); }
  const C=Object.entries(by).map(([c,L])=>{ const jobs=L.filter(e=>e.t==='job'&&e.s!=='cancelled').sort((a,b)=>a.start.localeCompare(b.start)); return {c, L, jobs, days:jobs.reduce((a,j)=>a+j.days,0), g:jobs.reduce((a,j)=>a+mGross(j),0), opts:L.filter(e=>e.t==='option').length, cast:L.filter(e=>['casting','selftape'].includes(e.t)).length, rates:[...new Set(jobs.filter(j=>j.rn).map(j=>j.rn))].sort((a,b)=>a-b), bk:[...new Set(L.map(e=>(e.bk||'').split(/[,(;\/]| via | relaying /)[0].trim()).filter(Boolean))].slice(0,3)}; })
    .filter(x=>x.days).sort((a,b)=>b.days-a.days);
  const rest=Object.keys(by).length-C.length;
  return `<div class="mm-cls">${C.map(x=>`<button class="mm-cl ${x===C[0]?'hero':''}" onclick="mClient=${JSON.stringify(x.c).replace(/"/g,'&quot;')};mTab='now';mHist='jobs';render()">
      <b class="mm-cn">${esc(x.c)}</b>${repBar(repFor(x.c),true)}
      <span class="mm-cs"><span><b class="num">${x.days}</b> day${x.days===1?'':'s'}</span><span><b class="num">${money0(x.g)}</b>${x.jobs.some(j=>!j.rn)?'+':''}</span>${x.opts?`<span><b class="num">${x.opts}</b> options</span>`:''}</span>
      <small>${x.jobs[0]?parseD(x.jobs[0].start).toLocaleDateString('en-US',{month:'short',year:'numeric'}):''}${x.jobs.length>1?' → '+parseD(x.jobs[x.jobs.length-1].start).toLocaleDateString('en-US',{month:'short',year:'numeric'}):''}</small>
      ${x.rates.length?`<span class="mm-rh">${x.rates.map(r=>`<i class="num">${money0(r).replace(',000','k')}</i>`).join('')}</span>`:''}
      ${x.bk.length?`<small>Booked by ${esc(x.bk.join(', '))}</small>`:''}</button>`).join('')}</div>
    <div class="help note" style="padding:0 6px">Plus ${rest} brands you've cast or optioned for but not shot yet — they're in History.</div>${dreamCard()}`;
}
function mBook(E, P){
  const jobs=E.filter(e=>e.t==='job'&&e.s!=='cancelled'), yr=TODAY.slice(0,4);
  const dep=agencyDeposits().sort((a,b)=>b.d.localeCompare(a.d));
  const depY=dep.filter(t=>t.d.startsWith(yr)).reduce((a,t)=>a+t.amt,0);
  const jy=jobs.filter(j=>j.start.startsWith(yr)), gy=jy.reduce((a,j)=>a+mGross(j),0), unk=jy.filter(j=>!j.rn).length;
  const stmt = d => MODEL_PAY.find(p=>{ const x=daysBetween(p.d,d); return x>=0&&x<=5; });
  const rc={}; for (const j of jobs.filter(j=>j.rn)) (rc[j.c] ||= []).push(j.rn);
  const rates=Object.entries(rc).map(([k,v])=>[k,Math.min(...v),Math.max(...v),v.length]).sort((a,b)=>b[2]-a[2]);
  const M=mState(), meas=[['height','Height'],['chest','Chest'],['waist','Waist'],['hips','Hips'],['inseam','Inseam'],['suit','Suit'],['shoe','Shoe'],['hair','Hair'],['eyes','Eyes']];
  const owed=mOwed(P), cnt=k=>Object.values(P).filter(o=>o.stage===k).length;
  const st=stmtNow(), un=E.filter(e=>P[e.id]&&P[e.id].stage==='invoiced').sort((a,b)=>a.start.localeCompare(b.start)), old=un[0], after=dep.filter(t=>t.d>st.asOf);
  const paidJobs=E.filter(e=>P[e.id]&&P[e.id].on).length, lag=(st.pays||[]).filter(p=>p.jobs[0]).map(p=>daysBetween(p.jobs[0].d,p.d)), avgLag=lag.length?Math.round(lag.reduce((a,b)=>a+b,0)/lag.length/30):0;
  return `<div class="card sec st-card"><div class="row between"><span class="tag">${ME.ag} owes you</span><span class="sub" style="font-size:12px">statement ${nice(st.asOf)}</span></div>
      <b class="num st-bal">${money0(owed)}</b>
      <div class="sub" style="font-size:13px">${un.length} jobs invoiced and unpaid${old?` · oldest ${parseD(old.start).toLocaleDateString('en-US',{month:'short',day:'numeric',year:'numeric'})}`:''}${avgLag?` · ~${avgLag} mo to pay`:''}</div>
      <div class="st-flow">${[['Owed Jan 1',st.opening,''],['+ Jobs & expenses',st.invoiced,''],['− Paid to you',-st.paid,'var(--good)'],['− Fees & travel',-st.charges,'var(--muted)'],['= Balance',st.balance,'var(--fg)'],...(()=>{ const O=mOwedParts(P); return O.newer>0.5||O.after>0.5?[...(O.newer>0.5?[[`+ Shoots since ${nice(st.asOf)}${O.L.some(x=>x.est)?' (~)':''}`,O.newer,'var(--accent)']]:[]),...(O.after>0.5?[['− Paid since',-O.after,'var(--good)']]:[]),['= Owed now',O.owed,'var(--fg)']]:[]; })()].map(([l,v,c])=>`<div><span>${l}</span><b class="num" style="${c?`color:${c}`:''}">${v<0?'−'+money0(-v).replace('−',''):money0(v)}</b></div>`).join('')}</div>
      <div class="row" style="gap:6px;flex-wrap:wrap;margin-top:10px"><button class="btn sm" onclick="mTab='now';mHist='owed';render()">See unpaid jobs</button><button class="btn ghost sm" onclick="stmtChase()">✉️ Copy a chase message</button><label class="btn ghost sm" style="cursor:pointer">📄 Upload statement<input type="file" accept="application/pdf" hidden onchange="stmtUpload(this)"></label></div>
      <textarea id="mmChase" class="inp" rows="8" hidden style="margin-top:8px;font-size:13px"></textarea>
      <div class="mm-pbar" style="margin-top:10px">${PIPE.slice(1).map(([k,l])=>`<span style="--c:${STC[k]}"><i></i>${l} <b class="num">${cnt(k)}</b></span>`).join('')}</div></div>
    <details class="card sec fold mm-fold"><summary><span>Payments · what each covered</span><span class="sub">›</span></summary><div class="more-in"><div class="card sec mm-list"><div class="tag mm-lab">Payments · what each one covered</div>${(st.pays||[]).slice().reverse().map(p=>{ const bank=dep.find(t=>{ const x=daysBetween(p.d,t.d); return x>=0&&x<=5; }); return `<div class="st-pay"><div><b class="num">${money0(p.amt)}</b><small>${nice(p.d)} · ${esc(p.id)}${bank?' · ✓ in bank '+nice(bank.d):''}</small></div><span>${p.jobs.map(j=>`${esc((String(j.client).toUpperCase()===ME.client.toUpperCase()?ME.client:j.client))} · ${parseD(j.d).toLocaleDateString('en-US',{month:'short',day:'numeric',year:'numeric'})}`).join('<br>')||'—'}${p.notes.length?`<em>${esc(p.notes.join(' · '))}</em>`:''}</span></div>`; }).join('')}</div></div></details>
    <details class="card sec fold mm-fold"><summary><span>Fees & chargebacks</span><span class="sub">›</span></summary><div class="more-in"><div class="card sec mm-list"><div class="tag mm-lab">Fees & chargebacks</div>${(st.chg||[]).map(c=>`<div class="mm-pay"><span class="num">${nice(c.d)}</span><span class="sub">${esc(c.desc)}</span><b class="num">${money0(c.amt)}</b><span></span></div>`).join('')}<div class="help" style="padding:6px 10px">Travel charges offset the travel ${ME.ag} added to those invoices. Marketing fee runs $60/month.</div></div></div></details>
    <div class="card sec"><div class="tag">${yr} so far</div>
      <div class="spc-rule" style="margin-top:8px"><div><b class="num">${money0(gy)}</b><small>booked${unk?` +${unk}?`:''}</small></div><div><b class="num">${money0(gy*0.8)}</b><small>≈ yours</small></div><div><b class="num" style="color:var(--good)">${money0(depY)}</b><small>in bank*</small></div></div>
      <div class="help note" style="margin-top:8px">*Bank feed starts in April. ${unk} job${unk===1?'':'s'} this year had no rate in the email.</div></div>
    <details class="card sec fold mm-fold"><summary><span>Rate card</span><span class="sub">›</span></summary><div class="more-in"><div class="card sec mm-list"><div class="tag mm-lab">Rate card · per day</div>${rates.map(([k,a,b,n])=>`<div class="mm-pay"><span>${esc(k)}</span><span class="sub">${n} job${n===1?'':'s'}</span><b class="num">${a===b?money0(a):money0(a)+'–'+money0(b).replace('$','')}</b><span></span></div>`).join('')}</div></div></details>
    <details class="card sec fold mm-fold mm-agents"><summary><b>Agents</b><span class="sub">${MODEL_AGENTS.length}</span></summary>${MODEL_AGENTS.map((a,i)=>`<details class="mm-ag"><summary><b>${esc(a.n)}</b><small>${esc(a.r)}</small></summary>${a.c.filter(c=>c.email||c.phone).map(c=>`<div class="mm-ct"><div style="min-width:0"><b>${esc(c.name)}</b>${c.title?`<small>${esc(c.title)}</small>`:''}</div><div class="mm-cv">${c.email?`<span>${esc(c.email)}</span>`:''}${c.phone?`<span class="num">${esc(c.phone)}</span>`:''}</div></div>`).join('')}</details>`).join('')}</details>`;
}
/* b320: Tape vault — casting tapes, selfies and digitals moved out of Photos into Tega's own folder on your iPhone.
   Pick → copied in → iOS asks before removing the originals (they wait 30 days in Recently Deleted). Tap to watch or send to your agent.
   The files live only on this phone (the list syncs, the videos don't). Sending a self-tape counts: +10 XP and the “Self-tapes sent” goal source. */
const VCAT={tape:['🎬','Self-tapes'], selfie:['🤳','Selfies & digitals'], casting:['📸','Castings']};
let vCat='all', vPending=null;
const V_ = () => (S.vault ||= []);
const vHas = () => !!(window.native && window.native.vault);
function vSrc(f){ return vHas()?window.native.vault.src(f):f; }
try { window.addEventListener('tega-vault', ()=>{ if (view==='model'&&mTab==='vault') render(); }); } catch(e){}
try { window.addEventListener('tega-vault-progress', e=>{ const d=e.detail||{}; if (!d.total) return; const el=document.getElementById('toast'); if (!el) return; el.textContent=d.done>=d.total?`✓ ${d.total} moved in`:`Moving ${d.done+1} of ${d.total} into Tega…`; el.classList.add('show'); clearTimeout(toastT); toastT=setTimeout(()=>el.classList.remove('show'), d.done>=d.total?1500:60000); }); } catch(e){}
async function vaultAdd(){ if (!vHas()){ toast('Open Tega.exe on your iPhone to move tapes in'); return; }
  const items=await window.native.vault.pick(); if (items===null){ toast('Update the app to use the tape vault'); return; } if (!items.length) return;
  const L=items.map(x=>({id:x.id, kind:x.kind, file:x.file, thumb:x.thumb||'', dur:x.dur||0, size:x.size||0, asset:x.asset||'', d:TODAY, cat:x.kind==='video'?'tape':'selfie'}));
  V_().push(...L); commit({skipXp:true}); vPending=L.map(x=>x.id); vaultAfter(); }
function vaultAfter(){ const L=V_().filter(x=>(vPending||[]).includes(x.id)); if (!L.length) return; document.getElementById('vlt-m')?.remove(); const m=document.createElement('div'); m.id='vlt-m'; m.className='modal';
  const mb=Math.round(L.reduce((a,x)=>a+(+x.size||0),0)/1048576);
  m.innerHTML=`<div class="card"><h2 style="font-size:20px">🎬 ${L.length} moved into Tega</h2><div class="sub" style="margin:6px 0 12px">${mb?mb+' MB · ':''}what are they?</div>
    <div class="vt-cats">${Object.entries(VCAT).map(([k,[ic,l]])=>`<button class="${L.every(x=>x.cat===k)?'on':''}" onclick="vSetCat('${k}')">${ic} ${l}</button>`).join('')}</div>
    <button class="btn" style="width:100%;justify-content:center;margin-top:14px" onclick="vaultClean()">Remove ${L.length===1?'it':'them'} from Photos</button>
    <button class="btn ghost" style="width:100%;justify-content:center;margin-top:8px" onclick="vPending=null;this.closest('.modal').remove()">Keep both</button>
    <div class="help" style="margin-top:8px">iPhone asks first, and keeps them in Recently Deleted for 30 days. Your copies stay here.</div></div>`;
  m.addEventListener('click',e=>{ if (e.target===m){ vPending=null; m.remove(); } }); document.body.appendChild(m); }
function vSetCat(k){ for (const x of V_()) if ((vPending||[]).includes(x.id)) x.cat=k; commit({skipXp:true}); vaultAfter(); }
async function vaultClean(){ const L=V_().filter(x=>(vPending||[]).includes(x.id)&&x.asset); document.getElementById('vlt-m')?.remove(); vPending=null; if (!L.length) return;
  const r=await window.native.vault.deleteFromPhotos(L.map(x=>x.asset)); if (r&&r.ok){ for (const x of L) x.fromPhotos=TODAY; commit({skipXp:true}); toast(`🧹 ${r.deleted} removed from Photos — they're safe in Tega`); }
  else toast(r&&r.reason==='no access'?'Tega needs Photos access to remove them (Settings → Tega.exe → Photos)':'Kept in Photos too'); }
function vOpen(id){ const x=V_().find(z=>z.id===id); if (!x) return; document.getElementById('vlt-m')?.remove(); const m=document.createElement('div'); m.id='vlt-m'; m.className='modal';
  m.innerHTML=`<div class="card vt-view"><div class="row between" style="margin-bottom:10px"><span class="tag">${VCAT[x.cat]?.[0]||''} ${VCAT[x.cat]?.[1]||''} · ${nice(x.d)}</span><button class="btn ghost sm" onclick="this.closest('.modal').remove()" aria-label="Close">✕</button></div>
    ${x.kind==='video'?`<video src="${vSrc(x.file)}" controls playsinline preload="metadata" ${x.thumb?`poster="${vSrc(x.thumb)}"`:''}></video>`:`<img src="${vSrc(x.file)}" alt="">`}
    <div class="vt-cats" style="margin-top:12px">${Object.entries(VCAT).map(([k,[ic,l]])=>`<button class="${x.cat===k?'on':''}" onclick="vRecat('${id}','${k}')">${ic} ${l}</button>`).join('')}</div>
    <button class="btn" style="width:100%;justify-content:center;margin-top:12px" onclick="vSend('${id}')">Send to your agent ›</button>
    ${x.sent?`<div class="help note" style="margin-top:6px;text-align:center">sent ${x.sent}×</div>`:''}</div>`;
  m.addEventListener('click',e=>{ if (e.target===m) m.remove(); }); document.body.appendChild(m); }
function vRecat(id,k){ const x=V_().find(z=>z.id===id); if (!x) return; x.cat=k; commit({skipXp:true}); vOpen(id); }
async function vSend(id){ const x=V_().find(z=>z.id===id); if (!x) return; if (!vHas()){ toast('Send it from your iPhone'); return; }
  const ok=await window.native.vault.share([x.file]); if (!ok) return; x.sent=(x.sent||0)+1; (x.sends ||= []).push(TODAY); commit(); if (x.cat==='tape') toast('🎬 Self-tape sent · +10 XP'); }
const vaultXP = () => V_().filter(x=>x.cat==='tape').reduce((a,x)=>a+(x.sends||[]).filter(d=>d>=GAME_START).length*10,0);
// files of tapes deleted more than 30 days ago are removed from the phone for real (until then Recently deleted brings them back)
function vaultPurge(){ if (!vHas()) return; const T=S.holdTrash||[], old=T.filter(e=>e.k==='vault' && e.at && daysBetween(e.at,TODAY)>30); if (!old.length) return;
  window.native.vault.remove(old.flatMap(e=>[e.x.file,e.x.thumb].filter(Boolean))); S.holdTrash=T.filter(e=>!old.includes(e)); commit({skipXp:true}); }
function vVault(){ try { vaultPurge(); } catch(e){}
  const A=V_(), n=k=>A.filter(x=>x.cat===k).length, L=A.filter(x=>vCat==='all'||x.cat===vCat).slice().sort((a,b)=>(b.d||'').localeCompare(a.d||''));
  const latest=k=>A.filter(x=>x.cat===k).sort((a,b)=>(b.d||'').localeCompare(a.d||''))[0];
  const quick=['selfie','tape'].map(k=>latest(k)).filter(Boolean);
  const mb=Math.round(A.reduce((a,x)=>a+(+x.size||0),0)/1048576);
  return `<div class="card sec"><div class="hdr"><h2>🎬 Tape vault</h2><button class="btn sm" onclick="vaultAdd()">＋ Move from Photos</button></div>
    <div class="sub" style="font-size:12.5px">${A.length?`${A.length} saved${mb?` · ${mb>=1024?(mb/1024).toFixed(1)+' GB':mb+' MB'}`:''}`:'🎬 Tapes & digitals, off your camera roll'}</div>
    ${quick.length?`<div class="tag" style="margin:14px 0 6px">Send to agent</div><div class="row" style="gap:8px">${quick.map(x=>`<button class="btn ghost sm" onclick="vSend('${x.id}')">${VCAT[x.cat][0]} Latest ${x.cat==='tape'?'self-tape':'selfie'}</button>`).join('')}</div>`:''}
    ${A.length?`<div class="vt-cats" style="margin-top:14px">${[['all','All',A.length],...Object.entries(VCAT).map(([k,[ic,l]])=>[k,ic+' '+l,n(k)])].map(([k,l,c])=>`<button class="${vCat===k?'on':''}" onclick="vCat='${k}';render()">${l} <span class="num">${c}</span></button>`).join('')}</div>
      <div class="vt-grid">${L.map(x=>`<button class="vt-it" data-hold="vault:${x.id}" onclick="vOpen('${x.id}')">${x.thumb||x.kind==='photo'?`<img src="${vSrc(x.thumb||x.file)}" alt="" loading="lazy">`:`<i>${VCAT[x.cat]?.[0]||'🎬'}</i>`}${x.kind==='video'?`<b class="num">${x.dur?Math.floor(x.dur/60)+':'+String(Math.round(x.dur%60)).padStart(2,'0'):'▶'}</b>`:''}</button>`).join('')||'<div class="empty">🍃 Nothing here yet</div>'}</div>`:''}
    ${vHas()?'':'<div class="help" style="margin-top:10px">The vault lives on your iPhone — open Tega.exe there to add or play tapes.</div>'}
    <div class="help" style="margin-top:10px">Saved on this phone only (not in iCloud Photos) · hold one to delete · back it up by sending it to Files</div></div>`; }
function vModel(){
  if (mcpLib && !mTried && Date.now()-(mState().syncAt||0)>30*60e3) setTimeout(()=>mSync(false),0);
  if (mTab==='content'){ mTab='now'; setTimeout(()=>go('content'),0); }
  if (!['now','clients','book','card','vault'].includes(mTab)) mTab='now';
  const mSeg=t=>`<div class="seg sec" style="display:flex;width:100%;overflow:hidden">${t.map(([k,l])=>`<button class="${mTab===k?'on':''}" style="flex:1;min-width:0;padding:9px 2px;font-size:13px" onclick="mTab='${k}';render()">${l}</button>`).join('')}</div>`;
  const MT5=[['now','Bookings'],['clients','Clients'],['book','Book'],['card','Card'],['vault','Tapes']];
  if (mTab==='card') return mSeg(MT5) + mCardView();
  if (mTab==='vault') return mSeg(MT5) + vVault();
  const E=mAll(), P=mPipe(), jobs=E.filter(e=>e.t==='job'&&!DEAD_S.includes(e.s)), days=fact('setdays'), ck=fact('setdays:ck');
  const first=jobs.map(j=>j.start).filter(Boolean).sort()[0]||'';
  const tabs=MT5;
  return `<div class="seg sec" style="display:flex;width:100%;overflow:hidden">${tabs.map(([k,l])=>`<button class="${mTab===k?'on':''}" style="flex:1;min-width:0;padding:9px 2px;font-size:13px" onclick="mTab='${k}';render()">${l}</button>`).join('')}</div>
    ${mTab==='now'?`<div class="mm-hero sec">
      <div class="row between"><span class="tag">Modeling · since ${first.slice(0,4)}</span><span class="row" style="gap:6px"><button class="btn ghost sm" onclick="rdOpen()">📋 From text</button><button class="btn ghost sm" onclick="mAddOpen()">+ Add</button>${mcpLib?`<button class="btn ghost sm" ${mBusy?'disabled':''} onclick="mSync(true)">${mBusy?'…':'↻'}</button>`:''}</span></div>
      <div class="mm-big"><b class="num">${days}</b><span>days on set<br><em>${ck} for ${ME.client}</em></span></div>
      ${mcpLib||mState().syncAt?`<div class="sub" style="font-size:11.5px;margin-top:-4px">✉️ ${mState().syncAt?`Email checked ${new Date(mState().syncAt).toLocaleDateString('en-US',{month:'short',day:'numeric'})} ${new Date(mState().syncAt).toLocaleTimeString([], {hour:'numeric',minute:'2-digit'})}${mState().syncN?` · ${mState().syncN} new`:''}`:'Email not checked yet'}${mState().agLast?` · newest ${nice(mState().agLast)}`:''}</div>${mAgQuiet()?`<div class="sub" style="font-size:11.5px;color:var(--warn)">Nothing from ${esc(ME.ag)} in ${daysBetween(mState().agLast,TODAY)} days — if they email another address, it isn’t reaching Gmail. Paste texts with 📋 From text.</div>`:''}`:''}
      ${(()=>{ const o=mOwed(P), un=E.filter(e=>P[e.id]&&P[e.id].stage==='invoiced').sort((a,b)=>a.start.localeCompare(b.start))[0]; return o>0?`<button class="mm-owe" onclick="mTab='book';render()"><span>${ME.ag} owes you <b class="num">${money0(o)}</b></span><small>${un?'oldest '+parseD(un.start).toLocaleDateString('en-US',{month:'short',year:'numeric'}):''} ›</small></button>`:''; })()}
      <form id="mmadd" hidden class="mm-add" onsubmit="return mAddSave(event)"><select class="inp" name="t">${Object.entries(MT).filter(([k])=>k!=='selftape'&&k!=='travel').map(([k,[l]])=>`<option value="${k}">${l}</option>`).join('')}</select><input class="inp" name="c" placeholder="Client" required><input class="inp" name="p" placeholder="What (e-com, campaign…)"><input class="inp" type="date" name="d1" value="${TODAY}"><input class="inp" type="date" name="d2" title="Last day (optional)"><input class="inp" name="r" placeholder="Rate e.g. 5k"><input class="inp" name="loc" placeholder="Where"><button class="btn">Save</button></form>
    </div>`:''}
    ${mTab==='now'?prepCard()+mNow(E,P)+mHistory(E,P):mTab==='clients'?mClients(E):mBook(E,P)}`;
}
function mAgQuiet(){ const a=mState().agLast; return !!a && daysBetween(a,TODAY)>21; }
function mMeas(k,v){ mState().meas[k]=v.trim(); commit({skipXp:true}); }
function mDel(id){ const M=mState(); M.add=M.add.filter(x=>x.id!==id); commit({skipXp:true}); }
function mAddOpen(){ const el=document.getElementById('mmadd'); if(el) el.hidden=!el.hidden; }
function mAddSave(ev){ ev.preventDefault(); const f=ev.target, g=n=>f.querySelector(`[name=${n}]`).value.trim(); const c=g('c'); if(!c) return false;
  const d1=g('d1'), d2=g('d2')||d1, d=[]; if(d1){ let x=d1; while(x<=d2 && d.length<31){ d.push(x); x=addDays(x,1);} }
  const r=g('r'), rn=+(r.replace(/[^\d.k]/gi,'').replace(/k$/i,'000'))||0;
  mState().add.push({id:'U'+uid(), t:g('t'), s:'confirmed', c, d, r, rn:rn||undefined, p:g('p'), loc:g('loc'), ag:'manual'}); commit({skipXp:true}); toast('Added'); return false; }
const MMON={january:1,february:2,march:3,april:4,may:5,june:6,july:7,august:8,september:9,october:10,november:11,december:12};
function mParse(th, body){
  const m=(th.messages||[])[0]||{}, subj=String(m.subject||'').replace(/^((re|fw|fwd):\s*)+/i,'');
  const it=/itinerary/i.exec(subj) && /(\d{1,2})-([A-Z][a-z]{2})/.exec(subj); if (it){ const mo=MMON[Object.keys(MMON).find(k=>k.startsWith(it[2].toLowerCase()))]; if (mo){ const yy=+TODAY.slice(0,4), d0=`${yy}-${String(mo).padStart(2,'0')}-${String(+it[1]).padStart(2,'0')}`; return {id:'A'+th.id, th:th.id, t:'travel', s:'confirmed', c:'Flight', p:("Itinerary from "+ME.ag), d:[d0], ag:(ME.ag), url:th.viewUrl||m.viewUrl||'', auto:1}; } }
  const tm=subj.match(/^\[?(cancelled)?\]?\s*(job|option|self[\s-]?tape(?:\s+request)?|casting\s+video|video\s+casting|e-?casting|casting|test|fitting|digitals?|go\s?&?\s?see)\b[\s:-]*(.+?)(\s*-\s*(?:\S+ )?(Men|Management.*))?$/i); if(!tm) return null;
  const tk=tm[2].toLowerCase(); let typ=/self|video|e-?cast/.test(tk)?'selftape':({job:'job',option:'option',casting:'casting',test:'test',fitting:'fitting',digital:'digitals',digitals:'digitals'}[tk]||'casting');
  // the full email when we have it (rates for every day of a multi-day booking live past the 200-character preview)
  const text=((body?String(body).replace(/\|/g,' ').replace(/\s+/g,' ')+' ':'')+(th.messages||[]).map(x=>String(x.snippet||'')).join(' ')).replace(/&#39;/g,"'").replace(/&amp;/g,'&');
  const d=[]; for (const x of text.matchAll(/(?:monday|tuesday|wednesday|thursday|friday|saturday|sunday),\s+([a-z]+)\s+(\d{1,2})(?:st|nd|rd|th)?\s+(\d{4})/gi)){ const mo=MMON[x[1].toLowerCase()]; if(mo){ const k=`${x[3]}-${String(mo).padStart(2,'0')}-${String(+x[2]).padStart(2,'0')}`; if(!d.includes(k)) d.push(k); } }
  // short form too ("Tuesday 10/27") — multi-day bookings list the extra days that way
  for (const x of text.matchAll(/(?:monday|tuesday|wednesday|thursday|friday|saturday|sunday)\s+(\d{1,2})\/(\d{1,2})\b/gi)){ const y0=d[0]?d[0].slice(0,4):TODAY.slice(0,4), k=`${y0}-${String(+x[1]).padStart(2,'0')}-${String(+x[2]).padStart(2,'0')}`; if(!d.includes(k)) d.push(k); }
  d.sort();
  // a 'casting' that asks you to send materials/video is a self-tape — it's due that day, not an appointment
  if (typ==='casting' && /casting materials|self[\s-]?tape|selftape|\bvideo\b|record yourself|film yourself|get (?:these|this|it|them) over|send (?:these|this|it|them) (?:over|to)|submission|\bsubmit\b/i.test(text)) typ='selftape';
  const time=(text.match(/\/\s*(\d{1,2}:\d{2}\s*[ap]m(?:\s*to\s*\d{1,2}:\d{2}\s*[ap]m)?)/i)||[])[1]||'';
  const rate=(text.match(/\b(?:rate|budget)[:\s]+(?:is\s+)?(\$?[\d.,]+\s*k?(?:\s*\+\s*(?:20%|af|agency))?)/i)||[])[1]||'';
  let c=tm[3].replace(/\s*\(due.*$/i,'').replace(/\s+x\s+.*casting.*$/i,'').trim(); c=c.replace(/\b([A-Z])([A-Z]+)\b/g,(w,a,b)=>a+b.toLowerCase());
  const r0=(rate.match(/[\d,.]+\s*k?/i)||[''])[0]; let rn=+(r0.replace(/[^\d.k]/gi,'').replace(/(\d)k$/i,'$1000'))||0;  // first number only ('$3000.00 + 20%' was read as 3000.0020)
  const dayR=[...new Set([...text.matchAll(/day rate:\s*\$([\d,]+(?:\.\d+)?)/gi)].map(x=>+x[1].replace(/,/g,'')))];
  // unique values: each day's block repeats the whole rate list
  if (dayR.length>1){ rn=dayR.reduce((a,b)=>a+b,0)/Math.max(1,d.length); }  // rn is per day (net = rn × days × 80%)
  const tmOut = typ==='selftape' ? (/\bEOD\b|end of (?:the )?day/i.test(text)?'due end of day':(time.match(/to\s*(\d{1,2}:\d{2}\s*[ap]m)/i)?'due by '+time.match(/to\s*(\d{1,2}:\d{2}\s*[ap]m)/i)[1]:'due')) : time;
  return {id:'A'+th.id, th:th.id, t:typ, s:/cancel/i.test(subj)?'cancelled':typ==='job'?'confirmed':'unknown', c, d, tm:tmOut, r:rate, rn:rn>=100?rn:undefined, ag:(ME.ag), url:th.viewUrl||m.viewUrl||'', auto:1};
}
function mThreads(r){ let hit=null; const walk=(o,dep)=>{ if(hit||!o||dep>6) return; if (typeof o==='string'){ if(o.includes('"threads"')){ try{ walk(JSON.parse(o),dep+1);}catch(e){} } return; } if (typeof o!=='object') return; if (Array.isArray(o.threads)){ hit=o.threads; return; } for (const v of Object.values(o)) walk(v,dep+1); }; walk(r,0); return hit || (r && typeof r==='object' && !r.error && !r.code ? [] : null); }   // an empty search is 'nothing new', not a failure
async function mSync(manual){
  if (mBusy) return; if (!mcpLib){ if(manual) toast('Email check isn’t available in this view'); return; }
  mBusy=true; mTried=true; if (view==='model') render();
  try {
    const r=await mcpLib.callTool('Gmail','search_threads',{query:'(from:onemanagement.com OR from:activemodelmanagement.com) newer_than:30d', pageSize:40});
    const ths=mThreads(r&&r.payload!==undefined?r.payload:r); if(!ths) throw new Error('no threads');
    try { payNoticeScan(ths); } catch(e){}
    const bodies={}; let nb=0; for (const th of ths){ const sj=String(((th.messages||[])[0]||{}).subject||''); if (nb>=10 || !/^(\[?cancelled\]?\s*)?(job|option|fitting|casting|self[\s-]?tape|video|e-?casting)\b/i.test(sj.replace(/^((re|fw|fwd):\s*)+/i,''))) continue; nb++;
      try { const g=await mcpLib.callTool('Gmail','get_thread',{threadId:th.id, messageFormat:'PLAIN_TEXT'}), G=g&&g.payload!==undefined?g.payload:g, ms=(G&&G.messages)||[]; const b=ms.map(m=>m.plaintextBody||'').join('\n'); if (b) bodies[th.id]=b.slice(0,4000); } catch(e){} }
    const M=mState(), before=mAll().filter(e=>e.auto).length;
    { const ts=ths.flatMap(th=>(th.messages||[]).map(m=>Date.parse(m.date||'')||(/^[0-9a-f]{11}/.test(m.id||th.id||'')?parseInt((m.id||th.id).slice(0,11),16):0))).filter(x=>x>0); if (ts.length){ const k=new Date(Math.max(...ts)).toISOString().slice(0,10); if (!M.agLast||k>M.agLast) M.agLast=k; } }   // when the newest agency email arrived
    for (const th of ths){ const e=mParse(th, bodies[th.id]); if(!e) continue; M.auto[e.id]={...(M.auto[e.id]||{}), ...e}; } const n=Math.max(0,mAll().filter(e=>e.auto).length-before);
    M.syncDay=TODAY; M.syncAt=Date.now(); M.syncN=n; mBusy=false; commit({skipXp:true}); if (manual) toast(n?`${n} new from your agents`:'Up to date');
  } catch(e){ mBusy=false; mState().syncDay=TODAY; if (view==='model') render(); if (manual) toast('Couldn’t reach Gmail just now'); }
}


