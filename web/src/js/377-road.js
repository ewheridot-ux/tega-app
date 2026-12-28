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
 [6,'strike','sparks','Sparks','Your winning hit'],[6,'skin','barbell','Barbell','Each star loads a plate'],
 [7,'room','library','The library','Your backdrop'],
 [8,'looks','','Card looks','A new pair in the Market every season'],[8,'gold','','A gold card','A tenth of his health'],
 [9,'dye','Ember','Ember','Outfit color'],[9,'skin','town','Town lights','A window lights for each place you hold'],
 [10,'relic','twin'],
 [11,'cloth','stripe','Stripes','Flag cloth'],[11,'back','map','The map','Card back'],
 [12,'strike','petals','Petals','Your winning hit'],
 [13,'room','shop','The workshop','Your backdrop'],[13,'skin','strings','Six strings','The strings shake when you play it'],
 [14,'dye','Mint','Mint','Outfit color'],
 [15,'badge','E','Purple badge','Your level badge'],[15,'relic','lamp'],
 [16,'gold','','A gold card','A tenth of his health'],
 [17,'cloth','check','Checks','Flag cloth'],[17,'skin','wax','Wax','Three stars casts it in gold'],
 [18,'strike','bolt','Lightning','Your winning hit'],
 [19,'room','war','The war room','Your backdrop'],[19,'back','vault','The vault','Card back'],
 [20,'relic','wind'],
 [21,'dye','Midnight','Midnight','Outfit color'],[21,'skin','contact','Contact sheet','A red ring when it beats him'],
 [22,'strike','frost','Frost','Your winning hit'],
 [23,'cloth','gold','Gold trim','Flag cloth'],
 [24,'gold','','A gold card','A tenth of his health'],
 [25,'relic','wraps'],
 [26,'room','roof','The rooftop','Your backdrop'],
 [27,'dye','Sunset','Sunset','Outfit color that fades'],[27,'back','twins','Both of you','Card back'],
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
const rdName=x=>x[1]==='relic'?RLX.find(r=>r.id===x[2]).n:x[3], rdSay=x=>x[1]==='relic'?RLX.find(r=>r.id===x[2]).t:x[4], rdKind={strike:'Strike',dye:'Outfit',cloth:'Flag',room:'Room',relic:'Relic',skin:'Card design',back:'Card back'};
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
  const PF={sparks:[0,1,1,2,3,4,5,6],petals:[0,1,2,3,4,5,6],frost:[0,0,1,2,2,3,4,5,6,6],bolt:[0,1,2,3,3,4,5,6]}, IM={}, DC={...D}; for (const k of Object.keys(PF)) D[k]=(g,f)=>{ const P=(window.PXR||{})['fx_'+k]; if (P&&!IM[k]){ IM[k]=new Image(); IM[k].src=P.src; } const im=IM[k], ok=im&&im.complete&&im.naturalWidth, q=PF[k][f]; if (ok&&q!=null){ g.globalAlpha=f>=PF[k].length-1?.6:1; g.drawImage(im,q*96+8,8,80,80,0,0,80,80); g.globalAlpha=1; } if (!ok||f>2&&k!=='frost') DC[k](g,f); }; const warm=()=>{ for (const k of Object.keys(PF)){ const P=(window.PXR||{})['fx_'+k]; if (P&&!IM[k]){ IM[k]=new Image(); IM[k].src=P.src; } } }; setTimeout(warm,1500);
  const frame=(k,f)=>{ const c=document.createElement('canvas'); c.width=c.height=80; if (D[k]) D[k](c.getContext('2d'),f); return c; };
  const play=(host,p,k,z,ms=42)=>{ if (!D[k]) return; const c=document.createElement('canvas'), g=c.getContext('2d'); c.width=c.height=80; c.setAttribute('aria-hidden','true'); c.style.cssText=`position:absolute;left:${p[0]-40*z}px;top:${p[1]-40*z}px;width:${80*z}px;height:${80*z}px;z-index:71;pointer-events:none;image-rendering:pixelated`; host.append(c); let f=0; const t=setInterval(()=>{ if (f>11||!c.isConnected){ clearInterval(t); c.remove(); return; } g.clearRect(0,0,80,80); D[k](g,f++); },ms); D[k](g,f++); };
  return {frame,play,peak:{sparks:4,petals:6,bolt:3,frost:5,stars:6,meteor:5}}; })();
