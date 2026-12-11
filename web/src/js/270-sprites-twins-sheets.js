try { for (const r of 'CREL') if (PXW['frame_'+r]) document.documentElement.style.setProperty('--fr-'+r, `url(${PXW['frame_'+r].src})`); } catch(e){}
const PXW_IMG = {}; for (const k in PXW){ const im=new Image(); im.src=PXW[k].src; PXW_IMG[k]=im; }
const pxwReady = k => PXW_IMG[k] && PXW_IMG[k].complete && PXW_IMG[k].naturalWidth;
function pxwFrame(x, k, f, dx, dy, flip, scale){ const S2=PXW[k], im=PXW_IMG[k]; if (!S2 || !pxwReady(k)) return false; const s=scale||1, w=S2.w, h=S2.h;
  x.save(); if (flip){ x.translate(Math.round(dx+w*s), Math.round(dy)); x.scale(-1,1); x.drawImage(im, f*w, 0, w, h, 0, 0, w*s, h*s); } else x.drawImage(im, f*w, 0, w, h, Math.round(dx), Math.round(dy), w*s, h*s); x.restore(); return true; }
const pxwOn = () => { try { return pxOn() && !!PXW.me_walk; } catch(e){ return false; } };

/* ---- room: Tega walks between stations and does things ---- */
const RW = { x:180, tx:180, act:'idle', until:0, face:1, last:0, i:0 };
let RW_ST = [ {x:58, a:'me_stretch', t:3200}, {x:150, a:'me_look', t:3600}, {x:186, a:'me_work', t:6500}, {x:300, a:'me_look', t:3200}, {x:186, a:'me_work', t:5000} ];
function roomWalkTick(now){ const dt=Math.min(100, now-(RW.last||now)); RW.last=now;
  if (RW.act==='walk'){ const d=RW.tx-RW.x, step=0.032*dt; if (Math.abs(d)<=step){ RW.x=RW.tx; RW.act=RW.next; RW.t0=now; RW.until=now+RW.dur; } else { RW.x+=Math.sign(d)*step; RW.face=Math.sign(d); } }
  else if (now>RW.until){ if (RW.act!=='idle' && RW.act!=='rest'){ RW.act='rest'; RW.t0=now; RW.until=now+900+Math.random()*900; } else { const s=RW_ST[RW.i++%RW_ST.length]; RW.tx=s.x; RW.next=s.a; RW.dur=s.t; RW.act='walk'; RW.t0=now; } } }
function roomWalkDraw(c, now){ devFit(c, c.offsetWidth||360, c.offsetHeight||236); const x=c.getContext('2d'); x.setTransform(1,0,0,1,0,0); x.clearRect(0,0,c.width,c.height); const ku=c.width/360; x.setTransform(ku,0,0,ku,0,0); x.imageSmoothingEnabled=false;
  const k = RW.act==='walk' ? 'me_walk' : RW.act==='rest'||RW.act==='idle' ? 'me_side' : RW.act; const S2=PXW[k] || PXW.me_side; if (!S2) return;
  const fps = k==='me_walk'?110:k==='me_work'?140:170, f = S2.n>1 ? Math.floor((now-(RW.t0||0))/fps)%S2.n : 0;
  const flip = RW.face<0 && (k==='me_walk'||k==='me_side'), feet=214, sc=1.6;
  const kk=PXW[k]?k:'me_side', ff=PXW[k]?f:0, dx=RW.x-S2.w*sc/2, dy=feet-S2.h*sc;
  const o=roomWalkDraw.o ||= document.createElement('canvas'); o.width=S2.w; o.height=S2.h; const ox=o.getContext('2d'); x.imageSmoothingEnabled=false; ox.imageSmoothingEnabled=false; ox.clearRect(0,0,o.width,o.height); pxwFrame(ox, kk, ff, 0, 0, flip, 1);
  ox.globalCompositeOperation='source-in'; ox.fillStyle='rgba(180,255,220,.55)'; ox.fillRect(0,0,o.width,o.height); ox.globalCompositeOperation='source-over';
  for (const [a,b2] of [[1,0],[-1,0],[0,1],[0,-1]]) x.drawImage(o, dx+a, dy+b2, S2.w*sc, S2.h*sc);
  x.fillStyle='rgba(0,0,0,.35)'; x.fillRect(RW.x-16, feet-1.5, 32, 3);
  pxwFrame(x, kk, ff, dx, dy, flip, sc); }

/* ---- bosses: idle loop, hit reaction, defeat, plus damage you can see ---- */
const BS = {};
function bossSprite(which, B, hit){ const st = BS[which] ||= {}; const dead = B.hp<=0 && B.max>0 && (which!=='wyrm' || B.need>1);
  if (hit) st.hitAt = performance.now(); if (dead && !st.deadAt) st.deadAt = performance.now(); if (!dead) st.deadAt = 0;
  st.dmg = Math.max(0, Math.min(1, 1-(+B.pct||0))); st.dead = dead;
  return `<canvas class="boss-c" data-boss="${which}" width="160" height="120" role="img" aria-label="${({vault:'The Vault',warden:'The Iron Warden',wyrm:'The Tax Wyrm',golem:'The Molten Golem',algo:'The Algorithm',hermit:'The Hermit King',fog:'The Fog',stinger:'The Stinger',drake:'The Orange Drake'})[which]||which}, ${Math.round(st.dmg*100)}% damaged"></canvas>`; }
