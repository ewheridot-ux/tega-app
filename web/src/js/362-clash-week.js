/* ===================== b458: the Clash on your real week. What you did in the last seven days is the deck, today's things are dealt first, and each is played once.
   Short of nine cards, the things you usually do fill in at half strength. A night writes down its real result (`k`), so nothing done later can change it:
   k.d = what it took off him (in his own health), k.me = your health after it, k.c = clashes played, k.open = the night isn't over.
   Nights from before the Clash keep their own maths. ===================== */
Object.assign(RULES,{k6Goal:.1, k6Night:5, k6Rest:3, k6Ko:.08, k6Nights:4.4, k6Min:9, k6Deck:14, k6Lift:2, k6Up:1.07, k6Down:.8, clLv:5});
const K6C={action:'body',rest:'rest',mind:'mind',make:'work',work:'work',money:'money',social:'people'}, K6T={body:'action',rest:'rest',mind:'mind',work:'make',money:'money',people:'social'};
function k6From(){ const R=R_(); return (R.k6From ||= TODAY); }
function k6On(d){ return d>=k6From(); }
/* the first whole week of it: his health is made for the Clash. A week already going keeps its bar and the hits are measured against it */
function k6Wk(w){ const R=R_(); if (!R.k6Wk) R.k6Wk=(weekMonday(THIS_WEEK)>=k6From()||(S.fresh&&S.fresh>=weekMonday(THIS_WEEK)))?THIS_WEEK:weekShift(isoWeek(k6From()),1); return typeof w==='string'&&/^\d{4}-W/.test(w)&&w>=R.k6Wk; }
/* what a card is worth in a clash: how big the real thing was, how often you've done it, your stat, what you wear, Sunday upgrades */
function k6Num(c,gr){ const raw=c.dmg0!=null&&!c.dmg?c.dmg0:(c.dmg||0)-(c.sb||0), b=raw<=3?3:raw<=5?4:raw<=12?5:raw<=15?6:raw<=25?8:9, st=(()=>{ try { return cardTier(c); } catch(e){ return 1; } })(), t3=c.t3||c3Type(c); return b+[0,1,3,5][st-1]+Math.min(3,Math.max(0,(c.sb||0)-(c.ev||0)))+(gr?grAdd(gr,{area:c.area,t3}):0); }
/* how strong you usually are: the average number and how many real things a day, over the four weeks before */
function k6You(w){ const m=weekMonday(w); return rpgC('k6you:'+w,()=>{ const st=q5On(w)?st5For(w):{}, L=actionsIn(addDays(m,-28),addDays(m,-1)).filter(e=>!dkSkip(e)&&e.kind!=='bomb'), n=L.length; if (!n) return {s:4.3,n:3}; const from=L.reduce((a,e)=>e.d<a?e.d:a,L[0].d), days=Math.max(7,Math.min(28,daysBetween(from,m))), G=grFor(w)||{}; return {s:L.reduce((a,e)=>a+k6Num({...e,sb:st5Bonus(st[e.st]),t3:c3Type(e)},G),0)/n, n:Math.min(12,n/days)}; }); }
function k6NightWorth(Y){ return 15+.9*Math.min(10,Y.n); }
/* written down once, the first time a week is seen */
function k6Snap(){ try { const R=R_(), w=THIS_WEEK, X=(R.k6w ||= {}); if (!X[w]&&k6Wk(w)){ const p=weekShift(w,-1), P=X[p], pb=P?wkBoss(p):null, adj=P?Math.min(2.4,Math.max(.5,(P.a||1)*(pb.sheltered?1:pb.dead?RULES.k6Up:RULES.k6Down))):1, Y=k6You(w); X[w]={a:Math.round(adj*1000)/1000, s:Math.round(Y.s*10)/10, n:Math.round(Y.n*10)/10}; _mVer++; }
    const B=wkBoss(); if (B.none||B.dead||!k6On(TODAY)) return; const G=((R.k6g ||= {})[w] ||= {}); let on=0; for (const q of q5Quests(w)) if (q.done&&!G[q.id]){ G[q.id]=TODAY; on++; } if (on) _mVer++; } catch(e){ console.warn('k6 snap',e); } }
const _rlSnapK=rlSnap; rlSnap=function(){ _rlSnapK(); k6Snap(); };
function k6Info(w){ return (R_().k6w||{})[w]||(()=>{ const Y=k6You(w); return {a:1,s:Y.s,n:Y.n}; })(); }
function k6Hp(w){ const X=k6Info(w), tier=({hard:1.2,easy:.85}[S.weeks?.[w]?.vilTier]||1); return Math.max(45,Math.round(k6NightWorth(X)*RULES.k6Nights*X.a*tier)); }
/* goals finished on a day hit him that day */
function k6Goals(w,d){ const G=(R_().k6g||{})[w]; return G?Object.values(G).filter(x=>x===d).length:0; }
/* his whole health in clash numbers: his own bar in a Clash week, otherwise what that bar stands for */
function k6Full(B){ const Y=k6Info(THIS_WEEK), n=k6NightWorth(Y), c=B.ctx||{}; if (c.kind==='wk') return k6Wk(B.w)?B.max:Math.round(n*RULES.k6Nights); return Math.round(n*(c.kind==='sd'?1.9:c.kind==='yb'?14:16)); }
/* how much of a season or year boss is already gone because you hit the goals */
function k6Cut(kind,m,deck,need){ if (kind==='sd'||m<k6From()) return 0; return Math.min(.8,.8*deck.filter(c=>c.kind==='goal').length/Math.max(1,need)); }

