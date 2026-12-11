/* ---------- TODAY ---------- */
/* ---------- home: one-job top card, next-up strip, collapsed extras ---------- */
let homeOpen = {inits:false, tracks:false};
function dayXpFor(k){ const d=S.days[k]; let x=questsDoneOn(k).reduce((s,q)=>s+(QSIZE[q.size]?.xp||0),0) + S.wins.filter(w=>w.d===k).length*XP.win; if(d){ const h=Object.values(d.habits||{}).filter(Boolean).length; const base=d.top3.filter(t=>t.done).length*XP.top3 + h*XP.habit + (S.habits.length&&h>=habitNeed(d)?XP.dayBonus:0) + (d.checkin?XP.checkin:0); x += base + rareXp(k, base) + rpgAdj(k, base); } return x; }
function nextUp(){
  const M=S.money, C=M.checks, d=S.days[TODAY], dow=parseD(TODAY).getDay(), hr=new Date().getHours();
  const strip=(ic,title,sub,act,tone,hold)=>`<button class="nextup sec" ${hold?`data-hold="${hold}"`:''} onclick="${act}" style="${tone?`box-shadow:inset 3px 0 0 ${tone}`:''}"><span class="nu-ic">${ic}</span><span class="nu-t"><b>${title}</b><small>${sub}</small></span><span class="nu-go">›</span></button>`;
  if (S.gym?.live) return (Date.now()-S.gym.live.t0)>3*3600e3 ? strip('💪','Unfinished workout','Finish or discard it','go(\'gym\')','var(--warn)') : strip('💪','Workout in progress','Resume','gLiveOpen()','var(--good)');
  const sh=shieldOffer(); if (sh) return strip('🛡️','Yesterday was missed — use a shield?',`Keeps your streak alive · ${shieldsLeft()} left`,`useShield('${sh}')`,'var(--accent2)');
  const rs=resetDue(); if (rs && (S.rsSnooze||{})[rs]!==TODAY) return `<div class="sr-strip sec"><button class="nextup" onclick="openReview('${rs}')" style="box-shadow:inset 3px 0 0 var(--accent2)"><span class="nu-ic">🔁</span><span class="nu-t"><b>Sunday Review</b><small>3 min · 🎁 inside</small></span><span class="nu-go">›</span></button><button class="mm-dis" aria-label="Dismiss" onclick="(S.rsSnooze ||= {})['${rs}']=TODAY;commit({skipXp:true})">✕</button></div>`;
  const todo=C.find(c=>c.got && openMoves(c).length);
  if (todo){ const n=openMoves(todo).length; return strip('💵',`${money0(todo.amt)} landed · ${n} move${n===1?'':'s'}`,`Tax Buffer first: ${money0(todo.split.tax)}`,"moneyTab='waterfall';go('money')",'var(--good)'); }
  const late=C.filter(c=>!c.got && c.d<TODAY).sort((a,b)=>a.d.localeCompare(b.d))[0];
  if (false && late) return strip('⏳',`${money0(late.amt)} check is ${daysBetween(late.d,TODAY)}d late`,`expected ${nice(late.d)} · ${esc(late.note||'')}`,"moneyTab='waterfall';go('money')",'var(--warn)');
  { const U=prepUpcoming(1).filter(e=>prepDone(e)<prepList(e).length); if (U.length && (U[0].start===TODAY ? hr<12 : hr>=12)) { const e=U[0]; return strip('📸',`${esc(e.c)} ${e.start===TODAY?'today':'tomorrow'}`,`Prep ${prepDone(e)}/${prepList(e).length} · tap for checklist`,`prepOpen('${e.id}')`,'var(--modeling)'); } }
  { const ac=awayCity(); if (ac && !(S.travel&&S.travel.on) && (S.travel||{}).dismiss!==TODAY) return `<div class="sr-strip sec"><button class="nextup" onclick="travelSheet();setTimeout(()=>{const i=document.getElementById('tr-city'); if(i&&!i.value) i.value=${JSON.stringify(ac).replace(/"/g,'&quot;')};},40)" style="box-shadow:inset 3px 0 0 var(--accent2)"><span class="nu-ic">✈️</span><span class="nu-t"><b>In ${esc(ac)} today?</b><small>Travel mode: hotel gym, paused habits</small></span><span class="nu-go">›</span></button><button class="mm-dis" aria-label="Dismiss" onclick="T_().dismiss=TODAY;commit({skipXp:true})">✕</button></div>`; }
  if (dow===0 && hr>=12 && S.buddy && S.buddy.name && S.buddy.sent!==THIS_WEEK) return strip('👊',`Send your week to ${esc(S.buddy.name.split(' ')[0])}`,'One tap · card + text','buddySend()','var(--accent)');
  const fnc=formNeedsClips(); if (fnc) return strip('🎬',`Form ${fnc} — refresh your clips`,'Your videos still show your old look','formSheet()','var(--gold)');
  const pe=pendingEvo(); if (pe) return strip('🧬',`Evolution ready — Lv ${evoLevel(pe)}`,'Pick your path',`openEvo(${pe})`,'var(--gold)');
  const dlo=dlAll().filter(x=>!x.done && x.src!=='check'), dlLate=dlo.find(x=>x.d<TODAY), dlx=dlo.find(x=>x.d>=TODAY), dl=dlx?[dlx.d,dlx.text]:null, dd=dl?daysBetween(TODAY,dl[0]):99;
  if (false && dlLate) return strip('⏰',esc(dlLate.text),`${daysBetween(dlLate.d,TODAY)}d overdue · hold for options`,"dlSheetOpen()",'var(--bad)','dl:'+dlLate.id);

  const soon=C.filter(c=>!c.got).sort((a,b)=>a.d.localeCompare(b.d))[0];
  if (false && soon && daysBetween(TODAY,soon.d)<=3) return strip('💵',`${money0(soon.amt)} expected ${daysBetween(TODAY,soon.d)===0?'today':nice(soon.d)}`,esc(soon.note||''),"moneyTab='waterfall';go('money')");
  if ((dow===0||dow===1) && !week(dow===1?weekShift(THIS_WEEK,-1):THIS_WEEK).review?.done) return strip('🗓️','Sunday review','The week recap is ready',`curWeek=${dow===1?'weekShift(THIS_WEEK,-1)':'THIS_WEEK'};go('week')`);
  if (hr>=18 && d && d.checkin && !S.wins.some(w=>w.d===TODAY)) return strip('★','Log a win from today','One line, before you close the day',"document.getElementById('winInput')?.scrollIntoView({block:'center'});document.getElementById('winInput')?.focus()");

  return '';
}
/* ---------- intrigue: reactive voice, rare days, streak shields, journey map, gallery ---------- */
function observeAll(){
  const out=[], hr=new Date().getHours(), salt=dayHash(TODAY)+hr;
  const add=(...v)=>out.push(v[(salt+out.length)%v.length]);
  const C=S.money.checks, d=S.days[TODAY], y=addDays(TODAY,-1), keys=Object.keys(S.days);
  try { const owe=mOwed(mPipe()); if (owe>20000) add(`${ME.ag} still owes you ${money0(owe)}. you work for free with extra steps.`, `${money0(owe)} owed. send the chase email. politely. menacingly.`, `they owe you ${money0(owe)} and you're checking your budget. make it make sense.`);
    const tE=mAll().find(e=>e.d.includes(TODAY)&&!['cancelled','released','declined','nobook'].includes(e.s)); if (tE) add(`${tE.c} today. face card loading.`, `${(MT[tE.t]||[tE.t])[0].toLowerCase()} for ${tE.c} today. be on time. be him.`);
    const tmE=mAll().find(e=>e.d.includes(addDays(TODAY,1))&&!['cancelled','released','declined','nobook'].includes(e.s)); if (tmE) add(`${tE?'and ':''}${tmE.c} tomorrow. pack tonight, not at 6am.`);
    if (awayOn(TODAY) && !d?.habits?.datum) add('on the road ≠ off the hook. one datum road session. sketch counts.');
    if (weekRecap(THIS_WEEK).posts===0 && parseD(TODAY).getDay()>=3) add('zero posts this week. the algorithm forgot you exist.', ("you shot "+ME.client+" and posted nothing. explain.")); } catch(e){}
  const landed=C.find(c=>c.got&&c.gotOn===TODAY);
  if (landed){ const a=money0(landed.amt); add(`${a} landed. 32% of that is not yours. be so fr.`, `${a} hit. the IRS felt it too. run the split.`, `me when the ${a} clears. ok now move it before you spend it.`); }
  const todo=C.find(c=>c.got&&c.gotOn!==TODAY&&openMoves(c).length);
  if (todo){ const n=openMoves(todo).length, a=money0(todo.amt); add(`that ${a} check still has ${n} move${n===1?'':'s'} sitting there. it’s not gonna transfer itself.`, `${n} bucket move${n===1?'':'s'} left on the ${a}. i’m watching. creepily.`, `the ${a} is just vibing in checking. that’s how it disappears.`); }
  if (d && d.top3.some(t=>t.text.trim()) && d.top3.every(t=>t.done)) add('3/3. i have no notes. weird feeling.', 'three for three. who are you.', 'top 3 cleared. chat he actually did it.');
  const last3=[0,1,2].map(i=>addDays(y,-i));
  const miss = keys.length>=3 ? S.habits.find(h=> !d?.habits?.[h.id] && last3.every(k=>!(S.days[k]?.habits?.[h.id])) && Object.values(S.days).some(x=>x.habits?.[h.id])) : null;
  if (miss){ const n=miss.name.toLowerCase(); add(`three days no ${n}. diabolical.`, `${n} been on read for three days.`, `not you acting like ${n} was optional. three days.`); }
  if (!dayOn(y) && keys.some(k=>k<y&&dayActive(k)) && !(d&&d.checkin)) add('you ghosted me yesterday. -100 aura.', 'yesterday: nothing. i sat here in the dark btw.', 'we’re not gonna talk about yesterday. (we are. tick something.)');
  const st=dailyStreak(); if ([3,7,14,21,30,50,100].includes(st)) add(`${st} days straight. don’t make it weird.`, `${st} day streak. who’s gonna tell him he’s consistent now.`, `${st} days. lowkey scary.`);
  else if (st>2) add(`${st} day streak. don’t fumble it over a nap.`, `${st} days in. one lazy day and we’re back to 0. no pressure.`);
  const F=flexNow(); if (F && F.left<0) add(`spending money is ${money0(-F.left)} over. the next check is not a refund.`, `${money0(-F.left)} over budget. who approved this. (you. it was you.)`, `spending budget: cooked by ${money0(-F.left)}.`);
  else if (F && F.left>0 && F.left<60) add(`${money0(F.left)} of spending money left. choose your uber wisely.`, `spending money is down to ${money0(F.left)}. we’re eating at home.`);
  const late=(S.dl||[]).find(x=>!x.done&&x.d<TODAY); if (late){ const n=daysBetween(late.d,TODAY); add(`“${late.text}” is ${n} day${n===1?'':'s'} late. it’s giving avoidance.`, `“${late.text}” was due ${n} day${n===1?'':'s'} ago. i didn’t forget. i can’t.`); }
  const soon=(S.dl||[]).filter(x=>!x.done&&x.d>=TODAY).sort((p,q)=>p.d<q.d?-1:1)[0]; if (soon && daysBetween(TODAY,soon.d)<=2){ const n=daysBetween(TODAY,soon.d); add(`“${soon.text}” is ${n===0?'today':n===1?'tomorrow':'in 2 days'}. just saying.`, `“${soon.text}” ${n===0?'is due today':n===1?'is due tomorrow':'in 2 days'}. future you is begging.`); }
  const bm=benchMinsByWeek(), onBench=ensureDatum().prototypes.some(p=>p.status!=='complete'&&p.status!=='failed');
  if (onBench && !bm[THIS_WEEK] && !bm[weekShift(THIS_WEEK,-1)]) add('two weeks no bench. the wax is not carving itself. i checked.', 'datum is a jewelry brand not a notes app. bench.', 'the bench filed a missing person report.');
  else if (onBench && !bm[THIS_WEEK] && parseD(TODAY).getDay()>=4) add('it’s thursday and the bench hasn’t seen you. awkward.', 'zero bench minutes this week. the grillz said “who?”');
  const ws=[...new Set(keys.map(isoWeek))].filter(w=>w!==THIS_WEEK), prevBest=Math.max(0,...ws.map(weekXp)), xw=weekXp(THIS_WEEK);
  if (prevBest>0 && xw>prevBest) add('best week on record. act like you’ve been here before.', 'new weekly high. don’t get cute.', 'best week ever and it’s not even over. he’s him.');
  const oq=(S.quests||[]).filter(q=>!q.done).length; if (oq>=6) add(`${oq} open quests. that’s not a to-do list that’s a wishlist.`, `${oq} quests open. pick one. delete two. be honest.`);
  const ar=artStats(); if (ar.today) add('you posted art today. the wall says thanks. i say finally.', 'new piece on the wall. ok picasso.', 'art posted. that’s the only tab where nobody owes anyone money.'); else if (ar.wk>=3) add(`${ar.wk} pieces this week. who is this guy.`, `${ar.wk} pieces in a week. the ipad is tired.`);
  const gs=gtrStats(); if (S.gtr?.session) add('timer’s running. why are you looking at me. play.', 'you’re mid practice and on your phone. classic.'); else if (gs.today) add(`${gs.today} minutes on the guitar today. the neighbors have been notified.`, `${gs.today} min of guitar. fingers hurt? good.`);
  const rv=rival(); if (rv.diff<0) add(`your shadow is ${(-rv.diff).toLocaleString('en-US')} xp ahead. he doesn’t even have a body.`, `the shadow is winning. he has no rent, no job and no excuses. unfair but still.`, `${rv.days} days behind the version of you that just does the thing.`); else if (rv.days>=3) add(`${rv.days} days ahead of your shadow. he’s punching the air rn.`, `you’re beating the 5-year pace by ${rv.days} days. don’t tell him.`);
  const sn=season(); if (!sn.earned && sn.left<=14) add(`${sn.left} days left in ${sn.name.toLowerCase()} season. ${Math.max(0,SEASON_GOAL-sn.xp)} xp for the background or it’s gone forever.`); else if (!sn.earned && sn.xp>=SEASON_GOAL*.7) add(`${SEASON_GOAL-sn.xp} xp from the ${sn.name.toLowerCase()} background. so close it’s embarrassing.`);
  if (hr>=23||hr<5) add('go to bed. i live in a phone and even i’m tired.', 'it’s late. nothing good gets logged after midnight.', 'log it and sleep. the grind is not a 2am thing.');
  return out;
}
function observe(){ return observeAll()[0]||null; }

