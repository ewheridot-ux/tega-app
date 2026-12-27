/* ===================== b468: THE LEVEL ROAD, filled in (the user: "we need more stuff in the lvl road"). Something at every level to 30, then the big ones to 50.
   Everything on it works: an outfit color, a cloth for your flag, a place that stands behind you, the way your winning hit looks, a relic, a gold card.
   What you own is read from your level alone, so nothing can be lost. Only what you put on is stored (R.rd: st strike, rm room, seen).
   Art: the rooms are PixelLab paintings the app already had; strikes, cloths and colors are drawn in code. ===================== */
const LV_ROAD=[
 [1,'world','','The whole game','Your camp, the town and the fight'],
 [2,'camp','','Your flag at camp','It flies by the fire every day'],
 [3,'room','tent','The tent','Your backdrop'],
 [4,'cloth','half','Halves','Flag cloth'],
 [5,'badge','R','Blue badge','Your level badge'],[5,'class','','Switch class any day','Six classes, six moves'],[5,'relic','ember'],
 [6,'strike','sparks','Sparks','Your winning hit'],
 [7,'room','library','The library','Your backdrop'],
 [8,'looks','','Card backs and art','A new pair in the Market every season'],[8,'gold','','A gold card','A tenth of his health'],
 [9,'dye','Ember','Ember','Outfit color'],
 [10,'relic','twin'],
 [11,'cloth','stripe','Stripes','Flag cloth'],
 [12,'strike','petals','Petals','Your winning hit'],
 [13,'room','shop','The workshop','Your backdrop'],
 [14,'dye','Mint','Mint','Outfit color'],
 [15,'badge','E','Purple badge','Your level badge'],[15,'relic','lamp'],
 [16,'gold','','A gold card','A tenth of his health'],
 [17,'cloth','check','Checks','Flag cloth'],
 [18,'strike','bolt','Lightning','Your winning hit'],
 [19,'room','war','The war room','Your backdrop'],
 [20,'relic','wind'],
 [21,'dye','Midnight','Midnight','Outfit color'],
 [22,'strike','frost','Frost','Your winning hit'],
 [23,'cloth','gold','Gold trim','Flag cloth'],
 [24,'gold','','A gold card','A tenth of his health'],
 [25,'relic','wraps'],
 [26,'room','roof','The rooftop','Your backdrop'],
 [27,'dye','Sunset','Sunset','Outfit color that fades'],
 [28,'strike','stars','Stars','Your winning hit'],
 [29,'cloth','night','Night sky','Flag cloth'],
 [30,'badge','L','Gold badge','Your level badge'],
 [32,'relic','watch'],[32,'gold','','A gold card','A tenth of his health'],
 [34,'room','hall','The great hall','Your backdrop'],
 [36,'slot','','A fourth relic','Wear four, not three'],
 [38,'dye','Aurora','Aurora','Outfit color that fades'],
 [40,'strike','meteor','Meteor','Your winning hit'],[40,'gold','','A gold card','A tenth of his health'],
 [42,'room','vault','The treasury','Your backdrop'],
 [44,'cloth','fire','Fire','Flag cloth'],
 [46,'dye','Prism','Prism','Every color at once'],
 [48,'room','clock','The clock tower','Your backdrop'],
 [50,'badge','P','Rainbow badge','The top of the road']];
