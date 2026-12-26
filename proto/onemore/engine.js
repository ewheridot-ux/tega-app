/* ONE MORE. Flip your week. Two cards of one colour (body+rest, make+people, money+mind) combine: the hit multiplies and an excuse is wiped.
   Two excuses showing = the hit is lost. Used cards shuffle back in, so a combo can run forever.
   mode 1 same day: things done on the same day also combine. mode 2 goals: finished goals pull excuses out.
   mode 3 today: each thing done today can undo one bust. */
const PAIR={body:'rest',rest:'body',make:'people',people:'make',money:'mind',mind:'money'};
const DEEDS={body:['Leg day','Long walk','Push-ups'],rest:['Slept 8 hours','Phone off early','Slow morning'],make:['Finished a sketch','Edited a video','Fixed the desk'],people:['Called Mom','Dinner with Sam','Helped a friend'],money:['Paid a bill','Packed lunch','Checked the budget'],mind:['Read 20 pages','Studied','Wrote in journal']};
const KN=Object.keys(PAIR), DAY=['Mon','Tue','Wed','Thu','Fri','Sat','Sun'];
const EXC=['Too tired','Tomorrow','Just this once','No time','Not in the mood','One more episode','Who cares','You always quit','Maybe Monday','It is fine','Too busy','Not my thing','Later'];
const WEEK={quiet:{per:2,goals:0,today:1},normal:{per:3,goals:1,today:2},busy:{per:5,goals:3,today:3}};
const rnd=n=>Math.floor(Math.random()*n);
const shuf=a=>{for(let i=a.length-1;i>0;i--){const j=rnd(i+1);[a[i],a[j]]=[a[j],a[i]]}return a};
function start(mode,week,round){
  const W=WEEK[week],deck=[];let uid=1;
  for(let d=0;d<7;d++){const ks=shuf(KN.slice()).slice(0,W.per);
    for(const k of ks)deck.push({uid:uid++,k,n:DEEDS[k][rnd(3)],d,p:2+rnd(3)})}
  const today=deck.filter(c=>c.d===6).slice(0,W.today).map(c=>c.n);
  const ex=mode===2?11-2*W.goals:9;
  for(let i=0;i<ex;i++)deck.push({uid:uid++,x:1,n:EXC[i]});
  const hp=Math.round(HP0*Math.pow(1.2,round-1));
  return {mode,week,round,deck:shuf(deck),used:[],open:[],sum:0,mult:1,combo:0,best:0,flips:0,saves:mode===3?today:[],
    goals:W.goals,hp,max:hp,me:40,meMax:40,claw:5+Math.floor(round/3),over:0,last:null,ex};
}
const HP0=120;
const strikes=S=>S.open.filter(c=>c.x).length;
const goes=(S,a,b)=>!a.x&&!b.x&&(a.k===b.k||PAIR[a.k]===b.k||(S.mode===1&&a.d===b.d));
const hit=S=>S.sum*S.mult;
function flip(S){
  if(!S.deck.length){S.deck=shuf(S.used);S.used=[]}
  if(!S.deck.length)return{none:1};
  const c=S.deck.pop();S.flips++;S.last={c};
  if(c.x){S.open.push(c);S.last.bust=strikes(S)>=2;return S.last}
  S.sum+=c.p;
  const m=S.open.find(o=>goes(S,o,c));
  if(m){S.open.splice(S.open.indexOf(m),1);S.used.push(m,c);S.mult++;S.combo++;S.best=Math.max(S.best,S.combo);S.last.with=m;
    const e=S.open.find(o=>o.x);if(e){S.open.splice(S.open.indexOf(e),1);S.used.push(e);S.last.wiped=e}}
  else S.open.push(c);
  return S.last;
}
function save(S){const n=S.saves.shift();const e=S.open.filter(o=>o.x).pop();S.open.splice(S.open.indexOf(e),1);S.used.push(e);return n}
function end(S,bust){
  const h=bust?0:hit(S);S.hp=Math.max(0,S.hp-h);
  S.used.push(...S.open);S.open=[];S.sum=0;S.mult=1;S.combo=0;S.flips=0;S.last=null;
  if(S.hp<=0)S.over=1;else{S.me=Math.max(0,S.me-S.claw);if(!S.me)S.over=-1}
  return h;
}
const odds=S=>{const p=S.deck.length?S.deck:S.used;return p.length?p.filter(c=>c.x).length/p.length:0};
if(typeof module!=='undefined')module.exports={start,flip,save,end,hit,strikes,odds,goes};