/* ---------- art wall: Procreate exports and photos of paper pieces ---------- */
const ART_XP=10;   // b308: one Art wall — no Procreate / Paper split (old pieces keep their kind field, it just isn't shown)
let artFilter='all', artDraft=null, artBusy=false, artOpenId=null, artDel=false;
async function artShrink(file){
  try { const bmp=await createImageBitmap(file), max=1800, k=Math.min(1,max/Math.max(bmp.width,bmp.height));
    if (k===1 && file.size<1500000 && /^image\/(jpeg|png|webp)$/.test(file.type)) return file;
    const c=document.createElement('canvas'); c.width=Math.round(bmp.width*k); c.height=Math.round(bmp.height*k); c.getContext('2d').drawImage(bmp,0,0,c.width,c.height);
    const png=file.type==='image/png' && file.size<4000000;
    return await new Promise(res=>c.toBlob(b=>res(b||file), png?'image/png':'image/jpeg', .9));
  } catch(e){ return file; }
}
async function artUpload(file){ const b=await artShrink(file); const r=await benchAssets.upload(b, /^image\/(jpeg|png|webp|gif)$/.test(b.type)?undefined:{type:'image/jpeg'}); return r.id; }
function openArtAdd(proto){ if(!benchAssets){ toast('Adding art needs the app signed in with edit access'); return; } artDraft={files:[],title:'',kind:'art',note:'',one:false,proto:typeof proto==='string'?proto:''}; renderArtAdd(); }   // b306: Datum can open it already pointed at a piece
function closeArt(){ const m=document.getElementById('ar'); if(m) m.remove(); artDraft=null; artOpenId=null; artDel=false; }
function artPick(input){ if(!artDraft) return; artDraft.files=[...(input.files||[])].filter(f=>!f.type||f.type.startsWith('image/')).slice(0,12); if (artDraft.files.length<2) artDraft.one=false; renderArtAdd(); }
function renderArtAdd(){
  let m=document.getElementById('ar'); if(!m){ m=document.createElement('div'); m.id='ar'; document.body.appendChild(m); }
  const A=artDraft, n=A.files.length;
  m.className='modal'; m.innerHTML=`<div class="card ci-card"><div class="row between" style="margin-bottom:8px"><span class="tag" style="color:var(--accent2)">Add art</span><button class="x" onclick="closeArt()" aria-label="Close">✕</button></div>
    <label class="btn ${n?'ghost':''}" style="width:100%;justify-content:center;box-sizing:border-box;cursor:pointer">${n?`${n} image${n===1?'':'s'} picked · change`:'Choose from Photos'}<input type="file" accept="image/*" multiple hidden onchange="artPick(this)"></label>
    <div class="help" style="margin-top:8px">Save it to Photos first (Procreate: wrench → Share → PNG → Save Image; paper: snap a photo), then pick it here.</div>
    <input class="inp" style="width:100%;box-sizing:border-box;margin-top:14px" placeholder="${n>1&&!A.one?'title (used for all, numbered)':'title'}" value="${esc(A.title)}" onchange="artDraft.title=this.value">
    <input class="inp" style="width:100%;box-sizing:border-box;margin-top:8px" placeholder="note (optional)" value="${esc(A.note)}" onchange="artDraft.note=this.value">
    ${artProtoSel(A.proto,'artDraft.proto=this.value')}
    ${n>1?`<div class="check ${A.one?'on':''}" style="margin-top:10px" onclick="artDraft.one=!artDraft.one;renderArtAdd()" role="button" aria-pressed="${A.one}"><div class="box">${A.one?'✓':''}</div><div class="txt" style="text-decoration:none;color:var(--fg)">These are steps of one piece<div class="sub">${A.one?'Saved as one piece, sketch → final in the order picked':`Saved as ${n} separate pieces`}</div></div></div>`:''}
    <button class="btn good" style="width:100%;justify-content:center;margin-top:14px" ${!n||artBusy?'disabled':''} onclick="artSave()">${artBusy?'Uploading…':`Post ${n>1&&!A.one?n+' pieces':'it'}`}</button></div>`;
}
async function artSave(){
  const A=artDraft; if(!A||!A.files.length||artBusy) return; artBusy=true; renderArtAdd();
  const ids=[]; let fail=0, code='';
  for (const f of A.files){ try { ids.push(await artUpload(f)); } catch(e){ fail++; code=e?.code||code; } }
  artBusy=false;
  if (!ids.length){ renderArtAdd(); toast(code==='not_granted'?'Upload isn’t allowed on this view':code==='too_large'?'That image is too big to store':'Upload failed. Try again.'); return; }
  const title=A.title.trim(), note=A.note.trim(); S.art ||= [];
  if (A.one || ids.length===1) S.art.push({id:uid(), d:TODAY, kind:A.kind, title, note, imgs:ids, proto:A.proto||''});
  else ids.forEach((id,i)=>S.art.push({id:uid(), d:TODAY, kind:A.kind, title:title?`${title} ${i+1}`:'', note, imgs:[id], proto:A.proto||''}));
  const d=ensureDay(TODAY); if (S.habits.some(h=>h.id==='guitar')) d.habits.guitar=true;
  closeArt(); commit(); confetti(); toast(fail?`Posted. ${fail} image${fail===1?'':'s'} didn’t upload.`:'🎨 Posted to the wall');
}
function openArt(id){ artOpenId=id; artDel=false; renderArtOne(); }
function artSet(f,v){ const a=(S.art||[]).find(x=>x.id===artOpenId); if(!a) return; a[f]=typeof v==='string'?v.trim():v; commit({skipXp:true}); }
async function artMore(input){ const a=(S.art||[]).find(x=>x.id===artOpenId), fs=[...(input.files||[])].slice(0,8); if(!a||!fs.length||!benchAssets) return; toast('Uploading…'); let ok=0; for (const f of fs){ try { a.imgs.push(await artUpload(f)); ok++; } catch(e){} } commit({skipXp:true}); renderArtOne(); toast(ok?`Added ${ok}`:'Upload failed. Try again.'); }
function artRemove(){ const a=(S.art||[]).find(x=>x.id===artOpenId); if(!a) return; if(!artDel){ artDel=true; renderArtOne(); return; } S.art=S.art.filter(x=>x.id!==a.id); if (benchAssets) for (const i of a.imgs) Promise.resolve().then(()=>benchAssets.delete(i)).catch(()=>{}); closeArt(); commit(); toast('Removed from the wall'); }
function renderArtOne(){
  const a=(S.art||[]).find(x=>x.id===artOpenId); if(!a){ closeArt(); return; }
  let m=document.getElementById('ar'); if(!m){ m=document.createElement('div'); m.id='ar'; document.body.appendChild(m); }
  m.className='modal'; m.innerHTML=`<div class="card ci-card"><div class="row between" style="margin-bottom:10px"><span class="tag" style="color:var(--accent2)">🎨 Art · ${nice(a.d)}</span><button class="x" onclick="closeArt()" aria-label="Close">✕</button></div>
    <div class="stack" style="gap:10px;grid-template-columns:minmax(0,1fr)">${a.imgs.map((i,n)=>`<figure style="margin:0"><img src="${BLOBURL}${i}" alt="${esc(a.title||'art')}" style="width:100%;border-radius:14px;display:block;background:var(--card2)">${a.imgs.length>1?`<figcaption class="sub" style="margin-top:4px">${n===0?'Start':n===a.imgs.length-1?'Final':'Step '+(n+1)}</figcaption>`:''}</figure>`).join('')}</div>
    <input class="inp" style="width:100%;box-sizing:border-box;margin-top:12px;font-weight:700" placeholder="untitled" value="${esc(a.title||'')}" onchange="artSet('title',this.value)">
    <input class="inp" style="width:100%;box-sizing:border-box;margin-top:8px" placeholder="note" value="${esc(a.note||'')}" onchange="artSet('note',this.value)">
    ${artProtoSel(a.proto||'',"artSet('proto',this.value);toast(this.value?'Linked to Datum':'Unlinked')")}
    <div class="row between" style="margin-top:14px;gap:8px">${benchAssets?`<label class="btn ghost sm" style="cursor:pointer">＋ Add a process shot<input type="file" accept="image/*" multiple hidden onchange="artMore(this)"></label>`:'<span></span>'}<button class="btn ghost sm" style="${artDel?'color:var(--bad)':''}" onclick="artRemove()">${artDel?'Tap again to delete':'Delete'}</button></div></div>`;
}
function artProtoSel(cur, onch){ const ps=ensureDatum().prototypes; return `<select class="inp" style="width:100%;box-sizing:border-box;margin-top:8px" onchange="${onch}" aria-label="Datum design link"><option value="">Not a Datum design</option><option value="datum" ${cur==='datum'?'selected':''}>◆ Datum design · no piece yet</option>${ps.map(p=>`<option value="${p.id}" ${cur===p.id?'selected':''}>◆ ${p.id} · ${esc(p.name)}</option>`).join('')}</select>`; }
function artFor(pid){ return (S.art||[]).filter(a=>a.proto===pid).sort((a,b)=>a.d<b.d?-1:1); }
function artThumbs(list){ return `<div class="strip">${list.map(a=>`<img src="${BLOBURL}${a.imgs[a.imgs.length-1]}" alt="${esc(a.title||'sketch')}" title="${esc(a.title||'')} · ${nice(a.d)}" style="cursor:pointer" data-hold="art:${a.id}" onclick="openArt('${a.id}')">`).join('')}</div>`; }
// b306: a piece's design — change or clear its library design any time, attach / detach sketches from the art wall.
// Sketches not on a piece show only in the attach picker (they used to repeat on every piece card).
function artDatumBlock(p){ const D=ensureDatum(), mine=artFor(p.id);
  return `<div class="tag" style="margin:12px 0 6px">Design</div>
    <select class="inp" style="width:100%" onchange="pSetDesign('${p.id}',this.value)" aria-label="Design for ${p.id}">${D.designs.map(d=>`<option value="${d.id}" ${p.design===d.id?'selected':''}>${d.id} · ${esc(d.name)}</option>`).join('')}<option value="" ${p.design?'':'selected'}>no design</option></select>
    ${mine.length?`<div class="strip ds-strip">${mine.map(a=>`<span class="ds-th" data-hold="art:${a.id}"><img src="${BLOBURL}${a.imgs[a.imgs.length-1]}" alt="${esc(a.title||'sketch')}" onclick="openArt('${a.id}')"><button onclick="artDetach('${a.id}')" aria-label="Take this sketch off ${p.id}">✕</button></span>`).join('')}</div>`:''}
    <button class="btn ghost sm" style="margin-top:8px" onclick="artPickFor('${p.id}')">＋ Attach sketch</button>`; }
