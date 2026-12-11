/* ===================== b248: the city — the game's home base (opened from your picture, top left) ===================== */
const CITY_BOSS={MODEL:['vault'],DATUM:['ab_datum'],CONTENT:['ab_content'],BODY:['warden'],MONEY:['wyrm'],SOCIAL:['ab_social'],MIND:['ab_mind']};
// b273: mini PixelLab boss portraits for the town (first idle frame; defeated → last frame of the defeat animation, greyed)
function bossMini(id, dead){ const k=['vault','wyrm','warden'].includes(id)?id:BOSS_SPR[String(id).replace(/^ab_/,'')]; if (!k) return null;
  if (window.PXM&&PXM[k]) return `<i class="bmini${dead?' dead':''}" style="background-image:url('${PXM[k]}');background-size:100% 100%"></i>`;
  const S2=dead&&PXW[k+'_dead']?PXW[k+'_dead']:(PXW[k+'_still']||PXW[k+'_idle']); if (!S2) return null; const n=S2.n||1;
  return `<i class="bmini${dead?' dead':''}" style="background-image:url('${S2.src}');background-size:${n*100}% 100%;background-position:${dead&&n>1?'100%':'0%'} 0"></i>`; }
function cityBosses(){ const out={}, W=wkBoss(); if (!W.none) out[W.area]={id:'wk', ic:W.ic, n:W.n.replace(/^The /,''), hp:W.hp, pct:W.pct, dead:W.dead}; return out; }
function cityTrophies(){ const [a,b]=qBounds(THIS_Q), T={}; for (const B of wkKills(a<WEEKLY_START?WEEKLY_START:a,b)){ T[B.area]=(T[B.area]||0)+1; (T['_'+B.area] ||= []).push(B.st); } return T; }
function cityMore(){ const W=(()=>{ try { return world(); } catch(e){ return null; } })(), ws=W?wmStats(W):null, lm=(()=>{ try { return landmarks(); } catch(e){ return {done:[],todo:[]}; } })(), an=(()=>{ try { return annToday().length; } catch(e){ return 0; } })();
  return `<div class="card sec hq-more" style="padding-top:6px;padding-bottom:6px">${W?lazyFold('hq_world','✈️ World',`${ws.cities} cities · ${ws.countries} countries`,()=>wmCard(W)+wmPassport(W)):''}
    ${lazyFold('hq_dates','📅 Dates he’s keeping',an?`${an} today`:'next up',()=>annCard())}
    ${lazyFold('hq_map','🗺️ Landmarks',`${lm.done.length} of ${lm.done.length+lm.todo.length}`,()=>{ const h=vJourney(); const t=document.createElement('template'); t.innerHTML=h; const c=[...t.content.children].find(e=>/The map/.test(e.querySelector('h2')?.textContent||'')); return c?c.outerHTML:''; })}</div>`; }
/* b331: World = City + Bosses + Collection in one tab. The map is the screen; bosses sit on their buildings (tap → its card);
   the places of the city are where the collection lives — quest board, shop, vault (loot & trophies), titles, season gate. */
function worldCard(){ try { const L=bossList(), up=L.filter(b=>!b.dead), ch=chestsWaiting().length, Q=questLogData(), lead=up.slice().sort((a,b)=>a.pct-b.pct)[0];
  return `<button class="qr sec wc" onclick="charGo('world')"><i>🏙️</i><span>World</span><em>${up.length} awake${ch?` · 🎁 ${ch}`:''}</em><u>›</u></button>`; } catch(e){ return ''; } }
