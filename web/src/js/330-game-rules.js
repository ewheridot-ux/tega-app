/* ===================== b349: the game — one rules table, an action stream, the weekly / season / yearly ladder =====================
   Every log in the app is an action with an area and a power (the action table below). XP is paid by the action itself (unchanged);
   the card is the action's second life: you play it against this week's villain. Money goals are money quests, not bosses. */
const RULES={ bombP:25, dailyP:3, checkinP:2, closeP:2, winP:4, mainP:15, weeklyP:10, sideP:{S:5,M:15,B:40}, gymP:12, prP:5, deadlineP:10, castP:8, optP:10, jobP:35,
  hand:8, handPer5:1, fadeDays:3, weak:2, cap:4, titleX:.1, wkHpPct:.6, wkHpMin:40, p3Hp:.36, v4Hp:.6, tnHp:.33, tnStat:.35, tnGr:.4, tnUp:1.13, tnDown:.78, tnMax:6, tnCl:1.04, shields:3, shieldPct:.16, shieldHp:.05, statStep:5, statMax:5, statHp:.8, sqHp:1.7, sqHide:.25, sqWind:.25, sqHeal:.12, sideHp:1.5, sideNights:3, sideDays:14, sideRest:28, sideCard:20, finP:10, finAlly:6, healPct:.05, armorMax:8, brokenX:2, mainHp:1.1, escape:1.2, wkXP:100, yrXP:1000, seasonPct:.7, yearPct:.7, yearWin:['12-15','01-14'] };
const YEAR_BOSS={n:'The Old Year', ic:'⌛', c:'#ffd36b', t:'Everything you said you would do'};
function areaOfTrack(t){ const a=AREAS.find(x=>(x.tracks||[x.track]).includes(t)); return a?a.k:'MIND'; }
function areaOf(k){ return AREAS.find(a=>a.k===k)||AREAS[AREAS.length-1]; }
function habitArea(h){ if (h.area) return h.area; if (/read|study|learn/i.test(h.name||'')) return 'MIND'; const n=((h.name||'')+' '+(h.id||'')).toLowerCase();
  const G=[[/gym|lift|run|yoga|walk|stretch|workout/,'fitness'],[/post|film|content|art|guitar|draw|music|paint/,'content'],[/expense|money|budget|spend|save/,'financial'],[/bench|datum|grill|craft|cast/,'grillz'],[/call|friend|family|hang/,'relationships']];
  const m=G.find(([r])=>r.test(n)); return areaOfTrack(m?m[1]:'personal'); }
function areaStat(a){ return Object.keys(T_STAT).find(k=>T_STAT[k].includes(a))||''; }
/* b349: one villain per stat, not per category — the week's villain is your weakest stat, and every card that feeds that stat hits it ×2 */
const STAT_VIL={STR:{k:'warden', n:'The Iron Warden', ic:'🗿', t:'Keeper of the Gate', lore:'A stone sentinel that grows every week you skip the work.', home:'BODY'},
  DEX:{k:'datum', home:'DATUM'}, INT:{k:'hustle', home:'MIND'}, WIS:{k:'mind', home:'MIND'}, CHA:{k:'social', home:'SOCIAL'},
  LUCK:{k:'leak', n:'The Leak', ic:'🕳️', t:'Drain of the Small Purchases', lore:'It lives in the gaps of your budget and drinks a little every day nobody looks.', home:'MONEY'}};
const INT_RE=/^(Lesson|Quiz|Taught|Proof)|flashcards|\b(read|study|learn)/i;
function cardStat(e){ if (e.area==='MIND' && (e.int || INT_RE.test(e.l))) return 'INT'; return areaOf(e.area).st||areaStat(e.area)||'WIS'; }
function villain(st){ const V=STAT_VIL[st]||STAT_VIL.WIS, B=ABOSS[V.k], A=areaOf(V.home), S0=STATS.find(x=>x[0]===st)||[st,'',st];
  return B?{k:V.k, n:B.name, ic:B.ic, t:B.title, lore:B.lore, st, sn:S0[2], area:A.k, c:B.c||A.c}:{k:V.k, n:V.n, ic:V.ic, t:V.t, lore:V.lore, st, sn:S0[2], area:A.k, c:A.c}; }
function vilArt(v, pct, dead){ try { const A={datum:golemArt, content:algoArt, social:hermitArt, mind:fogArt}[v.k]; if (A) return bossArtFor(v.k, pct, dead, A);
    if (PXW[v.k+'_idle']) return pxOn() ? bossSprite(v.k, {hp:dead?0:Math.max(1,pct*100), max:100, pct}, 0) : `<img class="bossimg ${dead?'dead':''}" style="image-rendering:pixelated" src="${(PXW[v.k+'_still']||PXW[v.k+'_idle']).src}" alt="">`; } catch(e){}
  return `<div class="cf-ic">${dead?'💀':v.ic}</div>`; }
function actionsIn(a,b){ return rpgC('act:'+a+'|'+b,()=>{ const E=[], P=RULES, add=(d,l,dmg,area,crit,kind)=>{ d=String(d||'').slice(0,10); if (d&&d>=a&&d<=b&&d<=TODAY&&dmg>0) { const e={d, l:String(l||'').slice(0,42), dmg:Math.round(dmg), area, crit:crit?1:0, int:area==='MIND'&&intK, kind:kind||cardKind(l,area)}; e.st=cardStat(e); E.push(e); } }; let intK=0;
  const AK={hustle:'MIND',datum:'DATUM',content:'CONTENT',social:'SOCIAL',mind:'MIND'}, months=[...new Set([a.slice(0,7), b.slice(0,7)])];
  for (const k of Object.keys(ABOSS)) for (const m of months) for (const e of aBossEvents(k,m)) if (!e.heal && !/^(Clear day|Perfect day)$/.test(e.l)){ intK=k==='hustle'||(k==='mind'&&/ \d+(h|m|min)/.test(e.l)); add(e.d, e.l, e.dmg, AK[k]||'MIND', e.crit); intK=0; }
  for (let d=a; d<=b && d<=TODAY; d=addDays(d,1)){ const D=S.days[d]; if (!D) continue;
    if (d>=weekMonday(R_().armorFrom||'9999-W99')){ const sl=D.checkin?.sleep, hh=(S.health||{}).sleep?.[d]; if ((sl!=null&&sl>=3)||(sl==null&&hh>=7)) add(d,'Slept well',P.dailyP,'MIND',0,'daily'); if (D.gentle) add(d,'Rest day',P.dailyP,'MIND',0,'daily'); }   /* b401: rest is a real card — 7h+ sleep and a rest day each deal one */
    for (const h of S.habits||[]) if ((D.habits||{})[h.id]) add(d, h.name, P.dailyP, habitArea(h), 0, h.id==='gym'?'gym':h.id==='datum'?'bench':h.id==='content'?'post':/read/i.test(h.name)?'lesson':'daily');
    if (D.checkin) add(d, 'Check-in', P.checkinP, 'MIND', 0, 'checkin'); if (D.close?.at) add(d, 'Day closed', P.closeP, 'MIND', 0, 'close');
    for (const t of D.top3||[]) if (t.done && (t.text||'').trim()) add(d, t.text, P.mainP, areaOfTrack(t.track), 0, 'main'); }
  for (const x of S.wins||[]) add(x.d, x.text, P.winP, 'MIND', 0, 'win');
  for (const x of (R_().counters||[])){ const n0=E.length; add(x.d, (x.ins?'Insight · ':'Counter · ')+vilShort(villain(x.st)), 30, 'MIND', 0, 'counter'); if (E.length>n0) E[E.length-1].vs=x.k; }   /* b357: CBT counter cards */
  for (const q of S.quests||[]) if (q.done) add(q.done, q.text||'Side quest', P.sideP[q.size]||5, areaOfTrack(q.track), q.size==='B', 'side');
  for (let w=isoWeek(a), i=0; weekMonday(w)<=b && i<60; w=weekShift(w,1), i++){ const wk=S.weeks?.[w]; if (!wk) continue; const end=addDays(weekMonday(w),6);
    for (const it of weekInits(w)) if (wk.inits?.[it.id]) add((wk.initAt||{})[it.id]||(end<TODAY?end:TODAY), it.text, P.weeklyP, areaOfTrack(it.track), 0, 'weekly'); }
  try { for (const g of G_().sessions) add(g.d, 'Gym session', P.gymP+(g.prs||[]).length*P.prP, 'BODY', (g.prs||[]).length>0, 'gym'); } catch(e){}
  try { for (const c of S.money.checks) if (c.got) add(c.gotOn, 'Paid '+money0(+c.amt||0), Math.min(40, 10+Math.round((+c.amt||0)/200)), 'MONEY', 1, 'paid'); } catch(e){}
  try { for (const h of cardHits()) add(h.d, 'Debt paid '+money0(h.amt), Math.min(40, 10+Math.round(h.amt/50)), 'MONEY', h.amt>=500, 'debt'); } catch(e){}
  try { for (const e of liveE()){ if (e.t==='job') add(e.start, 'Booked: '+(e.c||'job'), P.jobP, 'MODEL', 1, 'booking'); else if (e.t==='option') add(e.start, 'Option'+(e.c?': '+e.c:''), P.optP, 'MODEL');
    else if (['casting','fitting','test','selftape','digitals'].includes(e.t)) add(e.start, (e.t==='casting'?'Casting':e.t[0].toUpperCase()+e.t.slice(1))+(e.c?': '+e.c:''), P.castP, 'MODEL'); } } catch(e){}
  try { gigActs(add, P); } catch(e){}   // b427: Gigs, the general work area
  try { for (const x of S.dl||[]) if (x.done) add(x.done, x.text||'Deadline', P.deadlineP, areaOfTrack({datum:'grillz',money:'financial',tax:'financial'}[x.type]||x.track||x.type), 0, 'deadline'); } catch(e){}
  return E.sort((x,y)=>y.d.localeCompare(x.d)); }); }
function cardKind(l,area){ l=String(l||''); return /bomb/i.test(l)?'bomb':/^(Lesson|Quiz|Taught|Proof)|flashcard/i.test(l)?'lesson':/^Bench|Delivered|→/.test(l)?'bench':/^(Post|Idea|Art|Guitar)/.test(l)?'post':/^(Met |Hangout|Called)/.test(l)||area==='SOCIAL'?'hangout':area==='BODY'?'gym':/review/i.test(l)?'weekly':/^(Paid|Shipped)/.test(l)?'paid':'daily'; }
function pxImg(k, cls){ const S=PXW[k]; return S?`<img class="${cls||'px-i'}" src="${S.src}" alt="">`:''; }
function wkPower(a,b,st){ return actionsIn(a,b).reduce((s,e)=>s+(!st||e.st===st?e.dmg:0),0); }
function wkVillainArea(w){ return rpgC('wva:'+w,()=>{ const pick=S.weeks?.[w]?.vil; if (pick && STAT_VIL[pick]) return pick;   /* b381: you chose it in the Sunday review */
  const m=weekMonday(w); let best=null;
  for (const [k] of STATS){ const base=wkPower(addDays(m,-56),addDays(m,-1),k)/8; if (base<=0) continue; const r=(wkPower(addDays(m,-14),addDays(m,-1),k)/2)/base; if (!best||r<best[1]) best=[k,r]; }
  return best?best[0]:'WIS'; }); }
