/* ===================== b223: money, gamified — card bosses · clean-check combo · coins · ranks · payday drop · weekly quest ===================== */
const CARD_LIM={Savor:1000, Discover:3000};
const CARD_BOSS={Savor:['🦂','The Stinger'], Discover:['🐲','The Orange Drake']};
function cardsAll(){ return (S.money.budget?.accounts||[]).filter(a=>a.bal!=null && acctKind(a)==='debt' && !/auto|loan|mortgage/i.test(a.name+' '+a.type)).map(a=>({name:a.name.replace(/ Card$/,'').replace(/^Discover it$/,'Discover'), bal:Math.max(0,-a.bal), limit:a.limit})).sort((a,b)=>a.bal-b.bal); }
function cardHits(){ const out=[]; for (const c of S.money.checks){ const A=c.split?.cardAlloc; if (!A) continue; A.forEach(([nm,amt],i)=>{ if ((c.done||{})['card'+i] || (c.done||{}).cards) out.push({name:nm, amt, d:(c.doneAt||{})['card'+i]||c.gotOn||c.d}); }); } return out.sort((a,b)=>b.d.localeCompare(a.d)); }
function cardBosses(){ const M=S.money; M.cardMax ||= {}; const H=cardHits();
  return cardsAll().map(c=>{ M.cardMax[c.name]=Math.max(+M.cardMax[c.name]||0, c.bal); const max=Math.max(M.cardMax[c.name],1), hits=H.filter(h=>h.name===c.name);
    return {...c, max, hp:c.bal, pct:clamp(c.bal/max,0,1), dead:c.bal<=0.5, hits, ic:(CARD_BOSS[c.name]||['💳'])[0], title:(CARD_BOSS[c.name]||['','Card'])[1], lim:c.limit||CARD_LIM[c.name]||0}; })
    .sort((a,b)=>(a.dead-b.dead)||a.bal-b.bal); }
function bossesCard(){ const B=cardBosses(); if (!B.length) return ''; const live=B.filter(b=>!b.dead), cur=live[0];
  return `<div class="card sec cb-card"><div class="hdr"><h2>⚔️ Card bosses</h2><span class="sub num">${money0(live.reduce((a,b)=>a+b.hp,0))} HP left</span></div>
    ${B.map(b=>{ const on=b===cur, ph=b.dead?'Slain':b.pct>.66?'Full power':b.pct>.33?'Wounded':'Cornered';
      return `<div class="cb-b ${on?'on':''} ${b.dead?'dead':''}"><div class="cb-ic">${b.dead?'💀':b.ic}</div><div class="cb-m"><div class="row between"><b>${esc(b.name)} <span class="sub" style="font-weight:500">· ${b.title}</span></b><span class="chip">${on?'⚔️ fighting':b.dead?'🏆':'waiting'}</span></div>
        <div class="hp"><b style="width:${Math.max(b.dead?0:2,Math.round(b.pct*100))}%"></b><span class="num">${b.dead?'$0':money0(b.hp)} / ${money0(b.max)}</span></div>
        <div class="sub" style="font-size:12px">${b.dead?`Paid off 💀`:`${b.lim&&b.hp>b.lim+1?`<b style="color:var(--bad)">over its ${money0(b.lim)} limit</b> · `:''}${ph}${b.hits.length?` · last hit ${money0(b.hits[0].amt)} ${nice(b.hits[0].d)}`:''}`}</div></div></div>`; }).join('')}
    <div class="sub" style="margin-top:8px">Every card payment you tick is a hit. 10 XP per $100 · 500 XP per kill. Smallest boss first.</div></div>`; }
// clean check: every move ticked within 48h of landing. Chain them for a combo.
function cleanChain(){ const L=S.money.checks.filter(c=>c.got && c.split && (c.gotOn||'')>='2026-10-19').sort((a,b)=>(a.gotOn||a.d).localeCompare(b.gotOn||b.d)); let run=0, best=0, xp=0; const res=[];
  for (const c of L){ const st=c.landedAt||c.gotOn, clean=!c.dismissed && c.sortedOn && daysBetween(st,c.sortedOn)<=2, open=!c.sortedOn && !c.dismissed && daysBetween(st,TODAY)<=2;
    if (clean){ run++; best=Math.max(best,run); xp+=50*Math.min(3,run); res.push([c.id,'clean',run]); } else if (open){ res.push([c.id,'open',run]); } else { run=0; res.push([c.id,'missed',0]); } }
  return {run, best, xp, res}; }
function comboLine(c){ const C=cleanChain(), r=C.res.find(x=>x[0]===c.id); if (!r || r[1]!=='open') return ''; const h=Math.max(0, 72-Math.round((Date.now()-parseD(c.landedAt||c.gotOn).getTime())/36e5));
  return `<div class="cc-line">⏱ <b>${h}h</b>${r[2]?` · 🔥×${Math.min(3,r[2]+1)}`:''}</div>`; }
// spending coins: what's left of the $250 at the daily pace, through the bank's latest day
function coins(){ const F=flexNow(); if (!F) return null; const per=F.earned/Math.max(1,F.days), thru=bankThrough()||TODAY, last=thru<F.since?F.since:(thru>TODAY?TODAY:thru), el=Math.max(0,Math.min(F.days, daysBetween(F.since,last)+1));
  const spent=F.spentTx.filter(t=>t.d<=last).reduce((a,t)=>a-t.amt,0); return {banked:Math.round(per*el-spent), per, el, spent, thru:last, days:F.days}; }
function coinXP(){ let xp=0; try { const L=S.money.checks.filter(c=>c.got&&(c.gotOn||c.d)>='2026-10-19').sort((a,b)=>(a.gotOn||a.d).localeCompare(b.gotOn||b.d)), thru=bankThrough()||TODAY;
  L.forEach((c,i)=>{ const st=(c.gotOn||c.d)<GAME_START?GAME_START:(c.gotOn||c.d), nx=L[i+1], en=nx?(nx.gotOn||nx.d):addDays(st,14), per=flexForCheck(c)/Math.max(1,daysBetween(st,en));
    for (let d=st; d<en && d<=thru && d<TODAY; d=addDays(d,1)){ const sp=spendOn(d); if (sp<=per) xp+=5; } }); } catch(e){} return xp; }
function coinChip(){ const C=coins(); if (!C) return ''; const up=C.banked>=0;
  return `<div class="coin-chip ${up?'up':'down'}"><span>🪙</span><div><b class="num">${up?'+':'−'}${money0(Math.abs(C.banked))}</b> ${up?'banked':'over pace'}<small>spending pace ${money0(C.per)}/day · thru ${nice(C.thru)}</small></div></div>`; }
