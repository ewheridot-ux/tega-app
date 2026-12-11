/* ===== HQ · isometric pixel town (b184). Software-rasterized so every edge stays crisp. ===== */
const ISO=(()=>{
  const Z=2, W=212*Z, H=196*Z, TW=8*Z, TH=4*Z, OX=96*Z, OY=78*Z;   // b331: the city is drawn at 2× detail (Z) to match the PixelLab art; wider frame for a spaced-out town
  const P=(x,y,z=0)=>[OX+(x-y)*TW, OY+(x+y)*TH-z];
  const HX={}; const hex=h=>HX[h]||(HX[h]=(()=>{ const n=parseInt(h.slice(1),16); return [(n>>16)&255,(n>>8)&255,n&255]; })());
  const mix=(a,b,t)=>{ const A=hex(a),B=hex(b); return '#'+A.map((v,i)=>Math.round(v+(B[i]-v)*t).toString(16).padStart(2,'0')).join(''); };
  class Buf{ constructor(){ this.d=new Uint32Array(W*H); }
    px(x,y,c){ x=Math.floor(x); y=Math.floor(y); if(x<0||y<(this.cy||0)||x>=W||y>=H) return; const [r,g,b]=hex(c); this.d[y*W+x]=(255<<24)|(b<<16)|(g<<8)|r; }
    rect(x,y,w,h,c){ for(let j=0;j<h;j++) for(let i=0;i<w;i++) this.px(x+i,y+j,c); }
    poly(pts,c){ let y0=1e9,y1=-1e9; for(const p of pts){ if(p[1]<y0)y0=p[1]; if(p[1]>y1)y1=p[1]; }
      for(let y=Math.floor(y0); y<=Math.ceil(y1); y++){ const yc=y+.5, xs=[]; for(let i=0;i<pts.length;i++){ const a=pts[i], b=pts[(i+1)%pts.length]; if((a[1]<=yc&&b[1]>yc)||(b[1]<=yc&&a[1]>yc)) xs.push(a[0]+(yc-a[1])/(b[1]-a[1])*(b[0]-a[0])); }
        xs.sort((p,q)=>p-q); for(let k=0;k+1<xs.length;k+=2) for(let x=Math.round(xs[k]); x<Math.round(xs[k+1]); x++) this.px(x,y,c); } }
    line(a,b,c){ let x0=Math.round(a[0]),y0=Math.round(a[1]); const x1=Math.round(b[0]),y1=Math.round(b[1]); const dx=Math.abs(x1-x0), dy=-Math.abs(y1-y0), sx=x0<x1?1:-1, sy=y0<y1?1:-1; let e=dx+dy; for(;;){ this.px(x0,y0,c); if(x0===x1&&y0===y1) break; const e2=2*e; if(e2>=dy){ e+=dy; x0+=sx; } if(e2<=dx){ e+=dx; y0+=sy; } } }
    // box on the grid: footprint x,y,w,d (tiles), base z, height h (px); C={top,left,right}; o = outline colour
    box(x,y,w,d,z,h,C,o){ const t0=P(x,y,z+h),t1=P(x+w,y,z+h),t2=P(x+w,y+d,z+h),t3=P(x,y+d,z+h),b1=P(x+w,y,z),b2=P(x+w,y+d,z),b3=P(x,y+d,z);
      this.poly([t3,t2,b2,b3],C.left); this.poly([t2,t1,b1,b2],C.right); this.poly([t0,t1,t2,t3],C.top);
      if(o){ const L=(a,b)=>this.line(a,b,o); L(t0,t1);L(t1,t2);L(t2,t3);L(t3,t0);L(t3,b3);L(b3,b2);L(b2,b1);L(b1,t1); }
      if(C.edge) this.line([t2[0],t2[1]+1],[b2[0],b2[1]-1],C.edge);
      return {t0,t1,t2,t3,b1,b2,b3}; }
    // run of pixels along a face. face 'L' (front-left, runs +x) or 'R' (front-right, runs -y). u px along, v px up
    facePx(face,x,y,w,d,z,u,v,c){ const s = face==='L' ? P(x,y+d,z) : P(x+w,y+d,z); const k = face==='L' ? .5 : -.5; this.px(s[0]+u, s[1]+u*k-v, c); }
    faceRect(face,x,y,w,d,z,u,v,ww,hh,c){ for(let i=0;i<ww;i++) for(let j=0;j<hh;j++) this.facePx(face,x,y,w,d,z,u+i,v+j,c); }
  }
  return {W,H,P,Buf,mix,hex,OX,OY,TW,TH,Z};
})();
function hqPal(night){ return night ? {
    sky:['#0b0a22','#141238','#1f1a4a','#2a2058'], ground:'#1d3b2c', ground2:'#22442f', grass:'#2c5a3a', side:'#132519', path:'#4a4a5e', path2:'#55556b', road:'#262634', road2:'#30303f', line:'#ffd25e', out:'#0a0814', winOff:'#1b2140', winOn:['#ffd36b','#ffe9a3','#ffbf4a'], lamp:'#ffe08a', star:'#cfd6ff', haze:'#2a2058' }
  : { sky:['#5aa7e6','#7fc0ee','#a6d6f4','#cbe8f8'], ground:'#4f9a55', ground2:'#58a55d', grass:'#6cbc63', side:'#3a6f3e', path:'#b9b3a6', path2:'#c9c3b4', road:'#5b5d6b', road2:'#666878', line:'#f5f1e6', out:'#1c1a28', winOff:'#3d5d8a', winOn:['#a8e3ff','#d4f2ff','#8fd0f5'], lamp:'#fff4c4', star:'#fff', haze:'#cbe8f8' }; }
// building palettes: top / left / right, trim
const HQ_ST={
  modeling:{n:'Studio',  top:'#f7b7e6',left:'#d45fb8',right:'#a83d92',trim:'#ff7ad9'},
  grillz:  {n:'Forge',   top:'#e9c46a',left:'#b5763a',right:'#8a5428',trim:'#ffd25e'},
  content: {n:'Tower',   top:'#bdefff',left:'#3fa7d6',right:'#2a7aa8',trim:'#7ee2ff'},
  fitness: {n:'Gym',     top:'#ffb3a7',left:'#d6514a',right:'#a63a35',trim:'#ff7166'},
  financial:{n:'Bank',   top:'#d8f5e0',left:'#5fbf86',right:'#3f9465',trim:'#9ff0bf'},
  relationships:{n:'Plaza',top:'#dccbff',left:'#8d6ad8',right:'#6a4bb0',trim:'#c3a8ff'},
  personal:{n:'Library', top:'#ffd0e6',left:'#c96f9b',right:'#9c4d76',trim:'#ffa3cf'},
  hustle:{n:'Workshop', top:'#e8ffc2',left:'#7fb52a',right:'#5a8a1a',trim:'#c6ff4d'} };

