/* ===================== money engine ===================== */
// checks per month: 26 a year when paid every 2 weeks, 2 a month otherwise
const perMo = () => S.money.s.payEvery===14 ? 26/12 : 2;

/* ---- b279: every recurring charge + subscription from the bank lives in Bills (and the money plan holds money for it) ---- */
const RB_GAP={monthly:30.4,weekly:7,'every 2 weeks':14,quarterly:91,yearly:365};
function recurBills(){ try { return rpgC('recur:'+(S.money.budget.txns.length)+':'+JSON.stringify(S.money.subHide||{}),()=>subsList().filter(x=>{ const t=x.name+' '+x.k;
    if (BILLS.some(b=>b.re&&b.re.test(t))||CARDS.some(c=>c.re&&c.re.test(t))) return false;
    if (/e-?payment|autopay|payment to|transfer|zelle|venmo|cash ?app|atm|withdrawal|deposit|card services|crd pmt|bill pay/i.test(t)) return false;
    if (/concession|toll|tollway|i-?pass|ez-?pass|\bmobil\b|shell|\bbp\b|exxon|speedway|marathon|citgo|chevron|sunoco/i.test(t)) return false;   // gas + tolls are spending, not bills
    return true; })
    .map(x=>({id:'rb_'+x.k, k:x.k, name:x.name, icon:x.sc==='subs'||/subscr|recurring|membership/i.test(x.name)?'🔁':'🧾', amt:x.amt, cad:x.cad, last:x.last, gap:RB_GAP[x.cad]||30.4, mo:x.mo, sc:x.sc}))); } catch(e){ return []; } }
function rbNext(x, after){ let d=x.last; for (let i=0;i<60 && d<=after;i++) d=addDays(d, Math.round(x.gap)); return d; }
function rbIn(d, nd){ let t=0; const names=[]; for (const x of recurBills()){ let n=rbNext(x,d), hit=0; while (n<=nd && hit<6){ t+=x.amt; hit++; n=addDays(n,Math.round(x.gap)); } if (hit) names.push(x.name); } return {amt:t, names}; }
function rbMonthly(){ return recurBills().reduce((a,x)=>a+x.mo,0); }
function billsFor(d, nd){ const s=S.money.s; let t=0; const names=[];
  for (const b of [...BILLS, ...CARDS]){ const amt=+s[b.key]||0; if (!amt||!b.day) continue; let x=billNext(b.day, addDays(d,1)), hit=0; while (x<=nd && hit<3){ t+=amt; hit++; x=billNext(b.day, addDays(x,1)); } if (hit) names.push(b.name); }
  t += (+s.grocW||0)*Math.max(1,daysBetween(d,nd))/7; try { const R=rbIn(d,nd); t+=R.amt; names.push(...R.names); } catch(e){} try { const P=tdPlanDue(d,nd); t+=P.amt; names.push(...P.names); } catch(e){} return {amt:t, names}; }