// ranks: real milestones, in order
const MRANKS=[['🌊','Underwater','a card is over its limit'],['🏊','Surfaced','both cards under their limits'],['🔓','Debt-free','cards at $0'],['🧾','Covered','taxes caught up'],['🛡️','Cushioned','3 months of bills saved'],['📈','Compounding',(ME.broker+" at your growth target")]];
function moneyRank(){ const C=cardsAll(), s=S.money.s; const tests=[()=>C.every(c=>!(c.limit||CARD_LIM[c.name])||c.bal<=(c.limit||CARD_LIM[c.name])+1), ()=>C.every(c=>c.bal<=0.5), ()=>taxBehind()<=0.5, ()=>(bal('ef'))>=fixedMo()*3, ()=>invNow()>=(+(S.money.growth||{}).target||10000)];
  let i=0; while (i<tests.length && tests[i]()) i++; const nx=MRANKS[i+1];
  const hint=(()=>{ if (i===0){ const o=C.filter(c=>c.bal>(c.limit||CARD_LIM[c.name]||1e12)+1); return o.map(c=>`${c.name} ${money0(c.bal-(c.limit||CARD_LIM[c.name]))} over`).join(' · '); } if (i===1) return `${money0(C.reduce((a,c)=>a+c.bal,0))} left on cards`; if (i===2) return `${money0(taxBehind())} tax gap`; if (i===3) return `${money0(Math.max(0,fixedMo()*3-(bal('ef'))))} to go`; if (i===4) return `${money0(Math.max(0,(+(S.money.growth||{}).target||10000)-invNow()))} to go`; return ''; })();
  return {i, r:MRANKS[i], next:nx, hint}; }
function rankCard(){ const R=moneyRank(), M=S.money;
  if ((M.rankMax??-1)<R.i){ if (M.rankMax!=null) setTimeout(()=>{ confetti(); toast(`${R.r[0]} Rank up: ${R.r[1]}`); S.wins.push({id:uid(), d:TODAY, text:`${R.r[0]} Money rank: ${R.r[1]}`}); commit(); },300); M.rankMax=R.i; }
  return `<div class="mr-card sec"><div class="mr-steps">${MRANKS.map((r,j)=>`<i class="${j<R.i?'done':j===R.i?'on':''}" title="${r[1]}">${r[0]}</i>`).join('')}</div>
    <div class="mr-t"><b>${R.r[0]} ${R.r[1]}</b>${R.next?`<span>next: ${R.next[0]} ${R.next[1]} — ${R.next[2]}${R.hint?` · <b>${R.hint}</b>`:''}</span>`:'<span>top rank</span>'}</div></div>`; }
function moneyXP(){ let x=0; try { x+=Math.floor(tdPaidIn(GAME_START,'2099-12-31')/100)*10; } catch(e){}   // b304: 10 XP per $100 toward old tax bills
  x+=wishXP();   // b316: claimed wishlist loot, paid from what you stashed
  try { x+=Math.floor(cardHits().reduce((a,h)=>a+h.amt,0)/100)*10 + Object.entries(S.money.cardDead||{}).filter(([n,d])=>d>=GAME_START).length*500 + cleanChain().xp + coinXP(); } catch(e){} return x; }
function cardKills(){ const M=S.money; M.cardDead ||= {}; for (const b of cardBosses()) if (b.dead && b.max>0.5 && !M.cardDead[b.name]){ M.cardDead[b.name]=TODAY; setTimeout(()=>{ confetti(); toast(`💀 ${b.name} slain — paid off!`); S.wins.push({id:uid(), d:TODAY, text:`💀 Slew ${b.name} (${b.title}) — card paid off`}); commit(); },400); } }
// payday: the split drops into its buckets
function paydayShow(c){ try { if (!c||!c.split) return; const sp=c.split, A=cardAlloc(c), rows=[['📊','Tax Buffer',sp.tax,'#ff6b6b'], ...A.map(([nm,a])=>['💳',nm,a,'#b98cff']), ['🛡️','Emergency',sp.ef,'#2fbf71'], ['🌱',sp.retLabel==='Roth'?'Roth IRA':'SEP IRA',sp.ret,'#39ff9f'], ['🏡','House',sp.house,'#f5c542'], ['🏦','Stays · bills + spending',sp.stay,'#a8b3c7']].filter(r=>r[2]>0.5);
  document.getElementById('payday')?.remove(); const el=document.createElement('div'); el.id='payday'; el.className='pd-ov'; el.onclick=()=>{ el.remove(); setMoneyTab('now'); if (view!=='money') go('money'); };
  el.innerHTML=`<div class="pd-box"><div class="pd-k">💵 Payday</div><div class="pd-amt num">+${money0(c.amt)}</div><div class="pd-bk">${rows.map((r,i)=>`<div class="pd-b" style="--i:${i};--c:${r[3]}"><span>${r[0]}</span><b>${esc(r[1])}</b><em class="num">${money0(r[2])}</em></div>`).join('')}</div><div class="pd-tap">Tap to start moving it · tick all within 48h for a clean check</div></div>`;
  document.body.appendChild(el); confetti(); } catch(e){} }
// weekly money quest (one per week, joins your quests)
function mqOpts(){ const cur=cardBosses().find(b=>!b.dead), F=flexNow(); return [cur?`Hit ${cur.name} with +$50`:null, 'Zero delivery apps', F?`Spend under ${money0(F.earned/Math.max(1,F.days)*7)} this week`:null, 'Log every new check', 'Kill one unused subscription', 'Cook at home 4 nights', '+$25 to the emergency fund'].filter(Boolean); }
function moneyQuest(){ const wk=isoWeek(TODAY), M=S.money; if (M.mqWeek===wk) return; M.mqWeek=wk; const cur=cardBosses().find(b=>!b.dead), F=flexNow();
  const opts=mqOpts();
  const t=opts[(parseInt(wk.slice(-2))||0)%opts.length]; S.quests ||= []; S.quests.push({id:uid(), text:'💰 '+t, size:'M', track:'financial', defn:'', created:TODAY, done:'', mq:wk}); setTimeout(()=>commit({skipXp:true}),0); }
