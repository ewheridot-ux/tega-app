/* ===================== b248: the city — the game's home base (opened from your picture, top left) ===================== */

// b273: mini PixelLab boss portraits for the town (first idle frame; defeated → last frame of the defeat animation, greyed)
function bossMini(id, dead){ const k=['vault','wyrm','warden'].includes(id)?id:BOSS_SPR[String(id).replace(/^ab_/,'')]; if (!k) return null;
  if (window.PXM&&PXM[k]) return `<i class="bmini${dead?' dead':''}" style="background-image:url('${PXM[k]}');background-size:100% 100%"></i>`;
  const S2=dead&&PXW[k+'_dead']?PXW[k+'_dead']:(PXW[k+'_still']||PXW[k+'_idle']); if (!S2) return null; const n=S2.n||1;
  return `<i class="bmini${dead?' dead':''}" style="background-image:url('${S2.src}');background-size:${n*100}% 100%;background-position:${dead&&n>1?'100%':'0%'} 0"></i>`; }
function cityBosses(){ const out={}, W=wkBoss(); if (!W.none) out[W.area]={id:'wk', ic:W.ic, n:W.n.replace(/^The /,''), hp:W.hp, pct:W.pct, dead:W.dead}; return out; }
function cityTrophies(){ const [a,b]=qBounds(THIS_Q), T={}; for (const B of wkKills(a<WEEKLY_START?WEEKLY_START:a,b)){ T[B.area]=(T[B.area]||0)+1; (T['_'+B.area] ||= []).push(B.st); } return T; }
function cityMore(){ const W=(()=>{ try { return world(); } catch(e){ return null; } })(), ws=W?wmStats(W):null, lm=(()=>{ try { return landmarks(); } catch(e){ return {done:[],todo:[]}; } })(), an=(()=>{ try { return annToday().length; } catch(e){ return 0; } })();
  return `<div class="card sec hq-more" style="padding-top:6px;padding-bottom:6px">${W?lazyFold('hq_world','✈️ World',`${ws.cities} cities · ${ws.countries} countries`,()=>wmCard(W)+wmPassport(W)):''}
    ${lazyFold('hq_dates','📅 Dates to remember',an?`${an} today`:'next up',()=>annCard())}
    ${lazyFold('hq_map','🗺️ Landmarks',`${lm.done.length} of ${lm.done.length+lm.todo.length}`,()=>{ const h=vJourney(); const t=document.createElement('template'); t.innerHTML=h; const c=[...t.content.children].find(e=>/The map/.test(e.querySelector('h2')?.textContent||'')); return c?c.outerHTML:''; })}</div>`; }
/* b331: World = City + Bosses + Collection in one tab. The map is the screen; bosses sit on their buildings (tap → its card);
   the places of the city are where the collection lives — quest board, shop, vault (loot & trophies), titles, season gate. */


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
  return `<div class="card sec cy-card wa td1"><div class="wa-hd"><b class="wa-n">${esc(heroName().toUpperCase())} CITY</b><span class="wa-s">${esc(String(CY.eraName).toUpperCase())} · YEAR ${CY.year} OF 5</span></div>
    <div class="cy-wrap">${hqLive()}<div id="cy-mk" class="cy-mk"></div></div>
    <div class="cy-pls wa-pls">${Object.entries(HQ_PLACE).map(([k,pl])=>{ const c=k==='vault'?chestsWaiting().length:0, P=hqK(String(PIC[k]||'').replace(/^hd_/,'')); return `<button class="cy-pi" onclick="hqPlaceFlash('${k}');${pl.go}">${P&&PXT[P]?`<img src="${PXT[P].src}" alt="">`:`<span>${k==='season'?season().ic:pl.ic}</span>`}<b>${esc(pl.n.toUpperCase())}</b>${c?`<i>${c}</i>`:''}</button>`; }).join('')}</div>
    </div>
  <div class="wa-lbl td1"><b>ON THE BOARD</b><button class="linkbtn" onclick="bossAll()">All ›</button></div>
  <div class="wa-bd td1">${W.none?'':bc(bigStill(W.k), vilShort(W), `WEEKLY · ${esc(W.st||'')}`, W.pct, W.dead?'BEATEN':`${wkHand(W).length} CARDS`, 'vsFight()', '#7dffa8')}${bc(bigStill(sbKey(THIS_Q)), String(SB.n).replace(/^The /,''), `SEASON · Q${n}`, SB.dead?0:SB.pct, SB.dead?'BEATEN':nice(qBounds(THIS_Q)[1]).toUpperCase(), 'seasonFight()', '#ff9a3d')}${bc(bigStill('oldyear'), 'You, last year', `YEAR · ${Y.y}`, Y.need?Y.hp/Y.need:1, Y.dead?'BEATEN':`${Y.used}/${Y.need} DECK`, 'yearFight()', '#ffd36b')}</div>${cityMore()}`; }
