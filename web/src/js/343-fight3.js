/* ===================== b419: the nightly turn (redesign stage 1). From the week it starts (saved, always a Monday after this build first runs):
   every action you log this week is a card in the week's deck. Each night you draw 5, play up to 3 and may hold 1 for tomorrow. Cards have one of
   seven types; pairs played the same night multiply: Action+Rest, Make+Social, Money+Mind (damage = played numbers × (1 + pairs)). Each night the
   villain shows its intent — HEAL (it heals overnight) or BLOCK (your hit is halved) — and one card of its weak type stops it. Cards 3+ days old
   play at half. Weeks before the start keep their old rules, so no past win or XP changes. ===================== */
const T3=['action','rest','money','make','social','mind','work'];
const T3N={action:'Action',rest:'Rest',money:'Money',make:'Make',social:'Social',mind:'Mind',work:'Work'};
const T3C={action:'#ff6a6a',rest:'#b48cff',money:'#4fe08a',make:'#ff9a3d',social:'#ff6ad8',mind:'#6af0ff',work:'#ffd36b'};
const T3PAIR={action:'rest',rest:'action',make:'social',social:'make',money:'mind',mind:'money'};
const T3AREA={BODY:'action',MONEY:'money',CONTENT:'make',DATUM:'make',SOCIAL:'social',MIND:'mind',MODEL:'work'};
const V3STOP={leak:'money',mind:'mind',social:'social',datum:'make',content:'make',hustle:'work',warden:'action'};
function c3Type(c){ if (!c) return 'work'; if (REST_RE.test(c.l||'')) return 'rest'; if (c.kind==='paid'||c.kind==='bomb') return 'money'; return T3AREA[c.area]||'mind'; }
function p3From(){ const R=R_(); if (!R.pairsFrom){ const lf=leanFrom(); let w=isoWeek(lf); if (weekMonday(w)<lf) w=weekShift(w,1); R.pairsFrom=w; } return R.pairsFrom; }
function p3On(w){ return !!w && w>=p3From(); }
function p3Mult(types){ const n=t=>types.filter(x=>x===t).length; return 1+n('action')*n('rest')+n('make')*n('social')+n('money')*n('mind'); }
function p3Fade(c,d){ return c.nofade?1:daysBetween(c.d,d)>=RULES.fadeDays?.5:1; }
/* b447: villains that play differently (Story Bible, "How it fights"). From the first Monday after this build: every villain has one signature move.
   The night after it, the villain is winded (OPEN: your hit ×1.5), so a big card is worth holding. Older weeks keep the old two moves. */
function v4From(){ const R=R_(); if (!R.v4From){ let w=THIS_WEEK; if (weekMonday(w)<TODAY||S.xpFloor) w=weekShift(w,1); if (S.fresh&&S.fresh>=TODAY) w=THIS_WEEK; R.v4From=weekMonday(w); } return R.v4From; }
const V4={
  leak:   {sig:'flood', stop:'money',  n:'FLOOD',   t:'Heals three times as much'},
  mind:   {sig:'hide',  stop:'rest',   n:'HIDE',    t:'Your strongest card counts for nothing'},
  social: {sig:'lock',  stop:'social', n:'LOCK',    t:'Pairs don’t count'},
  datum:  {sig:'armour',stop:'make', small:5, n:'ARMOUR', t:'Takes a chunk off your hit, more each night'},
  hustle: {sig:'web',   stop:'make',   n:'WEB',     t:'Only two cards count'},
  content:{sig:'web',   stop:'make',   n:'WEB',     t:'Only two cards count'},
  warden: {sig:'gate',  stop:'action', n:'GATE',    t:'Halves a full three-card night'},
  sb1:{sig:'web', stop:'rest', n:'FREEZE', t:'Only two cards count'}, sb2:{sig:'armour', stop:'make', small:5, n:'THORNS', t:'Takes a chunk off your hit, more each night'},
  sb3:{sig:'gate', stop:'rest', n:'SCORCH', t:'Halves a full three-card night'}, sb4:{sig:'hide', stop:'money', n:'REAP', t:'Your strongest card counts for nothing'},
  oldyear:{sig:'lock', stop:'mind', n:'ALMOST', t:'Pairs don’t count'}};
const V4PLAN=['nSOnSOn','SOnSOnS','nnSOnSO'];
function v4Of(V){ return V4[V&&V.v4]||V4[V&&V.k]||V4.leak; }
/* b455: he is sized for hands that hold today's cards, from the first Monday after the build. Weeks already begun keep the health they had */
function tnOn(w){ const R=R_(); if (!R.tnFrom) R.tnFrom=S.fresh&&S.fresh>=TODAY||weekMonday(THIS_WEEK)>=TODAY&&!((R.n3||{})[THIS_WEEK])?THIS_WEEK:weekShift(THIS_WEEK,1); return w>=R.tnFrom; }
/* what stops a move, in words */
function v4Stop(I){ return I.small?'two small cards (a daily or less)':I.stop?`a${I.stop==='action'?'n':''} ${T3N[I.stop]} card`:''; }
function p3Intent(w,d,V,max){ const m=/^\d{4}-W/.test(w)?weekMonday(w):null; if (d<v4From() || (m&&m<v4From())) return p3Intent0(w,d,V,max);
  const M=v4Of(V), n=m?daysBetween(m,d):hashN(w)%3+daysBetween(TODAY.slice(0,4)+'-01-01',d), k=V4PLAN[hashN(w+'plan')%3][((n%7)+7)%7], pct=x=>Math.max(1,Math.round(max*x));
  if (k==='O') return {k:'open', v:0, stop:null, n:'WINDED', t:'Your hit counts ×1.5'};
  if (k==='S') return {k:M.sig, v:M.sig==='flood'?pct(RULES.healPct*3):M.sig==='armour'?pct(.05+.012*(n%7)):0, stop:M.stop, small:M.small||0, n:M.n, t:M.t};
  const h=M.sig==='flood'?true:M.sig==='gate'?false:hashN(w+'|'+d)%2===0; return {k:h?'heal':'block', v:h?pct(RULES.healPct):0, stop:M.stop, n:h?'HEAL':'BLOCK', t:h?`Heals ${pct(RULES.healPct)} tonight`:'Your hit is halved'}; }
function p3Intent0(w,d,V,max){ const k=hashN(w+'|'+d)%3===0?'block':'heal'; return {k, v:k==='heal'?Math.max(1,Math.round(max*RULES.healPct)):0, stop:V.stop||V3STOP[V.k]||'rest'}; }
/* resolve a fight night by night from the stored turns (the same for the weekly villain and the season/year finales) */
/* t = the played night, or what you would play right now: its class power and what you wear were written down when it was played */
function p3Ctx(N,by,d,m,at,t){ t=t||{}; const kinds=x=>((N[x]||{}).p||[]).map(k=>by[k]&&kindKey(by[k])); const y1=addDays(d,-1), y2=addDays(d,-2);
  return {held:!!(t.x&&t.x.h), cl:t.cl||'', gr:t.gr||null, n:t.cl!=='tycoon'?0:t.n!=null?t.n:Object.values(by).filter(c=>c.d<=d).length, off:d>m&&!(N[y1]&&N[y1].p&&N[y1].p.length), at, streak:c=>kinds(y1).includes(kindKey(c))&&kinds(y2).includes(kindKey(c))}; }
/* a played card keeps the stars it had that night */
function p3Card(c,t){ if (!c||!t||!t.ev) return c; const v=t.ev[c.key]||0, e=c.ev||0; return v===e?c:{...c, ev:v, dmg:c.dmg-e+v, sb:(c.sb||0)-e+v}; }
function p3Run(w, m, end, V, max, by, N, rlw){ let tk=(V.grudge||[]).slice(); const back=[]; let hp=max*(1-(V.cut||0)), killedOn='', heals=0, shield=false, windOn='', half=false; const plays=[], last=TODAY<end?TODAY:end;
  for (let d=m; d<=last; d=addDays(d,1)){ const t=N[d], I=p3Intent(w,d,V,max), rl=rlw?rlw(d):[]; let stop=shield; shield=false;
    if (tk.length){ const W=xcReal(tk,Object.values(by),d,m); if (W.back.length){ tk=W.left; for (const b of W.back) back.push({d,...b}); } }   /* b457: do the same kind of thing again and the card comes home by itself */
    if (t&&t.k){ const cs=(t.p||[]).map(k=>by[k]).filter(Boolean), was=hp; hp=Math.max(0,hp-t.k.d); for (const c of cs) plays.push({on:d, t:t.at||0, dmg:Math.round((was-hp)/Math.max(1,cs.length)), real:(was-hp)/Math.max(1,cs.length), c, x:1}); if (hp<=0){ killedOn=d; break; }
      if (V.sq&&!half&&hp<=max/2){ half=true; if (sqHas(V.sq,2,d)){ hp+=Math.round(max*RULES.sqWind); windOn=d; } } if (t.k.ko) hp=Math.min(max,hp+max*t.k.ko); continue; }
    if (t&&t.p&&(t.p.length||t.x)){ const cs=t.p.map(k=>p3Card(by[k],t)).filter(Boolean), s=p3Score(cs,d,I,rl,{...p3Ctx(N,by,d,m,t.at,t), sh:q5Up(w,t)}); stop=stop||s.stop; if (rl.includes('purse')&&cs.some(c=>c.t3==='money')){ stop=true; shield=true; }
      let dm=s.dmg; if (t.x){ const X=xcNight(s,I,tk); dm=X.dmg; tk=X.left; if (X.back) back.push({d,c:X.back}); if (t.x.c&&by[t.x.c]) tk=[...tk,{...by[t.x.c],tk:d}]; }   /* b456: what he holds blocks part of the hit */
      hp=Math.max(0,hp-dm);
      for (const c of cs) plays.push({on:d, t:t.at||0, dmg:Math.round(c.dmg*p3Fade(c,d)), real:Math.round(dm*(c.dmg/Math.max(1,s.base))), c, x:s.mult});
      if (hp<=0){ killedOn=d; break; } if (V.sq&&!half&&hp<=max/2){ half=true; if (sqHas(V.sq,2,d)){ hp+=Math.round(max*RULES.sqWind); windOn=d; } } }   /* b452: the season boss gets back up once, unless you took that power */
    if (d<TODAY && d<k6From() && (I.k==='heal'||I.k==='flood') && !stop && !(S.days[d]||{}).gentle && !shelterAt(d)){ const h0=hp; hp=Math.min(max,hp+I.v); if (hp>h0) heals++; } }
  return {hp, killedOn, heals, plays, windOn, taken:killedOn?[]:tk, back}; }