function bossRand(seed){ let s=seed; return ()=>{ s=(s*16807)%2147483647; return (s-1)/2147483646; }; }
function bossDraw(c, now){ const which=c.dataset.boss, st=BS[which]; if (!st) return; devFit(c, c.offsetWidth||160, (c.offsetWidth||160)*.75); const x=c.getContext('2d'); x.setTransform(1,0,0,1,0,0); x.clearRect(0,0,c.width,c.height); const kb=c.width/160; x.setTransform(kb,0,0,kb,0,0); x.imageSmoothingEnabled=false;
  const idle=which+'_idle', hit=which+'_hit', dead=which+'_dead';
  let k=idle, f=0, ox=0, oy=0; const S0=PXW[idle]; if (!S0) return;
  if (st.dead && PXW[dead]){ k=dead; f=Math.min(PXW[dead].n-1, Math.floor((now-st.deadAt)/140)); }
  else if (st.dead){ const t=Math.min(1,(now-st.deadAt)/1400); x.globalAlpha=1-t*.45; x.filter='grayscale(1) brightness(.7)'; oy=Math.round(t*10); }
  else if (st.hitAt && PXW[hit] && now-st.hitAt < PXW[hit].n*90 + 200){ k=hit; f=Math.min(PXW[hit].n-1, Math.floor((now-st.hitAt)/90)); ox=((f%2)?2:-2); }
  else if (PXW[idle].n>1){ f=Math.floor(now/150)%(PXW[idle].n*2-2); if (f>=PXW[idle].n) f=PXW[idle].n*2-2-f; oy=Math.round(Math.sin(now/600)); } else { oy=Math.round(Math.sin(now/500)*2); }
  const S2=PXW[k], dx=(160-S2.w)/2+ox, dy=120-S2.h-4+oy; pxwFrame(x, k, f, dx, dy, false, 1); x.globalAlpha=1; try { x.filter='none'; } catch(e){}
  if (st.dead) return;
  // visible damage: cracks grow with damage, then smoke, then sparks
  const d=st.dmg, R=bossRand(which==='vault'?7:which==='wyrm'?13:which.length*11), cx=80, cy=dy+S2.h*0.52, n=Math.floor(d*9);
  x.fillStyle='#120b0b';
  for (let i=0;i<n;i++){ let px=cx+(R()-.5)*S2.w*.55, py=cy+(R()-.5)*S2.h*.5; const len=4+Math.floor(R()*7); for (let j=0;j<len;j++){ x.fillRect(Math.round(px),Math.round(py),1,1); px+=R()<.5?1:-1; py+=R()<.6?1:0; if (j%3==0){ x.fillStyle='rgba(255,255,255,.5)'; x.fillRect(Math.round(px)+1,Math.round(py),1,1); x.fillStyle='#120b0b'; } } }
  if (d>.45){ for (let i=0;i<4;i++){ const t=((now/1600)+i*.25)%1, sx=cx-14+i*9+Math.sin(now/400+i)*2, sy=dy+10-t*24; x.fillStyle=`rgba(150,150,160,${.5*(1-t)})`; x.fillRect(Math.round(sx),Math.round(sy),3,3); } }
  if (d>.7 && Math.floor(now/120)%5===0){ x.fillStyle='#ffe14d'; for (let i=0;i<3;i++) x.fillRect(Math.round(cx+(R()-.5)*50), Math.round(cy+(R()-.5)*40), 1, 1); }
  if (st.hitAt && now-st.hitAt<160){ x.globalCompositeOperation='source-atop'; x.fillStyle='rgba(255,60,60,.35)'; x.fillRect(0,0,160,120); x.globalCompositeOperation='source-over'; } }

function pxwLoop(now){ requestAnimationFrame(pxwLoop); if (!pxOn()) return; if (now-(pxwLoop.t||0)<33) return; pxwLoop.t=now;
  const rc=document.querySelector('canvas.room-walk'); if (rc){ roomWalkTick(now); roomWalkDraw(rc, now); }
  for (const c of document.querySelectorAll('canvas.boss-c')) bossDraw(c, now); }
requestAnimationFrame(pxwLoop);

function baseSkin(){ let k=null; try{ k=localStorage.getItem('okrquest-skin'); }catch(e){} return k||(typeof S!=='undefined'&&S&&S.skin)||'crt'; }

/* ===================== twins (b179): the same to-do in two places stays in sync ===================== */
// A deadline, a weekly goal, today's Top 3, a quest and a quarterly key result that say the same thing are one item.
// Tick it anywhere and every twin ticks; untick it and they untick.
const twinWords=t=>[...krWords(t), ...((String(t||'').replace(/\([^)]*\)/g,' ').match(/\b[A-Z]{2,3}\b/g)||[]).map(x=>x.toLowerCase()))];
function twinItems(){ const L=[], add=(key,kind,text,get,set)=>{ const w=twinWords(text); if (w.length) L.push({key,kind,text,w:new Set(w),get,set}); };
  for (const o of (S.quarters?.[THIS_Q]?.objectives||[])) for (const k of o.krs||[]){ if (k.src || krDataKey(k) || !(+k.target>=1 && +k.target<=3)) continue;
    add('kr:'+k.id,'kr',k.text,()=>!!krHit(k),v=>{ k.current = v ? +k.target : (+k.target===1 ? 0 : Math.min(+k.current||0, +k.target-1)); }); }
  const wk=week(THIS_WEEK); for (const i of weekInits(THIS_WEEK)) if (!i.src) add('wk:'+i.id,'wk',i.text,()=>!!(week(THIS_WEEK).inits||{})[i.id],v=>{ ensureWeek(THIS_WEEK).inits[i.id]=v; });
  for (const x of (S.dl||[])) add('dl:'+x.id,'dl',x.text,()=>!!x.done,v=>{ x.done = v ? TODAY : ''; });
  for (const x of (S.quests||[])) add('qs:'+x.id,'qs',x.text,()=>!!x.done,v=>{ x.done = v ? TODAY : ''; });
  const d=S.days?.[TODAY]; if (d) (d.top3||[]).forEach((t,i)=>{ if ((t.text||'').trim()) add('t3:'+TODAY+':'+i,'t3',t.text,()=>!!ensureDay(TODAY).top3[i].done,v=>{ ensureDay(TODAY).top3[i].done=v; }); });
  return L; }
function twinMatch(a,b){ if (a.kind===b.kind && a.kind!=='t3') return false; if (a.kind==='kr'&&b.kind==='kr') return false;
  let n=0; for (const w of a.w) if (b.w.has(w)) n++; const m=Math.min(a.w.size,b.w.size);
  return (n>=2 && n>=Math.ceil(m*.6)) || (m===1 && n===1 && Math.max(a.w.size,b.w.size)<=2 && [...a.w][0].length>=6); }
function twinsOf(key){ const L=twinItems(), x=L.find(i=>i.key===key); return x ? L.filter(y=>y!==x && twinMatch(x,y)) : []; }
function twinSync(){ const L=twinItems(), prev=S.twinSeen, now={}; for (const x of L) now[x.key]=x.get();
  if (!prev){ for (const x of L) if (now[x.key]) for (const y of L) if (y!==x && !y.get() && twinMatch(x,y)) y.set(true); }
  else { const changed=L.filter(x=>(x.key in prev) && prev[x.key]!==now[x.key]), touched=new Set(changed.map(x=>x.key));
    for (const x of changed) for (const y of L){ if (y===x || touched.has(y.key) || !twinMatch(x,y)) continue; if (y.get()!==now[x.key]){ y.set(now[x.key]); touched.add(y.key); } } }
  S.twinSeen={}; for (const x of L) S.twinSeen[x.key]=x.get(); }

