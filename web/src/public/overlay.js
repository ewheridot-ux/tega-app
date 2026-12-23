/* b443: the PUBLIC (App Store) app's own versions. Each function or table here REPLACES the one of the same name at build time
   (scripts/flavor.mjs); the personal build never loads this file. Keep the same arguments and return shapes. */
// no bookings, agency statements or connectors: those records are simply empty, and the jobs that fill them do nothing
function mAll(){ return []; }
function mPipe(){ return {}; }
function stmtNow(){ return ONE_STMT; }
function mOutreachMine(){ return true; }
async function mSync(){}
async function bankRefresh(){}
function bankStale(){ return false; }
async function igRefresh(){}
async function igQuery(){ return []; }
async function igStoriesPull(){}
async function tkQuery(){ return []; }
const IG_SRV='', IG_ACCT='';
async function socSync(){}
function goalSense(){}
function hustleSeed(){}
function cstTaskSync(){}
function wkAutoLink(){}
function ttFitModel(){}
function autoChase(){}
function seedBudget2(st){ st.money.budget.seeded2=1; }
function seedBudget3(st){ st.money.budget.seeded3=1; }
function seedDeadlines(st){ if (!Array.isArray(st.dl)) st.dl=[]; }
function dFromKR(){}
// permissions: nothing is asked at launch. Health and Calendar are read only after the player turns them on in Plug-ins; location is never read.
async function nsLocation(){}
async function nativeSync(){ if (!window.native) return; for (const [id,f] of [['health',nsHealth],['cal',nsCalendar]]) if (modOn(id)) { try { await f(); } catch(e){ console.warn('native sync',id,e); } } }
function modSet(id,on){ (S.mods ||= {})[id]=!!on; commit({skipXp:true}); modsOpen(); if (on && (id==='health'||id==='cal')){ if (id==='health') H_().at=0; else S.icalAt=0; if (window.native) nativeSync(); else toast('This works in the iPhone app'); } }
const IG_SEED={at:'',user:'',followers:0,follows:0,media:0,posts:[],daily:[],hist:{}};
const TK_SEED={at:'',user:'',followers:0,posts:[],daily:[],hist:{}};
const IG_AUD_SEED={at:'',age:[],cities:[],gender:[]};
const DPHASES=[];
const LEARN_RES=[];
const LEARN_BUCKETS={};
const VET={};
const WK7=[['financial','Money check-in · log expenses',null,0],['fitness','Gym ×3','gym',3],['personal','Journal 5× · 1 hangout','habit:journal',5]];
const CARD_LIM={}, CARD_BOSS={};
const PILLARS=[['work','Work','💼','#38bdf8'],['make','Projects','🛠️','#f4c84a'],['art','Art & music','🎨','#ec4899'],['life','Life','🌀','#22c55e']];
const pillarOf=t=>/work|client|gig|job/i.test(t)?'work':/build|made|making|project|craft/i.test(t)?'make':/draw|sketch|art|paint|guitar|riff|music|song/i.test(t)?'art':'life';
const VCAT={tape:['🎬','Clips'], selfie:['🤳','Photos'], casting:['📸','Work']};
function acctLabel(x){ return String(x.name||x.institution||'Account'); }
function prepList(e){ const L=PREP_BASE.slice(); if (e.loc) L.push('Travel booked & hotel confirmed'); return L; }

function capOpen(){ gSheet(`<span class="tag">Quick capture</span><h2 class="g-sh-t">What happened?</h2>
    <form class="co-f" onsubmit="event.preventDefault();capWin(this.querySelector('input').value)"><input class="inp" placeholder="★ Log a win…" enterkeyhint="done"><button class="btn">Add</button></form>
    <form class="co-f" onsubmit="event.preventDefault();capIdea(this.querySelector('input').value)"><input class="inp" placeholder="💡 An idea for later…" enterkeyhint="done"><button class="btn">Add</button></form>
    <div class="cap-grid">
      <button onclick="gSheetClose();receiptOpen()"><span>🧾</span>Receipt</button>
      <button onclick="gSheetClose();go('datum')"><span>🛠️</span>Project</button>
      <button onclick="gSheetClose();go('model')"><span>💼</span>Gig</button>
      <button onclick="gSheetClose();go('gym');setTimeout(()=>{ if (G_().setup.done) gStart(); },60)"><span>💪</span>Workout</button>
      <button onclick="gSheetClose();travelSheet()"><span>✈️</span>Travel ${S.travel&&S.travel.on?'on':'mode'}</button>
    </div>`); setTimeout(()=>document.querySelector('#g-sheet input')?.focus(),60); }