function worldPlaces(){ const Q=(()=>{ try { return questLogData(); } catch(e){ return {}; } })(), ch=(()=>{ try { return chestsWaiting().length; } catch(e){ return 0; } })(), g=(()=>{ try { return goldNow(); } catch(e){ return 0; } })(), tier=(()=>{ try { return seasonTrack().tier; } catch(e){ return 0; } })();
  const P=[['📜','Quest board',`${Q.t3d||0}/3 today`,'questLogOpen()',Q.daily&&Q.weekly?'':'!'],['💰','Shop',`${g} gold`,'shopOpen()',''],['🎁','Vault',ch?`${ch} chest${ch===1?'':'s'}`:'loot & trophies','worldVault()',ch||''],
    ['🏆','Titles',`${titlesAll().filter(t=>t[2]).length} earned`,'gSheetLive(trophiesBody)',''],[season().ic,'Season gate',`tier ${tier}/13`,'seasonOpen()','']];
  return `<div class="wp sec">${P.map(([ic,t,sub,on,b])=>`<button class="wp-p" onclick="${on}"><span>${ic}</span><b>${t}</b><small>${sub}</small>${b?`<i>${b}</i>`:''}</button>`).join('')}</div>`; }
function worldVault(){ chMode='trophies'; ME_MERGED=true; let h=''; try { h=vCards(); } finally { ME_MERGED=false; } const n=chestsWaiting().length, G=goldNow(); gSheet(plHead('vault','TREASURY · CHESTS · LOOT', n?`Something on the shelf has your name on it. Go on — open it.`:'Shelves are empty. Clear a day, beat a villain, I\'ll have something for you.', `💰 <span class="num">${G.toLocaleString()}</span>`)+`<div class="pl-b td1">${h}</div>`); }
// b331: every map marker (quest board, bosses) — the places are tapped on the building itself, named in the row under the map — laid out in one pass, in screen px, so no two touch
function cityMarks(D,B,Q){ const box=document.getElementById('cy-mk'), W=box.offsetWidth||330, H=box.offsetHeight||W*ISO.H/ISO.W, k=W/ISO.W, R=13, GAP=2*R+2, put=[], out=[];
  const place=(ax,ay,html)=>{ const C=[[0,0]]; for (let r=1;r<=6;r++) for (const a of [-90,-135,-45,180,0,-160,-20,135,45,90]) C.push([Math.cos(a*Math.PI/180)*r*14, Math.sin(a*Math.PI/180)*r*14]);
    for (const [dx,dy] of C){ const x=ax+dx, y=ay+dy; if (x<R+3||x>W-R-3||y<R+3||y>H-R-3) continue; if (put.some(q=>Math.max(Math.abs(q[0]-x),Math.abs(q[1]-y))<GAP)) continue; /* markers are squares: compare edges, not centres */ put.push([x,y]); out.push(html(x/W*100,y/H*100)); return; } };
  for (const m of hqPlaceSpr()) if (m.k!=='season') put.push([(m.x+m.w/2)*k, (m.y+m.h*.55)*k]);   /* keep boss icons off the Shop, Vault and Titles so tapping those buildings opens them */
  const fm=(HQI.spr||[]).find(m=>/fountain/.test(m.key)), fq=fm?[fm.x+fm.w*.2, fm.y+fm.h*.42]:ISO.P(HQ_FTN[0],HQ_FTN[1],30*ISO.Z), qd=Q.daily&&Q.weekly;
  place(fq[0]*k, fq[1]*k, (x,y)=>`<button class="cy-qm ${qd?'done':''}" style="left:${x}%;top:${y}%" onclick="questLogOpen()" aria-label="Quest board">📜<b>${qd?'✓':'!'}</b></button>`);
  const TR=cityTrophies(), done={};
  for (const bx of (HQI.boxes||[])){ const b=D[bx.i], bo=B[b.a], L=HQ_LOT[b.k]; if (!L||done[b.a]) continue; const rp=ISO.P(L[0]+L[2]/2, L[1]+L[3]/2, (b.lvl?hqH(b):4*ISO.Z)+15*ISO.Z);
    const tro=TR[b.a]; if (tro||bo) done[b.a]=1; if (tro) place(rp[0]*k, rp[1]*k-18, (x,y)=>`<span class="cy-tro" style="left:${x}%;top:${y}%"><img src="${(PXT['hd_tro_'+String((TR['_'+b.a]||[])[0]||'').toLowerCase()]||PXW.trophy||{}).src||''}" alt="">${tro>1?tro:''}</span>`); if (!bo) continue;
    place(rp[0]*k, rp[1]*k, (x,y)=>`<button class="cy-m ${bo.dead?'dead':''}" style="left:${x}%;top:${y}%;--c:${b.c};--p:${Math.round(bo.pct*100)}" onclick="bossPeek('${bo.id}')" aria-label="${esc(bo.n)} — ${b.n} boss"><span>${bossMini(bo.id,bo.dead)||(bo.dead?'💀':((TRACKS.find(t=>t.key===b.k)||{}).icon||bo.ic))}</span>${cityHand(bo.id)}</button>`); }
  return out.join(''); }
