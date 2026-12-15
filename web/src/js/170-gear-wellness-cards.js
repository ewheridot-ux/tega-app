/* ===================== b353: Gear. Six slots; every growth area has its own set (what you actually use to grow). Rarity = the same item in better material.
   Gear = what you wear (swap any time). The skill tree = who you've become: tree points in an area unlock forging that area's rarer gear, its top node the Legendary.
   XP bonus counts only on days you did that area, from the day you wore it; a swap today never lowers today (we keep the best loadout of the day). ===================== */
const GEAR_SLOTS=[['head','Head'],['body','Body'],['hands','Hands'],['feet','Feet'],['tool','Tool'],['acc','Accessory']];
const GEAR_R=[{l:'C',n:'Common',xp:.03,cd:0,sh:1,cost:3},{l:'R',n:'Rare',xp:.05,cd:.1,sh:3,cost:8},{l:'E',n:'Epic',xp:.08,cd:.2,sh:8,cost:20},{l:'L',n:'Legendary',xp:.12,cd:.3,sh:20,cost:50}];
const GEAR_SETS={
  model:{set:'Runway',cls:'Icon',it:{head:'Designer Shades',body:'Runway Blazer',hands:'Silver Rings',feet:'Chelsea Boots',tool:'Film Camera',acc:'Portfolio'},leg:{n:'Spotlight',k:/^(book|shoot|casting|set|job)/i,t:'a booked job is a critical hit'}},
  datum:{set:'Bench',cls:'Artisan',it:{head:'Loupes',body:'Lab Coat',hands:'Nitrile Gloves',feet:'Lab Clogs',tool:'Handpiece',acc:'Gold Grill'},leg:{n:'Master Hand',kind:'bench',t:'bench sessions are critical hits'}},
  content:{set:'Creator',cls:'Creator',it:{head:'Studio Headphones',body:'Hoodie',hands:'Drawing Tablet',feet:'High-Tops',tool:'Mic',acc:'Ring Light'},leg:{n:'Going Live',kind:'post',t:'posts are critical hits'}},
  body:{set:'Iron',cls:'Titan',it:{head:'Sweatband',body:'Tank Top',hands:'Lifting Gloves',feet:'Trainers',tool:'Kettlebell',acc:'Lifting Belt'},leg:{n:'PR Breaker',kind:'gym',t:'gym sessions are critical hits'}},
  money:{set:'Ledger',cls:'Tycoon',it:{head:'Coin Cap',body:'Suit Vest',hands:'Wallet',feet:'Loafers',tool:'Ledger',acc:'Gold Watch'},leg:{n:'Payday',kind:'paid',t:'paid orders and landed checks are critical hits'}},
  social:{set:'Circle',cls:'Connector',it:{head:'Snapback',body:'Bomber Jacket',hands:'Friendship Bracelet',feet:'White Sneakers',tool:'Phone',acc:'Cuban Link'},leg:{n:'Plus One',kind:'hangout',t:'hangouts are critical hits'}},
  mind:{set:'Scholar',cls:'Sage',it:{head:'Reading Glasses',body:'Cardigan',hands:'Hardcover',feet:'Slippers',tool:'Pen & Journal',acc:'Meditation Beads'},leg:{n:'Foresight',kind:'lesson',t:'lessons are critical hits'}}};
const GEAR_OF={MODEL:'model',DATUM:'datum',CONTENT:'content',BODY:'body',MONEY:'money',SOCIAL:'social',MIND:'mind'};
function gearSet(a){ const A=AREAS.find(x=>x.k===a); return GEAR_SETS[(A&&A.gear)||GEAR_OF[a]]||GEAR_SETS.mind; }
function gearArt(a){ const A=AREAS.find(x=>x.k===a); return (A&&A.gear)||GEAR_OF[a]||'mind'; }
function GR_(){ const R=R_(), G=(R.gear ||= {}); G.bag ||= []; G.worn ||= {}; G.hist ||= {}; G.shards ||= 0; G.pity ||= 0; return G; }
function gItem(id){ return GR_().bag.find(x=>x.id===id)||null; }
function grName(it){ return gearSet(it.a).it[it.s]||it.s; }
function gIcon(it, cls){ const k='gr_'+gearArt(it.a)+'_'+it.s, r=GEAR_R[it.r].l, P=PXW[k+'_'+r]||PXW[k]; return P?`<img class="${cls||'gr-i'}" src="${P.src}" alt="">`:`<span class="${cls||'gr-i'}">◆</span>`; }
function gIx(it){ return rpgC('gix:'+it.id,()=>actionsIn(it.got,TODAY).reduce((s,e)=>s+(e.area===it.a?e.dmg:0),0)); }   // item XP = what you've done in its area since you got it
function gLv(it){ return Math.max(1,Math.min(levelFor(computeXP()), 1+Math.floor(gIx(it)/150))); }
function gWorn(){ const G=GR_(); return GEAR_SLOTS.map(([s])=>gItem(G.worn[s])).filter(Boolean); }
function gSetCount(){ const c={}; for (const it of gWorn()) c[it.a]=(c[it.a]||0)+1; return c; }
function gLoadout(){ const m={}, sc=gSetCount(); for (const it of gWorn()) m[it.a]=(m[it.a]||0)+GEAR_R[it.r].xp*(1+gLv(it)/40); for (const [a,n] of Object.entries(sc)) if (n>=2) m[a]=(m[a]||0)+.1;
  for (const a of Object.keys(m)) m[a]=Math.round(m[a]*1000)/1000; return m; }
function gStamp(){ const G=GR_(), L=gLoadout(), h=G.hist[TODAY] ||= {max:{}, last:{}}; for (const [a,v] of Object.entries(L)) h.max[a]=Math.max(h.max[a]||0,v); h.last=L; }
function gBonusOn(k){ const H=(R_().gear||{}).hist; if (!H) return {}; if (H[k]) return H[k].max; let prev=''; for (const d in H) if (d<k && d>prev) prev=d; return prev?H[prev].last:{}; }
function gFx(k){ try { const B=gBonusOn(k); if (!B||!Object.keys(B).length) return null; const A=new Set(actionsIn(k,k).map(e=>e.area)); let m=0; for (const [a,v] of Object.entries(B)) if (A.has(a)) m+=v; return m>0?{id:'gear',ic:'🛡️',n:'Gear',b:1,m:Math.round(m*100)/100,t:'Your gear on the areas you worked today'}:null; } catch(e){ return null; } }
function gCardX(st){ let x=1; const sc=gSetCount(); for (const it of gWorn()) if (areaStat(it.a)===st) x+=GEAR_R[it.r].cd; for (const [a,n] of Object.entries(sc)) if (n>=4 && areaStat(a)===st) x+=.2; return x; }
function gLegCrit(c){ for (const it of gWorn()) if (it.r===3 && it.a===c.area){ const L=gearSet(it.a).leg; if ((L.kind&&c.kind===L.kind)||(L.k&&L.k.test(c.l||''))) return true; } return false; }
function gClass(){ const sc=gSetCount(), a=Object.keys(sc).find(k=>sc[k]>=6); return a?gearSet(a).cls:''; }
function gMaxR(a){ try { const inv=tInvested(a), top=TTREES[a].nodes.some(n=>n.k==='cap'&&tRank(n.id)>0); return top?3:inv>=8?2:inv>=3?1:0; } catch(e){ return 0; } }   // the tree decides what you can forge
function gNew(a,s,r,src){ const G=GR_(), it={id:'g'+uid(), a, s, r, got:TODAY, src:src||''}; G.bag.push(it); return it; }
function gWeights(){ const n={}; for (const e of actionsIn(addDays(TODAY,-6),TODAY)) n[e.area]=(n[e.area]||0)+e.dmg; const L=AREAS.map(A=>[A.k, (n[A.k]||0)+1]); return L; }
function gRoll(key, minR, area){ const G=GR_(), h=hashN(key+':gear'), W=gWeights(), tot=W.reduce((s,x)=>s+x[1],0); let a=area;
  if (!a){ let p=h%tot; for (const [k,w] of W){ if (p<w){ a=k; break; } p-=w; } }
  const s=GEAR_SLOTS[hashN(key+':slot')%6][0], q=hashN(key+':r')%100; let r=q<60?0:q<88?1:q<98?2:3; r=Math.max(r,minR||0);
  G.pity++; if (G.pity>=10 && r<2) r=2; if (r>=2) G.pity=0;   // fair luck: an Epic at least every 10 drops
  return gNew(a||'MIND', s, r, key); }