/* Content, for anyone: ideas, what you posted, and practice. Counts from the same log as the personal page (S.logs, kind 'post'). */
function vContent(){ const I=(S.ideas||[]).map(x=>({...x, st:ideaStage(x)})), P=(S.logs||[]).filter(l=>l.kind==='post').sort((a,b)=>b.d.localeCompare(a.d)), [qs]=qRange(THIS_Q), wk=weekMonday(THIS_WEEK);
  if (!['plan','create'].includes(ctTab)) ctTab='plan';
  const tabs=`<div class="seg sec" style="display:flex;width:100%">${[['plan','Ideas & posts'],['create','Art & music']].map(([k,l])=>`<button class="${ctTab===k?'on':''}" style="flex:1" onclick="ctTab='${k}';render()">${l}</button>`).join('')}</div>`;
  if (ctTab==='create') return tabs+vCreate();
  const open=I.filter(x=>x.st!=='posted');
  return tabs+`<div class="card sec"><div class="hdr"><h2>${esc(areaName('CONTENT'))}</h2><span class="sub">things you share</span></div>
    <div class="gg-st"><div><b class="num">${P.filter(l=>l.d>=wk).length}</b><small>Posted this week</small></div><div><b class="num">${P.filter(l=>l.d>=qs).length}</b><small>This season</small></div><div><b class="num">${open.length}</b><small>Ideas waiting</small></div></div>
    <form class="pj-s" onsubmit="return pubPost(event)"><input name="t" class="inp" placeholder="Posted something? Name it" maxlength="60" required><button class="btn">Posted</button></form></div>
  <div class="card sec"><div class="hdr"><h2>Ideas</h2></div><form class="ct-add" onsubmit="return ideaAdd(event)"><input class="inp" id="ideaNew" placeholder="An idea for later" required><button class="btn sm">Add</button></form>
    ${open.length?open.slice(0,30).map(x=>`<div class="gg-r"><div class="gg-t"><b>${esc(x.text)}</b></div><button class="btn sm" onclick="pubIdeaPosted('${x.id}')">Posted</button><button class="btn ghost sm" aria-label="Delete idea" onclick="ideaDel('${x.id}')">✕</button></div>`).join(''):'<div class="empty">Save the first one. Posting it is a card tonight.</div>'}</div>
  ${P.length?`<div class="card sec"><div class="hdr"><h2>Posted</h2><span class="sub">${P.length}</span></div>${P.slice(0,12).map(l=>`<div class="gg-r"><div class="gg-t"><b>${esc(l.a||'Post')}</b><small>${nice(l.d)}</small></div></div>`).join('')}</div>`:''}`; }
function pubLogPost(t){ (S.logs ||= []).push({id:uid(), kind:'post', d:TODAY, a:String(t).slice(0,60), b:'', pillar:pillarOf(t)}); ensureDay(TODAY).habits.content=true; }
function pubPost(ev){ ev.preventDefault(); const t=ev.target.t.value.trim(); if (!t) return false; pubLogPost(t); commit(); toast('Posted'); return false; }
function pubIdeaPosted(id){ const x=(S.ideas||[]).find(i=>i.id===id); if (!x) return; x.stage='posted'; x.posted=TODAY; pubLogPost(x.text); commit(); toast('Posted'); }

/* Ask Tega: the same coach, told only what this player's own save says */
function coachData(){ const out=[], T=TODAY, add=f=>{ try { const v=f(); if (v) out.push(v); } catch(e){} };
  add(()=>`Today is ${niceLong(T)}. ${heroName()} is level ${levelFor(computeXP())} with a ${dailyStreak()}-day streak.`);
  add(()=>{ const d=S.days[T]; return `Check-in: ${d&&d.checkin?`done, energy ${d.checkin.feel}/4`:'not yet'}. Top 3: ${d?d.top3.filter(t=>t.text.trim()).map(t=>(t.done?'[done] ':'')+t.text).join('; ')||'not set':'not set'}.`; });
  add(()=>`Money: checks expected: ${S.money.checks.filter(c=>!c.got).slice(0,3).map(c=>`${money0(c.amt)} on ${c.d}`).join(', ')||'none'}.`);
  add(()=>`Gigs: ${gigsL().filter(g=>g.st!=='done').slice(0,6).map(g=>`${g.t} (${g.st})`).join('; ')||'none'}. Projects: ${projL().slice(0,6).map(p=>p.name).join(', ')||'none'}.`);
  add(()=>`Deadlines in the next 2 weeks: ${dlAll().filter(x=>!x.done&&x.d<=addDays(T,14)).slice(0,6).map(x=>`${x.text} (${x.d})`).join('; ')||'none'}.`);
  add(()=>S.gym&&S.gym.setup&&S.gym.setup.done?`Gym: ${gWeekCount()}/${G_().setup.days} workouts this week, goal ${GGOAL[G_().setup.goal].n}.`:'');
  add(()=>`Key results: ${allKRs().filter(k=>k.target).slice(0,10).map(k=>`${k.text} ${k.current||0}/${k.target}`).join('; ')||'none yet'}.`);
  return out.join('\n'); }
