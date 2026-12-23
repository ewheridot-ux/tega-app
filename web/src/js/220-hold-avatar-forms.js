/* ===================== Press-and-hold · b143 ===================== */
function hidStore(k){ if (k==='cst') return (cstCRM().hidden ||= {}); const H=(S.hid ||= {}); return (H[k] ||= {}); }
function dlFind(id){ if (id.startsWith('kr-')){ const kid=id.slice(3); for (const [q,Q] of Object.entries(S.quarters||{})) for (const o of Q.objectives) for (const k of o.krs) if (k.id===kid) return {kind:'kr', k, q, text:k.text.replace(/\s*\([^)]*\)\s*$/,'')}; return null; }
  const x=(S.dl||[]).find(x=>x.id===id); return x?{kind:'own', x, text:x.text}:null; }
function holdInfo(kind,id){
  if (kind==='dl'){ const f=dlFind(id); if(!f) return null; return {title:f.text, acts:[
      ['✓ Done', `holdDlDone('${id}')`],
      ['🙈 Hide this reminder', `holdHide('dl','${id}')`],
      ...(f.kind==='own'?[['🗑 Delete', `holdDlDel('${id}')`,'danger']]:[]) ],
      note: f.kind==='kr'?'This comes from a key result — hiding keeps the key result, just stops the reminder.':''}; }
  if (kind==='cst'){ const c=vetAll().find(c=>c.id===id); if(!c) return null; return {title:c.n, acts:[['🙈 Hide this caster', `holdHide('cst','${id}')`, c.own?'':'danger'], ...(c.own?[['🗑 Delete', `holdCstDel('${id}')`,'danger']]:[])], note:'Hidden casters stay in “Hidden” at the bottom — tap to bring one back.'}; }
  if (kind==='pc'){ const p=ensureDatum().prototypes.find(x=>x.id===id); if(!p) return null; return {title:`${p.id} · ${p.name}`, acts:[['🗑 Delete piece', `pcDel('${id}')`,'danger']]}; }
  const pic=picInfo(kind,id); if (pic) return pic;
  if (kind==='sage'){ const q=sageNow(); if(!q) return null; const k=sageKey(q).replace(/'/g,"\\'"), saved=(S.sageSaved||[]).includes(sageKey(q));
    return {title:'— '+q[1], acts:[[saved?'★ Saved':'★ Save this quote', saved?`sageUnsave('${k}')`:`sageSave('${k}')`], ['✕ Don’t show it again', `sageHide('${k}')`,'danger']]}; }
  const H=HOLDK[kind]; if (H){ const [L,i]=H.at(id); const x=L&&i>=0?L[i]:null; if (x==null) return null;
    return {title:H.name(x), acts:[...(H.acts?H.acts(x,id):[]), ...(H.keep?[]:[['🗑 Delete', `holdGo('${kind}','${String(id).replace(/'/g,"\\'")}')`,'danger']])], note:H.keep?'':'Undo right after, or restore it in Settings → Recently deleted.'}; }
  return null; }
/* b308: press and hold almost any row → a short menu. Each kind says where its list lives; Delete is always soft (Undo + Settings → Recently deleted). */
const hIx=(L,id,k='id')=>[L||[], (L||[]).findIndex(x=>String(x[k])===String(id))];
const HOLDK={
  t3:{ keep:1, at:i=>{ const d=ensureDay(curDay); return [d.top3, (d.top3[+i]&&(d.top3[+i].text||'').trim())?+i:-1]; }, name:x=>x.text,
    acts:(x,i)=>[[x.done?'↺ Not done':'✓ Done', `toggleTop3(${i})`], ['➡ Move to tomorrow', `t3Tomorrow(${i})`], ['✕ Clear it', `t3Wipe(${i})`,'danger']] },
  win:{ at:id=>hIx(S.wins,id), list:()=>(S.wins ||= []), name:x=>'★ '+x.text },
  idea:{ at:id=>hIx(S.ideas,id), list:()=>(S.ideas ||= []), name:x=>x.text, acts:(x,id)=>[['Next stage ›', `ideaMove('${id}',1)`], ['‹ Back a stage', `ideaMove('${id}',-1)`]] },
  gtrlog:{ at:id=>hIx(gtr().log,id), list:()=>gtr().log, name:x=>`🎸 ${x.mins} min · ${nice(x.d)}` },
  song:{ at:id=>hIx(gtr().songs,id), list:()=>gtr().songs, name:x=>'🎵 '+x.name, acts:(x,id)=>GTR_ST.map((l,i)=>[(x.status===i?'● ':'')+l, `gtrSongSet('${id}',${i})`]) },
  riff:{ at:id=>hIx(gtr().riffs,id), list:()=>(gtr().riffs ||= []), name:x=>`Riff · ${nice(x.d)}` },
  hz:{ at:id=>{ const [k,i]=id.split('|'); return hIx(ensureHustle()[k],i); }, list:id=>ensureHustle()[id.split('|')[0]], name:x=>x.note||x.t||x.name||nice(x.d) },
  buy:{ at:id=>hIx(ensureDatum().expenses,id), list:()=>ensureDatum().expenses, name:x=>`${x.name} · ${money0(+x.actual||0)}` },
  contact:{ at:id=>hIx(ensureDatum().contacts,id), list:()=>ensureDatum().contacts, name:x=>x.name },
  dlearn:{ at:id=>hIx(ensureDatum().learning,id), list:()=>ensureDatum().learning, name:x=>x.skill },
  quest:{ at:id=>hIx(S.quests,id), list:()=>(S.quests ||= []), name:x=>x.text },
  dream:{ at:i=>{ const L=R_().dream; return [L, +i<L.length?+i:-1]; }, list:()=>R_().dream, name:x=>x },
  lesson:{ at:id=>{ const [sid,lid]=id.split('|'); return hIx(lrSub(sid).lessons,lid); }, list:id=>(lrSub(id.split('|')[0]).lessons ||= []), name:x=>x.t, acts:(x,id)=>{ const [sid,lid]=id.split('|'); return [['✓ Done', `lrDone('${sid}','${lid}')`]]; } },
  vault:{ at:id=>hIx(V_(),id), list:()=>V_(), name:x=>`${VCAT[x.cat]?.[0]||'🎬'} ${VCAT[x.cat]?.[1]||'Tape'} · ${nice(x.d)}`, acts:(x,id)=>[['Send to your agent', `vSend('${id}')`]] },
  wish:{ at:id=>hIx(wishL(),id), list:()=>wishL(), name:x=>`${wishRar(x.price)[2]} ${x.name} · ${money0(+x.price||0)}`,
    acts:(x,id)=>x.claimed?[]:[[x.target?'★ Target':'★ Make it the target', `wishTarget('${id}')`], ['＋ Stash money', `wishStash('${id}')`], [x.need?'Mark as a want':'Mark as a need', `(()=>{const w=wishL().find(z=>z.id==='${id}');if(w){w.need=!w.need;commit({skipXp:true});}})()`]] },
  person:{ at:id=>{ const L=(S.circle ||= {ev:[],people:[]}).people ||= []; return [L, L.findIndex(p=>p.name===id)]; }, list:()=>((S.circle ||= {ev:[],people:[]}).people ||= []), name:x=>x.name,
    acts:(x,id)=>[['🎂 '+(x.bday?'Change birthday':'Add birthday'), `socBday(${JSON.stringify(id)})`], ['✓ Saw them today', `socSawToday([${JSON.stringify(id)}]);commit()`]] },
  socev:{ keep:1, at:id=>{ const L=socAll(); return [L, L.findIndex(e=>e.id===id)]; }, name:x=>x.name, acts:(x,id)=>[['🗑 Delete', `socHide(${JSON.stringify(id)})`,'danger']] },   // hidden, not removed: email/calendar would bring it back
  lrsub:{ at:id=>hIx(lrSubs(),id), list:()=>lrSubs(), name:x=>`${x.icon||'✦'} ${x.name}`, acts:(x,id)=>[[x.archived?'↺ Bring it back':'📦 Archive (keep its log)', `lrArchive('${id}')`]] },
  gsess:{ keep:1, at:id=>hIx(G_().sessions,id), name:x=>`${x.name} · ${nice(x.d)}`, acts:(x,id)=>[['Open', `gLogOpen='${id}';render()`], ['🗑 Delete', `gDelSession('${id}')`,'danger']] },
  txn:{ at:id=>hIx(S.money.budget.txns,id), list:()=>S.money.budget.txns, name:x=>`${x.desc} · ${x.amt<0?'−':'+'}$${Math.abs(x.amt).toFixed(2)}`,
    acts:(x,id)=>[['Change category', `txOpen='${id}';txPaint()`], txDead(x)?['↺ Count it again', `setTxnCat('${id}','${x.amt>0?'income':'other'}')`]:['⇄ Transfer — don’t count it', `setTxnCat('${id}','transfer')`]] },
};
function holdGo(k,id){ const H=HOLDK[k]; if (!H) return; const [L,i]=H.at(id); if (!L||i<0) return; const x=L.splice(i,1)[0];
  if (k==='txn'){ S.money.budget.deductibles=(S.money.budget.deductibles||[]).filter(d=>d.txn!==id); txnForget(x); }
  if (k==='lrsub' && lrTab===id) lrTab=(lrSubs().find(z=>!z.archived)||{}).id||'news';
  (S.holdTrash ||= []).push({k, id, x, i, at:TODAY}); commit({skipXp:true}); toastAct('🗑 Deleted', 'Undo', ()=>holdBack(k,id)); }
function holdBack(k,id){ const T=S.holdTrash||[]; let j=-1; for (let n=T.length-1;n>=0;n--) if (T[n].k===k&&String(T[n].id)===String(id)){ j=n; break; } if (j<0) return;
  const e=T[j], H=HOLDK[k]; if (!H) return; const L=H.list(String(id)); if (!L) return; L.splice(Math.min(e.i,L.length),0,e.x); T.splice(j,1);
  if (k==='txn'){ txnUnforget(e.x); if (e.x.cat==='deduct') try { addDeductible(e.x); } catch(_){} }
  commit({skipXp:true}); toast('↩︎ Back'); }
function t3Tomorrow(i){ const d=ensureDay(curDay), t=d.top3[i]; if (!t||!(t.text||'').trim()) return; const n=ensureDay(addDays(curDay,1)), j=n.top3.findIndex(x=>!(x.text||'').trim());
  if (j<0){ toast('Tomorrow’s Top 3 is full'); return; } n.top3[j]={...n.top3[j], text:t.text, track:t.track, done:false}; d.top3[i]={...t, text:'', done:false}; commit({skipXp:true}); toast('➡ Moved to tomorrow'); }
function t3Wipe(i){ const d=ensureDay(curDay), t=d.top3[i]; if (!t) return; const was={...t}; if (t.done) toggleTop3(i); d.top3[i]={...d.top3[i], text:'', done:false}; commit({skipXp:true}); toastAct('Cleared', 'Undo', ()=>{ d.top3[i]={...was, done:false}; commit({skipXp:true}); }); }
function holdTrashCard(){ const T=(S.holdTrash||[]).filter(e=>HOLDK[e.k]); if (!T.length) return '';
  const nm=e=>{ try { return HOLDK[e.k].name(e.x); } catch(_){ return e.k; } };
  return `<div class="card sec" style="padding:4px 18px">${infold('holdtr','Recently deleted',`${T.length}`,`<div class="stack" style="gap:6px">${T.slice().reverse().slice(0,40).map(e=>`<div class="row between hid-r"><span>${esc(String(nm(e)))} <span class="sub">· ${nice(e.at)}</span></span><button class="btn ghost sm" onclick="holdBack('${e.k}','${String(e.id).replace(/'/g,"\\'")}')">Restore</button></div>`).join('')}</div>`)}</div>`; }
/* b308: press and hold any picture in Art or Datum → delete. Nothing is wiped: it goes to “Recently deleted”, Undo for 5 s, restore any time. */
function picInfo(kind,id){ const D=ensureDatum(), note='Undo right after, or bring it back from “Recently deleted”.';
  if (kind==='art'){ const a=(S.art||[]).find(x=>x.id===id); if(!a) return null; return {title:a.title||'Untitled', acts:[['Open', `openArt('${id}')`], ...(a.proto&&a.proto!=='datum'?[['↩︎ Take off '+a.proto, `artDetach('${id}')`]]:[]), ['🗑 Delete picture', `picDel('art','${id}')`,'danger']], note}; }
  if (kind==='dph'){ const f=phFind(id); if(!f) return null; return {title:`${f.p.id} · ${f.p.name} · ${nice(f.l.d)}`, acts:[['Open', `openPhotoP('${f.p.id}','${id}')`], ['🗑 Delete photo', `picDel('dph','${id}')`,'danger']], note}; }
  if (kind==='mood'){ const x=(D.mood||[]).find(x=>x.id===id); if(!x) return null; return {title:'Moodboard pin', acts:[['Open', `openMood('${id}')`], ['🗑 Delete pin', `picDel('mood','${id}')`,'danger']], note}; }
  if (kind==='pbref'){ const [pid,rid]=id.split('|'), p=D.prototypes.find(q=>q.id===pid); if(!p||!(p.refs||[]).some(r=>r.id===rid)) return null; return {title:`Reference · ${pid}`, acts:[['🗑 Take off this board', `picDel('pbref','${id}')`,'danger']], note:'The picture stays on your moodboard if it’s pinned there.'}; }
  return null; }
function picRedraw(){ if (pbId) pbRender(); if (moodOpenId && !(ensureDatum().mood||[]).some(x=>x.id===moodOpenId)) closeMood(); if (artOpenId && !(S.art||[]).some(x=>x.id===artOpenId)) closeArt(); }
function picDel(kind,id){ const D=ensureDatum(); let lab='Deleted';
  if (kind==='art'){ const a=(S.art||[]).find(x=>x.id===id); if(!a) return; (S.artTrash ||= []).push({...a, deletedAt:TODAY}); S.art=S.art.filter(x=>x.id!==id); lab='🗑 Picture deleted'; }
  else if (kind==='dph'){ const f=phFind(id); if(!f) return; (D.photoTrash ||= []).push({pid:f.p.id, e:phTake(f), at:TODAY}); lab='🗑 Photo deleted'; }
  else if (kind==='mood'){ const x=(D.mood||[]).find(x=>x.id===id); if(!x) return; (D.moodTrash ||= []).push({...x, deletedAt:TODAY}); D.mood=D.mood.filter(m=>m.id!==id); lab='🗑 Pin deleted'; }
  else if (kind==='pbref'){ const [pid,rid]=id.split('|'), p=D.prototypes.find(q=>q.id===pid), i=(p?.refs||[]).findIndex(r=>r.id===rid); if (i<0) return; (D.refsTrash ||= []).push({...p.refs[i], piece:pid, deletedAt:TODAY}); p.refs.splice(i,1); if (pbId===pid) pbR=Math.max(0,Math.min(pbR,p.refs.length-1)); lab='Off the board'; }
  else return;
  commit({skipXp:true}); picRedraw(); toastAct(lab, 'Undo', ()=>picUndo(kind,id)); }
function picUndo(kind,id){ const D=ensureDatum(), take=(L,f)=>{ const k=(L||[]).findIndex(f); return k<0?null:L.splice(k,1)[0]; };
  if (kind==='art'){ const x=take(S.artTrash, a=>a.id===id); if(!x) return; const {deletedAt,...a}=x; (S.art ||= []).push(a); }
  else if (kind==='dph'){ phUndo(id); picRedraw(); return; }
  else if (kind==='mood'){ const x=take(D.moodTrash, m=>m.id===id); if(!x) return; const {deletedAt,...m}=x; (D.mood ||= []).push(m); D.mood.sort((a,b)=>(a.d||'').localeCompare(b.d||'')); }
  else if (kind==='pbref'){ const [pid,rid]=id.split('|'), x=take(D.refsTrash, r=>r.id===rid&&r.piece===pid), p=D.prototypes.find(q=>q.id===pid); if(!x) return; if (!p){ D.refsTrash.push(x); return; } const {deletedAt,piece,...r}=x; (p.refs ||= []).push(r); }
  else return;
  commit({skipXp:true}); picRedraw(); toast('↩︎ Back'); }
// one fold per tab listing what was deleted, newest first; tap Restore to put it back
function picTrashFold(where){ const D=ensureDatum(), rows=[];
  if (where==='art') for (const a of (S.artTrash||[])) if (a.imgs?.length) rows.push([a.imgs[a.imgs.length-1], a.title||'Untitled', a.deletedAt, `picUndo('art','${a.id}')`]);
  if (where==='datum'){ for (const x of (D.photoTrash||[])) if (x.e?.photo) rows.push([x.e.photo, `${x.pid} photo`, x.at, `picUndo('dph','${x.e.photo}')`]);
    for (const x of (D.moodTrash||[])) if (x.img) rows.push([x.img, 'Moodboard pin', x.deletedAt, `picUndo('mood','${x.id}')`]);
    for (const x of (D.refsTrash||[])) if (x.img && x.id) rows.push([x.img, `${x.piece} reference`, x.deletedAt, `picUndo('pbref','${x.piece}|${x.id}')`]); }
  if (!rows.length) return '';
  rows.sort((a,b)=>(b[2]||'').localeCompare(a[2]||''));
  return `<div class="card sec" style="padding:4px 18px">${infold('pictr'+where,'Recently deleted',`${rows.length}`,`<div class="stack" style="gap:6px">${rows.map(([img,t,d,a])=>`<div class="row between hid-r"><span class="row" style="gap:10px;flex-wrap:nowrap;min-width:0"><img class="pictr-th" src="${BLOBURL}${img}" alt="" loading="lazy"><span>${esc(t)}${d?` <span class="sub">· ${nice(d)}</span>`:''}</span></span><button class="btn ghost sm" onclick="${a}">Restore</button></div>`).join('')}</div>`)}</div>`; }
/* b315: press and hold anything deletable → it lights up with a red ✕ in its corner (one tap deletes, Undo as always);
   “⋯” in the other corner opens the full menu when there are other actions. Tap anywhere else or scroll to cancel. */
function holdBadgeOff(){ document.querySelectorAll('.hold-x').forEach(b=>b.remove()); document.querySelectorAll('.hold-on,.sel-on').forEach(e=>e.classList.remove('hold-on','sel-on')); selEnd(); }
/* b316: mass delete — while something is held, a bar shows “Delete N”; tap other items to add them. One Undo brings them all back.
   Only kinds that can be undone take part (pictures and every row kind in HOLDK). */
let _sel=null;
const selUndo=(k,id)=>HOLDK[k]?()=>holdBack(k,id):(['art','dph','mood','pbref'].includes(k)?()=>picUndo(k,id):null);
function selDo(k,id){ if (HOLDK[k] && !HOLDK[k].keep) return holdGo(k,id); if (['art','dph','mood','pbref'].includes(k)) return picDel(k,id); }
const selOk = k => !!selUndo(k,'x') && !(HOLDK[k]&&HOLDK[k].keep);
function selStart(spec, el){ const k=spec.split(':')[0]; if (!selOk(k)) return; _sel={specs:new Set([spec])}; selBar(); }
function selEnd(){ _sel=null; document.getElementById('selbar')?.remove(); document.querySelectorAll('.sel-on').forEach(e=>e.classList.remove('sel-on')); }
function selBar(){ let b=document.getElementById('selbar'); if (!_sel){ b&&b.remove(); return; } if (!b){ b=document.createElement('div'); b.id='selbar'; b.className='selbar'; document.body.appendChild(b); }
  const n=_sel.specs.size, more=n===1&&_sel.more; b.innerHTML=`<span>${n>1?`${n} selected`:'Tap more to select'}</span>${more?`<button class="selb" onclick="event.stopPropagation();const s=_sel.more;holdBadgeOff();holdSheet(s)" aria-label="More actions">⋯</button>`:''}<button class="selb" onclick="event.stopPropagation();holdBadgeOff()">Cancel</button><button class="selb sel-del" onclick="event.stopPropagation();selDelete()">Delete${n>1?' '+n:''}</button>`; }
function selToggle(el){ const spec=el.dataset.hold, k=spec.split(':')[0]; if (!selUndo(k,'x') || (HOLDK[k]&&HOLDK[k].keep)) return false;
  if (_sel.specs.has(spec)){ _sel.specs.delete(spec); el.classList.remove('sel-on','hold-on'); } else { _sel.specs.add(spec); el.classList.add('sel-on'); } _sel.more=null;
  document.querySelectorAll('.hold-x').forEach(b=>b.remove()); if (!_sel.specs.size) holdBadgeOff(); else selBar(); return true; }
function selDelete(){ if (!_sel) return; const L=[..._sel.specs].map(sp=>{ const [k,...r]=sp.split(':'); return [k,r.join(':')]; }); holdBadgeOff();
  window._bulkQuiet=true; const done=[]; try { for (const [k,id] of L){ try { selDo(k,id); done.push([k,id]); } catch(e){} } } finally { window._bulkQuiet=false; }
  toastAct(`🗑 Deleted ${done.length}`, 'Undo', ()=>{ window._bulkQuiet=true; try { for (const [k,id] of done.slice().reverse()) try { selUndo(k,id)(); } catch(e){} } finally { window._bulkQuiet=false; } toast(`↩︎ ${done.length} back`); }); }
function holdOpen(spec, el){ if (_sel && el){ selToggle(el); return; }   // while selecting, a hold just adds/removes that item
  const [kind,...r]=spec.split(':'), id=r.join(':'), I=holdInfo(kind,id); if(!I) return;
  try { navigator.vibrate && navigator.vibrate(12); } catch(e){}
  const del=I.acts.find(a=>a[2]==='danger');
  if (el && el.isConnected && del && selOk(kind)){ holdBadgeOff(); el.classList.add('sel-on'); selStart(spec, el); _sel.more=I.acts.some(a=>a!==del)?spec:null; selBar(); return; }   // b319: minimal — tint + bar, nothing floats over the list
  holdSheet(spec); }
function holdSheet(spec){ const [kind,...r]=spec.split(':'), id=r.join(':'), I=holdInfo(kind,id); if(!I) return;
  let m=document.getElementById('hold-m'); if(!m){ m=document.createElement('div'); m.id='hold-m'; m.addEventListener('click',e=>{ if(e.target===m) m.remove(); }); document.body.appendChild(m); }
  m.className='modal hold-m'; m.innerHTML=`<div class="card hold-sheet"><div class="hold-t">${esc(I.title)}</div><div class="stack" style="gap:8px">${I.acts.map(([l,a,cl])=>`<button class="btn ${cl==='danger'?'danger':'ghost'}" onclick="document.getElementById('hold-m').remove();${a}">${l}</button>`).join('')}<button class="btn ghost" onclick="document.getElementById('hold-m').remove()">Cancel</button></div>${I.note?`<div class="help keep note" style="margin-top:8px">${I.note}</div>`:''}</div>`; }
function holdHide(k,id){ hidStore(k)[id]=TODAY; commit({skipXp:true}); toast('Hidden · undo in “Hidden”'); }
function holdUnhide(k,id){ delete hidStore(k)[id]; commit({skipXp:true}); toast('Back'); }
function holdDlDone(id){ const f=dlFind(id); if(!f) return; if (f.kind==='own'){ if(!f.x.done) dlToggle(id); return; } if (!krHit(f.k)) f.k.current=f.k.target; commit(); confetti(); toast('Done — key result ticked'); }
function holdDlDel(id){ const x=(S.dl||[]).find(x=>x.id===id); if(!x) return; (S.dlTrash ||= []).push({...x, deletedAt:TODAY}); S.dl=S.dl.filter(y=>y.id!==id); commit({skipXp:true}); toast('Deleted · restore in “Hidden”'); }
function holdDlRestore(id){ const T=S.dlTrash||[], x=T.find(y=>y.id===id); if(!x) return; const {deletedAt,...y}=x; (S.dl ||= []).push(y); S.dlTrash=T.filter(z=>z.id!==id); commit({skipXp:true}); toast('Restored'); }
function holdCstDel(id){ const C=cstCRM(), o=(C.own||[]).find(x=>x.id===id); if(!o) return; (C.ownTrash ||= []).push({...o, deletedAt:TODAY}); C.own=C.own.filter(x=>x.id!==id); commit({skipXp:true}); toast('Deleted · restore in “Hidden”'); }
function holdCstRestore(id){ const C=cstCRM(), T=C.ownTrash||[], x=T.find(y=>y.id===id); if(!x) return; const {deletedAt,...y}=x; (C.own ||= []).push(y); C.ownTrash=T.filter(z=>z.id!==id); commit({skipXp:true}); toast('Restored'); }
function hidFold(k){ const H=hidStore(k), rows=[];
  if (k==='dl'){ for (const id of Object.keys(H)){ const f=dlFind(id); rows.push([f?f.text:'(gone)', `holdUnhide('dl','${id}')`, 'Show']); } for (const x of (S.dlTrash||[])) rows.push([x.text+' · deleted', `holdDlRestore('${x.id}')`, 'Restore']); }
  else { const A=vetAll(); for (const id of Object.keys(H)){ const c=A.find(c=>c.id===id); rows.push([c?c.n:'(gone)', `holdUnhide('cst','${id}')`, 'Show']); } for (const x of (cstCRM().ownTrash||[])) rows.push([x.n+' · deleted', `holdCstRestore('${x.id}')`, 'Restore']); }
  if (!rows.length) return '';
  return infold('hid'+k,'Hidden',`${rows.length}`,`<div class="stack" style="gap:6px">${rows.map(([t,a,l])=>`<div class="row between hid-r"><span>${esc(t)}</span><button class="btn ghost sm" onclick="${a}">${l}</button></div>`).join('')}</div>`); }
(function(){ let tm=null, sx=0, sy=0, fired=false, firedAt=0, el=null;
  const clear=()=>{ if(tm){ clearTimeout(tm); tm=null; } if(el){ el.classList.remove('holding'); el=null; } };
  document.addEventListener('pointerdown',e=>{ if (e.button>0) return; const t=e.target.closest('[data-hold]'); if(!t || e.target.closest('input,textarea,select,a')) return; fired=false; sx=e.clientX; sy=e.clientY; el=t; t.classList.add('holding');
    tm=setTimeout(()=>{ tm=null; fired=true; firedAt=Date.now(); const spec=t.dataset.hold; clear(); holdOpen(spec, t); }, 550); }, {passive:true});
  document.addEventListener('pointerdown',e=>{ if (e.target.closest('.hold-x,#selbar')) return; if (_sel && e.target.closest('[data-hold]')) return; holdBadgeOff(); }, {capture:true, passive:true});
  document.addEventListener('click',e=>{ if (!_sel || fired) return; const t=e.target.closest('[data-hold]'); if (!t || e.target.closest('.hold-x,#selbar')) return; if (selToggle(t)){ e.preventDefault(); e.stopPropagation(); } }, {capture:true});
  document.addEventListener('scroll',()=>{ document.querySelectorAll('.hold-x').forEach(b=>b.remove()); if (!_sel) holdBadgeOff(); }, {capture:true, passive:true});
  document.addEventListener('pointermove',e=>{ if(tm && (Math.abs(e.clientX-sx)>10||Math.abs(e.clientY-sy)>10)) clear(); }, {passive:true});
  ['pointerup','pointercancel','scroll'].forEach(ev=>document.addEventListener(ev,()=>{ if(tm) clear(); }, {passive:true, capture:true}));
  document.addEventListener('click',e=>{ if (fired){ fired=false; if (Date.now()-firedAt<800){ e.preventDefault(); e.stopPropagation(); } } }, true);   /* b364: only the click that ends the hold is eaten — iOS often sends none, and the next real tap used to vanish */
  document.addEventListener('contextmenu',e=>{ const t=e.target.closest('[data-hold]'); if(t){ e.preventDefault(); if(!fired){ clear(); fired=true; holdOpen(t.dataset.hold, t); setTimeout(()=>fired=false,400); } } });
})();


/* ===================== Avatar steady · b145 ===================== */
// before the cloud copy loads, show a blank card instead of the default skin
function avWait(size){ if (!AV_CLIPS) return _dbSettled ? '' : `<div class="av-ph" style="width:${size}px;height:${Math.round(size*1.2)}px"></div>`; if (_dbSettled || charSlot()) return ''; const c=avCache(); const st=`width:${size}px;height:${Math.round(size*1.2)}px`;
  return c.src && c.poster ? `<span class="av-stack" style="${st}"><img class="av-still" src="${c.poster}" alt=""><video class="anim av-v" src="${c.src}" ${avPoster(c.src)} preload="auto" autoplay muted loop playsinline style="${st}"></video></span>` : `<div class="av-ph" style="${st}"></div>`; }
function pfpMini(stg){ if (S.fresh){ const o=lookSVG(36,{sq:1}); if (o) return o; }   /* b442 */
  const k=AV_CLIPS&&clipFor('char_idle'), r=k&&A_()[k], still=AV_CLIPS&&((r&&r.poster) || (avCache().poster));
  if (still && (r || !_dbSettled)) return `<img class="pfp-v" src="${still}" alt="">`;
  const c=pfpCache();
  if (!_dbSettled) return c&&c.url ? `<img class="pfp-v pfp-b" src="${c.url}" decoding="sync" alt="">` : `<div class="av-ph pfp-ph"></div>`;
  const pk=pfpKey(stg); if (c && c.k===pk && c.url) return `<img class="pfp-v pfp-b" src="${c.url}" decoding="sync" alt="">`;
  const vb=PXA.me?'15 31 64 64':'34 58 132 132', inner=avatarSVG(stg,'smile',36,S.evo||{}).replace(/^<svg[^>]*>/,'').replace(/<\/svg>$/,'');
  pfpBake(pk, vb, inner);
  return `<svg viewBox="${vb}" preserveAspectRatio="xMidYMid slice">${inner}</svg>`; }
// b298: the topbar avatar paints instantly — the layered pixel avatar is baked once into a small PNG kept on this phone,
// shown on first paint (even before the cloud copy arrives) and re-baked in the background whenever your look changes.
let _pfpC, _pfpBusy=null;
function pfpCache(){ if (_pfpC===undefined){ try { _pfpC=JSON.parse(localStorage.getItem('tega-pfp'))||null; } catch(e){ _pfpC=null; } } return _pfpC; }
function pfpKey(stg){ let bg=0; try { bg=pxBg()?1:0; } catch(e){} return [BUILD, stg, JSON.stringify(S.evo||{}), S.bg??'', PXA.me?1:0, bg].join('|'); }
function pfpBake(k, vb, inner){ if (_pfpBusy===k) return; _pfpBusy=k;
  setTimeout(()=>{ try { const N=144, img=new Image();
    img.onload=()=>{ try { const cv=document.createElement('canvas'); cv.width=cv.height=N; cv.getContext('2d').drawImage(img,0,0,N,N); const url=cv.toDataURL('image/png');
      _pfpC={k, url}; localStorage.setItem('tega-pfp', JSON.stringify(_pfpC)); } catch(e){} };
    img.src='data:image/svg+xml;charset=utf-8,'+encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink" viewBox="${vb}" width="${N}" height="${N}" preserveAspectRatio="xMidYMid slice">${inner}</svg>`); } catch(e){} }, 600); }
// keep the playing videos across re-renders so they never restart or blank out
(function(){ const kk=el=>el.dataset.keep||(el.matches('video,img.pfp-v,img.av-still')?['av-v','pfp-v','room-v','av-still'].find(c=>el.classList.contains(c))+'|'+el.getAttribute('src'):null);
  const SEL='video.av-v,video.pfp-v,video.room-v,canvas.room-me,.pfp-sm img.pfp-v,.av-stack img.av-still';
  const _r=render; render=function(){ const keep=[...document.querySelectorAll(SEL)]; _r.apply(this,arguments);
  const fresh=[...document.querySelectorAll(SEL)];
  for (const o of keep){ const k=kk(o), n=fresh.find(v=>v!==o && kk(v)===k); if (n){ o.setAttribute('style', n.getAttribute('style')||''); n.replaceWith(o); if (o._px) o.insertAdjacentElement('afterend', o._px); if (o.play) o.play().catch(()=>{}); } } }; })();


/* ===================== Forms + room placement · b146 ===================== */
const CHAR_BASE=['char_idle','char_hype','char_tired','levelup'];
function formNow(){ return Math.max(1, ...Object.keys(S.evo||{}).map(Number).filter(n=>n>0)); }
function baseForm(){ if (S.animForm0==null && _dbSettled) S.animForm0=formNow(); return S.animForm0||formNow(); }
function akey(base,f){ return f===baseForm() ? base : `${base}_f${f}`; }
function clipFor(base){ const A=A_(); for (let f=formNow(); f>=1; f--){ const k=akey(base,f); if (A[k]) return k; } return null; }
function formClipsDone(f){ return ['char_idle','char_tired','char_hype'].filter(b=>A_()[akey(b,f)]).length; }
function formNeedsClips(){ const f=formNow(); if (f<=baseForm()) return 0; if (!CHAR_BASE.some(b=>clipFor(b))) return 0; if ((S.formSkip||{})[f]) return 0; return formClipsDone(f)===0 ? f : 0; }
// your character, cut out, standing in the room video
let roomPlace=false;
function roomMeRec(){ const s=charSlot(); const r=s&&A_()[s]; if (r&&r.cut) return r; const k=clipFor('char_idle'); const i=k&&A_()[k]; return i&&i.cut?i:null; }
function roomBaked(){ const hr=new Date().getHours(), night=hr>=20||hr<6, k=night&&A_().room_night?'room_night':A_().room_day?'room_day':'room_night'; return !!(A_()[k]&&A_()[k].me); }
function roomMe(){ if (roomBaked()) return ''; const r=roomMeRec(); if (!r) return ''; const P=S.roomMe||{x:50,y:30,w:36};
  return `<canvas class="room-me" data-cut="${BLOBURL}${r.cut}" data-keep="me:${r.cut}" style="left:${P.x}%;top:${P.y}%;width:${P.w}%"></canvas>`; }
function roomTap(e){ if (!roomPlace) return; if (roomPlace==='f') return frameTap(e); const w=e.currentTarget.getBoundingClientRect(), P=(S.roomMe ||= {x:50,y:30,w:36});
  P.x=Math.round(Math.max(0,Math.min(100,(e.clientX-w.left)/w.width*100))); P.y=Math.round(Math.max(-20,Math.min(90,(e.clientY-w.top)/w.height*100-P.w*0.6))); roomPlace=false; commit({skipXp:true}); toast('Moved'); }
function roomSize(v){ (S.roomMe ||= {x:50,y:30,w:36}).w=+v; const c=document.querySelector('.room-me'); if (c) c.style.width=v+'%'; clearTimeout(roomSize.t); roomSize.t=setTimeout(()=>commit({skipXp:true}),400); }
function roomCtl(){ if (!document.querySelector || !(A_().room_day||A_().room_night)) return '';
  if (roomBaked()) return `<div class="room-ctl sec">${frameBtn()}</div>`;
  if (!roomMeRec()) return `<div class="room-ctl sec">${frameBtn()}<span class="help">You’re not in the room yet — tell Claude “cut me out for the room”.</span></div>`;
  const P=S.roomMe||{w:36}; return `<div class="room-ctl sec"><button class="btn ghost sm" onclick="roomPlace=roomPlace?false:'me';render()">${roomPlace==='me'?'Cancel':'📍 Move me'}</button>${frameBtn()}<label>Size<input type="range" min="14" max="70" value="${P.w}" oninput="roomSize(this.value)"></label></div>`; }
// stacked clip: top half = picture, bottom half = cut-out mask
function mountCuts(){ for (const c of document.querySelectorAll('canvas.room-me:not([data-on])')){ c.dataset.on=1; const v=document.createElement('video'); v.muted=true; v.loop=true; v.playsInline=true; v.setAttribute('playsinline',''); v.autoplay=true; v.src=c.dataset.cut;
    const off=document.createElement('canvas'), ox=off.getContext('2d',{willReadFrequently:true}), cx=c.getContext('2d');
    const draw=()=>{ if (!c.isConnected){ v.pause(); v.removeAttribute('src'); return; } const W=v.videoWidth, H=v.videoHeight>>1; if (W&&H){ if (c.width!==W){ c.width=W; c.height=H; off.width=W; off.height=H*2; }
        ox.drawImage(v,0,0); const top=ox.getImageData(0,0,W,H), m=ox.getImageData(0,H,W,H).data, d=top.data; for (let i=3;i<d.length;i+=4) d[i]=m[i-3]; cx.putImageData(top,0,0); }
      v.requestVideoFrameCallback ? v.requestVideoFrameCallback(draw) : requestAnimationFrame(draw); };
    v.addEventListener('loadeddata',draw,{once:true}); v.play().catch(()=>{}); } }
(()=>{ try { let t=null; new MutationObserver(()=>{ if (t) return; t=setTimeout(()=>{ t=null; if (document.querySelector('canvas.room-me:not([data-on])')) mountCuts(); },40); }).observe(document.documentElement,{childList:true,subtree:true}); } catch(e){} })();
// evolution routine
function formSheet(f){ f=f||formNow(); let m=document.getElementById('fsh'); if(!m){ m=document.createElement('div'); m.id='fsh'; m.addEventListener('click',e=>{ if(e.target===m) m.remove(); }); document.body.appendChild(m); }
  const st=b=>A_()[akey(b,f)]?'✅':'◻️';
  m.className='modal'; m.innerHTML=`<div class="card ci-card"><div class="row between"><span class="tag" style="color:var(--gold)">🧬 Form ${f}</span><button class="x" onclick="document.getElementById('fsh').remove()" aria-label="Close">✕</button></div>
    <h2 style="font-size:21px;margin:6px 0 10px">New look — refresh your clips</h2>
    <ol class="fs-steps">
      <li><b>Save your new look</b><button class="btn ghost sm" onclick="animExport('char')">Save image</button></li>
      <li><b>Kling → Image to Video</b><span class="sub">use that image + a prompt</span><div class="fs-p">${[['char_idle','Idle'],['char_tired','Tired'],['char_hype','Hype']].map(([b,l])=>`<button class="btn ghost sm" onclick="animPrompt('${b}')">${st(b)} ${l}</button>`).join('')}</div></li>
      <li><b>Upload to the Form ${f} slots</b><button class="btn ghost sm" onclick="document.getElementById('fsh').remove();stMode='character';chMode='custom';dFold.anims=true;go('evolve');render()">Open studio</button></li>
      <li><b>Tell Claude</b><span class="sub">“crop my Form ${f} clips” — it trims, removes the watermark and cuts you out for the room</span></li>
    </ol>
    <div class="row" style="gap:8px;margin-top:10px"><button class="btn ghost sm" onclick="(S.formSkip ||= {})[${f}]=1;commit({skipXp:true});document.getElementById('fsh').remove()">Keep my old clips</button></div>
    <div class="help keep" style="margin-top:6px">Until then the app keeps playing your last clips.</div></div>`; }


/* ---- art frames in the room video · b146 ---- */
let frIdx=0, frA=null;
function roomArt(){ const F=S.roomFrames||[], art=roomItems().art; return F.map((r,i)=>{ const a=art[i]; if(!a||!r) return ''; return `<img class="room-art" src="${BLOBURL}${a.imgs[a.imgs.length-1]}" alt="" style="left:${r.x}%;top:${r.y}%;width:${r.w}%;height:${r.h}%">`; }).join(''); }
function roomHint(){ return roomPlace==='f' ? `Canvas ${frIdx+1}: tap its ${frA?'bottom-right':'top-left'} corner` : 'Tap where you want to be'; }
function frameBtn(){ const n=(S.roomFrames||[]).filter(Boolean).length; return roomPlace==='f' ? `<button class="btn ghost sm" onclick="roomPlace=false;frA=null;render()">Done</button>` : `<button class="btn ghost sm" onclick="roomPlace='f';frIdx=0;frA=null;S.roomFrames=[];render()">🖼 ${n?`Frames (${n}) · redo`:'Set art frames'}</button>`; }
function frameTap(e){ const w=e.currentTarget.getBoundingClientRect(), x=(e.clientX-w.left)/w.width*100, y=(e.clientY-w.top)/w.height*100;
  if (!frA){ frA={x,y}; render(); return; }
  const r={x:+Math.min(frA.x,x).toFixed(1), y:+Math.min(frA.y,y).toFixed(1), w:+Math.abs(x-frA.x).toFixed(1), h:+Math.abs(y-frA.y).toFixed(1)}; frA=null;
  if (r.w<2||r.h<2){ toast('Too small — try again'); render(); return; }
  (S.roomFrames ||= [])[frIdx]=r; frIdx++; if (frIdx>=3){ roomPlace=false; toast('Frames set — your newest art hangs there'); } commit({skipXp:true}); }


/* ---- instant avatar on open · b147: remember the clip + a still of its first frame on this device ---- */
let _avC=null;
function avCache(){ if (_avC) return _avC; try { _avC=JSON.parse(localStorage.getItem('okr-av'))||{}; } catch(e){ _avC={}; } return _avC; }
function avPoster(src){ const c=avCache(); return c.src===src && c.poster ? `poster="${c.poster}"` : ''; }
document.addEventListener('loadeddata', e=>{ const v=e.target; if (!(v instanceof HTMLVideoElement) || !v.classList.contains('av-v')) return; const src=v.getAttribute('src'), c=avCache();
  v.classList.add('ready'); const rec=Object.values(A_()).find(r=>r&&BLOBURL+r.id===src);
  if (c.src===src && c.poster && (!rec || rec.poster)) return;
  try { const cv=document.createElement('canvas'), W=Math.min(240,v.videoWidth), H=Math.round(W*v.videoHeight/v.videoWidth); cv.width=W; cv.height=H; cv.getContext('2d').drawImage(v,0,0,W,H);
    const pu=cv.toDataURL('image/jpeg',.72); if (rec && !rec.poster && _dbSettled){ rec.poster=pu; commit({skipXp:true}); } _avC={src, poster:pu}; localStorage.setItem('okr-av', JSON.stringify(_avC)); } catch(e){ try { _avC={src}; localStorage.setItem('okr-av', JSON.stringify(_avC)); } catch(_){} } }, true);


/* ===================== Still pictures, animated by the app · b149 ===================== */
function stillEl(slot, a, cls, opts){ const kind=slot.split('_')[0], ar=a.ar||0;
  const sty=(opts.style||'') + (ar ? (kind==='room' ? `;aspect-ratio:${ar}` : `;aspect-ratio:${ar};width:min(100%,${Math.round(300*ar)}px);margin:0 auto`) : ''); const st=sty?`style="${sty}"`:'';
  const fx = kind==='vault' ? `<span class="st-orbit">${[0,1,2,3,4,5].map(i=>`<i style="--d:${-i*1.1}s"></i>`).join('')}</span><span class="st-glow v"></span>`
    : kind==='wyrm' ? `${(a.fx&&a.fx.smoke ? [0,1,2].map(i=>`<i class="st-smoke at" style="--x:${a.fx.smoke[0]}%;--y:${a.fx.smoke[1]}%;--d:${-i*1.5}s"></i>`) : [0,1,2,3,4].map(i=>`<i class="st-smoke" style="--x:${18+i*15}%;--d:${-i*0.9}s"></i>`)).join('')}${[0,1,2,3,4,5,6].map(i=>`<i class="st-ember" style="--x:${8+i*13}%;--d:${-i*0.7}s"></i>`).join('')}<span class="st-glow w"></span>`
    : kind==='room' ? `${[0,1,2,3,4,5,6,7].map(i=>`<i class="st-dust" style="--x:${6+i*12}%;--y:${20+(i*37)%60}%;--d:${-i*1.3}s"></i>`).join('')}<span class="st-light ${slot==='room_night'?'n':''}"></span>`
    : '';
  return `<div class="anim still k-${kind} ${cls||''}" data-keep="still:${a.id}" ${st}><img src="${BLOBURL}${a.id}" alt="" decoding="async">${fx}</div>`; }


/* ===================== Cracks as the boss takes damage · b151 ===================== */
function crRand(seed){ let a=seed>>>0; return ()=>{ a|=0; a=a+0x6D2B79F5|0; let t=Math.imul(a^a>>>15,1|a); t=t+Math.imul(t^t>>>7,61|t)^t; return ((t^t>>>14)>>>0)/4294967296; }; }
function bossCracks(which,B,hit){ const dead=which==='vault'?(B.hp<=0&&B.max>0):(B.hp<=0&&B.need>1); if (dead) return '';
  const dmg=Math.max(0,Math.min(1,1-(B.pct||0))); if (!(B.max>0) || dmg<0.02) return '';
  const N=8, n=Math.min(N,Math.max(1,Math.ceil(dmg*N))), V=which==='vault', cx=50, cy=V?40:44, rx=V?17:26, ry=V?17:9;
  const paths=[]; for (let i=0;i<n;i++){ const r=crRand((V?101:202)*31+i*7919); const a0=r()*Math.PI*2, d0=.25+r()*.45; let x=cx+Math.cos(a0)*rx*d0, y=cy+Math.sin(a0)*ry*d0; const pts=[[x,y]]; let ang=a0+(r()-.5)*.6;
    const segs=4+Math.floor(r()*3), len=(V?3.2:3.6)*(.7+dmg*.6); for (let k=0;k<segs;k++){ ang+=(r()-.5)*1.1; x+=Math.cos(ang)*len; y+=Math.sin(ang)*len*(V?1:.7); pts.push([+x.toFixed(1),+y.toFixed(1)]);
      if (k===1 && r()<.6){ const b=ang+(r()<.5?.9:-.9); pts.push('M'+x.toFixed(1)+' '+y.toFixed(1)+' L'+(x+Math.cos(b)*len*.9).toFixed(1)+' '+(y+Math.sin(b)*len*.9).toFixed(1)+' M'+x.toFixed(1)+' '+y.toFixed(1)); } }
    let d='M'+pts[0][0]+' '+pts[0][1]; for (const p of pts.slice(1)) d+= typeof p==='string' ? ' '+p : ' L'+p[0]+' '+p[1]; paths.push(d); }
  const fresh=hit?n-1:-1, last=paths[n-1]&&paths[n-1].match(/M([\d.]+) ([\d.]+)/);
  const shards=hit&&last?[0,1,2,3,4,5].map(i=>{ const a=i/6*Math.PI*2+.3; return `<path class="cr-shard" d="M0 0l1.6 -.6l-.5 1.7z" style="--sx:${(Math.cos(a)*14).toFixed(1)}px;--sy:${(Math.sin(a)*14-6).toFixed(1)}px;transform:translate(${last[1]}px,${last[2]}px)" fill="${V?'#c9ccd4':'#2f9e5f'}"/>`; }).join(''):'';
  return `<svg class="b-cracks ${V?'cv':'cw'}" viewBox="0 0 100 75" preserveAspectRatio="xMidYMid meet" aria-hidden="true"><defs><filter id="crg" x="-20%" y="-20%" width="140%" height="140%"><feGaussianBlur stdDeviation=".7"/></filter></defs>
    ${paths.map((d,i)=>`<g class="cr ${i===fresh?'fresh':''}"><path d="${d}" class="cr-glow" filter="url(#crg)"/><path d="${d}" class="cr-dark"/><path d="${d}" class="cr-core"/></g>`).join('')}${shards}</svg>`; }


/* ---- drawn room with your moving character · b153 ---- */
function roomLive(){ if (pxwOn()) return `<div class="room-live">${roomSVG('back')}<canvas class="room-walk" width="360" height="236" aria-hidden="true"></canvas>${roomSVG('front')}</div>`; const r=roomMeRec(); if (!r) return roomSVG();
  return `<div class="room-live">${roomSVG('back')}<canvas class="room-me rl" data-cut="${BLOBURL}${r.cut}" data-keep="me:${r.cut}"></canvas>${roomSVG('front')}</div>`; }


/* ---- no play button: if the phone blocks autoplay (Low Power Mode), keep the still and start on first touch · b154 ---- */
function animKick(){ for (const v of document.querySelectorAll('video.anim,video.pfp-v')) if (v.paused) v.play().catch(()=>{}); }
['touchstart','pointerdown','click','visibilitychange'].forEach(ev=>document.addEventListener(ev,()=>{ if (!document.hidden) animKick(); },{passive:true,capture:true}));


/* ---- the video stays invisible until it is actually playing; the still sits underneath · b155 ---- */
document.addEventListener('playing', e=>{ const v=e.target; if (v instanceof HTMLVideoElement) v.classList.add('on'); }, true);


