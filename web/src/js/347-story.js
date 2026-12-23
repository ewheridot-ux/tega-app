/* ===================== b424: redesign stage 5 — the story. The crossroads screen and chapter openings are the approved mocks,
   drawn on the same pixel grid as Camp. ===================== */
const STORYX = (() => {
  const S = 2, OUT = '#0b0710';
  const F3 = { A:'010101111101101',B:'110101110101110',C:'011100100100011',D:'110101101101110',E:'111100110100111',F:'111100110100100',G:'011100101101011',H:'101101111101101',I:'111010010010111',J:'001001001101010',K:'101101110101101',L:'100100100100111',M:'101111111101101',N:'110101101101101',O:'010101101101010',P:'110101110100100',Q:'010101101110011',R:'110101110101101',S:'011100010001110',T:'111010010010010',U:'101101101101111',V:'101101101101010',W:'101101111111101',X:'101101010101101',Y:'101101010010010',Z:'111001010100111',
    0:'111101101101111',1:'010110010010111',2:'110001010100111',3:'110001010001110',4:'101101111001001',5:'111100110001110',6:'011100110101010',7:'111001010010010',8:'010101010101010',9:'010101011001110',',':'000000000010100','.':'000000000000010','-':'000000111000000','+':'000010111010000','/':'001001010100100',':':'000010000010000','!':'010010010000010','%':'101001010100101',' ':'000000000000000' };
  const F5 = { A:['01110','10001','10001','11111','10001','10001','10001'],B:['11110','10001','11110','10001','10001','10001','11110'],C:['01111','10000','10000','10000','10000','10000','01111'],D:['11110','10001','10001','10001','10001','10001','11110'],E:['11111','10000','11110','10000','10000','10000','11111'],F:['11111','10000','11110','10000','10000','10000','10000'],G:['01111','10000','10000','10011','10001','10001','01111'],H:['10001','10001','11111','10001','10001','10001','10001'],I:['11111','00100','00100','00100','00100','00100','11111'],K:['10001','10010','11100','10010','10001','10001','10001'],L:['10000','10000','10000','10000','10000','10000','11111'],M:['10001','11011','10101','10001','10001','10001','10001'],N:['10001','11001','10101','10011','10001','10001','10001'],O:['01110','10001','10001','10001','10001','10001','01110'],P:['11110','10001','10001','11110','10000','10000','10000'],R:['11110','10001','10001','11110','10010','10001','10001'],S:['01111','10000','01110','00001','00001','00001','11110'],T:['11111','00100','00100','00100','00100','00100','00100'],U:['10001','10001','10001','10001','10001','10001','01110'],W:['10001','10001','10001','10101','10101','11011','10001'],Y:['10001','10001','01010','00100','00100','00100','00100'],
    0:['01110','10011','10101','11001','10001','10001','01110'],1:['00100','01100','00100','00100','00100','00100','01110'],2:['01110','10001','00001','00110','01000','10000','11111'],3:['11110','00001','00110','00001','00001','00001','11110'],4:['10010','10010','10010','11111','00010','00010','00010'],5:['11111','10000','11110','00001','00001','10001','01110'],6:['01110','10000','11110','10001','10001','10001','01110'],7:['11111','00001','00010','00100','01000','01000','01000'],8:['01110','10001','01110','10001','10001','10001','01110'],9:['01110','10001','10001','01111','00001','00001','01110'],
    '/':['00001','00010','00010','00100','01000','01000','10000'],'?':['01110','10001','00001','00110','00100','00000','00100'],',':['00000','00000','00000','00000','00000','00100','01000'],' ':['00000','00000','00000','00000','00000','00000','00000'] };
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
  function stLit(img, soft) { const c = document.createElement('canvas'); c.width = img.width; c.height = img.height; const g = c.getContext('2d'); g.drawImage(img, 0, 0); const d = g.getImageData(0, 0, c.width, c.height), p = d.data, w = c.width;
    const a = (x, y) => x < 0 || y < 0 || x >= w || y >= c.height ? 0 : p[(y * w + x) * 4 + 3];
    for (let y = 0; y < c.height; y++) for (let x = 0; x < w; x++) { const i = (y * w + x) * 4; if (!p[i + 3]) continue; p[i] *= .8; p[i + 1] *= .74; p[i + 2] *= .86;
      if (!a(x + 1, y)) { const k = soft ? .45 : 1; p[i] = Math.min(255, p[i] + (p[i] * .6 + 150) * k); p[i + 1] = Math.min(255, p[i + 1] + (p[i + 1] * .3 + 80) * k); } else if (!soft && (!a(x + 2, y) || !a(x + 3, y))) { p[i] = Math.min(255, p[i] + 50); p[i + 1] = Math.min(255, p[i + 1] + 20); } }
    g.putImageData(d, 0, 0);
    const o = document.createElement('canvas'); o.width = w + 2; o.height = c.height + 2; const og = o.getContext('2d'); for (const [dx, dy] of [[0,1],[2,1],[1,0],[1,2]]) og.drawImage(c, dx, dy);
    og.globalCompositeOperation = 'source-in'; og.fillStyle = '#1a0a06'; og.fillRect(0, 0, o.width, o.height); og.globalCompositeOperation = 'source-over'; og.drawImage(c, 1, 1); return o; }
  const frame = async (src, i, n) => { const im = await load(src), w = im.width / n, c = document.createElement('canvas'); c.width = w; c.height = im.height; c.getContext('2d').drawImage(im, w * i, 0, w, im.height, 0, 0, w, im.height); return c; };
  Object.assign(F5, { V:['10001','10001','10001','10001','10001','01010','00100'], ':':['00000','01100','01100','00000','01100','01100','00000'], '.':['00000','00000','00000','00000','00000','01100','01100'], '-':['00000','00000','00000','11111','00000','00000','00000'], "'":['00100','00100','01000','00000','00000','00000','00000'], '!':['00100','00100','00100','00100','00100','00000','00100'], J:['00111','00010','00010','00010','00010','10010','01100'] });
  let A, el; const GOLD = '#e8a83a';
  const place = (node, x, y, cls) => { node.style.position = 'absolute'; node.style.left = x * S + 'px'; node.style.top = y * S + 'px'; if (cls) node.className = cls; el.appendChild(node); return node; };
  const root = () => { document.getElementById('story5')?.remove(); el = document.createElement('div'); el.id = 'story5'; document.body.appendChild(el); };
  const bg = async (src, dy, stops, w = 195) => { const c = cv(195, 405), g = c.getContext('2d'); px(g, 0, 0, 195, 405, OUT); const im = await load(src); g.drawImage(im, (195 - w) / 2 | 0, dy, w, im.height * w / im.width);
    const vg = g.createLinearGradient(0, 0, 0, 405); stops.forEach(([p, col]) => vg.addColorStop(p, col)); g.fillStyle = vg; g.fillRect(0, 0, 195, 405); place(c, 0, 0, 'z-bg'); return c; };
  // gold-framed panel
  const panel = (g, x, y, w, h, base = '#2a1a40') => { btn(g, x, y, w, h, base, 3); px(g, x + 3, y + 3, w - 6, 1, GOLD); px(g, x + 3, y + h - 7, w - 6, 1, '#8a5a1a'); px(g, x + 3, y + 3, 1, h - 9, GOLD); px(g, x + w - 4, y + 3, 1, h - 9, '#8a5a1a'); };
  const text = (x, y, w, s, size = 19, col = '#f4ead8', cls = 'z-txt') => { const d = document.createElement('div'); d.textContent = s; d.style.cssText = `position:absolute;left:${x * S}px;top:${y * S}px;width:${w * S}px;font:${size}px/1.05 'Jersey 15',monospace;color:${col};text-shadow:2px 2px 0 #0b0710;letter-spacing:.3px`; d.className = cls; el.appendChild(d); return d; };
  // dialogue box: portrait, name tag, words
  async function dlg(y, h, name, words, por) { const c = cv(187, h), g = c.getContext('2d'); panel(g, 0, 6, 187, h - 6);
    if (name) { btn(g, 6, 0, w5(name) + 12, 13, GOLD, 2); t5(g, name, 12, 3, '#fff', OUT); }
    if (por) { btn(g, 6, 15, 46, 46, '#14304a', 2); const im = await load(por), face = por === A.keeper_face, cw = face ? im.width : im.width * .62, ch = face ? im.height : im.height * .5; g.imageSmoothingEnabled = false; g.drawImage(im, (im.width - cw) / 2, face ? 0 : im.height * .05, cw, ch, 8, 16, 42, 42); }
    place(c, 4, y, 'z-dlg'); text(por ? 58 : 12, y + 16, por ? 124 : 166, words, 19, '#f4ead8', 'z-say'); return c; }
  const PATHS = [
    { k:'IRON ROAD', area:'BODY', art:'p_iron', ic:'ic_swords', col:'#b8641e', hook:'Otis Bell has a spare room. Cold floors, and he sings.' },
    { k:'ARCHIVE', area:'MIND', art:'p_archive', ic:'ic_scroll', col:'#1f6f96', hook:'The Spire. An owl runs it. He keeps meaning to tidy up.' },
    { k:'VAULT', area:'MONEY', art:'p_vault', ic:'ic_coin', col:'#2a8650', hook:'Constance Pike. Warm, spotless, and itemised.' },
    { k:'GARDEN STAGE', area:'CRAFT', art:'p_garden', ic:'ic_star', col:'#8a3a8a', hook:'Birdie Tibbs. You will never be bored. You will never sleep.' },
    { k:'LIT CITY', area:'WORK', art:'p_city', ic:'ic_banner', col:'#a8343c', hook:'Dulcie Marsh, top floor. She shouts, but she is fair.' } ];
  let SUG = 0;
  // header shared by the pick screens
  function title(y, a, b) { const c = cv(195, 30), g = c.getContext('2d'); t5(g, a, (195 - w5(a)) / 2 | 0, 2, '#ffe08a', OUT); t3(g, b, (195 - w3(b)) / 2 | 0, 16, '#e8d8f8', OUT); place(c, 0, y, 'z-title'); }
  const fit = async (src, w, h) => { const im = await load(src), c = document.createElement('canvas'); c.width = w; c.height = h; const g = c.getContext('2d'); const s = Math.max(w / im.width, h / im.height); g.imageSmoothingEnabled = false; g.drawImage(im, (w - im.width * s) / 2, (h - im.height * s) / 2, im.width * s, im.height * s); return c; };

  // A: one road at a time, swipe
  const sleep = ms => new Promise(r => setTimeout(r, ms));
  let typing = 0;
  async function type(node, s, ms = 26) { const id = ++typing; node.textContent = ''; for (const ch of s) { if (id !== typing) return; node.textContent += ch; await sleep(ch === '.' || ch === ':' ? ms * 6 : ms); } }
  // pixel fireworks / snow on a canvas, drawn at 12 fps so it stays chunky
  function fx(kind, y, h) { const c = cv(195, h), g = c.getContext('2d'); place(c, 0, y, 'z-fx'); c.style.pointerEvents = 'none';
    const cols = ['#ffe08a', '#6af0ff', '#ff6ad8', '#4fe08a', '#ff9a3d'], bursts = [], flakes = Array.from({ length: 46 }, () => [Math.random() * 195, Math.random() * h, .6 + Math.random() * .8]);
    let f = 0; const tick = () => { if (!c.isConnected) return; g.clearRect(0, 0, 195, h); f++;
      if (kind === 'fire') { if (f % 9 === 1) bursts.push({ x: 20 + Math.random() * 155, y: 8 + Math.random() * (h - 40), r: 0, c: cols[Math.random() * 5 | 0], R: 12 + Math.random() * 10 });
        for (const b of bursts) { b.r += 1.4; const a = 1 - b.r / b.R; if (a <= 0) continue; for (let k = 0; k < 14; k++) { const t = k / 14 * 6.283, x = b.x + Math.cos(t) * b.r | 0, yy = b.y + Math.sin(t) * b.r * .9 + b.r * b.r * .012 | 0; g.globalAlpha = a; px(g, x, yy, 1, 1, b.c); if (a > .5) px(g, x - Math.cos(t) * 2 | 0, yy - Math.sin(t) * 2 | 0, 1, 1, '#fff'); } }
        g.globalAlpha = 1; while (bursts.length && bursts[0].r > bursts[0].R) bursts.shift(); }
      else { for (const fl of flakes) { fl[1] += fl[2]; fl[0] += Math.sin((f + fl[1]) / 9) * .3; if (fl[1] > h) { fl[1] = -2; fl[0] = Math.random() * 195; } px(g, fl[0] | 0, fl[1] | 0, 1, 1, fl[2] > 1.1 ? '#ffffff' : '#c8dcf8'); } }
      setTimeout(tick, 83); }; tick(); return c; }
  const SPOTS = [[24, 106], [58, 60], [114, 58], [126, 134], [168, 100]], POLES = [12, 26, 22, 6, 14];
  function flag(k, on) { const P = PATHS[k], fw = Math.max(w5(P.k), 30) + 10 + (k === SUG ? 10 : 0), c = cv(fw + 8, 26 + POLES[k]), f = c.getContext('2d');
    if (on) { px(f, 0, 0, fw + 4, 23, '#ffe08a'); }
    btn(f, 2, 2, fw, 19, on ? shade(P.col, 1.25) : P.col, 2); t5(f, P.k, 7, 5, '#fff', OUT); t3(f, P.area, 7, 14, '#ffe9a6');
    if (k === SUG) { btn(f, fw - 10, 6, 10, 10, '#ffbe3a', 2); px(f, fw - 5, 8, 1, 5, '#2a1405'); px(f, fw - 7, 10, 5, 1, '#2a1405'); }
    px(f, (fw / 2 | 0) + 1, 21, 3, 2, OUT); px(f, (fw / 2 | 0) + 2, 23, 1, POLES[k], OUT);
    c.dataset.x = Math.max(2, Math.min(193 - fw - 4, SPOTS[k][0] - fw / 2 - 2 | 0)); return c; }
  let B = {};
  async function keeper(x, y, k) { const sh = await load(A.keeper_idle || A.keeper), n = Math.max(1, Math.round(sh.width / sh.height)), fw = sh.width / n, fr = [];
    for (let i = 0; i < n; i++) { const c = document.createElement('canvas'); c.width = fw; c.height = sh.height; c.getContext('2d').drawImage(sh, i * fw, 0, fw, sh.height, 0, 0, fw, sh.height); fr.push(stLit(c, true)); }
    const kc = document.createElement('canvas'); kc.width = fw + 2; kc.height = sh.height + 2; const kg = kc.getContext('2d'); kg.drawImage(fr[0], 0, 0);
    kc.style.cssText = `position:absolute;left:${x * S}px;top:${y * S}px;width:${(fw + 2) * k}px;height:${(sh.height + 2) * k}px;image-rendering:pixelated`; kc.className = 'z-keeper'; el.appendChild(kc);
    let f = 0; const tick = () => { if (!kc.isConnected || n < 2) return; f = (f + 1) % n; kg.clearRect(0, 0, kc.width, kc.height); kg.drawImage(fr[f], 0, 0); setTimeout(tick, 150); }; setTimeout(tick, 150); return kc; }
  function goBtn(ready) { const b = cv(187, 30), bq = b.getContext('2d'); btn(bq, 0, 0, 90, 26, '#4a3466', 3); t5(bq, 'LOOK', 33, 8, '#fff', OUT); btn(bq, 96, 0, 91, 26, ready ? '#ffbe3a' : '#4a4058', 3); t5(bq, 'WALK IT', 121, 8, ready ? '#fff' : '#9a90b0', OUT); return b; }
  async function pickB(assets, i = -1, anim, sug = 0) { A = assets; SUG = sug; root(); B = { flags: [], sel: i };
    await bg(A.newyear, 0, [[0, '#0b0710d0'], [.14, '#0b071000'], [.6, '#0b071000'], [.72, '#0b0710c0'], [1, '#0b0710']]);
    if (anim) fx('fire', 22, 90);
    title(30, 'A NEW YEAR', 'TAP A ROAD');
    for (let k = 0; k < 5; k++) { const c = flag(k, k === i); place(c, +c.dataset.x, SPOTS[k][1], 'z-flag' + (anim ? ' z-pop' : '') + (k === i ? ' z-on' : '')); if (anim) c.style.animationDelay = (.5 + k * .14) + 's'; c.onclick = () => selectB(k); c.setAttribute('role', 'button'); c.setAttribute('aria-label', PATHS[k].k + ', ' + PATHS[k].area); B.flags.push(c); }
    B.keeper = await keeper(70, 178, 2);
    const say = i < 0 ? 'Pick where you will lodge this year. You will be doing most of your lamps there.' : `${PATHS[i].k}: ${PATHS[i].hook}${i === SUG ? ' You were there most last year.' : ''}`;
    B.dlg = await dlg(270, 70, 'MOTT', anim ? '' : say, A.keeper_face || A.keeper); B.say = el.querySelector('.z-say');
    B.go = place(goBtn(i >= 0), 4, 344, 'z-go'); B.go.onclick = goClick;
    if (anim) { B.dlg.classList.add('z-up'); B.say.style.opacity = 0; await sleep(1400); B.say.style.opacity = 1; await type(B.say, say); } }
  async function selectB(i) { if (B.look) return; B.sel = i; B.flags.forEach((c, k) => { const n = flag(k, k === i); n.style.cssText = c.style.cssText; n.style.animationDelay = ''; n.className = 'z-flag' + (k === i ? ' z-on z-hit' : ''); n.onclick = () => selectB(k); c.replaceWith(n); B.flags[k] = n; });
    const g = goBtn(true); g.style.cssText = B.go.style.cssText; g.className = 'z-go'; g.onclick = goClick; B.go.replaceWith(g); B.go = g;
    await type(B.say, `${PATHS[i].k}: ${PATHS[i].hook}${i === SUG ? ' You were there most last year.' : ''}`); }
  function goClick(e) { const x = e.offsetX / S; if (B.sel < 0) return; if (x < 93) lookB(B.sel); else if (window.storyWalk) storyWalk(B.sel); }
  async function lookB(i) { const P = PATHS[i], c = cv(181, 200), g = c.getContext('2d'); panel(g, 0, 0, 181, 200, shade(P.col, .45));
    px(g, 7, 7, 167, 126, OUT); g.drawImage(await fit(A[P.art], 165, 124), 8, 8); g.drawImage(await load(A[P.ic]), 0, 0, 32, 32, 8, 137, 22, 22); t5(g, P.k, 34, 139, '#fff', OUT); t3(g, 'YOUR ' + P.area + ' AREA', 34, 150, '#ffe0c0');
    btn(g, 150, 3, 26, 14, '#4a3466', 2); t3(g, 'BACK', 155, 7, '#fff');
    const sh = document.createElement('div'); sh.className = 'z-shade'; el.appendChild(sh); B.look = place(c, 7, 70, 'z-look'); B.shade = sh; B.look.onclick = stCloseLook; sh.onclick = stCloseLook;
    B.lookTxt = text(16, 236, 164, PATHS[i].hook + ' Your ' + PATHS[i].area.toLowerCase() + ' area leads the year.', 18); B.lookTxt.classList.add('z-look-t'); }
  async function stCloseLook() { if (!B.look) return; const L = B.look; B.look = null; L.classList.add('z-out'); B.lookTxt.remove(); await sleep(250); L.remove(); B.shade.remove(); }
  async function walkB() { B.go.classList.add('z-press'); await sleep(260); B.go.classList.remove('z-press');
    el.querySelectorAll('.z-flag,.z-dlg,.z-say,.z-go,.z-title,.z-fx').forEach(n => n.classList.add('z-away'));
    const bgc = el.querySelector('.z-bg'); bgc.style.transformOrigin = '10% 42%'; bgc.classList.add('z-push'); B.keeper.classList.add('z-walk');
    await sleep(1300); const o = document.createElement('div'); o.className = 'z-flash'; el.appendChild(o); await sleep(700); }

  // C: the Keeper asks at the fire, choices as a list
  async function chapA(assets, anim) { A = assets; root();
    await bg(A.chbg || A.frost, 0, [[0, '#0b0710c0'], [.12, '#0b071000'], [.62, '#0b071000'], [.74, '#0b0710c0'], [1, '#0b0710']]);
    if (anim) fx('snow', 20, 280);
    const fg = await load(A.chfoe || A.fog2 || A.fog); const fc = document.createElement('canvas'); fc.width = fg.width; fc.height = fg.height; fc.getContext('2d').drawImage(fg, 0, 0); fc.style.cssText = `position:absolute;left:${108 * S}px;top:${142 * S}px;width:${fg.width * 2.4}px;height:${fg.height * 2.4}px;image-rendering:pixelated`; fc.className = 'z-fog' + (anim ? ' z-drift' : ''); el.appendChild(fc);
    const c = cv(195, 36), g = c.getContext('2d'); const CH = A.ch || {}; t3(g, CH.book || 'BOOK ONE', (195 - w3(CH.book || 'BOOK ONE')) / 2 | 0, 4, '#c8d8f0', OUT); const a = CH.title || 'THE ROTA'; g.save(); g.scale(2, 2); t5(g, a, (97 - w5(a)) / 2 | 0, 7, '#ffe08a', OUT); g.restore(); place(c, 0, 34, 'z-title' + (anim ? ' z-drop' : ''));
    const r = cv(195, 20), q = r.getContext('2d'); btn(q, 40, 0, 115, 18, '#3a7ab0', 3); const t = CH.chapter || 'CHAPTER 1: FROST'; t5(q, t, (195 - w5(t)) / 2 | 0, 4, '#fff', OUT); place(r, 0, 74, 'z-rib' + (anim ? ' z-slide' : ''));
    const say = CH.say || 'Mind the step. It has been like that since spring.';
    const d = await dlg(290, 70, 'MOTT', anim ? '' : say, A.keeper_face || A.keeper); const sy = el.querySelector('.z-say');
    const tp = text(4, 364, 187, 'TAP TO CONTINUE', 15, '#9a8ab8', 'z-tap'); tp.style.textAlign = 'center';
    if (anim) { d.style.opacity = 0; tp.style.opacity = 0; await sleep(2600); d.style.opacity = 1; d.classList.add('z-up'); await sleep(300); await type(sy, say); await sleep(300); tp.style.opacity = 1; tp.classList.add('z-blink'); } }

  // b433: the opening — the Story Bible's first five minutes. One tap a beat, ✕ skips; logging inside it is a real log.
  const clear = () => el.querySelectorAll(':scope > :not(.st-x)').forEach(n => n.remove());
  const tapWait = () => new Promise(r => { const me = el, f = e => { if (e.target.closest('.st-x,.z-choice')) return; me.removeEventListener('click', f); clearInterval(iv); r(); }, iv = setInterval(() => { if (!me.isConnected) { clearInterval(iv); r(); } }, 400); me.addEventListener('click', f); });
  async function say(name, words, y, por) { el.querySelectorAll('.z-dlg,.z-say,.z-tap').forEach(n => n.remove()); const d = await dlg(y, 70, name, '', por === undefined ? A.keeper_face || A.keeper : por); d.classList.add('z-up'); const sy = el.querySelector('.z-say'), ff = e => { if (e.target.closest('.st-x,.z-choice')) return; typing++; sy.textContent = words; }; el.addEventListener('click', ff); await type(sy, words); el.removeEventListener('click', ff); }
  const tapHint = y => { const t = text(4, y, 187, 'TAP TO CONTINUE', 15, '#9a8ab8', 'z-tap z-blink'); t.style.textAlign = 'center'; };
  const MAPY = 100;
  async function mapBg(dim) { const c = cv(195, 405), g = c.getContext('2d'); px(g, 0, 0, 195, 405, OUT); if (A.map) g.drawImage(await load(A.map), -3, MAPY);
    g.fillStyle = `rgba(11,7,16,${dim})`; g.fillRect(0, 0, 195, 405); const vg = g.createLinearGradient(0, 0, 0, 405); vg.addColorStop(0, '#0b0710'); vg.addColorStop(.2, '#0b071000'); vg.addColorStop(.8, '#0b071000'); vg.addColorStop(.92, '#0b0710'); g.fillStyle = vg; g.fillRect(0, 0, 195, 405); place(c, 0, 0, 'z-bg'); }
  function glowAt(x, y, col, cls) { const d = document.createElement('div'); d.className = cls; d.style.cssText = `position:absolute;left:${(x - 26) * S}px;top:${(y - 26) * S}px;width:${52 * S}px;height:${52 * S}px;border-radius:50%;background:radial-gradient(circle,${col}e0 0%,${col}60 35%,${col}00 70%);pointer-events:none`; el.appendChild(d); return d; }
  async function openA(assets, o) { A = assets; root(); el.classList.add('z-open'); o.ready && o.ready(el);
    // 1 · one ember in the dark
    const em = cv(5, 5), eg = em.getContext('2d'); px(eg, 1, 0, 3, 5, '#ff9a3d'); px(eg, 0, 1, 5, 3, '#ff9a3d'); px(eg, 1, 1, 3, 3, '#ffd36b'); px(eg, 2, 2, 1, 1, '#fff4d0'); place(em, 95, 186, 'z-ember');
    const t1 = text(4, 236, 187, 'TAP TO BREATHE ON IT', 17, '#cdbbe6', 'z-tap z-blink'); t1.style.textAlign = 'center';
    await tapWait(); t1.remove(); em.classList.add('z-catch'); try { hapHit('light'); } catch (e) {} await sleep(900);
    // 2 · the stranger at the fire
    clear(); await bg(A.camp, 0, [[0, '#0b0710d0'], [.15, '#0b071000'], [.6, '#0b071000'], [.72, '#0b0710c0'], [1, '#0b0710']]); el.querySelector('.z-bg').classList.add('z-fadein');
    await keeper(70, 178, 2); await sleep(500); await say('???', "You came back. ...No. Sorry. My eyes. You've got her walk.", 270); tapHint(352); await tapWait(); await say('???', "Well, sit down, you're letting the cold in. You'll be the new lamplighter.", 270); tapHint(352); await tapWait();
    // 3 · your first lantern: one real thing becomes your first card
    clear(); await mapBg(.62); await say('???', "Go on, then. One real thing you did today. It doesn't have to be a good one.", 30);
    const opts = o.todos.map(t => ({ id: t.id, l: String(t.l).toUpperCase().slice(0, 22), area: t.area })).concat([{ id: 'else', l: 'SOMETHING ELSE' }, { id: 'none', l: 'NOTHING YET TODAY' }]);
    const pick = await new Promise(r => opts.forEach((op, i) => { const c = cv(187, 18), q = c.getContext('2d'); btn(q, 0, 0, 187, 17, op.id === 'none' ? '#2a1e40' : i === 0 ? '#ffbe3a' : '#4a3466', 3); t5(q, op.l, 8, 4, '#fff', OUT);
      const n = place(c, 4, 405 - 8 - (opts.length - i) * 20, 'z-choice z-pop'); n.style.animationDelay = (i * .08) + 's'; n.setAttribute('role', 'button'); n.setAttribute('aria-label', op.l); n.onclick = e => { e.stopPropagation(); r(op); }; }));
    el.querySelectorAll('.z-choice').forEach(n => { n.classList.add('z-away'); n.style.pointerEvents = 'none'; setTimeout(() => n.remove(), 350); });
    if (pick.area) { try { await o.log(pick.id); } catch (e) {} const D = o.dist(pick.area); glowAt(D.x, MAPY + D.y, '#ffbe3a', 'z-lit'); try { hapHit('kill'); } catch (e) {} await sleep(400);
      await say('???', "There. That lamp's been out eleven years. Don't make a face, it'll go to your head.", 30); }
    else await say('???', pick.id === 'else' ? "Go and write it down, then. I'll be here. I'm always here, ask anyone." : "Then we'll sit. It'll still be a lamp tomorrow.", 30);
    tapHint(352); await tapWait();
    // 4 · the dark answers
    el.querySelectorAll('.z-dlg,.z-say,.z-tap').forEach(n => n.remove()); const V = o.eyes, ey = cv(9, 2), yg = ey.getContext('2d'); px(yg, 0, 0, 3, 2, '#ff3a5a'); px(yg, 6, 0, 3, 2, '#ff3a5a'); place(ey, V.x - 4, MAPY + V.y + 4, 'z-eyes');
    await sleep(900); await say('???', "Ah. Don't wave at it.", 30); tapHint(352); await tapWait();
    return pick.id; }
  /* b448: a scene — people talking, one tap a line, one choice of two. Resolves true when it reaches the end, false if closed early. */
  async function sceneA(assets, sc, ready) { A = assets; root(); const me = el; el.classList.add('z-open'); ready && ready(el); const gone = () => !me.isConnected;
    const stage = async (src, spr, mott) => { el.querySelectorAll(':scope > .z-bg,:scope > .z-keeper,:scope > .z-mentor,:scope > .z-dlg,:scope > .z-say,:scope > .z-tap,:scope > .z-title').forEach(n => n.remove());
      if (src) { const c = cv(195, 405), g = c.getContext('2d'); px(g, 0, 0, 195, 405, OUT); const im = await load(src), k = Math.max(195 / im.width, 300 / im.height); g.imageSmoothingEnabled = false; g.drawImage(im, (195 - im.width * k) / 2, 0, im.width * k, im.height * k);
        const vg = g.createLinearGradient(0, 0, 0, 405); [[0, '#0b0710d0'], [.15, '#0b071020'], [.5, '#0b071020'], [.68, '#0b0710d0'], [1, '#0b0710']].forEach(([p, col]) => vg.addColorStop(p, col)); g.fillStyle = vg; g.fillRect(0, 0, 195, 405); if (gone()) return; place(c, 0, 0, 'z-bg z-fadein'); }
      else { await bg(A.camp, 0, [[0, '#0b0710d0'], [.15, '#0b071000'], [.6, '#0b071000'], [.72, '#0b0710c0'], [1, '#0b0710']]); el.querySelector('.z-bg').classList.add('z-fadein'); }
      if (gone()) return; title(26, sc.t.toUpperCase().replace(/’/g, "'"), 'SCENE ' + sc.n);
      if (spr) { const m = spr, h = m.height * 6; m.style.cssText = `position:absolute;left:${195 - m.width * 3}px;top:${524 - h}px;width:${m.width * 6}px;height:${h}px;image-rendering:pixelated`; el.appendChild(m); } else if (mott) await keeper(70, 178, 2); };
    await stage(A.scbg, sc.sprite, sc.who === 'M'); if (gone()) return false;
    const line = async ([w, t]) => { if (gone()) return; const n = w === 'N'; await say(n ? '' : sc.name(w), sc.sub(t), 270, n ? null : w === 'M' ? undefined : sc.por(w)); if (gone()) return; el.querySelector('.z-say')?.classList.toggle('z-narr', n); tapHint(352); await tapWait(); };
    for (const L of sc.l) { if (gone()) return false; if (L.camp) { await stage(null, null, true); continue; } if (!L.c) { await line(L); continue; }
      el.querySelectorAll('.z-tap').forEach(n => n.remove()); const k = await new Promise(r => { const box = document.createElement('div'); box.className = 'z-choice z-ask'; box.innerHTML = L.c.map((c, i) => `<button type="button" data-i="${i}"></button>`).join(''); [...box.children].forEach((b, i) => { b.textContent = L.c[i][0]; b.onclick = e => { e.stopPropagation(); box.remove(); r(i); }; }); el.appendChild(box); const iv = setInterval(() => { if (gone()) { clearInterval(iv); r(-1); } }, 400); });
      if (k < 0) return false; for (const x of L.c[k][1]) { if (gone()) return false; await line(x); } }
    return !gone(); }
  // 6 · the gate at the edge of the map
  async function doorA(assets) { A = assets; root(); el.classList.add('z-open'); const c = cv(195, 405), g = c.getContext('2d'); px(g, 0, 0, 195, 405, OUT);
    if (A.map) { g.globalAlpha = .55; g.drawImage(await load(A.map), -3, 150); g.globalAlpha = 1; }
    const pg = g.createLinearGradient(0, 0, 0, 190); pg.addColorStop(0, '#e8e2f0'); pg.addColorStop(.55, '#a89cbc'); pg.addColorStop(1, '#0b071000'); g.fillStyle = pg; g.fillRect(0, 0, 195, 190);
    px(g, 86, 46, 22, 36, '#8a7fa0'); px(g, 88, 44, 18, 2, '#8a7fa0'); px(g, 90, 42, 14, 2, '#8a7fa0'); px(g, 88, 48, 18, 34, '#fffdf8'); px(g, 90, 46, 14, 2, '#fffdf8'); px(g, 100, 64, 2, 2, '#8a7fa0');
    place(c, 0, 0, 'z-bg z-fadein'); await sleep(700); await say('???', "That's just the north gate. It sticks. Nobody uses it. Is that soup burning?", 270); tapHint(352); await tapWait(); }
  // chapter opening B: a storybook page
  return { pickB, chapA, selectB, walkB, lookB, stCloseLook, openA, doorA, sceneA, paths: PATHS, get el() { return el; } };
})();