// ---- b266: the land around the town ----
function hqLand(CY, night, C){ const {P,mix}=ISO, era=CY.era||0, sn=CY.sn||4;
  const hs=(i,j)=>{ const v=Math.sin(i*127.1+j*311.7)*43758.5453; return v-Math.floor(v); };
  const vn=(x,y)=>{ const i=Math.floor(x), j=Math.floor(y), fx=x-i, fy=y-j, u=fx*fx*(3-2*fx), v=fy*fy*(3-2*fy); return (hs(i,j)*(1-u)+hs(i+1,j)*u)*(1-v)+(hs(i,j+1)*(1-u)+hs(i+1,j+1)*u)*v; };
  const fbm=(x,y)=>vn(x,y)*.65+vn(x*2.1+7,y*2.1+3)*.35;
  const BAY=[0,8,2,10,12,4,14,6,3,11,1,9,15,7,13,5];
  // grass shades by season (dark → light), path, water
  const G = night ? (sn===1?['#3c4a5c','#4a5a6c','#5a6a7c','#6a7a8c']:['#14301f','#1a3a26','#22462e','#2a5236'])
    : sn===1?['#c4d4e2','#d6e2ee','#e6eef6','#f4f8fc'] : sn===4?['#3f7e3e','#4f9048','#62a052','#78ad5a'] : sn===2?['#3f9448','#4fa654','#62b860','#7cc86e'] : ['#3a8a40','#4a9c4a','#5cae54','#72be5e'];
  const DIRT = night?['#3a3026','#4a3c2e','#2a221c']:['#b08a5a','#c49c6a','#8a6a44'];
  const PAVE = night?[C.path,C.path2,'#3a3a4c']:[C.path,C.path2,'#9a9488'];
  const WAT = night?['#1a2a5a','#24387a','#3a5aa0','#0e1838']:['#3a8ad6','#5aa8ea','#a6dcff','#2a6aa8'];
  const fA=gy=>HQ_GX*.62+1.5*Math.sin((gy-HQ_GY)*.42), fB=gx=>3.5+1.1*Math.sin((gx-HQ_GX)*.55);       // path out the front · path out the right side
  const pathD=(gx,gy)=>Math.min(gy>HQ_GY-.4?Math.abs(gx-fA(gy)):9, gx>HQ_GX-.4?Math.abs(gy-fB(gx)):9);
  const POND=[HQ_GX*.42,HQ_GY+3.4], pondR=1.7, pondD=(gx,gy)=>Math.hypot(gx-POND[0],(gy-POND[1])*1.15)-pondR-(fbm(gx*1.3,gy*1.3)-.5)*.9;
  const FIELD=[HQ_GX+1.2,6.2,HQ_GX+5.6,9.8], inField=(gx,gy)=>era<=2 && gx>FIELD[0]&&gx<FIELD[2]&&gy>FIELD[1]&&gy<FIELD[3] && fbm(gx*.9+3,gy*.9)>.3;
  const townDist=(gx,gy)=>Math.hypot(Math.max(0,-gx,gx-HQ_GX), Math.max(0,-gy,gy-HQ_GY));
  // town lots that are plain grass (not plaza / sidewalk) share the same ground so there's no seam
  const townGrass=(gx,gy)=>{ const [px0,py0,px1,py1]=HQ_PLAZA, X=Math.floor(gx), Y=Math.floor(gy); return !(Y===HQ_SWT || (X>=px0&&X<=px1&&Y>=py0&&Y<=py1)); };
  const pathMat = era>=2?PAVE:DIRT, hz=night?'#2a2058':'#cbe8f8';
  function color(gx,gy,sx,sy){ const d=BAY[(sy&3)*4+(sx&3)]/16-.5;
    const pd=pondD(gx,gy); if (pd<0){ const deep=pd<-.55; const sh=(Math.sin(gx*9+gy*4)>.92)&&!deep?WAT[2]:deep?WAT[0]:WAT[1]; return pd>-.12?WAT[3]:sh; }
    if (pd<.18) return night?'#3a3a2a':'#c8b888';                                          // sandy shore
    const ph=pathD(gx,gy); if (ph<.5+d*.12 && townDist(gx,gy)>0) return ph>.4?pathMat[2]:pathMat[(Math.floor(gx*2)+Math.floor(gy*2))&1];
    if (inField(gx,gy)){ const row=Math.floor((gx-FIELD[0])*3)%2; const cr=night?['#2a3a22','#3a3422']:sn===1?['#e8eef4','#d0d8e0']:sn===4?['#d0a84a','#9a7a3a']:['#6aa848','#7a5a34']; return cr[row]; }
    let t=fbm(gx*.32,gy*.32)+d*.28; const k=Math.max(0,Math.min(3,Math.floor(t*4.2-.6)));
    let c=G[k];
    const h=hs(Math.floor(gx*6),Math.floor(gy*6));                                          // specks: flowers, leaf litter, tufts
    if (h>.985) c = sn===2?(h>.993?'#ffffff':'#ff9fc8'):sn===3?'#ffe066':sn===4?(night?'#7a4a22':'#e07b39'):sn===1?'#ffffff':c;
    else if (h<.02) c=G[Math.min(3,k+1)];
    if (sy<ISO.OY+2*ISO.Z){ c=mix(c,hz,Math.max(0,(ISO.OY+2*ISO.Z-sy)/(14*ISO.Z))*.5); }                          // soft haze at the horizon only
    return c; }
  // ---- objects ----
  const out=[]; const R=(()=>{ let v=97; return ()=>((v=(v*16807)%2147483647)-1)/2147483646; })();
  const isFront=(gx,gy)=>gy>=HQ_GY||gx>=HQ_GX;
  // homes along the paths, nearest to town first — more of them (and taller) as the town grows
  const gA=k=>HQ_GY+k, gB=k=>HQ_GX+k, SPOTS=[[fA(gA(2.6))+1.8,gA(2.6),'A'],[gB(3),fB(gB(3))-2,'B'],[fA(gA(4.8))-1.9,gA(4.8),'A'],[gB(5.2),fB(gB(5.2))+1.9,'B'],[fA(gA(7))+1.8,gA(7),'A'],[gB(7.4),fB(gB(7.4))-2,'B'],[fA(gA(9.2))-1.9,gA(9.2),'A'],[gB(9.4),fB(gB(9.4))+1.9,'B']];   // homes along the two paths, relative to the town's edge
  const nH=[0,3,5,7,8][Math.min(4,era)], homes=[];
  // b331: homes, the well, trees and bushes are PixelLab sprites (props); code drawings only if the art is missing
  const props=[], hasS=k=>!!hqK(k), TK='tree_'+['','winter','spring','summer','fall'][sn||4];
  SPOTS.slice(0,nH).forEach(([x,y],i)=>{ if (pondD(x,y)<.6) return; const st=era>=3?(i%3===0?3:2):era>=2&&i%2===0?2:1; homes.push([x,y]);
    if (hasS('home_1')) props.push({key:st>=2?'home_'+(5+i%2):'home_'+(1+i%4), gx:x, gy:y, sz:1.5, front:isFront(x,y)}); else out.push({d:x+y+1.2, front:isFront(x,y), f:T=>hqHome(T,x-.6,y-.6,1.2,1.1,st,night,sn,i,C)}); });
  if (era===0){ const x=fA(HQ_GY+1.4)+1.3, y=HQ_GY+1.4; homes.push([x,y]); if (hasS('well')) props.push({key:'well', gx:x, gy:y, sz:.9, front:true}); else out.push({d:x+y, front:true, f:T=>hqWell(T,x,y,night)}); }
  // fence around the field
  if (era<=2) out.push({d:FIELD[2]+FIELD[3]-.5, front:true, f:T=>{ const o=night?'#4a3a2a':'#8a6a44', Z=ISO.Z; for (let u=FIELD[0];u<=FIELD[2];u+=.5){ const a=P(u,FIELD[3]); T.rect(a[0],a[1]-3*Z,Z,3*Z,o); } for (let q=0;q<Z;q++) T.line(P(FIELD[0],FIELD[3],2*Z+q),P(FIELD[2],FIELD[3],2*Z+q),o); for (let v=FIELD[1];v<=FIELD[3];v+=.5){ const q=P(FIELD[2],v); T.rect(q[0],q[1]-3*Z,Z,3*Z,o); } for (let q=0;q<Z;q++) T.line(P(FIELD[2],FIELD[1],2*Z+q),P(FIELD[2],FIELD[3],2*Z+q),o); }});
  // trees and bushes in clumps, kept off the path, pond, field and homes
  const thr=.5+era*.035;
  for (let gx=-8; gx<HQ_GX+12; gx+=.85) for (let gy=-8; gy<HQ_GY+12; gy+=.85){ const x=gx+(R()-.5)*.6, y=gy+(R()-.5)*.6, td=townDist(x,y); if (td<1.1) continue;
    const a=x-y, b2=x+y; if (a<-HQ_GY-2||a>HQ_GX+3||b2<-2||b2>HQ_GX+HQ_GY+12) continue;
    if (pathD(x,y)<1 || pondD(x,y)<.5 || inField(x,y) || (era<=2&&x>FIELD[0]-.6&&x<FIELD[2]+.6&&y>FIELD[1]-.6&&y<FIELD[3]+.6) || homes.some(([hx,hy])=>Math.hypot(hx-x,hy-y)<1.5)) continue;
    const n=fbm(x*.28+20,y*.28-5)+(td>4?.08:0);
    if (n>thr){ if (hasS(TK)) props.push({key:TK, gx:x, gy:y, sz:.8+(fbm(x*3,y*3)-.5)*.25, front:isFront(x,y)}); else out.push({d:x+y+1, front:isFront(x,y), f:T=>hqTree(T,x,y,C,night,sn)}); }
    else if (n>thr-.07 && R()<.5){ if (hasS(TK)) props.push({key:TK, gx:x, gy:y, sz:.5, front:isFront(x,y)}); else out.push({d:x+y+.5, front:isFront(x,y), f:T=>hqBush(T,x,y,night,sn)}); } }
  // reeds + a lily pad on the pond
  out.push({d:POND[0]+POND[1], front:true, f:T=>{ const c=night?'#2a4a2a':'#4a8a3a'; for (let k=0;k<7;k++){ const an=k*.9+.3, q=P(POND[0]+Math.cos(an)*(pondR+.15),POND[1]+Math.sin(an)*(pondR+.15)/1.15); const Z=ISO.Z; T.rect(q[0],q[1]-3*Z,Z,3*Z,c); T.rect(q[0],q[1]-4*Z,Z,Z,night?'#5a4a2a':'#8a6a3a'); } const l=P(POND[0]-.4,POND[1]+.2), Z=ISO.Z; T.rect(l[0],l[1],3*Z,Z,night?'#2a5a3a':'#5ab85a'); if (sn===2||sn===3) T.rect(l[0]+Z,l[1]-Z,Z,Z,'#ff9fc8'); }});
  return {color, townGrass, objs:out, props}; }