function rdHit(app,p,n){ const k=rdStrike(); if (k) RDZ.play(app,p,k,n>=9?5:n>=5?4:3); }

/* ---------- putting something on ---------- */
const rdWear={strike:1,room:1,dye:1,cloth:1,skin:1,back:1};
function rdOn(x){ const m=R_().me6||{}; return x[1]==='strike'?rdStrike()===x[2]:x[1]==='room'?rdS().rm===x[2]:x[1]==='dye'?(K6L.DYE[(m.d||{})[m.k]||0]||[])[0]===x[2]:x[1]==='cloth'?!!m.fl&&m.fl.pt===x[2]:x[1]==='relic'?relicsEq().includes(x[2]):x[1]==='skin'?lookSkin()===x[2]:x[1]==='back'?lookBack()===x[2]:false; }
function rdUse(i){ const x=LV_ROAD[i], on=rdOn(x), X=rdS(); if (!x||rdLv()<x[0]) return; if (x[1]==='strike') X.st=on?'':x[2]; else if (x[1]==='room') X.rm=on?'':x[2]; else if (x[1]==='skin') LK_().skin=on?'':x[2]; else if (x[1]==='back') LK_().back=on?'classic':x[2];
  else { const m=R_().me6; if (!m){ document.getElementById('rd6')?.remove(); return K6.mirror(); } if (x[1]==='dye') m.d={...(m.d||{}),[m.k]:on?0:K6L.DYE.findIndex(d=>d[0]===x[2])}; else m.fl={c:-1,p:K6L.STAR0,...(m.fl||{}),pt:on?'':x[2]}; K6L.pull(); me6Apply(); }
  _mVer++; commit({skipXp:true}); try { SFX.play('coin'); } catch(e){} return !on; }

