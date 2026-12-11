/* ===================== b205: Money = all your money · Overview · Income · Spending · Plan · Taxes ===================== */
const STREAMS=[['model','Modeling','📸','#ff7ad9'],['datum','Datum','💎','#ffd166'],['cad','Side hustle','🚀','#c6ff4d'],['other','Other','➕','#a8b3c7']];
const STREAM_OF=k=>STREAMS.find(x=>x[0]===k)||STREAMS[3];
function incStream(t){ if (t.stream) return t.stream; const d=String(t.desc||'').toUpperCase();
  if (/MODEL MANAGE|ACTIVE MODEL|MODELS INC/.test(d) || ME.payRe.test(d) || ME.agRe.test(d)) return 'model';
  if (/SHOPIFY|ETSY|SQUARE|STRIPE|DATUM|GRILL/.test(d)) return 'datum';
  return 'other'; }
const isIncomeTx = t => t.amt>0 && !['transfer','ignore'].includes(t.cat) && !/REWARD|CASH ?BACK|REFUND|INTEREST PAID|DIVIDEND/i.test(t.desc||'');
function incomeBy(from, to){ const o={model:0,datum:0,cad:0,other:0}; const ords=datumOrdersIn(addDays(from,-14),addDays(to,14)), used=new Set(); for (const t of S.money.budget.txns) if (t.d>=from && t.d<=to && isIncomeTx(t)){ const k=incStream(t); if (k==='datum'){ const m=ords.find(x=>!used.has(x.id) && Math.abs((+x.price||0)-t.amt)<1); if (m){ used.add(m.id); } } o[k]+=t.amt; }
  for (const x of datumOrdersIn(from,to)) if (!used.has(x.id)) o.datum+=(+x.price||0); for (const t of agencyDeposits()) if (t.hand && t.d>=from && t.d<=to) o.model+=t.amt; try { for (const x of ensureHustle().income) if (x.d>=from && x.d<=to) o.cad+=(+x.amt||0); } catch(e){} return o; }
// one list of agency money: what the bank shows + checks you typed in that the bank hasn't posted yet (every page reads this)
function agencyDeposits(){ const T=(S.money.budget?.txns||[]).filter(t=>t.amt>0&&ME.payRe.test(t.desc)).map(t=>({d:t.d, amt:t.amt, desc:t.desc, id:t.id}));
  for (const c of S.money.checks||[]) if (c.got && c.byHand && !c.verified){ const d=c.gotOn||c.d; if (!T.some(t=>Math.abs(daysBetween(t.d,d))<=6 && (Math.abs(t.amt-c.amt)<1))) T.push({d, amt:c.amt, desc:ME.payer.toUpperCase()+' · in your bank, posting', hand:1}); }
  return T.sort((a,b)=>b.d.localeCompare(a.d)); }
function setStream(id,k){ const t=S.money.budget.txns.find(t=>t.id===id); if(!t) return; t.stream=k; commit({skipXp:true}); }
// Datum's own books: money in from Datum, money out on Datum (its write-offs)
function datumBooks(from, to){ const inc=incomeBy(from,to).datum, exp=S.money.budget.deductibles.filter(x=>x.cat==='datum'&&x.d>=from&&x.d<=to).reduce((a,x)=>a+(+x.amt||0),0); return {inc, exp, profit:inc-exp}; }
// one line, one number: where each dollar of a check goes
function splitRows(r){ const cards=cardList().map(c=>c.name).join(' → ');
  return [['📊','Taxes',r.catchup>0.5?`Tax Buffer · 32.2% ${money0(r.taxBase)} + catch-up ${money0(r.catchup)}`:'Tax Buffer (Capital One)',r.tax,'#ff6b6b'],['🏠','Bills',r.billNames&&r.billNames.length?`due before next check: ${r.billNames.join(', ')} + groceries`:'groceries until next check · stays in checking',r.bills,'#a8b3c7'],['🛍️','Spending','yours',r.flex,'#7ee2ff'],
    ['🛡️','Emergency',r.draw?'covers the bills gap':'HYSA',r.draw?-r.draw:r.efAdd,'#2fbf71'],['💳','Credit cards',cards||'cards',r.cards,'#b98cff'],
    ['🏡','House','HYSA bucket',r.house,'#f5c542'],['🌱',r.retLabel==='Roth'?'Roth IRA':'SEP IRA',(ME.broker),r.ret,'#39ff9f']].filter(x=>Math.abs(x[3])>0.5); }
function splitBar(rows,total){ return `<div class="pc-bar">${rows.filter(x=>x[3]>0).map(x=>`<i style="flex:${x[3]};background:${x[4]}"></i>`).join('')}</div>`; }
function splitList(rows){ return `<div class="pc-list">${rows.map(([ic,l,where,v,c])=>`<div class="pc-r"><span class="pc-dot" style="background:${c}"></span><span class="pc-l"><b>${ic} ${l}</b><small>${esc(where)}</small></span><b class="num">${v<0?'−':''}${money0(Math.abs(v))}</b></div>`).join('')}</div>`; }
function payCard(P){ const nx=P.rows[0]; if (!nx) return `<div class="card sec"><div class="empty">💸 No modeling checks scheduled</div></div>`;
  const dd=daysBetween(TODAY,nx.d), rows=splitRows(nx);
  return `<div class="card sec pc-card"><div class="row between" style="align-items:flex-end"><div><div class="tag">Next check</div><b class="num pc-amt">${money0(nx.amt)}</b></div><span class="sub" style="text-align:right">${nice(nx.d)}<br><b style="color:${dd<0?'var(--warn)':'var(--fg)'}">${dd<0?(-dd)+' days late':dd===0?'today':'in '+dd+' days'}</b></span></div>
    ${splitBar(rows)}${splitList(rows)}
    <details class="pc-edit"><summary>Edit amount or date</summary><div class="row" style="gap:6px;margin-top:8px;flex-wrap:wrap"><input class="inp num" type="number" inputmode="decimal" value="${nx.amt}" style="width:110px" onchange="setCheckAmt('${nx.id}',this.value)" aria-label="Amount"><input class="inp" type="date" value="${nx.d}" style="width:auto" onchange="setCheckDate('${nx.id}',this.value)" aria-label="Date"><button class="btn sm" id="landed-${nx.id}" onclick="verifyLanded('${nx.id}')">Check bank</button></div></details></div>`; }
function upcomingCompact(P){ const rows=P.rows.slice(1,7); if(!rows.length) return '';
  return `<div class="card sec"><div class="hdr"><h2>After that</h2><span class="sub">${P.rows.length-1} more · ${money0(P.rows.slice(1).reduce((a,r)=>a+r.amt,0))}</span></div>
    <div class="stack" style="gap:6px;grid-template-columns:minmax(0,1fr)">${rows.map(r=>`<details class="ck" ${wfOpen===r.id?'open':''} ontoggle="wfOpen=this.open?'${r.id}':(wfOpen==='${r.id}'?null:wfOpen)"><summary><span class="ck-d"><b>${nice(r.d)}</b></span><span class="ck-n">${splitRows(r).filter(x=>x[3]>0&&!['Bills','Spending'].includes(x[1])).map(x=>`<i class="pc-mini" style="background:${x[4]}"></i>`).join('')}</span><b class="num">${money0(r.amt)}</b></summary><div class="ck-b">${splitList(splitRows(r))}
      <div class="row" style="gap:6px;margin-top:10px"><button class="btn sm" id="landed-${r.id}" onclick="verifyLanded('${r.id}')">Check bank</button>${unverifiedId===r.id?`<button class="btn ghost sm" onclick="markGot('${r.id}',true)">Mark landed</button>`:''}<input class="inp num" type="number" inputmode="decimal" value="${r.amt}" style="padding:6px 10px;font-size:13px;width:96px" onchange="setCheckAmt('${r.id}',this.value)" aria-label="Amount"><input class="inp" type="date" value="${r.d}" style="padding:6px 10px;font-size:13px;width:auto" onchange="setCheckDate('${r.id}',this.value)" aria-label="Expected date"><button class="btn ghost sm" onclick="delCheck('${r.id}')">Remove</button></div></div></details>`).join('')}</div>
    <form class="inline" style="margin-top:10px;flex-wrap:wrap" onsubmit="return addCheck(event)"><input class="inp" type="date" required style="max-width:160px"><input class="inp num" type="number" placeholder="amount" required min="1" style="max-width:120px"><input class="inp" placeholder="job"><button class="btn sm">Add check</button></form></div>`; }
function streamsCard(){ const m=TODAY.slice(0,7), mo=incomeBy(m+'-01',TODAY), yr=incomeBy(THIS_Y+'-01-01',TODAY), tot=Object.values(mo).reduce((a,b)=>a+b,0);
  const recent=S.money.budget.txns.filter(isIncomeTx).slice(0,6);
  return `<div class="card sec"><div class="hdr"><h2>Income</h2><span class="sub">this month <b class="num" style="color:var(--fg)">${money0(tot)}</b></span></div>
    <div class="st-grid">${STREAMS.map(([k,l,ic,c])=>`<div class="st-s" style="--c:${c}"><small>${ic} ${l}</small><b class="num">${money0(mo[k])}</b><span class="sub">${money0(yr[k])} in ${THIS_Y}</span></div>`).join('')}</div>
    ${recent.length?`<div class="tag" style="margin:12px 0 4px">Latest deposits</div>${recent.map(t=>`<div class="row between" style="gap:8px;flex-wrap:nowrap;padding:6px 0;border-top:1px solid var(--line)"><span style="min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;font-size:13px">${nice(t.d)} · ${esc(t.desc)}</span><span class="row" style="gap:6px;flex-wrap:nowrap"><b class="num" style="color:var(--good)">+${money0(t.amt)}</b><select class="inp" style="width:auto;padding:4px 6px;font-size:12px" onchange="setStream('${t.id}',this.value)">${STREAMS.map(([k,l])=>`<option value="${k}" ${incStream(t)===k?'selected':''}>${l}</option>`).join('')}</select></span></div>`).join('')}`:''}</div>`; }