/* ---------- b424: the story of your year — the New Year crossroads, chapters each season, the Keeper ---------- */
const ROADS=[{id:'iron', relic:'belt', d:'Iron Quarter', areas:['BODY']},{id:'archive', relic:'quill', d:'Spire', areas:['MIND']},{id:'vault', relic:'purse', d:'Gilt Ward', areas:['MONEY']},
  {id:'garden', relic:'spot', d:'Gardens', areas:['CONTENT','DATUM']},{id:'city', relic:'banner', d:'High City', areas:['MODEL','SOCIAL']}];
function story(){ const R=R_(); return (R.story ||= {road:{}, seen:{}}); }
function storyYear(){ const y=+TODAY.slice(0,4); return TODAY.slice(5)>='12-15'?y+1:y; }
function storyRoad(y){ return (story().road||{})[y||+TODAY.slice(0,4)]||null; }
function roadSuggest(){ const n={}, r90=addDays(TODAY,-90); for (const e of actionsIn(addDays(TODAY,-365),TODAY)) n[e.area]=(n[e.area]||0)+(e.d>=r90?2:1);   /* b428: the whole year counts, the last 90 days twice */ let best=0, bi=0; ROADS.forEach((r,i)=>{ const v=r.areas.reduce((a,k)=>a+(n[k]||0),0); if (v>best){ best=v; bi=i; } }); return bi; }
function storyAssets(){ const K=window.PXK||{}, C=window.PXC||{}; return {...C, camp:C.bg, newyear:K.st_newyear, keeper:K.st_keeper, keeper_face:K.st_keeper_face, keeper_idle:K.st_keeper_idle, fog:K.st_fog2, fog2:K.st_fog2,
  p_iron:K.st_p_iron, p_archive:K.st_p_archive, p_vault:K.st_p_vault, p_garden:K.st_p_garden, p_city:K.st_p_city}; }