function vCity(){ const D=hqData(), CY=hqCity(D), B=cityBosses(), Q=questLogData(), lvl=levelFor(computeXP()), ch=chestsWaiting().length, pf=ptsFree();
  window.__cityMarks=1; setTimeout(()=>{ const box=document.getElementById('cy-mk'); if (!box||!HQI.boxes) return; const fq=ISO.P(HQ_FTN[0],HQ_FTN[1],38), qd=Q.daily&&Q.weekly;
    box.innerHTML=cityMarks(D,B,Q); },60);
  const PIC={shop:'hd_place_shop',vault:'hd_place_vault',titles:'hd_place_titles',season:'hd_place_season'}, W=(()=>{ try { return wkBoss(); } catch(e){ return {none:1}; } })(), SB=seasonBoss(), Y=yearBoss(), n=+THIS_Q.slice(-1);
  const bc=(art,nm,tag,p,foot,act,c)=>`<button class="wa-b" style="--c:${c}" onclick="${act}">${art?`<img src="${art}" alt="">`:''}<b>${esc(nm)}</b><small>${tag}</small><i><u style="width:${Math.max(0,Math.min(100,Math.round(p*100)))}%"></u></i><em>${foot}</em></button>`;
  return `<div class="card sec cy-card wa td1"><div class="wa-hd"><b class="wa-n">${esc((ME.name||'Tega').toUpperCase())} CITY</b><span class="wa-s">${esc(String(CY.eraName).toUpperCase())} · YEAR ${CY.year} OF 5</span></div>
    <div class="cy-wrap">${hqLive()}<div id="cy-mk" class="cy-mk"></div></div>
    <div class="cy-pls wa-pls">${Object.entries(HQ_PLACE).map(([k,pl])=>{ const c=k==='vault'?chestsWaiting().length:0, P=hqK(String(PIC[k]||'').replace(/^hd_/,'')); return `<button class="cy-pi" onclick="hqPlaceFlash('${k}');${pl.go}">${P&&PXT[P]?`<img src="${PXT[P].src}" alt="">`:`<span>${k==='season'?season().ic:pl.ic}</span>`}<b>${esc(pl.n.toUpperCase())}</b>${c?`<i>${c}</i>`:''}</button>`; }).join('')}</div>
    </div>
  <div class="wa-lbl td1"><b>ON THE BOARD</b><button class="linkbtn" onclick="bossAll()">All ›</button></div>
  <div class="wa-bd td1">${W.none?'':bc(bigStill(W.k), vilShort(W), `WEEKLY · ${esc(W.st||'')}`, W.pct, W.dead?'BEATEN':`${wkHand(W).length} CARDS`, 'vsFight()', '#7dffa8')}${bc(bigStill(SEASON_SK[n]), String(SB.n).replace(/^The /,''), `SEASON · Q${n}`, SB.dead?0:SB.pct, SB.dead?'BEATEN':nice(qBounds(THIS_Q)[1]).toUpperCase(), 'seasonFight()', '#ff9a3d')}${bc(bigStill('oldyear'), 'Old Year', `YEAR · ${Y.y}`, Y.need?Y.hp/Y.need:1, Y.dead?'BEATEN':`${Y.used}/${Y.need} DECK`, 'yearFight()', '#ffd36b')}</div>${cityMore()}`; }
