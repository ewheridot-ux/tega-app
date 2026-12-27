/* ===================== b459: one ladder for goals, and the streak as a flame.
   Today's three feed the week, a week goal feeds a season goal, a season goal feeds a year goal, a year goal feeds a 5-Year one. Each goal keeps one link up (`kr` on a week goal, `up` on the rest).
   When a goal and the one above it count the same thing, the one above adds up its children by itself. A finished goal is a gold card (362-clash-week.js).
   Also here: the old doors to things the user threw out (Dec 26) now open what replaced them. ===================== */
codexOpen=function(){ gSheetClose(); go('hall'); }; hallOpen=badgesOpen=bossAll=codexOpen; questLogOpen=function(){ gSheetClose(); go('week'); };
checkEvo=function(){}; bountyChip=function(){ return ''; };

const LD_STOP=/^(the|and|for|with|per|each|every|this|that|from|into|week|weeks|month|months|season|year|days?|times?|more|least|finish|start|make|get|keep|have)$/;
function ldWords(s){ return new Set(String(s||'').toLowerCase().replace(/\([^)]*\)/g,'').match(/[a-z]{3,}/g)?.map(w=>w.replace(/(ies|es|s)$/,'')).filter(w=>!LD_STOP.test(w))||[]); }
function ldLike(a,b){ const A=ldWords(a), B=ldWords(b); let n=0; for (const w of A) if (B.has(w)) n++; return n; }
function ldKRs(o){ return (o?.objectives||[]).flatMap(o=>(o.krs||[]).filter(k=>+k.target>0).map(k=>({k,o}))); }
/* everything one level up that this goal could feed */
function ldUps(lv,at){ return lv==='q'?ldKRs((S.years||{})[at.slice(0,4)]).map(({k,o})=>({id:k.id,t:k.text,track:o.track,s:o.title,ok:krHit(k)})):(S.vision?.milestones||[]).filter(m=>String(m.year)>=at).map(m=>({id:m.id,t:m.text,track:m.track,s:String(m.year),ok:!!m.done})); }
function ldUp(lv,at,k){ return k.up?ldUps(lv,at).find(u=>u.id===k.up)||null:null; }
/* a link nobody made yet: the one above that talks about the same thing, or the only one in that area */
function ldAuto(){ let on=0; try { const go1=(lv,at,L)=>{ for (const {k,o} of L){ if (k.up||k.upOff) continue; const U=ldUps(lv,at).filter(u=>!u.ok), same=U.filter(u=>u.track===o.track), R=U.map(u=>({u,s:ldLike(k.text,u.t)*2+(u.track===o.track?1:0)})).sort((a,b)=>b.s-a.s)[0]; const u=R&&R.s>=3?R.u:same.length===1?same[0]:null; if (u){ k.up=u.id; on++; } } }; go1('q',THIS_Q,ldKRs((S.quarters||{})[THIS_Q])); go1('y',THIS_Y,ldKRs((S.years||{})[THIS_Y])); } catch(e){ console.warn('ladder',e); } return on; }
const ldUnit=k=>(k.unit||'')+'|'+(String(k.text||'').toLowerCase().match(/\d[\d,.]*\s*k?\s+([a-z]{3,})/)||[])[1];
function ldKids(id){ const o=[]; for (const [q,Q] of Object.entries(S.quarters||{})) for (const x of ldKRs(Q)) if (x.k.up===id) o.push({...x,q}); return o; }
/* same thing counted at both levels: the year is at least the sum of its seasons. It only ever goes up */
function ldFeed(){ let on=0; try { for (const {k} of ldKRs((S.years||{})[THIS_Y])){ if (k.src||krDataKey(k)||+k.target<=1) continue; const C=ldKids(k.id).filter(c=>c.q.startsWith(THIS_Y)&&+c.k.target>1&&(k.unit||'')===(c.k.unit||'')&&ldLike(c.k.text,k.text)>0); if (!C.length) continue; const n=C.reduce((a,c)=>a+Math.min(+c.k.target,+c.k.current||0),0); if (n>(+k.current||0)){ k.current=n; on++; } } } catch(e){} return on; }
function ldSync(){ const n=ldAuto()+ldFeed(); if (n){ _mVer++; S.updatedAt=Date.now(); saveLocal(); scheduleDbWrite(); } }
/* choose what a goal feeds */
function ldOpen(lv,at,id){ const L=lv==='q'?ldKRs((S.quarters||{})[at]):ldKRs((S.years||{})[at]), x=L.find(x=>x.k.id===id); if (!x) return; const U=ldUps(lv,at).sort((a,b)=>(b.track===x.o.track)-(a.track===x.o.track)); gSheet(`<div class="ld td1"><h2 class="g-sh-t">${esc(k6GoalNm(x.k.text))}</h2><h3 class="k6h">${lv==='q'?'Which year goal does it feed?':'Which 5-Year goal does it feed?'}</h3><div class="ld-l">${U.map(u=>`<button class="${x.k.up===u.id?'on':''}" onclick="ldSet('${lv}','${at}','${id}','${u.id}')"><b>${esc(k6GoalNm(u.t))}</b><small>${esc(u.s||'')}</small></button>`).join('')||`<p>Nothing up there yet.</p>`}</div><div class="row" style="gap:8px;margin-top:12px"><button class="btn ghost" onclick="gSheetClose();plOpen('${lv==='q'?'y':'v'}','${at.slice(0,4)}')">ADD ONE</button>${x.k.up?`<button class="btn ghost" onclick="ldSet('${lv}','${at}','${id}','')">NO LINK</button>`:''}</div></div>`); }
function ldSet(lv,at,id,up){ const x=(lv==='q'?ldKRs(S.quarters[at]):ldKRs(S.years[at])).find(x=>x.k.id===id); if (!x) return; if (up){ x.k.up=up; delete x.k.upOff; } else { delete x.k.up; x.k.upOff=1; } ldFeed(); _mVer++; commit({skipXp:true}); gSheetClose(); render(); }
/* the climb on every goals page: where this level sits, and how each one is doing */
function ldAll(){ const pct=L=>L.length?Math.round(L.filter(Boolean).length/L.length*100):0, wk=week(THIS_WEEK), d=S.days[TODAY]||{}, R=[['today','TODAY',pct((d.top3||[]).filter(t=>(t.text||'').trim()).map(t=>t.done))],['week','WEEK',pct(weekInits(THIS_WEEK).map(i=>!!wk.inits[i.id]))],['quarter','SEASON',pct(ldKRs((S.quarters||{})[THIS_Q]).map(x=>krHit(x.k)))],['year','YEAR',pct(ldKRs((S.years||{})[THIS_Y]).map(x=>krHit(x.k)))],['vision','5-YEAR',pct((S.vision?.milestones||[]).map(m=>m.done))]]; return R; }
const ldGo=k=>`${k==='week'?'curWeek=THIS_WEEK;':k==='quarter'?'curQ=THIS_Q;':k==='year'?'curY=THIS_Y;':''}go('${k}')`;
function ldBar(v){ const R=ldAll();
  return `<nav class="ldb gtabs" data-noswipe aria-label="Your goals, from today to five years">${R.map(([k,n,p])=>`<button class="${v===k?'on':''}" onclick="${k==='week'?'curWeek=THIS_WEEK;':k==='quarter'?'curQ=THIS_Q;':k==='year'?'curY=THIS_Y;':''}go('${k}')" aria-label="${n}, ${p}% done"><i><u style="height:${p}%"></u></i><b>${n}</b></button>`).join('')}</nav>`; }
