/* ===================== b411: chests open like a game — a pixel chest drawn with depth (iron / silver / amethyst / gold by rarity), tap it 3×, the lid flies open, the cards rise out of it ===================== */
const CO_VX=(()=>{ const W=44, D=28, HB=22;
  const hex=h=>[parseInt(h.slice(1,3),16),parseInt(h.slice(3,5),16),parseInt(h.slice(5,7),16)];
  const WOOD=[hex('#8e3026'),hex('#7c2820'),hex('#9c3a2c'),hex('#863026')], GAP=hex('#3a1010'), GOLD=hex('#f2b63a'), GOLDL=hex('#ffd76a'), GOLDD=hex('#b07a1e'), KEY=hex('#140604'), GEM=hex('#e8243c'), GEML=hex('#ff8a96'), COIN=hex('#ffcf3a'), COIND=hex('#c88a1a');
  const hsh=(x,y,z)=>{ let h=(x*73856093)^(y*19349663)^(z*83492791); h=(h^(h>>>13))*1274126177; return ((h^(h>>>16))>>>0)/4294967295; };
  const band=x=>(x>=6&&x<=9)||(x>=34&&x<=37);
  const V=new Map(), key=(g,x,y,z)=>g+':'+x+','+y+','+z;
  const mat=c=>c===GAP?['d',0]:c===KEY?['k',0]:c===GEM?['r',0]:c===GEML?['r',1]:c===COIN?['c',0]:c===COIND?['c',-1]:c===GOLD?['g',0]:c===GOLDL?['g',1]:c===GOLDD?['g',-1]:['w',(c[0]>150?1:c[0]<120?-1:0)];
  const add=(g,x,y,z,c,f)=>{ const [m,t]=mat(c); V.set(key(g,x,y,z),{g,x,y,z,c,f:f||0,m,t}); };
  // body: hollow box, walls 2 thick
  for (let x=0;x<W;x++) for (let y=0;y<HB;y++) for (let z=0;z<D;z++){ const fb=z<2||z>D-3, sd=x<2||x>W-3; if (!(fb||sd||y<2)) continue;
    let c, f=0; if (y>=HB-3||y<3) { c=y===HB-1||y===2?GOLDL:GOLD; f=1; } else if (sd&&(z<=5||z>=D-6)) { c=GOLD; f=1; } else if (fb&&(x<=4||x>=W-5)) { c=GOLD; f=1; } else if (band(x)&&fb) { c=x===6||x===34?GOLDL:x===9||x===37?GOLDD:GOLD; f=1; }
    else { const p=fb?(y-3)%5:(y-3)%5; if (p===4) c=GAP; else { const w=WOOD[(fb?((y-3)/5|0)+x*0:((y-3)/5|0)+(z/9|0))%4]; const g=hsh(x>>1,y,z)<.12?.82:1; c=w.map(v=>v*g); } }
    add('b',x,y,z,c,f); }
  // rivets on the bands + corner brackets (raised 1 voxel)
  for (const bx of [7,8,35,36]) for (const y of [6,11,16]) if (bx===7||bx===35) { add('b',bx+.0|0,y,-1,GOLDL,1); }
  for (const x of [1,2,W-3,W-2]) for (const y of [5,10,15]) add('b',x,y,-1,GOLD,1);
  // pile of gold inside
  for (let x=3;x<W-3;x++) for (let z=3;z<D-3;z++){ const h=3+Math.round(11*Math.exp(-(((x-W/2)/13)**2+((z-D/2)/8)**2))+hsh(x,0,z)*2); for (let y=2;y<2+h;y++) add('b',x,y,z,hsh(x,y,z)<.3?COIND:hsh(x,y,z)>.85?GOLDL:COIN,2); }
  // lock plate (its own group, it flies off)
  for (let x=18;x<=25;x++) for (let y=8;y<=19;y++){ let c=GOLD; if (x===18||y===19) c=GOLDL; if (x===25||y===8) c=GOLDD; if ((x===21||x===22)&&y>=10&&y<=13) c=KEY; if ((x===20||x===23)&&y===12) c=KEY; if ((x===21||x===22)&&(y===16||y===17)) c=y===17?GEML:GEM; add('k',x,y,-1,c,1); add('k',x,y,-2,c,1); }
  // lid: barrel top, a shell, rotates on the back-top hinge
  const top=z=>HB+2+Math.floor(8*Math.sqrt(Math.max(0,1-((z-(D-1)/2)/(D/2))**2)));
  for (let x=0;x<W;x++) for (let z=0;z<D;z++){ const t=top(z); for (let y=HB;y<=t;y++){ const shell=y>=t-1||z<2||z>D-3||x<2||x>W-3||y<HB+2; if (!shell) continue;
    let c, f=0; if (y<HB+2&&(z<2||z>D-3||x<2||x>W-3)) { c=y===HB?GOLDD:GOLD; f=1; } else if (band(x)) { c=x===6||x===34?GOLDL:x===9||x===37?GOLDD:GOLD; f=1; } else if (x<2||x>W-3) { c=GOLD; f=1; }
    else { const pl=(z/5|0); c=(z%5===4)?GAP:WOOD[pl%4].map(v=>v*(hsh(x>>1,y,z)<.12?.82:1)); } add('l',x,y,z,c,f); } }
  for (let x=19;x<=24;x++) for (let y=HB;y<=HB+3;y++) add('l',x,y,-1,y===HB+3?GOLDL:GOLD,1);   // hasp
  // exposed faces
  const N=[[1,0,0],[-1,0,0],[0,1,0],[0,-1,0],[0,0,1],[0,0,-1]], F=[];
  for (const v of V.values()) for (const n of N){ if (V.has(key(v.g,v.x+n[0],v.y+n[1],v.z+n[2]))) continue; if (v.g==='l'&&n[0]!==0&&v.x+n[0]>=2&&v.x+n[0]<=W-3) continue;
    const inner=v.g==='b'&&v.f!==2&&(()=>{ const x=v.x+n[0], y=v.y+n[1], z=v.z+n[2]; return x>=2&&x<=W-3&&z>=2&&z<=D-3&&y>=2; })();
    F.push({v,n,inner,rim:v.g==='b'&&n[1]>0&&v.y===HB-1,front:v.g==='k'||(v.g==='b'&&v.f!==2&&n[1]<=0&&!inner&&(v.z<3||((v.x<2||v.x>W-3)&&v.z<D/2))),nz:hsh(v.x,v.y,v.z)}); }
  const Lt=(()=>{ const l=[-.45,.78,-.45], m=Math.hypot(...l); return l.map(a=>a/m); })();
  // corner offsets per face
  const quad=(v,n)=>{ const [x,y,z]=[v.x,v.y,v.z]; if (n[0]) { const X=n[0]>0?x+1:x; return [[X,y,z],[X,y+1,z],[X,y+1,z+1],[X,y,z+1]]; } if (n[1]) { const Y=n[1]>0?y+1:y; return [[x,Y,z],[x+1,Y,z],[x+1,Y,z+1],[x,Y,z+1]]; } const Z=n[2]>0?z+1:z; return [[x,y,Z],[x+1,y,Z],[x+1,y+1,Z],[x,y+1,Z]]; };
  for (const f of F) f.q=quad(f.v,f.n);
  /* draw: o = {cx,cy (screen, internal px) for the front-bottom-centre, s, yaw, pitch, roll, sqx, sqy, lid (deg), glow 0..1, open 0..1, lock:{dx,dy,rot} or null, which:'back'|'front'} */
  const hexr=h=>[parseInt(h.slice(1,3),16),parseInt(h.slice(3,5),16),parseInt(h.slice(5,7),16)];
  const RP={g:['#4a1c04','#8a3e08','#c86a0c','#ee9a12','#fbc42a','#ffe46a','#fffbd0'],c:['#6a3008','#b06a10','#e89c18','#fcc838','#ffe878','#fffbd8'],w:['#24060c','#4a0e18','#701a24','#962a30','#b8403c','#d8645a'],d:['#120306','#24060c','#3a0a10','#4e1016'],k:['#0a0204','#140406','#200608'],r:['#4a0410','#900c24','#d81a3a','#ff5a72','#ffb0bc']};
  for (const k in RP) RP[k]=RP[k].map(hexr);
  /* pixel sprite: rasterise with a z-buffer at whole pixels (no smoothing), snap to a small palette, 1px dark outline, light top-left edges */
  function sprite(o){ const w=o.w||150, h=o.h||130, buf=new Float32Array(w*h).fill(1e9), col=new Uint8ClampedArray(w*h*4), grp=new Int8Array(w*h).fill(-1);
    const cy0=Math.cos(o.yaw), sy0=Math.sin(o.yaw), cp=Math.cos(o.pitch), sp=Math.sin(o.pitch), ca=Math.cos(o.lid*Math.PI/180), sa=Math.sin(o.lid*Math.PI/180);
    const tr=(p,g)=>{ let [x,y,z]=p; if (g==='l'){ const dy=y-HB, dz=z-D; y=HB+dy*ca-dz*sa; z=D+dy*sa+dz*ca; } const X=x-W/2, Y=y, Z=z-D/2; const x1=X*cy0+Z*sy0, z1=-X*sy0+Z*cy0; return [x1, Y*cp+z1*sp, -Y*sp+z1*cp]; };
    const rotN=(n,g)=>{ let [x,y,z]=n; if (g==='l'){ const y2=y*ca-z*sa, z2=y*sa+z*ca; y=y2; z=z2; } return [x,y,z]; };
    const camN=n=>{ const z1=-n[0]*sy0+n[2]*cy0; return -n[1]*sp+z1*cp; };
    const ref=tr([W/2,0,0],'b'), ox=(o.ax??w/2)-ref[0]*o.s, oy=(o.ay??h-6)+ref[1]*o.s;
    for (const f of F){ const g=f.v.g; if (o.groups&&!o.groups.includes(g)) continue; if (o.which&&o.which!=='all'&&(o.which==='front')!==f.front) continue; if (f.rim&&o.lid<6) continue;
      const n=rotN(f.n,g); if (camN(n)>=0) continue; const P=f.q.map(p=>tr(p,g)); let dz=0; for (const p of P) dz+=p[2]; dz/=4;
      const S=P.map(p=>[ox+p[0]*o.s, oy-p[1]*o.s]); let x0=1e9,x1=-1e9,y0=1e9,y1=-1e9; for (const [x,y] of S){ x0=Math.min(x0,x); x1=Math.max(x1,x); y0=Math.min(y0,y); y1=Math.max(y1,y); }
      // shade
      const v=f.v; const lit=Math.max(0,n[0]*Lt[0]+n[1]*Lt[1]+n[2]*Lt[2]); let L=.15+.85*lit; if (n[1]<0) L*=.5; L+=(f.nz-.5)*(v.m==='w'?.05:.1);
      let e=0; if (o.open>0&&(f.inner||v.f===2)) e=o.open*(v.f===2?1:.8)*(1-(v.y/HB)*.35); if (g==='l'&&n[1]<-.2&&o.open>0) e=Math.max(e,o.open*.55);
      const PL=o.pal||RP, ramp=PL[v.m]||RP[v.m]||RP.w, nR=ramp.length; let idx=Math.round(L*(nR-1.6)+.3+v.t+e*2.2); if (v.m==='g'&&n[1]>0&&lit>.6&&f.nz>.86) idx=nR-1;   // gold glints
      idx=Math.max(0,Math.min(nR-1,idx)); let [R,Gc,B]=ramp[idx]; if (e>0&&v.m==='w'){ R=Math.min(255,R+120*e); Gc=Math.min(255,Gc+70*e); B=Math.min(255,B+20*e); }
      const gid=g==='l'?1:g==='k'?2:0;
      const cross=(a,b,px,py)=>(b[0]-a[0])*(py-a[1])-(b[1]-a[1])*(px-a[0]);
      for (let y=Math.max(0,Math.floor(y0));y<=Math.min(h-1,Math.ceil(y1));y++) for (let x=Math.max(0,Math.floor(x0));x<=Math.min(w-1,Math.ceil(x1));x++){
        const px=x+.5, py=y+.5; let pos=0,neg=0; for (let i=0;i<4;i++){ const c=cross(S[i],S[(i+1)%4],px,py); if (c>0) pos++; else if (c<0) neg++; } if (pos&&neg) continue;
        const k=y*w+x; if (dz>=buf[k]) continue; buf[k]=dz; col[k*4]=R; col[k*4+1]=Gc; col[k*4+2]=B; col[k*4+3]=255; grp[k]=gid; } }
    // outline + edge light
    const out=new Uint8ClampedArray(col), A=k=>col[k*4+3]>0;
    for (let y=0;y<h;y++) for (let x=0;x<w;x++){ const k=y*w+x; if (A(k)){ const up=y>0&&A(k-w), lf=x>0&&A(k-1); if (!up||!lf){ for (let c=0;c<3;c++) out[k*4+c]=Math.min(255,col[k*4+c]*1.22+14); }
          if (y>0&&A(k-w)&&grp[k-w]!==grp[k]&&grp[k]>=0&&grp[k-w]>=0&&o.seams!==false){ for (let c=0;c<3;c++) out[k*4+c]=col[k*4+c]*.55; } continue; }
        let nb=false; for (const [dx,dy] of [[1,0],[-1,0],[0,1],[0,-1]]){ const xx=x+dx, yy=y+dy; if (xx>=0&&yy>=0&&xx<w&&yy<h&&A(yy*w+xx)) nb=true; }
        if (nb&&o.outline!==false){ out[k*4]=26; out[k*4+1]=8; out[k*4+2]=6; out[k*4+3]=255; } }
    const cv=document.createElement('canvas'); cv.width=w; cv.height=h; cv.getContext('2d').putImageData(new ImageData(out,w,h),0,0); return cv; }
  const PAL={L:RP};
  const mk=(g,w,r)=>({...RP, g:g.map(hexr), w:w.map(hexr), r:r.map(hexr)});
  PAL.C=mk(['#1a1c22','#2e323c','#4a505c','#6c7380','#949ba8','#c0c6d0','#eef1f5'],['#1c0e06','#34200e','#4e3218','#6a4422','#86582e','#a6743e'],['#0e2a10','#1e5a24','#38903a','#6cc86a','#b4f0b0']);
  PAL.R=mk(['#0e1e30','#24405e','#3c6a92','#5e98c4','#8cc4ea','#c4e6fa','#f4fcff'],['#0a0e1e','#141c38','#1e2a52','#2a3a6c','#3a4e88','#5268a6'],['#06204a','#0e4a98','#2a7ee0','#6ab4ff','#c0e4ff']);
  PAL.E=mk(['#1e0a34','#3e1868','#6a2ea6','#9a52d8','#c084f4','#e2b8ff','#fbf0ff'],['#14060e','#2a0c22','#421434','#5c1e48','#78285e','#963a78'],['#4a0430','#900c5a','#d81a8a','#ff5ab8','#ffb0e0']);
  return {sprite, PAL, W, D, HB};
})();