/* ===================== character sheets (b181): Goals and Stats ===================== */
const CS_COL={hustle:'#c6ff4d',modeling:'#ff3df2',grillz:'#ffe14d',content:'#4dd8ff',cad:'#7cf0c5',financial:'#39ff9f',personal:'#ff9ad5',relationships:'#b98cff',fitness:'#ff5a5a',learning:'#8fb8ff'};
const CS_AB={hustle:'HUSTLE',modeling:'MODEL',grillz:'DATUM',content:'CONTENT',cad:'CAD',financial:'MONEY',personal:'MIND',relationships:'SOCIAL',fitness:'BODY',learning:'LEARN'};
function csRadar(A){ const n=A.length; if (n<3) return ''; const cx=100, cy=100, r=74, pt=(i,k)=>{ const a=-Math.PI/2+i*2*Math.PI/n; return [cx+r*k*Math.cos(a), cy+r*k*Math.sin(a)]; };
  const ring=k=>`<polygon points="${A.map((_,i)=>pt(i,k).map(v=>v.toFixed(1)).join(',')).join(' ')}" fill="none" stroke="var(--line)" stroke-width="1"/>`;
  const axes=A.map((_,i)=>{ const [x,y]=pt(i,1); return `<line x1="${cx}" y1="${cy}" x2="${x.toFixed(1)}" y2="${y.toFixed(1)}" stroke="var(--line)" stroke-width="1"/>`; }).join('');
  const lab=A.map((a,i)=>{ const [x,y]=pt(i,1.2); return `<text x="${x.toFixed(1)}" y="${(y+3).toFixed(1)}" text-anchor="middle" class="cs-rl" fill="${a.c}">${a.n}</text>`; }).join('');
  const shape=A.map((a,i)=>pt(i,Math.max(.04,a.v/100)).map(v=>v.toFixed(1)).join(',')).join(' ');
  return `<svg viewBox="-14 -6 228 214" class="cs-radar" role="img" aria-label="${A.map(a=>a.n+' '+a.v).join(', ')}">${ring(.33)}${ring(.66)}${ring(1)}${axes}<polygon points="${shape}" fill="color-mix(in srgb,var(--accent) 22%,transparent)" stroke="var(--accent)" stroke-width="2" stroke-linejoin="round"/>${A.map((a,i)=>{ const [x,y]=pt(i,Math.max(.04,a.v/100)); return `<rect x="${(x-3).toFixed(1)}" y="${(y-3).toFixed(1)}" width="6" height="6" fill="${a.c}"/>`; }).join('')}${lab}</svg>`; }
function csHead(sub){ const xp=computeXP(), lvl=levelFor(xp), lo=xpForLevel(lvl), hi=lvl<MAXLVL?xpForLevel(lvl+1):xp, p=hi>lo?Math.round((xp-lo)/(hi-lo)*100):100;
  return `<div class="cs-head"><div class="cs-av">${pfpMini(stageOf(lvl))}</div><div class="cs-hi"><b>LV ${lvl} · ${esc(titleOf(lvl))}</b><div class="cs-bar"><i style="width:${p}%"></i></div><small>${xp.toLocaleString()} XP · ${Math.max(0,hi-xp).toLocaleString()} to Lv ${lvl+1}${sub?' · '+sub:''}</small></div></div>`; }
function csAttrs(A){ return `<div class="cs-attrs">${A.map(a=>{ const I=AREAS.some(x=>x.k===a.n)?areaInfo(a.n):null; return `<button class="cs-at" style="--c:${a.c}" onclick="${I?`areaOpen('${a.n}')`:(a.go||'')}"><span>${a.n}${I?`<em>LV ${I.lvl}</em>`:''}</span><i><u style="width:${a.v}%"></u></i><b class="num">${a.v}</b>${a.sub?`<small>${esc(a.sub)}${I?` · ${esc(I.rank)}`:''}</small>`:''}</button>`; }).join('')}</div>`; }
function csTiles(T){ return `<div class="cs-tiles">${T.map(([v,l,c])=>`<div style="--c:${c}"><b class="num">${v}</b><small>${l}</small></div>`).join('')}</div>`; }

// Goals: how far along each area's goals are, for the period on screen
function goalSheet(v){ try {
  let A=[], title='', sub='', tiles=[];
  if (v==='week'){ const w=curWeek, wk=week(w), L=weekInits(w), done=L.filter(i=>wk.inits[i.id]).length, by={};
    for (const i of L){ const t=i.track||'personal'; (by[t] ||= [0,0])[1]++; if (wk.inits[i.id]) by[t][0]++; }
    A=Object.entries(by).map(([t,[d,n]])=>({n:CS_AB[t]||t.toUpperCase(),c:CS_COL[t]||'var(--accent)',v:Math.round(d/n*100),sub:`${d}/${n}`}));
    const [a]=wRange(w), left=Math.max(0,daysBetween(TODAY,addDays(a,6))+ (w===THIS_WEEK?1:0));
    title=`WEEK ${w.slice(-2)}`; sub=`${done}/${L.length} goals${w===THIS_WEEK?` · ${left} day${left===1?'':'s'} left`:''}`;
    const dl=(S.dl||[]).filter(x=>!x.done&&x.d<=addDays(TODAY,7)).length; tiles=[[`${done}/${L.length}`,'goals',CS_COL.financial],[`${Math.round(dailyPct(w)*100)}%`,'daily tasks',CS_COL.content],[String(dl),'due in 7 days',dl?'#ff5a5a':CS_COL.grillz]];
  } else if (v==='quarter' || v==='year'){ const isQ=v==='quarter', key=isQ?curQ:curY, O=((isQ?S.quarters:S.years)[key]||{}).objectives||[]; if (!O.length) return '';
    const by={}; for (const o of O){ (by[o.track||'personal'] ||= []).push(objPct(o)); }
    A=Object.entries(by).map(([t,ps])=>({n:CS_AB[t]||t.toUpperCase(),c:CS_COL[t]||'var(--accent)',v:Math.round(ps.reduce((a,b)=>a+b,0)/ps.length*100)}));
    const krs=O.flatMap(o=>o.krs||[]), hit=krs.filter(krHit).length, [a,b]=isQ?qRange(key):yRange(key), pace=clamp(daysBetween(a,TODAY)/Math.max(1,daysBetween(a,b)),0,1), all=Math.round(O.reduce((s,o)=>s+objPct(o),0)/O.length*100);
    const behind=O.filter(o=>objPct(o)<1 && objPct(o)-pace<-.05).length;
    title=isQ?key.replace('-',' '):key; sub=`${all}% · ${Math.round(pace*100)}% of the time gone`;
    tiles=[[`${hit}/${krs.length}`,'key results hit',CS_COL.financial],[`${all}%`,'overall',CS_COL.content],[String(behind),'behind pace',behind?'#ff5a5a':CS_COL.grillz]];
  } else return '';
  A.sort((x,y)=>TRACKS.findIndex(t=>CS_AB[t.key]===x.n)-TRACKS.findIndex(t=>CS_AB[t.key]===y.n));
  return `<div class="card sec cs"><div class="cs-t"><span>&gt; ${title} SHEET</span><small>${esc(sub)}</small></div>${csHead('')}${A.length>=3?csRadar(A):''}${csAttrs(A)}${csTiles(tiles)}</div>`;
  } catch(e){ console.warn('goal sheet',e); return ''; } }

