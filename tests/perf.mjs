// Phone-feel checks on a real-sized state: render time per page, page never blank on swipe, one #view, Life look, avatar paint.
// Prints numbers only — never data.   PW_ENGINE=webkit|chromium  node tests/perf.mjs [app.html] [--shots DIR]
import pw from 'playwright';
import fs from 'node:fs';
import path from 'node:path';

const root = path.resolve(path.dirname(new URL(import.meta.url).pathname), '..');
const args = process.argv.slice(2), shotIx = args.indexOf('--shots'), SHOTS = shotIx >= 0 ? args[shotIx + 1] : null;
const APP = path.resolve(args.find((a, i) => !a.startsWith('--') && (shotIx < 0 || i !== shotIx + 1)) || path.join(root, 'web/app.html'));
console.log('testing', path.basename(APP), '· engine', process.env.PW_ENGINE || 'chromium');
const WEB = path.join(root, 'web'), ENGINE = process.env.PW_ENGINE || 'chromium';
const BUDGET = +process.env.RENDER_BUDGET || 100;
let fails = 0;
const ok = (name, cond, extra = '') => { console.log(`${cond ? '✓' : '✗'} ${name}${extra ? ' — ' + extra : ''}`); if (!cond) fails++; };

const bt = pw[ENGINE];
const browser = await bt.launch(ENGINE === 'chromium' && process.env.PW_CHROME ? { executablePath: process.env.PW_CHROME } : {});
const dev = { ...pw.devices['iPhone 13'] }; if (ENGINE === 'chromium') delete dev.defaultBrowserType;
const ctx = await browser.newContext(dev);
// the phone's cloud copy takes a while to arrive — the avatar must not wait for it
await ctx.addInitScript(() => { if (!window.claude) window.claude = { use: () => new Promise(r => setTimeout(() => r(null), 2500)) };
  window.__frames = []; const f = t => { __frames.push(t); if (__frames.length < 120) requestAnimationFrame(f); }; requestAnimationFrame(f); });
const page = await ctx.newPage();
const errors = []; page.on('pageerror', e => errors.push(String(e).slice(0, 120)));
await ctx.route('https://tega.test/**', async r => {
  const p = r.request().url().split('tega.test/')[1].split('?')[0] || 'app.html';
  const f = p === 'app.html' ? APP : p === 'fixture.js' ? path.join(root, 'tests/fixture.js') : path.join(WEB, p);
  // the page gets the same viewport tag the iPhone build gives it (scripts/build-www.mjs) — without it a phone lays the page out 980 px wide
  if (fs.existsSync(f)) await r.fulfill({ body: p.endsWith('.html') ? '<meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover,user-scalable=no">' + fs.readFileSync(f, 'utf8') : fs.readFileSync(f), contentType: p.endsWith('.html') ? 'text/html; charset=utf-8' : p.endsWith('.js') ? 'text/javascript' : undefined });
  else await r.fulfill({ status: 404, body: '' });
});
await ctx.route(/^https:\/\/(?!tega\.test)/, r => r.abort()); // offline: no network noise in timings
// iPhone-ish CPU: Chromium slowed 2× by default (CPU_RATE=4 for a harsh check); WebKit runs at the machine's speed
const throttle = async p => { if (ENGINE !== 'chromium') return; const c = await ctx.newCDPSession(p); await c.send('Emulation.setCPUThrottlingRate', { rate: +process.env.CPU_RATE || 2 }); };
await throttle(page);
const boot = async () => { await page.waitForFunction(() => typeof S !== 'undefined' && S && document.getElementById('view') && _dbSettled, null, { timeout: 30000 }); await page.waitForTimeout(1200);
  for (let i = 0; i < 3; i++) { try { await page.getByText('CONTINUE').first().click({ timeout: 800 }); await page.waitForTimeout(200); } catch { break; } } };
await page.goto('https://tega.test/app.html'); await boot();
await page.addScriptTag({ url: 'https://tega.test/fixture.js' });
const size = await page.evaluate(() => tegaFixture());
console.log('fixture', JSON.stringify(size));

// avatar: reload with the fixture in storage (cloud copy still on its way); the picture must be in the very first render
// on the phone the picture was baked in an earlier session; here, wait for this session's bake (WebKit bakes slower than Chromium)
const baked = await page.waitForFunction(() => { try { return !!(JSON.parse(localStorage.getItem('tega-pfp')) || {}).url; } catch (e) { return false; } }, null, { timeout: 15000 }).then(() => true, () => false);
ok('avatar gets baked and saved on the phone', baked);
// one cold start is noisy on a shared build machine: measure up to 3 starts and keep the best (same rule as the render times)
const avOnce = async () => { await page.reload(); await boot(); return page.evaluate(() => { const f1 = __frames.find(t => t >= (window.__r0 ?? 0));   // the first frame that shows the app
  return { img: window.__avFirst === true, d: window.__avPaint != null && f1 != null ? window.__avPaint - f1 : null }; }); };
