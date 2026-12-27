// The economy check (b408). Simulates a year (2027) for three made-up players — light, typical, strong — on the real game rules,
// then checks that what the game sells and gives fits what each one earns over the season timeline.
//   node tests/econ.mjs [app.html] [--json out.json]
// Run it whenever an update adds or changes a reward, price, drop rate, unlock or anything gold buys (CLAUDE.md "Economy & timeline").
import { chromium } from 'playwright';
import fs from 'node:fs';
import path from 'node:path';

const root = path.resolve(path.dirname(new URL(import.meta.url).pathname), '..');
const args = process.argv.slice(2), ji = args.indexOf('--json'), jsonOut = ji >= 0 ? args.splice(ji, 2)[1] : null;
const APP = path.resolve(args[0] || path.join(root, 'web/app.html')), WEB = path.join(root, 'web');
let fails = 0;
const ok = (name, cond, extra = '') => { console.log(`${cond ? '✓' : '✗'} ${name}${extra ? ' — ' + extra : ''}`); if (!cond) fails++; };
const browser = await chromium.launch(process.env.PW_CHROME ? { executablePath: process.env.PW_CHROME } : {});

async function year(p) {
  const page = await browser.newPage({ viewport: { width: 390, height: 844 } });
  await page.route('https://tega.test/**', async r => { const f0 = r.request().url().split('tega.test/')[1].split('?')[0] || 'app.html', f = f0 === 'app.html' ? APP : path.join(WEB, f0);
    if (fs.existsSync(f)) await r.fulfill({ body: fs.readFileSync(f), contentType: f0.endsWith('.html') ? 'text/html; charset=utf-8' : undefined }); else await r.fulfill({ status: 404, body: '' }); });
  await page.clock.setSystemTime(new Date('2027-12-31T21:00:00-05:00'));
  await page.goto('https://tega.test/app.html'); await page.waitForTimeout(2500);
  const res = await page.evaluate(p => {
    let seed = 12345; const rnd = () => ((seed = (seed * 1103515245 + 12345) % 2147483648) / 2147483648);
    const R = R_(); S.days = {}; S.weeks = {}; S.wins = []; S.quests = []; R.played = {}; R.chests = {}; R.loot = []; R.spent = []; R.armorFrom = '2027-W01'; R.econFrom = '2026-W52'; R.pairsFrom = '2027-W01'; R.leanFrom = '2027-01-01'; R.honestFrom = '2027-01-01'; R.v4From = '2027-01-04'; R.tnFrom = '2027-W01'; R.n3 = {}; R.k6From = '2027-01-01'; R.k6Wk = '2027-W01'; R.k6w = {}; R.k6c = {}; R.q5From = '2027-W01'; R.q5 = {}; R.st5 = {}; R.evFrom = '2027-W01'; R.cl3 = { cur: 'titan', wk: {}, gw: {} }; let GRX = {}; grNow = () => GRX;   // b453: stars, a class and clothes from the first week; b419: the nightly turn and the lean game run all of 2027   // as on the phone: the cutover lands before the year, so every 2027 season is under the new rules R.looks = { own: [], back: 'classic', skin: '' };
    try { G_().sessions = []; } catch (e) {}
    const habits = S.habits.map(h => h.id), months = [], bump = () => { window._mVer = (window._mVer || 0) + 1; };
    let d = '2027-01-01', wkSeen = new Set(), kills = 0, wks = 0;
    while (d <= '2027-12-31') {
      const D = ensureDay(d), on = x => rnd() < x;
      D.top3 = [0, 1, 2].map(j => ({ text: 'task ' + j, track: ['grillz', 'modeling', 'datum'][j], done: on(p) }));
      D.habits = {}; habits.forEach(h => D.habits[h] = on(p * .9));
      if (on(Math.min(1, p + .15))) D.checkin = { at: '08:00', feel: 1 + Math.floor(rnd() * 4), sleep: Math.floor(rnd() * 5) };
      if (on(p - .1)) D.close = { at: '22:00', feel: 1 + Math.floor(rnd() * 4) };
      if (on(p * .5)) S.wins.push({ d, text: 'win' });
      if (on(p * .45)) try { G_().sessions.push({ id: 's' + d, d, t0: 0, t1: 3e6, name: 'sim', mode: 'push', ex: [{ x: Object.keys(GX)[0], sets: [{ w: 50, r: 8, t: 'n', ok: true }] }], prs: [] }); } catch (e) {}
      const w = isoWeek(d);
      if (parseD(d).getDay() === 0) { const wk = ensureWeek(w); for (const it of weekInits(w)) { wk.inits[it.id] = on(p); if (wk.inits[it.id]) (wk.initAt ||= {})[it.id] = addDays(d, -(hashN(w + it.id) % 7)); } if (on(p)) wk.review = { done: true, grade: p > .8 ? 'A' : p > .6 ? 'B' : 'C' }; }
      d = addDays(d, 1);
      if (d.slice(8) === '01' || d > '2027-12-31') { bump();
        const st = Object.fromEntries(st5All().map(s => [s.k, s.pts]));   // b450: the stats earned so far
        for (const x of [...new Set(Object.keys(S.days).map(k => isoWeek(k)))].filter(x => !wkSeen.has(x) && weekMonday(x) <= addDays(d, -7))) {
          const m0 = weekMonday(x), seen = {}; let t = 0;
          if (p3On(x)) { R.st5[x] = st; R.q5[x] = { ids: weekInits(x).slice(0, RULES.shields).map(i => i.id) }; { const mo = +m0.slice(5, 7), g = mo < 3 ? 0 : mo < 7 ? 1 : p > .8 ? 3 : 2; GRX = {}; AREAS.slice(0, p > .8 ? 6 : p > .6 ? 5 : 3).forEach(a => g && (GRX[a.k] = g)); R.cl3.wk[x] = 'titan'; R.cl3.gw[x] = { ...GRX }; } let clU = false; bump(); try { rl3().wk[x] = relicsEq(); bump(); } catch (e) { }   // b422: the relics you own fight with you
            { const X = (R.k6w ||= {}), pr = weekShift(x, -1), P0 = X[pr], pb = P0 ? wkBoss(pr) : null, Y = k6You(x); X[x] = { a: P0 ? Math.min(2.4, Math.max(.5, P0.a * (pb.dead ? RULES.k6Up : RULES.k6Down))) : 1, s: Y.s, n: Y.n, v: 2 }; for (const q of R.q5[x].ids) if (S.weeks[x]?.inits?.[q]) (R.k6c ||= {})['gold|' + x + '|' + q] = { t: 'g', area: 'MIND', d: (S.weeks[x].initAt || {})[q] || weekMonday(x) }; bump(); }   // b458: the Clash, on the goals and days this player had
            for (let k = 0; k < 7; k++) { const dd = addDays(m0, k), B = wkBoss(x); if (B.dead) break; if (rnd() < p) { (R.n3[x] ||= {})[dd] = k6Auto(B, dd, p > .8 ? 'think' : p > .6 ? 'play' : 'play', rnd); bump(); } } }
            if (rnd() < p) { try { const O = sunOffers(x); if (O.up) { (dk3().up[O.up.k] ||= []).push(x); bump(); } } catch (e) { } }   // a Sunday: upgrade the most-played card   // a night played with chance p: draw 5, play the best 3, hold 1
          else {
          for (const e of actionsIn(m0, addDays(m0, 6))) { const id = e.d + '|' + e.l, n = seen[id] = (seen[id] || 0) + 1; if (rnd() < p) R.played['w|' + id + '|' + n] = { on: e.d, x: 1, t: t++ }; }
          for (const i of weekInits(x)) if (S.weeks[x]?.inits?.[i.id] && rnd() < p) R.played['w|q|' + i.id] = { on: weekMonday(x), x: 1, t: -1 };
          }
          bump(); wkSeen.add(x); wks++; if (wkBoss(x).dead) kills++; }
        const gE = goldEarned(), gold = Object.values(gE).reduce((a, b) => a + b, 0), tq = {};
        for (const q of ['2027-Q1', '2027-Q2', '2027-Q3', '2027-Q4']) tq[q] = seasonTrack(q).tier;
        months.push({ m: addDays(d, -1).slice(0, 7), lv: levelFor(computeXP0()), gold, tq, win: Math.round(kills / Math.max(1, wks) * 100) }); }
    }
    // shopping: 30% of each month's new gold goes to looks; only what's in stock that season can be bought; cheapest first
    const LB = LOOKS.filter(L => L.p > 0), own = new Set(), buys = []; let bank = 0, prev = 0, spent = 0;
    for (const m of months) { const inc = m.gold - prev; prev = m.gold; bank += inc * .3; const qn = Math.floor((+m.m.slice(5) - 1) / 3) + 1;
      if (m.lv < LOOK_LV) continue;
      for (const L of LB.filter(L => (L.sq === qn || L.vq === qn) && !own.has(L.k)).sort((a, b) => a.p - b.p)) if (bank >= L.p) { bank -= L.p; spent += L.p; own.add(L.k); buys.push(m.m + ' ' + L.k); } }
    const total = months.at(-1).gold, tq = months.at(-1).tq, qGold = [3, 6, 9, 12].map((k, i) => months[k - 1].gold - (i ? months[k - 4].gold : 0));
    return { gold: total, qGold, tq, lv8: (months.find(m => m.lv >= LOOK_LV) || {}).m, lv: months.at(-1).lv, win: months.at(-1).win, own: own.size, of: LB.length, buys, spentPct: Math.round(spent / total * 100), rel: (() => { _mVer++; const lv = levelFor(computeXP0()), byLv = RLX.filter(r => r.lv && lv >= r.lv).length, boss = RLX.filter(r => r.q && Object.keys(R_().sboss || {}).some(q => +q.slice(-1) === r.q)).length; return { lv: byLv, boss, road: 1, all: byLv + boss + 1 }; })(), foil: !!lookGoldQ(), t11: Object.values(tq).filter(t => t >= 11).length, pair: [1, 2, 3, 4].map(q => LB.filter(L => L.sq === q || L.vq === q).reduce((a, L) => a + L.p, 0)), catalog: LB.reduce((a, L) => a + L.p, 0) };
  }, p);
  await page.close(); return res;
}

