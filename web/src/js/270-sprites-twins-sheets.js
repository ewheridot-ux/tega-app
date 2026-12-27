try { for (const r of 'CREL') if (PXW['frame_'+r]) document.documentElement.style.setProperty('--fr-'+r, `url(${PXW['frame_'+r].src})`); } catch(e){}
const PXW_IMG = {}; for (const k in PXW){ const im=new Image(); im.src=PXW[k].src; PXW_IMG[k]=im; }
const pxwReady = k => PXW_IMG[k] && PXW_IMG[k].complete && PXW_IMG[k].naturalWidth;
function pxwFrame(x, k, f, dx, dy, flip, scale){ const S2=PXW[k], im=PXW_IMG[k]; if (!S2 || !pxwReady(k)) return false; const s=scale||1, w=S2.w, h=S2.h;
  x.save(); if (flip){ x.translate(Math.round(dx+w*s), Math.round(dy)); x.scale(-1,1); x.drawImage(im, f*w, 0, w, h, 0, 0, w*s, h*s); } else x.drawImage(im, f*w, 0, w, h, Math.round(dx), Math.round(dy), w*s, h*s); x.restore(); return true; }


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
// A deadline, a weekly goal, today's Top 3, a quest and a seasonly key result that say the same thing are one item.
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

function twinSync(){ const L=twinItems(), prev=S.twinSeen, now={}; for (const x of L) now[x.key]=x.get();
  if (!prev){ for (const x of L) if (now[x.key]) for (const y of L) if (y!==x && !y.get() && twinMatch(x,y)) y.set(true); }
  else { const changed=L.filter(x=>(x.key in prev) && prev[x.key]!==now[x.key]), touched=new Set(changed.map(x=>x.key));
    for (const x of changed) for (const y of L){ if (y===x || touched.has(y.key) || !twinMatch(x,y)) continue; if (y.get()!==now[x.key]){ y.set(now[x.key]); touched.add(y.key); } } }
  S.twinSeen={}; for (const x of L) S.twinSeen[x.key]=x.get(); }

/* ===================== character sheets (b181): Goals and Stats ===================== */
const CS_COL={hustle:'#c6ff4d',modeling:'#ff3df2',grillz:'#ffe14d',content:'#4dd8ff',cad:'#7cf0c5',financial:'#39ff9f',personal:'#ff9ad5',relationships:'#b98cff',fitness:'#ff5a5a',learning:'#8fb8ff'};

function csRadar(A){ const n=A.length; if (n<3) return ''; const cx=100, cy=100, r=74, pt=(i,k)=>{ const a=-Math.PI/2+i*2*Math.PI/n; return [cx+r*k*Math.cos(a), cy+r*k*Math.sin(a)]; };
  const ring=k=>`<polygon points="${A.map((_,i)=>pt(i,k).map(v=>v.toFixed(1)).join(',')).join(' ')}" fill="none" stroke="var(--line)" stroke-width="1"/>`;
  const axes=A.map((_,i)=>{ const [x,y]=pt(i,1); return `<line x1="${cx}" y1="${cy}" x2="${x.toFixed(1)}" y2="${y.toFixed(1)}" stroke="var(--line)" stroke-width="1"/>`; }).join('');
  const lab=A.map((a,i)=>{ const [x,y]=pt(i,1.2); return `<text x="${x.toFixed(1)}" y="${(y+3).toFixed(1)}" text-anchor="middle" class="cs-rl" fill="${a.c}">${a.n}</text>`; }).join('');
  const shape=A.map((a,i)=>pt(i,Math.max(.04,a.v/100)).map(v=>v.toFixed(1)).join(',')).join(' ');
  return `<svg viewBox="-14 -6 228 214" class="cs-radar" role="img" aria-label="${A.map(a=>a.n+' '+a.v).join(', ')}">${ring(.33)}${ring(.66)}${ring(1)}${axes}<polygon points="${shape}" fill="color-mix(in srgb,var(--accent) 22%,transparent)" stroke="var(--accent)" stroke-width="2" stroke-linejoin="round"/>${A.map((a,i)=>{ const [x,y]=pt(i,Math.max(.04,a.v/100)); return `<rect x="${(x-3).toFixed(1)}" y="${(y-3).toFixed(1)}" width="6" height="6" fill="${a.c}"/>`; }).join('')}${lab}</svg>`; }

// Goals: how far along each area's goals are, for the period on screen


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


/* ===================== goal rings (b182): week · quarter · year at a glance ===================== */


/* ===================== b343: goals that fit your life ===================== */
/* Tega reads what you actually do and fixes goals that can't move or no longer mean anything — then says what it changed and why (Undo puts it back, and that rule leaves it alone):
   1. Someone else's job: with an agency, finding modeling work is theirs — outreach goals become what you control (castings you go to, tests, self-tapes). Still log outreach yourself? Nothing changes.
   2. Beaten early: a season goal hit with 40%+ of the season left moves up to where your pace ends.
   3. Out of reach: past half the season, a goal that needs 3× your pace comes down to a stretch of your real pace.
   4. Stuck at zero past half the season: flagged — you pick swap or keep. */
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
        gsLog({ref:'k:'+q+':'+k.id, rule:'out', was, now:`Castings attended · ${t}`, why:`${ME.ag} does the outreach. ${t} is your recent pace (${Math.round(castPace()*10)/10} a season) plus a bit.`}); } }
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
  S.weeklyTemplate=(S.fresh?WK7.filter(([t])=>['financial','fitness','personal'].includes(t)):WK7).map(([track,text,src,target])=>{ const i={id:uid(),track,text,srcTried:1}; if (src){ i.src=src; i.target=target; } return i; });
  const wk=ensureWeek(THIS_WEEK); const gen=(wk.extra||[]).filter(x=>x.gen); if (gen.length){ wk.extraOld=(wk.extraOld||[]).concat(gen); wk.extra=wk.extra.filter(x=>!x.gen); } wk.movesAt=wk.movesAt||TODAY; }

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


function hqLive(){ const D=hqData(); hqStatic(D);
  return `<div class="hq-live"><canvas class="hq-iso" width="${ISO.W}" height="${ISO.H}" role="img" aria-label="Your HQ. Tap a building." onclick="hqHit(event,this)"></canvas></div>`; }
function hqTap(i){ const b=hqData()[i]; if(!b) return; areaOpen(b.a); }

const hShort=h=>String(h.name||'').split(/[\s\/·]+/)[0];