const avs = [await avOnce()]; while (avs.length < 3 && !(avs[avs.length - 1].d != null && avs[avs.length - 1].d < 300)) avs.push(await avOnce());
const av = avs.reduce((b, x) => (x.d != null && (b.d == null || x.d < b.d)) ? x : b, avs[0]);
ok('avatar is a real picture on the first render (not a placeholder), cloud still loading', avs.every(x => x.img));
ok('avatar painted within 300 ms of the app\'s first frame', av.d != null && av.d < 300, (av.d == null ? 'not recorded' : Math.round(av.d) + ' ms') + (avs.length > 1 ? ` (best of ${avs.length}: ${avs.map(x => x.d == null ? '–' : Math.round(x.d)).join(', ')})` : ''));

// render time per page (median of 5): a page change (cached numbers) and a render right after your data changed
const PAGES = ['today', 'week', 'quests', 'model', 'content', 'datum', 'gym', 'money', 'social', 'learn', 'city', 'evolve'];
const times = {}, fresh = {};
for (const v of PAGES) {
  const r = await page.evaluate(async v => { location.hash = v; await new Promise(r => setTimeout(r, 300)); const nav = [], dat = [], med = a => a.sort((x, y) => x - y)[a.length >> 1];
    for (let i = 0; i < 5; i++) { let a = performance.now(); _navR = true; render(); nav.push(performance.now() - a); await new Promise(r => setTimeout(r, 40));
      a = performance.now(); render(); dat.push(performance.now() - a); await new Promise(r => setTimeout(r, 40)); }
    return [med(nav), med(dat)]; }, v);
  times[v] = r[0]; fresh[v] = r[1];
}
console.log('page-change render ms', Object.entries(times).map(([k, t]) => `${k}:${Math.round(t)}`).join(' '));
console.log('after-data-change render ms', Object.entries(fresh).map(([k, t]) => `${k}:${Math.round(t)}`).join(' '));
for (const [k, t0] of Object.entries(times)) { let t = t0;
  if (t >= BUDGET) t = Math.min(t, await page.evaluate(async v => { location.hash = v; await new Promise(r => setTimeout(r, 400)); const a = [];   // a noisy runner gets one more look before failing
    for (let i = 0; i < 7; i++) { const s = performance.now(); _navR = true; render(); a.push(performance.now() - s); await new Promise(r => setTimeout(r, 60)); } return a.sort((x, y) => x - y)[3]; }, k));
  ok(`render ${k} < ${BUDGET} ms`, t < BUDGET, Math.round(t) + ' ms' + (t !== t0 ? ` (first look ${Math.round(t0)})` : '')); }

// tap cost: a small in-page change (checkbox-style commit) on Today
const tap = await page.evaluate(async () => { location.hash = 'today'; await new Promise(r => setTimeout(r, 250)); const t = []; for (let i = 0; i < 5; i++) { const a = performance.now(); commit({ skipXp: true }); t.push(performance.now() - a); await new Promise(r => setTimeout(r, 60)); } return t.sort((x, y) => x - y)[2]; });
let tapT = tap; if (tapT >= 2 * BUDGET) tapT = Math.min(tapT, await page.evaluate(async () => { await new Promise(r => setTimeout(r, 400)); const t = [];   // a noisy runner gets one more look before failing
  for (let i = 0; i < 7; i++) { const a = performance.now(); commit({ skipXp: true }); t.push(performance.now() - a); await new Promise(r => setTimeout(r, 80)); } return t.sort((x, y) => x - y)[3]; }));
ok(`a tap that saves data (commit) on Today < ${2 * BUDGET} ms`, tapT < 2 * BUDGET, Math.round(tapT) + ' ms' + (tapT !== tap ? ` (first look ${Math.round(tap)})` : ''));

// b445: one look — the Life pages wear the same skin as everything else
for (const v of ['life', 'social', 'learn']) {
  const a = await page.evaluate(async v => { location.hash = 'today'; await new Promise(r => setTimeout(r, 200)); location.hash = v; await new Promise(r => setTimeout(r, 300));
    const h = document.documentElement; return { skin: h.dataset.skin, look: h.dataset.look, hl: getComputedStyle(document.querySelector('.nav button.on')).backgroundColor }; }, v);
  ok(`one look via #${v}`, a.skin === 'crt' && !a.look, `${a.skin}/${a.look}`);
}
if (SHOTS) fs.mkdirSync(SHOTS, { recursive: true });