/* one night's hit: numbers (faded) added, × pairs, halved by an unstopped BLOCK */
function p3Score(cards, d, I, rl, ctx){ return p3RelicNight(cards, d, I, rl||[], ctx); }   /* b447: one place for the maths, relics or not */
/* b455: what a night was really worth: the best three of that day's cards, pairs and all */
function tnDayPot(L){ const C=L.slice().sort((x,y)=>y[0]-x[0]).slice(0,10), n=C.length; let m=0; for (let i=0;i<n;i++) for (let j=i;j<n;j++) for (let k=j;k<n;k++){ if (k===j&&j!==i) continue; const T=i===j?(k===j?[C[i]]:null):[C[i],C[j],C[k]]; if (!T) continue; const v=T.reduce((s,x)=>s+x[0],0)*p3Mult(T.map(x=>x[1])); if (v>m) m=v; } for (let i=0;i<n;i++) for (let j=i+1;j<n;j++){ const v=(C[i][0]+C[j][0])*p3Mult([C[i][1],C[j][1]]); if (v>m) m=v; } return m; }
function p3Pot(a,b,st,gr,ev,pr){ if (pr) return rpgC('tnpot:'+a+b+(st?JSON.stringify(st):'')+(gr?JSON.stringify(gr):'')+(ev?'ev':''),()=>{ const by={}; for (const e of actionsIn(a,b)){ const t=c3Type(e); (by[e.d] ||= []).push([e.dmg+(st?RULES.tnStat*st5Bonus(st[e.st]):0)+(gr?RULES.tnGr*grAdd(gr,{area:e.area,t3:t}):0)+(ev?RULES.tnGr*(cardTier(e)-1):0),t]); } return Object.values(by).reduce((t,L)=>t+tnDayPot(L),0); });
   return rpgC('p3pot:'+a+b+(ev?'ev':'')+(st?JSON.stringify(st):'')+(gr?JSON.stringify(gr):''),()=>{ const by={}; for (const e of actionsIn(a,b)) (by[e.d] ||= []).push(e.dmg+(st?RULES.statHp*st5Bonus(st[e.st]):0)+(gr?RULES.grHp*grAdd(gr,{area:e.area,t3:c3Type(e)}):0)+(ev?RULES.grHp*(cardTier(e)-1):0)); return Object.values(by).reduce((t,L)=>t+L.sort((x,y)=>y-x).slice(0,3).reduce((u,v)=>u+v,0),0); }); }
function wkBoss3(w,V,pb){ const m=weekMonday(w), end=addDays(m,6), R=R_(), N=(R.n3||{})[w]||{};
  const v4=m>=v4From(), adj=tnOn(w)&&pb&&!pb.none?Math.min(RULES.tnMax,Math.max(.6,(tnOn(pb.w)?pb.adj||1:1)*(pb.sheltered?1:pb.dead?RULES.tnUp:RULES.tnDown))):pb&&!pb.none?Math.min(clHp(w)>1?1.85:q5On(w)?1.65:v4?1.3:3,Math.max(v4?.55:.6,(pb.adj||1)*(pb.sheltered?1:pb.dead?1.1:.85))):1, tier=({hard:1.2,easy:.85}[S.weeks?.[w]?.vilTier]||1);
  const base=p3Pot(addDays(m,-28),addDays(m,-1),q5On(w)?st5For(w):null, grFor(w), evOn(w),tnOn(w))/4*(tnOn(w)?RULES.tnHp:v4?RULES.v4Hp:RULES.p3Hp)*q5Hp(w)*clHp(w), max=k6Wk(w)?k6Hp(w):Math.max(v4?24:RULES.wkHpMin, Math.round(base*adj*tier));   /* sized to what you could have played: your best 3 cards each night of the last 4 weeks */
  const seen={}, deck=[], by={}, st5=q5On(w)?st5For(w):{};   /* b450: stats make their own cards stronger */
  for (const e of actionsIn(m,end)){ const id=e.d+'|'+e.l, n=seen[id]=(seen[id]||0)+1, key='w|'+id+'|'+n, kk=kindKey(e); if (dkOut(kk,w)) continue; const up=dkUps(kk,w), ev=evOn(w)?cardTier(e)-1:0, sb=st5Bonus(st5[e.st])+ev, c={...e, ev, key, rar:cardRar(e), dmg:dkPow(e.dmg,up,w)+sb, sb, up}; c.t3=c3Type(c); deck.push(c); by[key]=c; }   /* b422: Sunday upgrades and retires count from the next week */
  for (const x of R.spent||[]) if (x.item==='bomb'&&!x.k&&x.d>=m&&x.d<=end){ const key='w|bomb|'+x.d, c={d:x.d, l:'Bomb', dmg:RULES.bombP, area:'MONEY', kind:'bomb', key, rar:'E', up:0, t3:'money', nofade:1}; deck.push(c); by[key]=c; }   /* b446: a bomb is a card like any other, and always in hand the night you buy it */
  for (const k of Object.keys(R.k6c||{})) by[k]=k6GoldC(k);   /* b459: a finished goal is a gold card, played whenever you like */
  for (const c of sdCards(m,end)){ deck.push(c); by[c.key]=c; }   /* b452: side quest prizes */
  /* b456: what he still has of yours from the last time it was his week */
  const G={...(pb&&pb.G||{})}; if (pb&&pb.P3) G[pb.k]=pb.dead?[]:(pb.taken||[]).slice().sort((x,y)=>y.dmg-x.dmg).slice(0,3).map(c=>({...c, key:c.grudge?c.key:'g|'+c.key, at0:c.at0||c.d, tk:null, nofade:1, grudge:1})); const grudge=G[V.k]||[]; for (const c of grudge) by[c.key]=c;
  const {hp, killedOn, heals, plays, taken, back}=p3Run(w, m, end, {...V,grudge}, max, by, N, ()=>relicsFor(w)); for (const b of back) if (b.c.grudge) deck.push(by[b.c.key]={...b.c, d:b.d});
  const live=m<=TODAY&&TODAY<=end, dead=!!killedOn, bounty=RULES.wkXP+10*heals;
  const B={...V, w, m, end, P3:true, NEW:true, primed:0, esc:false, armor:0, armorLeft:0, broken:false, brokeOn:'', terrain:'clear', syn:{x:1},
    sheltered:(()=>{ for (let k=m;k<=end&&k<=TODAY;k=addDays(k,1)) if (shelterAt(k)) return true; return false; })(), shelterNow:shelterAt(TODAY),
    ctx:{kind:'wk', id:w}, max, hp, pct:hp/max, dead, killedOn, heals, bounty, adj, deck, taken, back, G, n3:N, plays, live, gone:!live&&!dead&&end<TODAY, left:daysBetween(TODAY,end)};
  B.intent=live&&!dead?p3Intent(w,TODAY,V,max):null; B.turned=!!(N[TODAY]&&N[TODAY].p&&!(N[TODAY].k&&N[TODAY].k.open)); if (B.turned&&live&&!dead&&k6More(B)) B.turned=false;
  B.cards=live&&!dead&&!B.turned?p3Draw(B,TODAY):[]; return B; }
/* tonight's 5: the card you held last night first, then a fixed shuffle (the same hand every time you open it today) */
function p3Draw(B,d){ const rl=B.fin?[]:relicsFor(B.w), yk=((B.n3||{})[addDays(d,-1)]||{}).p||[], extra=rl.includes('quill')&&yk.some(k=>(B.deck.find(c=>c.key===k)||{}).t3==='mind')?1:0; const used=new Set(); for (const [k,t] of Object.entries(B.n3||{})) if (k<d) for (const x of t.p||[]) used.add(x);
  const av=B.deck.filter(c=>c.d<=d&&!used.has(c.key)), held=(B.n3[addDays(d,-1)]||{}).h, out=[];
  const h=av.find(c=>c.key===held); if (h) out.push(h);
  for (const c of av.filter(c=>c!==h).sort((a,b)=>/^(bomb|quest)$/.test(b.kind)-/^(bomb|quest)$/.test(a.kind)||hashN(a.key+d)-hashN(b.key+d))) { if (out.length>=5+extra) break; out.push(c); }
  return out; }