function mqCard(){ const q=(S.quests||[]).find(q=>q.mq===isoWeek(TODAY)); if (!q) return '';
  return `<div class="card sec mq-card"><div class="row between"><span class="tag">💰 Money quest</span>${q.done?'<span class="chip">✓ done</span>':''}</div><div class="check ${q.done?'on':''}" style="margin-top:8px" onclick="${q.done?'':`questDone('${q.id}')`}"><div class="box">${q.done?'✓':''}</div><div class="txt">${esc(q.text.replace(/^💰 /,''))}</div></div></div>`; }

/* ===================== b225: a boss for every area — monthly gates, real data, they fight back ===================== */
const ABOSS={
  hustle:{area:'HUSTLE', c:'#c6ff4d', ic:'🕷️', name:'The Someday Spider', title:'Weaver of Unstarted Projects', hp:100,
    lore:'It spins webs over every idea you said you’d start “someday.” Each hour you put in tears a strand.',
    phases:['Spinning','Snagged','Torn','Squashed'], hits:[['Hour of side hustle','10'],['Thing shipped','25 · crit'],['Got paid for it','30 · crit']],
    attack:['Cobwebs','10 days with no session → it heals 15'], loot:'Silk of Momentum · 300 XP', go:"go('hustle')"},
  datum:{area:'DATUM', c:'#ffe14d', ic:'🌋', name:'The Molten Golem', title:'Lord of the Unpoured Gold', hp:150,
    lore:'A furnace-born giant built from every piece you haven’t cast yet. It hardens a little every day the bench sits cold.',
    phases:['Molten','Cooling','Cracked','Shattered'], hits:[['Bench time','12 per hour'],['A piece moves a stage','20'],['Order delivered','40 · crit']],
    attack:['Cold Bench','7 days with no bench session → it heals 15'], loot:'Golem Core · 300 XP', go:"go('datum')"},
  content:{area:'CONTENT', c:'#4dd8ff', ic:'👁️', name:'The Algorithm', title:'Hydra of the Feed', hp:100,
    lore:'A many-eyed thing that forgets you the moment you go quiet. Feed it on schedule and it bends toward you.',
    phases:['All-seeing','Distracted','Blinking','Blind'], hits:[['Post published','15'],['Idea shot','6'],['Art piece','5'],['Guitar session','3']],
    attack:['Ghosted','7 days without a post → it heals 10'], loot:'Third Eye · 300 XP', go:"go('content')"},
  social:{area:'SOCIAL', c:'#b98cff', ic:'🕳️', name:'The Hermit King', title:'Warden of the Empty Calendar', hp:100,
    lore:'He rules from a couch in a quiet apartment and wins by default. Every plan you make costs him a subject.',
    phases:['Enthroned','Restless','Exposed','Dethroned'], hits:[['Hangout or event','20'],['New person met','25'],['Called your parents','8']],
    attack:['Isolation','10 days with no hangout → he heals 15'], loot:'Crown of the Hermit · 300 XP', go:"go('social')"},
  mind:{area:'MIND', c:'#ff9ad5', ic:'🌫️', name:'The Fog', title:'Eater of Mornings', hp:0,
    lore:'It rolls in when the routine slips — snoozing, scrolling, forgetting why. Clear days burn it off.',
    phases:['Thick','Thinning','Patchy','Clear Skies'], hits:[['Check-in','2'],['Read 30 min','2'],['Journal','2'],['Morning routine','2'],['Night stretch (yoga)','4'],['Lesson done (Learning)','3'],['Quiz / 5+ flashcards','2'],['Teach it back','3'],['Proof of skill','8 · crit'],['Project session','up to 10'],['Perfect day (all Top 3)','4 · crit'],['Weekly review','10']],
    attack:['Lost Day','a past day with no check-in → it heals 3'], loot:'Lantern of Clear Days · 300 XP', go:"go('today')"}
};
const monthDays = m => new Date(+m.slice(0,4), +m.slice(5,7), 0).getDate();
function aBossEvents(k, m){ const E=[], inM=d=>d&&String(d).slice(0,7)===m, past=d=>d<=TODAY;
  for (const x of (R_().spent||[])) if (x.item==='bomb' && x.k===k && inM(x.d)) E.push({d:x.d, dmg:25, l:'Boss bomb 🧨', crit:1});
  try { for (const x of TT_().bombs) if (x.k===k && inM(x.d)) E.push({d:x.d, dmg:25, l:'Talent bomb ⚡', crit:1}); } catch(e){}
  if (k==='datum'){ const D=ensureDatum(); for (const p of D.prototypes||[]){ for (const l of p.log||[]) if (l.kind==='session' && inM(l.d) && (+l.mins||0)>0) E.push({d:l.d, dmg:Math.round((+l.mins||0)/60*12), l:`Bench ${fmtMins(+l.mins||0)}`}); for (const [st,d] of Object.entries(p.stageAt||{})) if (inM(d)) E.push({d, dmg:20, l:`${p.name||'Piece'} → ${st}`}); }
    for (const o of D.orders||[]) if (inM(o.delivered)) E.push({d:o.delivered, dmg:40, l:`Delivered: ${o.who||'order'}`, crit:1});
    const sd=[...new Set(E.filter(e=>/^Bench/.test(e.l)).map(e=>e.d))].sort(); heals(E, m, sd, 7, 15, 'Cold Bench'); }
  if (k==='hustle'){ const H=ensureHustle(); for (const l of H.log) if (inM(l.d) && (+l.mins||0)>0) E.push({d:l.d, dmg:Math.round((+l.mins||0)/60*10), l:`Hustle ${fmtMins(+l.mins||0)}`});
    for (const x of H.ships) if (inM(x.d)) E.push({d:x.d, dmg:25, l:`Shipped: ${x.text||'something'}`, crit:1}); for (const x of H.income) if (inM(x.d)) E.push({d:x.d, dmg:30, l:`Paid ${money0(+x.amt||0)}`, crit:1});
    heals(E, m, [...new Set(H.log.filter(l=>(+l.mins||0)>0).map(l=>l.d))].sort(), 10, 15, 'Cobwebs'); }
  if (k==='content'){ for (const l of S.logs||[]) if (l.kind==='post' && inM(l.d)) E.push({d:l.d, dmg:15, l:'Post'}); for (const x of S.ideas||[]) if (inM(x.done)) E.push({d:x.done, dmg:6, l:'Idea shot'});
    for (const a of S.art||[]) if (inM(a.d)) E.push({d:a.d, dmg:5, l:'Art piece'}); for (const g of (S.gtr||{}).log||[]) if (inM(g.d)) E.push({d:g.d, dmg:3, l:'Guitar session'});
    heals(E, m, (S.logs||[]).filter(l=>l.kind==='post').map(l=>l.d).sort(), 7, 10, 'Ghosted'); }
  if (k==='social'){ for (const e of socAll().filter(e=>inM(e.d))) E.push({d:e.d, dmg:20, l:e.name||'Hangout / event'}); for (const p0 of ((S.circle||{}).people||[])) if (inM(p0.first)) E.push({d:p0.first, dmg:25, l:`Met ${p0.name}`});
    for (const [d,day] of Object.entries(S.days||{})) if (inM(d)) for (const t of day.top3||[]) if (t.done && /parent|mom|dad/i.test(t.text||'')) E.push({d, dmg:8, l:'Called your parents'});
    heals(E, m, [...hangDays()].sort(), 10, 15, 'Isolation'); }
  if (k==='mind'){ for (const [d,day] of Object.entries(S.days||{})){ if (!inM(d)) continue; const h=day.habits||{}; let n=0; if (day.checkin) n+=2; for (const x of ['read','journal','morning']) if (h[x]) n+=2;
      if (n) E.push({d, dmg:n, l:'Clear day'}); const t3=(day.top3||[]).filter(t=>(t.text||'').trim()); if (t3.length && t3.every(t=>t.done)) E.push({d, dmg:4, l:'Perfect day', crit:1}); }
    for (const [w,x] of Object.entries(S.weeks||{})){ const end=addDays(weekMonday(w),6); if (x.review?.done && inM(end)) E.push({d:end, dmg:10, l:'Weekly review'}); }
    for (const y of (S.yoga?.log||[])) if (inM(y.d)) E.push({d:y.d, dmg:4, l:'Night stretch'});
    // b317: learning hits the Fog too — every lesson done, every project session
    for (const x of ((S.learn||{}).subjects||[])){ for (const l of (x.lessons||[])) if (l.done && inM(l.done)) E.push({d:l.done, dmg:3, l:`Lesson · ${x.name}`});
      if (x.kind==='project') for (const l of projStore(x).log) if (inM(l.d) && (+l.mins||0)>0) E.push({d:l.d, dmg:Math.min(10,Math.round((+l.mins||0)/60*5)), l:`${x.name} ${fmtMins(+l.mins||0)}`});
      for (const q of Object.values(x.qz||{})) if (inM(q.d)) E.push({d:q.d, dmg:2, l:`Quiz · ${x.name}`});
      const tk=new Set(); for (const t of x.teach||[]) if (inM(t.d) && !tk.has(t.step)){ tk.add(t.step); E.push({d:t.d, dmg:3, l:`Taught it back · ${x.name}`}); }
      for (const p of Object.values(x.proofs||{})) if (inM(p.done)) E.push({d:p.done, dmg:8, l:`Proof of skill · ${x.name}`, crit:1}); }
    for (const [d,r] of Object.entries((S.learn||{}).rev||{})) if (inM(d) && (+r.n||0)>=5) E.push({d, dmg:2, l:`${r.n} flashcards`});
    const first=m+'-01', last=m===TODAY.slice(0,7)?addDays(TODAY,-1):m+'-'+monthDays(m); for (let d=first; d<=last; d=addDays(d,1)) if (d>='2026-10-01' && !(S.days[d]||{}).checkin) E.push({d, dmg:-3, l:'Lost Day', heal:1}); }
  try { for (const e of E) if (e.dmg>0 && !/bomb/.test(e.l)){ const mu=tBossMult(k,e.d); if (mu>1) e.dmg=Math.round(e.dmg*mu); } } catch(e){}
  return E.filter(e=>e.d<=TODAY && e.dmg).sort((a,b)=>b.d.localeCompare(a.d)); }
