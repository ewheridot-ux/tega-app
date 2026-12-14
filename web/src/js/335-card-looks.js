/* ===================== b408: card looks — the v2 card frame, card backs, card art, and the shop's Looks + Rewards tabs ===================== */
/* v2 card frame — clean mitred pixel border (lit top/left, shaded bottom/right), corner caps, and a big rarity gem */
window.CF_MET={C:['#c4cbd8','#8a92a4','#555c6e','#2e3240'],R:['#f2fbff','#a9d2e8','#5f87a0','#2c4252'],E:['#f3dcff','#c08cf4','#7a40c0','#3a1866'],L:['#fff4c2','#f6c64a','#b87a18','#5a3a08']};
window.CF_RG={C:['#e8ecf2','#9aa3b5','#5d6475'],R:['#d8fbff','#38b8f0','#16608a'],E:['#ffd8ff','#c060f0','#6a1aa0'],L:['#fffbe0','#ffcf3a','#c07a10']};
window.CF_CLS={STR:'#e8434f',DEX:'#f08a2c',INT:'#3f7cf0',CHA:'#e04fb8',WIS:'#8a5cf0',LUCK:'#2fb96a',X:'#8a8098'};
window.CF_NAME={STR:'STRENGTH',DEX:'DEXTERITY',INT:'INTELLECT',CHA:'CHARISMA',WIS:'WISDOM',LUCK:'FORTUNE',X:'ARMOR'};
window.cfGem=function(r){ const G=CF_RG[r]||CF_RG.C;
  if (r==='C') return `<circle r="5.2" fill="#0b0710"/><circle r="4.2" fill="${G[1]}"/><path d="M-4.2 0A4.2 4.2 0 0 1 4.2 0Z" fill="${G[0]}" opacity=".7"/><circle cx="-1.4" cy="-1.6" r="1" fill="#fff"/>`;
  if (r==='R') return `<path d="M-5.6 0L0 -5.6L5.6 0L0 5.6Z" fill="#0b0710"/><path d="M-4.4 0L0 -4.4L4.4 0L0 4.4Z" fill="${G[1]}"/><path d="M-4.4 0L0 -4.4L0 0Z" fill="${G[0]}"/><path d="M0 0L4.4 0L0 4.4Z" fill="${G[2]}"/><rect x="-1.6" y="-2.6" width="1.2" height="1.2" fill="#fff"/>`;
  if (r==='E') return `<path d="M-7 0L-2.2 -4.6H2.2L7 0L2.2 4.6H-2.2Z" fill="#0b0710"/><path d="M-5.6 0L-1.8 -3.6H1.8L5.6 0L1.8 3.6H-1.8Z" fill="${G[1]}"/><path d="M-5.6 0L-1.8 -3.6H1.8L0 0Z" fill="${G[0]}" opacity=".85"/><path d="M5.6 0L1.8 3.6H-1.8L0 0Z" fill="${G[2]}"/><rect x="-2.6" y="-2.2" width="1.2" height="1.2" fill="#fff"/>`;
  return `<g class="cfL"><path d="M0 -8L2.2 -2.2L8 0L2.2 2.2L0 8L-2.2 2.2L-8 0L-2.2 -2.2Z" fill="#fff" opacity=".35"/></g><path d="M-6 0L-3 -5H3L6 0L3 5H-3Z" fill="#0b0710"/><path d="M-4.8 0L-2.4 -4H2.4L4.8 0L2.4 4H-2.4Z" fill="${G[1]}"/><path d="M-4.8 0L-2.4 -4H2.4L0 0Z" fill="${G[0]}"/><path d="M4.8 0L2.4 4H-2.4L0 0Z" fill="${G[2]}"/><path d="M-2.4 -4L0 0L2.4 -4" fill="none" stroke="#fff" stroke-width=".4" opacity=".7"/><rect x="-1.8" y="-3" width="1.2" height="1.2" fill="#fff"/>`; };