function p3Left(B,d){ const used=new Set(); for (const [k,t] of Object.entries(B.n3||{})) if (k<=d) for (const x of t.p||[]) used.add(x); return B.deck.filter(c=>c.d<=d&&!used.has(c.key)).length; }
/* the best 3 from a hand (used by the economy test, and to suggest a play) */
function p3Best(B,d,hand,cl){ hand=hand||p3Draw(B,d); const I=p3Intent(B.w,d,B,B.max), rl=B.fin?[]:relicsFor(B.w), by={}; for (const c of B.deck) by[c.key]=c; const cx={...p3Ctx(B.n3||{},by,d,B.m,Date.now(),{cl:cl||'', gr:grNow()}), sh:q5Up(B.w)}; let best={dmg:-1,p:[]};
  const pick=(i,cur)=>{ if (cur.length){ const s=p3Score(cur,d,I,rl,cx), v=s.dmg+(s.stop&&(I.k==='heal'||I.k==='flood')?I.v:0); if (v>best.dmg) best={dmg:v,p:cur.slice()}; } if (cur.length===3) return; for (let j=i;j<hand.length;j++){ cur.push(hand[j]); pick(j+1,cur); cur.pop(); } };
  pick(0,[]); const rest=hand.filter(c=>!best.p.includes(c)).sort((a,b)=>b.dmg-a.dmg); return {p:best.p.map(c=>c.key), h:rest[0]?rest[0].key:null}; }
function p3T(keys, hold, B, cl, x){ const T={p:keys.slice(), h:hold||null, at:Date.now()}, cx=B.ctx||{kind:'wk', id:B.w}; if (cx.kind==='wk'&&q5On(B.w)) T.sh=q5Up(B.w); if (cl&&clCharge(B).ready) T.cl=clNow(); { const g=grNow(); if (Object.keys(g).length) T.gr=JSON.parse(JSON.stringify(g)); } if (T.cl==='tycoon') T.n=B.deck.filter(c=>c.d<=TODAY).length; T.ev={}; for (const k of keys){ const c=B.deck.find(x=>x.key===k); if (c&&c.ev) T.ev[k]=c.ev; } if (x){ T.x={c:x.c||null}; if (x.h) T.x.h=1; if (x.ask) T.x.ask=x.ask; } return T; }
function p3Take(keys, hold, B, cl, x){ B=B||wkBoss(); if (!B.P3||!B.live||B.dead||B.turned) return false; const hand=B.cards.map(c=>c.key);
  keys=[...new Set(keys)].filter(k=>hand.includes(k)).slice(0,3); if (!keys.length&&!(x&&x.c)) return false; if (hold&&(!hand.includes(hold)||keys.includes(hold))) hold=null;
  const R=R_(), cx=B.ctx||{kind:'wk', id:B.w}, T=p3T(keys,hold,B,cl,x); delete R.x5;
  if (cx.kind==='wk') ((R.n3 ||= {})[B.w] ||= {})[TODAY]=T; else ((R.n3f ||= {})[cx.kind+':'+cx.id] ||= {})[TODAY]=T;
  _mVer++; if (cx.kind!=='wk'){ const A=finBoss3(cx.kind,cx.id); if (A.dead) finKill(cx.kind,cx.id); } commit({skipXp:true}); return true; }

/* ---------- the fight screen (the approved v5 mock): boss on stage, intent bubble, base × mult plates, fanned hand, the arena's ledge ---------- */
const F3PX={moon:['..###..','.##....','##.....','##.....','##.....','.##....','..###..'], heal:['..###..','..###..','#######','#######','#######','..###..','..###..'],
  eye:['.......','..###..','.#...#.','#..#..#','.#...#.','..###..','.......'], web:['#..#..#','.#.#.#.','..###..','#######','..###..','.#.#.#.','#..#..#'], lock:['..###..','.#...#.','.#...#.','#######','###.###','###.###','#######'], gate:['#######','#.#.#.#','#.#.#.#','#######','#.#.#.#','#.#.#.#','#.#.#.#'], star:['...#...','...#...','.#####.','#######','.#####.','...#...','...#...'],
  shield:['#######','#######','#######','.#####.','.#####.','..###..','...#...'], hand:['.#.#.#.','.#.#.#.','.#.#.#.','.######','#######','.#####.','..###..']};
const f3Ico=(k,col,s=10)=>`<svg class="i4" viewBox="0 0 7 7" width="${s}" height="${s}" fill="${col}" shape-rendering="crispEdges" aria-hidden="true">${F3PX[k].map((r,y)=>[...r].map((c,x)=>c==='#'?`<rect x="${x}" y="${y}" width="1" height="1"/>`:'').join('')).join('')}</svg>`;
let F3=null;
/* does this card stop tonight's move? */
function f3Stops(I,c,d){ return I.small?Math.round((c.dmg-(c.sb||0))*p3Fade(c,d))<=I.small:!!I.stop&&I.stop===c.t3; }
const F3IC={heal:['heal','#ff6a8a'],flood:['heal','#ff3a5a'],block:['shield','#7a8aa8'],armour:['shield','#c98a3a'],hide:['eye','#7a5ab0'],web:['web','#8a8098'],lock:['lock','#c98a3a'],gate:['gate','#6a7a98'],open:['star','#e8a83a'],idle:['star','#6fe08a']};
function f3Card(){ }   /* the card itself: 356-cards.js */
function f3Table(dir){ try { return NF4T(dir); } catch(e){ const c=document.createElement('canvas'); c.width=195; c.height=200; return c; } }
function f3Mount(B){ const bt=document.getElementById('bt'); if (!bt) return; bt.classList.add('p3'); document.getElementById('f3')?.remove();
  const d=TODAY, nN=B.fin?daysBetween(B.m,B.end)+1:7, nI=Math.max(0,Math.min(nN-1,daysBetween(B.m,d))), I=B.intent, hand=B.cards||[], held=(B.n3[addDays(d,-1)]||{}).h;
  F3={B, sel:[], hold:null, busy:false}; setTimeout(()=>{ try { if (F3&&F3.B===B&&!navigator.webdriver) vHello(B); } catch(e){} },600);
  const el=document.createElement('div'); el.id='f3'; el.className=(B.k==='leak'?'dC':'dA');
  el.innerHTML=`<div class="f3s">${f3Stage(B)}
    <div class="nm"><b>${esc(String(B.n||'').replace(/^The /i,'').toUpperCase())}</b><span>${esc(vPat(B.k)||B.t||'')}</span><div class="nt">${(B.fin?[]:[0,1,2,3,4,5,6]).map(i=>`<i class="${i<nI||(i===nI&&B.turned)?'done':i===nI?'on':''}">${f3Ico('moon',i===nI&&!B.turned?'#ffe08a':'#9a8cb8',10)}</i>`).join('')}<span class="nl">NIGHT ${nI+1} OF ${nN}</span></div></div>
    ${(()=>{ const rl=B.fin?[]:relicsFor(B.w); if (!rl.length) return ''; const P=window.PXC||{}; const tm=rl.includes('lamp')&&B.left>0?p3Intent(B.w,addDays(TODAY,1),B,B.max):null; return `<div class="rlb">${rl.map(id=>{ const R=RLX.find(r=>r.id===id); return R&&rlSrc(R.ic)?`<button class="rlm" onclick="toast('${esc(R.n)}: ${esc(R.t).replace(/'/g,'’')}')" aria-label="${esc(R.n)}: ${esc(R.t)}"><img src="${rlSrc(R.ic)}" alt=""></button>`:''; }).join('')}${tm?`<span class="rlt">TOMORROW: ${tm.n?tm.n:tm.k==='heal'?'HEAL '+tm.v:'BLOCK'}</span>`:''}</div>`; })()}
    ${I&&!B.turned?`<button class="int ${I.k}" onclick="f3Why()" aria-label="Tonight: ${esc(I.t||I.k)}. ${v4Stop(I)?`Stop it with ${v4Stop(I)}.`:''}">${f3Ico(...(F3IC[I.k]||F3IC.block),18)}<b>${I.v?(I.k==='armour'?'−':'')+I.v:I.k==='block'||I.k==='gate'?'½':I.k==='open'?'×1.5':''}</b>${I.small?`<em>2 SMALL</em>`:I.stop?`<img class="st3" src="${BADGES3['I'+I.stop]}" alt="">`:''}<s></s></button>${/^(heal|block|open|flood|idle)$/.test(I.k)?'':`<div class="itx">${esc(I.t)}</div>`}`:''}
    <div class="hp4"><b class="v num">${Math.round(B.hp)}</b><div class="bar"><i class="hn" style="width:${B.hp/B.max*100}%"></i><i class="hpre"></i><b class="hdm"></b></div></div>
    <div class="tbl"></div>
    <div class="slots">${[0,1,2].map(i=>`<div class="sl empty" data-i="${i}"></div>`).join('')}</div>
    <div class="lnk"><img class="li4" src="${BADGES3.Ilink}" alt=""></div>
    <div class="sc"><i class="ch"><b class="num">0</b></i><span>×</span><i class="mu"><b class="num">1</b></i></div>
    <div class="hand"></div>
    <div class="bot"><div class="deck">${cardBackImg('','')}${cardBackImg('','')}${cardBackImg('','')}<b class="num">${p3Left(B,d)-hand.length}</b></div>
      <button class="hold" onclick="f3HoldTap()" aria-label="Hold a card for tomorrow">${f3Ico('hand','#8a7aa8',12)}</button>
      <div class="plays"><i class="u"></i><i class="u"></i><i class="u"></i></div>
      <button class="end" onclick="f3End()">${B.turned||B.dead||!hand.length?'BACK':'END TURN'}</button></div>
    ${f3After(B,hand)}
    <button class="f3x" onclick="fightEnd()" aria-label="Close">✕</button></div>`;
  document.body.appendChild(el); F3.el=el; el.querySelector('.tbl').appendChild(f3Table(el.className==='dC'?'C':'A'));
  if (B.turned){ const t=B.n3[d], cs=(t.p||[]).map(k=>p3Card(B.deck.find(c=>c.key===k),t)).filter(Boolean), [rlT,cxT]=f3Rl(B), s=p3Score(cs,d,p3Intent(B.w,d,B,B.max),rlT,cxT);   /* tonight's play stays on the table */
    el.querySelectorAll('.sl').forEach((sl,i)=>{ if (cs[i]){ sl.classList.remove('empty'); sl.appendChild(f3Card(cs[i],B,d)); } }); el.querySelector('.ch b').textContent=s.base; el.querySelector('.mu b').textContent=s.mult; el.querySelector('.lnk').classList.toggle('on', s.mult>1); return f3Fit(); }
  const H=el.querySelector('.hand'); hand.forEach(c=>{ const w=f3Card(c,B,d); if (c.key===held) w.classList.add('was'); w.classList.add('deal'); w.onclick=()=>f3Tap(c.key); H.appendChild(w); });
  f3Fit(); f3Refan(); f3Render(); }