const BOOKS=[['BOOK ONE','THE ROTA'],['BOOK TWO','OVER THE WALL'],['BOOK THREE','NELL']];
const CHAP={1:['FROST','st_frost','It has snowed on the {d}. Everybody blames somebody else for not sweeping it.'],2:['BLOOM','st_bloom','Spring in the {d}. People have started leaving their front doors open. Mostly to see who else has.'],
  3:['HEAT','st_heat','Nobody in the {d} is doing anything before six in the evening, and they would like you to stop as well.'],4:['HARVEST','st_harvest','The {d} is putting things away for winter. Long Night is at the end of it.']};
function chapterOf(q){ q=q||THIS_Q; const y=+q.slice(0,4), n=+q.slice(-1), first=Math.min(...Object.keys(story().road||{}).map(Number).concat([y])), b=BOOKS[Math.min(BOOKS.length-1,Math.max(0,y-first))], C=CHAP[n], r=ROADS.find(x=>x.id===storyRoad(y))||ROADS[0];
  const rc=PATH_CH[storyRoad(y)]; return {book:b[0], title:b[1], chapter:`CHAPTER ${n}: ${C[0]}`, say:rc?rc[n-1][0]:C[2].replace('{d}',r.d), bg:C[1]}; }
async function storyPick(){ if (!(window.PXK||{}).st_newyear) return toast('The story art is still loading'); const y=storyYear(); await STORYX.pickB(storyAssets(), -1, true, roadSuggest()); const el=STORYX.el; if (el){ el.dataset.year=y; addX(el); } }
function addX(el){ const x=document.createElement('button'); x.className='st-x'; x.textContent='✕'; x.setAttribute('aria-label','Close'); x.onclick=e=>{ e.stopPropagation(); el.remove(); storyOpenPick=null; }; el.appendChild(x); }
async function storyWalk(k){ const el=STORYX.el, y=+(el&&el.dataset.year)||storyYear(), r=ROADS[k]; if (!r) return; story().road[y]=r.id; _mVer++; commit({skipXp:true}); await STORYX.walkB();
  try { hapHit('kill'); } catch(e){} toast(`You’re lodging on the ${STORYX.paths[k].k} road for ${y}. Its relic is yours that year.`); if (storyOpenPick){ const p=storyOpenPick; storyOpenPick=null; await storyDoor(p); if (y!==+TODAY.slice(0,4)) return; } if (y===+TODAY.slice(0,4)) await storyChapter(THIS_Q); else { document.getElementById('story5')?.remove(); render(); } }
