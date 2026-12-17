/* ===================== b421: redesign stage 2 — five places on a wooden tab bar (Camp, Arena, Map, Market, Hall), and Camp as home:
   your hero by the fire, tonight's villain (a FIGHT button after 6pm), deck, chest, Ask and season buttons, and today's plan as cards you
   tap to log. Pixel grid: 1 unit = 2 css px at a 390-wide phone, scaled to the screen. The rest of Today stays under the camp. ===================== */
const PLACE5=[['today','CAMP','ic_tent'],['arena','ARENA','ic_swords'],['map','MAP','ic_map'],['market','MARKET','ic_pouch'],['hall','HALL','ic_trophy']];
function placeOf(v){ if (v==='today'||GOALS.some(([k])=>k===v)) return 'today'; if (v==='arena'||v==='bosses') return 'arena'; if (v==='market') return 'market'; if (v==='hall'||v==='evolve'||v==='trophies'||v==='city') return 'hall'; return 'map'; }
try { for (const [k,v] of Object.entries(window.PXC||{})) if (k.startsWith('cart_') && !PXW[k]) PXW[k]={src:v}; } catch(e){}
const _cartOf0=cartOf;
cartOf=function(c){ const l=String(c&&c.l||''); if (/\b(run|jog)/i.test(l)) return PXW.cart_run?'run':_cartOf0(c); if (/yoga/i.test(l)) return PXW.cart_yoga?'yoga':_cartOf0(c); if (/\bread|\bbook\b/i.test(l)) return PXW.cart_read?'read':_cartOf0(c);
  if (/budget|ledger|no.spend/i.test(l)) return PXW.cart_budget?'budget':_cartOf0(c); if (/\bcall\b|\bmom\b|\bdad\b|family/i.test(l)&&!/cold/i.test(l)) return PXW.cart_call?'call':_cartOf0(c); if (/outreach|cold call|pitch/i.test(l)) return PXW.cart_outreach?'outreach':_cartOf0(c); return _cartOf0(c); };
/* the wooden bar: same five places on every page */
let _wood=null;
function woodBg(){ if (_wood) return _wood; try { const c=document.createElement('canvas'); c.width=195; c.height=44; const g=c.getContext('2d'), sh=(hex,k)=>{ const n=parseInt(hex.slice(1),16), f=v=>Math.max(0,Math.min(255,Math.round(v*k))); return `rgb(${f(n>>16)},${f(n>>8&255)},${f(n&255)})`; };
  for (let y=0;y<44;y++) for (let x=0;x<195;x++){ const pl=y/11|0, k=.5+((x*7+pl*31)%23)/23*.1+((x+pl*13)%47===0?-.15:0)-y/44*.2; g.fillStyle=sh('#7a5230',k); g.fillRect(x,y,1,1); if (y%11===10){ g.fillStyle='#2a180c'; g.fillRect(x,y,1,1); } }
  g.fillStyle='#0b0710'; g.fillRect(0,0,195,1); g.fillStyle='#c9973a'; g.fillRect(0,1,195,1); _wood=c.toDataURL(); } catch(e){ _wood=''; } return _wood; }
function navBar5(){ const on=placeOf(view), P=window.PXC||{};
  return `<div class="nav nav5" data-hl="wood" style="--wood:url(${woodBg()})">${PLACE5.map(([v,l,ic])=>`<button class="${on===v?'on':''}" data-tab="${v}" onclick="if(!navHeld())go('${v}')" aria-label="${l[0]+l.slice(1).toLowerCase()}">${P[ic]?`<img src="${P[ic]}" alt="">`:''}<span>${l}</span></button>`).join('')}</div>`; }

/* ---------- Camp ---------- */
function campTodos(){ const d=S.days[TODAY]||{}, L=[];
  for (const h of S.habits||[]){ const area=habitArea(h), c={l:h.name||h.id, area, kind:'daily'}; const t=c3Type(c); L.push({id:'h:'+h.id, area, l:String(h.name||h.id).slice(0,12), p:RULES.dailyP, suit:t, art:cartOf(c), pair:T3PAIR[t], done:!!(d.habits||{})[h.id]}); }
  (d.top3||[]).forEach((x,i)=>{ if (!(x.text||'').trim()) return; const area=areaOfTrack(x.track), c={l:x.text, area, kind:'main'}, t=c3Type(c); L.push({id:'t:'+i, area, l:String(x.text).slice(0,12), p:RULES.mainP, suit:t, art:cartOf(c), pair:T3PAIR[t], done:!!x.done}); });
  return L; }