// swipe on each tabbed page: sample every frame — never blank, never two #view, only the changing part moves
const swipe = async (v, dir) => {
  await page.evaluate(async v => { location.hash = v; await new Promise(r => setTimeout(r, 300)); scrollTo(0, 0); }, v);
  const has = await page.evaluate(() => !!(typeof swInfo === 'function' && swInfo())); if (!has) return null;
  return page.evaluate(async dir => {
    const S0 = { minOp: 1, maxViews: 0, blank: 0, frames: 0, stuckTransform: '', fixedShift: 0, contentShift: 0 };
    // what stays the same between tabs (everything up to the tab bar) must hold still; what comes after it slides
    const pos = () => { const v = document.getElementById('view'), bar = swBar(); if (!v || !bar) return null; const after = swParts(v, bar).find(e => e.getClientRects().length);
      return { bar: bar.getBoundingClientRect().left, top: v.firstElementChild.getBoundingClientRect().left, after: after ? after.getBoundingClientRect().left : null }; };
    const p0 = pos();
    let on = true; const tick = () => { if (!on) return; const vs = document.querySelectorAll('#view'); S0.maxViews = Math.max(S0.maxViews, vs.length);
      // what the user sees: the most opaque visible page layer
      let best = 0; for (const el of document.querySelectorAll('#view, .sw-ghost')) { let o = 1; for (let e = el; e && e !== document.documentElement; e = e.parentElement) { const cs = getComputedStyle(e); if (cs.visibility === 'hidden' || cs.display === 'none') { o = 0; break; } o *= +cs.opacity; }
        const r = el.getBoundingClientRect(); if (r.right <= 0 || r.left >= innerWidth || !el.textContent.trim()) o = 0; best = Math.max(best, o); }
      const p = pos(); if (p && p0) { S0.fixedShift = Math.max(S0.fixedShift, Math.abs(p.bar - p0.bar), Math.abs(p.top - p0.top)); if (p.after != null) S0.contentShift = Math.max(S0.contentShift, Math.abs(p.after - p0.top)); }
      S0.minOp = Math.min(S0.minOp, best); if (best < 0.5) S0.blank++; S0.frames++; requestAnimationFrame(tick); };
    requestAnimationFrame(tick);
    const before = swInfo().i; swipeTab(dir); await new Promise(r => setTimeout(r, 900)); on = false;
    const v = document.getElementById('view'); S0.stuckTransform = (v.style.transform || '') + (getComputedStyle(v).transform !== 'none' ? ' computed:' + getComputedStyle(v).transform : '') + (getComputedStyle(v).willChange.includes('transform') ? ' will-change' : '');
    S0.moved = (swInfo() || {}).i !== before; return S0; }, dir);
};
for (const v of ['social', 'week', 'today', 'money', 'gym']) {
  const r = await swipe(v, 1) || await swipe(v, -1);
  if (!r) { console.log(`· ${v}: no tab bar`); continue; }
  ok(`swipe ${v}: page never blank`, r.blank === 0, `min opacity ${r.minOp.toFixed(2)} over ${r.frames} frames`);
  ok(`swipe ${v}: one #view`, r.maxViews === 1, String(r.maxViews));
  ok(`swipe ${v}: no transform left on #view`, !r.stuckTransform, r.stuckTransform);
  ok(`swipe ${v}: moved to next tab`, r.moved);
  ok(`swipe ${v}: header and tab bar hold still`, r.fixedShift < 1, Math.round(r.fixedShift) + ' px');
  ok(`swipe ${v}: the tab's content slides`, r.contentShift > 20, Math.round(r.contentShift) + ' px');
}

// scrolled down, then swipe: the next tab opens at the same height (or its bottom, if it is shorter)
for (const v of ['social', 'today', 'money']) {
  const r = await page.evaluate(async v => { location.hash = 'gym'; await new Promise(r => setTimeout(r, 200)); location.hash = v; await new Promise(r => setTimeout(r, 400));
    if (!swInfo()) return null; const y0 = Math.min(500, document.documentElement.scrollHeight - innerHeight); scrollTo(0, y0); await new Promise(r => setTimeout(r, 100));
    const I = swInfo(), dir = I.i < I.B.length - 1 ? 1 : -1; swipeTab(dir); await new Promise(r => setTimeout(r, 900));
    const max = document.documentElement.scrollHeight - innerHeight; return { y0, y: scrollY, want: Math.min(y0, max) }; }, v);
  if (!r) continue;
  ok(`swipe ${v}: next tab keeps your scroll`, r.y0 > 50 && Math.abs(r.y - r.want) < 4, `was ${Math.round(r.y0)} → ${Math.round(r.y)}`);
}