function hqBush(T,x,y,night,sn){ const {P}=ISO, p=P(x,y); const c=sn===1?(night?['#5a6a7a','#8a9aaa']:['#b9d3e0','#f2f8ff']):sn===4?(night?['#5a2e12','#8a4a1f']:['#a8552a','#e07b39']):(night?['#174a2e','#2a7048']:['#2f7a3c','#5cc163']);
  T.poly([[p[0]-3,p[1]],[p[0]-2,p[1]-3],[p[0]+2,p[1]-4],[p[0]+4,p[1]-1],[p[0]+3,p[1]+1],[p[0]-2,p[1]+1]],c[0]); T.poly([[p[0]-2,p[1]-1],[p[0]-1,p[1]-3],[p[0]+2,p[1]-3],[p[0]+2,p[1]-1]],c[1]); if (sn===2) T.px(p[0]+1,p[1]-2,'#ffffff'); }
function hqWell(T,x,y,night){ const {P}=ISO; const st=night?{top:'#5a5a6a',left:'#4a4a5a',right:'#3a3a4a'}:{top:'#b8b0a0',left:'#9a9282',right:'#7a7264'}, O=night?'#0a0814':'#1c1a28';
  T.box(x-.3,y-.3,.6,.6,0,4,st,O); const a=P(x-.3,y,4), b=P(x+.3,y,4); const t=P(x,y,12); T.line([a[0],a[1]],[a[0],a[1]-7],night?'#3a2a1f':'#6b4a2e'); T.line([b[0],b[1]],[b[0],b[1]-7],night?'#3a2a1f':'#6b4a2e');
  T.poly([[t[0]-6,t[1]+3],[t[0],t[1]-1],[t[0]+6,t[1]+3]],night?'#3a2030':'#b0564a'); const w=P(x,y,4); T.px(w[0],w[1],night?'#24387a':'#5aa8ea'); }
