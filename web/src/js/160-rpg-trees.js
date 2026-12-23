/* ===================== RPG layer · b126 ===================== */
const RPG_START='2026-10-12';
const DEAD_S=['cancelled','released','declined','nobook'];
/* b418: lean game — talents, stats, gear bonuses and classes stop counting from the day this build first runs (saved, so it never moves).
   Days before it keep exactly the XP they had; nothing already earned is taken back. */
function leanFrom(){ const R=R_(); return R.leanFrom ||= addDays(TODAY,1); }
/* b446: one rulebook. From this day XP is the plain amount: no buffs, debuffs, random or bought multipliers. Only a Hardcore week you chose doubles it.
   Days before it keep every bonus they had. A new player starts under it. */
function honestFrom(){ const R=R_(); return R.honestFrom ||= (S.fresh&&S.fresh>=TODAY?TODAY:addDays(TODAY,1)); }
function honestOn(k){ return !!k && k>=honestFrom(); }
function leanOn(k){ return !!k && k>=leanFrom(); }
function R_(){ const R=(S.rpg ||= {}); R.pts ||= {}; R.cls ||= {}; R.hc ||= {}; R.chests ||= {}; R.loot ||= []; R.dream ||= []; R.wyrm ||= []; R.recipe ||= {}; return R; }
function hashN(s){ let h=2166136261; for (const c of String(s)){ h^=c.charCodeAt(0); h=Math.imul(h,16777619); } return h>>>0; }
var _rpgV=-1, _rpgC={}, _rpgBoot=0;
function rpgC(key, fn){ if (_rpgV!==_mVer){ _rpgV=_mVer; _rpgC={}; } if (!(key in _rpgC)) _rpgC[key]=fn(); return _rpgC[key]; }
function liveE(){ return rpgC('liveE',()=>{ try { return mAll().filter(e=>!DEAD_S.includes(e.s)); } catch(e){ return []; } }); }
function jobDay(k){ return liveE().some(e=>e.t==='job'&&e.d.includes(k)); }
function travelDay(k){ return liveE().some(e=>e.t==='travel'&&e.d.includes(k)); }
function castDay(k){ return liveE().some(e=>['casting','fitting','test'].includes(e.t)&&e.d.includes(k)); }
function hangDays(){ return rpgC('hang',()=>{ const s=new Set(); try { socAll().forEach(e=>s.add(e.d)); } catch(e){} return s; }); }
function spendOn(d){ return fact('spent',d,d); }
function overspentOn(k){ return rpgC('os:'+k,()=>{ const wb=(+S.money.s.flexPerCheck||250)/2; let run=0, over=false; for (const d of weekDays(isoWeek(k))){ if (d>k) break; const sp=spendOn(d); run+=sp; if (sp>0 && run>wb) over=true; else if (sp===0 && over && d<TODAY && d<k) over=false; } return over; }); }

/* b445: stats are gone from the rules; where an old line named one, it says the real thing instead */
const ST_WORD={STR:'training',DEX:'hands-on work',INT:'study',WIS:'reflection',CHA:'people',LUCK:'money care'}, stW=k=>ST_WORD[k]||String(k||'').toLowerCase();
/* ---------- stats & perks ---------- */
const STATS=[['STR','💪','Strength','Gym days + gym rank'],['CHA','✨','Charisma','Bookings, nights out, followers'],['DEX','🖐️','Dexterity','Bench hours, Datum days'],['INT','🧠','Intellect','Things you studied, practice'],['WIS','🦉','Wisdom','Journaling, reviews, check-ins'],['LUCK','🍀','Luck','How often castings turn into bookings']];
const PERKS={
  STR:[[10,'ironbody','Iron Body','Gym on a travel day counts double'],[20,'secondwind','Second Wind','Rusty can’t touch you'],[30,'titan','Titan','+5% XP on gym days']],
  CHA:[[10,'silver','Silver Tongue','+40 XP on casting days'],[20,'magnetic','Magnetic','Afterglow lasts 3 days'],[30,'headliner','Headliner','On Set gives +20%']],
  DEX:[[10,'steady','Steady Hands','+10% XP on Datum days'],[20,'cobweb','Cobweb-proof','Cobwebs can’t touch you'],[30,'mwhands','Master Hands','+15% Masterwork chance']],
  INT:[[10,'quick','Quick Study','+25 XP per weekly review'],[20,'strategist','Strategist','+10% XP when all Top 3 are done'],[30,'polymath','Polymath','+5% XP every day']],
  WIS:[[10,'sight','Second Sight','Your review shows a hidden pattern'],[20,'calm','Calm Mind','Overspent only costs 5%'],[30,'sage','Sage','+5% XP on check-in days']],
  LUCK:[[10,'lucky','Lucky Break','Chests drop 2 items'],[20,'fortune','Fortune','Payday lasts 3 days'],[30,'jackpot','Jackpot','Loot rolls one rarity higher']]};
function rpgBase(){ return rpgC('base',()=>{ const D=ensureDatum(), days=Object.values(S.days||{}), cnt=h=>days.filter(d=>d.habits?.[h]).length;
  const E=liveE(), jobs=fact('jobs'), casts=fact('castings');
  const bench=fact('benchhrs'), hang=fact('events'), learn=Object.keys(D.learnDone||{}).length;
  const reviews=fact('reviews'), closes=days.filter(d=>d.close).length, ci=fact('checkins');
  let rb=0; try { if (S.gym&&S.gym.sessions&&S.gym.sessions.length) rb=ARANK.indexOf(aRank(gScore()))*2; } catch(e){}
  return { STR:Math.floor(cnt('gym')/3)+rb, CHA:Math.min(40,Math.floor(jobs/2)+hang+Math.floor((+S.ig?.followers||0)/500)), DEX:Math.floor(bench/2)+Math.floor(cnt('datum')/4),
    INT:learn*2+Math.floor(cnt('guitar')/4)+(S.art||[]).length, WIS:Math.floor((cnt('journal')+reviews*3+closes)/3)+Math.floor(ci/10), LUCK:Math.round(jobs/Math.max(1,jobs+casts)*20) }; }); }
function statVal(k){ return (rpgBase()[k]||0)+tStatPts(k); }
function perksLegacy(){ const P={}; for (const [k] of STATS) for (const [lv,id] of PERKS[k]) if ((rpgBase()[k]||0)+(+R_().pts[k]||0)>=lv) P[id]=1; return P; }
function perks(){ return perksOn(TODAY); }
function ptsFree(){ try { return AREAS.reduce((s,A)=>s+tFree(A.k),0); } catch(e){ return 0; } }
function statAdd(k,n){ charGo('skills'); }
function respecOpen(){ const R=R_(); if ((R.respecUsed||'')===THIS_Q) return toast('Already reset this season'); const n=tRespec(); R.respecUsed=THIS_Q; commit({skipXp:true}); toast(n?`🔄 ${n} talent point${n===1?'':'s'} back — spend them again`:'Nothing to reset'); }

/* ===================== b325: talent trees — the real skill tree for YOU =====================
   Each of the 7 areas has a tree: 3 specializations × 4 tiers + a capstone. Points for an area come ONLY from that area's feats
   (the milestones that light up by themselves from what you log), and every node also needs a real deed (e.g. 30 gym days). You choose
   where the points go — that's your build — but how far you can go is set by what you've actually done.
   Nodes do things: passives (XP on the days you do the thing, immunity to a debuff, boss damage, an extra shield) and abilities you trigger
   with a cooldown. A node only counts from the day you take it; a reset never takes back XP you already earned.
   The old stats (STR, CHA…) now come from real life + the points you put in each area; old perks are nodes (kept for free); classes became
   the specializations (a class already picked keeps its quarter). */
const TCOND={ any:()=>true,
  gym:k=>!!S.days[k]?.habits?.gym || ((S.gym||{}).sessions||[]).some(s=>s.d===k), stretch:k=>{ try { return yogaMinsOn(k)>=5; } catch(e){ return false; } }, move:k=>TCOND.gym(k)||TCOND.stretch(k),
  pr:k=>((S.gym||{}).sessions||[]).some(s=>s.d===k&&(s.prs||[]).length), gymweek:k=>{ const m=weekMonday(isoWeek(k)); let n=0; for (let i=0;i<7;i++) if (TCOND.gym(addDays(m,i))) n++; return n>=3; },
  good:k=>S.days[k]?.checkin?.feel===2, checkin:k=>!!S.days[k]?.checkin, early:k=>(S.days[k]?.checkin?.at||'99')<'09:00', journal:k=>!!S.days[k]?.habits?.journal,
  top3:k=>{ const t=(S.days[k]?.top3||[]).filter(x=>(x.text||'').trim()); return t.length===3&&t.every(x=>x.done); }, learn:k=>{ try { return lrActDays().has(k); } catch(e){ return false; } },
  datum:k=>!!S.days[k]?.habits?.datum, order:k=>(ensureDatum().orders||[]).some(o=>o.opened===k||o.delivered===k),
  longbench:k=>(ensureDatum().prototypes||[]).some(p=>(p.log||[]).some(l=>l.d===k&&l.kind==='session'&&(+l.mins||0)>=120)), benchphoto:k=>(ensureDatum().prototypes||[]).some(p=>(p.log||[]).some(l=>l.d===k&&l.photo)),
  cast:k=>{ try { return castDay(k); } catch(e){ return false; } }, job:k=>{ try { return jobDay(k); } catch(e){ return false; } }, road:k=>TCOND.job(k)||TCOND.cast(k)||(()=>{ try { return travelDay(k); } catch(e){ return false; } })(),
  outreach:k=>(S.logs||[]).some(l=>(l.kind==='outreach'||l.kind==='proposal')&&l.d===k),
  post:k=>(S.logs||[]).some(l=>l.kind==='post'&&l.d===k)||!!S.days[k]?.habits?.content, art:k=>(S.art||[]).some(a=>a.d===k), guitar:k=>(S.gtr?.log||[]).some(l=>l.d===k), make:k=>TCOND.post(k)||TCOND.art(k)||TCOND.guitar(k),
  hang:k=>{ try { return hangDays().has(k); } catch(e){ return false; } }, party:k=>{ try { return partyOn(k); } catch(e){ return false; } }, parents:k=>(S.days[k]?.top3||[]).some(t=>t.done&&/parent|mom|dad/i.test(t.text||'')),
  pay:k=>S.money.checks.some(c=>c.got&&c.gotOn===k), money:k=>TCOND.pay(k)||TCOND.order(k)||(S.days[k]?.top3||[]).some(t=>t.done&&['financial','grillz','cad'].includes(t.track)),
  budget:k=>{ try { return !overspentOn(k); } catch(e){ return false; } } };
