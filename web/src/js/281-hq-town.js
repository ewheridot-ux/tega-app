// b272: PixelLab buildings — each one upgrades with its category level (1–2 starter · 3–4 upgraded · 5 landmark)
const HQS={};
function hqTier(b){ if (!b.lvl) return 0; for (let t=Math.min(5,b.lvl); t>1; t--) if (hqK(b.k+'_'+t)) return t; return 1; }
// b331: one sprite pipeline for everything in the city. hqK prefers the 128px HD art (hd_*), falls back to the older 64px set.
const hqK=k=>!window.PXT?null:PXT['hd_'+k]?'hd_'+k:PXT[k]?k:null;
// a sprite standing on a footprint (tiles x,y,w,d): as wide as the footprint's diamond (× sc), feet on its front corner
function hqSprAt(key, x, y, w, d, sc){ const m=PXT[key], lw=(w+d)*ISO.TW*(sc||1), s=lw/m.w, sw=m.w*s, sh=m.h*s, cx=(ISO.P(x,y+d)[0]+ISO.P(x+w,y)[0])/2, bot=ISO.P(x+w,y+d)[1]+ISO.Z;
  return {key, x:Math.round(cx-sw/2), y:Math.round(bot-sh), w:sw, h:sh, dep:x+y+w+d, fp:[x,y,w,d], px:[Math.max(1,Math.round(sw)),Math.max(1,Math.round(sh))]}; }
function hqSprMeta(b){ const t=hqTier(b), key=t?hqK(b.k+'_'+t):hqK('lot'); if (!key) return null; const L=HQ_LOT[b.k]; if (!L) return null; const [x,y,w,d]=L, m=hqSprAt(key,x,y,w,d,t?[.95,1,1.06,1.12,1.18][t-1]:1);   /* an area you haven't started is a construction site */
  return {...m, top:Math.round(m.h-(w+d)*ISO.TH/2)}; }
function hqPlaceSpr(){ return Object.entries(HQ_PLACE).map(([k,pl])=>{ const key=hqK('place_'+k); if (!key) return null; const [x,y,w,d]=pl.L; return {...hqSprAt(key,x,y,w,d,pl.sc||1), k}; }).filter(Boolean); }
// every sprite in the scene: area buildings, places, fountain, trees, lamps, benches, statues, billboard, homes and the outskirts
function hqAllSpr(D, CY){ const out=[], era=CY.era||0, sn=CY.sn||4, TK='tree_'+['','winter','spring','summer','fall'][sn];
  for (const b of D){ const m=hqSprMeta(b); if (m) out.push(m); }
  out.push(...hqPlaceSpr());
  const put=(k,gx,gy,sz,front,flip,shadow)=>{ const key=hqK(k); if (key) out.push({...hqSprAt(key,gx-sz/2,gy-sz/2,sz,sz,1), front:!!front, flip:!!flip, shadow:!!shadow}); };
  const hsh=(x,y)=>{ const v=Math.sin(x*12.9898+y*78.233)*43758.5453; return v-Math.floor(v); }, tree=(gx,gy,sz,front)=>{ const h=hsh(gx,gy), TB=sn===2?'tree_summer_b':TK+'_b'; put(h>.55&&hqK(TB)?TB:TK, gx, gy, sz*(.9+hsh(gy,gx)*.2), front, h*7%1>.5, true); };   // two tree shapes, mirrored at random: no clones
  put('fountain',HQ_FTN[0],HQ_FTN[1],2.8);
  for (const [tx,ty] of HQ_TREES(era)) tree(tx,ty,.85);
  for (const [lx,ly] of HQ_LAMPS(era)) put('lamp',lx,ly,.26,false,false,true);
  for (const [bx,by,fl] of HQ_BENCH.slice(0,era>=1?4:2)) put('bench',bx,by,.6,false,fl);
  for (let i=0;i<Math.min(4,CY.years||0);i++) put('statue',HQ_STATUE[i][0],HQ_STATUE[i][1],.45,false,false,true);
  if (era>=3) put('billboard',HQ_GX-.6,HQ_SW+.5,1.6);
  for (const q of (HQI.LSprops||[])) /^tree_/.test(q.key)?tree(q.gx,q.gy,q.sz,q.front):put(q.key,q.gx,q.gy,q.sz,q.front,false,true);
  return out; }
function hqPxDown(im, tw, th){ const c=document.createElement('canvas'); c.width=tw; c.height=th; const x=c.getContext('2d'); x.imageSmoothingEnabled=true; try { x.imageSmoothingQuality='high'; } catch(e){} x.drawImage(im,0,0,tw,th);
  try { const D=x.getImageData(0,0,tw,th), a=D.data; for (let i=3;i<a.length;i+=4) a[i]=a[i]>=120?255:0; x.putImageData(D,0,0); } catch(e){} return c; }
