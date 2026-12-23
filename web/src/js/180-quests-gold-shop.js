/* ===================== b247: quest log · gold · shop · seasons — one game ===================== */
const GOLD_START='2026-10-20', QL_START='2026-10-26';   // GOLD_START = GAME_START (declared later in the file)
const LOOT_GOLD=[10,25,60,150];
// ---- clears ----
function dayClear(k){ const d=S.days[k]; return !!d && d.top3.length>=3 && d.top3.every(t=>t.done && (t.text||'').trim()); }
function weekQ(w){ return (S.quests||[]).find(q=>q.mq===w)||null; }
function weekClear(w){ const L=weekInits(w), wk=week(w), q=weekQ(w); return L.length>0 && L.every(i=>wk.inits[i.id]) && (!q || !!q.done); }
function weekPlayed(w){ return weekDays(w).filter(k=>k<=TODAY && dayOn(k)).length>=5 || weekClear(w); }
// ---- seasons: a season is a season; 13 tiers ----
const SEASON_BOSS=[null,{n:'The Frost Giant',ic:'🧊'},{n:'The Thorn Queen',ic:'🌹'},{n:'The Sun Tyrant',ic:'🌞'},{n:'The Harvest Reaper',ic:'🎃'}];
const TIERS=[null,{ic:'💰',l:'50 gold',g:50},{ic:'🎁',l:'Chest',c:0},{ic:'💰',l:'75 gold',g:75},{ic:'🛡️',l:'Streak shield',sh:1},{ic:'🎁',l:'Rare chest',c:1},{ic:'💰',l:'100 gold',g:100},{ic:'🖼️',l:'Season background',bg:1},{ic:'🎁',l:'Rare chest',c:1},{ic:'🛡️',l:'Streak shield',sh:1},{ic:'💰',l:'150 gold',g:150},{ic:'🎁',l:'Epic chest',c:2},{ic:'💰',l:'200 gold',g:200},{ic:'👑',l:'Season title + legendary chest',c:3,title:1}];
function qWeeks(q){ const [a,b]=qBounds(q), out=[]; let w=isoWeek(a); while (weekMonday(w)<=b){ out.push(w); w=weekShift(w,1); } return out; }
function qBossKills(q){ const [a,b]=qBounds(q), K=[]; const inQ=d=>d&&d>=a&&d<=b&&d>=GOLD_START;
  try { for (const k of Object.keys(ABOSS)) for (const m of [a.slice(0,7), addDays(a,32).slice(0,7), addDays(a,62).slice(0,7)]){ if (m>TODAY.slice(0,7)) continue; const B=aBossState(k,m); if (B.dead && inQ(B.killedOn)) K.push({n:B.name, d:B.killedOn}); } } catch(e){}
  const R=R_(); for (const [key,n] of [['vaultkill','The Vault'],['wyrmkill','The Tax Wyrm']]) if (R.chests[key] && inQ(R.chests[key].d)) K.push({n, d:R.chests[key].d});
  for (const [n,d] of Object.entries(S.money.cardDead||{})) if (inQ(d)) K.push({n, d});
  return K; }
function seasonBoss(q){ q=q||THIS_Q; const n=+q.split('-Q')[1], B=SEASON_BOSS[n], krs=(S.quarters?.[q]?.objectives||[]).flatMap(o=>(o.krs||[]).filter(k=>+k.target>0)), hp=krs.length, hits=krs.filter(krHit).length, need=Math.ceil(hp*(typeof sbPct==='function'?sbPct(q):.7)), lv=typeof sbLv==='function'?sbLv(q):1;   /* b416: 70% → 75% → 80% as the boss evolves */
  const [,end]=qBounds(q), left=daysBetween(TODAY,end); return {...B, n:B.n+(lv>1?' '+SB_NUM[lv]:''), lv, q, hp, hits, need, krs, dead:!!R_().sboss?.[q] || (q<SEASON_CARDS && hp>0 && hits>=need), cards:q>=SEASON_CARDS, fight:q>=SEASON_CARDS && left<7 && left>=-14, left, killed:R_().sboss?.[q]||'', showdown:q===THIS_Q && left>=0 && left<7, pct:hp?Math.max(0,1-hits/need):1}; }
/* b348: season finale — from SEASON_CARDS on, the season boss isn't beaten by the numbers alone. In the last week of the season
   (and two weeks after) it comes to fight; your deck is every key result you hit, and you play them to bring it down. */
function seasonDeck(q){ const SB=seasonBoss(q), P=(R_().splay||{})[q]||{}; return [...SB.krs.filter(krHit), ...wkKillCards(q)].map(k=>({k, played:!!P[k.id]})); }
/* b360: season + year finales in the arena (canvas CleanS1 / CleanY1): segmented HP (3 phases / 4 seals), what it's doing, who fights with you, a deck of real goals. */
const SEASON_SK={1:'frost',2:'thorn',3:'sun',4:'reaper'}, SEASON_AR={1:'bg_frost',2:'bg_bloom',3:'bg_heat',4:'bg_harvest'};
function bigStill(k){ const sp=BOSS_SPR[k]||k, P=PXW[sp+'_still']; return P?P.src:''; }
/* b361: the hand always fits between the dialog and the buttons — card size comes from the room it has */
window.addEventListener('resize',()=>{ try { btFit(); } catch(e){} });
function btFit(){ const h=document.querySelector('#bt .bt-hand'); if (!h) return; h.style.removeProperty('--w'); const H=h.getBoundingClientRect().height, w=Math.max(52,Math.min(84,(innerWidth-44)/4,(H-32)/1.4)); h.style.setProperty('--w',w.toFixed(1)+'px'); }
function bigArena(o){ pxNeed(); const d=S.days[TODAY]||{}, hn=(S.habits||[]).filter(h=>(d.habits||{})[h.id]).length, hN=(S.habits||[]).length||1, x=chargeX(), lv=levelFor(computeXP()), me=esc(heroName()), F=o.foe;
  const card=c=>{ const L='CREL'[c.r]; return cfDress(`<span class="btc r-${L} ${pxc('card2_'+L)}">${c.art?`<img class="btc-a" src="${c.art}" alt="">`:''}<b class="btc-p num">${c.p}</b><span class="btc-n">${esc(c.name)}</span><span class="btc-d">${c.txt}</span><span class="btc-s">${c.plate}</span></span>`, L, null, 1); };
  const ALL=o.cards||[], MAXH=7, H=ALL.slice(0,ALL.length>MAXH?MAXH-1:MAXH), more=ALL.length-H.length, html=`<div class="bt big ${o.last?'hit':''}" style="--c:${o.c}">
    <div class="bt-ar ${pxc(PXW[o.ar]?o.ar:'arena_night')}"><div class="bt-stage">
      <span class="bt-sh foe"></span><div class="bt-foe">${btBoss({k:F.k, n:F.n, pct:F.pct, dead:F.dead, ic:F.ic})}${o.last?pxSheet('vfx_slash2_a','bt-fx s',1,.3)+pxSheet('vfx_impact_a','bt-fx i',1,.42)+`<b class="bt-pop num">−${o.last}</b>`:''}</div>
      <span class="bt-sh me"></span><div class="bt-me ${H.length&&o.open&&!F.dead?'turn':''}">${meArt(100)}</div>
      ${(o.allies||[]).slice(0,2).map((a,i)=>bigStill(a.k)?`<img class="bt-ally a${i}" src="${bigStill(a.k)}" alt="${esc(a.n)}">`:'').join('')}</div>
      <div class="bt-box foe ${pxc('ui_hpbox')}"><div class="bt-bh"><b>${esc(F.n)}</b><span>${esc(F.tag)}</span></div><div class="bt-bar seg"><em>HP</em><i>${[...Array(F.segs)].map((_,k)=>`<u style="--w:${Math.round(clamp(F.left*F.segs-k,0,1)*100)}%"></u>`).join('')}</i></div><div class="bt-bf"><span>${esc(F.sub)}</span><b class="num">${esc(F.count)}</b></div></div>
      ${o.intent?`<div class="bt-int big"><b>${o.intent.ic} ${esc(o.intent.t)}</b><span>${esc(o.intent.s)}</span></div>`:''}
      ${(o.allies||[]).length?`<div class="bt-al"><b>⚔ ALLIES</b><span>${esc(o.allies.slice(0,3).map(a=>a.n).join(' + '))}${o.allies.length>3?` +${o.allies.length-3}`:''} fight${o.allies.length===1?'s':''} with you</span></div>`:''}
      <div class="bt-box me ${pxc('ui_hpbox')}"><div class="bt-bh"><b>${me}</b><span>Lv${lv}</span></div><div class="bt-bar ch"><em>CH</em><i><u style="width:${Math.round(hn/hN*100)}%"></u></i></div><div class="bt-bf"><span>${hn}/${hN} DAILIES</span><b class="num">×${x.toFixed(1)}</b></div></div>
    </div>
    <div class="bt-dlg ${pxc('ui_dialog')}" aria-live="polite">${o.msg}<i>▼</i></div>
    <div class="bt-hand ${H.length?'':'empty'}" style="--n:${Math.max(1,H.length+(more?1:0))};${H.length?`grid-template-columns:repeat(${H.length+(more?1:0)-1},minmax(0,1fr)) var(--w)`:''}">${!H.length&&!F.dead?`<div class="bt-empty"><b>NO CARDS YET</b><span>${esc(o.empty||'')}</span></div>`:''}${F.dead?'':H.map((c,i)=>`<button class="bt-c ${o.open?'':'faded'}" style="--i:${Math.max(-3,Math.min(3,i-(H.length-1)/2))};--y:${Math.min(4,Math.abs(i-(H.length-1)/2))*5}px" ${o.open?`onclick="${c.act}"`:'disabled'} aria-label="${o.open?'Play ':''}${esc(c.name)}">${card(c)}</button>`).join('')}${more&&!F.dead?`<span class="bt-more" aria-label="${more} more cards in your deck">+${more}<small>IN DECK</small></span>`:''}</div>
    <div class="bt-btns">${o.btns.map(b=>`<button class="bt-b ${pxc('ui_btn_dark')} ${b[2]?'y':''}" onclick="${b[1]}">${b[0]}</button>`).join('')}</div></div>`;
  let m=document.getElementById('bt'); if (!m){ m=document.createElement('div'); m.id='bt'; m.className='modal bt-m'; document.body.appendChild(m); }
  gSheetClose(); m.innerHTML=html; btFit(); if (o.p3){ const B=finBoss3(o.p3[0],o.p3[1]); if (B.live&&!B.dead) f3Mount(B); } }   /* b420: open finales play the nightly turn */
