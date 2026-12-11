/* ===================== Content: plan · pipeline · ideas from everything else · stats ===================== */
const CSTAGES=[['idea','Idea'],['script','Script'],['film','Film'],['edit','Edit'],['posted','Posted']];
const PILLARS=[['model','Modeling','📸','#38bdf8'],['datum','Datum','◆','#f4c84a'],['art','Art & music','🎨','#ec4899'],['life','Life','🌀','#22c55e']];
const pillarOf = t => /model|shoot|casting|ck|grwm|fit|set|bts|runway|agency/i.test(t)?'model':/grill|datum|wax|cast|bench|polish|gold|silver|jewel/i.test(t)?'datum':/draw|sketch|art|paint|procreate|guitar|riff|music/i.test(t)?'art':'life';
const ideaStage = x => x.stage || (x.done?'film':'idea');
let ctTab='plan';
function ideaMove(id, dir){ const x=(S.ideas||[]).find(x=>x.id===id); if(!x) return; const i=CSTAGES.findIndex(([k])=>k===ideaStage(x)), n=CSTAGES[clamp(i+dir,0,CSTAGES.length-1)][0]; x.stage=n; x.done = ['film','edit','posted'].includes(n)?(x.done||TODAY):'';
  if (n==='posted' && !x.logId){ const L={id:uid(), d:TODAY, kind:'post', a:x.text, b:'', pillar:x.pillar||pillarOf(x.text)}; (S.logs ||= []).push(L); x.logId=L.id; x.postedOn=TODAY; const h=S.habits.find(h=>/post/i.test(h.name)); if(h) ensureDay(TODAY).habits[h.id]=true; toast('📱 Posted & logged'); confetti(); }
  if (n!=='posted' && x.logId){ S.logs=(S.logs||[]).filter(l=>l.id!==x.logId); delete x.logId; delete x.postedOn; }
  commit(); }