function cityHand(id){ try { const k=String(id).replace(/^ab_/,''); const n=id==='wk'?wkHand(wkBoss()).length:ABOSS[k]?aBossState(k).hand.length:0; return n?`<em class="cy-hand num">${n}</em>`:''; } catch(e){ return ''; } }

/* ---------- UI: Stats tab ---------- */

function classPickHtml(q){ const cur=R_().cls[q]; if (q>qOf(TT_().mig)) return `<button class="btn ghost sm" style="width:100%;justify-content:center" onclick="charGo('skills')">🌳 Your specializations live in Skills ›</button>`; return `<div class="cls-pick">${Object.entries(CLASSES).map(([k,c])=>`<button class="${cur===k?'on':''}" onclick="pickClass('${q}','${k}')"><span>${c.ic}</span><b>${c.name}</b><small>${esc(c.sig)}</small></button>`).join('')}</div>`; }

/* ---------- UI: Cards (collection) ---------- */
function vCards(){ const R=R_(), F=factions().list, caught=F.filter(f=>f.jobs>0), seen=F.filter(f=>!f.jobs);
  const card=f=>{ const r=cardRarity(f); return `<div class="bcard ${f.jobs?'':'seen'}" style="--rc:${RARE[r][1]}"><div class="bc-r">${RARE[r][0]}${f.ph?' · 📷':''}</div><b class="bc-n">${esc(f.n)}</b><div class="bc-s"><span><b class="num">${f.jobs}</b> jobs</span><span><b class="num">${f.cast}</b> castings</span>${f.best?`<span>best <b class="num">${money0(f.best)}</b></span>`:''}</div><small class="sub">first ${nice(f.first)} ${f.first.slice(2,4)}</small></div>`; };
  const L=R.loot.slice().reverse(), W=chestsWaiting();
  return `${W.length?`<button class="btn sec pulse" style="width:100%;justify-content:center;padding:14px" onclick="chestNext()">🎁 Open chest · ${W.length} waiting</button>`:''}
  <div class="card sec"><div class="hdr"><h2>Loot</h2><span class="sub">${R.loot.length} items</span></div>
    ${L.length?`<div class="lgrid">${lootGroup(L).map(([it,n])=>`<div class="litem" style="--rc:${LOOT_R[it.r][1]}" title="${esc(it.src)} · ${nice(it.d)}"><span>${it.ic}</span><b>${esc(it.n)}${n>1?` <i class="num">×${n}</i>`:''}</b><small>${LOOT_R[it.r][0]}</small></div>`).join('')}</div>`:'<div class="empty">🎁 Chests drop for hard things</div>'}</div>`; }

/* ---------- UI: World ---------- */

var wmSel='nyc';

/* ---------- UI: Week (ghost + hardcore) ---------- */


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
      krs.push({text:k.text,target:k.unit==='$'?Math.max(50,Math.round(per/50)*50):per,unit:k.unit||'',due:'',how:`${y} target ${k.unit==='$'?money0(k.target):k.target} ÷ ${left} season${left===1?'':'s'}`}); }
    return {track:o.track,title:o.title,why:`Ladders up to ${y}: ${o.title}`,done:'',krs}; }).filter(o=>o.krs.length);
  return {theme:`${q.split('-')[1]} of “${Y.theme||y}”`, src:'year', objectives:objs}; }
function openCascade(y){ let m=document.getElementById('casc'); if(!m){ m=document.createElement('div'); m.id='casc'; m.addEventListener('click',e=>{ if(e.target===m) m.remove(); }); document.body.appendChild(m); }
  const qs=[1,2,3,4].map(i=>`${y}-Q${i}`).filter(q=>q>=THIS_Q);
  m.className='modal'; m.innerHTML=`<div class="card ci-card"><div class="row between"><span class="tag" style="color:var(--accent2)">🎯 ${y} is set</span><button class="x" onclick="document.getElementById('casc').remove()" aria-label="Close">✕</button></div>
    <h2 style="font-size:22px;margin:6px 0 4px">Now it flows down</h2><div class="sub" style="font-size:17px;margin-bottom:12px">Year → quarter → week → today. Each season below is pre-built from your ${y} goals. Review it, talk it through with Claude, then approve.</div>
    <div class="casc">${qs.map(q=>{ const d=qFromYear(q), has=S.quarters[q]?.objectives?.length; return `<div class="casc-r"><div><b>${q.replace('-',' ')}</b><small class="sub">${d?`${d.objectives.length} objectives · ${d.objectives.reduce((a,o)=>a+o.krs.length,0)} key results`:''}${has?' · current plan set':''}</small></div><button class="btn sm ${has?'ghost':''}" onclick="document.getElementById('casc').remove();openOkrSug('${q}')">${has?'Rebuild':'Review'}</button></div>`; }).join('')}
      <div class="casc-r"><div><b>Each week</b><small class="sub">From this season’s goals.</small></div><span>🗓️</span></div>
      <div class="casc-r"><div><b>Each day</b><small class="sub">Top 3 suggestions follow the week, plus any ${y} deadline inside 3 weeks.</small></div><span>☀️</span></div></div></div>`; }