// b330: past the last tab — or on a page with no tabs — a swipe carries on to the next page in the bottom bar; a short drag springs back
{ const canT = await page.evaluate(() => { try { new Touch({ identifier: 0, target: document.body, clientX: 0, clientY: 0 }); return true; } catch (e) { return false; } });
  if (canT) { const r = await page.evaluate(async () => { const wait = ms => new Promise(r => setTimeout(r, ms)), raf = () => new Promise(r => requestAnimationFrame(r)), out = {};
      const fling = async (dx, steps = 6) => { scrollTo(0, 0); await wait(100); const W = innerWidth, vt = Math.max(60, document.getElementById('view').getBoundingClientRect().top + 10); let tgt = null, yy = vt; for (; yy < innerHeight - 100 && !tgt; yy += 16) {   /* b425: places have a scene above #view — find the first plain spot in the page */ const el = document.elementFromPoint(W * 0.5, yy); if (el && el.closest('#view') && !el.closest('input,textarea,select,button,a,[data-noswipe],.seg,canvas')) tgt = el; } if (tgt) yy -= 16; for (let y2 = 120; !tgt && y2 < innerHeight - 100; y2 += 16) { const el = document.elementFromPoint(W * 0.5, y2); if (el && el.classList.contains('z-bg') && el.closest('#app > .camp')) { tgt = el; yy = y2; } }   // the page is below the fold: swipe on the place's scene
        if (!tgt) return false; const T = (type, x) => { const t = new Touch({ identifier: 2, target: tgt, clientX: x, clientY: yy }); tgt.dispatchEvent(new TouchEvent(type, { touches: type === 'touchend' ? [] : [t], targetTouches: type === 'touchend' ? [] : [t], changedTouches: [t], bubbles: true, cancelable: true })); };
        const x0 = W * 0.5; T('touchstart', x0); for (let k = 1; k <= steps; k++) { T('touchmove', x0 + dx * k / steps); await raf(); } await wait(120); T('touchend', x0 + dx); await wait(700); return true; };
      try { evoSnooze = true; closeEvo(); } catch (e) { } document.getElementById('lvs')?.remove();
      location.hash = 'gym'; await wait(400); gTab = 'plan'; render(); await wait(300); { const I = swInfo(); out.lastTab = !I || I.i === I.B.length - 1; } await fling(-60, 24); for (let k = 0; k < 20 && document.getElementById('view').style.transform; k++) await wait(50); /* the spring-back is an animation: give a slow (CPU x2) runner up to 1 s to settle */ out.spring = view === 'gym' && !document.getElementById('view').style.transform;
      await fling(-230); out.next = view === 'market';   // b421: an area page sits under Map, so past its last tab comes Market
      location.hash = 'hall'; await wait(300); await fling(-230); out.end = view === 'hall';   // Hall is the last place
      await wait(800); await fling(230); out.prev = view === 'market';
      location.hash = 'today'; await wait(300); return out; });
    ok('swipe: past the last tab (or on a page with no tabs) it goes to the next page; short drags spring back; the ends stay put', Object.values(r).every(Boolean), JSON.stringify(r)); } }
// a real finger drag (Chromium; WebKit's test build refuses to build a Touch): mid-scroll, the next tab is right there beside the finger —
// no empty gap where a page should be; letting go early springs back to the same tab; a long drag lands on the next one
const canTouch = await page.evaluate(() => { try { new Touch({ identifier: 0, target: document.body, clientX: 0, clientY: 0 }); return true; } catch (e) { return false; } });   // WebKit has Touch but won't build one
if (canTouch) for (const v of ['social', 'today', 'money']) {
  const r = await page.evaluate(async v => {
    const raf = () => new Promise(r => requestAnimationFrame(r)), wait = ms => new Promise(r => setTimeout(r, ms));
    try { evoSnooze = true; closeEvo(); } catch (e) { } document.getElementById('lvs')?.remove();   // celebrations the fixture's XP triggers
    location.hash = 'gym'; await wait(200); location.hash = v; await wait(450); if (!swInfo()) return null;
    const y0 = Math.min(300, document.documentElement.scrollHeight - innerHeight); scrollTo(0, y0); await wait(120);
    const I = swInfo(), oi = I.i, dir = oi < I.B.length - 1 ? 1 : -1, W = innerWidth, yy = Math.max(I.bar.getBoundingClientRect().bottom + 60, innerHeight * 0.6);
    let tgt = null, yT = yy; const pick = () => { tgt = null; yT = yy; for (let k = 0; k < 8 && !tgt; k++) { const el = document.elementFromPoint(W * 0.5, yT); if (el && el.closest('#view') && !el.closest('input,textarea,select,button,[data-noswipe],.seg') && !(swBar() || {}).contains?.(el)) tgt = el; else yT += 40; } return tgt; };   // a finger lands on whatever is there now
    if (!pick()) return { skip: 'no plain spot to drag' };
    const T = (type, x) => { const t = new Touch({ identifier: 1, target: tgt, clientX: x, clientY: yT }); tgt.dispatchEvent(new TouchEvent(type, { touches: type === 'touchend' ? [] : [t], targetTouches: type === 'touchend' ? [] : [t], changedTouches: [t], bubbles: true, cancelable: true })); };
    const x0 = W * 0.5; let cur = 0; const drag = async (to, steps = 6) => { const from = cur; for (let k = 1; k <= steps; k++) { cur = from + ((to - from) * k) / steps; T('touchmove', x0 + cur); await raf(); } };   // moves from where the finger is
    const out = { y0 };
    // 1) drag 120 px and hold
    cur = 0; T('touchstart', x0); await drag(-dir * 120); await wait(250); await drag(-dir * 122, 1); await raf();
    const probeX = dir > 0 ? W - 50 : 50, at = document.elementFromPoint(probeX, yT);
    out.peek = !!document.querySelector('.sw-ghost') && !!at && ((!!at.closest('#view') && !at.closest('.sw-ghost')) || !!at.closest('.sw-pre'));   // what fills the gap is the next tab (live, or its remembered copy)
    out.scrollHeld = Math.abs(scrollY - y0) < 2;
    // 2) back to 30 px and let go: springs back to the same tab
    await drag(-dir * 30, 8); await wait(120); T('touchend', x0 - dir * 30); await wait(700);
    out.backSame = swInfo() && swInfo().i === oi && !document.querySelector('.sw-ghost') && Math.abs(scrollY - y0) < 2;
    // 3) a long drag lands on the next tab, at the same height, with nothing left transformed
    if (!pick()) return { skip: 'no plain spot to drag' }; cur = 0; T('touchstart', x0); await drag(-dir * 220, 5); await wait(250); T('touchend', x0 - dir * 220); await wait(800);
    out.landed = swInfo() && swInfo().i === oi + dir && !document.querySelector('.sw-ghost') && Math.abs(scrollY - y0) < 2;
    out.clean = ![...document.querySelectorAll('#view, #view *')].some(e => e.style && e.style.transform);
    return out; }, v);
  if (!r) continue; if (r.skip) { console.log(`· drag ${v}: ${r.skip}`); continue; }
  ok(`drag ${v} (scrolled ${Math.round(r.y0)}): next tab shows beside your finger, no gap`, r.peek);
  ok(`drag ${v}: scroll holds while dragging`, r.scrollHeld);
  ok(`drag ${v}: let go early → back on the same tab`, r.backSame);
  ok(`drag ${v}: long drag → next tab, same height`, r.landed);
  ok(`drag ${v}: nothing left transformed`, r.clean);
}