function okrContext(q){ const L=[`Today ${TODAY}. Planning ${isYr(q)?'yearly':'season'} goals for ${q} (${isYr(q)?q+'-01-01 to '+q+'-12-31':qRange(q).join(' to ')}).`, coachData()];
  const cur=S.quarters[THIS_Q]; if (cur) L.push(`This season so far: ${cur.objectives.map(o=>`${o.title} — ${Math.round(objPct(o)*100)}%`).join(' | ')||'no goals yet'}`);
  const yr=isYr(q)?null:S.years?.[q.slice(0,4)]; if (yr) L.push(`Year goals: ${yr.objectives.map(o=>o.title).join('; ')||'none'}`);
  try { L.push(`5-year milestones: ${(S.vision?.milestones||[]).map(m=>m.text).join('; ')||'none'}`); } catch(e){}
  const days=Object.keys(S.days).filter(k=>k>=addDays(TODAY,-28)); L.push(`Habits last 4 weeks: ${S.habits.map(h=>`${h.name} ${days.filter(k=>S.days[k]?.habits?.[h.id]).length}d`).join(', ')}.`); return L.join('\n'); }

/* ===== Money, for anyone: a weekly budget, quick entry, a statement from any bank, and where it went. No bank link, no tax or investing advice. */
const MRANKS=[['🌱','Starting','log one thing you spent'],['🧾','Tracking','set a weekly budget'],['🎯','Planned','one week under budget'],['🛡️','Steady','4 weeks under budget'],['🏦','Covered','12 weeks under budget'],['📈','Ahead','keep going']];
function pubWeekly(){ return Math.round((+S.money.s.flexPerCheck||0)/2); }
function pubWeeksUnder(){ try { return pubWeekly()?+srcVal('budgetweeks','2000-01-01',TODAY)||0:0; } catch(e){ return 0; } }
function moneyRank(){ const n=(S.money.budget.txns||[]).length, w=pubWeeksUnder(), T=[n>0, pubWeekly()>0, w>=1, w>=4, w>=12]; let i=0; while (i<T.length && T[i]) i++; return {i, r:MRANKS[i], next:MRANKS[i+1], hint:MRANKS[i][2]}; }
function classifyTxn(t){ const d=String(t.desc||'').toUpperCase(); if (t.amt>0) return /REFUND|TRANSFER|PAYMENT|THANK YOU|AUTOPAY|CASH ?BACK|CREDIT/.test(d)?'transfer':'income';
  if (/TRANSFER|AUTOPAY|CARD PAYMENT|ONLINE PAYMENT|E-PAYMENT|MOBILE PAYMENT/.test(d)) return 'transfer';
  return /RENT\b|MORTGAGE|LOAN|INSURANCE|ELECTRIC|\bGAS CO|WATER|INTERNET|WIRELESS|NETFLIX|SPOTIFY|SUBSCRIPTION/.test(d)?'fixed':'flex'; }
