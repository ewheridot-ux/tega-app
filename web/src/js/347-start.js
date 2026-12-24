/* ===================== b453: how a season starts, and who tells you what to do next.
   The old lantern story is gone (the user's call, Dec 23 and 24). What is left is plain: the Marshal stands by the fire and says the one most useful
   thing right now; a new season opens with one screen (what is new, who the boss is, what your goals do to him); a new player gets four
   first-day quests. Nothing here pays anything except the four quests, which always did (+10 XP each). ===================== */
/* b431's yearly road became your class (355-class.js). A road picked before then keeps its relic for good. */
const ROADS=[{id:'iron', relic:'belt', areas:['BODY']},{id:'archive', relic:'quill', areas:['MIND']},{id:'vault', relic:'purse', areas:['MONEY']},{id:'garden', relic:'spot', areas:['CONTENT','DATUM']},{id:'city', relic:'banner', areas:['MODEL','SOCIAL']}];
function story(){ const R=R_(); return (R.story ||= {road:{}, seen:{}}); }
function storyRelics(){ return Object.values(story().road||{}).map(id=>(ROADS.find(r=>r.id===id)||{}).relic).filter(Boolean); }

/* ---------- the Marshal: the one most useful thing right now ---------- */
function mrSay(){ const B=(()=>{ try { return wkBoss(); } catch(e){ return {none:1}; } })(), who=B.none?'':vilShort(B), st=(()=>{ try { return setupCard()?setupQuests().find(x=>!x.done):null; } catch(e){ return null; } })();
  if (st) return {k:'setup', due:1, t:({name:'New face. What do I call you?', look:'Pick a look. You can change it later.', lit:'Do one real thing today, then tap its card. That’s your first card.', goal:'Set one goal for the season. The boss at the end gets weaker every time you hit one.'})[st.k]||st.t, b:'DO IT', go:st.go};
  if (!clNow()) return {k:'class', due:1, t:'You’re fighting without a class. Pick one. Each has a move that can turn a night around.', b:'PICK A CLASS', go:'classOpen()'};
  if (!story().seen['s:'+THIS_Q]&&TODAY>=qBounds(THIS_Q)[0]&&daysBetween(qBounds(THIS_Q)[0],TODAY)<21) return {k:'season', due:1, t:`${seaName(THIS_Q)} has started. New boss, new goals. Take a look.`, b:'SEE THE SEASON', go:'seaCard()'};
  const sw=sunWeek(); if (sw&&!dk3().wk[sw]) return {k:'sunday', due:1, t:'It’s deck day. One change: add a card, upgrade one, or retire one.', b:'OPEN MY DECK', go:'sunOpen()'};
  if (B.none) return {k:'none', t:'Nobody to fight yet. Everything you log becomes a card, so log something.', b:'ADD SOMETHING', go:'openQuick()'};
  if (B.dead) return {k:'dead', t:`${who} is down. Next one shows up Monday. Whatever you do until then still counts.`, b:'', go:''};
  if (B.turned){ const Q=q5Quests(B.w).filter(q=>!q.done); return Q.length?{k:'shield', t:`Tonight’s played. “${q5Short(Q[0].text,44)}” is still holding a shield up for him.`, b:'SEE MY WEEK', go:'q5Go()'}:{k:'rest', t:'Tonight’s played. Go to bed. That counts too.', b:'', go:''}; }
  const I=B.intent, n=(B.cards||[]).length, stop=I?v4Stop(I):''; if (!n) return {k:'cards', t:`${who} is waiting and you have no cards. One small thing is enough.`, b:'ADD SOMETHING', go:'openQuick()'};
  const C=clCharge(B); if (C.ready) return {k:'power', due:1, t:`Your ${CLS[clNow()].p} is ready. Use it when it hurts most.`, b:'FIGHT', go:'vsFight()'};
  if (I&&I.k==='open') return {k:'open', due:1, t:`${who} is winded tonight. Your hit counts one and a half times. Bring the big one.`, b:'FIGHT', go:'vsFight()'};
  return {k:'fight', t:I&&stop?`Tonight ${who} ${mrMove(I)}. ${stop.replace(/^./,c=>c.toUpperCase())} stop${I.small?'':'s'} it.`:`${who} is waiting. You have ${n} card${n===1?'':'s'}.`, b:'FIGHT', go:'vsFight()'}; }