const RD_ROOM={tent:'int_camp',library:'int_library',shop:'int_guild',war:'int_war',roof:'arena_night',hall:'int_hall',vault:'int_treasury',clock:'arena_oldyear'}, RD_CH=l=>l>=40&&l%10===0?3:l>=20&&l%10===0?2:l===10?1:0, RD_CHN=['A chest','A blue chest','A purple chest','A gold chest'];
const lvTier=l=>l>=50?'P':l>=30?'L':l>=15?'E':l>=5?'R':'C';
const rdS=()=>(R_().rd ||= {st:'',rm:'',seen:0}), rdLv=()=>levelFor(computeXP()), rdIt=(k,v)=>LV_ROAD.find(x=>x[1]===k&&x[2]===v), rdHas=(k,v)=>{ const x=rdIt(k,v); return !!x&&rdLv()>=x[0]; };
const rdStrike=()=>{ const v=rdS().st; return v&&rdHas('strike',v)?v:''; }, rdRoom=()=>{ const v=rdS().rm; return v&&rdHas('room',v)&&PXW[RD_ROOM[v]]?PXW[RD_ROOM[v]].src:''; };
const rdName=x=>x[1]==='relic'?RLX.find(r=>r.id===x[2]).n:x[3], rdSay=x=>x[1]==='relic'?RLX.find(r=>r.id===x[2]).t:x[4], rdKind={strike:'Strike',dye:'Outfit',cloth:'Flag',room:'Room',relic:'Relic'};
/* a gold card from the road is one card, once: it goes in the same box as the ones your goals give */
{ const f=rlSnap; rlSnap=function(){ const r=f.apply(this,arguments); try { if (k6On(TODAY)){ const G=(R_().k6c ||= {}), lv=rdLv(); let n=0; for (const x of LV_ROAD) if (x[1]==='gold'&&lv>=x[0]&&!G['gold|lvl|'+x[0]]){ G['gold|lvl|'+x[0]]={t:'Level '+x[0],area:'MIND',d:TODAY}; n++; } if (n) _mVer++; } } catch(e){ console.warn('road',e); } return r; }; }