/* ---------- the pictures ---------- */
const rdPic=(x,s=72)=>`<canvas class="rdp" data-i="${LV_ROAD.indexOf(x)}" width="${s}" height="${s}"></canvas>`;
async function rdPaint(root){ for (const c of root.querySelectorAll('canvas.rdp:not([data-ok])')){ c.dataset.ok=1; const x=LV_ROAD[+c.dataset.i], g=c.getContext('2d'), s=c.width, A={...(window.PXK||{}),...(window.PXC||{})}; g.imageSmoothingEnabled=false; const put=im=>{ if (!im) return; const k=im.width<=s&&im.height<=s?Math.max(1,Math.floor(s/Math.max(im.width,im.height))):Math.min(s/im.width,s/im.height), w=im.width*k, h=im.height*k; g.imageSmoothingEnabled=k<1; g.drawImage(im,(s-w)/2|0,Math.round(s-h),w,h); g.imageSmoothingEnabled=false; }, art=async k=>put(await CAMP.kit.load(((window.PXR||{})[k]||{}).src)); const fit=async(src,z)=>{ if (!src) return; const im=await CAMP.kit.load(src), k=z||Math.max(1,Math.floor(s/Math.max(im.width,im.height))), w=im.width*k, h=im.height*k; g.drawImage(im,(s-w)/2|0,(s-h)/2|0,w,h); };
  try { const [l,k,v]=x; if (k==='world') await fit(A.ic_map); else if (k==='class') await fit(A.ic_swords); else if (k==='looks') await art('cb_'+({1:'frost',2:'bloom',3:'ember',4:'harvest'})[lookQn()]); else if (k==='slot') await fit(A.rl_banner); else if (k==='relic') await fit(rlSrc(RLX.find(r=>r.id===v).ic));
    else if (k==='room'){ const im=await CAMP.kit.load(PXW[RD_ROOM[v]].src), z=s/im.height, q=Math.min(im.width,im.height); g.drawImage(im,(im.width-q)/2,(im.height-q)/2,q,q,0,0,s,s); if (s>100){ for (const [q,k] of [['#0b0710',0],['#ffdf8a',2],['#c8882c',4],['#7a4a18',8],['#0b0710',10]]){ g.strokeStyle=q; g.lineWidth=2; const o=k+1; g.strokeRect(o,o,s-o*2,s-o*2); if (k===4) for (const j of [3,5]) g.strokeRect(o+j-3,o+j-3,s-(o+j-3)*2,s-(o+j-3)*2); } } }
    else if (k==='skin') put(await skCard(v)); else if (k==='back') put(await CAMP.kit.load(cbImg(v))); else if (k==='gold') put(await skCard('goldc'));
    else if (k==='strike') g.drawImage(RDZ.frame(v,RDZ.peak[v]),0,0,80,80,(s-80)/2,(s-80)/2,80,80);
    else if (k==='cloth'||k==='camp'){ const im=await CAMP.kit.load(tkFlag(K6L.A.cls[K6L.me().k].c,1,k==='camp'?undefined:{c:-1,p:K6L.STAR0,...((R_().me6||{}).fl||{}),pt:v})); g.drawImage(im,0,0,26,30,(s-(s<50?26:52))/2|0,(s-(s<50?30:60))/2|0,s<50?26:52,s<50?30:60); }
    else if (k==='dye') await art('dy_'+v);
    else if (k==='badge'){ await art('bd_'+v); const b=(window.PXR||{})['bd_'+v]||{h:80}, q=Math.max(16,s*.36|0); g.font=q+'px "Jersey 15"'; g.textAlign='center'; const Y=s-Math.min(s,b.h)*(v==='P'?.32:v==='L'?.36:.4); g.fillStyle='#0b0710'; for (const [x,y] of [[2,0],[-2,0],[0,2],[0,-2],[2,2]]) g.fillText(l,s/2+x,Y+y); g.fillStyle='#fff'; g.fillText(l,s/2,Y); }
  } catch(e){ console.warn('road picture',x,e); } } }

/* ---------- the road: you climb it ----------
   b470, the user on the first one (a list): make it fun, a road you want to walk. Yours goes UP: stone steps wind through a new land for each rank, the prizes stand beside them, everything ahead is still
   his (dusk), and you stand on the exact step your XP has reached. Open it after a good day and you see yourself climb. A prize you reached waits to be picked up.
   The prizes' pictures are stand-ins until PixelLab is topped up; the lands are PixelLab paintings the app already had. */