function f3Fit(){ const s=F3&&F3.el&&F3.el.querySelector('.f3s'); if (!s) return; const k=Math.min(innerWidth/390, innerHeight/844); s.style.transform=`translateX(-50%) scale(${k})`; }
function f3Refan(){ const cs=[...F3.el.querySelectorAll('.hand .c4')]; F3.el.style.setProperty('--step', Math.min(76, 276/Math.max(1,cs.length-1))+'px'); cs.forEach((c,i)=>{ c.style.setProperty('--i', i-(cs.length-1)/2); c.style.setProperty('--d', i*70+'ms'); }); }
function f3Cards(keys){ return keys.map(k=>F3.B.cards.find(c=>c.key===k)).filter(Boolean); }
function f3Rl(B){ const by={}, t=B.turned?B.n3[TODAY]:{cl:F3&&F3.cl||'', gr:grNow(), at:Date.now()}; for (const c of B.deck) by[c.key]=c; return [B.fin?[]:relicsFor(B.w), {...p3Ctx(B.n3||{},by,TODAY,B.m,t.at,t), sh:q5Up(B.w,B.turned?t:null)}]; }
function f3Render(){ if (!F3) return; const B=F3.B, el=F3.el, [rl,cx]=f3Rl(B), s=p3Score(f3Cards(F3.sel),TODAY,B.intent,rl,cx);
  el.querySelector('.ch b').textContent=s.base; el.querySelector('.mu b').textContent=s.mult;
  const hp=B.hp, lo=Math.max(0,hp-s.dmg), pre=el.querySelector('.hpre'), dm=el.querySelector('.hdm');
  pre.style.left=(lo/B.max*100)+'%'; pre.style.width=((hp-lo)/B.max*100)+'%'; dm.textContent=s.dmg?'−'+s.dmg:''; dm.style.opacity=s.dmg?1:0; dm.style.left=((lo+(hp-lo)/2)/B.max*100)+'%';
  el.querySelector('.int')?.classList.toggle('blk', s.stop);
  el.querySelector('.lnk').className='lnk'+(s.mult>1?' on':'')+(s.mult>2?' x3':'');
  el.querySelectorAll('.plays i').forEach((i,k)=>i.classList.toggle('u', k>=F3.sel.length));
  const want=B.intent&&!s.stop?B.intent:null; { let ix=0; el.querySelectorAll('.sl .c4').forEach(w=>w.classList.toggle('nul', !!s.dead&&s.dead.includes(ix++))); } el.querySelectorAll('.hand .c4').forEach(w=>{ const c=B.cards.find(x=>x.key===w.dataset.key); w.classList.toggle('g', !!want&&c&&f3Stops(want,c,TODAY)); w.classList.toggle('held', F3.hold===w.dataset.key); });
  el.querySelector('.hold').classList.toggle('on', !!F3.hold||!!F3.holding);
  const end=el.querySelector('.end'); if (B.cards.length&&!B.turned&&!B.dead) end.classList.toggle('off', !F3.sel.length); }
function f3Tap(key){ if (!F3||F3.busy) return; const B=F3.B; if (B.turned||B.dead) return;
  if (F3.holding){ F3.hold=F3.hold===key?null:key; F3.holding=false; if (F3.sel.includes(key)) F3.sel=F3.sel.filter(k=>k!==key); f3Render(); return; }
  if (F3.sel.length>=3) return toast('Three cards a night — tap a played card to take it back');
  const w=F3.el.querySelector(`.hand .c4[data-key="${CSS.escape(key)}"]`), slot=F3.el.querySelector(`.sl[data-i="${F3.sel.length}"]`); if (!w||!slot) return;
  if (F3.hold===key) F3.hold=null; F3.sel.push(key); slot.classList.remove('empty'); w.classList.remove('g','held','was'); w.onclick=()=>f3Untap(key); const r0=w.getBoundingClientRect(); w.classList.remove('deal','drawn'); slot.appendChild(w); f3Slide(w,r0);
  try { hapHit('light'); } catch(e){} f3Refan(); f3Render(); }
function f3Untap(key){ if (!F3||F3.busy) return; const w=F3.el.querySelector(`.sl .c4[data-key="${CSS.escape(key)}"]`); if (!w) return; F3.sel=F3.sel.filter(k=>k!==key);
  const H=F3.el.querySelector('.hand'); w.onclick=()=>f3Tap(key); H.appendChild(w);
  const ws=F3.sel.map(k=>F3.el.querySelector(`.sl .c4[data-key="${CSS.escape(k)}"]`)); F3.el.querySelectorAll('.sl').forEach((s,i)=>{ s.innerHTML=''; s.classList.toggle('empty', !ws[i]); if (ws[i]) s.appendChild(ws[i]); });
  f3Refan(); f3Render(); }
function f3HoldTap(){ if (!F3||F3.busy||F3.B.turned||F3.B.dead) return; if (F3.hold){ F3.hold=null; F3.holding=false; f3Render(); return toast('No card held'); }
  F3.holding=!F3.holding; f3Render(); if (F3.holding) toast('Tap a card to keep for tomorrow'); }
function f3Why(){ const I=F3&&F3.B.intent; if (!I) return; if (I.n) return toast(`${I.n}: ${I.t}.${v4Stop(I)?` ${v4Stop(I).replace(/^./,c=>c.toUpperCase())} stop${I.small?'':'s'} it.`:' Play your best hand.'}`); toast(I.k==='heal'?`Tonight it heals ${I.v}. Play a ${T3N[I.stop]} card to stop it.`:`Tonight it blocks: your hit is halved. Play a ${T3N[I.stop]} card to break it.`); }
async function f3End(){ if (!F3||F3.busy) return; const B=F3.B; if (B.turned||B.dead||!B.cards.length||!F3.sel.length){ if (!F3.sel.length&&B.cards.length&&!B.turned&&!B.dead) return toast('Play at least one card'); return fightEnd(); }
  F3.busy=true; const [rl0,cx0]=f3Rl(B), el=F3.el, s=p3Score(f3Cards(F3.sel),TODAY,B.intent,rl0,cx0), wait=ms=>new Promise(r=>setTimeout(r,ms)), rm=matchMedia('(prefers-reduced-motion: reduce)').matches;
  el.querySelector('.end').classList.add('off');
  if (!rm) await f3Strike(s); if (!F3||F3.el!==el) return;   /* closed mid-hit: nothing was played yet, so nothing is lost */
  const ok=p3Take(F3.sel, F3.hold, B, F3.cl); F3.busy=false; if (!ok) return toast('That night is already played');
  f3Reopen(B); try { vAfterHit(B, s.dmg); } catch(e){} }