/* ---------- your side ---------- */
function k6Used(B){ const u=new Set(), add=N=>{ for (const t of Object.values(N||{})) for (const k of t.p||[]) u.add(k); }; add(B.n3); if ((B.ctx||{}).kind==='wk') add((R_().n3||{})[weekShift(B.w,-1)]); return u; }
function k6Card(c,gr){ const t3=c.t3||c3Type(c); return {key:c.key, k:K6C[t3]||'mind', t3, p:k6Num({...c,t3},gr), n:String(c.l||'').replace(/^⚔\s*/,'').replace(/^(Top 3|Main|Weekly)\s*[:·]\s*/,'').replace(/^Booked:\s*/,'').trim()||'Something real', l:c.l, d:c.d, area:c.area, kind:c.kind, rar:c.rar, st:Math.max(0,(()=>{ try { return cardTier(c)-1; } catch(e){ return 0; } })()), today:c.d===TODAY?1:0}; }
const K6START=[['action','Walk','BODY'],['rest','Sleep','MIND'],['mind','Journal','MIND'],['make','Make something','DATUM'],['money','Check your money','MONEY'],['social','Text a friend','SOCIAL'],['action','Stretch your legs','BODY'],['mind','Read','MIND'],['make','Cook','DATUM']];
function k6Cards(B,d,bare){ d=d||TODAY; const gr=bare?null:grNow(), used=k6Used(B), lo=addDays(d,-6), out=[], seen=new Set(), add=c=>{ if (!c||used.has(c.key)||seen.has(c.key)||c.d>d||dkSkip(c)&&c.kind!=='bomb') return; seen.add(c.key); out.push(c); };
  const c=B.ctx||{}; if (c.kind==='wk') B.deck.forEach(add); else { /* bare: the boss is still being worked out, so nothing here may ask about class ranks, which count bosses */ B.deck.filter(x=>/^(goal|ally|quest|side)$/.test(x.kind)||c.kind==='sd').forEach(add); (wkBoss().deck||[]).forEach(add); }
  if (weekMonday(isoWeek(d))>lo){ const pw=wkBoss(weekShift(isoWeek(d),-1)); (pw.deck||[]).filter(x=>x.d>=lo).forEach(add); }
  const H=x=>hashN(x.key+d), big=x=>/^(bomb|quest)$/.test(x.kind)?1:0; out.sort((a,b)=>big(b)-big(a)||(b.d===d)-(a.d===d)||(/^(goal)$/.test(b.kind)?1:0)-(/^(goal)$/.test(a.kind)?1:0)||(b.d<a.d?-1:b.d>a.d?1:0)||H(a)-H(b)); const L=out.slice(0,Math.max(RULES.k6Deck,out.filter(x=>x.d===d).length)).map(x=>k6Card(x,gr));
  if (L.length<RULES.k6Min){ const nm=new Set(L.map(x=>x.n.toLowerCase())), fill=[]; const D=(()=>{ try { return deckKinds(THIS_WEEK); } catch(e){ return []; } })(); for (const o of D){ const t=k6Card({key:'old|'+o.k,l:o.full||o.l,area:o.area,kind:o.kind,dmg:o.dmg,t3:o.t3},null); if (!nm.has(t.n.toLowerCase())){ nm.add(t.n.toLowerCase()); fill.push(t); } } for (const [t3,l,area] of K6START) if (!nm.has(l.toLowerCase())) fill.push({key:'old|'+l,k:K6C[t3],t3,p:3,n:l,l,area,kind:'daily',rar:'C',st:0});
    const have=t=>L.filter(x=>x.k===t.k).length; fill.sort((a,b)=>have(a)-have(b)||hashN(a.key+d)-hashN(b.key+d)); for (const t of fill){ if (L.length>=RULES.k6Min) break; L.push({...t,p:Math.max(2,Math.ceil(t.p/2)),st:0,old:1}); } }
  return L; }