function pSetDesign(pid, v){ const D=ensureDatum(), p=D.prototypes.find(x=>x.id===pid); if (!p) return; p.design=v; const d=D.designs.find(x=>x.id===v); if (d && d.collection) p.collection=d.collection; commit({skipXp:true}); toast(v?`${pid} → ${v}`:`${pid} has no design`); }
function artDetach(aid){ const a=(S.art||[]).find(x=>x.id===aid); if (!a) return; const was=a.proto; a.proto='datum'; commit({skipXp:true}); toast(`Off ${was} — attach it again any time`); }
function artAttach(aid, pid){ const a=(S.art||[]).find(x=>x.id===aid); if (!a) return; a.proto=pid; gSheetClose(); commit({skipXp:true}); toast(`Sketch attached to ${pid}`); }
function artPickFor(pid){ const A=(S.art||[]).filter(a=>a.proto!==pid && (a.imgs||[]).length).sort((a,b)=>a.d<b.d?1:-1), free=A.filter(a=>a.proto==='datum'), other=A.filter(a=>a.proto&&a.proto!=='datum'), rest=A.filter(a=>!a.proto);
  const grid=(L,lab)=>L.length?`<div class="tag" style="margin:12px 0 6px">${lab} · ${L.length}</div><div class="ds-pick">${L.map(a=>`<button onclick="artAttach('${a.id}','${pid}')" aria-label="Attach ${esc(a.title||'sketch')}"><img src="${BLOBURL}${a.imgs[a.imgs.length-1]}" alt="" loading="lazy">${a.proto&&a.proto!=='datum'?`<i>${esc(a.proto)}</i>`:''}</button>`).join('')}</div>`:'';
  gSheet(`<span class="tag">Attach a sketch to ${esc(pid)}</span><button class="btn" style="width:100%;justify-content:center;margin-top:10px" onclick="gSheetClose();openArtAdd('${pid}')">＋ New sketch</button>${A.length?grid(free,'Not on a piece yet')+grid(other,'On another piece (moves here)')+grid(rest,'Other art'):`<div class="help note" style="margin-top:8px">No sketches yet. Add one in Content → Art.</div>`}`); }