const TCN={any:'every day',gym:'gym days',stretch:'night-stretch days',move:'days you train or stretch',pr:'days you set a PR',gymweek:'every day of a 3-workout week',good:'days you check in feeling great',checkin:'check-in days',early:'days you check in before 9',journal:'journal days',top3:'days you finish all Top 3',learn:'Daily 10 days',datum:'Datum days',order:'order days',longbench:'days with a 2-hour bench session',benchphoto:'days you shoot a piece',cast:'casting days',job:'set days',road:'travel, casting and set days',outreach:'outreach days',post:'post days',art:'art days',guitar:'guitar days',make:'days you post, draw or play',hang:'hangout days',party:'days out with a close friend',parents:'days you call home',pay:'paydays',money:'money days',budget:'days you stay on budget'};
// gates use the same numbers the feats use (skMetrics), plus a few from newer pages
function tMet(){ return rpgC('tmet',()=>{ const M={...skMetrics()}; try { M.yoga=(S.yoga?.log||[]).length; } catch(e){ M.yoga=0; } try { M.lrDays=lrActDays().size; M.lrProofs=lrSubs().reduce((n,x)=>n+Object.values(x.proofs||{}).filter(p=>p.done).length,0); } catch(e){ M.lrDays=0; M.lrProofs=0; } return M; }); }
const TGU={yoga:'night stretches',lrDays:'Daily 10 days',lrProofs:'proofs of skill',gym:'gym days',active:'active days',early:'early check-ins',perfect:'perfect days',journal:'journal days',learn:'lessons & reading days',resets:'weekly reviews',pWeeks:'perfect weeks',jobs:'jobs'};
const tUnit=m=>TGU[m]||SK_UNIT[m]||m;
const N=(id,b,t,ic,n,r,g,fx,d)=>({id,b,t,ic,n,r,g,fx,d});
const TTREES={
  BODY:{st:'STR',boss:null,br:[['Strength','🏋️'],['Endurance','🫁'],['Recovery','🧘']],nodes:[
    N('grip',0,1,'✊','Iron Grip',3,['gym',3],{m:.02,c:'gym'}), N('ironbody',0,2,'🏋️','Iron Body',1,['gym',15],{legacy:1},'A gym session on a travel day pays double'), N('prhunter',0,3,'🥇','PR Hunter',2,['prs',5],{x:20,c:'pr'}), N('titan',0,4,'🗿','Titan',1,['gymWeeks',12],{legacy:1},'+5% XP on gym days'),
    N('warmup',1,1,'🔥','Warm-Up',3,['gym',5],{m:.02,c:'move'}), N('secondwind',1,2,'🌬️','Second Wind',1,['gymWeeks',4],{legacy:1},'Rusty can’t touch you'), N('ironlungs',1,3,'🫁','Iron Lungs',2,['gym',30],{m:.04,c:'gymweek'}), N('adrenaline',1,4,'⚡','Adrenaline',1,['gymWeeks',8],{ab:1,cd:7,m:.5}),
    N('limber',2,1,'🧘','Limber',3,['yoga',3],{m:.02,c:'stretch'}), N('deepsleep',2,2,'😴','Deep Sleep',1,['yoga',10],{m:.05,c:'good'}), N('ironwill',2,3,'🛡️','Iron Will',1,['gym',40],{shield:1},'Hold up to 4 streak shields'), N('phoenix',2,4,'🐦','Phoenix',1,['yoga',30],{ab:1,cd:14,give:'shield'}),
    N('apex',3,5,'👑','Apex',1,['gym',100],{m:.1,c:'gym'})]},
  MONEY:{st:'LUCK',boss:null,br:[['Saver','🏦'],['Investor','📈'],['Earner','💸']],nodes:[
    N('frugal',0,1,'🪙','Frugal',3,['split',1],{m:.02,c:'budget'}), N('calm',0,2,'🧘','Calm Mind',1,['split',3],{legacy:1},'Overspent only costs 5%'), N('taxward',0,3,'🐉','Tax Ward',1,['tax',1000],{immune:'curse'},'The Wyrm’s Curse can’t touch you'), N('vaultkeeper',0,4,'🔐','Vault Keeper',2,['ef',2500],{x:30,c:'pay'}),
    N('compound',1,1,'📈','Compound',3,['roth',500],{m:.01,c:'any'}), N('fortune',1,2,'🍀','Fortune',1,['net',5000],{legacy:1},'Payday lasts 3 days'), N('jackpot',1,3,'🎰','Jackpot',1,['net',15000],{legacy:1},'Chest loot rolls one rarity higher'), N('dividend',1,4,'💹','Dividend',1,['net',30000],{ab:1,cd:30,x:200}),
    N('hustler',2,1,'💸','Hustler',3,['landed',1],{x:10,c:'pay'}), N('lucky',2,2,'🎁','Lucky Break',1,['landed',3],{legacy:1},'Chests drop 2 items'), N('closer',2,3,'🤝','Closer',2,['income',10000],{m:.05,c:'money'}), N('windfall',2,4,'🌧️','Windfall',1,['income',25000],{ab:1,cd:7,m:.5}),
    N('freedom',3,5,'🗽','Free',1,['net',100000],{m:.1,c:'any'})]},
  MODEL:{st:'CHA',boss:null,br:[['Presence','📸'],['Booker','🎭'],['Network','🌐']],nodes:[
    N('camera',0,1,'📷','Camera Ready',3,['setDays',1],{m:.03,c:'job'}), N('headliner',0,2,'🌟','Headliner',1,['setDays',10],{legacy:1},'On Set gives +20% instead of +10%'), N('runway',0,3,'🚶','Runway',2,['setDays',25],{x:40,c:'job'}), N('spotlight',0,4,'💡','Spotlight',1,['setDays',40],{ab:1,cd:7,m:.5}),
    N('silver',1,1,'🗣️','Silver Tongue',1,['castings',3],{legacy:1},'+40 XP on casting days'), N('callback',1,2,'🔁','Callback',3,['castings',10],{m:.03,c:'cast'}), N('roadwarrior',1,3,'🧳','Road Warrior',2,['castings',25],{m:.05,c:'road'}), N('bookedsolid',1,4,'📒','Booked Solid',1,['mIncome',20000],{x:100,c:'job'}),
    N('reachout',2,1,'📨','Reach Out',3,['outreach',5],{x:10,c:'outreach'}), N('portfolio',2,2,'🗂️','Portfolio',2,['pitches',3],{x:20,c:'outreach'}), N('buzz',2,3,'📣','Buzz',2,['igF',5000],{m:.03,c:'post'}), N('bigname',2,4,'🏛️','Big Name',1,['mIncome',50000],{ab:1,cd:14,x:150}),
    N('theface',3,5,'👑','The Face',1,['setDays',100],{m:.1,c:'road'})]},
  DATUM:{st:'DEX',boss:'datum',br:[['Craft','⚒️'],['Merchant','💎'],['Designer','✏️']],nodes:[
    N('steady',0,1,'🖐️','Steady Hands',1,['benchH',10],{legacy:1},'+10% XP on Datum days'), N('cobweb',0,2,'🕸️','Cobweb-proof',1,['benchSess',10],{legacy:1},'Cobwebs can’t touch you'), N('flow',0,3,'⏳','Flow State',2,['benchLong',180],{x:25,c:'longbench'}), N('mwhands',0,4,'💠','Master Hands',1,['done',5],{legacy:1},'+15% Masterwork chance'),
    N('firstsale',1,1,'💵','First Sale',3,['sold',1],{x:15,c:'order'}), N('golemslayer',1,2,'🌋','Golem Slayer',2,['sold',3],{boss:.15},'Hits on the Molten Golem land 15% harder per rank'), N('shopkeep',1,3,'🏪','Shopkeeper',2,['revenue',2500],{m:.05,c:'datum'}), N('rushorder',1,4,'🔥','Rush Order',1,['revenue',10000],{ab:1,cd:14,bomb:'datum'}),
    N('sketchbook',2,1,'📐','Sketchbook',3,['sketches',3],{m:.02,c:'datum'}), N('moodboard',2,2,'📌','Moodboard',1,['pins',20],{x:10,c:'datum'}), N('cadwiz',2,3,'🖥️','CAD Wizard',2,['pieces',10],{m:.03,c:'datum'}), N('shotlist',2,4,'📸','Shot List',1,['shot',10],{x:30,c:'benchphoto'}),
    N('jeweler',3,5,'👑','Jeweler',1,['revenue',25000],{m:.1,c:'datum'})]},
  CONTENT:{st:'INT',boss:'content',br:[['Creator','📱'],['Artist','🎨'],['Musician','🎸']],nodes:[
    N('poster',0,1,'📱','Poster',3,['posts',3],{m:.02,c:'post'}), N('ideamachine',0,2,'💡','Idea Machine',2,['ideasShot',5],{x:10,c:'post'}), N('algohacker',0,3,'👁️','Algorithm Hacker',2,['weeks2',4],{boss:.15},'Hits on The Algorithm land 15% harder per rank'), N('goviral',0,4,'🚀','Go Viral',1,['posts',60],{ab:1,cd:14,bomb:'content'}),
    N('dailysketch',1,1,'✏️','Daily Sketch',3,['art',3],{m:.02,c:'art'}), N('processshots',1,2,'🖼️','Process Shots',1,['process',5],{x:10,c:'art'}), N('gallery',1,3,'🏛️','Gallery',2,['art',40],{m:.04,c:'art'}), N('musemode',1,4,'🎨','Muse Mode',1,['artWeeks',12],{ab:1,cd:7,m:.5}),
    N('calluses',2,1,'🎸','Calluses',3,['gSess',5],{m:.02,c:'guitar'}), N('repertoire',2,2,'🎶','Repertoire',2,['canPlay',3],{x:10,c:'guitar'}), N('riffvault',2,3,'🎼','Riff Vault',1,['riffs',10],{m:.05,c:'guitar'}), N('encore',2,4,'🎤','Encore',1,['gH',30],{ab:1,cd:7,x:100}),
    N('creator',3,5,'👑','Creator',1,['posts',200],{m:.1,c:'make'})]},
  SOCIAL:{st:'CHA',boss:'social',br:[['Host','🎉'],['Friend','🫂'],['Explorer','🧭']],nodes:[
    N('makeplans',0,1,'🗓️','Make Plans',3,['hang',3],{m:.02,c:'hang'}), N('magnetic',0,2,'🌙','Magnetic',1,['hang',10],{legacy:1},'Afterglow lasts 3 days'), N('lifeparty',0,3,'🎉','Life of the Party',2,['hang',25],{x:20,c:'hang'}), N('hermitslayer',0,4,'🕳️','Hermit Slayer',2,['hang',40],{boss:.15},'Hits on the Hermit King land 15% harder per rank'),
    N('loyal',1,1,'🫂','Loyal',3,['people',3],{m:.03,c:'party'}), N('neveralone',1,2,'🛡️','Never Alone',1,['people',5],{immune:'hermit'},'Hermit can’t touch you'), N('callhome',1,3,'📞','Call Home',2,['hang',15],{x:15,c:'parents'}), N('rally',1,4,'📣','Rally',1,['people',10],{ab:1,cd:14,m:.5}),
    N('foodie',2,1,'🍜','Foodie',3,['nights',3],{x:10,c:'hang'}), N('nightowl',2,2,'🌃','Night Owl',1,['nights',10],{m:.05,c:'hang'}), N('explorer',2,3,'🧭','Explorer',2,['nights',20],{m:.03,c:'road'}), N('crewnight',2,4,'🎡','Crew Night',1,['hang',60],{ab:1,cd:14,x:120}),
    N('connector',3,5,'👑','Connector',1,['hang',100],{m:.1,c:'hang'})]},
  MIND:{st:'WIS',boss:'mind',br:[['Scholar','📚'],['Focus','🎯'],['Calm','🦉']],nodes:[
    N('quick',0,1,'📖','Quick Study',1,['learn',5],{legacy:1},'+25 XP for every weekly review'), N('bookworm',0,2,'📚','Bookworm',3,['learn',15],{m:.02,c:'learn'}), N('polymath',0,3,'🧠','Polymath',1,['learn',40],{legacy:1},'+5% XP every day'), N('eureka',0,4,'💡','Eureka',1,['lrProofs',1],{ab:1,cd:7,m:.5}),
    N('earlybird',1,1,'🌅','Early Bird',3,['early',5],{m:.02,c:'early'}), N('strategist',1,2,'♟️','Strategist',1,['perfect',5],{legacy:1},'+10% XP when all Top 3 are done'), N('deepwork',1,3,'🎯','Deep Work',2,['pWeeks',2],{x:20,c:'top3'}), N('fogcutter',1,4,'🌫️','Fog Cutter',2,['active',60],{boss:.15},'Hits on The Fog land 15% harder per rank'),
    N('sage',2,1,'🦉','Sage',1,['journal',10],{legacy:1},'+5% XP on check-in days'), N('sight',2,2,'👁️','Second Sight',1,['resets',4],{legacy:1},'Your weekly review shows a hidden pattern'), N('innervoice',2,3,'✍️','Inner Voice',2,['journal',30],{x:10,c:'journal'}), N('clarity',2,4,'🕯️','Clarity',1,['resets',12],{ab:1,cd:14,give:'shield'}),
    N('enlightened',3,5,'👑','Enlightened',1,['learn',150],{m:.1,c:'learn'})]}};
