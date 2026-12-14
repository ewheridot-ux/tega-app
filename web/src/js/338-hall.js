/* ===================== b413: the Hall (#27) — retired cards hang as banners from the rafters, coloured by class, with how many times you played them.
   A card earns a banner once it has been played 7+ times (Gym+ or better), and retires when
   · its goal is done: a weekly quest whose key result reached 100%, or a side quest you finished, or
   · it has not been played for 8 weeks (it comes back to your deck the day you play it again).
   Worked out from what you did, nothing stored; it never changes XP, gold or any fight. ===================== */
const HALL_IDLE=56, HALL_MIN=7;
const HALL_K={STR:'#c8323c',DEX:'#c86a1c',INT:'#2f5fc8',CHA:'#b83a94',WIS:'#6a44c8',LUCK:'#1f8a4e',X:'#5a5a6e'};
function hallGoalDone(k){ const [kind,...r]=k.split('|'), t=r.join('|');
  if (kind==='side') return (S.quests||[]).some(q=>q.done&&String(q.text||'').toLowerCase().slice(0,24)===t);
  if (kind==='weekly'){ for (const i of [...(S.weeklyTemplate||[]),...(S.tplOld||[])]) if (String(i.text||'').toLowerCase().slice(0,24)===t){ const K=qKR(i); if (K&&krPct(K.k)>=1) return true; } }
  return false; }
function hallList(){ return rpgC('hall',()=>{ const M=mastMap(), out=[], cut=addDays(TODAY,-HALL_IDLE);
  for (const [k,L] of Object.entries(M)){ if (L.length<HALL_MIN) continue; const last=L[L.length-1], done=hallGoalDone(k);
    if (!done && last>cut) continue;
    const c=evoCard(k)||actionsIn(addDays(last,-1),last).filter(e=>mastKey(e)===k).pop(); if (!c) continue;
    out.push({k,c,n:L.length,first:L[0],last,why:done?'done':'rest',t:evoTierU(L.length)}); }
  return out.sort((a,b)=>b.last.localeCompare(a.last)||b.n-a.n); }); }
function hallMon(d){ return new Date(d+'T12:00').toLocaleDateString('en-US',{month:'short'}).toUpperCase(); }
function hallSpan(h){ const y=h.last.slice(0,4); return (hallMon(h.first)===hallMon(h.last)&&h.first.slice(0,4)===y?hallMon(h.last):hallMon(h.first)+'–'+hallMon(h.last))+' '+y; }
function hallCardH(h){ return btCard({...h.c,rar:'R',evoT:h.t},0,1,wkBoss()); }
function hallOpen(){ const L=hallList();
  gSheet(`<div class="hl"><div class="hl-t">THE HALL</div><div class="hl-s">CARDS YOU'VE RETIRED</div><div class="hl-raft"></div>
    ${L.length?`<div class="hl-row">${L.map((h,i)=>`<button class="hl-bn" style="--bc:${HALL_K[h.c.st]||HALL_K.X};--sw:${(i%3)*.7}s" onclick="hallCard(${i})" aria-label="${esc(evoName(h.c,h.t))}, ${h.n} plays"><i class="hl-rod"></i><div class="hl-tr"><div class="hl-in"><div class="hl-c">${hallCardH(h)}</div><b class="num">${h.n}</b><small>PLAYS</small><em>${hallSpan(h)}</em></div></div></button>`).join('')}</div>`
      :`<div class="hl-e"><b>NO BANNERS YET</b>A card played ${HALL_MIN}+ times gets a banner here when its goal is done, or after ${HALL_IDLE/7} weeks without playing it.</div>`}</div>`); }
function hallCard(i){ const h=hallList()[i]; if (!h) return hallOpen(); const d=x=>new Date(x+'T12:00').toLocaleDateString('en-US',{month:'short',day:'numeric',year:'numeric'});
  gSheet(`<div class="hl hl-one" style="--bc:${HALL_K[h.c.st]||HALL_K.X}"><button class="hl-back" onclick="hallOpen()">‹ THE HALL</button>
    <div class="hl-big">${hallCardH(h)}</div><div class="hl-nm">${esc(evoName(h.c,h.t).toUpperCase())}</div>
    <div class="hl-why">${h.why==='done'?'RETIRED · GOAL DONE':`RESTING · BACK THE DAY YOU PLAY IT`}</div>
    <div class="hl-st"><div><b class="num">${h.n}</b><span>plays</span></div><div><b class="num">${['','NEW','HABIT','ROUTINE','MASTERED'][h.t]}</b><span>reached</span></div></div>
    <div class="hl-dt"><span>First</span><b>${d(h.first)}</b><span>Last</span><b>${d(h.last)}</b></div></div>`); }