function cityHand(id){ try { const k=String(id).replace(/^ab_/,''); const n=id==='wk'?wkHand(wkBoss()).length:ABOSS[k]?aBossState(k).hand.length:0; return n?`<em class="cy-hand num">${n}</em>`:''; } catch(e){ return ''; } }

/* ---------- UI: Stats tab ---------- */
function vRpgStats(){ const R=R_(), free=ptsFree(), P=perks(), F=rpgFx(TODAY), cls=classFor(THIS_Q), cq=classQuest(THIS_Q), T=titlesAll(), open=R.respec===THIS_Q+':open';
  const rows=STATS.map(([k,ic,name,src])=>{ const base=rpgBase()[k], pt=tStatPts(k), now=statNow(k), mod=now-base-pt, nx=null;
    return `<div class="st-row"><span class="st-ic">${ic}</span><div class="st-m"><div class="row between"><b>${k} <span class="sub" style="font-weight:500">${name}</span></b><b class="num" style="${mod<0?'color:var(--bad)':mod>0?'color:var(--good)':''}">${now}${mod?` <small>(${mod>0?'+':''}${mod})</small>`:''}</b></div>
      <span class="st-bar"><b style="width:${Math.min(100,base/40*100)}%"></b><i style="width:${Math.min(100,pt/40*100)}%"></i></span><small class="sub">${esc(src)}${pt?` · +${pt} from ${T_STAT[k].map(a=>AREAS.find(x=>x.k===a).n).join(' & ')} talents`:''}</small></div>
      </div>`; }).join('');

  return `
  <div class="card sec"><div class="hdr"><h2>Stats</h2><button class="chip" style="border:0;cursor:pointer;${free?'background:var(--gold);color:#1a1200':''}" onclick="charGo('skills')">🌳 ${free} talent point${free===1?'':'s'}</button></div>
    <div class="help" style="margin:-4px 0 10px">Real life sets the base; talents you take in each area add on top.</div>
    <div class="stack" style="gap:12px">${rows}</div></div>
  <div class="card sec"><div class="hdr"><h2>Class · ${THIS_Q}</h2>${cls?`<span class="chip">${cls.ic} ${cls.name}</span>`:''}</div>
    ${cls?`<div class="sub" style="margin-bottom:8px">${esc(cls.sig)}</div>${cq?`<div class="row between" style="font-size:13px"><span>🗡️ Class quest · ${esc(cq.label)}</span><b class="num">${cq.n}/${cq.target}</b></div><span class="st-bar" style="margin-top:6px"><b style="width:${Math.min(100,cq.n/cq.target*100)}%"></b></span>`:''}`
      :`<div class="help keep" style="margin-bottom:10px">Pick one for the rest of this quarter. It locks until Quarter Close.</div>${classPickHtml(THIS_Q)}`}
    <div class="cls-m">${Object.entries(CLASSES).map(([k,c])=>`<span>${c.ic} ${'★'.repeat(classMastery(k))||'<i class="sub">no stars</i>'}</span>`).join('')}</div></div>

  <div class="card sec"><div class="hdr"><h2>Title</h2><span class="sub">${T.filter(t=>t[2]).length}/${T.length}</span></div>
    ${(()=>{ const btn=([t,how,ok])=>`<button class="ttl ${ok?'':'lock'} ${titleNow()===t?'on':''}" ${ok?`onclick="titleSet(${JSON.stringify(t).replace(/"/g,'&quot;')})"`:'disabled'} title="${esc(how)}"><b>${ok?esc(t):'???'}</b><small>${esc(how)}</small></button>`, U=T.filter(x=>x[2]), Lk=T.filter(x=>!x[2]); return `<div class="titles">${U.map(btn).join('')}</div>${Lk.length?`<details class="ttl-more"><summary>${Lk.length} locked</summary><div class="titles">${Lk.map(btn).join('')}</div></details>`:''}`; })()}</div>`; }