function heals(E, m, dates, gap, amt, label){ const first=m+'-01', end=m===TODAY.slice(0,7)?TODAY:m+'-'+monthDays(m); let lastHit=dates.filter(d=>d<first).pop()||addDays(first,-1);
  const inside=dates.filter(d=>d>=first&&d<=end); let cur=first; for (const d of [...inside, addDays(end,1)]){ let k=addDays(lastHit,gap); while (k<d && k<=end){ if (k>=first && k>='2026-10-01') E.push({d:k, dmg:-amt, l:label, heal:1}); k=addDays(k,gap); } lastHit=d; } }
/* b348: card fights — from CARD_START nothing you do hits a boss by itself. Each hit lands in your hand as a card (rarity by how hard it hits),
   and you play it in the fight. Cards fade to half power after 3 days, dailies done today charge every card you play (up to ×1.5),
   and the boss still heals when you go quiet. Hits from before CARD_START stay landed, so no boss heals back up and no kill (or its XP) is lost. */
const RAR={C:'Common',R:'Rare',E:'Epic',L:'Legendary'};
function cardRar(e){ return e.crit||e.dmg>=30?'L':e.dmg>=15?'E':e.dmg>=6?'R':'C'; }
function cardFade(d){ return daysBetween(d,TODAY)>=(typeof RULES!=='undefined'?RULES.fadeDays:3)?.5:1; }
function chargeX(){ let n=0; try { n=actionsIn(TODAY,TODAY).filter(e=>e.kind!=='main'&&e.kind!=='counter').length; } catch(e){} const N=Math.max(4,(S.habits||[]).length); return 1+Math.round(Math.min(1,n/N)*5)/10; }   /* b385: dailies and everything else you log today charge your hits, up to ×1.5 */
function aBossState(k, m){ m=m||TODAY.slice(0,7); return rpgC('ab:'+k+m,()=>{ const B=ABOSS[k], E0=aBossEvents(k,m).filter(e=>e.d<WEEKLY_START), max=k==='mind'?monthDays(m)*5:B.hp, P=R_().played||{}, seen={}, L=[], hand=[], live=m===TODAY.slice(0,7);
  for (const e of E0){ if (e.heal || e.d<CARD_START){ L.push(e); continue; } const id=e.d+'|'+e.l, n=seen[id]=(seen[id]||0)+1, key=k+'|'+id+'|'+n, p=P[key], c={...e, key, rar:cardRar(e)};
    if (p) L.push({...c, d:p.on, from:e.d, dmg:Math.round(e.dmg*(+p.x||1))}); else if (live) hand.push(c); }
  L.sort((a,b)=>b.d.localeCompare(a.d));
  let hp=max, killedOn=''; for (const e of L.slice().reverse()){ hp=Math.min(max, Math.max(0, hp-e.dmg)); if (hp<=0){ killedOn=e.d; break; } } const dead=hp<=0, pct=hp/max, ph=dead?3:pct>.66?0:pct>.33?1:2;
  return {...B, k, m, E:L, hand:dead?[]:hand, hp, max, pct, dead, killedOn, phase:B.phases[ph], dmg:L.filter(e=>e.dmg>0).reduce((a,e)=>a+e.dmg,0)}; }); }