// Stats: what you actually did in the last 30 days, scored against a healthy pace
function statAttrs(){
  const b=TODAY, a=addDays(TODAY,-29), sv=k=>{ const x=srcVal(k,a,b); return x==null?0:x; }, pct=(x,t)=>Math.max(0,Math.min(100,Math.round(x/t*100)));
  const set=sv('setdays'), out=sv('outreach'), bh=sv('benchhrs'), posts=sv('posts'), gym=sv('gym'), ev=sv('events'), jr=sv('habit:journal'), bw=sv('budgetweeks'), ord=sv('orders'), gtrm=sv('guitar');
  const A=[
    (()=>{ const mine=mOutreachMine(), c2=mine?out:sv('castings'); return {n:'MODEL',c:CS_COL.modeling,v:Math.round((pct(set,4)+pct(c2,mine?8:4))/2),sub:`${set} set days · ${c2} ${mine?'outreach':'castings'}`,go:"go('model')"}; })(),
    {n:'DATUM',c:CS_COL.grillz,v:Math.round((pct(bh,16)*3+pct(ord,1))/4),sub:`${bh}h bench · ${ord} paid orders`,go:"go('datum')"},
    {n:'CONTENT',c:CS_COL.content,v:Math.round((pct(posts,8)*2+pct(gtrm,240))/3),sub:`${posts} posts · ${Math.round(gtrm)} guitar min`,go:"go('content')"},
    {n:'BODY',c:CS_COL.fitness,v:pct(gym,12),sub:`${gym} workouts`,go:"go('gym')"},
    {n:'MONEY',c:CS_COL.financial,v:pct(bw,4),sub:`${bw} of 4 weeks under budget`,go:"go('money')"},
    {n:'SOCIAL',c:CS_COL.relationships,v:pct(ev,4),sub:`${ev} hangouts`,go:"go('social')"},
    {n:'MIND',c:CS_COL.personal,v:Math.round((pct(jr,20)+pct(sv('habit:read'),20)+pct(sv('habit:morning'),20))/3),sub:`${jr} journal · ${sv('habit:read')} read · ${sv('habit:morning')} morning days`}];
  return A; }
function statSheet(){ try {
  const A=statAttrs();
  const st=streaks(), xw=weekXp(THIS_WEEK), q=(S.quests||[]).filter(x=>x.done&&x.done>=addDays(TODAY,-6)).length;
  const top=A.slice().sort((x,y)=>y.v-x.v)[0], low=A.slice().sort((x,y)=>x.v-y.v)[0];
  return `<div class="card sec cs"><div class="cs-t"><span>&gt; CHARACTER</span><small>last 30 days</small></div>${csHead('')}${csRadar(A)}${csAttrs(A)}
    <div class="cs-note">Strongest: <b style="color:${top.c}">${top.n}</b> · Weakest: <b style="color:${low.c}">${low.n}</b> — ${esc(low.sub)}</div>
    ${csTiles([[String(dailyStreak()),'day streak',CS_COL.grillz],[String(xw),'XP this week',CS_COL.financial],[String(q),'quests · 7d',CS_COL.content]])}
    <div class="cs-links"><button onclick="charGo('skills')">🌳 Skills · stats · titles${ptsFree()?`<i>${ptsFree()} pt${ptsFree()===1?'':'s'}</i>`:''}</button><button onclick="gSheetLive(trophiesBody)">🏆 Trophies</button><button onclick="questLogOpen()">📜 Quest log</button><button onclick="shopOpen()">💰 Shop</button><button onclick="stMode='settings';setTab='trophies';render()">🃏 Cards & loot</button></div></div>`;
  } catch(e){ console.warn('stat sheet',e); return ''; } }

/* ===================== goal rings (b182): week · quarter · year at a glance ===================== */
function goalRings(v){ try {
  const wk=week(THIS_WEEK), WL=weekInits(THIS_WEEK), wDone=WL.filter(i=>wk.inits[i.id]).length, wP=WL.length?wDone/WL.length:0;
  const QO=S.quarters?.[THIS_Q]?.objectives||[], qP=QO.length?QO.reduce((s,o)=>s+objPct(o),0)/QO.length:0;
  const YO=S.years?.[THIS_Y]?.objectives||[], yP=YO.length?YO.reduce((s,o)=>s+objPct(o),0)/YO.length:0;
  const [qs,qe]=qRange(THIS_Q), pace=clamp(daysBetween(qs,TODAY)/Math.max(1,daysBetween(qs,qe)),0,1), wLeft=Math.max(1,Math.ceil((daysBetween(TODAY,qe)+1)/7));
  const [ys,ye]=yRange(THIS_Y), ypace=clamp(daysBetween(ys,TODAY)/Math.max(1,daysBetween(ys,ye)),0,1);
  const C={w:'#39ff9f',q:'#4dd8ff',y:'#ffe14d'};
  const arc=(r,p,c,on)=>{ const L=2*Math.PI*r; return `<circle cx="80" cy="80" r="${r}" fill="none" stroke="${c}" stroke-opacity=".18" stroke-width="10"/><circle cx="80" cy="80" r="${r}" fill="none" stroke="${c}" stroke-width="${on?12:10}" stroke-linecap="butt" stroke-dasharray="${(L*clamp(p,0,1)).toFixed(1)} ${L.toFixed(1)}" transform="rotate(-90 80 80)"/>`; };
  const svg=`<svg viewBox="0 0 160 160" class="gr-svg" role="img" aria-label="Week ${Math.round(wP*100)}%, quarter ${Math.round(qP*100)}%, year ${Math.round(yP*100)}%">${arc(70,wP,C.w,v==='week')}${arc(55,qP,C.q,v==='quarter')}${arc(40,yP,C.y,v==='year'||v==='vision')}</svg>`;
  const yInc=(()=>{ const k=YO.flatMap(o=>o.krs||[]).find(k=>/income/i.test(k.text)); return k?`$${(+k.current/1000).toFixed(1)}k / $${(+k.target/1000).toFixed(0)}k`:''; })();
  const leg=[['WEEK',wP,C.w,`${wDone}/${WL.length}`,'week'],['QUARTER',qP,C.q,`⏳ ${Math.round(pace*100)}%`,'quarter'],['YEAR',yP,C.y,yInc,'year']].map(([t,p,c,s,k])=>`<button class="gr-l ${v===k?'on':''}" style="--c:${c}" onclick="go('${k}')"><small>${t}</small><b class="num">${Math.round(p*100)}%</b><span>${esc(s)}</span></button>`).join('');
  // key results behind / on pace this quarter
  const krs=QO.flatMap(o=>(o.krs||[]).map(k=>({k,o}))).filter(x=>+x.k.target>0);
  const gap=x=>krPct(x.k)-pace;
  const behind=krs.filter(x=>!krHit(x.k) && gap(x)<-.05).sort((a,b)=>gap(a)-gap(b)).slice(0,4);
  const onT=krs.filter(x=>krHit(x.k) || gap(x)>=-.05);
  const needTxt=x=>{ const t=+x.k.target, c=+x.k.current||0; if (t<=1) return 'not done yet'; const per=Math.ceil((t-c)/wLeft); return `need ${x.k.unit==='$'?'$'+per.toLocaleString():per} a week`; };
  const fmt=x=>x.k.unit==='$'?`$${Math.round(+x.k.current||0).toLocaleString()} / $${Math.round(+x.k.target).toLocaleString()}`:`${Math.round((+x.k.current||0)*10)/10} / ${x.k.target}`;
  const bh=behind.map(x=>`<button class="gr-b" onclick="go('quarter')"><span>${esc(x.k.text.replace(/\s*\([^)]*\)\s*$/,''))}</span><b class="num" style="color:${CS_COL[x.o.track]||'var(--accent)'}">${fmt(x)}</b><small>${needTxt(x)}</small></button>`).join('');
  return `<div class="card sec grg"><div class="gr-top">${svg}<div class="gr-leg">${leg}</div></div>
    ${v!=='week'?'':behind.length?`<div class="gr-box bad"><div class="gr-h">⚠️ FALLING BEHIND</div>${bh}</div>`:`<div class="gr-box"><div class="gr-h">✨ ALL ON PACE</div></div>`}
    ${v==='week'&&onT.length?`<div class="gr-box"><div class="gr-h">ON TRACK · ${onT.length}</div><div class="gr-on">${onT.slice(0,8).map(x=>esc(x.k.text.replace(/\s*\([^)]*\)\s*$/,''))).join(' · ')}${onT.length>8?` · +${onT.length-8} more`:''}</div></div>`:''}</div>`;
  } catch(e){ console.warn('goal rings',e); return ''; } }