function gChestDrop(key){ const m=/^wb:(.+)$/.exec(key); if (m){ const B=wkBoss(m[1]); return gRoll(key,1,B&&B.area); } if (/^sb:/.test(key)) return gRoll(key,2); if (/^yb:/.test(key)) return gRoll(key,3); return gRoll(key, (R_().chests[key]||{}).min>=2?1:0); }
function gEquip(id){ const it=gItem(id); if (!it) return; if (gLv(it)>levelFor(computeXP())) return toast('Too high level to wear yet'); GR_().worn[it.s]=id; gStamp(); commit({skipXp:true}); gSheetClose(); toast(`Equipped ${grName(it)}`); }
function gUnequip(s){ delete GR_().worn[s]; gStamp(); commit({skipXp:true}); gSheetClose(); }
function gSalvage(id){ const G=GR_(), it=gItem(id); if (!it) return; for (const s of Object.keys(G.worn)) if (G.worn[s]===id) delete G.worn[s]; G.bag=G.bag.filter(x=>x.id!==id); G.shards+=GEAR_R[it.r].sh; gStamp(); commit({skipXp:true}); gSheetClose(); toast(`+${GEAR_R[it.r].sh} shards`); }
function gUpgrade(id){ const G=GR_(), it=gItem(id); if (!it||it.r>=3) return; const c=GEAR_R[it.r+1].cost; if (it.r+1>gMaxR(it.a)) return toast('Grow that area’s skill tree to forge this'); if (G.shards<c) return toast(`Needs ${c} shards`); G.shards-=c; it.r++; gStamp(); commit({skipXp:true}); gItemOpen(id); toast(`${grName(it)} is now ${GEAR_R[it.r].n}`); }
let gfA=null, gfS='tool', gfR=0;
function gCraft(){ const G=GR_(), a=gfA||AREAS[0].k, c=GEAR_R[gfR].cost; if (gfR>gMaxR(a)) return toast('Grow that area’s skill tree to forge this'); if (G.shards<c) return toast(`Needs ${c} shards`); G.shards-=c; const it=gNew(a,gfS,gfR,'forge'); commit({skipXp:true}); gItemOpen(it.id); toast(`Forged ${grName(it)}`); }
/* first run: every area you put tree points into hands you a starter piece — nothing you earned is lost */
function gSeed(){ const G=GR_(); if (G.seeded) return; G.seeded=TODAY; try { for (const A of AREAS){ const inv=tInvested(A.k); if (!inv) continue; const r=inv>=15?2:inv>=6?1:0, it=gNew(A.k,'tool',r,'starter'); if (!G.worn.tool || r>(gItem(G.worn.tool)||{r:-1}).r){ const s=['tool','hands','body','head','feet','acc'].find(x=>!G.worn[x]); if (s){ it.s=s; G.worn[s]=it.id; } } } gStamp(); } catch(e){} }
function grScore(){ return gWorn().reduce((s,it)=>s+(it.r+1)*25+gLv(it)*8,0); }
function gTotals(){ const L=gLoadout(), xp=Object.values(L).reduce((s,v)=>s+v,0), st={}; for (const [k] of STATS){ const x=gCardX(k); if (x>1) st[k]=x; }
  return {xp:Math.round(xp*100), areas:Object.keys(L).length, cards:Object.entries(st).map(([k,x])=>`${k} +${Math.round((x-1)*100)}%`).join(' · ')}; }
function gItemOpen(id){ const it=gItem(id); if (!it) return; const R=GEAR_R[it.r], S0=gearSet(it.a), A=areaOf(it.a), worn=GR_().worn[it.s]===id, lv=gLv(it), ix=gIx(it), nx=150-(ix%150), up=it.r<3?GEAR_R[it.r+1]:null;
  gSheet(`<div class="gr-card td1 r${R.l}"><div class="gr-ch"><i>${gIcon(it,'gr-big')}</i><div><b>${esc(grName(it).toUpperCase())}</b><span class="gr-rn">${R.n.toUpperCase()} · ${GEAR_SLOTS.find(x=>x[0]===it.s)[1].toUpperCase()} · LV ${lv}</span><span class="gr-set">${esc(S0.set)} set · ${esc(A.n)}</span></div></div>
    <ul class="gr-fx"><li>+${Math.round(R.xp*(1+lv/40)*100)}% XP on ${esc(A.n)} days</li>${R.cd?`<li>${areaStat(it.a)} cards hit +${Math.round(R.cd*100)}%</li>`:''}</ul>
    ${it.r===3?`<p class="gr-leg">★ ${esc(S0.leg.n)}: ${esc(S0.leg.t)}</p>`:''}
    <div class="gr-lvl"><small>ITEM LV ${lv} · ${lv>=levelFor(computeXP())?'capped at your level':`${nx} more ${esc(A.n)} to LV ${lv+1}`}</small><i><u style="width:${Math.round((ix%150)/150*100)}%"></u></i></div>
    <div class="gr-btns">${worn?`<button onclick="gUnequip('${it.s}')">UNEQUIP</button>`:`<button class="y" onclick="gEquip('${id}')">EQUIP</button>`}${up?`<button onclick="gUpgrade('${id}')" ${it.r+1>gMaxR(it.a)?'disabled':''}>${it.r+1>gMaxR(it.a)?'TREE LOCKED':`${up.n.toUpperCase()} · ${up.cost} ◆`}</button>`:''}<button onclick="gSalvage('${id}')">SALVAGE +${R.sh}</button></div></div>`); }
function gForgeOpen(){ const G=GR_(); gfA=gfA||AREAS[0].k; const mx=gMaxR(gfA); if (gfR>mx) gfR=mx; const c=GEAR_R[gfR].cost, it={a:gfA,s:gfS,r:gfR};
  gSheet(`<div class="gr-forge td1"><h2 class="g-sh-t">Forge</h2><div class="gr-sh"><b>${G.shards}</b> shards</div>
    <div class="gr-pick">${AREAS.map(A=>`<button class="${A.k===gfA?'on':''}" style="--c:${A.c}" onclick="gfA='${A.k}';gForgeOpen()">${esc(gearSet(A.k).set)}</button>`).join('')}</div>
    <div class="gr-pick">${GEAR_SLOTS.map(([s,l])=>`<button class="${s===gfS?'on':''}" onclick="gfS='${s}';gForgeOpen()">${l}</button>`).join('')}</div>
    <div class="gr-pick">${GEAR_R.map((R,i)=>`<button class="r${R.l} ${i===gfR?'on':''}" ${i>mx?'disabled':''} onclick="gfR=${i};gForgeOpen()">${i>mx?'🔒 ':''}${R.n}</button>`).join('')}</div>
    <div class="gr-prev r${GEAR_R[gfR].l}"><i>${gIcon(it,'gr-big')}</i><span><b>${esc(grName(it))}</b><small>+${Math.round(GEAR_R[gfR].xp*100)}% ${esc(areaOf(gfA).n)} XP${GEAR_R[gfR].cd?` · ${areaStat(gfA)} cards +${Math.round(GEAR_R[gfR].cd*100)}%`:''}</small></span></div>
    ${mx<3?`<div class="gr-lock">${mx<1?'Rare':mx<2?'Epic':'Legendary'} unlocks as your ${esc(areaOf(gfA).n)} skill tree grows</div>`:''}
    <button class="btn gr-go" onclick="gCraft()" ${G.shards<c?'disabled':''}>Forge · ${c} shards</button></div>`); }