// a home: walls, pitched roof, door, windows, chimney, a little garden. st = storeys
function hqHome(T,x,y,w,d,st,night,sn,i,C){ const {P,mix}=ISO, O=night?'#0a0814':'#1c1a28';
  const WALL=night?[['#4a4466','#3a3456'],['#3a4a5e','#2c3a4c'],['#5a4450','#463440']]:[['#f4e4cc','#d8bc98'],['#dde8f0','#b4c4d4'],['#f6d8c8','#dcae96'],['#eae2f4','#c6b8de']];
  const ROOF=night?['#3a2030','#20283a','#2a2a20']:['#c0584a','#4a6a9a','#6a7a3a','#8a4a6a'];
  const wl=WALL[i%WALL.length], rf=ROOF[(i*3+1)%ROOF.length], h=st*7, rh=5;
  const sx0=x, sy0=y;
  T.box(sx0,sy0,w,d,0,h,{top:wl[0],left:wl[0],right:wl[1]},O);
  // roof: ridge runs along x
  const A=P(sx0-.08,sy0+d+.08,h), Bq=P(sx0+w+.08,sy0+d+.08,h), Cq=P(sx0+w+.08,sy0+d/2,h+rh), Dq=P(sx0-.08,sy0+d/2,h+rh), E=P(sx0+w+.08,sy0-.08,h), F0=P(sx0-.08,sy0-.08,h);
  T.poly([F0,E,Cq,Dq],mix(rf,'#000000',.3)); T.poly([[Bq[0],Bq[1]],[E[0],E[1]],[Cq[0],Cq[1]]],wl[1]); T.poly([A,Bq,Cq,Dq],rf);
  for (let k=1;k<4;k++){ const u=k/4; T.line([A[0]+(Dq[0]-A[0])*u,A[1]+(Dq[1]-A[1])*u],[Bq[0]+(Cq[0]-Bq[0])*u,Bq[1]+(Cq[1]-Bq[1])*u],mix(rf,'#000000',.15)); }
  T.line(A,Bq,O); T.line(Bq,Cq,O); T.line(Cq,Dq,O); T.line(Dq,A,O); T.line(Bq,E,O); T.line(E,Cq,O);
  const ch=P(sx0+w*.75,sy0+d*.35,h+rh-1); T.rect(ch[0],ch[1]-4,2,4,night?'#4a3030':'#8a4a3a'); T.px(ch[0],ch[1]-4,O);
  // door + windows (lit at night)
  const Lw=Math.round(w*ISO.TW), Rw=Math.round(d*ISO.TW), lit=k=>night?((k+i)%3?C.winOn[(k+i)%3]:C.winOff):C.winOff;
  T.faceRect('L',sx0,sy0,w,d,0,3,0,2,4,night?'#2a1a14':'#7a4a2a');
  for (let s2=0;s2<st;s2++){ T.faceRect('L',sx0,sy0,w,d,0,Lw-3,2+s2*7,2,2,lit(s2)); if (s2>0) T.faceRect('L',sx0,sy0,w,d,0,3,2+s2*7,2,2,lit(s2+1)); T.faceRect('R',sx0,sy0,w,d,0,-Math.floor(Rw/2),2+s2*7,2,2,lit(s2+2)); }
  // garden: two flower pixels by the door
  const g=P(sx0+.2,sy0+d+.15); T.px(g[0],g[1],sn===1?'#ffffff':'#ff7ad9'); T.px(g[0]+2,g[1]+1,sn===1?'#ffffff':'#ffd25e'); }