function hqPxUp(im, tw, th){ const c=document.createElement('canvas'); c.width=tw; c.height=th; const x=c.getContext('2d'); x.imageSmoothingEnabled=false; x.drawImage(im,0,0,tw,th); return c; }
function hqSprImg(key, night, px){ const ck=key+(px?'@'+px[0]+'x'+px[1]:''); let e=HQS[ck]; if (!e){ e=HQS[ck]={ok:false}; const im=new Image(); im.onload=()=>{ const base=!px||(px[0]===im.width&&px[1]===im.height)?im:px[0]<im.width?hqPxDown(im,px[0],px[1]):hqPxUp(im,px[0],px[1]); e.img=base; try { const c=document.createElement('canvas'); c.width=base.width; c.height=base.height; const x=c.getContext('2d'); x.drawImage(base,0,0); const D=x.getImageData(0,0,c.width,c.height), a=D.data;
      const glow=!/tree|fountain|bench|statue|well|place_season/.test(key); for (let i=0;i<a.length;i+=4){ const r=a[i],g=a[i+1],bb=a[i+2]; const lit=glow&&r>225&&g>185&&bb<160&&r-bb>80;   /* window light only — not leaves, sandstone or gold roofs */ if (!lit){ a[i]=r*.42+8; a[i+1]=g*.42+6; a[i+2]=bb*.5+26; } else { a[i]=255; a[i+1]=Math.min(255,g+30); a[i+2]=120; } }
      x.putImageData(D,0,0); e.night=c; } catch(err){} e.ok=true; HQI.ckey=null; }; im.src=PXT[key].src; } return e.ok?(night&&e.night?e.night:e.img):null; }
function hqH(b){ const sm=hqSprMeta(b); if (sm) return sm.top; return hqH0(b); }
function hqH0(b){ if(!b.lvl) return 0; const f=b.tot?Math.min(1,b.on/b.tot):0; return Math.min(84, Math.round(16+60*Math.pow(f,.7)) + (b.k==='content'?10:0)); }
function hqBench(B,bx,by,night){ const {P}=ISO, p=P(bx,by); const wd=night?'#5a3e2c':'#9c6b43'; B.rect(p[0]-3,p[1]-3,7,1,wd); B.rect(p[0]-3,p[1]-5,7,1,wd); B.px(p[0]-3,p[1]-2,'#1c1a28'); B.px(p[0]+3,p[1]-2,'#1c1a28'); }
function hqFountainBig(B,fx,fy,night){ const {P}=ISO, O='#1c1a28', st={top:night?'#7a7890':'#d9d4c6',left:night?'#57556b':'#a9a395',right:night?'#454358':'#8c8679'}, wt=night?'#2f5c96':'#5fb4e6', wt2=night?'#4f86c8':'#9fdcff';
  B.box(fx-1.25,fy-1.25,2.5,2.5,0,4,st,O); B.poly([P(fx-1,fy-1,4),P(fx+1,fy-1,4),P(fx+1,fy+1,4),P(fx-1,fy+1,4)],wt);
  for (let i=0;i<14;i++){ const a=P(fx-1+((i*7)%20)/10, fy-1+((i*13)%20)/10, 4); B.px(a[0],a[1],wt2); }
  B.box(fx-.35,fy-.35,.7,.7,4,10,st,O); B.box(fx-.6,fy-.6,1.2,1.2,14,2,st,O);
  const c=P(fx,fy,16); B.rect(c[0],c[1]-5,1,5,wt2); B.rect(c[0]-2,c[1]-6,5,1,wt2); B.px(c[0]-3,c[1]-5,wt2); B.px(c[0]+3,c[1]-5,wt2);
  // quest board: a wooden notice board on the fountain's front face, papers pinned on it
  const q=P(fx+.35,fy+.35,4); const wd=night?'#5a3e2c':'#8a5a2e', pp=night?'#d8cfb8':'#fff3d6';
  B.rect(q[0]-6,q[1]-11,12,8,O); B.rect(q[0]-5,q[1]-10,10,6,wd); B.rect(q[0]-4,q[1]-9,3,4,pp); B.rect(q[0],q[1]-9,4,2,pp); B.rect(q[0],q[1]-6,3,1,pp); B.px(q[0]-3,q[1]-9,'#ff4f87'); B.px(q[0]+1,q[1]-9,'#ff4f87');
  B.rect(q[0]-4,q[1]-3,1,3,O); B.rect(q[0]+3,q[1]-3,1,3,O); }