/* b473: ten lands painted for it, each with its own steps, stands and gate (Retro Diffusion, art/pxr.js), from the woods below the town to his clock tower */
const rrA=k=>(window.PXR||{})[k]||{src:'',w:40,h:24}, rrLand=i=>rrA('rl_'+(i+1)).src;
const RR_BIG={room:[128,1],cloth:[40,3],camp:[40,3],strike:[80,2],dye:[64,2],skin:[132,1],back:[144,1],gold:[132,1],looks:[144,1],badge:[96,1]}, rrSize=x=>RR_BIG[x[1]]||[72,2];
const rrKey=x=>x[0]+x[1]+x[2], rrGot=()=>(rdS().got ||= {}), rrWait=()=>LV_ROAD.filter(x=>x[0]<=rdLv()&&x[1]!=='world'&&!rrGot()[rrKey(x)]);
function rrPlan(W){ const NM=[]; for (let l=1;l<=MAXLVL;l++){ const n=l===MAXLVL?'Apex':LEVELS[stageOf(l)-1]; if (!NM.length||NM[NM.length-1][1]!==n) NM.push([l,n]); }
  const P=[], G=[]; let y=230, side=1; for (let l=1;l<=MAXLVL;l++){ const g=NM.findIndex(n=>n[0]===l), I=LV_ROAD.filter(x=>x[0]===l&&!(x[1]==='badge'&&l!==30&&l!==50)); if (g>0){ y+=40; P.push({l:l-.5,y,I:[],s:side,x:W/2,gate:1}); G.push({y,n:NM[g][1],l,i:g}); y+=300; } else if (g===0) G.push({y:0,n:NM[0][1],l,i:0}); if (!I.length&&l!==rdLv()) continue; side=-side; P.push({l,y,I,s:side,x:I.length>1?W/2:W/2-side*W*.235}); y+=I.length>1?262:226; }
  const H=y+150, at=v=>{ let i=0; while (i<P.length-1&&P[i+1].l<=v) i++; const a=P[i], b=P[i+1]; if (!b) return {x:a.x,y:a.y}; const t=Math.max(0,Math.min(1,(v-a.l)/(b.l-a.l))), k=(1-Math.cos(t*Math.PI))/2; return {x:a.x+(b.x-a.x)*k,y:a.y+(b.y-a.y)*t}; }, xAt=y=>{ let i=0; while (i<P.length-1&&P[i+1].y<=y) i++; const a=P[i], b=P[i+1]; if (!b||y<=a.y) return a.x; const t=(y-a.y)/(b.y-a.y); return a.x+(b.x-a.x)*(1-Math.cos(t*Math.PI))/2; }; return {P,G,H,at,xAt}; }
/* the steps: each land's own, two css dots to a dot. What's ahead is in dusk */
async function rrSteps(c,R,W,lit){ const w=c.width=W>>1, h=c.height=R.H>>1, g=c.getContext('2d'), I=[]; g.imageSmoothingEnabled=false; for (let i=1;i<=10;i++){ const im=await CAMP.kit.load(rrA('rs_'+i).src), v=[0,1].map(d=>{ const q=document.createElement('canvas'); q.width=im.width; q.height=im.height; const e=q.getContext('2d'); e.drawImage(im,0,0); if (d){ e.globalCompositeOperation='source-atop'; e.fillStyle='#160c34a0'; e.fillRect(0,0,q.width,q.height); } return q; }); I.push(v); } if (!c.isConnected) return;
  for (let y=R.P[R.P.length-1].y+20;y>10;y-=37){ let l=0; R.G.forEach((q,k)=>{ if (y>=q.y) l=k; }); const n=y/37|0, im=I[l][y<=lit?0:1], x=R.xAt(y)/2+((n*13)%5)-2; g.drawImage(im,Math.round(x-im.width/2),Math.round(h-y/2-5)); } }
