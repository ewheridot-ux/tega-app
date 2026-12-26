/* THE CLASH. Cards pile up on both sides. Get past his total and it is his turn to answer; he gets past yours and it is
   your turn. Whoever stops, or has nothing left, takes the hit, and the hit grows with every card on the table.
   You see how many cards he holds, never which. Each villain has a habit you can learn and a power you can see charging.
   Two cards that fit are a power-up: they land together and change the clash itself. */
const KS=['body','rest','mind','work','money','people'],KNAME={body:'Body',rest:'Rest',mind:'Mind',work:'Work',money:'Money',people:'People'};
const KIND={body:['Walk','Bike ride','Swim','Morning run','Basketball','Leg day'],rest:['Stretched','Tidied up','Yoga','Meditated','Quiet night','Slept 8 hours'],mind:['Journal','Read a book','Planned it','Studied','Wrote a page','Learned code'],work:['Took photos','Cooked dinner','Painted','Edited video','Posted a reel','Finished it'],money:['Budget','Cut a debt','Sent invoice','Side income','Saved $50','Paid the card'],people:['Went home','Called Dad','Baked a pie','Birthday','Dinner out','Date night']};
const BASE=[3,3,4,4,5,6],GROW=[4,12,30],STAGE=['','+','++','★'],BONUS=[0,1,3,5];


const WORD={Strong:['body','rest'],Calm:['rest','mind'],Skill:['mind','work'],Paid:['work','money'],Give:['money','people'],Team:['people','body']},WS=Object.keys(WORD);
const WSAY={Strong:'smashes his last card',Calm:'freezes him: no answer',Skill:'doubles your total',Paid:'refills your hand',Give:'sends his last card back',Team:'all your cards hit him now'};
const CLASS={titan:{t:'His weak colors count triple for you'},monk:{t:'Stopping only costs you half'},sage:{t:'You hold one more card'},maker:{t:'Your power-ups land 5 harder'},star:{t:'Your first card in a clash counts double'},tycoon:{t:'Cards you hold back grow after every clash'}};
/* what you wear: one colour's cards come out stronger. Won from villains */
const GEAR={phones:['rest',1],shades:['money',1],flowers:['people',1],ears:['body',1],wizard:['mind',1],mark:['work',1],crown:['all',1],halo:['rest',2]};
const gearOf=m=>{const o={};for(const x of[m.t,m.f])if(GEAR[x]){const[k,n]=GEAR[x];for(const q of k==='all'?['body','rest','mind','work','money','people']:[k])o[q]=(o[q]||0)+n}return o};
const SWITCH=3; /* wins before you may change class */
/* his cards: name, picture, number, the two colours it is weak to. t = the habit you can learn. pw = his own power */
const FOES=[
 {k:'leak',n:'Gold Slime',hp:24,t:'Backs off early',pw:['Gulp','eats your last card'],c:[['Coin Spit',0,3,'mr'],['Gulp',1,4,'bk'],['Gold Skin',2,4,'wp'],['Ooze',3,3,'bm'],['Swallow',4,6,'rk']]},
 {k:'warden',n:'Iron Warden',hp:28,t:'Saves his biggest for last',pw:['Full Armor','doubles his total'],c:[['Shield Wall',0,3,'mk'],['Iron Fist',1,6,'rp'],['Lockdown',2,3,'wm'],['Heavy Boot',3,4,'pk'],['Full Armor',4,9,'bw']]},
 {k:'social',n:'Hermit King',hp:26,t:'Waits until his hand is full',pw:['Long Night','refills his hand'],c:[['Dark Root',0,3,'bw'],['Green Flame',1,5,'rk'],['Old Bones',2,3,'bp'],['Thorn Crown',3,4,'mp'],['Long Night',4,7,'rw']]},
 {k:'hustle',n:'The Spider',hp:30,t:'Never backs off',pw:['Web','your last card goes back to your hand'],c:[['Quick Bite',0,4,'bk'],['Web Shot',1,5,'wr'],['Skitter',2,4,'pm'],['Venom',3,5,'rm'],['Pounce',4,7,'bw']]},
 {k:'mind',n:'The Fog',hp:30,t:'You never know with him',pw:['Whiteout','colors stop counting'],c:[['Cold Mist',0,4,'bp'],['Creep',1,3,'mk'],['Whiteout',2,8,'wr'],['Chill',3,5,'pr'],['Thick Air',4,6,'bw']]},
 {k:'you',n:'You, last year',hp:34,t:'Fights like you do',pw:['Strong','smashes your last card'],c:[['Strong',0,6,'mw',['body','rest']],['Calm',1,5,'bk',['rest','mind']],['Skill',2,5,'pr',['mind','work']],['Give',3,6,'bm',['money','people']],['Team',4,7,'wk',['people','body']]]}];