function hqFountain(B,fx,fy,night){ const {P}=ISO; B.box(fx-.45,fy-.45,.9,.9,0,3,{top:night?'#2a4a7a':'#7fc6e8',left:'#9a9aa8',right:'#7a7a88'},'#1c1a28'); const c=P(fx,fy,3); B.rect(c[0],c[1]-6,1,6,'#9a9aa8'); B.rect(c[0]-1,c[1]-7,3,1,night?'#9fd7ff':'#d9f3ff'); }
function hqBillboard(B,bx,by,night,CY){ const {P}=ISO, p=P(bx,by); B.rect(p[0]-5,p[1]-12,1,12,'#1c1a28'); B.rect(p[0]+5,p[1]-12,1,12,'#1c1a28'); B.rect(p[0]-7,p[1]-21,15,9,'#1c1a28'); B.rect(p[0]-6,p[1]-20,13,7,night?'#1b4a66':'#4dd8ff'); B.rect(p[0]-4,p[1]-18,9,1,'#ffffff'); B.rect(p[0]-4,p[1]-16,6,1,'#ffffff'); }
function hqMonument(B,mx,my,night,i){ const {P}=ISO; B.box(mx-.25,my-.25,.5,.5,0,3,{top:'#d9d6cc',left:'#a8a598',right:'#8a8778'},'#1c1a28'); const c=P(mx,my,3), g=night?'#c9a23a':'#ffd25e'; B.rect(c[0],c[1]-7,2,5,g); B.rect(c[0],c[1]-9,2,2,g); B.px(c[0]-1,c[1]-6,g); B.px(c[0]+2,c[1]-8-(i%2),g); }
const HQ_ERA=[[0,'Outpost'],[5,'Village'],[12,'Town'],[20,'City'],[28,'Metropolis']];
function hqCity(D){ const sum=D.reduce((a,b)=>a+b.lvl,0); let era=0; HQ_ERA.forEach(([n],i)=>{ if (sum>=n) era=i; });
  const start=Object.keys(S.days||{}).sort()[0]||TODAY, dIn=Math.max(0,daysBetween(start,TODAY)), years=Math.floor(dIn/365), year=Math.min(5,years+1);
  let sn=4; try { sn=season().n; } catch(e){}
  let folk=3; try { folk=Math.max(3,Math.min(16, 3+(srcVal('events',addDays(TODAY,-29),TODAY)||0)*2+Math.floor(((S.circle||{}).people||[]).length/2))); } catch(e){}
  let cars=1; try { const m=TODAY.slice(0,7); cars=Math.max(1,Math.min(3,1+mAll().filter(e=>e.t==='job'&&e.s!=='cancelled'&&String(e.start||'').slice(0,7)===m).length)); } catch(e){}
  const grow=D.filter(b=>b.lvl<5&&b.prog>0).sort((a,b)=>b.prog-a.prog)[0];
  return {sum, era, eraName:HQ_ERA[era][1], next:HQ_ERA[era+1]||null, year, years, sn, folk, cars, crane:grow?grow.k:null}; }
/* ---- HQ runtime: static town cached, small things animated, Tega walks the sidewalk ---- */
const HQI={ key:'', img:null, art:null, hw:{gx:6, tx:6, act:'idle', until:0, face:1, last:0, i:0, t0:0}, car:-3, cloud:0 };
function hqNight(){ if (window.__hqNight!=null) return window.__hqNight; const h=new Date().getHours(); return h<6||h>=19; }
function hqTunnels(night){ const B=new ISO.Buf(), O=hqPal(night).out, rock={top:night?'#3a3f4a':'#8d93a0',left:night?'#2a2e37':'#6c717d',right:night?'#1f222a':'#555a65'};
  // west mouth (far end) and east mouth (near end) straddle the road rows 8..10
  B.box(0,7.9,.9,2.2,0,15,rock,O); B.box(13.1,7.9,.9,2.2,0,15,rock,O);
  // dark openings facing the road
  for (let u=0; u<13; u++) for (let v=0; v<10; v++){ const dx=Math.abs(u-6); if (v>7 && dx>4) continue; if (v>8 && dx>2) continue; B.facePx('R',0,7.9,.9,2.2,0,u+2,v,v>=9-Math.floor(dx/3)?'#3a3f4a':'#05040a'); }
  const c=document.createElement('canvas'); c.width=ISO.W; c.height=ISO.H; c.getContext('2d').putImageData(new ImageData(new Uint8ClampedArray(B.d.buffer), ISO.W, ISO.H),0,0); return c; }
function hqStatic(D){ const night=hqNight(), CY=hqCity(D); HQI.city=CY; HQI.boss=hqBossMarks(); const key=JSON.stringify([night,CY,D.map(b=>[b.k,b.lvl,b.on,Math.round(b.act/10)])]);
  if (HQI.key!==key){ const B=hqDraw(D,{night,city:CY}); const id=new ImageData(new Uint8ClampedArray(B.d.buffer.slice(0)), ISO.W, ISO.H); HQI.img=id; HQI.key=key; HQI.ckey=null; HQI.LSprops=B.props||[]; HQI.night=night; HQI.D=D; HQI.boxes=hqBoxes(D); HQI.fg=null; if (B.fg){ const fc=document.createElement('canvas'); fc.width=ISO.W; fc.height=ISO.H; fc.getContext('2d').putImageData(new ImageData(new Uint8ClampedArray(B.fg.d.buffer), ISO.W, ISO.H),0,0); HQI.fg=fc; } }
  return HQI.img; }
function hqBoxes(D){ const {P}=ISO; return D.map(b=>{ const L=HQ_LOT[b.k]; if(!L) return null; const Z=ISO.Z, [x,y,w,d]=L, h=b.lvl?hqH(b)+(b.lvl>=4?7*Z:0):6*Z;
  const pts=[P(x,y,h+10*Z),P(x+w,y,h),P(x+w,y+d,0),P(x,y+d,0),P(x,y+d,h)]; const xs=pts.map(p=>p[0]), ys=pts.map(p=>p[1]); return {i:b.i, k:b.k, x0:Math.min(...xs)-Z, x1:Math.max(...xs)+Z, y0:Math.min(...ys)-6*Z, y1:Math.max(...ys)+Z, depth:x+w+y+d, door:x+w/2}; }).filter(Boolean); }