window.cfSvg=function(r,st,u){ const M=CF_MET[r]||CF_MET.C, K=CF_CLS[st]||CF_CLS.X, W=100, H=150, b=4.2;
  const N=(x0,y0,x1,y1,c)=>`M${x0+c} ${y0}H${x1-c}V${y0+c}H${x1}V${y1-c}H${x1-c}V${y1}H${x0+c}V${y1-c}H${x0}V${y0+c}H${x0+c}Z`;
  const arch=(x0,y0,x1,y1)=>`M${x0} ${y1}V${y0+6}H${x0+2}V${y0+3}H${x0+4}V${y0+1.5}H${x0+7}V${y0}H${x1-7}V${y0+1.5}H${x1-4}V${y0+3}H${x1-2}V${y0+6}H${x1}V${y1}Z`;
  // four mitred bands: top light, left light-mid, right mid-dark, bottom dark
  const o=1, i=o+b, bands=`<path d="M${o} ${o}H${W-o}L${W-i} ${i}H${i}Z" fill="${M[0]}"/><path d="M${o} ${o}L${i} ${i}V${H-i}L${o} ${H-o}Z" fill="${M[1]}"/><path d="M${W-o} ${o}V${H-o}L${W-i} ${H-i}V${i}Z" fill="${M[2]}"/><path d="M${o} ${H-o}L${i} ${H-i}H${W-i}L${W-o} ${H-o}Z" fill="${M[3]}"/>
    <path d="M${o+1.2} ${o+1.2}H${W-o-1.2}" stroke="#fff" stroke-width=".5" opacity=".55"/><path d="M${o} ${o}L${i} ${i}M${W-o} ${o}L${W-i} ${i}M${o} ${H-o}L${i} ${H-i}M${W-o} ${H-o}L${W-i} ${H-i}" stroke="#0b0710" stroke-width=".35" opacity=".5"/>
    <g fill="#fff" opacity=".07">${[...Array(36)].map((_,k)=>`<rect x="${o}" y="${o+k*4.1}" width="${b}" height=".5"/><rect x="${W-i}" y="${o+k*4.1}" width="${b}" height=".5"/>`).join('')}</g>`;
  const cap=(x,y)=>`<g transform="translate(${x} ${y})"><rect x="-4" y="-4" width="8" height="8" fill="#0b0710"/><rect x="-3.2" y="-3.2" width="6.4" height="6.4" fill="${M[1]}"/><rect x="-3.2" y="-3.2" width="6.4" height="1.4" fill="${M[0]}"/><rect x="-3.2" y="1.8" width="6.4" height="1.4" fill="${M[3]}"/>${r==='C'?`<rect x="-1" y="-1" width="2" height="2" fill="${M[3]}"/><rect x="-1" y="-1" width="1" height="1" fill="${M[0]}"/>`:r==='R'?`<path d="M0 -2L2 0L0 2L-2 0Z" fill="#9ff0ff"/>`:r==='E'?`<path d="M0 -2.4L2.4 0L0 2.4L-2.4 0Z" fill="#e6a8ff"/><rect x="-.6" y="-1.6" width="1" height="1" fill="#fff"/>`:`<path d="M0 -2.6L2.6 0L0 2.6L-2.6 0Z" fill="#ff5a6a"/><rect x="-.6" y="-1.8" width="1" height="1" fill="#fff"/>`}</g>`;
  const fil=r==='L'?[[10.5,18.5,1,1],[89.5,18.5,-1,1],[10.5,143,1,-1],[89.5,143,-1,-1]].map(([x,y,a,c])=>`<g transform="translate(${x} ${y}) scale(${a} ${c})" fill="${M[1]}"><rect x="0" y="0" width="7" height="1"/><rect x="0" y="0" width="1" height="7"/><rect x="2" y="2" width="3" height="1"/><rect x="2" y="2" width="1" height="3"/><rect x="5" y="3" width="1" height="1" fill="${M[0]}"/><rect x="3" y="5" width="1" height="1" fill="${M[0]}"/></g>`).join(''):'';
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" preserveAspectRatio="none" aria-hidden="true">
  <defs><linearGradient id="p${u}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#1a1226"/><stop offset=".55" stop-color="#140e1e"/><stop offset="1" stop-color="${mx(K,'#120c1c',0.28)}"/></linearGradient>
   <pattern id="t${u}" width="4" height="4" patternUnits="userSpaceOnUse"><rect width="1" height="1" fill="#fff" opacity=".035"/></pattern></defs>
  ${r==='L'?'<style>.cfL{transform-origin:0 0;animation:s 4s linear infinite}@keyframes s{to{transform:rotate(360deg)}}@media (prefers-reduced-motion:reduce){.cfL{animation:none}}</style>':''}<rect x="0" y="0" width="${W}" height="${H}" fill="#0b0710"/>${bands}
  <rect x="${i}" y="${i}" width="${W-2*i}" height="${H-2*i}" fill="#0b0710"/><rect x="${i+.8}" y="${i+.8}" width="${W-2*i-1.6}" height="${H-2*i-1.6}" fill="url(#p${u})"/><rect x="${i+.8}" y="${i+.8}" width="${W-2*i-1.6}" height="${H-2*i-1.6}" fill="url(#t${u})"/>
  <path d="${arch(9.5,16.5,90.5,81.5)}" fill="#0b0710"/><path d="${arch(10.5,17.5,89.5,80.5)}" fill="none" stroke="${M[1]}" stroke-width="1.2"/>
  <path d="M7 6.6H93V15H7Z" fill="#0b0710"/><path d="M12 7.4H88V14.2H12Z" fill="${mx(K,'#0b0710',0.72)}"/><path d="M12 7.4H88V9H12Z" fill="#fff" opacity=".18"/><path d="M7.4 7.4H12V14.2H7.4L9.6 10.8Z" fill="${mx(K,'#0b0710',0.45)}"/><path d="M92.6 7.4H88V14.2H92.6L90.4 10.8Z" fill="${mx(K,'#0b0710',0.45)}"/>
  <path d="${N(9.5,89,90.5,122,2)}" fill="#0b0710"/><path d="${N(10.5,90,89.5,121,1.6)}" fill="${mx(K,'#0f0a18',0.1)}"/><path d="${N(10.5,90,89.5,121,1.6)}" fill="none" stroke="${M[2]}" stroke-width=".8"/>
  <path d="M18 123.8H82V131.6H18Z" fill="#0b0710"/><path d="M19 124.6H81V130.8H19Z" fill="${K}"/><path d="M19 124.6H81V126.2H19Z" fill="#fff" opacity=".22"/><path d="M13 124.6H19V130.8H13L15 127.7Z" fill="${mx(K,'#0b0710',0.55)}"/><path d="M87 124.6H81V130.8H87L85 127.7Z" fill="${mx(K,'#0b0710',0.55)}"/>
  <circle cx="50" cy="84.5" r="11.2" fill="#0b0710"/><circle cx="50" cy="84.5" r="10" fill="${M[1]}"/><path d="M40 84.5A10 10 0 0 1 60 84.5Z" fill="${M[0]}"/><circle cx="50" cy="84.5" r="7.9" fill="#0b0710"/><circle cx="50" cy="84.5" r="7.1" fill="${K}"/><path d="M42.9 84.5A7.1 7.1 0 0 1 57.1 84.5Z" fill="#fff" opacity=".22"/>
  ${fil}${cap(i-.6,i-.6)}${cap(W-i+.6,i-.6)}${cap(i-.6,H-i+.6)}${cap(W-i+.6,H-i+.6)}
  <g transform="translate(50 139.2)"><path d="M-24 0H-10M10 0H24" stroke="${M[2]}" stroke-width=".8"/><path d="M-26 0L-24 -1.4L-22 0L-24 1.4Z M26 0L24 -1.4L22 0L24 1.4Z" fill="${M[1]}"/><circle r="9.4" fill="#0b0710"/><circle r="8.4" fill="${M[1]}"/><path d="M-8.4 0A8.4 8.4 0 0 1 8.4 0Z" fill="${M[0]}"/><circle r="6.6" fill="#0b0710"/><g transform="scale(1.12)">${cfGem(r)}</g></g></svg>`; };
/* card backs — detailed scenes: patterned border band, layered scene, winged crest on a ribbon, themed corner pieces */
window.CB_DEF={
 classic:{n:'Tega Classic',p:0, m:['#ffe7a0','#c9973a','#7a5416','#2a1a06'], bg:['#2e1c4c','#130a22'], ac:'#ffcf4a', c2:'#7a5ab8'},
 ember:{n:'Ember',p:250, m:['#ffd8b0','#e8702e','#8a2a10','#2a0a04'], bg:['#4a1206','#0e0302'], ac:'#ffa040', c2:'#ff5a1a'},
 frost:{n:'Frost',p:250, m:['#f4fcff','#a6d0e6','#4a6e86','#16222c'], bg:['#16385a','#050f1c'], ac:'#c8f6ff', c2:'#5ad0ff'},
 bloom:{n:'Bloom',p:250, m:['#ffe4f2','#ec74b0','#8a2e62','#2a0a1e'], bg:['#3e1640','#12060f'], ac:'#ffb0dc', c2:'#ff6ab0'},
 harvest:{n:'Harvest',p:250, m:['#ffeab0','#e8ac3e','#8a5214','#2a1806'], bg:['#5a2c0a','#1a0c03'], ac:'#ffc050', c2:'#e0642a'},
 neon:{n:'Neon Grid',p:400, m:['#d8ffff','#2af0ff','#0a6a7a','#041a20'], bg:['#22083e','#05020f'], ac:'#ff4ad8', c2:'#2af0ff'},
 night:{n:'Midnight',p:400, m:['#f4f4ff','#a8aedc','#444a80','#12142a'], bg:['#101840','#02030a'], ac:'#e8eeff', c2:'#7a8aff'},
 gold:{n:'Gold Foil',p:-1, m:['#fff8d0','#f4c84a','#9a6414','#3e2606'], bg:['#6a4410','#221402'], ac:'#fff4c0', c2:'#ff5a6a'}};
window.cbSvg=function(k,u){ const T=CB_DEF[k]||CB_DEF.classic, M=T.m, A=T.ac, A2=T.c2; let sc='', i;
  const R=(x,y,w,h,c,o)=>`<rect x="${x.toFixed?x.toFixed(2):x}" y="${y.toFixed?y.toFixed(2):y}" width="${w}" height="${h}" fill="${c}"${o!=null?` opacity="${(+o).toFixed(2)}"`:''}/>`;
  const rnd=(s=>()=>((s=(s*9301+49297)%233280)/233280))(k.length*977+31);
  const N=(x0,y0,x1,y1,c)=>`M${x0+c} ${y0}H${x1-c}V${y0+c}H${x1}V${y1-c}H${x1-c}V${y1}H${x0+c}V${y1-c}H${x0}V${y0+c}H${x0+c}Z`;
  const rays=(cx,cy,n,c,o,len=90)=>[...Array(n)].map((_,j)=>{ const a=j/n*Math.PI*2, b=a+Math.PI/n*.55; return `<path d="M${cx} ${cy}L${cx+Math.cos(a)*len} ${cy+Math.sin(a)*len}L${cx+Math.cos(b)*len} ${cy+Math.sin(b)*len}Z" fill="${c}" opacity="${o}"/>`; }).join('');
  const mtn=(base,pk,col,seed,cap)=>{ let d=`M0 150V${base}`, x=0, ys=[]; const r2=(s=>()=>((s=(s*9301+49297)%233280)/233280))(seed); while (x<100){ const w=10+r2()*16, h=pk*(0.5+r2()*.5); d+=`L${x+w/2} ${base-h}L${x+w} ${base-r2()*4}`; ys.push([x+w/2,base-h]); x+=w; } d+='L100 150Z'; return `<path d="${d}" fill="${col}"/>`+(cap?ys.map(([px,py])=>`<path d="M${px} ${py}L${px+3} ${py+3.4}L${px+1} ${py+2.6}L${px} ${py+4}L${px-1.2} ${py+2.6}L${px-3} ${py+3.4}Z" fill="${cap}"/>`).join(''):''); };
  // scenes
  if (k==='classic'){ sc+=rays(50,72,24,A,.06); for (let y=-7;y<160;y+=12) for (let x=-6;x<110;x+=12){ const on=((x+6)/12+(y+7)/12)%2; sc+=`<path d="M${x+6} ${y}L${x+12} ${y+6}L${x+6} ${y+12}L${x} ${y+6}Z" fill="${on?'#3e2868':'#24163e'}"/>`; sc+=`<path d="M${x+6} ${y}L${x+12} ${y+6}L${x+6} ${y+12}L${x} ${y+6}Z" fill="none" stroke="${A}" stroke-width=".25" opacity=".25"/>`; if (on) sc+=R(x+5.4,y+5.4,1.2,1.2,A,.55); } }
  if (k==='ember'){ sc+=`<circle cx="50" cy="58" r="40" fill="${A2}" opacity=".12"/>`+mtn(118,52,'#1e0604',3)+`<path d="M38 70L50 50L62 70Z" fill="#2a0804"/><path d="M47 54L50 50L53 54L51 60L49 57Z" fill="${A}"/>`; sc+=`<path d="M0 124H100V132H0Z" fill="#ff6a1a" opacity=".35"/><path d="M0 128H100" stroke="#ffc050" stroke-width=".8" opacity=".7"/>`; for (i=0;i<16;i++){ const x=i*6.6, h=18+rnd()*26; sc+=`<path d="M${x} 150V${150-h*.45}L${x+2} ${150-h*.7}L${x+3.3} ${150-h}L${x+4.6} ${150-h*.6}L${x+6.6} ${150-h*.35}V150Z" fill="${['#8a1a06','#d8400e','#ff8a2a','#ffc050'][i%4]}" opacity=".9"/>`; } for (i=0;i<60;i++) sc+=R(rnd()*100,rnd()*130,i%5?.9:1.6,i%5?.9:1.6,i%3?'#ffb040':'#fff0b0',.3+rnd()*.6); }
  if (k==='frost'){ for (i=0;i<4;i++) sc+=`<path d="M-5 ${30+i*7}Q30 ${18+i*9} 55 ${32+i*6}T105 ${24+i*8}" stroke="${['#5affc8','#5ad0ff','#a87aff','#5affc8'][i]}" stroke-width="${4-i*.6}" fill="none" opacity=".22"/>`; sc+=mtn(112,40,'#24486a',7,'#eaf8ff')+mtn(128,26,'#162c44',11,'#cfeaff')+R(0,136,100,14,'#0c1a2c');
    const flake=(cx,cy,s,o)=>{ let g=''; for (let a=0;a<6;a++) g+=`<g transform="rotate(${a*60} ${cx} ${cy})"><rect x="${cx-.35*s}" y="${cy-5*s}" width="${.7*s}" height="${5*s}" fill="${A}" opacity="${o}"/><rect x="${cx-1.5*s}" y="${cy-3.8*s}" width="${3*s}" height="${.6*s}" fill="${A}" opacity="${o}"/><rect x="${cx-1}" y="${cy-5.8*s}" width="2" height="2" fill="${A}" opacity="${o}" transform="rotate(45 ${cx} ${cy-4.8*s})"/></g>`; return g; };
    for (i=0;i<12;i++) sc+=flake(rnd()*100,rnd()*120,.5+rnd()*.8,.25+rnd()*.35); for (i=0;i<50;i++) sc+=R(rnd()*100,rnd()*150,.8,.8,'#fff',.3+rnd()*.5); }
  if (k==='bloom'){ sc+=`<circle cx="72" cy="30" r="16" fill="#ffe0f0" opacity=".25"/><circle cx="72" cy="30" r="11" fill="#ffe8f4" opacity=".35"/>`;
    const br=(x0,y0,dx,dy,w)=>`<path d="M${x0} ${y0}Q${x0+dx*.5} ${y0+dy*.2} ${x0+dx} ${y0+dy}" stroke="#2a0e1e" stroke-width="${w}" fill="none" stroke-linecap="round"/>`;
    sc+=br(-2,20,46,16,3)+br(20,26,14,14,1.6)+br(102,120,-44,-14,3)+br(78,112,-12,-14,1.6)+br(-2,112,30,-6,2.2);
    const fl=(cx,cy,s,o)=>[0,72,144,216,288].map(a=>`<ellipse cx="${cx}" cy="${cy-2.4*s}" rx="${1.5*s}" ry="${2.4*s}" fill="${a%144?A:'#ffd0ea'}" opacity="${o}" transform="rotate(${a} ${cx} ${cy})"/>`).join('')+`<circle cx="${cx}" cy="${cy}" r="${1*s}" fill="#ffe7a0" opacity="${o}"/>`;
    for (const [x,y,s] of [[12,22,1.3],[24,25,1],[34,30,1.5],[42,34,1],[28,36,.9],[88,116,1.4],[76,110,1.1],[66,108,1.5],[80,100,.9],[8,110,1.1],[20,108,1.2]]) sc+=fl(x,y,s,.9);
    for (i=0;i<18;i++){ const x=rnd()*100,y=rnd()*150; sc+=`<ellipse cx="${x}" cy="${y}" rx="1.4" ry=".8" fill="${A}" opacity="${.3+rnd()*.5}" transform="rotate(${rnd()*180} ${x} ${y})"/>`; } }
  if (k==='harvest'){ sc+=`<circle cx="50" cy="96" r="30" fill="#ffb040" opacity=".28"/><circle cx="50" cy="96" r="20" fill="#ffd070" opacity=".35"/>`+`<path d="M0 112Q25 98 50 110T100 104V150H0Z" fill="#6a3a0e"/><path d="M0 124Q30 112 60 124T100 118V150H0Z" fill="#4a2608"/>`;
    for (i=0;i<22;i++){ const x=i*4.8+rnd()*2, h=14+rnd()*10; sc+=`<path d="M${x} 150V${150-h}" stroke="#c88a2a" stroke-width=".6"/><path d="M${x} ${150-h}l-1.2 -1.6l1.2 -1.6l1.2 1.6Z M${x} ${150-h+2.4}l-1.2 -1.6l1.2 -1.6l1.2 1.6Z M${x} ${150-h+4.8}l-1.2 -1.6l1.2 -1.6l1.2 1.6Z" fill="#ffc050"/>`; }
    for (i=0;i<26;i++){ const x=rnd()*100, y=rnd()*100, r=rnd()*360, s=1+rnd()*1.2; sc+=`<path d="M${x} ${y-3*s}Q${x+2.4*s} ${y} ${x} ${y+3*s}Q${x-2.4*s} ${y} ${x} ${y-3*s}Z" fill="${['#e0642a','#ffb84a','#b83a12','#e8ac3e'][i%4]}" opacity="${.5+rnd()*.4}" transform="rotate(${r} ${x} ${y})"/><path d="M${x} ${y-3*s}V${y+3*s}" stroke="#2a1806" stroke-width=".3" opacity=".6" transform="rotate(${r} ${x} ${y})"/>`; } }
  if (k==='neon'){ for (i=0;i<40;i++) sc+=R(rnd()*100,rnd()*60,.8,.8,'#fff',.3+rnd()*.5); sc+=`<circle cx="50" cy="64" r="28" fill="url(#sun${u})"/>`; for (i=0;i<7;i++) sc+=R(18,52+i*4.4,64,1.2+i*.35,T.bg[1]);
    let x=0, city=''; const r3=(s=>()=>((s=(s*9301+49297)%233280)/233280))(77); while (x<100){ const w=5+r3()*8, h=8+r3()*22; city+=R(x,92-h,w,h,'#12062a'); for (let wy=92-h+2; wy<90; wy+=3) for (let wx=x+1; wx<x+w-1; wx+=2.4) if (r3()<.35) city+=R(wx,wy,1,1,r3()<.5?A:A2,.8); x+=w+.6; } sc+=city;
    sc+=R(0,92,100,58,'#0a0420'); for (i=0;i<11;i++) sc+=`<path d="M50 92L${-60+i*22} 150" stroke="${A2}" stroke-width=".55" opacity=".75"/>`; for (i=0;i<8;i++){ const y=92+Math.pow(i/7,1.9)*58; sc+=`<path d="M0 ${y}H100" stroke="${A2}" stroke-width=".55" opacity="${.4+i*.07}"/>`; } }
  if (k==='night'){ for (i=0;i<110;i++) sc+=R(rnd()*100,rnd()*120,i%11?.7:1.5,i%11?.7:1.5,'#fff',.2+rnd()*.7); sc+=`<path d="M12 40L22 34L30 38L40 30" stroke="${A2}" stroke-width=".4" opacity=".6" fill="none"/>`+[[12,40],[22,34],[30,38],[40,30]].map(([x,y])=>R(x-.8,y-.8,1.6,1.6,'#fff')).join('');
    sc+=`<path d="M60 18L84 8" stroke="#fff" stroke-width=".7" opacity=".7"/><circle cx="76" cy="30" r="15" fill="#f4f4ff" opacity=".12"/><circle cx="76" cy="30" r="10" fill="#f4f4ff"/><circle cx="71" cy="26" r="10" fill="${T.bg[0]}"/>`+mtn(124,30,'#0a0e28',21)+mtn(134,18,'#05071a',5); for (i=0;i<8;i++) sc+=R(8+i*11+rnd()*4,138+rnd()*4,1,1,'#ffd36b',.8); }
  if (k==='gold'){ sc+=rays(50,72,32,'#fff4c0',.12); for (let y=0;y<150;y+=10) for (let x=0;x<100;x+=10){ sc+=`<path d="M${x+5} ${y+1}L${x+9} ${y+5}L${x+5} ${y+9}L${x+1} ${y+5}Z" fill="none" stroke="#fff4c0" stroke-width=".45" opacity=".4"/>`; sc+=`<circle cx="${x+5}" cy="${y+5}" r=".7" fill="${(x+y)%20?'#fff4c0':A2}" opacity=".7"/>`; } }
  // border band pattern + corner pieces
  const motif={classic:'◆',ember:'▲',frost:'✕',bloom:'●',harvest:'◆',neon:'▬',night:'✦',gold:'◆'}[k];
  let band=''; for (let t=0;t<1;t+=1/22){ const x=7.4+t*85.2; band+=`<rect x="${x}" y="6.6" width="1.4" height="1.4" fill="${M[1]}" transform="rotate(45 ${x+.7} 7.3)"/><rect x="${x}" y="142" width="1.4" height="1.4" fill="${M[1]}" transform="rotate(45 ${x+.7} 142.7)"/>`; } for (let t=0;t<1;t+=1/32){ const y=9+t*132; band+=`<rect x="6.6" y="${y}" width="1.4" height="1.4" fill="${M[1]}" transform="rotate(45 7.3 ${y+.7})"/><rect x="92" y="${y}" width="1.4" height="1.4" fill="${M[1]}" transform="rotate(45 92.7 ${y+.7})"/>`; }
  const corner=(x,y,a,b)=>`<g transform="translate(${x} ${y}) scale(${a} ${b})"><path d="M0 0H14V2H2V14H0Z" fill="${M[0]}"/><path d="M3.5 3.5H9V5H5V9H3.5Z" fill="${M[1]}"/><path d="M7 7L10 7L10 10L7 10Z" fill="${A}" transform="rotate(45 8.5 8.5)"/><circle cx="8.5" cy="8.5" r=".8" fill="#fff"/></g>`;
  const crest=`<g transform="translate(50 66) scale(.84)">
    ${rays(0,0,16,A,.18,34)}
    <g fill="${M[1]}" stroke="#0b0710" stroke-width=".8">${[0,1,2,3].map(j=>`<path d="M-15 ${-10+j*5}L${-34+j*3} ${-14+j*7}L${-31+j*3} ${-9+j*7}L-15 ${-5+j*5}Z"/><path d="M15 ${-10+j*5}L${34-j*3} ${-14+j*7}L${31-j*3} ${-9+j*7}L15 ${-5+j*5}Z"/>`).join('')}</g>
    <g fill="${A2}" opacity=".9">${[0,1,2,3].map(j=>`<path d="M-16 ${-9+j*5}L${-29+j*3} ${-12+j*7}L${-27+j*3} ${-10+j*7}L-16 ${-7+j*5}Z"/><path d="M16 ${-9+j*5}L${29-j*3} ${-12+j*7}L${27-j*3} ${-10+j*7}L16 ${-7+j*5}Z"/>`).join('')}</g>
    <path d="M0 -24L20.8 -12V12L0 24L-20.8 12V-12Z" fill="#0b0710"/><path d="M0 -21.6L18.7 -10.8V10.8L0 21.6L-18.7 10.8V-10.8Z" fill="url(#cm${u})"/><path d="M0 -21.6L18.7 -10.8L0 0Z" fill="#fff" opacity=".2"/><path d="M0 -17.6L15.2 -8.8V8.8L0 17.6L-15.2 8.8V-8.8Z" fill="#0b0710"/><path d="M0 -16.2L14 -8.1V8.1L0 16.2L-14 8.1V-8.1Z" fill="${T.bg[0]}"/><path d="M0 -16.2L14 -8.1V8.1L0 16.2L-14 8.1V-8.1Z" fill="url(#cg${u})"/>
    <path d="M-7.6 -9H7.6V-5.2H2V10H-2V-5.2H-7.6Z" fill="#0b0710" transform="translate(.9 .9)"/><path d="M-7.6 -9H7.6V-5.2H2V10H-2V-5.2H-7.6Z" fill="${A}"/><path d="M-7.6 -9H7.6V-7.6H-7.6Z" fill="#fff" opacity=".6"/>
    <path d="M0 -26.5L2.6 -23.9L0 -21.3L-2.6 -23.9Z" fill="${A2}" stroke="#0b0710" stroke-width=".6"/><path d="M0 21.3L2.6 23.9L0 26.5L-2.6 23.9Z" fill="${A2}" stroke="#0b0710" stroke-width=".6"/></g>`;
  const ribbon=`<g transform="translate(50 98)"><path d="M-30 -1L-24 -5.4V5.4ZM30 -1L24 -5.4V5.4Z" fill="${M[2]}"/><path d="M-36 -3H-24V5L-28 3.4L-32 5L-36 3.4Z" fill="${M[2]}" stroke="#0b0710" stroke-width=".6"/><path d="M36 -3H24V5L28 3.4L32 5L36 3.4Z" fill="${M[2]}" stroke="#0b0710" stroke-width=".6"/><path d="M-25 -5.4H25V5.4H-25Z" fill="#0b0710"/><path d="M-24 -4.4H24V4.4H-24Z" fill="${M[1]}"/><path d="M-24 -4.4H24V-2.6H-24Z" fill="${M[0]}"/>
    <text x="0" y="3.1" text-anchor="middle" font-family="'Press Start 2P',monospace" font-size="6.2" fill="#0b0710">TEGA</text></g>`;
  return `<svg xmlns="http://www.w3.org/2000/svg" class="cb" viewBox="0 0 100 150" aria-hidden="true"><defs><linearGradient id="cm${u}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${M[0]}"/><stop offset=".3" stop-color="${M[1]}"/><stop offset=".7" stop-color="${M[2]}"/><stop offset="1" stop-color="${M[1]}"/></linearGradient>
    <radialGradient id="cg${u}" cx=".5" cy=".35" r=".7"><stop offset="0" stop-color="${A2}" stop-opacity=".45"/><stop offset="1" stop-color="${A2}" stop-opacity="0"/></radialGradient>
    <linearGradient id="bg${u}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${T.bg[0]}"/><stop offset="1" stop-color="${T.bg[1]}"/></linearGradient><radialGradient id="sun${u}" cx=".5" cy=".25" r=".75"><stop offset="0" stop-color="#ffe94a"/><stop offset=".55" stop-color="#ff4ad8"/><stop offset="1" stop-color="#6a1a9a"/></radialGradient>
    <radialGradient id="vg${u}" cx=".5" cy=".5" r=".72"><stop offset=".55" stop-color="#000" stop-opacity="0"/><stop offset="1" stop-color="#000" stop-opacity=".65"/></radialGradient>
    <clipPath id="cl${u}"><rect x="9.6" y="9.6" width="80.8" height="130.8"/></clipPath></defs>
    <rect width="100" height="150" fill="#0b0710"/>
    <path d="M1 1H99L94.8 5.2H5.2Z" fill="${M[0]}"/><path d="M1 1L5.2 5.2V144.8L1 149Z" fill="${M[1]}"/><path d="M99 1V149L94.8 144.8V5.2Z" fill="${M[2]}"/><path d="M1 149L5.2 144.8H94.8L99 149Z" fill="${M[3]}"/>
    <rect x="5.2" y="5.2" width="89.6" height="139.6" fill="#0b0710"/><rect x="6" y="6" width="88" height="138" fill="${M[3]}"/>${band}<rect x="9" y="9" width="82" height="132" fill="#0b0710"/>
    <g clip-path="url(#cl${u})"><rect width="100" height="150" fill="url(#bg${u})"/>${sc}<rect width="100" height="150" fill="url(#vg${u})"/></g>
    <rect x="9.6" y="9.6" width="80.8" height="130.8" fill="none" stroke="${M[1]}" stroke-width=".5" opacity=".6"/>
    ${corner(9.6,9.6,1,1)}${corner(90.4,9.6,-1,1)}${corner(9.6,140.4,1,-1)}${corner(90.4,140.4,-1,-1)}
    ${crest}${ribbon}</svg>`; };
const mx=(a,b,t)=>{ const p=h=>[1,3,5].map(i=>parseInt(h.slice(i,i+2),16)), A=p(a), B=p(b); return '#'+A.map((v,i)=>Math.round(v*t+B[i]*(1-t)).toString(16).padStart(2,'0')).join(''); };
/* each frame / back is drawn once into an image (its own document, so ids never clash and nothing redraws per card) */
const _cfI={}, _cbI={};
function cfImg(r,st){ const k=(r||'C')+(st||'X'); return _cfI[k] ||= 'data:image/svg+xml,'+encodeURIComponent(cfSvg(r||'C',st||'X','f')); }
function cbImg(k){ k=CB_DEF[k]?k:'classic'; return _cbI[k] ||= 'data:image/svg+xml,'+encodeURIComponent(cbSvg(k,'b')); }
/* a card that lands face down in your back, then flips (chests, Sunday picks) */
function cbFlip(front, d){ return `<span class="cbf" style="--d:${(d||0)+.35}s"><span class="cbf-b">${cardBackImg()}</span><span class="cbf-f">${front}</span></span>`; }
function cardBackImg(cls, k){ k=k||lookBack(); return `<img class="cbk-i ${cls||''} cbk-${k}" src="${cbImg(k)}" alt="">`; }
/* every .btc card wears the v2 frame: class banner, art window, stat medallion, text box, class plate, rarity gem */
function cfDress(h, r, st, keepPlate){ const s=st&&CF_NAME[st]&&st!=='X'?st:'X', lo=s==='X'?'':s.toLowerCase(), sk=lookSkin();
  return h.replace(/^<span class="btc /,`<span class="btc v2 ${sk?'sk-'+sk:''} `).replace(/\bpxc-card2_[A-Z]\b/,'')
    .replace('>',`><img class="cf" src="${cfImg(r,s)}" alt="">${lo?pxImg('st_'+lo,'btc-md')+pxImg('st_'+lo,'btc-wm'):''}`)
    .replace(/(<span class="btc-s">)(.*?)(<\/span>)/,(m,a,b,c)=>a+(keepPlate||s==='X'?b:CF_NAME[s])+c); }