/* ===================== b343: goals that fit your life ===================== */
/* Tega reads what you actually do and fixes goals that can't move or no longer mean anything — then says what it changed and why (Undo puts it back, and that rule leaves it alone):
   1. Someone else's job: with an agency, finding modeling work is theirs — outreach goals become what you control (castings you go to, tests, self-tapes). Still log outreach yourself? Nothing changes.
   2. Beaten early: a quarter goal hit with 40%+ of the quarter left moves up to where your pace ends.
   3. Out of reach: past half the quarter, a goal that needs 3× your pace comes down to a stretch of your real pace.
   4. Stuck at zero past half the quarter: flagged — you pick swap or keep. */
const OUT_RE=/\boutreach\b|reach(?:ing)? out to|\bpitch(?:es|ing)?\b|cold (?:email|dm)s?|\bdm \d+|contact \d+ (?:clients|brands)/i;
function mOutreachMine(){ if (!ME.ag) return true; const since=addDays(TODAY,-120); return (S.logs||[]).some(l=>l.kind==='outreach'&&l.d>=since); }
function castPace(){ const n=[1,2].map(i=>{ const [a,b]=qRange(qShift(THIS_Q,-i)); return fact('castings',a,b); }); return (n[0]+n[1])/2; }
function gsLog(x){ (S.goalFix ||= []).unshift({id:uid(), d:TODAY, ...x}); S.goalFix=S.goalFix.slice(0,40); }
const gsModelK = (o,k) => o && (o.track==='modeling' || /model/i.test(o.title||'')) ;
function goalSense(){ const own=mOutreachMine();
  for (const f of S.goalFix||[]) if ((f.rule==='down'||f.rule==='up') && !f.undone){ const k=gsFind(f.ref); if (k && f.was && f.was.target!=null) k.target=f.was.target; f.undone=TODAY; f.back=1; }
  if (!own){
    for (const i of S.weeklyTemplate||[]){ if ((i.gsKeep||{}).out) continue;
      if (!(i.src==='outreach' || (i.track==='modeling' && OUT_RE.test(i.text||'')))) continue;
      const was={text:i.text, src:i.src, target:i.target, tgt:i.tgt}, tail=String(i.text||'').split('·').slice(1).join('·').trim();
      i.text='Every casting & fitting '+ME.ag+' sends'+(tail?' · '+tail:''); i.src='castings'; i.tgt='due'; delete i.target;
      gsLog({ref:'w:'+i.id, rule:'out', was, now:i.text, why:`${ME.ag} finds the work. Your part is showing up — this counts the castings and fittings on your books each week.`}); }
    for (const [q,Q] of Object.entries(S.quarters||{})){ if (q<THIS_Q) continue;
      for (const o of Q.objectives||[]) for (const k of o.krs||[]){ if ((k.gsKeep||{}).out) continue;
        if (!(k.src==='outreach' || (gsModelK(o,k) && OUT_RE.test(k.text||'')))) continue;
        const was={text:k.text, src:k.src, target:k.target, current:k.current, autoN:k.autoN}, t=Math.max(3, Math.round(castPace()*1.15)), [a,b]=qRange(q);
        k.text='Castings attended'; delete k.src; k.target=t; k.current=fact('castings',a,b); k.autoN={castings:k.current};
        gsLog({ref:'k:'+q+':'+k.id, rule:'out', was, now:`Castings attended · ${t}`, why:`${ME.ag} does the outreach. ${t} is your recent pace (${Math.round(castPace()*10)/10} a quarter) plus a bit.`}); } }
    /* b364: also this week's added quests and the yearly modeling goals (they kept saying outreach) */
    for (const [w,W] of Object.entries(S.weeks||{})){ if (w<THIS_WEEK) continue;
      for (const i of W.extra||[]){ if ((i.gsKeep||{}).out) continue; if (!(i.src==='outreach' || ((i.track==='modeling'||/model/i.test(i.text||'')) && OUT_RE.test(i.text||'')))) continue;
        const was={text:i.text, src:i.src, target:i.target, tgt:i.tgt}; i.text='Every casting & fitting '+ME.ag+' sends'; i.src='castings'; i.tgt='due'; delete i.target;
        gsLog({ref:'x:'+w+':'+i.id, rule:'out', was, now:i.text, why:`${ME.ag} finds the work. Your part is showing up.`}); } }
    for (const [y,Y] of Object.entries(S.years||{})){ if (y<THIS_Q.slice(0,4)) continue;
      for (const o of Y.objectives||[]) for (const k of o.krs||[]){ if ((k.gsKeep||{}).out) continue; if (!(k.src==='outreach' || (gsModelK(o,k) && OUT_RE.test(k.text||'')))) continue;
        const was={text:k.text, src:k.src, target:k.target, current:k.current, autoN:k.autoN}, t=Math.max(10, Math.round(castPace()*4*1.15)), a=y+'-01-01', b=y+'-12-31';
        k.text='Castings attended'; delete k.src; k.target=t; k.current=fact('castings',a,b); k.autoN={castings:k.current};
        gsLog({ref:'y:'+y+':'+k.id, rule:'out', was, now:`Castings attended · ${t}`, why:`${ME.ag} does the outreach. ${t} castings this year is your pace plus a bit.`}); } }
    ttFitModel(); }
  const [qs,qe]=qRange(THIS_Q), el=clamp(daysBetween(qs,TODAY)/Math.max(1,daysBetween(qs,qe)),0,1);
  for (const o of S.quarters?.[THIS_Q]?.objectives||[]) for (const k of o.krs||[]){
    if (!(k.src||krDataKey(k)) || !(+k.target>0)) continue; const g=(k.gs ||= {}), keep=k.gsKeep||{}, cur=+k.current||0, T=+k.target, lab=String(k.text||'').replace(/\s*\([^)]*\)\s*$/,'');
    /* b347: pace rules removed — Tega never moves your targets. Goals it moved (up or down) go back to what you set, once. */
    if (el>=.5 && cur===0 && !keep.dead) g.dead=1; else delete g.dead; } }
