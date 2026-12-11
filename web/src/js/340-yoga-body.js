/* ===================== b230: night yoga · body weight trend · weekly sets per muscle · ARISE weekly dungeon ===================== */
// --- poses: [id, name, seconds, both sides?, cue, emoji, areas]
const YOGA=[
 ['child','Child’s Pose',60,0,'Knees wide, arms long, forehead down. Let your breath push your back wide.','🧎','back shoulders hips'],
 ['catcow','Cat-Cow',45,0,'Inhale drop the belly and look up, exhale round and tuck. Slow.','🐈','back abs'],
 ['thread','Thread the Needle',40,1,'From all fours, slide one arm under, shoulder and cheek to the floor.','🧵','shoulders back'],
 ['dog','Downward Dog',45,0,'Hips high, pedal your heels, let your head hang.','🐕','hamstrings calves shoulders'],
 ['lowlunge','Low Lunge',40,1,'Back knee down, sink the hips forward, arms up if it feels good.','🧎‍♂️','quads hips'],
 ['halfsplit','Half Split',40,1,'From the lunge, shift back and straighten the front leg, fold over it.','🦵','hamstrings'],
 ['pigeon','Pigeon',60,1,'Front shin across, back leg long, fold down and breathe into the hip.','🕊️','glutes hips'],
 ['fold','Seated Forward Fold',60,0,'Legs long, hinge from the hips, let your back round at the end.','🙇','hamstrings back'],
 ['butterfly','Butterfly',45,0,'Soles together, knees heavy, fold forward gently.','🦋','hips'],
 ['sphinx','Sphinx',45,0,'On your belly, forearms down, chest open, shoulders away from ears.','🦁','abs back chest'],
 ['chestopen','Prone Chest Opener',40,1,'On your belly, one arm out to the side, roll onto that shoulder.','🫁','chest shoulders'],
 ['twist','Supine Twist',45,1,'On your back, knee across, opposite arm out, look away.','🌀','back glutes'],
 ['babyhappy','Happy Baby',45,0,'On your back, grab your feet, knees toward armpits, rock side to side.','👶','hips back'],
 ['figure4','Figure-4',45,1,'On your back, ankle over knee, pull the leg in.','4️⃣','glutes'],
 ['legsup','Legs Up the Wall',90,0,'Legs up a wall or the headboard, arms out, eyes closed.','🧱','calves hamstrings'],
 ['savasana','Savasana',90,0,'Flat on your back, palms up. Breathe in 4, out 6. Nothing to do.','🌙','all'],
 ['puppy','Puppy Pose',45,0,'From all fours, walk your hands forward and melt your chest down, hips stay over knees.','🐶','shoulders back'],
 ['eagle','Eagle Arms',30,1,'Cross one elbow under the other, wrap the forearms, lift the elbows and breathe into your upper back.','🦅','shoulders back'],
 ['cowface','Cow Face Arms',30,1,'One hand reaches down your back from above, the other up from below. Grab a shirt if they don’t meet.','🐄','shoulders'],
 ['neckside','Side Neck Stretch',30,1,'Sit tall, drop one ear toward your shoulder, let that hand rest on your head. Opposite shoulder heavy.','🙆','shoulders'],
 ['doorway','Wall Chest Stretch',30,1,'Forearm on a wall or doorframe at shoulder height, turn your body away until the chest opens.','🚪','chest shoulders'],
 ['gate','Gate Pose',30,1,'Kneel, extend one leg out to the side, reach the opposite arm over your head toward it.','⛩️','abs back'],
 ['lizard','Lizard',40,1,'From a lunge, front foot to the outside of your hand, lower onto forearms if you can.','🦎','hips'],
 ['frog','Frog',45,0,'On all fours, slide the knees wide with ankles in line with knees, sink the hips back slowly.','🐸','hips'],
 ['squat','Yogi Squat',45,0,'Feet wider than hips, toes out, sink low, elbows press the knees open, chest tall.','🧘','hips glutes'],
 ['quadside','Side-Lying Quad Stretch',40,1,'Lie on your side, grab the top ankle, knees together, push the hip forward.','🦵','quads'],
 ['pyramid','Pyramid',40,1,'Short stance, both legs straight, square the hips and fold over the front leg.','🔺','hamstrings'],
 ['widefold','Wide-Leg Forward Fold',45,0,'Feet wide and parallel, hinge at the hips, hands to the floor or a block.','🔻','hamstrings hips'],
 ['cobra','Cobra',30,0,'On your belly, hands under shoulders, press up gently, hips stay down, shoulders away from ears.','🐍','abs chest'],
 ['bridge','Bridge',40,0,'On your back, feet flat, lift the hips and roll the shoulders under. Squeeze glutes, open the front.','🌉','hips chest'],
 ['banana','Bananasana',45,1,'On your back, walk feet and hands to one side so your body makes a banana curve. Breathe into the long side.','🍌','abs back'],
 ['reclinedhs','Reclined Hamstring Stretch',45,1,'On your back, strap or towel around one foot, straighten that leg up toward the ceiling.','🪢','hamstrings'],
 ['saddle','Half Saddle',45,1,'Sit with one leg bent back beside your hip, lean back onto hands or elbows. Stop before the knee complains.','🐎','quads'],
 ['calfwall','Wall Calf Stretch',30,1,'Hands on a wall, one leg back, heel down, back knee straight. Lean in.','🧱','calves'],
 ['recbutterfly','Reclined Butterfly',60,0,'On your back, soles together, knees fall open, arms wide. Let gravity do it.','🦋','hips chest'],
 ['sidebend','Standing Side Bend',30,1,'Stand tall, arms up, grab one wrist and lean that way. Ribs lift, hips stay still.','🌙','abs back'],
 ['wrist','Wrist & Forearm Stretch',30,0,'Arm straight, palm up, pull the fingers back. Then palm down. Half the time each.','✋','arms'],
 ['seatedtwist','Seated Twist',40,1,'','🌀','back'],['kneehug','Knees to Chest',45,0,'','🤗','back hips'],['skandasana','Side Lunge',40,1,'','🦵','hips hamstrings'],['headtoknee','Head-to-Knee Fold',45,1,'','🙇','hamstrings back'],
 ['crescent','Crescent Lunge',30,1,'','🌙','quads hips'],['seatedside','Seated Side Bend',30,1,'','🌾','abs back'],['twistlunge','Twisted Lunge',30,1,'','🌀','hips back'],['standquad','Standing Quad Stretch',30,1,'','🦩','quads']];
// exactly what each pose stretches: 'primary|secondary' regions (drawn on the body map below the pose)
const YM={child:'lats lowback|glutes shoulders', catcow:'lowback abs|neck traps', thread:'traps shoulders|neck lats', dog:'hamstrings calves|lats shoulders',
  lowlunge:'hipflex quads|abs', halfsplit:'hamstrings|calves lowback', pigeon:'glutes hipflex|lowback', fold:'hamstrings lowback|calves', butterfly:'adductors|lowback glutes',
  sphinx:'abs hipflex|chest', chestopen:'chest shoulders|biceps', twist:'lowback glutes|obliques chest', babyhappy:'adductors glutes|lowback hamstrings', figure4:'glutes|lowback',
  legsup:'hamstrings calves|lowback', savasana:'|', puppy:'lats shoulders|chest triceps', eagle:'traps shoulders|triceps', cowface:'triceps lats|shoulders chest',
  neckside:'neck|traps', doorway:'chest shoulders|biceps', gate:'obliques lats|adductors hamstrings', lizard:'hipflex adductors|glutes hamstrings', frog:'adductors|hipflex lowback',
  squat:'adductors glutes|calves lowback', quadside:'quads hipflex|', pyramid:'hamstrings|calves glutes', widefold:'hamstrings adductors|lowback calves', cobra:'abs hipflex|chest shoulders',
  bridge:'hipflex quads|chest abs', banana:'obliques lats|lowback', reclinedhs:'hamstrings|calves', saddle:'quads hipflex|abs', calfwall:'calves|hamstrings',
  recbutterfly:'adductors chest|hipflex', sidebend:'obliques lats|shoulders', wrist:'forearms|biceps',
  seatedtwist:'lowback obliques|glutes', kneehug:'lowback glutes|', skandasana:'adductors hamstrings|glutes', headtoknee:'hamstrings lowback|calves', crescent:'hipflex quads|abs', seatedside:'obliques lats|', twistlunge:'hipflex obliques|lowback', standquad:'quads hipflex|'};
// region → [plain name, the actual muscles, body-map pieces]
const YRN={neck:['Neck','upper trapezius, levator scapulae, scalenes','f10 f11'], traps:['Upper back','trapezius, rhomboids','b1 b2'], chest:['Chest','pectoralis major & minor','f0 f1'],
  shoulders:['Shoulders','deltoids, rotator cuff','f12 f13 b3 b4'], lats:['Lats','latissimus dorsi, teres major','b5 b6'], lowback:['Lower back','erector spinae, quadratus lumborum','b11 b12'],
  obliques:['Sides','obliques, intercostals','f2 f3'], abs:['Abs','rectus abdominis','f4 f5'], biceps:['Biceps','biceps brachii','f6 f7'], triceps:['Triceps','triceps brachii','f8 f9 b7 b8 b9 b10'],
  forearms:['Forearms','wrist flexors & extensors','f29 f30 f31 f32 b13 b14 b15 b16'], hipflex:['Hip flexors','iliopsoas, rectus femoris','f17 f18'], quads:['Quads','quadriceps','f17 f18 f19 f20 f21 f22'],
  adductors:['Inner thighs','adductors, gracilis','f15 f16 b19 b20'], glutes:['Glutes','gluteus maximus & medius, piriformis','b17 b18'],
  hamstrings:['Hamstrings','biceps femoris, semitendinosus, semimembranosus','b21 b22 b23 b24'], calves:['Calves','gastrocnemius, soleus','f25 f26 f27 f28 b27 b28 b29 b30 b31 b32']};
function yMus(id){ const [a,b]=(YM[id]||'|').split('|'); return {p:a?a.split(' '):[], s:b?b.split(' '):[]}; }
// body map: front + back, primary stretch hot, secondary warm
function yMap(id, cls){ return yMapR(yMus(id), cls); }
function yMapR(M, cls){ const hot={}; for (const r of M.s) for (const k of YRN[r][2].split(' ')) hot[k]='s'; for (const r of M.p) for (const k of YRN[r][2].split(' ')) hot[k]='p';
  const side=(L,t,dx)=>`<g transform="translate(${dx} 0)">${L.map(([m,pt],i)=>`<polygon points="${pt}" class="${hot[t+i]||''}"/>`).join('')}</g>`;
  const lab=cls==='ym-big'?`<text x="500" y="2300" class="ym-l">FRONT</text><text x="1600" y="2300" class="ym-l">BACK</text>`:'';
  return `<svg viewBox="0 0 2100 ${lab?2340:2230}" class="ym ${cls||''}" role="img" aria-label="Muscles stretched">${side(GBODY.f,'f',0)}${side(GBODY.b,'b',1100)}${lab}</svg>`; }
function yMusLine(id){ const M=yMus(id); return M.p.length?M.p.map(r=>YRN[r][0]).join(' · '):'Full-body release'; }
function yMusList(id){ const M=yMus(id); if (!M.p.length) return `<div class="help">Nothing to stretch here — let every muscle go slack.</div>`;
  const row=(r,k)=>`<div class="ym-row ${k}"><i></i><span><b>${YRN[r][0]}</b><small>${YRN[r][1]}</small></span></div>`;
  return `<div class="ym-list">${M.p.map(r=>row(r,'p')).join('')}${M.s.map(r=>row(r,'s')).join('')}</div><div class="ym-key"><span class="p">main stretch</span><span class="s">also feel it</span></div>`; }
function yPoseSheet(id, back){ const p=YP[id]; gSheet(`<span class="tag">${p.side?'Both sides · ':''}${p.s}s</span><h2 class="g-sh-t">${p.ic} ${esc(p.n)}</h2>
  ${yLoop(id,1)}${YPOSE[id]?ySteps(id):`<div class="help keep ym-cue">${esc(p.cue)}</div>`}${yMap(id,'ym-big')}${yMusList(id)}
  <div class="row" style="gap:6px;margin-top:10px;flex-wrap:wrap">${yVidBtn(id)}${back?`<button class="btn ghost sm" onclick="yLibSheet()">‹ All poses</button>`:''}</div>`); }
let yLibF='all';
function yLibSheet(){ const groups=[['all','All'],['upper','Neck & shoulders'],['chest','Chest & arms'],['back','Back & sides'],['hips','Hips & glutes'],['legs','Legs']],
    G={upper:['neck','traps','shoulders'],chest:['chest','biceps','triceps','forearms'],back:['lats','lowback','obliques','abs'],hips:['hipflex','adductors','glutes'],legs:['quads','hamstrings','calves']};
  const list=YOGA.map(r=>r[0]).filter(id=>id!=='savasana' && (yLibF==='all'||yMus(id).p.some(m=>G[yLibF].includes(m))));
  gSheet(`<span class="tag">${YOGA.length} poses</span><h2 class="g-sh-t">What each pose stretches</h2>
  <div class="ym-tabs">${groups.map(([k,l])=>`<button class="${yLibF===k?'on':''}" onclick="yLibF='${k}';yLibSheet()">${l}</button>`).join('')}</div>
  <div class="stack" style="gap:6px">${list.map(id=>`<button class="ym-li" onclick="yPoseSheet('${id}',1)">${yMap(id,'ym-mini')}<span><b>${YP[id].ic} ${esc(YP[id].n)}</b><small>${yMusLine(id)}</small></span><i>›</i></button>`).join('')}</div>`); }
const YP=Object.fromEntries(YOGA.map(([id,n,s,side,cue,ic,a])=>[id,{id,n,s,side,cue:YPOSE[id]?YPOSE[id].steps.join(' '):cue,ic,a:a.split(' ')}]));
// each flow is a list of slots; every slot has several poses that do the same job (opener, hips, fold, twist, rest…)
/* b321: picks are shuffled per night and skip anything that flow used the last two nights, so openers and closers change too
   (it used to step through each slot in order, so nights with 2-pose slots looked the same). Poses not in the library are ignored. */
const YFLOWS={wind:['🌙 Wind-down','10 min · every night',['child|puppy|kneehug|sphinx|neckside','catcow|seatedside|sidebend|wrist','thread|eagle|cowface|gate','dog|reclinedhs|headtoknee|halfsplit','pigeon|lizard|figure4|frog|lowlunge','fold|widefold|pyramid|butterfly','twist|banana|seatedtwist','babyhappy|bridge|cobra|kneehug','savasana|legsup|recbutterfly']],
  hips:['🍑 Hips & back','12 min · after legs or a long day sitting',['catcow|child|kneehug|sphinx','lowlunge|lizard|saddle|twistlunge|crescent','halfsplit|pyramid|headtoknee|reclinedhs','pigeon|frog|figure4','butterfly|squat|recbutterfly|skandasana','figure4|gate|babyhappy','twist|banana|seatedtwist','legsup|reclinedhs|bridge','savasana|recbutterfly|legsup']],
  upper:['💺 Neck & shoulders','9 min · after upper body or a desk day',['neckside|catcow|child','eagle|cowface','puppy|child|dog','thread|gate','chestopen|doorway','sphinx|cobra|bridge','sidebend|gate|seatedside','wrist|catcow|seatedtwist','savasana|legsup|kneehug']],
  legs:['🦵 Legs','10 min · after leg day or a long walk',['calfwall|dog|catcow','quadside|saddle|standquad|crescent','reclinedhs|halfsplit|headtoknee','pyramid|widefold|fold','frog|squat|skandasana','figure4|pigeon|lizard','bridge|lowlunge|babyhappy','legsup|recbutterfly|kneehug','savasana|legsup|recbutterfly']],
  quick:['⚡ Quick 5','5 min · when you’re wiped',['child|puppy|kneehug|catcow','thread|eagle|neckside','twist|banana|seatedtwist','legsup|kneehug|recbutterfly|savasana']]};
const yDayN=()=>Math.floor(parseD(TODAY).getTime()/864e5);
function yRnd(seed){ let t=seed>>>0; return ()=>{ t=(t+0x6D2B79F5)>>>0; let r=Math.imul(t^(t>>>15),1|t); r^=r+Math.imul(r^(r>>>7),61|r); return ((r^(r>>>14))>>>0)/4294967296; }; }
const _yfC={};
// each night is picked knowing the nights actually shown before it (a chain from a fixed start, restarted once a year so it stays tiny)
function yFlowN(f,n){ const F=YFLOWS[f]; if (!F) return []; const A=20454, a=n-A<=364?A:n-((n-A)%364)-364, key=f+':'+a;
  const C=(_yfC[key] ||= {at:a-1, nights:{}}); const seedF=[...f].reduce((x,c)=>x*31+c.charCodeAt(0)|0,7);
  while (C.at<n){ const d=++C.at, y1=new Set(C.nights[d-1]||[]), y2=new Set(C.nights[d-2]||[]), used=new Set();
    C.nights[d]=F[2].map((slot,i)=>{ const o=slot.split('|').filter(id=>YP[id]); if (!o.length) return null; const r=yRnd(d*1009+i*97+seedF);
      for (let j=o.length-1;j>0;j--){ const k=Math.floor(r()*(j+1)); [o[j],o[k]]=[o[k],o[j]]; }
      const pick=o.find(id=>!used.has(id)&&!y1.has(id)&&!y2.has(id))||o.find(id=>!used.has(id)&&!y1.has(id))||o.find(id=>!used.has(id))||o[0]; used.add(pick); return pick; }).filter(Boolean); }
  return C.nights[n] || []; }
function yFlow(f){ return yFlowN(f,yDayN()); }
function Y_(){ return (S.yoga ||= {log:[]}); }
function yogaDoneOn(k){ return Y_().log.some(x=>x.d===k); }
const yogaMinsOn = k => Y_().log.filter(x=>x.d===k).reduce((a,x)=>a+(+x.mins||+x.min||0),0);
function yogaStreak(){ let n=0, k=yogaDoneOn(TODAY)?TODAY:addDays(TODAY,-1); while (yogaDoneOn(k) && n<999){ n++; k=addDays(k,-1); } return n; }
// tonight's flow leans on what you trained today
function yogaPick(){ const sess=(G_().sessions||[]).filter(s=>s.d===TODAY), worked=new Set(sess.flatMap(s=>s.ex.flatMap(e=>GX[e.x]?.p||[])));
  if (['quads','hamstrings','glutes','calves'].some(m=>worked.has(m))) return yDayN()%2?'legs':'hips';
  if (['chest','shoulders','back','biceps','triceps'].some(m=>worked.has(m))) return 'upper';
  return ['wind','hips','wind','upper','wind','legs'][yDayN()%6]; }
function yogaSecs(f){ return yFlow(f).reduce((a,id)=>a+YP[id].s*(YP[id].side?2:1),0); }
function yogaCard(){ const f=yogaPick(), done=yogaDoneOn(TODAY), st=yogaStreak(), F=YFLOWS[f], night=new Date().getHours()>=19;
  return `<div class="card sec yg-card ${night&&!done?'yg-now':''}"><div class="row between"><span class="tag">🌙 Night stretch</span><span class="sub">${st?`🔥 ${st}-night streak`:'start a streak tonight'}</span></div>
    <h2 style="margin:6px 0 2px">${done?'Done tonight ✓':F[0]}</h2><div class="sub">${done?'Sleep well. Same time tomorrow.':`${Math.round(yogaSecs(f)/60)} min · ${yFlow(f).length} poses${(G_().sessions||[]).some(x=>x.d===TODAY)&&f!=='wind'?' · picked for what you trained today':''}`}</div>
    <div class="yg-poses">${yFlow(f).map(id=>`<button onclick="yPoseSheet('${id}')" title="${esc(YP[id].n)}">${YIMG.has(id)?yImg(id):`<span class="yg-em">${YP[id].ic}</span>`}<small>${esc(YP[id].n)}</small><em>${yMusLine(id)}</em></button>`).join('')}</div>
    <div class="row" style="gap:6px;margin-top:10px;flex-wrap:wrap"><button class="btn sm" onclick="yogaStart('${f}')">${done?'Again':'Start'} ›</button>${Object.keys(YFLOWS).filter(k=>k!==f).map(k=>`<button class="btn ghost sm" onclick="yogaStart('${k}')">${YFLOWS[k][0]}</button>`).join('')}<button class="btn ghost sm" onclick="yLibSheet()">🧍 Pose guide</button></div></div>`; }
// guided player: one pose at a time, countdown, auto-advance, both sides when needed
let YG=null;
function yogaStart(f){ const steps=[]; for (const id of yFlow(f)){ const p=YP[id]; if (p.side){ steps.push({id,side:'Right'}); steps.push({id,side:'Left'}); } else steps.push({id}); }
  const now=Date.now(); YG={f, steps, i:0, left:YP[steps[0].id].s, endAt:now+YP[steps[0].id].s*1000, paused:false, t0:now, bt0:now, tick:null}; yogaRender(); clearInterval(YG.tick); YG.tick=setInterval(yogaTick,200); try { navigator.wakeLock?.request('screen').then(l=>YG&&(YG.lock=l)).catch(()=>{}); } catch(e){} }