function classPickHtml(q){ const cur=R_().cls[q]; if (q>qOf(TT_().mig)) return `<button class="btn ghost sm" style="width:100%;justify-content:center" onclick="charGo('skills')">🌳 Your specializations live in Skills ›</button>`; return `<div class="cls-pick">${Object.entries(CLASSES).map(([k,c])=>`<button class="${cur===k?'on':''}" onclick="pickClass('${q}','${k}')"><span>${c.ic}</span><b>${c.name}</b><small>${esc(c.sig)}</small></button>`).join('')}</div>`; }

/* ---------- UI: Cards (collection) ---------- */
function vCards(){ const R=R_(), F=factions().list, caught=F.filter(f=>f.jobs>0), seen=F.filter(f=>!f.jobs);
  const card=f=>{ const r=cardRarity(f); return `<div class="bcard ${f.jobs?'':'seen'}" style="--rc:${RARE[r][1]}"><div class="bc-r">${RARE[r][0]}${f.ph?' · 📷':''}</div><b class="bc-n">${esc(f.n)}</b><div class="bc-s"><span><b class="num">${f.jobs}</b> jobs</span><span><b class="num">${f.cast}</b> castings</span>${f.best?`<span>best <b class="num">${money0(f.best)}</b></span>`:''}</div><small class="sub">first ${nice(f.first)} ${f.first.slice(2,4)}</small></div>`; };
  const L=R.loot.slice().reverse(), W=chestsWaiting();
  return `${W.length?`<button class="btn sec pulse" style="width:100%;justify-content:center;padding:14px" onclick="chestNext()">🎁 Open chest · ${W.length} waiting</button>`:''}
  <div class="card sec"><div class="hdr"><h2>Loot</h2><span class="sub">${R.loot.length} items</span></div>
    ${L.length?`<div class="lgrid">${lootGroup(L).map(([it,n])=>`<div class="litem" style="--rc:${LOOT_R[it.r][1]}" title="${esc(it.src)} · ${nice(it.d)}"><span>${it.ic}</span><b>${esc(it.n)}${n>1?` <i class="num">×${n}</i>`:''}</b><small>${LOOT_R[it.r][0]}</small></div>`).join('')}</div>`:'<div class="empty">🎁 Chests drop for hard things</div>'}</div>`; }

/* ---------- UI: World ---------- */
function vWorldOld(){ const W=world(), Z=Object.values(W), open=Z.filter(z=>z.open), F=factions();
  const arcs=open.filter(z=>!z.home).map(z=>{ const mx=(102+z.x)/2, my=Math.min(81,z.y)-28-Math.abs(z.x-102)/6; return `<path d="M102 81 Q${mx} ${my} ${z.x} ${z.y}" class="wm-arc"/>`; }).join('');
  const nodes=Z.map(z=>z.open?`<g class="wm-n" onclick="wmSel='${z.k}';render()"><circle cx="${z.x}" cy="${z.y}" r="${5+z.lvl*1.4}" class="wm-c ${z.done?'done':''} ${wmSel===z.k?'sel':''}"/><text x="${z.x+(z.lx||0)}" y="${z.ly!=null?z.y+z.ly:z.y-9-z.lvl}" text-anchor="${z.la||'middle'}" class="wm-t">${z.n}</text></g>`:`<g><circle cx="${z.x}" cy="${z.y}" r="9" class="wm-fog"/><text x="${z.x}" y="${z.y+3}" class="wm-q">?</text></g>`).join('');
  const sel=W[wmSel]||W.chi;
  return `
  <div class="card sec wm"><div class="row between"><span class="tag">World</span><span class="sub">${open.length}/${Z.length} cities</span></div>
    <svg viewBox="0 0 360 180" class="wm-svg" role="img" aria-label="World map"><path d="M8 60 C40 40 80 52 120 58 S170 70 180 96 S150 150 120 168 M240 30 C270 18 320 20 352 40 S350 80 330 90 S280 70 260 60Z" class="wm-land"/>${arcs}${nodes}</svg>
    <div class="zone"><div class="row between"><b style="font-size:17px">${sel.ic} ${sel.n}</b><span class="chip">Lv ${sel.lvl} · ${sel.n_} day${sel.n_===1?'':'s'}</span></div>
      <div class="stack" style="gap:6px;margin-top:10px">${sel.quests.map(([t,ok])=>`<div class="zq ${ok?'on':''}"><span>${ok?'✅':'◻️'}</span>${esc(t)}</div>`).join('')}</div>
      ${sel.done?`<div class="help keep note" style="margin-top:8px">Cleared · title “Made It in ${sel.n}” unlocked</div>`:''}</div></div>
  ${raidCard('vault')}${raidCard('wyrm')}
  <div class="card sec"><div class="hdr"><h2>Reputation</h2><span class="sub">${F.list.filter(f=>repTier(f.rep).i>=1).length} friendly or better</span></div>
    <div class="stack" style="gap:10px">${[F.one, ...F.list.filter(f=>f.jobs).slice(0,8), F.dc].map(f=>`<div class="facr"><b>${esc(f.n)}</b>${repBar(f.rep)}</div>`).join('')}</div></div>
  ${vJourney()}`; }