function gsFind(ref){ const [t,a,b]=ref.split(':'); if (t==='w') return (S.weeklyTemplate||[]).find(i=>i.id===a); if (t==='x') return (S.weeks?.[a]?.extra||[]).find(i=>i.id===b)||null; const L=t==='y'?S.years?.[a]?.objectives:S.quarters?.[a]?.objectives; for (const o of L||[]) for (const k of o.krs||[]) if (k.id===b) return k; return null; }
function gsUndo(id){ const x=(S.goalFix||[]).find(f=>f.id===id), it=x&&gsFind(x.ref); if (!it) return;
  for (const [k,v] of Object.entries(x.was)) if (v===undefined) delete it[k]; else it[k]=v; (it.gsKeep ||= {})[x.rule]=1; x.undone=TODAY; commit({skipXp:true}); toast('↶'); }
function gsCard(){ const L=(S.goalFix||[]).filter(f=>!f.undone && daysBetween(f.d,TODAY)<=21);
  if (!L.length) return '';
  return `<div class="card sec gs-card">${L.map(f=>`<div class="gs-r"><span class="gs-ic">${f.rule==='up'?'⬆️':f.rule==='down'?'⬇️':'🔁'}</span><b>${esc(f.now)}</b>${f.rule==='out'&&f.was?.text?`<s>${esc(f.was.text)}</s>`:''}<button class="gs-x" onclick="gsUndo('${f.id}')" aria-label="Undo">↶</button></div>`).join('')}</div>`; }
/* talent trees follow the same rule: the Network branch becomes your Book — tests and self-tapes, not cold outreach (nodes you own stay yours) */
function ttFitModel(){ const M={reachout:['📸','Test Shoot',['tests',2],'cast'], portfolio:['🗂️','Portfolio',['tests',5],'cast'], slidein:['🎬','Self-Tape',['tapes',5],'cast'], agencylove:['🤝','Agency Love',['setDays',15],'job']};
  const L=[...(TTREES.MODEL?.nodes||[]), ...(TT_MORE.MODEL||[])]; for (const n of L){ const m=M[n.id]; if (!m) continue; n.ic=m[0]; n.n=m[1]; n.g=m[2]; if (n.fx) n.fx.c=m[3]; }
  if (TTREES.MODEL?.br?.[2]) TTREES.MODEL.br[2]=['Book','🗂️']; }
/* ===================== weekly goals: 7 repeating, one per area (b183) ===================== */
const WK7=[['modeling','Reach out to 2 clients · log every deposit','outreach',2],['grillz','2 bench sessions (Mon + Fri)','benchn',2],['content','Post Tue + Fri','posts',2],['financial','Money check-in · log expenses',null,0],['fitness','Gym ×3','gym',3],['personal','Journal 5× · 1 hangout','habit:journal',5]];
function wk7Migrate(){ if (S.wk7V) return; S.wk7V=1;
  S.weeklyTemplate=WK7.map(([track,text,src,target])=>{ const i={id:uid(),track,text,srcTried:1}; if (src){ i.src=src; i.target=target; } return i; });
  const wk=ensureWeek(THIS_WEEK); const gen=(wk.extra||[]).filter(x=>x.gen); if (gen.length){ wk.extraOld=(wk.extraOld||[]).concat(gen); wk.extra=wk.extra.filter(x=>!x.gen); } wk.movesAt=wk.movesAt||TODAY; }

/* ===================== Plan the week with Tega (b183) ===================== */
let tpBusy=false;
function TP_(){ const P=(S.tplan ||= {}); if (P.w!==THIS_WEEK){ P.w=THIS_WEEK; P.msgs=[]; P.sug=[]; } return P; }
function tegaPlanOpen(){ gSheet(tegaPlanHTML()); document.querySelector('#g-sheet .g-sheet')?.classList.add('co-sheet','tp-sheet'); setTimeout(()=>{ const l=document.getElementById('tp-list'); if(l) l.scrollTop=l.scrollHeight; },30); }
function tegaPlanHTML(){ const P=TP_(), wk=week(THIS_WEEK), L=weekInits(THIS_WEEK);
  const chips=['What should this week be about?','I’m traveling for work','Make it lighter','Push Datum harder','What am I behind on?'];
  const goals=`<div class="tp-cur">${L.map(i=>`<span class="${wk.inits[i.id]?'on':''}">${tIcon(i.track)} ${esc(i.text)}</span>`).join('')}</div>`;
  const sug=(P.sug||[]).map((g,j)=>`<div class="tp-s"><span>${tIcon(g.track)}</span><b>${esc(g.text)}</b><button class="btn sm" onclick="tpAdd(${j},0)">Add</button><button class="btn ghost sm" onclick="tpAdd(${j},1)">Every week</button></div>`).join('');
  return `<div class="tp-hd">${pfpMini(stageOf(levelFor(computeXP())))}<div><h2 class="g-sh-t" style="margin:0">Plan with Tega</h2><small class="sub">Week ${THIS_WEEK.slice(-2)}</small></div></div>
  ${goals}
  <div class="co-list" id="tp-list">${(P.msgs||[]).map(m=>`<div class="co-m ${m.r}">${esc(m.t).replace(/\n/g,'<br>')}</div>`).join('')}${tpBusy?'<div class="co-m a co-typing"><i></i><i></i><i></i></div>':''}${!(P.msgs||[]).length&&!tpBusy?`<div class="co-sugg">${chips.map(c=>`<button onclick="tpSend(${JSON.stringify(c).replace(/"/g,'&quot;')})">${c}</button>`).join('')}</div>`:''}${sug?`<div class="tp-sug">${sug}</div>`:''}</div>
  <form class="co-f" onsubmit="event.preventDefault();tpSend(document.getElementById('tp-in').value)"><input id="tp-in" class="inp" placeholder="Talk it through…" autocomplete="off" enterkeyhint="send"><button class="btn" aria-label="Send">↑</button></form>`; }
function tpAdd(j, every){ const P=TP_(), g=(P.sug||[])[j]; if(!g) return; const it={id:uid(), track:g.track, text:g.text, srcTried:1}; if (g.src && ksrc(g.src)){ it.src=g.src; it.target=Math.max(1,+g.target||1); }
  if (every){ const T=S.weeklyTemplate||(S.weeklyTemplate=[]), k=T.findIndex(x=>x.track===g.track); if (k>=0) T[k]=it; else T.push(it); toast('Added to every week'); }
  else { ensureWeek(THIS_WEEK).extra.push(it); toast('Added to this week'); }
  P.sug.splice(j,1); commit({skipXp:true}); tegaPlanOpen(); }