function cardLand(c){ const x=Math.round(cardFade(c.d)*chargeX()*100)/100; (R_().played ||= {})[c.key]={on:TODAY, x}; return Math.round(c.dmg*x); }
function cardPlay(k,i){ const B=aBossState(k), c=B.hand[i]; if (!c||B.dead) return; const n=cardLand(c); commit(); fightAfter(k,B,n); }
function cardPlayAll(k){ const B=aBossState(k); if (B.dead||!B.hand.length) return; for (const c of B.hand) cardLand(c); commit(); fightAfter(k,B); }
function fightAfter(k,B){ const A=aBossState(k); try { navigator.vibrate?.(25); } catch(e){}
  if (A.dead && !B.dead){ chestGive('kill:'+k+A.m, A.name); commit({skipXp:true}); sprPlay('hype'); toast(`💀 ${A.name.replace(/^The /,'')} is down · new card + chest`); }
  fightOpen(k, Math.round(B.hp-A.hp)); }
function tcardHtml(c, act, x){ const f=cardFade(c.d), dm=Math.round(c.dmg*f*(x||1));
  return `<button class="tcard r-${c.rar} ${f<1?'faded':''}" onclick="${act}"><span class="tc-in"><span class="tc-r">${RAR[c.rar]}</span><b class="tc-d num">−${dm}</b><span class="tc-l">${esc(c.l)}</span><small>${c.d===TODAY?'today':nice(c.d)}${f<1?' · fading':''}</small></span></button>`; }
/* b348: Profile — your character as a holo card: level, the six stats as a hexagon, records, the cards you've collected and the titles you can wear.
   Cards are minted from real things: every boss you kill and every crit hit (an order delivered, something shipped, paid, a proof of skill). */
function trophyCards(){ return rpgC('trophies',()=>{ const C=[], now=TODAY.slice(0,7);
  for (const k of Object.keys(ABOSS)){ let m=GAME_START.slice(0,7); while (m<=now){ const B=aBossState(k,m);
      if (B.dead && B.killedOn>=GAME_START) C.push({t:B.name.replace(/^The /,'')+' slain', d:B.killedOn, r:'L', c:B.c});
      for (const e of B.E) if (e.crit && !e.heal && e.d>=GAME_START && !/bomb/i.test(e.l)) C.push({t:e.l, d:e.d, r:'E', c:B.c});
      const d=new Date(+m.slice(0,4), +m.slice(5,7), 1); m=dkey(d).slice(0,7); } }
  try { for (const B of wkKills(WEEKLY_START, TODAY)) C.push({t:B.n.replace(/^The /,'')+' · week '+B.w.slice(-2), d:B.killedOn, r:'E', c:B.c}); } catch(e){}
  for (const [w,x] of Object.entries(S.weeks||{})) { const v=x?.review?.mvp; if (v&&v.t) C.push({t:'★ '+v.t+' · week '+w.slice(-2), d:v.d||addDays(weekMonday(w),6), r:'E', c:'#ffd36b'}); }   /* b381: card of the week */
  const R=R_(); for (const [y,d] of Object.entries(R.yboss||{})) C.push({t:YEAR_BOSS.n.replace(/^The /,'')+' '+y, d, r:'L', c:YEAR_BOSS.c});
  for (const [q,d] of Object.entries(R.sboss||{})){ const n=+q.split('-Q')[1]; if (SEASON_BOSS[n]) C.push({t:SEASON_BOSS[n].n.replace(/^The /,'')+' · '+q, d, r:'L', c:'#ff9a3d'}); }
  for (const [k,t] of [['vaultkill','Vault broken'],['wyrmkill','Wyrm slain']]) if (R.chests[k]) C.push({t, d:R.chests[k].d||TODAY, r:'L', c:'#ffd36b'});
  for (const l of R.loot||[]) if (l.r>=2 && l.d>=GAME_START) C.push({t:l.n, d:l.d, r:l.r>=3?'L':'E', c:LOOT_R[l.r][1]});
  const L=Object.keys(ABOSS).map(k=>aBossState(k)).filter(B=>!B.dead).map(B=>({t:B.name.replace(/^The /,''), lock:1, c:B.c}));
  return {got:C.sort((a,b)=>b.d.localeCompare(a.d)), lock:L}; }); }
