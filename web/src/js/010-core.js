/* ===================== helpers ===================== */
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const pad = n => String(n).padStart(2,'0');
let CARD_START='2026-12-09', WEEKLY_START='2026-12-07'; const SEASON_CARDS='2026-Q4';   /* b348: boss hits become cards from this day; season bosses are fought from this season */
const dkey = d => `${d.getFullYear()}-${pad(d.getMonth()+1)}-${pad(d.getDate())}`;
const parseD = k => { const [y,m,d] = k.split('-').map(Number); return new Date(y, m-1, d); };
const addDays = (k,n) => { const d = parseD(k); d.setDate(d.getDate()+n); return dkey(d); };
let TODAY = dkey(new Date());
function isoWeek(k){ const d=parseD(k); const t=new Date(Date.UTC(d.getFullYear(),d.getMonth(),d.getDate())); const day=t.getUTCDay()||7; t.setUTCDate(t.getUTCDate()+4-day); const y0=new Date(Date.UTC(t.getUTCFullYear(),0,1)); return t.getUTCFullYear()+'-W'+pad(Math.ceil(((t-y0)/864e5+1)/7)); }
function weekMonday(w){ const [y,n]=w.split('-W').map(Number); const d=new Date(y,0,4); const day=d.getDay()||7; d.setDate(d.getDate()-day+1+(n-1)*7); return dkey(d); }
const weekDays = w => { const m=weekMonday(w); return [0,1,2,3,4,5,6].map(i=>addDays(m,i)); };
const weekShift = (w,n) => isoWeek(addDays(weekMonday(w),7*n));
const quarterOf = k => { const [y,m]=k.split('-').map(Number); return `${y}-Q${Math.floor((m-1)/3)+1}`; };
const qShift = (q,n) => { let [y,qq]=q.split('-Q').map(Number); qq+=n; while(qq>4){qq-=4;y++;} while(qq<1){qq+=4;y--;} return `${y}-Q${qq}`; };
const qRange = q => { const [y,qq]=q.split('-Q').map(Number); const s=new Date(y,(qq-1)*3,1), e=new Date(y,qq*3,0); return [dkey(s),dkey(e)]; };
let THIS_WEEK = isoWeek(TODAY), THIS_Q = quarterOf(TODAY), THIS_Y = TODAY.slice(0,4);
// A tab left open overnight must roll over to the new day (keys, streaks, deadlines all hang off TODAY)
function refreshToday(){
  const t = dkey(new Date()); if (t === TODAY) return false;
  const old = TODAY, oldW = THIS_WEEK;
  TODAY = t; THIS_WEEK = isoWeek(t); THIS_Q = quarterOf(t); THIS_Y = t.slice(0,4);
  if (typeof curDay !== 'undefined' && curDay === old) curDay = t;
  if (typeof curWeek !== 'undefined' && curWeek === oldW) curWeek = THIS_WEEK;
  return true;
}
document.addEventListener('visibilitychange', () => { if (!document.hidden && refreshToday()) render(); });
// Roll the day over BEFORE any tap/keypress handler runs, so a win or check-in logged just after midnight lands on the new day
for (const ev of ['pointerdown','keydown','touchstart']) document.addEventListener(ev, () => { if (refreshToday()) { const el=document.activeElement, id=el?.id, val=el?.value; render(); if (id && val) { const n=document.getElementById(id); if (n) n.value=val; } toast('New day — ' + niceLong(TODAY)); } }, {capture:true, passive:true});
const nice = k => parseD(k).toLocaleDateString('en-US',{month:'short',day:'numeric'});
const niceLong = k => parseD(k).toLocaleDateString('en-US',{weekday:'long',month:'long',day:'numeric'});
const money0 = n => (n<0?'−$':'$') + Math.round(Math.abs(n)).toLocaleString('en-US');
const uid = () => Math.random().toString(36).slice(2,9);
const clamp = (n,a,b) => Math.max(a,Math.min(b,n));
const daysBetween = (a,b) => Math.round((parseD(b)-parseD(a))/864e5);