function ideaPillar(id,p){ const x=(S.ideas||[]).find(x=>x.id===id); if(x){ x.pillar=p; commit({skipXp:true}); } }
function ideaQuick(text,p){ (S.ideas ||= []).push({id:uid(), text:text.slice(0,140), d:TODAY, done:'', stage:'idea', pillar:p}); (S.ideaSeen ||= {})[text]=1; commit({skipXp:true}); toast('Added to ideas'); }
function ideaSkip(text){ (S.ideaSeen ||= {})[text]=1; commit({skipXp:true}); }
function ctFeed(){
  const out=[], seen=S.ideaSeen||{}, have=new Set((S.ideas||[]).map(x=>x.text));
  const add=(t,p,why)=>{ if(!seen[t]&&!have.has(t)&&!out.some(o=>o.t===t)) out.push({t,p,why}); };
  try { for (const e of mAll()) { if (['cancelled','released','declined','nobook'].includes(e.s)||!e.start) continue; const dd=daysBetween(e.start,TODAY);
      if (e.t==='job' && dd>=-14 && dd<=10) add(dd<0?`Film BTS on the ${e.c} set`:`BTS from the ${e.c} shoot`, 'model', `${e.c} · ${nice(e.start)}`);
      if (['casting','test'].includes(e.t) && dd>=-10 && dd<=7) add(`Casting-day GRWM — ${e.c}`, 'model', `${MT[e.t][0]} · ${nice(e.start)}`); } } catch(err){}
  try { for (const p of ensureDatum().prototypes){ const last=(p.log||[]).slice(-1)[0]; if (last && daysBetween(last.d,TODAY)<=21) add(`${p.name}: ${p.status} stage process clip`, 'datum', `bench · ${nice(last.d)}`); } } catch(err){}
  for (const a of (S.art||[]).filter(a=>daysBetween(a.d,TODAY)<=14).slice(-3)) add(`Speed-draw reel: ${a.title||'latest piece'}`, 'art', `art wall · ${nice(a.d)}`);
  for (const r of ((S.gtr||{}).riffs||[]).slice(-2)) add(`Riff clip: ${r.name||r.title||'new riff'}`, 'art', 'riff vault');
  return out.slice(0,6);
}
function ctWeek(){
  const days=weekDays(THIS_WEEK), posts=(S.logs||[]).filter(l=>l.kind==='post');
  let away=new Set(); try { for (const e of mAll()) if (e.t==='job'&&!['cancelled'].includes(e.s)) for (const k of e.d) away.add(k); } catch(err){}
  const posted=new Set(posts.map(p=>p.d)), done=days.filter(k=>posted.has(k)).length;
  const free=days.filter(k=>k>=TODAY && !posted.has(k) && !away.has(k)), need=Math.max(0,2-done), slots=new Set(free.filter((k,i)=>i%2===0).slice(0,need));
  return {days, away, posted, slots, done};
}
function vContent(){
  const ig=igStats(), tk=tkStats(), I=(S.ideas||[]).map(x=>({...x, st:ideaStage(x), p:x.pillar||pillarOf(x.text)}));
  if (mcpLib && !igBusy && Date.now()-(igData().t||0)>20*60e3 && Date.now()-igLastTry>20*60e3){ igLastTry=Date.now(); setTimeout(()=>igRefresh(false),0); }
  const W=ctWeek(), streak=weekStreak(postWeek);
  const tabs=[['plan','Plan'],['ideas','Ideas'],['create','Create'],['stats','Stats']];
  const tabsBar=`<div class="seg sec" style="display:flex;width:100%;overflow:hidden">${tabs.map(([k,l])=>`<button class="${ctTab===k?'on':''}" style="flex:1;min-width:0;padding:9px 2px;font-size:13px" onclick="ctTab='${k}';render()">${l}</button>`).join('')}</div>`;
  const head=(ctTab==='plan'?vfHero(I,W,ig,tk):vfRec(W))+tabsBar;
  const ideaRow=x=>{ const i=CSTAGES.findIndex(([k])=>k===x.st), P=PILLARS.find(p=>p[0]===x.p)||PILLARS[3]; return `<div class="ct-idea" data-hold="idea:${x.id}"><span class="ct-pl" style="--c:${P[3]}" title="${P[1]}">${P[2]}</span><div class="ct-it"><b>${esc(x.text)}</b>${x.st==='posted'?(()=>{ const ps=ideaStats(x); return ps?`<small class="ct-ps">👁 ${(ps.views||0).toLocaleString()} views · ♥ ${ps.likes||0}</small>`:`<input class="inp ct-ln" placeholder="paste the post link" value="${esc(x.link||'')}" onchange="ideaLink('${x.id}',this.value)">`; })():''}<div class="ct-steps">${CSTAGES.map(([k,l],j)=>`<i class="${j<=i?'on':''}">${l}</i>`).join('')}</div></div><div class="ct-mv">${i>0?`<button onclick="ideaMove('${x.id}',-1)" aria-label="Back a stage">‹</button>`:''}${i<4?`<button class="go" onclick="ideaMove('${x.id}',1)">${CSTAGES[i+1][1]} ›</button>`:''}</div></div>`; };
  if (ctTab==='plan'){
    const live=I.filter(x=>x.st!=='posted'&&x.st!=='idea').sort((a,b)=>CSTAGES.findIndex(([k])=>k===b.st)-CSTAGES.findIndex(([k])=>k===a.st));
    const feed=ctFeed();
    const since=addDays(TODAY,-30), byP={}; for (const l of (S.logs||[]).filter(l=>l.kind==='post'&&l.d>=since)) { const p=l.pillar||pillarOf(l.a||''); byP[p]=(byP[p]||0)+1; } const tot=Object.values(byP).reduce((a,b)=>a+b,0);
    const hid=(vfNext(I).x||{}).id;
    return head+`
      ${feed.length?`<div class="card sec vf-shots"><div class="hdr"><h2>Shots from your week</h2></div>${feed.map(f=>{ const P=PILLARS.find(p=>p[0]===f.p); return `<div class="vf-shot"><i style="background:${P[3]}"></i><div style="flex:1;min-width:0"><b>${esc(f.t)}</b><small>${esc(f.why)}</small></div><button class="vf-add" onclick="ideaQuick(${JSON.stringify(f.t).replace(/"/g,'&quot;')},'${f.p}')">+ SHOT</button><button class="mm-dis" onclick="ideaSkip(${JSON.stringify(f.t).replace(/"/g,'&quot;')})" aria-label="Skip">✕</button></div>`; }).join('')}</div>`:''}
      ${live.filter(x=>x.id!==hid).length?`<div class="card sec"><div class="hdr"><h2>In the works</h2><span class="sub">${live.filter(x=>x.id!==hid).length}</span></div>${live.filter(x=>x.id!==hid).map(ideaRow).join('')}`:'<div>'}</div>
      <div class="card sec"><div class="hdr"><h2>Pillar mix</h2><span class="sub">last 30 days · ${tot} post${tot===1?'':'s'}</span></div>
        <div class="ct-mix">${PILLARS.map(([k,l,ic,c])=>`<i style="flex:${byP[k]||0};background:${c}"></i>`).join('')||''}${tot?'':'<i style="flex:1;background:var(--card2)"></i>'}</div>
        <div class="ct-leg">${PILLARS.map(([k,l,ic,c])=>`<span><i style="background:${c}"></i>${ic} ${l} <b class="num">${byP[k]||0}</b></span>`).join('')}</div>
        ${tot&&!byP.datum?`<div class="help note" style="margin-top:8px">No Datum posts this month — a bench clip counts toward both content and the grillz track.</div>`:''}</div>${postedCard()}${logsCard()}`;
  }
  if (ctTab==='create') return head + vCreate();
  if (ctTab==='ideas'){
    const groups=CSTAGES.map(([k,l])=>[k,l,I.filter(x=>x.st===k)]);
    return head+`<div class="card sec"><form class="ct-add" onsubmit="return ideaAdd(event)"><input class="inp" id="ideaNew" placeholder="idea — bench timelapse, sketch to wax, fit check" required><button class="btn sm">Add</button></form></div>
      ${groups.filter(([k,,L])=>L.length&&k!=='posted').map(([k,l,L])=>`<div class="card sec"><div class="hdr"><h2>${l}</h2><span class="sub">${L.length}</span></div>${L.map(x=>ideaRow(x)+`<div class="ct-pp">${PILLARS.map(([p,pl,ic])=>`<button class="${x.p===p?'on':''}" onclick="ideaPillar('${x.id}','${p}')">${ic} ${pl}</button>`).join('')}<button class="x" onclick="ideaDel('${x.id}')" aria-label="Delete">✕</button></div>`).join('')}</div>`).join('')}
      ${(()=>{ const P=groups[4][2]; return P.length?`<div class="card sec"><details><summary><b>Posted</b> <span class="sub">${P.length}</span></summary>${P.slice().reverse().map(ideaRow).join('')}</details></div>`:''; })()}`;
  }
  // stats
  const ps=[...(igData().posts||[]).map(p=>({...p,src:'IG'})), ...(tkData().posts||[]).map(p=>({...p,src:'TikTok'}))].filter(p=>p.views);
  const top=ps.slice().sort((a,b)=>b.views-a.views).slice(0,3);
  const wd={}; for (const p of (igData().posts||[]).filter(p=>p.views&&p.ts)){ const g=parseD(p.ts).getDay(); (wd[g] ||= []).push(p.views); }
  const avg=Object.entries(wd).map(([g,v])=>[+g,v.reduce((a,b)=>a+b,0)/v.length,v.length]).sort((a,b)=>b[1]-a[1]);
  const mx=Math.max(1,...avg.map(a=>a[1]));
  return head+`${top.length?`<div class="card sec"><div class="hdr"><h2>Top posts</h2><span class="sub">by views</span></div>${top.map((p,i)=>`<a class="ct-top" href="${safeUrl(p.link)}" target="_blank" rel="noopener"><b class="num">${i+1}</b><div style="flex:1;min-width:0"><span>${esc(p.cap||'(no caption)')}</span><small>${p.src} · ${p.ts?nice(p.ts):''}${p.follows?` · +${p.follows} follows`:''}${p.watch?` · ${Math.round(p.watch*10)/10}s avg watch`:''}${p.skip!=null?` · ${Math.round(p.skip)}% skip`:''}</small></div><b class="num">${(p.views||0).toLocaleString()}</b></a>`).join('')}</div>`:''}
    ${avg.length?`<div class="card sec"><div class="hdr"><h2>Best day to post</h2><span class="sub">IG · avg views</span></div><div class="ct-days">${[1,2,3,4,5,6,0].map(g=>{ const a=avg.find(x=>x[0]===g); return `<div><i style="height:${a?Math.round(a[1]/mx*100):0}%;${a&&a===avg[0]?'background:var(--good)':''}"></i><small>${'SMTWTFS'[g]}</small></div>`; }).join('')}</div><div class="sub" style="font-size:12px;margin-top:6px">${avg[0]?`${['Sunday','Monday','Tuesday','Wednesday','Thursday','Friday','Saturday'][avg[0][0]]}s average ${Math.round(avg[0][1]).toLocaleString()} views (${avg[0][2]} post${avg[0][2]===1?'':'s'}).`:''}</div></div>`:''}
    ${storiesCard()}${audCard()}<details class="card sec fold"><summary><span>Instagram & TikTok details</span><span class="sub">›</span></summary><div class="more-in">${igCard()}${tkCard()}</div></details>`;
}