// lots on the grid (x,y,w,d). Back row y=0, front row y=4, sidewalk y=7, road y=8..9
// b331: a spaced-out town on one even street grid. Every building has its own 2.4-tile lot, 3 tiles apart: five along the back
// (Titles is the town hall in the middle), three down each side (the Vault and the Shop close the sides). The square in the
// middle holds only the fountain; the Season gate is its entrance on the open side, with the sidewalk in front.
const HQ_LS=2.4, HQ_PITCH=3, HQ_LO=k=>k*HQ_PITCH, HQ_LOT_=(x,y)=>[HQ_LO(x),HQ_LO(y),HQ_LS,HQ_LS];
const HQ_LOT={ personal:HQ_LOT_(0,0), modeling:HQ_LOT_(1,0), content:HQ_LOT_(3,0), financial:HQ_LOT_(4,0), grillz:HQ_LOT_(0,1), fitness:HQ_LOT_(0,2), relationships:HQ_LOT_(4,1), hustle:HQ_LOT_(4,2) };
const HQ_GX=15, HQ_GY=13, HQ_SWT=12, HQ_SW=12.45;   // grid · sidewalk tile row · lane people walk
const HQ_PLAZA=[2,2,11,11], HQ_FTN=[7.2,7.2];   // paving runs up to the buildings' fronts   // paved square (tiles x0,y0,x1,y1) · fountain centre (the quest board stands on it)
const HQ_LAMPS=era=>(era>=2?[[.6,HQ_SW+.55],[3.4,HQ_SW+.55],[11,HQ_SW+.55],[13.8,HQ_SW+.55]]:[[.6,HQ_SW+.55],[13.8,HQ_SW+.55]]).concat([[5.55,11.45],[8.85,11.45]]);   // [x,y]: down the sidewalk, plus a pair flanking the gate
const HQ_STATUE=[[4.6,4.6],[9.8,9.8],[4.6,9.8],[9.8,4.6]];
const HQ_BENCH=[[HQ_FTN[0]-2.5,HQ_FTN[1]-.75,0],[HQ_FTN[0]-.75,HQ_FTN[1]-2.5,1],[HQ_FTN[0]-2.5,HQ_FTN[1]+.75,0],[HQ_FTN[0]+.75,HQ_FTN[1]-2.5,1]];   // x, y, mirrored — every bench faces the fountain
function hqDraw(D, opts){ const {Buf,P,mix}=ISO, B=new Buf(), t=opts.t||0, night=opts.night, C=hqPal(night), O=C.out, R=opts.rand||((s)=>{ let v=s; return ()=>((v=(v*16807)%2147483647)-1)/2147483646; });
  // sky: banded gradient (pixel-art style), stars, sun/moon, far skyline
  const Z=ISO.Z; for(let y=0;y<ISO.H;y++){ const k=Math.min(3,Math.floor(y/(22*Z))); B.rect(0,y,ISO.W,1,C.sky[k]); if(y%(22*Z)>=22*Z-Z&&k<3) for(let x=(y>>1)%2;x<ISO.W;x+=2) B.px(x,y,C.sky[k+1]); }
  const r=R(7), zz=a=>a.map(([u,v])=>[u*Z,v*Z]), sh=(a,dx,dy)=>a.map(([u,v])=>[u+dx,v+dy]); if(night){ for(let i=0;i<90;i++){ const x=Math.floor(r()*ISO.W), y=Math.floor(r()*(ISO.OY-4*Z)); B.px(x,y,C.star); if(i%9===0) B.px(x+1,y,C.star); } if (!hqK('moon')){ const mx=ISO.W-28*Z,my=14*Z; B.poly(sh(zz([[-6,0],[-4,-5],[0,-7],[5,-5],[7,0],[5,5],[0,7],[-4,5]]),mx,my),'#f4efd2'); B.poly(sh(zz([[-2,-6],[4,-6],[8,0],[4,6],[-2,6],[2,0]]),mx,my),C.sky[0]); } }
  else if (!hqK('sun')) { const sx=ISO.W-26*Z,sy=16*Z; for(let a=0;a<8;a++){ const an=a*Math.PI/4; for (let q=0;q<Z;q++) B.line([sx+Math.cos(an)*9*Z+q,sy+Math.sin(an)*9*Z],[sx+Math.cos(an)*12*Z+q,sy+Math.sin(an)*12*Z],'#ffe58a'); } B.poly(sh(zz([[-6,-3],[-3,-6],[3,-6],[6,-3],[6,3],[3,6],[-3,6],[-6,3]]),sx,sy),'#ffd75e'); B.poly(sh(zz([[-4,-3],[-2,-5],[1,-5],[-1,-2]]),sx,sy),'#ffe9a0'); }
  // far skyline silhouette
  const CY=opts.city||{era:0,sn:4,years:0,folk:3,cars:1}, era=CY.era, SB=ISO.OY-4*Z;
  const sky2=night?'#191640':'#9ccbea'; let x=0; const r2=R(3); while(x<ISO.W){ const w=(6+Math.floor(r2()*10))*Z, h=Math.round((8+Math.floor(r2()*22))*(1+era*.32))*Z; B.rect(x,SB-h+Math.floor(r2()*4)*Z,w,h+20*Z,sky2); if(night) for(let k=0;k<3+era*2;k++) if(r2()<.6+era*.08) B.rect(x+2*Z+Math.floor(r2()*(w-3*Z)),SB-h+4*Z+Math.floor(r2()*Math.max(1,h-4*Z)),Z,Z,era>=3&&k%3===0?'#ff7ad9':'#3a3470'); x+=w+Z; }
  if (era>=4){ const ry=SB-44*Z; B.rect(0,ry,ISO.W,2*Z,night?'#3a3470':'#7fa9c9'); for(let px=8*Z;px<ISO.W;px+=26*Z) B.rect(px,ry+2*Z,2*Z,44*Z,night?'#2a2858':'#8bb4d2'); const tx=60*Z, tc=night?'#4a4688':'#9cc0dc'; B.rect(tx,ry-5*Z,34*Z,5*Z,tc); B.rect(tx+Z,ry-6*Z,32*Z,Z,tc); for(let k=0;k<7;k++) B.rect(tx+(2+k*4)*Z,ry-4*Z,3*Z,Z+1,night?'#ffd98a':'#cfe3f0'); }   // a distant train, in the skyline's colour

  // b266: one continuous landscape around the town — dithered grass, a winding path, a pond, clumps of trees; homes appear along the path as the town grows
  const LS=hqLand(CY, night, C), {P:_P}=ISO;
  B.cy=SB;
  for (let sy=SB; sy<ISO.H; sy++) for (let sx=0; sx<ISO.W; sx++){ const a=(sx-ISO.OX)/ISO.TW, b=(sy-ISO.OY)/ISO.TH, gx=(a+b)/2, gy=(b-a)/2;
    if (gx>=0&&gx<HQ_GX&&gy>=0&&gy<HQ_GY && !LS.townGrass(gx,gy)) continue;
    B.px(sx,sy,LS.color(gx,gy,sx,sy)); }
  B.cy=0;
  // ground slab: thick tile with dirt sides

  // grass checker + road + sidewalk + paths
  for(let gx=0;gx<HQ_GX;gx++) for(let gy=0;gy<HQ_GY;gy++){ const tile=[P(gx,gy),P(gx+1,gy),P(gx+1,gy+1),P(gx,gy+1)];
    let c=(gx+gy)%2?C.ground:C.ground2;
    const [px0,py0,px1,py1]=HQ_PLAZA, inPlaza=gx>=px0&&gx<=px1&&gy>=py0&&gy<=py1, ring=Math.max(Math.abs(gx+.5-HQ_FTN[0]),Math.abs(gy+.5-HQ_FTN[1]))<2.2;
    if(gy===HQ_SWT) c=(gx+gy)%2?C.path:C.path2; else if(inPlaza) c=ring?(night?'#5c5a70':'#d6cfbf'):((gx+gy)%2?C.path:C.path2);
    if (!LS.townGrass(gx+.5,gy+.5)) B.poly(tile,c); }
  // road dashes

  // curb highlight

  // grass tufts
  const r3=R(11), tuft=CY.sn===1?'#eef6ff':CY.sn===4?(night?'#5a3a22':'#d9822b'):CY.sn===2?'#ff9fc8':C.grass; for(let i=0;i<(CY.sn===1?110:60);i++){ const gx=r3()*HQ_GX, gy=r3()*HQ_GY; const row=Math.floor(gy); if(row>=HQ_SWT) continue; if (Object.values(HQ_LOT).some(L=>gx>=L[0]&&gx<=L[0]+L[2]&&gy>=L[1]&&gy<=L[1]+L[3])) continue; if (gx>=HQ_PLAZA[0]&&gx<=HQ_PLAZA[2]+1&&gy>=HQ_PLAZA[1]&&gy<=HQ_PLAZA[3]+1) continue; const p=P(gx,gy); B.rect(p[0],p[1],ISO.Z,ISO.Z,i%3?C.grass:tuft); B.px(p[0],p[1]-ISO.Z,tuft); B.px(p[0]+1,p[1]-ISO.Z-1,tuft); }
  // ---- objects, painter-sorted by depth (x+y of the far corner) ----
  const objs=[], hs=k=>!!hqK(k), foot=L=>B.poly([P(L[0],L[1]),P(L[0]+L[2],L[1]),P(L[0]+L[2],L[1]+L[3]),P(L[0],L[1]+L[3])], night?'#3a3a4e':'#b9b3a6');
  for(const b of D){ const L=HQ_LOT[b.k]; if(!L) continue; if (hqSprMeta(b)) continue; objs.push({d:L[0]+L[2]+L[1]+L[3], f:()=>hqBuilding(B,b,L,C,t,night,CY)}); }
  for (const [k,pl] of Object.entries(HQ_PLACE)){ const L=pl.L; if (hs('place_'+k)) continue; objs.push({d:L[0]+L[2]+L[1]+L[3], f:()=>pl.draw(B,L,C,night,O)}); }
  // b331: trees, lamps, benches, statues, the fountain and the billboard are PixelLab sprites (hqAllSpr); the code drawings below only stand in if one is missing
  if (!hs('tree_fall')) for(const [tx,ty] of HQ_TREES(era)) objs.push({d:tx+ty+1, f:()=>hqTree(B,tx,ty,C,night,CY.sn)});
  if (!hs('lamp')) for(const [lx,ly] of HQ_LAMPS(era)) objs.push({d:lx+ly, f:()=>hqLamp(B,lx,ly,C,night,t)});
  if (!hs('bench')) for(const [bx,by] of HQ_BENCH.slice(0,era>=1?4:2)) objs.push({d:bx+by, f:()=>hqBench(B,bx,by,night)});
  if (!hs('fountain')) objs.push({d:HQ_FTN[0]+HQ_FTN[1]+1.2, f:()=>hqFountainBig(B,HQ_FTN[0],HQ_FTN[1],night)});
  if (era>=3 && !hs('billboard')) objs.push({d:14.4+12.9, f:()=>hqBillboard(B,14.2,12.9,night,CY)});
  if (!hs('statue')) for(let i=0;i<Math.min(4,CY.years);i++){ const [mx,my]=HQ_STATUE[i]; objs.push({d:mx+my, f:()=>hqMonument(B,mx,my,night,i)}); }
  B.props=LS.props;
  { const FG=new Buf(); B.fg=FG; const front=[];
    for (const o of LS.objs){ const draw=T=>o.f(T); if (o.front) front.push(o); else objs.push({d:o.d, f:()=>draw(B)}); }
    front.sort((a,b)=>a.d-b.d).forEach(o=>o.f(FG)); }
  objs.sort((a,b)=>a.d-b.d); for(const o of objs) o.f();
  return B; }
