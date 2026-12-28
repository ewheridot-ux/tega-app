/* ===================== b408: card looks — the v2 card frame, card backs, card art, and the shop's Looks + Rewards tabs ===================== */
/* b409: the SCULPTED card (5:7 like a real card). The border is the rarity — a moulded metal frame (lip, bright ridge, broad face, groove, inner lip):
   common = plain iron, square corners · rare = silver-blue, bright cut corners · epic = amethyst, notched corner plates + raised tabs · legendary = gold, flared corners, crests and a sweeping shine.
   Inside: class-coloured panel, name bar, art window, type line, parchment rules box. No icons inside the card. */
window.CF_CLS={STR:'#e8434f',DEX:'#f08a2c',INT:'#3f7cf0',CHA:'#e04fb8',WIS:'#8a5cf0',LUCK:'#2fb96a',X:'#8a8098'};
window.CF_NAME={STR:'STRENGTH',DEX:'DEXTERITY',INT:'INTELLECT',CHA:'CHARISMA',WIS:'WISDOM',LUCK:'FORTUNE',X:'ARMOR'};

const CF_MT={C:['#d4d7de','#a7acb7','#7b808c','#4f535d','#2c2f36'],R:['#ffffff','#d8eefa','#93c6e2','#4b87aa','#1c3c52'],E:['#fbeaff','#dcaaf8','#a86ce2','#6a32a8','#2e1050'],L:['#fffbe0','#ffe27a','#f2b63a','#a8701a','#4a2c04']};
function cfRR(x,y,w,h,o){ o=o||[3,2,1]; const n=o.length; let d=`M${x} ${y+n}`; for (let k=n-1;k>=0;k--) d+=`H${x+o[k]}V${y+k}`; d+=`H${x+w-o[0]}`; for (let k=0;k<n;k++) d+=`V${y+k+1}H${x+w-(o[k+1]||0)}`;
  d+=`V${y+h-n}`; for (let k=n-1;k>=0;k--) d+=`H${x+w-o[k]}V${y+h-k}`; d+=`H${x+o[0]}`; for (let k=0;k<n;k++) d+=`V${y+h-k-1}H${x+(o[k+1]||0)}`; return d+'Z'; }