function mrMove(I){ return ({heal:`heals ${I.v}`, flood:`heals ${I.v}, a big one`, block:'cuts your hit in half', armour:`takes ${I.v} off your hit`, hide:'makes your strongest card count for nothing', web:'lets only two cards count', lock:'stops pairs from counting', gate:'halves a night with three cards'})[I.k]||'has something planned'; }
function mrOpen(){ const m=mrSay(), f=(window.PXK||{}).marshal_face||PXW.npc_marshal?.src;
  gSheet(`<div class="msh"><div class="msh-t">${f?`<img src="${f}" alt="">`:''}<p class="su-say">“${esc(m.t)}”<small>THE MARSHAL</small></p></div>${m.b?`<button class="btn su-ok" onclick="gSheetClose();${esc(m.go)}">${m.b}</button>`:''}
    <div class="mr-l"><button onclick="gSheetClose();rulesOpen()">How to play</button><button onclick="gSheetClose();classOpen()">My class</button><button onclick="gSheetClose();seaCard()">This season</button></div></div>`); }

/* ---------- a season opens ---------- */
function seaName(q){ return ['','Frost','Bloom','Heat','Harvest'][+q.slice(-1)]; }
const SEA_BG=[,'st_frost','st_bloom','st_heat','st_harvest'], SEA_SAY=[,'Cold, dark, easy to skip. That’s what he’s counting on.','Everything grows. Choose what you water.','Long days and good excuses. Keep going anyway.','Bring in what you planted. Then the year’s last fight.'];
function seaCard(){ const q=THIS_Q, n=+q.slice(-1), SB=(()=>{ try { return seasonBoss(q); } catch(e){ return null; } })(), K=window.PXK||{}, k=sbKey(q), sp=PXW[k+'_still']||PXW[k+'_idle'], O=S.quarters?.[q]?.objectives||[], krs=O.flatMap(o=>o.krs||[]).filter(x=>+x.target>0), P=(()=>{ try { return sqOn(q)?sqPowers(q):[]; } catch(e){ return []; } })(), dl=Math.max(0,daysBetween(TODAY,qBounds(q)[1]));
  if (!story().seen['s:'+q]){ story().seen['s:'+q]=TODAY; _mVer++; S.updatedAt=Date.now(); saveLocal(); scheduleDbWrite(); } document.getElementById('sea5')?.remove();
  const el=document.createElement('div'); el.id='sea5'; el.className='modal q5 sea5'; el.setAttribute('role','dialog'); el.setAttribute('aria-label',seaName(q)+' season');
  el.innerHTML=`<div class="q5-in"><div class="q5-top" style="${K[SEA_BG[n]]?`background-image:url(${K[SEA_BG[n]]})`:''}">${sp?`<span class="sea5-b" style="background-image:url(${sp.src});background-size:${(sp.n||1)*100}% 100%"></span>`:''}<button class="q5-x" onclick="this.closest('#sea5').remove()" aria-label="Close">✕</button></div>
    <small>${dl} DAYS LEFT</small><h2>${seaName(q)}</h2><p class="q5-say">${SEA_SAY[n]}</p>
    ${SB?`<div class="q5-h"><b>THE BOSS</b><span>${esc(SB.n)}</span></div>${P.length?`<ul class="sea5-p">${P.map(p=>`<li>${esc(p.n)}</li>`).join('')}</ul>`:''}<p class="q5-n">He shows up in the last week. Every season goal you hit is a card against him${P.length?', and takes one of his powers away':''}.</p>`:''}
    <div class="q5-h"><b>YOUR GOALS</b><span>${krs.length?`${krs.filter(x=>krHit(x)).length} of ${krs.length} hit`:'none yet'}</span></div>
    <button class="btn q5-f" onclick="document.getElementById('sea5').remove();go('quarter')">${krs.length?'SEE MY GOALS':'SET MY GOALS'}</button></div>`;
  document.body.appendChild(el); }

/* b442 (App Store, phase 2): a new player plays first and sets up through four first-day quests.
   Players who already have days (you) never see them. +10 XP each, counted from S.setup.q like every other XP source. */