function f3Reopen(B){ const cx=B.ctx||{kind:'wk'}; if (cx.kind==='sb') return seasonFight(cx.id); if (cx.kind==='yb') return yearFight(); fightStart(); }
addEventListener('resize', ()=>{ try { f3Fit(); } catch(e){} });
/* the seven type seals and effect icons (pixel art, drawn for the redesign) */
const BADGES3={"Daction":"data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAABIAAAASCAYAAABWzo5XAAABUUlEQVR4Xo2UvUoDQRSFJ6tgkYCxUywSrPIagk2KoO12goWFD5InSGEh2KVds6KNIdj4DMFCYiHauUIsUoTIuXKGO7M3PweWZO/MfHPmzGWdW6PqTn2BZ928ijWBCz8/voPhg8M9ef+dFaV1QWEZgHrInuXvxdVZCehBgGgH3P2y1ZBF1+N3+b3pZR4MIN1tW0cDJAZQdKOBkDjSbizI9CkP9quddDyIrgJHSyH9voDyycSlwxefk3aVoBrfDvMQJwaEGtxn7rR9Lq+J7hHmAgGSd7t+UafZlBqPeVTb8mNgiCNLyEGOkaZ+GGDULSW6uXCk16Jwx/u7pbk6H7h5m879HDDEEUJms2kxoxiidfd4+5+RLuIWRl8/8lAWBG4YMhV0Nq8TvQE3Og+GqyFws7KzIUI0AIqdlBxBbAU6Q59YYi76olZ+RuLdLcDG2vTD9gdhWr1+hhyaGQAAAABJRU5ErkJggg==","Drest":"data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAABIAAAASCAYAAABWzo5XAAABTklEQVR4Xo2UP0sDQRTE10OwSOMJFiJWdpG0wcI2RQqJnyBIUvpZLFJYKmnszz+YIpVgIWlFu1QhpAgkNhZWyjyZZfZuvWTguMtm3+9m5z3OuRWqbG3/4Fq1byO2gYWz6TL4e28/td9f35+FumDhPwD1lD3bY/firAD0IEDUAd/eOO5Y0fD1xu7XV5kHA0h3m7GjAUIAdXR44t0ojDJH6oZOVIS8j1/8MmF0lWiBOvkYLe2iCOEac6IMpNkwC8uj9xA4A+Rt6Dzs/jFzrea57Ul0RpgLC/Kq1lNXazi7q8AIjlYm5kTI7s5BsD3R4dJjqZgPinnNFxO/BQxrP0KOtbRePbVjwoV2THU36P9lpIuEMQuI4bKL7BpDpoLJ1tmAUKSdu7xt+0KA4KZ0sgHEnOS7A+WdFBxBHAU6w5zExFy0UaWfkfzbY4C1te6H7RfZkKgeJHy6jQAAAABJRU5ErkJggg==","Dmoney":"data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAABIAAAASCAYAAABWzo5XAAABVUlEQVR4Xo2Uv0tCURTHb6+gwAaLhMRJ2psdGpqCpgJnQWgK/55wEgRn4RVREA0FDc0RbuIUCoo1GNUQxffI93LuD38ckKvvnft5n3vO8RmzIDLr2T98FuWtxBK4sf/27tzOF7bk9+fPR7DPuTALwLhJH+XrWe00AFoQINqAT9+t7MumQetF1sZFasEA0i6JHY0QAgjRNn6IkbbRkPbwIdhQzh06ZrRa05k+pD6+M6Pnrtkp7dkVcMAA0MeUo/ndQXIMAiiu0/TqOjUnx1VxSfSMsLB44vn2kZgg9Dq479jjMcAIiu3DdADyWpt2bbW44dxL9HChO5Pe0Gwe5CWJZtI9D/Lb+7YgMMQIReawMXzYLJPL2+a0RtoPXZg89aMwfRzYsMgMZ7LZTrSWRl/e/01DYDN3smmm7QCImQRGCI4CzTAnsWBddKPmvkb8OsQAS8eyL7Z//7XCJlTaSkQAAAAASUVORK5CYII=","Dmake":"data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAABIAAAASCAYAAABWzo5XAAABZElEQVR4XmNgIAC42QX+gzAhdYzYFMA0Pn/6HkVaUloQzP/68wOGPhQBXAbAwLYNB8HM5OwADAPhBoEMQXYBzPZ0O26wppmHvoLpuVM3wA0GGQhzHQs2r4EMgRmADmCuQQdMIAFk12AzBOaaL+cXwjHMdbDgQHERIUMYjvQwFK++x+Cgxo/dReixAwPILoEZ0huqBJfftGUDg79nApjPgpxGkMMFlyE8uZcxXAMyAxxG6ODWy+9gIVCYILsE2RAlkV8o2piQExfIFSBD9t/8B1cEChOQdzZffAsXAxly7w0bnA83A+S0FXMOgLOCj54QmP5/beP/IldpMA3LJiBaV5oLjEHsqIACePZB8RooscFcU5yfBXYhj2E8iktAAOQaWCDDANggkNOQExoobGCBDfIGDKMbsnH7AvwpG9kVMAALE3SXwADWTAvLT6B0gg2AXALzCVaDYACWttBtx2YA0YDYgg0AzcTNY6xrTaEAAAAASUVORK5CYII=","Dsocial":"data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAABIAAAASCAYAAABWzo5XAAABVUlEQVR4XmNgIAC42QX+gzAhdYzYFMA0Pn/6HkVaUloQzP/68wOGPhQBXAbAwLYNB8HM5OwADAPhBoEMQXYBzPZ0jUCwppk31oPpuVM3wA0GGQhzHRM2r8EMQTYABmCuwQpArvn05j8YwwIXRP8//B4vf8WcA/CIYEE2GeaSL3vuQ4SXv0Sw0fg8LooojgKHEcglIBrFoOUvsTufgYFh84P9DJF7Kxn8PRPAapZtmMDIhJxGYAFLKgCZgTWwYbZiAyDXYAMs0OgDew0WxTD/g8MKyYswL6EDkBlgF4HCBpbYHCUMwBgEwAZGisNdCAoXEFDiEYObtXH7AjAbxWugxLb/xQWwBLphyIbc+/IKHtAwgJKyYakWlOhgBsEMhrkE2RCQa/CmbJjLQIaAvAHzCjaXYLgIBGBJAeayTVsQ+QoZwMIFuRTAW4zAEhwMYDOAaEBswQYA80a6Ion1FF8AAAAASUVORK5CYII=","Dmind":"data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAABIAAAASCAYAAABWzo5XAAABW0lEQVR4XmNgIAC42QX+gzAhdYzYFMA0Pn/6HkVaUloQzP/68wOGPhQBXAbAwLYNB8HM5OwADAPhBoEMQXYBzHaV1CSwpjuz54HpuVM3wA0GGQhzHQs2r4EMgRkAAyKONnDXIBsGA0wgBrJrsBny4c4tFANhXgMZiBIRIM6nN//BsaOfUwSmicEr5hyAxyg4jECGgGhYuIDAjk+oMYYMPPggsefvmQCml22YwMiE7DRYuIAMWf6dAY5t2BjAmmFi6JaAzACHET6wUFyQgYcD4gIQGwTa12/G0MKEnLhgUYwM4l8ivIjMRgYgM8BhBHIaKAZgsQELI2w2g8DB+Dh4GG3cvgBsEEo6QjYMFqC4ACygYQAlZcMSGshlsAT45fFDFLN+3HkMNwTmGpACrCkb2WUcKrJgg0AGIEc5OsCaaWEu27QFka+QAcglIIAcUXiLEfRwwGYA0YDYgg0AESaytDPlfpgAAAAASUVORK5CYII=","Dwork":"data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAABIAAAASCAYAAABWzo5XAAABW0lEQVR4XpWUO0sDQRSFbxbBQotYGhv9B5aWWloE7dRGBAsLO8l/SGtjIShYhditrmhpRBB/hS9wbRSDj8JCVs5dz+ydZEzigcvsvL49c+fuivTRyHA5Q/RbVwot4Manx1dvenxiTPufX+2ufd7AXwDqNL7Qx/XNxS6gAwFiHfDtG0uTumn38E7b/Z3YgQGkuyh0NEAsgBDrJii4eXvONPC8tTqtLSJ7uXTBMbTNvZaGdxEE2YWE2DFAO2EEaY7gBC3z8pEmufO0KVJZLk5h+qOVqizMr+lcI94uRdYa8+Igv7CkUc+htm8ERjDZVknrVlZqV76zgCJbXPZ2qOrsVH5UOgoIjCHmxtYHBCeF6uHrFpGjswOdUxAFGIoMifyvvMqmK8DmZsrKuk/fPebNw7e7LbjpWdkAnl+3NSgALKRTwY+Wzo5Piu/KinmxF9XzN8KCo0KAgTXoj+0HduPNjua2DTMAAAAASUVORK5CYII=","Iaction":"data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAsAAAALCAYAAACprHcmAAAAjklEQVR4XmNkQAPc7AL/0cVA4OvPD4wsyBIwhV/2bEZRz+PiC+bDFaMoXL4cLLn5wQOGyL3H4BqZQCxiFIIAWDEIgKze3N4ON8VXQQEshuwkRmSTYZqwOQPkQbDJIAZ6CCC7F0Me5O7/hw///5+V9X+Tl9d/EB89GFE8iB4C2GyEmwozDVfEYHgQq2lQAADtR1pQpmAnvwAAAABJRU5ErkJggg==","Irest":"data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAsAAAALCAYAAACprHcmAAAAkUlEQVR4XmNgIAEwgtRyswv8R9bz9ecHDHGQGBNM0bVT78EYBmAGwMRAfCZkU+dO3IziKJDCy7sZ4BpYQLIwQXSgZSYIlgPRIAB3BjqAuRumEMQHm4wOQE4DScI0wACKyWZavigeAmmCYZAGRmRfgzwDArquqHaBnAKyBSU8QZ5BDpHepXFwXXDF2CIGBpDdDQDdkk8OC9U04wAAAABJRU5ErkJggg==","Imoney":"data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAsAAAALCAYAAACprHcmAAAAi0lEQVR4XmNkgAJudoH/MDY6+PrzAyNIDEzAFK59fQBDYbCoA1gMpIERWeH0d7sY3py4yyBioQynM4Xc4BqYQLpAJmJTCNIIEofZiGEyOnix5xrDlewNYGEmmONBbgNZiQyQFcLUgQHI7SC849OF//4Puv6bz0kA83GGErIGbArBQYcMkE1CsZqmAACitlh//OzpQgAAAABJRU5ErkJggg==","Imake":"data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAsAAAALCAYAAACprHcmAAAAjElEQVR4XmNkwAG42QX+o0sxYlMLU/jl/EK4NI9hPAMLumIUhUd6GIpX32NwUOMHK2NCVoxNYW+oEqblIIUg/P/axv//Z9n+L3KVBtMwcRQ/EKMQ7AxkXSA3gqzefPEt3PqvPz8gAgJmKtjqaxuxWw0zFaQYpBDZfdjCGW4qTCGuSAIBRmQTUNyGBQAAO9te4ZC9/IkAAAAASUVORK5CYII=","Isocial":"data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAsAAAALCAYAAACprHcmAAAAhElEQVR4XmNkgAJudoH/MPbXnx8Y0fkgOSaQIEziy577YPXY+CAxFpAkTBHD8pcINggg8XlcFBnAimESKDSS+OYH+8E8JrggEQCuGKYbHSCLo/ga7PblL+HqQQoj91Zi2gkLlf+H3///n3Xj/yav6eAQQA5CFICsAZtCcGAjA2yRQRYAAJ/oTRSXaxwxAAAAAElFTkSuQmCC","Imind":"data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAsAAAALCAYAAACprHcmAAAAbklEQVR4XmNgoBVgBBnMzS7wn5AFX39+YGSEKdzx6T1O9R58gmA5FhABUrj8O0LtVH4GBh4OQYb4lxADQPIgDUzoxi0UFwQrBAEQGwTa128G0xiKYaaBADIbBFDcDDMBHRyMj4MoJiU0CIUY+QAANqMllM+eXIYAAAAASUVORK5CYII=","Iwork":"data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAsAAAALCAYAAACprHcmAAAAfElEQVR4XmNkQALc7AL/kfkg8PXnB0aYGJwBU/jl2Wa4eh4pX1QNIEUw/P/tYTgbJIbOZwFphZv2bAWKych8kC1gxWDwbAWc3nzgPoOvgyIKHwSY0D0EUhhZcoyBQSoCXQpTMchEsLNgNiEBuDNAJiJAO4apIMCILWzpDwCyjj7lBa+8vwAAAABJRU5ErkJggg==","Inoheal":"data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAsAAAALCAYAAACprHcmAAAAu0lEQVR4XmNkQALc7AL/kfkg8PXnB8YDUgb/vd8+YGBBl/yy5wBciMfFgQGmEAQwFIPB8l0Mmx9cY9gqrMAAMhFmAws2q0GA78IFuEIQAKkDm4xsNcjUgxuWwRXC5EBOQjhj+S6IEx4gTPySXAV3EoqbQW70ZfjFwLN3G1gCpBAkhgJAbgHh/15RYBrMzur6v8krAc6HiTOBwvGLsxfCRKSgg4UCSA0IM4EEYFbDAIb1UMCI7CZcMQhTAwDqcGgKaeCTvQAAAABJRU5ErkJggg==","Ibig":"data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAsAAAALCAYAAACprHcmAAAAiklEQVR4XmNkQAPc7AL/YUJff35gRJZmQubAFH65ORssjKwRBYAkQPj/g9X//2/SA9MwMZhCsMkoJl5qhshdasawgRGrQmSgV8vAo54KFgGbDHLj5jmlDJtPfUJRB+KDxGF+gJsMA2CJS81ghZHdH1A0syAHDzbfI8ujBB0hgFUxutthACWGCDkDABa7SrPEbzxXAAAAAElFTkSuQmCC","Ilink":"data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAsAAAALCAYAAACprHcmAAAAUElEQVR4XmNgoBVg5GYX+E+s4Swghc+vLkBRL6mdgFWMAWTypzsb4KaD2CA8p1QDRQykDmwyCMA0rJpZwZA/6QXY5LB0BrAGkBgIkOTmoQgAYm0nr9HOvrQAAAAASUVORK5CYII="};
/* the arena ledge under your cards, painted once per fight */
function NF4T(dir) { const W = 195, H = 200, cv = document.createElement('canvas'); cv.width = W; cv.height = H; const g = cv.getContext('2d');
    let s = 7; const rnd = () => (s = (s * 16807) % 2147483647) / 2147483647; const px = (x, y, w, h, c) => { g.fillStyle = c; g.fillRect(x, y, w, h); };
    const TOP = 6, EDGE = 92; // surface rows TOP..EDGE, lip, then the front face
    if (dir === 'C') { // the arena's own cave: rock ledge, gold, slime, torch-lit
      const hsh = (x, y) => { let h = (x * 374761393 + y * 668265263) ^ 0x5bd1e995; h = (h ^ (h >>> 13)) * 1274126177; return ((h ^ (h >>> 16)) >>> 0) / 4294967295; };
      const vn = (x, y, f) => { const X = Math.floor(x / f), Y = Math.floor(y / f), fx = x / f - X, fy = y / f - Y, sm = t => t * t * (3 - 2 * t);
        const a = hsh(X, Y), b = hsh(X + 1, Y), c = hsh(X, Y + 1), d = hsh(X + 1, Y + 1); return a + (b - a) * sm(fx) + (c - a) * sm(fy) + (a - b - c + d) * sm(fx) * sm(fy); };
      const BY = [[0,8,2,10],[12,4,14,6],[3,11,1,9],[15,7,13,5]];
      const tone = (x, y, pal, lit) => { const n = vn(x, y, 14) * .6 + vn(x, y, 5) * .3 + vn(x, y, 2) * .1 + lit; const t = Math.max(0, Math.min(pal.length - 1.001, n * pal.length - .5 + (BY[y & 3][x & 3] / 16 - .5) * .9)); return pal[t | 0]; };
      const TOPP = ['#2a1a12','#3e2819','#553722','#6e4a2c','#8a6038','#a87a48'], FACE = ['#1a100b','#24160e','#311f13','#3e2819'];
      for (let y = TOP; y < EDGE; y++) for (let x = 0; x < W; x++) { const d = (y - TOP) / (EDGE - TOP), lx = Math.max(0, 1 - Math.hypot((x - 10) / 80, (y - 30) / 60)) * .28 + Math.max(0, 1 - Math.hypot((x - 185) / 70, (y - 40) / 60)) * .22;
        px(x, y, 1, 1, tone(x, y, TOPP, -.12 + d * .14 + lx)); }
      for (let k = 0; k < 9; k++) { let x = (rnd() * W) | 0, y = TOP + 6 + ((rnd() * (EDGE - TOP - 12)) | 0); for (let j = 0; j < 14 + rnd() * 16; j++) { px(x, y, 1, 1, '#1a0f0a'); px(x, y + 1, 1, 1, '#8a603866'); x += rnd() < .7 ? 1 : 0; y += rnd() < .45 ? (rnd() < .5 ? -1 : 1) : 0; } }
      px(0, TOP - 3, W, 3, '#1a100b'); const fog = g.createLinearGradient(0, TOP, 0, TOP + 30); fog.addColorStop(0, '#0b0710c0'); fog.addColorStop(1, '#0b071000'); g.fillStyle = fog; g.fillRect(0, TOP, W, 30);
      // rough lip
      for (let x = 0; x < W; x++) { const t = (vn(x, 3, 6) * 4) | 0; px(x, EDGE - 1 + t - 2, 1, 4, tone(x, EDGE, ['#6e4a2c','#8a6038','#a87a48','#c49460'], .1)); px(x, EDGE + 2 + t, 1, 2, '#120a06'); }
      for (let y = EDGE + 4; y < H; y++) for (let x = 0; x < W; x++) px(x, y, 1, 1, tone(x + 300, y, FACE, -.15 - (y - EDGE) / H * .3));
      // gold: piles in the corners and a few loose coins
      const coin = (x, y) => { px(x, y + 1, 5, 2, '#5a3a08'); px(x + 1, y, 3, 1, '#ffe070'); px(x, y + 1, 5, 1, '#f0b828'); px(x + 1, y + 1, 1, 1, '#fff6c0'); px(x, y + 2, 5, 1, '#b07818'); px(x + 1, y + 3, 3, 1, '#5a3a08'); };
      const pile = (cx0, by, n) => { for (let row = 0; row < n; row++) { const w = n - row; for (let k = 0; k < w; k++) coin(cx0 - w * 2 + k * 4 + ((rnd() * 2) | 0), by - row * 2 - ((rnd() * 2) | 0)); } };
      pile(10, 86, 5); pile(22, 88, 3); pile(178, 87, 6); pile(164, 89, 3); pile(146, 88, 2);
      [[60, 84], [92, 86], [134, 72], [8, 40], [186, 30], [150, 16]].forEach(([x, y]) => coin(x, y));
      // slime: a puddle and drips over the lip
      const slime = (x, y, w) => { for (let i = 0; i < w; i++) { const hh = 1 + ((vn(x + i, y, 3) * 3) | 0); px(x + i, y, 1, hh, '#4fd02a'); px(x + i, y, 1, 1, '#a8ff70'); } };
      slime(108, EDGE - 2, 22); slime(30, EDGE - 2, 10); slime(160, EDGE - 2, 14);
      [[112, 14], [118, 22], [125, 9], [33, 12], [164, 18], [170, 8]].forEach(([x, l]) => { for (let y = 0; y < l; y++) { px(x, EDGE + 2 + y, 2, 1, y > l - 3 ? '#a8ff70' : '#3fb81f'); } px(x, EDGE + 2 + l, 2, 2, '#4fd02a'); });
      for (let k = 0; k < 3; k++) { const x = 120 + k * 6, y = EDGE - 10 + k; px(x, y, 8, 2, '#2f8a18'); px(x + 1, y, 5, 1, '#6ae83a'); }
      return cv;
    }
    if (dir === 'A') { // carved stone slab, torch-lit
      const pal = ['#665346','#5c4b3f','#544438','#6b584a','#5f4d41'], cx = W / 2; const hs = [8, 10, 12, 14, 18, 24]; let y = TOP;
      const sx = yy => .62 + .38 * (yy - TOP) / (EDGE - TOP);
      hs.forEach((h, r) => { const st = r % 2 ? .5 : 0; for (let u = -3 + st; u < 4; u++) { const a = u / 3.2, b = (u + 1) / 3.2;
          g.fillStyle = pal[(rnd() * pal.length) | 0]; g.beginPath(); g.moveTo(cx + a * W * .62 * sx(y), y); g.lineTo(cx + b * W * .62 * sx(y), y); g.lineTo(cx + b * W * .62 * sx(y + h), y + h); g.lineTo(cx + a * W * .62 * sx(y + h), y + h); g.fill();
          g.strokeStyle = '#2a201b'; g.lineWidth = 1; g.beginPath(); g.moveTo(cx + b * W * .62 * sx(y) + .5, y); g.lineTo(cx + b * W * .62 * sx(y + h) + .5, y + h); g.stroke(); }
        px(0, y, W, 1, '#7a6656'); px(0, y + h - 1, W, 1, '#2a201b'); y += h; });
      for (let i = 0; i < 1400; i++) { const x = (rnd() * W) | 0, yy = TOP + ((rnd() * (EDGE - TOP)) | 0); px(x, yy, 1, 1, rnd() < .55 ? '#00000038' : '#ffffff14'); }
      for (let i = 0; i < 26; i++) { const x = (rnd() * W) | 0, yy = TOP + 4 + ((rnd() * (EDGE - TOP - 8)) | 0); px(x, yy, 3, 1, '#2a201b'); px(x + 2, yy + 1, 2, 1, '#2a201b'); }
      const fog = g.createLinearGradient(0, TOP, 0, EDGE); fog.addColorStop(0, '#0b0710b0'); fog.addColorStop(.5, '#0b071030'); fog.addColorStop(1, '#0b071000'); g.fillStyle = fog; g.fillRect(0, TOP, W, EDGE - TOP);
      px(0, TOP - 3, W, 3, '#7a6656'); px(0, TOP - 3, W, 1, '#a08a72'); px(0, TOP, W, 1, '#2a201b');
      px(0, EDGE, W, 5, '#8a7360'); px(0, EDGE, W, 1, '#c4a888'); px(0, EDGE + 5, W, 2, '#2a201b');
      for (let y = EDGE + 7; y < H; y += 11) { const off = ((y / 11) | 0) % 2 ? 0 : 17; for (let x = -off; x < W; x += 34) { px(x, y, 34, 11, ['#3a2e28','#342923','#30261f'][(rnd() * 3) | 0]); px(x, y, 34, 1, '#4a3c33'); px(x + 33, y, 1, 11, '#1c1511'); px(x, y + 10, 34, 1, '#1c1511'); } }
      for (let x = 8; x < W; x += 46) { px(x, EDGE + 2, 2, 2, '#e8c070'); } // brass studs on the lip
    } else { // duel mat: leather with gold stitching
      for (let y = TOP; y < EDGE; y++) for (let x = 0; x < W; x++) { const v = rnd(); px(x, y, 1, 1, v < .08 ? '#1d3530' : v < .16 ? '#29473f' : '#233e37'); }
      px(0, TOP - 3, W, 3, '#3b2a1c'); px(0, TOP - 3, W, 1, '#5a4330');
      const fog = g.createLinearGradient(0, TOP, 0, EDGE); fog.addColorStop(0, '#0b071090'); fog.addColorStop(1, '#0b071000'); g.fillStyle = fog; g.fillRect(0, TOP, W, EDGE - TOP);
      const st = (x0, y0, x1, y1) => { for (let x = x0; x <= x1; x += 3) { px(x, y0, 2, 1, '#c9973a'); px(x, y1, 2, 1, '#c9973a'); } for (let y = y0; y <= y1; y += 3) { px(x0, y, 1, 2, '#c9973a'); px(x1, y, 1, 2, '#c9973a'); } };
      st(3, TOP + 3, W - 4, EDGE - 4);
      [[3, TOP + 3], [W - 8, TOP + 3], [3, EDGE - 8], [W - 8, EDGE - 8]].forEach(([x, y]) => { px(x, y, 5, 5, '#c9973a'); px(x + 1, y + 1, 3, 3, '#7a5418'); px(x + 2, y + 2, 1, 1, '#ffe08a'); });
      px(0, EDGE, W, 5, '#4a3322'); px(0, EDGE, W, 1, '#7a5a3a'); px(0, EDGE + 5, W, 2, '#120c08');
      for (let y = EDGE + 7; y < H; y++) for (let x = 0; x < W; x++) { const v = rnd(); px(x, y, 1, 1, v < .1 ? '#221812' : '#2a1e16'); }
      for (let x = 0; x < W; x += 13) px(x, EDGE + 7, 7, H, '#00000018'); // wood planks
    }
    return cv; }