/* ===== the opening: tap the chest 3×, the lid flies open, the cards rise out of it, land, flip, the best one last ===== */
const CO_RC=['#b8bcc6','#4aa3ff','#b46cff','#f5c542'], CO_RCL=['#e8ecf2','#9fdcff','#e6c0ff','#fff2a8'], CO_SP={w:150,h:140,s:2.2,yaw:.5,pitch:.42};
const _coS={};
/* sprites per rarity, made a few per frame so the phone never stalls: body (behind / in front of the cards), lid every 8°, lock */
function coSprites(r){ const S=_coS[r] ||= {lid:{}, bb:{}, todo:null};
  if (!S.todo){ const pal=CO_VX.PAL[r]||CO_VX.PAL.L, mk=o=>CO_VX.sprite({...CO_SP,pal,...o}); S.mk=mk;
    S.todo=[()=>{ S.bf=mk({lid:0,open:0,which:'front',groups:['b']}); }, ()=>{ S.bb[0]=mk({lid:0,open:0,which:'back',groups:['b']}); }, ()=>{ S.lid[0]=mk({lid:0,open:0,which:'all',groups:['l']}); },
      ()=>{ S.lock=mk({lid:0,open:0,which:'all',groups:['k']}); const d=S.lock.getContext('2d').getImageData(0,0,CO_SP.w,CO_SP.h).data; let sx=0,sy=0,k=0; for (let y=0;y<CO_SP.h;y++) for (let x=0;x<CO_SP.w;x++) if (d[(y*CO_SP.w+x)*4+3]){ sx+=x; sy+=y; k++; } S.lc=[sx/(k||1),sy/(k||1)]; }];
    for (const a of [8,16,24,32]) S.todo.push(()=>{ S.lid[a]=mk({lid:a,open:Math.min(1,a/60),which:'all',groups:['l']}); });
    S.todo.push(()=>{ S.bb[1]=mk({lid:60,open:.5,which:'back',groups:['b']}); }, ()=>{ S.bb[2]=mk({lid:100,open:1,which:'back',groups:['b']}); });
    for (let a=40;a<=128;a+=8) S.todo.push(()=>{ S.lid[a]=mk({lid:a,open:Math.min(1,a/60),which:'all',groups:['l']}); }); }
  return S; }
