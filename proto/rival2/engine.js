/* CARD AGAINST CARD, one question at a time. He puts a card down. You answer with one of yours. The bigger number wins
   and the difference hits the loser. Both cards are gone, and he puts down the next one, which you could already see coming.
   A card of a colour he is weak to counts double, and its number simply shows it. Two cards that fit combine into one bigger
   card that also does something. */
const KS=['body','rest','mind','work','money','people'],KNAME={body:'Body',rest:'Rest',mind:'Mind',work:'Work',money:'Money',people:'People'};
const KIND={body:['Walk','Bike ride','Swim','Morning run','Basketball','Leg day'],rest:['Stretched','Tidied up','Yoga','Meditated','Quiet night','Slept 8 hours'],mind:['Journal','Read a book','Planned it','Studied','Wrote a page','Learned code'],work:['Took photos','Cooked dinner','Painted','Edited video','Posted a reel','Finished it'],money:['Budget','Cut a debt','Sent invoice','Side income','Saved $50','Paid the card'],people:['Went home','Called Dad','Baked a pie','Birthday','Dinner out','Date night']};
const BASE=[3,3,4,4,5,6],GROW=[4,12,30],STAGE=['','+','++','★'],BONUS=[0,1,3,5];

const WORD={Strong:['body','rest'],Calm:['rest','mind'],Skill:['mind','work'],Paid:['work','money'],Give:['money','people'],Team:['people','body']},WS=Object.keys(WORD);
const WSAY={Strong:'hits twice',Calm:'heals you',Skill:'your hand grows',Paid:'draw 2 cards',Give:'blocks his next hit',Team:'stays for another round'};
const CLASS={titan:{t:'His weak colors count triple for you'},monk:{t:'Every round you win heals you 2'},sage:{t:'You hold one more card'},maker:{t:'Your combos come out +3'},star:{t:'Every third round you hit twice'},tycoon:{t:'Cards waiting in your hand grow'}};
/* what you wear: one colour's cards come out stronger. Won from villains */
const GEAR={phones:['rest',1],shades:['money',1],flowers:['people',1],ears:['body',1],wizard:['mind',1],mark:['work',1],crown:['all',1],halo:['rest',2]};
const gearOf=m=>{const o={};for(const x of[m.t,m.f])if(GEAR[x]){const[k,n]=GEAR[x];for(const q of k==='all'?['body','rest','mind','work','money','people']:[k])o[q]=(o[q]||0)+n}return o};
const SWITCH=3; /* wins before you may change class */
/* his cards: name, picture, power, the two colours it is weak to */
const FOES=[
 {k:'leak',n:'Gold Slime',hp:26,c:[['Coin Spit',0,3,'mr'],['Gulp',1,5,'bk'],['Gold Skin',2,4,'wp'],['Ooze',3,4,'bm'],['Swallow',4,7,'rk']]},
 {k:'warden',n:'Iron Warden',hp:30,c:[['Shield Wall',0,5,'mk'],['Iron Fist',1,7,'rp'],['Lockdown',2,4,'wm'],['Heavy Boot',3,6,'pk'],['Full Armor',4,9,'bw']]},
 {k:'social',n:'Hermit King',hp:32,c:[['Dark Root',0,5,'bw'],['Green Flame',1,7,'rk'],['Old Bones',2,4,'bp'],['Thorn Crown',3,6,'mp'],['Long Night',4,10,'rw']]},
 {k:'hustle',n:'The Spider',hp:33,c:[['Quick Bite',0,5,'bk'],['Web Shot',1,6,'wr'],['Skitter',2,6,'pm'],['Venom',3,7,'rm'],['Pounce',4,10,'bw']]},
 {k:'mind',n:'The Fog',hp:34,c:[['Cold Mist',0,6,'bp'],['Creep',1,5,'mk'],['Whiteout',2,9,'wr'],['Chill',3,7,'pr'],['Thick Air',4,8,'bw']]},
 {k:'you',n:'You, last year',hp:38,c:[['Strong',0,9,'mw',['body','rest']],['Calm',1,8,'bk',['rest','mind']],['Skill',2,7,'pr',['mind','work']],['Give',3,8,'bm',['money','people']],['Team',4,10,'wk',['people','body']]]}];
