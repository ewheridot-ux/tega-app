// Phone-feel checks on a real-sized state: render time per page, page never blank on swipe, one #view, Life look, avatar paint.
// Prints numbers only — never data.   PW_ENGINE=webkit|chromium  node tests/perf.mjs [app.html] [--shots DIR]
import pw from 'playwright';
import fs from 'node:fs';
import path from 'node:path';

const root = path.resolve(path.dirname('/home/claude/tega-app/tests/x'), '..');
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
await page.evaluate(()=>{ window.confetti=()=>{}; window.hitShow=()=>{}; window.hitFly=()=>{}; });
await page.addScriptTag({ url: 'https://tega.test/fixture.js' });
await page.evaluate(() => tegaFixture());
await page.evaluate(async () => { try{evoSnooze=true;closeEvo();}catch(e){} location.hash='today'; await new Promise(r=>setTimeout(r,500)); document.getElementById('lvs')?.remove(); window.lvsClose=()=>{}; });
const body = await import(process.env.BODY); await body.default(page);
console.log('errors', errors.slice(0,5));
await browser.close();