// a tab you've already seen: its remembered copy slides in — no redraw while you drag, none if you let go early, one when it lands
if (canTouch) for (const v of ['social', 'money']) {
  const r = await page.evaluate(async v => {
    const raf = () => new Promise(r => requestAnimationFrame(r)), wait = ms => new Promise(r => setTimeout(r, ms));
    document.getElementById('lvs')?.remove(); location.hash = 'gym'; await wait(200); location.hash = v; await wait(500); if (!swInfo()) return null;
    const I0 = swInfo(), oi = I0.i, dir = oi < I0.B.length - 1 ? 1 : -1;
    swipeTab(dir); await wait(800); swipeTab(-dir); await wait(800);   // seen the neighbour once, back again
    scrollTo(0, 200); await wait(150);
    const W = innerWidth; let tgt = null, yT = innerHeight * 0.6; for (let k = 0; k < 8 && !tgt; k++) { const el = document.elementFromPoint(W / 2, yT); if (el && el.closest('#view') && !el.closest('input,textarea,select,button,.seg')) tgt = el; else yT += 40; }
    if (!tgt) return { skip: 'no plain spot' };
    const T = (type, x) => { const t = new Touch({ identifier: 3, target: tgt, clientX: x, clientY: yT }); tgt.dispatchEvent(new TouchEvent(type, { touches: type === 'touchend' ? [] : [t], targetTouches: type === 'touchend' ? [] : [t], changedTouches: [t], bubbles: true, cancelable: true })); };
    let cur = 0; const x0 = W / 2, drag = async (to, n = 6) => { const f = cur; for (let k = 1; k <= n; k++) { cur = f + (to - f) * k / n; T('touchmove', x0 + cur); await raf(); } };
    const out = {}; let r0 = __r1;
    T('touchstart', x0); await drag(-dir * 120); await wait(100);
    out.copy = !!(_swPair && _swPair.pre); const at = document.elementFromPoint(dir > 0 ? W - 50 : 50, yT); out.filled = !!at && !!at.closest('.sw-pre, #view');
    out.dragRenders = __r1 - r0;
    await drag(-dir * 30, 8); await wait(120); T('touchend', x0 - dir * 30); await wait(600);
    out.cancelRenders = __r1 - r0; out.back = swInfo().i === oi && !document.querySelector('.sw-ghost');
    if (!(tgt = document.elementFromPoint(W / 2, yT)) || !tgt.closest('#view')) return out;
    r0 = __r1; cur = 0; T('touchstart', x0); await drag(-dir * 220, 5); await wait(60); T('touchend', x0 - dir * 220); await wait(900);
    out.landRenders = __r1 - r0; out.landed = swInfo().i === oi + dir && !document.querySelector('.sw-ghost') && Math.abs(scrollY - 200) < 3;
    return out; }, v);
  if (!r) continue; if (r.skip) { console.log(`· copy ${v}: ${r.skip}`); continue; }
  ok(`swipe to a seen tab (${v}): its copy is right beside your finger`, r.copy && r.filled);
  ok(`swipe to a seen tab (${v}): no redraw while dragging`, r.dragRenders === 0, r.dragRenders + ' redraws');
  ok(`swipe to a seen tab (${v}): let go early → nothing redrawn, same tab`, r.cancelRenders === 0 && r.back, r.cancelRenders + ' redraws');
  ok(`swipe to a seen tab (${v}): lands with one redraw, same height`, r.landed && r.landRenders === 1, r.landRenders + ' redraws');
}