const CODE={b:'body',r:'rest',m:'mind',w:'work',k:'money',p:'people'};
const T={md:2,ht:.25,mhp:40,hh:1.5,p0:1,lift:.6,hr:1.035,draw:3,cap:6,start:5};
let U=1;const uid=()=>U++,setU=n=>{U=n};
const shuffle=(a,r)=>{for(let i=a.length-1;i>0;i--){const j=r()*(i+1)|0;[a[i],a[j]]=[a[j],a[i]]}return a};
const stage=n=>GROW.filter(g=>n>=g).length;
function makeDeck(r){const d=[];for(const k of KS){const a=shuffle([0,1,2,3,4,5],r).slice(0,2);for(const i of a)d.push(k+i)}const g={};d.forEach((x,i)=>g[x]=[0,1,2,3,5,0,1,4,2,0,3,1][(i*5+(r()*3|0))%12]);return{d,g}}
const mine=(id,n)=>{const k=id.slice(0,-1),i=+id.slice(-1),st=stage(n||0),b=BASE[i]+BONUS[st];return{id:uid(),key:id,k,i,ks:[k],st,p:b,b,n:KIND[k][i]}};
/* the hit on the table: every card makes it jump more than the last one did */
const heat=n=>n<1?0:Math.round(1+n*n*T.ht);
function foeDeck(f,rank,r){const F=FOES[f],up=Math.floor(T.p0+rank*T.lift),L=F.c.concat(F.c);return shuffle(L.map(([n,pic,p,wk,ks])=>({id:uid(),foe:1,n,pic,ks,w:ks?n:0,p:p+up,b:p+up,wk:[...wk].map(x=>CODE[x]),st:Math.min(3,Math.floor(rank/6))})),r)}
function start(o){const r=o.rnd||Math.random,f=o.rank%6,hp=Math.round(FOES[f].hp*T.hh*Math.pow(T.hr,o.rank)),mx=T.mhp+Math.floor(o.rank*.8);
  const S={rank:o.rank,f,cl:o.cl,t:0,over:0,big:0,long:0,played:{},first:!!o.first,grow:o.grow,turn:'he',lead:'he',n:0,frozen:0,fog:0,charge:0,
   me:{hp:mx,max:mx,cap:T.cap+(o.cl==='sage'?1:0),hand:[],used:[],pile:[],tot:0,deck:shuffle(o.deck.map(id=>{const c=mine(id,o.grow[id]),n=(o.gear||{})[c.k]||0;c.p+=n;c.b+=n;return c}),r)},he:{hp,max:hp,cap:T.cap,hand:[],used:[],pile:[],tot:0,deck:foeDeck(f,o.rank,r)}};
  if(o.first)teach(S);take(S.me,T.start+(o.cl==='sage'?1:0),r);take(S.he,T.start,r);return S}