/* ---------- your strike: 80 dots square, twelve frames, drawn with whole dots ---------- */
const RDZ=(()=>{ const rnd=s=>()=>(s=(s*16807)%2147483647)/2147483647, dot=(g,x,y,w,h,c)=>{ g.fillStyle=c; g.fillRect(Math.round(x),Math.round(y),w,h); }, T=Math.PI*2;
  const star=(g,x,y,r,c,c2)=>{ for (let i=-r;i<=r;i++){ const w=Math.max(0,Math.round((r-Math.abs(i))/3)); dot(g,x-w,y+i,w*2+1,1,c); dot(g,x+i,y-w,1,w*2+1,c); } dot(g,x-1,y-1,3,3,c2); };
  const D={
   sparks(g,f){ const r=rnd(77), K=['#fff','#ffe27a','#ff9a3a','#d8441e']; if (f<5) star(g,40,40,20-f*4,'#ffb43a','#fff'); if (f<4) for (let i=0;i<8;i++){ const a=i/8*T+.2; for (let d=6;d<14+f*6;d+=2) dot(g,40+Math.cos(a)*d-1,40+Math.sin(a)*d-1,d<14?3:2,d<14?3:2,d<12?'#fff':'#ffe27a'); } for (let i=0;i<44;i++){ const a=r()*T, v=1.4+r()*2.6, d=5+v*f*1.35, x=40+Math.cos(a)*d, y=40+Math.sin(a)*d+f*f*.13, z=i%3?2:3; if (f>8&&i%3===f%3) continue; for (let q=4;q>=0;q--) dot(g,x-Math.cos(a)*q*2,y-Math.sin(a)*q*2,q?2:z,q?2:z,K[Math.min(3,(q>>1)+(f>7?1:0))]); } },
   petals(g,f){ const r=rnd(31); if (f<4) star(g,40,40,16-f*3,'#ffb4d4','#fff'); for (let i=0;i<46;i++){ const a=r()*T+f*.15, d=4+(.7+r()*2.3)*f*1.5, x=40+Math.cos(a)*d-2, y=40+Math.sin(a)*d*.85+f*.4-2, k=(i+(f>>1))%4; if (f>9&&i%2) continue; const c=i%3?['#ff7ab2','#ffc4de','#c83a72']:['#ffa8cc','#fff0f6','#e8609a']; if (k%2){ dot(g,x+1,y,4,5,c[2]); dot(g,x,y,4,4,c[0]); dot(g,x,y,2,2,c[1]); } else { dot(g,x,y+1,6,3,c[2]); dot(g,x,y,5,3,c[0]); dot(g,x+1,y,2,1,c[1]); } } },
   bolt(g,f){ const go=(x,y,X,Y,s,w)=>{ const r=rnd(s+(f>>1)*13), n=7; let a=x, b=y; for (let i=1;i<=n;i++){ const q=i/n, tx=x+(X-x)*q+(i<n?(r()-.5)*15:0), ty=y+(Y-y)*q; const m=Math.max(1,Math.abs(tx-a),Math.abs(ty-b))|0; for (let j=0;j<=m;j++){ const px=a+(tx-a)*j/m, py=b+(ty-b)*j/m; dot(g,px-w-1,py-1,w*2+3,3,'#4a7aff'); } for (let j=0;j<=m;j++){ const px=a+(tx-a)*j/m, py=b+(ty-b)*j/m; dot(g,px-w+1,py,Math.max(1,w*2-1),2,f%3===1?'#ffe27a':'#f4fbff'); } a=tx; b=ty; } };
     if (f<7&&f!==4){ go(46,0,40,42,9,2); if (f>0) go(41,22,64,40,21,1); if (f>1) go(42,26,17,46,35,1); } if (f>1&&f<11){ const r=rnd(5+f); for (let i=0;i<5;i++){ const a=r()*T, d=12+f*2; go(40+Math.cos(a)*d,42+Math.sin(a)*d*.7,40+Math.cos(a+.6)*(d+5),42+Math.sin(a+.6)*(d+5)*.7,50+i*7+f,0); } } if (f<3) star(g,40,42,15-f*3,'#a8d0ff','#fff'); },
   frost(g,f){ const r=rnd(12), L=f<4?(f+1)/4:1; for (let i=0;i<11;i++){ const a=i/11*T+r()*.3, len=(16+r()*17)*L; if (f<8) for (let d=4;d<len;d++){ const w=Math.max(1,Math.round(5*(1-d/len))), x=40+Math.cos(a)*d, y=40+Math.sin(a)*d; dot(g,x-w/2,y-w/2,w,w,d>len-5?'#fff':w>2?'#6ac0f4':'#c0ecff'); } if (f>5){ for (let q=0;q<3;q++){ const d=len*(.5+q*.25)+(f-5)*3; if ((i+q+f)%4) dot(g,40+Math.cos(a+q*.12)*d,40+Math.sin(a+q*.12)*d+(f-5)*(f-5)*.4,q?2:3,q?2:3,q?'#c0ecff':'#8ad4fa'); } } } if (f<8) star(g,40,40,8,'#c0ecff','#fff'); },
   stars(g,f){ const r=rnd(8); for (let i=0;i<11;i++){ const a=i/11*T+r()*.4, d=3+(1.7+r()*1.5)*f*1.7, s=Math.max(1,Math.round((i%3?4:7)-Math.max(0,f-6)*.9)), C=[['#ffd04a','#fff'],['#8ae0ff','#fff'],['#ff9ad0','#fff']][i%3]; star(g,40+Math.cos(a)*d,40+Math.sin(a)*d,s+((i+f)%2),C[0],C[1]); if (f>1) for (let q=1;q<4;q++) dot(g,40+Math.cos(a)*(d-6-q*3),40+Math.sin(a)*(d-6-q*3),1,1,C[0]); } },
   meteor(g,f){ if (f<4){ const x=76-f*11, y=2+f*11; for (let q=14;q>=0;q--){ const w=Math.max(2,11-q*.7|0); dot(g,x+q*2-w/2,y-q*2-w/2,w,w,q>9?'#7a1e2a':q>6?'#d8441e':q>3?'#ff9a3a':'#ffe27a'); } dot(g,x-5,y-5,10,10,'#5a2a1e'); dot(g,x-4,y-4,6,5,'#a8583a'); dot(g,x-3,y-4,2,2,'#ffe27a'); }
     else { const k=f-4, r=rnd(99), R0=10+k*4.4; for (let i=0;i<64;i++){ const a=i/64*T; if (k>4&&i%2) continue; dot(g,40+Math.cos(a)*R0,42+Math.sin(a)*R0*.62,3,3,k<3?'#fff3b0':'#ff9a3a'); } for (let y=-30;y<=30;y++) for (let x=-30;x<=30;x++){ const d=Math.hypot(x,y)+((x*7+y*13)%5), m=(k?30:22)-Math.max(0,k-1)*4.6; if (d<m) dot(g,40+x,40+y,1,1,d<m*.4?'#fff':d<m*.65?'#ffe27a':d<m*.85?'#ff9a3a':'#d8441e'); } for (let i=0;i<30;i++){ const a=r()*T, v=1.5+r()*3.4; dot(g,40+Math.cos(a)*(8+v*k*1.9),40+Math.sin(a)*(8+v*k*1.6)-k*2+k*k*.55,i%3?2:3,i%3?2:3,['#fff3b0','#ffb43a','#e0501e','#6a2a22'][Math.min(3,(k/2|0)+(i%2))]); } } } };
  const frame=(k,f)=>{ const c=document.createElement('canvas'); c.width=c.height=80; if (D[k]) D[k](c.getContext('2d'),f); return c; };
  const play=(host,p,k,z,ms=42)=>{ if (!D[k]) return; const c=document.createElement('canvas'), g=c.getContext('2d'); c.width=c.height=80; c.setAttribute('aria-hidden','true'); c.style.cssText=`position:absolute;left:${p[0]-40*z}px;top:${p[1]-40*z}px;width:${80*z}px;height:${80*z}px;z-index:71;pointer-events:none;image-rendering:pixelated`; host.append(c); let f=0; const t=setInterval(()=>{ if (f>11||!c.isConnected){ clearInterval(t); c.remove(); return; } g.clearRect(0,0,80,80); D[k](g,f++); },ms); D[k](g,f++); };
  return {frame,play,peak:{sparks:4,petals:6,bolt:3,frost:5,stars:6,meteor:5}}; })();