function wkBoss(w){ w=w||THIS_WEEK; return rpgC('wk:'+w,()=>{ const m=weekMonday(w), end=addDays(m,6); if (end<WEEKLY_START) return {none:1, w, m, end, dead:false};
  const V=villain(wkVillainArea(w)), area=V.area, prev=weekShift(w,-1), pb=addDays(weekMonday(prev),6)>=WEEKLY_START?wkBoss(prev):null, esc=!!(pb&&!pb.dead&&pb.st===V.st);
  if (p3On(w)) return wkBoss3(w,V,pb);   /* b419: the nightly turn — see 343-fight3.js */
  /* b385: from the week this ships, the villain has one rule per action: weekly QUESTS break its ARMOR, TOP 3 deal the DAMAGE, and everything else you log CHARGES your hits.
     When the last plate breaks it's BROKEN and Top 3 hit ×2. Weeks before stay on the old rules so no past win (or its XP) ever changes. */
  const NEW=w>=(R_().armorFrom ||= weekShift(THIS_WEEK,1));   /* starts next Monday, so a week in progress never changes */
  let adj=1; if (NEW){ const rec=[]; let x=prev; for (let k=0;k<4;k++){ if (addDays(weekMonday(x),6)<WEEKLY_START) break; const b=wkBoss(x); if (b.none) break; if (!b.sheltered) rec.push(!!b.dead); x=weekShift(x,-1); }
    adj=rec.length>=4&&rec.filter(Boolean).length>=3?1.15:rec.length>=2&&!rec[0]&&!rec[1]?.85:1; }   /* aim: you win about 6 weeks in 10 */
  /* b407: from the economy cutover the villain tunes itself to you — every win makes the next one 8% tougher, every loss 15% easier, so whoever you are you win about 7 weeks in 10 (a sheltered week changes nothing) */
  const ECON=NEW&&w>=(R_().econFrom ||= weekShift(THIS_WEEK,1)); if (ECON&&pb&&!pb.none&&pb.NEW) adj=Math.min(3,Math.max(.6,(pb.adj||1)*(pb.sheltered?1:pb.dead?1.08:.85)));
  const tier=({hard:1.2,easy:.85}[S.weeks?.[w]?.vilTier]||1);
  const base=NEW ? actionsIn(addDays(m,-28),addDays(m,-1)).filter(e=>e.kind==='main').reduce((a,e)=>a+e.dmg,0)/4*RULES.mainHp
                 : wkPower(addDays(m,-28),addDays(m,-1))/4*RULES.wkHpPct;
  const max=Math.max(RULES.wkHpMin, Math.round(base*adj*(esc&&!NEW?RULES.escape:1)*tier));
  const P=R_().played||{}, seen={}, cards=[], plays=[];
  const Q=weekInits(w), WK=S.weeks?.[w]||{}, A=NEW?Math.min(RULES.armorMax, Q.length):0, brk=[];
  for (const i of Q.slice(0,A)){ let done=!!(WK.inits||{})[i.id]; if (!done&&i.src){ try { done=(wkProg(w,i)||0)>=wkTargetOf(i,w); } catch(e){} } if (!done) continue;
    const key='w|q|'+i.id, p=P[key], c={d:TODAY<end?TODAY:end, l:'⚔ '+String(i.text).replace(/\s*\([^)]*\)\s*$/,'').slice(0,38), dmg:0, area:areaOfTrack(i.track), armor:1, kind:'quest', st:'', key, rar:'E'};
    if (p) plays.push({on:p.on, t:p.t||0, dmg:0, c}); else brk.push(c); }
  /* b402: no punishment spiral (new-rule weeks) — an escaped villain no longer comes back +20%, it heals once at most while you're away, and coming back after 2+ empty days deals a gold COMEBACK attack worth two Top 3s */
  const cbs=[]; if (NEW){ const cbD=2*(actionsIn(addDays(m,-28),TODAY).find(e=>e.kind==='main')?.dmg||RULES.mainP); for (let d=m; d<=end && d<=TODAY; d=addDays(d,1)){ if (dayYou(addDays(d,-1))||dayYou(addDays(d,-2))) continue; if (d!==TODAY && !dayYou(d)) continue;
    const key='w|cb|'+d, p=P[key], c={d, l:'Welcome back', dmg:cbD, area:V.area, kind:'main', st:'', cb:1, key, rar:'L', ty:'attack'}; if (p) plays.push({on:p.on, t:p.t||0, dmg:Math.round(cbD*(+p.x||1)), c}); else cbs.push(c); } }
  for (const e of actionsIn(m,end)){    /* new rules: only Top 3 (and your IF/THEN counter cards) are damage cards */
    const id=e.d+'|'+e.l, n=seen[id]=(seen[id]||0)+1, key='w|'+id+'|'+n, p=P[key], c={...e, key, rar:cardRar(e)}; if (NEW){ c.ty=cardType(c); if (c.ty!=='attack') c.dmg0=c.dmg, c.dmg=0; }
    if (p) plays.push({on:p.on, t:p.t||0, dmg:Math.round(c.dmg*(+p.x||1)), c}); else cards.push(c); }
  if (NEW){ const o={rest:0,focus:1,attack:2}; cards.sort((a,b)=>(o[a.ty]??2)-(o[b.ty]??2)); const at=cards.filter(c=>c.ty==='attack'); cards.splice(0,cards.length,...at,...cards.filter(c=>c.ty!=='attack')); }
  cards.unshift(...brk, ...cbs);
  let hp=max, killedOn='', heals=0, arm=A, brokeOn='', primed=0; const WT=NEW?VWEAK[V.k]:null; const last=TODAY<end?TODAY:end;
  for (let d=m; d<=last; d=addDays(d,1)){ const T=plays.filter(p=>p.on===d).sort((x,y)=>NEW?((x.t||0)-(y.t||0))||((y.c.armor||0)-(x.c.armor||0)):(y.c.armor||0)-(x.c.armor||0));
    for (const p of T){ if (p.c.armor){ if (arm>0){ arm--; if (!arm) brokeOn=d; } p.real=0; if (WT==='break'){ p.real=15; hp=Math.max(0,hp-15); if (hp<=0){ killedOn=d; break; } } continue; } if (NEW&&p.c.ty==='focus'){ primed=Math.min(focusStep(WT,d)>1?3:2,primed+focusStep(WT,d)); p.real=0; continue; } if (NEW&&p.c.ty==='rest'){ p.real=0; if (WT==='rest'){ p.real=10; hp=Math.max(0,hp-10); if (hp<=0){ killedOn=d; break; } } continue; } const sy=NEW?synX(plays,d,!T.some(q=>q!==p&&q.c.ty==='attack'&&(q.t||0)<(p.t||0))):{x:1}; const dm=Math.round(p.dmg*(A&&!arm?RULES.brokenX:1)*(NEW&&primed?1+.5*primed:1)*(WT==='attack'?1.25:1)*sy.x*(NEW&&terrainOf(d)==='blaze'?1.15:1)*(NEW&&p.c.st&&sFocusOf(d)===p.c.st?1.1:1)); if (NEW) primed=0; p.real=dm; hp=Math.max(0,hp-dm); if (hp<=0){ killedOn=d; break; } }
    if (killedOn) break; if (d<TODAY && !T.length && !(S.days[d]||{}).gentle && !(NEW&&shelterAt(d)) && !(NEW&&terrainOf(d)==='rain') && !(NEW&&d>m&&!plays.some(p=>p.on===addDays(d,-1))&&!dayYou(addDays(d,-1))) && !plays.some(p=>p.on===addDays(d,-1)&&((cardKw(p.c)||[])[2]==='stretch'||NEW&&p.c.ty==='rest'))){ const h0=hp, bl=(R_().blocks||{})[d]; hp=Math.min(max, hp+Math.round(max*RULES.healPct*(bl?.5:1))); if (hp>h0) heals++; }   /* b356: on a gentle day the boss rests too */ }
  const live=m<=TODAY&&TODAY<=end, dead=!!killedOn;
  const bf=(R_().bountyFrom ||= THIS_WEEK), bounty=RULES.wkXP+(w>=bf?10*heals:0);   /* b358: the bounty grows 10 XP every night it heals; you lose it if it escapes */
  return {...V, w, m, end, primed, sheltered:NEW&&(()=>{ for (let k=m;k<=end&&k<=TODAY;k=addDays(k,1)) if (shelterAt(k)) return true; return false; })(), shelterNow:NEW&&shelterAt(TODAY), terrain:NEW?terrainOf(TODAY):'clear', syn:NEW?synX(plays,TODAY,!plays.some(q=>q.on===TODAY&&q.c.ty==='attack')):{x:1}, esc, max, hp, pct:hp/max, dead, killedOn, heals, bounty, armor:A, armorLeft:arm, broken:!!(A&&!arm), brokeOn, adj, NEW, cards:dead||!live?[]:cards, plays, live, gone:!live&&!dead&&end<TODAY, left:daysBetween(TODAY,end)}; }); }
/* b395: card types — ATTACK deals damage (Top 3, counters), BREAK cracks armor (weekly quests), FOCUS charges your next Attack +50% (dailies, gym, bench, posts, check-ins, lessons), REST guards tonight and tomorrow from its heal (sleep, stretch, rest). From the week armor started; earlier weeks keep their rules. */
const REST_RE=/sleep|slept|stretch|yoga|meditat|\brest\b|nap\b|sauna|massage|recover|walk/i;
function cardType(c){ if (!c) return 'attack'; if (c.armor) return 'break'; if (c.kind==='main'||c.kind==='counter') return 'attack'; return REST_RE.test(c.l||'')||cartOfOld(c)==='stretch'?'rest':'focus'; }
const CT={attack:{n:'ATTACK',c:'#ffcf4a'},break:{n:'BREAK',c:'#e8dccb'},focus:{n:'FOCUS',c:'#6ff2ff'},rest:{n:'REST',c:'#dfe8ff'}};
/* b396: each villain is weak to one card type (new-rule weeks) — cards of that type glow in your hand */
const VWEAK={warden:'focus', datum:'attack', hustle:'break', social:'attack', mind:'rest', leak:'break', content:'attack'};
const VWEAK_T={attack:'Attacks hit +25%', break:'Each quest also hits for 15', focus:'Focus gives +75%', rest:'Each Rest also hits for 10'};
/* b397: synergies (new-rule weeks) — RESTED: an Attack the day after you played a Rest hits +25%; SECOND WIND: after a hard day (energy 1 or less at check-in or close) your first Attack hits +50% */
function dayYou(d){ const D=S.days?.[d]; if (!D) return false; return !!(D.checkin||D.close||D.gentle||D.shelterStep||(D.top3||[]).some(t=>t.done)||Object.values(D.habits||{}).some(Boolean)||Object.values(R_().played||{}).some(p=>p.on===d)); }   /* b402: did YOU show up that day (not just a bank deposit) */
function dayHard(d){ const D=S.days?.[d]; if (!D) return false; const f=[D.checkin?.feel, D.close?.feel].filter(x=>x!=null); return f.length>0 && Math.min(...f)<=1; }
function synX(plays, d, firstAtk){ const rested=plays.some(q=>q.on===addDays(d,-1)&&q.c.ty==='rest'), wind=firstAtk&&dayHard(addDays(d,-1)); return {x:(rested?1.25:1)*(wind?1.5:1), rested, wind}; }
/* b400: your morning energy sets the terrain (new-rule weeks) — 4 BLAZE: Attacks +15% · 3 or no check-in CLEAR · 2 MIST: Focus +75% · 0–1 RAIN: it can't heal tonight. A low day never makes the fight harder. */
const TERRAIN={blaze:{n:'BLAZE',ic:'☀',c:'#ffcf4a',t:'Attacks +15%',why:'You checked in at full energy.'},mist:{n:'MIST',ic:'🌫',c:'#9fe8ff',t:'Focus gives +75%',why:'A middling-energy day: set up, then strike.'},rain:{n:'RAIN',ic:'🌧',c:'#7fb2ff',t:'It can’t heal tonight',why:'A low-energy day. The rain keeps it from healing — rest is fine.'}};
function terrainOf(d){ const f=S.days?.[d]?.checkin?.feel; return f==null?'clear':f>=4?'blaze':f>=3?'clear':f>=2?'mist':'rain'; }
function focusStep(WT,d){ return 1+(WT==='focus'?.5:0)+(terrainOf(d)==='mist'?.5:0); }
function vWeakTy(B){ return B&&B.NEW?VWEAK[B.k]||null:null; }
function handMax(){ return RULES.hand+Math.floor(levelFor(computeXP())/5)*RULES.handPer5; }
function wkHand(B){ return (B.cards||[]).slice(0,handMax()); }
function critRoll(c){ const L=(leanOn(c.d)?0:Math.max(0,+statNow('LUCK')||0))+((cardKw(c)||[])[0]==='CRIT+'?15:0); return hashN(c.key)%100 < L || gLegCrit(c); }
function playX(c, weakSt, ctx){ let x=cardFade(c.d)*(ctx&&ctx.noCharge?1:chargeX())*cardKwX(c,{B:wkBoss(),...(ctx||{})}); if (c.st===weakSt) x*=RULES.weak; const st=leanOn(c.d)?null:(c.st||areaStat(c.area)); if (st) x*=(1+Math.max(0,+statNow(st)||0)/100)*gCardX(st); if (titleNow()) x*=1+RULES.titleX; x*=wlCardX(); if (critRoll(c)) x*=2; return Math.round(Math.min(RULES.cap,x)*100)/100; }
function weeksFrom(a,b){ const L=[]; for (let w=isoWeek(a), i=0; weekMonday(w)<=b && i<600; w=weekShift(w,1), i++) L.push(w); return L; }
function wkKills(a,b){ return rpgC('wkk:'+a+b,()=>weeksFrom(a,b).map(w=>wkBoss(w)).filter(B=>!B.none&&B.dead)); }
function wkBossXP(){ return wkKills(WEEKLY_START, TODAY).reduce((s,B)=>s+(B.bounty||RULES.wkXP),0); }
function wkPlay(i, tm){ const B=wkBoss(), c=wkHand(B)[i]; if (!c||B.dead||!B.live) return; const R=R_(), sc=!B.NEW&&R.scout===TODAY; let x=playX(c,B.st,{noCharge:B.NEW}); if (tm>1) x=Math.round(Math.min(RULES.cap,x*tm)*100)/100; if (sc){ x=Math.round(Math.min(RULES.cap,x*1.2)*100)/100; delete R.scout; } if (!B.NEW&&(cardKw(c)||[])[2]==='lesson') R.scout=TODAY; (R.played ||= {})[c.key]={on:TODAY, x, t:Date.now()}; commit(); wkAfter(B,[c]); }
function wkPlayAll(){ const B=wkBoss(); if (B.dead||!B.live) return; const RR=R_(), R=(RR.played ||= {}); let H=wkHand(B); if (B.NEW){ const o={break:0,focus:1,rest:2,attack:3}; H=[...H].sort((a,b)=>(o[a.ty||(a.armor?'break':'attack')])-(o[b.ty||(b.armor?'break':'attack')])); } let combo=0, scout=!B.NEW&&RR.scout===TODAY, t0=Date.now(); delete RR.scout;
  for (const c of H){ const k=(cardKw(c)||[])[2]; let x=playX(c,B.st,{combo:k==='gym'?combo:0, noCharge:B.NEW}); if (scout){ x=Math.round(Math.min(RULES.cap,x*1.2)*100)/100; scout=false; } combo=k==='gym'?combo+1:0; if (k==='lesson'&&!B.NEW) scout=true; R[c.key]={on:TODAY, x, t:t0++}; }   /* b357: COMBO chains gym cards, SCOUT boosts the next card */
  if (scout) RR.scout=TODAY; commit(); wkAfter(B,H); }
/* b404: haptic hits — light tap for Focus/Rest, medium for an Attack, heavy for a super-effective / weak-spot / powered hit, a double thud when the armor breaks, a rumble on the kill. Quiet mode silences it. */
function hapKind(B,A,P){ if (A.dead&&!B.dead) return 'kill'; if (B.armor&&B.armorLeft>0&&!A.armorLeft) return 'break';
  const ty=c=>B.NEW?(c.armor?'break':c.ty||'attack'):'attack', atk=P.filter(c=>ty(c)==='attack'); if (!atk.length) return 'light';
  return atk.some(c=>c.st===B.st||(vWeakTy(B)==='attack')||(B.syn&&B.syn.x>1)||(B.terrain==='blaze'))?'heavy':'medium'; }
function hapHit(k){ try { if (a11y('quiet')) return; const h=x=>{ if (window.native?.haptic) nat('haptic',x); else navigator.vibrate?.(x==='light'?10:x==='heavy'?40:x==='success'?[30,40,30]:22); };
  const Q={light:[['light',0]], medium:[['medium',0]], heavy:[['heavy',0]], break:[['heavy',0],['heavy',110]], kill:[['heavy',0],['heavy',120],['heavy',240],['success',420]]}[k]||[['medium',0]];
  for (const [x,t] of Q) t?setTimeout(()=>h(x),t):h(x); } catch(e){} }
function wkAfter(B,P){ P=P||[]; const A=wkBoss(); hapHit(hapKind(B,A,P));
  if (A.dead && !B.dead){ const T=S.weeks?.[A.w]?.vilTier; chestGive('wb:'+A.w, A.n, T==='hard'?2:T==='mid'?1:0); commit({skipXp:true}); sprPlay('hype'); toast(`💀 ${A.n.replace(/^The /,'')} is down · +${A.bounty||RULES.wkXP} XP, chest, trophy`); }
  fightStart({dmg:Math.round(B.hp-A.hp), from:B.pct, tm:window._tmLast||0, c:P.length===1?P[0]:null, n:P.length, crit:P.some(critRoll), weak:P.some(c=>c.st===B.st), luck:P.some(c=>c.st==='LUCK'||c.kind==='paid'), killed:A.dead&&!B.dead}); }
function cardFace(c, act, x, weak){ const f=cardFade(c.d), A=areaOf(c.area), dm=Math.round(c.dmg*Math.min(RULES.cap,f*(x||1)*(c.st===weak?RULES.weak:1)));
  return `<button class="hcard r-${c.rar} ${f<1?'faded':''} ${PXW['frame_'+c.rar]?'framed':''}" onclick="${act}"><span class="tc-in"><span class="tc-r">${RAR[c.rar]}${c.st===weak?' · ×2':''}</span><span class="tc-top"><b class="tc-d num">−${dm}</b>${pxImg('ck_'+(c.kind||'daily'),'tc-ic')}</span><span class="tc-l">${esc(c.l)}</span><small>${pxImg('st_'+String(c.st||'').toLowerCase(),'tc-st')||`<i class="tc-a" style="--ac:${A.c}"></i>`}${c.st||''} · ${c.d===TODAY?'today':nice(c.d)}${f<1?' · fading':''}</small></span></button>`; }