const out = {};
for (const [name, p] of [['light', .45], ['typical', .7], ['strong', .9]]) { out[name] = await year(p); const r = out[name];
  console.log(`  ${name.padEnd(8)} gold/yr ${String(r.gold).padStart(6)} · per season ${r.qGold.join('/')} · tiers ${Object.values(r.tq).join('/')} · wins ${r.win}% · LV8 ${r.lv8} (LV ${r.lv} in Dec) · relics ${r.rel.all} (${r.rel.lv} by level, ${r.rel.boss} from bosses, 1 road) · looks ${r.own}/${r.of} (${r.spentPct}% of gold) · gold foil ${r.foil ? 'yes' : 'no'}`); }
await browser.close();
const L = out.light, T = out.typical, G = out.strong;
ok('b428: every player holds at least 3 relics by December from levels and their road (season bosses add more)', [L, T, G].every(r => r.rel.all >= 3), [L, T, G].map(r => r.rel.all).join(' '));
ok('everyone reaches LV 8 (looks open) by April', [L, T, G].every(r => r.lv8 && r.lv8 <= '2027-04'), [L, T, G].map(r => r.lv8).join(' '));
ok('a typical season pays for that season’s new pair in under 40% of its gold', T.qGold.every((g, i) => g * .4 >= T.pair[i]), T.qGold.map((g, i) => `${T.pair[i]} of ${g}`).join(' · '));
ok('light buys a few looks, not the whole shop', L.own >= 2 && L.own < L.of, `${L.own}/${L.of}`);
ok('typical collects most of a year’s looks', T.own >= Math.ceil(T.of * .6), `${T.own}/${T.of}`);
ok('strong collects every look', G.own === G.of, `${G.own}/${G.of}`);
ok('looks stay a side purchase (≤ 30% of a year’s gold for anyone)', [L, T, G].every(r => r.spentPct <= 30));
ok('Gold Foil (tier 11) is a stretch goal: a great season can earn it, a light one never', (T.foil || G.foil) && !L.foil, `seasons at 11+: light ${L.t11} · typical ${T.t11} · strong ${G.t11}`);
ok('the villain is beatable but not free (win rate 55–85% for everyone)', [L, T, G].every(r => r.win >= 55 && r.win <= 85), [L, T, G].map(r => r.win + '%').join(' '));
// b416: an evolved season boss (2027 on) drops a legendary chest instead of an epic one — all four a year stay a small bonus (≤ 5% of a typical year)
{ const LG = JSON.parse(fs.readFileSync(new URL('../web/src/js/180-quests-gold-shop.js', import.meta.url), 'utf8').match(/const LOOT_GOLD=(\[[^\]]*\])/)[1]), extra = (LG[3] - LG[2]) * 4;
  ok('evolved season bosses pay one chest tier more, still a small bonus (≤ 5% of a typical year)', extra <= T.gold * .05, `+${extra} gold a year at most vs ${T.gold}`); }
if (jsonOut) fs.writeFileSync(jsonOut, JSON.stringify(out, null, 1));
console.log(fails ? `\n${fails} economy check(s) failed` : '\neconomy fits the timeline');
process.exit(fails ? 1 : 0);