function datumCard(){ const m=TODAY.slice(0,7), a=datumBooks(m+'-01',TODAY), y=datumBooks(THIS_Y+'-01-01',TODAY);
  return `<div class="card sec"><div class="hdr"><h2>💎 Datum books</h2></div>
    <div class="home3"><div><b class="num" style="color:var(--good)">${money0(a.inc)}</b><small>sales · month</small></div><div><b class="num" style="color:var(--bad)">${money0(a.exp)}</b><small>costs · month</small></div><div><b class="num" style="color:${a.profit<0?'var(--bad)':'var(--good)'}">${a.profit<0?'−':''}${money0(Math.abs(a.profit))}</b><small>profit · month</small></div></div>
    <div class="sub" style="margin-top:8px">${THIS_Y}: ${money0(y.inc)} in · ${money0(y.exp)} out · <b style="color:${y.profit<0?'var(--bad)':'var(--good)'}">${y.profit<0?'−':''}${money0(Math.abs(y.profit))}</b></div></div>`; }
function vIncome(){ const b=moneyBits(); return `${wfTodo()}${payCard(b.P)}${upcomingCompact(b.P)}${incomeMini()}${b.moreFold}`; }
// income by source: one compact card (month + year), latest deposits folded
function incomeMini(){ const m=TODAY.slice(0,7), mo=incomeBy(m+'-01',TODAY), yr=incomeBy(THIS_Y+'-01-01',TODAY), recent=S.money.budget.txns.filter(isIncomeTx).slice(0,6);
  return `<div class="card sec"><div class="hdr"><h2>Income</h2><span class="sub">${parseD(m+'-01').toLocaleDateString('en-US',{month:'short'})} · ${THIS_Y}</span></div>
    <div class="im-list">${STREAMS.filter(([k])=>yr[k]>0.5||k!=='cad').map(([k,l,ic,c])=>`<div class="im-r"><span class="pc-dot" style="background:${c}"></span><span>${l}</span><b class="num">${money0(mo[k])}</b><span class="num sub">${money0(yr[k])}</span></div>`).join('')}</div>
    ${recent.length?`<details class="pc-edit"><summary>Latest deposits · fix a source</summary>${recent.map(t=>`<div class="row between" style="gap:8px;flex-wrap:nowrap;padding:6px 0;border-top:1px solid var(--line)"><span style="min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;font-size:13px">${nice(t.d)} · ${esc(t.desc)}</span><select class="inp" style="width:auto;padding:4px 6px;font-size:12px" onchange="setStream('${t.id}',this.value)">${STREAMS.map(([k,l])=>`<option value="${k}" ${incStream(t)===k?'selected':''}>${l}</option>`).join('')}</select></div>`).join('')}</details>`:''}</div>`; }
// the brokerage as a growth goal
function invNow(){ return (S.money.budget.accounts||[]).filter(a=>a.bal!=null&&acctKind(a)==='invest').reduce((s,a)=>s+a.bal,0); }
function invLog(){ const M=S.money; M.invHist ||= {}; const v=invNow(); if (v>0) M.invHist[TODAY]=Math.round(v*100)/100; }
function growthCard(){ const M=S.money, G=(M.growth ||= {target:10000}), v=invNow(), pct=clamp(v/(G.target||1),0,1);
  const H=Object.entries(M.invHist||{}).sort(), ago=H.filter(([d])=>d<=addDays(TODAY,-30)).pop(), ch=ago?v-ago[1]:null;
  const cz=(()=>{ try { const r=projection().rows.find(r=>r.cardsLeft!=null&&r.cardsLeft<=0.5); return r?nice(r.d)+', '+r.d.slice(0,4):''; } catch(e){ return ''; } })();
  return `<div class="card sec"><div class="hdr"><h2>🌱 ${ME.broker} growth</h2><span class="sub num">${money0(v)} / <input class="inp num" type="number" inputmode="decimal" value="${G.target}" style="width:96px;padding:4px 8px;display:inline-block" onchange="S.money.growth.target=+this.value||10000;commit({skipXp:true})" aria-label="Growth target"></span></div>
    <div class="bar" style="height:10px"><b style="width:${Math.round(pct*100)}%;background:var(--good)"></b></div>
    <div class="sub" style="margin-top:8px">${ch!=null?`${ch>=0?'+':'−'}${money0(Math.abs(ch))} in 30 days · `:''}${cardDebt()>0.5?`Roth deposits paused until the cards hit $0${cz?' ('+cz+')':''}`:'Roth deposits are on'}</div></div>`; }
/* ===================== Financial independence (b258): Mom's roadmap — $1.5M in today's dollars by 55 ===================== */
// her assumptions: 7%/yr (monthly compounding), 3% inflation, monthly amount +10% a year for 15 years then +5%. Start: what you have now.
// what the money plan sends to investing each month: Mom's FI amount (with its yearly raises) once it starts, else the old Roth setting
function fiRetMonthly(d){ try { if (S.fi){ const F=FI_(), k=ymDiff(F.from,String(d).slice(0,7)); if (k>=0) return fiMonthly(F,k); } } catch(e){} return +S.money.s.retMonthly||0; }
// when your checks actually reach the investing step (after cards, tax catch-up and the emergency fund)
function fiFundedFrom(){ try { const P=projection(); const r=P.rows.find(r=>r.ret>=1); return r?r.d:null; } catch(e){ return null; } }
function FI_(){ if (!S.fi) S.fi={start:12000, from:'2026-11', monthly:1100, r:.07, infl:.03, target:1500000, age0:26, ageEnd:55, inv:[], bal:[]}; const F=S.fi; F.inv ||= []; F.bal ||= []; return F; }
const ymAdd=(ym,n)=>{ const [y,m]=ym.split('-').map(Number), t=y*12+(m-1)+n; return `${Math.floor(t/12)}-${String(t%12+1).padStart(2,'0')}`; };
const ymDiff=(a,b)=>{ const [ya,ma]=a.split('-').map(Number), [yb,mb]=b.split('-').map(Number); return (yb-ya)*12+(mb-ma); };
function fiMonthly(F,k){ const yr=Math.floor(k/12); return F.monthly*Math.pow(1.1,Math.min(yr,15))*Math.pow(1.05,Math.max(0,yr-15)); }   // k = months since start (0-based)
function fiPlanAt(ym){ const F=FI_(), n=Math.max(0,ymDiff(F.from,ym)+1); let b=F.start; for (let k=0;k<n;k++) b=b*(1+F.r/12)+fiMonthly(F,k); return b; }   // planned value at the end of month ym
function fiActual(){ try { const L=(S.money.links||{}).ret||[], A=(S.money.budget?.accounts||[]).filter(a=>a.bal!=null&&L.includes(a.name)); if (A.length) return {v:A.reduce((t,a)=>t+a.bal,0), asOf:A.map(a=>a.asOf).filter(Boolean).sort().pop()||TODAY, linked:1}; } catch(e){}
  const F=FI_(), last=F.bal.slice().sort((a,b)=>a.d.localeCompare(b.d)).pop(); if (last) { const since=F.inv.filter(x=>x.d>last.d).reduce((a,x)=>a+(+x.amt||0),0); return {v:(+last.v||0)+since, asOf:last.d}; } return {v:F.start+F.inv.reduce((a,x)=>a+(+x.amt||0),0), asOf:null}; }
function fiAt55(){ const F=FI_(), n=(F.ageEnd-F.age0)*12; let b=F.start; for (let k=0;k<n;k++) b=b*(1+F.r/12)+fiMonthly(F,k); return {fut:b, today:b/Math.pow(1+F.infl,F.ageEnd-F.age0)}; }
function fiThisMonth(){ const F=FI_(), ym=TODAY.slice(0,7), k=Math.max(0,ymDiff(F.from,ym)), need=ymDiff(F.from,ym)<0?0:fiMonthly(F,k), got=F.inv.filter(x=>x.d.slice(0,7)===ym).reduce((a,x)=>a+(+x.amt||0),0); return {need, got, ym, raiseOn:ymAdd(F.from,(Math.floor(k/12)+1)*12)}; }
function fiInvest(e){ e.preventDefault(); const a=+e.target.amt.value||0; if (a<=0) return false; FI_().inv.push({id:uid(), d:TODAY, amt:a}); commit(); toast(`📈 ${money0(a)} invested`); return false; }
function fiBal(e){ e.preventDefault(); const v=+e.target.v.value; if (!(v>=0)) return false; FI_().bal.push({id:uid(), d:TODAY, v}); commit({skipXp:true}); toast('Balance updated'); return false; }
function fiSet(k,v){ const F=FI_(); if (k==='monthly') F.monthly=Math.max(0,+v||0); if (k==='start') F.start=Math.max(0,+v||0); if (k==='from' && /^\d{4}-\d{2}$/.test(v)) F.from=v; commit({skipXp:true}); }
function fiMilestones(){ const F=FI_(), V=(S.vision ||= {milestones:[]}); V.milestones ||= []; if (V.milestones.some(m=>m.fi)) return 0; let n=0;
  for (const y of [2027,2028,2029,2030,2031]){ const v=Math.round(fiPlanAt(y+'-12')/1000), mo=Math.round(fiMonthly(F,Math.max(0,ymDiff(F.from,y+'-06')))/10)*10; V.milestones.push({id:uid(), year:String(y), track:'financial', text:`Portfolio $${v}K · investing $${mo.toLocaleString()}/mo automatically (Mom's roadmap)`, done:false, fi:1}); n++; }
  (S.dl ||= []); for (const y of [2027,2028,2029,2030,2031]) if (!S.dl.some(x=>x.fi===y)) S.dl.push({id:uid(), d:`${y}-10-15`, text:'Yearly money check-in: raise monthly investing 10%, check emergency fund & debt, compare portfolio to the plan, review fees', type:'money', done:'', fi:y});
  return n; }