function seasonFight(q, last){ q=q||(()=>{ const pq=quarterOf(addDays(TODAY,-14)); return pq<THIS_Q && seasonBoss(pq).fight && !seasonBoss(pq).dead ? pq : THIS_Q; })();
  const SB=seasonBoss(q), n=+q.slice(-1), D=seasonDeck(q), used=D.filter(c=>c.played).length, MV=sbMoves(q,used,Math.max(1,SB.need)), need=MV.needEff, hp=SB.dead?0:Math.max(0,need-used), H=D.filter(c=>!c.played), [,end]=qBounds(q);
  const blk=SB.fight&&!SB.dead?sbBlock(q,D):null, isAlly=c=>/^wb-/.test(c.k.id), blocked=c=>blk&&((blk==='ALLY')===isAlly(c));   /* b416 */
  const ph=Math.min(MV.segs,1+Math.floor(used/need*MV.segs)), vn=esc(String(SB.n).replace(/^The /,'')), next=SB.krs.filter(k=>!krHit(k)).sort((a,b)=>(b.current/b.target)-(a.current/a.target))[0];
  const al=(()=>{ try { const [a,b]=qBounds(q); return wkKills(a<WEEKLY_START?WEEKLY_START:a, b).map(B=>({k:B.k, n:vilShort(B)})); } catch(e){ return []; } })();
  const msg=last?`${esc(heroName().toUpperCase())} played <y>${last>1?last+' cards':'a card'}</y>! −${last}${sbHealNow?` · ${vn} <y>heals</y> +1!`:''}`
    :SB.dead?`${vn} is beaten. Its card is in your collection.`:!SB.cards?`This season is scored by the numbers: <y>${SB.hits}/${SB.need}</y> key results.`
    :!SB.fight?`Showdown opens <y>${esc(nice(addDays(end,-6)))}</y>. Every key result you hit is a card.`
    :blk?`${vn} blocks your <y>${blk} cards</y> today. Back tomorrow.`:MV.heal&&R_().sbheal?.[q]===TODAY?`${vn} <y>heals</y>! +1 HP.`
    :next?`PHASE ${ph}. ${vn} hides behind <y>${esc(String(next.text).toUpperCase().slice(0,28))}</y>.`:`PHASE ${ph}. Play your deck.`;
  const cards=H.map(c=>{ const ally=/^wb-/.test(c.k.id); return ally
      ?{r:2, art:bigStill((al.find(a=>c.k.text.startsWith(a.n))||{}).k||'')||(PXW.cart_main||{}).src, p:1, name:c.k.text.replace(/ beaten$/,''), txt:blocked(c)?'blocked today':'weekly kill', plate:'ALLY', act:blocked(c)?`toast('Blocked today — back tomorrow')`:`seasonPlay('${q}','${c.k.id}')`}
      :{r:3, art:(PXW.cart_main||{}).src, p:1, name:c.k.text, txt:blocked(c)?'blocked today':`goal <span class="num">${+c.k.current}/${+c.k.target}</span>`, plate:'GOAL', act:blocked(c)?`toast('Blocked today — back tomorrow')`:`seasonPlay('${q}','${c.k.id}')`}; });
  bigArena({c:'#ff9a3d', ar:SEASON_AR[n], last, empty:'Every key result you hit becomes a card. Weekly kills join as allies.', open:SB.fight&&!SB.dead,
    foe:{k:sbKey(q), n:String(SB.n).replace(/^The /,'').split(' ').slice(SB.lv>1?-2:-1).join(' '), ic:SB.ic, tag:'Q'+n, segs:MV.segs, left:hp/need, sub:SB.dead?'BEATEN':`PHASE ${ph}/${MV.segs}`, count:`${hp}/${need}`, dead:SB.dead, pct:hp/need},
    intent:SB.dead?null:SB.fight?{ic:'⏳',t:`ENDS ${nice(end).toUpperCase()}`, s:next?`Hit “${String(next.text).slice(0,22)}” for a card`:'Play every card you have'}:{ic:'🗓',t:`SHOWDOWN ${nice(addDays(end,-6)).toUpperCase()}`, s:`${D.length}/${need} cards so far`},
    allies:al, msg, cards,
    p3:finP3('sb',q)?['sb',q]:null, btns:SB.fight&&!SB.dead&&H.filter(c=>!blocked(c)).length?[[`PLAY ALL${H.filter(c=>!blocked(c)).length>1?` <small class="num">−${H.filter(c=>!blocked(c)).length}</small>`:''}`,`seasonPlay('${q}','*')`,1],['LOG',`fightEnd();go('quarter')`],['RUN','fightEnd()']]:[['LOG',`fightEnd();go('quarter')`,1],['DECK','fightEnd();deckBuildOpen()'],['RUN','fightEnd()']]}); }