// timer runs on the wall clock (endAt), not on counting ticks, so it stays right when the phone sleeps or the page is busy
const yLeft=()=>YG.paused?Math.ceil(YG.left):Math.max(0,Math.ceil((YG.endAt-Date.now())/1000));
function yogaTick(){ if (!YG) return; if (YG.paused) return yogaUpd(); let moved=false;
  while (!YG.paused && Date.now()>=YG.endAt){ (YG.hit ||= []).push(...yMus(YG.steps[YG.i].id).p); YG.combo=(YG.combo||0)+1; if (YG.i>=YG.steps.length-1) return yogaFinish(); YG.i++; YG.endAt+=YP[YG.steps[YG.i].id].s*1000; moved=true; }
  if (moved){ try { navigator.vibrate?.(60); } catch(e){} try { window.native?.haptic?.('light'); } catch(e){} yogaRender(); yogaPop(); } else yogaUpd(); }
function yogaPop(){ const o=document.getElementById('yg-ov'); if (!o) return; const e=document.createElement('div'); e.className='yg-pop'; e.textContent=YG.combo>1?`🔥 ${YG.combo} in a row`:'✓ nice'; o.appendChild(e); setTimeout(()=>e.remove(),1600); }

function yogaGo(d){ if (!YG) return; YG.i=Math.max(0,Math.min(YG.steps.length-1,YG.i+d)); const t=YP[YG.steps[YG.i].id].s; YG.left=t; YG.endAt=Date.now()+t*1000; yogaRender(); }
function yogaPause(){ if (!YG) return; if (YG.paused){ YG.endAt=Date.now()+YG.left*1000; YG.bt0=Date.now(); YG.paused=false; } else { YG.left=Math.max(0,(YG.endAt-Date.now())/1000); YG.paused=true; } yogaUpd(); }

function yogaStop(save, quiet){ if (!YG) return; clearInterval(YG.tick); try { YG.lock?.release(); } catch(e){} const mins=Math.round((Date.now()-YG.t0)/6e4), f=YG.f; YG=null; document.getElementById('yg-ov')?.remove();
  if (save && mins>=2){ Y_().log.push({d:TODAY, f, mins}); commit(); if (!quiet) toast(`🌙 ${mins} min stretched · +10 XP`); } return mins; }
function yogaFinish(){ if (!YG) return; const st=yogaStreak()+(yogaDoneOn(TODAY)?0:1), hit=new Set(YG.hit||[]); yMus(YG.steps[YG.i].id).p.forEach(r=>hit.add(r));
  const n=YG.steps.length, x0=computeXP(), mins=yogaStop(true,true), gain=Math.max(0,computeXP()-x0), H=[...hit];
  const o=document.createElement('div'); o.id='yg-done'; o.className='yg-ov yg-done'; document.body.appendChild(o);
  o.innerHTML=`<div class="yg-d-in"><div class="yg-d-moon">🌙</div><h1>Stretched.</h1>${gain?`<div class="yg-d-xp">+${gain} XP</div>`:''}
    <div class="yg-d-stats"><span><b class="num">${Math.max(1,mins)}</b>min</span><span><b class="num">${n}</b>poses</span><span><b class="num">${st} 🔥</b>night streak</span></div>
    ${yMapR({p:H,s:[]},'ym-done')}<div class="yg-d-mus">${H.map(r=>`<span>${YRN[r][0]}</span>`).join('')}</div>
    <button class="yg-d-btn" onclick="document.getElementById('yg-done').remove()">Sleep well ›</button></div>`;
  setTimeout(confetti,250); try { window.native?.haptic?.('success'); } catch(e){} }

function yogaRender(){ if (!YG) return; let o=document.getElementById('yg-ov'); if (!o){ o=document.createElement('div'); o.id='yg-ov'; o.className='yg-ov'; document.body.appendChild(o);
    let x0=null, y0=null; o.addEventListener('touchstart',e=>{ if (e.target.closest('#g-sheet')) return; x0=e.touches[0].clientX; y0=e.touches[0].clientY; },{passive:true});
    o.addEventListener('touchend',e=>{ if (x0==null||!YG) return; const dx=e.changedTouches[0].clientX-x0, dy=e.changedTouches[0].clientY-y0; x0=null; if (Math.abs(dx)>60 && Math.abs(dx)>Math.abs(dy)*1.5){ if (dx<0){ YG.i<YG.steps.length-1?yogaGo(1):yogaFinish(); } else yogaGo(-1); } },{passive:true}); }
  const s=YG.steps[YG.i], p=YP[s.id], nx=YG.steps[YG.i+1], R=54, C=2*Math.PI*R, cue=p.cue.split(/(?<=[.!])\s/)[0];
  o.innerHTML=`<div class="yg-top"><button onclick="yogaStop(${YG.i>2})" aria-label="Stop">✕</button><div class="yg-prog">${YG.steps.map((_,k)=>`<i class="${k<YG.i?'d':k===YG.i?'c':''}"></i>`).join('')}</div><span class="yg-combo">${YG.combo>1?`🔥${YG.combo}`:''}</span></div>
    <div class="yg-pose"><div class="yg-ring" id="yg-ring"><svg viewBox="0 0 120 120"><circle cx="60" cy="60" r="${R}" class="yg-bg"/><circle id="yg-fg" cx="60" cy="60" r="${R}" class="yg-fg" style="stroke-dasharray:${C};stroke-dashoffset:${C}"/></svg><span class="yg-ic">${yLoop(s.id)||p.ic}</span></div>
      <b class="yg-t num" id="yg-t"></b><div class="yg-bl" id="yg-bl"></div>
      <h1 onclick="yPoseSheet('${s.id}')">${esc(p.n)}${s.side?` <em>${s.side}</em>`:''}</h1>${YPOSE[s.id]?ySteps(s.id,'yg-steps'):`<p>${esc(cue)}</p>`}
      <div class="yg-chips"><button class="yg-chip" onclick="yPoseSheet('${s.id}')">${yMap(s.id,'ym-chip')}<span>${yMusLine(s.id)}</span></button>${yVidBtn(s.id,'yg-chip')}</div></div>
    <div class="yg-next">${nx?`${nx.id===s.id?'Next · other side':`Next · ${esc(YP[nx.id].n)}`}`:'Last one 🌙'}</div>
    <div class="yg-ctl"><button onclick="yogaGo(-1)" aria-label="Back">‹</button><button class="yg-pp" id="yg-pp" onclick="yogaPause()">⏸</button><button onclick="${nx?'yogaGo(1)':'yogaFinish()'}" aria-label="${nx?'Skip':'Finish'}">${nx?'›':'✓'}</button></div><div class="yg-hint">swipe to skip</div>`;  YG.ph=null; yogaUpd(); }

function yogaUpd(){ if (!YG) return; const p=YP[YG.steps[YG.i].id], left=yLeft(), $=id=>document.getElementById(id); if (!$('yg-t')) return;
  $('yg-t').textContent=`${Math.floor(left/60)}:${String(left%60).padStart(2,'0')}`;
  const C=2*Math.PI*54, ms=YG.paused?YG.left*1000:Math.max(0,YG.endAt-Date.now()); $('yg-fg').style.strokeDashoffset=C*(ms/(p.s*1000));
  $('yg-pp').textContent=YG.paused?'▶':'⏸'; $('yg-pp').setAttribute('aria-label',YG.paused?'Resume':'Pause');
  // breathing lives on the ring: it swells for 4 seconds in, settles for 6 out
  const ring=$('yg-ring'), bl=$('yg-bl'); if (YG.paused){ if (YG.ph!=='p'){ YG.ph='p'; ring.className='yg-ring'; bl.className='yg-bl p'; bl.textContent='paused'; } return; }
  const t=((Date.now()-YG.bt0)/1000)%10, inn=t<4, ph=inn?'in':'out';
  if (YG.ph!==ph){ YG.ph=ph; ring.className='yg-ring '+ph; bl.className='yg-bl '+ph; }
  bl.textContent=`${inn?'breathe in':'breathe out'} · ${Math.ceil(inn?4-t:10-t)}`; }

function yogaXP(){ return Y_().log.filter(x=>x.d>=GAME_START).length*10; }

// --- Fitbod: weekly sets per muscle vs the 10–20 hard-set range
function gWeekSets(w){ const out={}; for (const m of Object.keys(GMUS)) out[m]=0; const ds=weekDays(w||isoWeek(TODAY));
  for (const s of G_().sessions) if (ds.includes(s.d)) for (const e of s.ex){ const X=GX[e.x]; if (!X||!gLift(e.x)) continue; const n=e.sets.filter(z=>z.t!=='w'&&z.ok!==false).length; for (const m of X.p) out[m]+=n; for (const m of X.s) if (out[m]!=null) out[m]+=n/2; }
  return out; }
function gVolumeCard(){ const W=gWeekSets(), mx=Math.max(20,...Object.values(W));
  return `<div class="card sec"><div class="hdr"><h2>Sets per muscle</h2><span class="sub">this week · aim 10–20</span></div><div class="stack" style="gap:7px">${Object.keys(GMUS).sort((a,b)=>W[b]-W[a]).map(m=>{ const v=Math.round(W[m]*10)/10, col=v<10?'var(--warn)':v>20?'var(--bad)':'var(--good)';
    return `<div class="g-rr"><span>${GMUS[m]}</span><div class="g-bar vs-bar"><i style="left:${10/mx*100}%;width:${10/mx*100}%" class="vs-zone"></i><b style="width:${Math.min(100,v/mx*100)}%;background:${col}"></b></div><em class="num">${v}</em></div>`; }).join('')}</div>
    <div class="help keep" style="margin-top:8px">Warm-up sets don’t count. A secondary muscle gets half a set.</div></div>`; }
// --- body weight trend
function gBodyCard(){ const g=G_(), L=(g.bwLog||[]).slice().sort((a,b)=>a.d.localeCompare(b.d)), W=(g.wLog||[]).slice().sort((a,b)=>a.d.localeCompare(b.d)), last=L[L.length-1];
  const ago=L.filter(x=>x.d<=addDays(TODAY,-30)).pop(), avg7=(()=>{ const r=L.filter(x=>x.d>addDays(TODAY,-7)); return r.length?r.reduce((a,x)=>a+x.lb,0)/r.length:null; })();
  return `<div class="card sec"><div class="hdr"><h2>Body weight</h2><span class="sub">${last?`${gShowW(last.lb)} ${gU()} · ${nice(last.d)}`:'not logged yet'}</span></div>
    ${L.length>1?gChart(L.slice(-30).map(x=>x.lb), v=>gShowW(v)+' '+gU()):''}
    ${!avg7&&!W.length?'':`<div class="g-rep" style="margin-top:8px"><div><span>7-day average</span><b class="num">${avg7?gShowW(avg7):'—'}</b><small>${gU()}</small></div><div><span>vs 30 days ago</span><b class="num">${last&&ago?(last.lb>=ago.lb?'+':'−')+gShowW(Math.abs(last.lb-ago.lb)):'—'}</b><small>${gU()}</small></div><div><span>Waist</span><b class="num">${W.length?W[W.length-1].in+'"':'—'}</b></div></div>`}
    <form class="a-wf" style="margin-top:10px" onsubmit="return gLogBody(event)"><input class="inp num" name="w" type="number" step="0.1" inputmode="decimal" placeholder="weight ${gU()}"><input class="inp num" name="wa" type="number" step="0.1" inputmode="decimal" placeholder="waist in"><button class="btn sm">Log</button></form>
    <div class="help keep">Weigh in the morning before eating — the 7-day average is the number that matters, not one day.</div></div>`; }
function gLogBody(e){ e.preventDefault(); const g=G_(), w=+e.target.w.value, wa=+e.target.wa.value; if (!w && !wa) return false;
  if (w){ const lb=gFromU(w); g.bwLog=(g.bwLog||[]).filter(x=>x.d!==TODAY); g.bwLog.push({d:TODAY, lb}); g.setup.bw=w; }
  if (wa){ g.wLog=(g.wLog||[]).filter(x=>x.d!==TODAY); g.wLog.push({d:TODAY, in:wa}); } commit({skipXp:true}); toast('Logged'); return false; }

// --- ARISE: weekly dungeon on your two least-trained muscles; clear it with 8 hard sets each before Sunday
function aDungeon(w){ w=w||isoWeek(TODAY); const g=G_(); g.dun ||= {}; let D=g.dun[w];
  if (!D){ const prev=gWeekSets(weekShift(w,-1)), ms=Object.keys(GMUS).filter(m=>m!=='abs').sort((a,b)=>prev[a]-prev[b]).slice(0,2); D=g.dun[w]={ms, need:8}; }
  const W=gWeekSets(w), prog=D.ms.map(m=>Math.min(D.need,Math.floor(W[m]))), clear=prog.every(v=>v>=D.need); return {...D, w, prog, clear}; }
function dungeonCard(){ const D=aDungeon(), left=7-((parseD(TODAY).getDay()+6)%7);
  return `<div class="card sec dg-card ${D.clear?'clear':''}"><div class="row between"><span class="tag">🌀 Weekly dungeon</span><span class="sub">${D.clear?'CLEARED · +150 XP':`${left} day${left===1?'':'s'} left`}</span></div>
    <h2 style="margin:6px 0 4px">${D.ms.map(m=>GMUS[m]).join(' & ')} Gate</h2><div class="sub" style="margin-bottom:8px">${D.need} hard sets each to break it</div>
    ${D.ms.map((m,i)=>`<div class="g-rr"><span>${GMUS[m]}</span><div class="g-bar"><b style="width:${D.prog[i]/D.need*100}%;background:${D.prog[i]>=D.need?'var(--good)':'#9b5cff'}"></b></div><em class="num">${D.prog[i]}/${D.need}</em></div>`).join('')}</div>`; }
function dungeonXP(){ const g=S.gym; if (!g||!g.dun) return 0; let x=0; for (const w of Object.keys(g.dun)) if (addDays(weekMonday(w),6)>=GAME_START && aDungeon(w).clear) x+=150; return x; }

// Today: the night stretch shows up from 6pm until it's done (and stays as a quiet ✓ after)
function yogaToday(){ try { const h=new Date().getHours(), done=yogaDoneOn(TODAY); if (h<18 && !done) return ''; const f=yogaPick(), F=YFLOWS[f], st=yogaStreak();
  return done ? `<div class="qr sec yg-strip on"><i>🌙</i><span>Stretch done</span>${st>1?`<em>🔥 ${st}</em>`:''}</div>`
    : `<button class="qr sec yg-strip" onclick="yogaStart('${f}')"><i>🌙</i><span>${F[0].replace(/^\S+\s/,'')}</span><em>${Math.round(yogaSecs(f)/60)} min</em><u>›</u></button>`; } catch(e){ return ''; } }
// Fitbod-style consistency calendar: 12 weeks, gym days by volume, night yoga as a dot
function gCalCard(){ const g=G_(), wk=[...Array(12)].map((_,i)=>weekShift(isoWeek(TODAY),i-11)), vol={}; for (const s of g.sessions) vol[s.d]=(vol[s.d]||0)+Math.max(1,gVol(s));
  const gd=gymDays(), mx=Math.max(1,...Object.values(vol)), lvl=k=>!gd.has(k)?0:vol[k]?1+Math.min(3,Math.floor(vol[k]/mx*4)):1, Y=new Set((S.yoga?.log||[]).map(x=>x.d));
  const n=[...gd].filter(k=>k>=weekDays(wk[0])[0]).length, ny=[...Y].filter(k=>k>=weekDays(wk[0])[0]).length;
  return `<div class="card sec"><div class="hdr"><h2>Consistency</h2><span class="sub">12 weeks · ${n} workouts · ${ny} yoga nights</span></div>
    <div class="cal12">${['M','T','W','T','F','S','S'].map(x=>`<small>${x}</small>`).join('')}${[0,1,2,3,4,5,6].map(dw=>wk.map(w=>{ const k=weekDays(w)[dw], fut=k>TODAY; return `<i class="l${fut?'x':lvl(k)}${Y.has(k)?' y':''}${k===TODAY?' t':''}" title="${nice(k)}"></i>`; }).join('')).join('')}</div>
    <div class="cal12-k"><span><i class="l1"></i><i class="l2"></i><i class="l3"></i><i class="l4"></i> workout volume</span><span><i class="l0 y"></i> night yoga</span></div></div>`; }

/* b233: leftover from the current check (bills + groceries + spending that didn't get spent) → extra onto the cards */
function curCheck(){ return S.money.checks.filter(c=>c.got&&c.split&&(c.gotOn||c.d)<=TODAY).sort((a,b)=>(b.gotOn||b.d).localeCompare(a.gotOn||a.d))[0]||null; }
function billsStillDue(nd){ const s=S.money.s; let t=0; const names=[]; for (const b of [...BILLS,...CARDS]){ const amt=+s[b.key]||0; if (!amt||!b.day) continue; const paid=billPaidThisCycle(b), due=billDueThisMonth(b.day); const next=paid?billNext(b.day,addDays(due,1)):due; if (next<=nd){ t+=amt; names.push(b.name); } } return {amt:t,names}; }
function sweepsFor(id){ return (S.money.sweeps||[]).filter(x=>x.chk===id); }
function leftover(){ const c=curCheck(); if (!c) return null; const s=S.money.s, g=c.gotOn||c.d, nd=S.money.checks.filter(x=>!x.got&&x.d>g).map(x=>x.d).sort()[0]||addDays(g,14);
  const days=Math.max(1,daysBetween(g,nd)), dLeft=Math.max(0,daysBetween(TODAY,nd)), BF=billsFor(g,nd), grocPlan=(+s.grocW||0)*days/7, billsPlan=Math.max(0,BF.amt-grocPlan), flexPlan=Math.max(0,(c.split.stay||0)-BF.amt);
  const T=(S.money.budget?.txns||[]).filter(t=>t.d>=g&&t.d<nd&&t.amt<0), sum=f=>T.filter(f).reduce((a,t)=>a-t.amt,0);
  const bills=sum(t=>t.cat==='fixed'), groc=sum(isGrocTx), spend=sum(isSpendTx), swept=sweepsFor(c.id).reduce((a,x)=>a+x.amt,0);
  const due=billsStillDue(nd), grocLeftNeed=Math.max(0,Math.min(grocPlan-groc,(+s.grocW||0)*dLeft/7)), spendLeftNeed=Math.max(0,Math.min(flexPlan-spend,flexPlan*dLeft/days)), plan=billsPlan+grocPlan+flexPlan, spent=bills+groc+spend;
  const left=plan-spent-swept, safe=Math.max(0,left-due.amt-grocLeftNeed-spendLeftNeed);
  return {c,g,nd,dLeft,rows:[['🏠','Bills',billsPlan,bills],['🛒','Groceries',grocPlan,groc],['🛍️','Spending',flexPlan,spend]],plan,spent,swept,left,safe,due,grocLeftNeed,spendLeftNeed,through:bankThrough()}; }
function sweepToCards(){ const L=leftover(); if (!L||L.safe<1) return; const amt=Math.floor(L.safe), alloc=cardAllocFor(amt); if (!alloc.length) return toast('No card balance to pay down');
  (S.money.sweeps ||= []).push({id:'sw'+Date.now(), d:TODAY, chk:L.c.id, amt, alloc, done:{}}); commit({skipXp:true}); toast(`💳 ${money0(amt)} queued for ${alloc.map(a=>a[0]).join(' + ')} · tick each transfer`); }
function tickSweep(id,i){ const w=(S.money.sweeps||[]).find(x=>x.id===id); if (!w) return; w.done ||= {}; w.done[i]=!w.done[i]; const a=w.alloc[i][1], s=S.money.s; s.cardsPaid=Math.max(0,r2((+s.cardsPaid||0)+(w.done[i]?1:-1)*a));
  if (w.done[i]){ _bossHit.card=a; toast(`💥 Extra ${money0(a)} hit on ${w.alloc[i][0]}`); if (w.alloc.every((_,j)=>w.done[j])) setTimeout(confetti,150); } commit({skipXp:true}); }
function undoSweep(id){ S.money.sweeps=(S.money.sweeps||[]).filter(x=>x.id!==id); commit({skipXp:true}); }
/* b316: Wishlist = loot. Things you want but can't afford yet. Rarity by price, a 7-day cool-off on wants, wants wait behind the
   old tax bills, one ★ target you stash toward, and claiming it (paid from what you stashed) gives XP — same rate as paying
   old tax bills — plus a win. Stashing is a note of money you set aside; it doesn't move money. Hold an item to delete it. */
const WISH_COOL=7;
function wishL(){ const M=S.money; return (M.wish ||= []); }
function wishRar(p){ p=+p||0; return p>=750?['Legendary','#f5c542','👑']:p>=200?['Epic','#b98cff','💎']:p>=50?['Rare','#5ab0ff','🔷']:['Common','#a8b3c7','⚪']; }
const wishSaved = w => (w.saved||[]).reduce((a,x)=>a+(+x.amt||0),0);
function wishLock(w){ if (w.claimed) return null; if (!w.need){ const age=daysBetween(w.d||TODAY,TODAY); if (age<WISH_COOL) return `🧊 cooling off · ${WISH_COOL-age}d`; }
  try { if (!w.need && tdOpen().length) return '⛓ after the tax bills'; } catch(e){} return null; }