// b329: the real skill tree — START → three roots → two minors each → a notable → two more minors → a hexagon keystone, with dashed
// cross-links between neighbouring branches so a path can hop over. The old talents keep their ids and ranks (root, first minor, notable,
// keystone); the new minors fill the gaps. Any one learned parent opens a node. The capstone floats above as the 5-year crown.
const TT_MORE={
  BODY:[N('musclemem',0,2,'💪','Muscle Memory',2,['gym',10],{x:10,c:'gym'}), N('heavychains',0,4,'⛓️','Heavy Chains',1,['prs',10],{x:25,c:'pr'}), N('spotter',0,4,'🤜','Spotter',2,['gym',50],{m:.03,c:'gym'}),
    N('longstride',1,2,'👟','Long Stride',2,['active',20],{m:.02,c:'move'}), N('pacer',1,4,'⏱️','Pacer',2,['gymWeeks',6],{x:15,c:'gymweek'}), N('marathon',1,4,'🏃','Marathon',1,['active',60],{m:.03,c:'move'}),
    N('boxbreath',2,2,'🫧','Box Breath',2,['yoga',6],{x:10,c:'stretch'}), N('mobility',2,4,'🤸','Mobility',2,['yoga',20],{m:.02,c:'stretch'}), N('restday',2,4,'🛌','Rest Day',1,['yoga',25],{x:15,c:'good'})],
  MONEY:[N('envelope',0,2,'✉️','Envelopes',2,['split',2],{x:10,c:'budget'}), N('rainyday',0,4,'☂️','Rainy Day',2,['ef',1000],{m:.02,c:'budget'}), N('nospend',0,4,'🚫','No-Spend',1,['split',8],{x:15,c:'budget'}),
    N('autopilot',1,2,'🤖','Autopilot',2,['roth',1500],{x:10,c:'pay'}), N('bluechip',1,4,'🏛️','Blue Chip',2,['roth',3500],{m:.01,c:'any'}), N('snowball',1,4,'⛄','Snowball',1,['net',20000],{x:25,c:'pay'}),
    N('invoice',2,2,'🧾','Invoice',2,['landed',2],{x:10,c:'pay'}), N('raise',2,4,'📊','Raise',2,['income',15000],{x:20,c:'pay'}), N('rainmaker',2,4,'🌦️','Rainmaker',1,['landed',10],{m:.03,c:'money'})],
  MODEL:[N('angles',0,2,'🎞️','Good Angles',2,['setDays',5],{x:10,c:'job'}), N('covershot',0,4,'📰','Cover Shot',1,['setDays',30],{x:30,c:'job'}), N('iconstat',0,4,'✨','Icon Status',2,['setDays',35],{m:.03,c:'job'}),
    N('fittings',1,2,'🧥','Fittings',2,['castings',5],{x:10,c:'cast'}), N('jetset',1,4,'✈️','Jet Set',1,['castings',30],{m:.03,c:'road'}), N('dayrate',1,4,'💼','Day Rate',2,['mIncome',10000],{x:25,c:'job'}),
    N('slidein',2,2,'💬','Slide In',2,['outreach',10],{x:10,c:'outreach'}), N('agencylove',2,4,'🤝','Agency Love',1,['pitches',8],{x:30,c:'outreach'}), N('verified',2,4,'☑️','Verified',1,['igF',10000],{m:.03,c:'post'})],
  DATUM:[N('waxcarver',0,2,'🕯️','Wax Carver',2,['benchSess',5],{x:10,c:'datum'}), N('mirror',0,4,'✨','Mirror Polish',2,['done',3],{m:.03,c:'datum'}), N('benchmara',0,4,'🪨','Bench Marathon',1,['benchH',50],{x:25,c:'longbench'}),
    N('repeatbuy',1,2,'🔁','Repeat Buyer',2,['sold',2],{x:15,c:'order'}), N('premium',1,4,'🏷️','Premium',2,['revenue',5000],{x:20,c:'order'}), N('waitlist',1,4,'📋','Waitlist',1,['sold',8],{m:.03,c:'datum'}),
    N('firstrender',2,2,'🧊','First Render',2,['pieces',3],{x:10,c:'datum'}), N('collectn',2,4,'🗃️','Collection',1,['pieces',15],{m:.03,c:'datum'}), N('lookbook',2,4,'📖','Lookbook',2,['shot',5],{x:20,c:'benchphoto'})],
  CONTENT:[N('hook',0,2,'🪝','Hook',2,['posts',10],{x:10,c:'post'}), N('batchday',0,4,'🎬','Batch Day',2,['ideasShot',15],{x:20,c:'post'}), N('commun',0,4,'💬','Community',1,['igF',3000],{m:.03,c:'post'}),
    N('linework',1,2,'🖊️','Linework',2,['art',8],{x:10,c:'art'}), N('digibrush',1,4,'🖌️','Digital Brush',2,['digi',15],{x:15,c:'art'}), N('artseries',1,4,'🗂️','Series',1,['artBest',5],{m:.03,c:'art'}),
    N('chords',2,2,'🎵','Chord Shapes',2,['gSess',12],{x:10,c:'guitar'}), N('cleantakes',2,4,'🎧','Clean Takes',2,['clean',3],{x:20,c:'guitar'}), N('longjam',2,4,'🥁','Long Jam',1,['gLong',60],{m:.03,c:'guitar'})],
  SOCIAL:[N('groupchat',0,2,'📱','Group Chat',2,['hang',6],{x:10,c:'hang'}), N('dinnerhost',0,4,'🍽️','Dinner Host',2,['hang',30],{x:20,c:'hang'}), N('afterparty',0,4,'🪩','Afterparty',1,['hang',35],{m:.03,c:'hang'}),
    N('heartcheck',1,2,'💌','Check In',2,['people',4],{x:10,c:'party'}), N('rideordie',1,4,'🚗','Ride or Die',2,['people',7],{m:.03,c:'party'}), N('dayone',1,4,'🤞','Day One',1,['hang',50],{x:25,c:'party'}),
    N('newspot',2,2,'📍','New Spot',2,['nights',6],{x:10,c:'hang'}), N('passport',2,4,'🛂','Passport',1,['nights',25],{m:.03,c:'road'}), N('localguide',2,4,'🗺️','Local Guide',2,['nights',30],{x:20,c:'hang'})],
  MIND:[N('margin',0,2,'🗒️','Margin Notes',2,['learnOut',5],{x:10,c:'learn'}), N('library',0,4,'🏛️','Library',2,['learn',60],{m:.02,c:'learn'}), N('teachback',0,4,'🧑‍🏫','Teach Back',1,['learnOut',20],{x:25,c:'learn'}),
    N('timebox',1,2,'⏲️','Timebox',2,['early',10],{x:10,c:'early'}), N('monkmode',1,4,'📵','Monk Mode',1,['perfect',20],{m:.04,c:'top3'}), N('lockedin',1,4,'🌊','Locked In',2,['streak',14],{x:15,c:'checkin'}),
    N('gratitude',2,2,'🙏','Gratitude',2,['journal',5],{x:10,c:'journal'}), N('stillwater',2,4,'🪷','Still Water',2,['journal',45],{m:.02,c:'checkin'}), N('mirrorwork',2,4,'🪞','Mirror Work',1,['resets',8],{x:30,c:'journal'})]};
const TT_COND={BODY:'move',MONEY:'money',MODEL:'road',DATUM:'datum',CONTENT:'make',SOCIAL:'hang',MIND:'learn'};   // the days a season relic boosts
for (const [a,T] of Object.entries(TTREES)){ for (const n of T.nodes) n.t=n.t===5?6:n.t===4?5:n.t; T.nodes.push(...(TT_MORE[a]||[]));
  const at=(b,t)=>T.nodes.filter(n=>n.b===b&&n.t===t), K=(n,k,p)=>n&&Object.assign(n,{k,p});
  for (const b of [0,1,2]){ const [rt]=at(b,1), [m1,m2]=at(b,2), [nt]=at(b,3), [m3,m4]=at(b,4), [ks]=at(b,5);
    K(rt,'root',[]); K(m1,'m1',[rt.id]); K(m2,'m2',[rt.id]); K(nt,'nt',[m1.id,m2.id]); K(m3,'m3',[nt.id]); K(m4,'m4',[nt.id]); K(ks,'ks',[m3.id,m4.id]); }
  const sl=(b,k)=>T.nodes.find(n=>n.b===b&&n.k===k);
  T.x=[[0,'m2',1,'m1'],[1,'m2',2,'m1'],[0,'m4',1,'m3'],[1,'m4',2,'m3']].map(([b1,k1,b2,k2])=>{ const u=sl(b1,k1), v=sl(b2,k2); u.p.push(v.id); v.p.push(u.id); return [u.id,v.id]; });
  for (const n of T.nodes) if (n.t===6) Object.assign(n,{k:'cap',p:[]}); }
/* b330: every tree is paced over five years from YOUR history. The first time the trees open with your data, the app measures each thing
   it tracks (gym days, bench hours, posts…) and how fast you've been doing it, then locks a pace: beat your own monthly rate by 25%, and never
   below 75% of a sensible "with effort" rate (so something you haven't started still gets real goals). Each node's goal = where you were +
   that pace × its month on the timeline: roots ~month 1, first minors by month 4–8 (year 1), notables ~month 18 (year 2), upper minors
   months 28–36 (year 3), keystones ~month 48 (year 4), the capstone at month 60 (year 5). Records (longest session, best streak) climb a
   ladder instead. The pace never moves once set, so goals don't shift under you; nodes you already own stay yours. */
const TP={gym:12,gymWeeks:3,prs:2,active:20,yoga:10,split:1,tax:400,ef:300,roth:500,net:1500,landed:1,income:4000,
  setDays:3,castings:4,mIncome:4000,outreach:8,pitches:2,tests:.7,tapes:1.5,igF:150,
  benchH:10,benchSess:8,done:.5,sold:.5,revenue:600,sketches:2,pins:10,pieces:1,shot:.6,
  posts:8,ideasShot:4,weeks2:2,art:6,process:2,artWeeks:2.5,digi:4,gSess:8,canPlay:.5,riffs:2,gH:4,clean:.3,
  hang:6,people:.5,nights:2,learn:15,learnOut:6,lrProofs:.5,lrDays:15,early:12,perfect:6,pWeeks:1,journal:12,resets:3};
const TP_MAX={benchLong:[90,120,150,180,240,300],gLong:[20,30,45,60,90,120],artBest:[2,3,4,5,6,8],streak:[7,14,21,30,60,100]};
// only things you log day by day have a rate worth reading; career totals (set days, money) use the effort pace from where you are now
const TP_LOG=new Set(['gym','gymWeeks','prs','active','yoga','benchH','benchSess','sketches','pins','posts','ideasShot','weeks2','art','process','artWeeks','digi','gSess','riffs','gH','hang','nights','learn','learnOut','lrDays','early','perfect','journal','resets','outreach','pitches']);
const TP_MO={root:1,m1:4,m2:8,nt:18,m3:28,m4:36,ks:48,cap:60}, TP_STEP={root:0,m1:1,m2:1,nt:2,m3:3,m4:3,ks:4,cap:5};
const tYear=n=>Math.max(1,Math.ceil((TP_MO[n.k]||12)/12));
function tPace(){ const T=TT_(); if (T.pace && T.pace.v===1) return T.pace;
  const M=tMet(), act=Object.keys(S.days||{}).filter(k=>{ try { return dayActive(k); } catch(e){ return false; } }).sort(), mo=Math.max(1.5, act.length?daysBetween(act[0],TODAY)/30.4:0), base={}, rate={};
  for (const [m,p] of Object.entries(TP)){ const v=+M[m]||0; base[m]=v; rate[m]=+Math.max(TP_LOG.has(m)?v/mo*1.25:0, p*.75).toFixed(2); }
  for (const m of Object.keys(TP_MAX)) base[m]=+M[m]||0;
  const P={v:1, at:TODAY, mo:+mo.toFixed(1), base, rate}; if (act.length) T.pace=P; return P; }   // locked only once your data is in
const tNice=x=>{ const a=Math.abs(x), st=a<20?1:a<100?5:a<1000?25:a<10000?250:a<100000?1000:5000; return Math.ceil(x/st)*st; };
function tGoal(n){ const m=n.g[0], P=tPace(), b=+P.base[m]||0;
  if (TP_MAX[m]){ const L=TP_MAX[m].filter(x=>x>b); while (L.length<6) L.push(Math.round((L[L.length-1]||Math.max(1,b))*1.5)); return L[TP_STEP[n.k]??0]; }
  if (P.rate[m]==null) return n.g[1];
  return Math.max(tNice(b+P.rate[m]*(TP_MO[n.k]||12)), (n.r>1&&b<0?0:Math.floor(b))+1); }
const tGoalBy=n=>addDays(tPace().at, Math.round((TP_MO[n.k]||12)*30.4));
const T_TIER=[0,0,1,3,5,8,12];   // points already in a tree before a tier opens (keystones 8, capstone 12)
const TT_KIND={root:'root',m1:'minor',m2:'minor',nt:'notable',m3:'minor',m4:'minor',ks:'keystone',cap:'capstone'};
const TNODE={}; for (const [a,T] of Object.entries(TTREES)) for (const n of T.nodes) TNODE[n.id]={...n, a};
function tDesc(n,r){ const f=n.fx, k=Math.max(1,r||1); if (n.d) return n.d; if (f.ab) return `Trigger: ${f.m?`${1+f.m}× XP for the rest of today`:f.x?`+${f.x} XP`:f.give==='shield'?'get a streak shield':f.bomb?`drop a bomb on ${ABOSS[f.bomb]?.name||'the boss'} (25 damage)`:''}. Every ${f.cd} days.`;
  if (f.m) return `+${Math.round(f.m*k*100)}% XP on ${TCN[f.c]||f.c}`; if (f.x) return `+${f.x*k} XP on ${TCN[f.c]||f.c}`; return ''; }