function coWork(S,n){ for (let i=0;i<n&&S.todo.length;i++) S.todo.shift()(); }
function coLid(S,a){ let best=0; for (const k in S.lid){ const v=+k; if (Math.abs(v-a)<Math.abs(best-a)) best=v; } return S.lid[best]; }

let CO=null;
function coPlay(o){ coEnd(true); const W=innerWidth, H=innerHeight, PX=3, lw=Math.ceil(W/PX), lh=Math.ceil(H/PX), cx=W/2, foot=Math.round(H*.64), r=o.r, S=coSprites(r); coWork(S,4);
  const el=document.createElement('div'); el.id='co'; el.className='td1'; el.style.setProperty('--cobg',`url(${(PXW.arena_vault||{}).src||''})`);
  el.innerHTML=`<div class="co-bg"></div><canvas class="co-cb" width="${lw}" height="${lh}"></canvas><div class="co-lay"><div class="co-dim"></div></div><canvas class="co-cf" width="${lw}" height="${lh}"></canvas>
    <div class="co-t"></div><div class="co-gold num" style="padding-left:40px;background-image:url(${(window.PXC||{}).ic_coin||''});background-repeat:no-repeat;background-position:8px 50%;background-size:24px;image-rendering:pixelated">${o.gold0.toLocaleString()}</div><div class="co-hint">TAP THE CHEST</div><div class="co-pips"><i></i><i></i><i></i></div><button class="co-skip" aria-label="Skip">SKIP</button><div class="co-end"></div>`;
  document.body.appendChild(el); const $=s=>el.querySelector(s), lay=$('.co-lay');
  const Sp=(x,k=180,c=16)=>({x,v:0,to:x,k,c}), stepS=(s,dt)=>{ const a=-s.k*(s.x-s.to)-s.c*s.v; s.v+=a*dt; s.x+=s.v*dt; };
  let seed=7; const rnd=()=>((seed=(seed*16807)%2147483647)-1)/2147483646;
  const G=CO={el,o,t:0,phase:'drop',taps:0,stop:0,shake:0,parts:[],cards:[],tl:[],dim:Sp(0,60,14),rays:0,raysTo:0,col:0,seam:0,gold:o.gold0,goldShown:o.gold0,goldPop:Sp(1,260,12),coins:[],letters:[],cb:$('.co-cb').getContext('2d'),cf:$('.co-cf').getContext('2d'),motes:[...Array(22)].map(()=>({x:rnd()*lw,y:rnd()*lh,v:.6+rnd()*1.4,p:rnd()*6})),raf:0,last:0};
  G.cb.imageSmoothingEnabled=G.cf.imageSmoothingEnabled=false;
  const snd=k=>{ try { const m={whoosh:'whoosh',land:'tick',knock:'hit',boom:'boom',rise:'whoosh',flip:'tick',flipRare:'loot',flipBig:'crit',fanfare:'fanfare',coin:'coin',clack:'tick'}[k]; if (m){ if (m==='coin'){ if (G.t-(G.lastCoin||0)<.07) return; G.lastCoin=G.t; } SFX.play(m); } } catch(e){} };
  const hap=k=>{ try { hapHit(k); } catch(e){} };
  const at=(d,fn)=>G.tl.push({at:G.t+d,fn});
  // canvases for the chest (2 css px per sprite pixel), behind and in front of the cards
  const mkc=()=>{ const c=document.createElement('canvas'); c.width=Math.ceil(W/2); c.height=Math.ceil(H/2); c.className='co-cv'; lay.appendChild(c); const x=c.getContext('2d'); x.imageSmoothingEnabled=false; return [c,x]; };
  const shd=document.createElement('div'); shd.className='co-shd'; lay.appendChild(shd);
  const [cvB,xB]=mkc();
  // cards (fronts are the real reward cards; backs are your card back)
  const P=q=>G.parts.push({x:0,y:0,vx:0,vy:0,g:120,dr:.985,life:1,age:0,s:1,col:'#fff',k:'sq',...q});
  const burst=(x,y,n,cols,sp=180,g=160,life=1.1,s=[1,2])=>{ for (let i=0;i<n;i++){ const a=rnd()*Math.PI*2, v=sp*(.35+rnd()*.8); P({x:x/PX,y:y/PX,vx:Math.cos(a)*v/PX,vy:Math.sin(a)*v/PX-30/PX,g:g/PX,life:life*(.6+rnd()*.7),col:cols[i%cols.length],s:s[0]+((rnd()*(s[1]-s[0]+1))|0),k:rnd()<.25?'st':'sq'}); } };
  const dust=(x,y,n)=>{ for (let i=0;i<n;i++){ const d=rnd()<.5?-1:1; P({x:x/PX+d*(rnd()*6),y:y/PX,vx:d*(10+rnd()*28),vy:-(rnd()*10),g:6,dr:.93,life:.55+rnd()*.3,col:'#8a7aa0',s:1+(rnd()*2|0),k:'du'}); } };
  const N=o.cards.length, cw=Math.min(96,W/4.2), slotY=Math.min(H-170,foot+128), sx=N===1?[cx]:N===2?[cx-cw*.65,cx+cw*.65]:[cx-cw*1.18,cx,cx+cw*1.18];
  const card=(i)=>{ const d=document.createElement('div'); d.className='co-cd'; d.innerHTML=`<div class="co-fa co-b">${cardBackImg()}<i class="co-sh"></i><i class="co-gl"></i></div><div class="co-fa co-f">${o.cards[i].html}<i class="co-sh"></i></div>`;
    const s=document.createElement('div'); s.className='co-shd2'; lay.appendChild(s); lay.appendChild(d);
    const C={i,r:o.cards[i].r,el:d,shd:s,x:Sp(cx,120,15),y:Sp(foot-34,120,15),w:Sp(58,160,16),rot:Sp(0,140,10),fl:Sp(0,90,11),lift:Sp(0,150,13),sq:Sp(0,420,14),op:0,glow:0,glowTo:0,jit:0,ph:rnd()*6,tableY:null}; G.cards.push(C); return C; };
  const cards=o.cards.map((_,i)=>card(i)); const [cvF,xF]=mkc();
  const drawCard=(C,dt)=>{ for (const k of ['x','y','w','rot','fl','lift','sq']) stepS(C[k],dt); C.glow+=(C.glowTo-C.glow)*Math.min(1,dt*6);
    const w=C.w.x, h=w*1.4, t=G.t, sway=Math.sin(t*1.7+C.ph)*1.2, tilt=Math.sin(t*1.3+C.ph)*4, jx=C.jit?(rnd()-.5)*C.jit:0, jy=C.jit?(rnd()-.5)*C.jit:0, sq=C.sq.x, fl=C.fl.x;
    C.el.style.width=w+'px'; C.el.style.height=h+'px'; C.el.style.opacity=C.op;
    C.el.style.transform=`translate3d(${C.x.x-w/2+jx}px,${C.y.x-h/2-C.lift.x+jy}px,0) rotateZ(${C.rot.x+sway}deg) rotateY(${fl+tilt}deg) rotateX(${-tilt*.5}deg) scale(${1+sq},${1-sq})`;
    const a=((fl%360)+360)%360, sh=Math.sin(a*Math.PI/180); for (const s of C.el.querySelectorAll('.co-sh')){ s.style.backgroundPosition=`${50-sh*120}% 0`; s.style.opacity=Math.min(1,Math.abs(sh)*1.6+.05); }
    C.el.querySelector('.co-gl').style.boxShadow=C.glow>.01?`0 0 ${6+C.glow*16}px ${CO_RC[C.r]},0 0 ${2+C.glow*4}px ${CO_RCL[C.r]}`:'none';
    const ty=C.tableY??C.y.x+h/2, sw=w*(1.05-Math.min(.5,C.lift.x/260)); C.shd.style.opacity=C.op*(.75-Math.min(.6,C.lift.x/220)); C.shd.style.width=sw+'px'; C.shd.style.transform=`translate(${C.x.x-sw/2}px,${ty-4}px)`; };
  const flipTo=C=>{ C.fl.to=180; C.lift.v+=420; C.sq.v-=1.2; snd(C.r>=3?'flipBig':C.r?'flipRare':'flip'); hap(C.r>=2?'medium':'light'); };
  const land=C=>{ C.sq.v+=3.2; dust(C.x.x,C.y.x+C.w.x*.7,10); snd('land'); hap('light'); };
  const CH={y:Sp(-H*.8,110,10),sq:Sp(0,420,11),rot:Sp(0,260,9),lid:Sp(0,150,15),open:0,glow:0,lock:null,fade:1,sink:0}; CH.y.to=0;
  G.CH=CH; G.cards=cards; G.slots=sx.map(x=>({x,y:slotY})); G.foot=foot; G.cx=cx; G.W=W; G.H=H; G.PX=PX; G.lw=lw; G.lh=lh; G.S=S; G.xB=xB; G.xF=xF; G.cvB=cvB; G.cvF=cvF; G.shdEl=shd; G.lay=lay;
  G.fx={P,burst,dust,snd,hap,at,rnd,Sp,stepS,flipTo,land,drawCard};
  // order: weakest flips first, the best last
  G.order=cards.map((c,i)=>i).sort((a,b)=>cards[a].r-cards[b].r); G.best=G.order[G.order.length-1];
  // the 3 taps
  el.addEventListener('pointerdown',e=>{ if (e.target.closest('.co-skip')) return coFinal(); if (e.target.closest('button')) return; if (G.phase==='tap') coTap(); });
  at(.05,()=>snd('whoosh'));
  if (window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) { coFinal(); return; }
  G.last=performance.now(); const loop=now=>{ if (CO!==G) return; const dt=Math.min(.05,(now-G.last)/1000); G.last=now; coFrame(dt); G.raf=requestAnimationFrame(loop); }; G.raf=requestAnimationFrame(loop); }