/* ===================== Suggested OKRs: built from where you are, refreshed by Claude on demand ===================== */
function K_(text,target,unit,due,how){ return {text,target,unit:unit||'',due:due||'',how:how||''}; }   // hoisted: the seed block uses it
/* OKR_SUGGEST: in the private seed block (b330) */
function okrContext(q){
  const lines=[]; const E=(()=>{ try{return mAll();}catch(e){return [];} })(), jobs=E.filter(e=>e.t==='job'&&e.s!=='cancelled');
  const y=TODAY.slice(0,4), jy=jobs.filter(j=>j.start.startsWith(y));
  lines.push(`Today ${TODAY}. Planning ${isYr(q)?'YEARLY':'QUARTERLY'} goals for ${q} (${isYr(q)?q+'-01-01 to '+q+'-12-31':qRange(q).join(' to ')}).`);
  lines.push(`Modeling: ${jy.reduce((a,j)=>a+j.days,0)} days on set in ${y} (${jy.filter(j=>ME.clientRe.test(j.c)).length} ${ME.client}); ${ME.modelCtx}; upcoming: ${E.filter(e=>e.end>=TODAY&&e.s!=='cancelled').slice(0,4).map(e=>e.t+' '+e.c+' '+e.start).join('; ')||'none'}. ${ME.planCtx}`);
  try { const F=flexNow(); lines.push(`Money: spending budget $${S.money.s.flexPerCheck}/check, recently spending far more; fixed bills ~$${Math.round(fixedMo())}/mo; ${ME.debtCtx}; quarterly estimated taxes due; ${F?`this period spent $${Math.round(F.spent)} of $${F.earned}`:''}.`); } catch(e){}
  try { const D=ensureDatum(); lines.push(`Datum Grillz (handmade grillz startup): prototypes ${D.prototypes.map(p=>p.name+' at '+p.status).join(', ')||'none'}; ${D.orders.length} orders; revenue $${dRevenue()}.`); } catch(e){}
  lines.push(`Content: IG ${(S.ig||{}).followers||'?'} followers, TikTok ${(S.tk||{}).followers||'?'}; ${(S.logs||[]).filter(l=>l.kind==='post').length} posts logged; goal 2 posts/week.`);
  const cur=S.quarters[THIS_Q]; if (cur) lines.push(`Current quarter ${THIS_Q} progress: ${cur.objectives.map(o=>`${o.title} — ${Math.round(objPct(o)*100)}% [${o.krs.map(k=>`${k.text} ${k.current}/${k.target}`).join('; ')}]`).join(' | ')}`);
  const yr=isYr(q)?null:S.years?.[q.slice(0,4)]; if (yr) lines.push(`Year goals ${q.slice(0,4)}: ${yr.objectives.map(o=>o.title).join('; ')}`);
  try { lines.push(`5-year milestones: ${(S.vision?.milestones||[]).map(m=>m.text).join('; ')}`); } catch(e){}
  const days=Object.keys(S.days).filter(k=>k>=addDays(TODAY,-28)); lines.push(`Habits last 4 weeks: ${S.habits.map(h=>`${h.name} ${days.filter(k=>S.days[k]?.habits?.[h.id]).length}d`).join(', ')}.`);
  return lines.join('\n');
}
let okrSug=null, okrSugQ=null, okrSugBusy=false, okrPick={};
function okrSugFor(q){ if (isYr(q)) return yearSugFor(q); if (S.years[q.slice(0,4)]?.cascade){ const d=qFromYear(q); if (d&&d.objectives.length) return d; } if (OKR_SUGGEST[q]) return {...OKR_SUGGEST[q], src:'built'}; const prev=S.quarters[qShift(q,-1)]||S.quarters[THIS_Q]; if (!prev) return null;
  return {theme:'Same lanes, a notch higher', src:'built', objectives:prev.objectives.map(o=>({track:o.track,title:o.title,why:o.why||'',done:o.done||'',krs:o.krs.filter(k=>!(k.target===1&&krHit(k))).map(k=>({text:k.text.replace(/\s*\([A-Z][a-z]{2} \d{1,2}\)\s*$/,''),target:k.target>1?Math.ceil(k.target*1.15):k.target,unit:k.unit,how:k.how||''}))}))}; }