function campHtml(){ return `<div class="camp" id="camp" style="height:${337*CAMP.kit.S*Math.min(1.4,innerWidth/390)}px" aria-label="Camp"></div>`; }
const CAMP=(()=>{
  const S = 2, OUT = '#0b0710';
  const F3 = { A:'010101111101101',B:'110101110101110',C:'011100100100011',D:'110101101101110',E:'111100110100111',F:'111100110100100',G:'011100101101011',H:'101101111101101',I:'111010010010111',J:'001001001101010',K:'101101110101101',L:'100100100100111',M:'101111111101101',N:'110101101101101',O:'010101101101010',P:'110101110100100',Q:'010101101110011',R:'110101110101101',S:'011100010001110',T:'111010010010010',U:'101101101101111',V:'101101101101010',W:'101101111111101',X:'101101010101101',Y:'101101010010010',Z:'111001010100111',
    0:'111101101101111',1:'010110010010111',2:'110001010100111',3:'110001010001110',4:'101101111001001',5:'111100110001110',6:'011100110101010',7:'111001010010010',8:'010101010101010',9:'010101011001110',',':'000000000010100','.':'000000000000010','-':'000000111000000','+':'000010111010000','/':'001001010100100',':':'000010000010000','!':'010010010000010',' ':'000000000000000' };
  const F5 = { A:['01110','10001','10001','11111','10001','10001','10001'],B:['11110','10001','11110','10001','10001','10001','11110'],C:['01111','10000','10000','10000','10000','10000','01111'],D:['11110','10001','10001','10001','10001','10001','11110'],E:['11111','10000','11110','10000','10000','10000','11111'],F:['11111','10000','11110','10000','10000','10000','10000'],G:['01111','10000','10000','10011','10001','10001','01111'],H:['10001','10001','11111','10001','10001','10001','10001'],I:['11111','00100','00100','00100','00100','00100','11111'],K:['10001','10010','11100','10010','10001','10001','10001'],L:['10000','10000','10000','10000','10000','10000','11111'],M:['10001','11011','10101','10001','10001','10001','10001'],N:['10001','11001','10101','10011','10001','10001','10001'],O:['01110','10001','10001','10001','10001','10001','01110'],P:['11110','10001','10001','11110','10000','10000','10000'],R:['11110','10001','10001','11110','10010','10001','10001'],S:['01111','10000','01110','00001','00001','00001','11110'],T:['11111','00100','00100','00100','00100','00100','00100'],U:['10001','10001','10001','10001','10001','10001','01110'],W:['10001','10001','10001','10101','10101','11011','10001'],Y:['10001','10001','01010','00100','00100','00100','00100'],
    0:['01110','10011','10101','11001','10001','10001','01110'],1:['00100','01100','00100','00100','00100','00100','01110'],2:['01110','10001','00001','00110','01000','10000','11111'],3:['11110','00001','00110','00001','00001','00001','11110'],4:['10010','10010','10010','11111','00010','00010','00010'],5:['11111','10000','11110','00001','00001','10001','01110'],6:['01110','10000','11110','10001','10001','10001','01110'],7:['11111','00001','00010','00100','01000','01000','01000'],8:['01110','10001','01110','10001','10001','10001','01110'],9:['01110','10001','10001','01111','00001','00001','01110'],
    '/':['00001','00010','00010','00100','01000','01000','10000'],',':['00000','00000','00000','00000','00000','00100','01000'],' ':['00000','00000','00000','00000','00000','00000','00000'] };
  Object.assign(F5, { V:['10001','10001','10001','10001','10001','01010','00100'], X:['10001','10001','01010','00100','01010','10001','10001'], J:['00111','00010','00010','00010','00010','10010','01100'], Q:['01110','10001','10001','10001','10101','10010','01101'], Z:['11111','00001','00010','00100','01000','10000','11111'], ':':['00000','01100','01100','00000','01100','01100','00000'], '.':['00000','00000','00000','00000','00000','01100','01100'], '-':['00000','00000','00000','11111','00000','00000','00000'], '!':['00100','00100','00100','00100','00100','00000','00100'], '+':['00000','00100','00100','11111','00100','00100','00000'], "'":['00100','00100','01000','00000','00000','00000','00000'] });   /* b423: letters the camp font lacked */
  const px = (g, x, y, w, h, c) => { g.fillStyle = c; g.fillRect(x, y, w, h); };
  const t3 = (g, s, x, y, col, sh) => { for (const ch of String(s).toUpperCase()) { const f = F3[ch] || F3[' ']; for (let i = 0; i < 15; i++) if (f[i] === '1') { if (sh) px(g, x + i % 3 + 1, y + (i / 3 | 0) + 1, 1, 1, sh); px(g, x + i % 3, y + (i / 3 | 0), 1, 1, col); } x += 4; } return x; };
  const w3 = s => String(s).length * 4 - 1, w5 = s => String(s).length * 6 - 1;
  const t5 = (g, s, x, y, col, out) => { const draw = (dx, dy, c) => { let xx = x + dx; for (const ch of String(s).toUpperCase()) { const f = F5[ch] || F5[' ']; f.forEach((r, yy) => [...r].forEach((b, xb) => { if (b === '1') px(g, xx + xb, y + dy + yy, 1, 1, c); })); xx += 6; } };
    if (out) { for (const [dx, dy] of [[-1,0],[1,0],[0,-1],[0,1],[1,1],[-1,1],[1,-1],[-1,-1],[1,2],[0,2]]) draw(dx, dy, out); } draw(0, 0, col); };
  const cv = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; c.style.width = w * S + 'px'; c.style.height = h * S + 'px'; return c; };
  const load = src => new Promise(r => { const i = new Image(); i.onload = () => r(i); i.src = src; });
  const shade = (hex, k) => { const n = parseInt(hex.slice(1), 16), f = v => Math.max(0, Math.min(255, Math.round(v * k))); return `rgb(${f(n >> 16)},${f(n >> 8 & 255)},${f(n & 255)})`; };
  const circle = (g, cx, cy, r, col) => { g.fillStyle = col; for (let y = -r; y <= r; y++) for (let x = -r; x <= r; x++) if (x * x + y * y <= r * r + r * .8) g.fillRect(cx + x, cy + y, 1, 1); };
  // pixel button: stepped corners, outline, light top, 3D bottom
  const btn = (g, x, y, w, h, base, depth = 3) => { px(g, x + 1, y, w - 2, h, OUT); px(g, x, y + 1, w, h - 2, OUT);
    px(g, x + 1, y + 1, w - 2, h - 2, shade(base, .55)); px(g, x + 1, y + 1, w - 2, h - 2 - depth, base); px(g, x + 2, y + 1, w - 4, 1, shade(base, 1.35)); px(g, x + 1, y + 2, 1, h - 4 - depth, shade(base, 1.2)); };
  const SUIT = { action:'#ff6a6a', rest:'#b48cff', money:'#4fe08a', make:'#ff9a3d', social:'#ff6ad8', mind:'#6af0ff', work:'#ffd36b' };
  const PAL = { plum:'#4a3466', wood:'#7a5230', gold:'#e8a83a', ice:'#3a7ab0', cream:'#f4ead8', ember:'#ff9a3d' };
  let el;
  const place = (node, x, y, cls) => { node.style.position = 'absolute'; node.style.left = x * S + 'px'; node.style.top = y * S + 'px'; if (cls) node.className = cls; el.appendChild(node); return node; };
  async function card(o, done) { const c = cv(48, 64), g = c.getContext('2d'); const ox = 4, oy = 4, W = 44, H = 60, sc = SUIT[o.suit];
    px(g, ox + 1, oy, W - 2, H, OUT); px(g, ox, oy + 1, W, H - 2, OUT); px(g, ox + 1, oy + 1, W - 2, H - 2, '#a8c4e0'); px(g, ox + 1, oy + H - 3, W - 2, 2, '#5a7090'); px(g, ox + 2, oy + 1, W - 4, 1, '#e8f4ff');
    px(g, ox + 3, oy + 3, W - 6, H - 7, OUT);
    const AS = (PXW['cart_' + o.art] || PXW.cart_main || {}).src; if (AS) { const art = await load(AS), aw = W - 8, ah = 22, t = document.createElement('canvas'); t.width = aw; t.height = ah; const tg = t.getContext('2d'); tg.imageSmoothingQuality = 'high';
    const sw = Math.min(art.width, art.height * aw / ah), sh = sw * ah / aw; tg.drawImage(art, (art.width - sw) / 2, (art.height - sh) / 2, sw, sh, 0, 0, aw, ah); g.drawImage(t, ox + 4, oy + 4); }
    px(g, ox + 4, oy + 26, W - 8, 4, sc); px(g, ox + 4, oy + 26, W - 8, 1, shade(sc, 1.3));
    px(g, ox + 4, oy + 30, W - 8, H - 37, '#f0e2c0');
    const ic = k => BADGES3['I' + k];
    if (o.pair) { g.drawImage(await load(ic('link')), ox + 10, oy + 34); g.drawImage(await load(ic(o.pair)), ox + 22, oy + 34); }
    const nm = o.l.toUpperCase(); t3(g, nm, ox + (W - w3(nm)) / 2 | 0, oy + 47, '#2a1a0e');
    circle(g, ox + 22, oy + 28, 6, OUT); circle(g, ox + 22, oy + 28, 5, '#c9c2dc'); circle(g, ox + 22, oy + 28, 4, shade(sc, .3)); g.drawImage(await load(ic(o.suit)), ox + 17, oy + 23);
    circle(g, 7, 7, 6, OUT); circle(g, 7, 7, 5, '#e8a83a'); circle(g, 7, 7, 4, '#2a1a40'); const n = String(o.p); t3(g, n, 8 - w3(n) / 2 - .5 | 0, 5, '#ffe9a6');
    if (done) { btn(g, ox + W - 13, oy + H - 14, 12, 12, '#3fbf5f', 2); [[3,6],[4,7],[5,8],[6,7],[7,6],[8,5],[9,4]].forEach(([x, y]) => px(g, ox + W - 13 + x - 1, oy + H - 14 + y - 2, 1, 2, '#fff')); }
    return c; }
  function lit(img, fx, fy) { const c = document.createElement('canvas'); c.width = img.width; c.height = img.height; const g = c.getContext('2d'); g.drawImage(img, 0, 0); const d = g.getImageData(0, 0, c.width, c.height), p = d.data, w = c.width;
    const a = (x, y) => x < 0 || y < 0 || x >= w || y >= c.height ? 0 : p[(y * w + x) * 4 + 3];
    for (let y = 0; y < c.height; y++) for (let x = 0; x < w; x++) { const i = (y * w + x) * 4; if (!p[i + 3]) continue; p[i] *= .8; p[i + 1] *= .74; p[i + 2] *= .86;
      if (!a(x + 1, y) || !a(x + 2, y)) { p[i] = Math.min(255, p[i] * 1.6 + 150); p[i + 1] = Math.min(255, p[i + 1] * 1.3 + 80); p[i + 2] = p[i + 2] * .7 + 20; } else if (!a(x + 3, y)) { p[i] = Math.min(255, p[i] + 50); p[i + 1] = Math.min(255, p[i + 1] + 20); } }
    g.putImageData(d, 0, 0);
    const o = document.createElement('canvas'); o.width = w + 2; o.height = c.height + 2; const og = o.getContext('2d'); for (const [dx, dy] of [[0,1],[2,1],[1,0],[1,2]]) og.drawImage(c, dx, dy);
    og.globalCompositeOperation = 'source-in'; og.fillStyle = '#1a0a06'; og.fillRect(0, 0, o.width, o.height); og.globalCompositeOperation = 'source-over'; og.drawImage(c, 1, 1); return o; }
  const frame = async (src, i, n) => { const im = await load(src), w = im.width / n, c = document.createElement('canvas'); c.width = w; c.height = im.height; c.getContext('2d').drawImage(im, w * i, 0, w, im.height, 0, 0, w, im.height); return c; };

  const SEA=[null,['FROST','ic_snow','#3a7ab0'],['BLOOM','ic_bloom','#3f8a4a'],['HEAT','ic_fire','#b8641e'],['HARVEST','ic_harvest','#8a5a1a']];
  let timer=null;
  async function mount(){ const host=document.getElementById('camp'); if (!host) return; clearInterval(timer); host.innerHTML=''; const k=Math.min(1.4,innerWidth/390);
    el=document.createElement('div'); el.className='cz'; el.style.transform=`scale(${k})`; host.style.height=(337*S*k)+'px'; host.appendChild(el); const A=window.PXC||{}, me=el;
    const lv=levelFor(computeXP()), lo=xpForLevel(lv), hi=xpForLevel(Math.min(MAXLVL,lv+1)), xp=computeXP(), pct=lv>=MAXLVL?1:Math.max(0,Math.min(1,(xp-lo)/Math.max(1,hi-lo)));
    const B=(()=>{ try { return wkBoss(); } catch(e){ return {none:1}; } })(), night=new Date().getHours()>=18, gold=(()=>{ try { return goldNow(); } catch(e){ return 0; } })();
    // scene
    const base=cv(195,337), g=base.getContext('2d'); px(g,0,0,195,337,OUT); if (A.bg) g.drawImage(await load(A.bg),-3,-128);
    const vg=g.createLinearGradient(0,0,0,337); vg.addColorStop(0,'#0b0710b0'); vg.addColorStop(.12,'#0b071000'); vg.addColorStop(.62,'#0b071000'); vg.addColorStop(.74,'#0b0710c0'); vg.addColorStop(.8,'#0b0710'); vg.addColorStop(1,'#0b0710'); g.fillStyle=vg; g.fillRect(0,0,195,337);
    if (!el.isConnected) return; place(base,0,0,'z-bg');
    if (A.flames){ const fl=await load(A.flames), nf=Math.max(1,fl.width/64|0), fc=cv(64,64), fg=fc.getContext('2d'); place(fc,65,134,'z-fire'); let fi=0; const tick=()=>{ if (!fc.isConnected){ clearInterval(timer); return; } fg.clearRect(0,0,64,64); fg.drawImage(fl,fi*64,0,64,64,0,0,64,64); fi=(fi+1)%nf; }; tick(); if (!matchMedia('(prefers-reduced-motion: reduce)').matches) timer=setInterval(tick,110); }
    // you, by the fire (your private walker on the phone; a townsperson in the public copy)
    try { const sp=PXW.me_side||PXW.me_walk; if (sp){ const im=await load(sp.src), n=sp.n||1, fw=sp.w||(n>1?im.width/n:(im.width>im.height&&im.width%im.height===0?im.height:im.width)), f=document.createElement('canvas'); f.width=fw; f.height=im.height; f.getContext('2d').drawImage(im,0,0,fw,im.height,0,0,fw,im.height);
      const L=lit(f), sc=Math.max(1,Math.round(120/im.height)), hc=document.createElement('canvas'); hc.width=L.width; hc.height=L.height; hc.getContext('2d').drawImage(L,0,0); hc.className='z-hero'; hc.style.cssText=`position:absolute;left:${(100-L.width*sc/2|0)}px;top:${(372-L.height*sc)|0}px;width:${L.width*sc}px;height:${L.height*sc}px;image-rendering:pixelated`; hc.onclick=()=>charGo('overview'); el.appendChild(hc); } } catch(e){}
    // the Keeper, by the fire: a road to choose or a new chapter waiting
    try { const K=window.PXK||{}, src=K.st_keeper_idle||K.st_keeper; if (src){ const im=await load(src), n=Math.max(1,Math.round(im.width/im.height)), fw=im.width/n, f=document.createElement('canvas'); f.width=fw; f.height=im.height; f.getContext('2d').drawImage(im,0,0,fw,im.height,0,0,fw,im.height);
      const L=lit(f), due=storyDue(), kc=document.createElement('canvas'); kc.width=L.width; kc.height=L.height; kc.getContext('2d').drawImage(L,0,0); kc.className='z-keep'+(due?' due':''); kc.style.cssText=`position:absolute;left:236px;top:${(372-L.height*2.2)|0}px;width:${L.width*2.2}px;height:${L.height*2.2}px;image-rendering:pixelated`;
      kc.setAttribute('role','button'); kc.setAttribute('aria-label',due==='pick'?'The Keeper: choose your road for the year':due==='chapter'?'The Keeper: a new chapter':'The Keeper: your story'); kc.onclick=()=>storyOpen(); el.appendChild(kc);
      if (due){ const b=cv(10,10), q=b.getContext('2d'); btn(q,0,0,10,10,'#e8344c',2); t3(q,'!',4,2,'#fff'); place(b,124,(372-L.height*2.2)/S-8|0,'z-keepb').onclick=()=>storyOpen(); } } } catch(e){}
    // top bar: level, name + XP, gold, quick add, settings
    const top=cv(187,24), t=top.getContext('2d');
    btn(t,22,3,70,18,PAL.plum); const nm=String(ME.name||'Tega').toUpperCase().slice(0,10); t5(t,nm,28,5,'#fff',OUT); px(t,28,14,58,4,OUT); px(t,29,15,56,2,'#1a1028'); px(t,29,15,Math.round(56*pct),2,'#6aa8ff'); px(t,29,15,Math.round(56*pct),1,'#a8d0ff');
    px(t,1,0,22,20,OUT); px(t,0,1,24,18,OUT); for (let y=0;y<6;y++) px(t,2+y,18+y,20-2*y,1,OUT); for (let y=1;y<19;y++) px(t,1,y,22,1,y<4?'#8ac0ff':'#3a7ad8'); for (let y=0;y<5;y++) px(t,3+y,19+y,18-2*y,1,'#2a5ab8'); const ls=String(lv); t5(t,ls,12-(w5(ls)/2|0),7,'#fff',OUT);
    btn(t,100,3,56,18,PAL.plum); if (A.ic_coin) t.drawImage(await load(A.ic_coin),0,0,32,32,102,4,16,16); const gs=gold>=10000?Math.round(gold/1000)+'K':gold.toLocaleString('en-US'); t5(t,gs,120,8,'#ffe08a',OUT);
    btn(t,158,3,12,18,'#3fbf5f',2); px(t,163,7,2,8,'#fff'); px(t,160,10,8,2,'#fff');
    btn(t,171,3,16,18,PAL.plum); ['..#.#..','.#####.','##...##','.#.#.#.','##...##','.#####.','..#.#..'].forEach((r,y)=>[...r].forEach((ch,x)=>{ if (ch==='#') px(t,175+x,7+y,1,1,'#d8d0e8'); }));
    const tp=place(top,4,2,'z-top'); tp.onclick=e=>{ const x=(e.offsetX/S)|0; if (x<96) charGo('overview'); else if (x<156) shopOpen(); else if (x<170) openQuick(); else { stMode='settings'; setTab='app'; go('evolve'); } };
    // side buttons
    const side=async(icon,label,col,x,y,badge,fn,aria)=>{ const c=cv(42,46), b=c.getContext('2d'); btn(b,2,2,38,42,col); { const ii=A[icon]||(window.PXK||{})[icon]; if (ii) b.drawImage(await load(ii),0,0,32,32,5,1,32,32); } t3(b,label,21-(w3(label)/2|0),34,'#fff',OUT);
      if (badge){ const bw=Math.max(9,w3(badge)+5); btn(b,42-bw,0,bw,9,badge==='!'?'#e8344c':'#3a7ad8',2); t3(b,badge,42-bw+3,2,'#fff'); } const p=place(c,x,y,'z-sb'); p.setAttribute('role','button'); p.setAttribute('aria-label',aria||label); p.onclick=fn; return p; };
    const nd=B.none?0:B.P3?(B.cards||[]).length:wkHand(B).length, ch=(()=>{ try { return chestsWaiting().length; } catch(e){ return 0; } })(), sn=+THIS_Q.slice(-1), SS=SEA[sn]||SEA[1], dl=daysBetween(TODAY,qBounds(THIS_Q)[1]);
    const sw=sunWeek(), sun=sw&&!dk3().wk[sw]; await side('ic_deck',sun?'SUNDAY':'DECK',sun?'#c98a3a':PAL.plum,2,28,sun?'!':nd?String(nd):'',()=>sunOpen(),sun?'Sunday: change one card in your deck':`Your deck, ${nd} cards tonight`); await side('ic_talk','ASK',PAL.plum,2,76,'',()=>coachOpen(),'Ask Tega');
    await side('ic_chest','CHEST',PAL.wood,151,28,ch?'!':'',()=>{ if (ch) chestNext(); else toast('Beat villains and level up for chests'); },ch?`${ch} chest${ch===1?'':'s'} waiting`:'No chests waiting'); await side(SS[1],SS[0],SS[2],151,76,dl>=0?dl+'D':'',()=>seasonOpen(),`${SS[0][0]+SS[0].slice(1).toLowerCase()} season, ${dl} days left`);
    // tonight's villain: a small banner by day, FIGHT after 6pm
    if (!B.none){ const sp=BOSS_SPR[B.k]||B.k, still=PXW[sp+'_still']||PXW[sp+'_idle'], bi=still?await load(still.src):null, nm2=String(vilShort(B)).toUpperCase().slice(0,12), nI=Math.min(7,daysBetween(B.m,TODAY)+1);
      const sub=B.dead?'BEATEN':B.turned?'NIGHT DONE':B.P3?`NIGHT ${nI}/7`:`${Math.round(B.hp)} HP`;
      if (night&&!B.dead&&!B.turned){ const fb=cv(102,44), f=fb.getContext('2d'); btn(f,0,0,102,44,'#ffbe3a',5); px(f,2,2,98,2,'#ffe9a0'); px(f,4,4,30,30,OUT); if (bi){ f.imageSmoothingEnabled=false; f.drawImage(bi,bi.width*.06,0,bi.width*.88,bi.height*.88,5,5,28,28); }
        const tmp=document.createElement('canvas'); tmp.width=30; tmp.height=9; t5(tmp.getContext('2d'),'FIGHT',1,1,'#fff',OUT); f.imageSmoothingEnabled=false; f.drawImage(tmp,0,0,30,9,38,6,60,18);
        t3(f,nm2,40,27,'#4a2008'); t3(f,sub,40,33,'#4a2008'); const p=place(fb,46,28,'z-fight'); p.setAttribute('role','button'); p.setAttribute('aria-label',`Fight ${vilShort(B)}`); p.onclick=()=>vsFight(); }
      else { const tn=cv(98,26), n=tn.getContext('2d'); btn(n,0,0,98,26,'#3a1a2a'); px(n,3,3,20,18,OUT); if (bi){ n.imageSmoothingEnabled=false; n.drawImage(bi,bi.width*.05,0,bi.width*.9,bi.height*.9,4,4,18,16); }
        t3(n,B.dead?'BEATEN':B.turned?'COME BACK TOMORROW':'TONIGHT',27,4,'#ffb0c0',OUT); t5(n,nm2.slice(0,10),27,10,'#fff',OUT); px(n,74,4,20,4,OUT); px(n,75,5,18,2,'#3a0e18'); px(n,75,5,Math.round(18*Math.max(0,B.hp/Math.max(1,B.max))),2,'#e8344c');
        const p=place(tn,48,30,'z-tn'); p.setAttribute('role','button'); p.setAttribute('aria-label',`${vilShort(B)}: ${sub}`); p.onclick=()=>vsFight(); } }
    // today's plan as cards
    const L=campTodos(), D=L.filter(x=>x.done), T=L.filter(x=>!x.done), hd=cv(90,12), h=hd.getContext('2d'); t5(h,'TODAY',1,2,'#fff',OUT); const cnt=D.length+'/'+L.length; btn(h,34,1,w3(cnt)+8,11,PAL.gold,2); t3(h,cnt,38,3,'#2a1405'); place(hd,6,260,'z-hd');
    const stack=document.createElement('div'); stack.className='z-stack'; for (let i=0;i<Math.min(3,D.length);i++){ const c=await card(D[i],true); c.style.position='absolute'; c.style.left=i*2*S+'px'; c.style.top=-i*2*S+'px'; stack.appendChild(c); } place(stack,2,274,'z-stack');
    const row=document.createElement('div'); row.className='z-row'; row.setAttribute('data-noswipe','');
    for (const o of T){ const c=await card(o); c.dataset.id=o.id; c.setAttribute('role','button'); c.setAttribute('aria-label',`Log ${o.l}`); c.onclick=()=>campLog(o.id, c); row.appendChild(c); }
    if (!T.length){ const c=cv(140,40), q=c.getContext('2d'); t3(q,L.length?'ALL DONE TODAY':'NOTHING PLANNED YET',2,14,'#e8d8b8',OUT); row.appendChild(c); }
    { const c=cv(30,64), q=c.getContext('2d'); btn(q,4,18,22,26,PAL.plum); px(q,14,24,2,14,'#fff'); px(q,8,30,14,2,'#fff'); c.setAttribute('role','button'); c.setAttribute('aria-label','Add to today'); c.onclick=()=>openQuick(); row.appendChild(c); }
    place(row,50,272,'z-row'); }
  async function log(id, c){ if (c){ c.classList.add('lit'); try { hapHit('light'); } catch(e){} } await new Promise(r=>setTimeout(r,c?320:0));
    if (id.startsWith('h:')) toggleHabit(id.slice(2)); else if (id.startsWith('t:')) toggleTop3(+id.slice(2)); }
  return { mount, log, kit:{S,OUT,px,t3,w3,t5,w5,cv,load,shade,circle,btn,PAL,card,lit} };
})();
function campLog(id, c){ return CAMP.log(id, c); }
function campMount(){ try { CAMP.mount(); } catch(e){ console.warn('camp', e); } }