/* ===== LOOKS — sized to the economy (CLAUDE.md "Economy & timeline"): a season earns ≈1,000 / 1,900 / 3,000 gold (light / typical / strong).
   Each season the shop has 2 new looks: that season's back (250, back next year) + one vault piece (300–500) that rotates yearly.
   Everything costs ≤ 40% of a typical season, so real rewards stay the main thing gold buys. Opens at LV 8, as the level road promised. ===== */
const LOOK_LV=8;
const LOOKS=[{k:'classic',t:'back',p:0},
  {k:'frost',t:'back',p:250,sq:1},{k:'bloom',t:'back',p:250,sq:2},{k:'ember',t:'back',p:250,sq:3},{k:'harvest',t:'back',p:250,sq:4},
  {k:'night',t:'back',p:400,vq:1},{k:'noir',t:'skin',p:300,vq:2,n:'Noir',d:'Black-and-white art, red ink'},{k:'neon',t:'back',p:400,vq:3},{k:'gilded',t:'skin',p:500,vq:4,n:'Gilded',d:'Every card’s art in gold leaf'},
  {k:'gold',t:'back',p:-1,earn:11}];
const LK_=()=>(R_().looks ||= {own:[], back:'classic', skin:''});
const lookN=L=>L.n||CB_DEF[L.k]?.n||L.k;
const lookQn=()=>+THIS_Q.split('-Q')[1];
const lookOnSale=L=>L.p>0&&(L.sq===lookQn()||L.vq===lookQn());
function lookWhen(L){ const q=L.sq||L.vq; return q?SEASON_T[q].name:''; }
/* Gold Foil: tier 11 in a season played fully under the b407 rules (tier 11 = 11 villains beaten + their reviews) */
function lookGoldQ(){ const ef=R_().econFrom; if (!ef) return null; const q0=quarterOf(weekMonday(ef)); try { return seasonsSeen().find(q=>q>q0&&seasonTrack(q).tier>=11)||null; } catch(e){ return null; } }
function lookOwn(k){ const L=LOOKS.find(x=>x.k===k); if (!L) return false; if (L.p===0) return true; if (L.earn) return !!lookGoldQ(); return (LK_().own||[]).includes(k); }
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
let shopTab='p';
function shopTabs(){ return `<div class="sh3-tabs" role="tablist">${[['p','POWER-UPS'],['l','LOOKS'],['r','REWARDS']].map(([k,l])=>`<button role="tab" aria-selected="${shopTab===k}" class="${shopTab===k?'on':''}" onclick="shopTab='${k}';gSheetRefresh()">${l}</button>`).join('')}</div>`; }
function shopLooks(){ const g=goldNow(), lv=levelFor(computeXP()), K=LK_(), on=lookOpen(), qn=lookQn(), sea=SEASON_T[qn];
  if (!on) return `<div class="sh3-lock">${cardBackImg('sh3-lb','classic')}<div><b>LOOKS OPEN AT LV ${LOOK_LV}</b><small>${(xpForLevel(LOOK_LV)-computeXP()).toLocaleString()} XP to go · card backs and card art, a new pair every season</small></div></div>`;
  const tile=L=>{ const own=lookOwn(L.k), wear=L.t==='back'?lookBack()===L.k:lookSkin()===L.k, sale=lookOnSale(L);
    const btn=wear?`<span class="sh3-p on">ON</span>`:own?`<button class="sh3-p own" onclick="lookWear('${L.k}')">USE</button>`:L.earn?`<span class="sh3-p lock">TIER ${L.earn}</span>`:sale?`<button class="sh3-p ${g>=L.p?'buy':''}" onclick="lookBuy('${L.k}')">${L.p} 💰</button>`:`<span class="sh3-p lock">IN ${['','JAN','APR','JUL','OCT'][L.sq||L.vq]}</span>`;
    const art=L.t==='back'?cardBackImg('sh3-ci',L.k):`<span class="sh3-sk sk-${L.k}">${cardBackImg('sh3-ci','classic')}</span>`;
    return `<div class="sh3-it ${own?'own':sale||L.earn?'':'later'} ${wear?'wear':''}"><div class="sh3-art">${L.t==='skin'?skinPreview(L.k):art}</div><b>${esc(lookN(L))}</b><small>${L.t==='skin'?'CARD ART':'CARD BACK'}</small>${btn}</div>`; };
  const now=LOOKS.filter(L=>lookOnSale(L)&&!lookOwn(L.k)), mine=LOOKS.filter(L=>lookOwn(L.k)), earn=LOOKS.filter(L=>L.earn&&!lookOwn(L.k)), later=LOOKS.filter(L=>!L.earn&&!lookOwn(L.k)&&!lookOnSale(L));
  const nx=SEASON_T[qn%4+1], nxL=LOOKS.filter(L=>(L.sq===qn%4+1||L.vq===qn%4+1)&&!lookOwn(L.k));
  return `${now.length?`<div class="sh3-h"><b>NEW THIS SEASON</b><small>${sea.ic} ${esc(sea.name)} · leaves ${nice(qBounds(THIS_Q)[1])}</small></div><div class="sh3-g two">${now.map(tile).join('')}</div>`:''}
    <div class="sh3-h"><b>YOURS</b><small>${mine.length} of ${LOOKS.length} · tap to use</small></div><div class="sh3-g">${mine.map(tile).join('')}</div>
    ${earn.length?`<div class="sh3-h"><b>EARN IT</b><small>reach tier 11 in one season</small></div><div class="sh3-g">${earn.map(tile).join('')}</div>`:''}
    ${later.length?`<div class="sh3-h"><b>COMING BACK</b><small>${nxL.length?`next: ${esc(nx.name)}, ${nice(addDays(qBounds(THIS_Q)[1],1))}`:'each in its season'}</small></div><div class="sh3-g">${later.map(tile).join('')}</div>`:''}
    <div class="shop-sh">Card backs show when a card flips: chests, Sunday picks, your season finale and locked cards in your collection. Card art changes the picture on every card you play.</div>`; }