// the finger lifts but the page never hears it (happens inside the Claude app): the swipe must not stay half-way or hold redraws
if (canTouch) { const r = await page.evaluate(async () => {
    const raf = () => new Promise(r => requestAnimationFrame(r)), wait = ms => new Promise(r => setTimeout(r, ms)), out = {};
    document.getElementById('lvs')?.remove(); location.hash = 'gym'; await wait(200); location.hash = 'today'; await wait(600); if (!swInfo()) return null; scrollTo(0, 150); await wait(150);
    const W = innerWidth, pick = () => { let y = innerHeight * 0.6; for (let k = 0; k < 10; k++, y += 30) { const el = document.elementFromPoint(W / 2, y); if (el && el.closest('#view') && !el.closest('input,textarea,select,button,.seg')) return [el, y]; } return [null, 0]; };
    const go = async (id, to) => { const [tgt, y] = pick(); if (!tgt) return false; const T = (type, x) => { const t = new Touch({ identifier: id, target: tgt, clientX: x, clientY: y }); tgt.dispatchEvent(new TouchEvent(type, { touches: [t], targetTouches: [t], changedTouches: [t], bubbles: true, cancelable: true })); };
      T('touchstart', W / 2); for (let k = 1; k <= 6; k++) { T('touchmove', W / 2 + to * k / 6); await raf(); } return true; };
    const oi = swInfo().i; if (!(await go(11, -70))) return { skip: 'no spot' }; await wait(200);
    out.halfway = !!(_swPair || document.querySelector('.sw-ghost'));
    // a new touch arrives: the old swipe settles the way the finger left it (70 px, under a quarter screen → springs back)
    const [t2, y2] = pick(); t2.dispatchEvent(new TouchEvent('touchstart', { touches: [new Touch({ identifier: 12, target: t2, clientX: 50, clientY: y2 })], changedTouches: [new Touch({ identifier: 12, target: t2, clientX: 50, clientY: y2 })], bubbles: true, cancelable: true }));
    t2.dispatchEvent(new TouchEvent('touchend', { touches: [], changedTouches: [new Touch({ identifier: 12, target: t2, clientX: 50, clientY: y2 })], bubbles: true, cancelable: true }));
    await wait(900); out.settledByTouch = !_swPair && !document.querySelector('.sw-ghost') && !_swGesture && swInfo().i === oi;
    const r0 = __r1; render(); out.redrawsWork = __r1 === r0 + 1;
    // nobody touches again: the watchdog settles it
    if (!(await go(13, -120))) return out; await wait(3200);
    out.settledByWatchdog = !_swPair && !document.querySelector('.sw-ghost') && !_swGesture && swInfo().i === oi + 1;   // 120 px is past a quarter screen → it lands on the next tab
    const r1 = __r1; render(); out.redrawsWork2 = __r1 === r1 + 1; return out; });
  if (r && !r.skip) {
    ok('lost finger-lift: a new touch settles the half-way swipe', r.halfway && r.settledByTouch);
    ok('lost finger-lift: redraws are not held afterwards', r.redrawsWork && r.redrawsWork2);
    ok('lost finger-lift: with no new touch, it settles by itself (past a quarter → next tab)', r.settledByWatchdog);
  } }

// the tab highlight slides; changing section dissolves the old page over the new one; the avatar-style library isn't loaded at start
{ const r = await page.evaluate(async () => { const wait = ms => new Promise(r => setTimeout(r, ms)), out = {};
    location.hash = 'gym'; await wait(200); location.hash = 'social'; await wait(500); out.noTabs = !swInfo(); if (out.noTabs) out.pill = out.pillMoving = out.pillGone = true;   /* b459: places are rooms, there are no tabs to slide */ else { const I = swInfo(); swipeTab(I.i < I.B.length - 1 ? 1 : -1); await wait(90);
    const pill = swBar() && swBar().querySelector('.seg-pill'); out.pill = !!pill; out.pillMoving = pill ? getComputedStyle(pill).transitionDuration !== '0s' : false;
    await wait(500); const on = swBar().querySelector('button.on'); out.pillGone = !swBar().querySelector('.seg-pill') && !on.style.background; }
    location.hash = 'today'; await wait(400); location.hash = 'money'; await wait(50); out.dissolve = !!document.querySelector('.pg-out'); out.newShown = getComputedStyle(document.getElementById('view')).opacity === '1';
    await wait(450); out.dissolveGone = !document.querySelector('.pg-out') && document.querySelectorAll('#view').length === 1;
    out.noDiceBear = typeof dbLoadState === 'undefined' || dbLoadState === 'idle' || !PXA.me; return out; });
  ok('tab highlight slides to the new tab', r.pill && r.pillMoving); ok('tab highlight cleans up after the slide', r.pillGone);
  ok('changing section: the old page dissolves over the new one', r.dissolve && r.newShown); ok('changing section: nothing left behind', r.dissolveGone);
  ok('start: the avatar-style library is not loaded (your pixel avatar doesn\'t need it)', r.noDiceBear);
}