function okrOld(q){ return ((isYr(q)?S.years[q]:S.quarters[q])?.objectives||[]).filter(o=>o.title); }
// per suggestion: 0 = leave it (your current goal in that category stays) · 'rep' = replace your goal(s) in that category · 'add' = add it next to yours
function okrDefaultPick(){ okrPick={}; const has=okrOld(okrSugQ).length; (okrSug?.objectives||[]).forEach((o,i)=>okrPick[i]= has||o.optional ? 0 : 'add'); }
function openOkrSug(q){ if (okrSugQ!==q) okrChat=[]; okrSugQ=q; okrSug=okrSugFor(q); okrDefaultPick(); renderOkrSug(); }
function closeOkrSug(){ const m=document.getElementById('okrs'); if(m) m.remove(); }
async function okrAsk(){
  if (!sampleLib||okrSugBusy) return; okrSugBusy=true; renderOkrSug();
  const prompt=`You are a goals coach for Tega (call them quarterly goals / yearly goals, never "OKRs"), a 20-something full-time fashion model (${ME.client} regular) who is also starting a handmade grillz business (Datum Grillz), posting content, and getting his finances in order.${mOutreachMine()?'':`\n\nHis agency (${ME.ag}) finds his modeling work — never suggest outreach, pitching or contacting clients for modeling. Modeling goals are things he controls: castings and fittings attended, test shoots, self-tapes, days on set, income.`}\n\nWhere he is right now:\n${okrContext(okrSugQ)}\n\n${isYr(okrSugQ)?`Write his YEARLY goals for ${okrSugQ}: 6–8 objectives, each with 3–5 measurable key results for the whole year. Ambitious but believable — the app splits them into quarterly goals automatically, so use cumulative yearly targets. Ladder up to the 5-year milestones.`:`Write his quarterly goals for ${okrSugQ}: 5–7 objectives, each with 3–6 specific, measurable key results. Be concrete and realistic for one quarter given travel.`} Each objective gets a one-line "why" (grounded in the data above) and a one-line "done" (what success looks like). For one-off key results put the due date in the text like "(Nov 30)" and in "due" as YYYY-MM-DD. Prefer these exact key-result names when they fit, because the app counts them automatically: Days on set, Booked ($), Castings attended, Weeks under spending budget, Datum posts, Check-ins, Datum session days, Gym sessions, Journal days, Weekly reviews done, Paid orders, Revenue, Combined followers, Posts published, Weeks with 2 posts, Proposals sent, Client / agency outreach touches.\n\nReturn JSON: {"theme": string, "objectives": [{"track": one of ${TRACKS.map(t=>t.key).join('|')}, "title": string, "why": string, "done": string, "krs": [{"text": string, "target": number, "unit": "" or "$", "due": "" or "YYYY-MM-DD", "how": short note on how it is measured}]}]}`;
  try { const r=await sampleLib.json(prompt); const o=r&&(r.objectives?r:r.value||r.data||r.result); if(!o||!Array.isArray(o.objectives)||!o.objectives.length) throw 0;
    okrSug={theme:String(o.theme||''), src:'claude', objectives:o.objectives.slice(0,8).map(x=>({track:TRACKS.some(t=>t.key===x.track)?x.track:'personal', title:String(x.title||'').slice(0,90), why:String(x.why||'').slice(0,160), done:String(x.done||'').slice(0,160), krs:(x.krs||[]).slice(0,7).map(k=>({text:String(k.text||'').slice(0,90), target:Math.max(1,+k.target||1), unit:k.unit==='$'?'$':'', due:/^\d{4}-\d{2}-\d{2}$/.test(k.due||'')?k.due:'', how:String(k.how||'').slice(0,80)})).filter(k=>k.text)}))};
    okrDefaultPick(); }
  catch(e){ toast('Couldn’t get a fresh set right now'); }
  okrSugBusy=false; renderOkrSug();
}
function renderOkrSug(){
  let m=document.getElementById('okrs'); if(!m){ m=document.createElement('div'); m.id='okrs'; m.addEventListener('click',e=>{ if(e.target===m) closeOkrSug(); }); document.body.appendChild(m); }
  const G=okrSug, q=okrSugQ, has=!!(isYr(q)?S.years[q]:S.quarters[q])?.objectives?.filter(o=>o.title).length;
  m.className='modal'; m.innerHTML=`<div class="card ci-card okrs"><div class="row between"><span class="tag" style="color:var(--accent2)">Suggested goals · ${q}</span><button class="x" onclick="closeOkrSug()" aria-label="Close">✕</button></div>
    ${G?`<h2 style="font-size:24px;margin:4px 0 2px">${esc(G.theme||'')}</h2><div class="sub" style="font-size:12px;margin-bottom:10px">${G.src==='claude'?'Fresh from Tega, based on your data today':'Built from where you are right now'} · ${has?'anything you don’t pick keeps your current goal':'pick the ones you want'}</div>
    ${G.objectives.map((o,i)=>{ const mine=okrOld(q).filter(x=>x.track===o.track), pk=okrPick[i]||0, opts=mine.length?[[0,'Keep mine'],['rep','Replace'],['add','Add too']]:[[0,'Skip'],['add','Add']];
      return `<div class="okrs-o ${pk?'on':''}" style="--tc:${tColor(o.track)}"><div class="okrs-h"><span style="flex:1;min-width:0"><b>${tIcon(o.track)} ${esc(o.title)}</b>${o.why?`<small>${esc(o.why)}</small>`:''}${mine.length?`<small class="okrs-now">Now: ${mine.map(x=>esc(x.title)).join(' · ')}</small>`:''}</span></div>
      <div class="okrs-k">${o.krs.map(k=>`<div><span>${esc(k.text)}</span><b class="num">${k.target===1?'✓':k.unit==='$'?money0(k.target):k.target}</b></div>`).join('')}${o.done?`<div class="okrs-d">Done looks like: ${esc(o.done)}</div>`:''}</div>
      <div class="okrs-c seg">${opts.map(([v,l])=>`<button class="${pk===v?'on':''}" onclick="okrPick[${i}]=${v?`'${v}'`:0};renderOkrSug()">${l}</button>`).join('')}</div></div>`; }).join('')}`
    :'<div class="empty">No suggestions yet for this quarter.</div>'}
    <div class="okc"><div class="tag" style="margin-bottom:6px">💬 Talk it through</div><div class="okc-log">${okrChat.map(m=>`<div class="okc-m ${m.r}">${esc(m.t)}</div>`).join('')||`<div class="sub" style="font-size:12.5px">Try: “I want Datum to be the big one” · “make modeling more about new clients” · “too much — cut it to 4”</div>`}${okrChatBusy?'<div class="okc-m ai">…</div>':''}</div>
      <form class="ct-add" onsubmit="return okrSend(event)"><input id="okrMsg" class="inp" placeholder="${sampleLib?'tell Tega what to change':'Tega needs a connection'}" ${sampleLib?'':'disabled'} autocomplete="off"><button class="btn sm" ${okrChatBusy||!sampleLib?'disabled':''}>Send</button></form></div>
    ${sampleLib?`<button class="btn ghost" style="width:100%;justify-content:center;margin-top:10px" ${okrSugBusy?'disabled':''} onclick="okrAsk()">${okrSugBusy?'Thinking…':'✨ Fresh suggestions'}</button>`:''}
    ${G?`<button class="btn good" style="width:100%;justify-content:center;margin-top:8px" onclick="okrApply()">${(()=>{ const n=Object.values(okrPick).filter(Boolean).length; return has?(n?`Update ${q} · ${n} change${n>1?'s':''}`:'Nothing picked yet'):`Use these for ${q}`; })()}</button>${has?`<div class="help keep" style="margin-top:6px;text-align:center">Only what you pick changes. Progress carries over to matching key results; replaced goals go to an archive, not deleted.</div>`:''}`:''}
  </div>`;
}
function okrApply(){
  const q=okrSugQ, G=okrSug; if(!G) return; const yr=isYr(q), old=yr?S.years[q]:S.quarters[q], oldKrs=(old?.objectives||[]).flatMap(o=>o.krs||[]);
  const logKey=t=>/weeks with 2 posts/i.test(t)?'weeks2':/posts published/i.test(t)?'post':/proposals sent/i.test(t)?'proposal':/outreach/i.test(t)?'outreach':/checks received/i.test(t)?'checks':null;
  const match=t=>{ const dk=krDataKey({text:t}), lk=logKey(t); return oldKrs.find(k=>(dk&&krDataKey(k)===dk)||(lk&&logKey(k.text)===lk)) || oldKrs.find(k=>{ const a=new Set(krWords(k.text)); return krWords(t).filter(w=>a.has(w)).length>=2; }); };
  const noDate=k=>k.due?k.text.replace(/\s*\([A-Z][a-z]{2,8}\.? \d{1,2}\)\s*$/,''):k.text;   // the due date shows on its own line — don't repeat it in the name
  const mk=o=>({id:uid(), track:o.track, title:o.title, why:o.why||'', done:o.done||'', krs:o.krs.map(k=>{ const m=match(k.text); return {id:uid(), text:noDate(k), target:k.target, unit:k.unit||'', current:m?Math.min(+m.current||0, Infinity):0, due:k.due||'', how:k.how||'', ...(m&&m.logN!==undefined?{logN:m.logN}:{}), ...(m&&m.autoN?{autoN:{...m.autoN}}:{})}; })});
  const picks=G.objectives.map((o,i)=>[o,okrPick[i]]).filter(([o,v])=>v);
  if (!picks.length){ toast(old?'Nothing picked — your goals stay as they are':'Pick at least one'); return; }
  const repT=new Set(picks.filter(([o,v])=>v==='rep').map(([o])=>o.track)), cur=(old?.objectives||[]), out=[], gone=[];
  for (const o of cur){ if (repT.has(o.track)){ if (!out.some(x=>x._rep===o.track)) picks.filter(([p,v])=>v==='rep'&&p.track===o.track).forEach(([p])=>out.push({...mk(p),_rep:o.track})); gone.push(o); } else out.push(o); }
  for (const [p,v] of picks) if (v==='add' || (v==='rep' && !cur.some(o=>o.track===p.track))) out.push(mk(p));
  const objs=out.map(o=>{ const {_rep,...r}=o; return r; });
  if (old){ if (gone.length){ old.archive ||= []; old.archive.push({at:TODAY, objectives:gone}); } old.objectives=objs; if (!cur.length) old.theme=G.theme; if (yr) old.cascade=TODAY; }
  else if (yr) S.years[q]={objectives:objs, theme:G.theme, cascade:TODAY};
  else S.quarters[q]={objectives:objs, review:{}, theme:G.theme};
  if (yr){ curY=q; closeOkrSug(); commit(); confetti(); toast(`🎯 ${q} goals set`); openCascade(q); return; }

  curQ=q; closeOkrSug(); commit(); toast(`🎯 ${q} goals set`); confetti();
}