function cfBorder(r){ const M=CF_MT[r]||CF_MT.C, W=100, H=140, O=.8, I=8.8, ring=(o,c,st)=>`<path d="${cfRR(o,o,W-2*o,H-2*o,st||[3,2,1])}" fill="${c}"/>`,
    four=f=>[[0,0,1,1],[W,0,-1,1],[0,H,1,-1],[W,H,-1,-1]].map(([x,y,a,b])=>`<g transform="translate(${x} ${y}) scale(${a} ${b})">${f}</g>`).join(''),
    mid=f=>[[50,0,1],[50,H,-1]].map(([x,y,v])=>`<g transform="translate(${x} ${y}) scale(1 ${v})">${f}</g>`).join('');
  let s=`<defs><clipPath id="bc"><path d="${cfRR(O,O,W-2*O,H-2*O,[3,2,1])} ${cfRR(I,I,W-2*I,H-2*I,[2,1])}" clip-rule="evenodd"/></clipPath></defs>`
    +ring(.8,M[4])+ring(1.6,M[2])+ring(2.4,M[0],[2,2,1])+ring(3.2,M[2],[2,1,1])+ring(6.2,M[4],[2,1])+ring(7,M[1],[2,1])
    +`<g clip-path="url(#bc)"><path d="M0 0H${W}L${W-I} ${I}H${I}Z" fill="#fff" opacity=".28"/><path d="M0 0L${I} ${I}V${H-I}L0 ${H}Z" fill="#fff" opacity=".17"/><path d="M${W} 0V${H}L${W-I} ${H-I}V${I}Z" fill="#000" opacity=".24"/><path d="M0 ${H}L${I} ${H-I}H${W-I}L${W} ${H}Z" fill="#000" opacity=".34"/></g>`;
  if (r==='R') s+=four(`<path d="M.8 .8H9L.8 9Z" fill="${M[4]}"/><path d="M1.6 1.6H7.4L1.6 7.4Z" fill="${M[0]}"/><path d="M1.6 7.4L7.4 1.6" stroke="#fff" stroke-width=".6"/>`);
  if (r==='E') s+=four(`<path d="M0 0H13V4H9V9H4V13H0Z" fill="${M[4]}"/><path d="M.8 .8H12.2V3.2H8.2V8.2H3.2V12.2H.8Z" fill="${M[2]}"/><path d="M.8 .8H12.2V2H2V12.2H.8Z" fill="${M[0]}"/><rect x="3.4" y="3.4" width="3.4" height="3.4" fill="${M[4]}"/><rect x="4.2" y="4.2" width="1.8" height="1.8" fill="${M[0]}"/>`)
    +mid(`<path d="M-12 0H12V5H8V9H-8V5H-12Z" fill="${M[4]}"/><path d="M-11.2 .8H11.2V4.2H7.2V8.2H-7.2V4.2H-11.2Z" fill="${M[2]}"/><path d="M-11.2 .8H11.2V2H-11.2Z" fill="${M[0]}"/>`);
  if (r==='L') s+=four(`<path d="M0 0H19V3L15 5V7H9L7 9V15H5L3 19H0Z" fill="${M[4]}"/><path d="M.8 .8H18V2.4L14.2 4.3V6.2H8.6L6.2 8.6V14.2H4.3L2.4 18H.8Z" fill="${M[2]}"/><path d="M.8 .8H18V1.8H1.8V18H.8Z" fill="${M[0]}"/><path d="M3.4 3.4H10L3.4 10Z" fill="${M[1]}"/><rect x="4.4" y="4.4" width="2.4" height="2.4" fill="${M[4]}"/>`)
    +mid(`<path d="M-16 0H16V4L12 6V9H5L3 12H-3L-5 9H-12V6L-16 4Z" fill="${M[4]}"/><path d="M-15.2 .8H15.2V3.5L11.2 5.5V8.2H4.6L2.6 11.2H-2.6L-4.6 8.2H-11.2V5.5L-15.2 3.5Z" fill="${M[2]}"/><path d="M-15.2 .8H15.2V2H-15.2Z" fill="${M[0]}"/><path d="M-2 4H2L3 6.5L0 9L-3 6.5Z" fill="${M[1]}"/>`)
    +`<defs><linearGradient id="sh" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#fff" stop-opacity="0"/><stop offset=".5" stop-color="#fff" stop-opacity=".8"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></linearGradient></defs><g clip-path="url(#bc)"><rect class="sw" x="-34" y="-10" width="20" height="${H+20}" fill="url(#sh)" transform="skewX(-18)"/></g>`;
  return s; }