async function tpSend(t){ t=String(t||'').trim(); if(!t||tpBusy) return; const P=TP_(); P.msgs.push({r:'u',t}); tpBusy=true; tegaPlanOpen();
  if (!sampleLib){ P.msgs.push({r:'a',t:'I can’t think right now — no connection. Try again in a bit.'}); tpBusy=false; commit({skipXp:true}); tegaPlanOpen(); return; }
  const wk=week(THIS_WEEK), cur=weekInits(THIS_WEEK).map(i=>`- [${wk.inits[i.id]?'x':' '}] (${i.track}) ${i.text}${i.src?` [counts ${i.src}, target ${i.target}]`:''}`).join('\n');
  const srcs=ksrcAll().map(x=>`${x[1]}=${x[2]}`).join('; ');
  const hist=P.msgs.slice(-10).map(m=>(m.r==='u'?'Him: ':'Me: ')+m.t).join('\n');
  const prompt=`You are Tega's mini-me: the little pixel version of him who lives inside his app, Tega.exe. You talk like him to him — casual, quick, hype but honest, a little funny. Short: 2–5 sentences. Never mention AI, models or companies; you're just mini Tega.\n\nYour job right now: brainstorm THIS WEEK's goals with him. He keeps 7 weekly goals, one per area (tracks: modeling, grillz=Datum, content, cad, financial, fitness, personal, relationships, learning). Goals must be concrete, countable and doable in a week.\n\nHis life right now:\n${coachData()}\n\nThis week's goals (${THIS_WEEK}):\n${cur}\n\nThings the app can count automatically (use the key as "src" when a goal fits one): ${srcs}\n\nChat so far:\n${hist}\n\nReply as JSON: {"reply": "what you say", "goals": [{"track": "...", "text": "short goal, max 40 chars", "src": "optional key from the list", "target": number}]}. Include 0–4 goals only when you're suggesting new or changed ones.`;
  try { const r=await sampleLib.json(prompt); const o=r&&(r.reply?r:r.value||r.data||r.result)||{};
    P.msgs.push({r:'a',t:String(o.reply||'Here’s what I’d do.').slice(0,700)});
    if (Array.isArray(o.goals)) P.sug=o.goals.slice(0,4).filter(g=>g&&g.text).map(g=>({track:TRACKS.some(x=>x.key===g.track)?g.track:'personal', text:String(g.text).slice(0,60), src:g.src&&ksrc(g.src)?g.src:null, target:+g.target||1})); }
  catch(e){ P.msgs.push({r:'a',t:'Lost my train of thought. Say that again?'}); }
  P.msgs=P.msgs.slice(-30); tpBusy=false; commit({skipXp:true}); if (document.getElementById('tp-list')) tegaPlanOpen(); }

/* ===================== HQ (b183): replaces the room — a pixel block with a building per area ===================== */
const HQB=[
  {k:'modeling',n:'Studio',a:'MODEL',c:'#ff3df2',go:"go('model')",feed:'Days on set',life:()=>srcVal('setdays','2000-01-01',TODAY)||0,steps:[1,10,25,50,100]},
  {k:'grillz',n:'Forge',a:'DATUM',c:'#ffe14d',go:"go('datum')",feed:'Bench hours',life:()=>srcVal('benchhrs','2000-01-01',TODAY)||0,steps:[1,10,30,60,120]},
  {k:'content',n:'Tower',a:'CONTENT',c:'#4dd8ff',go:"go('content')",feed:'Posts',life:()=>srcVal('posts','2000-01-01',TODAY)||0,steps:[1,10,30,60,120]},
  {k:'fitness',n:'Gym',a:'BODY',c:'#ff5a5a',go:"go('gym')",feed:'Workouts',life:()=>srcVal('gym','2000-01-01',TODAY)||0,steps:[1,10,30,60,120]},
  {k:'financial',n:'Bank',a:'MONEY',c:'#39ff9f',go:"go('money')",feed:'Checks received',life:()=>srcVal('checks','2000-01-01',TODAY)||0,steps:[1,5,15,30,60]},
  {k:'relationships',n:'Plaza',a:'SOCIAL',c:'#b98cff',go:"go('social')",feed:'Hangouts',life:()=>srcVal('events','2000-01-01',TODAY)||0,steps:[1,5,15,30,60]},
  {k:'personal',n:'Library',a:'MIND',c:'#ff9ad5',go:"go('today')",feed:'Journal days',life:()=>srcVal('habit:journal','2000-01-01',TODAY)||0,steps:[1,10,30,60,120]}];
function hqData(){ let A=[]; try { A=statAttrs(); } catch(e){} const act=Object.fromEntries(A.map(a=>[a.n,a]));
  return HQB.map((b,i)=>{ const life=Math.round(b.life()*10)/10, AI=areaInfo(b.a), lvl=AI?AI.lvl:0, next=b.steps[lvl]; const at=act[b.a]||{v:0,sub:''};
    const span=AI&&AI.toNext>0?(AREA_STEPS[lvl]-(AREA_STEPS[lvl-1]||0)):1, prog=AI&&AI.toNext>0?1-AI.toNext/span:1;
    return {...b,i,x:29+i*50,life,lvl,next,act:at.v,sub:at.sub,on:AI?AI.on:0,tot:AI?AI.tot:1,prog}; }); }