function deductKind(){ return null; }
function vMoney(){ const B=S.money.budget, wk=weekMonday(THIS_WEEK), m=TODAY.slice(0,7), out=B.txns.filter(t=>t.amt<0&&t.cat!=='transfer'), spent=(a,b)=>out.filter(t=>t.d>=a&&t.d<=b&&t.cat==='flex').reduce((s,t)=>s-t.amt,0), W=pubWeekly(), sw=spent(wk,TODAY);
  const by={}; for (const t of out.filter(t=>t.d.startsWith(m))) { const k=t.sc||spendCat(t); by[k]=(by[k]||0)-t.amt; } const R=Object.entries(by).sort((a,b)=>b[1]-a[1]), tot=R.reduce((s,r)=>s+r[1],0), inc=B.txns.filter(t=>t.cat==='income'&&t.d.startsWith(m)).reduce((s,t)=>s+t.amt,0), K=moneyRank(), L=B.txns.slice().sort((a,b)=>b.d.localeCompare(a.d)).slice(0,txN||30);
  return `<div class="card sec"><div class="hdr"><h2>This week</h2><span class="sub">${K.r[0]} ${esc(K.r[1])}</span></div>
    <div class="row between" style="align-items:baseline"><b class="num" style="font-size:34px">${money0(sw)}</b><span class="sub">${W?`of ${money0(W)}`:'no budget yet'}</span></div>
    ${W?`<div style="margin:8px 0">${bar(clamp(sw/W,0,1), sw>W?'var(--bad)':'var(--good)')}</div><small class="sub">${sw>W?`${money0(sw-W)} over`:`${money0(W-sw)} left`} until Sunday</small>`:''}
    <form class="pj-s" onsubmit="return pubBudgetSet(event)"><input name="w" class="inp num" inputmode="decimal" placeholder="Weekly spending budget, $" value="${W||''}" aria-label="Weekly spending budget"><button class="btn ghost sm">Set</button></form></div>
  <div class="card sec"><div class="hdr"><h2>Add</h2><button class="btn ghost sm" onclick="receiptOpen()">📷 Receipt</button></div>
    <form onsubmit="return pubSpend(event)"><div class="gg-f2"><input name="t" class="inp" placeholder="What for" maxlength="60" required aria-label="What for"><input name="a" class="inp num" inputmode="decimal" placeholder="$" required aria-label="Amount"></div>
    <div class="gg-f2" style="margin-top:8px"><select name="k" class="inp" aria-label="Kind"><option value="out">Spent</option><option value="in">Came in</option></select><button class="btn">Add</button></div></form>
    <button class="btn ghost sm" style="margin-top:10px" onclick="pubCsvOpen()">Import a bank statement (CSV) ›</button></div>
  ${tot||inc?`<div class="card sec"><div class="hdr"><h2>This month</h2><span class="sub">${money0(tot)} out${inc?` · ${money0(inc)} in`:''}</span></div>${R.slice(0,8).map(([k,v])=>`<div style="margin-top:10px"><div class="row between"><span>${esc(SCATS[k]||'Other')}</span><b class="num">${money0(v)}</b></div>${bar(v/Math.max(1,R[0][1]),'var(--accent)')}</div>`).join('')}</div>`:''}
  <div class="card sec"><div class="hdr"><h2>Recent</h2><span class="sub">${B.txns.length}</span></div>${L.length?L.map(t=>`<div class="gg-r"><div class="gg-t"><b>${esc(t.desc)}</b><small>${nice(t.d)} · ${esc(t.amt>0?(t.cat==='income'?'Came in':'Transfer'):SCATS[t.sc]||'Other')}</small></div><b class="num" style="color:${t.amt>0?'var(--good)':'var(--text)'}">${t.amt>0?'+':'−'}${'$'+Math.abs(t.amt).toFixed(2)}</b><button class="btn ghost sm" aria-label="Delete ${esc(t.desc)}" onclick="delTxn('${t.id}')">✕</button></div>`).join('')+(B.txns.length>L.length?`<button class="btn ghost sm" style="margin-top:8px" onclick="txN=(txN||30)+60;render()">Show more</button>`:''):'<div class="empty">Log one thing you spent today. It’s a card tonight.</div>'}</div>
  ${wishCard()}`; }
function pubBudgetSet(ev){ ev.preventDefault(); const v=Math.max(0,num(ev.target.w.value)||0); S.money.s.flexPerCheck=v*2; commit({skipXp:true}); toast(v?`Budget set: ${money0(v)} a week`:'Budget cleared'); return false; }
function pubSpend(ev){ ev.preventDefault(); const f=ev.target, a=Math.abs(num(f.a.value)), t=f.t.value.trim(), inn=f.k.value==='in'; if (!t||!(a>0)){ toast('Add a name and an amount'); return false; }
  importTxns([{d:TODAY, desc:t, amt:inn?a:-a, acct:'Cash', cat:inn?'income':null}], S, true); if (!inn && S.habits.some(h=>h.id==='expense')) ensureDay(TODAY).habits.expense=true; commit(); toast(inn?'Added':'Logged'); return false; }