function coTap(){ const G=CO, {fx}=G, CH=G.CH; G.taps++; const n=G.taps; G.el.querySelectorAll('.co-pips i')[n-1]?.classList.add('on');
  CH.sq.v+=1.4+n*.5; CH.rot.v+=(n%2?1:-1)*(110+n*90); CH.lid.v+=60+n*70; CH.glow=n/3; G.shake=2+n*2.2; G.seam=.5+n*.25; fx.snd('knock'); fx.hap(n<3?'medium':'heavy');
  for (let k=0;k<3+n*4;k++){ const d=fx.rnd()<.5?-1:1; fx.P({x:(G.cx+d*(40+fx.rnd()*50))/G.PX,y:(G.foot-90)/G.PX,vx:d*(30+fx.rnd()*60),vy:-(30+fx.rnd()*50),g:90,life:.7,col:fx.rnd()<.5?'#fff6c0':'#ffd36b',k:'st'}); }
  if (n>=3){ G.phase='open'; G.el.classList.add('co-go'); fx.at(.3,coBurst); } }
function coBurst(){ const G=CO, {fx}=G, CH=G.CH, top=G.foot-96;
  G.stop=.13; G.shake=13; CH.sq.v-=3.5; CH.lid.to=104; CH.lid.v+=900; CH.open=1; G.col=1; G.seam=0; fx.snd('boom'); fx.hap('kill');
  CH.lock={x:0,y:0,vx:140,vy:-520,r:0,vr:900,b:0}; fx.burst(G.cx,top,40,['#ffd36b','#fff6c0','#ffffff','#ff8a4a'],340,260,1.2,[1,2]);
  for (let k=0;k<22;k++) fx.P({x:(G.cx+(fx.rnd()-.5)*120)/G.PX,y:(top-4)/G.PX,vx:(fx.rnd()-.5)*90/1.5,vy:-(170+fx.rnd()*90)/1.5,g:470/1.5,dr:.995,life:2.6,col:'#ffd36b',k:'co',s:k,fl:(G.foot-6+fx.rnd()*40)/G.PX});
  G.raysTo=.6; G.rayY=top-60; G.rayCol='#ffe9a0';
  const C=G.cards; C.forEach((c,k)=>{ fx.at(.4+k*.26,()=>{ c.op=1; c.w.to=Math.min(84,G.W/4.6); c.y.to=G.H*.3+k*22; c.y.k=70; c.y.c=11; c.rot.to=[-10,4,12][k]; c.rot.v+=[-160,120,180][k]; c.glowTo=k===G.best?.9:.25; fx.snd('rise');
      for (let j=0;j<8;j++) fx.P({x:(G.cx+(fx.rnd()-.5)*60)/G.PX,y:top/G.PX,vx:(fx.rnd()-.5)*30,vy:-50-fx.rnd()*40,g:-10,life:.8,col:'#fff6c0',k:'st'}); });
    fx.at(.4+k*.26+.8,()=>{ G.lay.appendChild(c.shd); G.lay.appendChild(c.el); });
    fx.at(1.75+k*.14,()=>{ const s=G.slots[k]; c.x.to=s.x; c.y.to=s.y; c.y.k=130; c.y.c=15; c.rot.to=[-5,2,6][k]; c.w.to=Math.min(96,G.W/4.2); c.tableY=s.y+c.w.to*.7; c.lift.v+=300; fx.snd('whoosh'); fx.at(.42,()=>fx.land(c)); fx.at(.45,()=>c.glowTo=k===G.best?.6:0); }); });
  fx.at(1.6,()=>{ CH.sink=1; CH.lid.to=0; G.raysTo=0; });
  let t=2.55; for (const i of G.order.slice(0,-1)){ fx.at(t,()=>{ const c=C[i]; fx.flipTo(c); c.glowTo=c.r?.5:0; fx.burst(c.x.x,c.y.x,c.r?16:8,c.r?[CO_RC[c.r],CO_RCL[c.r],'#fff']:[CO_RCL[0]],c.r?170:120,200,.8,[1,2]); }); t+=.45; }
  const B=C[G.best]; fx.at(t+.05,()=>{ G.lay.appendChild(B.shd); G.lay.appendChild(B.el); G.dim.to=.6; B.glowTo=1; B.jitT=G.t; G.antic=B; });
  fx.at(t+.95,()=>coReveal()); }