function cfSvg(r,st){ const K=CF_CLS[st]||CF_CLS.X, Kl=mx(K,'#ffffff',.5), Kd=mx(K,'#0b0710',.42), P='#efe2c4', Pd='#dccaa4', W=100, H=140, I=8.8;
  const bar=(y,h)=>`<path d="${cfRR(10.6,y,78.8,h,[1])}" fill="#0b0710"/><path d="${cfRR(11.4,y+.8,77.2,h-1.6,[1])}" fill="${mx(K,P,.16)}"/><rect x="12.2" y="${y+.8}" width="75.6" height=".8" fill="#fff" opacity=".55"/><rect x="12.2" y="${y+h-1.6}" width="75.6" height=".8" fill="${Kd}" opacity=".45"/>`;
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" shape-rendering="crispEdges">${r==='L'?'<style>.sw{animation:sw 3.4s steps(26) infinite}@keyframes sw{0%{transform:translateX(0)}60%,100%{transform:translateX(160px)}}@media (prefers-reduced-motion:reduce){.sw{animation:none}}</style>':''}
   <path d="${cfRR(0,0,W,H,[4,2,1,1])}" fill="#0b0710"/>${cfBorder(r)}
   <defs><linearGradient id="f" x1="0" y1="0" x2=".3" y2="1"><stop offset="0" stop-color="${Kl}"/><stop offset=".5" stop-color="${K}"/><stop offset="1" stop-color="${Kd}"/></linearGradient>
   <linearGradient id="p" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${P}"/><stop offset="1" stop-color="${Pd}"/></linearGradient></defs>
   <path d="${cfRR(I,I,W-2*I,H-2*I,[2,1])}" fill="#0b0710"/><path d="${cfRR(I+.6,I+.6,W-2*I-1.2,H-2*I-1.2,[2,1])}" fill="url(#f)"/>
   ${bar(11,9)}<rect x="10.6" y="21.4" width="78.8" height="48.6" fill="#0b0710"/>${bar(71.2,8.4)}
   <rect x="10.6" y="81" width="78.8" height="40.4" fill="#0b0710"/><rect x="11.4" y="81.8" width="77.2" height="38.8" fill="url(#p)"/><rect x="11.4" y="81.8" width="77.2" height=".8" fill="#fff" opacity=".6"/></svg>`; }
/* card backs: b473, painted in Retro Diffusion (art/pxr.js). Each season's back is that season's boss */
window.CB_DEF={
 classic:{n:'Tega Classic',p:0, m:['#ffe7a0','#c9973a','#7a5416','#2a1a06'], bg:['#2e1c4c','#130a22'], ac:'#ffcf4a', c2:'#7a5ab8'},
 ember:{n:'Ember',p:250, m:['#ffd8b0','#e8702e','#8a2a10','#2a0a04'], bg:['#4a1206','#0e0302'], ac:'#ffa040', c2:'#ff5a1a'},
 frost:{n:'Frost',p:250, m:['#f4fcff','#a6d0e6','#4a6e86','#16222c'], bg:['#16385a','#050f1c'], ac:'#c8f6ff', c2:'#5ad0ff'},
 bloom:{n:'Bloom',p:250, m:['#ffe4f2','#ec74b0','#8a2e62','#2a0a1e'], bg:['#3e1640','#12060f'], ac:'#ffb0dc', c2:'#ff6ab0'},
 harvest:{n:'Harvest',p:250, m:['#ffeab0','#e8ac3e','#8a5214','#2a1806'], bg:['#5a2c0a','#1a0c03'], ac:'#ffc050', c2:'#e0642a'},
 neon:{n:'Neon Grid',p:400, m:['#d8ffff','#2af0ff','#0a6a7a','#041a20'], bg:['#22083e','#05020f'], ac:'#ff4ad8', c2:'#2af0ff'},
 night:{n:'Midnight',p:400, m:['#f4f4ff','#a8aedc','#444a80','#12142a'], bg:['#101840','#02030a'], ac:'#e8eeff', c2:'#7a8aff'},
 gold:{n:'Gold Foil',p:-1, m:['#fff8d0','#f4c84a','#9a6414','#3e2606'], bg:['#6a4410','#221402'], ac:'#fff4c0', c2:'#ff5a6a'}, map:{n:'The map'}, vault:{n:'The vault'}, twins:{n:'Both of you'}};
const mx=(a,b,t)=>{ const p=h=>[1,3,5].map(i=>parseInt(h.slice(i,i+2),16)), A=p(a), B=p(b); return '#'+A.map((v,i)=>Math.round(v*t+B[i]*(1-t)).toString(16).padStart(2,'0')).join(''); };
/* each frame / back is drawn once into an image (its own document, so ids never clash and nothing redraws per card) */
const _cfI={};
function cfImg(r,st){ const k=(r||'C')+(st||'X'); return _cfI[k] ||= 'data:image/svg+xml,'+encodeURIComponent(cfSvg(r||'C',st||'X','f')); }
function cbImg(k){ const P=window.PXR||{}; if (k==='twins'&&window.cbTwins) return cbTwins; return (P['cb_'+k]||P.cb_classic||{}).src||''; }
/* a card that lands face down in your back, then flips (chests, Sunday picks) */
function cbFlip(front, d){ return `<span class="cbf" style="--d:${(d||0)+.35}s"><span class="cbf-b">${cardBackImg()}</span><span class="cbf-f">${front}</span></span>`; }
function cardBackImg(cls, k){ k=k||lookBack(); return `<img class="cbk-i ${cls||''} cbk-${k}" src="${cbImg(k)}" alt="">`; }
/* every .btc card wears the sculpted frame: the type line says what it does and its class; the foot says its rarity and season */
function cfDress(h, r, st, keepPlate){ const s=st&&CF_NAME[st]&&st!=='X'?st:'X', sk=lookSkin(), ty=(h.match(/\bty-(attack|focus|rest|break)\b/)||[])[1], q=THIS_Q, se=(SEASON_T[+q.slice(-1)]||{}).name||'';
  const line=keepPlate||s==='X'?null:CF_NAME[s];   /* b410: the type is the gem's job; the line names the class */
  return h.replace(/^<span class="btc /,`<span class="btc v2 ${sk?'sk-'+sk:''} `).replace(/\bpxc-card2_[A-Z]\b/,'')
    .replace('>',`><img class="cf" src="${cfImg(r,s)}" alt="">`)
    .replace(/(<span class="btc-s">)(.*?)(<\/span>)/,(m,a,b,c)=>a+(line||b)+c)
    .replace(ty?new RegExp(`(<span class="btc-d[^"]*">)<b>${ty.toUpperCase()}</b>`):/$^/,'$1')
    .replace(/<\/span>$/,`<span class="btc-c">${esc(se.toUpperCase())} ${q.slice(0,4)}</span></span>`); }