function artStats(){ const A=S.art||[], wk=A.filter(a=>isoWeek(a.d)===THIS_WEEK).length, last=A.map(a=>a.d).sort().pop()||''; return {n:A.length, wk, last, gap:last?daysBetween(last,TODAY):null, today:A.filter(a=>a.d===TODAY).length}; }
function vArt(){
  const A=(S.art||[]).slice().sort((a,b)=>a.d<b.d?1:a.d>b.d?-1:0), st=artStats(), list=A.filter(a=>artFilter!=='datum'||!!a.proto), nDatum=A.filter(a=>a.proto).length;
  return `<div class="card sec"><div class="hdr"><h2>Art wall</h2><span class="sub">${st.n} piece${st.n===1?'':'s'}${st.wk?` · ${st.wk} this week`:''}</span></div>
    <button class="btn" style="width:100%;justify-content:center" onclick="openArtAdd()">＋ Add art</button>
    <div class="help" style="margin-top:8px">Each piece ticks 🎸 Guitar / art for the day and adds ${ART_XP} XP. Stills only, private to you.</div>
    <button class="nextup" style="margin-top:10px;background:var(--card2)" onclick="lrTab='draw';go('learn')"><span class="nu-ic">📚</span><span class="nu-t"><b>Learn to draw</b><small>${(()=>{ const L=S.drawLearn||{}, c=DRAW_PATH.find(x=>!L[x.k]); return c?`Next: ${c.n}`:'All nine stages done'; })()}</small></span><span class="nu-go">›</span></button></div>
  ${A.length?`${nDatum?`<div class="tchips" style="margin:0 -2px 12px">${[['all','All',A.length],['datum','◆ Datum',nDatum]].map(([k,l,n])=>`<button class="${artFilter===k?'on':''}" onclick="artFilter='${k}';render()">${l} <span class="num">${n}</span></button>`).join('')}</div>`:''}
  <div class="artgrid sec">${list.map(a=>`<button data-hold="art:${a.id}" onclick="openViewer('${a.id}')" aria-label="${esc(a.title||'Untitled')}"><img src="${BLOBURL}${a.imgs[a.imgs.length-1]}" alt="" loading="lazy">${a.imgs.length>1?`<i>${a.imgs.length}</i>`:''}<span><b>${esc(a.title||'Untitled')}</b><small>${nice(a.d)}${a.proto?` · ◆ ${a.proto==='datum'?'Datum':a.proto}`:''}</small></span></button>`).join('')||'<div class="empty" style="grid-column:1/-1">🍃 Nothing here</div>'}</div>`
  :`<div class="card sec"><div class="empty">🖼️ Blank canvas</div></div>`}${A.length?`<div class="help keep" style="text-align:center;margin:-4px 0 12px">Press and hold a picture to delete it</div>`:''}${picTrashFold('art')}`;
}
/* ---------- guitar: practice timer, session log, song list ---------- */
const GTR_ST=['learning','can play it','clean'], GTR_CLEAN_XP=30;
let crMode='art', gtrIv=null;
const gtr = () => { const G=(S.gtr ||= {}); G.log ||= []; G.songs ||= []; return G; };
const gtrSessXp = m => Math.round(Math.min(60,Math.max(0,+m||0))/3);
function gtrXP(){ const G=S.gtr; if(!G) return 0; return (G.log||[]).reduce((a,l)=>a+gtrSessXp(l.mins),0) + (G.songs||[]).filter(x=>x.status===2).length*GTR_CLEAN_XP; }
const gtrClock = () => { const G=S.gtr, t=G?.session ? Math.max(0,Math.floor((Date.now()-G.session.start)/1000)) : 0; return `${Math.floor(t/60)}:${String(t%60).padStart(2,'0')}`; };
function gtrTick(){ const els=document.querySelectorAll('.gtrTimer'); if(!els.length || !S.gtr?.session){ clearInterval(gtrIv); gtrIv=null; return; } const c=gtrClock(); els.forEach(el=>el.textContent=c); }
function gtrStart(){ gtr().session={start:Date.now()}; commit({skipXp:true}); toast('Timer on. go play.'); }
function gtrCancel(){ gtr().session=null; commit({skipXp:true}); }
function gtrLog(mins, t, song){ const G=gtr(); mins=Math.round(+mins||0); if (mins<1){ toast('Under a minute doesn’t count. be so fr.'); return false; } G.log.push({id:uid(), d:TODAY, mins:Math.min(mins,600), t:(t||'').trim().slice(0,120), song:song||''}); const d=ensureDay(TODAY); if (S.habits.some(h=>h.id==='guitar')) d.habits.guitar=true; return true; }
function gtrStop(){ const G=gtr(); if(!G.session) return; const mins=Math.round((Date.now()-G.session.start)/60000); if (!gtrLog(mins, document.getElementById('gtrNote')?.value, document.getElementById('gtrSong')?.value)) return; G.session=null; commit(); toast(`🎸 ${mins} min logged`); }
function gtrManual(e){ e.preventDefault(); if (!gtrLog(document.getElementById('gtrM').value, document.getElementById('gtrMN').value, document.getElementById('gtrMS')?.value)) return false; commit(); toast('🎸 Session logged'); return false; }
function gtrDelLog(id){ const G=gtr(); G.log=G.log.filter(l=>l.id!==id); commit({skipXp:true}); }
function gtrAddSong(e){ e.preventDefault(); const el=document.getElementById('gtrNew'), name=el.value.trim(); if(!name) return false; const G=gtr(); if (G.songs.some(x=>x.name.toLowerCase()===name.toLowerCase())){ toast('Already on the list'); return false; } G.songs.push({id:uid(), name:name.slice(0,80), status:0, added:TODAY}); commit({skipXp:true}); return false; }
function gtrSongSet(id,v){ const x=gtr().songs.find(x=>x.id===id); if(!x||x.status===v) return; const was=x.status; x.status=v; if (v===2){ x.cleanOn=TODAY; } else delete x.cleanOn; commit(); if (v===2 && was!==2){ confetti(); toast(`🎸 “${x.name}” is clean. +${GTR_CLEAN_XP} XP`); } }
function gtrDelSong(id){ const G=gtr(); G.songs=G.songs.filter(x=>x.id!==id); commit({skipXp:true}); }
function gtrStats(){ const L=S.gtr?.log||[], last=L.map(l=>l.d).sort().pop()||''; return {n:L.length, total:L.reduce((a,l)=>a+l.mins,0), wk:L.filter(l=>isoWeek(l.d)===THIS_WEEK).reduce((a,l)=>a+l.mins,0), today:L.filter(l=>l.d===TODAY).reduce((a,l)=>a+l.mins,0), last, gap:last?daysBetween(last,TODAY):null}; }
function vGuitar(){
  const G=gtr(), st=gtrStats(), hrs=m=>m>=60?(Math.round(m/6)/10)+'h':m+'m', on=!!G.session;
  if (on && !gtrIv) gtrIv=setInterval(gtrTick,1000);
  const songOpts=(id,sel)=>G.songs.length?`<select class="inp" id="${id}" style="width:100%;box-sizing:border-box"><option value="">no song / just noodling</option>${G.songs.map(x=>`<option value="${x.id}">${esc(x.name)}</option>`).join('')}</select>`:'';
  const sName=id=>G.songs.find(x=>x.id===id)?.name||'';
  const tile=(v,l)=>`<div class="stat"><b class="num">${v}</b><small>${l}</small></div>`;
  const recent=G.log.slice().reverse().slice(0,8);
  return `<div class="card sec"><div class="hdr"><h2>Practice</h2><span class="sub">${st.n} session${st.n===1?'':'s'}</span></div>
    <div class="home3" style="margin-bottom:12px">${tile(hrs(st.wk),'this week')}${tile(hrs(st.total),'all time')}${tile(G.songs.filter(x=>x.status===2).length+`<span>/${G.songs.length}</span>`,'songs clean')}</div>
    ${on?`<div style="text-align:center;padding:6px 0 12px"><div class="gtrTimer num" style="font-size:44px;font-weight:800;letter-spacing:-.02em">${gtrClock()}</div><div class="sub">timer running</div></div>
      <div class="stack" style="gap:8px;grid-template-columns:minmax(0,1fr)"><input class="inp" id="gtrNote" style="width:100%;box-sizing:border-box" placeholder="what did you work on? (riff, chords, a solo)">${songOpts('gtrSong')}</div>
      <div class="row" style="gap:8px;margin-top:10px;flex-wrap:nowrap"><button class="btn good" style="flex:1;justify-content:center" onclick="gtrStop()">Stop & log</button><button class="btn ghost" onclick="gtrCancel()">Discard</button></div>`
    :`<button class="btn" style="width:100%;justify-content:center" onclick="gtrStart()">🎸 Start practice</button>
      <details style="margin-top:12px"><summary>Log a session without the timer</summary><form onsubmit="return gtrManual(event)" class="stack" style="gap:8px;margin-top:8px;grid-template-columns:minmax(0,1fr)"><div class="row" style="gap:8px;flex-wrap:nowrap"><input class="inp" id="gtrM" type="number" inputmode="numeric" min="1" max="600" placeholder="min" required style="width:84px;flex:none"><input class="inp" id="gtrMN" placeholder="what you worked on" style="flex:1;min-width:0"></div>${songOpts('gtrMS')}<button class="btn sm" style="justify-content:center">Add session</button></form></details>`}
    <div class="help keep" style="margin-top:10px">A session ticks 🎸 Guitar / art for the day. XP is 1 per 3 minutes, up to 20 a session.</div></div>
  ${riffCard()}
  <div class="card sec"><div class="hdr"><h2>Songs</h2><span class="sub">${G.songs.length?`${G.songs.filter(x=>x.status===0).length} learning`:'add what you’re learning'}</span></div>
    <div class="stack" style="gap:8px;grid-template-columns:minmax(0,1fr)">${G.songs.map(x=>`<div data-hold="song:${x.id}" style="padding:10px 12px;border-radius:var(--r2);background:var(--card2)"><div class="row between" style="flex-wrap:nowrap;gap:8px"><b style="min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap">${esc(x.name)}</b><button class="x" onclick="gtrDelSong('${x.id}')" aria-label="Remove ${esc(x.name)}">✕</button></div><div class="seg" style="display:flex;width:100%;margin-top:8px">${GTR_ST.map((l,i)=>`<button class="${x.status===i?'on':''}" style="flex:1;min-width:0;padding:7px 2px;font-size:12px" onclick="gtrSongSet('${x.id}',${i})">${l}</button>`).join('')}</div><div class="sub" style="margin-top:6px">${x.status===2?`clean since ${nice(x.cleanOn||x.added)}`:`added ${nice(x.added)}`} · ${hrs(G.log.filter(l=>l.song===x.id).reduce((a,l)=>a+l.mins,0))} practiced</div></div>`).join('')}</div>
    <form class="inline" style="margin-top:${G.songs.length?10:0}px" onsubmit="return gtrAddSong(event)"><input class="inp" id="gtrNew" placeholder="song, riff or piece" required><button class="btn sm">Add</button></form>
    <div class="help" style="margin-top:8px">Marking a song clean is worth ${GTR_CLEAN_XP} XP.</div></div>
  ${recent.length?`<div class="card sec"><div class="hdr"><h2>Recent sessions</h2></div><div class="stack" style="gap:6px;grid-template-columns:minmax(0,1fr)">${recent.map(l=>`<div class="row between" data-hold="gtrlog:${l.id}" style="gap:8px;flex-wrap:nowrap;font-size:13px"><span style="min-width:0"><b class="num">${l.mins}m</b> · ${nice(l.d)}${l.song&&sName(l.song)?` · ${esc(sName(l.song))}`:''}${l.t?`<div class="sub">${esc(l.t)}</div>`:''}</span><button class="x" onclick="gtrDelLog('${l.id}')" aria-label="Delete session">✕</button></div>`).join('')}</div></div>`:''}`;
}
function vCreate(){ if (crMode==='learn'){ crMode='art'; lrTab='draw'; setTimeout(()=>go('learn'),0); } return `<div class="seg sec" style="display:flex;width:100%">${[['art','🎨 Art'],['guitar','🎸 Guitar']].map(([k,l])=>`<button class="${crMode===k?'on':''}" style="flex:1" onclick="crMode='${k}';render()">${l}</button>`).join('')}</div>` + (crMode==='guitar' ? vGuitar() : crMode==='learn' ? vLearn() : vArt()); }
/* ---------- datum logo (Tega's own mark), used as a mask so it takes the text colour ---------- */