// state: a dated log of rank changes, so a node only counts from the day you took it (and a reset never reaches back)
function TT_(){ const R=R_(); if (!R.tree){ const P=perksLegacy(); R.tree={log:Object.keys(P).filter(id=>TNODE[id]).map(id=>({id, d:'0000-00-00', r:1, gift:1})), ab:{}, bombs:[], mig:TODAY}; if (Object.keys(R.pts||{}).length){ R.ptsOld=R.pts; R.pts={}; } }
  const T=R.tree; T.log ||= []; T.ab ||= {}; T.bombs ||= []; return T; }
function tRankOn(id,k){ let r=0; for (const e of TT_().log) if (e.id===id && e.d<=k) r=e.r; return r; }
const tRank=id=>tRankOn(id,'9999-99-99');
function perksOn(k){ return rpgC('pk:'+k,()=>{ const P={}; if (leanOn(k)) return P; for (const e of TT_().log) if (e.d<=k) P[e.id]=e.r; for (const id of Object.keys(P)) if (!P[id]) delete P[id]; return P; }); }
function tGift(id){ return TT_().log.some(e=>e.id===id&&e.gift); }
function tEarned(a){ try { const A=areaInfo(a); if (!A||!A.tot) return 0; return Math.min(40, Math.max(A.on?1:0, Math.round(A.on*40/A.tot))); } catch(e){ return 0; } }
function tCost(a){ let s=0; for (const n of TTREES[a].nodes){ const r=tRank(n.id), g=tGift(n.id)?1:0; s+=Math.max(0,r-g); } return s; }
function tInvested(a){ return TTREES[a].nodes.reduce((s,n)=>s+tRank(n.id),0); }
const tFree=a=>Math.max(0,tEarned(a)+tRelics(a).length-tCost(a));
/* b329: season branches. Each season, every area grows a branch from that quarter's goals (its KRs). A node fills in by itself when its
   KR hits target. Finish the whole branch and a relic grafts onto the tree for good: +1 point there and +5% XP on that area's days, counted
   only from the day it's granted. An unfinished branch melts when the season ends — XP already earned stays. */
const TT_TRK={learning:'MIND',hustle:'MIND',cad:'DATUM'};
const tTrackArea=t=>(AREAS.find(A=>A.track===t)||{}).k||TT_TRK[t]||null;
const T_SEA=[['Winter','❄️'],['Spring','🌸'],['Summer','☀️'],['Fall','🍂']];
const tSeaName=q=>{ const [y,n]=q.split('-Q'); const s=T_SEA[(+n||1)-1]; return [`${s[0]} ’${String(y).slice(2)}`, s[1]]; };
function tRelics(a){ return (TT_().relics||[]).filter(r=>!a||r.a===a); }
function tSeason(a,q=THIS_Q){ const krs=[]; for (const o of (S.quarters?.[q]?.objectives||[])) if (tTrackArea(o.track)===a) for (const k of (o.krs||[])) if ((k.text||'').trim()) krs.push(k);
  const nodes=krs.slice(0,6).map(k=>({k, pct:krPct(k), done:krPct(k)>=1})); return {q, nodes, done:nodes.length>0&&nodes.every(x=>x.done), relic:tRelics(a).find(r=>r.q===q)}; }
function tSeasonCheck(){ const T=TT_(), got=[]; T.relics ||= []; for (const A of AREAS){ const s=tSeason(A.k); if (!s.done||s.relic) continue;
    T.relics.push({q:THIS_Q, a:A.k, at:TODAY}); const [nm,ic]=tSeaName(THIS_Q); S.wins.push({id:uid(), d:TODAY, text:`${ic} ${nm} relic · ${A.n} season branch complete`}); got.push(`${ic} ${A.n} · ${nm} relic`); }
  if (got.length) setTimeout(()=>{ try { confetti(); } catch(e){} toast(`${got.join(' · ')} — +5% XP for good`); },300); }
function tState(id){ const n=TNODE[id], r=tRank(id), M=tMet(), inv=tInvested(n.a), gv=+M[n.g[0]]||0, goal=tGoal(n), deed=gv>=goal, tierOk=inv>=T_TIER[n.t],
    prev=(n.p||[]).map(id=>TNODE[id]), prevOk=!prev.length||prev.some(z=>tRank(z.id)>0), free=tFree(n.a);
  const can=r<n.r && deed && tierOk && prevOk && free>0, cls=r>=n.r?'max':r>0?'part':can?'open':tierOk&&prevOk?'deed':'lk';
  return {n, r, gv, goal, deed, tierOk, prev, prevOk, free, can, cls, need:T_TIER[n.t], inv}; }
function tLearn(id){ const S0=tState(id); if (!S0.can) return toast(!S0.deed?`Needs ${S0.goal.toLocaleString('en-US')} ${tUnit(S0.n.g[0])} first`:!S0.tierOk?`Put ${S0.need} points into ${AREAS.find(x=>x.k===S0.n.a).n} first`:!S0.prevOk?`Learn ${S0.prev.map(z=>z.n).join(' or ')} first`:'No points left here — earn more with feats');
  TT_().log.push({id, d:TODAY, r:S0.r+1}); commit(); try { sprPlay('hype'); } catch(e){} if (S0.n.t>=5||S0.r+1===S0.n.r) try { confetti(); } catch(e){}
  toast(`${S0.n.ic} ${S0.n.n}${S0.n.r>1?` ${S0.r+1}/${S0.n.r}`:''} learned`); if (view==='evolve'&&chTab==='skills'){ pgSel=id; render(); } else tOpen(id); }
function tRespec(){ const T=TT_(); let n=0; for (const id of Object.keys(TNODE)){ const r=tRank(id), g=tGift(id)?1:0; if (r>g){ T.log.push({id, d:TODAY, r:g}); n+=r-g; } } return n; }
// abilities
function tAbLast(id){ const L=TT_().ab[id]||[]; return L[L.length-1]||''; }
function tAbReady(id){ const n=TNODE[id], l=tAbLast(id); return tRank(id)>0 && (!l || addDays(l,n.fx.cd)<=TODAY); }
function tUse(id){ const n=TNODE[id]; if (!tAbReady(id)) return toast(tRank(id)?`Ready again ${nice(addDays(tAbLast(id),n.fx.cd))}`:'Learn it first'); (TT_().ab[id] ||= []).push(TODAY);
  if (n.fx.bomb) TT_().bombs.push({d:TODAY, k:n.fx.bomb}); commit(); try { confetti(); } catch(e){} toast(`${n.ic} ${n.n}! ${tDesc(n).replace(/^Trigger: /,'').replace(/\. Every.*$/,'')}`); if (view==='evolve'&&chTab==='skills'){ pgSel=id; render(); } else tOpen(id); }
const tAbOn=(id,k)=>(TT_().ab[id]||[]).includes(k);
const treeShields=()=>{ let n=0; for (const [id,L] of Object.entries(TT_().ab)) if (TNODE[id]?.fx.give==='shield') n+=L.length; return n; };
const shieldCap=()=>3+(perksOn(TODAY).ironwill?1:0);
// XP effects for one day: multipliers (rpgFx) and flat XP (rpgAdj)
function tFxDay(k){ const P=perksOn(k), out=[]; for (const [id,r] of Object.entries(P)){ const n=TNODE[id]; if (!n||n.fx.legacy) continue; const f=n.fx;
    if (f.ab){ if (f.m && tAbOn(id,k)) out.push({id:'t_'+id, ic:n.ic, n:n.n, b:1, m:f.m, t:'Ability'}); continue; }
    if (f.m && TCOND[f.c]?.(k)) out.push({id:'t_'+id, ic:n.ic, n:n.n, b:1, m:f.m*r, t:tDesc(n,r)}); }
  for (const R of (TT_().relics||[])) if (R.at<=k && TCOND[TT_COND[R.a]]?.(k)){ const [nm,ic]=tSeaName(R.q); out.push({id:`t_relic_${R.q}_${R.a}`, ic, n:`${nm} relic`, b:1, m:.05, t:`+5% XP on ${TCN[TT_COND[R.a]]}`}); }
  return out; }
function tFlatDay(k){ const P=perksOn(k); let x=0; for (const [id,r] of Object.entries(P)){ const n=TNODE[id]; if (!n||n.fx.legacy||!n.fx.x) continue; if (n.fx.ab){ if (tAbOn(id,k)) x+=n.fx.x; } else if (TCOND[n.fx.c]?.(k)) x+=n.fx.x*r; } return x; }
function tBossMult(boss,k){ let m=1; for (const [id,r] of Object.entries(perksOn(k))){ const n=TNODE[id]; if (n&&n.fx.boss&&TTREES[n.a].boss===boss) m+=n.fx.boss*r; } return m; }
// the stats now come from real life + the points you put into each area
const T_STAT={STR:['BODY'],CHA:['MODEL','SOCIAL'],DEX:['DATUM'],INT:['CONTENT'],WIS:['MIND'],LUCK:['MONEY']};
const tStatPts=st=>(T_STAT[st]||[]).reduce((s,a)=>s+tInvested(a),0);
// ---- views
let tSel=null, tAreaTab='tree';
function tSpec(a){ const T=TTREES[a], by=[0,0,0]; for (const n of T.nodes) if (n.b<3) by[n.b]+=tRank(n.id); const mx=Math.max(...by); return mx?T.br[by.indexOf(mx)]:null; }
/* b327: five ways to see a talent tree — each its own layout, font and frame. Pick on the Skills tab; it remembers.
   arcade   — neon columns, pixel frames (Press Start / VT323)
   jrpg     — a 16-bit RPG menu window: blue gradient, white rounded double border, ▶ cursor (Pixelify Sans / DotGothic16)
   stars    — a constellation you climb from the bottom up to the capstone star (Cinzel)
   dungeon  — a living tree growing out of the ground, gems on bark branches, gilded frame (Jacquard 12)
   gameboy  — a 4-shade green tech tree you scroll left → right (Silkscreen / Press Start) */