/* a statement from any bank: finds the header row, reads the date, description and amount columns, and shows what it read before anything is saved */
function pubDate(v){ v=String(v||'').trim(); let m=v.match(/^(\d{4})-(\d{1,2})-(\d{1,2})/), y, a, b; if (m) [,y,a,b]=m; else if ((m=v.match(/^(\d{1,2})[\/.-](\d{1,2})[\/.-](\d{2}|\d{4})\b/))) { [,a,b,y]=m; if (y.length===2) y='20'+y; if (+a>12) [a,b]=[b,a]; } else { const t=/[a-z]{3}/i.test(v)?new Date(v+' 12:00'):null; return t&&!isNaN(t)?`${t.getFullYear()}-${pad(t.getMonth()+1)}-${pad(t.getDate())}`:''; }
  return +a>=1&&+a<=12&&+b>=1&&+b<=31?`${y}-${pad(a)}-${pad(b)}`:''; }
function csvToTxns(text, acctHint){ let rows=parseCSV(text); if (rows.length&&rows.every(r=>r.length<2)) rows=parseCSV(text.replace(/[;\t]/g,','));
  const D=/date|posted/i, N=/desc|payee|merchant|name|memo|detail|narrat/i, A=/amount|debit|credit|withdraw|deposit|paid (?:in|out)|money (?:in|out)/i, hi=rows.findIndex(r=>r.some(c=>D.test(c))&&r.some(c=>A.test(c))); if (hi<0) return {err:'No header row with a date and an amount. Paste the whole file, first line included.'};
  const H=rows[hi].map(c=>c.trim()), col=re=>H.findIndex(h=>re.test(h)), iD=col(/trans.*date|^date/i)>=0?col(/trans.*date|^date/i):col(D), iN=col(/desc|payee|merchant/i)>=0?col(/desc|payee|merchant/i):col(N), iO=col(/debit|withdraw|(?:paid|money) out/i), iI=col(/credit(?! ?card)|deposit|(?:paid|money) in/i), iA=col(/amount/i), out=[]; let bad=0;
  for (const r of rows.slice(hi+1)){ const d=pubDate(r[iD]); let amt=NaN; if (iA<0||(iO>=0&&iI>=0)){ const o=num(r[iO]??''), c=num(r[iI]??''); amt=o?-Math.abs(o):c?Math.abs(c):NaN; } else amt=num(r[iA]??''); if (!d||isNaN(amt)||!amt){ bad++; continue; } out.push({d, desc:(iN>=0?String(r[iN]||'').trim():'')||'Transaction', amt, acct:acctHint||'Bank'}); }
  if (iA>=0&&!(iO>=0&&iI>=0)&&out.filter(t=>t.amt>0).length>out.length/2) for (const t of out) t.amt=-t.amt;   // card statements list what you bought as positive
  return {txns:out, bad}; }
let pubCsv=null;
function pubCsvOpen(){ pubCsv=null; gSheet(`<h2 class="g-sh-t">Import a statement</h2><div class="help keep note">Download a CSV from your bank’s website, then choose it here. It’s read on this phone and saved to your account only.</div>
  <label class="btn" style="justify-content:center;margin-top:10px">Choose file<input type="file" accept=".csv,text/csv,text/plain" hidden onchange="pubCsvFile(this)"></label>
  <textarea id="pc-t" class="inp" rows="4" style="width:100%;margin-top:10px" placeholder="Or paste the file here" aria-label="Paste CSV"></textarea><button class="btn ghost" style="width:100%;justify-content:center;margin-top:8px" onclick="pubCsvRead(document.getElementById('pc-t').value)">Read it</button>`); }
async function pubCsvFile(i){ const f=i.files&&i.files[0]; if (f) pubCsvRead(await f.text()); }
function pubCsvRead(t){ const r=csvToTxns(String(t||'')); if (r.err||!r.txns.length) return toast(r.err||'No transactions found in that file'); pubCsv=r; pubCsvShow(); }
function pubCsvShow(){ const T=pubCsv.txns, o=T.filter(t=>t.amt<0), n=T.filter(t=>t.amt>0), s=L=>money0(Math.abs(L.reduce((a,t)=>a+t.amt,0))), ds=T.map(t=>t.d).sort();
  gSheet(`<h2 class="g-sh-t">Does this look right?</h2><small class="sub">${nice(ds[0])} to ${nice(ds[ds.length-1])}${pubCsv.bad?` · ${pubCsv.bad} line${pubCsv.bad===1?'':'s'} skipped`:''}</small>
  <div class="gg-st"><div><b class="num">${s(o)}</b><small>spent · ${o.length}</small></div><div><b class="num">${s(n)}</b><small>came in · ${n.length}</small></div></div>
  ${T.slice(0,4).map(t=>`<div class="gg-r"><div class="gg-t"><b>${esc(t.desc)}</b><small>${nice(t.d)}</small></div><b class="num">${t.amt<0?'−':'+'}$${Math.abs(t.amt).toFixed(2)}</b></div>`).join('')}
  <button class="btn" style="width:100%;justify-content:center;margin-top:12px" onclick="pubCsvSave()">Import ${T.length}</button><button class="btn ghost" style="width:100%;justify-content:center;margin-top:8px" onclick="pubCsv.txns.forEach(t=>t.amt=-t.amt);pubCsvShow()">Swap spent and came in</button>`); }