/* b331: the World places are buildings in the city, drawn like the rest: a market stall (Shop), a stone vault (loot & trophies) and a
   domed trophy hall (Titles) on the open side of the square, and the Season gate arching over the front of the square
   in this season's colour. The quest board stays on the fountain. Each gets a labelled pin on the map. */
const HQ_SEA_C=['#9fd3ff','#f78fb3','#ffd25e','#e07b39'];   // winter · spring · summer · fall
const HQ_PLACE={
  shop:{L:HQ_LOT_(4,3), h:9, sc:1, ic:'💰', n:'Shop', go:'shopOpen()', draw(B,L,C,night,O){ const {mix}=ISO, [x,y,w,d]=L;
    B.box(x,y,w,d,0,7,{top:night?'#5a4632':'#c89a64',left:night?'#4a3626':'#a8743e',right:night?'#3a2a1e':'#86582c'},O);
    const aw=B.box(x-.1,y-.1,w+.2,d+.2,7,2,{top:night?'#8a2a3a':'#e0475a',left:night?'#7a2232':'#c23246',right:night?'#661a28':'#a1283a'},O);
    for (let u=0;u<(w+.2)*ISO.TW;u+=2) B.faceRect('L',x-.1,y-.1,w+.2,d+.2,7,u,0,1,2,night?'#d9d0c0':'#fff4e6'); for (let u=0;u<(d+.2)*ISO.TW;u+=2) B.faceRect('R',x-.1,y-.1,w+.2,d+.2,7,-u,0,1,2,night?'#c9c0b0':'#f4e6d4');
    B.faceRect('L',x,y,w,d,0,2,2,4,2,'#ffd25e'); B.faceRect('R',x,y,w,d,0,-5,2,3,2,'#7ee2ff'); B.faceRect('R',x,y,w,d,0,-11,2,3,2,'#9ff0bf'); } },
  vault:{L:[0,HQ_LO(3),HQ_LS,HQ_LS], h:13, sc:1, ic:'🎁', n:'Vault', go:'worldVault()', draw(B,L,C,night,O){ const [x,y,w,d]=L;
    B.box(x,y,w,d,0,11,{top:night?'#7d8296':'#d6d9e2',left:night?'#5c6072':'#a9adbb',right:night?'#4a4e5e':'#868a99'},O);
    B.box(x,y,w,d,11,2,{top:night?'#8a7a3a':'#ffd25e',left:night?'#6a5a2a':'#d9a92e',right:night?'#5a4a22':'#b5861f'},O);
    B.faceRect('L',x,y,w,d,0,5,1,6,7,'#3a3a46'); B.faceRect('L',x,y,w,d,0,6,2,4,5,night?'#b08a2e':'#e9b93a'); B.faceRect('L',x,y,w,d,0,7,4,2,1,'#3a3a46');
    for (let u=2;u<d*ISO.TW;u+=3) B.faceRect('R',x,y,w,d,0,-u,4,1,3,night?'#3e4250':'#6f7384'); } },
  titles:{L:HQ_LOT_(2,0), h:24, sc:1.05, ic:'🃏', n:'Hall', go:'profileOpen()', draw(B,L,C,night,O){ const {P,mix}=ISO, [x,y,w,d]=L;
    B.box(x,y,w,d,0,12,{top:night?'#9c8a66':'#f3e6c4',left:night?'#7e6c4a':'#d8c08a',right:night?'#685838':'#b39a62'},O);
    for (let u=2;u<w*ISO.TW;u+=4) B.faceRect('L',x,y,w,d,0,u,1,1,10,night?'#b8a67e':'#fff6dc'); for (let u=2;u<d*ISO.TW;u+=4) B.faceRect('R',x,y,w,d,0,-u,1,1,10,night?'#a8966e':'#f0e2bc');
    B.faceRect('L',x,y,w,d,0,6,0,4,6,O); B.faceRect('L',x,y,w,d,0,7,0,2,5,night?'#b08a2e':'#ffd25e');
    const c=P(x+w/2,y+d/2,12), g=night?'#b08a2e':'#ffd25e', g2=night?'#d8b048':'#fff0a8';
    for (let j=0;j<=6;j++){ const r=Math.round(Math.sqrt(36-j*j)*1.15); B.rect(c[0]-r,c[1]-j,r*2+1,1,j<2?mix(g,'#000000',.15):g); } B.rect(c[0]-2,c[1]-5,2,2,g2); B.line([c[0]-7,c[1]],[c[0]+7,c[1]],O);
    B.rect(c[0],c[1]-10,1,4,O); B.px(c[0],c[1]-11,g2); B.px(c[0]-1,c[1]-10,g2); B.px(c[0]+1,c[1]-10,g2); } },
  season:{L:[6,11.2,2.4,.4], h:26, sc:1, ic:'🍂', n:'Season', go:'seasonOpen()', draw(B,L,C,night,O){ const {mix}=ISO, [x,y,w,d]=L, sc=HQ_SEA_C[Math.max(0,(+String(THIS_Q).slice(-1)||1)-1)], st={top:night?'#8a8a9a':'#e4e0d6',left:night?'#6a6a7a':'#c2bdb0',right:night?'#565664':'#a29d90'};
    B.box(x,y,.4,d,0,20,st,O); B.box(x+w-.4,y,.4,d,0,20,st,O);
    B.box(x-.1,y-.05,w+.2,d+.1,20,4,{top:night?mix(sc,'#000000',.35):mix(sc,'#ffffff',.25),left:night?mix(sc,'#000000',.45):sc,right:night?mix(sc,'#000000',.55):mix(sc,'#000000',.2)},O);
    for (let u=5;u<w*ISO.TW-4;u+=6) B.faceRect('L',x-.1,y-.05,w+.2,d+.1,20,u,-6,3,6,night?mix(sc,'#000000',.3):sc); } } };