function levelRoadOpen(){ document.getElementById('rd6')?.remove(); pxNeed(); const W=Math.min(430,innerWidth), VH=innerHeight, xp=computeXP(), lv=levelFor(xp), f=x=>{ const l=levelFor(x), a=xpForLevel(l), b=xpForLevel(Math.min(MAXLVL,l+1)); return l>=MAXLVL?MAXLVL:l+Math.max(0,Math.min(1,(x-a)/Math.max(1,b-a))); }, now=f(xp), R=rrPlan(W), X=rdS(), from=X.at!=null&&X.at<xp?Math.max(f(X.at),now-3):now, me=R.at(now), nx=LV_ROAD.find(x=>x[0]>lv), hi=xpForLevel(Math.min(MAXLVL,lv+1)), pc=Math.round((now%1)*100), top=y=>R.H-y;
  const LI=p=>{ let i=0; R.G.forEach((g,k)=>{ if (p.y>=g.y) i=k; }); return i; }; const pic=x=>{ const [s,z]=rrSize(x); return rdPic(x,s).replace('<canvas',`<canvas style="width:${s*z}px;height:${s*z}px"`); };
  const st=x=>lv<x[0]?(nx&&x[0]===nx[0]?'next':'lock'):rrGot()[rrKey(x)]||x[1]==='world'?'have':'take';
  const obj=(p,x,k)=>{ const s=p.I.length>1?(k?1:-1):p.s, c=st(x); return `<button class="rr-o ${c} k-${x[1]} ${rdOn(x)&&c==='have'?'on':''}" data-i="${LV_ROAD.indexOf(x)}" style="left:${W/2+s*W*(p.I.length>1?.29:.255)}px;top:${top(p.y)}px" aria-label="${rdKind[x[1]]?rdKind[x[1]]+': ':''}${esc(rdName(x))}. ${c==='take'?'Pick it up':c==='have'?'Yours':'Level '+x[0]}"><i class="rr-g"></i>${pic(x)}<i class="rr-p" style="width:${rrA('rp_'+(LI(p)+1)).w*2}px;height:${rrA('rp_'+(LI(p)+1)).h*2}px;background-image:url(${rrA('rp_'+(LI(p)+1)).src})"></i><b>${esc(rdName(x))}</b></button>`; };
  const m=document.createElement('div'); m.id='rd6'; m.setAttribute('role','dialog'); m.setAttribute('aria-label','The level road');
  m.innerHTML=`<div class="rr-b"></div><div class="rr-b"></div><div class="rr-v"></div><div class="rr"><div class="rr-w" style="height:${R.H}px;width:${W}px"><canvas class="rr-c" style="width:${(W>>1)*2}px;height:${(R.H>>1)*2}px"></canvas><div class="rr-d" style="height:${Math.max(0,top(me.y)-70)}px"></div>${R.G.map(g=>g.i?`<div class="rr-t ${g.l<=lv?'have':''}" style="top:${top(g.y)}px;width:${rrA('rg_'+(g.i+1)).w*2}px;height:${rrA('rg_'+(g.i+1)).h*2}px;background-image:url(${rrA('rg_'+(g.i+1)).src})"><b style="top:${(rrA('rg_'+(g.i+1)).y||24)*2}px">${esc(g.n)}</b></div>`:'').join('')}${R.P.filter(p=>!p.gate).map(p=>`<i class="rr-n lvb-${lvTier(p.l)} ${p.l<=lv?'':'lock'}" style="left:${p.x}px;top:${top(p.y)}px">${p.l}</i>${RD_CH(p.l)&&p.l>1?`<span class="rr-k c${RD_CH(p.l)} ${p.l<=lv?'have':''}" style="left:${p.x-(p.I.length>1?0:p.s*64)}px;top:${top(p.y)+(p.I.length>1?32:-22)}px"><img src="${rrA('ch_'+RD_CH(p.l)).src}" alt="${RD_CHN[RD_CH(p.l)]}"></span>`:''}${p.I.map((x,k)=>obj(p,x,k)).join('')}`).join('')}<canvas class="rr-m"></canvas></div></div>
    <div class="rr-h"><i class="rr-n lvb-${lvTier(lv)}">${lv}</i><div><b>${esc(titleOf(lv))}</b><u><s style="width:${lv>=MAXLVL?100:pc}%"></s></u></div><button class="rr-x" aria-label="Close">✕</button></div>${nx?`<button class="rr-f" aria-label="Next: ${esc(rdName(nx))}, level ${nx[0]}. Back to where you are"><span><small>Next, level ${nx[0]}</small><b>${esc(rdName(nx))}</b></span><em>${Math.max(0,xpForLevel(nx[0])-xp).toLocaleString('en-US')} XP</em></button>`:''}`;
  document.body.append(m); const sc=m.querySelector('.rr'), B=m.querySelectorAll('.rr-b'), land=()=>{ const y=R.H-sc.scrollTop-VH*.55; let i=0; R.G.forEach((g,k)=>{ if (y>=g.y) i=k; }); return i; }; rrSteps(m.querySelector('.rr-c'),R,W,me.y+8);
  let cur=-1, on=0; const paintLand=()=>{ const i=land(), t=sc.scrollTop/Math.max(1,R.H-VH); B.forEach(b=>b.style.backgroundPositionY=(100-t*100)+'%'); if (i===cur) return; cur=i; on^=1; B[on].style.backgroundImage=`url(${rrLand(i)})`; B[on].classList.add('on'); B[on^1].classList.remove('on'); }; sc.addEventListener('scroll',paintLand,{passive:true});
  const see=new IntersectionObserver(E=>E.forEach(e=>{ e.target.classList.toggle('in',e.isIntersecting); if (e.isIntersecting) rdPaint(e.target); }),{root:sc,rootMargin:'160px'}); m.querySelectorAll('.rr-o').forEach(b=>see.observe(b));
  const calm=matchMedia('(prefers-reduced-motion: reduce)').matches; let tk=0; const loop=setInterval(()=>{ if (!m.isConnected) return clearInterval(loop); if (calm) return; tk=(tk+1)%22; m.querySelectorAll('.rr-o.k-strike.in canvas[data-ok]').forEach(c=>{ const x=LV_ROAD[+c.dataset.i], q=c.getContext('2d'); q.clearRect(0,0,80,80); if (tk<12) q.drawImage(RDZ.frame(x[2],tk),0,0); }); },80);
  const go=(v,b)=>{ const p=R.at(v); return sc.scrollTo({top:Math.max(0,top(p.y)-VH*.56),behavior:b||'instant'}); }; go(from); paintLand();
  let own=0; for (const e of ['pointerdown','wheel']) sc.addEventListener(e,()=>{ own=1; },{passive:true});
  (async()=>{ const c=m.querySelector('.rr-m'), s=K6L.breathe(await K6L.figure(K6L.me(),'stand')); if (!m.isConnected) return; const b=new K6L.Body(c,2), fy=K6L.footOf(s); try { b.lt=await rdLt(rrLand(land()),'rr'+land()); } catch(e){} b.idle(s,120); const put=(v,h=0)=>{ const p=R.at(v); c.style.left=p.x-(s.fx||s.w/2)*2+'px'; c.style.top=top(p.y)+2-fy*2-h+'px'; }; put(from); if (from>=now||calm) return put(now);
    await new Promise(r=>setTimeout(r,450)); const T=Math.min(2600,900+(now-from)*900), t0=performance.now(), step=t=>{ if (!m.isConnected) return; const k=Math.min(1,(t-t0)/T), e=k<.5?2*k*k:1-(2-2*k)*(2-2*k)/2, v=from+(now-from)*e; put(v,Math.abs(Math.sin(k*Math.PI*Math.max(3,Math.round(T/240))))*13); if (!own) go(v); if (k<1) return requestAnimationFrame(step); put(now); try { SFX.play('level'); } catch(e){} confetti(); }; requestAnimationFrame(step); })().catch(e=>console.warn('road you',e));
  const shut=()=>{ m.remove(); render(); }; m.querySelector('.rr-x').onclick=shut; m.querySelector('.rr-f')?.addEventListener('click',()=>go(now,calm?'auto':'smooth'));
  m.addEventListener('click',e=>{ const b=e.target.closest('.rr-o'); if (b) rrShow(m,b,st,shut); }); if (X.at!==xp||X.seen!==lv){ X.at=xp; X.seen=lv; commit({skipXp:true}); } }