/* ===== LOOKS — sized to the economy (CLAUDE.md "Economy & timeline"): a season earns ≈1,000 / 1,900 / 3,000 gold (light / typical / strong).
   Each season the shop has 2 new looks: that season's back (250, back next year) + one vault piece (300–500) that rotates yearly.
   Everything costs ≤ 40% of a typical season, so real rewards stay the main thing gold buys. Opens at LV 8, as the level road promised. ===== */
const LOOK_LV=8;
const LOOKS=[{k:'classic',t:'back',p:0},
  {k:'frost',t:'back',p:250,sq:1},{k:'bloom',t:'back',p:250,sq:2},{k:'ember',t:'back',p:250,sq:3},{k:'harvest',t:'back',p:250,sq:4},
  {k:'night',t:'back',p:400,vq:1},{k:'noir',t:'skin',p:300,vq:2,n:'Noir',d:'Black-and-white art, red ink'},{k:'neon',t:'back',p:400,vq:3},{k:'gilded',t:'skin',p:450,vq:4,n:'Gilded',d:'Every card’s art in gold leaf'},
  {k:'gold',t:'back',p:-1,earn:11},
  /* b473: on the level road, and won from villains (380-skins.js) */
  {k:'barbell',t:'skin',p:-1,lv:6},{k:'town',t:'skin',p:-1,lv:9},{k:'strings',t:'skin',p:-1,lv:13},{k:'wax',t:'skin',p:-1,lv:17},{k:'contact',t:'skin',p:-1,lv:21},{k:'web',t:'skin',p:-1,win:'Spider'},{k:'drip',t:'skin',p:-1,win:'Leak'},{k:'years',t:'skin',p:-1,win:'last year'},
  {k:'map',t:'back',p:-1,lv:11},{k:'vault',t:'back',p:-1,lv:19},{k:'twins',t:'back',p:-1,lv:27}];
