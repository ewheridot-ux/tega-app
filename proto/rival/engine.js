/* CARD AGAINST CARD. You have a hand, he has a hand, and you can see his.
   Each side has one card out front. Send a card, it fights his. The stronger one stays standing with what it has left,
   and whatever gets through hits the owner. His cards show the colours they are weak to: match one and you hit double.
   A card grows every time you play it: + then ++ then a star. */
const KS=['body','rest','mind','work','money','people'],KNAME={body:'Body',rest:'Rest',mind:'Mind',work:'Work',money:'Money',people:'People'};
const KIND={body:['Walk','Bike ride','Swim','Morning run','Basketball','Leg day'],rest:['Stretched','Tidied up','Yoga','Meditated','Quiet night','Slept 8 hours'],mind:['Journal','Read a book','Planned it','Studied','Wrote a page','Learned code'],work:['Took photos','Cooked dinner','Painted','Edited video','Posted a reel','Finished it'],money:['Budget','Cut a debt','Sent invoice','Side income','Saved $50','Paid the card'],people:['Went home','Called Dad','Baked a pie','Birthday','Dinner out','Date night']};
const BASE=[3,3,4,4,5,6],GROW=[4,12,30],STAGE=['','+','++','★'],BONUS=[0,1,3,5];
/* what each kind does, once, as it comes out */
const DOES={body:'strike',rest:'heal',mind:'draw',work:'grow',money:'guard',people:'again'};
const WORD={Strong:['body','rest'],Calm:['rest','mind'],Skill:['mind','work'],Paid:['work','money'],Give:['money','people'],Team:['people','body']},WS=Object.keys(WORD);
const CLASS={titan:{t:'Matching his weak color hits triple'},monk:{t:'Breaking a card heals you 3'},sage:{t:'You hold one more card'},maker:{t:'Combined cards come out +3'},star:{t:'Every third turn you play twice'},tycoon:{t:'Cards waiting in your hand grow'}};
/* his cards: name, picture, power, what it does, the two colours it is weak to */
/* what you wear: one colour's cards come out stronger. Won from villains */
const GEAR={phones:['rest',1],shades:['money',1],flowers:['people',1],ears:['body',1],wizard:['mind',1],mark:['work',1],crown:['all',1],halo:['rest',2]};
const gearOf=m=>{const o={};for(const x of[m.t,m.f])if(GEAR[x]){const[k,n]=GEAR[x];for(const q of k==='all'?['body','rest','mind','work','money','people']:[k])o[q]=(o[q]||0)+n}return o};
const SWITCH=3; /* wins before you may change class */
const FOES=[
 {k:'leak',n:'Gold Slime',hp:20,c:[['Coin Spit',0,3,'strike','mr'],['Gulp',1,4,'heal','bk'],['Gold Skin',2,4,'guard','wp'],['Ooze',3,3,'grow','bm'],['Swallow',4,6,'','rk']]},
 {k:'warden',n:'Iron Warden',hp:22,c:[['Shield Wall',0,4,'guard','mk'],['Iron Fist',1,6,'','rp'],['Lockdown',2,5,'guard','wm'],['Heavy Boot',3,5,'strike','pk'],['Full Armor',4,7,'','mw']]},
 {k:'social',n:'Hermit King',hp:22,c:[['Dark Root',0,3,'grow','bw'],['Green Flame',1,5,'strike','rk'],['Old Bones',2,4,'heal','bp'],['Thorn Crown',3,4,'grow','mp'],['Long Night',4,7,'','rw']]},
 {k:'hustle',n:'The Spider',hp:21,c:[['Quick Bite',0,3,'again','bk'],['Web Shot',1,5,'','wr'],['Skitter',2,3,'again','pm'],['Venom',3,4,'strike','rm'],['Pounce',4,7,'','bw']]},
 {k:'mind',n:'The Fog',hp:22,c:[['Cold Mist',0,4,'heal','bp'],['Creep',1,4,'grow','mk'],['Whiteout',2,6,'','wr'],['Chill',3,4,'strike','pr'],['Thick Air',4,5,'guard','bw']]},
 {k:'you',n:'You, last year',hp:26,c:null}];