function hqHit(ev, c){ const r=c.getBoundingClientRect(), ax=(ev.clientX-r.left)*ISO.W/r.width, ay=(ev.clientY-r.top)*ISO.H/r.height;
  { const f=ISO.P(HQ_FTN[0],HQ_FTN[1],8*ISO.Z); if (Math.abs(ax-f[0])<14*ISO.Z && Math.abs(ay-f[1])<14*ISO.Z){ questLogOpen(); return; } }
  const pl=hqPlaceSpr().filter(m=>ax>=m.x+2&&ax<=m.x+m.w-2&&ay>=m.y+3*ISO.Z&&ay<=m.y+m.h).map(m=>({place:m.k, depth:m.dep}));
  const hit=(HQI.boxes||[]).filter(b=>ax>=b.x0&&ax<=b.x1&&ay>=b.y0&&ay<=b.y1).concat(pl).sort((a,b)=>b.depth-a.depth)[0]; if (!hit) return;
  if (hit.place){ hqPlaceFlash(hit.place); return new Function(HQ_PLACE[hit.place].go)(); } hqTap(hit.i); }
// tapping a place's name under the map lifts that building for a moment, so the row and the map read as one thing
function hqPlaceFlash(k){ HQI.flash={k, t:performance.now()}; }
function hqCarSprite(){ if (HQI.carC) return HQI.carC; const B=new ISO.Buf(); const {P}=ISO; // tiny iso car, drawn once off-screen near grid origin
  B.box(0,0,1.1,.6,1,3,{top:'#ff5a7a',left:'#d63a5e',right:'#a82848'},'#1c1a28'); B.box(.25,.1,.6,.45,4,2,{top:'#bfeaff',left:'#7fc6e8',right:'#5aa0c4'},'#1c1a28');
  const c=document.createElement('canvas'); c.width=ISO.W; c.height=ISO.H; c.getContext('2d').putImageData(new ImageData(new Uint8ClampedArray(B.d.buffer), ISO.W, ISO.H),0,0); HQI.carC=c; HQI.carO=P(0,0,0); return c; }
// b331: the still parts of the city are composed once (sky / ground + every sprite behind the people / sprites in front of them),
// then each frame only draws what moves: clouds, smoke, the fountain spray, townsfolk, pigeons, leaves
function hqCompose(){ const W=ISO.W, H=ISO.H, mk=()=>{ const a=document.createElement('canvas'); a.width=W; a.height=H; return a; }, night=HQI.night, Z=ISO.Z, SB=ISO.OY-4*Z;
  const sky=HQI.sky ||= mk(), st=HQI.stat ||= mk(), fr=HQI.front ||= mk(), a=st.getContext('2d'), f=fr.getContext('2d'), k=sky.getContext('2d');
  k.putImageData(HQI.img,0,0,0,0,W,SB+8*Z); a.clearRect(0,0,W,H); a.putImageData(HQI.img,0,0,0,SB,W,H-SB); f.clearRect(0,0,W,H);   // sky behind the clouds; ground + town in front of them
  a.imageSmoothingEnabled=f.imageSmoothingEnabled=false;
  const L=hqAllSpr(HQI.D, HQI.city||{}).sort((p,q)=>p.dep-q.dep); HQI.spr=L;
  for (const m of L){ if (!m.shadow) continue; a.fillStyle=night?'rgba(0,0,10,.28)':'rgba(30,40,20,.2)'; a.beginPath(); a.ellipse(m.x+m.w/2, m.y+m.h-1.5*Z, m.w*.34, m.w*.14, 0, 0, 7); a.fill(); }   // soft contact shadows on the ground
  for (const m of L) hqSprImg(m.key, night, m.px);   // warm the cache; the sprites themselves are drawn each frame, sorted with the people
  // sun / moon as PixelLab art when it's there (the sky's drawn shapes are covered)
  const orb=hqK(night?'moon':'sun'); if (orb){ const m=PXT[orb], w=(night?13:17)*Z, im=hqSprImg(orb,false,[w,Math.round(m.h*w/m.w)]); if (im) k.drawImage(im, ISO.W-34*Z, 6*Z); } }