/* the first hand: a card that gets past him, and a pair that turns it round */
function teach(S){const D=S.me.deck,pull=k=>D.splice(D.findIndex(c=>c.k===k),1)[0];S.me.deck=['work','body','rest','mind','people'].map(pull).concat(D);const H=S.he.deck,get=n=>H.splice(H.findIndex(c=>c.n===n),1)[0];S.he.deck=['Coin Spit','Swallow','Gold Skin','Ooze','Gulp'].map(get).concat(H)}
function take(X,n,r){const g=[];for(let i=0;i<n&&X.hand.length<X.cap;i++){if(!X.deck.length){X.deck=shuffle(X.used,r||Math.random);X.used=[]}if(!X.deck.length)break;const c=X.deck.shift();X.hand.push(c);g.push(c)}return g}
const topOf=X=>X.pile[X.pile.length-1];
const match=(S,c)=>{const t=topOf(S.he);return!!(t&&t.wk&&!S.fog&&c.ks.some(k=>t.wk.includes(k)))};
const worth=(S,c)=>c.p*(match(S,c)?(S.cl==='titan'?3:2):1)*(S.cl==='star'&&!S.me.pile.length?2:1);
const fit=(a,b)=>!a||!b||a===b||a.k===b.k?null:WS.find(w=>WORD[w].includes(a.k)&&WORD[w].includes(b.k))||null;
function sum(X){X.tot=X.pile.reduce((a,c)=>a+c.v,0)+(X.bonus||0);return X.tot}
function lay1(S,w,c,v){const X=S[w];X.hand.splice(X.hand.indexOf(c),1);c.v=v;X.pile.push(c);S.n++;sum(X)}
function grew(S,c,ev){S.played[c.key]=(S.played[c.key]||0)+1;const n=S.grow[c.key]=(S.grow[c.key]||0)+1,st=stage(n);if(st>c.st){const up=BONUS[st]-BONUS[c.st];c.st=st;c.p+=up;c.b+=up;ev.push({t:'up',st,n:c.n})}}
/* your moves: one card, or two that fit as a power-up, or stop */
function play(S,c){const R={ev:[]};grew(S,c,R.ev);R.v=worth(S,c);R.m=match(S,c);lay1(S,'me',c,R.v);pass(S);return R}
const drop1=X=>{const c=X.pile.pop();if(c){delete c.v;c.p=c.b}sum(X);return c};
function power(S,a,b,r){const w=fit(a,b),R={w,ev:[]},X=S.me,Y=S.he;if(!w)return null;grew(S,a,R.ev);grew(S,b,R.ev);const va=worth(S,a),mb=worth(S,b);R.va=va;R.vb=mb;lay1(S,'me',a,va);lay1(S,'me',b,mb);if(S.cl==='maker'){X.bonus=(X.bonus||0)+5;sum(X)}
  if(w==='Strong'&&Y.pile.length){R.c={...topOf(Y)};Y.used.push(drop1(Y))}
  if(w==='Calm'){S.frozen=1}
  if(w==='Skill'){R.from=X.tot;X.bonus=(X.bonus||0)+X.tot;sum(X)}
  if(w==='Paid')R.got=take(X,X.cap,r).length;
  if(w==='Give'&&Y.pile.length){const c=topOf(Y);R.c={...c};Y.pile.pop();sum(Y);X.pile.push({...c,given:1});sum(X)}
  if(w==='Team'){R.hit=Math.ceil(X.tot*.4);Y.hp=Math.max(0,Y.hp-R.hit);S.big=Math.max(S.big,R.hit);if(!Y.hp)S.over=1}
  X.word=w;pass(S);return R}
function pass(S){S.long=Math.max(S.long,S.n);if(S.me.tot>S.he.tot)S.turn='he'}
const stuck=S=>S.turn==='me'&&!S.me.hand.length;
/* the clash is over: w lost it */
function settle(S,w,r){const h0=heat(S.n),h=w==='me'&&S.cl==='monk'?Math.ceil(h0/2):h0,X=S[w];X.hp=Math.max(0,X.hp-h);if(w==='he')S.big=Math.max(S.big,h);if(X.hp<=0)S.over=w==='he'?1:-1;const R={w,h,n:S.n};
  for(const q of['me','he']){const Y=S[q];for(const c of Y.pile)if(!c.given){delete c.v;c.p=c.b;Y.used.push(c)}else{delete c.v;delete c.given;S.he.used.push(c)}Y.pile=[];Y.tot=0;Y.bonus=0;Y.word=''}
  S.n=0;S.frozen=0;S.fog=0;S.t++;S.hd=0;if(S.over)return R;if(S.cl==='tycoon')S.me.hand.forEach(c=>c.p<c.b+5&&c.p++);S.charge=Math.min(3,S.charge+1);
  R.got=take(S.me,Math.max(T.md,3-S.me.hand.length),r);R.hgot=take(S.he,Math.max(T.draw,3-S.he.hand.length),r);S.lead=S.lead==='he'?'me':'he';S.turn=S.lead;return R}