function hexPts(n, r, vals){ return vals.map((v,i)=>{ const a=-Math.PI/2+i*2*Math.PI/n; return (Math.cos(a)*r*v).toFixed(1)+','+(Math.sin(a)*r*v).toFixed(1); }).join(' '); }
/* b364: tap your picture → your character sheet: framed portrait, the six stats with their icons, where each comes from, the shape of your build */
function statSheetOpen(){ const xp=computeXP(), lv=levelFor(xp), stg=stageOf(lv), lo=xpForLevel(lv), hi=xpForLevel(Math.min(MAXLVL,lv+1)), pct=lv>=MAXLVL?1:clamp((xp-lo)/Math.max(1,hi-lo),0,1);
  const V=STATS.map(([k,,n,src])=>({k,n,src,v:Math.round(+statNow(k)||0)})), mx=Math.max(10,...V.map(x=>x.v)), top=V.reduce((a,b)=>b.v>a.v?b:a,V[0]), low=V.reduce((a,b)=>b.v<a.v?b:a,V[0]);
  const av=(()=>{ try { return charAnim(120)||avatarSVG(stg, moodFor(TODAY), 120, S.evo||{}); } catch(e){ return ''; } })(), R=48;
  const rk=v=>v>=18?'S':v>=12?'A':v>=8?'B':v>=5?'C':v>=3?'D':v>=1?'E':'–', ARCH={STR:'THE BRUISER',CHA:'THE CHARMER',DEX:'THE ARTISAN',INT:'THE SCHOLAR',WIS:'THE SAGE',LUCK:'THE GAMBLER'};
  const bg=(()=>{ try { const b=PXW[SEASON_AR[+THIS_Q.slice(-1)]]; return b?`background-image:linear-gradient(90deg,#07040acc 30%,#07040a66),url(${b.src})`:''; } catch(e){ return ''; } })(), q=sageNow();
  /* b373: a character screen — season backdrop, class archetype, your quote in a dialogue box, diagram with ranks, ranked stat tiles */
  const pw=V.reduce((t,x)=>t+x.v,0), seg=v=>[...Array(10)].map((_,k)=>`<u class="${k<Math.round(v/mx*10)?'f':''}"></u>`).join('');
  /* b374: flashier — flash-in, light rays behind you, chunky name, power level, radar that bursts out with stat icons, tiles that slam in, numbers that count up */
  gSheet(`<div class="cs cs2 cs3 cs4 td1">
    <div class="cs-hero" style="${bg}"><div class="cs-rays" aria-hidden="true"></div><div class="cs-pic hud-pic fr-${frTier(lv)}">${av}</div>
      <div class="cs-id"><b class="cs-n" data-t="${esc((ME.name||'Tega').toUpperCase())}">${esc((ME.name||'Tega').toUpperCase())}</b><span class="cs-ar">${top.v?ARCH[top.k]||'':'THE ROOKIE'}</span><span class="cs-t">${esc(String(titleNow()||titleOf(lv)).toUpperCase())}</span>
        <div class="cs-lvr"><span class="cs-gem"><small>LV</small><b class="num">${lv}</b></span><span class="cs-xpw"><i class="cs-xp"><u style="width:${Math.round(pct*100)}%"></u></i><small class="num">${lv>=MAXLVL?'MAX LEVEL':`${(hi-xp).toLocaleString()} XP TO LV ${lv+1}`}</small></span></div></div>
      <div class="cs-pw"><small>POWER</small><b class="num cs-cnt" data-n="${pw}">${pw}</b></div></div>
    <div class="cs-say" role="button" onclick="sageNext()" data-hold="sage:${SAGE.indexOf(q)}"><small>${esc((ME.name||'Tega').toUpperCase())} SAYS</small><p id="quip">${sageHtml(q)}</p><i>▼</i></div>
    <div class="cs-hex"><svg viewBox="-84 -72 168 144" aria-label="Class stats"><polygon points="${hexPts(6,R,[1,1,1,1,1,1])}" class="h0 hb"/><polygon points="${hexPts(6,R,[.66,.66,.66,.66,.66,.66])}" class="h0"/><polygon points="${hexPts(6,R,[.33,.33,.33,.33,.33,.33])}" class="h0"/>
      ${V.map((x,i)=>{ const a=-Math.PI/2+i*Math.PI/3; return `<line x1="0" y1="0" x2="${(Math.cos(a)*R).toFixed(1)}" y2="${(Math.sin(a)*R).toFixed(1)}" class="h0"/>`; }).join('')}
      <polygon points="${hexPts(6,R,V.map(x=>Math.max(.06,x.v/mx)))}" class="h1"/>${V.map((x,i)=>{ const a=-Math.PI/2+i*Math.PI/3, f=Math.max(.06,x.v/mx); return `<rect x="${(Math.cos(a)*R*f-2).toFixed(1)}" y="${(Math.sin(a)*R*f-2).toFixed(1)}" width="4" height="4" class="hd" style="--i:${i}"/>`; }).join('')}
      ${V.map((x,i)=>{ const a=-Math.PI/2+i*Math.PI/3, cx=Math.cos(a)*68, cy=Math.sin(a)*(Math.abs(Math.sin(a))>.9?62:56)+(Math.sin(a)<-.9?-2:0), ic=PXW['st_'+x.k.toLowerCase()]; return `${ic?`<image href="${ic.src}" x="${(cx-21).toFixed(1)}" y="${(cy-9).toFixed(1)}" width="10" height="10"/>`:''}<text x="${(cx+4).toFixed(1)}" y="${(cy-1).toFixed(1)}" class="${x===top&&x.v?'tp':''}">${x.k}</text><text x="${cx.toFixed(1)}" y="${(cy+11).toFixed(1)}" class="v ${x===top&&x.v?'tp':''}">${x.v} · ${rk(x.v)}</text>`; }).join('')}</svg>
      <p>Built on <y>${top.k}</y>.${low.v<top.v?` Weak side: <y>${low.k}</y>.`:''}</p></div>
    <div class="cs-sts">${V.map((x,i)=>`<div class="cs-s ${x===top&&x.v?'top':''}" style="--i:${i}" title="${esc(x.src)}">${x===top&&x.v?'<span class="cs-main">★ MAIN</span>':''}${pxImg('st_'+x.k.toLowerCase(),'cs-ic')}<b>${x.k}</b><span class="num cs-cnt" data-n="${x.v}">${x.v}</span><em class="rk rk-${rk(x.v).replace('–','x')}">${rk(x.v)}</em><i class="cs-seg">${seg(x.v)}</i></div>`).join('')}</div>
    <div class="cs-btns"><button onclick="profileOpen()">CARD &amp; COLLECTION ›</button><button onclick="gSheetClose();charGo('skills')">SKILLS ›</button></div></div>`);
  csCount(); }
function csCount(){ try { if (matchMedia('(prefers-reduced-motion: reduce)').matches) return; const els=[...document.querySelectorAll('#g-sheet .cs-cnt')], t0=performance.now(), D=700;
  els.forEach(e=>e.textContent='0'); const step=t=>{ const k=Math.min(1,(t-t0-250)/D); els.forEach(e=>{ e.textContent=String(Math.round((+e.dataset.n||0)*Math.max(0,k))); }); if (k<1) requestAnimationFrame(step); }; requestAnimationFrame(step); } catch(e){} }