/* the same card three ways: a plain one with real art (your most-played kind), in this skin */
function skinPreview(k){ let c=null; try { const B=wkBoss(); const A=[...(wkHand(B)||[]),...(B.cards||[])]; const ok=x=>x.st&&!x.armor&&cartOf(x); c=A.find(x=>ok(x)&&(x.ty||'attack')==='attack')||A.find(x=>ok(x)&&x.ty!=='rest')||A.find(ok); } catch(e){} const st=c?.st||'STR', src=c?(PXW['cart_'+cartOf(c)]||{}).src||'':'';
  return `<span class="sh3-cd">${cfDress(`<span class="btc r-R"><img class="btc-a" src="${src}" alt=""><span class="btc-n">${esc(String(c?.l||'Gym session').replace(/^(Top 3|Main): ?/,''))}</span><span class="btc-d kw"><b>${String(c?.ty||'attack').toUpperCase()}</b>today</span><span class="btc-s"></span></span>`,'R',st).replace(/^<span class="btc v2 (sk-\w+ )?/,`<span class="btc v2 sk-${k} `)}</span>`; }
const RW_USD={rw_food:'$20',rw_movie:'$30',rw_off:'no cost',rw_treat:'',rw_event:'$100',rw_big:''};
function shopRewards(){ const g=goldNow(), pace=goldPace(), L=[...SHOP.filter(it=>it.g==='r').map(it=>({ic:it.ic, n:it.n, d:RW_USD[it.id]||'', c:it.cost, on:`shopBuy('${it.id}')`})), ...RC_().map(x=>({ic:'🎁', n:x.n, d:`$${x.usd}`, c:rcCost(x), on:`rcBuy('${x.id}')`, del:x.id}))].sort((a,b)=>a.c-b.c);
  const away=c=>{ if (g>=c) return 'yours now'; const w=Math.ceil((c-g)/pace); return `about ${w} week${w===1?'':'s'} away`; };
  return `<div class="sh3-h"><b>REAL REWARDS</b><small>$1 = ${RC_RATE} gold</small></div><div class="sh3-pace">You earn about <b>${Math.round(pace)}</b> gold a week</div>
    <div class="sh3-rw">${L.map(x=>`<div class="sh3-r ${g>=x.c?'can':''}"><span class="sh3-ri">${x.ic}</span><div><b>${esc(x.n)}</b><small>${[x.d,away(x.c)].filter(Boolean).map(esc).join(' · ')}</small><i class="sh3-bar"><i style="width:${Math.min(100,Math.round(g/x.c*100))}%"></i></i></div><button class="sh3-p ${g>=x.c?'buy':''}" onclick="${x.on}">${x.c.toLocaleString()} 💰</button>${x.del?`<button class="sh3-x" onclick="rcDel('${x.del}')" aria-label="Remove ${esc(x.n)}">✕</button>`:''}</div>`).join('')}</div>
    <div class="sh3-add"><input id="rcN" maxlength="40" placeholder="Something you want" aria-label="Reward name"><span>$</span><input id="rcD" type="number" inputmode="numeric" min="1" max="5000" placeholder="0" aria-label="Price in dollars"><button onclick="rcAdd()">ADD</button></div>
    ${(()=>{ const C=(R_().spent||[]).filter(x=>/^(rw|rc)_/.test(x.item)).slice(-5).reverse(); return C.length?`<div class="sh3-h"><b>CLAIMED</b></div>${C.map(x=>{ const it=SHOP.find(y=>y.id===x.item)||{}; return `<div class="sub" style="font-size:13px;padding:4px 0">${it.ic||'🎁'} ${esc(it.n||x.n||x.item)} · ${nice(x.d)}</div>`; }).join('')}`:''; })()}`; }
