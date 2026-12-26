/* THROW IT OR BECOME IT, the full trial.
   ONE RULE: throw a card and everything on you that shares its colour goes off. Keep a card and it is part of you.
   What you are decides what your throws do; what you throw decides which of you wakes up.
   The deck is your week: each thing can be played once a turn cycle, so a combo runs as long as the week does. */
const KIND={body:['Walk','Bike ride','Swim','Morning run','Basketball','Leg day'],rest:['Stretched','Tidied up','Yoga','Meditated','Quiet night','Slept 8 hours'],mind:['Journal','Read a book','Planned it','Studied','Wrote a page','Learned code'],work:['Took photos','Cooked dinner','Painted','Edited video','Posted a reel','Finished it'],money:['Budget','Cut a debt','Sent invoice','Side income','Saved $50','Paid the card'],people:['Went home','Called Dad','Baked a pie','Birthday','Dinner out','Date night']};
const KS=Object.keys(KIND),KNAME={body:'Body',rest:'Rest',mind:'Mind',work:'Work',money:'Money',people:'People'};
const WORD={Strong:['body','rest'],Calm:['rest','mind'],Skill:['mind','work'],Paid:['work','money'],Give:['money','people'],Team:['people','body']};
const WS=Object.keys(WORD);
const WHO={'Calm Skill Strong':'The Athlete','Calm Paid Strong':'The Rock','Calm Give Strong':'The Guardian','Calm Strong Team':'The Coach','Paid Skill Strong':'The Machine','Give Skill Strong':'The Hero','Skill Strong Team':'The Captain','Give Paid Strong':'The Provider','Paid Strong Team':'The Champion','Give Strong Team':'The Big Heart','Calm Paid Skill':'The Master','Calm Give Skill':'The Teacher','Calm Skill Team':'The Director','Calm Give Paid':'The Sage','Calm Paid Team':'The Boss','Calm Give Team':'The Host','Give Paid Skill':'The Founder','Paid Skill Team':'The Star','Give Skill Team':'The Mentor','Give Paid Team':'The Legend'};
const CLASS={titan:{t:'First throw each turn wakes all of you'},monk:{t:'Healing past full hits him instead'},sage:{t:'One more card every turn'},maker:{t:'Combining cards in your hand draws one'},star:{t:'A gold card every third turn'},tycoon:{t:'Cards you hold back grow +2'}};
/* each villain bends the same choice in one way you can see */
const FOES=[
 {k:'leak',n:'Gold Slime',t:'Cards you hold back wash away',hp:1,at:.9},
 {k:'warden',n:'Iron Warden',t:'Small hits bounce off him',hp:.9,at:1},
 {k:'social',n:'Hermit King',t:'Grows when you keep a card',hp:.95,at:.9},
 {k:'hustle',n:'The Spider',t:'Hits harder every turn',hp:1,at:.85},
 {k:'mind',n:'The Fog',t:'Same color twice wakes nothing',hp:.9,at:1},
 {k:'you',n:'You, last year',t:'Became someone too',hp:1.05,at:.95}];
const rnd=n=>Math.floor(Math.random()*n),shuf=a=>{for(let i=a.length-1;i>0;i--){const j=rnd(i+1);[a[i],a[j]]=[a[j],a[i]]}return a};
const T={hp0:44,grow:1.75,atk0:8,agrow:1.25,rage:.25,heal:.35,me:60,draw:5,hand:8};
let U=1;const uid=()=>U++;const setU=n=>{U=n};
function makeWeek(per){const log=[];for(let d=0;d<7;d++)for(let i=0;i<per;i++){const k=KS[rnd(6)];log.push({k,a:rnd(6),p:1,d})}
  /* the more you did a kind of thing this week, the stronger its cards */
  const ct=k=>log.filter(c=>c.k===k).length;log.forEach(c=>c.p=Math.max(1,Math.round(ct(c.k)*.45)));
  return{log,streak:shuf(KS.slice()).sort((a,b)=>ct(b)-ct(a))[0],days:Math.min(7,per+1)}}
const base=(k,p,a)=>({id:uid(),k,a:a||0,p,p0:p}),gold=()=>({id:uid(),g:1,p:3});
function newRun(cl,week){const S={cl,v:0,hp:T.me,max:T.me,spots:[null,null,null],hand:[],deck:[],used:[],week:week||makeWeek(4),turns:0,over:0,who:'',big:0,long:0,gift:null};
  S.spots[1]={...base(S.week.streak,S.week.days,5),st:S.week.days};next(S);return S}
