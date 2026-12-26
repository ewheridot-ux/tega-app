/* THROW IT OR BECOME IT. Every card is something you did. Drag it at him (one big hit), onto you (goes off every turn),
   or onto a card it fits (they become one). Three spots. What you are carries to the next villain; the run ends when you fall. */
const KIND={body:['Gym','Long walk','Push-ups'],rest:['Slept well','Slow morning','Early night'],mind:['Read','Studied','Journal'],work:['Built it','Edited','Fixed it'],money:['Paid bill','Packed lunch','Saved $20'],people:['Called Mom','Dinner','Helped out']};
const KS=Object.keys(KIND),KNAME={body:'Body',rest:'Rest',mind:'Mind',work:'Work',money:'Money',people:'People'};
const WORD={Strong:['body','rest'],Calm:['rest','mind'],Skill:['mind','work'],Paid:['work','money'],Give:['money','people'],Team:['people','body']};
const WS=Object.keys(WORD);
/* three different words at once = someone: 20 people to become */
const WHO={'Calm Skill Strong':'The Athlete','Calm Paid Strong':'The Rock','Calm Give Strong':'The Guardian','Calm Strong Team':'The Coach','Paid Skill Strong':'The Machine','Give Skill Strong':'The Hero','Skill Strong Team':'The Captain','Give Paid Strong':'The Provider','Paid Strong Team':'The Champion','Give Strong Team':'The Big Heart','Calm Paid Skill':'The Master','Calm Give Skill':'The Teacher','Calm Skill Team':'The Director','Calm Give Paid':'The Sage','Calm Paid Team':'The Boss','Calm Give Team':'The Host','Give Paid Skill':'The Founder','Paid Skill Team':'The Star','Give Skill Team':'The Mentor','Give Paid Team':'The Legend'};
const CLASS={titan:['Titan','First throw each turn hits twice'],monk:['Monk','Heals you a little every turn'],sage:['Sage','One more card every turn'],maker:['Maker','New combos come out +3'],star:['Star','A gold card every third turn'],tycoon:['Tycoon','Cards you hold grow +1 a turn']};
const rnd=n=>Math.floor(Math.random()*n),shuf=a=>{for(let i=a.length-1;i>0;i--){const j=rnd(i+1);[a[i],a[j]]=[a[j],a[i]]}return a};
const T={hp0:34,grow:1.55,atk0:6,agrow:1.26,rage:.4,heal:.35,thr0:2,thr:.22,me:60};
let U=1;
const uid=()=>U++;
function newRun(cl,week){
  const S={cl,v:0,hp:T.me,max:T.me,spots:[null,null,null],hand:[],deck:[],week:week||makeWeek(4),turns:0,over:0,who:'',best:0,gift:null};
  S.spots[0]={id:uid(),k:S.week.streak,n:KNAME[S.week.streak],p:S.week.days};
  next(S);return S}
function makeWeek(per){const log=[];for(let i=0;i<per*7;i++){const k=KS[rnd(6)];log.push({k,n:KIND[k][rnd(3)],p:1+rnd(3)})}
  return{log,streak:KS[rnd(6)],days:3+rnd(3)}}
function next(S){S.v++;S.t=0;const h=Math.round(T.hp0*Math.pow(T.grow,S.v-1));S.foe={hp:h,max:h,atk:T.atk0*Math.pow(T.agrow,S.v-1)};
  if(S.v>1)S.hp=Math.min(S.max,S.hp+Math.round(S.max*T.heal));
  const g=S.gift?[S.gift]:[];S.gift=null;S.hand=S.hand.concat(g);S.thrown=0;draw(S,Math.max(3,5-S.hand.length))}