/* how each villain thinks. He only knows his own hand and what is on the table */
function heMove(S,r){const X=S.he,Y=S.me,H=X.hand.slice().sort((a,b)=>a.p-b.p),k=FOES[S.f].k,need=Y.tot-X.tot,h=heat(S.n),mine=X.pile.length;
  if(S.frozen)return{t:'frozen'};if(!H.length)return{t:'stop'};
  if(!S.n&&S.first&&!S.t)return{t:'card',c:H.find(c=>c.n==='Coin Spit')||H[0]};if(!S.n){const c=k==='warden'?H[0]:k==='hustle'?H[H.length-1]:k==='you'?H[Math.min(1,H.length-1)]:H[r()*Math.min(3,H.length)|0];return{t:'card',c}}
  if(S.charge>=3&&!S.hd&&(h>=7||need>H[H.length-1].p)){const can=k==='warden'?X.tot*2>=Y.tot-6&&X.tot>4:k==='social'?H.length<=3:k==='mind'?1:Y.pile.length>0;if(can)return{t:'power'}}
  const sumH=H.reduce((a,c)=>a+c.p,0),dying=h>=X.hp;if(sumH<=need&&!dying)return{t:'stop'};if(sumH<=need)return{t:'stop'};
  const one=H.find(c=>c.p>need);let nerve;
  if(k==='leak')nerve=mine<2?.8:.18;else if(k==='warden')nerve=h>=7?.95:.75;else if(k==='social')nerve=H.length>=4?.95:mine>=2?.6:.25;else if(k==='hustle')nerve=1;else if(k==='mind')nerve=.35+r()*.6;else nerve=one?.55+h*.05:.3+h*.045;
  if(!one)nerve*=k==='hustle'?1:.62;if(dying||S.first&&!S.t&&mine<2)nerve=1;if(X.nv===undefined||X.nvn!==S.n){X.nv=r();X.nvn=S.n}if(X.nv>nerve)return{t:'stop'};
  if(k==='warden')return{t:'card',c:h>=7||!one?H[H.length-1]:one};if(one)return{t:'card',c:one};return{t:'card',c:H[H.length-1]}}
/* he does one thing; the screen shows it, then asks again until it is your turn or he stops */
function heDo(S,r){const m=heMove(S,r),X=S.he,Y=S.me,R={...m};
  if(m.t==='card'){lay1(S,'he',m.c,m.c.p);X.nvn=-1;if(X.tot>Y.tot||S.n===1){S.turn='me'}else X.nvn=S.n,X.nv=0;return R}
  if(m.t==='power'){S.charge=0;S.hd=1;const k=FOES[S.f].k;R.name=FOES[S.f].pw[0];R.say=FOES[S.f].pw[1];if(k==='leak'||k==='you'){const c=topOf(Y);R.c={...c};drop1(Y);(c.given?X.used:Y.used).push(c);delete c.given}
    if(k==='warden'){R.from=X.tot;X.bonus=(X.bonus||0)+X.tot;sum(X)}if(k==='social')R.got=take(X,X.cap,r).length;if(k==='hustle'){const c=topOf(Y);R.c={...c};drop1(Y);if(!c.given)Y.hand.push(c);else{delete c.given;X.used.push(c)}}if(k==='mind')S.fog=1;
    X.nvn=S.n;X.nv=0;if(X.tot>Y.tot)S.turn='me';return R}
  return R}
if(typeof module!=='undefined')module.exports={T,KS,WS,WORD,FOES,CLASS,GEAR,gearOf,makeDeck,start,play,power,settle,heDo,fit,match,worth,stage,heat,top:topOf};
