// b442 · App Store phase 2 gate: a brand-new account plays a made-up week with no errors.
// Boots the app from nothing (empty account in the cloud, empty phone), checks that nobody else's data is in it, does the four
// first-day quests, then plays 8 days with a reload each morning, opening every page and every no-argument sheet on day 1 and day 8.
//   node tests/fresh.mjs [--shots DIR]
import pw from 'playwright';
import fs from 'node:fs';
import path from 'node:path';
const root = path.resolve(path.dirname(new URL(import.meta.url).pathname), '..'), WEB = path.join(root, 'web');
const si = process.argv.indexOf('--shots'), SHOTS = si > 0 ? process.argv[si + 1] : null; if (SHOTS) fs.mkdirSync(SHOTS, { recursive: true });
let fails = 0; const ok = (n, c, x = '') => { console.log(`${c ? '✓' : '✗'} ${n}${x && !c ? ' — ' + x : ''}`); if (!c) fails++; };
const browser = await pw.chromium.launch(process.env.PW_CHROME ? { executablePath: process.env.PW_CHROME } : {});
const ctx = await browser.newContext({ viewport: { width: 390, height: 844 }, hasTouch: true, reducedMotion: 'reduce' });
// a made-up cloud: one empty account, kept in this browser so a reload finds what was saved
await ctx.addInitScript(() => { const K = 'fake-cloud', all = () => JSON.parse(localStorage.getItem(K) || '{}');
  const doc = p => ({ get: async () => { const v = all()[p]; return { exists: v !== undefined, data: () => v }; }, set: async v => { const o = all(); o[p] = v; localStorage.setItem(K, JSON.stringify(o)); }, update: async v => { const o = all(); o[p] = { ...(o[p] || {}), ...v }; localStorage.setItem(K, JSON.stringify(o)); }, delete: async () => { const o = all(); delete o[p]; localStorage.setItem(K, JSON.stringify(o)); }, onSnapshot: () => () => {} });
  const col = () => { const q = { onSnapshot: () => () => {}, get: async () => ({ docs: [], forEach() {} }), where: () => q, orderBy: () => q, limit: () => q, doc: x => doc('c/' + x), add: async () => ({ id: 'x' }) }; return q; };
  window.claude = { use: async n => n === 'db' ? { doc, collection: col } : null }; window.__noBootQuote = 1; window.open = () => null; });
await ctx.route('**/*', async r => { const u = r.request().url(); if (!u.startsWith('https://tega.test/')) return r.abort();
  const p = u.split('tega.test/')[1].split('?')[0] || 'app.html', f = path.join(WEB, p);
  if (fs.existsSync(f)) await r.fulfill({ body: fs.readFileSync(f), contentType: p.endsWith('.html') ? 'text/html; charset=utf-8' : p.endsWith('.js') ? 'application/javascript' : undefined }); else await r.fulfill({ status: 404, body: '' }); });
const page = await ctx.newPage(); page.setDefaultTimeout(6000); const errors = []; page.on('pageerror', e => errors.push(String(e).slice(0, 200))); page.on('dialog', d => d.dismiss().catch(() => {}));
const boot = async () => { await page.goto('https://tega.test/app.html'); await page.waitForFunction(() => typeof S !== 'undefined' && dbReady && document.getElementById('view'), null, { timeout: 30000 }); await page.waitForTimeout(1500); await tidy(); };
const tidy = () => page.evaluate(() => { try { gSheetClose(); } catch (e) {} try { evoSnooze = true; } catch (e) {} document.querySelectorAll('.modal,#evo,#lvs,.rw,#bt,#vs-full').forEach(e => e.remove()); });
const shot = async n => { if (SHOTS) { await page.waitForTimeout(700); await page.screenshot({ path: path.join(SHOTS, n + '.png') }); } };
const sweep = async tag => { const n0 = errors.length, bad = [];
  const views = await page.evaluate(() => NAV_ORDER.concat(['week', 'quarter', 'year', 'vision', 'evolve']).filter((v, i, a) => a.indexOf(v) === i));
  for (const v of views) { const n = errors.length; await page.evaluate(v => { go(v); render(); scrollTo(0, 0); }, v).catch(e => bad.push(v + ': ' + e.message.slice(0, 120))); await page.waitForTimeout(150); if (errors.length > n) bad.push(v + ': ' + errors[n]); await shot(tag + '-page-' + v); }
  const sheets = await page.evaluate(() => Object.keys(window).filter(k => /(Open|Sheet|Library|More)$/.test(k) && typeof window[k] === 'function' && window[k].length === 0));
  for (const s of sheets) { await page.evaluate(() => go('today')); const n = errors.length; await page.evaluate(async s => { await window[s](); }, s).catch(e => bad.push(s + ': ' + e.message.slice(0, 120))); await page.waitForTimeout(80); if (errors.length > n) bad.push(s + ': ' + errors[n]); await tidy(); }
  ok(`${tag}: ${views.length} pages and ${sheets.length} sheets open with no errors`, !bad.length && errors.length === n0, bad.slice(0, 8).join(' | ')); };