/* one prize, up close. Picking it up puts it on if it can be worn */
function rrShow(m,b,st,shut){ const i=+b.dataset.i, x=LV_ROAD[i], c=st(x), k=x[1], lk=c==='lock'||c==='next', wear=!!rdWear[k], d=document.createElement('div'), [s,z]=rrSize(x), room=k==='room'?PXW[RD_ROOM[x[2]]].src:''; if (c==='take'){ rrGot()[rrKey(x)]=1; commit({skipXp:true}); b.classList.replace('take','have'); try { SFX.play('coin'); hapHit('kill'); } catch(e){} confetti(); }
  d.className='rr-s '+(lk?'lk ':'')+(room?'rm':''); d.innerHTML=`${room?`<div class="rr-sb" style="background-image:url(${room})"></div>`:'<i class="rr-r"></i>'}<div class="rr-sp">${room||k==='dye'?'<canvas class="rr-sm"></canvas>':rdPic(x,s).replace('<canvas',`<canvas style="width:${s*(z+1)}px;height:${s*(z+1)}px"`)}</div><div class="rr-st"><h2>${esc(rdName(x))}</h2><p>${esc(rdSay(x))}</p><button class="btn rr-go"></button>${lk||wear?'<button class="rr-bk">Back</button>':''}</div>`; m.append(d); rdPaint(d);
  const cv=d.querySelector('.rr-sm'); if (cv) (async()=>{ const me=K6L.me(), q=k==='dye'?{...me,d:{...me.d,[me.k]:K6L.DYE.findIndex(v=>v[0]===x[2])}}:me, B=new K6L.Body(cv,4); if (room) B.lt=await rdLt(room,x[2]); B.idle(K6L.breathe(await K6L.figure(q,'stand')),120); B.play(await K6L.figure(q,'sig'),95); })().catch(()=>{});
  if (k==='strike'){ const p=d.querySelector('.rr-sp canvas'), q=p.getContext('2d'); let f=0; const t=setInterval(()=>{ if (!p.isConnected) return clearInterval(t); q.clearRect(0,0,80,80); if (f<12) q.drawImage(RDZ.frame(x[2],f),0,0); f=(f+1)%18; },70); }
  const G=d.querySelector('.rr-go'), bye=()=>d.remove(), say=()=>{ G.textContent=lk?`LEVEL ${x[0]}`:wear?(rdOn(x)?'TAKE OFF':'USE'):k==='relic'||k==='slot'?'RELICS':k==='class'?'CLASSES':k==='looks'?'MARKET':'OK'; G.disabled=lk; }; say();
  G.onclick=()=>{ if (wear){ if (rdUse(i)===undefined) return; m.querySelectorAll('.rr-o').forEach(o=>o.classList.toggle('on',o.classList.contains('have')&&rdOn(LV_ROAD[+o.dataset.i]))); return bye(); } bye(); if (k==='relic'||k==='slot'){ shut(); relicsOpen(); } else if (k==='class'){ shut(); classOpen(); } else if (k==='looks'){ m.remove(); shopOpen('l'); } }; d.querySelector('.rr-bk')?.addEventListener('click',bye); d.addEventListener('click',e=>{ if (e.target===d||e.target.closest('.rr-sp,.rr-sb,.rr-r')) bye(); }); }