async function storyChapter(q){ q=q||THIS_Q; const C=chapterOf(q), K=window.PXK||{}, A=storyAssets(); let foe=K.st_fog2;
  try { const sp=PXW[sbKey(q)+'_still']||PXW[sbKey(q)+'_idle']; if (sp&&+q.slice(-1)!==1) foe=sp.src; } catch(e){}
  await STORYX.chapA({...A, chbg:K[C.bg]||K.st_frost, chfoe:foe, ch:C}, true); story().seen['ch:'+q]=TODAY; _mVer++; commit({skipXp:true});
  const el=STORYX.el; if (el){ el.onclick=()=>{ el.remove(); render(); }; addX(el); } }
/* Camp: the Keeper by the fire — a "!" when a road or a new chapter is waiting */
function storyDue(){ const y=storyYear(); if (!storyRoad(y)&&(TODAY.slice(5)>='12-15'||TODAY.slice(5)<='01-31')) return 'pick'; if (storyRoad()&&!story().seen['ch:'+THIS_Q]) return 'chapter'; try { if (epDue()>=0) return 'scene'; } catch(e){} return ''; }
function storyOpen(){ const d=storyDue(); if (d==='pick') return storyPick(); if (d==='chapter') return storyChapter(THIS_Q); if (d==='scene') return epPlay(epDue()); return notebookOpen(); }   /* b448: the next scene, or your notebook */
/* b433: the opening (Story Bible: the first five minutes) — plays once, the first time Camp opens after this build (or on a fresh install);
   ember → the stranger → your first lantern (a real log) → the dark answers → this year's crossroads → the door. Rewatch from the Hall. */