// b328: one shape for every area, grown like a real tree — roots and a trunk at the bottom, one fork into three limbs (the
// specializations) that spread wider as they climb, twigs sprouting off them, and the capstone floating above the canopy as its crown.
// Limbs never come back together. Side limbs sit lower than the middle one so labels never collide. The look comes from the area's page.
const TT_TH={MONEY:'money',BODY:'body',MODEL:'holo',DATUM:'chrome',CONTENT:'vf',SOCIAL:'street',MIND:'ink'};
// b329b: one line-icon set for the trees (game trees use one icon style, not mixed pictures)
const TI={dumbbell:'<path d="M6 7v10M3 9v6M18 7v10M21 9v6M6 12h12"/>',flame:'<path d="M12 3c1 4 6 6 6 11a6 6 0 0 1-12 0c0-3 2-4 2-7 2 1 3 3 3 5 1-2 1-6 1-9z"/>',heart:'<path d="M12 20s-8-5-8-11a4.5 4.5 0 0 1 8-2.8A4.5 4.5 0 0 1 20 9c0 6-8 11-8 11z"/>',
  moon:'<path d="M20 14A8 8 0 1 1 10 4a6 6 0 0 0 10 10z"/>',walk:'<circle cx="13" cy="4" r="2"/><path d="M10 21l2-6 3 3v4M8 12l3-4 4 2 2 3M11 8l-1 5"/>',shield:'<path d="M12 3l8 3v6c0 4.5-3.4 8-8 9-4.6-1-8-4.5-8-9V6z"/>',bolt:'<path d="M13 2L4 14h7l-1 8 9-12h-7z"/>',
  crown:'<path d="M3 18h18L19 7l-4 4-3-6-3 6-4-4z"/>',star:'<path d="M12 3l2.7 5.6 6.1.9-4.4 4.3 1 6.1L12 17l-5.4 2.9 1-6.1L3.2 9.5l6.1-.9z"/>',coin:'<circle cx="12" cy="12" r="8"/><path d="M14.5 9.5c-.5-1-1.5-1.5-2.5-1.5-1.5 0-2.5.8-2.5 2s1 1.6 2.5 2 2.5.8 2.5 2-1 2-2.5 2c-1 0-2-.5-2.5-1.5M12 6.5v11"/>',
  chart:'<path d="M3 20h18M5 16l5-5 4 3 6-7"/><path d="M15 7h5v5"/>',gem:'<path d="M6 4h12l3 5-9 11L3 9z"/><path d="M3 9h18M9 4l3 16M15 4l-3 16"/>',pencil:'<path d="M4 20l1-5L16 4l4 4L9 19z"/><path d="M14 6l4 4"/>',
  music:'<path d="M9 18V5l11-2v13"/><circle cx="6" cy="18" r="3"/><circle cx="17" cy="16" r="3"/>',camera:'<rect x="3" y="7" width="18" height="13"/><circle cx="12" cy="13.5" r="3.5"/><path d="M8 7l2-3h4l2 3"/>',mail:'<rect x="3" y="5" width="18" height="14"/><path d="M3 7l9 6 9-6"/>',
  chat:'<path d="M4 5h16v11H9l-5 4z"/><path d="M8 10h8"/>',mega:'<path d="M3 10v4h4l7 5V5L7 10z"/><path d="M17 9a4 4 0 0 1 0 6"/>',book:'<path d="M5 3h12v18H7a2 2 0 0 1-2-2z"/><path d="M9 7h5M9 11h5"/>',bulb:'<path d="M9 18h6M10 21h4M12 3a6 6 0 0 0-4 10.5c.7.7 1 1.5 1 2.5h6c0-1 .3-1.8 1-2.5A6 6 0 0 0 12 3z"/>',
  building:'<path d="M3 21h18M5 21V9l7-5 7 5v12M9 21v-6h6v6"/>',case:'<rect x="3" y="7" width="18" height="13"/><path d="M9 7V4h6v3M3 12h18"/>',folder:'<path d="M3 6h6l2 2h10v11H3z"/>',gift:'<rect x="3" y="9" width="18" height="12"/><path d="M3 13h18M12 9v12M12 9C10 5 6 5 7 8M12 9c2-4 6-4 5-1"/>',
  map:'<path d="M3 6l6-2 6 2 6-2v14l-6 2-6-2-6 2z"/><path d="M9 4v14M15 6v14"/>',loop:'<path d="M4 12a8 8 0 0 1 14-5l2 2M20 12a8 8 0 0 1-14 5l-2-2"/><path d="M20 4v5h-5M4 20v-5h5"/>',lock:'<rect x="5" y="11" width="14" height="10"/><path d="M8 11V7a4 4 0 0 1 8 0v4"/>',
  eye:'<path d="M2 12s4-7 10-7 10 7 10 7-4 7-10 7S2 12 2 12z"/><circle cx="12" cy="12" r="3"/>',clock:'<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',leaf:'<path d="M5 19C5 9 11 4 20 4c0 9-5 15-15 15z"/><path d="M5 19l8-8"/>',
  brush:'<path d="M18 3l3 3-9 9-3-3z"/><path d="M9 12c-3 0-5 2-5 5 0 2-1 3-2 3 4 1 8 0 8-4"/>',people:'<circle cx="9" cy="8" r="3"/><path d="M3 20c0-3 3-5 6-5s6 2 6 5"/><circle cx="17" cy="9" r="2.5"/><path d="M16 14c3 0 5 2 5 5"/>',
  plane:'<path d="M3 11l18-8-8 18-2-8z"/><path d="M11 13L21 3"/>',hammer:'<path d="M14 4l6 6-3 3-6-6z"/><path d="M12 9L4 17l3 3 8-8"/>',target:'<circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="5"/><circle cx="12" cy="12" r="1"/>',
  sun:'<circle cx="12" cy="12" r="4"/><path d="M12 2v3M12 19v3M2 12h3M19 12h3M5 5l2 2M17 17l2 2M5 19l2-2M17 7l2-2"/>',key:'<circle cx="8" cy="15" r="4"/><path d="M11 12l9-9M17 6l3 3M15 8l2 2"/>',wind:'<path d="M3 8h11a3 3 0 1 0-3-3M3 12h16a3 3 0 1 1-3 3M3 16h8"/>'};
const TI_C={any:'star',gym:'dumbbell',stretch:'moon',move:'walk',pr:'star',gymweek:'flame',good:'heart',checkin:'heart',early:'sun',journal:'pencil',top3:'target',learn:'book',datum:'gem',order:'coin',longbench:'clock',benchphoto:'camera',
  cast:'case',job:'camera',road:'plane',outreach:'mail',post:'mega',art:'brush',guitar:'music',make:'bulb',hang:'people',party:'heart',parents:'chat',pay:'coin',money:'chart',budget:'shield'};
const TI_ID={grip:'dumbbell',warmup:'flame',limber:'moon',prhunter:'star',ironlungs:'wind',ironwill:'shield',titan:'hammer',adrenaline:'bolt',phoenix:'sun',apex:'crown',
  frugal:'shield',compound:'chart',hustler:'coin',taxward:'key',jackpot:'gift',closer:'case',vaultkeeper:'lock',dividend:'chart',windfall:'bolt',freedom:'crown',
  camera:'camera',silver:'chat',reachout:'mail',runway:'walk',roadwarrior:'plane',buzz:'mega',spotlight:'bulb',bookedsolid:'book',bigname:'star',theface:'crown',
  steady:'hammer',firstsale:'coin',sketchbook:'pencil',flow:'clock',shopkeep:'building',cadwiz:'gem',mwhands:'star',rushorder:'flame',shotlist:'camera',jeweler:'crown',
  poster:'mega',dailysketch:'brush',calluses:'music',algohacker:'eye',gallery:'building',riffvault:'folder',goviral:'bolt',musemode:'bulb',encore:'star',creator:'crown',
  makeplans:'people',loyal:'heart',foodie:'leaf',lifeparty:'star',callhome:'chat',explorer:'map',hermitslayer:'shield',rally:'mega',crewnight:'moon',connector:'crown',
  quick:'book',earlybird:'sun',sage:'leaf',polymath:'bulb',deepwork:'target',innervoice:'pencil',eureka:'bolt',fogcutter:'wind',clarity:'eye',enlightened:'crown',
  ironbody:'dumbbell',secondwind:'wind',deepsleep:'moon',calm:'leaf',fortune:'leaf',lucky:'gift',headliner:'star',callback:'loop',portfolio:'folder',cobweb:'shield',golemslayer:'flame',moodboard:'folder',
  ideamachine:'bulb',processshots:'camera',repertoire:'music',magnetic:'moon',neveralone:'shield',nightowl:'moon',strategist:'target',sight:'eye'};
const TI_A={BODY:'dumbbell',MONEY:'coin',MODEL:'camera',DATUM:'gem',CONTENT:'mega',SOCIAL:'people',MIND:'book'};
const tIco=k=>`<svg class="ti" viewBox="0 0 24 24" aria-hidden="true">${TI[k]||TI.star}</svg>`;
const tIcoOf=n=>tIco(TI_ID[n.id]||TI_C[n.fx.c]||TI_A[n.a]);
// b329 layout: bottom-up like the games — START at the root, each branch fans out and closes twice, middle branch a step higher
const TT_POS={root:[[17,622],[50,604],[83,622]], m1:[[8,520],[41,502],[73,520]], m2:[[27,520],[59,502],[92,520]], nt:[[17,410],[50,392],[83,410]],
  m3:[[8,306],[41,288],[73,306]], m4:[[27,306],[59,288],[92,306]], ks:[[17,186],[50,166],[83,186]]};
const TT_H=800, TT_START={x:50,y:722}, TT_CAP={x:50,y:52};
const ttXY=n=>n.k==='cap'?TT_CAP:{x:TT_POS[n.k][n.b][0], y:TT_POS[n.k][n.b][1]};
let pgSel=null;
/* b355: the skill tree as a pixel grid board (FFX Sphere Grid / Path of Exile) — the area's own carved-stone board, forged frames by node kind
   (socket · notable · keystone · crown capstone), stepped paths that light gold as you learn, name plates, and a details panel under the board
   instead of a pop-up. Bottom-up: your area's emblem (its gear) at the root, the crown at the top. */
const PG_FR={root:'tf_notable',nt:'tf_notable',m1:'tf_minor',m2:'tf_minor',m3:'tf_minor',m4:'tf_minor',ks:'tf_key',cap:'tf_cap'};
const PG_SZ={tf_minor:42,tf_notable:54,tf_key:66,tf_cap:82};
function pgIc(ic){ try { const k=String(ic).replace(/\uFE0F/g,''); return PXE[k]?`<img class="pxe" src="${PXE[k]}" alt="${ic}" draggable="false">`:ic; } catch(e){ return ic; } }
function pgSrc(k){ return (PXW[k]||{}).src||''; }
function tTree(a){ const T=TTREES[a], A=AREAS.find(x=>x.k===a), free=tFree(a), W=342;
  const st=Object.fromEntries(T.nodes.map(n=>[n.id,tState(n.id)])), own=id=>st[id].r>0, reach=id=>own(id)||st[id].cls==='open';
  const X=p=>p.x/100*W, path=(p,q)=>{ const ym=Math.round((p.y+q.y)/2); return `M${X(p)} ${p.y} V${ym} H${X(q)} V${q.y}`; };
  const L=[]; const ln=(p,q,c)=>{ const d=path(p,q); L.push(`<path class="pg-o" d="${d}"/><path class="pg-l ${c}" d="${d}"/>`); };
  for (const n of T.nodes){ if (n.k==='cap') continue; if (n.k==='root') ln(TT_START,ttXY(n),own(n.id)?'lit':'half');
    for (const pid of n.p){ const q=TNODE[pid]; if (q.b===n.b && q.t<n.t) ln(ttXY(q),ttXY(n),own(pid)&&own(n.id)?'lit':own(pid)&&reach(n.id)?'half':''); } }
  for (const [u,v] of T.x){ const p=ttXY(TNODE[u]), q=ttXY(TNODE[v]); L.push(`<path class="pg-o" d="M${X(p)} ${p.y} H${X(q)}"/><path class="pg-l x ${own(u)&&own(v)?'lit':''}" d="M${X(p)} ${p.y} H${X(q)}"/>`); }
  const ks=T.nodes.filter(n=>n.k==='ks'); for (const n of ks){ const p=ttXY(n); L.push(`<path class="pg-o" d="${path(p,TT_CAP)}"/><path class="pg-l ${own(n.id)&&T.nodes.some(c=>c.k==='cap'&&own(c.id))?'lit':''}" d="${path(p,TT_CAP)}"/>`); }
  const sel=TNODE[pgSel]&&TNODE[pgSel].a===a?pgSel:(T.nodes.find(n=>st[n.id].cls==='open')||T.nodes.find(n=>n.k==='root'&&st[n.id].cls!=='max')||T.nodes[0]).id;
  const plate=n=>['root','nt','ks','cap'].includes(n.k);
  const node=n=>{ const s0=st[n.id], p=ttXY(n), f=PG_FR[n.k], z=PG_SZ[f], cls=s0.cls;
    return `<button class="pg-n k-${n.k} s-${cls} ${n.id===sel?'sel':''}" style="left:${p.x}%;top:${p.y}px;--z:${z}px" onclick="pgSel='${n.id}';render()" aria-label="${esc(n.n)}, ${TT_KIND[n.k]}, ${s0.r} of ${n.r}${cls==='open'?', ready to learn':''}">
      <img class="pg-f" src="${pgSrc(f)}" alt=""><span class="pg-ic">${pgIc(n.ic)}</span>${n.r>1?`<i class="pg-pips">${Array.from({length:n.r},(_,i)=>`<u class="${i<s0.r?'on':''}"></u>`).join('')}</i>`:''}</button>
      ${plate(n)?`<span class="pg-pl k-${n.k} ${s0.r?'on':''}" style="left:${p.x}%;top:${p.y+z/2+(n.r>1?12:6)}px">${esc(n.n.toUpperCase())}</span>`:''}`; };
  const R=tRelics(a), rel=R.map((r,i)=>{ const [nm,ic]=tSeaName(r.q), x=50+(i%2?1:-1)*(18+Math.floor(i/2)*10); return `<button class="pg-rel" style="left:${x}%;top:${TT_START.y+6}px" onclick="toast('${ic} ${nm} relic · +5% XP on ${TCN[TT_COND[a]]} since ${nice(r.at)} · +1 point')" aria-label="${nm} relic">${ic}</button>`; }).join('');
  const yrs=[[118,'YR 5'],[250,'YR 4'],[350,'YR 3'],[460,'YR 2'],[565,'YR 1']];
  return `<div class="pg td1" style="--c:${A.c};--pl:url(${pgSrc('tf_plate')})">
    <div class="pg-hd"><div class="pg-ttl"><b>${esc(A.n.toUpperCase())}</b><span>SKILL TREE · LV ${areaInfo(a).lvl}</span></div><div class="pg-pts ${free?'on':''}"><b class="num">${free}</b><small>POINT${free===1?'':'S'}</small></div></div>
    <div class="pg-bd" style="height:${TT_H}px;--bg:url(${pgSrc('tbg_'+a.toLowerCase())})"><i class="pg-grid"></i>
      <svg class="pg-svg" viewBox="0 0 ${W} ${TT_H}" preserveAspectRatio="none" aria-hidden="true">${L.join('')}</svg>
      ${T.nodes.map(node).join('')}
      <button class="pg-st" style="left:${TT_START.x}%;top:${TT_START.y}px" onclick="toast('${free?`${free} ${esc(A.n)} point${free===1?'':'s'} to spend`:`Earn ${esc(A.n)} points with its feats`}')" aria-label="${esc(A.n)} start"><img class="pg-f" src="${pgSrc('tf_start')}" alt="">${gIcon({a,s:'tool',r:Math.max(0,gMaxR(a))},'pg-em')}</button>${rel}
    </div>
    ${tDetail(sel)}
    ${tSeaHtml(a)}
    <div class="tt-foot">${tEarned(a)} earned from ${esc(A.n)} feats${R.length?` · ${R.length} from relics`:''} · ${tCost(a)} spent${T.nodes.some(n=>tGift(n.id))?' · old perks kept free':''}</div></div>`; }