const LK_=()=>(R_().looks ||= {own:[], back:'classic', skin:''});
const lookN=L=>L.n||(L.t==='skin'?SKN[L.k]?.n:CB_DEF[L.k]?.n)||L.k;
const lookQn=()=>+THIS_Q.split('-Q')[1];
const lookOnSale=L=>L.p>0&&(L.sq===lookQn()||L.vq===lookQn());
function lookWhen(L){ const q=L.sq||L.vq; return q?SEASON_T[q].name:''; }
/* Gold Foil: tier 11 in a season played fully under the b407 rules (tier 11 = 11 villains beaten + their reviews) */
function lookGoldQ(){ const ef=R_().econFrom; if (!ef) return null; const q0=quarterOf(weekMonday(ef)); try { return seasonsSeen().find(q=>q>q0&&seasonTrack(q).tier>=11)||null; } catch(e){ return null; } }
function lookOwn(k){ const L=LOOKS.find(x=>x.k===k); if (!L) return false; if (L.p===0) return true; if (L.lv) return levelFor(computeXP())>=L.lv; if (L.win) return SK_WIN[k][1](); if (L.earn) return !!lookGoldQ(); return (LK_().own||[]).includes(k); }
function lookBack(){ const k=R_().looks?.back; return k&&lookOwn(k)?k:'classic'; }
function lookSkin(){ const k=R_().looks?.skin; return k&&lookOwn(k)?k:''; }
function lookOpen(){ return levelFor(computeXP())>=LOOK_LV; }
function lookBuy(k){ const L=LOOKS.find(x=>x.k===k); if (!L||lookOwn(k)) return; if (!lookOpen()) return toast(`Looks open at LV ${LOOK_LV}`);
  if (!lookOnSale(L)) return toast(`${lookN(L)} is back in ${lookWhen(L)} season`); if (goldNow()<L.p) return toast(`Need ${L.p-goldNow()} more 💰`);
  const R=R_(), K=LK_(); (R.spent ||= []).push({d:TODAY, item:'lk_'+k, cost:L.p}); (K.own ||= []).push(k); if (L.t==='back') K.back=k; else K.skin=k;
  commit({skipXp:true}); try { SFX.play('coin'); } catch(e){} toast(`${lookN(L)} ${L.t==='back'?'card back':'card art'} — yours, and on`); }
function lookWear(k){ const L=LOOKS.find(x=>x.k===k); if (!L||!lookOwn(k)) return; const K=LK_(); if (L.t==='back') K.back=k; else K.skin=K.skin===k?'':k; commit({skipXp:true}); }

/* ===== custom real rewards: $1 = 15 gold (a typical week ≈ 150 gold ≈ $10 of rewards) ===== */
const RC_RATE=15;
const RC_=()=>(R_().rcust ||= []);
const rcCost=x=>Math.round(x.usd*RC_RATE);
function goldPace(){ const E=Object.values(goldEarned()).reduce((a,b)=>a+b,0), wk=Math.max(1,(parseD(TODAY)-parseD(GOLD_START))/6048e5); return Math.max(1,E/wk); }
function rcAdd(){ const n=(document.getElementById('rcN')?.value||'').trim(), usd=Math.round(+(document.getElementById('rcD')?.value||0)); if (!n) return toast('Name the reward first'); if (!(usd>0)) return toast('Add what it costs in dollars');
  RC_().push({id:Date.now().toString(36), n:n.slice(0,40), usd:Math.min(usd,5000)}); commit({skipXp:true}); }
function rcBuy(id){ const x=RC_().find(y=>y.id===id); if (!x) return; const c=rcCost(x); if (goldNow()<c) return toast(`Need ${c-goldNow()} more 💰`);
  (R_().spent ||= []).push({d:TODAY, item:'rc_'+id, cost:c, n:x.n}); commit({skipXp:true}); try { SFX.play('coin'); confetti(); } catch(e){} toast(`🎁 ${x.n} — enjoy it, you earned it`); }
function rcDel(id){ const L=RC_(), i=L.findIndex(y=>y.id===id); if (i<0) return; L.splice(i,1); commit({skipXp:true}); }