function gearPanel(){ gSeed(); const G=GR_(), xp=computeXP(), lv=levelFor(xp), T=gTotals(), sc=gSetCount(), cls=gClass(), best=Object.entries(sc).sort((x,y)=>y[1]-x[1])[0];
  const slot=(s,l)=>{ const it=gItem(G.worn[s]); return it?`<button class="gr-s r${GEAR_R[it.r].l}" onclick="gItemOpen('${it.id}')" aria-label="${esc(grName(it))}"><i>${gIcon(it)}</i><span>${l.toUpperCase()}</span><b class="num">LV ${gLv(it)}</b></button>`
    :`<button class="gr-s empty" onclick="gBagFocus('${s}')" aria-label="Empty ${l} slot"><i></i><span>${l.toUpperCase()}</span><b>EMPTY</b></button>`; };
  const bag=G.bag.filter(it=>!Object.values(G.worn).includes(it.id)), ch=chestsWaiting().length;
  return `<div class="gr td1 sec ${pxc('ui_dialog')}"><div class="gr-head"><i></i><div><b>${esc((ME.name||'Tega').toUpperCase())}</b><span>${esc(String(cls||titleNow()||titleOf(lv)).toUpperCase())} · LV ${lv}</span></div><button class="ch-gear" onclick="stMode='settings';setTab='app';render();window.scrollTo(0,0)" aria-label="Settings">⚙️</button></div>
    <div class="gr-doll"><div class="gr-col">${slot('head','Head')}${slot('body','Body')}${slot('hands','Hands')}</div>
      <div class="gr-mid"><button class="gr-pic" onclick="levelScene(${lv})" aria-label="Replay your level-up">${charAnim(124)||avWait(124)||avatarSVG(stageOf(lv),'neutral',124,S.evo||{})}</button><div class="gr-pw"><small>GEAR SCORE</small><b class="num">${grScore()}</b></div></div>
      <div class="gr-col">${slot('tool','Tool')}${slot('acc','Accessory')}${slot('feet','Feet')}</div></div>
    <div class="gr-tot"><span><small>XP</small><b>${T.xp?`+${T.xp}% on ${T.areas} area${T.areas===1?'':'s'}`:'—'}</b></span><span><small>CARDS</small><b>${T.cards||'—'}</b></span></div>
    ${best?`<div class="gr-setb"><b>${esc(gearSet(best[0]).set.toUpperCase())} SET · ${best[1]}/6</b><span>${best[1]>=6?`class: ${esc(gearSet(best[0]).cls)}`:best[1]>=4?`next: 6 = ${esc(gearSet(best[0]).cls)} class`:best[1]>=2?`next: 4 = ${areaStat(best[0])} cards +20%`:`next: 2 = +10% ${esc(areaOf(best[0]).n)} XP`}</span></div>`:''}</div>
  <div class="gr-h td1 sec"><b>BAG</b><span class="num">${bag.length} · ${G.shards} ◆</span></div>
  <div class="gr-bag td1 sec" id="gr-bag">${bag.map(it=>`<button class="gr-b r${GEAR_R[it.r].l}" data-s="${it.s}" onclick="gItemOpen('${it.id}')" aria-label="${esc(grName(it))}">${gIcon(it)}<b class="num">LV ${gLv(it)}</b></button>`).join('')||'<span class="gr-none">Open chests and win fights for gear</span>'}</div>
  <div class="gr-src td1 sec"><button onclick="${ch?`chestOpen('${chestsWaiting()[0][0]}')`:"toast('Beat bosses and level up for chests')"}">${pxImg('chest_C','gr-si')}<span><b>${ch} CHEST${ch===1?'':'S'}</b><small>${ch?'open for gear':'none waiting'}</small></span><u>›</u></button><button onclick="gForgeOpen()">${pxImg('ck_bench','gr-si')||'⚒️'}<span><b>FORGE</b><small>${G.shards} shards</small></span><u>›</u></button></div>`; }

/* b354: every skill tree's Forge row — what the tree has unlocked for this area's gear, and how much of the set you own */
function gForgeStrip(a){ const S0=gearSet(a), mx=gMaxR(a), inv=tInvested(a), own=new Set(GR_().bag.filter(it=>it.a===a).map(it=>it.s)), need=['','3 points in this tree','8 points in this tree','the capstone'];
  return `<div class="gr-strip td1 sec"><div class="gr-h"><b>FORGE · ${esc(S0.set.toUpperCase())} SET</b><span class="num">${own.size}/6 owned</span></div>
    <div class="gr-tiers">${GEAR_R.map((R,i)=>`<button class="gr-tier r${R.l} ${i<=mx?'on':''}" onclick="gfA='${a}';gfR=${Math.min(i,mx)};gForgeOpen()" aria-label="${R.n} ${i<=mx?'unlocked':'locked'}"><i>${gIcon({a,s:'tool',r:i},'gr-i')}</i><b>${R.n.toUpperCase()}</b><small>${i<=mx?'unlocked':esc(need[i])}</small></button>`).join('')}</div>
    <div class="gr-set6">${GEAR_SLOTS.map(([s,l])=>`<span class="${own.has(s)?'on':''}" title="${l}">${gIcon({a,s,r:own.has(s)?1:0},'gr-i')}</span>`).join('')}</div>
    <div class="gr-note">${mx<3?`Points you spend here also unlock rarer ${esc(S0.set)} gear · ${inv} in so far`:`Every ${esc(S0.set)} piece is forgeable`} · all 6 = ${esc(S0.cls)} class</div></div>`; }
/* ===================== b356: wellness mechanics — rest is rewarded, a rough day is allowed, coming back pays, HP is how you're doing.
   Nothing here ever takes XP away. Rested/comeback count only from the day this shipped (R.well.from), so past days never change. ===================== */
function WL_(){ const R=R_(); return (R.well ||= {from:TODAY}); }
function wlGap(k){ const f=WL_().from; let n=0, d=addDays(k,-1); while (n<14 && d>=f && !dayActive(d)){ n++; d=addDays(d,-1); } return n; }   // days off right before k
function wlRested(k){ if (!dayActive(k) || k<WL_().from) return 0; return Math.min(3, wlGap(k)); }
function wlFx(k){ const r=wlRested(k); if (!r) return null; return {id:'rest',ic:'💤',n:r>=3?'Welcome back':'Rested',b:1,m:Math.round(r*.15*100)/100,t:r>=3?'Back after a break — rest paid off, plus a chest':`${r} day${r===1?'':'s'} off — rest pays`}; }
function wlComeback(){ try { if (wlRested(TODAY)>=3) return chestGive('cb:'+TODAY, 'Welcome back', 1); } catch(e){} return 0; }
/* Gentle Day: a low-energy check-in (or a tap) turns today down: one quest is enough, the boss rests (no heal), your streak is safe */
function wlGentle(k=TODAY){ return !!(S.days[k]||{}).gentle; }
function restLeft(){ const m=weekMonday(THIS_WEEK); let n=0; for (let k=m; k<TODAY; k=addDays(k,1)) if ((S.days[k]||{}).gentle) n++; return Math.max(0,1-n); }   /* b401: one rest day a week */
function wlGentleSet(on){ if (on&&!wlGentle()&&!restLeft()) return toast('🌙 You’ve had your rest day this week'); const d=day(TODAY); if (on) d.gentle=1; else delete d.gentle; commit({skipXp:true}); gSheetClose(); toast(on?'🌙 Rest day — a Rest card is in your hand':'Rest day off'); }
/* HP = how you're doing over the last 3 days: sleep, energy, looking after your body, showing up. Never a penalty — high HP adds a little power. */
function wlHP(k=TODAY){ return rpgC('hp:'+k,()=>{ const D=[0,1,2].map(i=>addDays(k,-i)), ci=D.map(x=>(S.days[x]||{}).checkin).filter(Boolean);
  const sl=ci.filter(c=>c.sleep!=null), sleep=sl.length?sl.reduce((s,c)=>s+c.sleep,0)/sl.length/4:.6, energy=ci.length?ci.reduce((s,c)=>s+(+c.feel||0),0)/ci.length/4:.6;
  const care=D.slice(0,2).some(x=>{ const h=(S.days[x]||{}).habits||{}; return Object.keys(h).some(id=>h[id]&&/gym|yoga|stretch|walk|move|run/i.test(id)) || actionsIn(x,x).some(e=>e.area==='BODY'); })?1:.5;
  const show=D.filter(x=>dayActive(x)).length/3;
  const v=Math.round(100*(.35*sleep+.3*energy+.2*care+.15*show)); return {v, sleep, energy, care, show}; }); }
