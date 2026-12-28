// b445: look at the app the way a phone shows it, on made-up data. Pictures of any pages or pop-ups, plus what is wrong with them:
// page errors, words under 12px, other typefaces, anything wider than the phone.
//   node tests/look.mjs --out DIR [--web web] [pages…|fn()…]      no names = every page
import pw from 'playwright'; import fs from 'node:fs'; import path from 'node:path';
const root = path.resolve(path.dirname(new URL(import.meta.url).pathname), '..'), av = process.argv.slice(2);
const opt = (k, d) => { const i = av.indexOf(k); if (i < 0) return d; const v = av[i + 1]; av.splice(i, 2); return v; };
const SY = +opt('--scroll', 0), OUT = opt('--out', '/tmp/look'), WEB = path.resolve(root, opt('--web', 'web')), H = +opt('--h', 0); fs.mkdirSync(OUT, { recursive: true });
const b = await pw.chromium.launch(process.env.PW_CHROME ? { executablePath: process.env.PW_CHROME } : {});
const ctx = await b.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 1, hasTouch: true });
await ctx.addInitScript(() => { window.claude = { use: () => new Promise(r => setTimeout(() => r(null), 800)) }; window.__noBootQuote = 1; });
await ctx.route('https://tega.test/**', async r => { const p = r.request().url().split('tega.test/')[1].split('?')[0] || 'app.html', f = p === 'fixture.js' ? path.join(root, 'tests/fixture.js') : path.join(WEB, p);
  fs.existsSync(f) ? await r.fulfill({ body: fs.readFileSync(f), contentType: p.endsWith('.html') ? 'text/html; charset=utf-8' : p.endsWith('.ttf') ? 'font/ttf' : 'application/javascript' }) : await r.fulfill({ status: 404, body: '' }); });
await ctx.route(/^https:\/\/(?!tega\.test)/, r => r.abort());
const page = await ctx.newPage(); let errs = []; page.on('pageerror', e => errs.push(String(e).slice(0, 200)));
await page.goto('https://tega.test/app.html');
await page.waitForFunction(() => typeof S !== 'undefined' && S && document.getElementById('view'), null, { timeout: 30000 }).catch(() => { console.log('NO BOOT', errs); process.exit(1); });
await page.waitForTimeout(1500); await page.addScriptTag({ url: 'https://tega.test/fixture.js' }); await page.evaluate(() => tegaFixture());
if (!process.env.OLDFIGHT) await page.evaluate(() => { R_().pairsFrom = weekShift(THIS_WEEK, -2); try { bustCache(); } catch (e) {} render(); });
if (process.env.PRE) await page.evaluate(js => { (0, eval)(js); _mVer++; render(); }, fs.readFileSync(process.env.PRE, 'utf8'));   /* PRE=file: made-up state on top of the fixture */
for (let i = 0; i < 4; i++) { try { await page.getByText('CONTINUE').first().click({ timeout: 700 }); await page.waitForTimeout(250); } catch { break; } }
await page.evaluate(() => { window.__base = new Set([...document.body.children, ...document.documentElement.children]); });
const list = av.length ? av : await page.evaluate(() => NAV_ORDER.concat(['week', 'quarter', 'year', 'vision', 'evolve', 'arena', 'map', 'market', 'hall', 'settings']).filter((v, i, a) => a.indexOf(v) === i));
for (const v of list) { errs = [];
  await page.evaluate(v => { try { gSheetClose(); } catch (e) {} try { evoSnooze = true; } catch (e) {} for (const e of [...document.body.children]) if (!window.__base.has(e) && e.id !== 'g-sheet') e.remove(); document.querySelectorAll('.modal,#evo,#lvs,.rw,#bt,#vsx,#trn,#vs-full').forEach(e => e.remove());
    if (/[(=]/.test(v)) { go('today'); eval(v); } else if (v === 'settings') { stMode = 'settings'; go('evolve'); render(); } else { if (v === 'evolve') stMode = 'progress'; go(v); render(); } scrollTo(0, 0); }, v).catch(e => errs.push('CALL ' + String(e).slice(0, 160)));
  if (SY) await page.evaluate(y => scrollTo(0, y), SY); await page.waitForTimeout(900); const sheet = /[(=]/.test(v), n = v.replace(/[^\w]+/g, '_').slice(0, 40);
  const bad = await page.evaluate(() => { const out = { small: new Map(), font: new Map(), wide: new Map() }, root = [...document.querySelectorAll('#g-sheet,.modal,#bt,#vsx,#trn,#vs-full')].filter(e => e.offsetWidth)[0] || document.getElementById('app');
    for (const e of root.querySelectorAll('*')) { if (e.closest('svg') || !e.offsetWidth) continue; const r = e.getBoundingClientRect(), cs = getComputedStyle(e), tag = (e.tagName.toLowerCase() + '.' + String(e.className).split(' ').slice(0, 2).join('.'));
      if (cs.visibility === 'hidden') continue; const own = [...e.childNodes].some(n => n.nodeType === 3 && n.textContent.trim()); let sc = false; for (let p = e.parentElement; p && p !== root; p = p.parentElement) if (/auto|scroll|hidden/.test(getComputedStyle(p).overflowX)) { sc = true; break; }
      if (!sc && r.right > innerWidth + 1) out.wide.set(tag, Math.round(r.right)); if (!own) continue;
      if (parseFloat(cs.fontSize) < 12) out.small.set(tag, cs.fontSize + ' ' + e.textContent.trim().slice(0, 14)); if (!/^"?Jersey 15/.test(cs.fontFamily)) out.font.set(tag, cs.fontFamily.slice(0, 20)); }
    return { small: [...out.small], font: [...out.font], wide: [...out.wide], h: document.documentElement.scrollHeight }; });
  if (process.env.EV) console.log(JSON.stringify(await page.evaluate(process.env.EV))); const full = !sheet && !SY && H !== 844; await page.screenshot({ path: path.join(OUT, n + '.png'), ...(full ? { fullPage: true, clip: { x: 0, y: 0, width: 390, height: Math.min(H || 2600, bad.h) } } : {}) });
  console.log(`${v} h${bad.h} small${bad.small.length} font${bad.font.length} wide${bad.wide.length}${errs.length ? ' ERR ' + errs.join(' | ') : ''}`, process.env.V ? JSON.stringify({ s: bad.small.slice(0, 40), f: bad.font.slice(0, 5), w: bad.wide.slice(0, 5) }) : ''); }
await b.close();