function tDetail(id){ const s0=tState(id), n=s0.n, A=AREAS.find(x=>x.k===n.a), T=TTREES[n.a], br=n.k==='cap'?['Capstone','👑']:T.br[n.b];
  const need=s0.r>=n.r?'':!s0.deed?`${Math.min(s0.gv,s0.goal).toLocaleString('en-US')} / ${s0.goal.toLocaleString('en-US')} ${esc(tUnit(n.g[0]))}`:!s0.tierOk?`${s0.need} points in ${esc(A.n)} first · you have ${s0.inv}`:!s0.prevOk?`learn ${s0.prev.map(z=>esc(z.n)).join(' or ')} first`:!s0.free?`a ${esc(A.n)} point · earn one with its feats`:'';
  const ab=n.fx.ab&&s0.r?(tAbReady(id)?`<button class="pg-go y" onclick="tUse('${id}')">⚡ ACTIVATE</button>`:`<button class="pg-go" disabled>RECHARGING · ${esc(nice(addDays(tAbLast(id),n.fx.cd)))}</button>`):'';
  const S0=n.k==='cap'?gearSet(n.a):null;
  return `<div class="pg-dt ${pxc('ui_dialog')}"><div class="pg-dh"><span class="pg-dic s-${s0.cls}"><img class="pg-f" src="${pgSrc(PG_FR[n.k])}" alt=""><span class="pg-ic">${pgIc(n.ic)}</span></span>
      <div><b>${esc(n.n.toUpperCase())}</b><span>${esc(String(br[0]).toUpperCase())} · ${String(TT_KIND[n.k]).toUpperCase()} · YEAR ${tYear(n)}${n.r>1?` · ${s0.r}/${n.r}`:''}</span></div></div>
    <p class="pg-eff">${esc(tDesc(n,Math.max(1,s0.r)))}${n.r>1&&s0.r>0&&s0.r<n.r?`<small>Next rank: ${esc(tDesc(n,s0.r+1))}</small>`:''}</p>
    ${S0?`<div class="pg-leg">${gIcon({a:n.a,s:'tool',r:3},'gr-i')}<span><b>★ LEGENDARY RECIPE</b><small>${esc(S0.set)} gear · ${esc(S0.leg.n)}: ${esc(S0.leg.t)}</small></span></div>`:''}
    ${need?`<div class="pg-need"><small>NEEDS</small><span>${need}</span>${!s0.deed?`<i><u style="width:${Math.max(0,Math.min(100,s0.gv/s0.goal*100))}%"></u></i><em>Year ${tYear(n)} goal · on pace by ${esc(tMonth(tGoalBy(n)))}</em>`:''}</div>`:''}
    ${ab||(s0.r>=n.r?`<button class="pg-go done" disabled>✓ MASTERED</button>`:`<button class="pg-go ${s0.can?'y':''}" ${s0.can?`onclick="tLearn('${id}')"`:'disabled'}>${s0.can?'LEARN · 1 POINT':'LOCKED'}</button>`)}
    ${tGift(id)?'<div class="pg-gift">Kept from your old perks — free</div>':''}</div>`; }
function tSeaHtml(a){ const s=tSeason(a), A=AREAS.find(x=>x.k===a), [nm,ic]=tSeaName(s.q), left=Math.max(0,daysBetween(TODAY,qRange(s.q)[1])), dn=s.nodes.filter(x=>x.done).length;
  const row=s.nodes.map((x,i)=>`<button class="tt-sn ${x.done?'on':''}" onclick="tSeaKR('${a}',${i})"><i>${x.done?'✓':Math.round(x.pct*100)+'%'}</i><small>${esc((x.k.text||'').slice(0,34))}</small></button>`).join('');
  return `<div class="tt-sea"><div class="tt-sea-h"><b>${ic} ${esc(nm)} branch</b><small>${s.nodes.length?`${dn}/${s.nodes.length} · `:''}${left} day${left===1?'':'s'} left</small></div>
    ${s.nodes.length?`<div class="tt-sea-row">${row}<span class="tt-sn rl ${s.relic?'on':''}"><i>${ic}</i><small>${s.relic?'Relic won':'Relic'}</small></span></div>
    <div class="tt-sea-f">${s.relic?`Grafted ${nice(s.relic.at)}: +1 point and +5% XP on ${TCN[TT_COND[a]]}, for good.`:`Hit every goal → relic: +1 point and +5% XP on ${TCN[TT_COND[a]]} for good. Unfinished nodes melt when the season ends.`}</div>`
    :`<button class="btn ghost sm" style="width:100%;justify-content:center" onclick="go('quarter')">Set a ${esc(A.n)} goal to grow this season’s branch</button>`}</div>`; }
const tMonth=k=>{ const d=parseD(k); return d.toLocaleDateString('en-US',{month:'short',year:'numeric'}); };
function tSeaKR(a,i){ const x=tSeason(a).nodes[i]; if (!x) return; const k=x.k; toast(`${x.done?'✓':'◻'} ${k.text} · ${(+k.current||0).toLocaleString('en-US')}/${(+k.target||0).toLocaleString('en-US')}${k.unit?' '+k.unit:''}`); }
function tOpen(id){ const s0=tState(id), n=s0.n, A=AREAS.find(x=>x.k===n.a), T=TTREES[n.a], br=n.t===6?['Capstone','👑']:T.br[n.b];
  const chk=(ok,t)=>`<div class="tt-req ${ok?'ok':''}"><i>${ok?'✓':'✗'}</i><span>${t}</span></div>`;
  const reqs=s0.r>=n.r?'':`${chk(s0.free>0,`1 ${esc(A.n)} point <span class="sub">· you have ${s0.free}</span>`)}${n.t>1?chk(s0.tierOk,`${s0.need} points already in ${esc(A.n)} <span class="sub">· you have ${s0.inv}</span>`):''}${s0.prev.length?chk(s0.prevOk,`${s0.prev.map(z=>esc(z.n)).join(' or ')} learned`):''}
    ${chk(s0.deed,`${s0.goal.toLocaleString('en-US')} ${esc(tUnit(n.g[0]))} <span class="sub">· ${Math.min(s0.gv,s0.goal).toLocaleString('en-US')} so far</span>`)}${s0.deed?'':`<div class="tt-bar"><u style="width:${Math.max(0,Math.min(100,s0.gv/s0.goal*100))}%"></u></div><div class="sub" style="margin:2px 0 0 26px">Year ${tYear(n)} goal · on pace by ${esc(tMonth(tGoalBy(n)))}</div>`}`;
  const ab=n.fx.ab&&s0.r?(()=>{ const ready=tAbReady(id), l=tAbLast(id); return `<button class="btn" style="width:100%;justify-content:center;margin-top:12px" ${ready?`onclick="tUse('${id}')"`:'disabled'}>${ready?`⚡ Activate ${esc(n.n)}`:`Recharging · ready ${nice(addDays(l,n.fx.cd))}`}</button>${l?`<div class="sub" style="text-align:center;margin-top:6px">Last used ${nice(l)} · ${(TT_().ab[id]||[]).length}× total</div>`:''}`; })():'';
  gSheet(`<div class="tt-sh" style="--c:${A.c}"><button class="linkbtn" onclick="areaOpen('${n.a}')">‹ ${esc(A.n)} tree</button>
    <div class="tt-big ${s0.cls} ${n.fx.ab?'ab':''}"><span>${n.ic}</span></div><span class="tag" style="display:block;text-align:center">${br[1]} ${esc(br[0])} · ${TT_KIND[n.k]||'tier '+n.t} · year ${tYear(n)}${n.fx.ab?' · ability':''}</span>
    <h2 class="g-sh-t" style="text-align:center;margin-top:4px">${esc(n.n)}</h2>${n.r>1?`<div class="tt-pips big">${Array.from({length:n.r},(_,i)=>`<u class="${i<s0.r?'on':''}"></u>`).join('')}</div>`:''}
    ${n.k==='cap'?(()=>{ const S0=gearSet(n.a); return `<div class="tt-leg td1">${gIcon({a:n.a,s:'tool',r:3},'gr-i')}<span><b>★ LEGENDARY RECIPE</b><small>Learn this to forge Legendary ${esc(S0.set)} gear · ${esc(S0.leg.n)}: ${esc(S0.leg.t)}</small></span></div>`; })():''}<div class="tt-eff">${esc(tDesc(n,Math.max(1,s0.r)))}${n.r>1&&s0.r<n.r&&s0.r>0?`<div class="sub">Next rank: ${esc(tDesc(n,s0.r+1))}</div>`:''}${tGift(id)?'<div class="sub">Kept from your old perks — free</div>':''}</div>
    ${reqs?`<div class="tag" style="margin:14px 0 6px">${s0.r?'Next rank needs':'Needs'}</div>${reqs}`:''}
    ${s0.r<n.r?`<button class="btn" style="width:100%;justify-content:center;margin-top:14px" ${s0.can?`onclick="tLearn('${id}')"`:'disabled'}>${s0.can?`Learn${s0.r?' next rank':''} · 1 point`:s0.deed?'Not yet':'Do the work first'}</button>`:`<div class="tt-maxed">${s0.r?'MAXED':''}</div>`}${ab}</div>`); }
function tHub(){ const rows=AREAS.map(A=>{ const I=areaInfo(A.k), f=tFree(A.k), sp=tSpec(A.k), own=TTREES[A.k].nodes.filter(n=>tRank(n.id)).length;
    return `<button class="tt-hrow" style="--c:${A.c}" onclick="tAreaTab='tree';areaOpen('${A.k}')"><b>${esc(A.n)}</b><span>LV ${I.lvl} · ${esc(I.rank||'')}${sp?` · ${sp[1]} ${esc(sp[0])}`:''}</span><small>${own}/${TTREES[A.k].nodes.length} talents · 5-year tree</small>${f?`<em>${f}</em>`:'<i>›</i>'}</button>`; }).join('');
  const tot=AREAS.reduce((s,A)=>s+tFree(A.k),0);
  return `<div class="tt-sh"><span class="tag">Skills</span><h2 class="g-sh-t">Your talent trees</h2><div class="sub" style="margin-bottom:12px">Each area earns points from its own feats — real progress only. Spend them to shape who you’re becoming.${tot?` <b style="color:var(--gold)">${tot} to spend.</b>`:''}</div>
    <div class="tt-hub">${rows}</div><button class="btn ghost sm" style="width:100%;justify-content:center;margin-top:12px" onclick="charGo('overview')">Stats · titles ›</button></div>`; }