function wishXP(){ let x=0; try { for (const w of wishL()) if (w.claimed && w.claimed>=GAME_START) x+=Math.floor(Math.min(wishSaved(w), +w.price||0)/100)*10; } catch(e){} return x; }
function wishSheet(){ document.getElementById('wish-m')?.remove(); const m=document.createElement('div'); m.id='wish-m'; m.className='modal';
  m.innerHTML=`<div class="card"><div class="row between" style="margin-bottom:12px"><h2 style="font-size:20px">🎁 Add loot</h2><button class="btn ghost sm" onclick="this.closest('.modal').remove()" aria-label="Close">✕</button></div>
    <form onsubmit="return wishSave(event)" class="stack" style="gap:10px"><input class="inp" id="wishN" maxlength="80" placeholder="What do you want?" autocomplete="off" required>
    <input class="inp num" id="wishP" inputmode="decimal" placeholder="About how much? ($)" autocomplete="off" required>
    <div class="seg" style="display:flex"><button type="button" class="on" style="flex:1" id="wishWant" onclick="wishKind(false)">Want · cools off ${WISH_COOL}d</button><button type="button" style="flex:1" id="wishNeed" onclick="wishKind(true)">Need</button></div>
    <button class="btn" type="submit">Add to wishlist</button></form></div>`;
  m.addEventListener('click',e=>{ if (e.target===m) m.remove(); }); document.body.appendChild(m); m._need=false; setTimeout(()=>document.getElementById('wishN')?.focus(),80); }
function wishKind(need){ const m=document.getElementById('wish-m'); if (!m) return; m._need=need; document.getElementById('wishNeed').classList.toggle('on',need); document.getElementById('wishWant').classList.toggle('on',!need); }
function wishSave(e){ e&&e.preventDefault(); const m=document.getElementById('wish-m'), n=(document.getElementById('wishN').value||'').trim(), p=parseFloat(String(document.getElementById('wishP').value||'').replace(/[^0-9.]/g,''));
  if (!n){ return false; } if (!(p>0)){ toast('Add a price so it can be planned'); return false; }
  const L=wishL(); L.push({id:uid(), name:n.slice(0,80), price:Math.round(p*100)/100, need:!!(m&&m._need), d:TODAY, saved:[]}); if (!L.some(w=>w.target&&!w.claimed)) L[L.length-1].target=true;
  m&&m.remove(); commit({skipXp:true}); const [rn,,ri]=wishRar(p); toast(`${ri} ${rn} loot added`); return false; }
const wishAdd = () => wishSheet();
function wishTarget(id){ for (const w of wishL()) w.target = w.id===id && !w.claimed; commit({skipXp:true}); }
function wishStash(id){ const w=wishL().find(x=>x.id===id); if (!w) return; const left=Math.max(0,(+w.price||0)-wishSaved(w));
  document.getElementById('wish-m')?.remove(); const m=document.createElement('div'); m.id='wish-m'; m.className='modal';
  const chips=[10,25,50,100].filter(a=>a<left).concat(left>0?[Math.ceil(left*100)/100]:[]);
  m.innerHTML=`<div class="card"><div class="row between" style="margin-bottom:6px"><h2 style="font-size:20px">💰 Stash for ${esc(w.name)}</h2><button class="btn ghost sm" onclick="this.closest('.modal').remove()" aria-label="Close">✕</button></div>
    <div class="sub" style="margin-bottom:12px">${money0(left)} to go · money you've set aside for it</div>
    <div class="row" style="gap:8px;flex-wrap:wrap;margin-bottom:10px">${chips.map(a=>`<button class="btn ghost sm" onclick="wishStashGo('${id}',${a})">${a===chips[chips.length-1]&&a===Math.ceil(left*100)/100?'All '+money0(a):'+'+money0(a)}</button>`).join('')}</div>
    <form onsubmit="event.preventDefault();wishStashGo('${id}',parseFloat(String(document.getElementById('wishA').value).replace(/[^0-9.]/g,'')));return false" class="inline"><input class="inp num" id="wishA" inputmode="decimal" placeholder="Other amount" autocomplete="off"><button class="btn">Stash</button></form></div>`;
  m.addEventListener('click',e=>{ if (e.target===m) m.remove(); }); document.body.appendChild(m); }
function wishStashGo(id,a){ const w=wishL().find(x=>x.id===id); document.getElementById('wish-m')?.remove(); if (!w || !(a>0)) return;
  (w.saved ||= []).push({d:TODAY, amt:Math.round(a*100)/100}); commit({skipXp:true}); toast(wishSaved(w)>=w.price-0.005?`✨ ${w.name} is ready to claim`:`💰 +${money0(a)} stashed`); }
function wishClaim(id){ const w=wishL().find(x=>x.id===id); if (!w||w.claimed) return; if (wishSaved(w) < (+w.price||0)-0.005){ toast('Stash the full price first'); return; }
  w.claimed=TODAY; w.target=false; const nx=wishL().find(x=>!x.claimed&&!wishLock(x)); if (nx && !wishL().some(x=>x.target&&!x.claimed)) nx.target=true;
  S.wins.push({id:uid(), d:TODAY, text:`${wishRar(w.price)[2]} Claimed ${w.name} — saved up, no debt`}); confetti(); commit(); toast(`🎉 Loot claimed · +${Math.floor(Math.min(wishSaved(w),w.price)/100)*10} XP`); }
function wishCard(){ const L=wishL(), open=L.filter(w=>!w.claimed), got=L.filter(w=>w.claimed);
  const tgt=open.find(w=>w.target), total=open.reduce((a,w)=>a+(+w.price||0),0);
  const row=w=>{ const [rn,rc,ri]=wishRar(w.price), sv=wishSaved(w), p=Math.min(1,sv/(+w.price||1)), lock=wishLock(w), ready=sv>=w.price-0.005;
    return `<div class="wl-r ${w.target?'tgt':''} ${lock?'locked':''}" data-hold="wish:${w.id}" style="--rc:${rc}">
      <span class="wl-ic">${ri}</span><span class="wl-m"><b>${esc(w.name)}</b><small><i style="color:${rc}">${rn}</i>${w.need?' · need':''}${lock?` · ${lock}`:''}${w.where?` · ${w.link?`<a href="${esc(w.link)}" target="_blank" rel="noopener" onclick="event.stopPropagation()">${esc(w.where)}</a>`:esc(w.where)}`:''}</small>
      ${sv>0||w.target?`<span class="wl-bar"><i style="width:${Math.round(p*100)}%"></i></span><small class="num">${money0(sv)} of ${money0(w.price)}</small>`:''}</span>
      <span class="wl-act"><b class="num">${money0(w.price)}</b>${ready?`<button class="btn sm" onclick="event.stopPropagation();wishClaim('${w.id}')">Claim</button>`
        :(!lock?`<button class="btn ghost sm" onclick="event.stopPropagation();${w.target?`wishStash('${w.id}')`:`wishTarget('${w.id}')`}">${w.target?'＋ Stash':'★ Target'}</button>`:'')}</span></div>`; };
  const order=open.slice().sort((a,b)=>(b.target?1:0)-(a.target?1:0) || (wishLock(a)?1:0)-(wishLock(b)?1:0) || (+a.price)-(+b.price));
  return `<div class="card sec wl-card"><div class="hdr"><h2>🎁 Wishlist</h2><span class="row" style="gap:8px;flex-wrap:nowrap"><span class="sub">${open.length?`${open.length} · ${money0(total)}`:''}</span><button class="btn sm" onclick="wishAdd()" aria-label="Add to wishlist">＋</button></span></div>
    ${open.length?`<div class="stack" style="gap:8px">${order.map(row).join('')}</div>
      ${tgt?'':`<div class="help" style="margin-top:8px">Pick one ★ target to stash toward.</div>`}`
      :`<div class="empty">🎁 Add something worth grinding for</div>`}
    ${got.length?infold('wlgot','Claimed',`${got.length}`,`<div class="stack" style="gap:6px">${got.slice().reverse().map(w=>`<div class="row between" data-hold="wish:${w.id}"><span>${wishRar(w.price)[2]} ${esc(w.name)} <span class="sub">· ${nice(w.claimed)}</span></span><span class="num sub">${money0(w.price)}</span></div>`).join('')}</div>`):''}
    <div class="help" style="margin-top:8px">Stash = money you've set aside for it · wants cool off ${WISH_COOL} days · hold an item to delete</div></div>`; }
function leftoverCard(P){ const L=leftover(); if (!L) return `<div class="card sec lo-card">${nextCheckFold(P)}</div>`; const pend=sweepsFor(L.c.id);
  const bar=(plan,sp)=>{ const p=plan>0?Math.min(1,sp/plan):(sp>0?1:0), over=sp>plan+0.5; return `<div class="lo-bar"><i style="width:${Math.round(p*100)}%;background:${over?'var(--bad)':'var(--good)'}"></i></div>`; };
  return `<div class="card sec lo-card"><div class="row between"><span class="tag">🧮 This check · ${nice(L.g)}</span><span class="sub">${L.dLeft?`${L.dLeft}d until next check`:'period over'}${L.through?` · bank through ${nice(L.through)}`:''}</span></div>
    <div class="lo-rows">${L.rows.map(([ic,l,plan,sp])=>{ const r=plan-sp; return `<div class="lo-r"><span class="lo-l">${ic} ${l}</span><span class="lo-n num">${money0(sp)} <small>of ${money0(plan)}</small></span><b class="num" style="color:${r<-0.5?'var(--bad)':'var(--good)'}">${r<-0.5?'−':''}${money0(Math.abs(r))}</b>${bar(plan,sp)}</div>`; }).join('')}</div>
    <div class="lo-sum"><div><small>Unspent so far</small><b class="num">${L.left<-0.5?'−':''}${money0(Math.abs(L.left))}</b></div>${L.due.amt+L.grocLeftNeed+L.spendLeftNeed>0.5?`<div><small>Still needed</small><b class="num">${money0(L.due.amt+L.grocLeftNeed+L.spendLeftNeed)}</b><em>${[L.due.names.length?L.due.names.join(', '):'',L.grocLeftNeed+L.spendLeftNeed>0.5?`${L.dLeft}d groceries + spending`:''].filter(Boolean).join(' + ')}</em></div>`:''}<div class="lo-safe"><small>Safe to send to cards</small><b class="num">${money0(L.safe)}</b></div></div>
    ${L.safe>=1?`<button class="btn" style="width:100%;margin-top:10px" onclick="sweepToCards()">💳 Send ${money0(Math.floor(L.safe))} to ${cardAllocFor(Math.floor(L.safe)).map(a=>a[0]).join(' + ')||'cards'} ›</button>`:L.swept>0&&L.safe<1?'':`<div class="help keep" style="margin-top:8px">Nothing extra yet — come back after the bills clear, or when spending comes in under plan.</div>`}
    ${pend.length?`<div class="stack" style="margin-top:10px">${pend.map(w=>w.alloc.map(([nm,amt,zero],i)=>{ const on=!!(w.done||{})[i]; return `<div class="check ${on?'on':''}" onclick="tickSweep('${w.id}',${i})"><div class="box">${on?'✓':''}</div><div class="txt">💳 Extra to <b>${esc(nm)}</b> <span class="sub">· ${nice(w.d)}${zero?' · pays it off':''}</span></div><b class="num" style="white-space:nowrap">${money0(amt)}</b></div>`; }).join('')).join('')}<div class="row" style="justify-content:flex-end"><button class="btn ghost sm" onclick="undoSweep('${pend[pend.length-1].id}')">Undo last</button></div></div>`:''}
    <div class="help keep" style="margin-top:8px">Plan for this check minus what the bank shows spent. Leftover goes to the smallest card first.</div>${nextCheckFold(P)}</div>`; }

/* b234: Money › Now in three cards. Rank, coins, quest and bank freshness share one header; next-check lives inside the leftover card. */
// what the agency will pay you: owed for jobs already shot + booked jobs still ahead, and the tax to hold back when it lands
function oneComing(){ try { const P=mPipe(), E=mAll(), owed=mOwed(P), up=E.filter(e=>P[e.id]&&P[e.id].stage==='confirmed'&&e.end>=TODAY).sort((a,b)=>a.start.localeCompare(b.start)), booked=up.reduce((a,e)=>a+P[e.id].net*(1-(P[e.id].doneDays||0)/Math.max(1,e.days)),0);
  return {owed, booked, up, tax:Math.round((owed+booked)*TAX_RATE_ONE)}; } catch(e){ return null; } }
const TAX_RATE_ONE=0.322;
function oneLine(){ const O=oneComing(); if (!O||(O.owed<1&&O.booked<1)) return ''; const nx=O.up[0];
  return `<button class="mh-r mh-one" onclick="mTab='book';go('model')"><span>💼</span><b class="num">${money0(O.owed+O.booked)}</b><span>owed by ${ME.ag}</span></button>`; }
function moneyHead(){ const R=moneyRank(), M=S.money, C=coins(), q=(S.quests||[]).find(q=>q.mq===isoWeek(TODAY)), th=bankThrough(), age=th?daysBetween(th,TODAY):null;
  if ((M.rankMax??-1)<R.i){ if (M.rankMax!=null) setTimeout(()=>{ confetti(); toast(`${R.r[0]} Rank up: ${R.r[1]}`); S.wins.push({id:uid(), d:TODAY, text:`${R.r[0]} Money rank: ${R.r[1]}`}); commit(); },300); M.rankMax=R.i; }
  return `<div class="card sec mh"><div class="row between" style="align-items:center"><div class="mr-steps">${MRANKS.map((r,j)=>`<i class="${j<R.i?'done':j===R.i?'on':''}" title="${r[1]}">${r[0]}</i>`).join('')}</div><button class="btn ghost sm" onclick="bankRefresh(true)" ${bankBusy?'disabled':''} title="Refresh bank">${bankBusy?'…':'↻'}</button></div>
    <div class="mr-t"><b>${R.r[0]} ${R.r[1]}</b>${R.next?`<span>next: ${R.next[1]}</span>`:''}</div>
    ${C?`<div class="mh-r"><span>🪙</span><b class="num" style="color:${C.banked>=0?'var(--good)':'var(--bad)'}">${C.banked>=0?'+':'−'}${money0(Math.abs(C.banked))}</b><span>${C.banked>=0?'ahead':'over pace'}</span></div>`:''}
    ${q?`<div class="check mh-q ${q.done?'on':''}" onclick="${q.done?'':`questDone('${q.id}')`}"><div class="box">${q.done?'✓':''}</div><div class="txt">${esc(q.text.replace(/^💰 /,''))}</div></div>`:''}
    ${oneLine()}
    <div class="mh-f ${age>3?'old':''}">🏦 Bank history through <b>${th?nice(th):'—'}</b>${age>3?` · ${age} days behind`:''}${bizLine()}${bankErr?` · <span style="color:var(--warn)">${esc(bankErr)}</span>`:''}</div></div>`; }
function nextCheckFold(P){ const nx=P.rows[0]; if (!nx) return `<details class="pc-edit"><summary>Next check: none expected</summary><div class="sub" style="margin-top:6px">Appears when an agency deposit lands.</div></details>`;
  const dd=daysBetween(TODAY,nx.d), ll=lastLanded(), owe=agencyOwed(), bills=Math.round(nx.bills||0), flex=Math.round(nx.flex||0), cd=cardDebt(), tb=taxBehind(), CL=cardList();
  const rest=[cd>0.5?['💳',CL[0]?CL[0].name:'Credit cards',CL.map(c=>`${c.name} ${money0(c.bal)}`).join(' → ')+' · smallest first']:null, tb>0.5?['📊','Tax catch-up',`${money0(tb)} behind`]:null, (bal('ef'))<efTarget()-.5?['🛡️','Emergency fund',`${money0(bal('ef'))} of ${money0(efTarget())}`]:null, ['🌱','Roth IRA','']].filter(Boolean);
  return `<details class="pc-edit nc-fold"><summary><b>Next check ${dd<0?'any day now':dd===0?'today':nice(nx.d)}</b> <span class="sub">· ${dd>0?`in ${dd}d · `:''}amount unknown until it lands${ll?` · last ${money0(ll.amt)}`:''}</span></summary>
    <div class="tag" style="margin:10px 0 6px">When it lands</div>
    <ol class="nc-steps"><li><span>📊</span><b>Taxes</b><em>32% of it</em><small>Tax Buffer</small></li>
      <li><span>🏠</span><b>Bills</b><em class="num">${money0(bills)}</em><small>${nx.billNames&&nx.billNames.length?esc(nx.billNames.join(', '))+' + groceries':'groceries until the next check'}</small></li>
      <li><span>🛍️</span><b>Spending</b><em class="num">${money0(flex)}</em><small>yours</small></li>
      <li><span>${rest[0][0]}</span><b>Everything left</b><em>→ ${rest[0][1]}</em><small>${rest[0][2]?rest[0][2]+' · ':''}${rest.length>1?'then '+rest.slice(1).map(r=>r[1].toLowerCase()).join(' → '):''}</small></li></ol>
    ${payNoticeCard()?'':`<details class="pc-edit"><summary>Already in your bank?</summary><div class="sub" style="margin:6px 0 2px">Bank feed runs ~4 days behind.</div>${landForm()}</details>`}
    <details class="pc-edit"><summary>Change expected date</summary><div class="row" style="gap:6px;margin-top:8px;flex-wrap:wrap"><input class="inp" type="date" value="${nx.d}" style="width:auto" onchange="setCheckDate('${nx.id}',this.value)" aria-label="Expected date"><button class="btn sm" id="landed-${nx.id}" onclick="verifyLanded('${nx.id}')">Check bank</button>${unverifiedId===nx.id?`<button class="btn ghost sm" onclick="markGot('${nx.id}',true)">Mark landed</button>`:''}</div></details></details>`; }
function moneyLinks(){ const B=cardBosses(), live=B.filter(b=>!b.dead), hp=live.reduce((a,b)=>a+b.hp,0), s=S.money.s, end=addDays(TODAY,14);
  const due=[...BILLS,...CARDS].filter(b=>{ const paid=billPaidThisCycle(b), d=billDueThisMonth(b.day); return !paid && d<=end; }).reduce((a,b)=>a+(+s[b.key]||0),0);
  return `<div class="ml-row sec"><button class="ml" onclick="go('bosses')"><span>⚔️</span><b>${live.length?money0(hp)+' HP':'cards slain'}</b><small>card bosses</small></button><button class="ml" onclick="setMoneyTab('accounts');setTimeout(()=>document.getElementById('billsAll')?.scrollIntoView({behavior:'smooth'}),60)"><span>🧾</span><b class="num">${money0(due)}</b><small>due in 14d</small></button><button class="ml" onclick="dFold.acc_goals=true;setMoneyTab('accounts');setTimeout(()=>document.getElementById('goalsAll')?.scrollIntoView({behavior:'smooth'}),60)"><span>🎯</span><b>Goals</b><small>EF · ${ME.broker}</small></button></div>`; }

/* b235: cloud history — the database keeps a copy of your state every ~2h for 30 days (and every overwrite it refused). Restore any of them. */
let _hist=null, _histBusy=false;
function cloudHist(){ if (!dbHandle || !dbHandle.history) return '';
  if (_hist===null && !_histBusy){ _histBusy=true; dbHandle.history('okr/state').then(h=>{ _hist=Array.isArray(h)?h:[]; }).catch(()=>{ _hist=[]; }).finally(()=>{ _histBusy=false; render(); }); }
  const H=(_hist||[]).filter(h=>h.days>0);
  return `<details class="pc-edit" style="margin-bottom:10px"><summary>Cloud history · ${_hist===null?'…':H.length+' kept copies'}</summary><div class="sub" style="margin:6px 0 8px">Saved every ~2 hours for 30 days.</div>
    ${H.length?`<div class="stack">${H.slice(0,30).map(h=>`<div class="row between" style="gap:8px;padding:6px 0;border-bottom:1px solid var(--line)"><span><b>${h.days} days</b>${h.lvl?` · Lv ${h.lvl}`:''} <span class="sub">· ${new Date(h.archived_at).toLocaleString('en-US',{month:'short',day:'numeric',hour:'numeric',minute:'2-digit'})}${h.kind==='rejected'?' · blocked overwrite':h.kind==='restore-point'?' · before a restore':''}</span></span><button class="btn ghost sm" onclick="cloudRestore(${h.id},${h.days})">Restore</button></div>`).join('')}</div>`:_hist===null?'':'<div class="sub">Nothing saved yet.</div>'}</details>`; }
async function cloudRestore(id,days){ if (!dbHandle?.restore) return; if (window._restoreArm!==id){ window._restoreArm=id; toast(`Tap Restore again to put back the ${days}-day copy`); setTimeout(()=>{ if (window._restoreArm===id) window._restoreArm=null; },6000); return; } window._restoreArm=null;
  try { await dbHandle.restore(id); const s=await dbHandle.doc('okr/state').get(); if (s.exists){ S=migrate(thaw(s.data())); avatarCache.clear(); lastProg=snapshotProgress(); lastGame=gameBase(true); saveLocal(); _hist=null; render(); toast(`☁️ Restored · ${Object.keys(S.days||{}).length} days back`); } } catch(e){ toast('Restore failed: '+String(e&&e.message||e).slice(0,80)); } }