/* ---------- the other four places (first versions: Map gets its kingdom in stage 4, Market and Hall their scenes in stage 6) ---------- */
function pl5Head(t, sub){ return `<div class="pl-h sec"><h1>${esc(t)}</h1>${sub?`<span>${esc(sub)}</span>`:''}</div>`; }
function vArena(){ const B=(()=>{ try { return wkBoss(); } catch(e){ return {none:1}; } })(), sp=B.none?'':(BOSS_SPR[B.k]||B.k), st=sp&&(PXW[sp+'_still']||PXW[sp+'_idle']);
  const nI=B.none?0:Math.min(7,daysBetween(B.m,TODAY)+1), sub=B.none?'':B.dead?'Beaten — next villain Monday':B.turned?'Tonight is played — come back tomorrow':B.P3?`Night ${nI} of 7 · ${Math.round(B.hp)} HP left`:`${Math.round(B.hp)} HP left`;
  return pl5Head('Arena','Fights this week, this season and this year')+(B.none?'':`<button class="ar-big sec" style="--c:${B.c||'#e8344c'}" onclick="vsFight()" aria-label="Fight ${esc(vilShort(B))}">${st?`<img src="${st.src}" alt="">`:''}<span><small>THIS WEEK</small><b>${esc(String(B.n||'').toUpperCase())}</b><em>${esc(sub)}</em></span><i>${B.dead?'✓':'FIGHT'}</i></button>`)+`<div class="sec">${ladderHtml()}</div>`; }
function vMap(){ const rows=Object.entries(AREA_VIEW).map(([v,k])=>{ const A=areaOn(k)&&areaInfo(k); if (!A) return ''; return `<button class="mp-t" style="--c:${A.c}" onclick="go('${v}')" aria-label="${esc(A.n)}, level ${A.lvl}"><b>${esc(A.n)}</b><span>LV ${A.lvl}${A.rank?` · ${esc(A.rank)}`:''}</span><u style="width:${A.toNext>0?Math.round((1-A.toNext/Math.max(1,(AREA_STEPS[A.lvl]||1)-(AREA_STEPS[A.lvl-1]||0)))*100):100}%"></u></button>`; }).join('');
  return `<div class="pl-h sec"><h1>All areas</h1><span>Tap a flag on the map, or an area here</span></div><div class="mp-g sec">${rows}</div>`; }
function vMarket(){ return `<div class="mk-in sec">${shopBody()}</div>`; }
function vHall(){ return `<button class="btn ghost sm sec" style="width:100%;justify-content:center" onclick="hallOpen()">🏳 Banners of retired cards</button><div class="hl-in sec">${trophiesBody()}</div>`; }
