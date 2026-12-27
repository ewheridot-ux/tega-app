/* ===================== b458: THE CLASH, the nightly fight (the user's call, Dec 26). Rules only, no screen, so tests can play it by themselves.
   Cards pile up on both sides. Get past his total and he has to answer; get stuck and you take the hit, and every card on the table makes the hit bigger.
   Each colour does one small thing as it lands. Two cards that fit are a combo: one move bigger than both. His hand is hidden, his habit isn't.
   A night lasts until you are out of cards (b469: it used to stop after three clashes, with cards still in your hand; the user: "it's not fair"). His health and yours last all week.
   A goal you finished is a gold card: any colour, and it takes a share of his whole health (gv) as it lands. Your day streak is a flame (fl): it adds to every hit you land. ===================== */
const K6E=(()=>{
const KS=['body','rest','mind','work','money','people'],KNAME={body:'Body',rest:'Rest',mind:'Mind',work:'Work',money:'Money',people:'People'};
const VERB={body:'punches him for 2',rest:'heals you 2',mind:'shows one of his cards',work:'+1 for each card you have down',money:'draws a card',people:'your next card gets +3'};
const WORD={Strong:['body','rest'],Calm:['rest','mind'],Skill:['mind','work'],Paid:['work','money'],Give:['money','people'],Team:['people','body']},WS=Object.keys(WORD);
const WSAY={Strong:'smashes his last card',Calm:'freezes him: no answer',Skill:'doubles your total',Paid:'refills your hand',Give:'takes his last card',Team:'all your cards hit him now'};
const CLASS={titan:'His weak colors count triple',monk:'Losing a clash costs you half',sage:'You hold one more card',maker:'Your combos land 5 harder',star:'Your first card in a clash counts double',tycoon:'Cards you hold back grow every clash'};
/* c: his cards [name, picture, number, the two colours it is weak to]. ai: how he thinks. t: the habit you can learn. pw: [his power, what it does, effect] */
const C5=(a,b,c,d,e)=>[a,b,c,d,e].map((x,i)=>[x[0],i,x[1],x[2]]);
const FOES={
 leak:{ai:'leak',t:'Backs off early',pw:['Gulp','eats your last card','eat'],c:C5(['Coin Spit',3,'mr'],['Gulp',4,'bk'],['Gold Skin',4,'wp'],['Ooze',3,'bm'],['Swallow',6,'rk'])},
 warden:{ai:'warden',t:'Saves his biggest for last',pw:['Full Armor','doubles his total','double'],c:C5(['Shield Wall',3,'mk'],['Iron Fist',6,'rp'],['Lockdown',3,'wm'],['Heavy Boot',4,'pk'],['Full Armor',8,'bw'])},
 social:{ai:'social',t:'Waits until his hand is full',pw:['Long Night','refills his hand','refill'],c:C5(['Dark Root',3,'bw'],['Green Flame',5,'rk'],['Old Bones',3,'bp'],['Thorn Crown',4,'mp'],['Long Night',7,'rw'])},
 hustle:{ai:'hustle',t:'Never backs off',pw:['Web','your last card goes back to your hand','web'],c:C5(['Quick Bite',4,'bk'],['Web Shot',5,'wr'],['Skitter',4,'pm'],['Venom',5,'rm'],['Pounce',7,'bw'])},
 mind:{ai:'mind',t:'You never know with him',pw:['Whiteout','colors stop counting','fog'],c:C5(['Cold Mist',4,'bp'],['Creep',3,'mk'],['Whiteout',8,'wr'],['Chill',5,'pr'],['Thick Air',6,'bw'])},
 datum:{ai:'warden',t:'Slow, then heavy',pw:['Meltdown','burns a third of your total','burn'],c:C5(['Pebble',2,'wb'],['Hot Rock',4,'rm'],['Magma Fist',6,'rk'],['Slab',5,'wp'],['Eruption',8,'rb'])},
 content:{ai:'you',t:'Copies what works',pw:['Repost','copies your best card','copy'],c:C5(['Scroll',3,'mb'],['Bait',4,'rm'],['Dislike',4,'pw'],['Ratio',5,'kp'],['Shadowban',7,'wp'])},
 frost:{ai:'mind',t:'Colder every clash',pw:['Deep Freeze','no combos this clash','ice'],c:C5(['Snowfall',3,'br'],['Icicle',5,'bw'],['Black Ice',4,'mp'],['North Wind',5,'rk'],['Avalanche',8,'bp'])},
 thorn:{ai:'social',t:'Lets it grow, then snaps shut',pw:['Regrow','heals what is on the table','regrow'],c:C5(['Bud',3,'mw'],['Thorn',5,'bk'],['Vine Grip',4,'wr'],['Poison Petal',5,'rm'],['Overgrown',8,'bw'])},
 sun:{ai:'hustle',t:'Never lets up',pw:['Scorch','burns a third of your total','burn'],c:C5(['Glare',4,'rm'],['Heatwave',5,'rp'],['Dry Spell',4,'kw'],['Sunburn',5,'mr'],['High Noon',8,'rb'])},
 reaper:{ai:'you',t:'Takes what you leave out',pw:['Reap','takes your last two cards','reap'],c:C5(['Rusty Sickle',3,'wk'],['Crow',4,'pm'],['Cut Down',5,'bw'],['Cold Barn',5,'rk'],['Harvest Moon',8,'mk'])},
 oldyear:{ai:'you',t:'Always almost beats you',pw:['Almost','you fall just short of him','almost'],c:C5(['Next Week',4,'bw'],['Forgot',4,'mk'],['Too Late',5,'mr'],['Same Again',6,'pw'],['Almost',8,'bk'])},
 stinger:{ai:'hustle',t:'Never backs off',pw:['Sting','eats your last card','eat'],c:C5(['Buzz',4,'mp'],['Sugar',4,'bk'],['Swarm',5,'wr'],['Sting',6,'rm'],['Queen',7,'kb'])},
 drake:{ai:'warden',t:'Saves his biggest for last',pw:['Hoard','doubles his total','double'],c:C5(['Claw',4,'rb'],['Tail',5,'mp'],['Smoke',3,'wm'],['Wingbeat',5,'kr'],['Fire',8,'rp'])},
 you:{ai:'you',t:'Fights like you do',pw:['Strong','smashes your last card','eat'],c:C5(['Strong',6,'mw'],['Calm',5,'bk'],['Skill',5,'pr'],['Give',6,'bm'],['Team',7,'wk'])}};
const CODE={b:'body',r:'rest',m:'mind',w:'work',k:'money',p:'people'};
const T={clashes:99,ht:.25,mhp:40,cap:6,draw:3,md:2,start:5,verbHit:2,verbHeal:2,next:3};
let U=1;const setU=n=>{U=n},shuffle=(a,r)=>{for(let i=a.length-1;i>0;i--){const j=r()*(i+1)|0;[a[i],a[j]]=[a[j],a[i]]}return a};
/* the hit on the table: every card makes it jump more than the last one did */
const heat=n=>n<1?0:Math.round(1+n*n*T.ht);
const has=(S,x)=>(S.rl||[]).includes(x);
/* o: f villain, cl class, rl relics, deck [{key,k,p,n,...}] in the order it is dealt, hp, max, fhp, fmax, lift = how strong his cards are, hers = his own cards (last year's you) */
function start(o){const r=o.rnd||Math.random,F=FOES[o.f]||FOES.leak,up=Math.round(o.lift||0),card=([n,pic,p,wk,x])=>({id:U++,foe:1,n,pic,p:Math.max(1,p+up),b:Math.max(1,p+up),wk:[...wk].map(c=>CODE[c]),...(x||{})}),src=o.his||F.c;
  const S={f:FOES[o.f]?o.f:'leak',cl:o.cl||'',rl:o.rl||[],t:0,max:o.clashes||T.clashes,over:0,big:0,long:0,combos:0,dealt:0,played:[],first:!!o.first,noPow:!!o.noPow,hide:o.hide||0,fl:o.fl||0,turn:'he',lead:'he',n:0,frozen:0,fog:0,ice:0,charge:0,
   me:{hp:o.hp,max:o.max||T.mhp,cap:T.cap+(o.cl==='sage'?1:0),hand:[],used:[],pile:[],tot:0,next:0,deck:o.deck.map(c=>({...c,id:U++,b:c.p}))},he:{hp:o.fhp,max:o.fmax,cap:T.cap,hand:[],used:[],pile:[],tot:0,deck:shuffle([...src,...src].map(card),r)}};
  if(has(S,'sundial'))S.turn=S.lead='me';if(o.first)teach(S);take(S.me,T.start+(o.cl==='sage'?1:0)+(has(S,'seed')?1:0),r);take(S.he,T.start,r);if(has(S,'lamp')&&S.he.hand[0])S.he.hand[0].seen=1;S.dbl=o.off&&has(S,'hearth')?1:0;return S}
/* the very first fight opens with a small card of his, so your first answer always works */
function teach(S){const H=S.he.deck,i=H.reduce((b,c,j)=>c.p<H[b].p?j:b,0);H.unshift(H.splice(i,1)[0])}
function take(X,n,r){const g=[];for(let i=0;i<n&&X.hand.length<X.cap;i++){if(!X.deck.length){if(!X.used.length||!X.used[0].foe)break;X.deck=shuffle(X.used,r||Math.random);X.used=[]}const c=X.deck.shift();X.hand.push(c);g.push(c)}return g}
const topOf=X=>X.pile[X.pile.length-1];
const match=(S,c)=>{const t=topOf(S.he);return!!(t&&t.wk&&!S.fog&&(c.gold||t.wk.includes(c.k)))};
const worth=(S,c)=>{const n=S.me.pile.length,l=topOf(S.me);let m=match(S,c)?(S.cl==='titan'?3:2):1;if(S.cl==='star'&&!n)m*=2;if(S.dbl)m*=2;if(has(S,'banner')&&!S.ban&&c.k==='work')m*=2;return c.p*m+(c.k==='work'?n:0)+(S.me.next||0)+(has(S,'twin')&&l&&l.k===c.k?3:0)};
/* a gold card fits anything: each colour has the one combo it makes with it */
const GF={body:'Team',rest:'Strong',mind:'Calm',work:'Skill',money:'Paid',people:'Give'};
const fit=(a,b)=>!a||!b||a===b?null:a.gold||b.gold?(a.gold&&b.gold?'Skill':GF[a.gold?b.k:a.k]):a.k===b.k?null:WS.find(w=>WORD[w].includes(a.k)&&WORD[w].includes(b.k))||null;
function sum(X){X.tot=Math.max(0,X.pile.reduce((a,c)=>a+c.v,0)+(X.bonus||0));return X.tot}
function lay1(S,w,c,v){const X=S[w];X.hand.splice(X.hand.indexOf(c),1);c.v=v;X.pile.push(c);S.n++;if(w==='me'){S.played.push(c.key);X.next=0;S.dbl=0;if(c.k==='work')S.ban=1}sum(X)}
const dmg=(S,n)=>{const x=Math.max(1,Math.round(n*(1-S.hide))),d=Math.min(S.he.hp,x);S.he.hp-=d;S.dealt+=d;S.big=Math.max(S.big,d);if(!S.he.hp)S.over=1;return d};
/* b468: the Gold Watch makes a goal's card hit half again as hard */
const goldHit=(S,c)=>S.he.max*(c.gv||.1)*(has(S,'watch')?1.5:1);
const cure=(S,n)=>{const h=Math.min(S.me.max-S.me.hp,n);S.me.hp+=h;return h};
/* one card: it lands, then does its small thing */
function play(S,c,r){const R={v:worth(S,c),m:match(S,c)};lay1(S,'me',c,R.v);const X=S.me;if(c.gold)R.gold=dmg(S,goldHit(S,c));
  if(c.k==='body')R.hit=dmg(S,T.verbHit);if(c.k==='rest')R.heal=cure(S,T.verbHeal*(has(S,'bowl')?2:1));if(c.k==='mind'){const h=S.he.hand.filter(x=>!x.seen);if(h.length){const q=h[(r||Math.random)()*h.length|0];q.seen=1;R.peek=q.id}}if(c.k==='money')R.got=take(X,1,r).length;if(c.k==='people'){X.next=T.next;R.next=1}
  pass(S);return R}
const drop1=X=>{const c=X.pile.pop();if(c){delete c.v;c.p=c.b}sum(X);return c};
const combo=(S,a,b)=>S.ice?null:fit(a,b);
function power(S,a,b,r){const w=combo(S,a,b),R={w},X=S.me,Y=S.he;if(!w)return null;const va=worth(S,a);R.va=va;lay1(S,'me',a,va);const vb=worth(S,b);R.vb=vb;lay1(S,'me',b,vb);S.combos++;for(const c of[a,b])if(c.gold)R.gold=(R.gold||0)+dmg(S,goldHit(S,c));if(S.cl==='maker'){X.bonus=(X.bonus||0)+5;sum(X)}
  if(w==='Strong'&&Y.pile.length){R.c={...topOf(Y)};Y.used.push(drop1(Y));if(has(S,'belt')&&Y.pile.length)Y.used.push(drop1(Y))}
  if(w==='Calm')S.frozen=1;
  if(w==='Skill'){R.from=X.tot;X.bonus=(X.bonus||0)+X.tot;sum(X);if(has(S,'quill'))take(X,1,r)}
  if(w==='Paid'){R.got=take(X,Math.min(3,X.cap),r).length;if(has(S,'purse'))R.heal=cure(S,4)}
  if(w==='Give'&&Y.pile.length){for(let i=0;i<(has(S,'seal')?2:1)&&Y.pile.length;i++){const c=topOf(Y);R.c=R.c||{...c};Y.pile.pop();sum(Y);X.pile.push({...c,given:1});sum(X)}}
  if(w==='Team')R.hit=dmg(S,Math.ceil(X.tot*(has(S,'spot')?.45:.3)));
  X.word=w;pass(S);return R}
function pass(S){S.long=Math.max(S.long,S.n);if(S.me.tot>S.he.tot)S.turn='he'}
const heatMe=S=>S.cl==='monk'?Math.ceil(heat(S.n)/2):heat(S.n);
/* what he takes if you win it: the flame is on your side only */
/* b468: Last Round, every third clash */
const lastR=S=>has(S,'wraps')&&S.t%3===2;
const heatHe=S=>S.n?Math.ceil((heat(S.n)+(S.fl||0))*(lastR(S)?1.5:1)):0;
/* the clash is over: w lost it */
function settle(S,w,r){const h=w==='me'?heatMe(S):heat(S.n),R={w,n:S.n,h};if(w==='he')R.h=dmg(S,heatHe(S));else{S.me.hp=Math.max(0,S.me.hp-h);if(!S.me.hp&&has(S,'wind')&&!S.wu){S.me.hp=1;S.wu=1;R.wind=1}if(!S.me.hp)S.over=-1}
  for(const q of['me','he']){const Y=S[q];for(const c of Y.pile)if(!c.given){delete c.v;delete c.seen;c.p=c.b;Y.used.push(c)}else{delete c.v;delete c.given;delete c.seen;S.he.used.push(c)}Y.pile=[];Y.tot=0;Y.bonus=0;Y.word=''}
  S.n=0;S.frozen=S.fog=S.ice=S.hd=0;S.me.next=0;S.t++;if(!S.over&&S.t>=S.max)S.over=2;if(S.over)return R;if(S.cl==='tycoon')S.me.hand.forEach(c=>c.p<c.b+5&&c.p++);S.charge=Math.min(3,S.charge+1);
  R.got=take(S.me,Math.max(T.md,3-S.me.hand.length),r);R.hgot=take(S.he,Math.max(T.draw,3-S.he.hand.length),r);if(has(S,'lamp')&&!S.he.hand.some(c=>c.seen)&&S.he.hand[0])S.he.hand[0].seen=1;S.lead=has(S,'sundial')?'me':S.lead==='he'?'me':'he';S.turn=S.lead;if(!S.me.hand.length)S.over=2;return R}
/* how each villain thinks. He only knows his own hand and what is on the table */
function heMove(S,r){const X=S.he,Y=S.me,H=X.hand.slice().sort((a,b)=>a.p-b.p),k=FOES[S.f].ai,pf=FOES[S.f].pw[2],need=Y.tot-X.tot,h=heat(S.n),mine=X.pile.length;
  if(S.frozen)return{t:'frozen'};if(!H.length)return{t:'stop'};
  if(!S.n&&S.first&&!S.t)return{t:'card',c:H[0]};if(!S.n){const c=k==='warden'?H[0]:k==='hustle'?H[H.length-1]:k==='you'?H[Math.min(1,H.length-1)]:H[r()*Math.min(3,H.length)|0];return{t:'card',c}}
  if(S.charge>=2&&!S.hd&&!S.noPow&&(h>=6||need>H[H.length-1].p)){const can=pf==='double'?X.tot*2>=Y.tot-6&&X.tot>4:pf==='refill'?H.length<=3:pf==='fog'||pf==='ice'||pf==='regrow'?1:Y.pile.length>0;if(can)return{t:'power'}}
  const sumH=H.reduce((a,c)=>a+c.p,0),dying=h>=X.hp;if(sumH<=need)return{t:'stop'};
  const one=H.find(c=>c.p>need);let nerve;
  if(k==='leak')nerve=mine<2?.85:.32;else if(k==='warden')nerve=h>=7?.95:.75;else if(k==='social')nerve=H.length>=4?.95:mine>=2?.6:.25;else if(k==='hustle')nerve=1;else if(k==='mind')nerve=.35+r()*.6;else nerve=one?.55+h*.05:.3+h*.045;
  if(!one)nerve*=k==='hustle'?1:.62;if(dying||S.first&&!S.t&&mine<2)nerve=1;if(X.nv===undefined||X.nvn!==S.n){X.nv=r();X.nvn=S.n}if(X.nv>nerve)return{t:'stop'};
  if(k==='warden')return{t:'card',c:h>=7||!one?H[H.length-1]:one};if(one)return{t:'card',c:one};return{t:'card',c:H[H.length-1]}}
/* he does one thing; the screen shows it, then asks again until it is your turn or he stops */
function heDo(S,r){const m=heMove(S,r),X=S.he,Y=S.me,R={...m};
  if(m.t==='card'){lay1(S,'he',m.c,m.c.p);X.nvn=-1;if(X.tot>Y.tot||S.n===1){S.turn='me'}else{X.nvn=S.n;X.nv=0}return R}
  if(m.t==='power'){S.charge=0;S.hd=1;const [name,say,e]=FOES[S.f].pw;R.name=name;R.say=say;const eat=()=>{const c=topOf(Y);if(!c)return;R.c=R.c||{...c};drop1(Y);(c.given?X.used:Y.used).push(c);delete c.given};
    if(e==='eat')eat();if(e==='reap'){eat();eat()}if(e==='double'){R.from=X.tot;X.bonus=(X.bonus||0)+X.tot;sum(X)}if(e==='refill')R.got=take(X,X.cap,r).length;if(e==='web'){const c=topOf(Y);R.c={...c};drop1(Y);if(!c.given)Y.hand.push(c);else{delete c.given;X.used.push(c)}}if(e==='fog')S.fog=1;if(e==='ice')S.ice=1;
    if(e==='burn'){Y.bonus=(Y.bonus||0)-Math.ceil(Y.tot/3);sum(Y)}if(e==='regrow'){const q=Math.min(X.max-X.hp,heat(S.n));X.hp+=q;S.dealt-=q;R.heal=q}if(e==='almost'){Y.bonus=(Y.bonus||0)-(Y.tot-Math.max(0,X.tot-1));sum(Y)}if(e==='copy'){const c=Y.pile.slice().sort((a,b)=>b.v-a.v)[0];if(c){X.bonus=(X.bonus||0)+c.v;sum(X);R.cp=c.v}}
    X.nvn=S.n;X.nv=0;if(X.tot>Y.tot)S.turn='me';return R}
  return R}
/* somebody plays the night without a screen. how: 'tap' (anything that lights up), 'plain' (no combos), 'play' (what most people do), 'think' */
function auto(S,how,r){r=r||Math.random;let g=0;while(!S.over&&g++<400){if(how!=='tap'&&!S.n&&S.t&&S.me.hp<=12){S.over=2;S.left=1;break}if(S.turn==='he'){const m=heDo(S,r);if(m.t==='stop'||m.t==='frozen')settle(S,'he',r);continue}
   const H=S.me.hand;if(!H.length){if(!S.n){S.over=2;break}settle(S,'me',r);continue}const need=S.he.tot-S.me.tot,h=heat(S.n),W=H.slice().sort((a,b)=>worth(S,a)-worth(S,b)),one=W.find(c=>worth(S,c)>need),P=[];for(let i=0;i<H.length;i++)for(let j=i+1;j<H.length;j++){const w=combo(S,H[i],H[j]);if(w)P.push([H[i],H[j],w])}const open=!S.n,pv=p=>worth(S,p[0])+worth(S,p[1]),tp=topOf(S.he)||{v:0};
   if(how==='tap'){if(!open&&r()<.2){settle(S,'me',r);continue}if(P.length&&r()<.3)power(S,...P[r()*P.length|0].slice(0,2),r);else play(S,H[r()*H.length|0],r);continue}
   if(open){play(S,W[0],r);continue}
   if(how==='plain'){if(one&&!(h<3&&worth(S,one)>9))play(S,one,r);else settle(S,'me',r);continue}
   const U2=P.filter(p=>{const v=pv(p),w=p[2];return w==='Paid'?v>need-2:v>need-(w==='Strong'?tp.v:w==='Give'?2*tp.v:w==='Skill'?S.me.tot+v:0)}).sort((a,b)=>pv(a)-pv(b));
   if(how==='play'){if(one&&(!U2.length||r()<.6))play(S,one,r);else if(U2.length){const p=U2[r()*U2.length|0];power(S,p[0],p[1],r)}else settle(S,'me',r);continue}
   /* thinks: how many cards does he hold, is this one worth it */
   const him=S.he.hand.length,sz=4.5+(tp.p||4)*.35,val=(cards,lead,froz,x)=>{const hh=heat(S.n+cards),win=froz?1:Math.min(.97,Math.max(.06,.2+lead/(sz*2.2)+(him<=1?.45:him===2?.25:him===3?.08:-.04)));return win*hh*(S.he.hp<=hh?5:1)-(1-win)*hh*.8*(S.me.hp<=hh?4:1)-cards*1.2+x};let best=null,bv=-heatMe(S)*(S.me.hp<=h?9:1);
   for(const c of W){const l=worth(S,c)-need;if(l>0){const v=val(1,l,0,(c.k==='body'?2:c.k==='money'?1.5:c.k==='rest'?1:.5)-worth(S,c)*.1);if(v>bv){bv=v;best=()=>play(S,c,r)}}}
   for(const p of P){const w=p[2],t=pv(p);let l=t-need,x=0;if(w==='Strong')l+=tp.v;if(w==='Give')l+=2*tp.v;if(w==='Skill')l+=S.me.tot+t;if(w==='Paid')x=4;if(w==='Team'){x=Math.ceil((S.me.tot+t)*.3);if(x>=S.he.hp)x=99}if(l>0||w==='Team'&&x>90){const v=val(2,l,w==='Calm',x);if(v>bv){bv=v;best=()=>power(S,p[0],p[1],r)}}}
   if(best)best();else settle(S,'me',r)}
  if(!S.over)S.over=2;return S}
return{T,KS,KNAME,VERB,WS,WORD,WSAY,CLASS,FOES,start,take,play,power,settle,heDo,fit,combo,match,worth,heat,heatMe,heatHe,top:topOf,auto,setU}})();
