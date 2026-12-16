/* ===================== b426: redesign stage 7 — personal modules become plug-ins ===================== */
// The game works for anyone. What is only Tega's (Modeling, Datum, the bank feed, Gmail/Instagram, Tega Plan) is a plug-in:
// on by default where its data is there (so this phone keeps everything), off for a fresh player. Off hides it everywhere.
const MODS=[
  {id:'modeling', n:'Modeling',          d:'Castings, bookings and agencies, with booking emails read for you', area:'MODEL', view:'model',
    has:()=>!!S.model && Object.keys(S.model).length>0},
  {id:'datum',    n:'Datum',             d:'Your grillz and CAD shop: orders, makes and money in', area:'DATUM', view:'datum',
    has:()=>!!S.datum && Object.keys(S.datum).length>0},
  {id:'bank',     n:'Bank feed',         d:'Balances and spending pulled from your bank every 3 hours',
    has:()=>!!(S.money?.budget?.syncedAt || (S.money?.budget?.txns||[]).length)},
  {id:'sync',     n:'Gmail & Instagram', d:'Booking emails and your posts, read three times a day',
    has:()=>!!(S.ig && Object.keys(S.ig).length) || (!!S.model && Object.keys(S.model).length>0)},   // booking emails feed Modeling
  {id:'plan',     n:'Plan with Tega',    d:'Talk the week through and add what comes out of it', open:'tegaPlanOpen()',
    has:()=>true}];
function modOn(id){ const M=MODS.find(m=>m.id===id); if (!M) return true; const v=S?.mods?.[id]; if (v!=null) return !!v; try { return !!M.has(); } catch(e){ return false; } }
function areaOn(k){ const M=MODS.find(m=>m.area===k); return !M || modOn(M.id); }
function viewOn(v){ const a=(typeof AREA_VIEW!=='undefined')?AREA_VIEW[v]:null; return !a || areaOn(a); }
function modSet(id,on){ (S.mods ||= {})[id]=!!on;
  commit({skipXp:true}); modsOpen(); if (!viewOn(view)) go('map'); }

/* areas are yours to name: the label changes everywhere the area is shown; the area itself (and its XP) stays */
function areaName(k){ const n=S?.areaNames?.[k]; const A=AREAS.find(x=>x.k===k); return (n&&String(n).trim()) || (A?A.n:k); }
function areaRename(k){ const A=AREAS.find(x=>x.k===k); if (!A) return; const el=document.getElementById('mods-an-'+k); const v=String(el?el.value:'').trim().slice(0,18);
  (S.areaNames ||= {}); if (!v || v===A.n) delete S.areaNames[k]; else S.areaNames[k]=v; commit({skipXp:true}); toast?.(v?`Renamed to ${v}`:`Back to ${A.n}`); }

function modsOpen(){
  const row=M=>{ const on=modOn(M.id); return `<div class="mods-r${on?' on':''}"><div><b>${esc(M.n)}</b><small>${esc(M.d)}</small></div>
    ${on&&M.open?`<button class="btn ghost sm" onclick="gSheetClose();${M.open}">Open</button>`:''}
    <button class="mods-t" role="switch" aria-checked="${on}" aria-label="${esc(M.n)}" onclick="modSet('${M.id}',${!on})"><i></i></button></div>`; };
  const names=AREAS.filter(a=>areaOn(a.k)).map(a=>`<label class="mods-n"><span style="--c:${a.c}">${esc(a.n)}</span>
    <input id="mods-an-${a.k}" class="inp" maxlength="18" value="${esc(S?.areaNames?.[a.k]||'')}" placeholder="${esc(a.n)}" onchange="areaRename('${a.k}')"></label>`).join('');
  gSheet(`<h2 class="g-sh-t">Plug-ins</h2><small class="sub">Extras that connect your own life to the game. Turning one off hides it; nothing is deleted.</small>
    <div class="mods-l">${MODS.map(row).join('')}</div>
    <h3 class="mods-h">Your areas</h3><small class="sub">Call them what they are in your life.</small><div class="mods-ns">${names}</div>`);
  document.querySelector('#g-sheet .g-sheet')?.classList.add('mods-sheet'); }
function modsCard(){ const n=MODS.filter(m=>modOn(m.id)).length;
  return `<div class="card sec"><div class="hdr"><h2>Plug-ins</h2><span class="sub">${n} of ${MODS.length} on</span></div><button class="btn ghost sm" onclick="modsOpen()">Plug-ins & area names ›</button></div>`; }