function fiGoal2027(){ const F=FI_(), Y=(S.years['2027'] ||= {objectives:[]}); if (Y.objectives.some(o=>o.fi)) return toast('Already in your 2027 goals');
  Y.objectives.push({id:uid(), fi:1, track:'financial', title:'Financial independence: build the foundation', why:'Mom’s roadmap — $1.5M in today’s dollars by 55 starts with the habit, not the amount.', done:'Investing every month on autopilot, cards at $0, emergency fund full, portfolio on the line.', krs:[
    {id:uid(), text:'Months invested on plan', target:12, current:0, unit:'', src:'fimonths', base:0},
    {id:uid(), text:'Portfolio ($)', target:Math.round(fiPlanAt('2027-12')/100)*100, current:0, unit:'$', src:'fiport', base:0},
    {id:uid(), text:'Discover + Savor paid to $0', target:1, current:0, unit:''},
    {id:uid(), text:'Emergency fund full', target:1, current:0, unit:''},
    {id:uid(), text:`Raise monthly investing to ${money0(Math.round(fiMonthly(F,12)/10)*10)} (Oct)`, target:1, current:0, unit:'', due:'2027-10-31'}]});
  commit({skipXp:true}); toast('🎯 Added to your 2027 goals'); }
function fiCard(){ try { const F=FI_(), A=fiActual(), ym=TODAY.slice(0,7), plan=ymDiff(F.from,ymAdd(ym,-1))<0?F.start:fiPlanAt(ymAdd(ym,-1)), M=fiThisMonth(), P=fiAt55(), gap=A.v-plan, pct=Math.max(0,Math.min(1,A.v/F.target));
  const started=ymDiff(F.from,ym)>=0;
  return `<div class="card sec fi-card"><div class="hdr"><h2>🏁 Financial independence</h2><span class="sub">$1.5M by ${F.ageEnd}</span></div>
    <div class="fi-row"><div><small>Portfolio now</small><b class="num">${money0(A.v)}</b><em>${A.asOf?'updated '+nice(A.asOf):'starting balance'}</em></div><div><small>Plan says</small><b class="num">${money0(plan)}</b><em style="color:${gap>=0?'var(--good)':'var(--warn)'}">${gap>=0?'on track':money0(-gap)+' behind'}</em></div></div>
    <div class="bar" style="height:6px;margin:10px 0 4px"><b style="width:${(pct*100).toFixed(1)}%"></b></div><div class="sub" style="font-size:11.5px">${(pct*100).toFixed(1)}% of the way · at this plan you reach ${money0(P.today)} (today’s $) at ${F.ageEnd}</div>
    <div class="fi-m"><div><b>${started?`This month: ${money0(M.got)} of ${money0(M.need)}`:`Starts ${nice(F.from+'-01')}`}</b><small>${(()=>{ const f=fiFundedFrom(); return f?`your money plan funds it from ${MON3[+f.slice(5,7)-1]} ${f.slice(0,4)} (after cards, taxes &amp; emergency fund) · `:'your money plan doesn’t reach it yet with the checks on file · '; })()}next raise ${MON3[+M.raiseOn.slice(5,7)-1]} ${M.raiseOn.slice(0,4)} → ${money0(fiMonthly(F,Math.max(0,ymDiff(F.from,M.raiseOn))))}/mo</small></div>${started&&M.got>=M.need?'<span class="chip" style="color:var(--good)">✓ done</span>':''}</div>
    <form class="row" style="gap:6px;margin-top:8px;flex-wrap:nowrap" onsubmit="return fiInvest(event)"><input class="inp num" name="amt" type="number" min="1" step="any" placeholder="$ invested" value="${started&&M.need>M.got?Math.round(M.need-M.got):''}" style="flex:1;min-width:0"><button class="btn sm">📈 Log</button></form>
    <details class="fi-more"><summary class="sub">Update balance · settings · Mom’s milestones</summary>
      <form class="row" style="gap:6px;margin-top:8px;flex-wrap:nowrap" onsubmit="return fiBal(event)"><input class="inp num" name="v" type="number" min="0" step="any" placeholder="real balance from ${ME.broker}" style="flex:1;min-width:0"><button class="btn ghost sm">Update</button></form>
      <div class="row" style="gap:6px;margin-top:8px;flex-wrap:nowrap;align-items:center"><span class="sub" style="font-size:12px;white-space:nowrap">Monthly to start</span><input class="inp num" type="number" min="0" value="${F.monthly}" onchange="fiSet('monthly',this.value)" style="flex:1;min-width:0"><span class="sub" style="font-size:12px;white-space:nowrap">Start</span><input class="inp num" type="number" min="0" value="${F.start}" onchange="fiSet('start',this.value)" style="flex:1;min-width:0"></div>
      <div class="row" style="gap:6px;margin-top:8px;flex-wrap:nowrap;align-items:center"><span class="sub" style="font-size:12px;white-space:nowrap">Start investing in</span><input class="inp" type="month" value="${F.from}" onchange="fiSet('from',this.value)" style="flex:1;min-width:0"></div>
      <div class="fi-ms">${[2027,2028,2029,2030,2031].map(y=>`<div><span>End of ${y}</span><b class="num">${money0(fiPlanAt(y+'-12'))}</b><small>${money0(fiMonthly(F,Math.max(0,ymDiff(F.from,y+'-06'))))}/mo</small></div>`).join('')}</div>
      <div class="row" style="gap:6px;margin-top:8px">${(S.years['2027']?.objectives||[]).some(o=>o.fi)?'':`<button class="btn ghost sm" onclick="fiGoal2027()">🎯 Add to 2027 goals</button>`}</div>
      <div class="help keep" style="margin-top:8px">Projection, not a promise: 7%/yr, 3% inflation, +10%/yr for 15 years then +5%. Investing starts once the cards are $0 and the emergency fund is full — ask a CPA which account (Roth, SEP-IRA, Solo 401(k)).</div></details></div>`; } catch(e){ return ''; } }
function vMoneyPlan(){ const b=moneyBits(); return `${netCard()}${cardsCard(b.P)}${goalsCard(b)}${vBills()}`; }
function netWorth(){ return (S.money.budget?.accounts||[]).filter(a=>a.bal!=null).reduce((a,x)=>a+x.bal,0); }
function netCard(){ const B=S.money.budget, A=(B.accounts||[]).filter(a=>a.bal!=null), sum=k=>A.filter(a=>acctKind(a)===k).reduce((t,a)=>t+a.bal,0), cash=sum('cash'), inv=sum('invest'), debt=-sum('debt'), net=cash+inv-debt;
  const when=B.syncedAt?(B.syncedDay===TODAY?'today':nice(B.syncedDay)):'never';
  return `<div class="card sec"><div class="row between" style="align-items:flex-start"><div><div class="tag">Net worth</div><b class="num nw-big" style="color:${net<0?'var(--bad)':'var(--good)'}">${net<0?'−':''}${money0(Math.abs(net))}</b></div></div>
    <div class="nw-3"><span><b class="num" style="color:var(--good)">${money0(cash)}</b><small>cash</small></span><span><b class="num">${money0(inv)}</b><small>invested</small></span><span><b class="num" style="color:var(--bad)">${money0(debt)}</b><small>owed</small></span></div>
    <details class="pc-edit"><summary>${(B.accounts||[]).length} accounts · history through ${(()=>{ const th=bankThrough(); return th?nice(th):'—'; })()}</summary>${(B.accounts||[]).map(a=>`<div class="row between" style="gap:8px;flex-wrap:nowrap;padding:7px 0;border-top:1px solid var(--line)"><span style="min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;font-size:14px">${esc(a.name)} <span class="sub" style="font-size:12px">${esc((a.inst||'').split(/ - /)[0])}</span></span><b class="num" style="${a.bal<0?'color:var(--bad)':''}">${a.bal==null?'—':(a.bal<0?'−':'')+money0(Math.abs(a.bal))}</b></div>`).join('')}${bankErr?`<div class="help keep note" style="color:var(--warn)">${esc(bankErr)}</div>`:''}</details></div>`; }
function cardsCard(P){ const L=cardList(); if(!L.length) return ''; const tot=L.reduce((t,c)=>t+c.bal,0), cz=P.rows.find(r=>r.cardsLeft!=null&&r.cardsLeft<=0.5), s=S.money.s;
  const meta={Savor:{lim:1000,min:+s.minCap1||25,due:27},Discover:{lim:3000,min:+s.minDisc||35,due:3}};
  return `<div class="card sec"><div class="hdr"><h2>💳 Cards</h2><span class="sub num">${money0(tot)} owed</span></div>
    ${L.map(c=>{ const m0=meta[c.name]||{lim:c.bal,min:0,due:null}, m={lim:c.limit||m0.lim, min:c.minDue!=null?c.minDue:m0.min, due:c.dueDate?+c.dueDate.slice(8):m0.due}, pct=clamp(c.bal/(m.lim||c.bal||1),0,1.2); return `<div class="cc-r"><div class="row between"><b>${esc(c.name)}</b><b class="num">${money0(c.bal)}<span class="sub" style="font-weight:500"> / ${money0(m.lim)}</span></b></div><div class="bar" style="height:8px;margin:6px 0 4px"><b style="width:${Math.min(100,Math.round(pct*100))}%;background:${pct>=1?'var(--bad)':'var(--accent)'}"></b></div><div class="sub" style="font-size:12px">min ${money0(m.min)}${m.due?` · due the ${m.due}${m.due===3?'rd':'th'}`:''}${pct>1?' · over limit':''}</div></div>`; }).join('')}
    <div class="sub" style="margin-top:8px">Every check's leftover goes here, smallest first, until both are $0.</div></div>`; }