/* your health lasts the week: a little back each night, more for every real rest */
function k6Me(B,d){ d=d||TODAY; const mx=K6E.T.mhp; let hp=mx; for (let x=B.m; x<=d; x=addDays(x,1)){ const t=(B.n3||{})[x]; if (hp<mx&&x>B.m){ const rest=actionsIn(x,x).filter(e=>c3Type(e)==='rest').length; hp=Math.min(mx,hp+RULES.k6Night+(clNow()&&clRank(clNow())>=2?3:0)+RULES.k6Rest*Math.min(3,rest)); } if (t&&t.k) hp=t.k.me; } return hp; }
/* the villain in the Clash's own book */
function k6Foe(B){ const c=B.ctx||{}; if (c.kind==='sb') return ({1:'frost',2:'thorn',3:'sun',4:'reaper'})[String(c.id).slice(-1)]; if (c.kind==='yb') return 'oldyear'; if (B.k==='you') return 'you'; const k=K6E.FOES[B.k]?B.k:(BOSS_SPR[B.k]||B.k); return K6E.FOES[k]?k:'leak'; }
function k6Sprite(f){ return BOSS_SPR[f]||f; }
/* his six powers of a season: taking one with a goal takes it from the Clash too */
function k6Sq(B,i){ try { return !!B.sq&&sqHas(B.sq,i,TODAY); } catch(e){ return false; } }
function k6Open1(B){ const N=(B.n3||{})[TODAY]; return N&&N.k&&N.k.open?N.k:null; }
/* one night, ready to play */
function k6Start(B){ const full=k6Full(B), o=k6Open1(B), Y=k6Info(THIS_WEEK), fhp=Math.max(1,Math.round(B.hp/B.max*full)), y1=addDays(TODAY,-1), first=!Object.values(R_().n3||{}).some(W=>Object.values(W).some(t=>t.k));
  const X=K6E.start({f:k6Foe(B), cl:clNow()||'', rl:(()=>{ try { return relicsFor(THIS_WEEK); } catch(e){ return []; } })(), deck:k6Cards(B), hp:Math.max(1,o?o.me:k6Me(B)), max:K6E.T.mhp, fhp, fmax:full, lift:Y.s-4.3+RULES.k6Lift, first, off:TODAY>B.m&&!((B.n3||{})[y1]), noPow:!!B.sq&&!k6Sq(B,0), hide:k6Sq(B,1)?.25:0, his:B.his});
  X.t=o?o.c:0; X.base={d:o?o.d:0, p:o?((B.n3||{})[TODAY].p||[]).slice():[], cb:o?o.cb||0:0}; X.f0=fhp; X.mult=B.max/full; return X; }
/* after every clash: it counts, whatever happens to the phone */
function k6Save(B,X){ const c=B.ctx||{kind:'wk',id:B.w}, R=R_(), over=!!X.over, T={p:[...new Set([...X.base.p,...X.played])], h:null, at:Date.now(), cl:'', k:{d:Math.round((X.base.d+X.dealt*X.mult)*100)/100, me:X.me.hp, c:X.t, cb:X.base.cb+X.combos, big:Math.max(X.big,(k6Open1(B)||{}).big||0), cls:X.cl}}; if (!over) T.k.open=1; if (X.over===-1) T.k.ko=k6Sq(B,3)?.2:RULES.k6Ko;
  if (X.over===1) T.k.d=Math.max(T.k.d,B.max*2); if (c.kind==='wk') ((R.n3 ||= {})[B.w] ||= {})[TODAY]=T; else if (c.kind!=='you') ((R.n3f ||= {})[c.kind+':'+c.id] ||= {})[TODAY]=T; _mVer++;
  if (over){ if (c.kind!=='wk'&&c.kind!=='you'&&X.over===1){ const A=finBoss3(c.kind,c.id); if (A.dead) finKill(c.kind,c.id); } if (c.kind==='wk'&&X.over===1){ (R.vbeat ||= {})[B.k]=((R.vbeat||{})[B.k]||0)+1; } _mVer++; commit({skipXp:true}); } else { S.updatedAt=Date.now(); saveLocal(); scheduleDbWrite(); } }
/* a player who plays by himself, for the economy and balance tests */
function k6Auto(B,d,how,rnd){ const full=k6Full(B), Y=k6Info(isoWeek(d)), X=K6E.start({f:k6Foe(B),cl:clNow()||'',rl:(()=>{ try { return relicsFor(isoWeek(d)); } catch(e){ return []; } })(),deck:k6Cards(B,d),hp:Math.max(1,k6Me(B,d)),max:K6E.T.mhp,fhp:Math.max(1,Math.round(B.hp/B.max*full)),fmax:full,lift:Y.s-4.3+RULES.k6Lift,rnd}); K6E.auto(X,how,rnd); return {p:X.played,h:null,at:1,k:{d:X.over===1?B.max*2:X.dealt*B.max/full,me:X.me.hp,c:X.t,cb:X.combos,...(X.over===-1?{ko:RULES.k6Ko}:{})}}; }

/* ---------- the rest of the app asks these ---------- */
const _p3IntentK=p3Intent; p3Intent=function(w,d,V,max){ return k6On(d)?{k:'idle',v:0,stop:null,n:'',t:''}:_p3IntentK(w,d,V,max); };
const _p3DrawK=p3Draw; p3Draw=function(B,d){ if (!k6On(d)||!B.ctx) return _p3DrawK(B,d); try { const L=k6Cards(B,d,1), by={}; for (const c of B.deck) by[c.key]=c; return L.slice(0,5).filter(c=>by[c.key]).map(c=>by[c.key]); } catch(e){ return _p3DrawK(B,d); } };
/* class: switch any day once you reach the level, never in the middle of a night */
clCan=function(){ return !clNow()||(levelFor(computeXP())>=RULES.clLv&&!k6Open1(wkBoss())); };