function fightShell(o){ return `<div class="cf ${o.last?'hit':''}" style="--c:${o.c}">
    <div class="cf-opp"><div class="cf-top"><span>${esc(o.tag)}</span><span>${esc(o.state)}</span></div>
      <div class="cf-art" style="${(()=>{ const b=PXW['bg_'+String((SEASON_T[+THIS_Q.slice(-1)]||{}).name||'').toLowerCase()]; return b?`--arena:linear-gradient(#0008,#000c),url(${b.src})`:''; })()}">${o.art}${o.last&&PXW.fx_slash_a?`<i class="cf-slash" style="--fx:url(${PXW.fx_slash_a.src});--n:${PXW.fx_slash_a.n}"></i>`:''}${o.last?`<b class="cf-pop num">−${o.last}</b>`:''}</div>
      <h2 class="cf-n">${esc(o.n)}</h2><div class="cf-hp"><i style="width:${Math.max(o.dead?0:1,Math.round(o.pct*100))}%"></i></div><div class="cf-hpn num">${o.hpT}</div>${o.note?`<div class="cf-back">${o.note}</div>`:''}</div>${o.body}</div>`; }
function wkFightOpen(last){ const B=wkBoss(); if (B.none) return fightOpen(homeBossPick()?.k||'mind'); if (PXW.ui_hpbox) return fightStart(last);
  const H=wkHand(B), x=B.NEW?1:chargeX(), d=S.days[TODAY]||{}, hn=(S.habits||[]).filter(h=>(d.habits||{})[h.id]).length, over=Math.max(0,(B.cards||[]).length-H.length);
  const all=H.reduce((a,c)=>a+Math.round(c.dmg*Math.min(RULES.cap,cardFade(c.d)*x*(c.st===B.st?RULES.weak:1))),0), AN=B.st;
  const body=B.dead?`<div class="cf-won"><b>Beaten ${nice(B.killedOn)}</b><span>A trophy stands in the ${esc(areaOf(B.area).n)} district · next villain Monday</span></div>`
    :H.length?`<div class="cf-bar"><b>Your hand · ${H.length}/${handMax()}</b><span class="cf-chg num">${pxImg('fx_charge','px-i')||'⚡'} ×${x.toFixed(1)} · ${hn}/${(S.habits||[]).length} dailies</span></div>
      <div class="cf-hand">${H.map((c,i)=>cardFace(c,`wkPlay(${i})`,x,B.st)).join('')}</div>${over?`<div class="cf-note">${over} older card${over===1?'':'s'} fell out of your hand</div>`:''}
      ${H.length>1?`<button class="btn cf-all" onclick="wkPlayAll()">Play all · −${all}</button>`:''}`
    :`<div class="cf-empty"><b>No cards in hand</b><span>${esc(AN)} cards (${esc(B.sn)}) hit it ×2</span></div><button class="btn cf-all" onclick="gSheetClose();go('${AREAS.find(a=>a.k===B.area)?.go?.match(/go\('(\w+)'\)/)?.[1]||'today'}')">Go earn cards ›</button>`;
  gSheet(fightShell({c:B.c, last, tag:`Weekly villain · ${B.sn}`, state:B.dead?'Beaten':`${B.left} day${B.left===1?'':'s'} left`, art:vilArt(B,B.pct,B.dead), n:B.n, dead:B.dead, pct:B.pct, hpT:`${Math.round(B.hp)} / ${B.max} HP`,
    note:B.dead?'':`${B.esc?'Escaped last week · +20% HP · ':''}weak to ${esc(AN)} cards · heals 5% each day you don’t play`, body})); }
/* b351: the battle screen — full screen, painted arena, pixel HUD, illustrated cards, hit effects. Weekly villain only; season/year keep their sheets.
   Opens from FIGHT on Today (after the versus intro), the city and the ladder. Everything is drawn from wkBoss(), so it adapts to whoever the villain is. */
const _pxc={}; function pxc(k){ if (!_pxc[k] && PXW[k]){ _pxc[k]=1; let st=document.getElementById('pxc-st'); if (!st){ st=document.createElement('style'); st.id='pxc-st'; document.head.appendChild(st); } st.appendChild(document.createTextNode(`@layer legacy{.pxc-${k}{--px:url(${PXW[k].src})}}`)); } return 'pxc-'+k; }
function pxSheet(k, cls, once, delay){ const P=PXW[k]; if (!P) return ''; const n=P.n||1; return `<span class="pxs ${cls||''}"${delay!=null?` style="animation:btfx ${(n*.1).toFixed(2)}s ${delay}s forwards"`:''}><img src="${P.src}" alt="" style="width:${n*100}%;--n:${n};animation:pxs ${(n*.1).toFixed(2)}s steps(${Math.max(2,n)},jump-none) ${delay||0}s ${once?'1 both':'infinite'}"></span>`; }
const CART={gym:'gym',post:'post',bench:'bench',paid:'paid',bomb:'paid',weekly:'main',lesson:'main',hangout:'checkin',daily:'checkin'};
function cartOf(c){ const l=String(c.l||''); return /stretch|yoga/i.test(l)?'stretch':/^(Top 3|Main|I{1,3}\b)/.test(l)?'main':CART[c.kind]||'checkin'; }
function arenaKey(B){ const h=new Date().getHours(); return B&&B.st==='LUCK'&&PXW.arena_vault?'arena_vault':(h>=19||h<6)&&PXW.arena_night?'arena_night':'arena_forest'; }
function meSky(){ try { const s=charSlot(), a=s&&A_()[s]; return (a&&(a.poster||(avCache().src===BLOBURL+a.id?avCache().poster:'')))||''; } catch(e){ return ''; } }
function meArt(size){ try { return charAnim(size)||avatarSVG(stageOf(levelFor(computeXP())),'hype',size,S.evo||{}); } catch(e){ return ''; } }
function vilShort(B){ return String(B.n||'').replace(/^The /,''); }
function btBoss(B, mode){ const sp=BOSS_SPR[B.k]||B.k, idle=PXW[sp+'_idle']?sp+'_idle':PXW[sp+'_still']?sp+'_still':'';
  if (!idle) return `<span class="bt-bs">${vilArt(B,B.pct,B.dead)}</span>`;
  if (B.dead) return pxSheet(PXW[sp+'_dead']?sp+'_dead':idle,'bt-bs dead',1);
  if (mode==='atk' && PXW[sp+'_attack']) return pxSheet(sp+'_attack','bt-bs atk',1)+pxSheet(idle,'bt-bs after');
  return pxSheet(idle,'bt-bs'); }
/* b395: the type gem — a faceted pixel jewel in a dark setting, one shape + glyph per type */
const CT_GEM={attack:{sh:'M13 1L25 13L13 25L1 13Z', g:'M12 6h2v9h-2zM9 15h8v2H9zM12 17h2v3h-2z', hi:'M13 4L22 13L13 13Z', lo:'M13 13L22 13L13 22Z'},
  break:{sh:'M7 2H19L25 13L19 24H7L1 13Z', g:'M12 5h2v4h-2zM14 9h2v4h-2zM11 13h3v2h-3zM10 15h2v5h-2z', hi:'M7 5H19L23 13H3Z', lo:'M3 13H23L19 21H7Z'},
  focus:{sh:'M13 0L16.5 9.5L26 13L16.5 16.5L13 26L9.5 16.5L0 13L9.5 9.5Z', g:'M11 11h4v4h-4z', hi:'M13 3L15.5 10.5L23 13L13 13Z', lo:'M13 13L23 13L15.5 15.5L13 23Z'},
  rest:{sh:'M13 1A12 12 0 1 1 12.9 1Z', g:'M16 5A8 8 0 1 0 16 21A10 10 0 0 1 16 5Z', hi:'M13 4A9 9 0 0 1 22 13H13Z', lo:'M13 13H22A9 9 0 0 1 13 22Z'}};
const CT_ICON={attack:`......#.......|.....##.......|.....###......|....####..#...|...######.##..|...##########.|..###########.|..####.######.|..###...#####.|..###...####..|...##...###...|....#######...|.....#####....`,
  break:`..##########..|..####.#####..|..###.######..|..####.#####..|..#####.####..|...####.###...|...###.####...|....##.###....|.....#.##.....|......##......`,
  focus:`.......####...|......####....|.....####.....|....####......|...#########..|.......####...|......####....|.....###......|....###.......|...##.........`,
  rest:`.....####.....|...###........|..###.......#.|.###.......###|.###........#.|###...........|###...........|###...........|.###..........|.####.......##|..#####...###.|...#########..|.....#####....`};   /* b395: flame, cracked shield, bolt, moon */
function ctGlyph(ty){ const g=CT_ICON[ty]; if (!g) return ''; const R=g.split('|'), h=R.length, w=Math.max(...R.map(r=>r.length)), u=14/Math.max(w,h), ox=13-w*u/2, oy=13-h*u/2; let o='';
  R.forEach((r,y)=>{ for (let x=0;x<r.length;x++) if (r[x]==='#') o+=`M${(ox+x*u).toFixed(2)} ${(oy+y*u).toFixed(2)}h${u.toFixed(2)}v${u.toFixed(2)}h-${u.toFixed(2)}z`; }); return o; }
/* b398: the Attack gem carries its damage (number gem + a small flame badge on the socket); a powered card (synergy) gets green rays and a green number */
function ctGem(ty,num,syn){ const G=CT_GEM[ty], C=CT[ty]; if (!G) return ''; const gl=ctGlyph(ty), N=num!=null&&ty==='attack';
  const rays=syn?`<circle cx="13" cy="13" r="17.5" fill="#7dffa8" opacity=".2"/>${[...Array(16)].map((_,k)=>`<path d="M13 ${k%2?-3:-6.5} L14.6 0 L11.4 0Z" fill="${k%2?'#c9ffdd':'#7dffa8'}" stroke="#0b0710" stroke-width=".6" transform="rotate(${k*22.5} 13 13)"/>`).join('')}`:'';
  const emb=N?`<g transform="translate(13 -1.4) scale(.4) translate(-13 -13)"><circle cx="13" cy="13" r="12" fill="#0b0710" stroke="#c9973a" stroke-width="2.4"/><g transform="translate(13 13) scale(.8) translate(-13 -13)"><path d="${gl}" fill="${C.c}" shape-rendering="crispEdges"/></g></g>`:'';
  return `<i class="ctg ct-${ty}${syn?' syn':''}" aria-label="${C.n}${N?' '+num:''}"><svg viewBox="${syn?'-7 -7 40 40':'-3 -3 32 32'}">${rays}<circle cx="13" cy="13" r="15" fill="#1a1024" stroke="#0b0710" stroke-width="2"/><circle cx="13" cy="13" r="13.2" fill="none" stroke="${syn?'#7dffa8':'#c9973a'}" stroke-width="1.6"/><circle cx="13" cy="13" r="11.6" fill="none" stroke="#6b4a1c" stroke-width="1"/><path d="${G.sh}" fill="#0b0710" stroke="#0b0710" stroke-width="3" stroke-linejoin="round" transform="translate(13 13) scale(.86) translate(-13 -13)"/><g transform="translate(13 13) scale(.86) translate(-13 -13)"><path d="${G.sh}" fill="${C.c}"/><path d="${G.hi}" fill="#fff" opacity=".4"/><path d="${G.lo}" fill="#000" opacity=".22"/></g>${N?`<text x="13" y="18.4" text-anchor="middle" font-family="'Jersey 25', monospace" font-size="${String(num).length>2?12.5:15.5}" fill="${syn?'#7dffa8':'#fff'}" stroke="#0b0710" stroke-width="3" paint-order="stroke" stroke-linejoin="round">${num}</text>`:`<g transform="translate(13 13) scale(.92) translate(-13 -13)"><path d="${gl}" fill="#fff" opacity=".5" transform="translate(.7 .7)"/><path d="${gl}" fill="#0b0710" shape-rendering="crispEdges"/></g>`}${emb}</svg></i>`; }
function btCard(c, i, x, B){ const ty=B&&B.NEW?(c.armor?'break':c.ty||'attack'):null, nd=ty==='focus'||ty==='rest'; const SY=ty==='attack'&&B.syn?(()=>{ const fa=wkHand(B).findIndex(h=>h.ty==='attack'), w=B.syn.wind&&wkHand(B)[fa]===c; const x0=(B.syn.rested?1.25:1)*(w?1.5:1); return {x:x0, rested:B.syn.rested, wind:w}; })():{x:1}; const r=c.rar||'C', f=cardFade(c.d), weak=c.st===B.st, dm=Math.round(c.dmg*Math.min(RULES.cap,f*(x||1)*gCardX(c.st)*wlCardX()*(weak?RULES.weak:1))*(ty==='attack'?SY.x*(vWeakTy(B)==='attack'?1.25:1)*(B.terrain==='blaze'?1.15:1)*(B.NEW&&c.st&&sFocusOf(TODAY)===c.st?1.1:1):1));
  return cfDress(`<span class="btc r-${r} ${c.cb?'cbk':''} ${ty?'ty-'+ty:''} ${SY.x>1?'syn':''} cs-${String(c.st||'x').toLowerCase()} ${f<1?'faded':''} ${cardFoil(c)?'foil':''} ${pxc('card2_'+r)}"><img class="btc-a" src="${altPick(c,(PXW['cart_'+cartOf(c)]||{}).src||'')}" alt="">${cardFoil(c)?'<i class="btc-foil" aria-hidden="true"></i>':''}${ty?ctGem(ty,dm,SY.x>1):''}${(()=>{ const t=c.evoT||cardTier(c); return t>1?`<span class="btc-pc" aria-label="${TIER_N[t]}: +${(t-1)*10}%">+${(t-1)*10}%</span>${evoFx(t)}`:''; })()}${ty?'':`<b class="btc-p num">${dm}</b>`}<span class="btc-n">${esc(evoName(c,c.evoT||cardTier(c)))}</span>${(()=>{ const kw=nd?(ty==='focus'?['FOCUS',`Next Attack|+${Math.round(50*focusStep(vWeakTy(B),TODAY))}%`]:['REST','No heal tonight|or tomorrow']):c.cb&&!(SY.x>1)?['ONE TIME','worth 2 Top 3s']:ty==='break'?['BREAK','Cracks one|armor plate']:ty==='attack'&&!weak?(SY.x>1?[SY.wind&&SY.rested?'COMBO':SY.wind?'SECOND WIND':'RESTED',`+${Math.round((SY.x-1)*100)}%|${SY.wind?'after a hard day':'after rest'}`]:['ATTACK',c.d===TODAY?'today':nice(c.d)]):cardKw(c); return `<span class="btc-d ${kw||weak?'kw':''} ${weak&&!nd&&ty!=='break'?'se':''}">${weak&&!nd&&ty!=='break'?`<b>SUPER<br>EFFECTIVE</b>×2 vs ${esc(vilShort(B))}`:kw?`<b>${kw[0]}</b>${kw[1].split('|').map(esc).join('<br>')}`:(c.d===TODAY?'today':nice(c.d))}${f<1&&!kw?' · fading':''}</span>`; })()}<span class="btc-s">${c.st?pxImg('st_'+String(c.st).toLowerCase(),'')+c.st:c.cb?'COMEBACK':ty==='break'?'ARMOR':''}</span>${cardFoil(c)?'<i class="btc-sp a"></i><i class="btc-sp b"></i><i class="btc-sp c"></i><i class="btc-sp d"></i><i class="btc-gl"></i>':''}</span>`, r, c.st, !c.st); }

/* b358: weekly fight, canvas CleanW1–W3. Intent (what it does tonight + how to stop it), bounty (grows when it heals, lost if it escapes),
   a timing ring on every single play (PERFECT ×1.5 · GOOD ×1.2 · MISS ×1), its turn after a heal (BLOCK halves that heal) and its next moves. */
/* b393: its next move comes from your log — the weekday you usually skip its stat, counted over the last 8 weeks */
const WDF=['Sunday','Monday','Tuesday','Wednesday','Thursday','Friday','Saturday'];
function vRisk(st){ return rpgC('risk:'+st,()=>{ const a=addDays(TODAY,-56), b=addDays(TODAY,-1), on=new Set(actionsIn(a,b).filter(e=>e.st===st).map(e=>e.d)), R=[0,1,2,3,4,5,6].map(wd=>({wd,hit:0,n:0}));
  for (let d=a; d<=b; d=addDays(d,1)){ const r=R[parseD(d).getDay()]; r.n++; if (on.has(d)) r.hit++; } return R; }); }
function vRiskDay(st,d){ const R=vRisk(st), r=R[parseD(d).getDay()], T=R.reduce((x,q)=>x+q.n,0), H=R.reduce((x,q)=>x+q.hit,0); return r.n>=3 && (r.n-r.hit)/r.n>=.5 && T && (r.n-r.hit)/r.n-(T-H)/T>=.15 ? r : null; }
function vNextMove(B){ if (!B||B.none||B.dead||!B.live) return null; if (B.st==='LUCK'){ const a0=addDays(TODAY,-56), c=[0,0,0,0,0,0,0]; for (const t of (S.money?.budget?.txns||[])) if (t.d>=a0&&t.d<TODAY&&t.amt<0&&t.amt>-15&&!/transfer|payment/i.test(t.desc||'')) c[parseD(t.d).getDay()]++; const N=c.reduce((x,y)=>x+y,0); let bd=null;
    for (let d=addDays(TODAY,1); d<=B.end; d=addDays(d,1)){ const k=c[parseD(d).getDay()]; if (k>=3 && k>=N/7*1.3 && (!bd||k>c[parseD(bd).getDay()])) bd=d; } if (bd) return {d:bd, wd:parseD(bd).getDay(), swipes:c[parseD(bd).getDay()]}; } const R=vRisk(B.st); let best=null;
  for (let d=addDays(TODAY,1); d<=B.end; d=addDays(d,1)){ const r=R[parseD(d).getDay()]; if (r.n<3) continue; const miss=r.n-r.hit; if (miss/r.n<.5) continue; if (!best||miss/r.n>best.miss/best.n) best={d, wd:r.wd, miss, n:r.n}; }
  if (best){ const T=R.reduce((x,r)=>x+r.n,0), H=R.reduce((x,r)=>x+r.hit,0); best.flat=T>0 && best.miss/best.n-(T-H)/T<.15; best.hit=H; best.T=T; if (best.flat) best.d=addDays(TODAY,1), best.wd=parseD(best.d).getDay(); }
  return best; }
function btIntent(B){ if (!B||B.dead||!B.live||B.shelterNow) return null; const playedToday=(B.plays||[]).some(p=>p.on===TODAY), r=vRiskDay(B.st,TODAY), why=r?` · you skip ${stW(B.st)} ${r.n-r.hit} of the last ${r.n} ${WDF[r.wd]}s`:'';
  if (B.left<=0) return {ic:'🏃',t:'ESCAPE',stop:'Beat it before midnight'};
  if (!playedToday&&!wlGentle()&&!(B.NEW&&terrainOf(TODAY)==='rain')) return {ic:'🩸',t:`HEAL +${Math.round(RULES.healPct*100)}%`,stop:'Play a card today'+why};
  const M=vNextMove(B); return M?{ic:'👁️',t:`NEXT: ${M.flat?'TOMORROW':WDF[M.wd].toUpperCase()}`,stop:M.swipes?`${M.swipes} small swipes on ${WDF[M.wd]}s in 8 weeks · check the buffer first`:M.flat?`${stW(B.st)} on ${M.hit} of the last ${M.T} days · plan one`:`You skip ${B.st} ${M.miss} of the last ${M.n} ${WDF[M.wd]}s · plan one`, nx:1}:null; }
function btNext(B){ const L=[]; for (let i=0;i<=Math.min(B.left,6);i++){ const d=addDays(TODAY,i), last=d===B.end; const r=vRiskDay(B.st,d)||{}, risk=!last&&!!r.n; L.push([d,last?'🏃':risk?'👁️':'🩸',last?'ESCAPE':`HEAL +${Math.round(RULES.healPct*100)}%`,last?'beat it first':risk?`likely · you skip ${stW(B.st)} ${r.n-r.hit}/${r.n} ${WDF[r.wd].slice(0,3)}s`:'play a card that day']); }
  return `<div class="bt-nx"><b>NEXT MOVES · HOW TO STOP THEM</b>${L.slice(0,4).map(([d,ic,t,s])=>`<div><span>${ic}</span><em>${parseD(d).toLocaleDateString('en-US',{weekday:'short'})} · ${t}</em><small>${s}</small></div>`).join('')}</div>`; }
function btBlock(){ const R=R_(); (R.blocks ||= {})[addDays(TODAY,-1)]=1; commit({skipXp:true}); const B=wkBoss(); btSeen(B); try { sprPlay('hype'); navigator.vibrate?.(30); } catch(e){} toast('🛡️ Blocked — the heal is halved'); fightStart(); }
const BT_T=1200;
function btAim(i){ const m=document.getElementById('bt'); if (!m) return; window._aim={i, t0:performance.now()}; m.classList.add('aim');
  m.querySelectorAll('.bt-c').forEach((b,j)=>b.classList.toggle('sel',j===i)); const f=m.querySelector('.bt-foe'); f.querySelector('.bt-ring')?.remove();
  f.insertAdjacentHTML('beforeend','<div class="bt-ring" onclick="event.stopPropagation();btHit()"><i class="o"></i><i class="g"></i></div>');
  const d=m.querySelector('.bt-dlg'); if (d) d.innerHTML='<y>PERFECT</y> ×1.5 · <g>GOOD</g> ×1.2 · MISS ×1<i>▼</i>';
  m.querySelector('.bt-ar').onclick=()=>btHit(); }
function btHit(){ const a=window._aim; if (!a) return; window._aim=null; const ph=((performance.now()-a.t0)%BT_T)/BT_T, e=Math.abs(ph-.85), tm=e<.05?1.5:e<.13?1.2:1;
  window._tmLast=tm; try { navigator.vibrate?.(tm>1.4?40:15); } catch(e){} wkPlay(a.i, tm); window._tmLast=0; }
function btSeen(B){ try { localStorage.setItem('tg.bt', JSON.stringify({w:B.w, hp:Math.round(B.hp)})); } catch(e){} }
function btHealed(B){ try { const o=JSON.parse(localStorage.getItem('tg.bt')||'null'); return o&&o.w===B.w&&!B.dead&&B.hp>o.hp+.5?Math.round(B.hp-o.hp):0; } catch(e){ return 0; } }
function fightStart(last){ pxNeed(); const B=wkBoss(); if (B.none) return wkFightOpen();
  const H=wkHand(B), x=B.NEW?1:chargeX(), d=S.days[TODAY]||{}, hn=(S.habits||[]).filter(h=>(d.habits||{})[h.id]).length, hN=(S.habits||[]).length||1, lv=levelFor(computeXP());
  const L=last&&typeof last==='object'?last:null, heal=L?0:btHealed(B), vn=esc(vilShort(B)), me=esc(heroName()), all=H.reduce((a,c)=>a+Math.round(c.dmg*Math.min(RULES.cap,cardFade(c.d)*x*gCardX(c.st)*wlCardX()*(c.st===B.st?RULES.weak:1))*(c.armor?0:B.broken?RULES.brokenX:1)),0);
  const msg=L&&L.killed?`${vn} is down! <g>+${B.bounty||RULES.wkXP} XP</g>, a chest and a trophy.`
    :L?`${L.tm?`<y>${L.tm>=1.5?'PERFECT':L.tm>=1.2?'GOOD':'MISS'}</y> · `:''}${me.toUpperCase()} played <y>${L.n>1?L.n+' cards':esc(String(L.c.l||'').slice(0,26))}</y>!${L.c&&B.NEW&&L.c.ty==='focus'?`<br><c>Focused!</c> Next Attack +${50*(B.primed||0)}%.`:L.c&&B.NEW&&L.c.ty==='rest'?'<br><c>Rested.</c> No heal tonight or tomorrow.':L.c&&L.c.armor?'<br><c>Armor cracked!</c>':L.weak?'<br><g>It’s super effective!</g>':L.crit?`<br><y>${(()=>{ try { return L.c&&gLegCrit(L.c)?'★ '+esc(gearSet(L.c.area).leg.n)+'! ':''; } catch(e){ return ''; } })()}Critical hit!</y>`:''}`
    :B.dead?`${vn} is beaten. Next villain Monday.`
    :heal?`${vn} uses <r>HEAL</r>! Block to halve it.`
    :B.shelterNow&&H.length?`<o>${vn}:</o> “…I’ll wait.”<br>Play a card if you want to. Nothing is lost if you don’t.`:H.length?`${vSay(B.k)?`<o>${vn}:</o> ${esc(vSay(B.k))}<br>`:''}${(()=>{ const I=btIntent(B); if (I&&!I.nx) return I.t==='ESCAPE'?'<r>It escapes at midnight.</r> Finish it now.':'<r>Tonight it heals</r> unless you play a card.'; if (B.armorLeft>0) return `<r>Armor ${B.armorLeft}/${B.armor}.</r> Play your ⬢ quests first.`; if (B.broken) return '<g>Broken!</g> Your Attacks hit ×2.'; if (I&&I.nx) { const dy=I.t.slice(6); return `<c>Next it comes ${dy==='TOMORROW'?'tomorrow':dy[0]+dy.slice(1).toLowerCase()}</c> · ${esc(I.stop.split(' · ')[0])}.`; } return 'Your turn. Tap a card.'; })()}`:`No cards yet. ${B.NEW?`Finish a <y>Top 3</y> to draw a damage card, a <y>weekly quest</y> to break armor.`:`<g>${esc(B.st)}</g> cards (${esc(B.sn)}) hit ${vn} ×2.`}`;
  const go0=AREAS.find(a=>a.k===B.area)?.go?.match(/go\('(\w+)'\)/)?.[1]||'today', fly=L&&L.c?L.c:null, luck=L&&(L.luck||L.c&&(L.c.st==='LUCK'||L.c.kind==='paid'));
  const html=`<div class="bt ${L?'hit':''} ${heal?'atk':''}" style="--c:${B.c}">
    <div class="bt-ar ${pxc(arenaKey(B))}"><div class="bt-stage">
      ${B.terrain&&B.terrain!=='clear'?`<i class="bt-ter t-${B.terrain}" aria-hidden="true"></i>`:''}${B.shelterNow?`<div class="bt-shl"><b>🏕 SHELTER</b><span>${esc(vilShort(B))} waits.<br>No heals. No escape.</span></div>`:''}<span class="bt-sh foe"></span><div class="bt-foe">${btBoss(B, heal?'atk':'')}${L&&!B.dead||L&&L.killed?pxSheet('vfx_slash2_a','bt-fx s',1,.3)+pxSheet('vfx_impact_a','bt-fx i',1,.42)+(luck?pxSheet('vfx_coins_a','bt-fx c',1,.5):''):''}${L&&L.dmg?`<b class="bt-pop num">−${L.dmg}${L.crit?'<small>CRIT ×2</small>':''}</b>`:''}${heal?`<b class="bt-pop heal num">+${heal}</b>`:''}</div>
      <span class="bt-sh me"></span><div class="bt-me ${H.length&&!B.dead?'turn':''}">${meArt(100)}</div>
      ${heal?'<i class="bt-red"></i>':''}${heal&&!B.dead&&!(R_().blocks||{})[addDays(TODAY,-1)]?`<button class="bt-blk" onclick="btBlock()">BLOCK</button>`:''}${PXW.arena_forest&&arenaKey(B)==='arena_forest'?[12,34,58,80].map((l,i)=>`<i class="bt-leaf" style="left:${l}%;animation-delay:${i*1.3}s"></i>`).join(''):''}</div>
      <div class="bt-box foe ${pxc('ui_hpbox')}"><div class="bt-bh"><b>${vn}</b><button class="bt-cx" onclick="codexOpen('${B.st}')" aria-label="Codex">📖</button></div>${vPat(B.k)?`<div class="bt-sub">${esc(vPat(B.k))}${vWeakTy(B)?`<i class="wk">weak to ${ctGem(vWeakTy(B))}${CT[vWeakTy(B)].n.toLowerCase()}</i>`:''}</div>`:''}${B.terrain&&B.terrain!=='clear'&&!B.shelterNow?(()=>{ const T=TERRAIN[B.terrain]; return `<button class="bt-terc" style="--tc:${T.c}" onclick="toast('${T.ic} ${T.n} — ${esc(T.t)}. ${esc(T.why)}')"><b>${T.ic} ${T.n}</b><span>${esc(T.t)}</span></button>`; })():''}${B.armor?`<div class="bt-arm">${[...Array(B.armor)].map((_,k)=>`<i class="${k<B.armorLeft?'on':''}"></i>`).join('')}</div>`:''}<div class="bt-bar"><em>HP</em><i><u style="--from:${Math.round((L?L.from:B.pct)*100)}%;width:${Math.max(B.dead?0:1,Math.round(B.pct*100))}%"></u></i></div><div class="bt-bf"><span>${B.dead?'BEATEN':heal?'HEALED':B.esc?'ESCAPED +20%':`${B.left}D LEFT`}${B.live&&!B.dead?` · 🎁+${B.bounty}`:''}</span><b class="num">${Math.round(B.hp)}/${B.max}</b></div></div>
      
      <div class="bt-box me ${pxc('ui_hpbox')}"><div class="bt-bh"><b>${me}</b><span>Lv${lv}</span></div>${B.NEW?`<div class="bt-bar ch fo"><em>FO</em><i><u style="width:${Math.round(Math.min(1,(B.primed||0)/2)*100)}%"></u></i></div><div class="bt-bf"><span>FOCUS</span><b class="num">+${50*(B.primed||0)}%</b></div>`:`<div class="bt-bar ch"><em>CH</em><i><u style="width:${Math.round(hn/hN*100)}%"></u></i></div><div class="bt-bf"><span>${hn}/${hN} DAILIES</span><b class="num">×${x.toFixed(1)}</b></div>`}</div>
    </div>
    <div class="bt-dlg ${pxc('ui_dialog')}" aria-live="polite">${msg}<i>▼</i></div>
    ${heal&&!B.dead?btNext(B):`<div class="bt-hand ${H.length?'':'empty'}" style="--n:${Math.max(1,H.length)};${H.length?`grid-template-columns:${H.length>1?`repeat(${H.length-1},minmax(0,1fr)) `:''}var(--w)`:''}">${!H.length&&!B.dead?`<div class="bt-empty"><b>HAND EMPTY</b><span>Every daily, Top 3 and win you log today is a new card.</span></div>`:''}${B.dead?'':H.map((c,i)=>`<button class="bt-c ${vWeakTy(B)&&(c.armor?'break':c.ty)===vWeakTy(B)?'vw':''}" style="--i:${Math.max(-3,Math.min(3,i-(H.length-1)/2))};--y:${Math.min(4,Math.abs(i-(H.length-1)/2))*5}px" onclick="btAim(${i})" aria-label="Play ${esc(c.l)}">${btCard(c,i,x,B)}</button>`).join('')}</div>`}
    ${fly?`<div class="bt-fly">${btCard(fly,0,1,B)}</div>`:''}
    <div class="bt-btns">${heal&&!B.dead&&!(R_().blocks||{})[addDays(TODAY,-1)]?`<button class="bt-b ${pxc('ui_btn_dark')} y" onclick="btBlock()">BLOCK</button>`:B.dead?`<button class="bt-b ${pxc('ui_btn_dark')} y" onclick="fightEnd();go('city')">TROPHY</button>`:H.length?`<button class="bt-b ${pxc('ui_btn_dark')} y" onclick="wkPlayAll()">PLAY ALL${H.length>1?` <small class="num">−${all}</small>`:''}</button>`:`<button class="bt-b ${pxc('ui_btn_dark')} y" onclick="fightEnd();go('${go0}')">EARN CARDS</button>`}<button class="bt-b ${pxc('ui_btn_dark')}" onclick="shopOpen()">BAG</button><button class="bt-b ${pxc('ui_btn_dark')}" onclick="fightEnd()">RUN</button></div></div>`;
  let m=document.getElementById('bt'); if (!m){ m=document.createElement('div'); m.id='bt'; m.className='modal bt-m'; document.body.appendChild(m); }
  m.innerHTML=html; btFit(); btSeen(B); if (B.P3) f3Mount(B); }
function fightEnd(){ document.getElementById('f3')?.remove(); F3=null; document.getElementById('bt')?.remove(); try { render(); } catch(e){} }
/* the versus intro on Today — settled most of the time; it plays once when a new villain shows up (Monday) and as the swoosh into the fight */
function vsHtml(B, play){ const lv=levelFor(computeXP()), sky=meSky(), n=wkHand(B).length, ar=arenaKey(B);
  return `<div class="vs ${play?'play':''} ${B.dead?'dead':''}" role="button" tabindex="0" onclick="vsFight()" aria-label="Fight ${esc(B.n)}, ${Math.round(B.hp)} of ${B.max} HP">
    <div class="vs-me" ${sky?`style="--sky:url('${sky}')"`:''}>${[60,72,84,66,92,52].map((l,i)=>`<i class="vs-st" style="left:${l}%;top:${[10,22,8,30,18,24][i]}%;animation-delay:${i*.4}s"></i>`).join('')}</div>
    <div class="vs-foe ${pxc(ar)}">${ar==='arena_forest'?[20,45,70,88].map((l,i)=>`<i class="bt-leaf" style="left:${l}%;animation-delay:${i*1.4}s"></i>`).join(''):''}</div>
    <i class="vs-seam"></i><i class="vs-rays"></i><b class="vs-vs">VS</b>
    <div class="vs-pic">${meArt(104)}</div>
    <div class="vs-np me"><b>${esc(heroName().toUpperCase())}</b><span>${esc(String(titleNow()||titleOf(lv)).toUpperCase())} · LV${lv}</span></div>
    <div class="vs-boss">${btBoss(B)}</div>
    <div class="vs-np foe"><b>${esc(String(B.n||'').toUpperCase())}</b><span>${esc(String(B.t||'').toUpperCase())}</span><i class="vs-hp"><u style="width:${Math.max(B.dead?0:1,Math.round(B.pct*100))}%"></u></i></div>
    <span class="vs-go">${B.dead?'BEATEN ✓':`FIGHT ▶${n?` · ${n}`:''}`}</span></div>`; }
function vsReveal(B){ try { if (localStorage.getItem('tg.vs')===B.w) return false; localStorage.setItem('tg.vs',B.w); return !(window.matchMedia&&matchMedia('(prefers-reduced-motion: reduce)').matches); } catch(e){ return false; } }
function vsFight(){ const B=wkBoss(); if (B.none) return wkFightOpen(); if (window.__noIntro) return fightStart();   /* b361: the intro shows with Reduce Motion too (it just doesn't move) */
  const m=document.createElement('div'); m.id='vs-full'; m.className='modal vs-full'; m.innerHTML=vsHtml(B,true); document.body.appendChild(m); try { navigator.vibrate?.(15); } catch(e){}
  setTimeout(()=>{ fightStart(); setTimeout(()=>m.remove(),60); }, 2800); }   /* b370: ~3 s intro from the Today villain banner */
/* season: your key results plus every weekly villain beaten this season */
function wkKillCards(q){ const [a,b]=qBounds(q); return wkKills(a<WEEKLY_START?WEEKLY_START:a, b).map(B=>({id:'wb-'+B.w, text:B.n.replace(/^The /,'')+' beaten'})); }
/* yearly boss: quarterly kills (3 cards each) + yearly key results hit + vision milestones done that year */
function yearOf(){ const y=+TODAY.slice(0,4); return TODAY.slice(5)<=RULES.yearWin[1]?String(y-1):String(y); }
function yearBoss(y){ y=y||yearOf(); return rpgC('yb:'+y,()=>{ const Y=(S.years||{})[y]||{}, ykrs=(Y.objectives||[]).flatMap(o=>(o.krs||[]).filter(k=>+k.target>0)), qs=[1,2,3,4].map(i=>y+'-Q'+i);
  const ms=(S.vision?.milestones||[]).filter(m=>{ const d=typeof m.done==='string'?m.done:(m.doneAt||''); return d.slice(0,4)===y; });
  const deck=[...qs.filter(q=>{ try { return seasonBoss(q).dead; } catch(e){ return false; } }).flatMap(q=>[1,2,3].map(i=>({id:'sq-'+q+'-'+i, text:(SEASON_BOSS[+q.slice(-1)]||{}).n+' · '+q.slice(-2)}))),
    ...ykrs.filter(krHit).map(k=>({id:k.id, text:k.text})), ...ms.map((m,i)=>({id:'ms-'+(m.id||i), text:m.text||'Milestone'}))];
  const possible=12+ykrs.length+ms.length, need=Math.max(3,Math.ceil(possible*RULES.yearPct)), P=((R_().yplay||{})[y])||{}, used=deck.filter(c=>P[c.id]).length;
  const open=TODAY>=y+'-'+RULES.yearWin[0] && TODAY<=(+y+1)+'-'+RULES.yearWin[1], dead=!!(R_().yboss||{})[y];
  return {...YEAR_BOSS, y, deck, need, used, hp:dead?0:Math.max(0,need-used), open, dead, opens:y+'-'+RULES.yearWin[0]}; }); }
function yearBossXP(){ return Object.keys(R_().yboss||{}).length*RULES.yrXP; }
function yearFight(last){ const Y=yearBoss(), P=((R_().yplay||{})[Y.y])||{}, H=Y.deck.filter(c=>!P[c.id]), need=Math.max(1,Y.need), qs=[1,2,3,4].map(i=>Y.y+'-Q'+i), seals=qs.filter(q=>{ try { return seasonBoss(q).dead; } catch(e){ return false; } });
  const al=seals.map(q=>({k:SEASON_SK[+q.slice(-1)], n:String(SEASON_BOSS[+q.slice(-1)].n).replace(/^The /,'')})), close=(+Y.y+1)+'-'+RULES.yearWin[1];
  const msg=last?`${esc(heroName().toUpperCase())} played <y>${last>1?last+' cards':'a card'}</y>! −${last}`:Y.dead?`The Old Year is beaten. ${Y.y} Conqueror.`
    :Y.open?`The Old Year counts the sands. <y>${Y.hp}</y> card${Y.hp===1?'':'s'} to win.`:`Showdown opens <y>${esc(nice(Y.opens))}</y>. Build the deck all year.`;
  const cards=H.map(c=>{ const sq=/^sq-/.test(c.id), ms=/^ms-/.test(c.id), k=sq?SEASON_SK[+c.id.split('-Q')[1]?.[0]]:''; return {r:sq?3:ms?2:3, art:(sq&&bigStill(k))||(PXW.cart_main||{}).src, p:1, name:c.text.replace(/ · Q\d$/,''), txt:sq?'season kill':ms?'milestone':'yearly goal', plate:sq?'ALLY':ms?'MILESTONE':'GOAL', act:`yearPlay('${esc(c.id)}')`}; });
  bigArena({c:Y.c, ar:'arena_night', last, empty:'Season kills, yearly goals and milestones become cards.', open:Y.open&&!Y.dead,
    foe:{k:'oldyear', n:'Old Year', ic:Y.ic, tag:Y.y, segs:4, left:Y.hp/need, sub:Y.dead?'BEATEN':`SEAL ${Math.min(4,seals.length+1)}/4`, count:`${Y.used}/${need} DECK`, dead:Y.dead, pct:Y.hp/need},
    intent:Y.dead?null:Y.open?{ic:'⌛',t:`SANDS · ENDS ${nice(close).toUpperCase()}`, s:`${Y.hp} more card${Y.hp===1?'':'s'} beats it`}:{ic:'⌛',t:`OPENS ${nice(Y.opens).toUpperCase()}`, s:`${Y.deck.length}/${need} cards so far`},
    allies:al, msg, cards, p3:finP3('yb',Y.y)?['yb',Y.y]:null,
    btns:Y.open&&!Y.dead&&H.length?[[`PLAY ALL${H.length>1?` <small class="num">−${H.length}</small>`:''}`,`yearPlay('*')`,1],['LOG',`fightEnd();go('year')`],['RUN','fightEnd()']]:[['LOG',`fightEnd();go('year')`,1],['RUN','fightEnd()']]}); }
function yearPlay(id){ const Y=yearBoss(); if (!Y.open||Y.dead) return; const R=R_(), P=((R.yplay ||= {})[Y.y] ||= {}); let n=0;
  for (const c of Y.deck) if (!P[c.id] && (id==='*'||c.id===id)){ P[c.id]=TODAY; n++; }
  if (Y.deck.filter(c=>P[c.id]).length>=Y.need && !(R.yboss||{})[Y.y]){ (R.yboss ||= {})[Y.y]=TODAY; chestGive('yb:'+Y.y, Y.n, 3); sprPlay('hype'); toast(`💀 ${Y.n.replace(/^The /,'')} falls · +${RULES.yrXP} XP`); }
  commit(); yearFight(n); }
/* money quests — the old raids, shown as what they are: real dollars moving toward a goal */
function moneyQuests(){ const L=[];
  try { const V=vault(); if (V.max) L.push({n:'Collect what you’re owed', have:V.max-V.hp, of:V.max, done:V.hp<=0, t:'Broke the Bank'}); } catch(e){}
  try { const W=wyrm(); if (W.need>1) L.push({n:'Set tax aside', have:W.max-W.hp, of:W.max, done:W.hp<=0, t:'Wyrmslayer'}); } catch(e){}
  try { for (const b of cardBosses()) L.push({n:`${b.name} to $0`, have:b.max-b.hp, of:b.max, done:!!b.dead, t:'Debt Slayer'}); } catch(e){}
  return L; }
function moneyQuestsCard(){ const L=moneyQuests(); if (!L.length) return '';
  return `<div class="card sec mq-card"><div class="pf-hd"><b>Money quests</b><span>${L.filter(q=>q.done).length}/${L.length} done</span></div>${L.map(q=>`<div class="mq-r ${q.done?'done':''}"><div class="row between"><b>${esc(q.n)}</b><span class="num">${q.done?'Done':money0(q.have)+' / '+money0(q.of)}</span></div><i><u style="width:${Math.round(Math.min(1,q.have/Math.max(1,q.of))*100)}%"></u></i></div>`).join('')}<div class="sub" style="margin-top:6px">Each payment is a Money card for the weekly fight</div></div>`; }
/* the ladder: what's on the board right now */
function ladder(){ const L=[], W=wkBoss(); if (!W.none) L.push({id:'wk', ic:W.ic, n:W.n, sub:'This week', pct:W.pct, dead:W.dead, cards:wkHand(W).length, c:W.c, open:'vsFight()', k:W.k, hp:W.hp, max:W.max});
  const SB=seasonBoss(); L.push({id:'season', ic:SB.ic, n:SB.n, sub:`Season · ${SB.q}`, pct:SB.dead?0:SB.pct, dead:SB.dead, cards:SB.cards?seasonDeck(SB.q).filter(c=>!c.played).length:0, c:'#ff9a3d', open:'seasonFight()'});
  const Y=yearBoss(); L.push({id:'year', ic:Y.ic, n:Y.n, sub:`Year · ${Y.y}`, pct:Y.need?Y.hp/Y.need:1, dead:Y.dead, cards:Y.deck.length-Y.used, c:Y.c, open:'yearFight()'});
  return L; }
function ladderHtml(){ return `<div class="lad">${ladder().map(b=>`<button class="lad-r ${b.dead?'dead':''}" style="--c:${b.c}" onclick="${b.open}"><span class="lad-ic">${b.dead?'💀':b.ic}</span><span class="lad-m"><b>${esc(b.n.replace(/^The /,''))}</b><small>${esc(b.sub)}</small><i><u style="width:${Math.round(b.pct*100)}%"></u></i></span>${b.cards&&!b.dead?`<em class="num">${b.cards}</em>`:''}</button>`).join('')}</div>`; }
/* how to play — written from RULES, so the page can never disagree with the game */
function rulesOpen(){ const P=RULES;
  gSheet(plHead('library','THE RULES · 12', 'Your real life is the deck. Your goals are the quests. The rest is who’s in your way.')+`<div class="cf rules pl-b td1"><ol class="ru-l">
      <li><b>Do something real, get a card.</b> A daily is ${P.dailyP} power, a workout ${P.gymP}, a Top 3 ${P.mainP}. Every action also pays its XP once.</li>
      <li><b>Today is tonight’s hand.</b> You’re dealt your best cards from today and this week, five in all. Play up to 3, one at a time. Hold 1 for tomorrow.</li>
      <li><b>Pairs multiply the whole hand.</b> Action with Rest, Make with People, Money with Mind.</li>
      <li><b>You know his move all day.</b> Camp says what he does tonight and what stops it. Tap it for his whole week.</li>
      <li><b>He reads you.</b> Your first card always lands. After that the next slot shows the types he’s watching, and one is a trap. Play it and he takes that card: your combo breaks and the night ends. Every villain guesses in his own way. A Mind card shows you his next trap.</li>
      <li><b>Win it back.</b> A card he holds blocks part of your hits. Stop his move and he drops the strongest one. Beat him and they all come home. If he gets away, he brings them back next time. Your XP and level are never at risk.</li>
      <li><b>After a big move he’s winded.</b> That night your hit counts ×1.5. Save something strong for it.</li>
      <li><b>Your weekly goals are his shields.</b> He calls you out on up to ${P.shields}. Each shield still up takes ${Math.round(P.shieldPct*100)}% off your hits. Finish the goal and it breaks.</li>
      <li><b>Your class has one move.</b> Do ${P.clCharge} real things of its kind in a week and it’s ready. Use it once a fight. Classes rank up when you win.</li>
      <li><b>Stats and clothes make cards stronger.</b> Stats grow only on days you did the thing: every ${P.statStep} points is +1 on its cards. Your best piece of clothing for an area adds up to +${P.gearP[3]}.</li>
      <li><b>Season goals beat the season boss.</b> Each one you hit is a card against him, and from Frost 2027 it takes away one of his four powers.</li>
      <li><b>From 2027, December is you, last year.</b> The last boss plays what you really did a year ago. Year goals make him weaker, and villains you beat fight on your side.</li>
      <li><b>On Sunday, change one card.</b> Add one, upgrade one or retire one. Relics and class swap on Sundays too.</li>
      <li><b>You never lose what you built.</b> XP, level and stats only go up. Rest is a real card, and a missed day takes nothing back.</li>
    </ol></div>`); }
/* season deck builder — new goals come from what you actually did last season, scaled up a notch */
function deckSuggest(){ const [a,b]=qBounds(qShift(THIS_Q,-1)), E=actionsIn(a,b), by={};
  for (const e of E){ const k=e.area+'|'+e.l.replace(/[:·].*$/,'').trim(); (by[k] ||= {area:e.area, l:e.l.replace(/[:·].*$/,'').trim(), n:0}).n++; }
  const have=new Set((S.quarters[THIS_Q]?.objectives||[]).flatMap(o=>(o.krs||[]).map(k=>k.text.toLowerCase())));
  return AREAS.map(A=>Object.values(by).filter(x=>x.area===A.k&&x.n>=3).sort((x,y)=>y.n-x.n)[0]).filter(Boolean).map(x=>({...x, target:Math.ceil(x.n*1.1), text:`${x.l} ×${Math.ceil(x.n*1.1)}`})).filter(x=>!have.has(x.text.toLowerCase())); }
function deckBuildOpen(){ const L=deckSuggest();
  gSheet(plHead('war',`BUILD YOUR ${THIS_Q} DECK`, `Here’s last season, one notch up. Each goal you hit is a card that hurts <y>${esc(String(seasonBoss().n).replace(/^The /,''))}</y>.`)+`<div class="cf pl-b td1">
    ${L.length?L.map((x,i)=>`<div class="db-r" style="--ac:${areaOf(x.area).c}"><i></i><span><b>${esc(x.text)}</b><small>${esc(areaOf(x.area).n)} · did ${x.n} last season</small></span><button class="btn sm" onclick="deckAdd(${i})">Add</button></div>`).join(''):'<div class="cf-empty"><b>Nothing to suggest yet</b><span>Suggestions come from last season’s actions</span></div>'}</div>`); }
function deckAdd(i){ const x=deckSuggest()[i]; if (!x) return; const A=areaOf(x.area), tr=(A.tracks||[A.track])[0], Q=(S.quarters[THIS_Q] ||= {objectives:[], review:{}});
  let o=Q.objectives.find(o=>o.track===tr); if (!o){ o={id:uid(), track:tr, text:A.n, krs:[]}; Q.objectives.push(o); }
  o.krs.push({id:uid(), text:x.text, target:x.target, current:0, unit:''}); commit({skipXp:true}); toast('Added to '+THIS_Q); deckBuildOpen(); }
function fightOpen(k, last){ if (!ABOSS[k]) return; const B=aBossState(k), I=abItem(k), x=chargeX(), H=B.hand, back=B.E.filter(e=>e.heal).slice(0,2), d=S.days[TODAY]||{}, hn=(S.habits||[]).filter(h=>(d.habits||{})[h.id]).length;
  let art=''; try { art=I.art(); } catch(e){ art=`<div class="cf-ic">${B.ic}</div>`; }
  const all=H.reduce((a,c)=>a+Math.round(c.dmg*cardFade(c.d)*x),0);
  gSheet(`<div class="cf ${last?'hit':''}" style="--c:${B.c}">
    <div class="cf-opp"><div class="cf-top"><span>${B.area} · ${MON3[+B.m.slice(5)-1]}</span><span>${B.dead?'Defeated':esc(B.phase)}</span></div>
      <div class="cf-art">${art}${last?`<b class="cf-pop num">−${last}</b>`:''}</div>
      <h2 class="cf-n">${esc(B.name)}</h2>
      <div class="cf-hp"><i style="width:${Math.max(B.dead?0:1,Math.round(B.pct*100))}%"></i></div><div class="cf-hpn num">${Math.round(B.hp)} / ${B.max} HP</div>
      ${back.length&&!B.dead?`<div class="cf-back">Hit back: ${back.map(h=>`${esc(h.l)} +${-h.dmg}`).join(' · ')}</div>`:''}</div>
    ${B.dead?`<div class="cf-won"><b>Defeated ${B.killedOn?nice(B.killedOn):''}</b><span>${esc(B.loot)}</span></div>`
    :H.length?`<div class="cf-bar"><b>Your hand · ${H.length}</b><span class="cf-chg num" title="Dailies done today charge your cards">⚡ ×${x.toFixed(1)} · ${hn}/${(S.habits||[]).length} dailies</span></div>
      <div class="cf-hand">${H.map((c,i)=>tcardHtml(c,`cardPlay('${k}',${i})`,x)).join('')}</div>
      ${H.length>1?`<button class="btn cf-all" onclick="cardPlayAll('${k}')">Play all · −${all}</button>`:''}`
    :`<div class="cf-empty"><b>No cards in hand</b><span>${esc((B.hits[0]||[])[0]||'')} → a card</span></div><button class="btn cf-all" onclick="gSheetClose();${B.go}">Go earn cards ›</button>`}
  </div>`); }
const GAME_START='2026-10-20'; // bosses, combos and coins went live here — nothing before it earns their XP
function bossXP(){ let x=0; try { for (const k of Object.keys(ABOSS)){ let m='2026-10'; const now=TODAY.slice(0,7); while (m<=now){ const B=aBossState(k,m); if (B.dead && B.killedOn>=GAME_START) x+=300; const d=new Date(+m.slice(0,4), +m.slice(5,7), 1); m=dkey(d).slice(0,7); } } } catch(e){} return x; }
// one row per area: the area's boss, alive or dead, with its HP
function rosterRows(){ const R=[];
  try { const V=vault(); if (V.max) R.push({k:'vault', area:'MODEL', c:'#ff3df2', ic:'🏦', name:'The Vault', title:'Hoard of the Agency', pct:V.pct, hp:money0(V.hp), max:money0(V.max), dead:V.hp<=0, phase:phaseOf(V.pct)[1]}); } catch(e){}
  for (const k of ['datum','content']) { const B=aBossState(k); R.push({k, area:B.area, c:B.c, ic:B.ic, name:B.name, title:B.title, pct:B.pct, hp:Math.round(B.hp), max:B.max, dead:B.dead, phase:B.phase}); }
  try { const W=aBoss(); if (W.max) R.push({k:'warden', area:'BODY', c:'#ff5a5a', ic:'🗿', name:'The Iron Warden', title:'Keeper of the Monthly Gate', pct:W.hp/W.max, hp:Math.round(gShowW(W.hp)).toLocaleString(), max:Math.round(gShowW(W.max)).toLocaleString()+' '+gU(), dead:!!W.dead, phase:wardenPhase(W.hp/W.max)[1]}); } catch(e){}
  try { const Wy=wyrm(); if (Wy.need>1) R.push({k:'wyrm', area:'MONEY', c:'#39ff9f', ic:'🐉', name:'The Tax Wyrm', title:'Coiled on the Buffer', pct:Wy.pct, hp:money0(Wy.hp), max:money0(Wy.max), dead:Wy.hp<=0, phase:(WYRM_PH.find(p=>Wy.pct>=p[0])||WYRM_PH[3])[1]}); } catch(e){}
  try { const cb=cardBosses().find(b=>!b.dead); if (cb) R.push({k:'cards', area:'MONEY', c:'#39ff9f', ic:cb.ic, name:cb.name, title:cb.title, pct:cb.pct, hp:money0(cb.hp), max:money0(cb.max), dead:false, phase:cb.pct>.66?'Full power':cb.pct>.33?'Wounded':'Cornered'}); } catch(e){}
  for (const k of ['social','mind']) { const B=aBossState(k); R.push({k, area:B.area, c:B.c, ic:B.ic, name:B.name, title:B.title, pct:B.pct, hp:Math.round(B.hp), max:B.max, dead:B.dead, phase:B.phase}); }
  return R; }
function bossRoster(){ const R=rosterRows(), up=R.filter(r=>!r.dead).length;
  return `<div class="card sec br-card"><div class="hdr"><h2>⚔️ Bosses</h2><button class="btn ghost sm" onclick="bossGo('')">All ${R.length} ›</button></div><div class="sub" style="margin:-6px 0 6px">${up} awake · ${R.length-up} down · ${MON3[+TODAY.slice(5,7)-1]} gates</div>
    ${R.map(r=>`<button class="br-r ${r.dead?'dead':''}" style="--c:${r.c}" onclick="bossGo('${r.k==='cards'?'card-'+r.name:r.k}')"><span class="br-ic">${r.dead?'💀':r.ic}</span><span class="br-m"><span class="br-t"><b>${esc(r.name)}</b><em>${r.area}</em></span><i class="br-hp"><u style="width:${Math.max(r.dead?0:2,Math.round(r.pct*100))}%"></u></i><small>${r.dead?'Defeated':esc(r.phase)} · ${r.hp} / ${r.max}</small></span><span class="br-go">›</span></button>`).join('')}
    <div class="sub" style="margin-top:8px">Gates reset on the 1st · beat one for 300 XP.</div></div>`; }
function bossSheet(k){ if (ABOSS[k]) return fightOpen(k); let html='';
  if (k==='vault') html=raidCard('vault')+`<div class="help keep" style="padding:0 6px">The money ${ME.ag} still owes you. Every agency check — typed in or found by the bank — is a hit.</div>`;
  else if (k==='wyrm') html=raidCard('wyrm');
  else if (k==='warden') html=wardenCard();
  else if (k==='cards') html=bossesCard();
  else { const B=aBossState(k), hit=B.E.filter(e=>!e.heal).slice(0,8), hl=B.E.filter(e=>e.heal).slice(0,3);
    html=`<div class="ab-sheet" style="--c:${B.c}"><div class="row between"><span class="tag">${B.area} boss · ${MON3[+B.m.slice(5)-1]} gate</span><span class="chip">${B.dead?'💀 Defeated':B.phase}</span></div>
      <h2 style="margin:6px 0 0">${B.name}</h2><div class="sub" style="font-style:italic">${B.title}</div>
      <div class="ab-arena ph${B.dead?3:B.phases.indexOf(B.phase)}"><span>${B.dead?'💀':B.ic}</span></div>
      <div class="hp big"><b style="width:${Math.max(B.dead?0:1,Math.round(B.pct*100))}%"></b><span class="num">${Math.round(B.hp)} / ${B.max} HP</span></div>
      <p class="ab-lore">${B.lore}</p>
      <div class="ab-ph">${B.phases.map((p,i)=>`<span class="${p===B.phase||(B.dead&&i===3)?'on':''}">${p}</span>`).join('')}</div>
      <div class="ab-grid"><div><div class="tag">⚔️ How to hit it</div>${B.hits.map(([a,b])=>`<div class="row between ab-li"><span>${a}</span><b>${b}</b></div>`).join('')}</div>
        <div><div class="tag">🩸 Its attack</div><div class="ab-li"><b>${B.attack[0]}</b><div class="sub">${B.attack[1]}</div></div><div class="tag" style="margin-top:10px">🎁 Loot</div><div class="ab-li">${B.loot}</div></div></div>
      <div class="tag" style="margin-top:12px">This month</div>${hit.length?`<div class="hits">${hit.map(h=>`<div><span class="sub num">${nice(h.d)}</span><b class="num" style="color:var(--good)">−${h.dmg}</b><small class="sub">${esc(h.l)}${h.crit?' · crit':''}</small></div>`).join('')}</div>`:'<div class="help keep note">No hits yet this month.</div>'}
      ${hl.length?`<div class="hits" style="margin-top:6px">${hl.map(h=>`<div><span class="sub num">${nice(h.d)}</span><b class="num" style="color:var(--bad)">+${-h.dmg}</b><small class="sub">${esc(h.l)}</small></div>`).join('')}</div>`:''}
      <button class="btn sm" style="margin-top:12px;width:100%;justify-content:center" onclick="gSheetClose();${B.go}">⚔️ Go hit it ›</button></div>`; }
  gSheet(html); }

/* ===================== b226: animated boss art (SVG + CSS) ===================== */
function golemArt(pct, dead){ const heat=dead?0:Math.max(.25,pct), cr=`rgba(255,${Math.round(90+80*heat)},20,${(.35+.65*heat).toFixed(2)})`;
  if (dead) return `<svg viewBox="0 0 200 150" class="ba ba-dead"><ellipse cx="100" cy="132" rx="70" ry="10" fill="#000" opacity=".35"/>${[[60,120,22],[92,124,26],[128,121,20],[110,108,16],[78,110,14]].map(([x,y,r])=>`<polygon points="${x-r},${y+10} ${x-r*.6},${y-r*.7} ${x+r*.5},${y-r} ${x+r},${y+10}" fill="#4a4440" stroke="#2a2422" stroke-width="2"/>`).join('')}<circle cx="100" cy="118" r="5" fill="#ff7a1a" class="ba-pulse" opacity=".6"/></svg>`;
  return `<svg viewBox="0 0 200 150" class="ba"><defs><radialGradient id="gcore" cx="50%" cy="50%" r="50%"><stop offset="0" stop-color="#fff3b0"/><stop offset=".45" stop-color="#ffb11a"/><stop offset="1" stop-color="#ff3d00" stop-opacity="0"/></radialGradient></defs>
    <ellipse cx="100" cy="138" rx="58" ry="8" fill="#ff5a00" opacity=".25" class="ba-pulse"/>
    <g class="ba-bob">
      <path d="M62 132 L70 96 L58 70 L72 40 L100 30 L128 40 L142 70 L130 96 L138 132 L114 132 L108 108 L92 108 L86 132 Z" fill="#3b2b24" stroke="#1d1411" stroke-width="3"/>
      <path d="M58 70 L34 84 L28 112 L42 116 L50 92 L66 84" fill="#33251f" stroke="#1d1411" stroke-width="3" class="ba-armL"/>
      <path d="M142 70 L166 84 L172 112 L158 116 L150 92 L134 84" fill="#33251f" stroke="#1d1411" stroke-width="3" class="ba-armR"/>
      <g stroke="${cr}" stroke-width="2.4" fill="none" stroke-linecap="round" class="ba-glow"><path d="M78 48 L88 62 L82 76"/><path d="M122 50 L114 64 L120 80"/><path d="M90 88 L100 98 L112 90"/><path d="M40 92 L48 100"/><path d="M160 92 L152 102"/><path d="M96 112 L98 126"/></g>
      <circle cx="100" cy="72" r="15" fill="url(#gcore)" class="ba-pulse"/>
      <path d="M84 50 L94 48 L92 54 Z M116 50 L106 48 L108 54 Z" fill="#ffd166" class="ba-eye"/>
    </g>
    ${[0,1,2].map(i=>`<circle cx="${70+i*30}" cy="118" r="2.6" fill="#ff7a1a" class="ba-drip" style="animation-delay:${i*.7}s"/>`).join('')}
  </svg>`; }
function algoArt(pct, dead){ const n=6, open=dead?0:1;
  const stalks=[...Array(n)].map((_,i)=>{ const a=-160+i*28, x=100+Math.cos(a*Math.PI/180)*70, y=96+Math.sin(a*Math.PI/180)*62; return `<g class="ba-sway" style="transform-origin:100px 120px;animation-delay:${i*.35}s"><path d="M100 120 Q${(100+x)/2+((i%2)?14:-14)} ${(120+y)/2} ${x} ${y}" stroke="#123a4a" stroke-width="7" fill="none" stroke-linecap="round"/><path d="M100 120 Q${(100+x)/2+((i%2)?14:-14)} ${(120+y)/2} ${x} ${y}" stroke="#2bd4ff" stroke-width="2" fill="none" opacity=".5"/>${open?`<g class="ba-blink" style="animation-delay:${i*.9}s;transform-origin:${x}px ${y}px"><ellipse cx="${x}" cy="${y}" rx="9" ry="7" fill="#e8fbff"/><circle cx="${x+1}" cy="${y}" r="3.6" fill="#0b2b3a"/><circle cx="${x+2}" cy="${y-1.5}" r="1.2" fill="#fff"/></g>`:`<path d="M${x-8} ${y} Q${x} ${y+5} ${x+8} ${y}" stroke="#7aa" stroke-width="2" fill="none"/>`}</g>`; }).join('');
  return `<svg viewBox="0 0 200 150" class="ba ${dead?'ba-dead':''}"><defs><radialGradient id="aeye" cx="50%" cy="50%" r="50%"><stop offset="0" stop-color="#ffffff"/><stop offset="1" stop-color="#bff3ff"/></radialGradient><linearGradient id="abeam" x1="0" x2="0" y1="0" y2="1"><stop offset="0" stop-color="#4dd8ff" stop-opacity=".55"/><stop offset="1" stop-color="#4dd8ff" stop-opacity="0"/></linearGradient></defs>
    ${open?`<polygon points="100,110 40,150 160,150" fill="url(#abeam)" class="ba-scan"/>`:''}
    ${stalks}
    <g class="ba-bob"><circle cx="100" cy="112" r="28" fill="#0d2430" stroke="#2bd4ff" stroke-width="2"/>
    ${open?`<ellipse cx="100" cy="112" rx="22" ry="17" fill="url(#aeye)"/><g class="ba-look"><circle cx="100" cy="112" r="10" fill="#0aa6d8"/><circle cx="100" cy="112" r="5" fill="#04161e"/><circle cx="103" cy="108" r="2.2" fill="#fff"/></g>`:`<path d="M80 112 Q100 124 120 112" stroke="#7aa" stroke-width="3" fill="none"/>`}</g>
  </svg>`; }
function hermitArt(pct, dead){ return `<svg viewBox="0 0 200 150" class="ba ${dead?'ba-dead':''}"><defs><radialGradient id="hglow" cx="50%" cy="40%" r="60%"><stop offset="0" stop-color="#bda2ff" stop-opacity=".9"/><stop offset="1" stop-color="#bda2ff" stop-opacity="0"/></radialGradient></defs>
    <path d="M20 20 L60 20 M20 20 L20 60 M20 20 L48 48 M28 20 Q30 34 20 36 M40 20 Q40 40 20 46" stroke="#5a4f7a" stroke-width="1" fill="none" opacity=".7"/>
    <path d="M30 140 L30 70 Q30 52 48 52 L152 52 Q170 52 170 70 L170 140" fill="#2a2140" stroke="#140f22" stroke-width="3"/>
    <rect x="22" y="96" width="156" height="34" rx="12" fill="#3a2d58" stroke="#140f22" stroke-width="3"/>
    ${dead?`<g transform="translate(118 132) rotate(24)"><path d="M-14 0 L-14 -12 L-7 -5 L0 -15 L7 -5 L14 -12 L14 0 Z" fill="#f5c542" stroke="#8a6a12" stroke-width="1.5"/></g><text x="100" y="86" text-anchor="middle" font-size="11" fill="#bda2ff" opacity=".7">the couch is empty</text>`:`
    <g class="ba-bob"><path d="M70 100 Q70 62 100 58 Q130 62 130 100 Z" fill="#1d1630" stroke="#0c0916" stroke-width="3"/>
      <ellipse cx="100" cy="80" rx="20" ry="18" fill="#0c0916"/>
      <ellipse cx="100" cy="86" rx="30" ry="24" fill="url(#hglow)" class="ba-flicker"/>
      <circle cx="93" cy="80" r="2.4" fill="#e9dcff" class="ba-eye"/><circle cx="107" cy="80" r="2.4" fill="#e9dcff" class="ba-eye"/>
      <g class="ba-crown"><path d="M82 60 L82 46 L91 54 L100 42 L109 54 L118 46 L118 60 Z" fill="#f5c542" stroke="#8a6a12" stroke-width="1.5"/><circle cx="100" cy="50" r="2.2" fill="#ff5a7a"/></g>
      <rect x="92" y="96" width="16" height="24" rx="3" fill="#0c0916" stroke="#bda2ff" stroke-width="1.2"/><rect x="94" y="99" width="12" height="17" rx="1.5" fill="#cbb6ff" class="ba-flicker"/></g>`}
    ${[0,1,2].map(i=>`<text x="${150+i*8}" y="${48-i*10}" font-size="${9+i*2}" fill="#bda2ff" opacity=".7" class="ba-zz" style="animation-delay:${i*.8}s">z</text>`).join('')}
  </svg>`; }
function fogArt(pct, dead){ const sun=dead?1:Math.max(0,1-pct);
  const puff=(x,y,r,o,d,c)=>`<g class="ba-drift" style="animation-delay:${d}s;animation-duration:${9+r/6}s"><circle cx="${x}" cy="${y}" r="${r}" fill="${c}" opacity="${o}"/><circle cx="${x+r*.8}" cy="${y+4}" r="${r*.75}" fill="${c}" opacity="${o}"/><circle cx="${x-r*.8}" cy="${y+6}" r="${r*.7}" fill="${c}" opacity="${o}"/></g>`;
  return `<svg viewBox="0 0 200 150" class="ba"><defs><radialGradient id="fsun" cx="50%" cy="50%" r="50%"><stop offset="0" stop-color="#fff6c2"/><stop offset="1" stop-color="#ffcf4d" stop-opacity="0"/></radialGradient></defs>
    <rect width="200" height="150" fill="${dead?'#7fc8ff':'transparent'}" opacity=".35"/>
    <circle cx="150" cy="38" r="${18+sun*16}" fill="url(#fsun)" opacity="${(.15+sun*.85).toFixed(2)}" class="ba-pulse"/><circle cx="150" cy="38" r="${6+sun*8}" fill="#ffe27a" opacity="${(.2+sun*.8).toFixed(2)}"/>
    ${dead?'':[[50,70,30,.75,0,'#d9d2e6'],[120,90,36,.8,1.5,'#cfc6de'],[80,112,32,.85,.8,'#e6e0ef'],[150,118,26,.7,2.2,'#d2cadf'],[30,118,24,.65,3,'#cbc2da']].map(a=>puff(...a)).join('')}
    ${dead?'':`<g class="ba-blink" style="transform-origin:100px 92px"><ellipse cx="88" cy="92" rx="7" ry="4" fill="#ff9ad5"/><ellipse cx="112" cy="92" rx="7" ry="4" fill="#ff9ad5"/><circle cx="88" cy="92" r="2" fill="#2a1030"/><circle cx="112" cy="92" r="2" fill="#2a1030"/></g>`}
    ${dead?`<path d="M30 120 Q100 96 170 120" stroke="#fff" stroke-width="2" fill="none" opacity=".6"/><text x="100" y="138" text-anchor="middle" font-size="11" fill="#fff" opacity=".85">clear skies</text>`:''}
  </svg>`; }
function stingerArt(pct, dead){ return `<svg viewBox="0 0 200 150" class="ba ${dead?'ba-dead':''}"><defs><linearGradient id="scard" x1="0" x2="1"><stop offset="0" stop-color="#2b2f3a"/><stop offset="1" stop-color="#4a5163"/></linearGradient></defs>
    <ellipse cx="100" cy="134" rx="62" ry="7" fill="#000" opacity=".3"/>
    <g class="${dead?'':'ba-bob'}">
      <g class="${dead?'':'ba-tail'}" style="transform-origin:138px 96px"><path d="M138 96 Q170 92 168 62 Q166 36 140 34" stroke="#c0392b" stroke-width="9" fill="none" stroke-linecap="round"/><path d="M138 96 Q170 92 168 62 Q166 36 140 34" stroke="#ff7a59" stroke-width="3" fill="none" stroke-dasharray="6 6"/><path d="M142 26 L128 36 L144 42 Z" fill="#ffd166" stroke="#7a2b12" stroke-width="1.5"/></g>
      <rect x="58" y="76" width="84" height="52" rx="8" fill="url(#scard)" stroke="#111" stroke-width="2.5"/>
      <rect x="68" y="90" width="16" height="12" rx="2" fill="#d4b35a"/><path d="M68 96 H84 M76 90 V102" stroke="#8a6a12" stroke-width="1"/>
      <text x="100" y="121" text-anchor="middle" font-size="7" fill="#ffb199" font-family="monospace">•••• 1176</text>
      <circle cx="122" cy="90" r="4" fill="${dead?'#555':'#ff453a'}" class="ba-eye"/><circle cx="132" cy="90" r="4" fill="${dead?'#555':'#ff453a'}" class="ba-eye"/>
      <g class="${dead?'':'ba-snapL'}" style="transform-origin:62px 90px"><path d="M62 90 L36 80 L22 66" stroke="#c0392b" stroke-width="6" fill="none" stroke-linecap="round"/><path d="M22 66 L10 58 M22 66 L12 74" stroke="#c0392b" stroke-width="5" stroke-linecap="round"/></g>
      <g class="${dead?'':'ba-snapR'}" style="transform-origin:62px 112px"><path d="M62 112 L34 122 L20 136" stroke="#c0392b" stroke-width="6" fill="none" stroke-linecap="round"/></g>
      ${[0,1,2].map(i=>`<path d="M${74+i*22} 128 L${70+i*22} 140" stroke="#c0392b" stroke-width="4" stroke-linecap="round" class="ba-leg" style="animation-delay:${i*.15}s"/>`).join('')}
    </g></svg>`; }
function drakeArt(pct, dead){ return `<svg viewBox="0 0 200 150" class="ba ${dead?'ba-dead':''}"><defs><linearGradient id="dscale" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ff9a3c"/><stop offset="1" stop-color="#d4581a"/></linearGradient></defs>
    <g class="${dead?'':'ba-flap'}" style="transform-origin:100px 70px"><path d="M100 70 L30 30 L46 62 L20 64 L44 82 Z" fill="#b8481a" stroke="#4a1a08" stroke-width="2.5"/><path d="M100 70 L170 30 L154 62 L180 64 L156 82 Z" fill="#b8481a" stroke="#4a1a08" stroke-width="2.5"/></g>
    <g class="${dead?'':'ba-bob'}">
      <path d="M70 130 Q60 96 84 80 L116 80 Q140 96 130 130 Z" fill="url(#dscale)" stroke="#4a1a08" stroke-width="3"/>
      ${[0,1,2,3].map(i=>`<path d="M${82+i*12} ${96+(i%2)*8} l6 -6 l6 6" stroke="#ffd2a8" stroke-width="2" fill="none" opacity=".7"/>`).join('')}
      <path d="M76 82 Q74 44 100 40 Q126 44 124 82 Z" fill="url(#dscale)" stroke="#4a1a08" stroke-width="3"/>
      <path d="M82 46 L74 26 L90 42 M118 46 L126 26 L110 42" fill="#ffd166" stroke="#4a1a08" stroke-width="2"/>
      <ellipse cx="90" cy="58" rx="5" ry="${dead?1:4}" fill="${dead?'#333':'#fff3b0'}" class="ba-eye"/><ellipse cx="110" cy="58" rx="5" ry="${dead?1:4}" fill="${dead?'#333':'#fff3b0'}" class="ba-eye"/>
      <path d="M92 74 Q100 80 108 74" stroke="#4a1a08" stroke-width="2.5" fill="none"/><circle cx="95" cy="70" r="1.6" fill="#4a1a08"/><circle cx="105" cy="70" r="1.6" fill="#4a1a08"/>
      ${dead?'':[0,1,2].map(i=>`<circle cx="${96+i*4}" cy="66" r="4" fill="#bbb" opacity=".6" class="ba-smoke" style="animation-delay:${i*.6}s"/>`).join('')}
      <circle cx="100" cy="104" r="11" fill="#ff7a1a" stroke="#4a1a08" stroke-width="2"/><text x="100" y="108" text-anchor="middle" font-size="9" font-weight="900" fill="#4a1a08">D</text>
    </g></svg>`; }

/* ===================== b226: the Bosses page — every boss, animated, in one place ===================== */
function bossList(){ return ladder().map(b=>({id:b.id, area:b.sub, c:b.c, name:b.n, title:b.sub, pct:b.pct, dead:b.dead, hpT:b.hp!=null?String(Math.round(b.hp)):Math.round(b.pct*100)+'%', maxT:b.max!=null?b.max+' HP':'100%', phase:b.dead?'Beaten':'Awake', phases:['Awake','Beaten'], lore:'', how:[['Play your cards',b.cards+' ready']], attack:['Heals','when you go quiet'], loot:'XP · chest · trophy', hits:[], art:()=>{ const k=b.k||(b.id==='year'?'oldyear':b.id==='season'?SEASON_SK[+THIS_Q.slice(-1)]:''), src=k&&bigStill(k); return src?`<img class="bp-art${b.dead?' dead':''}" src="${src}" alt="">`:`<div class="cf-ic">${b.dead?'💀':b.ic}</div>`; }, go:b.open})); }   /* b363: the real villain art, not its emoji */
function bossListOld(){ const L=[];
  try { const V=vault(); if (V.max) L.push({id:'vault', area:'MODEL', c:'#ff3df2', name:'The Vault', title:'Hoard of the Agency', pct:V.pct, dead:V.hp<=0, hpT:money0(V.hp), maxT:money0(V.max), phase:phaseOf(V.pct)[1], phases:VAULT_PH.map(p=>p[1]),
    lore:'Your agency’s ledger, swollen with money you already earned on set. It doesn’t fight — it just sits on your pay and waits for you to forget.',
    how:[['An agency check lands','its full amount'],['You type in a check the bank hasn’t posted','counts right away']], attack:['Slow Pay','every month a job stays unpaid, it gets harder to pry loose — chase the oldest invoice'], loot:'Broke the Bank trophy · big XP chest',
    hits:V.hits.map(h=>({d:h.d, v:'−'+money0(h.amt), l:'check landed'})), art:()=> (pxOn()&&PXW.vault_idle)?bossSprite('vault',V,0):vaultArt(V,0), go:"go('model')"}); } catch(e){}
  for (const k of ['datum','content']) L.push(abItem(k));
  try { const W=aBoss(); if (W.max){ const u=gU(), w=v=>Math.round(gShowW(v)).toLocaleString(); L.push({id:'warden', area:'BODY', c:'#ff5a5a', name:'The Iron Warden', title:'Keeper of the Monthly Gate', pct:W.hp/W.max, dead:!!W.dead, hpT:w(W.hp), maxT:w(W.max)+' '+u, phase:wardenPhase(W.hp/W.max)[1], phases:['Dormant','Stirring','Cracked','Broken'],
    lore:'A stone sentinel that measures you in weight moved. A new gate rises on the 1st of every month, sized to what you lifted before.',
    how:[[`Every ${u} you lift`,'1 HP'],['A personal record','crit']], attack:['New gate','it rebuilds every month — miss a month and it’s waiting'], loot:'Iron trophy · rank points',
    hits:W.hits.slice().sort((a,b)=>b.d.localeCompare(a.d)).map(h=>({d:h.d, v:'−'+w(h.dmg), l:h.crit?h.crit+' crit':'session'})), art:()=>PXW.warden_idle?(pxOn()?bossSprite('warden',{hp:W.hp,max:W.max,pct:W.hp/W.max},false):`<img class="bossimg ${W.dead?'dead':''}" src="${PXW.warden_still.src}" alt="">`):wardenArt(W), go:"go('gym')"}); } } catch(e){}
  try { const Wy=wyrm(); if (Wy.need>1) L.push({id:'wyrm', area:'MONEY', c:'#39ff9f', name:'The Tax Wyrm', title:'Coiled on the Buffer', pct:Wy.pct, dead:Wy.hp<=0, hpT:money0(Wy.hp), maxT:money0(Wy.max), phase:(WYRM_PH.find(p=>Wy.pct>=p[0])||WYRM_PH[3])[1], phases:WYRM_PH.map(p=>p[1]),
    lore:'A coin-scaled serpent that eats 32% of every check you get. Its HP is your tax gap — what you owe since January minus what you’ve set aside or paid.',
    how:[['Tax Buffer move ticked on a check','its amount'],['Estimated payment logged','its amount'],['A write-off confirmed','32% of it']], attack:['Hoard','every check that lands grows it by 32% of the check'], loot:'Wyrmslayer trophy · big XP chest',
    hits:Wy.hits.map(h=>({d:h.d, v:'−'+money0(h.amt), l:h.l||'set aside'})), art:()=> (pxOn()&&PXW.wyrm_idle)?bossSprite('wyrm',Wy,0):wyrmArt(Wy,0), go:"go('money');setMoneyTab('taxes')"}); } catch(e){}
  try { for (const b of cardBosses()) L.push({id:'card-'+b.name, area:'MONEY', c:b.name==='Savor'?'#ff6b5a':'#ff9a3c', name:b.name, title:b.title, pct:b.pct, dead:b.dead, hpT:money0(b.hp), maxT:money0(b.max), phase:b.dead?'Slain':b.pct>.66?'Full power':b.pct>.33?'Wounded':'Cornered', phases:['Full power','Wounded','Cornered','Slain'],
    lore:b.name==='Savor'?'A scorpion made of plastic and late fees. It’s the smaller one — and it’s over its $1,000 limit, so it strikes first.':'An orange drake that hoards your old purchases. Bigger and slower — it gets its turn after the Stinger falls.',
    how:[['A card payment you tick on a check','its amount'],['Paid to $0','+500 XP kill']], attack:['Interest','~27% a year gets added back every month you carry a balance'], loot:'+500 XP · card freed for good',
    hits:b.hits.map(h=>({d:h.d, v:'−'+money0(h.amt), l:'payment'})), art:()=>bossArtFor(b.name,b.pct,b.dead,b.name==='Savor'?stingerArt:drakeArt), go:"go('money')"}); } catch(e){}
  for (const k of ['social','mind']) L.push(abItem(k));   // b317: the Someday Spider retired with the side hustle
  return L; }
const BOSS_SPR={hustle:'spider',datum:'golem', content:'algo', social:'hermit', mind:'fog', Savor:'stinger', Discover:'drake'};
function bossArtFor(key, pct, dead, svg){ const sp=BOSS_SPR[key]; if (sp && PXW[sp+'_idle'] && pxOn()) return bossSprite(sp, {hp:dead?0:Math.max(1,pct*100), max:100, pct}, 0); if (sp && PXW[sp+'_idle']) return `<img class="bossimg ${dead?'dead':''}" style="image-rendering:pixelated" src="${(PXW[sp+'_still']||PXW[sp+'_idle']).src}" alt="">`; return svg(pct, dead); }
function abItem(k){ const B=aBossState(k), A={datum:golemArt, content:algoArt, social:hermitArt, mind:fogArt, hustle:(p,d)=>`<div class="bossimg ${d?'dead':''}" style="font-size:72px;display:grid;place-items:center">🕷️</div>`}[k];
  return {id:k, area:B.area, c:B.c, name:B.name, title:B.title, pct:B.pct, dead:B.dead, hpT:Math.round(B.hp), maxT:B.max+' HP', phase:B.phase, phases:B.phases, lore:B.lore, how:B.hits, attack:B.attack, loot:B.loot,
    hits:B.E.map(e=>({d:e.d, v:(e.heal?'+':'−')+Math.abs(e.dmg), l:e.l+(e.crit?' · crit':''), heal:e.heal})), art:()=>bossArtFor(k,B.pct,B.dead,A), go:B.go, loot:B.dead&&B.killedOn<GAME_START?'Already down when bosses arrived · next month’s gate pays 300 XP':B.loot}; }
let bossFocus=null;
function bossGo(id){ bossFocus=id; go('bosses'); setTimeout(()=>document.getElementById('boss-'+id)?.scrollIntoView({behavior:'smooth',block:'start'}),120); }
function vBosses(){ return `<div class="bp-head sec"><button class="btn ghost sm" onclick="stMode='progress';go('evolve')">‹ Profile</button><div><h1>Bosses</h1><div class="sub">Weekly · season · year</div></div></div><div class="card sec">${ladderHtml()}</div>${moneyQuestsCard()}`; }
function vBossesOld(){ const L=bossList(), up=L.filter(b=>!b.dead).length, mo=MON3[+TODAY.slice(5,7)-1], left=monthDays(TODAY.slice(0,7))-(+TODAY.slice(8,10));
  return `<div class="bp-head sec"><button class="btn ghost sm" onclick="stMode='progress';go('evolve')">‹ Profile</button><div><h1>⚔️ Bosses</h1><div class="sub">${up} awake · ${L.length-up} down · ${mo} gates close in ${left} day${left===1?'':'s'}</div></div></div>
    <div class="bp-jump sec">${L.map(b=>`<button style="--c:${b.c}" class="${b.dead?'dead':''}" onclick="document.getElementById('boss-${b.id}')?.scrollIntoView({behavior:'smooth',block:'start'})"><i>${b.dead?'💀':''}</i>${esc(b.name.replace(/^The /,''))}</button>`).join('')}</div>
    ${L.map(bossCardHtml).join('')}`; }
function bossCardHtml(b){ const pi=b.dead?b.phases.length-1:Math.max(0,b.phases.indexOf(b.phase));
      return `<div class="card sec bp-card ${b.dead?'dead':''} ${bossFocus===b.id?'focus':''}" id="boss-${b.id}" style="--c:${b.c}">
      <div class="row between"><span class="bp-area">${b.area}</span><span class="chip">${b.dead?'💀 Defeated':esc(b.phase)}</span></div>
      <h2 class="bp-name">${esc(b.name)}</h2><div class="bp-title">${esc(b.title)}</div>
      <div class="bp-arena ph${pi}">${(()=>{ try { return b.art(); } catch(e){ return ''; } })()}</div>
      <div class="hp big"><b style="width:${Math.max(b.dead?0:1,Math.round(b.pct*100))}%"></b><span class="num">${b.hpT} / ${b.maxT}</span></div>
      <div class="ab-ph" style="margin-top:10px">${b.phases.map((p,i)=>`<span class="${i===pi?'on':''}">${esc(p)}</span>`).join('')}</div>
      <p class="ab-lore">${b.lore}</p>
      <div class="ab-grid"><div><div class="tag">⚔️ How to hit it</div>${b.how.map(([x,y])=>`<div class="row between ab-li"><span>${x}</span><b>${y}</b></div>`).join('')}</div>
        <div><div class="tag">🩸 Its attack</div><div class="ab-li"><b>${b.attack[0]}</b><div class="sub">${b.attack[1]}</div></div><div class="tag" style="margin-top:10px">🎁 Loot</div><div class="ab-li">${b.loot}</div></div></div>
      <details class="pc-edit"><summary>Battle log · ${b.hits.length}</summary>${b.hits.length?`<div class="hits">${b.hits.slice(0,12).map(h=>`<div><span class="sub num">${h.d?nice(h.d):'—'}</span><b class="num" style="color:${h.heal?'var(--bad)':'var(--good)'}">${h.v}</b><small class="sub">${esc(h.l||'')}</small></div>`).join('')}</div>`:'<div class="help keep note">No hits yet.</div>'}</details>
      <button class="btn sm" style="margin-top:12px;width:100%;justify-content:center" onclick="${b.go}">⚔️ Go hit it ›</button></div>`; }
// b332: every boss, one sheet — awake ones first
function bossAll(){ const L=ladder(), W=(()=>{ try { return wkBoss(); } catch(e){ return {none:1}; } })(), up=L.filter(b=>!b.dead), n=+THIS_Q.slice(-1);   /* b364: the Bestiary — one light screen, the villains' own art */
  const key=b=>b.k||(b.id==='year'?'oldyear':b.id==='season'?SEASON_SK[n]:''), line=!W.none&&!W.dead?`<y>${esc(vilShort(W))}</y> ${esc(W.st?('feeds on skipped '+stW(W.st)+'.'):'')} ${Math.round(W.hp)} HP left. It heals when you go quiet.`:up.length?`${up.length} still awake. Start with <y>${esc(up[0].n.replace(/^The /,''))}</y>.`:'Every page in this book is crossed out. Good.';
  gSheet(plHead('bestiary',`${up.length} AWAKE · ${L.length-up.length} BEATEN`, line)+`<div class="pl-b td1"><div class="bs-g">${L.map(b=>{ const src=bigStill(key(b)); return `<button class="bs-c ${b.dead?'dead':''}" style="--c:${b.c||'#ff6b8a'}" onclick="gSheetClose();${b.open}">${src?`<img src="${src}" alt="" loading="lazy">`:`<span class="bs-e">${b.ic}</span>`}<b>${esc(b.n.replace(/^The /,''))}</b><small>${esc(b.sub)}</small><i><u style="width:${Math.round((b.dead?0:b.pct)*100)}%"></u></i><em>${b.dead?'BEATEN':'FIGHT ›'}</em></button>`; }).join('')}</div>
    <div class="tag" style="margin:16px 0 8px">FIELD GUIDE · ${CODEX_ORDER.filter(st=>codexMet(st)).length}/${CODEX_ORDER.length} MET</div><div class="bs-fg">${CODEX_ORDER.map((st,i)=>{ const V=villain(st), met=codexMet(st), bt=codexBeaten(st), src=bigStill(V.k); return `<button class="bs-f ${met?'':'unk'}" onclick="gSheetClose();codexOpen('${st}')" aria-label="${esc(V.n)}${met?'':' · not met yet'}">${src?`<img src="${src}" alt="" loading="lazy">`:`<span>${met?V.ic:'?'}</span>`}<b>${esc(vilShort(V))}</b><em class="bs-pt">${esc(vPat(V.k))}</em><small>${String(i+1).padStart(2,'0')} ${bt?` · ✕${bt}`:''}</small></button>`; }).join('')}</div></div>`); }   /* b364: the field guide — every villain, unmet ones as shadows */
function bossPeek(id){ if (id==='wk') return vsFight(); if (id==='season') return seasonFight(); if (id==='year') return yearFight(); const ak=String(id).replace(/^ab_/,''); if (ABOSS[ak]) return fightOpen(ak); const L=bossList(), b=L.find(x=>x.id===id)||L.find(x=>x.id===String(id).replace(/^ab_/,'')); if (!b) return; /* the city calls area bosses ab_<area> */ bossFocus=b.id; gSheet(bossCardHtml(b).replace('card sec bp-card','bp-card bp-in')); }

/* b228: new places you've eaten — every restaurant charge in the bank + Resy/OpenTable bookings; a place counts once, the first time it shows up */
function spotKey(desc){ let s=String(desc||'').toUpperCase(); if (/VENDING|HUDSON ?NEWS|DOORDASH|UBER\s*\*?\s*EATS|GRUBHUB|SEAMLESS|POSTMATES|INSTACART/.test(s)) return null;
  s=s.split(' · ')[0].replace(/^(TST\s*\*|SQ\s*\*|PY\s*\*|SP\s*\*|DD\s*\*|INKD\s+|LS\s+|CHECKCARD\s+\d+\s+|PURCHASE\s+\d+\s+|POS\s+)/,'').replace(/APPLE PAY.*/,'').replace(/[^A-Z& ]/g,' ');
  const w=s.split(/\s+/).filter(x=>x&&!['THE','STORE'].includes(x)); return w.slice(0,2).join(' ')||null; }
function spotsAll(){ return rpgC('spots',()=>{ const first={}; const add=(k,d,name)=>{ if (k && (!first[k] || d<first[k].d)) first[k]={d,name}; };
  for (const t of (S.money.budget?.txns||[])) if (t.amt<0 && (t.sc||spendCat(t))==='food') add(spotKey(t.desc), t.d, (t.desc||'').split(' · ')[0]);
  try { for (const e of socAll()) if (/resy|opentable/i.test(e.src||'')) add(String(e.name||'').toUpperCase().replace(/[^A-Z& ]/g,' ').split(/\s+/).filter(Boolean).slice(0,2).join(' '), e.d, e.name); } catch(e){}
  return first; }); }
const SPOTS_FROM='2026-10-20'; // everything the bank already showed before this counts as places you knew
function newSpots(a,b){ return Object.values(spotsAll()).filter(x=>x.d>=SPOTS_FROM && x.d>=a && x.d<=b); }