/* ---------- b420: the season and year finales play the same nightly turn. A finale whose window opens on or after the start week uses it;
   one already open keeps its old rules. Every goal you hit is a 10-point card of its area's type, a weekly kill joins as a 6-point ally;
   HP is the number of cards it used to need × 10. ---------- */
const SB3STOP={1:'action',2:'make',3:'rest',4:'money'};
function finWin(kind,id){ if (kind==='sb'){ const [,end]=qBounds(id); return [addDays(end,-6), addDays(end,14)]; } return [id+'-'+RULES.yearWin[0], (+id+1)+'-'+RULES.yearWin[1]]; }
function finP3(kind,id){ try { return finWin(kind,id)[0]>=weekMonday(p3From()); } catch(e){ return false; } }
function finKill(kind,id){ const R=R_(); if (kind==='sb'){ if (R.sboss?.[id]) return; const SB=seasonBoss(id); (R.sboss ||= {})[id]=TODAY; chestGive('sb:'+id, SB.n, SB.lv>1?3:2); try { sprPlay('hype'); } catch(e){} toast(`💀 ${String(SB.n).replace(/^The /,'')} falls · legendary card + chest`); }
  else { if ((R.yboss||{})[id]) return; const Y=yearBoss(id); (R.yboss ||= {})[id]=TODAY; chestGive('yb:'+id, Y.n, 3); try { sprPlay('hype'); } catch(e){} toast(`💀 ${String(Y.n).replace(/^The /,'')} falls · +${RULES.yrXP} XP`); } _mVer++; }