function draw(S,n){for(let i=0;i<n&&S.hand.length<8;i++){if(!S.deck.length)S.deck=shuf(S.week.log.slice());const c=S.deck.pop();S.hand.push({id:uid(),...c})}}
const swing=(S,t=S.t)=>Math.round(S.foe.atk*(1+T.rage*t)*(t%3===2?1.8:1));
const total=S=>S.spots.reduce((a,c)=>a+(c?c.p:0),0);
const full=S=>{const w=S.spots.map(c=>c&&c.w);return w.every(Boolean)&&new Set(w).size===3?WHO[w.slice().sort().join(' ')]:''};
const throwHit=(S,c)=>Math.round((c.g?3:c.p)*(T.thr0+T.thr*total(S))*(S.cl==='titan'&&!S.thrown?2:1));
function merge(a,b,S){ /* what a and b make, or null */
  const m=S&&S.cl==='maker'?3:0;
  if(a.g&&b.g)return null;if(a.g)[a,b]=[b,a];
  if(b.g){if(a.w)return{w:a.w,p:a.p+3};const w=WS.find(w=>WORD[w].includes(a.k));return{w,p:a.p+3+m}}
  if(a.w&&b.w)return a.w===b.w?{w:a.w,p:a.p+b.p}:null;
  if(b.w)[a,b]=[b,a];
  if(a.w)return WORD[a.w].includes(b.k)?{w:a.w,p:a.p+b.p}:null;
  if(a.k===b.k)return{k:a.k,n:KNAME[a.k],p:a.p+b.p};
  const w=WS.find(w=>WORD[w].includes(a.k)&&WORD[w].includes(b.k));return w?{w,p:a.p+b.p+m}:null}
/* what the row does this turn, in order: [{i,hit,heal,block,cards,grow}] */
function row(S){const f=full(S)?1.5:1,team=1+S.spots.reduce((a,c)=>a+(c&&c.w==='Team'?.05*c.p*f:0),0);
  return S.spots.map((c,i)=>{if(!c)return null;const o={i,hit:0,heal:0,block:0,cards:0,grow:0},n=c.p*f,m=c.w==='Team'?1:team;
    if(!c.w)o.hit=n*m;else if(c.w==='Strong')o.hit=1.5*n*m;else o.hit=.5*n*m;
    if(c.w==='Calm')o.heal=.4*n*m;if(c.w==='Give')o.block=.6*n*m;if(c.w==='Paid')o.cards=1+Math.floor(n/15);if(c.w==='Skill')o.grow=1+Math.floor(n/12);
    if(c.w==='Team')o.team=Math.round((team-1)*100);
    for(const k of['hit','heal','block'])o[k]=Math.round(o[k]);return o})}
const sum=(r,k)=>r.reduce((a,o)=>a+(o?o[k]:0),0);
function hurt(S,h){S.foe.hp=Math.max(0,S.foe.hp-h);S.best=Math.max(S.best,h);return S.foe.hp<=0}
const out=(S,c)=>{const i=S.hand.indexOf(c);if(i>=0)S.hand.splice(i,1);else{const j=S.spots.indexOf(c);if(j>=0)S.spots[j]=null}};
function toss(S,c){const h=throwHit(S,c);out(S,c);S.thrown++;hurt(S,h);return h}
function keep(S,c,i){if(c.g||S.spots[i]||!S.hand.includes(c))return 0;out(S,c);S.spots[i]=c;S.who=full(S)||S.who;return 1}
function join(S,c,d){const m=merge(d,c,S);if(!m||c===d)return null;m.id=uid();out(S,c);let i=S.hand.indexOf(d);if(i>=0)S.hand[i]=m;else S.spots[S.spots.indexOf(d)]=m;S.who=full(S)||S.who;return m}
/* the row goes off, then he swings */
function go(S){const r=row(S),h=sum(r,'hit');S.turns++;const R={r,h,swing:0,took:0};
  if(S.cl==='monk')R.monk=2+S.v;
  S.hp=Math.min(S.max,S.hp+sum(r,'heal')+(R.monk||0));
  const g=sum(r,'grow');if(g)S.spots.forEach(c=>{if(c&&c.w!=='Skill')c.p+=g});
  R.dead=hurt(S,h);
  if(!R.dead){R.swing=swing(S);R.took=Math.max(0,R.swing-sum(r,'block'));S.hp=Math.max(0,S.hp-R.took);if(!S.hp)S.over=1}
  S.t++;S.thrown=0;
  if(!S.over){if(S.cl==='tycoon')S.hand.forEach(c=>{if(!c.g)c.p++});draw(S,3+sum(r,'cards')+(S.cl==='sage'?1:0));if(S.cl==='star'&&S.turns%3===0&&S.hand.length<8)S.hand.push({id:uid(),g:1,n:'Goal done',p:3})}
  return R}
const gifts=S=>{const p=4+2*S.v,a=shuf(WS.slice()).slice(0,2).map(w=>({id:uid(),w,p}));return[...a,{id:uid(),g:1,n:'Goal done',p:3}]};
if(typeof module!=='undefined')module.exports={T,newRun,makeWeek,next,swing,full,throwHit,merge,row,sum,toss,keep,join,go,gifts,total,CLASS,WORD,WS,KS,WHO};
