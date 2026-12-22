/* ===================== b426: redesign stage 7 — personal modules become plug-ins ===================== */
// The game works for anyone. What is only Tega's (Modeling, Datum, the bank feed, Gmail/Instagram, Tega Plan) is a plug-in:
// on by default where its data is there (so this phone keeps everything), off for a fresh player. Off hides it everywhere.
const MODS=PUBLIC?[{id:'plan', n:'Plan with Tega', d:'Talk the week through and add what comes out of it', open:'tegaPlanOpen()', has:()=>true},
  {id:'health', n:'Apple Health', d:'Workouts, sleep, steps and weight fill themselves in. Your iPhone asks what to share', has:()=>false},
  {id:'cal', n:'Calendar', d:'Plans in your calendar show up as hangouts. Your iPhone asks first', has:()=>false}]:[
  {id:'modeling', n:'Modeling',          d:'Castings, bookings and agencies, with booking emails read for you. Off: your work area is Gigs', area:'MODEL', view:'model', alt:'Gigs',
    has:()=>!!S.model && Object.keys(S.model).length>0},
  {id:'datum',    n:'Datum',             d:'Your grillz and CAD shop: orders, makes and money in. Off: your craft area is Projects', area:'DATUM', view:'datum', alt:'Projects',
    has:()=>!!S.datum && Object.keys(S.datum).length>0},
  {id:'bank',     n:'Bank feed',         d:'Balances and spending pulled from your bank every 3 hours',
    has:()=>!!(S.money?.budget?.syncedAt || (S.money?.budget?.txns||[]).length)},
  {id:'sync',     n:'Gmail & Instagram', d:'Booking emails and your posts, read three times a day. Off hides them here; the reading itself is a scheduled task you stop there',
    has:()=>!!(S.ig && Object.keys(S.ig).length) || (!!S.model && Object.keys(S.model).length>0)},   // booking emails feed Modeling
  {id:'plan',     n:'Plan with Tega',    d:'Talk the week through and add what comes out of it', open:'tegaPlanOpen()',
    has:()=>true}];
function modOn(id){ const M=MODS.find(m=>m.id===id); if (!M) return !PUBLIC;   // b443: the public app only has the plug-ins listed above
  const v=S?.mods?.[id]; if (v!=null) return !!v; try { return !!M.has(); } catch(e){ return false; } }
function areaOn(k){ return true; }   // b427: an area never disappears — with its plug-in off it runs its general version (Gigs, Projects)
function areaMod(k){ return MODS.find(m=>m.area===k&&m.alt)||null; }
function viewOn(v){ const a=(typeof AREA_VIEW!=='undefined')?AREA_VIEW[v]:null; return !a || areaOn(a); }
function modSet(id,on){ (S.mods ||= {})[id]=!!on;
  commit({skipXp:true}); modsOpen(); if (!viewOn(view)) go('map'); }

/* areas are yours to name: the label changes everywhere the area is shown; the area itself (and its XP) stays */
function areaName(k){ if (PUBLIC) return String(S?.areaNames?.[k]||'').trim() || (AREAS.find(x=>x.k===k)||{}).n || k; const n=S?.areaNames?.[k]; const A=AREAS.find(x=>x.k===k); const M=areaMod(k); return (n&&String(n).trim()) || (M&&!modOn(M.id)?M.alt:(A?A.n:k)); }
function areaRename(k){ const A=AREAS.find(x=>x.k===k); if (!A) return; const el=document.getElementById('mods-an-'+k); const v=String(el?el.value:'').trim().slice(0,18);
  (S.areaNames ||= {}); if (!v || v===A.n || v===areaMod(k)?.alt) delete S.areaNames[k]; else S.areaNames[k]=v; commit({skipXp:true}); toast?.(v?`Renamed to ${v}`:`Back to ${A.n}`); }

function modsOpen(){
  const row=M=>{ const on=modOn(M.id); return `<div class="mods-r${on?' on':''}"><div><b>${esc(M.n)}</b><small>${esc(M.d)}</small></div>
    ${on&&M.open?`<button class="btn ghost sm" onclick="gSheetClose();${M.open}">Open</button>`:''}
    <button class="mods-t" role="switch" aria-checked="${on}" aria-label="${esc(M.n)}" onclick="modSet('${M.id}',${!on})"><i></i></button></div>`; };
  const names=AREAS.map(a=>{ const M=areaMod(a.k), base=M&&!modOn(M.id)?M.alt:a.n; return `<label class="mods-n"><span style="--c:${a.c}">${esc(base)}</span>
    <input id="mods-an-${a.k}" class="inp" maxlength="18" value="${esc(S?.areaNames?.[a.k]||'')}" placeholder="${esc(base)}" onchange="areaRename('${a.k}')"></label>`; }).join('');
  gSheet(`<h2 class="g-sh-t">Plug-ins</h2><small class="sub">Extras that connect your own life to the game. Turning one off hides it; nothing is deleted.</small>
    <div class="mods-l">${MODS.map(row).join('')}</div>
    <h3 class="mods-h">Your areas</h3><small class="sub">Call them what they are in your life.</small><div class="mods-ns">${names}</div>`);
  document.querySelector('#g-sheet .g-sheet')?.classList.add('mods-sheet'); }