/* ===================== static config ===================== */
const PUBLIC=false;   // b443: scripts/flavor.mjs turns this on for the App Store build and removes everything only the personal build uses
const TRACKS = [
  {key:'modeling',name:PUBLIC?'Gigs':'Modeling',icon:PUBLIC?'💼':'📸',color:'var(--modeling)'},
  {key:'grillz',name:PUBLIC?'Projects':'Datum Grillz',icon:PUBLIC?'🛠️':'🔥',color:'var(--grillz)'},
  {key:'content',name:'Content',icon:'📱',color:'var(--content)'},
  {key:'financial',name:'Financial',icon:'💰',color:'var(--financial)'},
  {key:'personal',name:'Personal',icon:'🧠',color:'var(--personal)'},
  {key:'relationships',name:'Relationships',icon:'🤝',color:'var(--relationships)'},
  {key:'fitness',name:'Fitness',icon:'💪',color:'var(--fitness)'},
  {key:'learning',name:'Learning',icon:'📚',color:'var(--learning)'},
  /* b317: the side hustle is no longer its own category — it lives in Learning as a Project (see hustleRetire) */
];
const T = Object.fromEntries(TRACKS.map(t=>[t.key,t])); T.cad={key:'cad',name:'CAD (archived)',icon:'⚙️',color:'var(--cad)'}; T.hustle={key:'hustle',name:'Learning',icon:'📚',color:'var(--learning)'};   // old items read as Learning
const tIcon = k => T[k]?.icon || '🎯';
const tColor = k => T[k]?.color || 'var(--accent)';

const LEVELS = ['Rookie','Grinder','Builder','Operator','Closer','Boss','Mogul','Icon','Legend','Apex'];
const XP = { checkin:15, top3:10, habit:5, dayBonus:15, win:10, init:15, review:50, kr:100, badge:150, milestone:200, questCombo:10 };
const QSIZE = { S:{name:'Small',xp:5,icon:'🗡️',hint:'under 30 min'}, M:{name:'Medium',xp:15,icon:'⚔️',hint:'an hour or two'}, B:{name:'Boss',xp:40,icon:'👹',hint:'a real fight · one at a time'} };

const DUES = estDues(THIS_Y, 3); /* b333: federal estimated-tax dates, generated (weekends + DC/MLK holidays roll forward) */
function estDues(y0, n){ const out=[], p=x=>String(x).padStart(2,'0'), iso=dt=>`${dt.getFullYear()}-${p(dt.getMonth()+1)}-${p(dt.getDate())}`;
  const hol=dt=>{ const y=dt.getFullYear(), m=dt.getMonth(), d=dt.getDate(), w=dt.getDay(); if (m===0 && w===1 && d>=15 && d<=21) return true; if (m===3){ const ew=new Date(y,3,16).getDay(), obs=ew===6?15:ew===0?17:16; if (d===obs) return true; } return false; };
  const due=(y,m,d)=>{ const dt=new Date(y,m,d); while (dt.getDay()===0||dt.getDay()===6||hol(dt)) dt.setDate(dt.getDate()+1); return iso(dt); };
  for (let y=+y0; y<+y0+n; y++) out.push([due(y,0,15),`Q4 ${y-1} est.`],[due(y,3,15),`${y-1} return + Q1 ${y}`],[due(y,5,15),`Q2 ${y}`],[due(y,8,15),`Q3 ${y}`]);
  return out; }
const DEADLINES = DEADLINES_SEED;   // b330: your own dates live in the private seed

/* ===================== seed state ===================== */
function seed(){   // b330: a new device's starting state (your vision, goals, money settings) lives in the private seed block
  const kr = (text,target,unit='',current=0) => ({id:uid(),text,target,current,unit});
  const obj = (track,title,krs) => ({id:uid(),track,title,krs});
  return SEED_INIT(kr,obj);
}