/* ===================== Instagram audience + stories (stories only report while live, so we save them as we see them) ===================== */
const IG_AUD_SEED={at:'2026-10-12', ga:[['female','25-34',371],['male','25-34',324],['undefined','25-34',151],['female','18-24',120],['male','18-24',101],['undefined','18-24',61],['male','35-44',40],['undefined','35-44',22],['female','35-44',19],['male','45-54',10],['female','45-54',8],['male','65+',8],['undefined','45-54',7],['undefined','55-64',7],['male','55-64',6],['female','65+',4],['female','13-17',2],['female','55-64',2],['male','13-17',1],['undefined','65+',1]],
  cities:[['Chicago',191],['New York',136],['Houston',50],['The Woodlands',28],['Austin',21],['Los Angeles',21],['Lagos',20],['Dallas',19]], countries:[['US',1045],['NG',51],['GB',34],['CA',16],['AU',14],['BR',14]]};
const IG_STORY_SEED=[{id:'18125377498746919',ts:'2026-10-11 21:42',views:167,reach:118,replies:0,shares:0,fwd:79,back:19,exits:29}];
const igAud = () => (S.ig&&S.ig.aud) || IG_AUD_SEED;
const igStories = () => { const m={}; for (const s of IG_STORY_SEED.concat((S.ig&&S.ig.stories)||[])) m[s.id]=s; return Object.values(m).sort((a,b)=>b.ts.localeCompare(a.ts)); };
let igStBusy=false;
async function igStoriesPull(){ if (!mcpLib||igStBusy) return; igStBusy=true;
  try { const n=v=>+v||0, rows=await igQuery('media_id,timestamp,media_story_views,media_story_reach,media_story_replies,media_story_shares,media_story_taps_forward,media_story_taps_back,media_story_exits','last_7_days');
    S.ig ||= thaw(igData()); const m={}; for (const s of (S.ig.stories||[])) m[s.id]=s;
    for (const r of rows){ if(!r.media_id) continue; const prev=m[r.media_id]||{}; m[r.media_id]={id:String(r.media_id), ts:String(r.timestamp||'').slice(0,16), views:Math.max(prev.views||0,n(r.media_story_views)), reach:Math.max(prev.reach||0,n(r.media_story_reach)), replies:Math.max(prev.replies||0,n(r.media_story_replies)), shares:Math.max(prev.shares||0,n(r.media_story_shares)), fwd:Math.max(prev.fwd||0,n(r.media_story_taps_forward)), back:Math.max(prev.back||0,n(r.media_story_taps_back)), exits:Math.max(prev.exits||0,n(r.media_story_exits))}; }
    S.ig.stories=Object.values(m).sort((a,b)=>b.ts.localeCompare(a.ts)).slice(0,200); S.ig.stAt=Date.now(); commit({skipXp:true}); } catch(e){}
  igStBusy=false; }