await page.clock.install({ time: new Date('2027-02-08T09:00:00') });   // a Monday mid-season
await boot();
const a = await page.evaluate(() => ({ xp: computeXP(), lv: levelFor(computeXP()), gold: goldNow(), chests: chestsWaiting().length, wins: S.wins.length, checks: S.money.checks.length, people: (S.circle?.people || []).length + (S.circle?.ev || []).length, dl: S.dl.length, miles: S.vision.milestones.length, objs: S.quarters[THIS_Q].objectives.length, datum: S.datum.designs.length + S.datum.prototypes.length + S.datum.expenses.length, fx: rpgFx(TODAY).filter(f => !f.b).length }));
ok('a new account starts at level 1 with nothing in it', a.lv === 1 && Object.entries(a).every(([k, v]) => k === 'lv' || v === 0), JSON.stringify(a));
ok('no weekly quest from anyone’s job', await page.evaluate(() => !/casting|outreach|datum|bench|clients/i.test(JSON.stringify(S.weeklyTemplate))));
ok('no one else’s history is offered', await page.evaluate(() => { go('today'); return !/history is here|rescue/i.test(document.getElementById('view').innerText); }));
ok('the portrait is a townsperson, not the drawn one', await page.evaluate(() => /look-av/.test(avatarSVG(1, 'neutral', 72)) && !!document.querySelector('.pfp-sm .look-av')));
const card = () => page.evaluate(() => { go('today'); render(); const c = document.querySelector('.su-c'); return c ? c.innerText.replace(/\s+/g, ' ') : ''; });
await page.waitForTimeout(3500); ok('no finale for a season before they joined', !(await page.$('#swr')));
ok('the first-day quests are on Camp', /0 of 4/.test(await card())); await shot('camp-new');
const tap = async t => { await page.locator('.su-c button', { hasText: t }).click(); await page.waitForTimeout(500); };
await tap('Tell the Keeper'); await shot('name'); await page.fill('#su-n', 'Ada Lamp'); await page.getByText('THAT’S ME').click(); await page.waitForTimeout(300);
ok('name quest', await page.evaluate(() => heroName() === 'Ada Lamp' && !!S.setup.q.name) && /1 of 4/.test(await card()));
await tap('Choose your look'); await page.locator('.su-lk button').nth(3).click(); await page.waitForTimeout(200); await shot('look'); await page.getByText('KEEP THIS LOOK').click(); await page.waitForTimeout(300);
ok('look quest: the camp walker and the portrait both change', await page.evaluate(() => S.me.look === 'town3' && PXW.me_walk === PXW.town3_se_walk && avatarSVG(1).includes(PXW.town3_se_walk.src)) && /2 of 4/.test(await card()));
await card(); await tap('Set your first goal'); await shot('goal'); await page.locator('.su-g button', { hasText: 'Read most days' }).click(); await page.waitForTimeout(200); await page.getByText('CARRY THIS ONE').click(); await page.waitForTimeout(300);
ok('goal quest: one goal with a number that fits the season', await page.evaluate(() => { const o = S.quarters[THIS_Q].objectives; return o.length === 1 && o[0].krs[0].src === 'habit:read' && o[0].krs[0].target >= 1 && o[0].krs[0].target <= suGoalDays(); }) && /3 of 4/.test(await card())); await shot('camp-3of4');
await page.evaluate(() => { ensureDay(TODAY).habits.read = true; commit(); }); await page.waitForTimeout(300);
ok('ticking a card finishes the fourth quest and the list leaves', (await card()) === '' && await page.evaluate(() => !!S.setup.done && Object.keys(S.setup.q).length === 4));
ok('the goal counts what was logged', await page.evaluate(() => S.quarters[THIS_Q].objectives[0].krs[0].current === 1));
await page.evaluate(() => { render(); }); const xp1 = await page.evaluate(() => computeXP());
await tidy(); await sweep('day 1');
let last = xp1, drop = '';
for (let i = 1; i <= 7; i++) { await page.waitForTimeout(900); await page.clock.setSystemTime(new Date(2027, 1, 8 + i, 9, 0, 0)); await boot();
  const r = await page.evaluate(i => { const d = ensureDay(TODAY); d.checkin = { feel: 1 + i % 3 }; d.habits.gym = i % 2 === 1; d.habits.read = i !== 4; d.habits.journal = i % 3 === 0; d.top3 = [0, 1, 2].map(j => ({ text: 'made-up task ' + j, track: '', done: j <= i % 3 })); commit(); return { days: Object.keys(S.days).length, xp: computeXP(), name: heroName(), card: !!document.querySelector('.su-c') }; }, i); await page.waitForTimeout(300);
  if (r.xp < last) drop += ` day ${i + 1}: ${last}→${r.xp}`; if (r.name !== 'Ada Lamp' || r.card) drop += ` day ${i + 1}: name ${r.name}, card ${r.card}`; last = r.xp; await tidy(); }
ok('a week of play: XP only grows, the name stays, the quests stay done', !drop, drop);
const z = await page.evaluate(() => ({ days: Object.keys(S.days).length, lv: levelFor(computeXP()), xp: computeXP(), kr: S.quarters[THIS_Q].objectives[0].krs[0].current })); console.log('  after 8 days:', JSON.stringify(z));
ok('all eight days are saved', z.days >= 8 && z.kr === 7); await sweep('day 8');
ok('no page errors at all', !errors.length, [...new Set(errors)].slice(0, 5).join(' | '));
await browser.close(); console.log(fails ? `\n${fails} check(s) failed` : '\nfresh player: all good'); process.exit(fails ? 1 : 0);