function hqTree(B,tx,ty,C,night,sn){ const {P}=ISO, p=P(tx,ty); const tr=night?'#3b2a1f':'#6b4a2e'; let l1=night?'#1f5a3a':'#3f9a4f', l2=night?'#2a7048':'#5cc163', l3=night?'#174a2e':'#2f7a3c';
  if (sn===1){ l1=night?'#6a7d8a':'#b9d3e0'; l2=night?'#a9b8c4':'#f2f8ff'; l3=night?'#3c4f5c':'#7fa3b8'; }
  else if (sn===2){ l1=night?'#8a3f62':'#f78fb3'; l2=night?'#b0567f':'#ffc2da'; l3=night?'#5a2a44':'#d0628f'; }
  else if (sn===4){ l1=night?'#8a4a1f':'#e07b39'; l2=night?'#a8642a':'#ffb347'; l3=night?'#5a2e12':'#a8552a'; }
  B.rect(p[0],p[1]-6,2,6,tr); B.px(p[0]-1,p[1],'#00000033'.slice(0,7));
  const cy=p[1]-10; B.poly([[p[0]-5,cy],[p[0]+1,cy-6],[p[0]+7,cy],[p[0]+1,cy+4]],l3); B.poly([[p[0]-4,cy-1],[p[0]+1,cy-6],[p[0]+5,cy-1],[p[0]+1,cy+2]],l1); B.poly([[p[0]-3,cy-4],[p[0]+1,cy-10],[p[0]+5,cy-4],[p[0]+1,cy-1]],l2); B.px(p[0],cy-7,night?'#3b8a5a':'#8fe08a'); }
function hqLamp(B,lx,ly,C,night,t){ const {P}=ISO, p=P(lx,ly); B.rect(p[0],p[1]-12,1,12,C.out); B.rect(p[0]-1,p[1]-14,3,2,C.out); B.px(p[0],p[1]-13,night?C.lamp:'#d9d9d9');
  if(night){ for(let i=-3;i<=3;i++) for(let j=0;j<3;j++) if(Math.abs(i)+j<4 && ((i+j)&1)) B.px(p[0]+i,p[1]+j-1,'#5a5030'); } }