const fixedMo = () => { const s=S.money.s; if (s.minCap1==null) s.minCap1=25; if (s.minDisc==null) s.minDisc=35; return (+s.minCap1||0) + (+s.minDisc||0) + s.rent + s.car + s.grocW*52/12 + s.elec + s.gas + (s.ins||0) + (s.net||0) + (()=>{ try { return rbMonthly(); } catch(e){ return 0; } })(); };
const efTarget = () => fixedMo() * S.money.s.efMonths;
// b289: where investing money goes — the SEP-IRA from the day you opened it (Business checking → SEP), the Roth before that
function retAcctFor(d){ const f=S.money?.s?.sepFrom; return (f&&String(d)>=f)||+String(d).slice(0,4)>=2027?'SEP':'Roth'; }
function sepToggle(){ const s=S.money.s; s.sepFrom=s.sepFrom?null:TODAY; commit({skipXp:true}); }
function waterfall(amt, ctx, dateKey){
  // ctx: {ef, buf, cush, house, cards}; returns row and mutates ctx.
  const s=S.money.s, PER=perMo(), ND=ctx.nextD||addDays(dateKey, s.payEvery===14?14:15), BF=billsFor(dateKey, ND); let fixedCk=BF.amt; const efCk=s.efMonthly/PER, retCk=fiRetMonthly(dateKey)/PER, cushCk=s.cushionMonthly/PER, yr=+dateKey.slice(0,4);
  // b304: a payment-plan installment is a bill; in the projection it stops once that bill is paid off
  let planCk=0; try { planCk=tdPlanDue(dateKey, ND).amt; } catch(e){} if (ctx.old!=null){ const used=Math.min(planCk, Math.max(0,ctx.old)); fixedCk-=planCk-used; ctx.old-=used; planCk=used; }
  const tax = amt*s.taxRate; ctx.buf += tax;
  let left = amt - tax - fixedCk, draw = 0;
  if (left < 0) { draw = -left; ctx.ef -= draw; left = 0; }
  const flex = Math.min(s.flexPerCheck, left); left -= flex;
  // b215 order: 32.2% → bills → spending → CREDIT CARDS until $0 → tax catch-up until covered → emergency fund → house → retirement
  const cards = Math.min(left, Math.max(0, ctx.cards==null ? cardDebt() : ctx.cards)); left -= cards; if (ctx.cards!=null) ctx.cards -= cards;
  let old = 0; if ((ctx.old||0) > 0.5){ old = Math.min(left, ctx.old); ctx.old -= old; left -= old; }   // b304: old tax bills, right after the cards
  const hold = (ctx.old||0) > 0.5;   // investing + house fund wait until the old tax bills are $0
  let cu = 0; if ((ctx.behind||0) > 0.5){ cu = Math.min(left, ctx.behind); ctx.behind -= cu; left -= cu; } ctx.buf += cu;
  const efRoom = Math.max(0, efTarget() - ctx.ef);
  let efAdd = Math.min(left, efRoom); ctx.ef += efAdd; left -= efAdd;   // b280: emergency fund fills completely before house + investing
  let house = 0; if (efRoom <= 0.5 && !hold) { house = Math.min(efCk, left); ctx.house += house; left -= house; }
  const ret = hold ? 0 : Math.min(retCk, left); left -= ret;
  const sweep = Math.min(left, Math.max(0, efTarget()-ctx.ef)); ctx.ef += sweep; left -= sweep; efAdd += sweep;
  return {billNames: BF.names, amt, tax: tax+cu, taxBase: tax, catchup: cu, bills:fixedCk, flex: flex+left, efAdd, draw, house, ret, cu: 0, cards, cardsLeft:ctx.cards, old, oldPlan:planCk, oldLeft:ctx.old, hold, extra:left, efBal:ctx.ef, retLabel: retAcctFor(dateKey)};
}
function projection(){ return rpgC('projection', projection0); }
function projection0(){
  const s=S.money.s; const ctx={ef:bal('ef'), buf:bal('tax'), cush:0, house:0, cards:cardDebt(), old:tdTotal(), behind:taxBehind(), nLeft:S.money.checks.filter(c=>!c.got&&c.d<TAX_CATCHUP_BY).length};
  const future = S.money.checks.filter(c=>!c.got).sort((a,b)=>a.d.localeCompare(b.d));
  try { const pre=future.filter(c=>c.d<TAX_CATCHUP_BY), caps=pre.map((c,i)=>{ const nd=future[future.indexOf(c)+1]?.d||addDays(c.d,14); const bl=billsFor(c.d,nd).amt, after=c.amt-c.amt*s.taxRate-bl; return Math.max(0, after-Math.min(s.flexPerCheck, Math.max(0,after))); });
    let need=ctx.behind, lo=0, hi=Math.max(0,...caps,need); const tot=L=>caps.reduce((t,c)=>t+Math.min(c,L),0);
    if (tot(hi)<=need) lo=hi; else for (let k=0;k<40;k++){ const m=(lo+hi)/2; if (tot(m)<need) lo=m; else hi=m; }
    ctx.plan=null; } catch(e){ ctx.plan=null; }
  const rows=[], payouts=[]; let duePtr=0;
  while (duePtr<DUES.length && DUES[duePtr][0] < TODAY) duePtr++; // dues already passed are ignored
  for (const c of future) {
    while (duePtr<DUES.length && DUES[duePtr][0] <= c.d) { let pay=ctx.buf; ctx.buf=0; if(DUES[duePtr][0].slice(5,7)==='04'){pay+=ctx.cush;ctx.cush=0;} payouts.push({d:DUES[duePtr][0],label:DUES[duePtr][1],pay}); duePtr++; }
    { const i=future.indexOf(c); ctx.nextD = future[i+1] ? future[i+1].d : null; } rows.push({...c, ...waterfall(c.amt, ctx, c.d), bufBal:ctx.buf, houseBal:ctx.house});
  }
  if (duePtr<DUES.length && ctx.buf>0) { payouts.push({d:DUES[duePtr][0],label:DUES[duePtr][1],pay:ctx.buf+ (DUES[duePtr][0].slice(5,7)==='04'?ctx.cush:0)}); }
  return {rows, payouts, ctx, future};
}