// draw one sprite (mirrored if asked)
function hqBlit(g, m, night){ const im=hqSprImg(m.key, night, m.px); if (!im) return; if (m.flip){ g.save(); g.translate(m.x+im.width, m.y); g.scale(-1,1); g.drawImage(im,0,0); g.restore(); } else g.drawImage(im, m.x, m.y); }
// a person at (gx,gy) is in front of a footprint when past its far edge on either axis
const hqInFront=(gx,gy,fp)=>gx>=fp[0]+fp[2]-.05 || gy>=fp[1]+fp[3]-.05;
function hqFrame(c, now){ const D=HQI.D; if (!D||!HQI.img) return; if (HQI.ckey!==HQI.key){ HQI.ckey=HQI.key; hqCompose(); }
  const W=ISO.W, H=ISO.H, Z=ISO.Z, {P}=ISO, night=HQI.night;
  const art=HQI.art ||= (()=>{ const a=document.createElement('canvas'); a.width=W; a.height=H; return a; })(), ax=art.getContext('2d'); ax.imageSmoothingEnabled=false;
  ax.drawImage(HQI.sky,0,0);
  // clouds (day) drift behind the town; stars twinkle (night)
  const CL=[hqK('cloud_1'),hqK('cloud_2')];
  if (!night && CL[0]){ const span=W/Z+80; [[0,16,1,0],[95,34,.75,1],[160,10,.6,0],[230,26,.85,1]].forEach(([o,cy,sc,v])=>{ const key=CL[v]||CL[0], m=PXT[key], w=Math.round(44*sc*Z), im=hqSprImg(key,false,[w,Math.round(m.h*w/m.w)]); if (!im) return; const X=Math.round((((o+now/260)%span)+span)%span-50)*Z; ax.globalAlpha=.95; ax.drawImage(im,X,cy*Z); ax.globalAlpha=1; }); }
  else if (!night){ const off=(now/220)%(W/Z+60)-40; ax.fillStyle='rgba(255,255,255,.88)'; for (const [cx,cy,s] of [[off,22,1],[off+110,36,.8],[off-90,14,.7],[off+190,28,.9]]){ const X=Math.round((((cx%(W/Z+60))+W/Z+60)%(W/Z+60)-30)*Z), Y=cy*Z; ax.fillRect(X,Y,Math.round(18*s)*Z,3*Z); ax.fillRect(X+3*Z,Y-2*Z,Math.round(9*s)*Z,2*Z); ax.fillRect(X+2*Z,Y+3*Z,Math.round(13*s)*Z,Z); } }
  else { ax.fillStyle='#ffffff'; for (let i=0;i<7;i++){ if (Math.floor(now/400+i*7)%5===0){ const sx=((i*47+13)%(W/Z))*Z, sy=((i*19+5)%50)*Z; ax.fillRect(sx-Z,sy,3*Z,Z); ax.fillRect(sx,sy-Z,Z,3*Z); } } }
  ax.drawImage(HQI.stat,0,0);
  // people collect into a list (hqFolk), then sprites and people are drawn together back to front
  HQI.folk=[]; hqPeople(ax, now, night); try { hqLife(ax, now, night); } catch(e){}
  { const L=HQI.spr||[], at=L.map(()=>[]), pre=[];
    for (const f of HQI.folk){ let k=-1; for (let j=0;j<L.length;j++) if (!L[j].front && L[j].fp && hqInFront(f.gx,f.gy,L[j].fp)) k=j; (k<0?pre:at[k]).push(f); }
    const drawF=list=>list.sort((a,b)=>a.gx+a.gy-b.gx-b.gy).forEach(f=>f.draw(ax));
    drawF(pre); L.forEach((m,j)=>{ if (!m.front) hqBlit(ax,m,night); drawF(at[j]); }); }
  const pl=HQI.pl ||= (()=>{ const a=document.createElement('canvas'); a.width=W; a.height=H; return a; })(), px=pl.getContext('2d'); px.clearRect(0,0,W,H); px.imageSmoothingEnabled=false;
  // chimney smoke from the forge when it's been busy
  for (const b of D){ if (b.k!=='grillz' || !(b.act>0) || !b.lvl) continue; const m=hqSprMeta(b); if (!m) continue; const a=[m.x+m.w*.62, m.y+m.h*.12];
    for (let k=0;k<4;k++){ const t=((now/1400)+k/4)%1; px.fillStyle=`rgba(${night?'150,150,170':'230,230,236'},${(1-t)*.85})`; const s=(t<.5?2:3)*Z; px.fillRect(Math.round(a[0]+Math.sin(t*6+k)*2*Z+t*4*Z), Math.round(a[1]-3*Z-t*16*Z), s, s); } }
  for (const m of (HQI.spr||[])) if (m.front) hqBlit(px,m,night);
  // a place you tapped in the row under the map lifts for a moment
  if (HQI.flash && now-HQI.flash.t<700){ const m=(HQI.spr||[]).find(q=>q.k===HQI.flash.k), im=m&&hqSprImg(m.key, night, m.px); if (im){ const up=Math.round(Math.sin((now-HQI.flash.t)/700*Math.PI)*3*Z); px.filter='brightness(1.3)'; px.drawImage(im, m.x, m.y-up); px.filter='none'; } }
  if (HQI.fg) px.drawImage(HQI.fg,0,0);
  devFit(c, c.offsetWidth||360, (c.offsetWidth||360)*H/W); const x=c.getContext('2d'); x.imageSmoothingEnabled=false; x.setTransform(1,0,0,1,0,0); x.clearRect(0,0,c.width,c.height);
  x.drawImage(art,0,0,c.width,c.height); x.drawImage(pl,0,0,c.width,c.height); }