function rdHit(app,p,n){ const k=rdStrike(); if (k) RDZ.play(app,p,k,n>=9?5:n>=5?4:3); }

/* ---------- putting something on ---------- */
const rdWear={strike:1,room:1,dye:1,cloth:1};
function rdOn(x){ const m=R_().me6||{}; return x[1]==='strike'?rdStrike()===x[2]:x[1]==='room'?rdS().rm===x[2]:x[1]==='dye'?(K6L.DYE[(m.d||{})[m.k]||0]||[])[0]===x[2]:x[1]==='cloth'?!!m.fl&&m.fl.pt===x[2]:x[1]==='relic'?relicsEq().includes(x[2]):false; }
function rdUse(i){ const x=LV_ROAD[i], on=rdOn(x), X=rdS(); if (!x||rdLv()<x[0]) return; if (x[1]==='strike') X.st=on?'':x[2]; else if (x[1]==='room') X.rm=on?'':x[2];
  else { const m=R_().me6; if (!m){ document.getElementById('rd6')?.remove(); return K6.mirror(); } if (x[1]==='dye') m.d={...(m.d||{}),[m.k]:on?0:K6L.DYE.findIndex(d=>d[0]===x[2])}; else m.fl={c:-1,p:K6L.STAR0,...(m.fl||{}),pt:on?'':x[2]}; K6L.pull(); me6Apply(); }
  _mVer++; commit({skipXp:true}); try { SFX.play('coin'); } catch(e){} return !on; }