function coReveal(){ const G=CO, {fx}=G, B=G.cards[G.best], others=G.order.slice(0,-1).map(i=>G.cards[i]); if (!B) return; G.antic=null; B.jit=0; G.stop=.14; G.shake=9; fx.flipTo(B);
  B.x.to=G.cx; B.y.to=G.H*.43; B.w.to=Math.min(186,G.W*.48); B.tableY=null; B.lift.to=0; B.glowTo=.8; G.raysTo=1; G.rayY=G.H*.43; G.rayCol=CO_RC[B.r]; G.dim.to=.35;
  fx.burst(G.cx,G.H*.43,46,[CO_RC[B.r],CO_RCL[B.r],'#ffffff','#ff8a4a'],320,220,1.6,[1,2]);
  others.forEach((c,k)=>{ const n=others.length; c.x.to=G.cx+(n===1?0:(k?54:-54)); c.y.to=G.H-210; c.w.to=72; c.tableY=G.H-210+72*.7; c.glowTo=0; });
  fx.at(.32,()=>{ coTitle(); fx.snd('fanfare'); }); fx.at(.9,()=>{ for (const c of G.cards){ const g=G.o.cards[c.i].gold||0; if (g) coCoins(c.x.x,c.y.x,g); } }); fx.at(1.25,()=>coPanel()); G.phase='done'; }