function hqWalker(x, c, now){ const k=c.width/ISO.W, W=HQI.hw, D=HQI.D; if (!PXW.me_walk || !pxwReady('me_walk')) return;
  const dt=Math.min(100, now-(W.last||now)); W.last=now;
  const stops=(HQI.boxes||[]).slice().sort((a,b)=>a.door-b.door); const top=D.slice().sort((a,b)=>b.act-a.act)[0];
  if (W.act==='walk'){ const dd=W.tx-W.gx, step=0.0011*dt; if (Math.abs(dd)<=step){ W.gx=W.tx; W.act=W.next; W.t0=now; W.until=now+W.dur; } else { W.gx+=Math.sign(dd)*step; W.face=Math.sign(dd); } }
  else if (now>W.until){ if (W.act!=='idle'&&W.act!=='rest'){ W.act='rest'; W.t0=now; W.until=now+800+Math.random()*900; } else { const s=stops[(W.i++)%Math.max(1,stops.length)]; if (s){ W.tx=Math.max(.4,Math.min(HQ_GX-.6,s.door)); const isTop=top&&s.k===top.k; W.next=isTop?'me_work':'me_look'; W.dur=isTop?5200:2400; W.act='walk'; W.t0=now; } } }
  const kk=W.act==='walk'?'me_walk':W.act==='rest'||W.act==='idle'?'me_side':W.act; const S2=PXW[kk]||PXW.me_side; if(!S2) return;
  const fps=kk==='me_walk'?110:kk==='me_work'?140:170, f=S2.n>1?Math.floor((now-(W.t0||0))/fps)%S2.n:0, flip=W.face<0&&(kk==='me_walk'||kk==='me_side');
  const feet=ISO.P(W.gx,HQ_SW,0), sc=k*26/S2.h, dx=feet[0]*k-S2.w*sc/2, dy=feet[1]*k-S2.h*sc+2*k;
  x.fillStyle='rgba(0,0,0,.28)'; x.fillRect(feet[0]*k-5*k, feet[1]*k, 10*k, 1.5*k);
  x.imageSmoothingEnabled=false; const kk2=PXW[kk]?kk:'me_side', ff=PXW[kk]?f:0;
  const o=hqWalker.o ||= document.createElement('canvas'); o.width=S2.w; o.height=S2.h; const ox=o.getContext('2d'); ox.imageSmoothingEnabled=false; ox.clearRect(0,0,o.width,o.height); pxwFrame(ox, kk2, ff, 0, 0, flip, 1);
  ox.globalCompositeOperation='source-in'; ox.fillStyle=HQI.night?'rgba(255,230,160,.9)':'rgba(255,255,255,.95)'; ox.fillRect(0,0,o.width,o.height); ox.globalCompositeOperation='source-over';
  const rr=Math.max(1,Math.round(k*.6)); for (const [a,b] of [[rr,0],[-rr,0],[0,rr],[0,-rr]]) x.drawImage(o, dx+a, dy+b, S2.w*sc, S2.h*sc);
  pxwFrame(x, kk2, ff, dx, dy, flip, sc); }