function wlCardX(){ const h=wlHP().v; return h>=75?1.05:1; }
function wlHPOpen(){ const H=wlHP(), g=wlGentle(), row=(ic,l,p)=>`<div class="wl-r"><span>${ic}</span><b>${l}</b><i><u style="width:${Math.round(p*100)}%"></u></i></div>`;
  gSheet(`<div class="wl td1"><div class="wl-hd"><b>HP <span class="num">${H.v}</span>/100</b><small>how you’re doing · last 3 days</small></div>
    ${row('😴','SLEEP',H.sleep)}${row('⚡','ENERGY',H.energy)}${row('🧘','BODY CARE',H.care)}${row('☀️','SHOWING UP',H.show)}
    <p class="wl-p">${H.v>=75?'Well — your cards hit 5% harder today.':H.v>=40?'Steady. Sleep and a stretch are the fastest heals.':'Running low. That’s allowed — take a rest day.'}</p>
    <p class="wl-s">HP never costs you XP. Days off build Rested XP for when you’re back.</p>
    <button class="wl-go ${g?'':restLeft()?'y':'off'}" onclick="wlGentleSet(${!g})" ${!g&&!restLeft()?'aria-disabled="true"':''}>${g?'END REST DAY':restLeft()?'🌙 TAKE A REST DAY':'🌙 REST DAY USED THIS WEEK'}</button>
    <p class="wl-s">Rest day: you get a ☾ Rest card, the villain can’t heal, your streak is safe. One a week.</p></div>`); }
function wlHud(){ const H=wlHP(), seg=Math.round(H.v/10), g=wlGentle();
  return `<button class="wl-hp ${H.v<40?'lo':''}" onclick="wlHPOpen()" aria-label="HP ${H.v} of 100${g?', rest day':''}"><em>HP</em><i>${[...Array(10)].map((_,k)=>`<u class="${k<seg?'f':''}"></u>`).join('')}</i><b class="num">${g?'🌙':H.v}</b></button>`; }
/* ===================== b357: card depth — habit mastery (7 / 21 / 66 uses), keywords by kind, foils for perfect weeks, CBT counter cards, Boss Codex.
   Every effect is fixed into a play's x when you play it, so past fights never change. ===================== */
const KW={gym:['COMBO','+10% per|gym in a row'],bench:['CRIT+','+15% crit'],post:['CRIT+','+15% crit'],paid:['CRIT+','+15% crit'],booking:['CRIT+','+15% crit'],
  hangout:['ALLY','a friend hits|+20%'],stretch:['GUARD','no boss heal|tomorrow'],lesson:['SCOUT','next card|+20%'],counter:['COUNTER','×2 vs|its boss']};   /* rules stay ≤ 2 short lines so they fit the card's text box */
function cardKw(c){ if (!c) return null; const k=c.kind==='counter'?'counter':cartOf(c)==='stretch'?'stretch':c.kind; return KW[k]?[...KW[k],k]:null; }
function mastKey(c){ return ['daily','main','side','weekly','win'].includes(c.kind)?c.kind+'|'+String(c.l||'').toLowerCase().slice(0,24):c.kind+'|'+c.area; }
function mastMap(){ return rpgC('mast',()=>{ const ks=Object.keys(S.days).sort(), a=ks[0]||TODAY, M={}; for (const e of actionsIn(a,TODAY)) (M[mastKey(e)] ||= []).push(e.d); for (const k in M) M[k].sort(); return M; }); }
function cardUses(c){ const L=mastMap()[mastKey(c)]||[]; let n=0; for (const d of L){ if (d>c.d) break; n++; } return n; }
function cardTier(c){ const u=cardUses(c); return u>=66?4:u>=21?3:u>=7?2:1; }
const TIER_N=['','NEW','HABIT','ROUTINE','MASTERED'];
function weekPerfect(w){ return rpgC('perf:'+w,()=>{ const m=weekMonday(w), H=S.habits||[]; if (!H.length) return false; for (let d=m; d<=addDays(m,6); d=addDays(d,1)){ if (d>TODAY) break; const D=S.days[d]; if (!D || H.some(h=>!(D.habits||{})[h.id])) return false; } return daysBetween(m,TODAY)>=2; }); }
function cardFoil(c){ return weekPerfect(isoWeek(c.d)); }
function cardKwX(c, ctx){ const kw=cardKw(c); let x=1+.1*(cardTier(c)-1); if (cardFoil(c)) x*=1.05; if (!kw) return x;
  if (kw[2]==='hangout') x*=1.2; if (kw[2]==='counter' && ctx && ctx.B && c.vs===ctx.B.k) x*=2; if (kw[2]==='gym' && ctx && ctx.combo) x*=1+.1*ctx.combo; return x; }
/* counter cards: answer the thought a boss feeds on */
const CODEX={leak:{feeds:'“It’s only $5.”',weak:['Check the buffer before you tap','Log every swipe the same day','Move money the day it lands']},
  warden:{feeds:'“I’ll go tomorrow.”',weak:['Do 10 minutes today, not an hour Monday','Lay out your gym bag the night before','Train with someone once a week']},
  datum:{feeds:'“I’ll do it when I’m inspired.”',weak:['Sit at the bench 20 minutes, no goal','Finish one stage, not the piece','Leave the next step written down']},
  hustle:{feeds:'“Someday, when I have time.”',weak:['Put one hour on the calendar','Ship it small and ugly','Tell one person the date']},
  content:{feeds:'“Nobody wants to see this.”',weak:['Post it imperfect','Batch three ideas in one sitting','Make it for one person']},
  social:{feeds:'“They’re busy. I’ll text later.”',weak:['Text one person right now','Say yes to one plan','Call instead of scroll']},
  mind:{feeds:'“My head’s too full to start.”',weak:['Write everything down, pick one','Walk ten minutes first','Close every tab but one']}};
const VPAT={leak:'Small spending',warden:'Skipping training',datum:'Waiting for inspiration',hustle:'Someday thinking',content:'Hiding your work',social:'Pulling away from people',mind:'Overwhelm'};
function vPat(k){ return VPAT[k]||''; }
function vSay(k){ return (CODEX[k]||{}).feeds||''; }
const CODEX_ORDER=['LUCK','STR','DEX','INT','CHA','WIS'];
function codexOf(k){ return CODEX[k]||{feeds:'“Not today.”',weak:['Do the smallest version now']}; }
function counterCards(a,b){ return (R_().counters||[]).filter(x=>x.d>=a&&x.d<=b); }
let ctrSt=null;
function ctrOpen(st){ const B=wkBoss(), V=villain(st||(B&&!B.none?B.st:'WIS')); ctrSt=V.st; const C=codexOf(V.k), done=(R_().counters||[]).some(x=>x.d===TODAY&&x.k===V.k);
  gSheet(`<div class="ctr td1"><div class="ctr-art">${vilArt(V,1,false)}</div>
    <div class="ctr-say ${pxc('ui_dialog')}"><small>${esc(V.n.toUpperCase())} SAYS</small><p>${esc(C.feeds)}</p><i>▼</i></div>
    ${done?`<div class="ctr-done">You already answered ${esc(vilShort(V))} today. Tomorrow it’ll try again.</div>`:`<label class="ctr-in"><small>YOU ANSWER</small><textarea id="ctr-tx" rows="3" maxlength="140" placeholder="Something truer…"></textarea></label>
    <button class="ctr-go" onclick="ctrForge()">⚔ FORGE COUNTER CARD</button>`}
    <button class="ctr-cx" onclick="codexOpen('${V.st}')">Open its Codex page ›</button></div>`); }