/* ---------- classes ---------- */
const CLASSES={
  road:{ic:'🧳',name:'Road Warrior',sig:'Travel, casting & set days earn 1.5×',test:k=>jobDay(k)||travelDay(k)||castDay(k),quest:['Days on the road',k=>jobDay(k)||travelDay(k)||castDay(k),12]},
  artisan:{ic:'⚒️',name:'Artisan',sig:'Datum days earn 1.5×',test:k=>!!S.days[k]?.habits?.datum,quest:['Datum days',k=>!!S.days[k]?.habits?.datum,30]},
  mogul:{ic:'💼',name:'Mogul',sig:'Money days earn 1.5× (checks, orders, money Top 3)',test:k=>S.money.checks.some(c=>c.got&&c.gotOn===k)||ensureDatum().orders.some(o=>o.opened===k)||(S.days[k]?.top3||[]).some(t=>t.done&&['financial','grillz','cad'].includes(t.track)),quest:['Money days',null,20]},
  muse:{ic:'🎨',name:'Muse',sig:'Post & art days earn 1.5×',test:k=>!!(S.days[k]?.habits?.content||S.days[k]?.habits?.guitar),quest:['Create days',null,30]}};
function classFor(q){ return CLASSES[R_().cls[q]]||null; }
function classOn(k){ if (leanOn(k)) return null; const c=classFor(qOf(k)); return c&&k>=RPG_START&&c.test(k)?c:null; }
function qOf(k){ const [y,m]=k.split('-'); return `${y}-Q${Math.floor((+m-1)/3)+1}`; }
function classQuest(q){ const c=classFor(q); if(!c) return null; const [a,b]=qRange(q), fn=c.quest[1]||c.test; let n=0; for (let k=a>RPG_START?a:RPG_START; k<=b && k<=TODAY; k=addDays(k,1)) if (fn(k)) n++; return {label:c.quest[0], n, target:c.quest[2]}; }
function pickClass(q,key){ const R=R_(); if (q>qOf(TT_().mig)) return toast('Classes became specializations — shape yours in Skills'); if (R.cls[q] && q===THIS_Q && R.clsLock!==q+':open') return toast('Class is locked for this season'); R.cls[q]=key; if (R.clsLock===q+':open') delete R.clsLock; commit(); toast(`${CLASSES[key].ic} ${CLASSES[key].name} for ${q}`); if (typeof qcQ!=='undefined' && document.getElementById('qcl')) renderQClose(); }
function classMastery(key){ return Object.entries(R_().cls).filter(([q,c])=>c===key&&S.quarters[q]?.review?.closed).length; }

/* ---------- hardcore ---------- */
function hcState(w){ const H=R_().hc[w]; if (!H) return null; const days=weekDays(w); let fail=null;
  for (const k of days){ if (k<H.at) continue; if (k>=TODAY) break; const d=S.days[k]||{}; if (travelDay(k)||jobDay(k)) continue; if (!H.h.every(id=>d.habits?.[id])){ fail=k; break; } }
  return {H, fail, clean:!fail&&days[6]<TODAY, live:!fail&&days[6]>=TODAY}; }
function hcOn(k){ const st=hcState(isoWeek(k)); return !!st && k>=st.H.at && (!st.fail || k<st.fail); }
let hcPick=[];
function hcStart(){ const w=THIS_WEEK; if (hcPick.length!==3) return toast('Pick exactly 3 habits'); if (weekDays(w)[0]!==TODAY) return toast('Hardcore only starts on a Monday'); R_().hc[w]={h:hcPick.slice(), at:TODAY}; hcPick=[]; commit({skipXp:true}); confetti(); toast('💀 Hardcore week on — double XP while clean'); }
function hcClean(){ return Object.keys(R_().hc).filter(w=>hcState(w)?.clean).length; }

/* ---------- party bonds ---------- */
const BONDS=[[1,'Acquaintance'],[3,'Friend'],[6,'Close'],[12,'Ride or Die']];
function bondOf(p){ let i=0; while (i<BONDS.length-1 && (p.n||1)>=BONDS[i+1][0]) i++; return {i, name:BONDS[i][1], next:BONDS[i+1]?.[0]}; }
function partyOn(k){ const P=(S.circle?.people||[]).filter(p=>bondOf(p).i>=2); if (!P.length) return false; let E=[]; try { E=socAll().filter(e=>e.d===k); } catch(e){} return E.some(e=>P.some(p=>(e.where+' '+e.name).toLowerCase().includes(p.name.toLowerCase()))); }

/* ---------- buffs & debuffs ---------- */
function rpgFx(k){ return rpgC('fx:'+k,()=>{ if (honestOn(k)) return hcOn(k)?[{id:'hc',ic:'💀',n:'Hardcore',b:1,m:1,t:'Double XP while the week stays clean'}]:[];
  const F=[], P=perksOn(k), d=S.days[k]||{}, h=d.habits||{}, ago=n=>addDays(k,-n), add=o=>F.push(o);
  if (travelDay(k)||travelDay(ago(1))) add({id:'jet',ic:'✈️',n:'Jet-lagged',b:1,m:0,t:'Travel day — one habit keeps your streak'});
  if (jobDay(k)) add({id:'set',ic:'📸',n:'On Set',b:1,m:P.headliner?.2:.1,t:'Shoot day — streak is safe automatically'});
  const payN=P.fortune?3:1; if (S.money.checks.some(c=>c.got&&c.gotOn&&c.gotOn<=k&&c.gotOn>ago(payN))) add({id:'pay',ic:'💸',n:'Payday',b:1,m:.1,t:'A check landed'});
  if (S.wins.filter(w=>w.d<=k&&w.d>=ago(6)).length>=3) add({id:'hot',ic:'🔥',n:'Hot Streak',b:1,m:.1,t:'3+ wins in the last 7 days'});
  const H=hangDays(), gN=P.magnetic?3:1; if ([...Array(gN)].some((_,i)=>H.has(ago(i+1)))) add({id:'glow',ic:'🌙',n:'Afterglow',b:1,m:.05,st:{CHA:2},t:'You went out — CHA +2'});
  if ([0,1,2].every(i=>(S.days[ago(i)]?.checkin?.feel)===2)) add({id:'rest',ic:'😴',n:'Well-rested',b:1,m:.05,t:'Three high-energy days'});
  if (partyOn(k)) add({id:'party',ic:'🎉',n:'Party',b:1,m:.1,t:'Out with a Close friend'});
  const cl=classOn(k); if (cl) add({id:'cls',ic:cl.ic,n:cl.name,b:1,m:.5,t:cl.sig});
  const gf=gFx(k); if (gf) add(gf);
  const wf=wlFx(k); if (wf) add(wf);
  if (hcOn(k)) add({id:'hc',ic:'💀',n:'Hardcore',b:1,m:1,t:'Double XP while the week stays clean'});
  if (P.titan && h.gym) add({id:'titan',ic:'🗿',n:'Titan',b:1,m:.05,t:'Gym day'});
  if (P.steady && h.datum) add({id:'steady',ic:'🖐️',n:'Steady Hands',b:1,m:.1,t:'Datum day'});
  if (P.strategist && (d.top3||[]).filter(t=>t.done).length===3) add({id:'strat',ic:'♟️',n:'Strategist',b:1,m:.1,t:'All Top 3 done'});
  if (P.polymath) add({id:'poly',ic:'📚',n:'Polymath',b:1,m:.05,t:'Always on'});
  if (P.sage && d.checkin) add({id:'sage',ic:'🦉',n:'Sage',b:1,m:.05,t:'Checked in'});
  for (const f of tFxDay(k)) add(f);
  // debuffs
  if (overspentOn(k)) add({id:'over',ic:'🧾',n:'Overspent',b:0,m:P.calm?-.05:-.1,t:`Over $${Math.round((+S.money.s.flexPerCheck||250)/2)} this week. Cure: a no-spend day`});
  const newFor=n=>!!S.fresh && k<addDays(S.fresh,n);   // b442: a new player isn't marked down for days before they started
  const quiet=(hid,n)=>!newFor(n) && !h[hid] && ![...Array(n)].some((_,i)=>S.days[ago(i+1)]?.habits?.[hid]);
  if (S.habits.some(x=>x.id==='gym') && !P.secondwind && quiet('gym',7)) add({id:'rusty',ic:'🦴',n:'Rusty',b:0,m:-.05,st:{STR:-3},t:'No gym in 7 days. Cure: one session'});
  if (S.habits.some(x=>x.id==='datum') && !P.cobweb && quiet('datum',5)) add({id:'cob',ic:'🕸️',n:'Cobwebs',b:0,m:-.05,st:{DEX:-3},t:'No Datum in 5 days. Cure: any bench or road session'});
  if (!P.neveralone && !newFor(21) && ![...Array(21)].some((_,i)=>H.has(ago(i)))) add({id:'hermit',ic:'🏚️',n:'Hermit',b:0,m:-.05,st:{CHA:-3},t:'No hangout in 3 weeks. Cure: log one'});
  if (!P.taxward && wyrmCursed(k)) add({id:'curse',ic:'🐉',n:'Wyrm’s Curse',b:0,m:-.1,t:'A check landed and no tax was set aside. Cure: feed the Wyrm'});
  return F; }); }
function rpgMult(k){ const m=1+rpgFx(k).reduce((a,f)=>a+f.m,0); return Math.max(.5, Math.min(4, m)); }
function rpgAdj(k, base){ if (k<RPG_START) return 0; let x=Math.round(base*(rpgMult(k)-1)); const P=perksOn(k), d=S.days[k]||{};
  if (P.ironbody && d.habits?.gym && travelDay(k)) x+=XP.habit; if (P.silver && castDay(k)) x+=40; x+=tFlatDay(k); return x; }
function rpgSafe(k){ if (k<RPG_START || k>TODAY) return false; const d=S.days[k]; const h=d?Object.values(d.habits||{}).filter(Boolean).length:0; return jobDay(k) || ((travelDay(k)||travelDay(addDays(k,-1))) && h>=1); }
function rpgExtraXP(){ if (!richness(S)) return 0; const R=R_(); let x=0; x+=Object.entries(S.weeks||{}).filter(([w,v])=>v.review?.done&&addDays(weekMonday(w),6)>=RPG_START&&perksOn(addDays(weekMonday(w),6)).quick).length*25;
  const big=Object.keys(R.chests).reduce((a,k)=>a+(/^(vaultkill|wyrmkill)$/.test(k)?500:/^exalted:/.test(k)?250:/^zone:/.test(k)?150:/^hc:/.test(k)?100:0),0); return x+Math.min(2000,big); }
function statNow(k){ return statVal(k)+rpgFx(TODAY).reduce((a,f)=>a+((f.st||{})[k]||0),0); }

/* ---------- factions & bestiary ---------- */
const REP_T=[[0,'Neutral'],[500,'Friendly'],[1500,'Honored'],[3000,'Revered'],[6000,'Exalted']];
function facName(c){ return String(c||'').replace(/\s*\(.*?\)\s*/g,' ').replace(/\s+via\s+.*/i,'').replace(/\s+/g,' ').trim(); }
function factions(){ return rpgC('fac',()=>{ const by={}, E=liveE().filter(e=>e.t!=='travel').slice().sort((a,b)=>a.start.localeCompare(b.start));
  for (const e of E){ if (ME.agRe.test(e.c)) continue; const n=facName(e.c), ph=/photographer/i.test(e.c); const F=(by[n] ||= {n, ph, rep:0, jobs:0, days:0, cast:0, opts:0, best:0, first:e.start, last:e.start});
    if (e.t==='job'){ F.jobs++; const dn=(e.d||[]).length||1; F.days+=dn; F.rep+=250+(F.jobs>1?150:0)+100*dn; } else if (e.t==='option'){ F.opts++; F.rep+=75; } else { F.cast++; F.rep+=50; }
    if (e.t==='job') F.best=Math.max(F.best,+e.rn||0); if (e.start>F.last) F.last=e.start; }
  const one={n:(ME.agency), agency:1, rep:E.filter(e=>ME.agRe.test(e.ag||'')).length*25+S.money.checks.filter(c=>c.got).length*200};
  const D=ensureDatum(), dc={n:'Datum clientele', datum:1, rep:D.orders.length*300+D.orders.filter(o=>['delivered','closed'].includes(o.status)).length*500};
  return {list:Object.values(by).sort((a,b)=>b.rep-a.rep), one, dc}; }); }