const SETUP_XP=10, HERO_LOOKS=['look_h1','look_h2','look_h3','look_h4','look_h5','look_h6','look_h7','look_h8','town0','town3','town2','town4'], CLASS_LOOKS={titan:'look_c_titan',maker:'look_c_maker',sage:'look_c_sage',star:'look_c_star',monk:'look_c_monk',tycoon:'look_c_tycoon'};
/* a class's outfit is yours from rank II */
function lookOpen5(L){ const k=Object.keys(CLASS_LOOKS).find(x=>CLASS_LOOKS[x]===L); return k?clRank(k)>=1:HERO_LOOKS.includes(L)||/^town[0-5]$/.test(L); }
const lookAll=()=>[...HERO_LOOKS,'town1','town5',...Object.values(CLASS_LOOKS)];
function heroName(){ return String((S.me&&S.me.name)||ME.name||(S.fresh?'Newcomer':'Tega')); }
function setupHistory(){ let xp=0; try { xp=computeXP0() - Object.keys((S.setup&&S.setup.q)||{}).length*SETUP_XP; } catch(e){}
  return Object.keys(S.days||{}).length>=3 || !!S.hadSeed || (S.wins||[]).length>=3 || Object.keys(S.weeks||{}).length>=2 || xp>=150; }   // any real history = an established player
function setupState(){ return S.setup || {q:{}}; }   // nothing is saved until a quest is done, so an empty start-up state never marks anyone as new
function setupQuests(){ const st=setupState(), q=st.q||{}, lit=Object.values(S.days||{}).some(d=>(d.top3||[]).some(x=>x.done)||Object.values(d.habits||{}).some(Boolean)), goal=((S.quarters||{})[THIS_Q]?.objectives||[]).length>0;
  return [
    {k:'name', t:'Tell us your name', done:!!q.name, go:'setupName()'},
    {k:'look', t:'Choose your look', done:!!q.look, go:'setupLook()'},
    {k:'lit', t:'Do one real thing and tap its card', done:!!q.lit||lit, go:'setupLit()'},
    {k:'goal', t:'Set your first goal for this season', done:!!q.goal||goal, go:'setupGoal()'} ]; }
function setupMark(k){ const st=(S.setup ||= {q:{}}); st.q ||= {}; if (st.q[k]) return; st.q[k]=TODAY; commit({skipXp:false}); toast('Done. +10 XP'); }
function setupCard(){ if (!dbReady) return ''; const st=setupState(); if (st.done || (!S.setup && setupHistory()) || Object.keys(S.days||{}).length>=3) return ''; const Q=setupQuests();
  if (S.setup) for (const x of Q) if (x.done && !S.setup.q[x.k]) { S.setup.q[x.k]=TODAY; _mVer++; S.updatedAt=Date.now(); saveLocal(); scheduleDbWrite(); }   // ticked by playing, once they've started
  const n=Q.filter(x=>x.done).length; if (n===Q.length && S.setup){ S.setup.done=TODAY; S.updatedAt=Date.now(); saveLocal(); scheduleDbWrite(); setTimeout(()=>toast('First day done. Come back tonight and fight.'),600); return ''; }
  return `<section class="card sec su-c" aria-label="First-day quests"><div class="su-h"><b>FIRST-DAY QUESTS</b><span>${n} of ${Q.length} · +${SETUP_XP} XP each</span></div>
    ${Q.map(x=>x.done?`<div class="su-q su-done"><i aria-hidden="true">✓</i>${esc(x.t)}</div>`:`<button class="su-q su-go" onclick="${x.go}"><i aria-hidden="true"></i>${esc(x.t)}<em>GO</em></button>`).join('')}
    <p class="su-p">Everything else works already: log a day, fight tonight’s villain, look around the Map.</p></section>`; }
function setupName(){ gSheet(`<div class="su-s"><p class="su-say">“New here? Good. I keep the fights fair. What do I call you?”<small>THE MARSHAL</small></p>
  <label for="su-n">Your name</label><input id="su-n" maxlength="18" autocomplete="nickname" value="${esc((S.me&&S.me.name)||'')}" placeholder="Your name">
  <button class="btn su-ok" onclick="setupNameSave()">THAT’S ME</button></div>`); setTimeout(()=>{ try { document.getElementById('su-n').focus(); } catch(e){} },300); }
