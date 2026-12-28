// b368 · #45 visual regression. Screenshots every page and the main sheets on a made-up state (tests/fixture.js) at a fixed date,
// and compares them with the previous build's. A page that changed and is not named for this build in tests/shots-expect.txt
// stops the build. Never your data.
//   node tests/shots.mjs --out DIR [--base DIR] [--expect tests/shots-expect.txt]
import pw from 'playwright';
import fs from 'node:fs';
import path from 'node:path';
const root = path.resolve(path.dirname(new URL(import.meta.url).pathname), '..');
const arg = k => { const i = process.argv.indexOf(k); return i > 0 ? process.argv[i + 1] : null; };
const OUT = arg('--out') || '/tmp/shots', BASE = arg('--base'), EXPECT = arg('--expect') || path.join(root, 'tests/shots-expect.txt');
const APP = path.join(root, 'web/app.html'), WEB = path.join(root, 'web');
fs.mkdirSync(OUT, { recursive: true });
const browser = await pw.chromium.launch();
const ctx = await browser.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 1, hasTouch: true /* never isMobile here: app.html has no viewport tag, so the page was laid out ~2x too wide and phone problems were invisible */, reducedMotion: 'reduce' });
await ctx.addInitScript(() => { let s = 1234567; Math.random = () => ((s = (s * 1103515245 + 12345) & 0x7fffffff) / 0x80000000); });   // b428: the same 'random' sparkles every run, so a page only differs when it really changed
await ctx.addInitScript(() => { if (!window.claude) window.claude = { use: () => new Promise(r => setTimeout(() => r(null), 800)) }; window.__noBootQuote = 1; });
await ctx.route('https://tega.test/**', async r => {
  const p = r.request().url().split('tega.test/')[1].split('?')[0] || 'app.html';
  const f = p === 'app.html' ? APP : p === 'fixture.js' ? path.join(root, 'tests/fixture.js') : path.join(WEB, p);
  if (fs.existsSync(f)) await r.fulfill({ body: fs.readFileSync(f), contentType: p.endsWith('.html') ? 'text/html; charset=utf-8' : 'application/javascript' }); else await r.fulfill({ status: 404, body: '' });
});
await ctx.route(/^https:\/\/(?!tega\.test)/, r => r.abort());
const page = await ctx.newPage(); const errors = []; page.on('pageerror', e => errors.push(String(e).slice(0, 160)));
await page.clock.install({ time: new Date('2026-12-10T11:59:00') });   // b438: a controlled clock — timers move only when the test says, so a slow build machine draws the same frame
await page.goto('https://tega.test/app.html');
await page.waitForFunction(() => typeof S !== 'undefined' && S && document.getElementById('view'), null, { timeout: 30000 }); await page.waitForTimeout(1500);
await page.addScriptTag({ url: 'https://tega.test/fixture.js' }); await page.evaluate(() => tegaFixture());
for (let i = 0; i < 4; i++) { try { await page.getByText('CONTINUE').first().click({ timeout: 800 }); await page.waitForTimeout(250); } catch { break; } }
await page.clock.pauseAt(new Date('2026-12-10T12:00:00'));
await page.addStyleTag({ content: '*,*::before,*::after,#app#app *,#app#app *::before,#app#app *::after{animation:none!important;transition:none!important;caret-color:transparent!important} .hp-i,#bootq,#toast,.toast,#confetti{display:none!important} #g-sheet .rp-h small{visibility:hidden!important} #app .fc-i{visibility:hidden!important}' });
const views = await page.evaluate(() => (typeof NAV_ORDER !== 'undefined' ? NAV_ORDER.slice() : []).concat(['week', 'quarter', 'year', 'vision', 'evolve']).filter((v, i, a) => a.indexOf(v) === i));
const sheets = [['sheet-stats', 'statSheetOpen()'], ['sheet-quests', 'questLogOpen()'], ['sheet-bestiary', 'bossAll()'], ['sheet-season', 'seasonOpen()'], ['sheet-vault', 'worldVault()'], ['sheet-hall', 'gSheetLive(trophiesBody)'], ['sheet-report', 'reportOpen()']];
const names = [];
const snap = async n => { await page.clock.runFor(400); await page.waitForTimeout(400); await page.waitForFunction(() => [...document.images].every(i => i.complete) && !document.querySelector('#g-sheet.loading, .ps-load'), null, { timeout: 4000, polling: 100 }).catch(() => {}); await page.waitForTimeout(500); await page.clock.runFor(1200); await page.waitForTimeout(n.startsWith('sheet-') ? 700 : 0); await page.screenshot({ path: path.join(OUT, n + '.png') }); names.push(n); };
for (const v of views) { await page.evaluate(v => { try { gSheetClose(); } catch (e) {} try { evoSnooze = true; } catch (e) {} document.querySelectorAll('.modal,#evo,#lvs,.rw,#bt,#vsx,#trn,#vs-full').forEach(e => e.remove()); go(v); render(); scrollTo(0, 0); }, v); await snap('page-' + v); }
for (const [n, fn] of sheets) { await page.evaluate(f => { try { gSheetClose(); } catch (e) {} try { evoSnooze = true; } catch (e) {} document.querySelectorAll('.modal,#evo,#lvs,.rw,#bt,#vsx,#trn,#vs-full').forEach(e => e.remove()); go('today'); return eval(f); }, fn).catch(() => {}); await snap(n); }
const build = (fs.readFileSync(path.join(root, 'web/src/js/000-seed.js'), 'utf8').match(/const BUILD='([^']+)'/) || [])[1] || '';
console.log(`shots: ${names.length} (${build})${errors.length ? ' · page errors: ' + errors.join(' | ') : ''}`);
if (!BASE || !fs.existsSync(BASE)) { await browser.close(); console.log('no previous shots — these become the reference'); process.exit(0); }
// expected changes for this build: lines like  "b368: page-settings, sheet-report"
const expect = new Set((fs.existsSync(EXPECT) ? fs.readFileSync(EXPECT, 'utf8') : '').split('\n').filter(l => l.startsWith(build + ':')).flatMap(l => l.split(':')[1].split(',').map(s => s.trim())).filter(Boolean));
// compare in the browser (no extra packages): pixels whose colour moved more than 40 count; up to 50 of them is noise
const cmp = await browser.newPage();
const differ = async (a, b) => cmp.evaluate(async ([x, y]) => { const load = async s => { const im = await createImageBitmap(await (await fetch('data:image/png;base64,' + s)).blob()); const c = new OffscreenCanvas(im.width, im.height), g = c.getContext('2d'); g.drawImage(im, 0, 0); return [im.width, im.height, g.getImageData(0, 0, im.width, im.height).data]; };
  const [w1, h1, A] = await load(x), [w2, h2, B] = await load(y); if (w1 !== w2 || h1 !== h2) return 1e9; let n = 0; for (let i = 0; i < A.length; i += 4) if (Math.max(Math.abs(A[i] - B[i]), Math.abs(A[i + 1] - B[i + 1]), Math.abs(A[i + 2] - B[i + 2])) > 40) n++; return n; }, [fs.readFileSync(a).toString('base64'), fs.readFileSync(b).toString('base64')]);
let surprise = 0;
for (const n of names) { const b = path.join(BASE, n + '.png'); if (!fs.existsSync(b)) { console.log(`+ ${n} (new)`); continue; }
  const d = await differ(b, path.join(OUT, n + '.png')); if (d <= 50) continue;
  if (expect.has(n) || expect.has('*')) console.log(`~ ${n} changed (expected)`); else { console.log(`✗ ${n} changed (${d > 1e8 ? 'size' : d + ' px'}) — not expected for ${build}`); surprise++; } }
await browser.close();
console.log(surprise ? `${surprise} page(s) changed without being expected — add them to tests/shots-expect.txt as "${build}: …" if intended` : 'no surprise changes');
process.exit(surprise ? 1 : 0);