function ctrForge(){ const t=(document.getElementById('ctr-tx')||{}).value||''; if (t.trim().length<8) return toast('Say a little more — a full thought'); const V=villain(ctrSt);
  (R_().counters ||= []).push({id:uid(), d:TODAY, k:V.k, st:V.st, text:t.trim().slice(0,140)}); commit(); gSheetClose(); try { sprPlay('hype'); } catch(e){} toast(`🛡️ Counter card forged · ×2 vs ${vilShort(V)}`); }
/* Boss Codex — Monster Hunter-style field guide, one boss per page */
function codexBeaten(st){ return Object.keys(R_().chests||{}).filter(k=>/^wb:/.test(k)&&wkVillainArea(k.slice(3))===st).length; }
function codexMet(st){ let n=0; for (let w=isoWeek(WEEKLY_START), i=0; w<=THIS_WEEK && i<300; w=weekShift(w,1), i++) if (wkVillainArea(w)===st) n++; return n; }
let cxI=0;
/* b392: the field guide entry — its pattern, what it says, when it shows up (from your own log), what beats it, your record */
const WDN=['Sundays','Mondays','Tuesdays','Wednesdays','Thursdays','Fridays','Saturdays'];
function codexRec(st){ let met=0, beat=0, away=0; for (let w=isoWeek(WEEKLY_START), i=0; w<=THIS_WEEK && i<300; w=weekShift(w,1), i++) if (wkVillainArea(w)===st){ met++; if ((R_().chests||{})['wb:'+w]) beat++; else if (w<THIS_WEEK && !wkBoss(w).sheltered) away++; } return {met, beat:Math.max(beat,codexBeaten(st)), away}; }
function codexScout(st){ return rpgC('scout:'+st,()=>{ const a=addDays(TODAY,-55), E=actionsIn(a,TODAY).filter(e=>e.st===st), F=[], sn=(STATS.find(x=>x[0]===st)||[st,'',st])[2]||st;
  if (st==='LUCK'){ const b=addDays(TODAY,-27), T=(S.money?.budget?.txns||[]).filter(t=>t.d>=b&&t.d<=TODAY&&t.amt<0&&t.amt>-15&&!/transfer|payment/i.test(t.desc||'')); if (T.length) F.push(['🪙',`${T.length} swipes under $15 in 4 weeks`,`$${Math.round(-T.reduce((x,t)=>x+t.amt,0))} gone, a few dollars at a time`]); }
  if (!E.length){ F.push(['🌫️',`No ${st} logged in 8 weeks`,'It has the run of the place']); return F; }
  const wd=[0,0,0,0,0,0,0], days=new Set(E.map(e=>e.d)); for (let d=a; d<=TODAY; d=addDays(d,1)) if (days.has(d)) wd[parseD(d).getDay()]++;
  const lo=wd.indexOf(Math.min(...wd)), hi=wd.indexOf(Math.max(...wd)); if (days.size>=4 && wd[hi]>wd[lo]) F.push(['📅',`Strongest on ${WDN[lo]}`,`Your quietest ${st} day · best: ${WDN[hi]}`]);
  let run=0, best=0, bEnd=null; for (let d=addDays(TODAY,-27); d<=TODAY; d=addDays(d,1)){ if (days.has(d)) run=0; else { run++; if (run>best){ best=run; bEnd=d; } } }
  if (best>=28) F.push(['⏳',`No ${st} in 4 weeks`,'It has had the place to itself']); else if (best>=2) F.push(['⏳',`Longest gap: ${best} days`,`${parseD(addDays(bEnd,1-best)).toLocaleDateString('en-US',{month:'short',day:'numeric'})} – ${parseD(bEnd).toLocaleDateString('en-US',{month:'short',day:'numeric'})}, no ${st} at all`]);
  const last=[...E].sort((x,y)=>x.d<y.d?1:-1)[0]; F.push(['⚔️',`Last hit: ${last.l}`,last.d===TODAY?'Today':parseD(last.d).toLocaleDateString('en-US',{weekday:'long',month:'short',day:'numeric'})]);
  return F.slice(0,3); }); }
function codexOpen(st){ if (st){ const i=CODEX_ORDER.indexOf(st); if (i>=0) cxI=i; } const N=CODEX_ORDER.length, s0=CODEX_ORDER[(cxI%N+N)%N], V=villain(s0), C=codexOf(V.k), R=codexRec(s0), met=R.met, A=areaOf(V.area), mine=(R_().counters||[]).filter(x=>x.k===V.k).slice(-1)[0];
  gSheet(`<div class="cx td1 ${pxc('ui_hpbox')}"><div class="cx-top"><button onclick="cxI--;codexOpen()" aria-label="Previous">‹</button><span>NO. ${String(cxI%N+1).padStart(2,'0')} · ${cxI%N+1} / ${N}</span><button onclick="cxI++;codexOpen()" aria-label="Next">›</button></div>
    <div class="cx-art ${met?'':'unk'}">${vilArt(V,1,false)}</div><b class="cx-n">${esc(V.n.toUpperCase())}</b>${met?'':'<span class="cx-t">NOT MET YET · SEEN IN YOUR LOG</span>'}<span class="cxg-tag"><small>PATTERN</small>${esc(vPat(V.k).toUpperCase())}</span>${VWEAK[V.k]?`<div class="cxg-wk">${ctGem(VWEAK[V.k])}<span><b>WEAK TO ${CT[VWEAK[V.k]].n}</b>${esc(VWEAK_T[VWEAK[V.k]])}</span></div>`:''}
    <div class="cx-st"><span><small>SUPER EFF.</small><b>${V.st}</b></span><span><small>MET</small><b class="num">${R.met}×</b></span><span><small>BEATEN</small><b class="num">${R.beat}×</b></span><span><small>GOT AWAY</small><b class="num">${R.away}×</b></span></div>
    <div class="cxg-say ${pxc('ui_dialog')}"><small>IT SAYS</small><p>${esc(C.feeds)}</p></div>
    <div class="cxg-h">SHOWS UP WHEN · FROM YOUR LOG</div><div class="cxg-sc">${codexScout(s0).map(([ic,t,sub])=>`<div><i>${ic}</i><span><b>${esc(t)}</b><small>${esc(sub)}</small></span></div>`).join('')}</div>
    <div class="cxg-h">WHAT BEATS IT</div><div class="cxg-w">${C.weak.map(w=>`<span>▸ ${esc(w)}</span>`).join('')}${mine?`<span class="me">🛡️ Your answer: “${esc(mine.text)}”</span>`:''}</div>
    <button class="ctr-go" onclick="ctrOpen('${s0}')">🛡️ ${mine?'ANSWER IT AGAIN':'ANSWER IT'} · COUNTER CARD</button></div>`); }
function gBagFocus(s){ const b=document.getElementById('gr-bag'); if (!b) return; b.scrollIntoView({behavior:'smooth',block:'center'}); b.querySelectorAll('.gr-b').forEach(x=>x.classList.toggle('hl',x.dataset.s===s)); if (!b.querySelector(`.gr-b[data-s="${s}"]`)) toast('No '+s+' in your bag yet — chests and the Forge'); }