function goalsCard(b){ const s=S.money.s, M=S.money, G=(M.growth ||= {target:10000}), inv=invNow(), ef=bal('ef'), eft=efTarget();
  const row=(ic,l,v,t,sub,k,col)=>`<div class="gl-r"><div class="row between"><span>${ic} <b>${l}</b></span><b class="num">${money0(v)}<span class="sub" style="font-weight:500"> / ${k==='growth'?`<input class="inp num" type="number" inputmode="decimal" value="${t}" style="width:84px;padding:2px 6px;display:inline-block" onchange="S.money.growth.target=+this.value||10000;commit({skipXp:true})">`:money0(t)}</span></b></div><div class="bar" style="height:8px;margin:6px 0 4px"><b style="width:${Math.round(clamp(v/(t||1),0,1)*100)}%;background:${col}"></b></div>${sub?`<div class="sub" style="font-size:12px">${sub}</div>`:''}</div>`;
  return `<div class="card sec"><div class="hdr"><h2>Goals</h2><button class="btn ${mAdj?'':'ghost'} sm" onclick="mAdj=!mAdj;render()">${mAdj?'Done':'Edit'}</button></div>
    ${mAdj?`<div class="settings"><label>Emergency fund now<input class="inp num" type="number" value="${ef}" onchange="setMoney('efNow',this.value)"></label><label>House fund now<input class="inp num" type="number" value="${+s.houseNow||0}" onchange="setMoney('houseNow',this.value)"></label></div>`:''}
    ${row('🛡️','Emergency fund',ef,eft,'starts after the cards and taxes','emergency','var(--good)')}
    ${row('🌱',(ME.broker),inv,G.target,cardDebt()>0.5?'Roth deposits resume once the cards and taxes are done':'','growth','var(--accent2)')}
    ${(bal('house'))>0?row('🏡','House',bal('house'),0,'','house','var(--warn)'):''}</div>`; }
function vMoneyTaxes(){ const b=moneyBits(), s=S.money.s, sh=taxShortApril(); return `${taxDebtCard()}${taxCard()}
  ${taxBehind()>0.5?`<div class="help sec keep" style="margin:-6px 4px 12px">Catch-up starts once the cards hit $0.</div>`:''}
  ${b.taxFold}${datumCard()}${vDeduct()}`; }
function vMoneyOverview(){ const b=moneyBits(), F=flexNow(), m=TODAY.slice(0,7), inc=incomeBy(m+'-01',TODAY), inTot=Object.values(inc).reduce((a,v)=>a+v,0);
  const out=S.money.budget.txns.filter(t=>t.d.startsWith(m)&&t.amt<0&&['flex','fixed','deduct'].includes(t.cat)).reduce((a,t)=>a-t.amt,0), nx=b.P.rows[0];
  const cz=(()=>{ const r=b.P.rows.find(r=>r.cardsLeft!=null&&r.cardsLeft<=0.5); return r?nice(r.d):''; })();
  const tile=(tab,big,small,col)=>`<button class="stat ov-t" onclick="setMoneyTab('${tab}')"><b class="num" style="${col?'color:'+col:''}">${big}</b><small>${small}</small></button>`;
  return `${moneyQuestsCard()}${acctDash()}
    <div class="card sec"><div class="hdr"><h2>${parseD(m+'-01').toLocaleDateString('en-US',{month:'long'})}</h2><span class="sub">in vs out</span></div>
      <div class="home3"><div><b class="num" style="color:var(--good)">${money0(inTot)}</b><small>in</small></div><div><b class="num" style="color:var(--bad)">${money0(out)}</b><small>out</small></div><div><b class="num" style="color:${inTot-out<0?'var(--bad)':'var(--good)'}">${inTot-out<0?'−':'+'}${money0(Math.abs(inTot-out))}</b><small>net</small></div></div></div>
    <div class="grid g2 sec ov-grid">${tile('income', nx?money0(nx.amt):'—', nx?'next check · '+nice(nx.d):'no check scheduled', 'var(--good)')}${tile('spending', F?money0(Math.max(0,F.left)):'—', 'safe to spend', F&&F.left<0?'var(--bad)':'')}${tile('plan', money0(cardDebt()), cz?'cards · $0 by '+cz:'on credit cards', 'var(--accent)')}${tile('plan', money0(invNow()), (ME.broker+" · growth goal"), '')}</div>`; }

// "It arrived": land the next check on the day it came, then re-plan every check after it every 2 weeks from that day
// keep what's still owed the same, re-cut into equal checks every 14 days from the day this one landed
function replanBiweekly(c, d, per){ per=+per||+S.money.s.payAmt||4000; const a=c.amt;
  const rest=S.money.checks.filter(x=>!x.got).sort((x,y)=>x.d.localeCompare(y.d)); let owed=rest.reduce((t,x)=>t+x.amt,0) - Math.max(0,a-(c.expAmt||a));
  S.money.s.planInvs=[...new Set([...(S.money.s.planInvs||[]), ...[c,...rest].flatMap(x=>(x.note||'').match(/INV-\d+/g)||[])])]; S.money.s.payAmt=per;
  S.money.checks=S.money.checks.filter(x=>x.got); let k=1;
  while (owed>0.5 && k<200){ const amt=Math.min(per, Math.round(owed*100)/100); S.money.checks.push({id:uid(), d:addDays(d,14*k), amt, note:ME.ag+' · every 2 weeks'}); owed-=amt; k++; }
  S.money.checks.sort((x,y)=>x.d.localeCompare(y.d)); S.money.s.payEvery=14; S.money.s.payFrom=d; }
function checkArrived(id){ const c=S.money.checks.find(c=>c.id===id); if(!c) return; const d=document.getElementById('arrD')?.value||TODAY, a=+document.getElementById('arrA')?.value||c.amt, per=+document.getElementById('arrP')?.value||a;
  if (!/^\d{4}-\d{2}-\d{2}$/.test(d) || d>TODAY) return toast('Pick the day it arrived');
  c.got=true; c.gotOn=d; c.d=d; if (Math.abs(a-c.amt)>1) c.expAmt=c.amt; c.amt=a; c.verified=false; c.note=(c.note||'')+' · marked by hand'; c.split=splitFor(c); c.done={}; delete c.dismissed;
  const kr=S.quarters[quarterOf(d)]?.objectives.find(o=>o.track==='modeling')?.krs.find(k=>/checks received/i.test(k.text)&&!k.src); if(kr) kr.current++;
  replanBiweekly(c, d, per);
  commit(); confetti(); toast(`Logged ${money0(a)} on ${nice(d)} · next ${nice(addDays(d,14))}, then every 2 weeks`); }

/* b218 money: one ordered page — what landed, what's next (no guessed amounts), what's due, debt, goals */
function bankThrough(){ const T=(S.money.budget?.txns||[]); let m=''; for (const t of T) if (t.d>m) m=t.d; return m; }
function freshLine(){ const B=S.money.budget, th=bankThrough(), age=th?daysBetween(th,TODAY):null;
  return `<div class="mn-fresh"><span>🏦 Bank data through <b>${th?nice(th):'—'}</b>${age>2?` <em>· banks lag 2–4 days</em>`:''}</span><button class="btn ghost sm" onclick="bankRefresh(true)" ${bankBusy?'disabled':''}>${bankBusy?'…':'↻'}</button></div>${bankErr?`<div class="help keep note" style="color:var(--warn);margin:-4px 6px 10px">${esc(bankErr)}</div>`:''}`; }
function lastLanded(){ return S.money.checks.filter(c=>c.got).sort((a,b)=>(b.gotOn||b.d).localeCompare(a.gotOn||a.d))[0]; }
function nextCheckCard(P){ const nx=P.rows[0]; if (!nx) return `<div class="card sec"><div class="tag">Next check</div><div class="sub" style="margin-top:6px">Nothing expected.</div></div>`;
  const dd=daysBetween(TODAY,nx.d), ll=lastLanded(), owe=agencyOwed();
  const nn=P.rows[1], bills=Math.round(nx.bills||0), flex=Math.round(nx.flex||0), cd=cardDebt(), tb=taxBehind();
  const CL=cardList(), rest=[cd>0.5?['💳',CL[0]?CL[0].name:'Credit cards',CL.map(c=>`${c.name} ${money0(c.bal)}`).join(' → ')+' · smallest first']:null, tb>0.5?['📊','Tax catch-up',`${money0(tb)} behind`]:null, (bal('ef'))<efTarget()-.5?['🛡️','Emergency fund',`${money0(bal('ef'))} of ${money0(efTarget())}`]:null, ['🌱','Roth IRA','']].filter(Boolean);
  return `<div class="card sec nc-card">
    <div class="tag">Next check</div><b class="nc-when">${dd<0?'Any day now':dd===0?'Today':nice(nx.d)}</b><div class="sub">${dd<0?`was expected ${nice(nx.d)} · shows up here once the bank posts it`:dd===0?'expected today':`expected in ${dd} days`}</div>
    <div class="nc-amt">Amount: <b>unknown until it lands</b></div>
    <div class="nc-ref">${ll?`<span>Last check <b class="num">${money0(ll.amt)}</b> · ${nice(ll.gotOn||ll.d)}</span>`:''}${owe>0.5?`<span>${ME.ag} still owes you <b class="num">${money0(owe)}</b></span>`:''}</div>
    <div class="tag" style="margin:14px 0 6px">When it lands</div>
    <ol class="nc-steps">
      <li><span>📊</span><b>Taxes</b><em>32% of it</em><small>Tax Buffer</small></li>
      <li><span>🏠</span><b>Bills</b><em class="num">${money0(bills)}</em><small>${nx.billNames&&nx.billNames.length?'due before the next check: '+esc(nx.billNames.join(', '))+' + groceries':'groceries until the next check'}</small></li>
      <li><span>🛍️</span><b>Spending</b><em class="num">${money0(flex)}</em><small>yours</small></li>
      <li><span>${rest[0][0]}</span><b>Everything left</b><em>→ ${rest[0][1]}</em><small>${rest[0][2]?rest[0][2]+' · ':''}${rest.length>1?'then '+rest.slice(1).map(r=>r[1].toLowerCase()).join(' → '):''}</small></li>
    </ol>
    ${payNoticeCard()?'':`<details class="pc-edit"><summary>Already in your bank?</summary><div class="sub" style="margin:6px 0 2px">Bank feed runs ~4 days behind.</div>${landForm()}</details>`}
    <details class="pc-edit"><summary>Change expected date</summary><div class="row" style="gap:6px;margin-top:8px;flex-wrap:wrap"><input class="inp" type="date" value="${nx.d}" style="width:auto" onchange="setCheckDate('${nx.id}',this.value)" aria-label="Expected date"><button class="btn sm" id="landed-${nx.id}" onclick="verifyLanded('${nx.id}')">Check bank</button>${unverifiedId===nx.id?`<button class="btn ghost sm" onclick="markGot('${nx.id}',true)">Mark landed</button>`:''}</div></details></div>`; }