async function igAudPull(){ if (!mcpLib) return;
  try { const n=v=>+v||0, [ga,ci,co]=await Promise.all([igQuery('audience_gender,audience_age,followers_count','last_30_days'), igQuery('audience_city_only_dim,followers_count','last_30_days',{max_rows:12}), igQuery('audience_country_dim,followers_count','last_30_days',{max_rows:10})]);
    if (!ga.length) return; S.ig ||= thaw(igData());
    S.ig.aud={at:TODAY, ga:ga.map(r=>[r.audience_gender||'undefined', r.audience_age||'?', n(r.followers_count)]), cities:ci.map(r=>[r.audience_city_only_dim,n(r.followers_count)]).sort((a,b)=>b[1]-a[1]), countries:co.map(r=>[r.audience_country_dim,n(r.followers_count)]).sort((a,b)=>b[1]-a[1])};
    try { const rl=await igQuery('media_permalink,media_reel_avg_watch_time,media_reels_skip_rate,media_follows,media_profile_visits','last_90_days_inc',{max_rows:50}); for (const r of rl){ const p=(S.ig.posts||[]).find(x=>x.link===r.media_permalink); if(!p) continue; if (r.media_reel_avg_watch_time!=null) p.watch=+r.media_reel_avg_watch_time; if (r.media_reels_skip_rate!=null) p.skip=+r.media_reels_skip_rate; if (r.media_follows!=null) p.follows=n(r.media_follows); if (r.media_profile_visits!=null) p.visits=n(r.media_profile_visits); } } catch(e){}
    commit({skipXp:true}); } catch(e){} }
// stories vanish after 24h — check every time the app opens or comes back, at most every 3 hours
function igStoriesMaybe(){ if (mcpLib && Date.now()-((S.ig&&S.ig.stAt)||0) > 3*3600e3) igStoriesPull(); }
document.addEventListener('visibilitychange',()=>{ if (document.visibilityState==='visible') setTimeout(igStoriesMaybe,1500); });
setTimeout(function waitMcp(){ if (mcpLib) igStoriesMaybe(); else if (!window._igw || window._igw++<20) { window._igw=(window._igw||0)+1; setTimeout(waitMcp,1500); } },2500);
const CC={US:'United States',NG:'Nigeria',GB:'United Kingdom',CA:'Canada',AU:'Australia',BR:'Brazil',FR:'France',DE:'Germany',IT:'Italy',MX:'Mexico',IN:'India',ZA:'South Africa',GH:'Ghana',JM:'Jamaica',ES:'Spain',NL:'Netherlands'};
function audCard(){
  const A=igAud(), tot=A.ga.reduce((a,r)=>a+r[2],0)||1, g={female:0,male:0,undefined:0}, ages={};
  for (const [gg,ag,n] of A.ga){ g[gg in g?gg:'undefined']+=n; ages[ag]=(ages[ag]||0)+n; }
  const AG=['13-17','18-24','25-34','35-44','45-54','55-64','65+'], amx=Math.max(1,...AG.map(a=>ages[a]||0)), pct=n=>Math.round(n/tot*100);
  const topAge=AG.slice().sort((a,b)=>(ages[b]||0)-(ages[a]||0))[0];
  const cmx=Math.max(1,...A.cities.map(c=>c[1]));
  return `<div class="card sec"><div class="hdr"><h2>Audience</h2><span class="sub">${tot.toLocaleString()} followers · ${A.at===TODAY?'today':'as of '+nice(A.at)}</span></div>
    <div class="au-sum">Mostly <b>${topAge}</b> (${pct(ages[topAge]||0)}%), ${g.female>=g.male?'leaning women':'leaning men'}, centered in <b>${esc(A.cities[0]?.[0]||'—')}</b> and <b>${esc(A.cities[1]?.[0]||'—')}</b>.</div>
    <div class="au-g"><i style="flex:${g.female};background:#ec4899"></i><i style="flex:${g.male};background:#38bdf8"></i><i style="flex:${g.undefined};background:var(--card2)"></i></div>
    <div class="ct-leg"><span><i style="background:#ec4899"></i>Women <b>${pct(g.female)}%</b></span><span><i style="background:#38bdf8"></i>Men <b>${pct(g.male)}%</b></span><span><i style="background:var(--muted)"></i>Not shared <b>${pct(g.undefined)}%</b></span></div>
    <div class="tag" style="margin:14px 0 6px">Age</div>
    <div class="au-age">${AG.map(a=>`<div><span>${a}</span><i><b style="width:${Math.round((ages[a]||0)/amx*100)}%"></b></i><em class="num">${pct(ages[a]||0)}%</em></div>`).join('')}</div>
    <div class="tag" style="margin:14px 0 6px">Top cities</div>
    <div class="au-age">${A.cities.slice(0,8).map(([c,n])=>`<div><span>${esc(c)}</span><i><b style="width:${Math.round(n/cmx*100)}%;background:var(--accent2)"></b></i><em class="num">${n}</em></div>`).join('')}</div>
    <div class="tag" style="margin:14px 0 6px">Countries</div>
    <div class="row" style="gap:6px">${A.countries.slice(0,8).map(([c,n])=>`<span class="chip">${esc(CC[c]||c)} <b class="num">${Math.round(n/Math.max(tot,igData().followers||0,A.countries.reduce((x,y)=>x+y[1],0))*100)}%</b></span>`).join('')}</div>
    ${A.cities.find(c=>/los angeles/i.test(c[0]))?`<div class="help keep note" style="margin-top:10px">${A.cities.find(c=>/los angeles/i.test(c[0]))[1]} followers already in LA — worth a post or two when you land in January.</div>`:''}</div>`;
}
function storiesCard(){
  const L=igStories(); if (!L.length) return '';
  const last=L[0], avgV=Math.round(L.reduce((a,s)=>a+s.views,0)/L.length), drop=s=>s.views?Math.round(s.exits/s.views*100):0, comp=s=>s.views?Math.max(0,100-Math.round((s.exits+s.fwd)/s.views*100)):0;
  const bw={}; for (const s of L){ const d=s.ts.slice(0,10); bw[d]=(bw[d]||0)+1; }
  return `<div class="card sec"><div class="hdr"><h2>Stories</h2><span class="sub">${L.length} saved · avg ${avgV} views</span></div>
    <div class="st-last"><div><small>Latest · ${nice(last.ts.slice(0,10))} ${last.ts.slice(11,16)}</small><b class="num">${last.views}</b><span>views · ${last.reach} reached</span></div>
      <div class="st-fun">${[['Watched through',comp(last),'var(--good)'],['Tapped ahead',last.views?Math.round(last.fwd/last.views*100):0,'var(--warn)'],['Left',drop(last),'var(--bad)']].map(([l,v,c])=>`<div><span>${l}</span><i><b style="width:${v}%;background:${c}"></b></i><em class="num">${v}%</em></div>`).join('')}</div></div>
    <div class="row" style="gap:6px;margin-top:10px"><span class="chip">↩︎ ${last.back} taps back</span><span class="chip">💬 ${last.replies} replies</span><span class="chip">↗︎ ${last.shares} shares</span></div>
    ${L.length>1?`<div class="tag" style="margin:14px 0 6px">History</div><div class="stack" style="gap:4px;font-size:13px">${L.slice(0,12).map(s=>`<div class="row between" style="flex-wrap:nowrap"><span class="sub">${nice(s.ts.slice(0,10))} ${s.ts.slice(11,16)}</span><span><b class="num">${s.views}</b> views · ${drop(s)}% left</span></div>`).join('')}</div>`:''}
    <div class="help keep" style="margin-top:10px">Instagram only shares story numbers for 24 hours, so the app saves each one whenever it opens. Open it at least once a day you post a story.</div></div>`;
}


