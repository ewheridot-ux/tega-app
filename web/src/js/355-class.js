/* ===================== b453: classes you play, and clothes that matter.
   CLASS: six, one for each stat. You pick one (first time any day, then on Sundays, like relics). Each class has one signature move, charged by
   doing three real actions of its kind this week and used once in a fight. A night writes down the move and the clothes it was played with, so no
   past fight can change. A class ranks up with every weekly villain you beat while wearing it: rank II its relic, rank III charges in two, rank IV
   makes its own cards hit harder.
   CLOTHES: six slots. The best piece you wear for an area adds to that area's cards in every fight. Nothing else: no XP, no gold. ===================== */
const CLS={
  titan: {n:'Titan', st:'STR', ty:['action'], what:'training', relic:'belt', c:'#c8323c', p:'Haymaker', t:'Your strongest card counts two and a half times', d:'You move first and think later.'},
  maker: {n:'Maker', st:'DEX', ty:['make'], what:'things you make', relic:'spot', c:'#c86a1c', p:'Masterwork', t:'Adds 1 to tonight’s multiplier', d:'You’d rather build it than talk about it.'},
  sage:  {n:'Sage', st:'INT', ty:['mind'], what:'reading, study or reflection', relic:'quill', c:'#2f5fc8', p:'Foresight', t:'Draw four more cards and see every trap tonight', d:'You read the room, and then the book about it.'},
  star:  {n:'Star', st:'CHA', ty:['social','work'], what:'people or work', relic:'banner', c:'#b83a94', p:'Spotlight', t:'Any three cards hit as ×3', d:'You show up and people remember it.'},
  monk:  {n:'Monk', st:'WIS', ty:['rest'], what:'rest', relic:'bowl', c:'#6a44c8', p:'Stillness', t:'His move fails and your hit counts double', d:'You know when to stop. It’s a weapon.'},
  tycoon:{n:'Tycoon', st:'LUCK', ty:['money'], what:'money care', relic:'purse', c:'#1f8a4e', p:'Compound', t:'Adds 1 for every card you made this week, up to 15', d:'Small numbers, every day, until they aren’t small.'}};
const CL_RANK=[0,3,8,16], CL_RN=['I','II','III','IV'], CL_PERK=['Its move','Its relic','Its move charges in two','Its own cards hit for 2 more'];
Object.assign(RULES,{clCharge:3, clCoin:15, gearP:[1,1,2,3], clCard:2, clHp:1.06, grHp:1});
function cl3(){ const R=R_(); return (R.cl3 ||= {cur:null, wk:{}}); }
function clNow(){ const c=cl3().cur; return CLS[c]?c:null; }
function clRelics(){ return Object.keys(CLS).filter(k=>clRank(k)>=1).map(k=>CLS[k].relic); }
/* rank = weekly villains beaten in weeks that began (or were first fought) with that class */
function clWins(k){ return rpgC('clw:'+k,()=>{ const W=cl3().wk; if (!Object.values(W).includes(k)) return 0; try { return wkKills(WEEKLY_START,TODAY).filter(B=>W[B.w]===k).length; } catch(e){ return 0; } }); }
function clRank(k){ const n=clWins(k); return CL_RANK.filter(x=>n>=x).length-1; }
function clNeed(k){ return RULES.clCharge-(clRank(k)>=2?1:0); }
/* the move: how far it is charged this week, and whether this fight already used it */
function clCharge(B){ const k=clNow(); if (!k) return {k:null, n:0, need:RULES.clCharge, ready:false, used:false}; const need=clNeed(k), n=rpgC('clc:'+k,()=>actionsIn(weekMonday(THIS_WEEK),TODAY).filter(e=>CLS[k].ty.includes(c3Type(e))&&!dkSkip(e)).length), used=!!B&&Object.values(B.n3||{}).some(t=>t&&t.cl);
  return {k, n:Math.min(n,need), need, used, ready:n>=need&&!used}; }