function next(S){S.v++;S.t=0;const F=FOES[(S.v-1)%6],h=Math.round(T.hp0*F.hp*Math.pow(T.grow,S.v-1));
  S.foe={i:(S.v-1)%6,hp:h,max:h,atk:T.atk0*F.at*Math.pow(T.agrow,S.v-1),feed:0};
  if(F.k==='warden')S.foe.plate=Math.round(h*.06);
  if(F.k==='you')S.foe.row=shuf(['Strong','Calm','Give']).map(w=>({w,n:Math.round(w==='Strong'?S.foe.atk*.35:w==='Calm'?h*.03:h*.04)}));
  if(S.v>1)S.hp=Math.min(S.max,S.hp+Math.round(S.max*T.heal));
  S.deck=shuf(S.week.log.map(c=>base(c.k,c.p,c.a)));S.used=[];S.hand=S.hand.filter(c=>c.w||c.g);if(S.gift)S.hand.push(S.gift);S.gift=null;S.block=0;S.thrown=0;S.last='';
  draw(S,Math.max(3,5-S.hand.length))}
function draw(S,n,plus){const got=[];for(let i=0;i<n&&S.hand.length<T.hand&&S.deck.length;i++){const c=S.deck.pop();c.p+=plus||0;S.hand.push(c);got.push(c)}return got}
const foeK=S=>FOES[S.foe.i].k;
const swing=(S,t=S.t)=>{const k=foeK(S),r=k==='hustle'?T.rage*2.4:T.rage;let a=S.foe.atk*(1+r*t)*(k!=='hustle'&&t%3===2?1.9:1)+S.foe.feed;if(S.foe.row)S.foe.row.forEach(o=>{if(o.w==='Strong')a+=o.n});return Math.round(a)};
const total=S=>S.spots.reduce((a,c)=>a+(c?c.p:0),0);
const full=S=>{const w=S.spots.map(c=>c&&c.w);return w.every(Boolean)&&new Set(w).size===3?WHO[w.slice().sort().join(' ')]:''};
const cols=c=>c.g?KS:c.w?WORD[c.w]:[c.k];
const shares=(a,b)=>cols(a).some(k=>cols(b).includes(k));
const amt=(c,f=1)=>{const n=Math.round(c.p*f);return!c.w?{hit:n}:({Strong:{hit:2*n},Calm:{heal:Math.ceil(n*.5)},Give:{block:n},Team:{hit:Math.ceil(n*.6)},Skill:{grow:1+Math.floor(n/7)},Paid:{plus:Math.floor(n/4)}})[c.w]};
/* which spots a throw wakes, in order; Team wakes its neighbours */
function wakes(S,c){const mist=foeK(S)==='mind'&&!c.g&&!c.w&&S.last===c.k;const all=(S.cl==='titan'&&!S.thrown);
  const on=[],q=mist?[]:S.spots.map((s,i)=>s&&(all||shares(c,s))?i:-1).filter(i=>i>=0&&S.spots[i]!==c);
  while(q.length){const i=q.shift();if(on.includes(i))continue;on.push(i);if(S.spots[i].w==='Team')for(const j of[i-1,i+1])if(S.spots[j]&&S.spots[j]!==c&&!on.includes(j))q.push(j)}
  return on}
function strike(S,h){const F=S.foe;let r={h,plate:0};if(F.plate&&h<=F.plate){r.plate=1;r.h=0}if(F.row){const g=F.row.find(o=>o.w==='Give');if(g&&g.sh>0){const b=Math.min(g.sh,r.h);g.sh-=b;r.h-=b;r.guard=b}}
  F.hp=Math.max(0,F.hp-r.h);S.big=Math.max(S.big,r.h);return r}
function off(S,i,ev){const c=S.spots[i];if(!c)return;const a=amt(c,full(S)?1.5:1),e={i,w:c.w||'',k:c.k||'',...a};
  if(a.hit)e.res=1;
  if(a.heal){const o=S.hp+a.heal-S.max;S.hp=Math.min(S.max,S.hp+a.heal);if(S.cl==='monk'&&o>0)e.hit=o*2}
  if(a.block)S.block+=a.block;
  if(a.grow)for(const j of[i-1,i+1])if(S.spots[j])S.spots[j].p+=a.grow;
  if(a.plus!==undefined)e.got=draw(S,1,a.plus).length;
  ev.push(e)}