function dueSoonCard(days=14){ const s=S.money.s, end=addDays(TODAY,days);
  const rows=[...BILLS,...CARDS].map(b=>{ const paid=billPaidThisCycle(b), due=billDueThisMonth(b.day), late=!paid&&due<TODAY, next=paid?billNext(b.day,addDays(due,1)):late?due:due; return {...b, amt:+s[b.key]||0, paid, late, next}; })
    .filter(r=>!r.paid && r.next<=end).sort((a,b)=>a.next.localeCompare(b.next));
  const tot=rows.reduce((a,r)=>a+r.amt,0);
  return `<div class="card sec"><div class="hdr"><h2>Due next 2 weeks</h2><span class="sub num">${money0(tot)}</span></div>
    ${rows.length?`<div class="du-list">${rows.map(r=>{ const dd=daysBetween(TODAY,r.next); return `<div class="du-r"><span class="du-d ${r.late||dd<=3?'hot':''}"><b>${parseD(r.next).toLocaleDateString('en-US',{month:'short'})}</b>${parseD(r.next).getDate()}</span><span class="du-n"><b>${r.icon} ${esc(r.name.replace(/ minimum$/,' card'))}</b><small>${r.late?(r.auto?'not seen in the bank yet':'was due — pay it'):dd===0?'today':dd===1?'tomorrow':'in '+dd+' days'} · ${r.auto?'autopay':'pay by hand'}</small></span><b class="num">${money0(r.amt)}</b></div>`; }).join('')}</div>`:'<div class="sub">Nothing due in the next 2 weeks.</div>'}
    <button class="btn ghost sm" style="margin-top:10px;width:100%;justify-content:center" onclick="setMoneyTab('accounts');setTimeout(()=>document.getElementById('billsAll')?.scrollIntoView({behavior:'smooth'}),60)">All bills</button></div>`; }
/* ===================== On schedule? (b260): each bucket, real account balance vs the plan ===================== */
// buckets read your real accounts when they're linked; otherwise the number you keep in the app
const SB=[['tax','📊','Tax Buffer'],['ef','🛡️','Emergency fund'],['cards','💳','Credit cards'],['house','🏡','House fund'],['ret','📈','Investing (FI plan)']];
function sbAccts(){ return (S.money.budget?.accounts||[]).filter(a=>a.bal!=null); }
function sbLinks(){ const M=S.money, A=sbAccts(), L=(M.links ||= {}); const has=k=>Array.isArray(L[k]);
  if (!has('tax')) L.tax=A.filter(a=>/performance savings|\b360\b|tax/i.test(a.name)).map(a=>a.name);
  if (!has('ef')) L.ef=A.filter(a=>/emergency|high.?yield|hysa/i.test(a.name)&&!L.tax.includes(a.name)).map(a=>a.name);
  if (!has('house')) L.house=A.filter(a=>/house|home/i.test(a.name)&&acctKind(a)!=='debt').map(a=>a.name);
  if (!has('ret')) L.ret=[];   // you choose: the FI plan's start ($12K) may include accounts the bank feed doesn't see (old 401(k))
  return L; }
// b281: one account can hold more than one bucket (e.g. Tax Buffer + Emergency fund in the same savings). Its balance is split in priority order — Tax first (up to what you owe), then Emergency fund (up to its target), then House — never counted twice.
function taxNeedRaw(){ try { const s=S.money.s, taxable=Math.max(0,taxReceived()+datumInc('2026-01-01')-dedTotal('2026-01-01')); return Math.max(0,taxable*s.taxRate-taxPaidSince()); } catch(e){ return 0; } }
function sbShare(){ const L=sbLinks(), A=sbAccts(), out={tax:0,ef:0,house:0}, used={}, cap={tax:taxNeedRaw(), ef:efTarget(), house:Infinity};
  for (const a of A){ const ks=['tax','ef','house'].filter(k=>(L[k]||[]).includes(a.name)); if (!ks.length) continue; let left=Math.abs(a.bal);
    ks.forEach((k,i)=>{ const take=i===ks.length-1?left:Math.min(left, Math.max(0,cap[k]-out[k])); out[k]+=take; left-=take; (used[k] ||= []).push(a.name+(ks.length>1?' (shared)':'')); }); }
  return {out, used}; }
function bal(k){ try { return sbActual(k).v; } catch(e){ const s=S.money.s; return +({tax:s.taxBufNow, ef:s.efNow, house:s.houseNow}[k])||0; } }
function sbActual(k){ const L=sbLinks(), A=sbAccts(), s=S.money.s, linked=(L[k]||[]).map(n=>A.find(a=>a.name===n)).filter(Boolean), sum=(['tax','ef','house'].includes(k)&&linked.length)?sbShare().out[k]:linked.reduce((t,a)=>t+Math.abs(a.bal),0);
  if (k==='cards') return {v:cardDebt(), src:'your card balances'};
  if (linked.length) return {v:sum, src:linked.map(a=>a.name.replace(/\s*····\d+/,'')).join(' + ')+(linked.some(a=>['tax','ef','house'].filter(x=>(L[x]||[]).includes(a.name)).length>1)?' · shared, split by priority':'')};
  const man={tax:+s.taxBufNow||0, ef:+s.efNow||0, house:+s.houseNow||0, ret:(()=>{ try { return fiActual().v; } catch(e){ return 0; } })()}[k];
  return {v:man, src:'number in the app'}; }
// the schedule: the plan as it stood when you started tracking, frozen so "behind" means something
function sbBaseline(){ const s=S.money.s; return {v:2, at:TODAY, start:{tax:sbActual('tax').v, ef:sbActual('ef').v, cards:cardDebt(), house:sbActual('house').v, ret:sbActual('ret').v}, rows:[]}; }
function sbSched(){ const M=S.money; if (!M.sched || M.sched.v!==2) M.sched=sbBaseline(); return M.sched; }
// what the checks that landed since the schedule started were supposed to send to each bucket
function sbSince(k){ const B=sbSched(); return (S.money.checks||[]).filter(c=>c.got&&c.split&&(c.gotOn||c.d)>=B.at).reduce((t,c)=>t+(k==='tax'?(+c.split.tax||0):k==='cards'?(+c.split.cards||0):(+c.split[k]||0)),0); }
function sbPlan(k){ const B=sbSched(), st=+B.start[k]||0;
  if (k==='cards') return Math.max(0, st-sbSince('cards'));
  if (k==='tax') return st+sbSince('tax')-(S.money.taxPaid||[]).filter(p=>p.d&&p.d>=B.at).reduce((a,p)=>a+(+p.amt||0),0);
  return st+sbSince(k); }
function sbRows(){ return SB.map(([k,ic,n])=>{ const A=sbActual(k), plan=sbPlan(k); if (plan==null) return null; const lowGood=k==='cards', diff=lowGood?plan-A.v:A.v-plan, tol=Math.max(25,Math.abs(plan)*.03);
    const st=Math.abs(diff)<=tol?'on':diff>0?'ahead':'behind'; return {k,ic,n,v:A.v,src:A.src,plan,diff,st}; }).filter(r=>r && !(r.k==='house' && !r.v && !r.plan)); }
let sbEdit=false;
function sbLink(k, name, on){ const L=sbLinks(); L[k]=(L[k]||[]).filter(n=>n!==name); if (on) L[k].push(name); commit({skipXp:true}); }
function sbReset(){ S.money.sched=sbBaseline(); commit({skipXp:true}); toast('📅 New schedule from today'); }
// b278: each bucket's goal + when the plan gets there, so the card shows how far you are from the plan AND from the finish line
function sbGoal(k){ try { const P=projection().rows, B=sbSched(), s=S.money.s, when=f=>{ const r=P.find(f); return r?nice(r.d):null; };
  if (k==='tax'){ const T=taxState(), short=taxShortApril(); return {goal:T.need, label:'2026 tax bill', by:'Apr 15', note:short>1?`On this plan you’re ${money0(short)} short by Apr 15 — the catch-up only gets what’s left after bills, spending and cards.`:'On this plan the 2026 bill is covered by Apr 15.', warn:short>1}; }
  if (k==='ef'){ const G=efTarget(); return {goal:G, label:'6-month fund', by:when(r=>r.efBal>=G-1)||'after the plan'}; }
  if (k==='cards'){ const st=Math.max(B.start.cards||0, cardDebt()); return {goal:st, label:'paid off', by:when(r=>r.cardsLeft<=0.5)||'—', paid:true, start:st}; }
  if (k==='house'){ const G=+s.houseTarget||0; return G?{goal:G, label:'house fund', by:when(r=>r.houseBal>=G-1)||'later'}:null; }
  if (k==='ret'){ const f=fiFundedFrom(), F=FI_(); return {goal:0, label:'Mom’s FI plan', by:f?'starts '+MON3[+f.slice(5,7)-1]+' '+f.slice(0,4):'not reached yet', note:f?`Investing starts when the cards, tax catch-up and emergency fund are done — the plan gets there ${MON3[+f.slice(5,7)-1]} ${f.slice(0,4)}.`:'Investing starts after cards, the tax catch-up and the full emergency fund — the checks on file don’t get there yet.'}; }
  } catch(e){} return null; }