// b264: more life on the square — fountain spray, pigeons, strollers, bench sitters, birds, falling leaves/snow/petals, fireflies & lamp glow at night
const HQ_TREES=era=>[[2.7,-.4],[5.7,-.4],[8.7,-.4],[11.7,-.4],[-.4,2.7],[-.4,5.7],[-.4,8.7]].concat(era>=1?[[14.8,2.7],[14.8,5.7],[14.8,8.7]]:[]);   // one per alley, never in the square
function hqLife(ax, now, night){ const {P}=ISO, Z=ISO.Z, CY=HQI.city||{}, era=CY.era||0, sn=CY.sn||4, fx=HQ_FTN[0], fy=HQ_FTN[1], T=now/1000;
  const px=(x,y,c,a,w,h)=>{ ax.globalAlpha=a==null?1:a; ax.fillStyle=c; ax.fillRect(Math.round(x),Math.round(y),(w||1)*Z,(h||1)*Z); ax.globalAlpha=1; };
  // pigeons around the fountain: peck, hop, and scatter now and then (PixelLab pigeon when loaded)
  const scat=(Math.floor(T/14)%3===0) && (T%14)<2.2, pg=PXW.pigeon_walk&&pxwReady('pigeon_walk')?PXW.pigeon_walk:null;
  for (let i=0;i<5;i++){ const a=i*1.3+.4, rr=1.9+(i%2)*.4, base=P(fx+Math.cos(a)*rr, fy+Math.sin(a)*rr, 0); let x=base[0], y=base[1];
    if (scat){ const u=(T%14)/2.2; x+=Math.cos(a)*u*18*Z; y-=(u*22+Math.sin(u*9+i)*2)*Z; }
    if (pg){ const sc=6*Z/pg.h; pxwFrame(ax,'pigeon_walk',scat?0:Math.floor(T*6+i)%pg.n,x-pg.w*sc/2,y-pg.h*sc,i%2===0,sc); continue; }
    const peck=!scat && Math.floor(T*2+i*.7)%4===0; px(x,y-2*Z,night?'#5a5a6a':'#8a8a98',1,3,2); px(x+(i%2?0:2*Z),y-(peck?2:3)*Z,night?'#7a7a8a':'#c8c8d4'); }
  // strollers around the square (more when your social life is busy)
  const nS=Math.min(6, 2+Math.floor((CY.folk||3)/3));
  const hS=3.35, L=8*hS;   // a square walk around the fountain, outside the benches and statues
  for (let i=0;i<nS;i++){ const dir=i%2?1:-1, u=((((T*(.32+(i%3)*.05)+i*L/nS)*dir)%L)+L)%L, sg=Math.floor(u/(2*hS)), q=u-sg*2*hS-hS, o=hS+(i%2?.25:-.1);
    const [gx,gy,dx,dy]=[[fx+q,fy-o,1,0],[fx+o,fy+q,0,1],[fx-q,fy+o,-1,0],[fx-o,fy-q,0,-1]][sg]; hqFolk(ax, i+3, gx, gy, dx*dir, dy*dir, now, night); }
  // falling leaves / snow / petals by season
  const fall = sn===1?['#ffffff','#e8f4ff']: sn===2?['#ffc2da','#ff8fb3']: sn===3?null:['#ff9a3d','#d9622a','#ffd25e'];
  if (fall) for (const [tx,ty] of HQ_TREES(era)) for (let k=0;k<2;k++){ const ph=((T*.18)+k*.5+tx*.13)%1, b=P(tx,ty,26*Z), x=b[0]+(Math.sin(ph*9+k)*3+ph*4)*Z, y=b[1]+ph*24*Z; px(x,y,fall[(k+Math.round(tx))%fall.length],1-ph*.5); }
  if (sn===1) for (let k=0;k<20;k++){ const ph=((T*.08)+k/20)%1; px(((k*37+T*6)%(ISO.W/Z))*Z, ph*ISO.H*.9, '#ffffff', .8); }
  if (!night){ // a few birds crossing the sky
    const ph=(T/22)%1; if (ph<.6){ const bx=(ph/.6*(ISO.W/Z+40)-20)*Z, by=(28+Math.sin(T)*2)*Z; for (let k=0;k<3;k++){ const x=bx-k*7*Z, y=by+k*3*Z, w=Math.floor(T*6+k)%2; px(x-Z,y-w*Z,'#1c1a28'); px(x,y,'#1c1a28'); px(x+Z,y-w*Z,'#1c1a28'); } } }
  else { // fireflies near the trees + warm glow under the lamps
    for (const [tx,ty] of HQ_TREES(era)) for (let k=0;k<2;k++){ const b=P(tx,ty,8*Z), on=(Math.sin(T*3+tx*5+k*2)+1)/2; px(b[0]+Math.sin(T*.7+k+tx)*6*Z, b[1]-4*Z+Math.cos(T*.9+k)*4*Z, '#f6ff9a', on); }
    for (const [lx,ly] of HQ_LAMPS(era)){ const p=P(lx,ly,0); ax.fillStyle='rgba(255,220,140,.14)'; ax.beginPath(); ax.ellipse(p[0],p[1],8*Z,3.5*Z,0,0,7); ax.fill(); } }
}
// a townsperson, all from one PixelLab set: front view walking toward you (SW, mirrored for SE), back view walking away (NW, mirrored for NE)
function townN(){ let n=0; while (PXW['town'+n+'_nw_walk']) n++; return Math.max(1,n); }
function hqFolk(ax, i, gx, gy, dx, dy, now, night){ const {P}=ISO, Z=ISO.Z, p=P(gx,gy,0), NT=townN(), v=i%NT, xd=Math.abs(dx)>=Math.abs(dy), away=xd?dx<0:dy<0, flip0=xd?dx>0:dy<0,   /* the art faces left: mirror for the right-hand directions */ k0='town'+v+(away?'_nw':'_se')+'_walk', k=PXW[k0]?k0:'town'+v+'_nw_walk', flip=k===k0?flip0:!flip0, S2=PXW[k];
  if (S2 && pxwReady(k)){ const sc=11*Z/S2.h*(S2.pet?.55:1); (HQI.folk||[]).push({gx, gy, draw:g=>{ g.fillStyle=night?'rgba(0,0,10,.3)':'rgba(30,40,20,.22)'; g.beginPath(); g.ellipse(p[0],p[1],2*Z,.8*Z,0,0,7); g.fill(); if (night) g.filter='brightness(.55) saturate(.7) hue-rotate(-12deg)'; pxwFrame(g,k,Math.floor(now/120+i*2)%S2.n,p[0]-S2.w*sc/2,p[1]-S2.h*sc+Z*.5,flip,sc); if (night) g.filter='none'; }}); return; }   // shaded like the rest of the night scene   // about a doorway tall
  const C=HQ_FOLK[i%HQ_FOLK.length], skin=['#8a5a3c','#c68b5f','#5a3a28','#e0b08a'], x=Math.round(p[0]), y=Math.round(p[1]), st=Math.floor(now/180+i)%2;
  ax.fillStyle='rgba(0,0,0,.25)'; ax.fillRect(x-Z,y,4*Z,Z); ax.fillStyle=C[1]; ax.fillRect(x+(st?0:Z),y-2*Z,Z,2*Z); ax.fillRect(x+(st?Z:0),y-2*Z,Z,Z);
  ax.fillStyle=C[0]; ax.fillRect(x,y-5*Z,2*Z,3*Z); ax.fillStyle=skin[i%4]; ax.fillRect(x,y-7*Z,2*Z,2*Z); }
// townsfolk on the sidewalk in front of the square, walking and turning around at the ends (count grows with your social life)
const HQ_FOLK=[['#ff5a7a','#2a2a3a',.5,-.2,.55],['#4dd8ff','#3a2a1a',5.2,.25,.4],['#ffd25e','#1a2a4a',9.6,-.15,.7],['#9b7bff','#2a2a2a',8.4,.2,.45],['#5fd38a','#3a2a3a',3.1,.05,.6],['#ffffff','#4a3a2a',7.4,-.1,.5],['#ff9a3d','#22222f',1.0,.15,.35]];   // shirt, pants, start, lane offset, speed
function hqPeople(ax, now, night){ const n=(HQI.city||{}).folk||7, span=HQ_GX-1;
  HQ_FOLK.concat(HQ_FOLK.map(([s,p,x0,l,sp])=>[s,p,(x0*1.7)%span,l+.2,sp*.8])).slice(0,n).forEach(([,,x0,lane,sp],i)=>{ const raw=(x0+now/1000*sp*.35)%(span*2), fw=raw<span, gx=.5+(fw?raw:span*2-raw);
    hqFolk(ax, i, gx, HQ_SW+lane, fw?1:-1, 0, now, night); }); }