function coTitle(){ const G=CO, T=G.el.querySelector('.co-t'), txt=G.o.title; T.style.setProperty('--c',CO_RC[G.cards[G.best].r]); T.innerHTML=[...txt].map(ch=>`<i>${ch===' '?'&nbsp;':ch}</i>`).join(''); G.letters=[...T.children].map((e,k)=>({e,y:G.fx.Sp(-60,260,12),s:G.fx.Sp(0,300,11),d:k*.045,on:0})); G.ttlT=G.t; }
function coCoins(x,y,amt){ const G=CO, n=Math.min(14,4+amt/15|0); for (let i=0;i<n;i++) G.coins.push({x,y,vx:(G.fx.rnd()-.5)*260,vy:-180-G.fx.rnd()*200,t:-i*.05,v:amt/n,done:0}); }
function coPanel(){ const G=CO, e=G.el.querySelector('.co-end'); if (e.innerHTML) return; e.innerHTML=G.o.panel; e.classList.add('on'); G.el.querySelector('.co-skip').style.display='none'; }
function coFinal(){ const G=CO; if (!G) return; const CH=G.CH; CH.open=1; CH.sink=1; CH.fade=0; G.col=0; G.phase='done'; G.tl=[]; G.antic=null; G.el.classList.add('co-go');
  const B=G.cards[G.best], others=G.order.slice(0,-1).map(i=>G.cards[i]);
  for (const c of G.cards){ c.op=1; c.fl.x=c.fl.to=180; c.lift.x=c.lift.to=0; c.jit=0; G.lay.appendChild(c.shd); G.lay.appendChild(c.el); }
  B.x.x=B.x.to=G.cx; B.y.x=B.y.to=G.H*.43; B.w.x=B.w.to=Math.min(186,G.W*.48); B.tableY=null; B.glowTo=.8; others.forEach((c,k)=>{ const n=others.length; c.x.x=c.x.to=G.cx+(n===1?0:(k?54:-54)); c.y.x=c.y.to=G.H-210; c.w.x=c.w.to=72; c.tableY=G.H-210+72*.7; });
  G.raysTo=G.rays=1; G.rayY=G.H*.43; G.rayCol=CO_RC[B.r]; G.dim.to=.35; G.gold=G.goldShown=G.o.gold1; coTitle(); for (const l of G.letters){ l.on=1; l.y.x=l.y.to=0; l.s.x=l.s.to=1; } coPanel();
  if (!G.raf) coFrame(0); }