function storyOpenDue(){ return !story().seen.open; }
async function storyDoor(pick){ await STORYX.doorA({...storyAssets(), map:(window.PXC||{}).map_k1||(window.PXK||{}).map_k1}); document.getElementById('story5')?.remove(); render(); if (pick==='else') openQuick(); }
async function storyOpening(replay){ const K=window.PXK||{}, C=window.PXC||{}; if (!K.st_keeper||!C.bg||!K.st_newyear){ if (replay) toast('The story art is still loading'); return; }
  if (!replay){ story().seen.open=story().seen.open2=TODAY; _mVer++; commit({skipXp:true}); }
  const todos=(()=>{ try { return campTodos().filter(t=>!t.done).slice(0,3); } catch(e){ return []; } })(), B=(()=>{ try { return wkBoss(); } catch(e){ return null; } })();
  const pick=await STORYX.openA({...storyAssets(), map:C.map_k1||K.map_k1}, {todos, eyes:distOf(B&&!B.none?B.area:'MONEY'), dist:distOf, log:id=>CAMP.log(id), ready:el=>addX(el)});
  if (!storyRoad(storyYear())){ storyOpenPick=pick||'none'; await storyPick(); } else await storyDoor(pick); }
let storyOpenPick=null;   /* the crossroads walked inside the opening goes on to the door */
/* b435: the mentors (Story Bible) — each lives in their district's scene and teaches its pair. Pairs already work for everyone
   (damage × (1 + pairs)); meeting a mentor names the pair and tells its story, it never locks or unlocks anything. */
const MENTORS=[
  {k:'marrow', id:'otis', n:'OTIS BELL', dist:'body', place:'Iron Quarter', pair:['rest','action'], say:'Have a lie down, then hit something. I did it the other way round for thirty years. Ask Gerald. Gerald’s my knee.',
   art:{rows:'........oooooo........../.......ogggggggo......../......ogGGGGGGgo......../......osssssssso......../......oseSsseSso......../......osssssssso......../......owwsssswwo......../.......owwwwwwo........./........owwwwo........../.....oooommmmoooo......./....oPPPbbbbbbbPPo....../...oPpPPbbbbbbbbPPo...../...oPPobbbbbbtttboPo..../...oPoobbbbbbtTtbooo..../...ossobbbbbbtttboss..../...ossobbbbbbbtbbosso.../...ossolllllllllloso..../....oo.obbbbbbbbo.oo..../.......obbbbbbbbo......./.......obbbobbbbo......./.......okkkookkko......./.......okkko.okkko....../......ookkko.okkkoo...../......oKKKKo.oKKKKo...../......oooooo.oooooo.....',pal:{"g":"#8a8a96","G":"#b2b2be","s":"#c98a62","S":"#aa6446","e":"#2a1405","w":"#dedee6","m":"#9696a0","P":"#9696a6","p":"#c8c8d6","b":"#7a4a2a","t":"#e8e0c8","T":"#c8bea0","l":"#3c2818","k":"#3a2a20","K":"#1a1210"}},
   px:[[5,0,6,2,'#8a8a92'],[4,2,8,5,'#c98a62'],[5,4,1,1,'#2a1405'],[9,4,1,1,'#2a1405'],[4,6,8,4,'#d8d8de'],[5,9,6,2,'#b8b8c0'],[1,10,14,9,'#7a4a2a'],[0,11,4,4,'#9a9aa6'],[12,11,4,4,'#9a9aa6'],[10,10,3,9,'#e8e0c8'],[3,19,4,6,'#3a2a20'],[9,19,4,6,'#3a2a20'],[2,25,5,2,'#1a1210'],[9,25,5,2,'#1a1210']]},
  {k:'hesper', id:'constance', n:'CONSTANCE PIKE', dist:'money', place:'Gilt Ward', pair:['money','mind'], say:'Count it. Then sit down and think about it. People do one or the other. I charge extra for people who do one or the other.',
   art:{rows:'.........oooooo........./........occcccco......../.......occCCCCcco......./.......ocssssssco......./.......osYsssYsso......./.......osyoosyoso......./.......osssssssso......./........ossmmsso......../.........oossoo........./......ooogggggooo......./.....oGGgYgggYgGGo....../.....oGggYgggYggGo....../....oGGgggYgYgggGGo...../....oGgggggYYgggggo...../....oGgoggggggoggGo...../....osso.gggggg.osso..../....osso.gggggg.osso..../.....oo..gggggg..oo...../........ogggggggo......./........oGGGGGGGo......./........ogggogggo......./........okkko.okko....../.......ookkko.okkoo...../.......oKKKKo.oKKKKo..../.......oooooo.oooooo....',pal:{"c":"#c8c8d0","C":"#e6e6ec","s":"#d9a07a","Y":"#ffd36b","y":"#aa8232","m":"#965046","g":"#1f5a3a","G":"#103a28","k":"#2a1a10","K":"#140a06"}},
   px:[[5,0,6,3,'#c8c8d0'],[5,3,6,5,'#d9a07a'],[5,5,2,1,'#ffd36b'],[9,5,2,1,'#ffd36b'],[4,8,8,1,'#0f3a2a'],[3,9,10,14,'#1f5a3a'],[7,9,2,8,'#ffd36b'],[2,10,2,8,'#1f5a3a'],[12,10,2,8,'#1f5a3a'],[4,23,3,3,'#2a1a10'],[9,23,3,3,'#2a1a10'],[3,26,4,1,'#140a06'],[9,26,4,1,'#140a06']]},
  {k:'wren', id:'birdie', n:'BIRDIE TIBBS', dist:'craft', place:'the Gardens', pair:['make','social'], say:'Make a thing and then show somebody the thing! Same day! Before you go off it. I always go off it.',
   art:{rows:'......................../..........oooooo......../.........obbbbbbo.oo..../........obbbbbbbborro.../........obbsssssborro.../........obsesssesbo...../........obssssssso....../........obsssmssso....../.........osssssso......./......oooofffffooooo..../.....ofFFfffffffFFfoaa../.....oFffffffffffffoaAa./....oFFffffoffffffoaAAa./....oFfffffoffffffoaAa../....osso.fffffff.oaaa.../....osso.fffffff..oo..../.....oo..fffffff......../........olllllllo......./.........ottotto......../.........okkookko......./.........okko.okko....../........ookko.okkoo...../........oKKKo.oKKKo...../........ooooo.ooooo.....',pal:{"b":"#6a3a1a","r":"#ff7ab0","s":"#e8b48a","e":"#2a1405","m":"#be5a5a","f":"#3a7a3a","F":"#245624","l":"#5a3c1e","t":"#4a3020","a":"#a8743a","A":"#d2a05a","k":"#4a3020","K":"#1a1210"}},
   px:[[5,3,6,2,'#6a3a1a'],[11,3,2,2,'#ff7ab0'],[5,5,6,5,'#e8b48a'],[6,7,1,1,'#2a1405'],[9,7,1,1,'#2a1405'],[3,10,10,10,'#3a7a3a'],[2,11,2,7,'#3a7a3a'],[12,11,2,7,'#3a7a3a'],[11,13,4,6,'#a8743a'],[12,12,2,1,'#a8743a'],[5,20,2,5,'#4a3020'],[9,20,2,5,'#4a3020'],[4,25,3,2,'#1a1210'],[9,25,3,2,'#1a1210']]}];