function sbBar(r){ const G=sbGoal(r.k); if (!G) return ''; if (!(G.goal>0)) return G.note?`<div class="sb-v"><span><b class="num">${money0(r.v)}</b> now</span><span>${esc(G.by||'')}</span></div><div class="sb-note">${G.note}</div>`:'';
  const v=G.paid?Math.max(0,G.start-r.v):r.v, pl=G.paid?Math.max(0,G.start-r.plan):r.plan, top=Math.max(G.goal,v,pl,1), pc=x=>Math.max(0,Math.min(100,x/top*100));
  const gap=pl>v?`<i class="sb-gap" style="left:${pc(v)}%;width:${pc(pl)-pc(v)}%"></i>`:'';
  return `<div class="sb-bar ${r.st}"><b style="width:${pc(v)}%"></b>${gap}<em style="left:${pc(pl)}%" title="plan today"></em></div>
    <div class="sb-v"><span><b class="num">${money0(v)}</b> ${G.paid?'paid off':'saved'}</span><span>goal <b class="num">${money0(G.goal)}</b> · ${esc(G.label)}${G.by?` · ${esc(G.by)}`:''}</span></div>
    ${r.st==='behind'?`<div class="sb-miss">Missing <b class="num">${money0(Math.abs(r.diff))}</b> vs the plan — ${r.k==='cards'?`pay ${money0(Math.abs(r.diff))} more toward cards`:`move ${money0(Math.abs(r.diff))} into ${esc(r.n)}`} to catch up</div>`:''}
    ${G.note?`<div class="sb-note ${G.warn?'warn':''}">${G.note}</div>`:''}`; }