/* ---------- the pictures ---------- */
const rdPic=(x,s=72)=>`<canvas class="rdp" data-i="${LV_ROAD.indexOf(x)}" width="${s}" height="${s}"></canvas>`;
async function rdPaint(root){ for (const c of root.querySelectorAll('canvas.rdp:not([data-ok])')){ c.dataset.ok=1; const x=LV_ROAD[+c.dataset.i], g=c.getContext('2d'), s=c.width, A={...(window.PXK||{}),...(window.PXC||{})}; g.imageSmoothingEnabled=false; const fit=async(src,z)=>{ if (!src) return; const im=await CAMP.kit.load(src), k=z||Math.max(1,Math.floor(s/Math.max(im.width,im.height))), w=im.width*k, h=im.height*k; g.drawImage(im,(s-w)/2|0,(s-h)/2|0,w,h); };
  try { const [l,k,v]=x; if (k==='world') await fit(A.ic_map); else if (k==='class') await fit(A.ic_swords); else if (k==='looks') await fit((PXW.cardback||{}).src,.5); else if (k==='slot') await fit(A.rl_banner); else if (k==='relic') await fit(rlSrc(RLX.find(r=>r.id===v).ic));
    else if (k==='room'){ const im=await CAMP.kit.load(PXW[RD_ROOM[v]].src), z=s/im.height, q=Math.min(im.width,im.height); g.drawImage(im,(im.width-q)/2,(im.height-q)/2,q,q,0,0,s,s); }
    else if (k==='strike') g.drawImage(RDZ.frame(v,RDZ.peak[v]),0,0,80,80,(s-80)/2,(s-80)/2,80,80);
    else if (k==='cloth'||k==='camp'){ const im=await CAMP.kit.load(tkFlag(K6L.A.cls[K6L.me().k].c,1,k==='camp'?undefined:{c:-1,p:K6L.STAR0,...((R_().me6||{}).fl||{}),pt:v})); g.drawImage(im,0,0,26,30,(s-52)/2,(s-60)/2,52,60); }
    else if (k==='dye'){ const m=K6L.me(), f=await K6L.figure({...m,d:{...m.d,[m.k]:K6L.DYE.findIndex(d=>d[0]===v)}},'stand'); g.drawImage(f.im,(f.w-s)/2|0,f.h-s-2,s,s,0,0,s,s); }
    else if (k==='badge'){ const C={R:['#a8d8ff','#3a7ad8'],E:['#e4c0ff','#8a3ad0'],L:['#fff3b0','#e8a020'],P:0}[v], W=44, X=(s-W)/2, Y=(s-54)/2; for (let y=0;y<54;y++){ const w=y<38?W:Math.max(2,Math.round(W*(54-y)/16)); g.fillStyle='#0b0710'; g.fillRect(X+(W-w)/2-2,Y+y-(y<2?2:0),w+4,3); } for (let y=0;y<52;y+=2){ const w=y<38?W:Math.max(2,Math.round(W*(54-y)/16)); g.fillStyle=C?C[y<6?0:1]:`hsl(${y*7} 85% ${y<6?78:58}%)`; g.fillRect(X+(W-w)/2,Y+y,w,2); } g.font='30px "Jersey 15"'; g.textAlign='center'; g.fillStyle='#0b0710'; g.fillText(l,s/2+2,Y+33); g.fillStyle='#fff'; g.fillText(l,s/2,Y+31); }
    else if (k==='gold'){ const X=(s-46)/2|0, Y=(s-64)/2|0; for (const [a,b] of [['#0b0710',0],['#ffc44a',2],['#8a5a10',5],['#ffe27a',7]]){ g.fillStyle=a; g.fillRect(X+b,Y+b,46-b*2,64-b*2); } g.fillStyle='#fff6c8'; g.fillRect(X+9,Y+9,28,6); const st=await CAMP.kit.load(A.ic_star); g.drawImage(st,X+7,Y+18,32,32); }
  } catch(e){ console.warn('road picture',x,e); } } }