function pubCsvSave(){ const b=S.money.budget.txns.length; importTxns(pubCsv.txns, S, true); const n=S.money.budget.txns.length-b, k=pubCsv.txns.length-n; pubCsv=null; gSheetClose(); commit({skipXp:true}); toast(`${n} imported${k?` · ${k} already here`:''}`); }

/* receipts are spending here, not write-offs */
function receiptOpen(){ rcDraft=null; gSheet(`<span class="tag">🧾 Receipt</span><h2 class="g-sh-t">Snap a receipt</h2><div class="help keep note">Add the photo and check the amount. It’s saved as spending.</div>
  <label class="btn" style="justify-content:center;margin-top:8px">📷 Take or choose photo<input type="file" accept="image/*" capture="environment" hidden onchange="receiptFile(this)"></label><button class="btn ghost" style="justify-content:center" onclick="rcDraft={d:TODAY};receiptForm()">Type it in instead</button>`); }
async function receiptFile(input){ const f=input.files&&input.files[0]; input.value=''; if (!f) return; gSheet(`<h2 class="g-sh-t">Reading receipt…</h2>`); rcDraft={d:TODAY};
  try { const sh=await rcShrink(f); if (sampleLib && sampleLib.vision){ const j=await sampleLib.vision(`Read this receipt. Return JSON {"vendor": string, "date": "YYYY-MM-DD" or null, "total": number (final amount paid)}. Today is ${TODAY}.`, {media_type:'image/jpeg', data:sh.data})||{}; Object.assign(rcDraft,{desc:j.vendor||'', amt:+j.total||'', d:/^\d{4}-\d{2}-\d{2}$/.test(j.date||'')?j.date:TODAY}); } } catch(e){ toast('Couldn’t read it. Fill it in.'); }
  receiptForm(); }
function receiptForm(){ const R=rcDraft||{d:TODAY}; gSheet(`<span class="tag">🧾 Receipt</span><h2 class="g-sh-t">Check it</h2><div class="o-grid"><label class="wide">Store<input class="inp" id="rc-desc" value="${esc(R.desc||'')}" placeholder="Where"></label><label>Amount $<input class="inp" id="rc-amt" inputmode="decimal" value="${R.amt||''}"></label><label>Date<input class="inp" id="rc-d" type="date" value="${R.d||TODAY}"></label></div><button class="btn" style="margin-top:10px;width:100%;justify-content:center" onclick="receiptSave()">Save</button>`); }
function receiptSave(){ const v=k=>document.getElementById(k).value.trim(), a=Math.abs(num(v('rc-amt'))); if (!(a>0)) return toast('Add the amount'); importTxns([{d:v('rc-d')||TODAY, desc:v('rc-desc')||'Receipt', amt:-a, acct:'Cash'}], S, true); if (S.habits.some(h=>h.id==='expense')) ensureDay(TODAY).habits.expense=true; rcDraft=null; gSheetClose(); commit(); toast('Saved'); }
function agMoney(){ const W=pubWeekly(), wk=weekMonday(THIS_WEEK), s=(S.money.budget.txns||[]).filter(t=>t.d>=wk&&t.amt<0&&t.cat==='flex').reduce((a,t)=>a-t.amt,0); return `Spending this week: ${money0(s)}${W?` of a ${money0(W)} budget`:', no budget set'}. This is logged by hand or from statements. Never give tax or investment advice.`; }