/* b236: rescue copy — an encrypted copy of your history ships with the app; only the code from the chat opens it */
const RESCUE={file:'rescue/2026-10-20.json', d:'2026-10-20', days:19, lvl:6};
function rescueDue(){ return Object.keys(S.days||{}).length < 5 && !S.rescueDone; }
function rescueCard(){ if (!rescueDue()) return ''; return `<div class="card sec" style="border-color:var(--good)"><div class="tag">🛟 Your history is here</div><h2 style="margin:6px 0 2px">${RESCUE.days} days · Level ${RESCUE.lvl} · ${nice(RESCUE.d)}</h2><div class="sub">Type the rescue code from the chat and it all comes back.</div><div class="row" style="gap:6px;margin-top:10px"><input class="inp" id="rsc-code" placeholder="rescue code" autocapitalize="none" autocorrect="off" spellcheck="false" style="flex:1;min-width:0"><button class="btn sm" onclick="rescueGo()">Restore</button></div></div>`; }
async function rescueGo(){ const code=(document.getElementById('rsc-code')?.value||'').trim().toLowerCase().replace(/\s+/g,'-'); if(!code) return toast('Type the rescue code'); const btn=document.querySelector('#rsc-code+button'); if (btn) btn.textContent='…';
  try { const j=await fetch(RESCUE.file).then(r=>{ if(!r.ok) throw 1; return r.json(); }); const b=x=>Uint8Array.from(atob(x),c=>c.charCodeAt(0));
    const km=await crypto.subtle.importKey('raw',new TextEncoder().encode(code),'PBKDF2',false,['deriveKey']); const key=await crypto.subtle.deriveKey({name:'PBKDF2',salt:b(j.salt),iterations:300000,hash:'SHA-256'},km,{name:'AES-GCM',length:256},false,['decrypt']);
    let pt; try { pt=await crypto.subtle.decrypt({name:'AES-GCM',iv:b(j.iv)},key,b(j.ct)); } catch(e){ throw 2; }
    if (j.gz) pt=await new Response(new Blob([pt]).stream().pipeThrough(new DecompressionStream('gzip'))).arrayBuffer();
    const o=JSON.parse(new TextDecoder().decode(pt)); if(!o||o.v!==2||!o.days) throw 1; o.rescueDone=1; S=migrate(o); avatarCache.clear(); lastProg=snapshotProgress(); lastGame=gameBase(true); commit({skipXp:true}); confetti(); render(); toast(`🛟 ${Object.keys(S.days).length} days restored`); }
  catch(e){ if (btn) btn.textContent='Restore'; toast(e===2?'Wrong code — check the dashes and the number':e===1?'The rescue copy isn’t in this build yet':'Restore failed: '+String(e&&e.message||e).slice(0,60)); } }

/* b238: what's eating the budget — one check period at a time, by category, then by place, then each charge */
const SCIC={food:'🍔',ride:'🚗',shop:'🛍️',fun:'🎟️',subs:'🔁',health:'💊',care:'💈',cash:'🏧',car:'🅿️',pets:'🐾',travel:'✈️',people:'🤝',other:'❓',bills:'🧾'};
let eatP=0, eatOpen=null;
function eatPeriods(){ const got=S.money.checks.filter(c=>c.got).map(c=>({d:c.gotOn||c.d,c})).sort((a,b)=>a.d.localeCompare(b.d)), nx=S.money.checks.filter(c=>!c.got).map(c=>c.d).sort()[0];
  const out=[]; for (let i=got.length-1;i>=0&&out.length<4;i--){ const a=got[i].d, b=i===got.length-1?(nx||addDays(a,14)):got[i+1].d; out.push({a,b,budget:flexForCheck(got[i].c),cur:i===got.length-1}); } return out; }
function eatCard(){ const P=eatPeriods(); if (!P.length) return ''; eatP=Math.min(eatP,P.length-1); const p=P[eatP];
  const tx=S.money.budget.txns.filter(t=>t.d>=p.a&&t.d<p.b&&isSpendTx(t)), spent=tx.reduce((a,t)=>a-t.amt,0), over=spent-p.budget;
  const days=Math.max(1,daysBetween(p.a,p.b)), gone=p.cur?Math.min(days,Math.max(1,daysBetween(p.a,TODAY)+1)):days, pace=p.budget*gone/days, ahead=spent-pace;
  const by={}; for (const t of tx){ const k=t.sc||spendCat(t); (by[k] ||= []).push(t); }
  const cats=Object.entries(by).map(([k,T])=>{ const tot=T.reduce((a,t)=>a-t.amt,0), pl={}; for (const t of T){ const n=cleanDesc(t.desc)||'Unknown'; (pl[n] ||= {n,tot:0,T:[]}); pl[n].tot-=t.amt; pl[n].T.push(t); } return {k,tot,n:T.length,places:Object.values(pl).sort((a,b)=>b.tot-a.tot)}; }).sort((a,b)=>b.tot-a.tot);
  // which categories cause the overage: the biggest ones whose sum covers it
  const blame=[]; if (over>0.5){ let acc=0; for (const c of cats){ blame.push(c.k); acc+=c.tot; if (acc>=over) break; } }
  const head = over>0.5 ? `<b style="color:var(--bad)">${money0(over)} over</b> · ${blame.slice(0,2).map(k=>`${SCIC[k]||''} ${esc((SCATS[k]||k).split(' &')[0])} ${money0(by[k].reduce((a,t)=>a-t.amt,0))}`).join(' + ')}${blame.length>2?' + more':''} did it`
    : p.cur && ahead>0.5 ? `<b style="color:var(--warn)">${money0(ahead)} ahead of pace</b> · day ${gone} of ${days}, should be at ${money0(pace)}`
    : `<b style="color:var(--good)">${money0(Math.max(0,p.budget-spent))} under</b>${p.cur?` · day ${gone} of ${days}`:''}`;
  const mx=Math.max(p.budget, ...cats.map(c=>c.tot), 1);
  return `<div class="card sec eat"><div class="row between" style="align-items:center"><span class="tag">What's using your ${money0(p.budget)}</span><div class="row" style="gap:4px;align-items:center"><button class="btn ghost sm" onclick="eatP=Math.min(${P.length-1},eatP+1);eatOpen=null;render()" ${eatP>=P.length-1?'disabled':''} aria-label="Earlier check">‹</button><span class="sub num" style="min-width:86px;text-align:center">${nice(p.a)} → ${nice(addDays(p.b,-1))}</span><button class="btn ghost sm" onclick="eatP=Math.max(0,eatP-1);eatOpen=null;render()" ${eatP===0?'disabled':''} aria-label="Later check">›</button></div></div>
    <div class="eat-h">${head}</div>
    <div class="eat-bar"><i style="width:${Math.min(100,spent/Math.max(spent,p.budget)*100)}%;background:${over>0.5?'var(--bad)':'var(--good)'}"></i><s style="left:${Math.min(100,p.budget/Math.max(spent,p.budget)*100)}%"></s></div>
    <div class="sub num" style="font-size:12px;margin:4px 0 10px">${money0(spent)} spent of ${money0(p.budget)} · ${tx.length} charges</div>
    ${cats.length?`<div class="eat-rows">${cats.map(c=>{ const open=eatOpen===c.k, bl=blame.includes(c.k);
      return `<div class="eat-r ${bl?'bl':''}"><button class="eat-rh" onclick="eatOpen=${open?'null':`'${c.k}'`};render()"><span class="eat-i">${SCIC[c.k]||'•'}</span><span class="eat-n"><b>${esc(SCATS[c.k]||c.k)}</b><small>${c.n}× · ${c.places.slice(0,2).map(x=>esc(x.n)).join(', ')}${c.places.length>2?'…':''}</small></span><b class="num">${money0(c.tot)}</b><span class="eat-pc num">${p.budget>0&&c.tot/p.budget<=9.99?Math.round(c.tot/p.budget*100)+'%':''}</span></button>
        <div class="eat-b"><i style="width:${c.tot/mx*100}%"></i></div>
        ${open?`<div class="eat-pl">${c.places.map(x=>`<div class="row between"><span>${esc(x.n)}${x.T.length>1?` <span class="sub">×${x.T.length}</span>`:''}</span><b class="num">${money0(x.tot)}</b></div><div class="eat-tx">${x.T.sort((a,b)=>b.d.localeCompare(a.d)).map(t=>`<span>${nice(t.d)} <b class="num">${money0(-t.amt)}</b>${c.k==='other'?`<select class="inp eat-sel" onchange="if(this.value==='_w')setTxnCat('${t.id}','deduct');else if(this.value==='_b')setTxnCat('${t.id}','fixed');else setTxnScat('${t.id}',this.value)" aria-label="Tag this charge"><option>tag…</option>${Object.entries(SCATS).filter(([k])=>!/^(other|groc|work|bills)$/.test(k)).map(([k,v])=>`<option value="${k}">${esc(v)}</option>`).join('')}<option value="_b">Bill (not spending)</option><option value="_w">Write-off</option></select>`:''}</span>`).join('')}</div>`).join('')}</div>`:''}</div>`; }).join('')}</div>`:`<div class="empty">${p.cur?'No spending since this check landed yet.':'No spending in this period.'}</div>`}
    <div class="help keep" style="margin-top:8px">Tap a category to see each place and charge — tag anything in Other. Groceries, bills and write-offs don't count here.</div></div>`; }

/* b239: Capital One Business Basic Checking — the agency pays in, tax money stays (it covers the $2,000 minimum), bills + spending are drawn to BofA */
function bizS(){ const s=S.money.s; return (s.biz ||= {on:false, dep:false, floor:2000, fee:15, apy:3.5}); }
function bizAcct(){ return (S.money.budget?.accounts||[]).find(a=>/business|basic checking|enhanced checking/i.test(a.name||'') && !/360/.test(a.name||'')) || null; }
function bizBal(){ const a=bizAcct(); return a&&a.bal!=null ? a.bal : null; }
// a year of month-ends: tax money builds every check, the IRS is paid on Apr 15, then the emergency fund refills the minimum
function bizSim(){ const B=bizS(), P=projection(); let bal=bizBal() ?? 0, paidTax=false; const pts=[];
  for (const r of P.rows.filter(r=>r.d<=addDays(TODAY,370))){ if (!paidTax && r.d>TAX_CATCHUP_BY){ bal=0; paidTax=true; } bal += (r.tax||0) + (paidTax ? Math.min(Math.max(0,B.floor-bal), Math.max(r.efAdd||0, r.house||0, r.ret||0, 0)) : 0); pts.push([r.d,bal]); }
  const months=[]; let [y,mo]=TODAY.split('-').map(Number);
  for (let i=0;i<12;i++){ const k=`${y}-${String(mo).padStart(2,'0')}`, end=k+'-31', taxDue=!paidTax&&false; let v=bizBal() ?? 0; for (const [d,b] of pts) if (d<=end) v=b; if (k+'-01'>TAX_CATCHUP_BY && !pts.some(([d])=>d>TAX_CATCHUP_BY&&d<=end)) v=0; months.push([k,v]); if (++mo>12){ mo=1; y++; } }
  // Capital One waives the fee when the 30-day OR 90-day average ledger balance is at least $2,000 (whichever is greater)
  const biz=months.map(([k,v])=>[k,Math.min(v,B.floor)]), avg3=i=>{ const w=biz.slice(Math.max(0,i-2),i+1); return w.reduce((a,[,b])=>a+b,0)/w.length; }, feeMonths=biz.filter(([,b],i)=>Math.max(b,avg3(i))<B.floor-0.5).length, interest=biz.reduce((a,[,b])=>a+b*(B.apy/100)/12,0);
  return {months:biz, feeMonths, fees:feeMonths*B.fee, interest:Math.round(interest), withSavings:12*B.fee}; }
function bizLine(){ const B=bizS(); if (!B.on) return ''; const b=bizBal(); if (b==null) return ' · Business: not in the bank feed yet'; return b>=B.floor?` · Business ${money0(b)} ✓ no fee`:` · <span style="color:var(--warn)">Business ${money0(b)} · ${money0(B.floor-b)} under the minimum</span>`; }
function bizToggle(k){ const B=bizS(); B[k]=!B[k]; if (k==='on'&&!B.on) B.dep=false; commit({skipXp:true}); }
function bizCard(){ const B=bizS(), b=bizBal(), V=bizSim(), net=V.withSavings-V.fees-V.interest;
  return `<div class="card sec" id="bizAll"><div class="hdr"><h2>🏢 Business checking</h2><span class="sub">Capital One · Basic</span></div>
    <div class="biz-steps">${[['on','Opened it',B.on],['dep',(ME.ag+" pays into it"),B.dep],['sep','SEP-IRA opened',!!S.money.s.sepFrom]].map(([k,l,on])=>`<button class="check ${on?'on':''}" onclick="${k==='sep'?'sepToggle()':`bizToggle('${k}')`}" ${k==='dep'&&!B.on?'disabled':''}><div class="box">${on?'✓':''}</div><div class="txt">${l}</div></button>`).join('')}</div>
    ${B.on?`<div class="biz-bal"><b class="num">${b==null?'—':money0(b)}</b><span>${b==null?'link it in Era so the app can see it':b>=B.floor?'above the $2,000 minimum · no fee':`${money0(B.floor-b)} under the minimum · $15 fee this month`}</span></div><div class="lo-bar" style="margin:6px 0 10px"><i style="width:${b==null?0:Math.min(100,b/B.floor*100)}%;background:${b!=null&&b>=B.floor?'var(--good)':'var(--warn)'}"></i></div>`:''}
    <div class="tag" style="margin:4px 0 6px">Next 12 months</div>
    <div class="lo-sum" style="border:0;padding:0;margin:0"><div><small>Fee months</small><b class="num">${V.feeMonths}</b><em>${money0(V.fees)} in fees</em></div><div><small>Interest given up</small><b class="num">${money0(V.interest)}</b><em>$2,000 not earning ${B.apy}%</em></div><div class="lo-safe"><small>vs paying the fee</small><b class="num" style="color:${net>=0?'var(--good)':'var(--bad)'}">${net>=0?'+':'−'}${money0(Math.abs(net))}</b><em>${net>=0?'cheaper':'costs more'}</em></div></div>
    <div class="biz-mo">${V.months.map(([k,v])=>`<i title="${k}: ${money0(v)}" style="height:${Math.max(6,v/B.floor*44)}px;background:${v>=B.floor-0.5?'var(--good)':'var(--warn)'}"></i>`).join('')}</div><div class="biz-ml"><span>${nice(V.months[0][0]+'-01').replace(/ \d+$/,'')}</span><span>green = above $2,000 · fee uses the 30/90-day average</span><span>${nice(V.months[11][0]+'-01').replace(/ \d+$/,'')}</span></div>
    <div class="help keep" style="margin-top:8px">How it works: ${ME.ag} pays into Business. Tax money tops Business up to $2,000 (it has to sit until the IRS anyway); the rest of the tax goes to Tax Buffer savings so it keeps earning. Bills + spending get drawn to BofA. Cards, savings and the SEP-IRA are paid straight from Business — the SEP pulls from Business at ${ME.broker}, so mark the tax year each time.</div></div>`; }

let moneyTab = 'now';
function setMoneyTab(t){ moneyTab=MONEY_ALIAS[t]||t; render(); }
const MONEY_ALIAS={waterfall:'now', income:'now', budget:'spending', tips:'spending', bills:'accounts', plan:'now', deduct:'taxes', overview:'now'};
function moneyTabs(){ return `<div class="seg sec" style="display:flex;width:100%;overflow:hidden">${[['now','Now'],['accounts','Accounts'],['spending','Spending'],['taxes','Taxes']].map(([k,l])=>`<button class="${moneyTab===k?'on':''}" style="flex:1;min-width:0;padding:9px 2px;font-size:13px;white-space:nowrap" onclick="setMoneyTab('${k}')">${l}</button>`).join('')}</div><button class="btn ghost sm sec rc-btn" onclick="receiptOpen()">📷 Scan receipt</button>`; }
let bSearch='', bCatF='', txOpen=null, txN=30;
let bPer='month';
const txInPer = (t,m) => bPer==='month' ? t.d.startsWith(m) : bPer==='90' ? t.d>=addDays(TODAY,-90) : bPer==='year' ? t.d.startsWith(TODAY.slice(0,4)) : true;
const txDead = t => t.cat==='ignore'||t.cat==='transfer';
// one filter for everything: budget buckets (b:), what it was spent on (s:), or one merchant (m:)
function txMatch(t){ const f=bCatF||''; if (!f) return true; const [k,v]=f.includes(':')?f.split(/:(.*)/s):['b',f];
  if (k==='b') return t.cat===v; if (k==='s') return t.amt<0 && !txDead(t) && (t.sc||spendCat(t))===v; if (k==='m') return merchKey(t.desc)===v; return true; }