/* ===================== the agency financial statements: the source of truth for what's paid and owed ===================== */
const MON3S={Jan:1,Feb:2,Mar:3,Apr:4,May:5,Jun:6,Jul:7,Aug:8,Sep:9,Oct:10,Nov:11,Dec:12};
const stD = s => { const m=/([A-Z][a-z]{2}) (\d{1,2}), (\d{4})/.exec(s||''); return m&&MON3S[m[1]] ? `${m[3]}-${String(MON3S[m[1]]).padStart(2,'0')}-${String(+m[2]).padStart(2,'0')}` : ''; };
const stN = s => +String(s).replace(/[^\d.-]/g,'') || 0;
function parseStatement(raw){
  const t=String(raw).replace(/ﬁ/g,'fi').replace(/\s+/g,' ');
  const DATE='[A-Z][a-z]{2} \\d{1,2}, \\d{4}', AMT=/-?[\d,]+\.\d{2}\s?USD/g;
  const last=(s)=>t.lastIndexOf(s);
  const bal=new RegExp(`CURRENT ACCOUNT BALANCE @ (${DATE})\\s*(-?[\\d,]+\\.\\d{2})`).exec(t); if(!bal) return null;
  const per=new RegExp(`(${DATE}) - (${DATE})`).exec(t), open=new RegExp(`Opening Balance at (${DATE})\\s*(-?[\\d,]+\\.\\d{2})`).exec(t);
  const sumAmt=(label)=>{ const i=t.indexOf(label); if(i<0) return null; const m=/(-?[\d,]+\.\d{2})\s?USD/.exec(t.slice(i)); return m?stN(m[1]):null; };
  const S1=sumAmt('1. Invoices (fees'), S2=sumAmt('2. Payments made to you'), S3=sumAmt('3. Chargebacks made to you');
  const notTot=a=>a.filter(v=>Math.abs(v)!==Math.abs(S1||-1)&&Math.abs(v)!==Math.abs(S2||-1)&&Math.abs(v)!==Math.abs(S3||-1));
  const iS=last('1. Invoices (fees'), pS=last('2. Payments made to you'), cS=last('3. Chargebacks made to you'), end=t.lastIndexOf('CURRENT ACCOUNT BALANCE');
  const inv=[], pays=[], chg=[];
  const chunks=(seg, re)=>{ const out=[], R=new RegExp(re,'g'); let m, idx=[]; while((m=R.exec(seg))) idx.push([m.index,m]); idx.forEach(([i,m],k)=>out.push([m, seg.slice(i, k+1<idx.length?idx[k+1][0]:seg.length)])); return out; };
  if (iS>=0 && pS>iS){ const seg=t.slice(iS, pS).replace(/Booking Date Description|Model Gross|- 1042 withh\.|\+ Expenses|Model Total/g,' ');
    for (const [m,ch] of chunks(seg, `(${DATE})`)){ const im=/INV-\d+/.exec(ch); if(!im) continue; const amts=notTot((ch.match(AMT)||[]).map(stN)); if(!amts.length) continue;
      const desc=ch.slice(m[0].length).replace(AMT,' ').replace(/INV-\d+/,' ').replace(/\s+/g,' ').trim();
      const gross=amts[0], exp=amts.length>=3?amts[1]:0; inv.push({d:stD(m[1]), desc, client:desc.split(' / ')[0].trim(), inv:im[0], net:gross, exp, total:gross+exp}); } }
  if (pS>=0 && cS>pS){ const seg=t.slice(pS, cS);
    for (const [m,ch] of chunks(seg, `(${DATE})-\\s*(PAY-\\d+)`)){ const a=notTot((ch.match(AMT)||[]).map(stN)); const jobs=[]; const JR=new RegExp(`Job - (.+?) - (${DATE}) - (.*?) - (INV-\\d+)`,'g'); let j; while((j=JR.exec(ch))) jobs.push({client:j[1].trim(), d:stD(j[2]), desc:j[3].trim(), inv:j[4]});
      const notes=[]; for (const x of ch.matchAll(/(Marketing fee - [A-Za-z]+(?:-\s?[A-Za-z]+)? \d{4}|Prints\/film[^J]*?Comp Cards|Travel [\d.]+ USD)/g)) notes.push(x[1].trim());
      pays.push({d:stD(m[1]), id:m[2], amt:a.length?Math.max(...a):0, jobs, notes}); } }
  if (cS>=0 && end>cS){ const seg=t.slice(cS, end).replace(/Date Description|Model Gross|Model Total/g,' ');
    for (const [m,ch] of chunks(seg, `(${DATE})`)){ const a=notTot((ch.match(AMT)||[]).map(stN)); if(!a.length) continue; const desc=ch.slice(m[0].length).replace(AMT,' ').replace(/\s+/g,' ').trim(); chg.push({d:stD(m[1]), desc:desc.replace(/\s*Location:.*$/,'').slice(0,80), amt:a[0]}); } }
  return {from:per?stD(per[1]):'', asOf:stD(bal[1]), balance:stN(bal[2]), opening:open?stN(open[2]):0, invoiced:S1??inv.reduce((a,x)=>a+x.total,0), paid:S2??pays.reduce((a,x)=>a+x.amt,0), charges:Math.abs(S3??chg.reduce((a,x)=>a+x.amt,0)), check:Math.round((pays.reduce((a,x)=>a+x.amt,0)-(S2||0))*100)/100, inv, pays, chg};
}