/* ===================== state + persistence ===================== */
const LS = 'okrquest-v2';
let S;
try { S = JSON.parse(localStorage.getItem(LS)) || null; } catch(e){ S = null; }
if (!S || S.v !== 2) { S = seed(); window._seeded = true; } // this device started blank: the cloud copy outranks it no matter what the clocks say
function cadArchive(st){ if (st.cadOff) return; st.cadOff=1; const A=((st.archive ||= {}).cad ||= {objectives:[], milestones:[], weekly:[], deadlines:[], quests:[]}), isC=x=>x&&x.track==='cad';
  for (const [q,Q] of Object.entries(st.quarters||{})){ if (!Q||!Q.objectives) continue; A.objectives.push(...Q.objectives.filter(isC).map(o=>({q,...o}))); Q.objectives=Q.objectives.filter(o=>!isC(o)); }
  if (st.vision&&st.vision.milestones){ A.milestones.push(...st.vision.milestones.filter(isC)); st.vision.milestones=st.vision.milestones.filter(m=>!isC(m)); }
  if (Array.isArray(st.weeklyTemplate)){ A.weekly.push(...st.weeklyTemplate.filter(isC)); st.weeklyTemplate=st.weeklyTemplate.filter(x=>!isC(x)); }
  if (Array.isArray(st.dl)){ const c=x=>/upwork|\bcad\b/i.test(x.text||'')||x.type==='cad'; A.deadlines.push(...st.dl.filter(c)); st.dl=st.dl.filter(x=>!c(x)); }
  if (Array.isArray(st.quests)){ A.quests.push(...st.quests.filter(q=>isC(q)&&!q.done)); st.quests=st.quests.filter(q=>!(isC(q)&&!q.done)); } }
/* b317: retire the side hustle as a category. Nothing is deleted: its log, ships and income stay in st.hustle (XP, badges and goal
   sources keep counting), it shows up in Learning as a Project, and everything tracked 'hustle' moves to the Learning track. */
function hustleRetire(st){ if (st.hustleOff) return; const lr=x=>{ if (x && x.track==='hustle') x.track='learning'; }, arr=v=>Array.isArray(v)?v:[];
  for (const Q of Object.values(st.quarters||{})) for (const o of arr(Q&&Q.objectives)) lr(o);
  for (const Y of Object.values(st.years||{})) for (const o of arr(Y&&Y.objectives)) lr(o);
  for (const m of arr(st.vision&&st.vision.milestones)) lr(m);
  for (const x of arr(st.weeklyTemplate)) lr(x);
  // some week fields are maps (inits = {id:true}); arr() only walks lists
  for (const W of Object.values(st.weeks||{})) for (const x of [...arr(W&&W.extra), ...arr(W&&W.inits)]) lr(x);
  for (const x of arr(st.quests)) lr(x); for (const x of arr(st.dl)) lr(x);
  for (const d of Object.values(st.days||{})) for (const t of arr(d&&d.top3)) lr(t);
  st.hustleOff=new Date().toISOString().slice(0,10); }