function modsCard(){ const n=MODS.filter(m=>modOn(m.id)).length;
  return `<div class="card sec"><div class="hdr"><h2>Plug-ins</h2><span class="sub">${n} of ${MODS.length} on</span></div><button class="btn ghost sm" onclick="modsOpen()">Plug-ins & area names ›</button></div>`; }

/* ===================== b427: the general versions — Gigs (work) and Projects (craft) ===================== */
// Gigs: any paid work you chase, lead → pitched → booked → done. Each step is a card for the night and XP, like a casting or a booking.
const GIG_ST=[['lead','Lead','Pitched'],['pitched','Pitched','Booked'],['booked','Booked','Done'],['done','Done','']];
const GIG_XP={pitched:10, booked:40, done:25};
function gigsL(){ return ((S.gigs ||= {list:[]}).list ||= []); }
function gigXP(){ let x=0; for (const g of gigsL()) for (const [k,v] of Object.entries(GIG_XP)) if (g.at?.[k] && g.at[k]>=GAME_START) x+=v; return x; }
function gigActs(add, P){ for (const g of gigsL()){ const at=g.at||{}, t=String(g.t||'gig');
  if (at.pitched) add(at.pitched, 'Pitched: '+t, P.castP, 'MODEL', 0, 'outreach');
  if (at.booked) add(at.booked, 'Booked: '+t, P.jobP, 'MODEL', 1, 'booking');
  if (at.done) add(at.done, 'Delivered: '+t, P.castP, 'MODEL', 0, 'bench'); } }
function gigAdd(ev){ ev.preventDefault(); const f=ev.target, t=f.t.value.trim(); if (!t) return false;
  gigsL().unshift({id:uid(), t:t.slice(0,40), who:f.who.value.trim().slice(0,30), amt:Math.max(0,+f.amt.value||0), st:'lead', at:{lead:TODAY}}); commit(); toast('Gig added'); return false; }
function gigNext(id){ const g=gigsL().find(x=>x.id===id); if (!g) return; const i=GIG_ST.findIndex(s=>s[0]===g.st); if (i<0||i>=GIG_ST.length-1) return;
  const n=GIG_ST[i+1][0]; g.st=n; (g.at ||= {})[n]=TODAY; commit(); toast(n==='booked'?`Booked: ${g.t}`:n==='done'?`Done: ${g.t}`:`Pitched: ${g.t}`); if (n==='booked'||n==='done') try { confetti(); } catch(e){} }
function gigBack(id){ const g=gigsL().find(x=>x.id===id); if (!g) return; const i=GIG_ST.findIndex(s=>s[0]===g.st); if (i<=0) return; delete g.at[g.st]; g.st=GIG_ST[i-1][0]; commit(); }
function gigDel(id){ const L=gigsL(), i=L.findIndex(x=>x.id===id); if (i<0) return; const [g]=L.splice(i,1); commit(); toast(`Removed ${g.t}`); }
function vGigs(){ const L=gigsL(), [qs]=qRange(THIS_Q), inQ=k=>L.filter(g=>(g.at?.[k]||'')>=qs).length;
  const stat=`<div class="gg-st">${[['pitched','Pitched'],['booked','Booked'],['done','Done']].map(([k,l])=>`<div><b class="num">${inQ(k)}</b><small>${l} this quarter</small></div>`).join('')}</div>`;
  const row=g=>{ const s=GIG_ST.find(x=>x[0]===g.st)||GIG_ST[0];
    return `<div class="gg-r gg-${g.st}"><div class="gg-t"><b>${esc(g.t)}</b><small>${esc([g.who, g.amt?money0(g.amt):''].filter(Boolean).join(' · '))}</small></div>
      ${s[2]?`<button class="btn sm" onclick="gigNext('${g.id}')">${s[2]}</button>`:''}${g.st!=='lead'?`<button class="btn ghost sm" aria-label="Move ${esc(g.t)} back a step" onclick="gigBack('${g.id}')">↩</button>`:''}
      <button class="btn ghost sm" aria-label="Remove ${esc(g.t)}" onclick="gigDel('${g.id}')">✕</button></div>`; };
  const groups=GIG_ST.map(([k,l])=>{ const G=L.filter(g=>g.st===k).slice(0,k==='done'?8:40); return G.length?`<div class="card sec"><div class="hdr"><h2>${l}</h2><span class="sub">${L.filter(g=>g.st===k).length}</span></div>${G.map(row).join('')}</div>`:''; }).join('');
  return `<div class="card sec"><div class="hdr"><h2>${esc(areaName('MODEL'))}</h2><span class="sub">paid work you chase</span></div>${stat}
    <form class="gg-f" onsubmit="return gigAdd(event)"><input name="t" class="inp" placeholder="New gig (what is it?)" maxlength="40" required><div class="gg-f2"><input name="who" class="inp" placeholder="Who for" maxlength="30"><input name="amt" class="inp" inputmode="decimal" placeholder="$" aria-label="Pay"><button class="btn">Add</button></div></form></div>
    ${groups||'<div class="card sec"><div class="empty">Add the first gig you want. Pitching it is a card tonight.</div></div>'}`; }