/* ---------- the road ---------- */
const RD_NAMES=()=>{ const o=[]; for (let l=1;l<=MAXLVL;l++){ const n=l===MAXLVL?'Apex':LEVELS[stageOf(l)-1]; if (!o.length||o[o.length-1][1]!==n) o.push([l,n]); } return o; };
function levelRoadOpen(){ document.getElementById('rd6')?.remove(); const xp=computeXP(), lv=levelFor(xp), lo=xpForLevel(lv), hi=xpForLevel(Math.min(MAXLVL,lv+1)), pc=lv>=MAXLVL?100:Math.round((xp-lo)/Math.max(1,hi-lo)*100), was=rdS().seen||0, NM=RD_NAMES(), L=[...new Set([...LV_ROAD.map(x=>x[0]),lv])].sort((a,b)=>a-b), nx=LV_ROAD.find(x=>x[0]>lv);
  const item=x=>{ const i=LV_ROAD.indexOf(x), have=lv>=x[0], on=have&&rdOn(x), can=have&&rdWear[x[1]]; return `<button class="rd6-i ${on?'on':''}" data-i="${i}" aria-label="${rdKind[x[1]]?rdKind[x[1]]+': ':''}${esc(rdName(x))}. ${esc(rdSay(x))}. ${have?on?'On':'Yours':'Level '+x[0]}">${rdPic(x)}<span><b>${esc(rdName(x))}</b><small>${esc(rdSay(x))}</small></span>${can||on?`<em>${on?'ON':'USE'}</em>`:''}${have&&was&&x[0]>was?'<u>NEW</u>':''}</button>`; };
  const row=l=>{ const I=LV_ROAD.filter(x=>x[0]===l), ch=l>1?RD_CH(l):-1, s=NM.find(n=>n[0]===l); return `${s?`<div class="rd6-s ${l<=lv?'have':''}"><b>${s[1]}</b></div>`:''}<div class="rd6-r ${l<=lv?'have':''} ${l===lv?'me':''} ${nx&&l===nx[0]?'next':''}" data-l="${l}"><i class="rd6-n lvb-${lvTier(l)}">${l}</i><div>${l===lv?`<p class="rd6-you">${typeof me6Img==='function'&&PXW.me6_one?me6Img(56):''}<b>You are here</b></p>`:''}${I.map(item).join('')}${ch>0?`<p class="rd6-c"><img src="${(window.PXC||{}).ic_chest||''}" alt="">${RD_CHN[ch]}</p>`:''}</div></div>`; };
  const m=document.createElement('div'); m.id='rd6'; m.setAttribute('role','dialog'); m.setAttribute('aria-label','The level road');
  m.innerHTML=`<div class="rd6"><div class="rd6-h"><div class="rd6-bg"></div><canvas class="rd6-me"></canvas><button class="rd6-x" aria-label="Close">✕</button><div class="rd6-t"><i class="rd6-n lvb-${lvTier(lv)}">${lv}</i><div><b>${esc(titleOf(lv))}</b><u><s style="width:${pc}%"></s></u><small>${lv>=MAXLVL?'The top of the road':`${(hi-xp).toLocaleString('en-US')} XP to level ${lv+1}`}</small></div></div></div><p class="rd6-w"><img src="${(window.PXC||{}).ic_chest||''}" alt="">Every level is a chest too</p><div class="rd6-l">${L.map(row).join('')}</div></div>`;
  document.body.append(m); m.querySelector('.rd6-x').onclick=()=>{ m.remove(); if (m.dirty) render(); };
  m.onclick=e=>{ const b=e.target.closest('.rd6-i'); if (!b) return; const i=+b.dataset.i, x=LV_ROAD[i], sc=m.querySelector('.rd6'), r=b.getBoundingClientRect(), have=lv>=x[0]; if (x[1]==='strike') RDZ.play(m,[r.left+46,r.top+r.height/2],x[2],4,60);
    if (!have) return toast(`${rdName(x)}: level ${x[0]}`); if (x[1]==='relic'||x[1]==='slot'){ m.remove(); return relicsOpen(); } if (x[1]==='class'){ m.remove(); return classOpen(); } if (x[1]==='looks'){ m.remove(); return shopOpen('l'); } if (!rdWear[x[1]]) return;
    const y=sc.scrollTop; if (rdUse(i)===undefined) return; m.dirty=1; m.querySelectorAll('.rd6-i').forEach(q=>{ const z=LV_ROAD[+q.dataset.i], o=lv>=z[0]&&rdOn(z), t=q.querySelector('em'); q.classList.toggle('on',o); if (t) t.textContent=o?'ON':'USE'; }); if (x[1]==='room'||x[1]==='dye') rdHead(m); if (x[1]!=='strike') { b.querySelector('canvas').removeAttribute('data-ok'); } sc.scrollTop=y; };
  rdHead(m); const see=new IntersectionObserver(E=>E.forEach(e=>{ if (e.isIntersecting){ see.unobserve(e.target); rdPaint(e.target); } }),{root:m.querySelector('.rd6'),rootMargin:'300px'}); m.querySelectorAll('.rd6-i').forEach(b=>see.observe(b));
  const sc=m.querySelector('.rd6'), me=m.querySelector('.rd6-r.me'); if (me&&lv>2) { let own=0; sc.addEventListener('pointerdown',()=>{ if (!own) sc.scrollTo({top:sc.scrollTop,behavior:'instant'}); own=1; },{passive:true}); setTimeout(()=>{ if (m.isConnected&&!own&&sc.scrollTop<4) sc.scrollTo({top:Math.max(0,me.offsetTop-190),behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'auto':'smooth'}); },700); }
  if (rdS().seen!==lv){ rdS().seen=lv; commit({skipXp:true}); } }