function txRows(m){ const q=bSearch.trim().toLowerCase(); return S.money.budget.txns.filter(t=>txInPer(t,m) && txMatch(t) && (!q||t.desc.toLowerCase().includes(q))).sort((a,b)=>b.d.localeCompare(a.d)); }
function txSum(m){ const R=txRows(m), out=R.filter(t=>t.amt<0&&!txDead(t)).reduce((a,t)=>a-t.amt,0), inn=R.filter(t=>t.amt>0&&!txDead(t)).reduce((a,t)=>a+t.amt,0); return `${R.length} rows${out?` · <b class="num">−${money0(out)}</b> out`:''}${inn?` · <b class="num" style="color:var(--good)">+${money0(inn)}</b> in`:''}`; }
function txFilter(v){ bCatF=v; txN=30; render(); }
// 2) subscriptions & recurring bills, found from the bank feed
const merchKey = d => { let x=String(d||'').toUpperCase().replace(/^(SQ|TST|SP|PP|DD|IC|UEP)\s*\*\s*/,'').replace(/^(PAYPAL|POS|ACH|DEBIT|PURCHASE|RECURRING|CHECKCARD|CKCD)\b\s*\*?\s*/,'').replace(/APPLE\.COM\/BILL|APPLE\.COM BILL|ITUNES\.COM/,'APPLE').replace(/[*#0-9.\/\\_:,;'&()-]+/g,' ').replace(/\b(WWW|COM|INC|LLC|CO|USA|US|ONLINE|PAYMENT|PMT|BILL|MEMBERSHIP|MONTHLY|AUTOPAY|RECURRING|SUBSCRIPTION|DES|ID|INDN|WEB|PPD|CA|NY|IL|CHICAGO|P)\b/g,' ').replace(/\s+/g,' ').trim(); const w=x.split(' '); return (w[0]&&w[0].length>=4&&!/^(THE|AMZN|AMAZON|GOOGLE|CASH|CITY|VILLAGE|BANK|CAPITAL|DISCOVER|NORTH|SOUTH|EAST|WEST|SAINT|PARK|STATE|FIRST)$/.test(w[0])) ? w[0] : (w.slice(0,2).join(' ')||'?'); };
const subName = d => { let x=String(d||'').split(/\s+DES:|\s+ID:/)[0].replace(/\(?recurring\)?|\bmonthly\b|\bP[A-Z0-9]{6,}\b|\b\d{3,}\b|\s[A-Z]{2}$/gi,'').replace(/\s{2,}/g,' ').trim(); x=x.toLowerCase().replace(/\b[a-z]/g,c=>c.toUpperCase()); return x.slice(0,30)||String(d).slice(0,30); };
let _subsK=null, _subsV=null;
function subsList(){ const T=S.money.budget.txns; let h=T.length; for (const t of T) h=(Math.imul(h,31)+(t.amt*100|0)+(t.cat?t.cat.length*13+t.cat.charCodeAt(0):0)+(t.sc?t.sc.length*7+t.sc.charCodeAt(0):0)+(t.desc?t.desc.length:0)+(t.d?t.d.charCodeAt(8)*10+t.d.charCodeAt(9):0))|0;
  let ref=TODAY; try { ref=bankThrough()||TODAY; } catch(e){}
  const k=h+'|'+TODAY+'|'+ref+'|'+JSON.stringify(S.money.subHide||{}); if (k===_subsK && _subsV) return _subsV;
  _subsK=k; return (_subsV=subsList0()); }
function subsList0(){ return (()=>{ const hide=S.money.subHide||{}, ref=(()=>{ try { return bankThrough()||TODAY; } catch(e){ return TODAY; } })(), since=addDays(ref,-400), G={};
  for (const t of S.money.budget.txns){ if (t.amt>=0 || t.d<since || txDead(t) || t.cat==='income' || /LATE FEE|INTEREST CHARGE|FINANCE CHARGE|OVERDRAFT/i.test(t.desc)) continue; const sc=t.sc||spendCat(t); if (['food','groc','ride','people','cash','fun','travel','work'].includes(sc) && sc!=='subs') continue; (G[merchKey(t.desc)] ||= []).push(t); }
  const out=[];
  for (const [k,L] of Object.entries(G)){ if (hide[k]) continue; L.sort((a,b)=>a.d.localeCompare(b.d)); const sc=L.map(t=>t.sc||spendCat(t)).sort((a,b)=>L.filter(t=>(t.sc||spendCat(t))===b).length-L.filter(t=>(t.sc||spendCat(t))===a).length)[0];
    const amts=L.map(t=>-t.amt).sort((a,b)=>a-b), med=amts[Math.floor(amts.length/2)], steady=amts.filter(a=>Math.abs(a-med)<=Math.max(2,med*.2)).length/amts.length;
    const gaps=L.slice(1).map((t,i)=>daysBetween(L[i].d,t.d)).filter(g=>g>2).sort((a,b)=>a-b), gap=gaps.length?gaps[Math.floor(gaps.length/2)]:0;
    const cad = gap>=25&&gap<=35?'monthly':gap>=6&&gap<=8?'weekly':gap>=13&&gap<=16?'every 2 weeks':gap>=85&&gap<=95?'quarterly':gap>=350&&gap<=380?'yearly':null;
    const last=L[L.length-1], active=cad && daysBetween(last.d,ref) <= gap*1.6+5, rec=L.some(t=>/RECURRING|SUBSCRIPTION|MEMBERSHIP/i.test(t.desc));
    if (!(active && steady>=.6 && L.length>=2) && !((sc==='subs'||rec) && daysBetween(last.d,ref)<=45)) continue;
    const per=cad==='weekly'?52/12:cad==='every 2 weeks'?26/12:cad==='quarterly'?1/3:cad==='yearly'?1/12:1, amt=-last.amt;
    out.push({k, name:subName(last.desc), amt, cad:cad||'new', last:last.d, next:cad?addDays(last.d,gap):'', mo:amt*per, sc, n:L.length, bill:sc==='bills'||(!rec&&(sc==='car'||(last.cat==='fixed'&&sc!=='subs')))}); }
  return out.sort((a,b)=>b.mo-a.mo); })(); }
function subHide(k){ (S.money.subHide ||= {})[k]=TODAY; commit({skipXp:true}); toastAct('Removed from the list','Undo',()=>{ delete S.money.subHide[k]; commit({skipXp:true}); }); }
let subShowBills=false;
function subsCard(){ try { const all=subsList(), L=all.filter(x=>subShowBills||!x.bill), mo=L.reduce((a,x)=>a+x.mo,0);
  if (!all.length) return '';
  return `<div class="card sec subs-c"><div class="hdr"><h2>🔁 Subscriptions</h2><span class="sub"><b class="num">${money0(mo)}</b>/mo · ${money0(mo*12)}/yr</span></div>
    <div class="seg" style="display:flex;margin-bottom:8px"><button class="${subShowBills?'':'on'}" style="flex:1" onclick="subShowBills=false;render()">Subscriptions · ${all.filter(x=>!x.bill).length}</button><button class="${subShowBills?'on':''}" style="flex:1" onclick="subShowBills=true;render()">+ Recurring bills · ${all.length}</button></div>
    ${L.map(x=>`<div class="sub-r"><button class="sub-m" onclick="bCatF='m:${esc(x.k).replace(/'/g,'')}';bPer='all';bFoldOpen=true;txN=30;render();setTimeout(()=>document.getElementById('txList')?.scrollIntoView({block:'start',behavior:'smooth'}),80)"><span><b>${esc(x.name)}</b><small>${x.cad}${x.next?` · next ~${nice(x.next)}`:''} · last ${nice(x.last)}</small></span><b class="num">${money0(x.amt)}</b></button><button class="x" title="Not a subscription / cancelled" aria-label="Remove from list" onclick="subHide('${esc(x.k).replace(/'/g,'')}')">✕</button></div>`).join('')||'<div class="empty">🔍 None found</div>'}
    <div class="help keep" style="margin-top:8px">Found from your bank: same merchant, similar amount, on a schedule. Tap one to see every charge · ✕ if it’s cancelled or not a subscription.</div></div>`; } catch(e){ return ''; } }

function txListHtml(m){ const rows=txRows(m), show=rows.slice(0,txN);
  return (show.map(t=>{ const open=txOpen===t.id, dim=t.cat==='ignore'||t.cat==='transfer';
    return `<div class="txr ${open?'open':''}" data-hold="txn:${t.id}" style="${dim?'opacity:.55':''}"><button class="txh" onclick="txOpen=txOpen==='${t.id}'?null:'${t.id}';txPaint()"><span class="txd"><b>${esc(t.desc)}</b><small>${nice(t.d)} · ${esc(t.acct)} · ${BCATS[t.cat]||t.cat}${t.amt<0&&!dim?' · '+(SCATS[t.sc||spendCat(t)]||''):''}</small></span><b class="num" style="${t.amt>0?'color:var(--good)':''}">${t.amt<0?'−':'+'}$${Math.abs(t.amt).toFixed(2)}</b></button>
      ${open?`<div class="txe"><label>Budget<select class="inp" onchange="setTxnCat('${t.id}',this.value)">${Object.entries(BCATS).map(([k,l])=>`<option value="${k}" ${t.cat===k?'selected':''}>${l}</option>`).join('')}</select></label>${t.amt<0&&!dim?`<label>Spent on<select class="inp" onchange="setTxnScat('${t.id}',this.value)">${Object.entries(SCATS).map(([k,l])=>`<option value="${k}" ${(t.sc||spendCat(t))===k?'selected':''}>${l}</option>`).join('')}</select></label>`:''}<button class="btn danger sm" onclick="delTxn('${t.id}')">Delete</button></div>`:''}</div>`; }).join('') || '<div class="empty">🔍 No matches</div>')
    + (rows.length>txN?`<button class="btn ghost sm" style="margin-top:10px;width:100%;justify-content:center" onclick="txN+=30;txPaint()">Show more · ${rows.length-txN} left</button>`:''); }
function txPaint(){ const el=document.getElementById('txList'); if(el) el.innerHTML=txListHtml(bMonth||TODAY.slice(0,7)); const c=document.getElementById('txCount'); if(c) c.textContent=txRows(bMonth||TODAY.slice(0,7)).length+' rows'; const sm=document.getElementById('txSum'); if (sm) sm.innerHTML=txSum(bMonth||TODAY.slice(0,7))+(bCatF?` · <button class="linkbtn" onclick="txFilter('')">clear filter</button>`:''); }
const isGrocTx = t => (t.sc||spendCat(t))==='groc';
const isSpendTx = t => t.cat==='flex' && t.amt<0 && !isGrocTx(t);
function flexNow(){ const s=S.money.s, got=S.money.checks.filter(c=>c.got).sort((a,b)=>(a.gotOn||a.d).localeCompare(b.gotOn||b.d)), last=got[got.length-1]; if(!last) return null;
  const since=last.gotOn||last.d, earned=flexForCheck(last), tx=S.money.budget.txns.filter(t=>t.d>=since), spentTx=tx.filter(isSpendTx), spent=spentTx.reduce((a,t)=>a-t.amt,0), next=S.money.checks.filter(c=>!c.got).sort((a,b)=>a.d.localeCompare(b.d))[0];
  const end = next ? next.d : addDays(since,14), days=Math.max(1,daysBetween(since,end)), daysLeft=Math.max(1,daysBetween(TODAY,end));
  const grocSpent=tx.filter(t=>t.cat==='flex'&&t.amt<0&&isGrocTx(t)).reduce((a,t)=>a-t.amt,0), grocBudget=s.grocW*days/7;
  return {last, since, earned, spent, left:earned-spent, next, end, days, daysLeft, spentTx, grocSpent, grocBudget}; }
let bFoldOpen=false;
function vBudget(){
  const B = S.money.budget, s = S.money.s, F = flexNow();
  const months = [...new Set(B.txns.map(t=>t.d.slice(0,7)))].sort().reverse(); const showM = bMonth || TODAY.slice(0,7);
  const accts = ['BofA','Capital One Savor','Discover','Cash'];
  const pct = F && F.earned ? clamp(F.spent/F.earned,0,1) : 0;
  return `
  ${spendCard(F, true)}${subsCard()}${eatCard()}
  <details class="card sec fold" ${bFoldOpen?'open':''} ontoggle="bFoldOpen=this.open"><summary><span>Where it went · transactions</span><span class="sub">›</span></summary><div class="more-in">
  ${(()=>{ const m = bMonth || TODAY.slice(0,7); const bd = spendingBreakdown(m); const label = parseD(m+'-01').toLocaleDateString('en-US',{month:'long',year:'numeric'}); const inc = B.txns.filter(t=>t.cat==='income'&&t.d.startsWith(m)).reduce((a,t)=>a+t.amt,0);
    return `<div class="card sec"><div class="hdr"><h2>Where it went</h2><div class="row" style="gap:6px;align-items:center"><button class="btn ghost sm" onclick="bMonthShift(-1)">‹</button><b style="min-width:120px;text-align:center">${label}</b><button class="btn ghost sm" onclick="bMonthShift(1)" ${m>=TODAY.slice(0,7)?'disabled':''}>›</button></div></div>
      ${(()=>{ const mt=B.txns.filter(t=>t.d.startsWith(m)&&t.amt<0), sp=mt.filter(isSpendTx).reduce((a,t)=>a-t.amt,0), bl=mt.filter(t=>t.cat==='fixed').reduce((a,t)=>a-t.amt,0), gr=mt.filter(t=>t.cat==='flex'&&isGrocTx(t)).reduce((a,t)=>a-t.amt,0); return `<div class="home3" style="margin-bottom:6px"><div><b class="num">${money0(sp)}</b><small>spending money</small></div><div><b class="num">${money0(bl)}</b><small>rent & bills</small></div><div><b class="num">${money0(gr)}</b><small>groceries</small></div></div><div class="help keep" style="margin-bottom:14px">Only the first counts toward your budget.</div>`; })()}
      ${bd.total ? `<div class="donut"><svg viewBox="0 0 150 150" role="img" aria-label="Spending by category, ${label}"><circle cx="75" cy="75" r="56" fill="none" stroke="var(--card2)" stroke-width="18"/>${bd.arcs}<text x="75" y="71" text-anchor="middle" font-family="Inter, sans-serif" font-weight="700" font-size="17" fill="var(--fg)">${money0(bd.total)}</text><text x="75" y="88" text-anchor="middle" font-size="10" fill="var(--muted)" letter-spacing=".06em">${bd.rows.length} CATEGORIES</text></svg>
        <div class="legend">${bd.rows.map(([k,v])=>`<div class="lg" onmouseenter="document.querySelectorAll('.arc').forEach(a=>a.style.opacity=a.dataset.k===(${JSON.stringify(k)})||(a.dataset.k==='_rest'&&!${JSON.stringify(bd.segs.map(x=>x[0]))}.includes(${JSON.stringify(k)}))?'1':'.3')" onmouseleave="document.querySelectorAll('.arc').forEach(a=>a.style.opacity='1')"><span class="sw" style="background:${bd.colorOf(k)}"></span><span style="min-width:0"><span>${SCATS[k]||k}</span><div class="bar" style="width:${Math.max(4,Math.round(v/bd.total*100))}%;background:${bd.colorOf(k)};border-radius:2px"></div></span><span style="text-align:right"><b class="num">${money0(v)}</b><br><small class="num">${Math.round(v/bd.total*100)}%</small></span></div>`).join('')}</div></div>` : '<div class="empty">🧊 No spending yet this month</div>'}
      <div class="help keep" style="margin-top:10px">Spending money + groceries only. Tap a row below to re-tag. Wrong bucket? Tap a row below to change its category.</div></div>`; })()}
  <div class="card sec"><div class="hdr"><h2>Transactions</h2><span class="sub" id="txCount">${txRows(showM).length} rows</span></div>
    <div class="row" style="gap:8px;flex-wrap:nowrap;margin-bottom:10px"><input class="inp" style="flex:1;min-width:0" type="search" placeholder="Search ${bPer==='month'?parseD(showM+'-01').toLocaleDateString('en-US',{month:'long'}):'all'}" value="${esc(bSearch)}" oninput="bSearch=this.value;txN=30;txPaint()" aria-label="Search transactions"><select class="inp" style="width:auto;max-width:150px" onchange="txFilter(this.value)" aria-label="Category"><option value="">All categories</option>${bCatF.startsWith('m:')?`<option value="${esc(bCatF)}" selected>${esc(bCatF.slice(2))}</option>`:''}<optgroup label="Spent on">${Object.entries(SCATS).map(([k,l])=>`<option value="s:${k}" ${bCatF==='s:'+k?'selected':''}>${l}</option>`).join('')}</optgroup><optgroup label="Budget bucket">${Object.entries(BCATS).map(([k,l])=>`<option value="b:${k}" ${(bCatF==='b:'+k||bCatF===k)?'selected':''}>${l}</option>`).join('')}</optgroup></select></div>
    <div class="seg" style="display:flex;margin-bottom:8px">${[['month','Month'],['90','90 days'],['year',TODAY.slice(0,4)],['all','All']].map(([k,l])=>`<button class="${bPer===k?'on':''}" style="flex:1" onclick="bPer='${k}';txN=30;render()">${l}</button>`).join('')}</div>
    <div class="sub" id="txSum" style="font-size:12.5px;margin-bottom:8px">${txSum(showM)}${bCatF?` · <button class="linkbtn" onclick="txFilter('')">clear filter</button>`:''}</div>
    <div id="txList">${txListHtml(showM)}</div>
    ${months.filter(m=>m!==showM).length?infold('bmonths','Other months',`${months.length-(months.includes(showM)?1:0)}`,`<div class="stack" style="gap:6px">${months.filter(m=>m!==showM).map(m=>{ const tx=B.txns.filter(t=>t.d.startsWith(m)); const fl=tx.filter(t=>t.cat==='flex').reduce((a,t)=>a+Math.abs(t.amt),0); return `<button class="piece" style="padding:10px 12px" onclick="bMonth='${m}';txN=30;txOpen=null;render()"><div class="row between"><b>${parseD(m+'-01').toLocaleDateString('en-US',{month:'long',year:'numeric'})}</b><span class="sub">flex ${money0(fl)} · ${tx.length} ›</span></div></button>`; }).join('')}</div>`):''}
  </div>
  <div class="card sec" style="padding:4px 18px">${infold('bimp','Import a statement or add by hand','fallback',`<div class="help keep" style="margin-bottom:8px">Bank of America: Accounts → Download → CSV. Capital One: Transactions → Download → CSV. Discover: Activity → Download → CSV. Paste the whole file; the header row is found automatically and rides, Uber Eats, transit and hotels are flagged as deductible candidates.</div>
    <div class="row" style="gap:8px;margin-bottom:8px;flex-wrap:wrap"><select id="csvAcct" class="inp"><option value="">Detect account from format</option>${accts.map(a=>`<option>${a}</option>`).join('')}</select><button class="btn" onclick="importCsv()">Import CSV</button></div>
    <textarea id="csvBox" class="inp" style="width:100%;min-height:90px;font-family:monospace;font-size:12px" placeholder="Date,Description,Amount,Running Bal.&#10;09/16/2026,&quot;UBER *TRIP&quot;,-59.93,…"></textarea>
    <form onsubmit="return addTxnManual(event)" class="row" style="gap:6px;margin-top:10px;flex-wrap:wrap"><input id="txD" type="date" class="inp" value="${TODAY}"><input id="txDesc" class="inp" style="flex:1;min-width:140px" placeholder="Manual entry — description"><input id="txAmt" class="inp num" style="width:90px" placeholder="$"><select id="txAcct" class="inp">${accts.map(a=>`<option>${a}</option>`).join('')}</select><button class="btn ghost sm" type="submit">+ Add</button></form>`)}</div></div></details>`;
}
let dedFilter = 'review';
function setDedFilter(f){ dedFilter=f; render(); }
function dedVisible(){ const D=S.money.budget.deductibles; return D.filter(x => dedFilter==='review' ? !x.ok : dedFilter==='modeling' ? DCAT_BIZ[x.cat]==='Modeling' : dedFilter==='datum' ? x.cat==='datum' : dedFilter==='ok' ? x.ok : true); }
function dedBulk(ok){ const vis=dedVisible(); for (const x of vis) x.ok=ok; commit({skipXp:true}); toast(`${vis.length} row${vis.length===1?'':'s'} ${ok?'confirmed':'cleared'}`); }
// press a box and drag down the column: every row you pass takes the state of the first one you pressed
let dedDrag = null;
function dedDown(ev, id){ ev.preventDefault(); const x=S.money.budget.deductibles.find(x=>x.id===id); if(!x) return; dedDrag = {to:!x.ok, touched:new Set([id])}; x.ok = dedDrag.to; if (!x.ok) x.noAuto=1; dedPaint(id, dedDrag.to); try{ ev.currentTarget.setPointerCapture(ev.pointerId); }catch(e){} }
function dedMove(ev){ if(!dedDrag) return; const el=document.elementFromPoint(ev.clientX, ev.clientY); const box=el?.closest?.('[data-ded]'); if(!box) return; const id=box.dataset.ded; if(dedDrag.touched.has(id)) return; dedDrag.touched.add(id); const x=S.money.budget.deductibles.find(x=>x.id===id); if(x){ x.ok=dedDrag.to; dedPaint(id, dedDrag.to); } }
function dedUp(){ if(!dedDrag) return; const n=dedDrag.touched.size; dedDrag=null; commit({skipXp:true}); if(n>1) toast(`${n} rows updated`); }
function dedPaint(id, ok){ const box=document.querySelector(`[data-ded="${id}"]`); if(!box) return; box.classList.toggle('on', ok); const bx=box.querySelector('.box'); if (bx) bx.textContent = ok?'✓':''; const tr=box.closest('tr'); if(tr) tr.style.background = ok?'':'rgba(245,197,66,.07)'; }
let dedOpen=null, dedN=20;
function vDeduct(){
  const D = S.money.budget.deductibles.slice().sort((a,b)=>b.d.localeCompare(a.d));
  const ok = D.filter(x=>x.ok), review = D.filter(x=>!x.ok);
  const tot = ok.reduce((a,x)=>a+x.amt,0), totAll = D.reduce((a,x)=>a+x.amt,0), ag = ok.filter(x=>x.netted).reduce((a,x)=>a+x.amt,0);
  const byCat = Object.keys(DCATS).map(k=>[k, ok.filter(x=>x.cat===k).reduce((a,x)=>a+x.amt,0)]).filter(([,v])=>v>0);
  const byQ = {}; for (const x of ok) byQ[quarterOf(x.d)] = (byQ[quarterOf(x.d)]||0)+x.amt;
  const accts = ['BofA','Capital One Savor','Discover','Cash'];
  const vis = dedVisible().slice().sort((a,b)=>b.d.localeCompare(a.d)), show = vis.slice(0,dedN); let cur=null;
  const msum = {}; for (const x of vis) msum[x.d.slice(0,7)] = (msum[x.d.slice(0,7)]||0)+x.amt;
  const chips = [['review',`To review · ${review.length}`],['ok',`Confirmed · ${ok.length}`],['modeling','Modeling'],['datum','Datum'],['all','All']];
  return `
  <div class="card sec">
    <div class="row between" style="align-items:flex-start;gap:10px"><div><div class="tag">Confirmed deductible</div><h2 class="num" style="font-size:34px;font-weight:800;letter-spacing:-.04em;color:var(--good)">${money0(tot)}</h2></div><button class="btn sm" onclick="copyDeductibles()">Copy CSV for CPA</button></div>
    <div class="home3" style="margin-top:12px"><div><b class="num">${money0((tot-ag)*S.money.s.taxRate)}</b><small>off your tax</small></div><div><b class="num" style="${review.length?'color:var(--warn)':''}">${review.length}</b><small>to review</small></div><div><b class="num">${money0(totAll-tot)}</b><small>unconfirmed</small></div></div>
    ${ag>0.5?`<div class="help keep note" style="margin-top:10px">🧾 ${money0(ag)} agency fees ${ME.ag} kept · already left out of your taxes</div>`:''}
    ${infold('dcat','By category',`${byCat.length}`,`<div class="stack" style="gap:6px">${byCat.map(([k,v])=>`<div class="row between" style="font-size:14px"><span>${DCATS[k]}</span><b class="num">${money0(v)}</b></div>`).join('')||'<div class="empty">🍃 None confirmed</div>'}</div>`)}
    ${infold('dq','By quarter','for estimated payments',`<div class="stack" style="gap:6px">${Object.entries(byQ).sort().map(([q,v])=>`<div class="row between" style="font-size:14px"><span>${q}</span><b class="num">${money0(v)}</b></div>`).join('')||'<div class="empty">—</div>'}</div>`)}
    ${infold('dadd','Add one by hand','cash fares, receipts',`<form onsubmit="return addDedManual(event)" class="row" style="gap:6px;flex-wrap:wrap"><input id="ddD" type="date" class="inp" value="${TODAY}"><input id="ddDesc" class="inp" style="flex:1;min-width:140px" placeholder="e.g. Uber home → ORD"><input id="ddAmt" class="inp num" style="width:90px" placeholder="$"><select id="ddCat" class="inp">${Object.entries(DCATS).map(([k,l])=>`<option value="${k}">${l}</option>`).join('')}</select><select id="ddAcct" class="inp">${accts.map(a=>`<option>${a}</option>`).join('')}</select><button class="btn" type="submit">+ Add</button></form>`)}
  </div>
  <div class="card sec" id="dedList"><div class="hdr"><h2>Ledger</h2><span class="sub">${vis.length} shown · ${money0(vis.reduce((a,x)=>a+x.amt,0))}</span></div>
    ${review.length>=3?`<button class="sg-open" style="margin-bottom:10px" onclick="dedSortOpen()"><span>🎮</span><b class="num">${review.length}</b> to sort<em>Play ›</em></button>`:''}
    <div class="tchips" style="margin-bottom:10px">${chips.map(([k,l])=>`<button class="${dedFilter===k?'on':''}" onclick="dedN=20;dedOpen=null;setDedFilter('${k}')">${l}</button>`).join('')}</div>
    ${vis.length?`<div class="row between" style="gap:8px;margin-bottom:8px;flex-wrap:nowrap"><span class="help" style="min-width:0">Tap a circle to confirm, or press and drag down to do a run. Tap a row to edit.</span><button class="btn ghost sm" style="white-space:nowrap" onclick="dedBulk(${dedFilter!=='ok'})">${dedFilter==='ok'?'Unconfirm all':'Confirm all'}</button></div>`:''}
    <div onpointermove="dedMove(event)" onpointerup="dedUp()" onpointercancel="dedUp()">${show.map(x=>{ const m=x.d.slice(0,7), hdr = m!==cur ? `<div class="row between" style="margin:12px 2px 6px"><span class="tag">${parseD(m+'-01').toLocaleDateString('en-US',{month:'long',year:'numeric'})}</span><span class="tag num">${money0(msum[m])}</span></div>` : ''; cur=m; const open=dedOpen===x.id, datum=String(x.txn||'').startsWith('datum:');
      return hdr+`<div class="txr ${open?'open':''}"><div class="dedh"><div class="check ${x.ok?'on':''}" data-ded="${x.id}" style="padding:6px;background:none;border:0;touch-action:none" onpointerdown="dedDown(event,'${x.id}')" role="checkbox" aria-checked="${!!x.ok}" aria-label="Confirm"><div class="box">${x.ok?'✓':''}</div></div><button class="txh" onclick="dedOpen=dedOpen==='${x.id}'?null:'${x.id}';render()"><span class="txd"><b>${esc(x.desc)}</b><small>${nice(x.d)} · ${esc(x.acct||'')} · ${DCATS[x.cat]||x.cat}${x.note?' · '+esc(x.note):''}</small></span><b class="num">$${x.amt.toFixed(2)}</b></button></div>
        ${open?`<div class="txe"><label>Category<select class="inp" onchange="setDed('${x.id}','cat',this.value)">${Object.entries(DCATS).map(([k,l])=>`<option value="${k}" ${x.cat===k?'selected':''}>${l}</option>`).join('')}</select></label><label>Note<input class="inp" value="${esc(x.note||'')}" placeholder="trip / job" onchange="setDed('${x.id}','note',this.value)"></label>${String(x.txn||'').startsWith('one:')?("<span class=\"sub\">From your "+ME.ag+" statement — upload a new statement to update it.</span>"):datum?'<span class="sub">◆ Mirrors Datum → Money; change it there.</span>':`<button class="btn danger sm" onclick="delDed('${x.id}')">Delete</button>`}</div>`:''}</div>`; }).join('') || `<div class="empty">${dedFilter==='review'?'Nothing to review. Everything is confirmed.':'Nothing here yet.'}</div>`}</div>
    ${vis.length>dedN?`<button class="btn ghost sm" style="margin-top:10px;width:100%;justify-content:center" onclick="dedN+=20;render()">Show more · ${vis.length-dedN} left</button>`:''}
    <div class="help" style="margin-top:10px">Only confirmed rows lower your tax gap. Rides default to "Uber / Lyft (other)" — switch them to the ORD or LGA category so the CPA sees the trip pattern.</div>
  </div>`;
}
/* ---- waterfall tab: landed-check to-dos, upcoming checks, auto-detected deposits ---- */
const r2 = n => Math.round((+n||0)*100)/100;
const MOVES = [['own','BofA checking','ownDraws','🏦'],['tax','Tax Buffer','taxBufNow','📊'],['ef','Emergency fund','efNow','🛡️'],['cards','Credit cards','cardsPaid','💳'],['old','Old tax bills (IRS / state)','','🧾'],['house','House fund','houseNow','🏠'],['ret','Retirement','rothYtd','🌱']];
function splitFor(c){ const s=S.money.s, r=waterfall(c.amt,{ef:bal('ef'),buf:0,cush:0,house:0,cards:cardDebt(),old:tdTotal(),behind:Math.max(0,taxBehind()-c.amt*s.taxRate),nLeft:1+S.money.checks.filter(x=>!x.got&&x.d<TAX_CATCHUP_BY).length,nextD:(S.money.checks.filter(x=>!x.got&&x.d>(c.gotOn||c.d)).map(x=>x.d).sort()[0]||null)},c.gotOn||c.d); const o={tax:r2(r.tax),ef:r2(r.efAdd),cu:r2(r.cu),cards:r2(r.cards),old:r2(r.old),house:r2(r.house),ret:r2(r.ret),retLabel:r.retLabel,draw:r2(r.draw)}; o.stay=r2(c.amt-o.tax-o.ef-o.house-o.ret-o.cu-o.cards-o.old); if (bizS().dep){ o.own=o.stay; o.taxKeep=r2(Math.min(o.tax, Math.max(0, bizS().floor-(bizBal()??0)))); } return o; }
// credit cards only (the auto loan keeps its normal payment); smallest balance first
function cardList(){ return (S.money.budget?.accounts||[]).filter(a=>a.bal!=null && a.bal<0 && !/auto|loan|mortgage/i.test(a.name+' '+a.type)).map(a=>({name:a.name.replace(/ Card$/,'').replace(/^Discover it$/,'Discover'), bal:-a.bal, minDue:a.minDue, dueDate:a.dueDate, limit:a.limit})).sort((a,b)=>a.bal-b.bal); }
const TAX_CATCHUP_BY='2027-04-15';
function taxReceived(){ return fact('income','2026-01-01','2099-12-31'); }
function dedTotal(from){ return ((S.money.budget||{}).deductibles||[]).filter(x=>x.ok&&!x.netted&&(x.d||'')>=from).reduce((a,x)=>a+(+x.amt||0),0); }
function datumInc(from){ try { return incomeBy(from, TODAY).datum||0; } catch(e){ return 0; } }
function datumOrdersIn(from,to){ try { return ensureDatum().orders.filter(o=>(o.status==='delivered'||o.status==='closed') && (o.delivered||o.opened||'')>=from && (o.delivered||o.opened||'')<=to); } catch(e){ return []; } }
function taxOwedSoFar(){ return taxState().need; }
function taxPaidSince(from='2026-01-01'){ return (S.money.taxPaid||[]).filter(p=>!p.d||p.d>=from).reduce((a,p)=>a+(+p.amt||0),0); }
function taxState(){ const s=S.money.s, rec=taxReceived(), dInc=datumInc('2026-01-01'), ded=dedTotal('2026-01-01'), taxable=Math.max(0,rec+dInc-ded), need=taxable*s.taxRate, paid=taxPaidSince(), buf=bal('tax');
  return {rec, dInc, ded, taxable, need, paid, buf, gap:Math.max(0,need-paid-buf), saved:Math.min(rec+dInc,ded)*s.taxRate}; }
function taxBehind(){ return taxState().gap; }
/* b304: old tax bills — a year you still owe for (e.g. a 2025 return filed late). You enter them on Money → Taxes; nothing personal lives in code.
   Each check pays them right after the credit cards, oldest first (IRS before the state), and investing waits until they're $0. */
function TD_(){ return (S.money.taxDebts ||= []); }
function tdPaid(t){ return (t.paid||[]).reduce((a,p)=>a+(+p.amt||0),0); }
function tdOwed(t){ return (+t.amt||0)+(+t.pen||0); }
function tdLeft(t){ return Math.max(0, tdOwed(t)-tdPaid(t)); }
function tdOpen(){ return TD_().filter(t=>tdLeft(t)>0.5).sort((a,b)=>((+a.yr||0)-(+b.yr||0))||((a.who==='IRS'?0:1)-(b.who==='IRS'?0:1))); }
function tdTotal(){ return tdOpen().reduce((a,t)=>a+tdLeft(t),0); }
// payment-plan installments due after d and through nd (counted with the bills, so they come out of every check first)
function tdPlanDue(d, nd){ let amt=0; const names=[]; for (const t of tdOpen()){ const P=t.plan; if (!P||!(+P.mo>0)) continue; let left=tdLeft(t), x=billNext(+P.day||28, addDays(d,1)), n=0;
    while (x<=nd && n<3 && left>0.5){ const v=Math.min(+P.mo,left); amt+=v; left-=v; n++; x=billNext(+P.day||28, addDays(x,1)); } if (n) names.push(t.who+' plan'); } return {amt, names}; }
// money toward old tax bills goes oldest first; src lets a check's move be undone
function tdPay(amt, d, src){ let left=+amt||0; for (const t of tdOpen()){ if (left<=0.005) break; const v=Math.min(left, tdLeft(t)); (t.paid ||= []).push({d:d||TODAY, amt:r2(v), src:src||''}); left-=v; } return r2((+amt||0)-left); }
function tdUnpay(src){ for (const t of TD_()) t.paid=(t.paid||[]).filter(p=>p.src!==src); }
function tdPaidIn(a,b){ return TD_().reduce((x,t)=>x+(t.paid||[]).filter(p=>(p.d||'')>=a&&(p.d||'')<=b).reduce((y,p)=>y+(+p.amt||0),0),0); }
function taxShortApril(){ try { const P=projection(); return Math.max(0, taxBehind()-P.rows.filter(r=>r.d<TAX_CATCHUP_BY).reduce((t,r)=>t+(r.catchup||0),0)); } catch(e){ return 0; } }
function cushTarget(){ const s=S.money.s; if (s.cushTarget!=null && s.cushTarget!=='') return +s.cushTarget||0; try { return Math.round(stmtReceived('2026').filter(r=>r.d<'2026-09-01').reduce((a,r)=>a+r.amt,0)*s.taxRate); } catch(e){ return 0; } }
function cardDebt(){ return cardList().reduce((a,c)=>a+c.bal,0); }
function ensureSplits(){ for (const c of S.money.checks) if (c.got && !c.split && c.gotOn && daysBetween(c.gotOn,TODAY)<=10 && daysBetween(c.gotOn,TODAY)>=0){ c.split=splitFor(c); c.done={}; } }
const openMoves = c => c.split && !c.dismissed ? MOVES.filter(([k])=>c.split[k]>0 && !(c.done||{})[k]) : [];
function tickMove(id,k){ const c=S.money.checks.find(c=>c.id===id); if(!c||!c.split) return; c.done ||= {}; c.done[k]=!c.done[k]; (c.doneAt ||= {})[k]=TODAY;
  if (k==='old'){ if (c.done.old){ tdPay(c.split.old, TODAY, 'chk:'+c.id); _bossHit.wyrm=c.split.old; } else tdUnpay('chk:'+c.id); }
  if (k==='tax'){ const W=R_().wyrm; if (c.done.tax){ W.push({d:TODAY, amt:c.split.tax, chk:c.id}); _bossHit.wyrm=c.split.tax; } else { const j=W.findIndex(h=>h.chk===c.id); if (j>=0) W.splice(j,1); } }
  if (!openMoves(c).length){ c.sortedOn ||= TODAY; } else delete c.sortedOn; const m=MOVES.find(m=>m[0]===k), f=(k==='ret'&&c.split.retLabel!=='Roth')?'sepYtd':m[2], s=S.money.s; if (f) s[f]=Math.max(0,r2((+s[f]||0)+(c.done[k]?1:-1)*c.split[k])); commit({skipXp:true}); if(!openMoves(c).length){ confetti(); const r=cleanChain().res.find(x=>x[0]===c.id); toast(r&&r[1]==='clean'?`⚡ Clean check! +${50*Math.min(3,r[2])} XP${r[2]>1?` · combo ×${Math.min(3,r[2])}`:''}`:'Check fully sorted. That\'s the system working.'); } else if (k==='cards'||k==='tax') toast(c.done[k]?(k==='tax'?`🗡️ ${money0(c.split.tax)} hit on the Tax Wyrm`:'💥 Hit landed'):'Undone'); }
function dismissMoves(id){ const c=S.money.checks.find(c=>c.id===id); if(c){ c.dismissed=true; commit({skipXp:true}); } }
function wfTodo(){
  ensureSplits();
  const list=S.money.checks.filter(c=>c.got && openMoves(c).length).sort((a,b)=>(a.gotOn||a.d).localeCompare(b.gotOn||b.d));
  return list.map(c=>{ const sp=c.split, mv=MOVES.filter(([k])=>sp[k]>0), left=openMoves(c).length;
    return `<div class="card sec" style="background:linear-gradient(135deg,rgba(0,214,50,.14),transparent 70%),var(--card)"><div class="hdr" style="margin-bottom:6px"><h2>💵 ${money0(c.amt)} landed</h2><span class="sub">${nice(c.gotOn||c.d)}${c.verified?' · <span style="color:var(--good)">✓ bank</span>':''}</span></div>
      <div class="sub" style="margin-bottom:10px">${left} move${left===1?'':'s'} left · tick after each transfer</div>${comboLine(c)}
      <div class="stack">${mv.map(([k,l,f,ic])=>{ const on=!!(c.done||{})[k]; if (k==='cards' && cardAlloc(c).length) return cardAlloc(c).map(([nm,amt,zero,bal],i)=>{ const o=!!(c.done||{})['card'+i]||on; return `<div class="check ${o?'on':''}" onclick="tickCard('${c.id}',${i})"><div class="box">${o?'✓':''}</div><div class="txt">💳 Pay <b>${esc(nm)}</b> <span class="sub">${zero?'· pays it off':`· ${money0(bal-amt)} left after`}</span></div><b class="num" style="white-space:nowrap">${money0(amt)}</b></div>`; }).join(''); return `<div class="check ${on?'on':''}" onclick="tickMove('${c.id}','${k}')"><div class="box">${on?'✓':''}</div><div class="txt">${ic} ${k==='cards'?`Pay <b>${esc(cardList().map(c=>c.name).join(' → ')||'credit cards')}</b>`:k==='own'?`Draw to <b>BofA</b> <span class="sub">· bills + spending</span>`:k==='tax'&&sp.own!=null?(sp.taxKeep>=sp.tax-0.5?`Keep in <b>Business</b> <span class="sub">· tax money, fills the ${money0(bizS().floor)} minimum</span>`:`Tax: move <b>${money0(sp.tax-(sp.taxKeep||0))}</b> to <b>Tax Buffer</b> <span class="sub">· ${sp.taxKeep>0.5?`keep ${money0(sp.taxKeep)} in Business for the minimum`:'Business already has its '+money0(bizS().floor)}</span>`):k==='ret'&&sp.retLabel!=='Roth'?`Move to <b>SEP IRA</b> <span class="sub">· from Business · mark it as a ${(c.gotOn||c.d).slice(0,4)} contribution, then invest it</span>`:`Move to <b>${k==='ret'?(sp.retLabel==='Roth'?'Roth IRA':'SEP IRA'):l}</b>`}</div><b class="num" style="white-space:nowrap">${money0(sp[k])}</b></div>`; }).join('')}</div>
      ${sp.draw>0?`<div class="help keep note" style="margin-top:8px;color:var(--warn)">This check doesn't cover its share of bills — ${money0(sp.draw)} short.</div>`:''}
      <div class="row" style="margin-top:10px;justify-content:flex-end"><button class="btn ghost sm" onclick="dismissMoves('${c.id}')">Already handled</button></div></div>`; }).join('');
}
function wfTiles(P, nextPay){
  const owed=P.future.reduce((a,c)=>a+c.amt,0), nx=P.rows[0], dd=nx?daysBetween(TODAY,nx.d):0, yr=Math.max(S.money.checks.filter(c=>c.got&&(c.gotOn||c.d).startsWith(THIS_Y)).reduce((a,c)=>a+c.amt,0), stmtReceived(THIS_Y).reduce((a,r)=>a+r.amt,0)), tgap=Math.max(0,stmtReceived(THIS_Y).reduce((a,r)=>a+r.amt,0)*S.money.s.taxRate-(S.money.taxPaid||[]).reduce((a,p)=>a+p.amt,0)-(bal('tax')));
  return `<div class="grid g4 sec acct-tiles">
    <div class="stat"><b class="num" style="color:var(--good)">${nx?money0(nx.amt):'—'}</b><small>${nx?`next check · ${nice(nx.d)} · ${dd<0?(-dd)+'d late':dd===0?'today':'in '+dd+'d'}`:'no checks scheduled'}</small></div>
    <div class="stat"><b class="num">${money0(owed)}</b><small>still owed · ${P.future.length} checks</small></div>
    <div class="stat"><b class="num">${money0(yr)}</b><small>received in ${THIS_Y}</small></div>
    <div class="stat"><b class="num" style="color:${tgap>0?'var(--warn)':'var(--fg)'}">${money0(tgap)}</b><small>${THIS_Y} tax gap · Jan 15</small></div>
  </div>`;
}
let wfOpen=null, wfAll=false;
function wfUpcoming(P){
  const rows=P.rows, B=S.money.budget, msum={}; for (const r of rows) msum[r.d.slice(0,7)]=(msum[r.d.slice(0,7)]||0)+r.amt;
  const show = wfAll ? rows : rows.slice(0,6); let cur=null;
  const chip=(l,v,c)=>v>0.5?`<span class="chip" style="${c?'color:'+c:''}">${l}&nbsp;<b class="num">${money0(v)}</b></span>`:'';
  return `<div class="card sec"><div class="hdr"><h2>Upcoming checks</h2><span class="sub">${rows.length} left</span></div>
    <div class="help" style="margin-bottom:10px">Dates are when each one is expected. When an agency deposit shows up in Bank of America it's matched to its check here and the moves appear at the top${bankThrough()?` · bank history through ${nice(bankThrough())}`:''}. Tap a check for its split.</div>
    <div class="stack" style="gap:6px;grid-template-columns:minmax(0,1fr)">${show.map((r,i)=>{ const m=r.d.slice(0,7), dd=daysBetween(TODAY,r.d); const hdr=m!==cur?`<div class="row between" style="margin:${i?10:0}px 2px 0"><span class="tag">${parseD(r.d).toLocaleDateString('en-US',{month:'long',year:'numeric'})}</span><span class="tag num">${money0(msum[m])}</span></div>`:''; cur=m;
      return hdr+`<details class="ck" ${wfOpen===r.id?'open':''} ontoggle="wfOpen=this.open?'${r.id}':(wfOpen==='${r.id}'?null:wfOpen)"><summary><span class="ck-d"><b>${nice(r.d)}</b><small style="${dd<0?'color:var(--warn)':''}">${dd<0?(-dd)+'d late':dd===0?'today':dd<=60?'in '+dd+'d':parseD(r.d).getFullYear()}</small></span><span class="ck-n">${esc(r.note||'')}</span><b class="num">${money0(r.amt)}</b></summary>
        <div class="ck-b"><div class="row" style="gap:6px">${chip('Tax',r.tax)}${chip('Bills',r.bills)}${chip('Spending',r.flex)}${chip('Emergency',r.efAdd)}${chip('Tax gap',r.cu)}${chip('Cards',r.cards,'var(--accent)')}${chip('House',r.house)}${chip(r.retLabel,r.ret)}${chip('Short',r.draw,'var(--bad)')}</div>
          <div class="row" style="gap:6px;margin-top:10px"><button class="btn sm" id="landed-${r.id}" onclick="verifyLanded('${r.id}')">Check bank now</button>${unverifiedId===r.id?`<button class="btn ghost sm" onclick="markGot('${r.id}',true)">Mark landed anyway</button>`:''}<input class="inp" type="date" value="${r.d}" style="padding:6px 10px;font-size:13px;width:auto" onchange="setCheckDate('${r.id}',this.value)" aria-label="Expected date"><button class="btn ghost sm" onclick="delCheck('${r.id}')">Remove</button></div></div></details>`; }).join('')||'<div class="empty">💸 No checks scheduled</div>'}</div>
    ${rows.length>6?`<button class="btn ghost sm" style="margin-top:10px;width:100%" onclick="wfAll=!wfAll;render()">${wfAll?'Show fewer':`Show all ${rows.length}`}</button>`:''}
    <form class="inline" style="margin-top:10px;flex-wrap:wrap" onsubmit="return addCheck(event)"><input class="inp" type="date" required style="max-width:160px"><input class="inp num" type="number" placeholder="amount" required min="1" style="max-width:120px"><input class="inp" placeholder="job / invoice"><button class="btn sm">Add check</button></form>
  </div>`;
}
function setCheckAmt(id,v){ const c=S.money.checks.find(c=>c.id===id), a=+v; if(!c||!(a>0)) return; c.amt=Math.round(a*100)/100; commit({skipXp:true}); toast('Check updated · split recalculated'); }
function setCheckDate(id,v){ const c=S.money.checks.find(c=>c.id===id); if(!c||!/^\d{4}-\d{2}-\d{2}$/.test(v)) return; c.d=v; S.money.checks.sort((a,b)=>a.d.localeCompare(b.d)); commit({skipXp:true}); }
let delCheckArmed=null;
function delCheck(id){ if (delCheckArmed!==id){ delCheckArmed=id; toast('Tap Remove again to delete this check'); setTimeout(()=>{ if(delCheckArmed===id) delCheckArmed=null; },3000); return; } delCheckArmed=null; S.money.checks=S.money.checks.filter(c=>c.id!==id); commit({skipXp:true}); }
function matchLanded(id, tid){ if(!tid) return; const c=S.money.checks.find(c=>c.id===id), t=S.money.checks.find(x=>x.id===tid&&!x.got); if(!c||!t) return; c.note=(t.note||'')+' · ✓ bank'; c.expAmt=t.amt; delete c.unsched; S.money.checks=S.money.checks.filter(x=>x.id!==tid); commit({skipXp:true}); toast('Matched — that check is off the upcoming list'); }
// agency deposits seen in the bank feed → land the matching scheduled check, or add the deposit if nothing was scheduled
function detectDeposits(txs, keyAcct){
  const M=S.money; M.depTids ||= {}; let n=0;
  const deps=txs.filter(x=>x && !x.is_pending && +x.amount>0 && x.transaction_id && keyAcct[x.account_group_key]==='BofA' && ME.payRe.test(x.description||'')).sort((a,b)=>String(a.date).localeCompare(String(b.date)));
  for (const x of deps){
    if (M.depTids[x.transaction_id]) continue; M.depTids[x.transaction_id]=1;
    const d=String(x.date).slice(0,10), amt=+x.amount; if(!/^\d{4}-\d{2}-\d{2}$/.test(d)) continue;
    const mine=M.checks.find(c=>c.got && !c.verified && Math.abs(daysBetween(c.gotOn||c.d,d))<=6 && (Math.abs(c.amt-amt)<1 || c.byHand));
    if (mine){ if (Math.abs(mine.amt-amt)>=1){ mine.amt=amt; const done=mine.done||{}; const sp=splitFor(mine); for (const k of Object.keys(done)) if (done[k]) sp[k]=mine.split?.[k]??sp[k]; mine.split=sp; } mine.verified=true; mine.note=(mine.note||'')+' · ✓ bank'; continue; }
    if (M.checks.some(c=>c.got && Math.abs(c.amt-amt)<1 && Math.abs(daysBetween(c.gotOn||c.d,d))<=5)) continue; // already logged
    const open=M.checks.filter(c=>!c.got), near=(a,b)=>Math.abs(daysBetween(a.d,d))-Math.abs(daysBetween(b.d,d));
    let hit=open.filter(c=>Math.abs(c.amt-amt)<=2 && Math.abs(daysBetween(c.d,d))<=60).sort(near)[0] || open.filter(c=>Math.abs(daysBetween(c.d,d))<=10).sort(near)[0];
    if (hit){ if (Math.abs(hit.amt-amt)>2) hit.expAmt=hit.amt; hit.amt=amt; hit.got=true; hit.gotOn=d; hit.verified=true; hit.note=(hit.note||'')+' · ✓ bank'; }
    else { hit={id:uid(), d, amt, note:ME.payer+' · from bank', got:true, gotOn:d, verified:true, unsched:true}; M.checks.push(hit); M.checks.sort((a,b)=>a.d.localeCompare(b.d)); }
    try { if (!M.s.payFrom || d>M.s.payFrom) replanBiweekly(hit, d, M.s.payAmt||4000); } catch(e){ console.warn('replan',e); }
    hit.split=splitFor(hit); hit.done={}; hit.landedAt ||= TODAY; delete hit.dismissed;
    const kr=S.quarters[quarterOf(d)]?.objectives.find(o=>o.track==='modeling')?.krs.find(k=>/checks received/i.test(k.text)&&!k.src); if(kr) kr.current++;
    S.wins.push({id:uid(), d:TODAY, text:`💵 ${money0(amt)} landed (from bank) — move ${money0(hit.split.tax)} to Tax Buffer`}); n++;
  }
  return n;
}
let mAdj=false;
function bucketsCard(sinceSep, paidTot, efFull){ const s=S.money.s, taxNeed=Math.max(0,sinceSep*s.taxRate-paidTot);
  const cz=(()=>{ try { const r=projection().rows.find(r=>r.cardsLeft!=null&&r.cardsLeft<=0.5); return r?'$0 by '+nice(r.d)+', '+r.d.slice(0,4):''; } catch(e){ return ''; } })();
  const B=[['🛡️','Emergency fund','efNow',efTarget(),efFull?'full by '+nice(efFull.d):(bal('ef')>=efTarget()?'full':''),'var(--good)'],['💳','Credit cards owed','__cards',0,(cardList().map(c=>c.name).join(' → ')||'none')+(cz?' · '+cz:''),'var(--accent)'],['📊','Tax buffer','taxBufNow',Math.max(0,taxOwedSoFar()-(S.money.taxPaid||[]).reduce((a,p)=>a+(+p.amt||0),0)),taxBehind()>0.5?(()=>{ const sh=taxShortApril(); return `behind ${money0(taxBehind())} · catch-up starts once the cards hit $0`+(sh>50?` · ~${money0(sh)} paid after Apr 15`:' · covered by Apr 15'); })():'on track','var(--warn)'],['🌱',`Roth IRA ${THIS_Y}`,'rothYtd',s.rothLimit,'','var(--accent)'],['🏠','House fund','houseNow',0,'starts when the emergency fund is full','var(--fg)']];
  return `<div class="card sec"><div class="hdr"><h2>Buckets</h2><button class="btn ${mAdj?'':'ghost'} sm" onclick="mAdj=!mAdj;render()">${mAdj?'Done':'Adjust'}</button></div>
    <div class="stack" style="gap:14px;grid-template-columns:minmax(0,1fr)">${B.map(([ic,l,k,target,sub,col])=>{ const v=k==='__cards'?cardDebt():+s[k]||0; return `<div><div class="row between" style="gap:8px;flex-wrap:nowrap"><span style="min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap">${ic} <b>${l}</b></span>${mAdj&&k!=='__cards'?`<input class="inp num" type="number" inputmode="decimal" step="any" style="width:110px;padding:6px 10px;text-align:right" value="${v}" onchange="setMoney('${k}',this.value)" aria-label="${l} balance">`:`<b class="num" style="white-space:nowrap">${money0(v)}${target?`<span class="sub" style="font-weight:500"> / ${money0(target)}</span>`:''}</b>`}</div>${target?`<div class="bar" style="margin-top:6px;height:6px"><b style="width:${Math.round(clamp(v/Math.max(1,target),0,1)*100)}%;background:${col}"></b></div>`:''}${sub?`<div class="sub" style="font-size:11px;margin-top:3px">${sub}</div>`:''}</div>`; }).join('')}</div>
    <div class="help" style="margin-top:12px">Balances go up when you tick a move on a landed check. Use Adjust to correct one by hand.</div></div>`; }
function vMoney(){
  if (mcpLib && !bankBusy && bankStale() && (dbReady || !dbRef)) setTimeout(()=>bankRefresh(false), 0); // first open of Money each day pulls fresh bank data
  moneyTab = MONEY_ALIAS[moneyTab] || moneyTab;
  if (moneyTab==='spending') return moneyTabs() + freshLine() + coinChip() + vBudget();
  if (moneyTab==='taxes') return moneyTabs() + vMoneyTaxes();
  if (moneyTab==='accounts') return moneyTabs() + vMoneyAccounts();
  moneyTab='now'; return moneyTabs() + vMoneyNow();
}
function moneyBits(){
  const s=S.money.s, P=projection(), got=S.money.checks.filter(c=>c.got), owed=P.future.reduce((a,c)=>a+c.amt,0);
  const nextPay=P.payouts.find(p=>p.d>=TODAY), efFull=P.rows.find(r=>r.efBal>=efTarget()-.5);
  const sample = waterfall(4000, {ef:bal('ef'),buf:bal('tax'),cush:0,house:0,cards:cardDebt(),behind:taxBehind(),nLeft:1+S.money.checks.filter(x=>!x.got&&x.d<TAX_CATCHUP_BY).length}, TODAY);
  const nextDue = DUES.find(d=>d[0]>=TODAY);
  const sinceSep = got.filter(c=>c.d>='2026-09-01').reduce((a,c)=>a+c.amt,0);
  const paidTot = S.money.taxPaid.reduce((a,p)=>a+p.amt,0);
  let curMo=null;
  const rowsHtml = P.rows.map(r=>{ const m=r.d.slice(0,7); const hdr = m!==curMo ? `<tr class="mo"><td colspan="9">${parseD(r.d).toLocaleDateString('en-US',{month:'long',year:'numeric'})}</td></tr>` : ''; curMo=m;
    return hdr+`<tr><td>${nice(r.d)}</td><td class="r num">${money0(r.amt)}</td><td class="r num">${money0(r.tax)}</td><td class="r num">${money0(r.bills)}</td><td class="r num">${money0(r.flex)}</td><td class="r num ${r.draw?'neg':''}">${r.draw?money0(-r.draw):'+'+money0(r.efAdd)}${r.house?` <span class="sub">🏠${money0(r.house)}</span>`:''}</td><td class="r num">${r.ret?money0(r.ret)+' '+r.retLabel:'—'}</td><td class="r num">${money0(r.efBal)}</td><td class="sub" style="white-space:normal;min-width:160px">${esc(r.note)} <button class="btn ghost sm" id="landed-${r.id}" onclick="verifyLanded('${r.id}')">landed?</button>${unverifiedId===r.id?`<button class="btn sm" style="margin-left:4px" onclick="markGot('${r.id}',true)">mark anyway</button>`:''}</td></tr>`; }).join('');
  return {P, nextPay, efFull, sinceSep, paidTot,
    stmt: `${(()=>{ const st=stmtNow(), open=P.future.reduce((a,c)=>a+c.amt,0), diff=Math.round(open-st.balance); return `<div class="help sec keep" style="margin:-6px 4px 10px">${Math.abs(diff)<5?`✓ Matches ${ME.ag}'s ${nice(st.asOf)} statement ($${Math.round(st.balance).toLocaleString()})`:`Expected checks total ${money0(open)} vs ${money0(st.balance)} on ${ME.ag}'s ${nice(st.asOf)} statement`}</div>`; })()}`,
    taxFold: `<div class="card sec" style="padding:4px 18px">
    ${infold('wtax','Tax payments',nextPay?`${money0(nextPay.pay)} due ${nice(nextPay.d)}`:'',`<div class="scroll"><table class="tbl"><tr><th>Due</th><th>Covers</th><th class="r">Pay</th></tr>${P.payouts.map(p=>`<tr><td>${nice(p.d)}, ${p.d.slice(0,4)}</td><td>${esc(p.label)}</td><td class="r num">${money0(p.pay)}</td></tr>`).join('')}</table></div>
      <div class="help keep note" style="margin-top:10px">Next IRS/Illinois date: <b>${nextDue?nice(nextDue[0])+', '+nextDue[0].slice(0,4):'—'}</b> · ${nextDue?esc(nextDue[1]):''}. Split ~80% federal / 20% Illinois.</div>
      <form class="inline" style="margin-top:8px" onsubmit="return addTaxPaid(event)"><input class="inp" type="date" value="${TODAY}" required><select class="inp" style="width:auto"><option>Federal</option><option>Illinois</option></select><input class="inp num" type="number" placeholder="amount" required min="1"><button class="btn sm">Log payment</button></form>
      <div class="stack" style="margin-top:6px">${S.money.taxPaid.map(p=>`<div class="row between" style="font-size:13px"><span>${nice(p.d)} · ${esc(p.who)}</span><span class="row"><b class="num">${money0(p.amt)}</b><button class="x" onclick="delTaxPaid('${p.id}')">✕</button></span></div>`).join('')}</div>`)}
  </div>`,
    moreFold: `<div class="card sec" style="padding:4px 18px">
    ${infold('wset','Settings','the standing numbers',`<div class="settings">
      ${[['taxRate','Tax set-aside (0.322)'],['rent','Rent /mo'],['car','Car note /mo'],['grocW','Groceries /wk'],['elec','Electric /mo'],['gas','Gas /mo'],['ins','Car insurance /mo'],['net','Internet /mo'],['efMonthly','Emergency /mo'],['retMonthly','Retirement /mo'],['flexPerCheck','Spending money per check'],['efMonths','EF target (months)'],['rothLimit','Roth limit']].map(([k,l])=>`<label>${l}<input class="inp num" type="number" step="any" value="${k==='cushTarget'?cushTarget():s[k]}" onchange="setMoney('${k}',this.value)"></label>`).join('')}
      </div>
      <div class="help keep note" style="margin-top:8px">Fixed costs: <b class="num">${money0(fixedMo())}/mo</b> → ${money0(fixedMo()/perMo())} per check · Emergency target: <b class="num">${money0(efTarget())}</b> (${s.efMonths} months).</div>`)}
  </div>` };
}
function depositHtml(r){ return `<div class="flow">
  <div class="fl"><small>→ Tax Buffer</small><b class="num" style="color:var(--bad)">${money0(r.tax)}</b><i>Capital One</i></div>
  <div class="fl"><small>Bills (stay)</small><b class="num">${money0(r.bills)}</b><i>checking</i></div>
  <div class="fl"><small>Spending (stay)</small><b class="num" style="color:var(--accent)">${money0(r.flex)}</b><i>yours</i></div>
  <div class="fl"><small>→ Emergency</small><b class="num" style="color:var(--good)">${r.draw?money0(-r.draw):money0(r.efAdd)}</b><i>HYSA</i></div>
  ${r.cards?`<div class="fl"><small>→ Credit cards</small><b class="num" style="color:var(--accent)">${money0(r.cards)}</b><i>${esc(cardList().map(c=>c.name).join(' → ')||'cards')}</i></div>`:''}
  ${r.house?`<div class="fl"><small>→ House</small><b class="num">${money0(r.house)}</b><i>HYSA bucket</i></div>`:''}
  <div class="fl"><small>→ ${r.retLabel}</small><b class="num">${money0(r.ret)}</b><i>${ME.broker}</i></div>
  ${r.cu?`<div class="fl"><small>→ 2026 tax gap</small><b class="num">${money0(r.cu)}</b><i>for April</i></div>`:''}
</div>`; }
function calcDeposit(e){ e.preventDefault(); const amt=+document.getElementById('depAmt').value||0; const s=S.money.s; document.getElementById('depOut').innerHTML=depositHtml(waterfall(amt,{ef:bal('ef'),buf:bal('tax'),cush:0,house:0,cards:cardDebt(),behind:taxBehind(),nLeft:1+S.money.checks.filter(x=>!x.got&&x.d<TAX_CATCHUP_BY).length},TODAY)); return false; }
function setMoney(k,v){ S.money.s[k]=+v||0; commit(); }
let mcpLib = null, unverifiedId = null;
(async()=>{ try { if (window.claude && typeof claude.use==='function') mcpLib = await claude.use('mcp'); if (mcpLib && typeof view!=='undefined' && view==='money') render(); } catch(e){} })();
// "landed?" — look for the deposit in the bank before believing it
/* ---- live bank data: balances + new transactions, once a day ---- */
let bankBusy=false, bankTriedDay='', bankTriedAt=0, bankErr='';
function bankStale(){ return Date.now()-(S.money.budget.syncedAt||0)>3600e3 && Date.now()-bankTriedAt>3600e3; }
const instAcct = i => /bank of america/i.test(i||'') ? 'BofA' : /discover/i.test(i||'') ? 'Discover' : /capital one/i.test(i||'') ? 'Capital One Savor' : null;
function acctLabel(x){ const i=x.institution||'', n=x.name||''; if (/bank of america/i.test(i)) return 'BofA'; if (/discover/i.test(i)) return 'Discover'; if (/capital one/i.test(i)) return /savor/i.test(n)?'Capital One Savor':'Capital One '+n.replace(/^360 /,''); if (/pnc/i.test(i)) return 'PNC '+n; if (/fidelity/i.test(i)) return (ME.broker+" ")+n; return (i.split(/\s|-/)[0]||'Bank')+' '+n; }
const isDebt = t => /credit|loan|mortgage/i.test(t||'');
const acctKind = a => (isDebt(a.type) || (!a.type && a.bal<0)) ? 'debt' : /broker|invest|retire|ira|401/i.test((a.type||'')+' '+(a.name||'')) ? 'invest' : 'cash';
function bankErrText(code){ return code==='server_not_connected' ? 'The finance connector (Era Context) isn\'t added for this view — add it in Claude Settings → Connectors.' : code==='needs_reauth' ? 'The finance connector needs to be reconnected in Claude Settings → Connectors.' : (code==='not_granted'||code==='not_in_manifest'||code==='consent_required') ? 'Bank access wasn\'t allowed for this page, so balances can\'t update. Tap Refresh to be asked again.' : (code==='blocked_by_policy'||code==='approval_required') ? 'Your organization blocks this page from reading bank data.' : code==='empty' ? 'The finance connector returned no accounts.' : 'Couldn\'t reach your bank data just now — showing the last saved numbers.'; }
async function bankRefresh(manual){
  if (bankBusy) return;
  if (!mcpLib){ if (manual) toast('Bank connection isn\'t available in this view'); return; }
  bankBusy=true; bankTriedDay=TODAY; bankTriedAt=Date.now(); bankErr=''; if (manual) render();
  try {
    const call = (tool, input) => mcpLib.callTool('Era Context', tool, input).then(r => (r && r.payload && typeof r.payload==='object') ? r.payload : {});
    const a = await call('accounts__list_financial_accounts', {});
    const list = Array.isArray(a.accounts) ? a.accounts : [];
    if (!list.length) throw {code:'empty'};
    const keyAcct = {}, keyInv = {}; for (const x of list){ keyAcct[x.account_group_key] = acctLabel(x); keyInv[x.account_group_key] = /broker|invest|retire|ira|401/i.test((x.type||'')+' '+(x.name||'')); }
    const stored = S.money.budget.txns.reduce((m,t)=>t.d>m?t.d:m, '');
    const from = addDays(!stored ? addDays(TODAY,-30) : stored > TODAY ? TODAY : stored, -4);
    const got = [];
    const pull = async (f, t, depth) => {
      const r = await call('transactions__search_transactions', {period:'custom', period_start:f, period_end:t, limit:50, sort_by:'date'});
      const tx = Array.isArray(r.transactions) ? r.transactions : [];
      if ((+r.total_results||0) > tx.length && f < t && depth < 7){ const mid = addDays(f, Math.floor(daysBetween(f,t)/2)); await pull(f, mid, depth+1); await pull(addDays(mid,1), t, depth+1); }
      else got.push(...tx);
    };
    await pull(from, TODAY, 0);
    const B = S.money.budget;
    const haveTid = new Set(B.txns.map(t=>t.tid).filter(Boolean));
    const loose = {}; const lk = t => t.d+'|'+(+t.amt).toFixed(2)+'|'+t.acct; for (const t of B.txns) if (!t.tid) loose[lk(t)] = (loose[lk(t)]||0)+1;
    let added=0;
    for (const x of got){
      const acct = keyAcct[x.account_group_key]; if (!acct || x.is_pending || !x.transaction_id || haveTid.has(x.transaction_id)) continue;
      const t = {id:uid(), d:String(x.date||'').slice(0,10), desc:String(x.description||'').replace(/X{4,}\S*/g,'').replace(/\s+/g,' ').trim(), amt:+x.amount, acct, tid:x.transaction_id};
      if (!/^\d{4}-\d{2}-\d{2}$/.test(t.d) || isNaN(t.amt) || !t.desc) continue;
      haveTid.add(t.tid);
      if (B.gone && (B.gone['tid:'+t.tid] || B.gone['k:'+txnKey(t)] || (B.gone['lk:'+lk(t)] && !loose[lk(t)]))) continue;   // you deleted this one
      if (loose[lk(t)] > 0){ loose[lk(t)]--; continue; } // already here from an earlier import or statement
      t.cat = keyInv[x.account_group_key] ? 'ignore' : classifyTxn(t); t.sc = spendCat(t); B.txns.push(t); added++;
      if (t.cat==='deduct') addDeductible(t, S);
    }
    B.txns.sort((x,y)=>y.d.localeCompare(x.d));
    B.accounts = list.map(x => { const cur = x.balance && x.balance.current!=null ? +x.balance.current : null; return {key:x.account_group_key, name:String(x.name||'Account'), inst:String(x.institution||''), mask:String(x.account_mask||''), type:String(x.type||''), bal: cur==null||isNaN(cur) ? null : (isDebt(x.type) ? -cur : cur), asOf:String(x.balance_as_of||'').slice(0,10), minDue:x.min_due!=null?+x.min_due:null, dueDate:x.due_date?String(x.due_date).slice(0,10):null, limit:x.credit_limit!=null?+x.credit_limit:null}; });
    try { for (const a of B.accounts){ if (a.minDue==null) continue; const k=/savor|capital/i.test(a.name+' '+a.inst)?'minCap1':/discover/i.test(a.name+' '+a.inst)?'minDisc':null; if (k) S.money.s[k]=a.minDue; } } catch(e){}
    B.pulled = TODAY; B.syncedDay = TODAY; B.syncedAt = Date.now(); try { invLog(); } catch(e){}
    const landedN = detectDeposits(got, keyAcct);
    commit({skipXp:!landedN});
    if (landedN){ bankBusy=false; render(); try { paydayShow(S.money.checks.filter(c=>c.got).sort((a,b)=>(b.gotOn||b.d).localeCompare(a.gotOn||a.d))[0]); } catch(e){} return; }
    if (manual || added) toast(added ? `Bank data updated · ${added} new transaction${added===1?'':'s'}` : 'Bank data updated · nothing new');
  } catch(e){ bankErr = bankErrText(e && e.code || ''); }
  bankBusy=false; render();
}
function acctDash(){
  const B=S.money.budget, A=(B.accounts||[]).filter(a=>a.bal!=null), all=B.accounts||[];
  const sum = k => A.filter(a=>acctKind(a)===k).reduce((s,a)=>s+a.bal,0);
  const cash=sum('cash'), inv=sum('invest'), debt=-sum('debt'), net=cash+inv-debt, max=Math.max(1,...A.map(a=>Math.abs(a.bal)));
  const oldest = A.map(a=>a.asOf).filter(Boolean).sort()[0]; const stale = oldest && daysBetween(oldest,TODAY) > 2;
  const when = B.syncedAt ? (B.syncedDay===TODAY?'today ':nice(B.syncedDay)+' ')+new Date(B.syncedAt).toLocaleTimeString([], {hour:'numeric',minute:'2-digit'}) : (B.pulled?nice(B.pulled):'never');
  const col = {cash:'var(--good)', invest:'var(--accent2)', debt:'var(--bad)'}, lab = {cash:'Cash', invest:'Invested', debt:'Owed'};
  return `<div class="card sec"><div class="hdr"><h2>Accounts</h2><button class="btn ghost sm" onclick="bankRefresh(true)" ${bankBusy?'disabled':''}>${bankBusy?'Updating…':'↻ Refresh'}</button></div>
    <div class="grid g4 acct-tiles" style="margin-bottom:12px">
      <div class="stat"><b class="num" style="color:var(--good)">${money0(cash)}</b><small>cash</small></div>
      <div class="stat"><b class="num">${money0(inv)}</b><small>invested</small></div>
      <div class="stat"><b class="num" style="color:var(--bad)">${money0(debt)}</b><small>owed</small></div>
      <div class="stat"><b class="num" style="color:${net<0?'var(--bad)':'var(--good)'}">${net<0?'−':''}${money0(Math.abs(net))}</b><small>net worth</small></div>
    </div>
    <div class="stack" style="gap:0;grid-template-columns:minmax(0,1fr)">${all.map(a=>{ const k=acctKind(a); return `<div class="row between" style="gap:10px;flex-wrap:nowrap;min-width:0;padding:10px 0;border-top:1px solid var(--line)"><div style="min-width:0;flex:1"><b style="display:block;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;font-size:14px">${esc(a.name)}</b><div class="sub" style="font-size:12px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap">${a.inst?esc(a.inst)+(a.mask?' ····'+esc(a.mask):''):esc(a.note||'')}${a.asOf?' · '+nice(a.asOf):''}</div></div><b class="num" style="white-space:nowrap;color:${a.bal==null?'var(--muted)':k==='debt'?'var(--bad)':'var(--fg)'}">${a.bal==null?'—':(a.bal<0?'−':'')+'$'+Math.abs(a.bal).toLocaleString('en-US',{minimumFractionDigits:2,maximumFractionDigits:2})}</b></div>`; }).join('')||'<div class="empty">🏦 No accounts yet</div>'}</div>
    ${bankErr?`<div class="help keep note" style="margin-top:10px;color:var(--warn)">${esc(bankErr)}</div>`:''}
    <div class="help keep note" style="margin-top:10px">Updated ${when}${stale?` · newest bank balance is from ${nice(oldest)}`:''}</div></div>`;
}
async function verifyLanded(id){
  const c=S.money.checks.find(c=>c.id===id); if(!c) return;
  const btn=document.getElementById('landed-'+id); if(btn){ btn.disabled=true; btn.textContent='checking…'; }
  if (!mcpLib){ unverifiedId=id; render(); toast('Bank check unavailable here — use "mark anyway" if you\'ve seen it land'); return; }
  const from = addDays(c.d, -14), to = TODAY > addDays(c.d, 21) ? addDays(c.d, 21) : TODAY;
  try {
    const r = await mcpLib.callTool('Era Context', 'transactions__search_transactions', {direction:'credit', period:'custom', period_start:from, period_end:to, min_amount:Math.max(1, c.amt-2), max_amount:c.amt+2, limit:5});
    const used = S.money.checks.filter(x=>x.got && x.id!==id); // a deposit already claimed by another check can't be claimed twice
    const list = ((r?.payload?.transactions)||[]).filter(t => !used.some(x => Math.abs(x.amt-(+t.amount))<=2 && Math.abs(daysBetween(x.gotOn||x.d, (t.date||t.transaction_date||'').slice(0,10)))<=2));
    const hit = list.find(t => Math.abs((+t.amount) - c.amt) <= 2) || list[0];
    if (hit){ c.got=true; c.gotOn=(hit.date||hit.transaction_date||TODAY).slice(0,10); c.amt=+hit.amount||c.amt; c.verified=true; c.note=(c.note||'')+' · ✓ bank'; const q=S.quarters[THIS_Q]; const kr=q?.objectives.find(o=>o.track==='modeling')?.krs.find(k=>/checks received/i.test(k.text)&&!k.src); if(kr) kr.current++; S.wins.push({id:uid(),d:TODAY,text:`💵 ${money0(c.amt)} landed (verified) — move ${money0(c.amt*S.money.s.taxRate)} to Tax Buffer`}); unverifiedId=null; commit(); confetti(); toast(`Verified: ${money0(c.amt)} hit Bank of America on ${nice(c.gotOn)}. Move ${money0(c.amt*S.money.s.taxRate)} to Tax Buffer.`); }
    else { unverifiedId=id; render(); toast(`No deposit near ${money0(c.amt)} in Bank of America between ${nice(from)} and ${nice(to)} — not marked.`); }
  } catch(e){
    const code=e?.code||''; unverifiedId=id; render();
    toast(code==='server_not_connected' ? 'Finance connector isn\'t attached to this view — mark anyway if you\'ve seen it' : code==='needs_reauth' ? 'Bank connection needs re-login in the connector — mark anyway for now' : code==='not_granted' ? 'You declined the bank check — mark anyway if you\'ve seen it' : 'Couldn\'t reach the bank just now — try again or mark anyway');
  }
}
function markGot(id, manual=false){ const c=S.money.checks.find(c=>c.id===id); c.got=true; c.gotOn=TODAY; c.verified=false; unverifiedId=null; const q=S.quarters[THIS_Q]; const kr=q?.objectives.find(o=>o.track==='modeling')?.krs.find(k=>/checks received/i.test(k.text)&&!k.src); if(kr) kr.current++; commit(); toast(`Logged ${money0(c.amt)}. Move ${money0(c.amt*S.money.s.taxRate)} to Tax Buffer today.`); }
function unGot(id){ const c=S.money.checks.find(c=>c.id===id); if (c.unsched){ S.money.checks=S.money.checks.filter(x=>x.id!==id); } c.got=false; delete c.gotOn; delete c.split; delete c.done; delete c.dismissed; if (c.expAmt){ c.amt=c.expAmt; delete c.expAmt; } c.verified=false; c.note=(c.note||'').replace(' · ✓ bank',''); const q=S.quarters[THIS_Q]; const kr=q?.objectives.find(o=>o.track==='modeling')?.krs.find(k=>/checks received/i.test(k.text)&&!k.src); if(kr&&kr.current>0) kr.current--; commit({skipXp:true}); }
function addCheck(e){ e.preventDefault(); const [d,a,n]=e.target.querySelectorAll('input'); S.money.checks.push({id:uid(),d:d.value,amt:+a.value,note:n.value.trim()||'manual',got:false}); commit({skipXp:true}); return false; }
function addTaxPaid(e){ e.preventDefault(); const [d,a]=e.target.querySelectorAll('input'); const who=e.target.querySelector('select').value; S.money.taxPaid.push({id:uid(),d:d.value,who,amt:+a.value}); commit(); return false; }
function delTaxPaid(id){ S.money.taxPaid=S.money.taxPaid.filter(p=>p.id!==id); commit({skipXp:true}); }

/* ---------- DEADLINES ---------- */
const DLTYPES = {tax:'Tax', money:'Money', datum:'Datum', content:'Content', other:'Other'};
function dlTypeOf(t){ return /401|fidelity|\bira\b|buffer|cpa|bank/i.test(t) ? 'money' : /tax|return|\best\b/i.test(t) ? 'tax' : /datum|grillz|dba|ein/i.test(t) ? 'datum' : /tiktok|\big\b|post|handle|follower/i.test(t) ? 'content' : /upwork|cad|proposal|portfolio/i.test(t) ? 'cad' : /401|fidelity|ira|buffer|cpa|bank/i.test(t) ? 'money' : 'other'; }
function seedDeadlines(st){ if (Array.isArray(st.dl)) return; st.dl = DEADLINES.map(([d,text])=>({id:uid(), d, text, type:dlTypeOf(text), done:''})); }
const dlWords = t => (t||'').toLowerCase().match(/[a-z]{4,}/g) || [];
// a stored deadline on the same date as a key result, sharing a word, is the same thing: link them so one tick does both
function dlKr(x){ const q=quarterOf(x.d), Q=S.quarters[q]; if(!Q) return null; const w=new Set(dlWords(x.text)); for (const o of Q.objectives) for (const k of o.krs) if (krDue(k,q)===x.d && dlWords(k.text).some(v=>w.has(v))) return {o,k,q}; return null; }
function dlAll(){ return rpgC('dlAll', dlAll0).map(x=>({...x})); }
function dlAll0(){
  const out=(S.dl||[]).map(x=>({...x, src:'own'})), linked=new Set();
  for (const x of out){ const m=dlKr(x); if(m){ linked.add(m.k.id); x.kr=m; } }
  const P=projection(); for (const x of out) if (x.type==='tax'){ const pay=P.payouts.find(p=>p.d===x.d); if (pay) x.amt=pay.pay; }
  for (const [q,Q] of Object.entries(S.quarters||{})) for (const o of Q.objectives) for (const k of o.krs){ const d=krDue(k,q); if (d && !linked.has(k.id) && !krHit(k)) out.push({id:'kr-'+k.id, d, text:k.text.replace(/\s*\([^)]*\)\s*$/,''), type:({grillz:'datum',content:'content',cad:'cad',financial:'money',modeling:'money'})[o.track]||'other', done:'', src:'kr', from:'key result', go:`curQ='${q}';qOpen='${o.id}';go('quarter')`}); }
  try { for (const [d,label] of DUES){ if (d<TODAY || daysBetween(TODAY,d)>120) continue; if (out.some(x=>x.src==='own' && Math.abs(daysBetween(x.d,d))<=3 && (x.type==='tax'||/tax|estimat|1040/i.test(x.text||'')))) continue; const pay=P.payouts.find(p=>p.d===d); out.push({id:'est-'+d, d, text:`Estimated tax · ${label}`, type:'tax', amt:pay?pay.pay:undefined, done:'', src:'tax', from:'tax calendar', go:"moneyTab='taxes';go('money')"}); } } catch(e){}
  for (const c of S.money.checks) if (!c.got && daysBetween(TODAY,c.d)<=45) out.push({id:'ck-'+c.id, d:c.d, text:`Modeling check expected`, type:'money', done:'', src:'check', from:'expected check', go:"moneyTab='waterfall';go('money')"});
  // b304: an old tax bill puts "file it" and each payment-plan date on the calendar until it's settled
  try { for (const t of tdOpen()){ const go="moneyTab='taxes';go('money')";
    if (!t.filed) out.push({id:'td-f-'+t.id, d:t.fileBy||TODAY, text:`File ${t.yr} ${t.who==='IRS'?'federal':t.who} tax return`, type:'money', done:'', src:'tax', from:'old tax bill', go});
    const P=t.plan; if (P && +P.mo>0) out.push({id:'td-p-'+t.id, d:billNext(+P.day||28, TODAY), text:`${t.who} payment plan · ${money0(Math.min(+P.mo, tdLeft(t)))}`, type:'money', done:'', src:'tax', from:'payment plan', go}); } } catch(e){}
  const H=(S.hid||{}).dl||{};
  return out.filter(x=>!H[x.id]).sort((a,b)=>a.d.localeCompare(b.d));
}
function dlRel(d){ const n=daysBetween(TODAY,d); if (n<0) return `${-n}d late`; if (n===0) return 'today'; if (n===1) return 'tomorrow'; if (n<14) return `in ${n} days`; if (n<=60) return `in ${Math.round(n/7)} weeks`; return `in ${Math.round(n/30.4)} months`; }
const dlDate = d => d.slice(0,4)===THIS_Y ? nice(d) : parseD(d).toLocaleDateString('en-US',{month:'short',day:'numeric',year:'numeric'});
let dlOpen=null, dlType='';
function dlToggle(id){ const x=(S.dl||[]).find(x=>x.id===id); if(!x) return; x.done = x.done ? '' : TODAY; const m=dlKr(x); if (x.done && m && !krHit(m.k)) m.k.current=m.k.target; commit(); if (x.done){ confetti(); toast(m?'Done — the matching key result is ticked too':'Deadline done'); } }
function dlSet(id,f,v){ const x=(S.dl||[]).find(x=>x.id===id); if(!x) return; if (f==='d' && !/^\d{4}-\d{2}-\d{2}$/.test(v)) return; if (f==='text' && !v.trim()) return; if (f==='d' && v!==x.d && v>x.d) x.moved=(x.moved||0)+1; x[f]=f==='text'?v.trim():v; commit({skipXp:true}); }
let dlDelArmed=null;
function dlDel(id){ if(dlDelArmed!==id){ dlDelArmed=id; toast('Tap Delete again to remove it'); setTimeout(()=>{ if(dlDelArmed===id) dlDelArmed=null; },3000); return; } dlDelArmed=null; dlOpen=null; S.dl=(S.dl||[]).filter(x=>x.id!==id); commit({skipXp:true}); }
function dlAdd(e){ e.preventDefault(); const [t,d]=e.target.querySelectorAll('input'), ty=e.target.querySelector('select'); if(!t.value.trim()||!d.value) return false; (S.dl ||= []).push({id:uid(), d:d.value, text:t.value.trim(), type:ty.value, done:''}); dFold.dladd=false; commit({skipXp:true}); toast('Deadline added'); return false; }
function vDeadlines(){
  const all=dlAll(), types=[...new Set(all.map(x=>x.type))].filter(t=>DLTYPES[t]);
  const list=all.filter(x=>!dlType||x.type===dlType), open=list.filter(x=>!x.done), done=list.filter(x=>x.done).sort((a,b)=>b.done.localeCompare(a.done));
  const n=x=>daysBetween(TODAY,x.d), G=[['Overdue',open.filter(x=>n(x)<0)],['This week',open.filter(x=>n(x)>=0&&n(x)<=7)],['This month',open.filter(x=>n(x)>7&&n(x)<=30)]], later=open.filter(x=>n(x)>30);
  const next=all.filter(x=>!x.done && n(x)>=0)[0], lateN=all.filter(x=>!x.done&&n(x)<0).length;
  const row=x=>{ const dd=n(x), late=!x.done&&dd<0, soon=!x.done&&dd>=0&&dd<=7, isOpen=dlOpen===x.id;
    const meta=`${dlDate(x.d)} · ${DLTYPES[x.type]||'Other'}${x.kr?' · 🎯':''}${x.amt?` · buffer needs ${money0(x.amt)}`:''}`;
    if (x.src!=='own') return `<div class="txr" data-hold="dl:${x.id}"><button class="txh" onclick="${x.go}"><span class="txd" style="padding-left:38px"><b>${esc(x.text)}</b><small>${meta}</small></span><span class="sub" style="white-space:nowrap;font-weight:600;${late?'color:var(--bad)':soon?'color:var(--warn)':''}">${dlRel(x.d)} ›</span></button></div>`;
    return `<div class="txr" data-hold="dl:${x.id}"><div class="dedh"><button class="krbox ${x.done?'on':''}" style="margin:0 6px 0 2px" onclick="dlToggle('${x.id}')" aria-pressed="${!!x.done}" aria-label="${x.done?'Mark not done':'Mark done'}">${x.done?'✓':''}</button><button class="txh" onclick="dlOpen=dlOpen==='${x.id}'?null:'${x.id}';render()"><span class="txd"><b style="${x.done?'text-decoration:line-through;color:var(--muted)':''}">${esc(x.text)}</b><small>${meta}</small></span><span class="sub" style="white-space:nowrap;font-weight:600;${late?'color:var(--bad)':soon?'color:var(--warn)':''}">${x.done?'done '+nice(x.done):dlRel(x.d)}</span></button></div>
      ${isOpen?`<div class="txe" style="padding-left:38px"><label>Name<textarea class="inp grow" rows="1" onchange="dlSet('${x.id}','text',this.value)">${esc(x.text)}</textarea></label><label>Date<input class="inp" type="date" value="${x.d}" onchange="dlSet('${x.id}','d',this.value)"></label><label>Type<select class="inp" onchange="dlSet('${x.id}','type',this.value)">${Object.entries(DLTYPES).map(([k,l])=>`<option value="${k}" ${x.type===k?'selected':''}>${l}</option>`).join('')}</select></label><button class="btn danger sm" onclick="dlDel('${x.id}')">Delete</button></div>`:''}</div>`; };
  const grp=(name,items,col)=>items.length?`<div class="row between" style="margin:14px 2px 2px"><span class="tag" style="${col?'color:'+col:''}">${name}</span><span class="tag num">${items.length}</span></div>${items.map(row).join('')}`:'';
  const alsoCal=(()=>{ try { return agendaFor(TODAY,addDays(TODAY,14)).filter(x=>x.tag!=='Due'&&x.tag!=='Pay'); } catch(e){ return []; } })();
  return `<div class="hdr"><h2>Deadlines</h2><span class="sub">${all.filter(x=>!x.done).length} open${lateN?` · <span style="color:var(--bad)">${lateN} overdue</span>`:''}</span></div>
  ${next?`<div class="card sec" style="background:linear-gradient(135deg,rgba(245,165,36,.14),transparent 70%),var(--card)"><div class="tag">Next up</div><div class="row between" style="align-items:baseline;gap:10px;flex-wrap:nowrap;margin-top:4px"><h2 style="font-size:20px;min-width:0">${esc(next.text)}</h2><b class="num" style="white-space:nowrap;font-size:17px">${dlRel(next.d)}</b></div><div class="sub" style="margin-top:4px">${dlDate(next.d)}${next.amt?` · buffer needs ${money0(next.amt)}`:''}</div></div>`:''}
  <div class="card sec">
    <div class="tchips"><button class="${!dlType?'on':''}" onclick="dlType='';render()">All</button>${types.map(t=>`<button class="${dlType===t?'on':''}" onclick="dlType='${t}';render()">${DLTYPES[t]}</button>`).join('')}</div>
    ${grp(G[0][0],G[0][1],'var(--bad)')}${grp(G[1][0],G[1][1],'var(--warn)')}${grp(G[2][0],G[2][1])}
    ${open.length?'':'<div class="empty" style="margin-top:12px">✨ All clear</div>'}
    ${later.length?infold('dllater','Later',`${later.length}`,later.map(row).join('')):''}
    ${done.length?infold('dldone','Done',`${done.length}`,done.map(row).join('')):''}
    ${hidFold('dl')}
    ${infold('dladd','Add a deadline','',`<form class="stack" style="gap:8px" onsubmit="return dlAdd(event)"><input class="inp" placeholder="what's due" required><div class="row" style="gap:8px;flex-wrap:nowrap"><input class="inp" type="date" required style="flex:1;min-width:0" value="${TODAY}"><select class="inp" style="width:auto">${Object.entries(DLTYPES).map(([k,l])=>`<option value="${k}" ${k==='other'?'selected':''}>${l}</option>`).join('')}</select></div><button class="btn">Add deadline</button></form>`)}
    <div class="help" style="margin-top:10px">Key-result dates and expected checks show here by themselves; tap one to go to it. Tap a circle to tick your own off, or the row to edit it. Press and hold any row to hide or delete it.</div>
  </div>`;
}

/* ---------- EVOLVE (route explorer) ---------- */
let routePicks = null, routeLvl = 10;
let routeSeed = null;
// an evolution pick only counts once its level is reached; picks for levels still ahead (left over from the old 10-level scale) go back to being previews
function releaseEvo(){ const e=S.evo; if(!e) return; const ks=Object.keys(e); if(!ks.length) return; const stg=stageOf(levelFor(computeXP())); let ch=false;
  for (const k of ks) if (+k>stg){ if (routePicks) routePicks[k]=e[k]; else (routeSeed ||= {})[k]=e[k]; delete e[k]; ch=true; }
  if (ch){ try{ avatarCache.clear(); }catch(x){} S.updatedAt=Date.now(); saveLocal(); scheduleDbWrite(); if (prefsRef) prefsRef.set({dbLook:S.dbLook||null, evo:S.evo||{}, updatedAt:Date.now()}).catch(()=>{}); } }
function routeInit(){ if(!routePicks){ routePicks = {}; for(let l=2;l<=10;l++) routePicks[l] = (S.evo||{})[l] || (routeSeed||{})[l] || 'M'; } for(let l=2;l<=10;l++) if((S.evo||{})[l]) routePicks[l]=S.evo[l]; }
function routeSet(l,p){ if((S.evo||{})[l]) return; routePicks[l]=p; render(); }
function routeAll(p){ for(let l=2;l<=10;l++) if(!(S.evo||{})[l]) routePicks[l]=p; render(); }
function routePrevInner(){ return `<div class="avatar" style="cursor:default">${avatarSVG(routeLvl,'hype',200,routePicks)}<span class="lvlpip num">${evoLevel(routeLvl)}</span></div>`; }
function routeListInner(){ return [2,3,4,5,6,7,8,9,10].filter(l=>l<=routeLvl).map(l=>`${PATHS[routePicks[l]].icon} ${esc(EVO[l][routePicks[l]].name)}`).join(' · ')||'base form'; }
function routeLevel(v){ routeLvl=+v; const a=document.getElementById('routePrev'), b=document.getElementById('routeList'), t=document.getElementById('routeTag'); if(a&&b){ a.innerHTML=routePrevInner(); b.innerHTML=routeListInner(); if(t) t.textContent=`This route at Lv ${evoLevel(routeLvl)}`; } else render(); }
function evoTile(l, lvl, picks, size, mood='smile'){
  const locked = l>lvl;
  return `<div class="evo-tile ${locked?'locked':''}"><div class="avatar" style="cursor:default;filter:none">${avatarSVG(l, locked?'neutral':mood, size, picks)}<span class="lvlpip num" style="width:22px;height:22px;font-size:10px;border-width:2px">${evoLevel(l)}</span>${locked?'<span class="lock">🔒</span>':''}</div><small>${LEVELS[l-1]}</small></div>`;
}