function finBoss3(kind,id){ return rpgC('fin3:'+kind+id,()=>{ const [m,end]=finWin(kind,id), N=((R_().n3f||{})[kind+':'+id])||{}, deck=[], by={}, add=c=>{ c.nofade=1; c.d=m; c.rar=c.rar||'E'; c.t3=c.t3||c3Type(c); deck.push(c); by[c.key]=c; };
  let V, need, nm, sub, dead0;
  if (kind==='sb'){ const SB=seasonBoss(id), [a,b]=qBounds(id), n=+id.slice(-1);
    for (const o of S.quarters?.[id]?.objectives||[]) for (const k of o.krs||[]) if (+k.target>0 && krHit(k)) add({key:'s|'+k.id, l:k.text, area:areaOfTrack(o.track), dmg:RULES.finP, kind:'goal'});
    try { for (const W of wkKills(a<WEEKLY_START?WEEKLY_START:a, b)) add({key:'s|wb-'+W.w, l:vilShort(W)+' beaten', area:W.area||'MIND', dmg:RULES.finAlly, kind:'ally'}); } catch(e){}
    V={k:sbKey(id), v4:'sb'+n, stop:SB3STOP[n]||'rest', sq:sqOn(id)?id:null}; need=Math.max(1,SB.need); nm=SB.n; sub='The season boss'; dead0=!!R_().sboss?.[id]; }
  else { const Y=yearBoss(id); for (const c of Y.deck) add({key:'y|'+c.id, l:c.text, area:/^sq-/.test(c.id)?'MODEL':/^ms-/.test(c.id)?'CONTENT':'MIND', dmg:/^sq-/.test(c.id)?RULES.finAlly:RULES.finP, kind:'goal'});
    V={k:'oldyear', stop:'mind'}; need=Math.max(1,Y.need); nm=Y.n; sub='The last boss of the year'; dead0=!!(R_().yboss||{})[id]; }
  V.need=need; const max=Math.round(need*RULES.finP*(V.sq?RULES.sqHp:1)), r=p3Run(kind+id, m, end, V, max, by, N), live=m<=TODAY&&TODAY<=end, dead=dead0||!!r.killedOn;
  const B={...V, n:nm, t:sub, ctx:{kind,id}, P3:true, fin:true, w:kind+id, m, end, deck, n3:N, max, hp:dead?0:r.hp, pct:(dead?0:r.hp)/max, dead, killedOn:r.killedOn, windOn:r.windOn, heals:r.heals, plays:r.plays, taken:r.taken, back:r.back, live, left:daysBetween(TODAY,end)};
  B.intent=live&&!dead?p3Intent(B.w,TODAY,V,max):null; B.turned=!!(N[TODAY]&&N[TODAY].p&&!(N[TODAY].k&&N[TODAY].k.open)); if (B.turned&&live&&!dead&&k6More(B)) B.turned=false; B.cards=live&&!dead&&!B.turned?p3Draw(B,TODAY):[]; return B; }); }