goalsTabs=function(){ return ldBar(view); };

/* ---------- the flame ---------- */
function flImg(t,s){ const F=(window.PXC||{}).flames; return F?`<i class="fl-i t${t}" style="--s:${s||64}px;background-image:url(${F})"></i>`:''; }
function flameOpen(){ const F=flame(), run=vilRun(THIS_WEEK), sl=shieldsLeft(), at=FLAME[F.t][0], p=F.next?Math.max(4,(F.n-at)/(F.next[0]-at)*100):100, D=[...Array(28)].map((_,i)=>addDays(TODAY,i-27)); gSheet(`<div class="fls"><div class="fls-h">${flImg(F.t,128)}<div><b>${F.n}</b><span>day${F.n===1?'':'s'}</span><em>${F.nm}</em></div></div>
    <div class="fls-p"><i><u style="width:${p}%"></u></i><span>${F.next?`${F.next[1]} at ${F.next[0]} days`:'The hottest it gets'}</span></div>
    <div class="fls-r"><div><b>+${F.t}</b><span>on every hit you land</span></div><div><b>+${2*Math.min(5,run)}</b><span>health, ${run} villain${run===1?'':'s'} beaten in a row</span></div><div><b>${sl}</b><span>shield${sl===1?'':'s'} left</span></div></div>
    <div class="fls-d">${D.map(d=>`<i class="${dayActive(d)?'on':(S.shieldUsed||{})[d]?'sh':dayOn(d)?'on':''} ${d===TODAY?'td':''}"></i>`).join('')}</div>
    <p class="help keep note">Do anything real and it grows. Miss a day and it drops one step, never to nothing. A shield holds it.</p>
    ${sl<3?`<button class="btn ghost" style="width:100%;margin-top:10px" onclick="gSheetClose();shopTab='p';go('market')">GET A SHIELD</button>`:''}</div>`); }

/* ---------- once the save is in ---------- */
{ const t=setInterval(()=>{ try { if (S&&S.days&&_dbSettled){ clearInterval(t); ldSync(); } } catch(e){} },400); setTimeout(()=>{ try { ldSync(); } catch(e){} },4000); }
{ const f=commit; commit=function(){ try { ldFeed(); } catch(e){} return f.apply(this,arguments); }; }