var wmSel='nyc';
function raidCard(which){ const B=which==='vault'?vault():wyrm(); if (!B.max || (which==='wyrm' && B.need<=1)) return '';
  const ph=which==='vault'?phaseOf(B.pct):(()=>{ for (const p of WYRM_PH) if (B.pct>=p[0]) return p; return WYRM_PH[3]; })();
  const name=which==='vault'?'The Vault':'The Tax Wyrm', sub='';
  return `<div class="card sec boss ${which}"><div class="row between"><span class="tag">Raid boss</span><span class="chip">${ph[2]} ${ph[1]}</span></div>
    <h2 style="margin:6px 0 2px">${name}</h2><div class="sub" style="font-size:12.5px">${sub}</div><div class="arena">${(()=>{ const hit=bossHitCheck(which,B); return (pxOn() && PXW[which+'_idle']) ? bossSprite(which,B,hit) : which==='vault'?vaultArt(B,hit):wyrmArt(B,hit); })()}</div>
    <div class="hp big"><b style="width:${Math.max(B.hp>0?1:0,Math.round(B.pct*100))}%"></b><span class="num">${money0(B.hp)} / ${money0(B.max)}</span></div>
    ${which==='wyrm'?`<div class="sub" style="margin-top:8px;font-size:12.5px">HP = your tax gap after write-offs. Every Tax Buffer move you tick on a check is a hit.</div><button class="btn ghost sm" style="margin-top:8px" onclick="gSheetClose();moneyTab='taxes';go('money')">⚔️ Hit it ›</button>`:''}
    ${B.hits.length?`<div class="hits">${B.hits.slice(0,5).map(h=>`<div><span class="sub num">${h.d?nice(h.d):'—'}</span><b class="num" style="color:var(--good)">−${money0(h.amt).replace('$','$')}</b>${h.l?`<small class="sub">${esc(h.l)}</small>`:''}</div>`).join('')}</div>`:`<div class="help keep note" style="margin-top:8px">No hits yet.</div>`}</div>`; }
function raidMini(){ try { return raidCard('vault')+raidCard('wyrm')+wardenCard(); } catch(e){ return ''; } }