function seasonPlay(q, id){ const SB=seasonBoss(q); if (!SB.fight||SB.dead) return; const R=R_(), P=((R.splay ||= {})[q] ||= {}); let n=0; const D0=seasonDeck(q), blk=sbBlock(q,D0), ok=c=>!blk||((blk==='ALLY')!==/^wb-/.test(c.k.id));
  const before=sbMoves(q,Object.keys(P).length,Math.max(1,SB.need)).heal;
  for (const c of D0) if (!c.played && ok(c) && (id==='*'||c.k.id===id)){ P[c.k.id]=TODAY; n++; }
  const MV=sbMoves(q,Object.keys(P).length,Math.max(1,SB.need)); sbHealNow=MV.heal && !before; if (sbHealNow){ (R.sbheal ||= {})[q]=TODAY; }   /* b416: it heals once, at half */
  if (Object.keys(P).length>=MV.needEff && !R.sboss?.[q]){ (R.sboss ||= {})[q]=TODAY; chestGive('sb:'+q, SB.n, SB.lv>1?3:2); sprPlay('hype'); toast(`💀 ${SB.n.replace(/^The /,'')} falls · legendary card + chest`); }
  commit(); seasonFight(q, n); sbHealNow=false; }
function seasonTrack(q){ q=q||THIS_Q; return rpgC('st:'+q,()=>{ const W=qWeeks(q).filter(w=>weekMonday(w)<=TODAY), ef=R_().econFrom||'9999-W99', old=W.filter(w=>w<ef), nw=W.filter(w=>w>=ef), played=old.filter(weekPlayed), kills=qBossKills(q);
  /* b407: from the economy cutover a tier is earned, not attended — ¾ per villain beaten, ¼ per Sunday review: a perfect season is all 13 */
  let earned=0; for (const w of nw){ try { if (wkBoss(w).dead) earned+=.75; } catch(e){} if (S.weeks?.[w]?.review?.done) earned+=.25; }
  const tier=Math.min(13, played.length+kills.length+Math.floor(earned));
  return {q, tier, played:played.length, weeks:qWeeks(q).length, kills}; }); }
function seasonsSeen(){ const out=[]; let q=quarterOf(GOLD_START); while (q<=THIS_Q){ out.push(q); const [y,n]=q.split('-Q').map(Number); q=n===4?`${y+1}-Q1`:`${y}-Q${n+1}`; } return out; }
const tierShields=()=>seasonsSeen().reduce((a,q)=>{ const t=seasonTrack(q).tier; return a+TIERS.slice(1,t+1).filter(x=>x.sh).length; },0);
const sbossXP=()=>Object.keys(R_().sboss||{}).length*300;
// ---- gold: earned from what you did (since Oct 20), minus what you spent ----
function goldEarned(){ return rpgC('goldE',()=>{ const B={}, add=(k,n)=>{ if (n>0) B[k]=(B[k]||0)+n; };
  for (const [k,d] of Object.entries(S.days||{})){ if (k<GOLD_START) continue; add('Top 3', d.top3.filter(t=>t.done&&(t.text||'').trim()).length*5); if (k>=QL_START && dayClear(k)) add('Daily clears', 20); }
  for (const q of S.quests||[]) if (q.done && q.done>=GOLD_START) add('Quests', ({S:5,M:15,B:40})[q.size]||0);
  for (const w of Object.keys(S.weeks||{})) if (weekMonday(w)>=weekMonday(isoWeek(QL_START)) && weekMonday(w)<=TODAY && weekClear(w)) add('Weekly clears', 60);
  for (const q of seasonsSeen()){ add('Boss kills', qBossKills(q).length*100); if (R_().sboss?.[q]) add('Boss kills', 100); const t=seasonTrack(q).tier; add('Season tiers', TIERS.slice(1,t+1).reduce((a,x)=>a+(x.g||0),0)); }
  for (const it of R_().loot||[]) if ((it.d||'')>=GOLD_START) add('Chest loot', LOOT_GOLD[it.r]||0);
  return B; }); }
const goldSpent=()=>(R_().spent||[]).reduce((a,x)=>a+(+x.cost||0),0);
function goldNow(){ return Math.max(0, Object.values(goldEarned()).reduce((a,b)=>a+b,0) - goldSpent()); }
// ---- shop ----
const SHOP=[{id:'shield',ic:'🛡️',n:'Streak shield',d:'Saves a missed day · max 3',cost:150,g:'p'},
  {id:'xp2',ic:'⚡',n:'Double XP today',d:'2× XP till midnight',cost:250,g:'p'},
  {id:'chest',ic:'🎁',n:'Open a chest now',d:'Instant loot',cost:200,g:'p'},
  {id:'bomb',ic:'🧨',n:'Boss bomb',d:'25 dmg to any boss',cost:350,g:'p'},
  {id:'reroll',ic:'🎲',n:'Re-roll the weekly quest',d:'New money quest',cost:75,g:'p'},
  {id:'rw_food',ic:'🍜',n:'Guilt-free takeout',d:'Order the thing. No tracking guilt.',cost:300,g:'r'},
  {id:'rw_movie',ic:'🎬',n:'Movie or night out',d:'A night out, earned.',cost:450,g:'r'},
  {id:'rw_off',ic:'🛋️',n:'Night off',d:'No tasks tonight — rest is part of the plan.',cost:500,g:'r'},
  {id:'rw_treat',ic:'👟',n:'Treat under $50',d:'Something small you’ve been eyeing.',cost:800,g:'r'},
  {id:'rw_event',ic:'🎟️',n:'Experience or event',d:'Concert, game, class — something to do.',cost:1500,g:'r'},
  {id:'rw_big',ic:'🛍️',n:'Big treat under $150',d:'The bigger thing. Saved up for it.',cost:2500,g:'r'}];
const shieldsBought=()=>(R_().spent||[]).filter(x=>x.item==='shield').length;
function shopBuy(id){ const it=SHOP.find(x=>x.id===id); if (!it) return; if (goldNow()<it.cost) return toast(`Need ${it.cost-goldNow()} more 💰`);
  if (id==='shield' && shieldsLeft()>=shieldCap()) return toast(`You already hold ${shieldCap()} shields`);
  if (id==='respec' && !AREAS.some(A=>tCost(A.k)>0)) return toast('No talent points spent yet — nothing to reset');
  if (id==='xp2' && (R_().spent||[]).some(x=>x.item==='xp2'&&x.d===TODAY)) return toast('Double XP is already on today');
  if (id==='reroll'){ const q=weekQ(isoWeek(TODAY)); if (!q) return toast('No weekly quest yet'); if (q.done) return toast('This week’s quest is already done'); }
  if (id==='bomb') return bombPick();
  const R=R_(); (R.spent ||= []).push({d:TODAY, item:id, cost:it.cost}); if (id==='respec') tRespec();
  if (id==='chest') chestGive('shop'+Date.now(), 'Shop chest', 0);
  if (id==='reroll'){ const q=weekQ(isoWeek(TODAY)), O=mqOpts().filter(t=>'💰 '+t!==q.text); if (O.length) q.text='💰 '+O[Math.floor(Math.random()*O.length)]; }
  commit({skipXp:true});
  toast(id==='shield'?'🛡️ Shield bought':id==='respec'?'🔄 Points refunded — spend them again':id==='xp2'?'⚡ Double XP is on for today':id==='chest'?'🎁 Chest added — open it from your loot':id==='reroll'?'🎲 New weekly quest':`${it.ic} ${it.n} — enjoy it, you earned it`); }