// corrections the Oct 1 statement proved: "unknown NY trips" were top-client days, the holiday casting was a 2-day job, and 4 top-client days had no booking email
const stmtNow = () => [ONE_STMT, ...((mState().stmts)||[])].filter(Boolean).sort((a,b)=>a.asOf.localeCompare(b.asOf)).pop();
const stmtClient = c => ME.clientRe.test(c)?'top':String(c||'').toLowerCase().split(/[ /]/)[0];
function stmtIndex(){ const all=[ONE_STMT, ...((mState().stmts)||[])], inv={}, paid={};
  for (const st of all){ for (const x of st.inv||[]) inv[stmtClient(x.client)+'|'+x.d]={...x, asOf:st.asOf}; for (const p of st.pays||[]) for (const j of p.jobs||[]) paid[stmtClient(j.client)+'|'+j.d]={pay:p.id, on:p.d, amt:p.amt, inv:j.inv}; }
  return {inv, paid}; }
async function stmtUpload(input){
  const f=input.files&&input.files[0]; if(!f) return; toast('Reading statement…');
  try {
    if (!window.pdfjsLib){ await new Promise((ok,no)=>{ const a=document.createElement('script'); a.src='https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.min.js'; a.onload=ok; a.onerror=no; document.head.appendChild(a); });
      await new Promise((ok)=>{ const b=document.createElement('script'); b.src='https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.worker.min.js'; b.onload=ok; b.onerror=ok; document.head.appendChild(b); });
      pdfjsLib.GlobalWorkerOptions.workerSrc='https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.worker.min.js'; }
    const doc=await pdfjsLib.getDocument({data:new Uint8Array(await f.arrayBuffer())}).promise; let txt='';
    for (let i=1;i<=doc.numPages;i++){ const c=await (await doc.getPage(i)).getTextContent(); txt+=c.items.map(it=>it.str+(it.hasEOL?'\n':' ')).join('')+'\n'; }
    const st=parseStatement(txt); if (!st||!st.asOf) throw new Error('no balance');
    st.file=f.name.slice(0,80); const M=mState(); M.stmts=(M.stmts||[]).filter(x=>x.asOf!==st.asOf); M.stmts.push(st); commit({skipXp:true});
    toast(`📄 Statement ${nice(st.asOf)} · balance ${money0(st.balance)}${st.check?' · check payments':''}`);
  } catch(e){ toast('Couldn’t read that PDF — send it to Claude in chat instead'); }
  input.value='';
}
function stmtChase(){ const st=stmtNow(), P=mPipe(), E=mAll(), un=E.filter(e=>P[e.id]&&(P[e.id].stage==='invoiced')).sort((a,b)=>a.start.localeCompare(b.start)), old=un[0];
  const msg=`Hi Roza and Jawahar,\n\nPer my financial statement dated ${nice(st.asOf)}, ${st.asOf.slice(0,4)}, my account balance is ${money0(st.balance)}. The oldest unpaid job is ${old?`${old.c} on ${parseD(old.start).toLocaleDateString('en-US',{month:'short',day:'numeric',year:'numeric'})}`:'from 2025'}, and ${un.length} jobs are still outstanding.\n\nCould you share a payment schedule for the remaining balance? Since I'm modeling full time, consistent payments twice a month would really help.\n\nThank you,\nTega`;
  try { navigator.clipboard.writeText(msg).then(()=>toast('Message copied — paste it into an email'),()=>{ mChaseShow(msg); }); } catch(e){ mChaseShow(msg); } }
function mChaseShow(msg){ const el=document.getElementById('mmChase'); if(el){ el.hidden=false; el.value=msg; el.select(); } }