function setupNameSave(){ const v=(document.getElementById('su-n')?.value||'').trim().slice(0,18); if (!v) return toast('Type a name first'); (S.me ||= {}).name=v; gSheetClose(); setupMark('name'); }
function lookFrame(L){ const s=PXW[L+'_se_walk']; if (!s) return ''; const n=s.n||1, w=s.w||48, h=s.h||48; return `<span class="su-lk-i" style="background-image:url('${s.src}');background-size:${n*100}% 100%;aspect-ratio:${w}/${h}" aria-hidden="true"></span>`; }
function setupLook(){ const cur=(S.me&&S.me.look)||'town0'; gSheet(`<div class="su-s"><p class="su-say">“Pick the one that looks like you. You can change it later.”<small>THE MARSHAL</small></p>
  <div class="su-lk" role="radiogroup" aria-label="Your look">${HERO_LOOKS.filter(L=>PXW[L+'_se_walk']).map((L,i)=>`<button role="radio" aria-checked="${L===cur}" aria-label="Look ${i+1}" class="${L===cur?'on':''}" onclick="setupLookPick('${L}')">${lookFrame(L)}</button>`).join('')}</div>
  ${S.setup&&S.setup.done?`<div class="q5-h"><b>CLASS OUTFITS</b><span>rank II in that class</span></div><div class="su-lk">${Object.entries(CLASS_LOOKS).filter(([,L])=>PXW[L+'_se_walk']).map(([k,L])=>`<button aria-label="${CLS[k].n} outfit${lookOpen5(L)?'':', locked'}" class="${L===cur?'on':''} ${lookOpen5(L)?'':'lkd'}" onclick="${lookOpen5(L)?`setupLookPick('${L}')`:`toast('Beat ${CL_RANK[1]} villains as a ${CLS[k].n} to wear this')`}">${lookFrame(L)}<small>${CLS[k].n}</small></button>`).join('')}</div>`:''}
  <button class="btn su-ok" onclick="setupLookKeep()">KEEP THIS LOOK</button></div>`); }
function setupLookPick(L){ if (!lookOpen5(L)) return; (S.me ||= {}).look=L; lookApply(); S.updatedAt=Date.now(); saveLocal(); scheduleDbWrite(); setupLook(); }
function setupLookKeep(){ (S.me ||= {}).look ||= 'town0'; lookApply(); gSheetClose(); setupMark('look'); }
function lookApply(){ const L=S.me&&S.me.look, s=L&&PXW[L+'_se_walk']; if (!s) return; const town=lookAll().some(x=>PXW.me_walk===PXW[x+'_se_walk']) || (PXW.me_walk && PXW.me_walk.src===PXW.town0_se_walk?.src); if (!town) return;   // your own sprites always win
  if (PXW.me_walk===s) return; PXW.me_walk=s; PXW.me_side=Object.assign({}, s, {n:1}); _mVer++; }
function setupLit(){ window.scrollTo({top:0, behavior:'smooth'}); toast('Done something today? Tap its card under TODAY. Every tick is a card for tonight.'); }
/* your first goal: one small, countable aim that ticks itself from what you log; the number fits the days left in the season */
const FIRST_GOALS=[
  {k:'body', a:'BODY', track:'fitness', t:'Move every week', kr:'Gym sessions', src:'gym', per:3},
  {k:'mind', a:'MIND', track:'personal', t:'Read most days', kr:'Days you read', src:'habit:read', per:4},
  {k:'money', a:'MONEY', track:'financial', t:'Know where my money goes', kr:'Days you logged spending', src:'habit:expense', per:4} ];
let suGoalPick='body';
function suGoalDays(){ return Math.max(1, daysBetween(TODAY, qRange(THIS_Q)[1])+1); }
function suGoalTarget(g){ return Math.max(1, Math.round(g.per*suGoalDays()/7)); }
function setupGoal(){ const d=suGoalDays(); gSheet(`<div class="su-s"><p class="su-say">“One goal for this season. Small is fine. The boss at the end gets weaker every time you hit one.”<small>THE MARSHAL</small></p>
  <div class="su-g" role="radiogroup" aria-label="Your first goal">${FIRST_GOALS.map(g=>`<button role="radio" aria-checked="${g.k===suGoalPick}" class="${g.k===suGoalPick?'on':''}" onclick="suGoalPick='${g.k}';setupGoal()"><small>${g.a}</small><b>${esc(g.t)}</b><span>${esc(g.kr)}: ${suGoalTarget(g)} in ${d} day${d===1?'':'s'}</span></button>`).join('')}</div>
  <button class="btn su-ok" onclick="setupGoalSave()">SET THIS GOAL</button></div>`); }
function setupGoalSave(){ const g=FIRST_GOALS.find(x=>x.k===suGoalPick)||FIRST_GOALS[0], Q=(S.quarters[THIS_Q] ||= {objectives:[], review:{}});
  if (!Q.objectives.some(o=>o.first===g.k)) Q.objectives.push({id:uid(), first:g.k, track:g.track, title:g.t, krs:[{id:uid(), text:g.kr, target:suGoalTarget(g), current:0, unit:'', src:g.src}]});
  gSheetClose(); if (S.setup&&S.setup.q&&S.setup.q.goal||S.setup&&S.setup.done) commit({skipXp:true}); else setupMark('goal'); }