const CODE={b:'body',r:'rest',m:'mind',w:'work',k:'money',p:'people'};
const T={lift:.6,early:.4,hr:1.03,p0:3,extra:0};
let U=1;const uid=()=>U++,setU=n=>{U=n};
const shuffle=(a,r)=>{for(let i=a.length-1;i>0;i--){const j=r()*(i+1)|0;[a[i],a[j]]=[a[j],a[i]]}return a};
const stage=n=>GROW.filter(g=>n>=g).length;
function makeDeck(r){const d=[];for(const k of KS){const a=shuffle([0,1,2,3,4,5],r).slice(0,2);for(const i of a)d.push(k+i)}const g={};d.forEach((x,i)=>g[x]=[0,1,2,3,5,0,1,4,2,0,3,1][(i*5+(r()*3|0))%12]);return{d,g}}
const mine=(id,n)=>{const k=id.slice(0,-1),i=+id.slice(-1),st=stage(n||0),b=BASE[i]+BONUS[st];return{id:uid(),key:id,k,i,ks:[k],st,p:b,b,n:KIND[k][i]}};
function foeDeck(f,rank,r){const F=FOES[f],up=Math.floor(T.p0+Math.min(rank,5)*T.early+rank*T.lift);return shuffle(F.c.map(([n,pic,p,wk,ks])=>({id:uid(),foe:1,n,pic,ks,w:ks?n:0,p:p+up,b:p+up,wk:[...wk].map(x=>CODE[x]),st:Math.min(3,Math.floor(rank/6))})),r)}
function start(o){const r=o.rnd||Math.random,f=o.rank%6,hp=Math.round(FOES[f].hp*Math.pow(T.hr,o.rank)),mx=30+Math.floor(o.rank*.8);
  const S={rank:o.rank,f,cl:o.cl,t:0,over:0,big:0,played:{},grow:o.grow,block:0,first:!!o.first,me:{hp:mx,max:mx,cap:o.cl==='sage'?7:6,hand:[],used:[],out:null,deck:shuffle(o.deck.map(id=>{const c=mine(id,o.grow[id]),n=(o.gear||{})[c.k]||0;c.p+=n;c.b+=n;return c}),r)},he:{hp,max:hp,out:null,next:[]}};
  if(o.first)teach(S);while(S.he.next.length<3)S.he.next.push(...foeDeck(f,o.rank,r));take(S,o.cl==='sage'?6:5,r);lead(S,r);return S}