function hqBuilding(B,b,L,C,t,night,CY){ const {P,mix}=ISO, S0=HQ_ST[b.k], [x,y,w,d]=L, O=C.out; CY=CY||{};
  const S=CY.sn===1?{...S0, top:mix(S0.top,'#ffffff',.75)}:S0;
  if(!b.lvl){ // empty lot: fence, dirt, little crane
    B.poly([P(x,y),P(x+w,y),P(x+w,y+d),P(x,y+d)],night?'#3b2f26':'#a07a52');
    const Z=ISO.Z; for(let i=0;i<=w*4;i++){ const a=P(x+i/4,y+d); B.rect(a[0],a[1]-3*Z,Z,3*Z,i%2?'#ffb020':O); }
    const c=P(x+w*.6,y+d*.4); B.rect(c[0],c[1]-26*Z,Z,26*Z,'#ffb020'); B.rect(c[0]-8*Z,c[1]-26*Z,14*Z,Z,'#ffb020'); B.rect(c[0]-7*Z,c[1]-25*Z,Z,6*Z,O); return; }
  const h=hqH(b);
  const box=B.box(x,y,w,d,0,h,{top:S.top,left:S.left,right:S.right,edge:mix(S.right,'#ffffff',.25)},O);
  // floor bands every 9px
  for(let v=9; v<h-3; v+=9){ for(let u=0; u<w*ISO.TW; u++) B.facePx('L',x,y,w,d,0,u,v,mix(S.left,'#000000',.18)); for(let u=0; u<d*ISO.TW; u++) B.facePx('R',x,y,w,d,0,-u,v,mix(S.right,'#000000',.18)); }
  // windows: 2x3 px, lit ones based on activity
  const lit=b.act/100; let wi=0; const seed=(x*7+y*13);
  const wcol=(k)=>{ const on=((k*37+seed)%100)/100 < lit; return on ? C.winOn[(k+seed)%3] : C.winOff; };
  for(let v=3; v<h-6; v+=9){ for(let u=3; u<w*ISO.TW-3; u+=5){ B.faceRect('L',x,y,w,d,0,u,v,2,4,wcol(wi++)); } for(let u=3; u<d*ISO.TW-3; u+=5){ B.faceRect('R',x,y,w,d,0,-u-1,v,2,4,wcol(wi++)); } }
  // door on the front-left face
  const du=Math.floor(w*ISO.TW/2)-2; B.faceRect('L',x,y,w,d,0,du,0,4,6,O); B.faceRect('L',x,y,w,d,0,du+1,0,2,5,night?mix(S.trim,'#000000',.2):mix(S.trim,'#ffffff',.2));
  B.faceRect('L',x,y,w,d,0,du,7,4,1,S.trim);
  // roof parapet trim
  for(let u=1; u<w*ISO.TW-1; u++) B.facePx('L',x,y,w,d,0,u,h-2,S.trim); for(let u=1; u<d*ISO.TW-1; u++) B.facePx('R',x,y,w,d,0,-u,h-2,mix(S.trim,'#000000',.2));
  // per-building character
  const top=(fx,fy)=>P(x+fx*w,y+fy*d,h);
  if(b.k==='content'){ const a=top(.5,.5); B.rect(a[0],a[1]-16,1,16,O); B.rect(a[0]-2,a[1]-10,5,1,O); B.rect(a[0]-1,a[1]-14,3,1,O); B.px(a[0],a[1]-17,'#ff4f6d'); }
  if(b.k==='grillz'){ const a=top(.75,.3); B.box(x+w*.62,y+d*.15,.5,.5,h,8,{top:'#7a5a44',left:'#5a3e2c',right:'#40291c'},O); }
  if(b.k==='fitness'){ const a=top(.5,.5); B.rect(a[0]-7,a[1]-7,3,5,S.trim); B.rect(a[0]+5,a[1]-7,3,5,S.trim); B.rect(a[0]-4,a[1]-5,9,1,O); B.rect(a[0]-8,a[1]-8,1,7,O); B.rect(a[0]+8,a[1]-8,1,7,O); }
  if(b.k==='financial'){ // columns, stepped cap, coin sign
    for(let u=2; u<w*ISO.TW-1; u+=4) for(let v=1; v<h-3; v++) B.facePx('L',x,y,w,d,0,u,v,mix(S.left,'#ffffff',.3));
    B.box(x+.25,y+.25,w-.5,d-.5,h,4,{top:S.top,left:mix(S.left,'#ffffff',.15),right:S.right},O);
    const c=P(x+w/2,y+d/2,h+4); B.rect(c[0]-2,c[1]-6,5,5,'#ffd25e'); B.rect(c[0]-1,c[1]-7,3,7,'#ffd25e'); B.px(c[0],c[1]-4,'#b8860b'); B.px(c[0],c[1]-5,'#b8860b'); B.px(c[0],c[1]-3,'#b8860b'); }
  if(b.k==='personal'){ // stepped dome
    const c=top(.5,.5); const rows=[[9,2],[8,2],[7,2],[5,2],[3,2]]; let yy=c[1]-1; for(const [hw,hh] of rows){ B.rect(c[0]-hw,yy-hh,hw*2+1,hh,S.top); B.px(c[0]-hw,yy-hh,O); B.px(c[0]+hw,yy-hh,O); yy-=hh; } B.rect(c[0],yy-3,1,3,O); B.px(c[0],yy-4,'#ffd25e'); }
  if(b.k==='modeling'){ // big glass front + rooftop light
    B.faceRect('R',x,y,w,d,0,-d*ISO.TW+3,2,d*ISO.TW-5,Math.min(h-5,16),night?'#6fd6ff':'#bfeaff'); const a=top(.3,.5); B.rect(a[0]-1,a[1]-4,3,3,O); B.px(a[0],a[1]-3,'#fff6c8'); }
  if(b.k==='relationships'){ // striped awning + tables
    for(let u=0; u<w*ISO.TW; u++){ const c=(Math.floor(u/3)%2)?S.trim:'#ffffff'; for(let v=9; v<=11; v++) B.facePx('L',x,y,w,d,0,u,v,v===11?mix(c,'#ffffff',.3):c); B.facePx('L',x,y,w,d,0,u,8,mix(c,'#000000',.4)); }
    for(const fx of [.25,.75]){ const p=P(x+w*fx,y+d+1.1); B.rect(p[0]-2,p[1]-3,5,1,'#ffffff'); B.rect(p[0],p[1]-2,1,2,O); } }
  // tiers: 2 = rooftop units, 3 = flag, 4 = penthouse, 5 = neon crown + spire
  if(b.lvl>=2){ B.box(x+w*.62,y+d*.55,.45,.35,h,3,{top:'#c9ccd6',left:'#8d919e',right:'#6c707c'},O); }
  if(b.lvl>=3){ const f=top(.12,.15); B.rect(f[0],f[1]-9,1,9,O); B.rect(f[0]+1,f[1]-9,4,3,S.trim); }
  if(b.lvl>=4){ B.box(x+w*.2,y+d*.2,w*.35,d*.45,h,7,{top:S.top,left:mix(S.left,'#ffffff',.1),right:S.right},O); }
  if(b.lvl>=5){ for(let u=1; u<w*ISO.TW-1; u++) B.facePx('L',x,y,w,d,0,u,h-1,night?'#fff3a8':S.trim); const sp=top(.5,.5); B.rect(sp[0],sp[1]-14,1,14,O); B.px(sp[0],sp[1]-15,night?'#fff3a8':'#ffd25e'); }
  if(CY.crane===b.k && b.lvl<5){ const c=top(.8,.7); B.rect(c[0],c[1]-20,1,20,'#ffb020'); B.rect(c[0]-12,c[1]-20,16,1,'#ffb020'); B.rect(c[0]-11,c[1]-19,1,5,O); B.rect(c[0]+3,c[1]-19,2,2,O); }
}