function hqLoop(now){ requestAnimationFrame(hqLoop); if (now-(hqLoop.t||0)<40) return; hqLoop.t=now; const cs=document.querySelectorAll('canvas.hq-iso'); if (!cs.length) return; for (const c of cs) hqFrame(c, now); }
requestAnimationFrame(hqLoop);

/* ---- Tega.exe logo: chunky 3D pixel wordmark (b184) ---- */
const LOGO_G={
 T:['######','######','..##..','..##..','..##..','..##..','..##..','..##..'],
 E:['######','######','##....','#####.','#####.','##....','######','######'],
 G:['.#####','######','##....','##.###','##.###','##..##','######','.####.'],
 A:['.####.','######','##..##','##..##','######','######','##..##','##..##'],
 e:['.##.','#..#','####','#...','.###'],
 x:['#..#','#..#','.##.','#..#','#..#'],
 '.':['##','##'] };
function logoSVG(h){ h=h||26; const F=[]; let cx=1;
  const put=(g,ox,oy,kind)=>g.forEach((row,y)=>[...row].forEach((ch,x)=>{ if(ch==='#') F.push({x:ox+x,y:oy+y,kind}); }));
  for (const L of 'TEGA'){ put(LOGO_G[L],cx,1,'big'); cx+=LOGO_G[L][0].length+1; }
  put(LOGO_G['.'],cx,7,'exe'); cx+=3; for (const L of 'exe'){ put(LOGO_G[L],cx,4,'exe'); cx+=LOGO_G[L][0].length+1; }
  const cur={x:cx,y:3}; const W=cx+6, H=12, bigW=4*7;
  const key=(x,y)=>x+','+y, face=new Map(F.map(p=>[key(p.x,p.y),p]));
  const ext=new Map(); for (const p of F){ const dmax=p.kind==='big'?2:1; for (let d=1; d<=dmax; d++){ const k=key(p.x+d,p.y+d); if(!face.has(k) && (!ext.has(k)||ext.get(k).d>d)) ext.set(k,{x:p.x+d,y:p.y+d,d,kind:p.kind}); } }
  for (let d=1; d<=2; d++){ for (let j=0;j<5;j++) for (let i=0;i<2;i++){ const k=key(cur.x+i+d,cur.y+j+d); if (d===1 && !ext.has(k)) ext.set(k,{x:cur.x+i+d,y:cur.y+j+d,d,kind:'cur'}); } }
  const all=new Set([...face.keys(), ...ext.keys()]); for (let j=0;j<5;j++) for (let i=0;i<2;i++) all.add(key(cur.x+i,cur.y+j));
  const lerp=(a,b,t)=>a.map((v,i)=>Math.round(v+(b[i]-v)*t)), stops=[[255,61,242],[180,107,255],[77,216,255]];
  const grad=x=>{ const t=Math.max(0,Math.min(1,(x-1)/(bigW-2))); return t<.5?lerp(stops[0],stops[1],t*2):lerp(stops[1],stops[2],(t-.5)*2); };
  const rgb=a=>`rgb(${a})`, light=a=>lerp(a,[255,255,255],.45), dark=(a,k)=>lerp(a,[10,4,24],k);
  let s='';
  // outline around the whole silhouette so it reads on any background
  const ol=new Set(); for (const k of all){ const [x,y]=k.split(',').map(Number); for (const [a,b] of [[1,0],[-1,0],[0,1],[0,-1]]){ const kk=key(x+a,y+b); if(!all.has(kk)) ol.add(kk); } }
  for (const k of ol){ const [x,y]=k.split(','); s+=`<rect x="${x}" y="${y}" width="1" height="1" fill="#0a0614"/>`; }
  for (const e of ext.values()){ const base=e.kind==='big'?grad(e.x-e.d):[77,216,255]; s+=`<rect x="${e.x}" y="${e.y}" width="1" height="1" fill="${rgb(dark(base, e.d===1?.55:.75))}"/>`; }
  for (const p of F){ const base=p.kind==='big'?grad(p.x):[77,216,255]; const top=!face.has(key(p.x,p.y-1)); s+=`<rect x="${p.x}" y="${p.y}" width="1" height="1" fill="${rgb(top?light(base):base)}"/>`; }
  s+=`<g class="logo-cur">${[0,1,2,3,4].map(j=>`<rect x="${cur.x}" y="${cur.y+j}" width="2" height="1" fill="${j===0?'#d9f7ff':'#4dd8ff'}"/>`).join('')}</g>`;
  return `<svg class="logo-svg" viewBox="0 0 ${W} ${H}" height="${h}" width="${Math.round(h*W/H)}" shape-rendering="crispEdges" role="img" aria-label="Tega.exe">${s}</svg>`; }