/* the very first hand has everything worth seeing in it: a win, a match, and a pair that combines */
function teach(S){const D=S.me.deck,pull=k=>{const i=D.findIndex(c=>c.k===k);return D.splice(i,1)[0]};const a=['work','rest','body','mind','people'].map(pull);S.me.deck=a.concat(D);const mk=(j,p,wk)=>{const c=FOES[0].c[j];return{id:uid(),foe:1,n:c[0],pic:c[1],p,b:p,wk,st:0}};S.he.next=[mk(0,2,['money','people']),mk(2,4,['mind','work']),mk(4,8,['money','people']),mk(1,4,['body','money'])]}
function take(S,n,r){let g=0;const X=S.me;for(let i=0;i<n&&X.hand.length<X.cap;i++){if(!X.deck.length){X.deck=shuffle(X.used,r||Math.random);X.used=[]}if(!X.deck.length)break;X.hand.push(X.deck.shift());g++}return g}
/* he puts the next card down */
function lead(S,r){S.t++;S.he.out=S.he.next.shift();if(S.he.next.length<3)S.he.next.push(...foeDeck(S.f,S.rank,r||Math.random))}
const match=(a,b)=>!!(a&&b&&b.wk&&a.ks.some(k=>b.wk.includes(k)));
const worth=(S,c,h=S.he.out)=>c.p*(match(c,h)?(S.cl==='titan'?3:2):1);
/* what two cards make together, or null */
function fit(a,b){if(!a||!b||a===b)return null;if(a.w&&b.w)return a.w===b.w?a.w:null;if(a.w||b.w){const[w,c]=a.w?[a,b]:[b,a];return WORD[w.w].includes(c.k)?w.w:null}if(a.k===b.k)return null;return WS.find(w=>WORD[w].includes(a.k)&&WORD[w].includes(b.k))||null}
function join(S,a,b){const w=fit(a,b);if(!w)return null;const c={id:uid(),w,ks:WORD[w],n:w,p:a.p+b.p+(S.cl==='maker'&&!a.w&&!b.w?3:0),st:Math.max(a.st,b.st),parts:[...(a.parts||[a]),...(b.parts||[b])]};c.b=c.p;const H=S.me.hand;H.splice(H.indexOf(a),1);H[H.indexOf(b)]=c;return c}
const rest=c=>(c.parts||[c]).map(x=>{x.p=x.b;return x});
function count(S,c,ev){for(const x of c.parts||[c]){S.played[x.key]=(S.played[x.key]||0)+1;const n=S.grow[x.key]=(S.grow[x.key]||0)+1,st=stage(n);if(st>x.st){const up=BONUS[st]-BONUS[x.st];x.st=st;x.p+=up;x.b+=up;if(!c.parts){}else c.p+=up;ev.push({t:'up',st,n:x.n,id:x.id})}}}
/* one round: your card against his */
function play(S,c,r){const X=S.me,h=S.he.out,R={ev:[],up:[]};if(c!==X.out){X.hand.splice(X.hand.indexOf(c),1);count(S,c,R.up)}X.out=c;
  const m=match(c,h),a=worth(S,c),b=h.p;R.a=a;R.b=b;R.m=m;const twice=(c.w==='Strong'?2:1)*(S.cl==='star'&&S.t%3===0?2:1);
  R.win=a>b;R.tie=a===b;if(a>b){R.hit=(a-b)*twice;R.twice=twice>1;S.he.hp=Math.max(0,S.he.hp-R.hit);S.big=Math.max(S.big,R.hit)}else if(b>a){R.hurt=b-a;if(S.block){R.blocked=1;R.hurt=0;S.block=0}X.hp=Math.max(0,X.hp-R.hurt)}
  if(S.he.hp<=0)S.over=1;else if(X.hp<=0)S.over=-1;
  const heal=n=>{const g=Math.min(n,X.max-X.hp);if(g>0&&!S.over){X.hp+=g;R.ev.push({t:'heal',n:g})}};
  if(S.over!==-1){if(c.w==='Calm')heal(Math.ceil(c.p*.6));if(c.w==='Give'){S.block=1;R.ev.push({t:'block'})}if(c.w==='Skill'){X.hand.forEach(x=>x.p+=1);R.ev.push({t:'grow'})}if(S.cl==='monk'&&R.win)heal(2)}
  const stay=c.w==='Team'&&!c.stayed;if(stay){c.stayed=1}else{X.used.push(...rest(c));X.out=null}R.stay=stay;S.he.out=null;
  if(!S.over){if(S.cl==='tycoon')X.hand.forEach(x=>x.p<x.b+5&&x.p++);R.draw=take(S,1+(R.win?T.extra:0)+(c.w==='Paid'?2:0)-(0),r);lead(S,r)}return R}
if(typeof module!=='undefined')module.exports={T,KS,WS,WORD,FOES,CLASS,GEAR,gearOf,makeDeck,start,play,join,fit,match,worth,stage};