function rpgSync(){ if (!richness(S)) return 0; const R=R_(); let n=0; try { gSeed(); if (gWorn().length||Object.keys(GR_().hist).length) gStamp(); } catch(e){} n+=wlComeback(); if (R.lvl0==null) R.lvl0=levelFor(computeXP());
  const lv=levelFor(computeXP()); for (let l=R.lvl0+1; l<=lv; l++) n+=chestGive('lvl:'+l, `Reached level ${l}`);
  const V=vault(); if (V.max){ [[.75,'vault75','The Vault · cracked'],[.5,'vault50','The Vault · breached'],[.25,'vault25','The Vault · wide open'],[0,'vaultkill','The Vault · broken']].forEach(([p,k,s])=>{ if (V.pct<=p && V.hits.length) n+=chestGive(k,s,k==='vaultkill'?3:1); }); }
  const Wy=wyrm(); if (Wy.need>1){ if (Wy.pct<=.5) n+=chestGive('wyrm50','Tax Wyrm · wounded',1); if (Wy.hp<=0) n+=chestGive('wyrmkill','Tax Wyrm · slain',2); }
  for (const f of factions().list) if (repTier(f.rep).i===4) n+=chestGive('exalted:'+f.n, `Exalted with ${f.n}`, 2);
  for (const z of Object.values(world())) if (z.done) n+=chestGive('zone:'+z.k, `${z.n} cleared`, 1);
  for (const p of ensureDatum().prototypes){ const q=craftQ(p); if (q.i===4) n+=chestGive('legend:'+p.id, `${p.id} is Legendary`, 2); if (q.mw) n+=chestGive('mw:'+p.id, `${p.id} Masterwork`, 2); }
  for (const w of Object.keys(R.hc)) if (hcState(w)?.clean) n+=chestGive('hc:'+w, `Hardcore ${w} cleared`, 1);
  for (const q of Object.keys(R.cls)){ const cq=classQuest(q); if (cq && cq.n>=cq.target) n+=chestGive('cq:'+q, `${classFor(q).name} quest · ${q}`, 1); }
  try { if (dayClear(TODAY) && THIS_WEEK<(R_().econFrom||'9999-W99')) n+=chestGive('day:'+TODAY, 'Daily clear');   /* b407: from the economy cutover a daily clear pays gold (still 20) and chests come from bigger things */ if (weekClear(THIS_WEEK) && weekMonday(THIS_WEEK)>=weekMonday(isoWeek(QL_START))) n+=chestGive('wk:'+THIS_WEEK, 'Weekly clear', 1); for (const w of [THIS_WEEK, weekShift(THIS_WEEK,-1)]){ if (reviewDone(w)) n+=chestGive('rv:'+w, 'Sunday Review', cerTier(S.weeks[w].review.grade)); const T=S.weeks[w]?.vilTier; if (T){ try { if (wkBoss(w).dead) n+=chestGive('wb:'+w, 'Villain down', T==='hard'?2:T==='mid'?1:0); } catch(e){} } }   /* b381: chest by grade; the villain you picked drops loot by its tier */   /* b344: the review drops loot */
    for (const q of seasonsSeen()){ const t=seasonTrack(q).tier; for (let i=1;i<=t;i++) if (TIERS[i].c!=null) n+=chestGive(`st:${q}:${i}`, `Season tier ${i}`, TIERS[i].c);
    } } catch(e){ console.warn('game chests',e); }
  return n; }
function chestRoll(key, i){ const c=R_().chests[key], P=perks(); const r=hashN(key+':'+i)%100; let t=r<62?0:r<88?1:r<98?2:3; t=Math.max(t, c?.min||0); if (P.jackpot) t=Math.min(3,t+1); const pool=LOOT.filter(l=>l[2]===t); const it=pool[hashN(key+'#'+i)%pool.length]; return {ic:it[0], n:it[1], r:t}; }
function chestsWaiting(){ return Object.entries(R_().chests).filter(([k,c])=>!c.open); }
function chestOpen(key){ pxNeed(); const R=R_(), c=R.chests[key]; if (!c || c.open) return; if (/^rv:/.test(key)) return draftOpen(key); const N=perks().lucky?2:1, got=[]; for (let i=0;i<N;i++){ const it=chestRoll(key,i); got.push(it); R.loot.push({...it, d:TODAY, src:c.src, k:key}); } let gi=null; try { gi=gChestDrop(key); } catch(e){} c.open=TODAY; window.__quietPop=1; commit({skipXp:true});
  if (typeof coOpenChest==='function'&&!window.__oldChest){ try { return coOpenChest(key,c,got,gi); } catch(e){ console.error(e); } }
  let m=document.getElementById('chestm'); if (!m){ m=document.createElement('div'); m.id='chestm'; document.body.appendChild(m); }
  const best=got.reduce((a,b)=>b.r>a.r?b:a), r=gi?gi.r:best.r, rest=gi?got:got.filter(x=>x!==best), close=`document.getElementById('chestm').remove();render()`;
  const card=gi?`<button class="rw-tap" onclick="document.getElementById('chestm').remove();gItemOpen('${gi.id}')" aria-label="Open ${esc(grName(gi))}">${rwCard(gi.r, gIcon(gi,'btc-a'), grName(gi), `${esc(gearSet(gi.a).set)} set<br>+${Math.round(GEAR_R[gi.r].xp*100)}% XP`, String((GEAR_SLOTS.find(x=>x[0]===gi.s)||[,''])[1]).toUpperCase())}</button>`
    :rwCard(best.r, `<span class="btc-a rw-em">${best.ic}</span>`, best.n, `+${LOOT_GOLD[best.r]} gold`, 'LOOT');
  m.className='chestm rw td1'; m.style.setProperty('--rc',RW_C[r]); m.innerHTML=`<div class="rw-in"><h2 class="rw-h">${['LOOT!','RARE!','EPIC!','LEGENDARY!'][r]}</h2><div class="rw-c">${cbFlip(card)}</div>
    <div class="rw-box rw-src">${pxImg('chest_'+'CREL'[r],'rw-ci')}<div><b>FROM ${esc(String(c.src||'').toUpperCase())}</b><small>${esc(nice(TODAY).toUpperCase())}</small></div></div>
    ${rest.length?`<div class="rw-box rw-also">${rest.map(it=>`<span style="--c:${RW_C[it.r]}"><i>${it.ic}</i><em>${esc(it.n)}</em><b class="num">+${LOOT_GOLD[it.r]}</b></span>`).join('')}</div>`:''}
    ${gi?rwColHtml(gi.a, gi.s+':'+gi.r):''}
    <div class="rw-row">${gi&&!gWorn().some(x=>x.id===gi.id)?`<button class="rw-go dk" onclick="gEquip('${gi.id}');${close}">EQUIP</button>`:''}<button class="rw-go" onclick="${close}">CONTINUE ▶</button></div></div>`;
  setTimeout(()=>{ if (r>=2) confetti(); }, 500); }
/* b359: rewards, canvas G2 — one reveal screen in the rarity's colour: the card, where it came from, the set it fills. Level up = your portrait on the gold card. Drafts = choose 1. */
const RW_C=['#b8bcc6','#4aa3ff','#b46cff','#f5c542'];
function rwCard(r, art, name, txt, plate, cls){ const L='CREL'[r]; return cfDress(`<span class="btc rw-cd r-${L} ${cls||''} ${pxc('card2_'+L)}">${art}<span class="btc-n">${esc(name)}</span>${txt!=null?`<span class="btc-d">${txt}</span>`:''}${plate?`<span class="btc-s">${plate}</span>`:''}</span>`, L, null, 1); }
function rwSetCol(a){ const set=gearArt(a), own=new Set(GR_().bag.filter(x=>gearArt(x.a)===set).map(x=>x.s+':'+x.r)); return {own, n:own.size}; }
function rwColHtml(a, hl){ const C=rwSetCol(a); return `<div class="rw-box"><div class="rw-bh"><b>${esc(gearSet(a).set.toUpperCase())} SET</b><span class="num">${C.n} / ${GEAR_SLOTS.length*GEAR_R.length}</span></div>
  <div class="rw-grid">${GEAR_R.map((R0,r)=>GEAR_SLOTS.map(([s0])=>`<i class="${C.own.has(s0+':'+r)?'f':''} ${hl===s0+':'+r?'new':''}" style="--c:${RW_C[r]}"></i>`).join('')).join('')}</div></div>`; }