async function rdLt(src,id){ const im=await CAMP.kit.load(src), c=document.createElement('canvas'); c.width=im.width; c.height=im.height; c.getContext('2d').drawImage(im,0,0); return lightAt(c,im.width/2,im.height*.8,im.width*.3,im.height*.5,'rd'+id); }

/* ---------- where the rewards live ---------- */
/* your page: the place you picked stands behind you */
{ const f=hePage; hePage=function(){ const r=rdRoom(), n=rrWait().length>0; let h=f.apply(this,arguments); if (r) h=h.replace('<div class="he-d" style="',`<div class="he-d rm" style="--rm:url(${r});`); return n?h.replace('<button class="he-l"','<button class="he-l new"'):h; }; }
/* camp: your own flag by the fire from level 2 */
{ const f=CAMP.mount; CAMP.mount=async function(){ const r=await f.apply(this,arguments); try { const sg=document.querySelector('#camp .cz[data-up] .z-hero')?.parentElement; if (sg&&rdLv()>=2&&!sg.querySelector('.z-fl')){ const i=document.createElement('i'), a=clNow(); i.className='z-fl'; i.style.backgroundImage=`url(${tkFlag(a?CLS[a].c:'#8a5ad8',1)})`; sg.insertBefore(i,sg.querySelector('.z-hero')); } } catch(e){ console.warn('flag',e); } return r; }; }