/* ===== shop tabs ===== */
let shopTab='r';
function shopTabs(){ return `<div class="sh3-tabs" role="tablist">${[['p','SHIELDS'],['l','LOOKS'],['r','REWARDS']].map(([k,l])=>`<button role="tab" aria-selected="${shopTab===k}" class="${shopTab===k?'on':''}" onclick="shopTab='${k}';gSheetRefresh()">${l}</button>`).join('')}</div>`; }
function shopLooks(){ const g=goldNow(), lv=levelFor(computeXP()), K=LK_(), on=lookOpen(), qn=lookQn(), sea=SEASON_T[qn];
  if (!on) return `<div class="sh3-lock">${cardBackImg('sh3-lb','classic')}<div><b>LOOKS OPEN AT LV ${LOOK_LV}</b><small>${(xpForLevel(LOOK_LV)-computeXP()).toLocaleString()} XP to go · card backs and card art, a new pair every season</small></div></div>`;
  const tile=L=>{ const own=lookOwn(L.k), wear=L.t==='back'?lookBack()===L.k:lookSkin()===L.k, sale=lookOnSale(L);
    const btn=wear?`<span class="sh3-p on">ON</span>`:own?`<button class="sh3-p own" onclick="lookWear('${L.k}')">USE</button>`:L.lv?`<span class="sh3-p lock">LEVEL ${L.lv}</span>`:L.win?`<span class="sh3-p lock">BEAT ${L.win==='last year'?'HIM':'IT'}</span>`:L.earn?`<span class="sh3-p lock">TIER ${L.earn}</span>`:sale?`<button class="sh3-p ${g>=L.p?'buy':''}" onclick="lookBuy('${L.k}')">${L.p} 💰</button>`:`<span class="sh3-p lock">IN ${['','JAN','APR','JUL','OCT'][L.sq||L.vq]}</span>`;
    const art=L.t==='back'?cardBackImg('sh3-ci',L.k):`<span class="sh3-sk sk-${L.k}">${cardBackImg('sh3-ci','classic')}</span>`;
    return `<div class="sh3-it ${own?'own':sale||L.earn?'':'later'} ${wear?'wear':''}"><div class="sh3-art ${L.t}">${L.t==='skin'?skinPreview(L.k):art}</div><b>${esc(lookN(L))}</b><small>${L.t==='skin'?'CARD':'CARD BACK'}</small>${btn}</div>`; };
  const road=LOOKS.filter(L=>L.lv&&!lookOwn(L.k)), wins=LOOKS.filter(L=>L.win&&!lookOwn(L.k)); const now=LOOKS.filter(L=>lookOnSale(L)&&!lookOwn(L.k)), mine=LOOKS.filter(L=>lookOwn(L.k)), earn=LOOKS.filter(L=>L.earn&&!lookOwn(L.k)), later=LOOKS.filter(L=>!L.earn&&!L.lv&&!L.win&&!lookOwn(L.k)&&!lookOnSale(L));
  const nx=SEASON_T[qn%4+1], nxL=LOOKS.filter(L=>(L.sq===qn%4+1||L.vq===qn%4+1)&&!lookOwn(L.k));
  return `${now.length?`<div class="sh3-h"><b>NEW THIS SEASON</b><small>${sea.ic} ${esc(sea.name)} · leaves ${nice(qBounds(THIS_Q)[1])}</small></div><div class="sh3-g two">${now.map(tile).join('')}</div>`:''}
    <div class="sh3-h"><b>YOURS</b><small>${mine.length} of ${LOOKS.length} · tap to use</small></div><div class="sh3-g">${mine.map(tile).join('')}</div>
    ${wins.length?`<div class="sh3-h"><b>BEAT ONE</b><small>the Spider, the Leak, you last year</small></div><div class="sh3-g">${wins.map(tile).join('')}</div>`:''}
    ${road.length?`<div class="sh3-h"><b>ON THE LEVEL ROAD</b><small>free at their level</small></div><div class="sh3-g">${road.map(tile).join('')}</div>`:''}
    ${earn.length?`<div class="sh3-h"><b>EARN IT</b><small>reach tier 11 in one season</small></div><div class="sh3-g">${earn.map(tile).join('')}</div>`:''}
    ${later.length?`<div class="sh3-h"><b>COMING BACK</b><small>${nxL.length?`next: ${esc(nx.name)}, ${nice(addDays(qBounds(THIS_Q)[1],1))}`:'each in its season'}</small></div><div class="sh3-g">${later.map(tile).join('')}</div>`:''}
    <div class="shop-sh">Backs show when a card flips: chests, Sunday picks, your season finale. Card designs show on every card, in the fight too.</div>`; }