function clSuggest(){ const n={}; for (const e of actionsIn(addDays(TODAY,-90),TODAY)){ const t=c3Type(e); for (const k in CLS) if (CLS[k].ty.includes(t)) n[k]=(n[k]||0)+1; } return Object.keys(CLS).sort((a,b)=>(n[b]||0)-(n[a]||0))[0]; }
function clCan(){ return !clNow()||!!sunWeek(); }
function clPick(k){ if (!CLS[k]) return; if (!clCan()) return toast(`Switching opens at level ${RULES.clLv}`); const X=cl3(); X.cur=k; if (clFreshWk()) X.wk[THIS_WEEK]=k; _mVer++; commit({skipXp:true}); try { hapHit('kill'); } catch(e){} try { SFX.play('fanfare'); } catch(e){} document.getElementById('cls5')?.remove(); if (F3&&F3.B&&!F3.busy&&!F3.el.classList.contains('champ')) f3Reopen(F3.B); toast(`You’re a ${CLS[k].n}. ${CLS[k].p}: ${CLS[k].t.toLowerCase()}.`); }
/* nothing played yet this week: only then may the class and clothes it is measured with be written down, so no played night can change */
function clFreshWk(){ return !Object.keys((R_().n3||{})[THIS_WEEK]||{}).length; }
/* stars on a card (7, 21 and 66 times done) are +1 power each. Starts with a week nothing has been played in, so no past fight moves */
function evOn(w){ const f=R_().evFrom; return !!f&&typeof w==='string'&&/^\d{4}-W/.test(w)&&w>=f; }
/* once a week, with the relics: the class this week counts for */
const _rlSnapC=rlSnap;
rlSnap=function(){ _rlSnapC(); try { const R=R_(); if (!R.evFrom){ R.evFrom=clFreshWk()?THIS_WEEK:weekShift(THIS_WEEK,1); try { const E=evoState(); for (const [k,L] of Object.entries(mastMap())) E.seen[k]=Math.max(E.seen[k]||1,evoTierU(L.length)); } catch(e){} _mVer++; }   /* counting is complete now: stars you already had don't all pop up at once */ const X=cl3(), k=clNow(); if (!clFreshWk()) return; if (k&&!X.wk[THIS_WEEK]){ X.wk[THIS_WEEK]=k; _mVer++; } const G=(X.gw ||= {}); if (!G[THIS_WEEK]){ G[THIS_WEEK]={...grNow()}; _mVer++; } } catch(e){} };

/* he sizes himself up to all of you: a little more HP in a week that began with a class, and for the clothes it began with */
function clHp(w){ return (cl3().wk||{})[w]?(tnOn(w)?RULES.tnCl:RULES.clHp):1; }
function grFor(w){ return ((cl3().gw||{})[w])||null; }

/* ---------- what you wear: the best piece for each area ---------- */
function grBest(){ const o={}; for (const it of gWorn()) if (!o[it.a]||it.r>o[it.a].r) o[it.a]=it; return o; }
function grNow(){ return rpgC('grnow',()=>{ const o={}; try { for (const [a,it] of Object.entries(grBest())) o[a]=RULES.gearP[it.r]||0; const k=clNow(); if (k&&clRank(k)>=3) o._t=Object.fromEntries(CLS[k].ty.map(t=>[t,RULES.clCard])); } catch(e){} return o; }); }
/* what clothes (by area) and a rank IV class (by type) add to one card */
function grAdd(gr,c){ return gr?(gr[c.area]||0)+((gr._t||{})[c.t3]||0):0; }
function grLine(it){ return `+${RULES.gearP[it.r]} on every ${areaOf(it.a).n} card in a fight`; }

/* ---------- pictures ---------- */
function clImg(k,cls){ const s=(window.PXK||{})['cls_'+k]; return s?`<img class="${cls||'cl-i'}" src="${s}" alt="">`:`<img class="${cls||'cl-i'}" src="${(PXW['st_'+CLS[k].st.toLowerCase()]||{}).src||''}" alt="">`; }
function rlSrc(ic){ return /^gr:/.test(ic)?(PXW[ic.slice(3)]||{}).src:(window.PXC||{})[ic]; }

