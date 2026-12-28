// b442 · App Store phase 2 gate: a brand-new account plays a made-up week with no errors.
// Boots the app from nothing (empty account in the cloud, empty phone), checks that nobody else's data is in it, does the four
// first-day quests, then plays 8 days with a reload each morning, opening every page and every no-argument sheet on day 1 and day 8.
//   node tests/fresh.mjs [--shots DIR]
import pw from 'playwright';
import fs from 'node:fs';
import path from 'node:path';
const root = path.resolve(path.dirname(new URL(import.meta.url).pathname), '..'), wi = process.argv.indexOf('--web'), WEB = wi > 0 ? path.resolve(process.argv[wi + 1]) : path.join(root, 'web');
const PUB = process.argv.includes('--public'), SEEN = [], DENY = PUB ? [...Object.values(JSON.parse(fs.readFileSync(path.join(root, 'config/public-deny.json'), 'utf8'))), 'cs:Bench (?:session|photo)|\\bDATUM\\b|\\bMODELING\\b', 'Instagram|Gmail|bank feed|bank of america', 'cs:\\bORD\\b|\\bLGA\\b'].map(s => s.startsWith('cs:') ? new RegExp(s.slice(3)) : new RegExp(s, 'i')) : [];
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
const tidy = () => page.evaluate(() => { try { gSheetClose(); } catch (e) {} try { evoSnooze = true; } catch (e) {} document.querySelectorAll('.modal,#evo,#lvs,.rw,#bt,#vsx,#trn,#vs-full').forEach(e => e.remove()); });
const shot = async n => { if (SHOTS) { await page.waitForTimeout(700); await page.screenshot({ path: path.join(SHOTS, n + '.png') }); } };
const look = async where => { if (!PUB) return; const t = await page.evaluate(() => document.body.innerText + ' ' + [...document.querySelectorAll('[aria-label],[placeholder],[title]')].map(e => [e.ariaLabel, e.placeholder, e.title].join(' ')).join(' ')); for (const re of DENY) { const m = re.exec(t); if (m) SEEN.push(`${where}: “${t.slice(Math.max(0, m.index - 30), m.index + 40).replace(/\s+/g, ' ')}”`); } };
const sweep = async tag => { const n0 = errors.length, bad = [];
  const views = await page.evaluate(() => NAV_ORDER.concat(['week', 'quarter', 'year', 'vision', 'evolve'], Object.keys(AREA_VIEW), ['deadlines', 'trophies', 'bosses', 'city']).filter((v, i, a) => a.indexOf(v) === i));
  for (const v of views) { const n = errors.length; await page.evaluate(v => { go(v); render(); scrollTo(0, 0); }, v).catch(e => bad.push(v + ': ' + e.message.slice(0, 120))); await page.waitForTimeout(150); if (errors.length > n) bad.push(v + ': ' + errors[n]); await look(v); await shot(tag + '-page-' + v); }
  const sheets = await page.evaluate(() => Object.keys(window).filter(k => /(Open|Sheet|Library|More)$/.test(k) && typeof window[k] === 'function' && window[k].length === 0));
  for (const s of sheets) { await page.evaluate(() => go('today')); const n = errors.length; await page.evaluate(async s => { await window[s](); }, s).catch(e => bad.push(s + ': ' + e.message.slice(0, 120))); await page.waitForTimeout(80); await look(s); if (errors.length > n) bad.push(s + ': ' + errors[n]); await tidy(); }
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
await tap('Tell us your name'); await shot('name'); await page.fill('#su-n', 'Ada Lamp'); await page.getByText('THAT’S ME').click(); await page.waitForTimeout(300);
ok('name quest', await page.evaluate(() => heroName() === 'Ada Lamp' && !!S.setup.q.name) && /1 of 4/.test(await card()));
await tap('Choose your look'); await page.locator('.su-lk button').nth(9).click(); await page.waitForTimeout(200); await shot('look'); await page.getByText('KEEP THIS LOOK').click(); await page.waitForTimeout(300);
ok('look quest: the camp walker and the portrait both change', await page.evaluate(() => S.me.look === 'town3' && PXW.me_walk === PXW.town3_se_walk && avatarSVG(1).includes(PXW.town3_se_walk.src)) && /2 of 4/.test(await card()));
await card(); await tap('Set your first goal'); await shot('goal'); await page.locator('.su-g button', { hasText: 'Read most days' }).click(); await page.waitForTimeout(200); await page.getByText('SET THIS GOAL').click(); await page.waitForTimeout(300);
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
if (PUB) {   // b443: the public app's own pages do real work
  const m = await page.evaluate(async () => { const r = {}, w = ms => new Promise(z => setTimeout(z, ms)), x0 = computeXP(), T = TODAY, us = T.slice(5, 7) + '/' + T.slice(8) + '/' + T.slice(0, 4);
    go('money'); await w(100); const f = document.querySelector('form[onsubmit*=pubSpend]'); f.t.value = 'Coffee'; f.a.value = '4.50'; f.requestSubmit(); const t = S.money.budget.txns.find(t => t.desc === 'Coffee'); r.spend = !!t && t.amt === -4.5 && ensureDay(TODAY).habits.expense === true;
    const b = document.querySelector('form[onsubmit*=pubBudgetSet]'); b.w.value = '100'; b.requestSubmit(); await w(100); r.budget = pubWeekly() === 100 && /\$96 left|\$95 left/.test(document.getElementById('view').innerText);
    const rd = c => csvToTxns(c).txns || [], sum = L => +L.reduce((s, t) => s + t.amt, 0).toFixed(2);
    const A = rd(`Account,123\n\nDate,Description,Amount,Running Bal.\n${us},"GROCERY, MAIN ST",-20.00,100\n${us},PAYROLL,500.00,600\n${us},BUS,-2.50,597`); r.signed = A.length === 3 && sum(A) === 477.5 && A[0].d === T && A[0].desc === 'GROCERY, MAIN ST';
    const B = rd(`Transaction Date,Posted Date,Card No.,Description,Category,Debit,Credit\n${T},${T},1,TAQUERIA,Dining,12.00,\n${T},${T},1,REFUND SHOP,Merch,,5.00`); r.debitCredit = B.length === 2 && B[0].amt === -12 && B[1].amt === 5;
    const C = rd(`Trans. Date,Post Date,Description,Amount,Category\n${us},${us},SHOES,60.00,Merch\n${us},${us},LUNCH,9.00,Dining\n${us},${us},PAYMENT THANK YOU,-50.00,Payment`); r.cardPositive = C.length === 3 && C[0].amt === -60 && C[2].amt === 50;
    const E = rd(`Date;Payee;Paid out;Paid in\n25/12/2026;Cinema;8.00;\n26/12/2026;Gift;;30.00`); r.dayFirst = E.length === 2 && E[0].d === '2026-12-25' && E[0].amt === -8 && E[1].amt === 30;
    pubCsvRead(`Date,Description,Amount\n${us},BOOKSHOP,-15.00\n${us},BUS,-3.00`); await w(100); r.preview = /Does this look right/.test(document.getElementById('g-sheet').innerText) && !S.money.budget.txns.some(t => t.desc === 'BOOKSHOP'); pubCsvSave(); const n = S.money.budget.txns.length; pubCsvRead(`Date,Description,Amount\n${us},BOOKSHOP,-15.00\n${us},BUS,-3.00`); pubCsvSave(); r.noTwice = S.money.budget.txns.length === n && S.money.budget.txns.filter(t => t.desc === 'BOOKSHOP').length === 1;
    r.junk = !!csvToTxns('hello').err;
    go('content'); await w(100); const p = document.querySelector('form[onsubmit*=pubPost]'); p.t.value = 'First song'; p.requestSubmit(); r.post = S.logs.some(l => l.kind === 'post' && l.a === 'First song');
    go('model'); await w(100); const g = document.querySelector('.gg-f'); g.t.value = 'Logo for Sam'; g.requestSubmit(); gigNext(gigsL()[0].id); r.gig = gigsL()[0].st === 'pitched';
    go('datum'); await w(100); const j = document.querySelector('form[onsubmit*=pjNew]'); j.n.value = 'Birdhouse'; j.requestSubmit(); r.project = projL().some(x => x.name === 'Birdhouse');
    const asked = [], nk = window.native; window.native = { health: async () => (asked.push('health'), { ok: false }), calendar: async () => (asked.push('cal'), { ok: false }), locate: async () => (asked.push('loc'), '0,0'), haptic() {} }; await nativeSync(); r.asksNothing = !asked.length && !(S.travel && S.travel.on); modSet('health', true); await w(100); r.asksWhenOn = asked.join() === 'health'; modSet('health', false); gSheetClose(); window.native = nk;
    r.noDead = !['bankAsk', 'vModel', 'vDatum', 'igCard', 'vMoneyTaxes'].some(k => typeof window[k] === 'function'); r.xp = computeXP() >= x0; go('today'); return r; });
  ok('public pages: spending, budget, four bank layouts, preview, no doubles, post, gig, project', Object.values(m).every(x => x === true), JSON.stringify(m)); await tidy();
  // b444: AI, reminders, Health writing and the calendar all wait for a yes
  const g = await page.evaluate(async () => { const r = {}, w = ms => new Promise(z => setTimeout(z, ms)), sent = [], lib = pubAiGate({ json: async p => (sent.push(p), { ok: 1 }) }), sheet = () => document.getElementById('ai-ask'); delete S.ai;
    const a = lib.json('hello').then(() => 'sent', () => 'blocked'); await w(50); r.asksFirst = !!sheet() && !sent.length && /Anthropic/.test(sheet().innerText) && /Apple Health/.test(sheet().innerText) && !!sheet().querySelector('a[href$="/privacy.html"]');
    document.getElementById('ai-no').click(); r.noMeansNo = (await a) === 'blocked' && !sent.length && !sheet(); const b = lib.json('hello').then(() => 'sent', () => 'blocked'); await w(50); document.getElementById('ai-yes').click(); r.yesSends = (await b) === 'sent' && sent.length === 1 && S.ai.ok === 1;
    await lib.json('again'); r.asksOnce = !sheet() && sent.length === 2; pubAiSet(false); const c = lib.json('x').then(() => 'sent', () => 'blocked'); await w(50); r.canTurnOff = !!sheet() && sent.length === 2; document.getElementById('ai-no').click(); await c;
    const nk = window.native, ck = window.claude, L = []; localStorage.removeItem('tega-cal'); localStorage.removeItem('tega-hw'); localStorage.removeItem('tega-remind'); window.claude = { ...ck, native: true }; window.native = new Proxy({}, { get: (t, k) => k === 'account' ? { email: () => 'robin@example.com' } : k === 'then' ? undefined : (...a) => { L.push([k, ...a]); return Promise.resolve(k === 'notif' ? (a[0] ? 'granted' : 'prompt') : null); } });
    phoneSync(); await w(1700); r.calendarOff = !L.some(x => x[0] === 'calendarSync') && L.some(x => x[0] === 'badge'); r.healthWriteOff = !hwOn(); L.length = 0; (S.dl ||= []).push({ id: 'zz', d: addDays(TODAY, 3), text: 'made-up', type: 'other', done: '' }); await pubRemindAsk(); r.remindAsksNicely = /Want a reminder/.test(document.getElementById('g-sheet')?.innerText || '') && !L.some(x => x[0] === 'notif' && x[1]); await pubRemindOn(); r.remindAfterYes = L.some(x => x[0] === 'notif' && x[1] === true) && L.some(x => x[0] === 'syncReminders');
    pubCsvOpen(); r.helpReachable = !!document.querySelector('#g-sheet [data-hx]'); gSheetClose(); const h = vSettings(); r.settings = /privacy\.html/.test(h) && /support\.html/.test(h) && /Delete account/.test(h) && !/Private data/.test(h) && /Turn on reminders/.test(h); S.dl = S.dl.filter(x => x.id !== 'zz'); window.native = nk; window.claude = ck; gSheetClose(); r.portrait = !Object.keys(window.PXL || {}).length && !Object.keys(window.DLOGO || {}).length && !Object.keys(PXA).some(k => /^mood_/.test(k)); return r; });
  ok('permissions: AI, reminders, calendar and Health writing wait for a yes; privacy links; no portrait of anyone', Object.values(g).every(x => x === true), JSON.stringify(g)); await tidy(); }
const z = await page.evaluate(() => ({ days: Object.keys(S.days).length, lv: levelFor(computeXP()), xp: computeXP(), kr: S.quarters[THIS_Q].objectives[0].krs[0].current })); console.log('  after 8 days:', JSON.stringify(z));
ok('all eight days are saved', z.days >= 8 && z.kr === 7); await sweep('day 8');
if (PUB) ok('nothing personal on any screen', !SEEN.length, [...new Set(SEEN)].join('\n    '));
ok('no page errors at all', !errors.length, [...new Set(errors)].slice(0, 5).join(' | '));
await browser.close(); console.log(fails ? `\n${fails} check(s) failed` : '\nfresh player: all good'); process.exit(fails ? 1 : 0);