function bombPick(){ const it=SHOP.find(x=>x.id==='bomb'); gSheet(`<span class="tag">Boss bomb · ${it.cost} 💰</span><h2 class="g-sh-t">Which boss?</h2><div class="shop">${Object.entries(ABOSS).map(([k,B])=>{ let st=null; try { st=aBossState(k); } catch(e){} return `<div class="shop-i"><span>${bossMini('ab_'+k)||B.ic||'👹'}</span><div><b>${esc(B.n||B.name||k)}</b><small>${st?`${Math.round(st.hp)}/${st.max} HP`:''}</small></div><button class="btn sm" onclick="bombBoss('${k}')">Bomb</button></div>`; }).join('')}</div>`); }
function bombBoss(k){ const it=SHOP.find(x=>x.id==='bomb'); if (goldNow()<it.cost) return toast(`Need ${it.cost-goldNow()} more 💰`); const R=R_(); (R.spent ||= []).push({d:TODAY, item:'bomb', cost:it.cost, k}); commit({skipXp:true}); gSheetClose(); toast('🧨 Boom — 25 damage'); }
/* b360: places (canvas Shop/Hall/Deck/Quests/Rules T4) — every place is a room with someone in it who tells you the one thing that matters now. Stills only: NPCs don't loop. */
const ROOMS={shop:{bg:'int_shop',npc:'npc_shopkeeper',t:'ITEM SHOP',who:'SHOPKEEP',c:'#ffd36b'},hall:{bg:'int_hall',npc:'npc_curator',t:'THE HALL',who:'CURATOR',c:'#b46cff'},war:{bg:'int_war',npc:'npc_strategist',t:'WAR ROOM',who:'STRATEGIST',c:'#ff7a5c'},
  guild:{bg:'int_guild',npc:'npc_guildmaster',t:'QUEST LOG',who:'GUILD',c:'#7dffa8'},library:{bg:'int_library',npc:'npc_tutor',t:'HOW TO PLAY',who:'PROFESSOR',c:'#6cc6ff'},
  bestiary:{bg:'int_bestiary',npc:'npc_scholar',t:'BESTIARY',who:'SCHOLAR',c:'#ff6b8a'},camp:{bg:'int_camp',npc:'npc_marshal',t:'THE SEASON',who:'MARSHAL',c:'#ff9a3d'},vault:{bg:'int_treasury',npc:'npc_banker',t:'THE VAULT',who:'BANKER',c:'#ffd36b'}};
function plHead(k, sub, line, right){ const P=ROOMS[k], bg=PXW[P.bg], n=PXW[P.npc];
  return `<div class="pl td1" style="--c:${P.c}"><div class="pl-sc" style="${bg?`--bg:url(${bg.src})`:''}">${n?`<img class="pl-npc" src="${n.src}" alt="">`:''}<div class="pl-tt"><b>${P.t}</b><small>${sub}</small></div>${right?`<span class="pl-r">${right}</span>`:''}</div><div class="pl-say"><b>${P.who}:</b> ${line}</div></div>`; }
function shopOpen(t){ shopTab=['p','l','r'].includes(t)?t:'p'; gSheetLive(shopBody); }
function shopBody(){ const g=goldNow(), E=goldEarned(), sl=shieldsLeft(), missed=!dayActive(addDays(TODAY,-1)), cheap=SHOP.filter(it=>it.cost<=g).sort((a,b)=>b.cost-a.cost)[0];
  return (plHead('shop','SPEND YOUR GOLD', missed&&sl<3?'Welcome back! The <y>Streak shield</y> saves a missed day. Want one?':cheap?`You’ve got <y>${g.toLocaleString()} gold</y>. The <y>${esc(cheap.n)}</y> is yours if you want it.`:'Come back with more gold — Top 3s, quests and clears all pay.', `💰 <span class="num">${g.toLocaleString()}</span>`)+`<div class="pl-b td1">${shopTabs()}`+(shopTab==='l'?shopLooks()+'</div>':shopTab==='r'?shopRewards()+'</div>':`
    ${[['p','Power-ups']].map(([gk,gl])=>`<div class="tag" style="margin:14px 0 6px">${gl}</div><div class="shop">${SHOP.filter(it=>it.g===gk).map(it=>`<div class="shop-i"><span>${PXB['shop_'+it.id]?`<img class="pxb" src="${PXB['shop_'+it.id]}" alt="">`:it.ic}</span><div><b>${it.n}</b><small>${it.d}</small></div><button class="btn sm ${g<it.cost||(it.id==='shield'&&sl>=3)?'ghost':''}" onclick="shopBuy('${it.id}')">${it.cost} 💰</button></div>`).join('')}</div>`).join('')}
    ${(()=>{ let e=perfectWeeks(); try { e+=tierShields()+shieldsBought(); } catch(x){} const extra=Math.max(0,e-Object.keys(S.shieldUsed||{}).length-3); return extra?`<div class="shop-sh">➕ ${extra} more shield${extra===1?'':'s'} waiting — one refills you each time you use one.</div>`:''; })()}
    ${(()=>{ const owe=goldSpent()-Object.values(E).reduce((a,b)=>a+b,0); return owe>0?`<div class="shop-sh" style="color:var(--bad)">Gold is ${owe} under — something you were paid for got unticked. New gold fills that first.</div>`:''; })()}
    <div class="shop-sh">🛡️ <b>${sl}/3</b> shields · earned from perfect weeks (all 7 days active) and season tiers 4 & 9, or bought here. When you miss a day, Today offers to use one.</div>
    <div class="tag" style="margin:14px 0 6px">Where your gold came from</div>
    <div class="shop-e">${Object.entries(E).sort((a,b)=>b[1]-a[1]).map(([k,v])=>`<div><span>${k}</span><b class="num">+${v}</b></div>`).join('')||'<div class="sub">Finish a Top 3, a quest or a clear to start earning.</div>'}${goldSpent()?`<div><span>Spent</span><b class="num" style="color:var(--bad)">−${goldSpent()}</b></div>`:''}</div></div>`)); }
// ---- quest log ----
function questLogData(){ const d=S.days[TODAY]||day(TODAY), t3=d.top3.filter(t=>(t.text||'').trim()), t3d=t3.filter(t=>t.done).length, h=Object.values(d.habits||{}).filter(Boolean).length;
  const WL=weekInits(THIS_WEEK), wk=week(THIS_WEEK), mq=weekQ(THIS_WEEK), wTot=WL.length+(mq?1:0), wDone=WL.filter(i=>wk.inits[i.id]).length+(mq&&mq.done?1:0);
  return {t3d, h, hTot:S.habits.length, daily:dayClear(TODAY), wDone, wTot, weekly:weekClear(THIS_WEEK), mq, tier:seasonTrack().tier}; }
function questLine(){ if (curDay!==TODAY) return ''; const Q=questLogData();
  return `<button class="ql-line" onclick="questLogOpen()"><span>📜</span><b>Quest log</b><i>·</i><span class="${Q.weekly?'ok':''}">week ${Q.wDone}/${Q.wTot||0}</span>${Q.daily?'<i>·</i><span class="ok">day cleared ✓</span>':''}<em>›</em></button>`; }