/* b435: villains talk (Story Bible). A pattern talking, never a diagnosis. Hits get a speech bubble; the big moments (the fight opening,
   a boss remembering you, the last hit) get a cut-in strip with the villain up close. Lines only — nothing here changes the fight. */
const V_LINES={
  leak:{open:['“It’s only $5. It’s always only $5.”','“Treat yourself. You earned it. You always earn it.”'],hit:['“Ow. That was my lunch money.”','“Fine. Save it. You’ll want it back by Friday.”','“Since when do you check the balance?”'],low:['“Okay, okay. One little coffee, then?”'],fall:['“You noticed every one of them. That’s not fair.”'],again:['“You emptied me last time. I’m smaller now. Sneakier.”']},
  warden:{open:['“Rest day. Again. You’ve had a long week.”','“The gym will still be there tomorrow.”'],hit:['“You actually went?”','“That’s not a rest day. That’s cheating.”','“Your shoes were by the door. Who does that?”'],low:['“Fine, ten minutes. Ten. Then home.”'],fall:['“You walked past me every morning. I hate that.”'],again:['“You beat me before. Bodies forget. Let’s see if yours did.”']},
  datum:{open:['“Wait for the spark. It’ll come. Probably.”','“Don’t start it ugly. Start it perfect, later.”'],hit:['“You made something without feeling like it?”','“That’s rough. It’s… still a thing, I suppose.”','“Who taught you to start before you’re ready?”'],low:['“Fine. But the next one has to be brilliant.”'],fall:['“You didn’t wait for me. Nobody ever doesn’t wait for me.”'],again:['“Last time you made things uninspired. Let’s see you do it again.”']},
  hustle:{open:['“Someday, when things calm down. They’ll calm down.”','“Big plans. Just not this week.”'],hit:['“You found time? Where?”','“One hour on a Tuesday. Cute. It adds up, doesn’t it.”','“That was supposed to be someday.”'],low:['“Okay, it’s moving. Slowly. Don’t tell anyone.”'],fall:['“Someday was today. I didn’t see that coming.”'],again:['“You built it once before. Building is easy. Keeping it is harder.”']},
  content:{open:['“Nobody wants to see this.”','“Post it when it’s perfect. So, never.”'],hit:['“You posted that? Out loud?”','“Seven people liked it. Seven.”','“Stop showing people things.”'],low:['“Fine, they watched it. Whatever.”'],fall:['“They wanted to see it. I was wrong. Don’t make me say it twice.”'],again:['“You got loud last time. Everyone’s forgotten. Go quiet again.”']},
  social:{open:['“They’re busy. Text later.”','“They didn’t message you either, you know.”'],hit:['“You just called them? On the phone?”','“Now they’ll expect you to show up.”','“That was a whole conversation. Gross.”'],low:['“Fine. One coffee. Then we hide again.”'],fall:['“They were glad you asked. Ugh.”'],again:['“You kept up with everyone last time. People drift. I’m patient.”']},
  mind:{open:['“Your head’s too full to start.”','“Think about it more first. Then a bit more.”'],hit:['“You wrote it down? Now it’s just… there?”','“One page. My fog hates pages.”','“Stop making lists. They work.”'],low:['“It’s quieter in here. I don’t like it.”'],fall:['“A clear head. How boring for me.”'],again:['“You cleared me out once. Fog always rolls back in.”']},
  sb1:{open:['“The cold slows everyone. Even you.”'],hit:['“Warm. Why are you warm?”','“Every log you burn, I lose a step.”'],low:['“The ice is cracking. Stop that.”'],fall:['“Spring comes for everyone. It came for me first.”'],again:['“Last Frost you melted me. Winter is longer this year.”']},
  sb2:{open:['“Everything grows. Mostly the wrong things.”'],hit:['“You pulled a thorn. I have thousands.”','“Pruning? How tidy of you.”'],low:['“My garden’s getting… manageable.”'],fall:['“You kept the good roots. Fine. Bloom, then.”'],again:['“Last Bloom you cut me back. I grew back thicker.”']},
  sb3:{open:['“Too hot to try. Lie down. Wait it out.”'],hit:['“You moved in this heat?”','“Shade won’t save you. Oh. It did.”'],low:['“The sun’s going down. On me.”'],fall:['“You kept going all summer. I burned out first.”'],again:['“Last Heat you outlasted me. Not this summer.”']},
  sb4:{open:['“Everything you planted ends up mine.”'],hit:['“You’re bringing it in before I can take it?”','“A full barn. How dull.”'],low:['“There’s less for me every night.”'],fall:['“You kept the whole harvest. Take it, then.”'],again:['“Last Harvest you took it all home. I’ve sharpened my blade.”']},
  oldyear:{open:['“Another year of almost. Let’s finish it the usual way.”'],hit:['“You’re still going? It’s December.”','“That’s not how you usually end a year.”'],low:['“Fine. Maybe this one ends differently.”'],fall:['“You ended it strong. I never get to see that.”'],again:['“You beat me last December. Every year I come back older.”']}};
function vKey(B){ const cx=B.ctx||{}; if (cx.kind==='sb') return 'sb'+String(cx.id).slice(-1); if (cx.kind==='yb') return 'oldyear'; return B.k; }
function vPick(B,kind){ const L=(V_LINES[vKey(B)]||{})[kind]||[]; return L.length?L[hashN(TODAY+kind+(B.w||'')+(B.hp|0))%L.length]:''; }
function vRemembers(B){ const cx=B.ctx||{}, R=R_(); if (cx.kind==='sb'){ const [y,q]=String(cx.id).split('-Q'); return !!(R.sboss||{})[(+y-1)+'-Q'+q]; } if (cx.kind==='yb') return !!(R.yboss||{})[+cx.id-1]; return !!((R.vbeat||{})[B.k]); }
function vName(B){ return String(B.n||'').replace(/^The /,''); }
function vBubble(text){ if (!text) return; const st=document.querySelector('#f3 .f3s'); if (!st) return; st.querySelector('.vbub')?.remove();
  const b=document.createElement('div'); b.className='vbub'; b.setAttribute('role','status'); b.textContent=text; st.appendChild(b); setTimeout(()=>b.remove(),2600); }
function vCut(B,label,text){ if (!text||(navigator.webdriver&&!window.__vTest)) return; document.querySelector('.vcut')?.remove(); const src=(()=>{ try { const k=vKey(B); return bigStill(/^sb\d/.test(k)?SEASON_SK[k.slice(2)]:k)||bigStill(B.k); } catch(e){ return ''; } })();
  const c=document.createElement('div'); c.className='vcut'; c.setAttribute('role','status');
  c.innerHTML=`${src?`<span class="vp"><img src="${src}" alt=""></span>`:''}<div class="vt"><b>${esc(label)}</b><p>${esc(text)}</p></div>`; c.onclick=()=>c.remove(); document.body.appendChild(c); setTimeout(()=>c.remove(),3600); }
function vHello(B){ if (!B||B.dead||B.turned) return; const cx=B.ctx||{kind:'wk',id:B.w}, k='vo_'+cx.kind, id=String(cx.id||B.w)+':'+B.k, sn=story().seen; if (sn[k]===id) return;
  sn[k]=id; _mVer++; S.updatedAt=Date.now(); saveLocal(); scheduleDbWrite();   /* once per fight, quietly */
  const mem=vRemembers(B); vCut(B, mem?`${vName(B).toUpperCase()} REMEMBERS`:vName(B).toUpperCase(), vPick(B, mem?'again':'open')); }
function vAfterHit(B,dmg){ const left=B.hp-dmg; if (left<=0){ const R=R_(); if (!B.fin) (R.vbeat ||= {})[B.k]=((R.vbeat||{})[B.k]||0)+1; setTimeout(()=>vCut(B,`${vName(B).toUpperCase()} FALLS`,vPick(B,'fall')),700); return; }
  setTimeout(()=>vBubble(vPick(B, left/B.max<.3?'low':'hit')),120); }