const an=w=>(/^[aeiou]/.test(w)?'an ':'a ')+w;
const T3COL={action:'#b84a4a',rest:'#6a4ab0',money:'#2a8650',mind:'#1f6f96',make:'#c07a2a',social:'#b04a7a'};
const mentorOf=a=>MENTORS.find(M=>M.dist===(AREA_DIST[a]||''));
const mentorMet=M=>!!story().seen['m_'+M.k];
function mentorSprite(M,sc){ const c=document.createElement('canvas'), g=c.getContext('2d');   /* b437: outlined 24-wide art; px kept as fallback */
  if (M.art){ const R=M.art.rows.split('/'); c.width=24; c.height=R.length; R.forEach((r,y)=>[...r].forEach((ch,x)=>{ if (ch==='.') return; g.fillStyle=ch==='o'?'#0b0710':(M.art.pal[ch]||'#f0f'); g.fillRect(x,y,1,1); })); }
  else { c.width=16; c.height=27; M.px.forEach(([x,y,w,h,col])=>{ g.fillStyle=col; g.fillRect(x,y,w,h); }); }
  c.className='z-mentor'; c.style.cssText=`width:${c.width*sc}px;height:${c.height*sc}px;image-rendering:pixelated`; c.setAttribute('role','img'); c.setAttribute('aria-label',M.n.toLowerCase()); return c; }
const pairCard=t=>`<span class="hm-card" style="background:${T3COL[t]}"><b>${t.toUpperCase()}</b>${(typeof BADGES3!=='undefined'&&BADGES3['I'+t])?`<img src="${BADGES3['I'+t]}" alt="">`:''}</span>`;
function mentorHtml(a){ const M=mentorOf(a); if (!M) return ''; const fresh=!mentorMet(M); if (!fresh) return '';   /* b445: learned lessons live in the Hall */
  return `<section class="hm-lesson${fresh?' fresh':''}" aria-label="${M.n.toLowerCase()}'s lesson"><div class="hm-h">${esc(M.place.toUpperCase())} · ${M.n}'S LESSON${fresh?' <i>NEW</i>':''}</div>
    <div class="hm-row">${pairCard(M.pair[0])}<span class="hm-x">+<small>×2</small></span>${pairCard(M.pair[1])}<p>“${esc(M.say)}”</p></div>
    <div class="hm-f">${fresh?'Learned now':'Learned'}. Play ${an(M.pair[0])} and ${an(M.pair[1])} card the same night and the hit doubles.</div></section>`; }
function mentorMeet(a){ const M=mentorOf(a); if (!M||mentorMet(M)) return; story().seen['m_'+M.k]=TODAY; _mVer++; S.updatedAt=Date.now(); saveLocal(); scheduleDbWrite(); }   /* quiet: no redraw, no undo step */
function harmonyRow(){ return `<section class="hm-hall" aria-label="Harmonies"><div class="hm-h">HARMONIES</div><div class="hm-grid">${MENTORS.map(M=>{ const on=mentorMet(M), a=Object.keys(AREA_DIST).find(x=>AREA_DIST[x]===M.dist&&areaOn(x)), v=a&&Object.keys(AREA_VIEW).find(v=>AREA_VIEW[v]===a);
  return `<button class="hm-plate${on?' on':''}" ${v?`onclick="go('${v}')"`:''}><b>${M.pair[0].toUpperCase()} + ${M.pair[1].toUpperCase()}</b><span>${M.n.split(' ')[0][0]+M.n.split(' ')[0].slice(1).toLowerCase()} · ${on?'learned':esc(M.place)}</span></button>`; }).join('')}</div></section>`; }
/* b436: your road's chapters (Story Bible: spotlight paths) — four per road, one a season: what happens, the twist, and the real milestone it
   asks for. You mark the milestone yourself (most can't be seen by the app); that reveals the twist. Story only: no XP, gold or unlock. */
const PATH_CH={
  iron:[['Otis lets you train in the Arena as long as you sweep it after. He marks the sweeping.','He hasn’t thrown a punch in there since the lamps went. He’s been living in the ticket office.','Your first full gym week cracks the gate.'],
        ['He puts you on the bill for spring. The poster gives you a nickname you didn’t agree to.','He sent forty-one free tickets. They went to everyone he ever told he was fine.','A lifting PR raises the portcullis, and rest gets him walking.'],
        ['The Warden won’t open the gate to anybody who’s missed a day. There’s a queue.','Otis is in it. He has been in it for years.','Keep your weeks going even when they’re not perfect.'],
        ['Hargreave the plumber turns up at the Arena with his gloves in a carrier bag. He’s sixty-eight.','Otis loses on points. You’ve never seen him so pleased.','Hit your season key results and your statue rises.']],
  archive:[['Professor Halfpast has two hundred and twelve unfinished books and one chair. He gives you the chair.','He isn’t behind on them. Nell used to borrow them, and he has stopped where she stopped.','Your first finished lesson or module.'],
        ['He asks you to read the last page of something. Any of them. He’ll wait outside.','There’s an envelope on his pile in Nell’s handwriting. He has known about it for eleven years.','A finished book or course restores a wing.'],
        ['The pile on the stairs has stood up.','It’s holding the envelope very carefully. It’s been minding it for him.','The smallest study step does the most damage. Take one.'],
        ['The Professor opens the letter.','It says: could you do Thursday for me?','A shipped project or certificate.']],
  vault:[['Constance opens an account for you. The first thing on it is the pen.','The page before yours is Nell’s. What she owes is nought. It has always been nought.','Set a budget and track your first bill.'],
        ['The counting-houses reopen one at a time, as things get paid off. Constance rings a little bell. She denies there is a bell.','It’s off Nell’s bicycle.','Every real payment strikes a ledger line in gold.'],
        ['The Leak is coming up through Constance’s own floor.','On Long Night she was one halfpenny out, and stayed up till dawn to find it. That’s where she was.','Reach your emergency-fund target.'],
        ['Constance shuts the ledger, in the middle of the day, and asks if you’d like to go for a walk.','She’d found the halfpenny. It was in her glove.','A debt at $0.']],
  garden:[['Birdie hasn’t planted anything in years. She says it’s the soil. The soil is fine.','She used to do her planting by the light of the north gate lamp.','Your first post of the season.'],
        ['Fitz Golding of Brasswick puts on a flower show. His are enormous.','They’re paper. Birdie knew in the first minute, let him have his whole day, and then told everyone.','A steady run of weeks posting.'],
        ['There are webs over everything Birdie meant to get round to.','They run from her window to everybody else’s.','A finished project.'],
        ['Birdie plants something and, for the first time in her life, won’t say what.','It’s bulbs. You’ll have to wait like everybody else.','A launch or a collaboration.']],
  city:[['Dulcie Marsh calls the news at six. There isn’t any, so she calls the weather, angrily.','On Long Night she called “all’s well”. She hadn’t looked out of the window.','Your first outreach or casting of the season.'],
        ['She calls your name in the square. She gets it wrong.','On purpose. She wanted to see if you’d say something.','Each booking fills a street. Land one.'],
        ['The door on Dulcie’s top floor is locked from the inside. Somebody takes the second bowl in.','Her brother Ned went home early from a party eleven years ago. She tells people he moved to the coast.','Reach out to people. It breaks the locks.'],
        ['Ned Marsh comes downstairs to complain about the noise.','He stays for supper. He complains about that too.','Your biggest booking or paid job of the year.']]};