function coFrame(dt){ const G=CO; if (!G) return; const {fx}=G, CH=G.CH, S=G.S, PX=G.PX; G.t+=dt; coWork(S,1);
  for (const e of [...G.tl]) if (e.at<=G.t){ G.tl.splice(G.tl.indexOf(e),1); e.fn(); }
  if (G.phase==='drop'&&G.t>.75){ G.phase='tap'; G.el.classList.add('co-taps'); }
  if (G.stop>0){ G.stop-=dt; dt=0; }
  if (G.antic){ const a=Math.min(1,(G.t-G.antic.jitT)/.9); G.antic.jit=a*6; if (fx.rnd()<.5) fx.P({x:(G.antic.x.x+(fx.rnd()-.5)*G.antic.w.x)/PX,y:(G.antic.y.x+(fx.rnd()-.5)*G.antic.w.x*1.4)/PX,vy:-20,g:-10,life:.6,col:CO_RCL[G.antic.r],k:'st'}); }
  // chest
  for (const k of ['y','sq','rot','lid']) fx.stepS(CH[k],dt); if (!CH.landed&&CH.y.x>-4&&G.t>.3){ CH.landed=1; CH.sq.v+=3.6; CH.lid.v+=260; fx.dust(G.cx,G.foot,18); fx.snd('land'); fx.hap('medium'); G.shake=6; }
  if (!CH.open&&CH.lid.x<0){ CH.lid.x=0; CH.lid.v*=-.35; } if (CH.sink){ CH.fade=Math.max(0,CH.fade-dt*1.6); G.col=Math.max(0,G.col-dt*1.4); }
  if (CH.lock){ const L=CH.lock; L.vy+=1500*dt; L.x+=L.vx*dt; L.y+=L.vy*dt; L.r+=L.vr*dt; if (L.y>70&&L.vy>0){ L.y=70; L.vy*=-.35; L.vx*=.6; L.vr*=.5; if (L.b++<2) fx.snd('clack'); } }
  const xB=G.xB, xF=G.xF, w2=G.cvB.width, h2=G.cvB.height; xB.clearRect(0,0,w2,h2); xF.clearRect(0,0,w2,h2); G.cvB.style.opacity=G.cvF.style.opacity=CH.fade;
  if (CH.fade>0&&S.bf){ const sq=CH.sq.x, y0=CH.y.x+(CH.sink?(1-CH.fade)*60:0), ax=Math.round((G.cx-30)/2+(G.shake>1?(fx.rnd()-.5)*G.shake*.3:0)), ay=Math.round((G.foot+y0)/2), rot=CH.rot.x*.0035, gl=CH.open?0:CH.glow*(.5+.5*Math.sin(G.t*14));
    const put=(x,img,oy)=>{ if (!img) return; x.save(); x.translate(ax,ay); x.rotate(rot); x.scale(1+sq*.8,1-sq); x.drawImage(img,-CO_SP.w/2,-(CO_SP.h-6)+(oy||0)); if (gl>0){ x.globalCompositeOperation='lighter'; x.globalAlpha=gl*.35; x.drawImage(img,-CO_SP.w/2,-(CO_SP.h-6)+(oy||0)); } x.restore(); };
    const lid=coLid(S,CH.lid.x), body=S.bb[CH.lid.x>80?2:CH.lid.x>30?1:0]||S.bb[0];
    if (CH.lid.x>90){ put(xB,lid); put(xB,body); } else { put(xB,body); put(xB,lid); } put(xF,S.bf);
    if (S.lock){ if (!CH.lock) put(xF,S.lock,Math.round(Math.max(0,CH.lid.x)*.06)); else { const L=CH.lock; xF.save(); xF.translate(Math.round(ax-CO_SP.w/2+S.lc[0]+L.x/2),Math.round(ay-(CO_SP.h-6)+S.lc[1]+L.y/2)); xF.rotate(L.r*Math.PI/180); xF.drawImage(S.lock,-S.lc[0],-S.lc[1]); xF.restore(); } }
    G.shdEl.style.cssText=`width:250px;opacity:${.85*CH.fade};transform:translate(${G.cx-125}px,${G.foot-16}px) scale(${1-Math.min(.6,Math.abs(CH.y.x)/500)},1)`;
    if (CH.open&&!CH.sink&&fx.rnd()<.8) fx.P({x:(G.cx+(fx.rnd()-.5)*140)/PX,y:(G.foot-100)/PX,vx:(fx.rnd()-.5)*12,vy:-40-fx.rnd()*50,g:-6,life:1,col:fx.rnd()<.5?'#fff6c0':'#ffd36b',k:'st'});
    if (!CH.open&&fx.rnd()<.04) fx.P({x:(G.cx+(fx.rnd()-.5)*200)/PX,y:(G.foot-30-fx.rnd()*110)/PX,vx:0,vy:0,g:0,life:.5,col:'#fff6c0',k:'st'}); }
  else G.shdEl.style.opacity=0;
  if (G.seam>0) G.seam=Math.max(0,G.seam-dt*2.2);
  for (const c of G.cards) fx.drawCard(c,dt);
  coBack(dt); coParts(dt); coTitleStep(dt); coGold(dt); fx.stepS(G.dim,dt); G.el.querySelector('.co-dim').style.opacity=G.dim.x;
  G.shake*=Math.pow(.0009,dt); const s=G.shake, ox=(fx.rnd()-.5)*s, oy=(fx.rnd()-.5)*s; for (const q of ['.co-lay','.co-cb','.co-cf']) G.el.querySelector(q).style.transform=`translate(${ox}px,${oy}px)`; }
function coBack(dt){ const G=CO, c=G.cb, lw=G.lw, lh=G.lh, PX=G.PX; c.clearRect(0,0,lw,lh); G.rays+=(G.raysTo-G.rays)*Math.min(1,dt*3);
  const fy=(G.foot-6)/PX|0; c.globalAlpha=G.CH.fade; c.fillStyle='#07040c'; for (let k=0;k<4;k++){ c.globalAlpha=.28*G.CH.fade; c.beginPath(); c.ellipse(lw/2-2,fy+2,46-k*7,7-k,0,0,7); c.fill(); } c.globalAlpha=1;
  if (G.col>0){ const cx=lw/2-4, by=(G.foot-100)/PX; for (let k=0;k<5;k++){ c.globalAlpha=G.col*(.10+k*.03); c.fillStyle=k>2?'#fff6c0':'#ffd36b'; const w0=30-k*5, w1=46-k*7; c.beginPath(); c.moveTo(cx-w0,by); c.lineTo(cx+w0,by); c.lineTo(cx+w1,0); c.lineTo(cx-w1,0); c.fill(); } c.globalAlpha=1; }
  if (G.seam>0){ const y=(G.foot-94)/PX, cx=lw/2-4; c.fillStyle='#fff2a8'; for (const d of [-1,1]) for (let k=0;k<4;k++){ c.globalAlpha=G.seam*(.5-k*.1); c.beginPath(); c.moveTo(cx+d*30,y); c.lineTo(cx+d*(52+k*14),y-2-k*3); c.lineTo(cx+d*(52+k*14),y+2+k*3); c.fill(); } c.globalAlpha=1; }
  if (G.rays>.01){ const cx=lw/2, cy=G.rayY/PX, n=14, rot=G.t*.35; c.fillStyle=G.rayCol; for (let i=0;i<n;i++){ const a=rot+i/n*Math.PI*2, b=a+.11+.05*Math.sin(G.t*2+i); c.globalAlpha=G.rays*(.16+.08*Math.sin(G.t*3+i*1.7)); c.beginPath(); c.moveTo(cx,cy); c.lineTo(cx+Math.cos(a)*400,cy+Math.sin(a)*400); c.lineTo(cx+Math.cos(b)*400,cy+Math.sin(b)*400); c.fill(); } c.globalAlpha=1; }
  c.fillStyle='#b9a6e0'; for (const m of G.motes){ m.y-=m.v*dt*3; m.x+=Math.sin(G.t+m.p)*dt*1.5; if (m.y<0){ m.y=lh; m.x=G.fx.rnd()*lw; } c.globalAlpha=.18+.15*Math.sin(G.t*2+m.p); c.fillRect(m.x|0,m.y|0,1,1); } c.globalAlpha=1; }