/* the same card three ways: a plain one with real art (your most-played kind), in this skin */
function skinPreview(k){ let c=null; try { const B=wkBoss(); const A=[...(wkHand(B)||[]),...(B.cards||[])]; const ok=x=>x.st&&!x.armor&&cartOf(x); c=A.find(x=>ok(x)&&(x.ty||'attack')==='attack')||A.find(x=>ok(x)&&x.ty!=='rest')||A.find(ok); } catch(e){} const st=c?.st||'STR', src=c?(PXW['cart_'+cartOf(c)]||{}).src||'':'';
  return `<span class="sh3-cd">${pcHtml(c&&!SK_EX[k]?pcOf(c,{sk:k}):SK_EX[k]?{...SK_EX[k],sk:k}:{l:'Gym session',p:12,t:'action',art:'gym',sk:k})}</span>`; }
const RW_USD={rw_food:'$20',rw_movie:'$30',rw_off:'no cost',rw_treat:'',rw_event:'$100',rw_big:''};
function shopRewards(){ const g=goldNow(), pace=goldPace(), L=[...SHOP.filter(it=>it.g==='r').map(it=>({ic:it.ic, n:it.n, d:RW_USD[it.id]||'', c:it.cost, on:`shopBuy('${it.id}')`})), ...RC_().map(x=>({ic:'🎁', n:x.n, d:`$${x.usd}`, c:rcCost(x), on:`rcBuy('${x.id}')`, del:x.id}))].sort((a,b)=>a.c-b.c);
  const away=c=>{ if (g>=c) return 'yours now'; const w=Math.ceil((c-g)/pace); return `about ${w} week${w===1?'':'s'} away`; };
  return `<div class="sh3-h"><b>REAL REWARDS</b><small>$1 = ${RC_RATE} gold</small></div><div class="sh3-pace">You earn about <b>${Math.round(pace)}</b> gold a week</div>
    <div class="sh3-rw">${L.map(x=>`<div class="sh3-r ${g>=x.c?'can':''}"><span class="sh3-ri">${x.ic}</span><div><b>${esc(x.n)}</b><small>${[x.d,away(x.c)].filter(Boolean).map(esc).join(' · ')}</small><i class="sh3-bar"><i style="width:${Math.min(100,Math.round(g/x.c*100))}%"></i></i></div><button class="sh3-p ${g>=x.c?'buy':''}" onclick="${x.on}">${x.c.toLocaleString()} 💰</button>${x.del?`<button class="sh3-x" onclick="rcDel('${x.del}')" aria-label="Remove ${esc(x.n)}">✕</button>`:''}</div>`).join('')}</div>
    <div class="sh3-add"><input id="rcN" maxlength="40" placeholder="Something you want" aria-label="Reward name"><span>$</span><input id="rcD" type="number" inputmode="numeric" min="1" max="5000" placeholder="0" aria-label="Price in dollars"><button onclick="rcAdd()">ADD</button></div>
    ${(()=>{ const C=(R_().spent||[]).filter(x=>/^(rw|rc)_/.test(x.item)).slice(-5).reverse(); return C.length?`<div class="sh3-h"><b>CLAIMED</b></div>${C.map(x=>{ const it=SHOP.find(y=>y.id===x.item)||{}; return `<div class="sub" style="font-size:17px;padding:4px 0">${it.ic||'🎁'} ${esc(it.n||x.n||x.item)} · ${nice(x.d)}</div>`; }).join('')}`:''; })()}`; }