const ROAD_NAME={iron:'OTIS BELL’S',archive:'THE SPIRE',vault:'CONSTANCE PIKE’S',garden:'BIRDIE’S',city:'DULCIE MARSH’S'};
function roadCh(q){ q=q||THIS_Q; const y=+q.slice(0,4), n=+q.slice(-1), r=storyRoad(y), C=r&&PATH_CH[r]; return C?{q, n, road:r, name:ROAD_NAME[r], scene:C[n-1][0], twist:C[n-1][1], goal:C[n-1][2], done:(story().ms||{})[q]||''}:null; }
function chapterRow(){ const c=roadCh(); if (!c) return ''; const S4=['FROST','BLOOM','HEAT','HARVEST'][c.n-1];
  return `<section class="chrow${c.done?' done':''}" aria-label="This season's chapter"><div class="ch-h">CH ${c.n} · ${S4} · ${c.name}</div><p class="ch-s">${esc(c.scene)}</p>
    ${c.done?`<p class="ch-t"><b>What you find out:</b> ${esc(c.twist)}</p><div class="ch-m"><span>Milestone done ${esc(nice(c.done))}: ${esc(c.goal)}</span><button class="ch-undo" onclick="chapterMark(false)">Undo</button></div>`
      :`<div class="ch-m"><span>Milestone: ${esc(c.goal)}</span><button class="ch-done" onclick="chapterMark(true)">DONE</button></div>`}</section>`; }
function chapterMark(on){ const c=roadCh(); if (!c) return; const m=(story().ms ||= {}); if (on) m[c.q]=TODAY; else delete m[c.q]; _mVer++; commit({skipXp:true}); if (on) toast('Done. Now you find out the rest.'); }

/* b437: the later books (Story Bible, step 7). Each piece waits for its date and is story only: no XP, gold or unlock.
   The Gilded turns up on the Map in the summer of your first full year · when that year's Old Year falls a lantern lights itself in the Pale ·
   the next January's first Camp opens Book Two and one district starts to dim · twelve posts lit open the Door to the mirror hall. */
/* App Store: every date runs from each player's own start, never a fixed calendar year.
   Book One = the first year that ends at least 180 days after you start; its Old Year closes it. Book Two opens the next January. */
function playerStart(){ const st=story(); if (!st.start){ let d=st.seen.open||null; if (!d){ const A=actionsIn('2000-01-01',TODAY); for (const e of A) if (!d||e.d<d) d=e.d; } st.start=d||TODAY; S.updatedAt=Date.now(); saveLocal(); scheduleDbWrite(); } return st.start; }
function bookYear(){ const s0=playerStart(), lim=addDays(s0,180); let y=+s0.slice(0,4); while (y+'-12-31'<lim) y++; return y; }
const bookDates=()=>{ const s0=playerStart(), y=bookYear(), g=addDays(s0,120), sm=y+'-07-01'; return { gilded:g>sm?g:sm, two:(y+1)+'-01-01', y }; };
const GILDED={k:'gilded', n:'FITZ GOLDING', art:{rows:'........oooooo........../.......oYYYYYYo........./......oYyYYYYyYo......../......oYYYYYYYYo......../......osssssssso......../......oseSsseSso......../......osssssssso......../.......osswwsso........./........oossoo........../..rr.ooYYYYYYYoo.rr...../.rRRoYYyYYYYYyYYoRRr..../.rRoYYYYYYYYYYYYYoRr..../.rRoYyoYYYwYYYoyYoRr..../.rRoYYoYYwwwYYoYYoRr..../.rRossoYYYwYYYossoRr..../.rRossoYYYYYYYossoRr..../.rR.oo.oYYYYYo.oo.Rr..../.rR....oyyyyyo....Rr..../..r....oYYoYYo.....r..../.......oYYoYYo........../.......oYyooyYo........./......ooYYo.oYYoo......./......oyyyo.oyyyo......./......oooo...oooo.......', pal:{Y:'#ffce54',y:'#c48c28',s:'#ecbe96',S:'#c8966e',e:'#2a1405',w:'#fffae6',r:'#781428',R:'#aa1e3c'}}};
const GILD_LINES=['Lovely lamps. Very small. Is that on purpose?','Fitz Golding, Brasswick. I’d shake your hand, but, soup.','We did four hundred in an evening. One evening! How long’s this one taking you?','You do it by hand? No, I love that. My gran had a hand.','Big fan of what you’re attempting.'],
      GILD_LINES2=['They go out by Friday, mine. Don’t put that in the notebook.','Brasswick had a rota. I’ve seen it. It’s framed.','Show me how you do the small ones.'];
const gildedOn=()=>TODAY>=bookDates().gilded;
function gildedDist(on){ const L=DIST.filter(D=>on.includes(D.k)); if (L.length<2) return null; let b=L[0]; for (const D of L) if (distGlow(D.k)>distGlow(b.k)) b=D; return L[(L.indexOf(b)+1)%L.length]; }   /* one step ahead of your brightest */
function gildedSay(){ const L=TODAY>=bookDates().two?GILD_LINES2:GILD_LINES, s=story(); s.gn=((s.gn||0)+1)%L.length; if (!s.seen.gilded) s.seen.gilded=TODAY; S.updatedAt=Date.now(); saveLocal(); scheduleDbWrite(); toast(`Fitz Golding: “${L[s.gn]}”`); }
const emberYear=()=>{ const y=bookYear(); return Object.keys(R_().yboss||{}).filter(k=>+k>=y).sort()[0]||null; };   /* Book One ends when your first full year's Old Year falls */
function emberNote(){ const s=story(); if (!emberYear()||s.seen.ember) return; s.seen.ember=TODAY; S.updatedAt=Date.now(); saveLocal(); scheduleDbWrite(); setTimeout(()=>toast('That low star over the wall just went out. And came back.'),900); }
/* Book Two: the district you tended least in the 90 days before it opens dims for the next 90 days (while glow is under 3) */
function bookTwoDue(){ return TODAY>=bookDates().two&&!story().seen.book2&&!!story().seen.open; }
function dimPick(){ const n={}, on=new Set(Object.values(AREA_VIEW).filter(a=>areaOn(a)).map(a=>AREA_DIST[a]||'mind')); for (const k of on) n[k]=new Set();
  for (const e of actionsIn(addDays(TODAY,-90),addDays(TODAY,-1))){ const k=AREA_DIST[e.area]||'mind'; if (n[k]) n[k].add(e.d); }
  let best=null; for (const D of DIST) if (n[D.k]&&(!best||n[D.k].size<n[best].size)) best=D.k; return best; }
function dimDist(){ const d=story().dim; return d&&d.k&&TODAY<(d.until||'')&&distGlow(d.k)<3?d.k:null; }
function bookTwo(){ const s=story(); s.seen.book2=TODAY; s.dim={k:dimPick(), y:bookDates().y+1, until:addDays(TODAY,90)}; _mVer++; commit({skipXp:true});
  const D=DIST.find(x=>x.k===s.dim.k), w=document.createElement('div'); w.className='b2-card'; w.setAttribute('role','dialog'); w.setAttribute('aria-label','Book Two: Over the Wall');
  w.innerHTML=`<div class="b2-in"><small>${s.dim.y}</small><b>BOOK TWO</b><i>OVER THE WALL</i><p>Somebody has packed you sandwiches.${D?` And ${D.n.toLowerCase().replace(/\b\w/g,c=>c.toUpperCase())} has started missing its nights again.`:''}</p><span>TAP TO GO ON</span></div>`;
  w.onclick=()=>{ w.remove(); if (storyDue()==='pick') storyOpen(); }; document.body.appendChild(w); }
/* the mirror hall, behind the Door: each lantern is something real that went quiet. You choose: relight, let it rest, or not yet. */
function mirrorItems(){ const out=[], M=story().mirror||{}, cut=addDays(TODAY,-90), last={};
  for (const e of actionsIn(addDays(TODAY,-730),TODAY)) if (!last[e.area]||e.d>last[e.area]) last[e.area]=e.d;
  for (const [v,a] of Object.entries(AREA_VIEW)) if (areaOn(a)&&last[a]&&last[a]<cut){ const q=quarterOf(last[a]); out.push({key:'a:'+a, t:areaName(a), s:`You went quiet here in ${['','winter','spring','summer','autumn'][+q.slice(-1)]} ${q.slice(0,4)}.`, go:()=>go(v)}); }
  for (const [q,Q] of Object.entries(S.quarters||{})) if (q<THIS_Q) (Q.objectives||[]).forEach((o,i)=>{ const K=(o.krs||[]).filter(k=>+k.target>0); if (K.length&&!K.every(krHit)) out.push({key:`o:${q}:${i}`, t:String(o.title||'A goal').slice(0,60), s:`A ${['','Frost','Bloom','Heat','Harvest'][+q.slice(-1)]} ${q.slice(0,4)} goal you set down.`, go:()=>go('quarter')}); });
  return out.filter(x=>!M[x.key]||M[x.key].c==='n').slice(0,12); }
function mirrorPick(i,c){ const it=mirrorItems()[i]; if (!it) return; (story().mirror ||= {})[it.key]={c, d:TODAY}; _mVer++; commit({skipXp:true}); gSheetClose();
  if (c==='r'){ toast('Lit. Mind, it’s hot.'); it.go(); } else if (c==='l') toast('Off the shelf, then. That’s allowed.'); else toast('Back on the shelf. It isn’t in anyone’s way.'); }
