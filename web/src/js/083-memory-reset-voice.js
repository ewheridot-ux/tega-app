/* ---------- memory: what he remembers from earlier days ---------- */
function recordMem(){ try { const M=(S.mem ||= {}), k=[]; for (const x of (S.dl||[])) if (!x.done && x.d<TODAY) k.push('late:'+x.text); const F=flexNow(); if (F && F.left<0) k.push('flexover'); M[TODAY]=k; const cut=addDays(TODAY,-45); for (const d of Object.keys(M)) if (d<cut) delete M[d]; } catch(e){} }
function memCount(key, days){ const M=S.mem||{}, from=addDays(TODAY,-days); return Object.keys(M).filter(d=>d>=from && d<=TODAY && (M[d]||[]).includes(key)).length; }
function remember(){
  const out=[], now=new Date(), hr=now.getHours(), dow=now.getDay(), dn=now.toLocaleDateString('en-US',{weekday:'long'}).toLowerCase(), salt=dayHash(TODAY)+hr+3;
  const add=(...v)=>out.push(v[(salt+out.length)%v.length]), cut=(t,n=48)=>{ t=String(t).trim(); return t.length>n?t.slice(0,n-1).trim()+'…':t; };
  const d=S.days[TODAY], pw=weekShift(THIS_WEEK,-1), prv=week(pw).review||{};
  if (prv.oneThing && !week(THIS_WEEK).oneDone && dow>=3) add(`sunday you said the one thing was “${cut(prv.oneThing)}”. it’s ${dn}.`, `“${cut(prv.oneThing)}” was THE one thing this week. your words. not mine.`, `remember “${cut(prv.oneThing)}”? you wrote that. sunday. with confidence.`);
  const seen={}; for (let i=0;i<10;i++){ const x=S.days[addDays(TODAY,-i)]; if (!x) continue; for (const t of x.top3){ const k=t.text.trim().toLowerCase(); if (!k) continue; const o=(seen[k] ||= {n:0,done:false,text:t.text.trim()}); o.n++; if (t.done) o.done=true; } }
  const rpt=Object.values(seen).filter(o=>o.n>=3&&!o.done).sort((a,b)=>b.n-a.n)[0];
  if (rpt) add(`“${cut(rpt.text)}” has been in your top 3 ${rpt.n} times. it pays rent now.`, `${rpt.n} days of writing “${cut(rpt.text)}”. writing it is not doing it. i checked.`, `“${cut(rpt.text)}” again? we’ve met. ${rpt.n} times.`);
  const late=(S.dl||[]).filter(x=>!x.done&&x.d<TODAY).map(x=>[x,memCount('late:'+x.text,30)]).sort((a,b)=>b[1]-a[1])[0];
  if (late && late[1]>=3) add(`i’ve brought up “${cut(late[0].text)}” on ${late[1]} different days. starting to feel ignored.`, `day ${late[1]} of me mentioning “${cut(late[0].text)}”. i have nothing else going on.`);
  const mv=(S.dl||[]).filter(x=>!x.done&&(x.moved||0)>=2).sort((a,b)=>b.moved-a.moved)[0];
  if (mv) add(`“${cut(mv.text)}” has been rescheduled ${mv.moved} times. that’s not a deadline that’s a suggestion.`, `you’ve moved “${cut(mv.text)}” ${mv.moved} times. it’s getting frequent flyer miles.`);
  for (const [n,label] of [[7,'a week ago today'],[14,'two weeks ago today'],[30,'a month ago today']]){ const w=S.wins.find(x=>x.d===addDays(TODAY,-n)&&x.text); if (w){ const t=cut(w.text.replace(/^[^\w“"']+/,''),56); add(`${label}: “${t}”. that guy was locked in.`, `${label} you logged “${t}”. i kept the receipt.`, `throwback. ${label}: “${t}”. do it again.`); break; } }
  const lw=S.days[addDays(TODAY,-7)], lwDone=lw?lw.top3.filter(t=>t.done).length:0, tdDone=d?d.top3.filter(t=>t.done).length:0;
  if (lw && lwDone===3 && tdDone<3 && hr>=15) add(`last ${dn} you went 3/3. today’s you is losing to last week’s you.`, `last ${dn}: 3/3. today: ${tdDone}/3. i’m not saying anything. i’m just saying.`);
  else if (!dayActive(addDays(TODAY,-7)) && d && dayActive(TODAY) && Object.keys(S.days).some(k=>k<addDays(TODAY,-7))) add(`last ${dn} you didn’t even open the app. growth. lowkey.`, `last ${dn}: nothing. today: something. character development.`);
  const feels=[0,1,2].map(i=>S.days[addDays(TODAY,-i)]?.checkin?.feel); if (feels.every(v=>v!=null && v<=1)) add('three days of low energy check-ins. sleep is free btw.', 'third “running on empty” in a row. who’s driving.');
  const fo=memCount('flexover',14), F=flexNow(); if (F && F.left<0 && fo>=4) add(`spending has been over for ${fo} days. at this point it’s a lifestyle.`, `${fo}   days over budget. i’ve been counting. it’s all i do.`);
  const oq=(S.quests||[]).filter(q=>!q.done&&q.created).sort((a,b)=>a.created<b.created?-1:1)[0];
  if (oq && daysBetween(oq.created,TODAY)>=10){ const n=daysBetween(oq.created,TODAY); add(`“${cut(oq.text)}” has been a quest for ${n} days. that’s not a quest that’s lore.`, `${n} days since you added “${cut(oq.text)}”. it has seniority now.`); }
  if (prv.blocker && dow>=1 && dow<=3) add(`last week’s blocker was “${cut(prv.blocker,56)}”. still blocking or just a vibe now?`, `you blamed “${cut(prv.blocker,56)}” last week. checking in on that.`);
  const ar=artStats(); if (ar.n && ar.gap>=10) add(`${ar.gap} days since you posted any art. procreate thinks you died.`, `last piece went up ${ar.gap} days ago. the wall is collecting dust.`, `no new art in ${ar.gap} days. the apple pencil is at 100%. suspicious.`);
  const gs=gtrStats(), cut2=cut; if (gs.n && gs.gap>=7) add(`${gs.gap} days since you touched the guitar. it’s furniture now.`, `the guitar hasn’t been played in ${gs.gap} days. it’s writing a breakup song about you.`, `${gs.gap} days no guitar. your calluses filed for unemployment.`);
  const stuck=(S.gtr?.songs||[]).filter(x=>x.status===0&&daysBetween(x.added,TODAY)>=21).sort((a,b)=>a.added<b.added?-1:1)[0];
  if (stuck){ const n=daysBetween(stuck.added,TODAY); add(`you’ve been “learning” “${cut2(stuck.name,36)}” for ${n} days. the band broke up faster.`, `“${cut2(stuck.name,36)}”: day ${n} of learning. at some point it’s just listening.`); }
  const cl=(S.gtr?.songs||[]).find(x=>x.status===2&&x.cleanOn&&[7,30].includes(daysBetween(x.cleanOn,TODAY))); if (cl) add(`you got “${cut2(cl.name,36)}” clean ${daysBetween(cl.cleanOn,TODAY)} days ago. can you still play it tho.`);
  const ig=igStats(); if (ig.gap!==null && ig.gap>=14) add(`${ig.gap} days since your last instagram post. ${ig.G.followers.toLocaleString('en-US')} followers think you moved.`, `last ig post was ${ig.gap} days ago. the algorithm filed a missing person report.`, `${ig.gap} days no post. your last one did ${ig.G.posts&&ig.G.posts[0]?ig.G.posts.slice().sort((a,b)=>a.ts<b.ts?1:-1)[0].views.toLocaleString('en-US'):'fine'} views and you just… left.`);
  const tk=tkStats(); if (tk.gap!==null && tk.gap>=60) add(`your last tiktok was in ${tk.lastPost.slice(0,4)}. it’s giving abandoned building.`, `${tk.G.followers} tiktok followers have been waiting since ${tk.lastPost.slice(0,4)}. patient kings.`);
  if (ig.best && ig.best[2]>=300 && daysBetween(ig.best[0],TODAY)<=21) add(`${nice(ig.best[0])} did ${ig.best[2]} views in a day. so you do know how. interesting.`);
  for (const a of annToday().slice(0,1)) add(`${annLabel(a.n)} since ${a.name}. i kept count. somebody had to.`, `today is ${annLabel(a.n)} since ${a.name}. happy anniversary to us i guess.`);
  { const TL=tells().found; if (TL.length) out.push(TL[(dayHash(TODAY)+hr)%TL.length].q); }
  const st=dailyStreak(); if (st>=4 && st===bestDailyStreak()) add('this is your longest streak ever. i was there for all of it. obviously.', `${st} days. personal record. i remember when it was 1.`);
  return out;
}
/* ---------- weekly reset: one guided flow (recap → clean up → next week → money) ---------- */
let rsStep=0, rsW=null, rsCarry={}, rsKill={}, rsPush={}, rsQuest={};
function resetWeek(){ return new Date().getDay()===0 ? THIS_WEEK : weekShift(THIS_WEEK,-1); }
function resetDue(){ const dow=new Date().getDay(), R=resetWeek(), wk=week(R); if (wk.reset || wk.review?.done) return null; if (dow===0) return R; if (dow<=2 && Object.keys(S.days).some(k=>isoWeek(k)===R)) return R; return null; }
function rsLeft(R){
  const wk=week(R), ex=(wk.extra||[]).filter(i=>!wk.inits[i.id]);
  const stale=(S.quests||[]).filter(q=>!q.done && q.created && daysBetween(q.created,TODAY)>=7);
  const late=(S.dl||[]).filter(x=>!x.done && x.d<TODAY);
  const seen=new Set(), t3=[]; for (const k of weekDays(R)){ const x=S.days[k]; if (!x) continue; for (const t of x.top3){ const key=t.text.trim().toLowerCase(); if (!key||seen.has(key)) continue; seen.add(key); const everDone=weekDays(R).some(j=>S.days[j]?.top3.some(u=>u.done&&u.text.trim().toLowerCase()===key)); if (!everDone && !(S.quests||[]).some(q=>!q.done&&q.text.trim().toLowerCase()===key)) t3.push(t); } }
  return {ex,stale,late,t3};
}
function openReset(w){ return openReview(w); }
function openResetOld(w){ rsW=w||resetWeek(); rsStep=0; rsCarry={}; rsKill={}; rsPush={}; rsQuest={}; for (const i of rsLeft(rsW).ex) rsCarry[i.id]=true; renderReset(); }
function closeReset(){ const m=document.getElementById('rs'); if (m) m.remove(); }
function rsAutoTracks(){ const wk=ensureWeek(rsW), sug=trackSuggest(rsW); wk.review.tracks ||= {}; for (const t of TRACKS) if (sug[t.key] && !wk.review.tracks[t.key]) wk.review.tracks[t.key]=sug[t.key].v; commit({skipXp:true}); renderReset(); }
function rsTrack(t,v){ const wk=ensureWeek(rsW); wk.review.tracks ||= {}; wk.review.tracks[t] = wk.review.tracks[t]===v ? '' : v; commit({skipXp:true}); renderReset(); }
function rsSet(f,v){ ensureWeek(rsW).review[f]=v.trim(); commit({skipXp:true}); }
function renderReset(){
  let m=document.getElementById('rs'); if(!m){ m=document.createElement('div'); m.id='rs'; document.body.appendChild(m); }
  const R=rsW, P=weekShift(R,1), r=weekRecap(R), wk=week(R), rv=wk.review||{}, L=rsLeft(R), hrs=x=>x>=60?(Math.round(x/6)/10)+'h':x+'m';
  const tile=(v,l)=>`<div class="stat"><b class="num">${v}</b><small>${l}</small></div>`, of=n=>`<span class="sub" style="font-size:14px;font-weight:600"> /${n}</span>`;
  const tog=(on,label,side,act)=>`<div class="check ${on?'on':''}" onclick="${act};renderReset()" role="button" aria-pressed="${!!on}"><div class="box">${on?'✓':''}</div><div class="txt" style="text-decoration:none;color:var(--fg)">${label}</div><div class="side">${side}</div></div>`;
  const verdict = r.active>=6&&r.t3d>=r.t3w*0.8 ? 'ok that was a real week. i have no jokes. annoying.' : r.active>=4 ? 'mid week. not an insult. mid is a foundation.' : r.active>=1 ? 'we showed up sometimes. the bar was on the floor and we stepped over it.' : 'the week happened without us. it’s fine. new one’s free.';
  const nothing = !L.ex.length && !L.stale.length && !L.late.length && !L.t3.length;
  const nx=S.money.checks.filter(c=>!c.got).sort((a,b)=>a.d.localeCompare(b.d))[0], sp=nx?splitFor(nx):null, F=flexNow();
  const soon=(S.dl||[]).filter(x=>!x.done && x.d>=TODAY && x.d<=addDays(TODAY,8)).sort((a,b)=>a.d.localeCompare(b.d));
  const nKill=Object.values(rsKill).filter(Boolean).length, nCarry=L.ex.filter(i=>rsCarry[i.id]).length, nPush=L.late.filter(x=>rsPush[x.id]).length, nQ=L.t3.filter((t,i)=>rsQuest[i]).length;
  const steps=[
    `<h2 style="font-size:22px">How the week went</h2><div class="sub" style="margin-bottom:12px">${nice(weekMonday(R))} – ${nice(addDays(weekMonday(R),6))}</div>
     <div class="grid g4 acct-tiles" style="margin-bottom:12px">${tile(r.active+of(r.n),'days showed up')}${tile(r.t3d+of(r.t3w),'Top 3 done')}${tile(r.bench?hrs(r.bench):'0','at the bench')}${tile(r.posts,'posts')}</div>
     <div class="row" style="gap:6px;margin-bottom:12px"><span class="chip">${r.habDone} habit ticks</span><span class="chip">⚔️ ${r.quests} quest${r.quests===1?'':'s'}</span>${r.landed?`<span class="chip">💵 ${money0(r.landed)} landed</span>`:''}<span class="chip">Spending money ${money0(r.flex)}</span></div>
     ${r.best&&r.best[1]?`<div style="font-size:14px;margin-bottom:6px"><b>Held up:</b> ${r.best[0].icon||''} ${esc(r.best[0].name)} on ${r.best[1]} day${r.best[1]===1?'':'s'}</div>`:''}
     ${r.slipped.length?`<div style="font-size:14px;margin-bottom:10px"><b>Slipped:</b> ${r.slipped.map(esc).join(' · ')}</div>`:''}
     <div class="quip say" style="margin-top:12px">${esc(verdict)}</div>`,
    `<h2 style="font-size:22px">Clean up</h2><div class="sub" style="margin-bottom:12px">Decide what comes with you. Anything unticked stays where it is.</div>
     ${nothing?`<div class="empty">🤨 Nothing left over</div>`:''}
     ${L.ex.length?`<div class="tag" style="margin-bottom:6px">Unfinished</div><div class="stack" style="margin-bottom:14px">${L.ex.map(i=>tog(rsCarry[i.id],esc(i.text),rsCarry[i.id]?'carry':'drop',`rsCarry['${i.id}']=!rsCarry['${i.id}']`)).join('')}</div>`:''}
     ${L.t3.length?`<div class="tag" style="margin-bottom:6px">Never done</div><div class="stack" style="margin-bottom:14px">${L.t3.map((t,i)=>tog(rsQuest[i],esc(t.text.trim()),rsQuest[i]?'→ quest':'let go',`rsQuest[${i}]=!rsQuest[${i}]`)).join('')}</div>`:''}
     ${L.late.length?`<div class="tag" style="margin-bottom:6px">Overdue</div><div class="stack" style="margin-bottom:14px">${L.late.map(x=>tog(rsPush[x.id],esc(x.text),rsPush[x.id]?`→ ${nice(addDays(TODAY,7))}`:`${daysBetween(x.d,TODAY)}d late`,`rsPush['${x.id}']=!rsPush['${x.id}']`)).join('')}</div>`:''}
     ${L.stale.length?`<div class="tag" style="margin-bottom:6px">Old quests</div><div class="stack">${L.stale.map(q=>tog(rsKill[q.id],`<span style="${rsKill[q.id]?'text-decoration:line-through;color:var(--muted)':''}">${esc(q.text)}</span>`,rsKill[q.id]?'delete':`${daysBetween(q.created,TODAY)}d old`,`rsKill['${q.id}']=!rsKill['${q.id}']`)).join('')}</div>`:''}`,
    `<h2 style="font-size:22px">Next week</h2><div class="sub" style="margin-bottom:12px">One thing that makes the week a win, and what got in the way.</div>
     <div class="tag" style="margin-bottom:6px">The one thing</div>
     <input class="inp" style="width:100%;box-sizing:border-box" placeholder="${esc(r.focus)}" value="${esc(rv.oneThing||'')}" onchange="rsSet('oneThing',this.value)">
     ${rv.oneThing?'':`<button class="btn ghost sm" style="margin-top:8px" onclick="rsSet('oneThing','${esc(r.focus).replace(/'/g,'’')}');renderReset()">Use “${esc(r.focus)}”</button>`}
     <div class="tag" style="margin:14px 0 6px">What got in the way</div>
     <input class="inp" style="width:100%;box-sizing:border-box" placeholder="be honest. he remembers." value="${esc(rv.blocker||'')}" onchange="rsSet('blocker',this.value)">
     <div class="row between" style="margin:16px 0 6px"><span class="tag">Rate each track</span><button class="btn ghost sm" onclick="rsAutoTracks()">Fill from what I ticked</button></div>
     <div class="stack" style="gap:6px;grid-template-columns:minmax(0,1fr)">${TRACKS.map(t=>`<div class="row between" style="gap:8px;flex-wrap:nowrap;padding:6px 10px;border-radius:var(--r2);background:var(--card2)"><span style="min-width:0;font-size:13px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis">${t.icon} ${esc(t.name)}</span><span class="row" style="gap:4px;flex-wrap:nowrap">${[['ok','✅'],['warn','⚠️'],['bad','❌']].map(([v,e])=>`<button class="iconbtn" style="background:${(rv.tracks||{})[t.key]===v?'var(--fg)':'var(--card)'}" onclick="rsTrack('${t.key}','${v}')" aria-pressed="${(rv.tracks||{})[t.key]===v}" aria-label="${t.name} ${v}">${e}</button>`).join('')}</span></div>`).join('')}</div>`,
    `<h2 style="font-size:22px">Money this week</h2><div class="sub" style="margin-bottom:12px">Know the split before the check lands.</div>
     ${nx?`<div class="card" style="background:var(--card2);padding:14px;margin-bottom:12px"><div class="row between"><b>Next check · amount TBD</b><span class="sub">${nice(nx.d)}${nx.d<TODAY?' · late':` · in ${daysBetween(TODAY,nx.d)}d`}</span></div>
       <div class="stack" style="gap:4px;margin-top:10px;font-size:13px">${MOVES.filter(([k])=>sp[k]>0).map(([k,l,,ic])=>`<div class="row between"><span>${ic} ${k==='ret'&&sp.retLabel?esc(sp.retLabel):l}</span><b class="num">${money0(sp[k])}</b></div>`).join('')}<div class="row between" style="border-top:1px solid var(--line,rgba(128,128,128,.25));padding-top:6px;margin-top:4px"><span>Stays for bills + flex</span><b class="num">${money0(sp.stay)}</b></div></div></div>`:`<div class="empty" style="margin-bottom:12px">💸 No checks on the schedule</div>`}
     ${F?`<div class="row between" style="font-size:14px;margin-bottom:8px"><span>Spending money left</span><b class="num" style="color:${F.left<0?'var(--bad)':'var(--fg)'}">${money0(F.left)}</b></div>`:''}
     ${soon.length?`<div class="tag" style="margin:12px 0 6px">Due in the next week</div><div class="stack" style="gap:4px;font-size:13px">${soon.slice(0,5).map(x=>`<div class="row between"><span style="min-width:0">${esc(x.text)}</span><span class="sub">${nice(x.d)}</span></div>`).join('')}</div>`:''}
     <div class="help keep note" style="margin-top:14px">Locking: ${[nCarry&&`${nCarry} carried to next week`,nQ&&`${nQ} turned into quest${nQ===1?'':'s'}`,nPush&&`${nPush} deadline${nPush===1?'':'s'} pushed a week`,nKill&&`${nKill} quest${nKill===1?'':'s'} deleted`,rv.oneThing&&`one thing set`].filter(Boolean).join(' · ')||'nothing changes except the week is marked reviewed'}.${rv.done?'':' +50 XP.'}</div>`,
  ];
  m.className='modal'; m.innerHTML=`<div class="card ci-card"><div class="row between" style="margin-bottom:8px"><span class="tag" style="color:var(--accent2)">Weekly reset · ${rsStep+1}/4</span><button class="x" onclick="closeReset()" aria-label="Close">✕</button></div>${steps[rsStep]}
    <div class="row between" style="margin-top:16px">${rsStep>0?`<button class="btn ghost sm" onclick="rsStep--;renderReset()">‹ Back</button>`:'<span></span>'}${rsStep<3?`<button class="btn" onclick="rsStep++;renderReset()">Next ›</button>`:`<button class="btn good" onclick="finishReset()">🔒 Lock the week</button>`}</div></div>`;
  m.querySelector('.card').scrollTop=0;
}
function finishReset(){
  const R=rsW, P=weekShift(R,1), L=rsLeft(R), wk=ensureWeek(R), nw=ensureWeek(P);
  for (const i of L.ex) if (rsCarry[i.id] && !nw.extra.some(x=>x.text===i.text)) nw.extra.push({id:uid(),track:i.track,text:i.text});
  L.t3.forEach((t,i)=>{ if (rsQuest[i]) (S.quests ||= []).push({id:uid(), text:t.text.trim(), size:'S', track:t.track||'', defn:'', created:TODAY, done:''}); });
  for (const x of L.late) if (rsPush[x.id]){ x.d=addDays(TODAY,7); x.moved=(x.moved||0)+1; }
  const kill=new Set(L.stale.filter(q=>rsKill[q.id]).map(q=>q.id)); if (kill.size) S.quests=S.quests.filter(q=>!kill.has(q.id));
  wk.review.done=true; wk.review.at ||= TODAY; wk.reset=TODAY;
  closeReset(); commit(); confetti(); toast('🔒 Week locked. New one’s yours.');
  setTimeout(()=>{ try { evoShow(); } catch(e){} }, 1400);   /* b412 */
}
/* ---------- voice: the character's lines (local pool + lines written by Claude in Tega's voice) ---------- */
let voiceIdx=0, voiceBusy=false, sampleLib=null;
(async()=>{ try { if (window.claude && typeof claude.use==='function') sampleLib = await claude.use('sample'); if (sampleLib && typeof view!=='undefined' && view==='evolve') render(); } catch(e){} })();
function voiceBucket(){ const hr=new Date().getHours(), d=S.days[TODAY]; if (hr>=22||hr<5) return 'night'; if (d && d.top3.some(t=>t.text.trim()) && d.top3.every(t=>t.done)) return 'done'; if (hr<12 && !d?.checkin) return 'morning'; return 'day'; }
function voiceAI(){ const v=S.voice; if (!v || v.d!==TODAY || !v.lines) return []; const b=voiceBucket(), L=v.lines; return [...(L[b]||[]), ...(b==='day'?[]:(L.day||[]))]; }
function voicePool(mood,k){ return rpgC('voice:'+mood+':'+k+':'+new Date().getHours(), ()=>voicePool0(mood,k)).slice(); }   // b298: once per data version and hour
function voicePool0(mood,k){
  const hr=new Date().getHours(), no=new Set(S.voiceNo||[]), Q=QUOTES[mood]||QUOTES.neutral, sh=(parseInt(TODAY.replace(/-/g,''),10)+hr)%Q.length;
  const q=[...Q.slice(sh),...Q.slice(0,sh)];
  if (k!==TODAY) return q.slice(0,4);
  const obs=observeAll(), ai=voiceAI(), mem=remember(), out=[];
  const n=Math.max(obs.length, ai.length, mem.length);
  for (let i=0;i<n;i++){ if (ai[i]) out.push(ai[i]); if (obs[i]) out.push(obs[i]); if (mem[i]) out.push(mem[i]); }
  if (!S.days[TODAY]?.checkin && hr<12) out.push(...QUOTES.morning.slice(sh%QUOTES.morning.length).slice(0,2));
  out.push(...q.slice(0,4));
  return [...new Set(out)].filter(x=>!no.has(x));
}
function voiceLine(mood,k){ const p=voicePool(mood,k); return p.length ? p[voiceIdx%p.length] : pick(QUOTES.neutral); }
function voiceNext(mood,k){ petLine=null; voiceIdx++; const el=document.getElementById('quip'); if (!el) return; el.style.opacity=0; setTimeout(()=>{ el.textContent=voiceLine(mood,k); el.style.opacity=1; },120); }
function voiceFacts(){
  const d=S.days[TODAY], F=flexNow(), st=dailyStreak(), f=[], now=new Date();
  f.push(`time: ${now.toLocaleDateString('en-US',{weekday:'long'})} ${now.toTimeString().slice(0,5)}`);
  f.push(`level ${levelFor(computeXP())} (${titleOf(levelFor(computeXP()))}), daily streak ${st} days`);
  if (d){ const t=d.top3.filter(x=>x.text.trim()); f.push(t.length?`today's top 3: ${t.map(x=>`"${x.text.trim()}" (${x.done?'done':'not done'})`).join(', ')}`:'top 3 not written yet'); f.push(d.checkin?'checked in today':'has not checked in today'); }
  else f.push('nothing logged today yet');
  f.push(`habits: ${S.habits.map(h=>`${h.name} (${d?.habits?.[h.id]?'done':'not yet'})`).join(', ')}`);
  if (F) f.push(`flex spending money left on this paycheck: ${money0(F.left)}`);
  const nx=S.money.checks.filter(c=>!c.got).sort((p,q)=>p.d<q.d?-1:1)[0]; if (nx) f.push(`next paycheck expected around ${nx.d} (amount unknown until it lands)`);
  const dls=(S.dl||[]).filter(x=>!x.done).sort((p,q)=>p.d<q.d?-1:1).slice(0,4); if (dls.length) f.push(`deadlines: ${dls.map(x=>`"${x.text}" ${x.d<TODAY?`${daysBetween(x.d,TODAY)}d LATE`:`in ${daysBetween(TODAY,x.d)}d`}`).join('; ')}`);
  const bm=benchMinsByWeek(); f.push(`Datum (his custom grillz / jewelry startup) bench minutes this week: ${bm[THIS_WEEK]||0}`);
  const arf=artStats(); f.push(arf.n?`art wall: ${arf.n} pieces, ${arf.wk} this week, last one ${arf.gap} days ago`:'art wall: empty, he draws in Procreate and on paper');
  const gf=gtrStats(); if (gf.n || (S.gtr?.songs||[]).length) f.push(`guitar: ${gf.wk} min this week, ${Math.round(gf.total/6)/10}h all time, last played ${gf.gap==null?'never logged':gf.gap+' days ago'}; songs: ${(S.gtr.songs||[]).slice(0,6).map(x=>`"${x.name}" (${GTR_ST[x.status]})`).join(', ')||'none listed'}`);
  const igf=igStats(); f.push(`instagram @${igf.G.user}: ${igf.G.followers} followers, +${igf.new30} in 30 days, ${igf.views7} content views this week (${igf.viewsP} the week before), last post ${igf.gap==null?'over 90 days ago':igf.gap+' days ago'}`);
  const tkf=tkStats(); f.push(`tiktok @${tkf.G.user}: ${tkf.G.followers} followers, ${tkf.views30} video views in 30 days, last video ${tkf.lastPost||'unknown'}; content ideas banked: ${(S.ideas||[]).filter(x=>!x.done).length}`);
  { const TL=tells().found; if (TL.length) f.push(`patterns counted from his own log (true, use them): ${TL.slice(0,4).map(x=>x.t).join(' | ')}`); const an=annToday(); if (an.length) f.push(`anniversary today: ${annLabel(an[0].n)} since ${an[0].name}`); }
  { const L=S.drawLearn||{}, c=DRAW_PATH.find(x=>!L[x.k]); f.push(`he is teaching himself to draw: ${DRAW_PATH.filter(x=>L[x.k]).length}/9 fundamentals stages done${c?`, currently on "${c.n}"`:''}`); }
  const oq=(S.quests||[]).filter(q=>!q.done); if (oq.length) f.push(`open side quests (${oq.length}): ${oq.slice(0,5).map(q=>`"${q.text}"`).join(', ')}`);
  const ob=observeAll(); if (ob.length) f.push(`things the app noticed: ${ob.slice(0,5).join(' | ')}`);
  const me=remember(); if (me.length) f.push(`things he remembers from earlier days and weeks (use the facts, reword them): ${me.slice(0,5).join(' | ')}`);
  return f;
}
function voicePrompt(){
  const all=Object.values(QUOTES).flat(), ex=[]; for (let i=0;i<16;i++) ex.push(all[(dayHash(TODAY)+i*7)%all.length]);
  return `You write the one-liners for a tiny pixel character that lives on the home screen of Tega's personal goal-tracking app. The character is Tega's alter ego: same sense of humor as him, his best friend who roasts him because he's rooting for him. It is NOT a coach, NOT an assistant, NOT motivational.

Voice rules:
- all lowercase. 4 to 14 words. dry, deadpan, gen-z group-chat humor. slang only where it lands naturally (be so fr, cooked, aura, diabolical, lowkey, we're so back, chat, him).
- funny first. the goal reference comes in sideways, as the punchline or the setup, never as advice. no "remember to", no "you've got this", no "stay focused", no "let's".
- self-aware bits are welcome (it's a few pixels living in a phone, it has no rent, it can't blink).
- be specific: use the actual numbers, names and tasks from today's facts. a line that could be about anyone is a bad line.
- no emojis (a rare 💀 is allowed, max one in the whole set). no hashtags. no exclamation marks. no quotation marks around the whole line.
- he has a memory: when the facts include something from earlier days or weeks, bring it up like a friend who doesn't forget ("you said that last sunday too").
- every line different in shape. don't start two lines the same way. don't reuse the example lines.
${S.voiceNotes?`\nHow Tega describes his own humor (follow this above everything else):\n${S.voiceNotes}\n`:''}
Example lines in the right voice:
${ex.map(x=>'- '+x).join('\n')}
${(S.voiceLiked||[]).length?`\nLines Tega marked as "that's me" (lean this way):\n${S.voiceLiked.slice(-12).map(x=>'- '+x).join('\n')}\n`:''}${(S.voiceNo||[]).length?`\nLines Tega said were NOT him (avoid this feel):\n${S.voiceNo.slice(-12).map(x=>'- '+x).join('\n')}\n`:''}
Today's facts:
${voiceFacts().map(x=>'- '+x).join('\n')}

Write today's lines. Return ONLY JSON in exactly this shape:
{"morning":[3 lines for before he has started the day],"day":[5 lines for mid-day, mixing roast and real observations from the facts],"done":[2 lines for when the top 3 are finished, proud but still dry],"night":[2 lines for after 10pm]}`;
}
async function voiceGen(quiet){
  if (!sampleLib){ if(!quiet) toast('Fresh lines aren’t available here. He’ll use the built-in ones.'); return; }
  if (voiceBusy) return; voiceBusy=true; if (view==='evolve') render();
  try {
    const r=await sampleLib.json(voicePrompt(), {modelTier:'quick'}), L={};
    for (const k of ['morning','day','done','night']) L[k]=(Array.isArray(r?.[k])?r[k]:[]).filter(x=>typeof x==='string'&&x.trim()).map(x=>x.trim().slice(0,140)).slice(0,6);
    if (!L.day.length && !L.morning.length) throw {code:'empty'};
    S.voice={d:TODAY,lines:L}; voiceIdx=0; voiceBusy=false; commit({skipXp:true}); if(!quiet) toast('New lines in. Tap him to hear them.');
  } catch(e){
    voiceBusy=false; if (view==='evolve') render();
    if (!quiet) toast(e&&e.code==='not_granted'?'No problem. He’ll stick to the built-in lines.':e&&e.code==='rate_limited'?'Too many asks right now. Try again in a bit.':'Couldn’t write new lines just now. Try again later.');
  }
}
function voiceRate(i,up){
  const all=voiceAllToday(), t=all[i]; if (!t) return;
  const A=(S.voiceLiked ||= []), B=(S.voiceNo ||= []), from=up?B:A, to=up?A:B;
  const j=from.indexOf(t); if (j>=0) from.splice(j,1);
  const h=to.indexOf(t); if (h>=0) to.splice(h,1); else to.push(t);
  while (A.length>20) A.shift(); while (B.length>20) B.shift();
  commit({skipXp:true});
}
function voiceAllToday(){ const v=S.voice; if (!v||v.d!==TODAY||!v.lines) return []; return ['morning','day','done','night'].flatMap(k=>v.lines[k]||[]); }
function voiceCard(){
  const all=voiceAllToday(), A=new Set(S.voiceLiked||[]), B=new Set(S.voiceNo||[]);
  return `<div class="card sec"><div class="hdr"><h2>Voice</h2><span class="sub">${all.length?'written today':'built-in lines'}</span></div>
    <div class="sub" style="margin-bottom:8px">Tell him how you talk. The more specific, the more he sounds like you.</div>
    <textarea rows="3" style="width:100%;box-sizing:border-box" placeholder="e.g. dry, sarcastic, I roast myself, I say “be so fr” a lot, never corny, references to Chicago and anime" onchange="S.voiceNotes=this.value.trim().slice(0,600);commit({skipXp:true})">${esc(S.voiceNotes||'')}</textarea>
    ${sampleLib?`<button class="btn" style="margin-top:10px;width:100%;justify-content:center" ${voiceBusy?'disabled':''} onclick="voiceGen()">${voiceBusy?'Writing…':all.length?'Write a new set':'Write today’s lines'}</button>
    <div class="row between" style="margin-top:10px;gap:10px;flex-wrap:nowrap"><span class="sub" style="min-width:0">Write a fresh set when I check in each morning</span><button class="btn ghost sm" onclick="S.voiceAuto=!S.voiceAuto;commit({skipXp:true})" aria-pressed="${!!S.voiceAuto}">${S.voiceAuto?'On':'Off'}</button></div>
    <div class="help" style="margin-top:8px">Fresh lines come from Tega, using today’s numbers.</div>`
    :`<div class="help" style="margin-top:8px">Fresh daily lines aren’t available in this view, so he’s using the built-in ones.</div>`}
    ${all.length?`<div class="stack" style="gap:6px;margin-top:12px;grid-template-columns:minmax(0,1fr)">${all.map((t,i)=>`<div class="row between" style="gap:8px;flex-wrap:nowrap;padding:8px 12px;border-radius:var(--r2);background:var(--card2);${B.has(t)?'opacity:.45':''}"><span style="min-width:0;font-size:13px;${B.has(t)?'text-decoration:line-through':''}">${esc(t)}</span><span class="row" style="gap:6px;flex-wrap:nowrap"><button class="iconbtn" style="background:${A.has(t)?'var(--gold)':'var(--card)'}" onclick="voiceRate(${i},true)" aria-label="That’s me" aria-pressed="${A.has(t)}">👍</button><button class="iconbtn" style="background:${B.has(t)?'var(--muted)':'var(--card)'}" onclick="voiceRate(${i},false)" aria-label="Not me" aria-pressed="${B.has(t)}">👎</button></span></div>`).join('')}</div><div class="help" style="margin-top:8px">👍 teaches him what’s you. 👎 retires the line and steers the next set away from it.</div>`:''}
  </div>`;
}
const RARE_FROM='2026-10-05';
const RARE_CH=['Send the one message you have been avoiding','Twenty minutes at the bench before anything else','Post something unpolished','Walk for thirty minutes with no phone','Clear the oldest quest on your list','Text someone you have not spoken to in a month','Put every tool on the bench back in its place'];
function dayHash(k){ let h=7; for (let i=0;i<k.length;i++) h=(h*31+k.charCodeAt(i))>>>0; return h; }
function rareDay(k){ if (k<RARE_FROM) return null; const h=dayHash(k)%9; if (h===0) return {type:'double'}; if (h===4) return {type:'challenge', text:RARE_CH[dayHash(k+'c')%RARE_CH.length]}; return null; }
function rareXp(k, base){ const r=rareDay(k); if(!r) return 0; return r.type==='double' ? base : (S.days[k]?.rareDone ? 50 : 0); }
function toggleRare(){ const d=ensureDay(TODAY); d.rareDone=!d.rareDone; commit(); if (d.rareDone) confetti(); }
function rareBanner(){ const r=rareDay(TODAY); if(!r) return ''; const d=S.days[TODAY];
  if (r.type==='double') return '';
  return `<div class="rare" style="cursor:pointer" onclick="toggleRare()" role="button" aria-pressed="${!!d?.rareDone}"><span>🎲</span><div><b style="${d?.rareDone?'text-decoration:line-through;opacity:.6':''}">${esc(r.text)}</b><small>Rare challenge · today only · +50 XP${d?.rareDone?' · done':''}</small></div><span class="krbox ${d?.rareDone?'on':''}">${d?.rareDone?'✓':''}</span></div>`; }
const dayOn = k => dayActive(k) || !!(S.shieldUsed && S.shieldUsed[k]) || rpgSafe(k) || rlEmber(k);
function perfectWeeks(){ const ws=new Set(Object.keys(S.days).map(isoWeek)); let n=0; for (const w of ws) if (w<THIS_WEEK && weekDays(w).every(dayActive)) n++; return n; }
const shieldsLeft = () => { let earned=perfectWeeks(), cap=3; try { earned+=tierShields()+shieldsBought()+treeShields(); cap=shieldCap(); } catch(e){} return Math.max(0, Math.min(cap, earned - Object.keys(S.shieldUsed||{}).length)); };
function shieldOffer(){ const y=addDays(TODAY,-1); return shieldsLeft()>0 && !dayOn(y) && dayOn(addDays(y,-1)) ? y : null; }
function useShield(k){ if (shieldsLeft()<=0) return; (S.shieldUsed ||= {})[k]=TODAY; commit({skipXp:true}); toast('🛡️ Shield used — the streak holds'); }
function landmarks(){
  const D=ensureDatum(), M=S.money, L=[], add=(ic,name,date)=>L.push({ic,name,date:date||''}), min=a=>a.filter(Boolean).sort()[0]||'';
  const lvl=levelFor(computeXP()), logs=D.prototypes.flatMap(p=>p.log||[]), H=M.hist||[];
  add('🚀','First day logged', min(Object.keys(S.days).filter(dayActive)));
  add('💵','First check landed', min(M.checks.filter(c=>c.got).map(c=>c.gotOn||c.d)));
  add('◆','First bench session', min(logs.filter(l=>l.kind==='session').map(l=>l.d)));
  add('📱','First post logged', min((S.logs||[]).filter(l=>l.kind==='post').map(l=>l.d)));
  add('📨','First proposal sent', min((S.logs||[]).filter(l=>l.kind==='proposal').map(l=>l.d)));
  add('🔥','First piece sent to casting', min(D.prototypes.map(p=>p.stageAt?.cast)));
  add('✅','First piece finished', min(D.prototypes.map(p=>p.stageAt?.complete||(p.status==='complete'?(p.completed||'done'):''))));
  add('🛡️','First $1,000 in the emergency fund', (H.find(h=>h.ef>=1000)||{}).d || (bal('ef')>=1000?'done':''));
  add('🧾','First Datum order', min(D.orders.map(o=>o.opened)));
  add('💎','First Datum sale delivered', D.orders.some(o=>o.status==='delivered'||o.status==='closed')?'done':'');
  add('📊','First tax payment made', min(M.taxPaid.map(p=>p.d)));
  for (const p of DPHASES) add('🚪',`Datum Phase ${p.n} cleared · ${p.name}`, D.phases[p.n]?.status==='complete'?'done':'');
  add('🛡️','Emergency fund full', (H.find(h=>h.ef>=efTarget())||{}).d || (bal('ef')>=efTarget()?'done':''));
  for (let l=5;l<=MAXLVL;l+=5) add(l===MAXLVL?'👑':'🧬', l===MAXLVL?'Level 50 · Apex':`Level ${l} · ${LEVELS[stageOf(l)-1]}`, (S.lvlAt||{})[l] || (lvl>=l?'done':''));
  Object.keys(S.quarters||{}).sort().forEach((q,i)=>{ const Q=S.quarters[q]; add('📖',`Chapter ${i+1} closed${Q.chapter?.title?' · '+Q.chapter.title:''}`, Q.review?.closed||''); });
  const done=L.filter(x=>x.date).sort((a,b)=>(a.date==='done'?'0':a.date).localeCompare(b.date==='done'?'0':b.date)), todo=L.filter(x=>!x.date);
  return {done, todo};
}
function setChapter(q,f,v){ const Q=S.quarters[q]; if(!Q) return; (Q.chapter ||= {})[f]=v.trim(); commit({skipXp:true}); }
function vJourney(){
  const {done,todo}=landmarks(), qs=Object.keys(S.quarters||{}).sort(), lvl=levelFor(computeXP());
  const node=(x,i,state)=>`<div class="mapn ${i%2?'r':'l'} ${state}"><div class="mapc"><b>${esc(x.name)}</b><small>${state==='done'?(x.date==='done'?'reached':dlDate(x.date)):state==='next'?'next landmark':'ahead'}</small></div><i>${state==='todo'?'·':x.ic}</i></div>`;
  return seasonCard() + annCard() + `
  <div class="card sec"><div class="hdr"><h2>The map</h2><span class="sub">${done.length} of ${done.length+todo.length} landmarks</span></div>
    <div class="map">${done.map((x,i)=>node(x,i,'done')).join('')}
      <div class="maphere"><span class="num">Lv ${lvl}</span> you are here</div>
      ${todo.slice(0,3).map((x,j)=>node(x,done.length+j,j===0?'next':'todo')).join('')}${todo.length>3?`<div class="maphere" style="background:var(--card2);color:var(--muted)">${todo.length-3} more landmarks, still hidden</div>`:''}</div>
    <div class="help" style="margin-top:10px">Landmarks fill in by themselves as things actually happen. The ones further out stay hidden until you get close.</div>
  </div>`;
}
function beforeAfter(p){ const ph=(p.log||[]).filter(l=>l.photo); if (ph.length<2) return ''; const a=ph[0], b=ph[ph.length-1]; const cell=(l,lab)=>`<button class="ba" data-hold="dph:${l.photo}" onclick="openPhoto('${l.photo}',${JSON.stringify(nice(l.d)+(l.t?' · '+l.t:'')).replace(/"/g,'&quot;')})"><img src="${BLOBURL}${l.photo}" alt="${lab}" loading="lazy"><span>${lab} · ${nice(l.d)}</span></button>`; return `<div class="bapair">${cell(a,'Before')}${cell(b,'After')}</div>`; }
function galleryHtml(){ const D=ensureDatum(), ps=D.prototypes.filter(p=>(p.log||[]).some(l=>l.photo)); if(!ps.length) return '<div class="empty">📸 No photos yet</div>';
  return ps.map(p=>{ const ph=(p.log||[]).filter(l=>l.photo); return `<div style="margin-bottom:16px"><div class="row between" style="margin-bottom:8px"><b>${p.id} · ${esc(p.name)}</b><span class="sub">${ph.length} photo${ph.length===1?'':'s'} · ${PSTAGES.find(x=>x[0]===p.status)?.[1]||p.status}</span></div>${beforeAfter(p)}<div class="gal">${ph.slice().reverse().map(l=>`<button data-hold="dph:${l.photo}" onclick="openPhoto('${l.photo}',${JSON.stringify(nice(l.d)+(l.t?' · '+l.t:'')).replace(/"/g,'&quot;')})" aria-label="Photo from ${nice(l.d)}"><img src="${BLOBURL}${l.photo}" alt="" loading="lazy"></button>`).join('')}</div></div>`; }).join(''); }
function vToday(){
  idleStart();
  if (curDay===TODAY && shelterOn() && !window._shFull) return shelterView();
  const xp=computeXP(), lvl=levelFor(xp), d=day(curDay), w=isoWeek(curDay), wk=week(w);
  const need = lvl<MAXLVL ? xpForLevel(lvl+1) : xp, base = xpForLevel(lvl), stg = stageOf(lvl);
  const pctLvl = lvl<MAXLVL ? clamp((xp-base)/(need-base),0,1) : 1;
  const t3done = d.top3.filter(t=>t.done).length, hdone = Object.values(d.habits).filter(Boolean).length;
  const qObjs = (S.quarters[THIS_Q]?.objectives||[]);
  const qPct = qObjs.length ? qObjs.reduce((s,o)=>s+objPct(o),0)/qObjs.length : 0;
  const inits = weekInits(w), initsDone = inits.filter(i=>wk.inits[i.id]).length;
  const isToday = curDay===TODAY, hr=new Date().getHours();
  const landedNow = S.money.checks.some(c=>c.got && c.gotOn===TODAY);
  const mood = isToday && (t3done===3 || landedNow) ? 'hype' : moodFor(curDay);
  const vibe = vibeFor(curDay), dots = weekDays(w);
  const winsBlock = `<div class="tag" style="margin:14px 0 6px">Win from ${isToday?'today':'this day'}</div>
      <form class="inline" onsubmit="return addWin(event)"><input class="inp" id="winInput" maxlength="140" placeholder="What did you win?" autocomplete="off"><button class="btn">+ Win</button></form>
      <div class="stack" style="margin-top:8px">${S.wins.filter(x=>x.d===curDay).map(x=>`<div class="check on" style="cursor:default" data-hold="win:${x.id}"><div class="box">★</div><div class="txt" style="text-decoration:none;color:var(--fg)">${esc(x.text)}</div><button class="x" onclick="delWin('${x.id}')">✕</button></div>`).join('')}</div>`;
  const habitsBlock = `${qHead('daily','🔁','Dailies',`${hdone}/${S.habits.length}${hdone===S.habits.length&&hdone?' ✨':''}`)}
      <div class="hrow">${S.habits.filter(h=>!travelPaused(d).includes(h.id)).map(h=>{ const road=h.id==='datum'&&awayOn(curDay); return `<button class="hdot ${d.habits[h.id]?'on':''}" onclick="${road&&!d.habits[h.id]?'roadOpen()':`toggleHabit('${h.id}')`}" aria-pressed="${!!d.habits[h.id]}" aria-label="${esc(h.name)}"><i>${road?'✈️':h.icon}</i><small>${road?'Road':esc(hShort(h))}</small></button>`; }).join('')}</div>`;
  const tr=t=>{ const T0=T[t]; return T0?`${T0.icon} ${esc(T0.name.split(' ')[0])}`:'＋ area'; }, xc=chargeX(), hn=S.habits.filter(h=>d.habits[h.id]).length;
  const Q=questLogData(), tab=isToday?(homeOpen.qtab||'t3'):'t3', W=isToday?wkBoss():{none:1}, xpT=dayXpFor(curDay), mx=lvl>=MAXLVL;
  const t3Body=`
    ${wlGentle(curDay)?'<div class="wl-note">🌙 Rest day — one thing is enough.</div>':''}<div class="top3 ql-rows">${(wlGentle(curDay)?d.top3.slice(0,1):d.top3).map((t,i)=>`
      <div class="t3 ${t.done?'on':''}">
        <button class="n" data-hold="t3:${i}" onclick="toggleTop3(${i})" aria-label="${t.done?'Undo':'Done'}">${t.done?'✓':''}</button><em>${['I','II','III'][i]}</em>
        <textarea class="t3in" rows="1" placeholder="${['Money move','Build','Life'][i]}" onchange="setTop3(${i},this.value)" onkeydown="if(event.key==='Enter'){event.preventDefault();this.blur();}">${esc(t.text)}</textarea>
        <label class="mq-tr" aria-label="Area">${T[t.track]?T[t.track].icon:'＋'}${trackSelect(t.track,`setTop3Track(${i},this.value)`)}</label><span class="mq-p num">+${RULES.mainP}</span>
      </div>`).join('')}</div>`;
  const dailies=`<div class="td1 td-daily sec"><div class="td-h"><b>ENERGY · DAILIES <span class="num">${hdone}/${S.habits.length}</span></b></div>
    <div class="hrow">${S.habits.filter(h=>!travelPaused(d).includes(h.id)).map(h=>{ const road=h.id==='datum'&&awayOn(curDay); return `<button class="hdot ${d.habits[h.id]?'on':''}" onclick="${road&&!d.habits[h.id]?'roadOpen()':`toggleHabit('${h.id}')`}" aria-pressed="${!!d.habits[h.id]}" aria-label="${esc(h.name)}"><i>${road?'✈️':h.icon}</i><small>${road?'Road':esc(hShort(h))}</small></button>`; }).join('')}</div>
    ${homeWins(isToday)}${isToday && hr>=17 ? `<button class="btn ${d.close?.at?'ghost':''} td-close" onclick="closeDayOpen()">${d.close?.at?'🌙 Day closed · edit':'🌙 Close the day'}</button>` : ''}</div>`;
  const sh=isToday?rival():null, shk=n=>n>=1000?(Math.round(n/100)/10)+'k':n;
  const segs=Math.round(pctLvl*20), streak=(typeof curStreak==='function'?curStreak():0);
  /* b370: Today = the fight first (tap → the intro → the fight), one line on what matters, then your hand of three battle cards and your energy */
  return `${rescueCard()}
  ${isToday?tdBoss(W):''}
  ${isToday && !d.checkin ? `<button class="btn pulse td-start" onclick="openCheckin()">☀️ Start the day</button>` : ''}
  <div class="hud td1 sec ${pxc('ui_hpbox')} ${isToday&&!d.checkin?'wants':''}">
    <div class="hud-pic fr-${frTier(lvl)}" onclick="statSheetOpen()" role="button" aria-label="Your stats" title="${isToday&&!d.checkin?'Start the day':`${Math.round(pctLvl*100)}% to Lv ${lvl+1}`}">${charAnim(72)||avWait(72)||avatarSVG(stg, mood, 72, S.evo||{})}${idleEmote(mood,isToday,d)}</div>
    <div class="hud-m">
      <div class="hud-n"><button class="tdc-h" onclick="statSheetOpen()" aria-label="Your character sheet"><b>${esc((ME.name||'Tega').toUpperCase())}</b><span>${isToday?esc(String(titleNow()||titleOf(lvl)).toUpperCase()):niceLong(curDay)}</span></button>${sh?`<button class="hud-sh ${sh.diff>=0?'up':'dn'}" onclick="stMode='progress';go('evolve')" aria-label="Your Shadow is level ${sh.lvl}, ${sh.diff>=0?`${sh.diff} XP behind you`:`${-sh.diff} XP ahead of you`}"><small>SHADOW</small><b class="num">${sh.diff>=0?'+':'−'}${shk(Math.abs(sh.diff))}</b></button>`:''}</div>
      <button class="tdc-xp" onclick="go('evolve')" aria-label="${mx?'Max level':`${Math.max(0,need-xp)} XP to level ${lvl+1}`}"><em class="num">LV${lvl}</em><i>${[...Array(20)].map((_,k)=>`<u class="${k<segs?'f':''}"></u>`).join('')}</i></button>
      <div class="hud-xt"><span class="num">${mx?'MAX LEVEL':`${Math.max(0,need-xp).toLocaleString()} XP TO LV ${lvl+1}`}</span>${xpT?`<b class="num">+${xpT} TODAY</b>`:''}</div>
      ${isToday?wlHud():''}
    </div>
    ${isToday?rpgStrip():''}
    <div class="wkdots" aria-label="This week">${dots.map(k=>`<button class="${dayActive(k)?'on':''} ${k===curDay?'cur':''}" ${k>TODAY?'disabled':''} onclick="curDay='${k}';render()" aria-label="${nice(k)}${dayActive(k)?', active':''}">${parseD(k).toLocaleDateString('en-US',{weekday:'narrow'})}</button>`).join('')}${isToday?'':`<button class="td-back" onclick="curDay=TODAY;render()">Today ›</button>`}</div>
  </div>
  ${wlGentle(curDay)?'<div class="wl-note">🌙 Rest day — one card is enough.</div>':''}
  <div class="td-hh"><b>YOUR HAND <span class="num">${t3done}/3</span></b><span>tap a card to play it · ✎ to edit</span></div>
  <div class="td-hand">${(wlGentle(curDay)?d.top3.slice(0,1):d.top3).map((t,i)=>tdCard(t,i,W,w)).join('')}</div>
  ${dailies}
  ${isToday?(()=>{ const ms=homeStrips(); return (ms?`<div class="td1 td-loot ${pxc('ui_btn_dark')}">${ms}</div>`:'')+bountyChip(); })():''}${S.datum&&S.datum.session?benchCard():''}`;
}
/* b338: the hero shows the climb (XP bar to the next level, today's gain) and the fight (the boss closest to falling this month) */
function homeXpBar(xp, lvl, base, need, pct){ const today=dayXpFor(curDay), left=Math.max(0,need-xp), max=lvl>=MAXLVL;
  return `<button class="hxp" onclick="go('evolve')" aria-label="${max?'Max level':`${left} XP to level ${lvl+1}`}">
    <div class="hxp-top"><b>${max?'MAX LEVEL':`→ Lv ${lvl+1}`}</b><span class="num">${today?`+${today} today`:'no XP yet today'}</span></div>
    <div class="hxp-bar"><b style="width:${Math.round(pct*100)}%"></b>${today&&!max?`<i style="left:${Math.max(0,Math.round(pct*100)-Math.round(Math.min(today,xp-base)/Math.max(1,need-base)*100))}%;width:${Math.round(Math.min(today,xp-base)/Math.max(1,need-base)*100)}%"></i>`:''}</div>
    <small class="num">${max?'every level cleared':`${left.toLocaleString()} XP to go`}</small></button>`; }
function homeBossPick(){ try { const L=Object.keys(ABOSS).map(k=>aBossState(k)).filter(B=>!B.dead); if (!L.length) return null;
    const hitToday=B=>B.E.some(e=>e.d===TODAY&&e.dmg>0); return L.sort((a,b)=>((b.hand.length>0)-(a.hand.length>0))||(hitToday(b)-hitToday(a))||(a.pct-b.pct))[0]; } catch(e){ return null; } }
function homeBoss(){ const W=wkBoss(); if (!W.none) return homeWk(W); const B=homeBossPick(); if (!B) return `<div class="hboss dead"><span class="hb-ic">💀</span><div><b>Every boss is down this month</b><small>New ones spawn on the 1st</small></div></div>`;
  const tip=(B.hits[0]||[])[0]||'', dmgToday=B.E.filter(e=>e.d===TODAY&&e.dmg>0).reduce((a,e)=>a+e.dmg,0);
  return `<button class="hboss" style="--c:${B.c}" onclick="bossSheet('${B.k}')" aria-label="Boss ${esc(B.name)}, ${Math.round(B.hp)} of ${B.max} HP">
    <span class="hb-ic ph${B.phases.indexOf(B.phase)}">${B.ic}</span>
    <div class="hb-m"><div class="hb-top"><b>${esc(B.name.replace(/^The /,''))}</b><span class="chip">${esc(B.phase)}</span></div>
      <div class="hp"><b style="width:${Math.max(1,Math.round(B.pct*100))}%"></b><span class="num">${Math.round(B.hp)} / ${B.max} HP</span></div>
      <small>${B.hand.length?`<b class="hb-cards">${B.hand.length} card${B.hand.length===1?'':'s'} to play</b>`:`${dmgToday?`−${Math.round(dmgToday)} HP today · `:''}${esc(tip.toLowerCase())} → card`}</small></div></button>`; }
function homeWk(B){ const n=wkHand(B).length, A=areaOf(B.area);
  return `<button class="hboss" style="--c:${B.c}" onclick="wkFightOpen()" aria-label="Weekly villain ${esc(B.n)}, ${Math.round(B.hp)} of ${B.max} HP">
    <span class="hb-ic">${B.dead?'💀':pxImg(B.k+'_still','hb-px')||B.ic}</span>
    <div class="hb-m"><div class="hb-top"><b>${esc(B.n.replace(/^The /,''))}</b><span class="chip">${B.dead?'Beaten':B.st+' ×2'}</span></div>
      <div class="hp"><b style="width:${Math.max(B.dead?0:1,Math.round(B.pct*100))}%"></b><span class="num">${Math.round(B.hp)} / ${B.max} HP</span></div>
      <small>${B.dead?'Trophy won · next villain Monday':n?`<b class="hb-cards hb-play">▶ Play ${n} card${n===1?'':'s'}</b> · ${B.left}d left`:`${B.left}d left · ${esc(B.st)} cards hit ×2`}</small></div></button>`; }
/* b343: quests have tiers you can see — Main is legendary gold, Weekly epic purple, Side rare blue, Dailies common green, bosses red.
   Same colour, badge and check shape wherever a quest shows, so the kind of quest reads before the words do. */
function qHead(t,ic,label,right){ return `<div class="qh qh-${t}"><span class="qh-pill"><span aria-hidden="true">${ic}</span>${label}</span>${right?`<span class="qh-r num">${right}</span>`:''}</div>`; }
/* b313: home shows quests again — side quests, this week (initiatives + money quest) and one season line; the old “More” fold is gone */
function homeWins(isToday){ const mu=isToday?String(nextUp()||''):'', L=S.wins.filter(x=>x.d===curDay&&!(/landed/.test(x.text)&&/landed/.test(mu))), open=homeOpen.win;   /* b352: the loot banner already says it */
  return `<div class="td-wins">${L.map(x=>`<span class="td-win" data-hold="win:${x.id}">${pxImg('ck_win','px-i')||'★'}${esc(x.text)}</span>`).join('')}${open?'':`<button class="td-win add" onclick="homeOpen.win=true;render();setTimeout(()=>document.getElementById('winInput')?.focus(),60)">＋ Win</button>`}</div>
    ${open?`<form class="inline td-winf" onsubmit="homeOpen.win=false;return addWin(event)"><input class="inp" id="winInput" maxlength="140" placeholder="What did you win?" autocomplete="off"><button class="btn">Add</button></form>`:''}`; }
function homeWeek(){ const Q=questLogData(), WL=weekInits(THIS_WEEK), wk=week(THIS_WEEK), SB=seasonBoss(), T=seasonTrack(), se=season();
  const row=(on,txt,act,sub)=>`<div class="check ${on?'on':''}" onclick="${act}"><div class="box">${on?'✓':''}</div><div class="txt">${txt}${sub?` <span class="sub">· ${sub}</span>`:''}</div></div>`;
  const left=Math.max(0,daysBetween(TODAY,wRange(THIS_WEEK)[1]));
  const wkH=(WL.length||Q.mq)?`<div class="qt-wrap qt-week">${qHead('week','📅','Weekly quests',`${Q.wDone}/${Q.wTot}${Q.weekly?' 🔥':` · ⏳${left}d`}`)}
    <div class="stack qt qt-week">${(()=>{ const pg=i=>{ if (!i.src) return ''; const n=(wk.prog||{})[i.id] ?? wkProg(THIS_WEEK,i) ?? 0, t=wkTargetOf(i,THIS_WEEK); return t?`<span class="qpg"><i style="width:${Math.min(100,Math.round(n/t*100))}%"></i></span><span class="sub num">${Math.round(n*10)/10}/${t}</span>`:''; };
      const rows=[...WL.map(i=>[!!wk.inits[i.id],row(!!wk.inits[i.id],esc(i.text)+pg(i),`toggleInit('${THIS_WEEK}','${i.id}')`)]), ...(Q.mq?[[!!Q.mq.done,row(!!Q.mq.done,esc(Q.mq.text.replace(/^💰 /,'')),Q.mq.done?`questUndo('${Q.mq.id}')`:`questDone('${Q.mq.id}')`,'money quest')]]:[])];
      const todo=rows.filter(r=>!r[0]), done=rows.filter(r=>r[0]), all=homeOpen.wkAll, L=all?[...todo,...done]:todo.slice(0,4);   // open goals first, 4 at a glance
      return L.map(r=>r[1]).join('')+(rows.length>L.length||all?`<button class="btn ghost sm" style="width:100%" onclick="homeOpen.wkAll=!homeOpen.wkAll;render()">${all?'Show fewer':`Show all ${rows.length}${done.length?` · ${done.length} done`:''}`}</button>`:''); })()}</div></div>`
    :`<button class="btn ghost sm" style="margin-top:14px" onclick="go('week')">Set this week’s goals ›</button>`;
  return wkH; }
function homeQuests(noWeek){ const Q=questLogData(), WL=weekInits(THIS_WEEK), SB=seasonBoss(), se=season();
  const seasonL=`<button class="ql-line qt-boss" style="margin-top:14px" onclick="${SB.cards?'seasonFight()':'seasonOpen()'}"><span>${SB.ic}</span><b>${SB.dead?esc(SB.n)+' defeated':'Defeat '+esc(SB.n)}</b><i>·</i><span>${SB.cards&&!SB.dead?(SB.fight?`fight · ${seasonDeck(SB.q).filter(c=>!c.played).length} cards`:`${SB.hits} cards`):SB.hp?`${SB.hits}/${SB.need}`:'set goals'}</span><em>›</em></button>`;
  return questsCard(TODAY).replace(/\n  <\/div>$/, '')+(noWeek?'':homeWeek())+seasonL+(()=>{ const Y=yearBoss(); return `<button class="ql-line qt-boss" style="margin-top:8px" onclick="yearFight()"><span>${Y.dead?'💀':Y.ic}</span><b>${Y.dead?esc(Y.n)+' defeated':'Defeat '+esc(Y.n)}</b><i>·</i><span>${Y.open?'showdown':Y.deck.length+' cards'}</span><em>›</em></button>`; })()+`\n  </div>`; }
function shiftDay(n){ const k=addDays(curDay,n); if(k>TODAY) return; curDay=k; render(); }
function toggleTop3(i){ const d=ensureDay(curDay); if(!d.top3[i].text.trim()){ toast('Write it first'); return; } d.top3[i].done=!d.top3[i].done; if (!d.top3[i].done && d.top3[i].autoDone) d.top3[i].autoOff=1; krCredit('t3:'+curDay+':'+i, d.top3[i].text, d.top3[i].track, d.top3[i].done); commit(); if(d.top3.every(t=>t.done)){ toast('Top 3 done. That\'s the day. 🔥'); sprPlay('hype'); } }
function setTop3(i,v){ const d=ensureDay(curDay); d.top3[i].text=v; commit({skipXp:true}); }
function setTop3Track(i,v){ const d=ensureDay(curDay); d.top3[i].track=v; commit({skipXp:true}); }
function toggleHabit(h){ const d=ensureDay(curDay); d.habits[h]=!d.habits[h]; if (!d.habits[h] && d.hAuto && d.hAuto[h]) d.hAuto[h+'Off']=1; commit(); }
function addWin(e){ e.preventDefault(); sprPlay('hype'); const inp=document.getElementById('winInput'); const t=inp.value.trim(); if(!t) return false; S.wins.push({id:uid(),d:curDay,text:t}); commit(); return false; }
function delWin(id){ S.wins=S.wins.filter(w=>w.id!==id); commit({skipXp:true}); }
function toggleInit(w,id){ const wk=ensureWeek(w); wk.inits[id]=!wk.inits[id]; (wk.initAt ||= {})[id]=wk.inits[id]?TODAY:''; const it=weekInits(w).find(i=>i.id===id); if (it) krCredit('in:'+w+':'+id, it.text, it.track, wk.inits[id], it.kr); commit(); }


/* b370: Today's pieces — the boss banner, the line, the battle cards */
const VTAG={leak:'Drain of the small purchases',fog:'Thinks for you so you don\u2019t',hermit:'Keeps you home',warden:'All or nothing',golem:'Tomorrow, always tomorrow',spider:'Spins every thought twice'};
const T3_ART={modeling:'post',content:'post',grillz:'bench',financial:'paid',fitness:'gym',personal:'checkin',relationships:'checkin',learning:'main',hustle:'main'};
function tdBoss(W){ if (!W || W.none) return homeBoss(); const max=W.max||W.full||Math.max(1,W.hp), pct=W.dead?0:Math.max(0,Math.min(1,W.hp/max)), it=btIntent(W);
  return `<button class="tb td1" onclick="vsFight()" aria-label="Fight ${esc(W.n)}"><img src="${bigStill(W.k)||''}" alt=""><span class="tb-t"><small>${W.dead?'BEATEN THIS WEEK':'VILLAIN · TAP TO FIGHT'}</small><b>${esc(String(W.n).toUpperCase())}</b>${VTAG&&VTAG[W.k]?`<em>${esc(VTAG[W.k])}</em>`:''}</span>
    ${it?`<span class="tb-in">NEXT MOVE: ${esc(it.t)} · ${esc(it.stop).toUpperCase()}</span>`:''}<span class="tb-hp"><i style="width:${Math.round(pct*100)}%"></i><b class="num">${!W.dead&&W.armorLeft>0?`🛡${W.armorLeft} · `:''}${W.dead?'0':Math.round(W.hp)} HP</b></span></button>`; }
function tdLine(W,d,t3done){ const it=W&&!W.none?btIntent(W):null, v=W&&!W.none?vilShort(W):'';
  if (!d.checkin) return 'Check in first — 30 seconds, and it sets today’s board.';
  if (W&&W.dead) return `${v} is down. Anything you play now is bonus XP.`;
  if (t3done===3) return 'Hand cleared. Everything else today is extra damage.';
  if (it && /HEAL/.test(it.t)) return `${v} heals tonight unless you play a card. One is enough.`;
  if (it && /ESCAPE/.test(it.t)) return `${v} escapes at midnight. Play your hand to finish it.`;
  if (!d.top3.some(t=>t.text.trim())) return 'Deal your hand: three things that move the week.';
  return `${3-t3done} card${3-t3done===1?'':'s'} left to play. ${v} is watching.`; }
function t3Quest(t, w){ const L=weekInits(w); if (t.q) return L.find(q=>q.id===t.q)||null; if (!t.text.trim()) return null;
  const words=t.text.toLowerCase().match(/[a-z]{4,}/g)||[]; return L.find(q=>{ const qt=String(q.text||'').toLowerCase(); return words.some(x=>qt.includes(x.slice(0,5))); })||(t.track?L.find(q=>q.track===t.track):null)||null; }
function tdCard(t,i,W,w){ const filled=!!t.text.trim(), q=filled?t3Quest(t,w):null, r=!filled?'C':t.done&&day(curDay).top3.every(x=>x.done)?'L':q?'E':'R', art=(PXW['cart_'+(T3_ART[t.track]||'main')]||{}).src||'';
  const area=T[t.track]?T[t.track].name.split(' ')[0].toUpperCase():['MONEY','BUILD','LIFE'][i];
  return `<div class="tc r-${r} ${pxc('card2_'+r)} ${t.done?'done':''} ${filled?'':'empty'}" data-hold="t3:${i}" role="button" tabindex="0" onclick="${filled?`toggleTop3(${i})`:`t3Edit(${i})`}" aria-label="${filled?(t.done?'Undo ':'Play ')+esc(t.text):'Write card '+(i+1)}">
    <span class="tc-g num">${t.done?'✓':RULES.mainP}</span><i class="tc-cb" aria-hidden="true"></i><span class="tc-n">${area}</span>
    <span class="tc-a">${art?`<img src="${art}" alt="">`:''}</span>${t.done?'<b class="tc-st">PLAYED</b>':''}
    <span class="tc-x ${t.when?'w':''}"><span>${filled?esc(t.text):`<i>${['Money move','Build','Life'][i]}</i>`}</span>${t.when?`<small>⏱ ${esc(t.when)}</small>`:''}</span>
    <span class="tc-p">${q?'→ '+esc(String(q.text).replace(/\s*\(.*\)$/,'')):filled?'+ link a quest':'tap to write'}</span>
    <button class="tc-e" onclick="event.stopPropagation();t3Edit(${i})" aria-label="Edit card ${i+1}">✎</button></div>`; }
function t3Edit(i){ const d=ensureDay(curDay), t=d.top3[i], w=isoWeek(curDay), L=weekInits(w), cur=t3Quest(t,w);
  gSheet(`<div class="te"><h2 class="g-sh-t">Card ${['I','II','III'][i]}</h2>
    <textarea class="inp te-t" id="te-t" rows="2" maxlength="80" placeholder="${['Money move','Build','Life'][i]}">${esc(t.text)}</textarea>
    <div class="te-l">AREA</div><div class="te-ch">${Object.values(T).filter(x=>TRACKS.some(k=>k.key===x.key)).map(x=>`<button class="${t.track===x.key?'on':''}" onclick="t3Set(${i},'track','${x.key}',this)">${x.icon} ${esc(x.name.split(' ')[0])}</button>`).join('')}</div>
    <div class="te-l">HITS WHICH QUEST</div><div class="te-ch">${L.map(q=>`<button class="${cur&&cur.id===q.id?'on':''}" onclick="t3Set(${i},'q','${q.id}',this)">${esc(String(q.text).slice(0,34))}</button>`).join('')||'<span class="sub">No weekly quests yet</span>'}</div>
    <div class="te-l">WHEN (OPTIONAL)</div><input class="inp" id="te-w" maxlength="40" placeholder="after coffee" value="${esc(t.when||'')}">
    <button class="btn good te-ok" onclick="t3Save(${i})">Save card</button></div>`); }
function t3Set(i,k,v,el){ const d=ensureDay(curDay); d.top3[i][k]=d.top3[i][k]===v?'':v; el.parentNode.querySelectorAll('button').forEach(b=>b.classList.remove('on')); if (d.top3[i][k]) el.classList.add('on'); commit({skipXp:true}); }
function t3Save(i){ const d=ensureDay(curDay); d.top3[i].text=((document.getElementById('te-t')||{}).value||'').trim(); d.top3[i].when=((document.getElementById('te-w')||{}).value||'').trim(); commit({skipXp:true}); gSheetClose(); render(); }

/* b372: the portrait frame upgrades with your level; the quote lives behind a 💬 on your picture */
function frTier(l){ return l>=30?'L':l>=15?'E':l>=5?'R':'C'; }
function quotePop(el){ const was=document.getElementById('qpop'); if (was){ was.remove(); if (was.dataset.k===String(SAGE.indexOf(sageNow()))) { sageNext(); } }
  const q=sageNow(), r=el.getBoundingClientRect(), m=document.createElement('div'); m.id='qpop'; m.dataset.k=String(SAGE.indexOf(q)); m.className='qpop'; m.setAttribute('data-hold','sage:'+SAGE.indexOf(q));
  m.innerHTML=sageHtml(); m.style.left=Math.max(10,Math.min(innerWidth-290,r.left-8))+'px'; m.style.top=(r.bottom+8)+'px'; m.onclick=()=>m.remove(); document.body.appendChild(m);
  clearTimeout(quotePop.t); quotePop.t=setTimeout(()=>m.remove(),7000); }