/* ---------- UI: Week (ghost + hardcore) ---------- */
function rpgWeekCards(w){ if (w!==THIS_WEEK) return ''; try { const G=ghost(), st=hcState(w), mon=weekDays(w)[0]===TODAY, P=perks();
  const gm=Math.max(G.me,G.gh,1);
  let hc='';
  if (st) hc=`<div class="card sec hc ${st.fail?'dead':''}"><div class="row between"><b>💀 Hardcore week</b><span class="chip">${st.fail?'ended '+nice(st.fail):st.clean?'cleared':'alive · 2× XP'}</span></div><div class="sub" style="margin-top:6px;font-size:12.5px">${st.H.h.map(id=>esc(S.habits.find(h=>h.id===id)?.name||id)).join(' · ')} every day · travel & set days exempt</div></div>`;
  else if (mon) hc=`<div class="card sec hc"><div class="row between"><b>💀 Go Hardcore this week?</b><span class="sub">today only</span></div><div class="sub" style="font-size:12.5px;margin:6px 0 10px">3 habits · double XP · one miss ends it.</div><div class="hc-pick">${S.habits.map(h=>`<button class="${hcPick.includes(h.id)?'on':''}" onclick="hcPick.includes('${h.id}')?hcPick=hcPick.filter(x=>x!=='${h.id}'):hcPick.length<3&&hcPick.push('${h.id}');render()">${h.icon||''} ${esc(h.name)}</button>`).join('')}</div><button class="btn" style="width:100%;justify-content:center;margin-top:10px" onclick="hcStart()" ${hcPick.length===3?'':'disabled'}>Start Hardcore</button></div>`;
  let sight=''; if (P.sight){ try { const T=tells(); const t=(T.found||[])[hashN(THIS_WEEK)%Math.max(1,(T.found||[]).length)]; if (t) sight=`<div class="help sec keep" style="margin:-4px 4px 10px">🔮 Second Sight · ${t.ic||''} ${esc(t.t||'')}</div>`; } catch(e){} }
  return `${hc}${sight}`; } catch(e){ return ''; } }

/* ---------- data fill · what's already happened this quarter ---------- */
function fillQ4(){ const C=(S.circle ||= {ev:[],people:[]}); C.ev ||= []; C.people ||= [];
  const ev=[{id:'F1',d:'2026-10-03',name:'Teke’s birthday',where:'Teke · Chicago',src:'from your Top 3'},{id:'F2',d:'2026-10-09',name:'Hung with HS friends',where:'New York',src:'from your Top 3'},{id:'F3',d:'2026-10-11',name:'Movie night · Other Mommy',where:'Chicago',src:'ticket in your calendar'},{id:'F4',d:'2026-09-10',name:'Partiful event · J.M.',where:'J.M. Blay-Tofey · Chicago',src:'Partiful · paid via Cash App'}];
  for (const e of ev) if (!C.ev.some(x=>x.id===e.id)) C.ev.push(e);
  const ppl=[['Teke','2026-10-03',2],['Mia','2026-10-12',3],['Rohan','2026-10-10',2],['J.M. Blay-Tofey','2026-09-10',1]];
  for (const [name,last,n] of ppl){ const p=C.people.find(p=>p.name.toLowerCase()===name.toLowerCase()); if (p){ if (last>p.last) p.last=last; } else C.people.push({name, first:'', last, n}); } }

/* ===================== Year OKR suggestions + cascade · b127 ===================== */
const isYr = k => /^\d{4}$/.test(String(k||''));
/* YEAR_SUGGEST: in the private seed block (b330) */
function yearSugFor(y){ if (YEAR_SUGGEST[y]) return {...YEAR_SUGGEST[y], src:'built'}; const prev=S.years[String(+y-1)]; if (!prev) return null;
  return {theme:'Same lanes, a level up', src:'built', objectives:prev.objectives.filter(o=>o.title).map(o=>({track:o.track,title:o.title,why:'',done:'',krs:o.krs.map(k=>({text:k.text,target:+k.target>1?Math.ceil(k.target*1.25):1,unit:k.unit||'',how:''}))}))}; }