function repTier(r){ let i=0; while (i<REP_T.length-1 && r>=REP_T[i+1][0]) i++; const lo=REP_T[i][0], hi=REP_T[i+1]?.[0]; return {i, name:REP_T[i][1], pct:hi?(r-lo)/(hi-lo):1, next:hi, nextName:REP_T[i+1]?.[1]}; }
const REP_C=['var(--muted)','#5ec26a','#3b82f6','#a855f7','#f5c542'];
function repBar(r, slim){ const t=repTier(r); return `<span class="rep ${slim?'slim':''}"><span class="rep-n" style="color:${REP_C[t.i]}">${t.name}</span><span class="rep-b"><b style="width:${Math.round(t.pct*100)}%;background:${REP_C[t.i]}"></b></span>${slim?'':`<span class="rep-v num">${t.next?`${r.toLocaleString()}/${t.next.toLocaleString()}`:r.toLocaleString()}</span>`}</span>`; }
function repFor(c){ const n=facName(c); return (factions().list.find(f=>f.n===n)||{}).rep||0; }
const RARE=[['Common','#9aa0a6'],['Uncommon','#5ec26a'],['Rare','#3b82f6'],['Epic','#a855f7'],['Legendary','#f5c542']];
function cardRarity(F){ const b=F.best; return b>=7500?4:b>=5000?3:b>=1500?2:b>0?1:0; }
function dreamAdd(ev){ ev.preventDefault(); const v=ev.target.querySelector('input').value.trim(); if (!v) return false; const R=R_(); if (!R.dream.some(x=>x.toLowerCase()===v.toLowerCase())) R.dream.push(v); commit({skipXp:true}); return false; }
function dreamDel(i){ R_().dream.splice(i,1); commit({skipXp:true}); }
function dreamCaught(name){ const n=name.toLowerCase(); return factions().list.find(f=>f.n.toLowerCase().includes(n) && f.jobs>0); }

/* ---------- world ---------- */
const ZONES=[
  {k:'chi',n:'Chicago',ic:'🌆',x:102,y:81,la:'end',lx:-9,ly:-6,home:1,re:/chicago|evanston|oak park|elk grove|naperville|vernon hills|montrose|wicker park|michigan ave/i},
  {k:'nyc',n:'New York',ic:'🗽',x:136,y:86,la:'start',lx:10,ly:3,re:/new york|\bnyc\b|brooklyn|manhattan|soho|jersey city|long island city|, ?ny\b|broadway/i},
  {k:'ind',n:'Indianapolis',ic:'🏁',x:106,y:94,la:'middle',lx:0,ly:16,re:/indianapolis/i},
  {k:'la',n:'Los Angeles',ic:'🌴',x:27,y:118,re:/los angeles|santa monica|hollywood|malibu|\bLA\b/},
  {k:'mia',n:'Miami',ic:'🌊',x:118,y:156,re:/miami/i},
  {k:'lon',n:'London',ic:'🎡',x:314,y:38,re:/london/i},
  {k:'par',n:'Paris',ic:'🗼',x:320,y:50,re:/paris/i},
  {k:'mil',n:'Milan',ic:'🏛️',x:336,y:64,re:/milan|milano/i}];
const ZLV=[1,5,15,30,60];
function zoneOfText(s){ for (const z of ZONES) if (z.re.test(s||'')) return z.k; return null; }
function zoneOfE(e){ if (e.t==='option'||e.t==='travel'||e.t==='selftape') return null; const z=zoneOfText([e.loc,e.c].join(' ')); if (z) return z; if (!e.loc && new RegExp('^'+ME.ag+' NY','i').test(e.ag||'')) return 'nyc'; if (!e.loc && new RegExp('^'+ME.ag+' Chicago','i').test(e.ag||'')) return 'chi'; return null; }
function world(){ return rpgC('world',()=>{ const W={}; for (const z of ZONES) W[z.k]={...z, days:new Set(), jobs:0, nights:0, road:0, bench:0};
  for (const e of liveE()){ const z=zoneOfE(e); if (!z) continue; (e.d||[]).forEach(k=>{ if (k<=TODAY) W[z].days.add(k); }); if (e.t==='job') W[z].jobs++; }
  let E=[]; try { E=socAll(); } catch(e){} for (const e of E){ const z=zoneOfText(e.where+' '+e.name) || 'chi'; W[z].nights++; W[z].days.add(e.d); }
  const D=ensureDatum(); for (const r of (D.road||[])){ const z=Object.values(W).find(w=>w.k!=='chi'&&w.days.has(r.d)); if (z) z.road++; }
  W.chi.bench=Object.entries(S.days||{}).filter(([k,d])=>d.habits?.datum&&!awayOn(k)).length;
  for (const w of Object.values(W)){ w.n_=w.days.size; w.open=w.home||w.n_>0; let l=0; while (l<ZLV.length && w.n_>=ZLV[l]) l++; w.lvl=Math.max(w.home?1:0,l);
    w.quests=[[`Book a job in ${w.n}`, w.jobs>0],[`A night out in ${w.n}`, w.nights>0], w.home?['A bench day at home', w.bench>0]:[`Datum road session in ${w.n}`, w.road>0]];
    w.done=w.quests.every(q=>q[1]); }
  return W; }); }

/* ---------- raids ---------- */
const VAULT_PH=[[.75,'Sealed','🔒'],[.5,'Cracked','🔓'],[.25,'Breached','💥'],[0.0001,'Wide Open','🏦'],[0,'Broken','👑']];
function vault(){ return rpgC('vault',()=>{ try { const P=mPipe(), st=stmtNow(), hits=agencyDeposits().filter(t=>t.d>st.asOf).map(t=>({d:t.d,amt:t.amt})).sort((a,b)=>b.d.localeCompare(a.d)); const hp=mOwed(P), max=hp+hits.reduce((a,h)=>a+h.amt,0); return {hp,max,hits,pct:max?hp/max:0}; } catch(e){ return {hp:0,max:0,hits:[],pct:0}; } }); }
function phaseOf(p){ for (const ph of VAULT_PH) if (p>=ph[0]) return ph; return VAULT_PH[VAULT_PH.length-1]; }
const WYRM_PH=[[.66,'Coiled','🐉'],[.33,'Wounded','🩸'],[0.0001,'Cornered','⚔️'],[0,'Slain','🗡️']];
function wyrm(){ return rpgC('wyrm',()=>{ const s=S.money.s; let need=0; try { need=taxOwedSoFar(); } catch(e){}
  const paidL=(S.money.taxPaid||[]).filter(p=>!p.d||p.d>='2026-01-01'), hp=taxState().gap;
  const hits=[...paidL.map(p=>({d:p.d||'',amt:p.amt,l:'estimated payment'})), ...R_().wyrm.map(h=>({d:h.d,amt:h.amt,l:'set aside'}))].sort((a,b)=>(b.d||'').localeCompare(a.d||''));
  return {hp, max:Math.max(need,1), need, hits, pct:need?hp/need:0}; }); }
function wyrmFeed(ev){ ev.preventDefault(); const v=+ev.target.querySelector('input').value; if (!(v>0)) return false; S.money.s.taxBufNow=(bal('tax'))+v; R_().wyrm.push({d:TODAY, amt:v}); _bossHit.wyrm=v; commit(); confetti(); toast(`🗡️ ${money0(v)} hit on the Tax Wyrm`); return false; }
function wyrmCursed(k){ return rpgC('curse:'+k,()=>{ const hitDays=[...R_().wyrm.map(h=>h.d), ...(S.money.taxPaid||[]).map(p=>p.d||'')]; return S.money.checks.some(c=>c.got&&c.gotOn&&c.gotOn>=addDays(k,-14)&&c.gotOn<=addDays(k,-3)&&c.gotOn>=addDays(RPG_START,-14)&&!hitDays.some(d=>d>=c.gotOn&&d<=k)); }); }

/* ---------- crafting ---------- */
const QTIER=[[0,'Common'],[20,'Uncommon'],[40,'Rare'],[65,'Epic'],[95,'Legendary']];
function craftQ(p){ const L=p.log||[], sess=L.filter(l=>l.kind==='session').length, photos=L.filter(l=>l.photo).length, si=Math.max(0,PSTAGES.findIndex(x=>x[0]===p.status)), hrs=+p.hours||0, rec=!!R_().recipe[p.id];
  const score=Math.round(hrs*8+sess*4+si*12+Math.min(photos,5)*3+L.length*1+(rec?15:0)); let i=0; while (i<QTIER.length-1 && score>=QTIER[i+1][0]) i++;
  const chance=Math.min(40,5+Math.round(hrs*2))+(perks().mwhands?15:0), mw=p.status==='complete' && (hashN(p.id+':mw')%100)<chance;
  return {score, i, name:QTIER[i][1], next:QTIER[i+1]?.[0], chance, mw, rec}; }
function craftChip(p){ const q=craftQ(p); return `<span class="qchip" style="--qc:${RARE[q.i][1]}">${q.mw?'✦ Masterwork · ':''}${q.name}</span>`; }
function recipeSet(pid, v){ const R=R_(); if (v) R.recipe[pid]=v; else delete R.recipe[pid]; commit({skipXp:true}); }
function recipeList(){ const D=ensureDatum(); return [...new Set((D.learning||[]).map(l=>l.resource).filter(Boolean))]; }
function recipeHtml(p){ const L=recipeList(); if (!L.length) return `<div class="help" style="margin-top:8px">📜 Finish a lesson in Learn to unlock recipes — a piece made with one gets a quality bonus.</div>`;
  return `<div class="row" style="gap:8px;margin-top:10px;flex-wrap:nowrap;align-items:center"><span class="tag" style="flex:none">📜 Recipe</span><select class="inp" style="flex:1;min-width:0" onchange="recipeSet('${p.id}',this.value)"><option value="">none</option>${L.map(x=>`<option ${R_().recipe[p.id]===x?'selected':''}>${esc(x)}</option>`).join('')}</select></div>`; }

/* ---------- ghost ---------- */
function ghost(){ return rpgC('ghost',()=>{ const [qs]=qRange(THIS_Q), pq=qShift(THIS_Q,-1), [ps]=qRange(pq), n=daysBetween(qs,TODAY), prev=Object.keys(S.days).filter(k=>k>=ps&&k<qs).length>=14; let me=0, gh=0, label;
  if (prev){ for (let i=0;i<=n;i++){ me+=dayXpFor(addDays(qs,i)); gh+=dayXpFor(addDays(ps,i)); } label=`${pq} you, day ${n+1}`; }
  else { const W=weekDays(THIS_WEEK), L=weekDays(weekShift(THIS_WEEK,-1)), di=W.indexOf(TODAY); for (let i=0;i<=di;i++){ me+=dayXpFor(W[i]); gh+=dayXpFor(L[i]); } label='last week’s you, same day'; }
  return {me, gh, label, ahead:me>=gh}; }); }
function ghostWins(){ let n=0; for (const w of Object.keys(S.weeks||{})){ if (addDays(weekMonday(w),6)<RPG_START || addDays(weekMonday(w),6)>=TODAY) continue; const a=weekDays(w).reduce((s,k)=>s+dayXpFor(k),0), b=weekDays(weekShift(w,-1)).reduce((s,k)=>s+dayXpFor(k),0); if (a>b) n++; } return n; }

/* ---------- loot, chests, titles ---------- */
const LOOT=[['📎','Casting sign-in pen',0],['🧾','Call sheet, coffee-stained',0],['🪪','Bond St keycard',0],['🕯️','Spare wax stick',0],['🚕','Cab receipt, 2am',0],['☕','Studio 6A coffee cup',0],['🎫','Posh wristband',0],['🧤','Nitrile gloves, blue',0],
  ['📸','Polaroid from Morgan Ave',1],['🗂️','Foil comp card',1],['🦷','Dental stone bust',1],['🎧','Fitting-room playlist',1],['🧳','Carry-on with 40 tags',1],['🗝️','Vault key fragment',1],['🪞','Mirror from the green room',1],
  ['🔪','Gold wax-carving knife',2],['🐉','Wyrm scale',2],['🎞️','Contact sheet, all selects',2],['🖼️','Tearsheet in a frame',2],['💠','Diamond-cut cap blank',2],
  ['👑','Crown from the Vault',3],['🌟','Billboard proof',3],['🔥','Phoenix flux',3],['💎','Masterwork grill mold',3]];
const LOOT_R=[['Common','#9aa0a6'],['Rare','#3b82f6'],['Epic','#a855f7'],['Legendary','#f5c542']];
function chestGive(key, src, min){ const R=R_(); if (R.chests[key]) return 0; R.chests[key]={d:TODAY, src, min:min||0, open:false}; return 1; }