function migrate(st){ try { cadArchive(st); } catch(e){} try { hustleRetire(st); } catch(e){}
  try { if (st.rescueDone && !st.streakRescued){ st.shieldUsed ||= {}; for (const k of ['2026-10-18','2026-10-19']) if (!(st.days?.[k]&&(st.days[k].checkin))) st.shieldUsed[k]=1; st.streakRescued=1; } } catch(e){}
  if (!st.fresh && !st.habits.some(h=>h.id==='datum')) st.habits.splice(2,0,{id:'datum',name:'Bench session',icon:'◆'});
  const d = seed();
  st.money ||= d.money; st.money.s = {...d.money.s, ...(st.money.s||{})}; st.money.checks ||= []; st.money.taxPaid ||= [];
  st.rewards = {...d.rewards, ...(st.rewards||{})};
  st.quests ||= []; st.logs ||= []; seedDeadlines(st);
  if (!st.money.budget) st.money.budget = {txns:[], deductibles:[], pulled:''};
  if (!st.money.budget.seeded) seedBudget(st);
  try { if (!st.money.budget.goneFix){ const B=st.money.budget; for (const e of (st.holdTrash||[])) if (e.k==='txn' && e.x){ txnForget(e.x, st);
      const back=B.txns.filter(t=>t.id!==e.x.id && ((e.x.tid && t.tid===e.x.tid) || txnKey(t)===txnKey(e.x))); if (back.length){ const ids=new Set(back.map(t=>t.id)); B.txns=B.txns.filter(t=>!ids.has(t.id)); B.deductibles=(B.deductibles||[]).filter(d=>!ids.has(d.txn)); } }
    B.goneFix=1; } } catch(e){}   // b309: take back out what you deleted that the bank sync re-added
  if (!st.money.budget.seeded2) seedBudget2(st);
  if (!st.money.budget.seeded3) seedBudget3(st);
  if (!st.money.budget.reclass3) { st.money.budget.reclass2 = false; }
  if (!st.money.budget.reclass2) { for (const t of st.money.budget.txns){ if (!t.user) { t.cat = classifyTxn(t); if (t.cat==='deduct' && !st.money.budget.deductibles.some(x=>x.txn===t.id)) addDeductible(t, st); t.sc = spendCat(t); } } st.money.budget.reclass2 = true; st.money.budget.reclass3 = true; }
  for (const t of st.money.budget.txns) if (!t.sc) t.sc = spendCat(t);
  if (!st.datum) st.datum = seedDatum();
  st.datum.session ||= null; for (const p of st.datum.prototypes){ p.log ||= []; p.stageAt ||= {}; }
  if (!st.money.billsV){ Object.assign(st.money.s, SEED_ACCTS.bills||{}); st.money.billsV = 1;
    if (Array.isArray(st.dl)) for (const [d,text] of (SEED_ACCTS.dl||[])) if (!st.dl.some(x=>x.text===text)) st.dl.push({id:uid(), d, text, type:'money', done:''}); }
  st.money.billPaid ||= {};
  if (!st.tplCut){ st.tplOld=st.weeklyTemplate||[]; st.weeklyTemplate=[]; st.tplCut=isoWeek(TODAY); }
  if (!st.habitsV){ const off=['expense','read','morning']; st.habitsOff=(st.habits||[]).filter(h=>off.includes(h.id)); st.habits=(st.habits||[]).filter(h=>!off.includes(h.id)); for (const h of st.habits){ if(h.id==='content') h.name='Post'; if(h.id==='datum') h.name='Datum'; if(h.id==='guitar') h.name='Art / guitar'; } st.habitsV=1; }
  syncDatumDeductibles(st);
  st.weeks ||= {}; st.days ||= {}; st.wins ||= []; st.badges ||= {}; st.evo ||= {}; st.quarters ||= d.quarters; st.years ||= d.years; st.vision ||= d.vision;
  return st;
}
migrate(S);
function saveLocal(){ try { localStorage.setItem(LS, JSON.stringify(S)); } catch(e){} }