const MON3Y={Jan:1,Feb:2,Mar:3,Apr:4,May:5,Jun:6,Jul:7,Aug:8,Sep:9,Oct:10,Nov:11,Dec:12};
function krDueY(k,y){ if (k.due) return k.due; const m=/\((Jan|Feb|Mar|Apr|May|Jun|Jul|Aug|Sep|Oct|Nov|Dec)[a-z]*\.?\s+(\d{1,2})\)/.exec(k.text||''); return m?`${y}-${String(MON3Y[m[1]]).padStart(2,'0')}-${m[2].padStart(2,'0')}`:''; }
function qFromYear(q){ const y=q.slice(0,4), Y=S.years[y]; if (!Y) return null; const qi=+q.slice(-1), [a,b]=qRange(q), left=[1,2,3,4].filter(i=>`${y}-Q${i}`>=(y===THIS_Y?THIS_Q:`${y}-Q1`)).length||1;
  const objs=Y.objectives.filter(o=>o.title&&o.krs.length).map(o=>{ const ones=o.krs.filter(k=>+k.target===1), krs=[];
    for (const k of o.krs){ if (+k.target===1){ if (krHit(k)) continue; const due=krDueY(k,y), idx=ones.indexOf(k); if (due ? (due>=a&&due<=b) : (idx%4)+1===qi) krs.push({text:k.text,target:1,unit:k.unit||'',due,how:`From your ${y} goals`}); continue; }
      const rem=Math.max(0,(+k.target||0)-(y===THIS_Y?(+k.current||0):0)), per=Math.ceil(rem/left); if (!per) continue;
      krs.push({text:k.text,target:k.unit==='$'?Math.max(50,Math.round(per/50)*50):per,unit:k.unit||'',due:'',how:`${y} target ${k.unit==='$'?money0(k.target):k.target} ÷ ${left} quarter${left===1?'':'s'}`}); }
    return {track:o.track,title:o.title,why:`Ladders up to ${y}: ${o.title}`,done:'',krs}; }).filter(o=>o.krs.length);
  return {theme:`${q.split('-')[1]} of “${Y.theme||y}”`, src:'year', objectives:objs}; }
function openCascade(y){ let m=document.getElementById('casc'); if(!m){ m=document.createElement('div'); m.id='casc'; m.addEventListener('click',e=>{ if(e.target===m) m.remove(); }); document.body.appendChild(m); }
  const qs=[1,2,3,4].map(i=>`${y}-Q${i}`).filter(q=>q>=THIS_Q);
  m.className='modal'; m.innerHTML=`<div class="card ci-card"><div class="row between"><span class="tag" style="color:var(--accent2)">🎯 ${y} is set</span><button class="x" onclick="document.getElementById('casc').remove()" aria-label="Close">✕</button></div>
    <h2 style="font-size:22px;margin:6px 0 4px">Now it flows down</h2><div class="sub" style="font-size:12.5px;margin-bottom:12px">Year → quarter → week → today. Each quarter below is pre-built from your ${y} goals. Review it, talk it through with Claude, then approve.</div>
    <div class="casc">${qs.map(q=>{ const d=qFromYear(q), has=S.quarters[q]?.objectives?.length; return `<div class="casc-r"><div><b>${q.replace('-',' ')}</b><small class="sub">${d?`${d.objectives.length} objectives · ${d.objectives.reduce((a,o)=>a+o.krs.length,0)} key results`:''}${has?' · current plan set':''}</small></div><button class="btn sm ${has?'ghost':''}" onclick="document.getElementById('casc').remove();openOkrSug('${q}')">${has?'Rebuild':'Review'}</button></div>`; }).join('')}
      <div class="casc-r"><div><b>Each week</b><small class="sub">From this quarter’s goals.</small></div><span>🗓️</span></div>
      <div class="casc-r"><div><b>Each day</b><small class="sub">Top 3 suggestions follow the week, plus any ${y} deadline inside 3 weeks.</small></div><span>☀️</span></div></div></div>`; }
function yearFlow(y){ const Y=S.years[y]; if (!Y) return ''; const qs=[1,2,3,4].map(i=>`${y}-Q${i}`);
  return `<div class="card sec"><div class="row between"><span class="tag">Flows into</span><button class="btn ghost sm" onclick="openOkrSug('${y}')">✨ Suggest / rework ${y}</button></div>
    <div class="yflow">${qs.map(q=>{ const has=S.quarters[q]?.objectives?.length, past=q<THIS_Q; return `<button class="${has?'on':''} ${q===THIS_Q?'cur':''}" ${past?'disabled':''} onclick="${has?`curQ='${q}';go('quarter')`:`openOkrSug('${q}')`}"><b>${q.split('-')[1]}</b><small>${past&&!has?'—':has?'set':'plan'}</small></button>`; }).join('')}</div></div>`; }