/* you at the top, standing in the place you picked, lit by it */
async function rdLt(src,id){ const im=await CAMP.kit.load(src), c=document.createElement('canvas'); c.width=im.width; c.height=im.height; c.getContext('2d').drawImage(im,0,0); return lightAt(c,im.width/2,im.height*.8,im.width*.3,im.height*.5,'rd'+id); }
async function rdHead(m){ const src=rdRoom()||PXW.arena_forest.src, bg=m.querySelector('.rd6-bg'), cv=m.querySelector('.rd6-me'); bg.style.backgroundImage=`url(${src})`; try { const s=K6L.breathe(await K6L.figure(K6L.me(),'stand')); if (!m.isConnected) return; const n=cv.cloneNode(); cv.replaceWith(n); const b=new K6L.Body(n,2); b.lt=await rdLt(src,rdS().rm||'forest'); b.idle(s,120); } catch(e){ console.warn('road you',e); } }

/* ---------- where the rewards live ---------- */
/* your page: the place you picked stands behind you */
{ const f=hePage; hePage=function(){ const r=rdRoom(), n=LV_ROAD.some(x=>x[0]<=rdLv()&&x[0]>(rdS().seen||0)&&rdWear[x[1]]); let h=f.apply(this,arguments); if (r) h=h.replace('<div class="he-d" style="',`<div class="he-d rm" style="--rm:url(${r});`); return n?h.replace('<button class="he-l"','<button class="he-l new"'):h; }; }
/* camp: your own flag by the fire from level 2 */
{ const f=CAMP.mount; CAMP.mount=async function(){ const r=await f.apply(this,arguments); try { const sg=document.querySelector('#camp .cz[data-up] .z-hero')?.parentElement; if (sg&&rdLv()>=2&&!sg.querySelector('.z-fl')){ const i=document.createElement('i'), a=clNow(); i.className='z-fl'; i.style.backgroundImage=`url(${tkFlag(a?CLS[a].c:'#8a5ad8',1)})`; sg.insertBefore(i,sg.querySelector('.z-hero')); } } catch(e){ console.warn('flag',e); } return r; }; }