function coParts(dt){ const G=CO, c=G.cf; c.clearRect(0,0,G.lw,G.lh);
  for (const p of G.parts){ p.age+=dt; p.vy+=p.g*dt; p.vx*=p.dr; p.vy*=p.dr; p.x+=p.vx*dt; p.y+=p.vy*dt; if (p.fl&&p.y>p.fl){ p.y=p.fl; p.vy*=-.42; p.vx*=.7; } }
  G.parts=G.parts.filter(p=>p.age<p.life);
  for (const p of G.parts){ const f=1-p.age/p.life, x=p.x|0, y=p.y|0; c.globalAlpha=p.k==='du'?f*.5:Math.min(1,f*1.6); c.fillStyle=p.col;
    if (p.k==='co'){ const sp=(p.age*10+p.s)|0; c.fillStyle='#a8701a'; c.fillRect(x-1,y-1,3,3); c.fillStyle=sp%3===0?'#fff6c0':'#ffd36b'; c.fillRect(x-(sp%2?0:1),y-1,sp%2?1:3,3); }
    else if (p.k==='st'&&((p.age*14|0)%2===0)){ c.fillRect(x-1,y,3,1); c.fillRect(x,y-1,1,3); } else if (p.k==='du'){ const s=p.s+(1-f)*2|0; c.fillRect(x-(s>>1),y-(s>>1),s,s); } else c.fillRect(x,y,p.s,p.s); }
  c.globalAlpha=1; }
function coTitleStep(dt){ const G=CO; for (const l of G.letters){ if (!l.on&&G.t-G.ttlT>=l.d){ l.on=1; l.y.to=0; l.s.to=1; l.s.v=9; } G.fx.stepS(l.y,dt); G.fx.stepS(l.s,dt); const k=G.letters.indexOf(l); l.e.style.transform=`translateY(${l.y.x+Math.sin(G.t*5+k*.6)*2*l.on}px) scale(${Math.max(0,l.s.x)})`; } }
function coGold(dt){ const G=CO, gE=G.el.querySelector('.co-gold'), r=gE.getBoundingClientRect(), gx=r.left+r.width/2, gy=r.top+r.height/2, c=G.cf, PX=G.PX;
  for (const k of G.coins){ k.t+=dt; if (k.t<0||k.done) continue; if (k.t<.45){ k.vy+=520*dt; k.x+=k.vx*dt; k.y+=k.vy*dt; } else { const p=Math.min(1,(k.t-.45)/.35), e=p*p; k.x+=(gx-k.x)*e; k.y+=(gy-k.y)*e; if (p>=1){ k.done=1; G.gold+=k.v; G.goldPop.v+=6; G.fx.snd('coin'); } }
    c.fillStyle='#ffd36b'; c.fillRect((k.x/PX|0)-1,(k.y/PX|0)-1,3,3); c.fillStyle='#fff6c0'; c.fillRect((k.x/PX|0)-1,(k.y/PX|0)-1,1,1); }
  if (G.coins.length&&G.coins.every(k=>k.done)) G.gold=G.o.gold1;
  G.goldShown+=(G.gold-G.goldShown)*Math.min(1,dt*10||1); G.fx.stepS(G.goldPop,dt); gE.textContent=Math.round(G.goldShown).toLocaleString(); gE.style.transform=`scale(${G.goldPop.x})`; }
function coEnd(quiet){ const G=CO; if (!G) return; cancelAnimationFrame(G.raf); G.el.remove(); CO=null; if (!quiet) render(); }

/* the chest you tap: same rewards as before (1 loot card, 2 with Lucky, + a gear card when one drops) — only how it opens changed */
function coOpenChest(key, c, got, gi){ const rr=Math.max(...got.map(x=>x.r), gi?gi.r:0), cr='CREL'[Math.max(0,Math.min(3,c.r??rr))];
  const cards=got.map(it=>({r:it.r, gold:LOOT_GOLD[it.r]||0, html:rwCard(it.r,`<span class="btc-a rw-em">${it.ic}</span>`,it.n,`+${LOOT_GOLD[it.r]} gold`,'LOOT')}));
  if (gi) cards.push({r:gi.r, gold:0, html:rwCard(gi.r, gIcon(gi,'btc-a'), grName(gi), `+${RULES.gearP[gi.r]} on ${esc(areaOf(gi.a).n)} cards`, String((GEAR_SLOTS.find(x=>x[0]===gi.s)||[,''])[1]).toUpperCase())});
  const g1=goldNow(), g0=Math.max(0,g1-cards.reduce((a,x)=>a+x.gold,0)), worn=gi&&gWorn().some(x=>x.id===gi.id);
  const panel=`<div class="co-src">${pxImg('chest_'+cr,'co-ci')}<div><b>FROM ${esc(String(c.src||'').toUpperCase())}</b><small>${esc(nice(TODAY).toUpperCase())}</small></div></div>
    <div class="co-btns">${gi&&!worn?`<button class="co-b2" onclick="gEquip('${gi.id}');coEnd()">EQUIP</button>`:''}${gi?`<button class="co-b2" onclick="coEnd(true);gItemOpen('${gi.id}')">SEE SET</button>`:''}<button class="co-b1" onclick="coEnd()">CONTINUE ▶</button></div>`;
  coPlay({r:cr, cards, gold0:g0, gold1:g1, title:['LOOT!','RARE!','EPIC!','LEGENDARY!'][rr], panel}); }
/* warm the sprites in idle time for chests that are waiting, so opening never stalls */
function coWarm(){ try { const want=[...new Set(Object.values(R_().chests||{}).filter(c=>!c.open).map(c=>'CREL'[Math.max(0,Math.min(3,c.r||0))]))]; if (!want.length) return;
  const step=()=>{ const S=want.map(r=>coSprites(r)).find(S=>S.todo.length); if (!S) return; coWork(S,1); (window.requestIdleCallback||(f=>setTimeout(f,60)))(step); }; (window.requestIdleCallback||(f=>setTimeout(f,1500)))(step); } catch(e){} }
setTimeout(coWarm, 4000);