function profileOpen(){ const xp=computeXP(), lv=levelFor(xp), stg=stageOf(lv), lo=xpForLevel(lv), hi=xpForLevel(Math.min(MAXLVL,lv+1)), pct=lv>=MAXLVL?1:clamp((xp-lo)/Math.max(1,hi-lo),0,1);
  const V=STATS.map(([k])=>[k,statNow(k)]), mx=Math.max(10,...V.map(v=>v[1])), top=Math.max(...V.map(v=>v[1])), R=44, cur=titleNow(), T=titlesAll().filter(t=>t[2]), TC=trophyCards(), se=season();
  let killed=0; try { killed=TC.got.filter(c=>c.r==='L').length; } catch(e){}
  const av=(()=>{ try { return charAnim(150)||avatarSVG(stg, moodFor(TODAY), 150, S.evo||{}); } catch(e){ return ''; } })();
  const PINS=(R_().pf||{}).pins||[], G0=[...TC.got.filter(c=>PINS.includes(c.t+'|'+c.d)), ...TC.got.filter(c=>!PINS.includes(c.t+'|'+c.d))];
  /* b414: the profile is your player card (gold Sculpted frame, avatar in the art window, title on the type line, XP and records in the rules box); the collection is pixel cards */
  const pin=c=>PINS.includes(c.t+'|'+c.d), mini=(c,lk)=>`<div class="pfm ${lk?'lk':''} ${!lk&&pin(c)?'pin':''}" ${lk?'':`role="button" onclick="pfPin('${esc(c.t+'|'+c.d).replace(/&#39;/g,'')}')"`} style="--c:${c.c||'#5a5a6e'}"><img src="${cfImg(lk?'C':c.r,'X')}" alt=""><span class="pfm-n">${esc(lk?'???':c.t.split(' · ')[0])}</span><span class="pfm-w"></span><span class="pfm-t">${esc(lk?'Beat '+c.t+' to unlock':c.t)}</span><span class="pfm-f">${lk?'LOCKED':!lk&&pin(c)?'PINNED':esc(nice(c.d).toUpperCase())}</span></div>`;
  const grid=[...G0.slice(0,11).map(c=>mini(c)), ...TC.lock.slice(0,Math.max(1,12-Math.min(11,TC.got.length))).map(c=>mini(c,1))].join('');
  const PF=(R_().pf ||= {pins:[]}), FR=pfFrames(), fr=FR.find(f=>f.k===PF.frame)||FR[0], seg=Math.round(pct*16);
  gSheet(`<div class="pf pf2">
    <div class="pfc-wrap"><div class="pfc-aura" style="background:${fr.bg}"></div><div class="pfc"><img class="pfc-f" src="${cfImg('L','X')}" alt="">
      <div class="pfc-nm"><b>${esc(ME.name||'Tega')}</b><em>LV ${lv}</em></div><div class="pfc-art">${av}</div><div class="pfc-ty">${esc(String(cur||titleOf(lv)).toUpperCase())}</div>
      <div class="pfc-rb"><div class="pfc-xr"><span>XP</span><span>${lv>=MAXLVL?'max level':(hi-xp).toLocaleString()+' to LV '+(lv+1)}</span></div><div class="pfc-seg" role="progressbar" aria-valuenow="${Math.round(pct*100)}">${[...Array(16)].map((_,k)=>`<i class="${k<seg?'f':''}"></i>`).join('')}</div>
        <div class="pfc-st"><div><b>${dailyStreak()}</b>streak</div><div><b>${se.no||se.n}</b>season</div><div><b>${killed}</b>bosses</div></div></div>
      <div class="pfc-ft"><span>PLAYER CARD</span><span>${TODAY.slice(0,4)}</span></div></div></div>
    <button class="pf-hall" onclick="cardArtOpen()"><b>CARD ART</b><span>${(()=>{ try { const n=Object.keys(mastMap()).filter(k=>altWeeks(k)>=ALT_NEED).length; return n?n+' card'+(n>1?'s':'')+' unlocked':'foil cards earn new looks'; } catch(e){ return ''; } })()} ›</span></button>
    <button class="pf-hall" onclick="hallOpen()"><b>THE HALL</b><span>${(()=>{ try { const n=hallList().length; return n?n+' banner'+(n>1?'s':''):'retired cards hang here'; } catch(e){ return ''; } })()} ›</span></button>
    ${(()=>{ const LG=lgList(); return LG.length?`<div class="pf2-hd"><b>LEGENDS</b><span>life milestones</span></div><div class="pf2-grid">${LG.map(m=>`<button class="pf2-lg" onclick="lgOpen('${m.id}')" aria-label="${esc(m.text)}">${lgCardH(m)}</button>`).join('')}</div>`:''; })()}
    <div class="pf2-hd"><b>COLLECTION</b><span>${TC.got.length} card${TC.got.length===1?'':'s'} · tap to pin</span></div>
    <div class="pf2-grid">${grid}</div>
    ${T.length?`<div class="pf2-hd"><b>TITLES</b><span>tap to wear</span></div><div class="pf2-tags">${T.map((t,i)=>`<button class="${t[0]===cur?'on':''}" onclick="titleWear(${i})">${esc(t[0])}</button>`).join('')}</div>`:''}
    ${FR.length>1?`<div class="pf2-hd"><b>CARD GLOW</b><span>${FR.length} earned</span></div><div class="pf2-tags">${FR.map(f=>`<button class="${f.k===fr.k?'on':''}" onclick="pfFrame('${f.k}')">${esc(f.n)}</button>`).join('')}</div>`:''}
    <div class="pf2-btns"><button onclick="rulesOpen()">HOW TO PLAY</button><button onclick="gSheetClose();mTab='card';go('model')">MEASUREMENTS</button><button onclick="gSheetClose();go('evolve')">SKILLS ›</button></div>
  </div>`); }
function pfFrames(){ const R=R_(), F=[{k:'holo', n:'Holo', bg:'var(--holo)'}];
  for (const q of Object.keys(R.sboss||{}).sort()){ const T=SEASON_T[+q.slice(-1)]||{}; F.push({k:'s-'+q, n:(T.name||'Season')+' '+q.slice(0,4), bg:`linear-gradient(135deg,${T.c||'#ff9a3d'},#1a1226 55%,${T.c||'#ff9a3d'})`}); }
  for (const y of Object.keys(R.yboss||{})) F.push({k:'y-'+y, n:'Gold '+y, bg:'var(--f-L)'}); return F; }