const CODE={b:'body',r:'rest',m:'mind',w:'work',k:'money',p:'people'};
const LASTC=[['Strong',['body','rest'],7,'double','mw'],['Calm',['rest','mind'],6,'heal','bk'],['Skill',['mind','work'],5,'grow','pr'],['Give',['money','people'],6,'guard','bm'],['Team',['people','body'],4,'again','wk']];
const T={p0:2,pr:.4,hp:1.5,hr:1.04};
let U=1;const uid=()=>U++,setU=n=>{U=n};
const shuffle=(a,r)=>{for(let i=a.length-1;i>0;i--){const j=r()*(i+1)|0;[a[i],a[j]]=[a[j],a[i]]}return a};
const stage=n=>GROW.filter(g=>n>=g).length;
/* a made-up week: twelve things you did, some of them often */
function makeDeck(r){const d=[];for(const k of KS){const a=shuffle([0,1,2,3,4,5],r).slice(0,2);for(const i of a)d.push(k+i)}const g={};d.forEach((x,i)=>g[x]=[0,1,2,3,5,0,1,4,2,0,3,1][(i*5+(r()*3|0))%12]);return{d,g}}
const mine=(id,n)=>{const k=id.slice(0,-1),i=+id.slice(-1),st=stage(n||0),b=BASE[i]+BONUS[st];return{id:uid(),key:id,k,i,ks:[k],ab:DOES[k],st,p:b,b,n:KIND[k][i]}};
function foeCards(f,rank){const F=FOES[f],lift=T.p0+[-1,-1,1,0,0,-1][f]+Math.floor(rank*T.pr),L=F.c?F.c.map(([n,pic,p,ab,wk])=>({n,pic,p,ab,wk:[...wk].map(x=>CODE[x])})):LASTC.map(([n,ks,p,ab,wk])=>({n,w:n,ks,p,ab,wk:[...wk].map(x=>CODE[x])}));return L.concat(L.slice(0,4)).map(c=>({...c,id:uid(),foe:1,p:c.p+lift,b:c.p+lift,st:Math.min(3,Math.floor(rank/6))}))}
function start(o){const r=o.rnd||Math.random,f=o.rank%6,F=FOES[f],hp=Math.round(F.hp*T.hp*Math.pow(T.hr,o.rank));
  const S={rank:o.rank,f,cl:o.cl,t:0,over:0,played:{},grow:o.grow,big:0,
    me:{hp:30,max:30,front:null,hand:[],deck:shuffle(o.deck.map(id=>{const c=mine(id,o.grow[id]),n=(o.gear||{})[c.k]||0;c.p+=n;c.b+=n;return c}),r),used:[],cap:o.cl==='sage'?6:5,plays:1},
    he:{hp,max:hp,front:null,hand:[],deck:shuffle(foeCards(f,o.rank),r),used:[],cap:3,plays:1}};
  S.me.max=S.me.hp=30+Math.floor(o.rank*.8);
  take(S.me,S.me.cap,r);take(S.he,3,r);begin(S,'me',r,1);return S}
function take(X,n,r){let got=0;for(let i=0;i<n&&X.hand.length<X.cap+(X.over||0);i++){if(!X.deck.length){X.deck=shuffle(X.used,r||Math.random);X.used=[]}if(!X.deck.length)break;X.hand.push(X.deck.shift());got++}return got}
const rest=c=>{if(c.parts)return c.parts;c.p=c.b;delete c.tired;return[c]};
const str=c=>c.st||0;
/* the start of a side's turn: what is standing does its work, and a card comes in */
function begin(S,w,r,first){const X=S[w],c=X.front,ev=[];X.plays=1;X.hand.forEach(c=>delete c.tired);if(w==='me')S.t++;
  if(c&&!first){if(c.ab==='grow'){const n=(c.w?2:1)+(str(c)>1?1:0);c.p+=n;ev.push({t:'grow',n})}if(c.w==='Calm'){const n=Math.min(X.max-X.hp,Math.ceil(c.p/2));X.hp+=n;if(n)ev.push({t:'heal',n})}if(c.w==='Paid'){if(take(X,1,r))ev.push({t:'draw',n:1})}if(c.w==='Team'&&!c.foe)X.plays++}
  if(w==='me'){if(S.cl==='tycoon'&&!first)X.hand.forEach(c=>c.p<c.b+4&&c.p++);if(S.cl==='star'&&S.t%3===0)X.plays++}
  if(!first&&w==='me')take(X,1,r);return ev}