/* ---------- the class screen ---------- */
/* b462: a class is its clothes. The class screen shows you wearing each one, and picking one puts it on everywhere at once */
const clWear={}; async function clDress(el){ try { if (!window.K6L&&typeof K6L==='undefined') return; pxNeed(); const m={...K6L.me()}; for (const e of el.querySelectorAll('[data-k]')){ const k=e.dataset.k, id=JSON.stringify({...m,k}); clWear[id] ||= await K6L.strip6({...m,k},80); if (!el.isConnected) return; e.style.backgroundImage=`url(${clWear[id]})`; } } catch(e){ console.warn('class clothes',e); } }
let clSel=null;
function classOpen(k){ const cur=clNow(), sug=clSuggest(); clSel=CLS[k]?k:clSel&&CLS[clSel]&&k!==undefined?clSel:cur||sug; const C=CLS[clSel], r=clRank(clSel), w=clWins(clSel), R=RLX.find(x=>x.id===C.relic), can=clCan(), old=document.getElementById('cls5'), y=old?old.scrollTop:0; old?.remove();
  const el=document.createElement('div'); el.id='cls5'; el.className='modal q5 cls5'; el.setAttribute('role','dialog'); el.setAttribute('aria-label','Your class'); el.style.setProperty('--cc',C.c);
  el.innerHTML=`<div class="q5-in"><div class="cl-top"><button class="q5-x" onclick="this.closest('#cls5').remove()" aria-label="Close">✕</button><i class="cl-me" data-k="${clSel}"></i>${clImg(clSel,'cl-big')}<h2>${C.n}</h2><p>${C.d}</p></div>
    <div class="cl-g" role="tablist" aria-label="Classes">${Object.keys(CLS).map(x=>`<button role="tab" aria-selected="${x===clSel}" class="${x===clSel?'on':''} ${x===cur?'cur':''}" style="--cc:${CLS[x].c}" onclick="classOpen('${x}')"><i class="cl-w" data-k="${x}"></i><b>${CLS[x].n}</b>${x===cur?'<em>YOU</em>':!cur&&x===sug?'<em>FITS YOU</em>':''}</button>`).join('')}</div>
    <div class="cl-p"><small>ITS ABILITY</small><b>${C.p}</b><span>${C.t}.</span></div>
    <div class="q5-h"><b>RANK ${CL_RN[r]}</b><span>${w} villain${w===1?'':'s'} beaten as a ${C.n}</span></div>
    <div class="cl-r">${CL_RANK.map((n,i)=>`<div class="${i<=r?'on':''}"><i>${CL_RN[i]}</i><b>${i===1&&R?`${R.n}: ${R.t}`:CL_PERK[i]}</b><span>${i===0?'From the start':i<=r?'Yours':`${n-w} more win${n-w===1?'':'s'}`}</span></div>`).join('')}</div>
    <button class="btn q5-f" ${clSel===cur||!can?'disabled':''} onclick="clPick('${clSel}')">${clSel===cur?'THIS IS YOU':can?`BE A ${C.n.toUpperCase()}`:`SWITCHING OPENS AT LEVEL ${RULES.clLv}`}</button></div>`;
  document.body.appendChild(el); el.scrollTop=y; clDress(el); }

/* ---------- in the fight: the crest button by your hand ---------- */
function clBtn(B,el){ const C=clCharge(B), slot=el.querySelector('.plays'); if (!slot) return; if (B.turned||B.dead||!(B.cards||[]).length){ slot.remove(); return; }
  const b=document.createElement('button'); b.className='clb'; slot.replaceWith(b); if (!C.k){ b.innerHTML='<b>CLASS?</b>'; b.setAttribute('aria-label','Pick a class'); b.onclick=()=>classOpen(); return; }
  const K=CLS[C.k]; b.style.setProperty('--cc',K.c); b.innerHTML=`${clImg(C.k)}${C.ready?`<b>${K.p}</b>`:''}<span>${[...Array(C.need)].map((_,i)=>`<i class="${i<C.n?'on':''}"></i>`).join('')}</span>`; b.classList.toggle('rdy',C.ready); b.classList.toggle('used',C.used);
  b.setAttribute('aria-label',`${K.p}: ${K.t}. ${C.used?'Already used in this fight':C.ready?'Ready':`${C.n} of ${C.need} charged`}`); b.onclick=clUse; }
function clUse(){ if (!F3||F3.busy) return; const B=F3.B, C=clCharge(B), K=CLS[C.k], b=F3.el.querySelector('.clb'); if (C.used) return toast(`${K.p} is used up for this fight`); if (!C.ready) return toast(`${K.p}: ${K.t.toLowerCase()}. Charge it with ${C.need-C.n} more (${K.what}) this week`);
  if (C.k==='sage'){ if (F3.cl) return toast('Already drawn'); const have=new Set(B.cards.map(c=>c.key)), used=new Set([...Object.values(B.n3||{}).flatMap(t=>t.p||[]),...(B.taken||[]).map(c=>c.key)]), more=B.deck.filter(c=>c.d<=TODAY&&!have.has(c.key)&&!used.has(c.key)).sort((x,y)=>hashN(x.key+TODAY)-hashN(y.key+TODAY)).slice(0,4); if (!more.length) return toast('No more cards to draw. Everything you have is in your hand');
    F3.cl='sage'; F3.B={...B, cards:[...B.cards]}; const H=F3.el.querySelector('.hand'); for (const c of more){ F3.B.cards.push(c); const w=f3Card(c,B,TODAY); w.classList.add('drawn'); w.onclick=()=>f3Tap(c.key); H.appendChild(w); } f3Refan(); if (F3.xc){ F3.xc.fore=F3.xc.seen=true; xcRound(); } }
  else F3.cl=F3.cl?'':C.k;
  b.classList.toggle('on',!!F3.cl); F3.el.style.setProperty('--cc',K.c); F3.el.classList.toggle('clon',!!F3.cl); try { hapHit('hit'); SFX.play(F3.cl?'boom':'tick'); } catch(e){} f3Render(); }
const _f3MountC=f3Mount;
f3Mount=function(B){ const r=_f3MountC(B); try { if (F3&&F3.el) clBtn(B,F3.el); } catch(e){ console.warn('class',e); } return r; };