let dbRef = null, dbStatus = 'local', writeChain = Promise.resolve(), writeTimer = null, dbReady = false, dbPendingWrite = false;
// how much lived history a state holds — a near-empty state must never replace a rich one, whatever its timestamp says
function richness(st){ try { return Object.keys(st.days||{}).length + (st.wins||[]).filter(w=>!/from bank|auto-detected/.test(w.text||'')).length + (st.quests||[]).length + Object.keys(st.evo||{}).length + Object.keys(st.badges||{}).length + Object.keys(st.weeks||{}).length + (st.dbLook?1:0) + Object.keys(st.datum?.learnDone||{}).length + (st.datum?.prototypes||[]).reduce((a,p)=>a+(p.log||[]).length,0); } catch(e){ return 0; } }
function scheduleDbWrite(){
  if (!dbRef) return;
  if (!dbReady) { dbPendingWrite = true; return; } // never write before the first cloud read has settled
  clearTimeout(writeTimer);
  writeTimer = setTimeout(() => {
    const snapshot = JSON.parse(JSON.stringify(S));
    writeChain = writeChain.then(() => dbRef.set(snapshot)).then(() => { lastCloudSave = Date.now(); if (dbStatus === 'error') { dbStatus = 'cloud'; renderSync(); } }).catch(e => { dbStatus = 'error'; renderSync(); if (!window._saveErrShown) { window._saveErrShown = true; toast('Saved on this device, but cloud save failed: ' + String(e && e.message || e).slice(0,80)); } });
  }, 700);
}
/* b439 (App Store): private data — names, bills, cards, history — can come from your own account (okr/seed) instead of the build.
   Values are swapped in place, so every part of the app that already holds them sees the new ones. Regexes travel as {"$re":[source, flags]}. */
let seedFrom = typeof SEED_STUB!=='undefined' && SEED_STUB ? 'none' : 'build';
function seedTargets(){ return { ME:typeof ME!=='undefined'?ME:undefined, SEED_ACCTS:typeof SEED_ACCTS!=='undefined'?SEED_ACCTS:undefined, DEADLINES_SEED:typeof DEADLINES_SEED!=='undefined'?DEADLINES_SEED:undefined, OKR_SUGGEST:typeof OKR_SUGGEST!=='undefined'?OKR_SUGGEST:undefined, YEAR_SUGGEST:typeof YEAR_SUGGEST!=='undefined'?YEAR_SUGGEST:undefined, MALIAS:typeof MALIAS!=='undefined'?MALIAS:undefined, MODEL_SEED:typeof MODEL_SEED!=='undefined'?MODEL_SEED:undefined, MODEL_PAY:typeof MODEL_PAY!=='undefined'?MODEL_PAY:undefined, MODEL_AGENTS:typeof MODEL_AGENTS!=='undefined'?MODEL_AGENTS:undefined, MODEL_FIX:typeof MODEL_FIX!=='undefined'?MODEL_FIX:undefined, MODEL_STMT_ADD:typeof MODEL_STMT_ADD!=='undefined'?MODEL_STMT_ADD:undefined, TRAVEL_ADD:typeof TRAVEL_ADD!=='undefined'?TRAVEL_ADD:undefined, HIST_SEED:typeof HIST_SEED!=='undefined'?HIST_SEED:undefined, FID_SEED:typeof FID_SEED!=='undefined'?FID_SEED:undefined, SOCIAL_SEED:typeof SOCIAL_SEED!=='undefined'?SOCIAL_SEED:undefined, BILLS:typeof BILLS!=='undefined'?BILLS:undefined, SEED_BOFA:typeof SEED_BOFA!=='undefined'?SEED_BOFA:undefined, SEED_DISC:typeof SEED_DISC!=='undefined'?SEED_DISC:undefined, ONE_STMT:typeof ONE_STMT!=='undefined'?ONE_STMT:undefined, CARDS:typeof CARDS!=='undefined'?CARDS:undefined, BILL_ALERTS:typeof BILL_ALERTS!=='undefined'?BILL_ALERTS:undefined }; }
function seedRevive(v){ if (Array.isArray(v)) return v.map(seedRevive); if (v && typeof v==='object'){ if (Array.isArray(v.$re) && Object.keys(v).length===1){ try { return new RegExp(v.$re[0], v.$re[1]||''); } catch(e){ return /(?!)/; } } const o={}; for (const k in v) o[k]=seedRevive(v[k]); return o; } return v; }
function seedApply(doc){ if (!doc || typeof doc!=='object' || doc.v!==1 || !doc.data) return false; const T=seedTargets(); let n=0;
  for (const [k,raw] of Object.entries(doc.data)){ const cur=T[k]; if (cur===undefined) continue; const val=seedRevive(raw);
    if (Array.isArray(cur) && Array.isArray(val)){ cur.splice(0, cur.length, ...val); n++; }
    else if (cur && typeof cur==='object' && !Array.isArray(cur) && val && typeof val==='object' && !Array.isArray(val)){ for (const x of Object.keys(cur)) delete cur[x]; Object.assign(cur, val); n++; } }
  const me=doc.data.PXW_ME;   // b441: your own walking sprites — image data only, never code
  if (me && typeof me==='object' && !Array.isArray(me)) for (const [k,v] of Object.entries(me)) if (/^me_\w+$/.test(k) && v && typeof v.src==='string' && /^data:image\/(png|webp);base64,[A-Za-z0-9+/=]+$/.test(v.src)) { PXW[k]=v; n++; }
  if (n){ seedFrom='account'; if (!S.hadSeed){ S.hadSeed=1; S.updatedAt=Date.now(); saveLocal(); } } return n>0; }   // b440: remembered, so a lost copy warns you — new players never see it