function mirrorShow(){ let days=0; for (let i=0;i<7;i++) if (actionsIn(addDays(TODAY,-i),addDays(TODAY,-i)).length) days++;
  if (days<2) return toast('It’s locked. Mott says it’ll be open later in the week.');
  const L=mirrorItems(); gSheet(`<div class="mh"><h2 class="mh-t">THE LAMP STORE</h2><p class="mh-p">Shelves of lamps nobody came back for. Yours are at eye level. The labels are in your handwriting.</p>${L.length?L.map((x,i)=>`<section class="mh-l"><b>${esc(x.t)}</b><p>${esc(x.s)}</p><div class="mh-b"><button class="mh-r" onclick="mirrorPick(${i},'r')">RELIGHT</button><button class="mh-s" onclick="mirrorPick(${i},'l')">LET IT REST</button><button class="mh-n" onclick="mirrorPick(${i},'n')">NOT YET</button></div></section>`).join(''):'<p class="mh-p">Nothing of yours on the shelves today.</p>'}</div>`); }

/* b442 (App Store, phase 2): a new player plays first and sets up through four first-day quests, in the Keeper's voice.
   Players who already have days (you) never see them. +10 XP each, counted from S.setup.q like every other XP source. */
const SETUP_XP=10, HERO_LOOKS=['town0','town1','town2','town3','town4','town5'];
function heroName(){ return String((S.me&&S.me.name)||ME.name||(S.fresh?'Newcomer':'Tega')); }
function setupHistory(){ let xp=0; try { xp=computeXP0() - Object.keys((S.setup&&S.setup.q)||{}).length*SETUP_XP; } catch(e){}
  return Object.keys(S.days||{}).length>=3 || !!S.hadSeed || (S.wins||[]).length>=3 || Object.keys(S.weeks||{}).length>=2 || xp>=150; }   // any real history = an established player
function setupState(){ return S.setup || {q:{}}; }   // nothing is saved until a quest is done, so an empty start-up state never marks anyone as new
function setupQuests(){ const st=setupState(), q=st.q||{}, lit=Object.values(S.days||{}).some(d=>(d.top3||[]).some(x=>x.done)||Object.values(d.habits||{}).some(Boolean)), goal=((S.quarters||{})[THIS_Q]?.objectives||[]).length>0;
  return [
    {k:'name', t:'Tell Mott your name', done:!!q.name, go:'setupName()'},
    {k:'look', t:'Choose your look at the fire', done:!!q.look, go:'setupLook()'},
    {k:'lit', t:'Light your first lamp: tick one card today', done:!!q.lit||lit, go:'setupLit()'},
    {k:'goal', t:'Set your first goal for this season', done:!!q.goal||goal, go:'setupGoal()'} ]; }
function setupMark(k){ const st=(S.setup ||= {q:{}}); st.q ||= {}; if (st.q[k]) return; st.q[k]=TODAY; commit({skipXp:false}); toast('Mott grunts. It’s a good one.'); }
function setupCard(){ if (!dbReady) return ''; const st=setupState(); if (st.done || (!S.setup && setupHistory()) || Object.keys(S.days||{}).length>=3) return ''; const Q=setupQuests();
  if (S.setup) for (const x of Q) if (x.done && !S.setup.q[x.k]) { S.setup.q[x.k]=TODAY; _mVer++; S.updatedAt=Date.now(); saveLocal(); scheduleDbWrite(); }   // ticked by playing, once they've started
  const n=Q.filter(x=>x.done).length; if (n===Q.length && S.setup){ S.setup.done=TODAY; S.updatedAt=Date.now(); saveLocal(); scheduleDbWrite(); setTimeout(()=>toast('Mott: “All four? Most people just eat the soup.”'),600); return ''; }
  return `<section class="card sec su-c" aria-label="First-day quests"><div class="su-h"><b>FIRST-DAY QUESTS</b><span>${n} of ${Q.length} · +${SETUP_XP} XP each</span></div>
    ${Q.map(x=>x.done?`<div class="su-q su-done"><i aria-hidden="true">✓</i>${esc(x.t)}</div>`:`<button class="su-q su-go" onclick="${x.go}"><i aria-hidden="true"></i>${esc(x.t)}<em>GO</em></button>`).join('')}
    <p class="su-p">Everything else works already: log a day, fight tonight’s villain, open the Map.</p></section>`; }
function setupName(){ gSheet(`<div class="su-s"><p class="su-say">“What do I shout if you’re about to walk into the canal?”<small>MOTT</small></p>
  <label for="su-n">Your name</label><input id="su-n" maxlength="18" autocomplete="nickname" value="${esc((S.me&&S.me.name)||'')}" placeholder="Your name">
  <button class="btn su-ok" onclick="setupNameSave()">THAT’S ME</button></div>`); setTimeout(()=>{ try { document.getElementById('su-n').focus(); } catch(e){} },300); }
function setupNameSave(){ const v=(document.getElementById('su-n')?.value||'').trim().slice(0,18); if (!v) return toast('Mott can’t shout nothing.'); (S.me ||= {}).name=v; gSheetClose(); setupMark('name'); }
function lookFrame(L){ const s=PXW[L+'_se_walk']; if (!s) return ''; const n=s.n||1, w=s.w||48, h=s.h||48; return `<span class="su-lk-i" style="background-image:url('${s.src}');background-size:${n*100}% 100%;aspect-ratio:${w}/${h}" aria-hidden="true"></span>`; }
function setupLook(){ const cur=(S.me&&S.me.look)||'town0'; gSheet(`<div class="su-s"><p class="su-say">“There’s a mirror by the door. It’s a pan. Same thing.”<small>MOTT</small></p>
  <div class="su-lk" role="radiogroup" aria-label="Your look">${HERO_LOOKS.filter(L=>PXW[L+'_se_walk']).map((L,i)=>`<button role="radio" aria-checked="${L===cur}" aria-label="Look ${i+1}" class="${L===cur?'on':''}" onclick="setupLookPick('${L}')">${lookFrame(L)}</button>`).join('')}</div>
  <button class="btn su-ok" onclick="setupLookKeep()">KEEP THIS LOOK</button></div>`); }
function setupLookPick(L){ if (!HERO_LOOKS.includes(L)) return; (S.me ||= {}).look=L; lookApply(); S.updatedAt=Date.now(); saveLocal(); scheduleDbWrite(); setupLook(); }
function setupLookKeep(){ (S.me ||= {}).look ||= 'town0'; lookApply(); gSheetClose(); setupMark('look'); }
function lookApply(){ const L=S.me&&S.me.look, s=L&&PXW[L+'_se_walk']; if (!s) return; const town=HERO_LOOKS.some(x=>PXW.me_walk===PXW[x+'_se_walk']) || (PXW.me_walk && PXW.me_walk.src===PXW.town0_se_walk?.src); if (!town) return;   // your own sprites always win
  if (PXW.me_walk===s) return; PXW.me_walk=s; PXW.me_side=Object.assign({}, s, {n:1}); _mVer++; }
function setupLit(){ window.scrollTo({top:0, behavior:'smooth'}); toast('Mott: “Tap a card under TODAY. Any one. The lamps aren’t fussy.”'); }
/* your first goal: one small, countable aim that ticks itself from what you log; the number fits the days left in the season */
const FIRST_GOALS=[
  {k:'body', a:'BODY', track:'fitness', t:'Move every week', kr:'Gym sessions', src:'gym', per:3},
  {k:'mind', a:'MIND', track:'personal', t:'Read most days', kr:'Days you read', src:'habit:read', per:4},
  {k:'money', a:'MONEY', track:'financial', t:'Know where my money goes', kr:'Days you logged spending', src:'habit:expense', per:4} ];
let suGoalPick='body';
function suGoalDays(){ return Math.max(1, daysBetween(TODAY, qRange(THIS_Q)[1])+1); }
function suGoalTarget(g){ return Math.max(1, Math.round(g.per*suGoalDays()/7)); }
function setupGoal(){ const d=suGoalDays(); gSheet(`<div class="su-s"><p class="su-say">“Pick one thing for the season. Go small. You can always be smug about it later.”<small>MOTT</small></p>
  <div class="su-g" role="radiogroup" aria-label="Your first goal">${FIRST_GOALS.map(g=>`<button role="radio" aria-checked="${g.k===suGoalPick}" class="${g.k===suGoalPick?'on':''}" onclick="suGoalPick='${g.k}';setupGoal()"><small>${g.a}</small><b>${esc(g.t)}</b><span>${esc(g.kr)}: ${suGoalTarget(g)} in ${d} day${d===1?'':'s'}</span></button>`).join('')}</div>
  <button class="btn su-ok" onclick="setupGoalSave()">CARRY THIS ONE</button></div>`); }
function setupGoalSave(){ const g=FIRST_GOALS.find(x=>x.k===suGoalPick)||FIRST_GOALS[0], Q=(S.quarters[THIS_Q] ||= {objectives:[], review:{}});
  if (!Q.objectives.some(o=>o.first===g.k)) Q.objectives.push({id:uid(), first:g.k, track:g.track, title:g.t, krs:[{id:uid(), text:g.kr, target:suGoalTarget(g), current:0, unit:'', src:g.src}]});
  gSheetClose(); if (S.setup&&S.setup.q&&S.setup.q.goal||S.setup&&S.setup.done) commit({skipXp:true}); else setupMark('goal'); }