function hqBuildingSvg(b, night){ const w=46, x0=b.x-23, base=196, h=b.lvl? 56+b.lvl*18 : 30, y=base-h, ol='#0d0d12';
  if (!b.lvl) return `<g class="hq-b" onclick="hqTap(${b.i})" role="button" aria-label="${b.n}, not built yet"><rect x="${x0+3}" y="${y}" width="${w-6}" height="${h}" fill="none" stroke="${b.c}" stroke-width="2" stroke-dasharray="4 3" opacity=".7"/><path d="M${x0+3} ${base} L${x0+w-3} ${y} M${x0+3} ${y} L${x0+w-3} ${base}" stroke="${b.c}" stroke-width="1" opacity=".4"/><rect x="${x0+12}" y="${base-10}" width="22" height="8" fill="#ffb020" stroke="${ol}" stroke-width="1.5"/></g>`;
  const rows=Math.max(1,Math.floor((h-24)/14)), tot=rows*2, lit=Math.round(b.act/100*tot);
  let win=''; for (let r=0;r<rows;r++) for (let c=0;c<2;c++){ const n=r*2+c, on=n<lit; win+=`<rect x="${x0+9+c*18}" y="${y+12+r*14}" width="10" height="8" fill="${on?(night?'#ffe08a':'#fff6c8'):(night?'#1a1830':'#2b3350')}" stroke="${ol}" stroke-width="1"/>`; }
  const roof = {Studio:`<rect x="${b.x-3}" y="${y-12}" width="6" height="12" fill="${ol}"/><path d="M${b.x} ${y-12} L${b.x-14} ${y-30} L${b.x+14} ${y-30}z" fill="${b.c}" opacity="${night?.35:.18}"/>`,
    Forge:`<rect x="${x0+30}" y="${y-16}" width="9" height="16" fill="#5a4a3a" stroke="${ol}" stroke-width="1.5"/>${b.act>0?`<g class="hq-smoke"><rect x="${x0+31}" y="${y-24}" width="5" height="5" fill="#9aa"/><rect x="${x0+34}" y="${y-32}" width="4" height="4" fill="#9aa" opacity=".6"/></g>`:''}`,
    Tower:`<rect x="${b.x-1.5}" y="${y-26}" width="3" height="26" fill="${ol}"/><rect class="hq-blink" x="${b.x-3}" y="${y-30}" width="6" height="5" fill="${b.c}"/>`,
    Gym:`<g transform="translate(${b.x-14} ${y-10})"><rect x="0" y="2" width="5" height="9" fill="${b.c}" stroke="${ol}"/><rect x="5" y="5" width="18" height="3" fill="${ol}"/><rect x="23" y="2" width="5" height="9" fill="${b.c}" stroke="${ol}"/></g>`,
    Bank:`<path d="M${x0-1} ${y} L${b.x} ${y-14} L${x0+w+1} ${y}z" fill="${b.c}" stroke="${ol}" stroke-width="2"/>`,
    Plaza:`<g>${[0,1,2,3,4].map(k=>`<rect x="${x0+k*9.2}" y="${y-6}" width="9.2" height="8" fill="${k%2?'#fff':b.c}" stroke="${ol}" stroke-width="1"/>`).join('')}</g>`,
    Library:`<path d="M${x0+6} ${y} A17 15 0 0 1 ${x0+w-6} ${y}z" fill="${b.c}" stroke="${ol}" stroke-width="2"/>`}[b.n]||'';
  const flag = b.lvl>=3 ? `<rect x="${x0+4}" y="${y-18}" width="2" height="18" fill="${ol}"/><path class="hq-flag" d="M${x0+6} ${y-18} h10 l-3 4 l3 4 h-10z" fill="${b.c}"/>` : '';
  return `<g class="hq-b" onclick="hqTap(${b.i})" role="button" aria-label="${b.n}, level ${b.lvl}">${roof}${flag}<rect x="${x0}" y="${y}" width="${w}" height="${h}" fill="color-mix(in srgb, ${b.c} 22%, #14121f)" stroke="${ol}" stroke-width="2"/><rect x="${x0}" y="${y}" width="${w}" height="5" fill="${b.c}"/>${win}<rect x="${b.x-6}" y="${base-14}" width="12" height="14" fill="${ol}"/><rect x="${b.x-4}" y="${base-12}" width="8" height="12" fill="${b.c}" opacity=".55"/><text x="${b.x}" y="${base+9}" text-anchor="middle" class="hq-lv" fill="${b.c}">${b.lvl}</text></g>`; }
function hqScene(D){ const hr=new Date().getHours(), night=hr<6||hr>=19, dusk=hr>=17&&hr<19;
  const sky=night?['#0b0a1e','#1d1840']:dusk?['#3a2350','#ff8a5c']:['#2a5d9e','#8fd0ff'];
  const stars=night?[...Array(18)].map((_,i)=>`<rect x="${(i*53)%356}" y="${(i*29)%90+4}" width="2" height="2" fill="#fff" opacity="${.3+(i%3)*.25}"/>`).join(''):'';
  const orb=night?`<circle cx="310" cy="30" r="11" fill="#f4f1d8"/><circle cx="315" cy="27" r="10" fill="${sky[0]}"/>`:`<circle cx="310" cy="32" r="13" fill="#ffe08a"/>`;
  return `<svg viewBox="0 0 360 236" class="hq-svg" role="img" aria-label="Your HQ"><defs><linearGradient id="hqsky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${sky[0]}"/><stop offset="1" stop-color="${sky[1]}"/></linearGradient></defs>
    <rect width="360" height="236" fill="url(#hqsky)"/>${stars}${orb}<g class="hq-cloud"><rect x="40" y="40" width="34" height="8" fill="#fff" opacity="${night?.08:.5}"/><rect x="48" y="34" width="18" height="8" fill="#fff" opacity="${night?.08:.5}"/></g>
    <rect x="0" y="150" width="360" height="46" fill="${night?'#120f24':'#3b4a6b'}" opacity=".5"/>
    ${D.map(b=>hqBuildingSvg(b,night)).join('')}
    <rect x="0" y="196" width="360" height="40" fill="${night?'#16141f':'#3a3a44'}"/><rect x="0" y="196" width="360" height="3" fill="#0d0d12"/>${[...Array(9)].map((_,i)=>`<rect x="${i*42+8}" y="224" width="20" height="3" fill="#ffe08a" opacity=".5"/>`).join('')}</svg>`; }
function hqLive(){ const D=hqData(); hqStatic(D);
  return `<div class="hq-live"><canvas class="hq-iso" width="${ISO.W}" height="${ISO.H}" role="img" aria-label="Your HQ. Tap a building." onclick="hqHit(event,this)"></canvas></div>`; }
function hqTap(i){ const b=hqData()[i]; if(!b) return; areaOpen(b.a); }
function vHQ(){
  const V=(()=>{ try { return vault(); } catch(e){ return {}; } })(), Wy=(()=>{ try { return wyrm(); } catch(e){ return {}; } })(), se=season();
  const W=(()=>{ try { return world(); } catch(e){ return null; } })(), ws=W?wmStats(W):null, lm=(()=>{ try { return landmarks(); } catch(e){ return {done:[],todo:[]}; } })(), an=(()=>{ try { return annToday().length; } catch(e){ return 0; } })();
  const bossSub=(()=>{ let Wd={}; try { Wd=aBoss(); } catch(e){} const n=(V.max&&V.hp>0?1:0)+(Wy.max&&Wy.need>1&&Wy.hp>0?1:0)+(Wd.max&&!Wd.dead?1:0); return n?`${n} awake`:'none awake'; })();
  const Dd=hqData(), CY=hqCity(Dd), nx=CY.next, base=HQ_ERA[CY.era][0], pctE=nx?Math.round((CY.sum-base)/(nx[0]-base)*100):100;
  return `<div class="card sec hq-card"><div class="row between" style="padding:0 2px 6px;gap:8px"><span class="tag">HQ · Year ${CY.year} of 5</span><span class="sub" style="font-size:11.5px">${CY.eraName}${nx?` → ${nx[1]} at ${nx[0]} levels`:' · max'}</span></div>
    <div class="hq-era"><i><u style="width:${pctE}%"></u></i><span class="num">${CY.sum}/35</span></div>${hqLive()}</div>
  <div class="card sec hq-more" style="padding-top:6px;padding-bottom:6px">
        ${W?lazyFold('hq_world','✈️ World',`${ws.cities} cities · ${ws.countries} countries`,()=>wmCard(W)+wmPassport(W)):''}

    ${lazyFold('hq_dates','📅 Dates he’s keeping',an?`${an} today`:'next up',()=>annCard())}
    ${lazyFold('hq_map','🗺️ Landmarks',`${lm.done.length} of ${lm.done.length+lm.todo.length}`,()=>{ const h=vJourney(); const t=document.createElement('template'); t.innerHTML=h; const c=[...t.content.children].find(e=>/The map/.test(e.querySelector('h2')?.textContent||'')); return c?c.outerHTML:''; })}
  </div>`; }
const hShort=h=>String(h.name||'').split(/[\s\/·]+/)[0];