// Projects: anything you make, by sessions and ships. Uses the Learning projects (same data), so nothing is counted twice.
function projL(){ return lrSubs().filter(x=>x.kind==='project'); }
function pjLog(id,mins){ const x=projL().find(z=>z.id===id); if (!x) return; projStore(x).log.push({id:uid(), d:TODAY, mins}); commit(); toast(`${x.icon||'🛠'} ${fmtMins(mins)} on ${x.name}`); }
function pjShip(ev,id){ ev.preventDefault(); const t=ev.target.t.value.trim(), x=projL().find(z=>z.id===id); if (!t||!x) return false; projStore(x).ships.push({id:uid(), d:TODAY, text:t.slice(0,60)}); commit(); try { confetti(); } catch(e){} toast('Shipped'); return false; }
function pjNew(ev){ ev.preventDefault(); const n=ev.target.n.value.trim(); if (!n) return false; lrSubs().push({id:'s'+uid(), name:n.slice(0,24), icon:'🛠', kind:'project', log:[], ships:[], income:[]}); commit(); toast(`New project: ${n}`); return false; }
function vProjects(){ const [qs]=qRange(THIS_Q), P=projL();
  const card=x=>{ const s=projStore(x), h=(s.log||[]).filter(l=>l.d>=qs).reduce((a,l)=>a+(+l.mins||0),0), sh=(s.ships||[]).filter(l=>l.d>=qs).length, last=(s.ships||[]).slice(-1)[0];
    return `<div class="card sec pj"><div class="hdr"><h2>${esc(x.icon||'🛠')} ${esc(x.name)}</h2><span class="sub">${fmtMins(h)||'0m'} · ${sh} shipped this quarter</span></div>
      ${last?`<small class="sub">Last shipped: ${esc(last.text)}</small>`:''}
      <div class="pj-b"><button class="btn sm" onclick="pjLog('${x.id}',30)">+30 min</button><button class="btn sm" onclick="pjLog('${x.id}',60)">+1 hour</button></div>
      <form class="pj-s" onsubmit="return pjShip(event,'${x.id}')"><input name="t" class="inp" placeholder="Finished something? Name it" maxlength="60"><button class="btn ghost sm">Shipped</button></form></div>`; };
  return `<div class="card sec"><div class="hdr"><h2>${esc(areaName('DATUM'))}</h2><span class="sub">things you make</span></div>
    <form class="pj-s" onsubmit="return pjNew(event)"><input name="n" class="inp" placeholder="New project" maxlength="24" required><button class="btn">Start</button></form></div>
    ${P.map(card).join('')||'<div class="card sec"><div class="empty">Start a project. Every session is a card tonight.</div></div>'}`; }

// the work and craft pages run their general version while the plug-in is off
if (!PUBLIC){ const m0=vModel, d0=vDatum; vModel=function(){ return modOn('modeling')?m0():vGigs(); }; vDatum=function(){ return modOn('datum')?d0():vProjects(); }; }

// b428: Plan with Tega has a door again — on Sunday and Monday, the top of Today offers to plan the week
{ const t0=vToday; vToday=function(){ const h=t0(), wd=new Date(TODAY+'T12:00').getDay(); if (!modOn('plan') || (wd!==0&&wd!==1)) return h;
  const done=(S.tplan&&S.tplan.w===THIS_WEEK&&(S.tplan.msgs||[]).length>0);
  return `<button class="pw-c sec" onclick="tegaPlanOpen()"><b>${done?'Back to this week’s plan':'Plan this week with Tega'}</b><small>${done?'Pick up where you left off':'Talk it through, add what comes out of it'}</small></button>`+h; }; }