/* ===== b444: phase 4 — the public app's name, AI permission, reminders, and nothing loaded as code from the internet */
// (functions, not constants: the page draws itself before a constant down here would exist)
function pubSite(){ return '{{site}}'; }
function pubLabel(){ return '{{label}}'; }
function pubGuide(){ return '{{guide}}'; }
// a 5×7 pixel alphabet, so the logo is whatever the app is called (each number is a row, 5 bits)
function pubAbc(){ return {A:[14,17,17,31,17,17,17],B:[30,17,17,30,17,17,30],C:[15,16,16,16,16,16,15],D:[30,17,17,17,17,17,30],E:[31,16,16,30,16,16,31],F:[31,16,16,30,16,16,16],G:[15,16,16,19,17,17,15],H:[17,17,17,31,17,17,17],I:[31,4,4,4,4,4,31],J:[7,2,2,2,2,18,12],K:[17,18,20,24,20,18,17],L:[16,16,16,16,16,16,31],M:[17,27,21,21,17,17,17],N:[17,25,21,19,17,17,17],O:[14,17,17,17,17,17,14],P:[30,17,17,30,16,16,16],Q:[14,17,17,17,21,18,13],R:[30,17,17,30,20,18,17],S:[15,16,16,14,1,1,30],T:[31,4,4,4,4,4,4],U:[17,17,17,17,17,17,14],V:[17,17,17,17,17,10,4],W:[17,17,17,21,21,27,17],X:[17,17,10,4,10,17,17],Y:[17,17,10,4,4,4,4],Z:[31,1,2,4,8,16,31],0:[14,17,19,21,25,17,14],1:[4,12,4,4,4,4,14],2:[14,17,1,6,8,16,31],3:[30,1,1,14,1,1,30],4:[17,17,17,31,1,1,1],5:[31,16,30,1,1,17,14],6:[14,16,16,30,17,17,14],7:[31,1,2,4,4,4,4],8:[14,17,17,14,17,17,14],9:[14,17,17,15,1,1,14],'.':[0,0,0,0,0,12,12],':':[0,12,12,0,12,12,0],'-':[0,0,0,31,0,0,0],'!':[4,4,4,4,4,0,4]}; }
function logoSVG(h){ h=h||26; const L=pubLabel().toUpperCase(), ABC=pubAbc(), on=new Set(); let x=1;
  for (const c of L){ const g=ABC[c]; if (!g){ x+=3; continue; } g.forEach((r,y)=>{ for (let i=0;i<5;i++) if (r>>(4-i)&1) on.add((x+i)+','+(y+1)); }); x+=6; }
  const W=x+1, H=11, mix=(a,b,t)=>a.map((v,i)=>Math.round(v+(b[i]-v)*t)), hue=x=>{ const t=x/W; return t<.5?mix([255,61,242],[180,107,255],t*2):mix([180,107,255],[77,216,255],t*2-1); }, P=(x,y,c)=>`<rect x="${x}" y="${y}" width="1" height="1" fill="rgb(${c})"/>`, under=new Map();
  for (const k of on){ const [a,b]=k.split(',').map(Number); for (const [i,j] of [[1,0],[-1,0],[0,1],[0,-1],[2,1],[1,2]]) { const q=(a+i)+','+(b+j); if (!on.has(q)&&!under.has(q)) under.set(q,[10,6,20]); } } for (const k of on){ const [a,b]=k.split(',').map(Number), q=(a+1)+','+(b+1); if (!on.has(q)) under.set(q,mix(hue(a),[10,4,24],.6)); }
  let s=''; for (const [k,c] of under){ const [a,b]=k.split(','); s+=P(a,b,c); } for (const k of on){ const [a,b]=k.split(',').map(Number); s+=P(a,b,on.has(a+','+(b-1))?hue(a):mix(hue(a),[255,255,255],.45)); }
  return `<svg class="logo-svg" viewBox="0 0 ${W} ${H}" height="${h}" width="${Math.round(h*W/H)}" shape-rendering="crispEdges" role="img" aria-label="${esc(pubLabel())}">${s}</svg>`; }
const DLOGO={};
const dlogo=()=>'';
function openLook(){}
// the page is complete as shipped: no library is fetched and run from the internet (Apple 2.5.2)
async function loadDiceBear(){ dbLoadState='error'; }
function lottieLib(){ return Promise.reject(new Error('not in this build')); }