const out=(S,c)=>{let i=S.hand.indexOf(c);if(i>=0)S.hand.splice(i,1);else{i=S.spots.indexOf(c);if(i>=0)S.spots[i]=null}};
const throwP=c=>c.g?6:c.w?c.p*3:c.p*2;
/* one throw = the card and all it wakes land as ONE hit */
function toss(S,c){const on=wakes(S,c),ev=[];out(S,c);S.thrown++;let h=throwP(c);
  for(const i of on)off(S,i,ev);h+=ev.reduce((a,e)=>a+(e.hit||0),0);
  if(c.k&&!c.w){S.last=c.k;S.used.push(base(c.k,c.p0||c.p,c.a))}
  const F=S.foe;let broke=null;if(F.row){const o=F.row.find(o=>o.n>0&&cols(c).some(k=>WORD[o.w].includes(k)));if(o){o.n=Math.floor(o.n*.7);broke=o.w}}
  const r=strike(S,h);S.long=Math.max(S.long,S.thrown);return{on,ev,h,r,broke}}
function fed(S){if(foeK(S)==='social'){S.foe.feed+=Math.max(1,Math.round(S.foe.atk*.12));return 1}return 0}
const isNew=(S)=>{const w=full(S);if(w)S.who=w;return w};
function keep(S,c,i){if(c.g||S.spots[i]||!S.hand.includes(c))return 0;out(S,c);S.spots[i]=c;isNew(S);fed(S);return 1}
function swap(S,i,j){[S.spots[i],S.spots[j]]=[S.spots[j],S.spots[i]]}
function merge(a,b){if(a.g&&b.g)return null;if(a.g)[a,b]=[b,a];
  if(b.g)return a.w?{w:a.w,p:a.p+4}:{w:WS.find(w=>WORD[w][0]===a.k),p:a.p+4};
  if(a.w&&b.w)return a.w===b.w?{w:a.w,p:a.p+b.p}:null;if(b.w)[a,b]=[b,a];
  if(a.w)return WORD[a.w].includes(b.k)?{w:a.w,p:a.p+b.p}:null;
  if(a.k===b.k)return{k:a.k,a:a.a,p:a.p+b.p};
  const w=WS.find(w=>WORD[w].includes(a.k)&&WORD[w].includes(b.k));return w?{w,p:a.p+b.p}:null}
function join(S,c,d){const m=c===d?null:merge(d,c);if(!m)return null;m.id=uid();out(S,c);let i=S.hand.indexOf(d);if(i>=0){S.hand[i]=m;if(S.cl==='maker')m.drew=draw(S,1).length}else{S.spots[S.spots.indexOf(d)]=m;fed(S)}isNew(S);return m}
/* end of the turn: everything you are goes off once, then he swings */
function endRow(S){const ev=[],order=S.spots.map((c,i)=>c?i:-1).filter(i=>i>=0),n=1;for(let r=0;r<n;r++)for(const i of order){const c=S.spots[i];if(c.w==='Paid'){ev.push({i,w:'Paid',later:1});S.extra=(S.extra||0)+1}else off(S,i,ev)}
  const h=ev.reduce((a,e)=>a+(e.hit||0),0),r=h?strike(S,h):{h:0};return{ev,h,r}}
function foeTurn(S){const R={swing:swing(S)},F=S.foe;R.took=Math.max(0,R.swing-S.block);R.blocked=R.swing-R.took;S.hp=Math.max(0,S.hp-R.took);S.block=0;
  if(F.row)for(const o of F.row){if(o.w==='Calm'){const a=Math.min(o.n,F.max-F.hp);F.hp+=a;R.heal=a}if(o.w==='Give')o.sh=o.n}
  if(!S.hp){S.over=1;return R}
  S.t++;S.turns++;S.thrown=0;S.last='';
  if(foeK(S)==='leak'){R.leak=S.hand.filter(c=>!c.w&&!c.g).map(c=>c.id);S.hand=S.hand.filter(c=>{if(c.w||c.g)return 1;S.used.push(base(c.k,c.p0||c.p,c.a));return 0})}
  else if(S.cl==='tycoon')S.hand.forEach(c=>{if(!c.g)c.p+=2});
  if(S.deck.length<T.draw+2){S.deck=shuf(S.used).concat(S.deck);S.used=[]}
  draw(S,T.draw+(S.extra||0)+(S.cl==='sage'?1:0));S.extra=0;
  if(S.cl==='star'&&S.turns%3===0&&S.hand.length<T.hand)S.hand.push(gold());return R}
function go(S){const a=endRow(S);if(S.foe.hp<=0)return{a,dead:1};return{a,b:foeTurn(S),dead:0}}
const gifts=S=>{const p=3+2*S.v;return shuf(WS.slice()).slice(0,2).map(w=>({id:uid(),w,p})).concat(gold())};
const clone=S=>JSON.parse(JSON.stringify(S));
if(typeof module!=='undefined')module.exports={T,KS,WS,WORD,WHO,CLASS,FOES,newRun,makeWeek,next,swing,full,wakes,merge,toss,keep,swap,join,go,gifts,clone,total,throwP,foeK,amt,endRow};