/* b348: the Sunday Review chest is a draft — three cards face up, you keep one */
function draftPicks(key){ const out=[]; for (let i=0;out.length<3&&i<12;i++){ const it=chestRoll(key,i); if (!out.some(o=>o.n===it.n)) out.push(it); } return out; }
let rwSel=1;
function draftOpen(key){ const c=R_().chests[key]; if (!c||c.open) return; rwSel=1; window._rwDeal=key; rwDraft(key); }
function rwDraft(key){ const c=R_().chests[key], P=draftPicks(key), deal=window._rwDeal===key; window._rwDeal=null; if (!c||!P.length) return; rwSel=Math.min(rwSel,P.length-1); const it=P[rwSel], own=new Set(R_().loot.map(l=>l.n)), n=own.size;
  let m=document.getElementById('rw'); if (!m){ m=document.createElement('div'); m.id='rw'; document.body.appendChild(m); }
  m.className='rw td1'; m.style.setProperty('--rc','#b46cff'); m.innerHTML=`<div class="rw-in"><h2 class="rw-h">CHOOSE 1</h2>
    <div class="rw-hand">${P.map((x,i)=>`<button class="rw-pk ${i===rwSel?'on':''}" onclick="rwSel=${i};rwDraft('${key}')" aria-label="${esc(x.n)}">${(h=>deal?cbFlip(h,i*.18):h)(rwCard(x.r,`<span class="btc-a rw-em">${x.ic}</span>`,x.n,`+${LOOT_GOLD[x.r]} gold`,LOOT_R[x.r][0].toUpperCase()))}</button>`).join('')}</div>
    <div class="rw-box rw-det"><small style="color:${RW_C[it.r]}">${LOOT_R[it.r][0].toUpperCase()} · ${esc(String(c.src||'').toUpperCase())}</small><b>${esc(it.n.toUpperCase())}</b><p>Goes in your collection. +${LOOT_GOLD[it.r]} gold.</p><small>COLLECTION <span class="num">${n}/${LOOT.length}${own.has(it.n)?'':` → ${n+1}/${LOOT.length}`}</span></small></div>
    <p class="rw-ft">THE OTHER ${P.length-1===2?'TWO':P.length-1} GO BACK IN THE DECK</p>
    <div class="rw-row"><button class="rw-go y" onclick="draftPick('${key}',rwSel)">TAKE</button></div></div>`; }
function draftPick(key,i){ const R=R_(), c=R.chests[key], it=draftPicks(key)[i]; if (!c||c.open||!it) return; R.loot.push({...it, d:TODAY, src:c.src, k:key}); c.open=TODAY; commit({skipXp:true}); document.getElementById('rw')?.remove(); gSheetClose(); toast(`${it.ic} ${it.n} · ${LOOT_R[it.r][0]}`); if (it.r>=2) try { confetti(); } catch(e){} }
function chestNext(){ const w=chestsWaiting(); if (w.length) chestOpen(w[0][0]); }
function titlesAll(){ const R=R_(), W=world(), F=factions().list, T=[['Rookie','Where everyone starts',1]]; for (const y of Object.keys(R.yboss||{})) T.push([`${y} Conqueror`,`Beat ${YEAR_BOSS.n} of ${y}`,1]);
  T.push(['Broke the Bank','Defeat The Vault',!!R.chests.vaultkill], ['Wyrmslayer','Slay the Tax Wyrm',!!R.chests.wyrmkill]);
  for (const f of F.filter(f=>repTier(f.rep).i===4)) T.push([`${f.n.split(' ')[0]}’s Own`,`Exalted with ${f.n}`,1]);
  T.push(['Frequent Flyer','Unlock 5 cities',Object.values(W).filter(z=>z.open).length>=5]);
  for (const z of Object.values(W)) if (z.open) T.push([`Made It in ${z.n}`,`Clear every ${z.n} quest`,z.done]);
  T.push(['Hardcore','3 clean Hardcore weeks',hcClean()>=3], ['Masterwork Smith','Craft a Masterwork',ensureDatum().prototypes.some(p=>craftQ(p).mw)], ['Ride or Die','A friend at bond level 4',(S.circle?.people||[]).some(p=>bondOf(p).i===3)], ['Ghostbuster','Beat your ghost 4 weeks',ghostWins()>=4]);
  for (const [k,c] of Object.entries(CLASSES)) T.push([`${c.name} ★`,`Finish a season as ${c.name}`,classMastery(k)>0]);
  try { for (const q of seasonsSeen()){ const n=+q.split('-Q')[1], nm=SEASON_T[n].name, y=q.slice(0,4); T.push([`${nm} ${y} Legend`,`Reach tier 13 in ${nm} ${y}`,seasonTrack(q).tier>=13]); { const nm2=SEASON_BOSS[n].n.replace(/^The /,'')+(sbLv(q)>1?' '+SB_NUM[sbLv(q)]:''); T.push([`${nm2} Slayer`,`Defeat The ${nm2} (${q.replace('-',' ')})`,!!R.sboss?.[q]]); }   /* b416: numbered once it evolves */ } } catch(e){}
  return T; }
function titleSet(t){ R_().title=t; commit({skipXp:true}); toast(`Title: ${t}`); }
function titleNow(){ const t=R_().title; return t && titlesAll().some(x=>x[0]===t&&x[2]) ? t : ''; }

/* ---------- UI: Today strip ---------- */
function fxTip(i){ const f=rpgFx(TODAY)[i]; if (f) toast(`${f.ic} ${f.n}${f.m?` · ${f.m>0?'+':''}${Math.round(f.m*100)}% XP`:''} — ${f.t}`); }
// b247: the buff row is icons only — green = buff, red = debuff, ⚙️ = your perks, 🎁 = chests. Tap one for its line.
const FX_PERK=new Set(['titan','steady','strat','poly','sage']);
const FX_FIX={rusty:["go('gym')",'Go train'],cob:["go('datum')",'Open the bench'],hermit:["go('social')",'Log a hangout'],over:["moneyTab='spending';go('money')",'See spending'],curse:["moneyTab='now';go('money')",'Feed the Wyrm']};
function fxAll(){ const F=rpgFx(TODAY).slice(), rd=rareDay(TODAY); if (rd&&rd.type==='double') F.unshift({id:'double',ic:'⚡',n:'2× XP day',b:1,m:1,t:'Random double-XP day — everything counts twice'}); return F; }
const fxEff=f=>[f.m?`${f.m>0?'+':'−'}${Math.round(Math.abs(f.m)*100)}% XP`:'', ...Object.entries(f.st||{}).map(([k,v])=>`${k} ${v>0?'+':'−'}${Math.abs(v)}`)].filter(Boolean).join(' · ');
function rpgStrip(){ try { const F=fxAll(), perk=F.filter(f=>FX_PERK.has(f.id)), rest=F.filter(f=>!FX_PERK.has(f.id)), up=rest.filter(f=>f.b), down=rest.filter(f=>!f.b), cw=chestsWaiting(), ch=cw.length, X=xpMult(TODAY);
  /* b371: buffs read as buffs — a BUFF / DEBUFF tag, the name, ▲/▼; chests get their own gold button */
  const nm=f=>esc(String(f.n||'').split(/[\s·:—-]+/)[0].slice(0,9));
  const chip=(f,cls)=>`<button class="fxi ${cls}" onclick="fxPop(event,'${f.id}')" aria-label="${esc(f.n)}"><i>${f.ic}</i><b>${nm(f)}</b><u>${cls==='buff'?'▲':'▼'}</u></button>`;
  const top=cw.reduce((m,c)=>Math.max(m,+(c[1]?.r??c[1]?.min??0)||0),0);
  return `<div class="fx-row sec" role="group" aria-label="Buffs and debuffs"><div class="fx-scroll">${up.length||perk.length?'<span class="fx-lab up">BUFFS</span>':''}${up.map(f=>chip(f,'buff')).join('')}${perk.length?`<button class="fxi perk" onclick="fxPop(event,'perks')" aria-label="${perk.length} perks active"><i>⚙️</i><b>Perks ${perk.length}</b></button>`:''}${down.length?'<span class="fx-lab dn">DEBUFFS</span>':''}${down.map(f=>chip(f,'debuff')).join('')}${!F.length?'<span class="fx-none">no buffs today</span>':''}</div>
    <button class="fx-x num ${X.total>=1?'up':'down'}" onclick="xpSheet()" aria-label="XP multiplier today">×${X.total.toFixed(2).replace(/\.?0+$/,'')}<small>XP</small></button></div>${ch?`<button class="fx-chest" onclick="chestNext()" aria-label="${ch} chests waiting — open"><span class="fc-i">${pxImg('chest_'+'CREL'[Math.min(3,top)],'fc-img')||'🎁'}</span><span class="fc-t"><b>${ch} CHEST${ch===1?'':'S'} READY</b><small>loot inside · tap to open</small></span><span class="fc-go">OPEN</span></button>`:''}`; } catch(e){ return ''; } }