if (ENGINE === 'chromium') { // b335: a real finger drag inside Ask Tega scrolls the chat up; it must not drag the sheet closed (same rule for any sheet with its own scroller)
  await page.evaluate(() => { try { evoSnooze = true; closeEvo(); } catch (e) { } document.querySelectorAll('.modal').forEach(e => e.remove()); const C = C_(), keep = C.msgs.slice(); window.__coKeep = keep; C.msgs = []; for (let i = 0; i < 24; i++) C.msgs.push({ r: i % 2 ? 'a' : 'u', t: 'Message ' + i + ' with enough words to wrap onto a second line on a phone.' }); coachOpen(); });
  await page.waitForTimeout(500);
  const cdp = await page.context().newCDPSession(page), box = await page.locator('#co-list').boundingBox(), x = Math.round(box.x + box.width / 2), y = Math.round(box.y + 40);
  const st0 = await page.evaluate(() => document.getElementById('co-list').scrollTop);
  await cdp.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [{ x, y }] }); for (let i = 1; i <= 12; i++) { await cdp.send('Input.dispatchTouchEvent', { type: 'touchMove', touchPoints: [{ x, y: y + 200 * i / 12 }] }); await page.waitForTimeout(16); } await cdp.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] }); await page.waitForTimeout(500);
  const co = await page.evaluate(() => { const l = document.getElementById('co-list'); return { open: !!l, st: l ? l.scrollTop : -1 }; });
  ok('Ask Tega: finger drag scrolls the chat up, sheet stays open', co.open && co.st < st0 - 50, JSON.stringify({ st0, ...co }));
  await page.evaluate(() => { if (!document.getElementById('co-list')) coachOpen(); document.getElementById('co-list').scrollTop = 0; }); await page.waitForTimeout(300);
  await cdp.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [{ x, y }] }); for (let i = 1; i <= 12; i++) { await cdp.send('Input.dispatchTouchEvent', { type: 'touchMove', touchPoints: [{ x, y: y + 220 * i / 12 }] }); await page.waitForTimeout(16); } await cdp.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] }); await page.waitForTimeout(500);
  ok('Ask Tega: at the top of the chat, pulling down still closes the sheet', await page.evaluate(() => !document.getElementById('co-list')));
  await page.evaluate(() => { C_().msgs = window.__coKeep || []; }); }
if (ENGINE === 'chromium') { // b335: finger pass — every page (and its tabs) and every sheet: a real finger drag scrolls whatever is under it, both ways, and never drags a sheet closed
  const cdp2 = await page.context().newCDPSession(page);
  const finger = async (x, y, dy) => { await cdp2.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [{ x, y }] }); for (let i = 1; i <= 10; i++) { await cdp2.send('Input.dispatchTouchEvent', { type: 'touchMove', touchPoints: [{ x, y: y + dy * i / 10 }] }); await page.waitForTimeout(16); } await cdp2.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] }); await page.waitForTimeout(350); };
  const calm = () => page.evaluate(() => { try { evoSnooze = true; closeEvo(); } catch (e) { } document.querySelectorAll('.modal,#lvs').forEach(e => e.remove()); });
  const bad = [];
  // pages
  const pages = await page.evaluate(() => NAV_ORDER.slice());
  for (const v of pages) { await calm(); await page.evaluate(async v => { gSheetClose?.(); location.hash = v; await new Promise(r => setTimeout(r, 500)); }, v);
    const nTabs = await page.evaluate(() => { const I = swInfo(); return I ? I.B.length : 1; });
    for (let k = 0; k < nTabs; k++) { await calm(); const info = await page.evaluate(async k => { const I = swInfo(); if (I && I.B[k]) { I.B[k].click(); await new Promise(r => setTimeout(r, 450)); } const max = document.documentElement.scrollHeight - innerHeight; scrollTo(0, Math.round(max / 2)); await new Promise(r => setTimeout(r, 120)); return { max, y: scrollY, tab: I && I.B[k] ? I.B[k].textContent.trim() : '' }; }, k);
      if (info.max < 200) continue;
      await finger(195, 520, -160); const y1 = await page.evaluate(() => scrollY); await finger(195, 360, 160); const y2 = await page.evaluate(() => scrollY);
      if (!(y1 > info.y + 40 && y2 < y1 - 40)) bad.push(`page ${v}${info.tab ? '/' + info.tab : ''}: ${info.y}→${y1}→${y2}`); } }
  // b459: every tool in every room
  for (const [v, k] of await page.evaluate(() => Object.keys(RM).flatMap(v => RM[v].L.filter(x => !x.on).map(x => [v, x.k])))) { await calm(); const info = await page.evaluate(async ([v, k]) => { go(v); RMV[v][1](k === 's' ? 'datum' : k); render(); await new Promise(r => setTimeout(r, 350)); const max = document.documentElement.scrollHeight - innerHeight; scrollTo(0, Math.round(max / 2)); await new Promise(r => setTimeout(r, 120)); return { max, y: scrollY, wide: document.documentElement.scrollWidth > innerWidth + 1 }; }, [v, k]);
    if (info.wide) bad.push(`tool ${v}/${k} wide`); if (info.max < 200) continue; await finger(195, 520, -160); const y1 = await page.evaluate(() => scrollY); await finger(195, 360, 160); const y2 = await page.evaluate(() => scrollY); if (!(y1 > info.y + 40 && y2 < y1 - 40)) bad.push(`tool ${v}/${k}: ${info.y}→${y1}→${y2}`); }
  // sheets: every no-argument opener named …Open / …Sheet / …Library / …More (found at run time, so new sheets are covered automatically)
  await page.evaluate(async () => { location.hash = 'today'; await new Promise(r => setTimeout(r, 400)); scrollTo(0, 0); });
  const openers = await page.evaluate(() => Object.keys(window).filter(k => /^[a-z]\w*(Open|Sheet|Library|More)$/.test(k) && typeof window[k] === 'function' && window[k].length === 0 && !/Close|Refresh/.test(k)));
  let sheetsSeen = 0;
  for (const f of openers) { await calm();
    const targets = await page.evaluate(async f => { gSheetClose?.(); await new Promise(r => setTimeout(r, 150)); try { window[f](); } catch (e) { return null; } await new Promise(r => setTimeout(r, 450)); const sh = document.querySelector('#g-sheet .g-sheet'); if (!sh) return null;
      const all = [sh, ...sh.querySelectorAll('*')].filter(e => { const c = getComputedStyle(e), r = e.getBoundingClientRect(); return /auto|scroll/.test(c.overflowY) && e.scrollHeight > e.clientHeight + 60 && r.height > 120 && r.top < innerHeight - 80 && r.bottom > 80; });
      return all.map((e, i) => { e.dataset.fp = i; e.scrollTop = Math.round((e.scrollHeight - e.clientHeight) / 2); const r = e.getBoundingClientRect(); const x = Math.round(r.left + r.width / 2), lo = Math.max(r.top, 60) + 20, hi = Math.min(r.bottom, innerHeight - 20) - 20;
        /* only points where this scroller is the nearest one under the finger (not a nested list or a sticky bar on top) */
        const mine = y => { let el = document.elementFromPoint(x, y); for (; el && el !== e; el = el.parentElement) { const c = getComputedStyle(el); if (/auto|scroll/.test(c.overflowY) && el.scrollHeight > el.clientHeight + 4) return false; if (/sticky|fixed/.test(c.position)) return false; } return el === e; };
        const ys = []; for (let y = lo; y <= hi; y += 10) if (mine(y)) ys.push(Math.round(y));
        return { i, x, top: ys[0], bot: ys[ys.length - 1], st: e.scrollTop }; }).filter(t => t.top != null && t.bot - t.top >= 140); }, f);
    if (!targets) continue; sheetsSeen++;
    for (const T of targets) { const get = () => page.evaluate(i => { const e = document.querySelector(`#g-sheet [data-fp="${i}"], #g-sheet .g-sheet[data-fp="${i}"]`); return e ? e.scrollTop : -1; }, T.i);
      const d = Math.min(170, T.bot - T.top); await finger(T.x, T.bot, -d); const s1 = await get(); await finger(T.x, T.top, d); const s2 = await get();
      if (s1 < 0 || s2 < 0 || !(s1 > T.st + 20 && s2 < s1 - 20)) bad.push(`sheet ${f}() scroller ${T.i}: ${T.st}→${s1}→${s2}${s1 < 0 || s2 < 0 ? ' (sheet closed)' : ''}`); } }
  await page.evaluate(() => gSheetClose?.());
  ok(`finger pass: every page/tab and ${sheetsSeen} sheets scroll both ways under a finger, no sheet drags closed`, bad.length === 0 && sheetsSeen >= 5, bad.slice(0, 6).join(' | '));
}
if (SHOTS) { // one frame in the middle of a swipe: old page leaving, new page arriving, nothing blank
  await page.evaluate(async () => { try { evoSnooze = true; closeEvo(); } catch (e) { } location.hash = 'social'; await new Promise(r => setTimeout(r, 400)); scrollTo(0, 0); swipeTab(1); await new Promise(r => setTimeout(r, 110)); });
  await page.screenshot({ path: path.join(SHOTS, `${ENGINE}-swipe-mid.png`) }); await page.waitForTimeout(600); }