function pfFrame(k){ (R_().pf ||= {pins:[]}).frame=k; commit({skipXp:true}); profileOpen(); }
function pfPin(id){ const P=(R_().pf ||= {pins:[]}), L=(P.pins ||= []), k=c=>(c).replace(/'/g,''), i=L.findIndex(x=>k(x)===id); if (i>=0) L.splice(i,1); else { const c=trophyCards().got.find(c=>k(c.t+'|'+c.d)===id); if (!c) return; L.unshift(c.t+'|'+c.d); L.splice(3); } commit({skipXp:true}); profileOpen(); }
function titleWear(i){ const t=(titlesAll().filter(x=>x[2])[i]||[])[0]; if (!t) return; const R=R_(); R.title=R.title===t?'':t; commit({skipXp:true}); profileOpen(); }

/* b388→b390: THE LEVEL ROAD — a full-screen journey: you, your level, the next unlock as a showcase card, then the road of every unlock.
   Nothing you already use is ever locked; features not built yet show as silhouettes marked COMING. */
const LV_ROAD=[[1,'The whole game',1,'b:home','Today, Week, Season, Year, 5-Year, Sunday review'],[5,'Blue card frame',1,'f:R','Your portrait and cards wear blue'],[5,'Hand +1',1,'p:cardback','Hold one more card in a fight'],[8,'Card backs + card art',1,'p:cardback','Shop › Looks: a new pair every season'],[9,'Rest-day fishing',0,'e:🎣','A calm mini-game for rest days'],[10,'Hand +1',1,'p:cardback','Hold one more card'],[10,'Your class',0,'p:st_str','From your top two stats, with an ability'],[12,'Crafting',0,'p:ck_bench','Turn duplicate cards into better ones'],[14,'A pet',0,'e:🐾','Grows with your streak'],[15,'Purple card frame',1,'f:E','Your portrait and cards wear purple'],[15,'Hand +1',1,'p:cardback','Hold one more card'],[16,'Card duels',0,'b:place_arena','Duel the city’s NPCs with your deck'],[18,'Secret card slot',0,'p:cardback','A card nobody knows about'],[20,'Hand +1',1,'p:cardback','Hold one more card'],[20,'Gear with real effects',0,'p:ck_gym','Equip items that change your cards'],[25,'Hand +1',1,'p:cardback','Hold one more card'],[30,'Gold card frame',1,'f:L','The legendary frame'],[30,'Hand +1',1,'p:cardback','Hold one more card'],[50,'Legend',1,'p:trophy','Max level']];
function lrArt(a){ const [t,k]=a.split(':'); if (t==='b') return `<img src="${bldSrc(k)}" alt="">`; if (t==='p') return PXW[k]?`<img src="${PXW[k].src}" alt="">`:''; if (t==='e') return `<b class="lr-e">${k}</b>`;
  if (t==='f') return PXW['card2_'+k]?`<img class="lr-fr" src="${PXW['card2_'+k].src}" alt="">`:''; return ''; }
function levelRoadOpen(){ const xp=computeXP(), lv=levelFor(xp), lo=xpForLevel(lv), hi=xpForLevel(Math.min(MAXLVL,lv+1)), pct=lv>=MAXLVL?1:clamp((xp-lo)/Math.max(1,hi-lo),0,1), segs=Math.round(pct*20);
  const next=LV_ROAD.find(r=>r[0]>lv && r[2]) || LV_ROAD.find(r=>r[0]>lv), toNext=next?Math.max(0,xpForLevel(next[0])-xp):0;
  const groups=[...new Set(LV_ROAD.map(r=>r[0]))]; let side=0, placed=false;
  const node=(l,items)=>{ const have=l<=lv, isNext=next&&l===next[0]; side^=1;
    return `<div class="lr-row ${side?'l':'r'} ${have?'have':isNext?'next':'lock'} ${[10,20,30,50].includes(l)?'big':''}"><span class="lr-node"><i>${l}</i></span><div class="lr-items">${items.map(([,t,b,a,d])=>`<div class="lr-it ${b?'':'soon'}"><span class="lr-ic">${lrArt(a)}${!have&&!b?'<em>?</em>':''}</span><span class="lr-tx"><b>${esc(t)}</b><small>${esc(d)}</small>${b?'':'<u>COMING</u>'}</span></div>`).join('')}</div></div>`; };
  const rows=[]; for (const l of groups){ if (!placed && l>lv){ rows.push(`<div class="lr-row me"><span class="lr-node"><i class="lr-av">${(()=>{ try { return meArt(44); } catch(e){ return ''; } })()}</i></span><div class="lr-items"><div class="lr-you">YOU ARE HERE · LV ${lv}</div></div></div>`); placed=true; } rows.push(node(l, LV_ROAD.filter(r=>r[0]===l))); }
  if (!placed) rows.push(`<div class="lr-row me"><span class="lr-node"><i class="lr-av">${(()=>{ try { return meArt(44); } catch(e){ return ''; } })()}</i></span><div class="lr-items"><div class="lr-you">YOU ARE HERE · LV ${lv}</div></div></div>`);
  const done=groups.filter(l=>l<=lv).length, litPct=Math.round(rows.findIndex(r=>/lr-row me/.test(r))/Math.max(1,rows.length-1)*100);
  let m=document.getElementById('lvr'); if (!m){ m=document.createElement('div'); m.id='lvr'; m.setAttribute('role','dialog'); m.setAttribute('aria-label','Level road'); (document.getElementById('app')||document.body).appendChild(m); }
  m.innerHTML=`<div class="lvr-in"><button class="lvr-x" onclick="document.getElementById('lvr').remove()" aria-label="Close">✕</button>
    <div class="lvr-kick">THE LEVEL ROAD</div>
    <div class="lvr-hero"><div class="lvr-pf hud-pic fr-${frTier(lv)}">${(()=>{ try { return charAnim(96)||meArt(96); } catch(e){ return ''; } })()}</div>
      <div class="lvr-id"><span class="lvr-gem"><small>LV</small><b class="num">${lv}</b></span><b class="lvr-t">${esc(String(titleNow()||titleOf(lv)).toUpperCase())}</b>
        <i class="lvr-xp">${[...Array(20)].map((_,k)=>`<u class="${k<segs?'f':''}"></u>`).join('')}</i><small class="num">${lv>=MAXLVL?'MAX LEVEL':`${(hi-xp).toLocaleString()} XP to level ${lv+1}`}</small></div></div>
    ${next?`<div class="lvr-next"><div class="lvr-nk">NEXT UNLOCK · LV ${next[0]}</div><div class="lvr-card"><span class="lvr-cf" style="background-image:url(${(PXW.card2_E||{}).src||''})"><span class="lvr-ca">${lrArt(next[3])}</span><b>${esc(next[1].toUpperCase())}</b></span></div><div class="lvr-nt"><b>${esc(next[4])}</b><span class="num">${toNext.toLocaleString()} XP to go</span>${next[2]?'':'<u>COMING</u>'}</div></div>`:''}
    <div class="lvr-sum"><span><b class="num">${done}</b> of ${groups.length} stops reached</span><span>nothing you use is ever locked</span></div>
    <div class="lvr-road" style="--lit:${litPct}%">${rows.join('')}</div>
    <button class="lvr-go" onclick="document.getElementById('lvr').remove();charGo('overview')">YOUR CHARACTER ›</button></div>`;
  setTimeout(()=>{ try { const me=m.querySelector('.lr-row.me'), sc=m.querySelector('.lvr-in'); if (me&&sc) sc.scrollTo({top:Math.max(0,me.offsetTop-sc.clientHeight*.55),behavior:'smooth'}); } catch(e){} }, 900); }
