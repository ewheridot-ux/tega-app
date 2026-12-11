/* ---------- MONEY ---------- */
/* ===================== BUDGET + DEDUCTIBLES ===================== */
// Bank of America checking, pulled through the finance connector on 2026-10-02 (visible window: Sep 12 → Oct 2)
function seedBudget(st){
  const BOFA_SEED = SEED_BOFA;
  importTxns(BOFA_SEED.map(([d,desc,amt])=>({d,desc,amt,acct:'BofA'})), st, true); st.money.budget.seeded = true; st.money.budget.pulled = '2026-10-02';
}
function seedBudget3(st){
  // Full connector history (Apr 5 → Sep 11, 2026) for Bank of America + Discover, pulled 2026-10-02 after the Organize upgrade
  importTxns(HIST_SEED.BofA.map(([d,desc,amt])=>({d,desc,amt,acct:'BofA'})), st, true);
  importTxns(HIST_SEED.Discover.map(([d,desc,amt])=>({d,desc,amt,acct:'Discover'})), st, true);
  // agency checks that already landed → mark as received so the KR / flex math sees them
  for (const t of st.money.budget.txns){ if (t.cat!=='income' || !ME.payRe.test(t.desc)) continue;
    const have = st.money.checks.some(c => Math.abs(c.amt - t.amt) < 1 && Math.abs(daysBetween(c.d, t.d)) <= 7);
    if (!have) st.money.checks.push({id:uid(), d:t.d, amt:t.amt, note:ME.payer+' · from bank', got:true, gotOn:t.d}); }
  st.money.checks.sort((a,b)=>a.d.localeCompare(b.d));
  if (!st.money.s.rothYtd) st.money.s.rothYtd = SEED_ACCTS.roth||0;
  st.money.budget.start ||= '2026-09-01'; // flex accounting starts with the plan; older months stay visible in "Where it went"
  st.money.budget.accounts = SEED_ACCTS.a1.map(a=>({...a}));
  st.money.budget.seeded3 = true; st.money.budget.pulled = '2026-10-02';
}
function seedBudget2(st){
  // Discover it Card, pulled 2026-10-02 (posted only; visible window Sep 12 → Oct 2 — 121 older rows back to Apr 5 are behind the connector's plan limit)
  const DISC = SEED_DISC;
  importTxns(DISC.map(([d,desc,amt])=>({d,desc,amt,acct:'Discover'})), st, true);
  st.money.budget.seeded2 = true; st.money.budget.pulled = '2026-10-02';
  st.money.budget.accounts = SEED_ACCTS.a2.map(a=>({...a}));
}
const SCATS = {food:'Food & drink', groc:'Groceries', ride:'Rides & transit', shop:'Shopping', fun:'Going out & events', bills:'Rent, bills & fees', subs:'Subscriptions', health:'Health & pharmacy', care:'Personal care', cash:'ATM & cash', car:'Car & parking', pets:'Pets', travel:'Travel & lodging', work:'Work travel (deductible)', people:'Friends & P2P', other:'Other'};
function spendCat(t){
  const d = t.desc.toUpperCase();
  if (t.cat==='deduct') return 'work';
  if (/UBER\s*\*?\s*EATS|DOORDASH|GRUBHUB|SEAMLESS|POSTMATES/.test(d)) return 'food';
  if (/UBER|LYFT|MTA\*|NYCT|OMNY|NJT|PATH |LIRR|AMTRAK|CITIBIK|DIVVY|CTA|VENTRA|METRA|TAXI|CAB/.test(d)) return 'ride';
  if (/HOTEL|MOTEL|\bINN\b|AIRBNB|HOSTEL|MARRIOTT|HILTON|HYATT|MOXY|AIR CAN|AIRLINE|UNITED|DELTA|SPIRIT|FRONTIER|JETBLUE|SOUTHWEST|AMERICAN AIR|EXPEDIA|BOOKING/.test(d)) return 'travel';
  if (/ATM|WITHDRWL|WITHDRAWAL|CASH APP\*CASH|CASH OUT/.test(d)) return 'cash';
  if (/ZELLE|VENMO|CASH APP|PAYPAL \*|APPLE CASH/.test(d)) return 'people';
  if (/COMED|AT&T|ATT |XFINITY|COMCAST|SPECTRUM|VERIZON|T-MOBILE|PEOPLES GAS|NICOR|WATER|INSURANCE|INS PREM|GEICO|PROGRESSIVE|PROG UNIVERSAL|STATE FARM|RENT|APARTMENT|PROPERTY|MASTERCARE|LATE FEE|INTEREST CHARGE|TURBOTAX|IRS |TAX PYMT/.test(d)) return 'bills';
  if (/PNC LENDING|AUTO|LOAN|SHELL|BP |BP#|EXXON|MOBIL|CITGO|SPEEDWAY|MARATHON|CAR WASH|PARKING|CHIPAY|TOLL|IPASS|SKYWAY|CONCESSION|JIFFY|AUTOZONE|ZIPCAR|SECRETARY OF ST|VILLAGE OF OAK PA|PARK CHICAGO/.test(d)) return 'car';
  if (/STUBHUB|FANDANGO|TICKETMASTER|TCKTWEB|AXS|EVENTBRITE|PINSTRIPES|BOWL|ARCADE|CINEMA|AMC |THEATRE|THEATER|LOUNGE|NIGHT CLUB|NIGHTCLUB|CLUB |BAR\b|TAVERN|PUB\b|BREW|WHISTLER|SWAY|TRIUMPH/.test(d)) return 'fun';
  if (/NAIL|SALON|BARBER|AESTH|SPA\b|WAX|LASH|BRAID|HAIR|SKIN|SEPHORA|ULTA/.test(d)) return 'care';
  if (/PETCO|PETSMART|CHEWY|VET|JUNGLE KINGDOM|URBAN JUNGLE/.test(d)) return 'pets';
  if (/SPOTIFY|NETFLIX|HULU|APPLE\.COM|APPLE BILL|ICLOUD|YOUTUBE|DISNEY|MAX |PRIME VIDEO|AMAZON PRIME|ADOBE|CHATGPT|OPENAI|CLAUDE|ANTHROPIC|RECURRING|GYM|PLANET FIT|XSPORT|LA FITNESS|EQUINOX|VITAL CARE/.test(d)) return 'subs';
  if (/DUANE READE|WALGREENS|CVS|RITE AID|PHARMACY|DENTAL|CLINIC|DOCTOR|MEDICAL|URGENT/.test(d)) return 'health';
  if (/MARKET|GROCER|WHOLE FOODS|TRADER JOE|ALDI|JEWEL|MARIANO|KROGER|SAFEWAY|WEGMANS|KEY FOOD|C-TOWN|DELI|BODEGA|NATURAL MARKET|OXXO|7-ELEVEN|7 ELEVEN|INSTACART|PETE'S FRESH|H MART|HMART|COSTCO|SAM'S CLUB/.test(d)) return 'groc';
  if (/PIZZA|RESTAURANT|CAFE|COFFEE|STARBUCKS|DUNKIN|CHIPOTLE|MCDONALD|WENDY|CHICK-FIL|TACO|BURGER|SUSHI|RAMEN|TST\*|TST \*|SQ \*|UEP\*|KITCHEN|GRILL|DINER|BAKERY|FOOD|EATS|JUICE|SMOOTHIE|CHOPCHEESE|BBQ|HOT POT|HOTPOT|SHABU|STEAK|STK |BENIHANA|CATTLE|MOMOTARO|RANALLI|TULUM|QIAO|KURA|SMOKEHAUS|TACOMBI|WINGS|NOODLE|PHO |THAI|CHICKEN|DONUT|CREAM|BOBA|TEA |HUDSONNEWS|VENDING|CONCS|CONCESSIO|STADIUM/.test(d)) return 'food';
  if (/AMAZON|AMZN|TARGET|WALMART|CHAMPS|FOOT LOCKER|NIKE|ADIDAS|ZARA|H&M|UNIQLO|GU SOHO|URBAN OUTFITTERS|GAP |VINTAGE|THRIFT|SHEIN|TEMU|EBAY|ETSY|BEST ?BUY|APPLE STORE|DISCOUNT STO|DOLLAR|GIFTS|FRIENDS NYC|JD \d|STUDIO ARHOJ|TROMPERIA|LEGO|FANATICS|STOCKX|POP MART|HOMEDEPOT|HOME DEPOT|LOWES|BOOKSHOP|OUTFIT|SUPPLY|ANSON/.test(d)) return 'shop';
  return 'other';
}
function setTxnScat(id, sc){ const t=S.money.budget.txns.find(t=>t.id===id); if(!t) return; t.user=true; t.sc = sc; commit({skipXp:true}); }
let bMonth = null; // null = current month
function bMonthShift(n){ const m = bMonth || TODAY.slice(0,7); const [y,mo] = m.split('-').map(Number); const d = new Date(y, mo-1+n, 1); bMonth = dkey(d).slice(0,7); render(); }
function spendingBreakdown(month){
  const B = S.money.budget;
  const tx = B.txns.filter(t => t.amt < 0 && t.cat!=='transfer' && t.cat!=='ignore' && t.cat!=='income' && t.cat!=='fixed' && t.cat!=='deduct' && (month==='all' || t.d.startsWith(month)));
  const by = {}; for (const t of tx){ const k = t.sc || spendCat(t); by[k] = (by[k]||0) + Math.abs(t.amt); }
  const rows = Object.entries(by).sort((a,b)=>b[1]-a[1]); const total = rows.reduce((a,[,v])=>a+v,0);
  // donut shows the top 5 + Other; the list shows everything
  const top = rows.slice(0,5); const rest = rows.slice(5).reduce((a,[,v])=>a+v,0); const segs = rest>0 ? [...top, ['_rest', rest]] : top;
  const R = 56, C = 2*Math.PI*R; let off = 0;
  const arcs = segs.map(([k,v],i)=>{ const len = v/total*C, gap = segs.length>1 ? 2 : 0; const a = `<circle cx="75" cy="75" r="${R}" fill="none" stroke="var(--s${i+1})" stroke-width="18" stroke-dasharray="${Math.max(0,len-gap)} ${C-Math.max(0,len-gap)}" stroke-dashoffset="${-off}" transform="rotate(-90 75 75)" class="arc" data-k="${k}"><title>${esc(k==='_rest'?'Everything else':SCATS[k]||k)} · ${money0(v)} · ${Math.round(v/total*100)}%</title></circle>`; off += len; return a; }).join('');
  const colorOf = k => { const i = segs.findIndex(([kk])=>kk===k); return i>=0 ? `var(--s${i+1})` : 'var(--s6)'; };
  return {tx, rows, total, arcs, colorOf, segs};
}
const BCATS = {income:'Income', flex:'Spending money', fixed:'Fixed / bills', transfer:'Transfer / card pmt', deduct:'Deductible', ignore:'Ignore'};
const DCATS = {agency:'🧾 Agency fees · taken from checks', airport:'🛫 Ride home → ORD', nyride:'🚕 NYC ride → LGA / hotel', eats:'🍜 Uber Eats (NY)', transit:'🚇 NY transit fare', lodging:'🏨 NY hotel / motel', ride:'🚗 Uber / Lyft (other)', datum:'◆ Datum — tools & supplies', test:'📸 Test shoots · photographer', other:'📎 Other'};
const DCAT_BIZ = {agency:'Modeling', airport:'Modeling', nyride:'Modeling', eats:'Modeling', transit:'Modeling', lodging:'Modeling', ride:'Modeling', datum:'Datum', test:'Modeling', other:'Other'};
function classifyTxn(t){
  const d = t.desc.toUpperCase(), a = t.amt;
  if (a > 0) return /REFUND|REBATE|TRANSFER|VENMO|ZELLE FROM|PAYMENT|THANK YOU|AUTOPAY|OVERDRAFT PROTECTION|STATEMENT CREDIT|CASHBACK|CASH BACK/.test(d) ? 'transfer' : 'income';
  if (/E-PAYMENT|MOBILE PMT|MOBILE PAYMENT|CARD PAYMENT|ONLINE BANKING TRANSFER|TRANSFER TO|CAPITAL ONE DES:TRANSFER|VENMO|PAYPAL|AUTOPAY|PAYMENT THANK YOU|INTERNET PAYMENT|AMERICAN EXPRESS DES:ACH|CREDIT FIRST NA|CFNA PYM|OVERDRAFT PROTECTION/.test(d) && !/UBER|LYFT/.test(d)) return 'transfer';
  if (/COMED|AT&T|ATT |PNC LENDING|LOAN|RENT|INSURANCE|INS PREM|GEICO|PROGRESSIVE|PROG UNIVERSAL|PEOPLES GAS|NICOR|XFINITY|COMCAST|SPECTRUM|SPOTIFY|NETFLIX|PETCO VITAL|MASTERCARE|LATE FEE|INTEREST CHARGE/.test(d)) return 'fixed';
  if (deductKind(t)) return 'deduct';
  return 'flex';
}
function deductKind(t){
  const d = t.desc.toUpperCase();
  if (/OTTO FREI|RIO GRANDE|DN DENTAL|DENTAL SUPPLY|DENTAL SUP|DREMEL|STULLER|GESSWEIN|PEPETOOLS|PEPE TOOLS|KINGSLEY|GRS TOOLS|COOKSONGOLD|JEWELRY SUPPLY|JEWELERS SUPPLY|CASTING HOUSE|CASTING CO|CONTENTI|ANSON SUPPLY/.test(d)) return 'datum';
  if (/UBER\s*\*?\s*EATS|UBEREATS|UBER EATS/.test(d)) return 'eats';
  if (/UBER|LYFT/.test(d)) return /AIRPORT/.test(d) ? 'nyride' : 'ride';
  if (/MTA\*|NYCT|OMNY|NJT|NJ TRANSIT|PATH |LIRR|METRO-?NORTH|AMTRAK|CITIBIK|AIRTRAIN/.test(d)) return 'transit';
  if (/HOTEL|MOTEL|\bINN\b|MARRIOTT|HILTON|HYATT|AIRBNB|HOSTEL|SONDER|MOXY|POD \d|SHERATON|WESTIN|HAMPTON|HOLIDAY INN|BEST WESTERN|MOTEL 6|SUPER 8|CITIZENM|FREEHAND/.test(d)) return 'lodging';
  return null;
}
function txnKey(t){ return `${t.d}|${Math.round(t.amt*100)}|${t.desc.slice(0,24).toUpperCase().replace(/\s+/g," ")}`; }
function importTxns(list, st=S, silent=false){
  const B = st.money.budget; const have = new Set(B.txns.map(txnKey)), G = B.gone; let added=0, ded=0;
  for (const raw of list){
    const t = {id:uid(), d:raw.d, desc:raw.desc.trim(), amt:+raw.amt, acct:raw.acct||'BofA'}; if (!t.d || isNaN(t.amt) || !t.desc) continue;
    const k = txnKey(t); if (have.has(k) || (G && G['k:'+k])) continue; have.add(k);
    t.cat = raw.cat || classifyTxn(t); t.sc = spendCat(t); B.txns.push(t); added++;
    if (t.cat==='deduct'){ addDeductible(t, st); ded++; }
  }
  B.txns.sort((a,b)=>b.d.localeCompare(a.d));
  if (!silent) toast(`Imported ${added} transaction${added===1?'':'s'}${ded?` · ${ded} deductible candidate${ded===1?'':'s'}`:''}`);
  return added;
}
// Datum expense tracker → deductibles ledger (purchased items only; keeps amounts in sync; skips bank rows that are the same purchase)
function syncDatumDeductibles(st=S){
  const D = st.datum; if (!D || !st.money?.budget) return; const B = st.money.budget;
  const live = new Set();
  for (const e of D.expenses){ if (e.status!=='purchased' || !(+e.actual>0)) continue; const key='datum:'+e.id; live.add(key);
    let row = B.deductibles.find(x=>x.txn===key);
    if (!row){ row = {id:uid(), txn:key, d:e.date||TODAY, desc:e.name, amt:+e.actual, acct:e.vendor||'—', cat:'datum', ok:true, note:e.bucket||''}; B.deductibles.push(row); }
    else { row.d = e.date||row.d; row.desc = e.name; row.amt = +e.actual; row.acct = e.vendor||row.acct; }
  }
  B.deductibles = B.deductibles.filter(x => !(typeof x.txn==='string' && x.txn.startsWith('datum:')) || live.has(x.txn));
  // a bank row that matches a tracker purchase (same amount, within a week) is the same money — drop the bank duplicate
  B.deductibles = B.deductibles.filter(x => { if (x.cat!=='datum' || !x.txn || String(x.txn).startsWith('datum:')) return true;
    if (D.expenses.some(e=>e.txn && e.txn===x.txn)) return false;
    return !D.expenses.some(e => { if (e.status!=='purchased' || !e.date || Math.abs(daysBetween(e.date, x.d))>10) return false;
      if (Math.abs((+e.actual||0)-x.amt)<1) return true;                                   // same amount
      const v = (e.vendor||'').split(/[\s\/]+/)[0]; return v.length>=3 && x.desc.toUpperCase().includes(v.toUpperCase()); }); // same vendor, same week → the tracker row already has it
  });
}

// b289: fees and chargebacks the agency takes out before it pays you (airfare, marketing fees, comp cards) — every statement, old and new, feeds the write-offs.
// Your income here is what actually landed, so these are already left out of what you're taxed on in the app; they're listed because the agency's 1099 can include them.
function syncAgencyDeductibles(st=S){ const B=st.money?.budget; if (!B) return; const M=st.model||{}, all=[typeof ONE_STMT!=='undefined'?ONE_STMT:null, ...(M.stmts||[])].filter(Boolean), live=new Set();
  for (const x of all) for (const c of x.chg||[]){ const amt=Math.abs(+c.amt||0); if (!c.d||amt<0.5) continue; const key='one:'+c.d+'|'+Math.round(amt*100)+'|'+String(c.desc||'').slice(0,24).toUpperCase(); if (live.has(key)) continue; live.add(key);
    let row=B.deductibles.find(r=>r.txn===key); if (!row) B.deductibles.push({id:uid(), txn:key, d:c.d, desc:String(c.desc||'Agency fee').slice(0,80), amt, acct:(ME.ag+" · out of a check"), cat:'agency', ok:true, netted:true, note:''}); else { row.amt=amt; row.netted=true; } }
  B.deductibles=B.deductibles.filter(r=>!(typeof r.txn==='string'&&r.txn.startsWith('one:'))||live.has(r.txn)); }
/* b333: a test shoot's price is what you pay the photographer → a Modeling write-off, kept in sync with the booking (edit, cancel, delete) */
function mMoney(v){ const t=String(v||'').replace(/,/g,''), m=t.match(/(\d+(?:\.\d+)?)\s*(k)?/i); if (!m) return 0; return Math.round((+m[1])*(m[2]?1000:1)*100)/100; }
function mTestCost(e){ if (!e || e.t!=='test') return 0; const n=mMoney(e.cost!=null&&e.cost!==''?e.cost:e.r); return n>0&&n<50000?n:0; }
const TEST_DEAD=['cancelled','declined','released'];
function syncTestDeductibles(st=S){ const B=st.money?.budget; if (!B) return; let E=[]; try { E=mAll(); } catch(e){ return; } const live=new Set();
  for (const e of E){ const amt=mTestCost(e); if (!amt || TEST_DEAD.includes(e.s) || !e.start || e.start>TODAY) continue; const key='test:'+e.id, desc='Test shoot · '+(e.c||'photographer'); live.add(key);
    const row=B.deductibles.find(r=>r.txn===key); if (!row) B.deductibles.push({id:uid(), txn:key, d:e.start, desc, amt, acct:'Paid to photographer', cat:'test', ok:true, note:e.p||''}); else Object.assign(row,{d:e.start, desc, amt, cat:'test'}); }
  B.deductibles=B.deductibles.filter(r=>!(typeof r.txn==='string'&&r.txn.startsWith('test:'))||live.has(r.txn));
  const T=B.deductibles.filter(r=>r.cat==='test'&&String(r.txn).startsWith('test:'));
  B.deductibles=B.deductibles.filter(r=>{ if (String(r.txn||'').startsWith('test:')||r.cat==='datum'||r.cat==='agency') return true; return !T.some(t=>Math.abs(t.amt-(+r.amt||0))<1 && Math.abs(daysBetween(t.d,r.d||t.d))<=10 && /VENMO|ZELLE|PAYPAL|CASH ?APP|SQUARE|PHOTO/i.test(r.desc||'')); }); }
function addDeductible(t, st=S){
  const B = st.money.budget; if (B.deductibles.some(x=>x.txn===t.id)) return;
  const kind = deductKind(t) || 'other';
  B.deductibles.push({id:uid(), txn:t.id, d:t.d, desc:t.desc, amt:Math.abs(t.amt), acct:t.acct, cat:kind, ok:false, note:''});
}
// CSV paste: Bank of America, Capital One, Discover exports (header row auto-detected)
function parseCSV(text){
  const rows=[]; let row=[], cell='', q=false;
  for (let i=0;i<text.length;i++){ const c=text[i];
    if (q){ if (c==='"'){ if (text[i+1]==='"'){ cell+='"'; i++; } else q=false; } else cell+=c; }
    else if (c==='"') q=true; else if (c===','){ row.push(cell); cell=''; } else if (c==='\n'||c==='\r'){ if (c==='\r'&&text[i+1]==='\n') i++; row.push(cell); rows.push(row); row=[]; cell=''; } else cell+=c; }
  if (cell||row.length){ row.push(cell); rows.push(row); }
  return rows.filter(r=>r.some(x=>x.trim()));
}
const toISO = v => { const m = v.trim().match(/^(\d{1,2})\/(\d{1,2})\/(\d{4})$/); if (m) return `${m[3]}-${pad(m[1])}-${pad(m[2])}`; const m2=v.trim().match(/^(\d{4})-(\d{2})-(\d{2})/); return m2 ? m2[0] : ''; };
const num = v => { const n = parseFloat(String(v).replace(/[$,\s]/g,'').replace(/^\((.*)\)$/,'-$1')); return isNaN(n)?NaN:n; };
function csvToTxns(text, acctHint){
  const rows = parseCSV(text); const hi = rows.findIndex(r=>r.some(c=>/date/i.test(c)) && r.some(c=>/desc/i.test(c))); if (hi<0) return {err:'No header row with Date + Description found'};
  const H = rows[hi].map(c=>c.trim().toLowerCase()); const col = re => H.findIndex(h=>re.test(h));
  const iDate = col(/^(trans\.? ?date|transaction date|date|posted date|post date)$/), iDesc = col(/desc/), iAmt = col(/^amount$/), iDeb = col(/^debit$/), iCred = col(/^credit$/);
  let acct = acctHint; if (!acct) acct = iDeb>=0 && iCred>=0 ? 'Capital One Savor' : /trans\. date/.test(H.join(',')) ? 'Discover' : 'BofA';
  const discover = acct==='Discover';
  const out=[];
  for (const r of rows.slice(hi+1)){ const d=toISO(r[iDate]||''); if(!d) continue; let amt;
    if (iDeb>=0 || iCred>=0){ const de=num(r[iDeb]||''), cr=num(r[iCred]||''); amt = !isNaN(de)&&de ? -Math.abs(de) : !isNaN(cr) ? Math.abs(cr) : NaN; }
    else { amt = num(r[iAmt]||''); if (discover && !isNaN(amt)) amt = -amt; }
    if (isNaN(amt)) continue; out.push({d, desc:(r[iDesc]||'').trim(), amt, acct}); }
  return {txns:out, acct};
}
function importCsv(){ const ta=document.getElementById('csvBox'); const acct=document.getElementById('csvAcct').value; const r=csvToTxns(ta.value, acct||null); if (r.err){ toast(r.err); return; } if(!r.txns.length){ toast('No transactions found in that paste'); return; } importTxns(r.txns); commit({skipXp:true}); }
function addTxnManual(e){ e.preventDefault(); const d=document.getElementById('txD').value, desc=document.getElementById('txDesc').value.trim(), amt=num(document.getElementById('txAmt').value), acct=document.getElementById('txAcct').value; if(!d||!desc||isNaN(amt)) { toast('Date, description and amount needed'); return false; } importTxns([{d,desc,amt:-Math.abs(amt),acct}]); if (S.habits.some(h=>h.id==='expense')) ensureDay(TODAY).habits.expense=true; commit({skipXp:true}); return false; }
function setTxnCat(id, cat){ const t=S.money.budget.txns.find(t=>t.id===id); if(!t) return; t.user=true; t.cat=cat; if (S.habits.some(h=>h.id==='expense')) ensureDay(TODAY).habits.expense=true; if (cat==='deduct') t.sc='work'; else if (t.sc==='work') t.sc=spendCat({...t, cat}); if (cat==='deduct') addDeductible(t); else S.money.budget.deductibles = S.money.budget.deductibles.filter(x=>x.txn!==id); commit({skipXp:true}); }
function delTxn(id){ holdGo('txn', id); }   // b309: soft delete + Undo, and remembered so the bank sync never brings it back
/* b309: deleted transactions stay deleted — every way a sync recognizes a row is remembered in budget.gone */
function txnLk(t){ return t.d+'|'+(+t.amt).toFixed(2)+'|'+t.acct; }
function txnSigs(t){ return [t.tid?'tid:'+t.tid:null, 'k:'+txnKey(t), t.tid?null:'lk:'+txnLk(t)].filter(Boolean); }
function txnForget(t, st=S){ const G=(st.money.budget.gone ||= {}); for (const k of txnSigs(t)) G[k]=TODAY; }
function txnUnforget(t, st=S){ const G=st.money.budget.gone||{}; for (const k of txnSigs(t)) delete G[k]; }
function setDed(id, k, v){ const x=S.money.budget.deductibles.find(x=>x.id===id); if(!x) return; if (k==='ok' && x.ok) x.noAuto=1; x[k] = k==='ok' ? !x.ok : k==='amt' ? Math.abs(num(v))||x.amt : v; commit({skipXp:true}); }
function delDed(id){ const x=S.money.budget.deductibles.find(x=>x.id===id); if (x?.txn){ const t=S.money.budget.txns.find(t=>t.id===x.txn); if (t) t.cat='flex'; } S.money.budget.deductibles = S.money.budget.deductibles.filter(x=>x.id!==id); commit({skipXp:true}); }
function addDedManual(e){ e.preventDefault(); const d=document.getElementById('ddD').value, desc=document.getElementById('ddDesc').value.trim(), amt=Math.abs(num(document.getElementById('ddAmt').value)), cat=document.getElementById('ddCat').value, acct=document.getElementById('ddAcct').value; if(!d||!desc||!amt){ toast('Date, description and amount needed'); return false; } S.money.budget.deductibles.push({id:uid(), txn:null, d, desc, amt, acct, cat, ok:true, note:''}); commit({skipXp:true}); return false; }
function copyDeductibles(){ const rows=[['Date','Business','Description','Amount','Account','Category','Confirmed','Note']].concat(S.money.budget.deductibles.slice().sort((a,b)=>a.d.localeCompare(b.d)).map(x=>[x.d,DCAT_BIZ[x.cat]||'',x.desc,x.amt.toFixed(2),x.acct,DCATS[x.cat]||x.cat,x.ok?'yes':'review',x.note||''])); const csv=rows.map(r=>r.map(c=>`"${String(c).replace(/"/g,'""')}"`).join(',')).join('\n'); navigator.clipboard?.writeText(csv).then(()=>toast('Deductibles copied as CSV'),()=>toast('Copy blocked — select the table instead')); }
const flexForCheck = c => { const s=S.money.s; return Math.max(0, Math.min(s.flexPerCheck, c.amt*(1-s.taxRate) - fixedMo()/perMo())); };

/* ===================== bills (amounts from Gmail + BofA, Oct 2026) ===================== */
// key → amount comes from Money settings (feeds the waterfall). day = usual due day. re = how it shows up in the bank feed.
const BILL_ALERTS = [
  {id:'paypal', name:'PayPal negative balance', icon:'⚠️', amt:500, d:'2026-10-10', who:'PayPal', re:/paypal/i, url:GM('1877793529643289232'), src:'PayPal balance notice (Sep 30)', note:'−$500 for 36+ days — they\'re threatening collections. Clear this first.'},
];
const CARDS = [
  {id:'cap1', name:'Savor minimum', icon:'💳', key:'minCap1', day:27, auto:true, re:/capital one/i, note:'Autopay covers the minimum on the 27th. $1,000 line · Oct statement $664.11 · min $25.'},
  {id:'disc', name:'Discover minimum', icon:'💳', key:'minDisc', day:3, auto:false, re:/discover/i, note:'Due the 3rd · $3,000 line · Oct statement $2,984.77 · Nov min $0 (Sep payment covered it); estimate $35 after.'},
];
function billNext(day, from=TODAY){ const [y,m]=from.split('-').map(Number); const mk=(yy,mm)=>{ const last=new Date(yy,mm,0).getDate(); return `${yy}-${String(mm).padStart(2,'0')}-${String(Math.min(day,last)).padStart(2,'0')}`; };
  const a=mk(y,m); return a>=from ? a : (m===12?mk(y+1,1):mk(y,m+1)); }
function billBank(re, days=40){ const since=addDays(TODAY,-days); return (S.money.budget?.txns||[]).filter(t=>t.amt<0 && t.d>=since && re.test(t.desc||'')).sort((a,b)=>b.d.localeCompare(a.d)); }
// this month's due date; a payment counts for it if it lands from 12 days before up to today
function billDueThisMonth(day){ return billNext(day, TODAY.slice(0,8)+'01'); }
function billPaidThisCycle(b){ const due=billDueThisMonth(b.day), from=addDays(due,-12); const hit=billBank(b.re,60).find(t=>t.d>=from); const m=S.money.billPaid[b.id]; return hit || (m && m>=from ? {d:m, manual:true} : null); }
function billMark(id){ const k=S.money.billPaid; if (k[id]) delete k[id]; else k[id]=TODAY; commit(); }
function billAmt(id,v){ const b=BILLS.find(x=>x.id===id); if(b){ S.money.s[b.key]=+v||0; commit(); } }
let billOpen=null;
function vBills(){
  const s=S.money.s, fixedBills=BILLS.reduce((a,b)=>a+(+s[b.key]||0),0), groc=s.grocW*52/12;
  const rows = [...BILLS, ...CARDS.map(c=>({...c, name:c.name.replace(/ minimum$/,' card · minimum'), who:/savor|cap/i.test(c.name)?'Capital One':'Discover', src:'card statement', url:null}))].filter(b=>!b.key.startsWith('min')||(+s[b.key]||0)>0||cardList().some(x=>b.re.test(x.name))).map(b=>{ const due=billDueThisMonth(b.day), paid=billPaidThisCycle(b), late=!paid && due<TODAY; return {...b, amt:+s[b.key]||0, due, paid, late, next: paid||late ? (late?due:billNext(b.day, addDays(due,1))) : due}; }).sort((a,b)=>a.next.localeCompare(b.next));
  for (const x of recurBills()){ const ref=(()=>{ try { return bankThrough()||TODAY; } catch(e){ return TODAY; } })(), nx=rbNext(x, TODAY), paidRecent=daysBetween(x.last,TODAY)<Math.max(5,x.gap-4);
    rows.push({...x, rb:true, auto:true, who:x.cad, next:nx, due:nx, paid:paidRecent?{d:x.last}:null, late:false}); }
  rows.sort((a,b)=>a.next.localeCompare(b.next));
  const unpaid = rows.filter(r=>!r.paid), dueSoon = unpaid.filter(r=>daysBetween(TODAY,r.next)<=10);
  const alertOpen = BILL_ALERTS.filter(a=>!S.money.billPaid[a.id]);
  const line = (b,amtTxt,sub,right,open,body) => `<div class="bil ${open?'open':''}"><button class="bil-h" onclick="billOpen=billOpen==='${b.id}'?null:'${b.id}';render()"><span class="bil-i">${b.icon}</span><span class="bil-t"><b>${esc(b.name)}</b><small>${sub}</small></span><span class="bil-r"><b class="num">${amtTxt}</b>${right}</span></button>${open?`<div class="bil-b">${body}</div>`:''}</div>`;
  const link = b => b.url ? `<a class="btn sm" href="${b.url}" target="_blank" rel="noopener">📎 View bill in Gmail</a>` : '';
  return `
  ${alertOpen.length?`<div class="card sec bil-alert">${alertOpen.map(a=>`<div class="row between" style="gap:10px;align-items:flex-start"><div style="min-width:0"><div class="tag" style="color:var(--bad)">${a.icon} Fix first</div><b>${esc(a.name)} · <span class="num">${money0(a.amt)}</span></b><div class="sub" style="margin-top:2px">${esc(a.note)}</div><div class="row" style="gap:6px;margin-top:8px;flex-wrap:wrap">${link(a)}<button class="btn ghost sm" onclick="billMark('${a.id}')">Mark cleared</button></div></div></div>`).join('')}</div>`:''}
  <div class="card sec" hidden>
    <div class="tag">Fixed bills · per month</div>
    <div class="row between" style="align-items:baseline;margin-top:4px"><h2 class="num" style="font-size:36px;font-weight:800;letter-spacing:-.04em">${money0(fixedBills)}</h2><span class="sub num">+ ${money0(groc)} groceries = ${money0(fixedMo())}</span></div>
    <div class="sub" style="margin-top:4px"><b class="num">${money0(fixedMo()/perMo())}</b> held per check · ${dueSoon.length?`<b>${dueSoon.length}</b> due in 10 days`:'nothing due in 10 days'}</div>
  </div>
  <div class="card sec" style="padding:6px 8px"><div class="row between" style="padding:8px 10px 4px"><span class="tag">Bills · ${money0(fixedMo())}/mo</span><span class="sub" style="font-size:12px">${dueSoon.length?dueSoon.length+' due in 10 days':''}</span></div>
    ${rows.map(b=>{ const dd=daysBetween(TODAY,b.next), open=billOpen===b.id;
      const right = b.paid ? `<em class="bil-ok">✓ paid ${nice(b.paid.d)}</em>` : b.late ? `<em class="bil-hot">${b.auto?'not seen yet':'was due '+nice(b.due)}</em>` : `<em class="${dd<=3?'bil-hot':''}">${dd===0?'today':dd===1?'tomorrow':'in '+dd+'d'}</em>`;
      if (b.rb){ const recentR=(S.money.budget?.txns||[]).filter(t=>t.amt<0&&merchKey(t.desc)===b.k).sort((a,c)=>c.d.localeCompare(a.d)).slice(0,3);
        const bodyR=`<div class="sub">Recurring ${esc(b.cad)} charge found in your bank feed${b.icon==='🔁'?' — a subscription':''}. Your money plan holds money for it before each check.</div>${recentR.length?`<div class="bil-rec">${recentR.map(t=>`<div class="row between"><span>${nice(t.d)} · ${esc(t.desc.slice(0,34))}</span><b class="num">${money0(t.amt)}</b></div>`).join('')}</div>`:''}<div class="row" style="gap:6px;margin-top:10px"><button class="btn ghost sm" onclick="subHide('${b.k}')">Not a bill — remove</button></div>`;
        const rightR = b.paid ? `<em class="bil-ok">✓ paid ${nice(b.paid.d)}</em>` : `<em class="${dd<=3?'bil-hot':''}">${dd===0?'today':dd===1?'tomorrow':'in '+dd+'d'}</em>`;
        return line(b, '$'+b.amt.toLocaleString('en-US',{minimumFractionDigits:b.amt%1?2:0,maximumFractionDigits:2}), `${b.paid?'next ':''}${nice(b.next)} · ${esc(b.cad)} · autopay`, rightR, open, bodyR); }
      const sub = `${b.paid?'next ':''}${nice(b.next)} · ${b.auto?'autopay':'pay by hand'} · ${esc(b.who)}`;
      const recent = billBank(b.re,100).slice(0,3);
      const body = `<div class="sub">${esc(b.note)}</div>
        ${b.cur?`<div class="bil-cur"><span>Current bill</span><b class="num">$${b.cur.toFixed(2)}</b><span>due ${nice(b.curDue)}</span></div>`:''}
        ${recent.length?`<div class="bil-rec">${recent.map(t=>`<div class="row between"><span>${nice(t.d)} · ${esc(t.desc.slice(0,34))}</span><b class="num">${money0(t.amt)}</b></div>`).join('')}</div>`:''}
        <div class="row" style="gap:6px;flex-wrap:wrap;margin-top:10px">${link(b)}${!b.auto?`<button class="btn ghost sm" onclick="billMark('${b.id}')">${S.money.billPaid[b.id]?'Undo paid':'Mark paid'}</button>`:''}</div>
        <label class="bil-amt">Monthly amount (feeds the waterfall)<input class="inp num" type="number" step="any" value="${b.amt}" onchange="billAmt('${b.id}',this.value)"></label>
        <div class="help keep note">Source: ${esc(b.src)}</div>`;
      return line(b, '$'+b.amt.toLocaleString('en-US',{minimumFractionDigits:b.amt%1?2:0,maximumFractionDigits:2}), sub, right, open, body); }).join('')}
  </div>

  <div class="help" style="padding:0 6px">Amounts pulled from your Gmail bills and Bank of America on Oct 8. "✓ paid" ticks itself when the payment shows up in the bank feed. Edit any amount here or in Waterfall → Settings.</div>`;
}


/* ===================== spending money, in plain words ===================== */
function spendCard(F, full){
  if (!F) return `<div class="card sec"><div class="empty">💸 Unlocks with your first check</div></div>`;
  const s=S.money.s, over=F.left<0, pct=F.earned?clamp(F.spent/F.earned,0,1):1, perWk=F.earned/F.days*7, perDay=F.earned/F.days, todayOk=Math.max(0,F.left)/F.daysLeft;
  const big=F.spentTx.slice().sort((a,b)=>a.amt-b.amt).slice(0,3);
  const gp=F.grocBudget?clamp(F.grocSpent/F.grocBudget,0,1):0;
  return `<div class="card sec spc">
    <div class="tag">Spending money · ${nice(F.since)} → ${nice(F.end)}</div>
    <div class="spc-big"><b class="num" style="color:${over?'var(--bad)':'var(--fg)'}">${over?money0(-F.left)+' over':money0(F.left)+' left'}</b><span class="num">${money0(F.spent)} of ${money0(F.earned)}</span></div>
    ${bar(pct, over?'var(--bad)':pct>.75?'var(--warn)':'var(--good)')}
    <div class="spc-rule"><div><b class="num">${money0(F.earned)}</b><small>per check</small></div><div><b class="num">${money0(perWk)}</b><small>per week</small></div><div><b class="num">${money0(perDay)}</b><small>per day</small></div></div>
    <div class="spc-today">${over?`<b>Today: $0</b> · pause extras till ${nice(F.end)}`:`<b>Today: ${money0(todayOk)}</b> · ${F.daysLeft}d till ${nice(F.end)}`}</div>
    ${over&&big.length&&!full?`<div class="spc-big3">${big.map(t=>`<div class="row between" style="flex-wrap:nowrap;gap:10px"><span>${nice(t.d)} · ${esc(cleanDesc(t.desc))}</span><b class="num">${money0(-t.amt)}</b></div>`).join('')}</div>`:''}
    <div class="spc-groc"><div class="row between"><span>🛒 Groceries</span><b class="num">${money0(F.grocSpent)} / ${money0(F.grocBudget)}</b></div>${bar(gp, F.grocSpent>F.grocBudget?'var(--bad)':'var(--good)')}</div>
    ${full?`<details class="spc-what"><summary>What counts?</summary><div class="spc-cols"><div><b>✓ Counts</b><span>Food out · shopping · going out · rides · cash · friends · trips</span></div><div><b>✗ Doesn't</b><span>Rent & bills · groceries · card payments · write-offs</span></div></div></details>`:''}
  </div>`;
}
const CITYW = new Set('NEW YORK CHICAGO BROOKLYN FT WORTH OAK PARK BROOK NY IL TX CA FL MIAMI FLUSHING BOLINGBROOK MEXICO DF CIUDAD'.split(' '));
const cleanDesc = d => { let x=(d||'').replace(/\s*·.*$/,'').replace(/^(MOBILE PURCHASE|PURCHASE)\s+\d{4}\s+/i,'').replace(/[A-Z]{0,2}APPLE PAY.*$/i,'').replace(/\(Apple Pay\)/i,'').replace(/^(SPO|SQ|TST|IN|IC|PY|SP)\s?\*\s?/i,'');
  const w=[]; for (const t of x.trim().split(/\s+/)){ if(/\d/.test(t)||t==='-'||t.startsWith('#')||t.startsWith('*')||(w.length&&CITYW.has(t.toUpperCase()))) break; w.push(t.replace(/\*.*$/,'')); if(w.length>=3) break; }
  x = w.join(' ') || x; return x.toLowerCase().replace(/(^|[\s&'-])[a-z]/g,c=>c.toUpperCase()).slice(0,26); };

/* ===================== cut back: suggestions from real spending ===================== */
function spendPeriods(){ const got=S.money.checks.filter(c=>c.got).map(c=>c.gotOn||c.d).sort(); const out=[];
  for (let i=0;i<got.length-1;i++){ const a=got[i], b=got[i+1]; const tx=S.money.budget.txns.filter(t=>t.d>=a&&t.d<b&&isSpendTx(t)); const raw=tx.reduce((x,t)=>x-t.amt,0), days=Math.max(1,daysBetween(a,b)); out.push({a,b,raw,days,spent:raw/days*14}); } return out.slice(-4); }
function tipToggle(id){ const T=(S.money.tips ||= {}); if (T[id]) delete T[id]; else T[id]=TODAY; commit({skipXp:true}); }
function setFlexTo(n){ S.money.s.flexPerCheck=Math.round(n); commit(); toast('Spending money set to $'+Math.round(n)+' per check'); }
function vTips(){
  const s=S.money.s, F=flexNow(), T=S.money.tips||{}, from=addDays(TODAY,-30), tx=S.money.budget.txns.filter(t=>t.d>=from&&isSpendTx(t));
  const by={}; for (const t of tx){ const k=t.sc||spendCat(t); (by[k] ||= []).push(t); }
  const sum = a => (a||[]).reduce((x,t)=>x-t.amt,0), tot=sum(tx), per=spendPeriods(), avg=per.length?per.reduce((a,p)=>a+p.spent,0)/per.length:0;
  const top = k => (by[k]||[]).slice().sort((a,b)=>a.amt-b.amt);
  const tips=[], add=(id,icon,title,body,save,pri=0) => { if (save>0 || pri || /subs|paypal|other|atm/.test(id)) tips.push({id,icon,title,body,save,pri}); };
  if (by.travel) add('travel','✈️',`Trips ${money0(sum(by.travel))}`,`Work trips? Mark them write-offs.`,0,1);
  if (by.shop){ const t=top('shop'); add('shop48','🛍️',`Shopping ${money0(sum(by.shop))}`,`Biggest: ${esc(cleanDesc(t[0].desc))} ${money0(-t[0].amt)}. Wait 48h on $50+.`, sum(by.shop)/2); }
  if (by.food){ const n=by.food.length; add('food','🍔',`Eating out ${money0(sum(by.food))}`,`${n}× · cap at 2 a week.`, Math.max(0,sum(by.food)-sum(by.food)/n*8.6)); }
  if (sum(by.fun)>=40) add('fun','🎟️',`Going out ${money0(sum(by.fun))}`,`One big night per check.`, sum(by.fun)/2);
  if (sum(by.ride)>=40) add('ride','🚗',`Rides ${money0(sum(by.ride))}`,`CTA for personal trips.`, sum(by.ride)/2);
  if (by.cash){ const atm=by.cash.filter(t=>/PAI|ATMS? /i.test(t.desc)&&!/BKOFAMERICA|BOFA/i.test(t.desc)); if (atm.length) add('atm','🏧',`${atm.length} ATM fees`,`Use BofA ATMs.`, atm.length*6); }
  if (sum(by.people)>=40) add('people','🤝',`Sent to friends ${money0(sum(by.people))}`,`Log what you're owed.`,0);
  if (by.other){ const t=top('other'); add('other','❓',`Unlabeled ${money0(sum(by.other))}`,`${t.slice(0,2).map(x=>`${esc(cleanDesc(x.desc))} ${money0(-x.amt)}`).join(', ')} — tag them.`, 0); }
  const subs=S.money.budget.txns.filter(t=>t.amt<0&&-t.amt<=40&&t.d>=addDays(TODAY,-40)&&/RECURRING|SPOTIFY|NETFLIX|HULU|APPLE\.COM|ICLOUD|UBER \*ONE|AMAZON PRIME|PRIME VIDEO|NINTENDO|VITAL CARE|ADOBE|YOUTUBE/i.test(t.desc));
  if (subs.length){ const u={}; for (const t of subs) u[cleanDesc(t.desc).split(' ')[0]]=-t.amt; add('subs','🔁',`Subscriptions ${money0(Object.values(u).reduce((a,b)=>a+b,0))}/mo`,Object.keys(u).join(' · ')+' · Switch', 0); }
  if (!S.money.billPaid?.paypal) add('paypal','⚠️','PayPal −$500','Pay first — collections.',0,2);
  tips.sort((a,b)=>(b.pri-a.pri)||(b.save-a.save));
  const possible=tips.reduce((a,t)=>a+t.save,0), doing=tips.filter(t=>T[t.id]).reduce((a,t)=>a+t.save,0), nDoing=tips.filter(t=>T[t.id]).length;
  const lastAmt=F?.last?.amt||4000, room=Math.max(0,lastAmt*(1-s.taxRate)-fixedMo()/perMo()), v=Math.round(Math.min(avg, room*0.5)/25)*25;
  const perCheck = x => x/ (30.4/14);
  const tipHtml = t => `<div class="tip ${T[t.id]?'on':''}"><span class="tip-i">${t.icon}</span><div class="tip-m"><b>${t.title}</b><span>${t.body}</span></div><div class="tip-r">${t.save>=5?`<span class="tip-s num">${money0(t.save)}</span>`:''}<button class="tip-c ${T[t.id]?'on':''}" onclick="tipToggle('${t.id}')" aria-label="${T[t.id]?'Doing it':'Try this'}">${T[t.id]?'✓':'+'}</button></div></div>`;
  return `<div class="card sec">
    <div class="hdr" style="margin-bottom:0"><h2>${avg>s.flexPerCheck?'Get back on track':'On track'}</h2></div>
    <div class="spc-rule" style="margin-top:10px"><div><b class="num">${money0(s.flexPerCheck)}</b><small>budget</small></div><div><b class="num" style="color:${avg>s.flexPerCheck?'var(--bad)':'var(--good)'}">${money0(avg)}</b><small>you average</small></div><div><b class="num">${money0(tot)}</b><small>last 30d</small></div></div>
    ${avg>s.flexPerCheck && v>s.flexPerCheck?`<div class="row between" style="margin-top:10px;gap:8px;flex-wrap:nowrap"><span class="sub">Per 2 weeks. Too tight?</span><button class="btn ghost sm" onclick="setFlexTo(${v})">Make it ${money0(v)}</button></div>`:''}
    <div class="tally">
      <div class="row between" style="align-items:baseline"><span class="tag">Savings tally</span><span class="sub num">${nDoing} of ${tips.filter(t=>t.save>=5).length} moves</span></div>
      <div class="tally-n"><b class="num">${money0(doing)}</b><span class="num">/ ${money0(possible)} a month</span></div>
      ${bar(possible?doing/possible:0,'var(--good)')}
      <div class="sub num" style="font-size:12px">${doing?`≈ ${money0(perCheck(doing))} back per check · ${money0(doing*12)} a year`:'Tap + on a move to add it.'}</div>
    </div>
    <div class="stack" style="gap:8px;margin-top:12px">${tips.length?tips.slice(0,4).map(tipHtml).join('')+(tips.length>4?`<details class="tipmore"><summary>${tips.length-4} more</summary><div class="stack" style="gap:8px;margin-top:8px">${tips.slice(4).map(tipHtml).join('')}</div></details>`:''):'<div class="empty">📊 Needs a few more days of data</div>'}</div>
  </div>`;
}