function schedCard(){ try { const R=sbRows(); if (!R.length) return ''; const B=sbSched(), behind=R.filter(r=>r.st==='behind').length, A=sbAccts();
  return `<div class="card sec sb-c"><div class="hdr"><h2>📅 On schedule?</h2><span class="row" style="gap:6px"><span class="sub">${behind?`${money0(R.filter(r=>r.st==='behind').reduce((a,r)=>a+Math.abs(r.diff),0))} missing`:'all on track'}</span><button class="btn ${sbEdit?'':'ghost'} sm" onclick="sbEdit=!sbEdit;render()">${sbEdit?'Done':'Link accounts'}</button></span></div>
    ${R.map(r=>`<div class="sb-r"><div class="row between" style="flex-wrap:nowrap;gap:8px"><span style="min-width:0"><b>${r.ic} ${r.n}</b><small>${esc(r.src)}</small></span><span class="sb-chip ${r.st}">${r.st==='on'?'on track':`${r.st} ${money0(Math.abs(r.diff))}`}</span></div>
      ${sbBar(r)||`<div class="sb-v"><span><b class="num">${money0(r.v)}</b> now</span><span>plan today <b class="num">${money0(r.plan)}</b></span></div>`}
      ${sbEdit&&r.k!=='cards'?`<div class="sb-l">${A.length?A.filter(a=>acctKind(a)!=='debt').map(a=>{ const on=(sbLinks()[r.k]||[]).includes(a.name); return `<button class="${on?'on':''}" onclick="sbLink('${r.k}',${JSON.stringify(a.name).replace(/"/g,'&quot;')},${!on})">${on?'✓ ':''}${esc(a.name.replace(/\s*····\d+/,''))}</button>`; }).join(''):'<small class="sub">No bank accounts synced yet</small>'}</div>`:''}</div>`).join('')}
    <div class="help keep" style="margin-top:8px">Bar = how far you are toward the goal · white line = where you should be from the checks that actually landed since ${nice(B.at)} (a smaller check lowers the line, it doesn’t make you “behind”) · red stripes = money a check covered that hasn’t been moved. Linked buckets read your real bank balances. ${sbEdit?`<button class="linkbtn" onclick="sbReset()">Start a new schedule from today</button>`:''}</div></div>`; } catch(e){ return ''; } }

/* ---- b280: the bottom line — the order your money goes, where each step stands, and the three answers that matter ---- */
function bottomLine(){ try { const P=projection(), s=S.money.s, R=P.rows, mon=d=>d?MON3[+d.slice(5,7)-1]+' '+d.slice(0,4):null, last=R.length?R[R.length-1].d:TODAY;
  const short=taxShortApril(), cardsOff=cardDebt()<1?'DONE':(R.find(r=>r.cardsLeft<=0.5)||{}).d, efT=efTarget(), efNow=sbActual('ef').v, efFull=efNow>=efT-1?TODAY:(R.find(r=>r.efBal>=efT-1)||{}).d, fi=fiFundedFrom(), fiRow=fi&&R.find(r=>r.d===fi), acct=fiRow?(fiRow.retLabel==='SEP'?'SEP-IRA':'Roth IRA'):(retAcctFor(fi||last)==='SEP'?'SEP-IRA':'Roth IRA');
  const steps=[['📊','Tax · 32.2% of every check','always','on','tax'],['🏠','Bills due before the next check','always','on'],['🛍️',`Spending · ${money0(s.flexPerCheck)}/check`,'always','on'],
    ['💳',`Credit cards → $0 · ${money0(cardDebt())} left`,cardsOff==='DONE'?'done':cardsOff?'paid off '+nice(cardsOff):'not on this plan',cardsOff==='DONE'?'done':'now','cards'],
    ...(TD_().length?[(()=>{ const t=tdTotal(), clr=(R.find(r=>r.oldLeft!=null&&r.oldLeft<=0.5)||{}).d; return ['🧾',`Old tax bills → $0 · ${money0(t)} left`, t<1?'done':clr?'paid off '+nice(clr):'needs a payment plan', t<1?'done':cardsOff==='DONE'?(clr?'now':'warn'):'next']; })()]:[]),
    ['🧾','2026 tax catch-up',taxBehind()<1?'done':short>1?`${money0(short)} short by Apr 15`:'covered by Apr 15',taxBehind()<1?'done':short>1?'warn':'now','tax'],
    ['🛡️',`Emergency fund → ${money0(efT)}`,efFull===TODAY?'done':efFull?'full '+mon(efFull):'not before '+mon(last),efFull===TODAY?'done':'next','ef'],
    ...(sbRows().some(r=>r.k==='house')?[['🏡','House fund',(()=>{ const r=sbRows().find(r=>r.k==='house'); return money0(r.v)+' saved'; })(),'next','house']]:[]),
    ['📈',`Investing · Mom’s FI plan · ${acct}`,fi?'starts '+mon(fi):'after '+mon(last),'next','ret']];
  const SR=Object.fromEntries(sbRows().map(r=>[r.k,r])), A=sbAccts(), miss=Object.values(SR).filter(r=>r.st==='behind').reduce((a,r)=>a+Math.abs(r.diff),0);
  const cur=steps.findIndex(x=>x[3]==='now'||x[3]==='warn');
  return `<div class="card sec bl-c"><div class="hdr"><h2>🧭 Bottom line</h2><span class="row" style="gap:6px">${miss>1?`<span class="sub" style="color:var(--bad)">${money0(miss)} missing</span>`:''}<button class="btn ${sbEdit?'':'ghost'} sm" onclick="sbEdit=!sbEdit;render()">${sbEdit?'Done':'Link accounts'}</button></span></div>
    <div class="bl-q">${[[short>1?'warn':'ok','Tax season',short>1?`${money0(short)} short by Apr 15`:'covered by Apr 15'],['','Investing starts',fi?mon(fi):'not before '+mon(last)],['','Goes into',acct]].map(([c,l,v])=>`<div class="${c}"><small>${l}</small><b>${v}</b></div>`).join('')}</div>
    <div class="tag" style="margin:12px 0 4px">The order every check goes</div>
    ${steps.map((x,i)=>{ const r=x[4]&&SR[x[4]], op=r&&blOpen===i, dot=r&&r.st==='behind'?'<i class="bl-dot"></i>':'';
      const head=`<span class="bl-n">${x[3]==='done'?'✓':i+1}</span><span class="bl-t">${x[0]} ${esc(x[1])}${dot}</span><em>${esc(x[2])}${r?' ›':''}</em>`;
      if (!r) return `<div class="bl-s ${x[3]} ${i===cur?'cur':''}">${head}</div>`;
      return `<button class="bl-s ${x[3]} ${i===cur?'cur':''}" onclick="blOpen=blOpen===${i}?null:${i};render()" aria-expanded="${op}">${head}</button>${op||sbEdit?`<div class="bl-d">${x[4]==='cards'&&op?`<div class="bl-cards">${cardList().map(cd=>{ const m=CARDS.find(z=>z.re.test(cd.name)); return `<div class="row between"><span>💳 <b>${esc(cd.name)}</b><small>${m?`minimum ${money0(+S.money.s[m.key]||0)} · due the ${m.day}${['st','nd','rd'][((m.day%10)-1)]&&![11,12,13].includes(m.day)?['st','nd','rd'][(m.day%10)-1]:'th'}${m.auto?' · autopay':' · pay by hand'}`:''}</small></span><b class="num">${money0(cd.bal)}</b></div>`; }).join('')}<div class="sub" style="font-size:12px;margin-top:4px">Extra goes to the smallest balance first.</div></div>`:''}<div class="row between" style="flex-wrap:nowrap;gap:8px"><small class="sub">${esc(r.src)}</small><span class="sb-chip ${r.st}">${r.st==='on'?'on track':`${r.st} ${money0(Math.abs(r.diff))}`}</span></div>${sbBar(r)||`<div class="sb-v"><span><b class="num">${money0(r.v)}</b> now</span><span>should be <b class="num">${money0(r.plan)}</b></span></div>`}${sbEdit&&r.k!=='cards'?`<div class="sb-l">${A.length?A.filter(a=>acctKind(a)!=='debt').map(a=>{ const on=(sbLinks()[r.k]||[]).includes(a.name); return `<button class="${on?'on':''}" onclick="sbLink('${r.k}',${JSON.stringify(a.name).replace(/"/g,'&quot;')},${!on})">${on?'✓ ':''}${esc(a.name.replace(/\s*····\d+/,''))}</button>`; }).join(''):'<small class="sub">No bank accounts synced yet</small>'}</div>`:''}</div>`:''}`; }).join('')}
    <div class="help keep" style="margin-top:8px">Each step only gets money once everything above it is covered. Tap a step to see where that bucket is vs where it should be (white line) and its goal; red = money a check covered that hasn’t moved yet. Checks on file through ${nice(last)}.</div></div>`; } catch(e){ return ''; } }
let blOpen=null;
function vMoneyNow(){ if (!S.money.m221) setTimeout(()=>{ try { m221(); } catch(e){} }, 0); try { moneyQuest(); cardKills(); } catch(e){} const b=moneyBits(); return `${moneyHead()}${payNoticeCard()}${bottomLine()}${wfTodo()}${leftoverCard(b.P)}${wishCard()}${moneyLinks()}`; }

/* ---- b277: paycheck history — what each check sent to each bucket, whether it moved, and how it compares to the schedule ---- */
const PH_B=[['tax','📊','Tax Buffer'],['ef','🛡️','Emergency fund'],['cu','🪙','Cushion'],['cards','💳','Credit cards'],['house','🏡','House fund'],['ret','📈','Investing'],['stay','🏦','Stays for bills + spending']];
let phOpen=null, phAll=false;
function phPlan(c){ return null; try { const B=sbSched(), d=c.gotOn||c.d; if (!B||!B.rows||d<B.at) return null; let i=-1, best=99; B.rows.forEach((r,j)=>{ const g=Math.abs(daysBetween(r.d,d)); if (g<best){ best=g; i=j; } }); if (i<0||best>6) return null;
    const cur=B.rows[i], prev=i>0?B.rows[i-1]:{tax:B.start.tax, ef:B.start.ef, cards:B.start.cards, house:B.start.house}, o={};
    for (const k of ['tax','ef','house']) if (cur[k]!=null&&prev[k]!=null) o[k]=Math.max(0,cur[k]-prev[k]);
    if (cur.cards!=null&&prev.cards!=null) o.cards=Math.max(0,prev.cards-cur.cards);
    o.ret=fiRetMonthly(d)/perMo(); return o; } catch(e){ return null; } }
function phMoved(c,k){ const D=c.done||{}; if (k==='cards'){ const A=cardAlloc(c); return A.length?A.every((_,i)=>D['card'+i])||!!D.cards:!!D.cards; } return !!D[k]; }
function phBank(c,k,amt){ try { const d=c.gotOn||c.d, T=(S.money.budget.txns||[]).filter(t=>t.amt<0&&t.d>=d&&t.d<=addDays(d,10)); return T.some(t=>Math.abs(-t.amt-amt)<=Math.max(3,amt*.02)); } catch(e){ return false; } }
function phRows(c){ const sp=c.split||{}, P=phPlan(c), age=daysBetween(c.gotOn||c.d,TODAY);
  const cardRows=(+sp.cards||0)>0.5?cardAlloc(c).map(([nm,a],i)=>({k:'card'+i,ci:i,ic:'💳',n:nm,amt:+a||0,plan:null,moved:!!(c.done||{})['card'+i]||!!(c.done||{}).cards,bank:phBank(c,'cards',+a||0),off:false,late:!((c.done||{})['card'+i]||(c.done||{}).cards)&&age>2})):[];
  const rows=PH_B.filter(([k])=>(+sp[k]||0)>0.5||(P&&P[k]>0.5&&k!=='stay')).map(([k,ic,n])=>{ const amt=+sp[k]||0, plan=P&&k!=='stay'?P[k]:null, moved=k==='stay'?true:phMoved(c,k), bank=k!=='stay'&&amt>0&&phBank(c,k,amt);
    const off=plan!=null&&Math.abs(amt-plan)>Math.max(25,plan*.1), late=!moved&&age>2;
    return {k,ic,n:k==='ret'&&sp.retLabel?sp.retLabel:n,amt,plan,moved,bank,off,late}; });
  const i=rows.findIndex(r=>r.k==='cards'); if (i>=0&&cardRows.length) rows.splice(i,1,...cardRows); return rows; }

/* ---- b283: bring paychecks back from a kept cloud copy — only the checks, nothing else rolls back ---- */
let ckBusy=false;
async function checksRecover(){ if (!dbHandle?.history || !dbHandle?.historyData) return toast('Open the app on your phone to do this'); if (ckBusy) return; ckBusy=true; toast('Looking through your saved copies…');
  try { const H=((await dbHandle.history('okr/state'))||[]).filter(h=>h.days>0).slice(0,40); const M=S.money, byId=Object.fromEntries((M.checks||[]).map(c=>[c.id,c]));
    const KEEP=['got','gotOn','d','amt','split','done','doneAt','note','verified','unsched','expAmt','dismissed'];
    for (const h of H){ let D=null; try { D=await dbHandle.historyData(h.id); } catch(e){ continue; } const old=(D&&D.money&&D.money.checks)||[]; if (!old.length) continue;
      const back=old.filter(c=>c.got && !(byId[c.id]&&byId[c.id].got));
      if (!back.length) continue;
      for (const c of back){ const cur=byId[c.id]; if (cur){ for (const k of KEEP) if (c[k]!==undefined) cur[k]=JSON.parse(JSON.stringify(c[k])); } else M.checks.push(JSON.parse(JSON.stringify(c))); }
      // upcoming checks that were planned in that copy but are gone now come back too (so "next check" is right again)
      const ids=new Set(M.checks.map(c=>c.id)); for (const c of old) if (!c.got && c.d>=TODAY && !ids.has(c.id) && !M.checks.some(x=>!x.got&&Math.abs(daysBetween(x.d,c.d))<4)) M.checks.push(JSON.parse(JSON.stringify(c)));
      M.checks.sort((a,b)=>a.d.localeCompare(b.d)); commit({skipXp:true}); ckBusy=false;
      return toast(`💵 Brought back ${back.length} paycheck${back.length===1?'':'s'} from the ${new Date(h.archived_at).toLocaleString('en-US',{month:'short',day:'numeric',hour:'numeric',minute:'2-digit'})} copy`); }
    toast('Every saved copy matches what you have — nothing to bring back'); } catch(e){ toast('Couldn’t reach your saved copies: '+String(e&&e.message||e).slice(0,60)); }
  ckBusy=false; }
let unGotArm=null;
function unGotAsk(id){ if (unGotArm!==id){ unGotArm=id; toast('Tap again to un-land this check (its split and ticks are cleared)'); setTimeout(()=>{ if (unGotArm===id) unGotArm=null; },4000); return; } unGotArm=null; unGot(id); }
function payHistCard(){ const C=(S.money.checks||[]).filter(c=>c.got).sort((a,b)=>(b.gotOn||b.d).localeCompare(a.gotOn||a.d)); if (!C.length) return '';
  const L=phAll?C:C.slice(0,5), flags=c=>{ if (!c.split) return {late:0,off:0,old:1}; const R=phRows(c); return {late:R.filter(r=>r.late).length, off:R.filter(r=>r.off).length}; };
  const nIssue=C.slice(0,6).filter(c=>{ const f=flags(c); return f.late||f.off; }).length;
  return `<div class="card sec ph-c"><div class="hdr"><h2>💵 Paychecks</h2><span class="sub">${nIssue?`${nIssue} to check`:'all moved'}</span></div>
    ${L.map(c=>{ const f=flags(c), op=phOpen===c.id, d=c.gotOn||c.d; return `<button class="ph-h" onclick="phOpen=phOpen==='${c.id}'?null:'${c.id}';render()" aria-expanded="${op}"><span><b>${nice(d)}</b><small>${esc((c.note||'').split(' · ')[0])}</small></span><span class="ph-s"><b class="num">${money0(c.amt)}</b><em class="${f.old?'':f.late?'late':f.off?'off':'ok'}">${f.old?(c.verified||/from bank/.test(c.note||'')?'✓ bank':'marked by hand'):f.late?`${f.late} not moved`:f.off?`${f.off} off plan`:'✓ done'}</em></span></button>
      ${op&&!c.split?`<div class="ph-b"><div class="help keep note">Landed before buckets were tracked, so there’s no split for this one.</div>${c.unsched&&S.money.checks.some(x=>!x.got)?`<select class="inp" style="margin-top:6px;font-size:13px" onchange="matchLanded('${c.id}',this.value)"><option value="">Which job was this for?</option>${S.money.checks.filter(x=>!x.got).slice(0,8).map(x=>`<option value="${x.id}">${nice(x.d)} · ${money0(x.amt)}</option>`).join('')}</select>`:''}<button class="linkbtn ph-undo" onclick="unGotAsk('${c.id}')">un-land this check</button></div>`:''}
      ${op&&c.split?`<div class="ph-b">${phRows(c).map(r=>`<div class="ph-r ${r.late?'late':r.off?'off':''}"><span class="ph-n">${r.ic} ${esc(r.n)}${r.k!=='stay'?`<small>${r.moved?'moved ✓':'not moved yet'}${r.bank?' · seen in bank':''}${r.plan!=null?` · plan ${money0(r.plan)}`:''}</small>`:''}</span><b class="num">${money0(r.amt)}</b>${r.ci!=null?`<button class="ph-t ${r.moved?'on':''}" onclick="tickCard('${c.id}',${r.ci})" aria-label="${r.moved?'Mark not paid':'Mark paid'}">${r.moved?'✓':''}</button>`:r.k!=='stay'&&r.k!=='cards'?`<button class="ph-t ${r.moved?'on':''}" onclick="tickMove('${c.id}','${r.k}')" aria-label="${r.moved?'Mark not moved':'Mark moved'}">${r.moved?'✓':''}</button>`:'<span></span>'}</div>`).join('')}
        ${(()=>{ const R=phRows(c), o=R.filter(r=>r.off); return o.length?`<div class="help keep note" style="margin-top:6px">Off plan: ${o.map(r=>`${esc(r.n)} got ${money0(r.amt)}, the schedule expected ${money0(r.plan)}`).join(' · ')}. Usually a bigger or smaller check than the plan assumed.</div>`:''; })()}<button class="linkbtn ph-undo" onclick="unGotAsk('${c.id}')">un-land this check</button></div>`:''}`; }).join('')}
    ${C.length>5?`<button class="btn ghost sm" style="width:100%;justify-content:center;margin-top:8px" onclick="phAll=!phAll;render()">${phAll?'Show fewer':`All ${C.length} paychecks`}</button>`:''}
    ${(()=>{ const up=(S.money.checks||[]).filter(c=>!c.got).sort((a,b)=>a.d.localeCompare(b.d)); return up.length?`<div class="ph-next">Next: <b>${up.slice(0,3).map(c=>nice(c.d)).join(' · ')}</b></div>`:''; })()}${dbHandle&&dbHandle.historyData?`<button class="linkbtn" style="margin-top:8px;display:block" onclick="checksRecover()">${ckBusy?'Looking…':'Missing a paycheck? Bring it back from a saved copy'}</button>`:''}</div>`; }
function vMoneyAccounts(){ const b=moneyBits(), T=f=>{ try { return f(); } catch(e){ return ''; } };
  return `${netCard()}${payHistCard()}<div id="billsAll">${vBills()}</div>
  <div class="card sec" style="padding:4px 18px">
    ${lazyFold('acc_fi','📈 Financial independence',T(()=>money0(fiActual().v)),()=>fiCard().replace(/^<div class="card sec[^"]*"[^>]*>/,'<div>'))}
    ${lazyFold('acc_goals','🎯 Goals','',()=>`<div id="goalsAll">${goalsCard(b).replace(/^\s*<div class="card sec[^"]*"[^>]*>/,'<div>')}</div>`)}
    ${lazyFold('acc_inc','💼 Income',T(()=>THIS_Y),()=>incomeMini().replace(/^\s*<div class="card sec[^"]*"[^>]*>/,'<div>'))}
    ${lazyFold('acc_biz','🏢 Business checking','',()=>bizCard().replace(/^\s*<div class="card sec[^"]*"[^>]*>/,'<div>'))}
    ${lazyFold('acc_dates','📅 Check dates',T(()=>`${(S.money.checks||[]).filter(c=>!c.got).length} coming`),()=>checksCard(b.P).replace(/^\s*<div class="card sec[^"]*"[^>]*>/,'<div>'))}
  </div>${b.moreFold}`; }
function checksCard(P){ const rows=P.rows; if(!rows.length) return '';
  return `<div class="card sec"><div class="hdr"><h2>Expected checks</h2><span class="sub">${rows.length} · dates only</span></div>
    <div class="ec-list">${rows.slice(0,8).map(r=>{ const dd=daysBetween(TODAY,r.d); return `<div class="row between ec-r"><input class="inp" type="date" value="${r.d}" style="padding:6px 10px;font-size:14px;width:auto" onchange="setCheckDate('${r.id}',this.value)" aria-label="Expected date"><span class="row" style="gap:10px;flex-wrap:nowrap"><span class="sub" style="font-size:12px">${dd<0?'waiting on bank':'in '+dd+' days'}</span><button class="x" onclick="delCheck('${r.id}')" aria-label="Remove">✕</button></span></div>`; }).join('')}</div>
    <div class="help keep" style="margin-top:8px">Amounts aren't guessed — each check fills in from the bank when it lands.</div></div>`; }

/* b221: land a check the day it hits the bank (bank feed lags ~4 days); the agency's "Payment" email is the heads-up */
function payNoticeScan(ths){ for (const th of ths||[]) for (const m of (th.messages||[])){ const subj=String(m.subject||''), sn=String(m.snippet||''), from=String(m.sender||m.from||'');
    if (/onemanagement\.com/i.test(from) && /^\s*payment\s*$/i.test(subj) && /transferred to your bank/i.test(sn)){ const d=String(m.date||'').slice(0,10); if (/^\d{4}-\d{2}-\d{2}$/.test(d) && (!S.money.payNotice || d>S.money.payNotice.d)) S.money.payNotice={d, url:m.viewUrl||th.viewUrl||''}; } } }
function landCheck(amt, d){ amt=Math.round((+amt||0)*100)/100; d=d||TODAY; if (!(amt>0)) return toast('Type the amount you see in the bank');
  const M=S.money; let c=M.checks.filter(x=>!x.got).sort((a,b)=>a.d.localeCompare(b.d))[0];
  if (!c){ c={id:uid(), d, amt, note:ME.ag}; M.checks.push(c); }
  if (Math.abs(c.amt-amt)>1) c.expAmt=c.amt; c.amt=amt; c.got=true; c.gotOn=d; c.d=d; c.landedAt=TODAY; c.verified=false; c.byHand=true; c.note=(c.note||'').replace(/ · (marked|entered) by (hand|you)/g,'')+' · entered by you';
  try { replanBiweekly(c, d, M.s.payAmt||amt); } catch(e){}
  try { const kr=S.quarters[quarterOf(d)]?.objectives.find(o=>o.track==='modeling')?.krs.find(k=>/checks received/i.test(k.text)&&!k.src); if(kr && !c.krCounted){ kr.current++; c.krCounted=1; } } catch(e){}
  c.split=splitFor(c); c.done={}; delete c.dismissed; M.checks.sort((a,b)=>a.d.localeCompare(b.d));
  S.wins.push({id:uid(), d:TODAY, text:`💵 ${money0(amt)} landed — split ready`}); commit(); paydayShow(c); }
function landForm(){ return `<form class="ln-form" onsubmit="event.preventDefault();landCheck(this.a.value,this.d.value)"><span class="ln-dol">$</span><input name="a" class="inp num" type="number" inputmode="decimal" step="0.01" min="1" placeholder="amount" required aria-label="Amount in your bank"><input name="d" class="inp" type="date" value="${TODAY}" max="${TODAY}" aria-label="Day it arrived"><button class="btn sm">It's in my bank</button></form>`; }
function payNoticeCard(){ const n=S.money.payNotice; if (!n || daysBetween(n.d,TODAY)>7) return '';
  if (S.money.checks.some(c=>c.got && (c.gotOn||c.d)>=n.d)) return '';
  return `<div class="card sec pn-card"><div class="tag">💸 Payment sent</div><b class="pn-t">${ME.ag} sent a payment ${nice(n.d)}</b><div class="sub">Lands in 1–2 business days.</div>${landForm()}${n.url?`<a class="sub" style="display:inline-block;margin-top:8px" href="${n.url}" target="_blank" rel="noopener">Open the email (breakdown attached) ›</a>`:''}</div>`; }
function m221(){ const M=S.money; if (M.m221) return; M.m221=1;
  try { const has=M.checks.some(c=>c.got && (c.gotOn||c.d)>='2026-10-15');
    if (!has){ window._quietPay=1; landCheck(3940, '2026-10-19'); window._quietPay=0; document.getElementById('payday')?.remove(); }
    else { const c=M.checks.filter(c=>c.got).sort((a,b)=>(b.gotOn||b.d).localeCompare(a.gotOn||a.d))[0]; replanBiweekly(c, '2026-10-19', M.s.payAmt||c.amt); commit({skipXp:true}); } } catch(e){ console.warn('m221',e); } }

/* b222: card money split per card — smallest balance first, each paid to $0 before the next */
function cardAllocFor(total){ let left=+total||0; const out=[]; for (const c of cardList()){ if (left<0.5) break; const a=Math.min(left, c.bal); out.push([c.name, Math.round(a*100)/100, a>=c.bal-0.5, Math.round(c.bal*100)/100]); left-=a; } return out; }
function cardAlloc(c){ const sp=c.split; if (!sp || !(sp.cards>0)) return []; if (!sp.cardAlloc) sp.cardAlloc=cardAllocFor(sp.cards); return sp.cardAlloc; }
function tickCard(id,i){ const c=S.money.checks.find(c=>c.id===id); if(!c||!c.split) return; c.done ||= {}; const A=cardAlloc(c); c.done['card'+i]=!c.done['card'+i];
  (c.doneAt ||= {})['card'+i]=TODAY; if (c.done['card'+i]) { _bossHit['card']=A[i][1]; toast(`💥 ${money0(A[i][1])} hit on ${A[i][0]}`); }
  const all=A.every((_,j)=>c.done['card'+j]); if (all!==!!c.done.cards) tickMove(id,'cards'); else commit({skipXp:true}); }