try { const c=localStorage.getItem('tega-seed'); if (c) setTimeout(()=>{ if (seedApply(thaw(JSON.parse(c)))) { _mVer++; try { if (document.getElementById('view')) render(); } catch(e){} } },0); } catch(e){}
async function initDb(){
  try {
    const db = await claude.use('db'); dbHandle = db;
    if (!db) { dbStatus = 'local'; renderSync(); return; }
    dbRef = db.doc('okr/state');
    const loadedAt = S.updatedAt || 0; // what this device had BEFORE the fetch — edits made while waiting must not outrank newer cloud data
    const snap = await dbRef.get();
    let pushLocal = false;
    if (snap.exists) {
      const r = thaw(snap.data()), rl = richness(S), rr = richness(r);
      const cloudNewer = (r.updatedAt||0) > loadedAt, dl=Object.keys(S.days||{}).length, dc=Object.keys(r.days||{}).length;
      const cloudHollow = (rr === 0 && rl >= 3 && dc < 2) || (!window._seeded && dl >= 5 && dc < dl - 1);        // cloud has nothing a person did, or fewer lived days than this device → this device wins
      const localHollow = window._seeded || (rl === 0 && rr > 0) || dc > dl + 1;   // this device started blank, or the cloud simply holds more lived days → cloud wins, whatever the timestamps say
      if (localHollow && dc>=2 && (window._seeded || dc > dl + 1)) setTimeout(()=>toast(`☁️ Restored ${dc} days of history from the cloud`),800);
      if (localHollow || (cloudNewer && !cloudHollow)) { const edited = (S.updatedAt||0) > loadedAt; const keepSx = edited ? S.datum?.session : null; S = migrate(r); if (keepSx && !S.datum?.session && ensureDatum().prototypes.some(p=>p.id===keepSx.pid)) { ensureDatum().session = keepSx; S.updatedAt = Date.now(); dbPendingWrite = true; } lastProg = snapshotProgress(); lastGame=gameBase(true); saveLocal(); render(); if (edited && !keepSx) toast('Synced your data from the cloud — redo your last tap'); }
      else if (cloudHollow || ((r.updatedAt||0) < (S.updatedAt||0) && dl >= dc - 1)) { pushLocal = true; if (cloudHollow) toast('Kept this phone\'s history over a thinner cloud copy'); }
    } else if (S.updatedAt && !window._seeded) pushLocal = true;   // a brand-new blank device never writes first
    dbReady = true; window._seeded = false;
    try { prefsRef = db.doc('okr/prefs'); const ps = await prefsRef.get(); if (ps.exists){ const pr = thaw(ps.data()); let changed=false; if (!S.dbLook && pr.dbLook){ S.dbLook = pr.dbLook; changed=true; } if (!Object.keys(S.evo||{}).length && pr.evo && Object.keys(pr.evo).length){ S.evo = pr.evo; changed=true; } if (changed){ saveLocal(); render(); toast('Restored your character from backup'); pushLocal = true; } } } catch(e){}
    try { const sd = await db.doc('okr/seed').get(); if (sd.exists && seedApply(thaw(sd.data()))) { try { localStorage.setItem('tega-seed', JSON.stringify(sd.data())); } catch(e){} _mVer++; } } catch(e){}   // b439: your private data, from your account
    if (pushLocal) { S.updatedAt = Math.max(S.updatedAt||0, Date.now()); saveLocal(); await dbRef.set(JSON.parse(JSON.stringify(S))); }
    else if (dbPendingWrite) { dbPendingWrite = false; scheduleDbWrite(); }
    dbStatus = 'cloud'; renderSync(); autoSnap(db);
    watchInbox(db);
    dbRef.onSnapshot(s => {
      if (!s.exists || s.metadata.hasPendingWrites) return;
      const r = thaw(s.data());
      if ((r.updatedAt||0) > (S.updatedAt||0)) {
        if ((richness(r) === 0 && richness(S) >= 3) || (Object.keys(S.days||{}).length >= 5 && Object.keys(r.days||{}).length < Object.keys(S.days||{}).length - 1)) { S.updatedAt = Date.now(); saveLocal(); scheduleDbWrite(); return; } // a blank or thinner copy from another device never wins
        S = migrate(r); _mVer++; try { deriveAll(); } catch(e){} lastProg = snapshotProgress(); lastGame=gameBase(true); saveLocal(); render(); toast('Synced from another device');
      }
    }, e => { dbStatus = 'error'; renderSync(); });
  } catch(e) { dbStatus = 'local'; renderSync(); }
}
/* deposits written by the Bank Deposit Monitor land in inbox/<id>; the page applies each one once */
let pendingToast = null;
function watchInbox(db){
  db.collection('inbox').onSnapshot(snap => {
    let changed = false;
    S.money.applied ||= {};
    for (const doc of snap.docs) {
      const dep = thaw(doc.data()||null); if (!dep || dep.applied) continue;
      if (!S.money.applied[doc.id]) { applyDeposit(doc.id, dep); S.money.applied[doc.id] = TODAY; changed = true; }
      db.doc('inbox/' + doc.id).update({applied:true}).catch(()=>{});
    }
    if (changed) { commit(); if (pendingToast) { toast(pendingToast); confetti(); pendingToast = null; } }
  }, e => {});
}
function applyDeposit(id, dep){ sprPlay('money');
  const amt = Math.abs(+dep.amt || 0), d = /^\d{4}-\d{2}-\d{2}$/.test(dep.d||'') ? dep.d : TODAY;
  if (!amt) return;
  // already marked by hand (same amount, landed within a few days)? then this deposit is accounted for
  if (S.money.checks.some(c => c.got && Math.abs(c.amt - amt) < 1 && Math.abs(daysBetween(c.gotOn || c.d, d)) <= 5)) return;
  let best = null, bestScore = 1e9;
  for (const c of S.money.checks) { if (c.got) continue; const dd = Math.abs(daysBetween(c.d, d)); if (dd > 25) continue; const score = dd + Math.abs(c.amt - amt)/100; if (score < bestScore) { best = c; bestScore = score; } }
  if (best) { best.got = true; best.gotOn = d; best.d = d; best.amt = amt; best.note = (best.note||'') + ' · auto-detected'; }
  else S.money.checks.push({id:uid(), d, amt, note:(dep.desc||'deposit') + ' · auto-detected', got:true, gotOn:d});
  const q = S.quarters[quarterOf(d)]; const kr = q?.objectives.find(o=>o.track==='modeling')?.krs.find(k=>/checks received/i.test(k.text)&&!k.src); if (kr) kr.current++;
  S.wins.push({id:uid(), d, text:`💵 ${money0(amt)} landed from ${ME.ag} — move ${money0(amt*S.money.s.taxRate)} to Tax Buffer`});
  pendingToast = `💵 ${money0(amt)} landed. Move ${money0(amt*S.money.s.taxRate)} to Tax Buffer today.`;
}
let lastProg = null; // progress as of the last commit/load — the baseline celebrateDiff compares against
// every derived link between sections, in one place: runs on every change and when another device's copy arrives
function deriveAll(){
  try { if (S.money?.s && S.money.s.sepFrom===undefined) S.money.s.sepFrom='2026-11-03'; } catch(e){}
  try { syncDatumDeductibles(S); } catch(e){}
  try { syncAgencyDeductibles(S); } catch(e){}
  try { syncTestDeductibles(S); } catch(e){}
  try { rollYear(); } catch(e){}
  try { wk7Migrate(); } catch(e){ console.warn('wk7',e); }
  try { runAutos(); } catch(e){ console.warn('autos',e); }
  try { twinSync(); } catch(e){ console.warn('twins',e); }
  /* b343: before XP and goals are counted, so a night out from the bank and a fixed goal count in the same pass */
  try { if (typeof _dbSettled!=='undefined' && _dbSettled) goalSense(); } catch(e){ console.warn('goal sense',e); }
  try { if (typeof _dbSettled!=='undefined' && _dbSettled) socAuto(); } catch(e){ console.warn('circle auto',e); }
  try { syncLogKRs(); } catch(e){}
  try { syncDataKRs(); } catch(e){}
  try { rpgSync(); } catch(e){}
  try { cstTaskSync(); } catch(e){}
  try { syncChecksFromStmt(); } catch(e){}
  try { syncYearKRs(); } catch(e){}
  try { if (typeof _dbSettled!=='undefined' && _dbSettled && S.quarters?.[THIS_Q]) hustleSeed(); } catch(e){}
  try { if (typeof _dbSettled!=='undefined' && _dbSettled && S.vision && !S.fiSeeded){ S.fiSeeded=TODAY; fiMilestones(); } } catch(e){}
  try { wkAutoLink(); wkAutoLink2(); syncSrcKRs(); syncWeekGoals(); } catch(e){ console.warn('goals sync',e); }
  try { recordBuckets(); } catch(e){}
  try { recordMem(); recordSeason(); } catch(e){}
  try { sbossSync(); } catch(e){}
  _mVer++;   // b298: deriveAll changes data, so numbers cached while it ran start fresh
}
// the season boss falls once 70% of the season's key results are hit — checked after every goal sync, recorded for good
function sbossSync(){ if (!richness(S)) return; const R=R_(); for (const q of seasonsSeen()){ if (q>=SEASON_CARDS) continue; const SB=seasonBoss(q); if (SB.hp>0 && SB.hits>=SB.need){ R.sboss ||= {}; if (!R.sboss[q]){ R.sboss[q]=TODAY; setTimeout(()=>{ confetti(); toast(`💀 ${SB.n} defeated — season trophy + 300 XP`); },500); } chestGive('sb:'+q, `${SB.n} defeated`, 3); } } }
function commit(opts={}){
  _mVer++; try { undoCapture(opts); } catch(e){}
  deriveAll();
  try { tSeasonCheck(); } catch(e){ console.warn('season',e); }
  try { window.native?.syncReminders?.(S); } catch(e){}
  const before = opts.skipXp ? null : (lastProg || snapshotProgress());
  if (!before) evalBadges();
  if (before) celebrateDiff(before);
  try { const g1=gameSnap(); if (lastGame) hitDiff(lastGame, g1); lastGame=g1; R_().snap=g1; } catch(e){ console.warn('hits',e); }
  S.updatedAt = Date.now();
  saveLocal(); scheduleDbWrite(); try { phoneSync(); } catch(e){}
  lastProg = snapshotProgress();
  render();
  try { gSheetRefresh(); } catch(e){}
}