// trophies: titles, ranks and badges in one place (they used to be separate counters)
function trophiesBody(){ const T=titlesAll(), U=T.filter(t=>t[2]), MR=(()=>{ try { return moneyRank(); } catch(e){ return null; } })(), cur=titleNow();
  const ranks=AREAS.map(a=>{ const I=areaInfo(a.k); return I?`<div class="tr-r" style="--c:${a.c}"><span>${esc(a.n)}</span><b>${esc(I.rank)}</b><em>LV ${I.lvl}</em></div>`:''; }).join('');
  const WB=(()=>{ try { return wkBoss(); } catch(e){ return {none:1}; } })();
  return plHead('hall',`${U.length} TITLE${U.length===1?'':'S'} · ${Object.keys(S.badges||{}).length} BADGES`, WB.none||WB.dead?`${U.length} pedestal${U.length===1?'':'s'} filled. A new villain comes Monday.`:`${U.length} pedestal${U.length===1?'':'s'} filled. Beat <y>${esc(vilShort(WB))}</y> by Sunday for the next.`)+`<div class="pl-b td1">
    <div class="tag" style="margin:12px 0 6px">Ranks</div><div class="tr-l">${MR?`<div class="tr-r" style="--c:#39ff9f"><span>Money rank</span><b>${MR.r[0]} ${esc(MR.r[1])}</b><em>${MR.i+1}/${MRANKS.length}</em></div>`:''}${ranks}</div>
    <div class="tag" style="margin:14px 0 6px">Titles</div>
    <div class="tr-t">${T.filter(t=>t[2]).map(([t,how])=>`<button class="ttl ${cur===t?'on':''}" onclick="titleSet(${JSON.stringify(t).replace(/"/g,'&quot;')})"><i class="ttl-p" aria-hidden="true"></i><b>${esc(t)}</b><small>${esc(how)}</small>${cur===t?'<em>WORN</em>':''}</button>`).join('')}</div>
    <details class="tr-lk"><summary>${T.filter(t=>!t[2]).length} still to earn</summary>${T.filter(t=>!t[2]).map(([,how])=>`<p>${esc(how)}</p>`).join('')}</details>
    <div class="row" style="gap:8px;margin-top:12px"><button class="btn ghost sm" onclick="badgesOpen()">Loot and badges ›</button><button class="btn ghost sm" onclick="codexOpen()">📖 Codex ›</button></div></div>`; }
function questLogOpen(){ gSheetLive(questLogBody); }
function questLogBody(){ const Q=questLogData(), d=ensureDay(TODAY), WL=weekInits(THIS_WEEK), wk=week(THIS_WEEK), T=seasonTrack(), SB=seasonBoss(), cq=classQuest(THIS_Q), cl=classFor(THIS_Q), se=season();
  const row=(on,txt,act,sub)=>`<button class="ql-r ${on?'on':''}" onclick="${act}"><span class="ql-b">${on?'✓':''}</span><span class="ql-t">${txt}${sub?`<small>${sub}</small>`:''}</span></button>`;
  const side=bountyBoard(TODAY);
  const boards=[Q.daily,Q.weekly,SB.dead].filter(Boolean).length;
  return plHead('guild','DAILY · WEEKLY · SEASON · SIDE', boards>=3?'Every board cleared. Rest — you earned it.':`Three boards. ${boards?`${boards} cleared. `:''}Finish a whole board for its chest.`)+`<div class="pl-b td1">
    <div class="ql-s"><div class="ql-h"><b>Daily</b><span class="${Q.daily?'ok':''}">${Q.daily?'✓ cleared':`${Q.t3d}/3 → 🎁 +20💰`}</span></div>
      ${d.top3.map((t,i)=>(t.text||'').trim()?row(t.done,esc(t.text),`curDay=TODAY;toggleTop3(${i})`,'Top 3 · +5 💰'):'').join('')||'<div class="sub ql-e">Write today’s Top 3 to get daily quests.</div>'}
      <div class="ql-hb">Habits ${Q.h}/${Q.hTot}</div></div>
    <div class="ql-s"><div class="ql-h"><b>Weekly</b><span class="${Q.weekly?'ok':''}">${Q.weekly?'✓ cleared':`${Q.wDone}/${Q.wTot} → 🎁 +60💰`}</span></div>
      ${WL.map(i=>row(!!wk.inits[i.id],esc(i.text),`toggleInit('${THIS_WEEK}','${i.id}')`)).join('')}${Q.mq?row(!!Q.mq.done,esc(Q.mq.text.replace(/^💰 /,'')),Q.mq.done?`questUndo('${Q.mq.id}')`:`questDone('${Q.mq.id}')`,'Money quest'):''}
      ${!WL.length&&!Q.mq?'<div class="sub ql-e">No weekly goals set — add them on the Week page.</div>':''}<button class="btn ghost sm" style="margin-top:6px" onclick="gSheetClose();go('week')">Open the week ›</button></div>
    <div class="ql-s"><div class="ql-h"><b>Season</b><span>Tier ${T.tier}/13</span></div>
      ${row(SB.dead, `${SB.ic} Defeat ${SB.n}`, 'seasonOpen()', SB.hp?`${SB.hits}/${SB.need} key results to win`:'Set this season’s goals to summon it')}
      ${cq?row(cq.n>=cq.target, `${cl.ic} ${esc(cq.label)}`, 'seasonOpen()', `${Math.min(cq.n,cq.target)}/${cq.target} · ${cl.name} class quest`):''}
      <button class="btn ghost sm" style="margin-top:6px" onclick="seasonOpen()">${se.ic} Season track ›</button></div>
    ${side}</div>`; }
// ---- season sheet ----
function seasonOpen(){ const se=season(), T=seasonTrack(), SB=seasonBoss(), cq=classQuest(THIS_Q), cl=classFor(THIS_Q);
  const tiers=TIERS.slice(1).map((x,i)=>`<div class="st-t ${i<T.tier?'on':''} ${i===T.tier?'next':''}"><b class="num">${i+1}</b><span>${x.ic}</span><small>${x.l}</small></div>`).join('');
  gSheet(plHead('camp',`SEASON ${se.no} · ${esc(String(se.name).toUpperCase())} · ${se.left} DAYS LEFT`, SB.dead?`<y>${esc(SB.n.replace(/^The /,''))}</y> is down. Hold the line until the season turns.`:`${esc(SB.n.replace(/^The /,''))} falls when you land <y>${Math.max(0,(SB.need||0)-(SB.hits||0))}</y> more key result${(SB.need||0)-(SB.hits||0)===1?'':'s'}.`)+`<div class="pl-b td1">
    ${SB.showdown&&!SB.dead?`<div class="st-show">⚔️ Showdown week — finish key results to bring down ${SB.n}</div>`:''}
    <div class="st-h"><b>Tier ${T.tier}/13</b><span>${T.played} week${T.played===1?'':'s'} played · ${T.kills.length} boss kill${T.kills.length===1?'':'s'}</span></div>
    <div class="st-track" id="st-track">${tiers}</div>
    
    <div class="sb-card ${SB.dead?'dead':''}"><div class="sb-ic">${SB.dead?'💀':SB.ic}</div><div class="sb-in"><small>SEASON BOSS</small><b>${SB.n}</b><div class="sb-bar"><i style="width:${Math.round(SB.pct*100)}%"></i></div>
      <small>${SB.dead?`💀 ${SB.killed?nice(SB.killed):''}`:SB.hp?`${SB.hits}/${SB.need}`:'Set goals to summon'}</small></div></div>
    ${cq?`<div class="st-cq"><span>${cl.ic}</span><div><b>${esc(cq.label)}</b><small>${cl.name} class quest · ${Math.min(cq.n,cq.target)}/${cq.target}</small><div class="sb-bar cq"><i style="width:${Math.round(Math.min(1,cq.n/cq.target)*100)}%"></i></div></div></div>`:''}
    ${seasonHubMore()}</div>`);
  setTimeout(()=>{ const t=document.getElementById('st-track'), on=t?.children[Math.max(0,T.tier-1)]; if (t&&on){ t.style.scrollBehavior='auto'; t.scrollLeft=on.offsetLeft-t.clientWidth/2+on.clientWidth/2; t.style.scrollBehavior=''; } },50); }   /* b403: jump, don't glide, on open (the glide made the season screenshot flaky) */
/* b330: the Season hub — one quarter, one screen: goals, every area's season branch and its relic, the boss, the other bosses.
   Each row is a doorway (tap → the page that owns the numbers), so nothing is tracked twice. */
function seasonHubMore(){ try { const Q=S.quarters?.[THIS_Q]||{objectives:[]}, K=(Q.objectives||[]).flatMap(o=>o.krs||[]), hit=K.filter(k=>krPct(k)>=1).length, avg=K.length?Math.round(K.reduce((a,k)=>a+krPct(k),0)/K.length*100):0;
  const rows=AREAS.map(A=>{ const sn=tSeason(A.k), dn=sn.nodes.filter(x=>x.done).length, [nm,ic]=tSeaName(THIS_Q);
    return `<button class="sh-r" style="--c:${A.c}" onclick="gSheetClose();areaOpen('${A.k}')"><b>${esc(A.n.split(' ')[0])}</b><span class="sh-pips">${sn.nodes.map(x=>`<i class="${x.done?'on':''}"></i>`).join('')||'<small>no goals yet</small>'}</span><em>${sn.relic?`${ic} won`:sn.nodes.length?`${dn}/${sn.nodes.length}`:'＋'}</em></button>`; }).join('');
  const B=(()=>{ try { const L=bossList(); return {up:L.filter(b=>!b.dead).length, n:L.length}; } catch(e){ return null; } })(), rel=tRelics().filter(r=>r.q===THIS_Q).length;
  return `<div class="sh-sec"><div class="row between"><span class="tag">Goals</span><button class="linkbtn" onclick="gSheetClose();go('quarter')">Quarterly ›</button></div>
      <button class="sh-goal" onclick="gSheetClose();go('quarter')"><b class="num">${avg}%</b><span>${hit} of ${K.length} key results hit · ${(Q.objectives||[]).length} goals</span></button></div>
    <div class="sh-sec"><div class="row between"><span class="tag">Season branches</span><span class="sub">${rel} relic${rel===1?'':'s'} this season</span></div><div class="sh-rows">${rows}</div>
      <div class="sub" style="font-size:13px;margin-top:6px">Hit all → a relic: +1 point, +5% XP.</div></div>
    ${B?`<button class="sh-goal" style="margin-top:10px" onclick="gSheetClose();go('bosses')"><b class="num">${B.up}</b><span>boss${B.up===1?'':'es'} awake of ${B.n} · fight them with real work ›</span></button>`:''}`; } catch(e){ return `<button class="btn ghost sm" style="margin-top:12px" onclick="gSheetClose();go('quarter')">This quarter’s goals ›</button>`; } }
// ---- season recap: first open of a new quarter ----
function seasonRecapCheck(force){ try { const R=R_(), [y,n]=THIS_Q.split('-Q').map(Number), prev=force||(n===1?`${y-1}-Q4`:`${y}-Q${n-1}`); if (!force && (R.recapSeen===prev || prev<quarterOf(GOLD_START) || (S.fresh && prev<quarterOf(S.fresh)))) return;   /* b442: never a finale for a season before you joined */
  const T=seasonTrack(prev), SB=seasonBoss(prev), pn=+prev.split('-Q')[1], wks=qWeeks(prev), best=wks.map(w=>[w,weekXp(w)]).sort((a,b)=>b[1]-a[1])[0];
  R.recapSeen=prev; commit({skipXp:true}); swrOpen(prev); } catch(e){ console.warn('recap',e); } }

/* b404: SEASON WRAPPED — the season-end ceremony looks back at your deck: most-played card, biggest hit, the villains you met, your class mix, and you pick next season's focus class (its cards hit +10% all next season, from the new-rule weeks) */
const SW_ST=['STR','DEX','INT','CHA','WIS','LUCK'], SW_C={STR:'#e8434f',DEX:'#f08a2c',INT:'#3f7cf0',CHA:'#e04fb8',WIS:'#8a5cf0',LUCK:'#2fb96a'};
function swrData(q){ return rpgC('swr:'+q,()=>{ const W=qWeeks(q).filter(w=>weekMonday(w)<=TODAY), plays=[], vil=[];
  for (const w of W){ let B; try { B=wkBoss(w); } catch(e){ continue; } if (B.none) continue; vil.push({w, k:B.k, st:B.st, n:vilShort(B), dead:!!B.dead, live:w===THIS_WEEK&&!B.dead, shel:!!B.sheltered}); for (const p of (B.plays||[])) plays.push({...p, w, hit:Math.round(p.real??p.dmg??0)}); }
  const by={}; for (const p of plays){ const k=String(p.c.l||'').replace(/\s*·.*$/,''); (by[k] ||= {n:0, c:p.c}).n++; } const top=Object.entries(by).sort((a,b)=>b[1].n-a[1].n)[0];
  const big=[...plays].sort((a,b)=>b.hit-a.hit)[0], mix={}; SW_ST.forEach(s=>mix[s]=0); for (const p of plays) if (mix[p.c.st]!=null) mix[p.c.st]++;
  const tot=SW_ST.reduce((x,s)=>x+mix[s],0), low=[...SW_ST].sort((a,b)=>mix[a]-mix[b])[0]; let T={tier:0}; try { T=seasonTrack(q); } catch(e){}
  return {q, weeks:W.length, plays:plays.length, top:top?{l:top[0], n:top[1].n, c:top[1].c}:null, big, vil, mix, tot, low, tier:T.tier||0, beat:vil.filter(v=>v.dead).length}; }); }
function sFocusOf(d){ const q=quarterOf(d); return (R_().sFocus||{})[q]||null; }
function nextQ(q){ const [y,n]=q.split('-Q').map(Number); return n===4?`${y+1}-Q1`:`${y}-Q${n+1}`; }
let swrQ=null, swrI=0, swrT=[];
/* b406: SEASON FINALE, pushed — a cold open with its own chiptune score, season particles bursting out, pixel-dissolve cuts between screens, a spinning card reveal,
   a slow-motion critical hit, villains marching in, a radar of your classes drawing itself, a season trophy, a hand of class cards, and the next season falling in */
const SW_MED=[[13,'LEGEND','#ff8aff'],[8,'GOLD','#ffcf4a'],[4,'SILVER','#dfe8ff'],[0,'BRONZE','#d98a4a']];
function swrMedal(t){ return SW_MED.find(m=>t>=m[0]); }
const SWM=(()=>{ let ctx=null, timer=null, step=0, gain=null;
  const N=f=>440*Math.pow(2,(f-69)/12), BASS=[45,45,52,52,48,48,43,43], ARP=[69,72,76,72,67,71,74,71,72,76,79,76,71,74,79,74];
  const note=(f,t,d,type,v)=>{ const o=ctx.createOscillator(), g=ctx.createGain(); o.type=type; o.frequency.value=f; g.gain.setValueAtTime(v,t); g.gain.exponentialRampToValueAtTime(.0001,t+d); o.connect(g); g.connect(gain); o.start(t); o.stop(t+d+.02); };
  const drum=(t,hi)=>{ const b=ctx.createBuffer(1,ctx.sampleRate*.08,ctx.sampleRate), d=b.getChannelData(0); for (let i=0;i<d.length;i++) d[i]=(Math.random()*2-1)*Math.pow(1-i/d.length,hi?6:2); const s=ctx.createBufferSource(), g=ctx.createGain(); s.buffer=b; g.gain.value=hi?.05:.12; s.connect(g); g.connect(gain); s.start(t); };
  const tick=()=>{ if (!ctx) return; const t=ctx.currentTime+.05, b=Math.floor(step/4)%BASS.length; if (step%2===0) note(N(BASS[b]),t,.22,'triangle',.16); note(N(ARP[step%16]),t,.1,'square',.035); if (step%4===0) drum(t,false); if (step%4===2) drum(t,true); step++; };
  return { on(){ try { if (!SFX.on()) return; const C=window.AudioContext||window.webkitAudioContext; if (!C) return; ctx ||= new C(); ctx.resume?.(); if (timer) return; gain=ctx.createGain(); gain.gain.value=.0001; gain.connect(ctx.destination); gain.gain.exponentialRampToValueAtTime(.7,ctx.currentTime+1.2); step=0; timer=setInterval(tick,125); } catch(e){} },
    duck(){ try { if (gain&&ctx){ gain.gain.cancelScheduledValues(ctx.currentTime); gain.gain.setValueAtTime(.15,ctx.currentTime); gain.gain.exponentialRampToValueAtTime(.7,ctx.currentTime+.8); } } catch(e){} },
    off(){ try { if (gain&&ctx) gain.gain.exponentialRampToValueAtTime(.0001,ctx.currentTime+.6); const t=timer; timer=null; setTimeout(()=>clearInterval(t),650); } catch(e){} } }; })();
function swrOpen(q){ swrQ=q||THIS_Q; swrI=0; swrRender(); SWM.on(); }
function swrClose(){ swrT.forEach(clearTimeout); swrT=[]; SWM.off(); document.getElementById('swr')?.remove(); }
function swrPick(st){ const R=R_(), nq=nextQ(swrQ); (R.sFocus ||= {})[nq]=st; commit({skipXp:true}); const m=document.getElementById('swr'); m?.querySelectorAll('.sw-pk button').forEach(b=>b.classList.add(b.dataset.s===st?'won':'gone')); SFX.play('loot'); SWM.duck(); hapHit('break'); swrT.push(setTimeout(()=>{ swrI++; swrRender(); },1300)); }
function swrNext(){ SWM.on(); const m=document.getElementById('swr'); if (!m) return; swrI++; swrRender(); }
function swrCount(el,to,ms,tick){ if (!el) return; const t0=performance.now(), f=()=>{ const k=Math.min(1,(performance.now()-t0)/ms), v=Math.round(to*(1-Math.pow(1-k,3))); if (el.textContent!==String(v)&&tick) SFX.play('tick'); el.textContent=v; if (k<1) requestAnimationFrame(f); }; requestAnimationFrame(f); }
function swrBurst(n,glyph,col){ return [...Array(n)].map((_,i)=>{ const a=i/n*Math.PI*2+(i%3)*.3, r=110+(i*53)%120; return `<i style="--x:${Math.round(Math.cos(a)*r)}px;--y:${Math.round(Math.sin(a)*r)}px;--r:${(i*67)%360}deg;--d:${(i%5)*.03}s;color:${col}">${glyph}</i>`; }).join(''); }
function swrFx(kind,m){ const at=(ms,fn)=>swrT.push(setTimeout(fn,ms)), shake=()=>{ m.classList.remove('sk'); void m.offsetWidth; m.classList.add('sk'); }, boom=()=>{ SFX.play('boom'); SWM.duck(); hapHit('heavy'); shake(); };
  if (kind==='cold'){ m.querySelectorAll('.sw-type').forEach((el,i)=>{ const txt=el.dataset.t; el.textContent=''; at(300+i*1000,()=>{ let k=0; const tt=setInterval(()=>{ el.textContent=txt.slice(0,++k); if (k%2) SFX.play('tick'); if (k>=txt.length) clearInterval(tt); },38); swrT.push(tt); }); }); at(3500,()=>{ if (swrI===0){ swrI=1; swrRender(); } }); }
  if (kind==='open'){ at(120,()=>{ boom(); }); at(950,()=>{ SFX.play('fanfare'); hapHit('kill'); try { confetti(); } catch(e){} }); at(1500,()=>m.querySelectorAll('.sw-row b[data-n]').forEach((b,i)=>at(i*260,()=>swrCount(b,+b.dataset.n,700,true)))); }
  if (kind==='card'){ at(300,()=>SFX.play('whoosh')); at(1450,()=>{ SFX.play('loot'); hapHit('heavy'); }); at(2000,()=>{ boom(); swrCount(m.querySelector('.sw-x2 b'),+m.querySelector('.sw-x2 b').dataset.n,600,true); }); }
  if (kind==='hit'){ at(600,()=>SFX.play('whoosh')); at(1250,()=>{ SFX.play('crit'); SFX.play('boom'); SWM.duck(); hapHit('kill'); shake(); swrCount(m.querySelector('.sw-dmg b'),+m.querySelector('.sw-dmg b').dataset.n,450,false); }); }
  if (kind==='vil'){ m.querySelectorAll('.sw-v').forEach((v,i)=>at(250+i*150,()=>{ SFX.play(v.classList.contains('dead')?'hit':'tick'); if (v.classList.contains('dead')) hapHit('medium'); })); const n=m.querySelectorAll('.sw-v').length; at(450+n*150,()=>{ SFX.play('kill'); shake(); }); }
  if (kind==='mix'){ for (let i=0;i<6;i++) at(500+i*180,()=>{ SFX.play('coin'); hapHit('light'); }); at(1700,()=>boom()); }
  if (kind==='troph'){ at(400,()=>SFX.play('whoosh')); at(1100,()=>{ boom(); SFX.play('level'); try { confetti(); } catch(e){} hapHit('kill'); }); }
  if (kind==='new'){ at(200,()=>{ SFX.play('level'); hapHit('success'); }); } }
function swrRender(){ swrT.forEach(x=>{ clearTimeout(x); clearInterval(x); }); swrT=[]; let m=document.getElementById('swr'); if (!m){ m=document.createElement('div'); m.id='swr'; m.setAttribute('role','dialog'); m.setAttribute('aria-label','Season finale'); document.body.appendChild(m); }
  const D=swrData(swrQ), n=+swrQ.split('-Q')[1], T=SEASON_T[n], nq=nextQ(swrQ), nn=+nq.split('-Q')[1], NT=SEASON_T[nn], B0=(()=>{ try { return wkBoss(THIS_WEEK); } catch(e){ return {}; } })(), pick=(R_().sFocus||{})[nq], MED=swrMedal(D.tier);
  const bg=k=>{ try { return `<svg viewBox="0 0 200 240" preserveAspectRatio="xMidYMid slice">${SEASON_BG[k]('swb'+k)}</svg>`; } catch(e){ return ''; } }, letters=(w,d0)=>[...w].map((ch,i)=>`<i style="--d:${d0+i*.07}s">${ch===' '?'&nbsp;':esc(ch)}</i>`).join('');
  const av=(()=>{ try { return charAnim(120)||meArt(120); } catch(e){ return ''; } })(), GL={1:'❄',2:'✿',3:'✦',4:'❦'};
  const fall=k=>[...Array(28)].map((_,i)=>`<i style="left:${(i*37)%100}%;--d:${(i%9)*.18}s;--u:${2.2+(i%5)*.35}s">${GL[k]||'✦'}</i>`).join('');
  const mx=Math.max(1,...SW_ST.map(s=>D.mix[s])), pt=(i,v)=>{ const a=-Math.PI/2+i*Math.PI/3, r=18+62*v; return [100+Math.cos(a)*r,100+Math.sin(a)*r]; };
  const poly=SW_ST.map((s,i)=>pt(i,D.mix[s]/mx).map(x=>x.toFixed(1)).join(',')).join(' '), ring=f=>SW_ST.map((s,i)=>pt(i,f).map(x=>x.toFixed(1)).join(',')).join(' ');
  const slides=[
   ['cold',`<div class="sw-in sw-cold"><p class="sw-type" data-t="${D.weeks} weeks."></p><p class="sw-type" data-t="${D.plays} cards played. ${D.vil.length} villains."></p><p class="sw-type big" data-t="This was ${T.name}."></p></div>`],
   ['open',`<div class="sw-in"><div class="sw-rays" style="--sc:${T.c}"></div><span class="sw-ring"></span><span class="sw-ring r2"></span><div class="sw-burst">${swrBurst(22,GL[n]||'✦',T.c)}</div><span class="sw-ic">${T.ic}</span><b class="sw-big ca" style="--sc:${T.c}">${letters(T.name.toUpperCase(),.5)}</b><b class="sw-stamp">SEASON COMPLETE</b>
     <div class="sw-row"><span><b class="num" data-n="${D.weeks}">0</b>weeks</span><span><b class="num" data-n="${D.tier}">0</b>of 13 tiers</span><span><b class="num" data-n="${D.beat}">0</b>villains beaten</span></div><p class="sw-tap">tap ›</p></div>`],
   ['card',D.top?`<div class="sw-in"><small class="sw-k">YOUR MOST-PLAYED CARD</small><div class="sw-god" style="--sc:#ffcf4a"></div><div class="sw-flip"><div class="sw-spin"><div class="sw-back">${cardBackImg()}</div><div class="sw-front">${btCard({...D.top.c, key:'sw'},0,1,B0)}<i class="sw-sheen"></i></div></div></div><b class="sw-n">${esc(D.top.l)}</b><div class="sw-x2"><b class="num" data-n="${D.top.n}">0</b><span>× PLAYED</span></div></div>`:`<div class="sw-in"><small class="sw-k">YOUR MOST-PLAYED CARD</small><p class="sw-p">No cards played this season.</p></div>`],
   ['hit',D.big?`<div class="sw-in"><div class="sw-lb t"></div><div class="sw-lb b"></div><div class="sw-speed"></div><small class="sw-k">YOUR BIGGEST HIT</small><div class="sw-duel"><div class="sw-me">${av}</div><div class="sw-foe"><img class="v" src="${bigStill((D.vil.find(v=>v.w===D.big.w)||D.vil[0]||{}).k||'leak')}" alt="">${pxImg('fx_slash_a','sw-slash')}<span class="sw-dmg"><b class="num" data-n="${D.big.hit}">0</b></span></div></div><b class="sw-crit">CRITICAL!</b><b class="sw-n">${esc(D.big.c.l)}</b><p class="sw-p">${parseD(D.big.on).toLocaleDateString('en-US',{weekday:'long',month:'short',day:'numeric'})}</p></div>`:''],
   ['vil',`<div class="sw-in"><small class="sw-k">THE VILLAINS YOU FACED</small><div class="sw-vg">${D.vil.map((v,i)=>`<div class="sw-v ${v.dead?'dead':v.live?'live':v.shel?'shel':'away'}" style="--d:${.25+i*.15}s"><img src="${bigStill(v.k)}" alt=""><em style="--d:${.45+i*.15}s">${v.dead?'DEFEATED':v.live?'NOW':v.shel?'WAITED':'ESCAPED'}</em><small>W${+v.w.split('-W')[1]}</small></div>`).join('')}</div><p class="sw-tally" style="--d:${.45+D.vil.length*.15}s"><b class="num">${D.beat}</b> DEFEATED <span>·</span> <b class="num">${D.vil.filter(v=>!v.dead&&!v.live&&!v.shel).length}</b> ESCAPED</p></div>`],
   ['mix',`<div class="sw-in"><small class="sw-k">YOUR CLASS SHAPE</small><div class="sw-radar"><svg viewBox="-20 -14 240 228"><polygon points="${ring(1)}" class="g"/><polygon points="${ring(.5)}" class="g"/>${SW_ST.map((s,i)=>{ const [x,y]=pt(i,1); return `<line x1="100" y1="100" x2="${x.toFixed(1)}" y2="${y.toFixed(1)}" class="g"/>`; }).join('')}<path d="M${poly.replace(/ /g,' L')} Z" class="sw-shape" pathLength="1"/>${SW_ST.map((s,i)=>{ const [x,y]=pt(i,D.mix[s]/mx); return `<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="5" fill="${SW_C[s]}" class="dot ${s===D.low?'lo':''}" style="--d:${1.4+i*.12}s"/>`; }).join('')}</svg>${SW_ST.map((s,i)=>{ const [x,y]=pt(i,1.28); return `<span class="ax ${s===D.low?'lo':''}" style="left:${((x+20)/240*100).toFixed(1)}%;top:${((y+14)/228*100).toFixed(1)}%;--sc:${SW_C[s]}">${pxImg('st_'+s.toLowerCase(),'')}<b>${s}</b><i class="num">${Math.round(D.mix[s]/Math.max(1,D.tot)*100)}%</i></span>`; }).join('')}</div><p class="sw-call" style="--sc:${SW_C[D.low]};--d:2.2s">LIGHT ON <b>${D.low}</b></p></div>`],
   ['troph',`<div class="sw-in"><small class="sw-k">YOUR SEASON TROPHY</small><div class="sw-tro" style="--sc:${MED[2]}"><div class="sw-rays sm" style="--sc:${MED[2]}"></div>${pxImg('trophy','sw-cup')}</div><b class="sw-med" style="--sc:${MED[2]}">${MED[1]}</b><p class="sw-p">${T.name} · tier <b class="num">${D.tier}</b> of 13</p></div>`],
   ['pick',`<div class="sw-in"><small class="sw-k">CHOOSE ${NT.name.toUpperCase()}’S FOCUS</small><p class="sw-p">Its Attacks hit +10% all season.</p><div class="sw-pk">${SW_ST.map((s,i)=>`<button data-s="${s}" class="${s===D.low?'sug':''}" style="--sc:${SW_C[s]};--r:${(i-2.5)*7}deg;--o:${Math.abs(i-2.5)*Math.abs(i-2.5)*3}px;--d:${.2+i*.09}s" onclick="event.stopPropagation();swrPick('${s}')">${pxImg('st_'+s.toLowerCase(),'')}<b>${s}</b>${s===D.low?'<small>SUGGESTED</small>':''}<span class="sw-pb">${swrBurst(12,'✦',SW_C[s])}</span></button>`).join('')}</div></div>`],
   ['new',`<div class="sw-in"><div class="sw-fall" style="--sc:${NT.c}">${fall(nn)}</div><small class="sw-k">NEXT SEASON</small><span class="sw-ic">${NT.ic}</span><b class="sw-big" style="--sc:${NT.c}">${letters(NT.name.toUpperCase(),.3)}</b><p class="sw-p">Focus <b style="color:${SW_C[pick]||'#fff'}">${pick||'—'}</b> · its Attacks hit +10%</p><button class="sw-go" onclick="event.stopPropagation();swrClose();try{seasonOpen()}catch(e){}">BEGIN ${NT.name.toUpperCase()} ›</button></div>`]].filter(x=>x[1]);
  if (MED) ((R_().sTrophy ||= {})[swrQ]=MED[1]);
  swrI=Math.max(0,Math.min(swrI, slides.length-1)); const [kind,html]=slides[swrI], tapNext=!['pick','new'].includes(kind), useBg=kind==='new'?nn:n;
  const px=[...Array(70)].map((_,i)=>`<i style="--d:${((i*37)%70)/70*.42}s"></i>`).join('');
  m.className='k-'+kind; m.innerHTML=`<div class="sw-bgart">${kind==='cold'?'':bg(useBg)}</div><div class="sw-bg" style="--sc:${kind==='new'?NT.c:T.c}"></div>${kind==='open'?'<div class="sw-flash"></div>':''}${kind==='cold'?'':`<div class="sw-dots">${slides.slice(1).map((_,i)=>`<i class="${i+1<swrI?'on':i+1===swrI?'now':''}"></i>`).join('')}</div>`}<button class="sw-x" onclick="event.stopPropagation();swrClose()" aria-label="Close">✕</button>
    <div class="sw-sl" ${tapNext?'onclick="swrNext()"':''}>${html}</div>${swrI>0?`<div class="sw-px">${px}</div>`:''}`;
  swrFx(kind,m); }