function fxPopClose(){ document.getElementById('fxpop')?.remove(); }
function fxPop(ev, id){ ev.stopPropagation(); const was=document.getElementById('fxpop'); if (was && was.dataset.id===id){ fxPopClose(); return; } fxPopClose();
  const F=fxAll(); let html='';
  const one=f=>`<div class="fp-l"><span>${f.ic}</span><div><b>${esc(f.n)}</b>${fxEff(f)?`<em class="${f.b?'up':'down'}">${fxEff(f)}</em>`:''}<small>${esc(String(f.t||'').replace(/\s*Cure:.*$/,''))}</small></div></div>`;
  if (id==='perks') html=F.filter(f=>FX_PERK.has(f.id)).map(one).join('')+`<button class="fp-b" onclick="fxPopClose();stMode='progress';go('evolve')">Skill tree ›</button>`;
  else if (id==='chest'){ const n=chestsWaiting().length; html=`<div class="fp-l"><span>🎁</span><div><b>${n} chest${n===1?'':'s'} waiting</b><small>Loot inside — open to collect</small></div></div><button class="fp-b" onclick="fxPopClose();chestNext()">Open</button>`; }
  else { const f=F.find(x=>x.id===id); if (!f) return; const fx=FX_FIX[id]; html=one(f)+(fx?`<button class="fp-b" onclick="fxPopClose();${fx[0]}">${fx[1]} ›</button>`:''); }
  const p=document.createElement('div'); p.id='fxpop'; p.dataset.id=id; p.className='fxpop'; p.innerHTML=html; document.body.appendChild(p);
  const r=ev.currentTarget.getBoundingClientRect(), w=Math.min(290, innerWidth-24); p.style.width=w+'px';
  p.style.left=Math.max(12, Math.min(innerWidth-w-12, r.left+r.width/2-w/2))+'px'; p.style.top=(r.bottom+window.scrollY+8)+'px';
  setTimeout(()=>document.addEventListener('click', fxPopClose, {once:true}),0); }
function rpgStatus(){ return rpgStrip(); }

/* b403: SHELTER — a safety layer for a low week. 3 check-ins at energy 0–1 within 5 days turns it on: the fight pauses (no heals, no escape, the week can't count as a loss),
   reminders go quiet, Today shows one small step and a text-a-friend card. 2 better check-ins end it, or "I'm okay". The friend's name and number live only in your own data. */
const SH_STEPS=['Drink a glass of water and step outside for 5 minutes.','Take a warm shower. That’s the whole task.','Eat something warm, sitting down.','Open a window and stretch for 2 minutes.','Walk to the end of the street and back.','Put on clean clothes and make your bed.','Lie down for 10 minutes with no phone.'];
function shelterAt(d){ const end=(S.shelter||{}).ended||''; let low=0, last='';
  for (let k=addDays(d,-4); k<=d; k=addDays(k,1)){ if (k<=end) continue; const f=S.days?.[k]?.checkin?.feel; if (f!=null&&f<=1){ low++; last=k; } }
  if (low<3) return false; let better=0; for (let k=addDays(last,1); k<=d; k=addDays(k,1)){ const f=S.days?.[k]?.checkin?.feel; if (f!=null&&f>=2) better++; } return better<2; }
function shelterOn(){ return shelterAt(TODAY); }
function shelterEnd(){ (S.shelter ||= {}).ended=TODAY; window._shFull=0; commit({skipXp:true}); toast('🏕 Shelter ended. Glad you’re okay.'); render(); }
function shelterStep(){ const D=day(TODAY); D.shelterStep=1; commit({skipXp:true}); toast('✓ That counts.'); render(); }
function shelterFriendSet(){ const n=(document.getElementById('shf-n')||{}).value?.trim(), p=(document.getElementById('shf-p')||{}).value?.replace(/[^\d+]/g,''), m=(document.getElementById('shf-m')||{}).value?.trim();
  if (!n||!p) return toast('Add a name and a number'); (S.shelter ||= {}).friend={n,p,m:m||'Hey, rough week. Up for a call?'}; commit({skipXp:true}); gSheetClose(); render(); }
function shelterFriendOpen(){ const F=(S.shelter||{}).friend||{}; gSheet(`<div class="shf td1"><b class="shf-h">WHO DO YOU TEXT?</b><p>Pick one friend. Their name and number stay in your own data on this phone.</p>
  <label>NAME<input id="shf-n" value="${esc(F.n||'')}" autocomplete="name"></label><label>NUMBER<input id="shf-p" type="tel" value="${esc(F.p||'')}" autocomplete="tel"></label>
  <label>MESSAGE<input id="shf-m" value="${esc(F.m||'Hey, rough week. Up for a call?')}"></label><button class="shf-go" onclick="shelterFriendSet()">SAVE</button></div>`); }
function shelterText(){ const F=(S.shelter||{}).friend; if (!F) return shelterFriendOpen(); location.href=`sms:${F.p}&body=${encodeURIComponent(F.m)}`; }
function shelterView(){ const F=(S.shelter||{}).friend, D=S.days?.[TODAY]||{}, st=SH_STEPS[(parseD(TODAY).getDate())%SH_STEPS.length];
  return `<div class="shv"><div class="sh-hd"><b>🏕 SHELTER</b><p>It’s been a heavy few days. The game is paused — nothing is lost, nothing heals, nothing escapes.</p><small>ENDS AFTER 2 BETTER CHECK-INS</small></div>
    <div class="sh-one"><small>JUST ONE THING TODAY</small><b>${esc(st)}</b>${D.shelterStep?'<span class="sh-ok">✓ DONE — that counts</span>':'<button onclick="shelterStep()">✓ DONE</button>'}</div>
    <div class="sh-fr"><div class="sh-av">${F?esc(F.n[0].toUpperCase()):'＋'}</div><div><b>${F?`Text ${esc(F.n)}?`:'Text a friend?'}</b><span>${F?`“${esc(F.m)}”`:'Pick someone to reach with one tap'}</span></div>
      <button onclick="shelterText()">${F?'💬 SEND TEXT':'PICK A FRIEND'}</button>${F?'<a class="sh-ch" onclick="shelterFriendOpen()">change</a>':''}</div>
    <a class="sh-end" onclick="shelterEnd()">I’m okay — end shelter</a><a class="sh-full" onclick="window._shFull=1;render()">show my full day</a></div>`; }