const fit=(a,b)=>{if(!a||!b||a.w||b.w||a.foe)return null;return WS.find(w=>WORD[w].includes(a.k)&&WORD[w].includes(b.k)&&a.k!==b.k)||null};
const WAB={Strong:'double',Calm:'calm',Skill:'grow',Paid:'paid',Give:'guard',Team:'team'};
/* a card comes out: alone, joined to the one standing, or in its place */
function send(S,w,c,r){const X=S[w],Y=S[w==='me'?'he':'me'],f=X.front,ev=[];X.hand.splice(X.hand.indexOf(c),1);X.plays--;
  if(w==='me'){S.played[c.key]=(S.played[c.key]||0)+1;const n=S.grow[c.key]=(S.grow[c.key]||0)+1,st=stage(n);if(st>c.st){const up=BONUS[st]-BONUS[c.st];c.st=st;c.p+=up;c.b+=up;ev.push({t:'up',st,n:c.n});for(const q of X.hand.concat(X.deck,X.used))if(q.key===c.key&&q.st<st){q.st=st;q.p+=up;q.b+=up}}}
  const word=fit(f,c);let on=c;
  if(word){on={id:uid(),w:word,ks:WORD[word],ab:WAB[word],n:word,p:f.p+c.p+(S.cl==='maker'?3:0),st:Math.max(f.st,c.st),parts:[f,c]};on.b=on.p;ev.push({t:'join',w:word})}
  else if(f){f.tired=1;X.hand.push(f);ev.push({t:'swap'})}
  X.front=on;const n=2+str(c);
  if(c.ab==='strike'){Y.hp=Math.max(0,Y.hp-n);ev.push({t:'strike',n})}
  if(c.ab==='heal'){const h=Math.min(X.max-X.hp,n+1);X.hp+=h;if(h)ev.push({t:'heal',n:h})}
  if(c.ab==='draw'){X.over=1;const g=take(X,1+(str(c)>2?1:0),r);X.over=0;if(g)ev.push({t:'draw',n:g})}
  if(c.ab==='again'&&X.hand.some(q=>!q.tired)){X.plays++;ev.push({t:'again'})}
  if(word==='Team'){X.plays++;ev.push({t:'again'})}
  if(Y.hp<=0)S.over=w==='me'?1:-1;return ev}
const guard=(c,n)=>c.ab==='guard'?(c.w&&!c.foe?Math.ceil(n/2):Math.max(0,n-2-str(c))):n;
const match=(a,b)=>!!(b&&b.wk&&a.ks&&a.ks.some(k=>b.wk.includes(k)));
/* the two in front fight */
function clash(S,w){const X=S[w],Y=S[w==='me'?'he':'me'],a=X.front,b=Y.front,R={w,dealt:0,took:0,thru:0};if(!a)return null;
  const m=w==='me'&&match(a,b);let k=1+(m?(S.cl==='titan'?2:1):0)+(a.ab==='double'?1:0);R.m=m;R.k=k;let d=a.p*k;
  if(!b){R.thru=d;R.open=1}else{d=guard(b,d);const back=guard(a,b.p*(w==='he'&&match(b,a)?2:1));R.dealt=d;R.took=back;R.thru=Math.max(0,d-b.p);b.p-=d;a.p-=back;
    if(b.p<=0){R.brokeB=1;Y.used.push(...rest(b));Y.front=null;if(w==='me'&&S.cl==='monk'){const h=Math.min(3,X.max-X.hp);X.hp+=h;R.heal=h}}
    if(a.p<=0){R.brokeA=1;X.used.push(...rest(a));X.front=null}}
  Y.hp=Math.max(0,Y.hp-R.thru);if(w==='me')S.big=Math.max(S.big,R.thru);if(Y.hp<=0)S.over=w==='me'?1:-1;return R}
/* he looks at what is standing and picks his best answer; he never hides it */
const cp=S=>({...S,played:{},grow:{...S.grow},me:side(S.me),he:side(S.he)}),side=X=>({...X,front:X.front&&{...X.front},hand:X.hand.map(c=>({...c})),deck:X.deck.map(c=>({...c})),used:X.used.map(c=>({...c}))});
const still=()=>.5;
function think(S){let best=null,bv=-1e9;for(const c of [null,...S.he.hand.filter(c=>!c.tired)]){const Q=cp(S);if(c)send(Q,'he',Q.he.hand.find(x=>x.id===c.id),still);const h0=S.me.hp,R=clash(Q,'he');
    if(!c&&!S.he.front)continue;const v=(h0-Q.me.hp)*1.5+(Q.he.front?Q.he.front.p:0)-(Q.me.front?Q.me.front.p*1.1:0)+(Q.he.hp-S.he.hp)*.6+(c&&c.ab==='grow'&&Q.he.front?2:0)-(c?c.p*.45:0)+(Q.over===-1?500:0);if(v>bv+1e-6){bv=v;best=c}}
  return best}
/* his whole turn: a list of steps to show */
function heGoes(S,r){const L=[{t:'begin',ev:begin(S,'he',r)}];let n=0;while(S.he.plays>0&&n++<4){const c=think(S);if(!c)break;const id=c.id;L.push({t:'send',c:{...c},ev:send(S,'he',S.he.hand.find(x=>x.id===id),r)});if(S.over)return L}
  if(S.he.front&&!S.over)L.push({t:'clash',R:clash(S,'he')});if(!S.over){take(S.he,1,r);L.push({t:'mine',ev:begin(S,'me',r)})}return L}
if(typeof module!=='undefined')module.exports={GEAR,gearOf,T,KS,KIND,GROW,STAGE,FOES,CLASS,WORD,makeDeck,start,send,clash,heGoes,begin,fit,match,cp,stage,think};