/* AI: nothing is sent to Anthropic until the player says yes (Apple 5.1.2(i)). Every AI call goes through this one door. */
let pubAiWait=null;
function pubAiGate(lib){ if (!lib) return lib; const o={}; for (const k of ['json','vision','text']) if (typeof lib[k]==='function') o[k]=async (...a)=>{ if (!(await pubAiOk())) throw new Error('AI is off'); return lib[k](...a); }; return o; }
function pubAiOn(){ return !!(S.ai&&S.ai.ok); }
function pubAiOk(){ if (pubAiOn()) return Promise.resolve(true); return pubAiWait ||= new Promise(done=>{ const m=document.createElement('div'); m.className='modal g-modal'; m.id='ai-ask'; m.setAttribute('role','dialog'); m.setAttribute('aria-labelledby','ai-ask-t');
  const end=v=>{ pubAiWait=null; m.remove(); if (v) pubAiSet(true); else toast('Nothing was sent'); done(v); };
  m.innerHTML=`<div class="card ci-card g-sheet"><h2 class="g-sh-t" id="ai-ask-t">Let ${esc(pubGuide())} use AI?</h2>${pubAiWhat()}<button class="btn" id="ai-yes" style="width:100%;justify-content:center;margin-top:14px">Allow</button><button class="btn ghost" id="ai-no" style="width:100%;justify-content:center;margin-top:8px">Not now</button></div>`;
  m.querySelector('#ai-yes').onclick=()=>end(true); m.querySelector('#ai-no').onclick=()=>end(false); m.onclick=e=>{ if (e.target===m) end(false); }; document.body.appendChild(m); m.querySelector('#ai-no').focus(); }); }
function pubAiWhat(){ return `<div class="help keep note"><p>Answers are written by Claude, an AI made by the company <b>Anthropic</b>. When you ask for one, the app sends Anthropic:</p>
  <p>• what you type, or the photo you pick<br>• parts of your save it needs: your name here, goals, habits, top 3, check-in, deadlines, plans, gigs, projects, workouts and spending totals<br>• if Apple Health is on, habits and goals it filled in</p>
  <p>Nothing is sent until you allow it, and everything else works without it. You can turn it off in Settings. <a href="${pubSite()}/privacy.html" target="_blank" rel="noopener">Privacy policy</a></p></div>`; }
function pubAiSet(on){ S.ai=on?{ok:1,at:new Date().toISOString()}:{ok:0,at:new Date().toISOString()}; commit({skipXp:true}); if (!on) toast('AI is off'); }

/* reminders: asked for when a deadline or a rest timer needs them, or from Settings. Never at launch. */
async function pubRemindOn(){ const r=window.native&&window.native.notif?await window.native.notif(true):''; if (r==='granted'){ try { localStorage.setItem('tega-remind','1'); } catch(e){} window.native.syncReminders(S); toast('Reminders are on'); gSheetClose(); } else toast(r?'Turn on notifications for this app in iPhone Settings':'This works in the iPhone app'); }
async function pubRemindAsk(){ if (!window.native||!window.native.notif) return; try { if (localStorage.getItem('tega-remind')) return; localStorage.setItem('tega-remind','1'); } catch(e){ return; } if (await window.native.notif(false)!=='prompt') return;
  gSheet(`<h2 class="g-sh-t">Want a reminder?</h2><p class="sub" style="font-size:14px;line-height:1.45">Get a note the day before a deadline and on the day, plus a morning start and the Sunday review.</p><button class="btn" style="width:100%;justify-content:center;margin-top:12px" onclick="pubRemindOn()">Remind me</button><button class="btn ghost" style="width:100%;justify-content:center;margin-top:8px" onclick="gSheetClose()">No thanks</button>`); }
// saving workouts to Apple Health and writing to the calendar are off until turned on
async function hwSet(on){ try { localStorage.setItem('tega-hw', on?'on':'off'); } catch(e){} render(); if (on&&window.native&&window.native.health) try { await window.native.health(1); } catch(e){} }
function aiCard(){ const on=pubAiOn(); return `<div class="card sec"><div class="hdr"><h2>AI</h2><span class="sub">${on?'on':'off'}</span></div><button class="check ${on?'on':''}" style="width:100%" onclick="${on?'pubAiSet(false)':'pubAiOk()'}"><div class="box">${on?'✓':''}</div><div class="txt">Let ${esc(pubGuide())} use AI (Claude, by Anthropic)</div></button></div>
  ${IS_APP()?`<div class="card sec"><div class="hdr"><h2>Reminders</h2></div><button class="btn ghost sm" onclick="pubRemindOn()">Turn on reminders ›</button></div>`:''}
  <div class="card sec"><div class="hdr"><h2>Privacy & help</h2></div><div class="row" style="gap:8px"><a class="btn ghost sm" href="${pubSite()}/privacy.html" target="_blank" rel="noopener">Privacy policy</a><a class="btn ghost sm" href="${pubSite()}/support.html" target="_blank" rel="noopener">Support</a></div></div>`; }