if (SHOTS && canTouch) { // finger held 150 px into a drag, scrolled down: both tabs side by side
  const held = await page.evaluate(async () => { const wait = ms => new Promise(r => setTimeout(r, ms)), raf = () => new Promise(r => requestAnimationFrame(r));
    document.getElementById('lvs')?.remove(); location.hash = 'today'; await wait(300); location.hash = 'social'; await wait(500); scrollTo(0, 260); await wait(150);
    const W = innerWidth, y = innerHeight * 0.7, tgt = document.elementFromPoint(W / 2, y); if (!tgt || !tgt.closest('#view')) return false;
    const T = (type, x) => { const t = new Touch({ identifier: 2, target: tgt, clientX: x, clientY: y }); tgt.dispatchEvent(new TouchEvent(type, { touches: type === 'touchend' ? [] : [t], targetTouches: type === 'touchend' ? [] : [t], changedTouches: [t], bubbles: true, cancelable: true })); };
    T('touchstart', W / 2); for (let k = 1; k <= 8; k++) { T('touchmove', W / 2 - 150 * k / 8); await raf(); } await wait(300); T('touchmove', W / 2 - 151); await raf(); window.__held = () => T('touchend', W / 2 - 151); return true; });
  if (held) { await page.screenshot({ path: path.join(SHOTS, `${ENGINE}-drag-held.png`) }); await page.evaluate(() => window.__held()); await page.waitForTimeout(700); } }
if (SHOTS) for (const v of ['today', 'social', 'learn', 'gym', 'money', 'model', 'city']) {
  await page.evaluate(async v => { try { evoSnooze = true; closeEvo(); } catch (e) { } location.hash = v; await new Promise(r => setTimeout(r, 500)); scrollTo(0, 0); }, v); await page.waitForTimeout(500);
  await page.screenshot({ path: path.join(SHOTS, `${ENGINE}-${v}.png`) });
}
ok('no page errors', errors.length === 0, errors[0]);
await browser.close();
console.log(fails ? `${fails} check(s) failed` : 'all perf checks passed');
process.exit(fails ? 1 : 0);
