// Automatic checks before every iPhone build. Prints pass/fail only — never your data.
//   node tests/run.mjs [path/to/app.html]        (default web/app.html; CI runs it after the private seed is injected)
import { chromium } from 'playwright';
import fs from 'node:fs';
import path from 'node:path';

const root = path.resolve(path.dirname(new URL(import.meta.url).pathname), '..');
const APP = path.resolve(process.argv[2] || path.join(root, 'web/app.html'));
const WEB = path.join(root, 'web');
let fails = 0;
const ok = (name, cond, extra = '') => { console.log(`${cond ? '✓' : '✗'} ${name}${extra ? ' — ' + extra : ''}`); if (!cond) fails++; };

const browser = await chromium.launch(process.env.PW_CHROME ? { executablePath: process.env.PW_CHROME } : {});
const page = await browser.newPage({ viewport: { width: 390, height: 844 } });
const errors = []; page.on('pageerror', e => errors.push(String(e).slice(0, 120)));
await page.route('https://tega.test/**', async r => {
  const p = r.request().url().split('tega.test/')[1].split('?')[0] || 'app.html';
  const f = p === 'app.html' ? APP : path.join(WEB, p);
  if (fs.existsSync(f)) await r.fulfill({ body: fs.readFileSync(f), contentType: p.endsWith('.html') ? 'text/html; charset=utf-8' : undefined });
  else await r.fulfill({ status: 404, body: '' });
});
// https origin: crypto.subtle needs a secure context
await page.goto('https://tega.test/app.html'); await page.waitForTimeout(2500);
for (let i = 0; i < 3; i++) { try { await page.getByText('CONTINUE').first().click({ timeout: 1000 }); await page.waitForTimeout(300); } catch { break; } }

// 1. the page boots and every main page renders without a crash
ok('app boots', errors.length === 0, errors[0]);
const seed = await page.evaluate(() => typeof SEED_STUB !== 'undefined' ? SEED_STUB : null);
ok('b440 (App Store): no private data in this build — it loads from your account', seed === 1);
const xp0 = await page.evaluate(() => computeXP());
for (const v of ['today', 'money', 'model', 'gym', 'settings', 'social', 'datum', 'week']) {
  const n = errors.length; try { await page.evaluate(v => go(v), v); await page.waitForTimeout(300); } catch (e) { errors.push(v + ': ' + e.message.slice(0, 80)); }
  ok(`${v} page renders`, errors.length === n, errors[n]);
}

// 2. XP never drops — not from rendering, not from a reload
ok('XP unchanged after visiting every page', (await page.evaluate(() => computeXP())) >= xp0);
await page.reload(); await page.waitForTimeout(2500);
ok('XP unchanged after a reload', (await page.evaluate(() => computeXP())) >= xp0);
ok('XP floor holds', await page.evaluate(() => { const v = computeXP(); S.xpFloor = { d: TODAY, v: v + 100, raw: v }; const r = computeXP() >= v + 100; S.xpFloor = { d: TODAY, v, raw: v }; return r; }));

// 3. booking emails parse: both days, start time, per-day rate from the full email
const job = await page.evaluate(() => {
  const body = 'Monday, October 26th 2026 | Job / 8:30am | Client | CALVIN KLEIN | Info | Model Day Rate: $3,000.00 + 20% = $3,600.00 Tuesday 10/27 Model Day Rate: $6,000.00 + 20% = $7,200.00 | Tuesday, October 27th 2026 | Job / 8:30am | Model Day Rate: $3,000.00 Model Day Rate: $6,000.00';
  const th = { id: 't', messages: [{ subject: 'Job CALVIN KLEIN - ONE Men', snippet: 'Monday, October 26th 2026 Job / 8:30am Client CALVIN KLEIN Info Model Day Rate: $3000.00 + 20% = $3600.00 Tuesday 10/27' }] };
  const a = mParse(th, body), b = mParse(th);
  return { days: a.d.join(','), tm: a.tm, rn: a.rn, rnSnip: b.rn, daysSnip: b.d.length, t: a.t };
});
ok('booking: both days found', job.days === '2026-10-26,2026-10-27' && job.daysSnip === 2, job.days);
ok('booking: start time', job.tm === '8:30am', job.tm);
ok('booking: per-day rate from full email ($9,000 over 2 days)', job.rn === 4500, String(job.rn));
ok('booking: rate from preview is a clean number', job.rnSnip === 3000, String(job.rnSnip));

// 4. yoga timer counts on the real clock, pauses, and moves on by itself
const y = await page.evaluate(async () => {
  const w = ms => new Promise(r => setTimeout(r, ms));
  yogaStart('quick'); const t0 = yLeft(); await w(1300); const t1 = yLeft();
  yogaPause(); const p0 = yLeft(); await w(1200); const p1 = yLeft(); yogaPause();
  const btn = document.getElementById('yg-pp'); await w(500); const same = btn === document.getElementById('yg-pp');
  const i0 = YG.i; YG.endAt = Date.now() - 50; await w(450); const moved = YG.i === i0 + 1;
  const breath = document.getElementById('yg-bl').textContent;
  YG.paused = true; yogaStop(false); return { counts: t1 < t0, held: p0 === p1, same, moved, breath };
});
ok('yoga: timer counts down', y.counts); ok('yoga: pause holds', y.held); ok('yoga: buttons are not rebuilt every tick', y.same);
ok('yoga: moves to the next pose by itself', y.moved); ok('yoga: breathing guide shows', /breathe (in|out)/i.test(y.breath), y.breath);

// 5. game layer: pops, buff row, quest log, gold, shop, shields, seasons
const gm = await page.evaluate(async () => {
  const w = ms => new Promise(r => setTimeout(r, ms)), r = {};
  go('today'); curDay = TODAY; const x0 = computeXP();
  // fill this week + today so clears happen
  for (let i = 0; i < 7; i++) { const k = addDays(TODAY, -i); const d = ensureDay(k); d.checkin = d.checkin || { feel: 2 }; d.top3 = [0, 1, 2].map(j => ({ text: 'task ' + j, track: '', done: false })); d.habits = { gym: true, content: true, datum: true }; }
  commit({ skipXp: true }); await w(100);
  document.querySelectorAll('.hp-i').forEach(e => e.remove());
  const d = ensureDay(TODAY); const lsK = window.levelScene; window.levelScene = () => {}; d.top3.forEach(t => t.done = true); commit(); await w(700); window.levelScene = lsK;   /* b359: hits wait behind a level-up screen (tested on its own), so keep it out of the way here */
  r.pop = [...document.querySelectorAll('.hp-i')].map(e => e.textContent).join(' | ');
  r.dailyChest = !!R_().chests['day:' + TODAY];
  for (const it of weekInits(THIS_WEEK)) ensureWeek(THIS_WEEK).inits[it.id] = true; const mq = weekQ(THIS_WEEK); if (mq) mq.done = TODAY; commit();
  r.weekChest = !!R_().chests['wk:' + THIS_WEEK] || !weekInits(THIS_WEEK).length;
  r.row = !!document.querySelector('.fx-row') && [...document.querySelectorAll('.fx-row .fxi.buff, .fx-row .fxi.debuff')].every(b => !!b.querySelector('i') && !!b.querySelector('b').textContent && /[▲▼]/.test(b.textContent)) && (!document.querySelector('.fxi.buff') || !!document.querySelector('.fx-lab.up')) && (!chestsWaiting().length || /CHEST/.test(document.querySelector('.fx-chest')?.textContent || ''));   /* b371: tagged buffs/debuffs with names, chests get a gold OPEN button */
  const fx = document.querySelector('.fxi'); if (fx) { fx.click(); await w(80); r.popLine = (document.getElementById('fxpop')?.innerText || '').length > 0; fxPopClose(); } else r.popLine = true;
  questLogOpen(); r.ql = !!document.querySelector('#g-sheet .ql-s') && document.querySelectorAll('#g-sheet .ql-s').length === 3 && !!document.querySelector('#g-sheet .bty .bty-post'); gSheetClose();   /* b364: Side = the bounty board */
  r.qlDup = !document.querySelector('#view .card h2')?.textContent.includes('⚔️ Quests');
  // gold + shop + shields
  const g0 = goldNow(); r.goldPos = g0 > 0; r.goldInt = Number.isInteger(g0);
  const sh0 = shieldsLeft(); R_().loot.push({ ic: '💎', n: 'test', r: 3, d: TODAY, k: 'test' }); commit({ skipXp: true });
  const g1 = goldNow(); shopBuy('shield'); const g2 = goldNow(), sh1 = shieldsLeft();
  r.shop = (sh0 >= 3) ? g2 === g1 : (g2 === g1 - 150 && sh1 === sh0 + 1);
  const spent = R_().spent.length; for (let i = 0; i < 40; i++) shopBuy('shield'); r.cap = shieldsLeft() <= 3 && goldNow() >= 0;
  r.spentKept = R_().spent.length >= spent;
  // season
  const T = seasonTrack(); r.tier = T.tier >= 1 && T.tier <= 13;
  const Q = (S.quarters[THIS_Q] ||= { objectives: [] }); Q.objectives = [{ id: 'tobj', text: 'test', track: '', krs: [1, 2, 3].map(i => ({ id: 'tk' + i, text: 'kr ' + i, current: 1, target: 1 })) }];
  const xb = computeXP(); commit(); const SB0 = seasonBoss();
  if (!SB0.cards) r.sboss = !!R_().sboss?.[THIS_Q] && computeXP() >= xb + 300;
  else { const auto = !!R_().sboss?.[THIS_Q], deck = seasonDeck(THIS_Q).length; if (SB0.fight) { seasonPlay(THIS_Q, '*'); gSheetClose(); document.getElementById('bt')?.remove(); } r.sboss = !auto && deck === 3 && (!SB0.fight || (!!R_().sboss?.[THIS_Q] && computeXP() >= xb + 300)); }
  seasonOpen(); r.seasonSheet = document.querySelectorAll('#g-sheet .st-t').length === 13; gSheetClose();
  r.pills = [...document.querySelectorAll('.pills .pill, .pills.hud4 .p')].map(p => p.textContent).join(' | ');
  r.xpUp = computeXP() >= x0;
  return r;
});
ok('pop shows after finishing Top 3', /XP/.test(gm.pop), gm.pop);
ok('daily clear gives a chest', gm.dailyChest); ok('weekly clear gives a chest', gm.weekChest);
ok('buffs read as buffs (tag, name, ▲/▼); chests have their own OPEN button', gm.row); ok('tapping a buff shows its line', gm.popLine);
ok('quest log has Daily, Weekly, Season + the bounty board', gm.ql); ok('no duplicate quest card on Today', gm.qlDup);
ok('gold earned and whole', gm.goldPos && gm.goldInt); ok('shop: shield costs 150 and adds a shield', gm.shop); ok('shields cap at 3, gold never negative', gm.cap); ok('spend log kept', gm.spentKept);
ok('season tier within 1–13', gm.tier); ok('season boss falls at 70% and gives 300 XP', gm.sboss); ok('season sheet shows 13 tiers', gm.seasonSheet);
ok('top bar (b382): the same 4 tiles — streak, level, gold, season', /STREAK/.test(gm.pills) && /LEVEL/.test(gm.pills) && /💰/.test(gm.pills) && /\/13/.test(gm.pills), gm.pills);
ok('XP only went up', gm.xpUp);
// review fixes: undo takes hits back, pops wait behind sheets, overnight cures don't pop
const rv = await page.evaluate(async () => {
  const w = ms => new Promise(r => setTimeout(r, ms)), r = {};
  const d = ensureDay(TODAY); d.top3[0].done = false; commit(); const n0 = hitsToday().length;
  d.top3[0].done = true; commit(); const n1 = hitsToday().length; d.top3[0].done = false; commit(); r.undo = hitsToday().length <= n1 && hitsToday().length >= n0 - 5;
  document.querySelectorAll('#lvs, .modal').forEach(e => e.remove()); document.querySelectorAll('.hp-i').forEach(e => e.remove()); shopOpen(); d.top3[0].done = true; commit(); r.waits = document.querySelectorAll('.hp-i').length === 0; gSheetClose(); await w(700); r.after = document.querySelectorAll('.hp-i').length > 0 || hitBusy();   // still waiting is right if another overlay (e.g. evolution picker) is open
  const a = gameSnap(); a.d = addDays(TODAY, -1); a.fx = [['rusty', '🦴', 'Rusty', 0]]; a.st = {}; document.querySelectorAll('.hp-i').forEach(e => e.remove()); lastGame = a; commit({ skipXp: true });
  r.overnight = ![...document.querySelectorAll('.hp-i')].some(e => /cured|STR/.test(e.textContent));
  return r;
});
ok('undo takes the hits back', rv.undo); ok('pops wait while a sheet is open', seed === 1 ? rv.waits : rv.waits && rv.after);  // the public copy keeps an evolution picker open, so pops rightly keep waiting ok('overnight changes don’t pop as cures', rv.overnight);
// b326: your picture opens the Character screen (Overview · Skills · Look · Collection); the city opens from Collection — bosses on buildings, quest board on the fountain
const cy = await page.evaluate(async () => {
  const w = ms => new Promise(r => setTimeout(r, ms)), r = {};
  document.querySelectorAll('#lvs, .modal, #g-sheet').forEach(e => e.remove()); const wsKeep = WEEKLY_START; WEEKLY_START = addDays(TODAY, -7); _mVer++;   /* b349: the weekly villain is the boss on the map */
  go('today'); await w(300); document.querySelector('#view .hud-pic')?.click(); await w(400); r.sheet0 = !!document.querySelector('#g-sheet .cs .cs-s') && document.querySelectorAll('#g-sheet .cs .cs-s').length === AREAS.length; { const sh = document.querySelector('#g-sheet'), st = sh.querySelector('.cs-sts'), bt = sh.querySelector('.cs-btns'); r.diagramFirst = !sh.querySelector('.cs-hex, .cs-pw') && !!st;   /* b418: area levels, no stats */ r.fitsOneScreen = !!bt && bt.getBoundingClientRect().bottom <= innerHeight; r.frameByLevel = /fr-[CREL]/.test(sh.querySelector('.cs-pic').className) && /fr-[CREL]/.test(document.querySelector('#view .hud-pic').className) && frTier(4) === 'C' && frTier(5) === 'R' && frTier(15) === 'E' && frTier(30) === 'L'; }   /* b372: diagram first, the whole sheet on one screen, frame upgrades with level */
  gSheetClose(); await w(100); document.querySelector('.pfp-sm')?.click(); await w(700);   /* the top-left icon → Character (gear, look, world) */
  r.char = r.sheet0 && r.diagramFirst && r.fitsOneScreen && r.frameByLevel && view === 'evolve' && chTab === 'overview' && document.querySelectorAll('.ch-tabs button').length === 3 && document.querySelectorAll('.ch-row').length === 7;
  chTab = 'world'; render(); await w(700);
  r.view = view === 'evolve' && chTab === 'world' ? 'world' : view; r.markers = document.querySelectorAll('#cy-mk .cy-m:not(.cy-mp)').length; r.quest = !!document.querySelector('#cy-mk .cy-qm');
  r.places = hqPlaceSpr().length === 4 && document.querySelectorAll('#view .cy-pi').length === 4 && !document.querySelector('#view .cy-mp');
  r.noOverlap = (() => { const m = [...document.querySelectorAll('#view .cy-mk > button')].map(e => e.getBoundingClientRect()); r.nMk = m.length; return m.length >= 2 && m.every((a, i) => m.every((b, j) => j <= i || a.right <= b.left || b.right <= a.left || a.bottom <= b.top || b.bottom <= a.top)); })(); r.bossSheet = (() => { document.querySelector('#view .cy-b, #view .lad-r, #view .wa-b')?.click(); const ok = !!document.querySelector('#g-sheet .bp-card, #g-sheet .cf, #bt .bt-foe, #vs-full'); gSheetClose(); document.getElementById('bt')?.remove(); document.getElementById('vs-full')?.remove(); return ok; })();
  document.querySelector('#cy-mk .cy-qm')?.click(); await w(200); r.qlog = !!document.querySelector('#g-sheet .ql-s'); gSheetClose();
  charGo('overview'); await w(300); r.noDup = !document.querySelector('#view .hq-iso') && !/BOSSES/i.test(document.querySelector('#view')?.innerText.slice(0, 4000) || '');
  go('city'); await w(300); r.cityRoute = view === 'evolve' && chTab === 'world'; go('bosses'); await w(200); r.bossRoute = view === 'evolve' && chTab === 'world'; WEEKLY_START = wsKeep; _mVer++; return r;
});
ok('Today portrait opens your stats; the top-left icon opens the Character screen (4 tabs); City + Bosses + Collection are its World tab (old links land there)', cy.char && cy.view === 'world' && cy.cityRoute && cy.bossRoute, JSON.stringify({ d1: cy.diagramFirst, fit: cy.fitsOneScreen, fr: cy.frameByLevel, char: cy.char, view: cy.view, city: cy.cityRoute, bosses: cy.bossRoute })); ok('the weekly villain stands on its district', cy.markers >= 1, String(cy.markers));
ok('quest board marker on the fountain opens the quest log', cy.quest && cy.qlog); ok('World: places are buildings on the map (shop, vault, titles, season gate + the quest board); a boss opens as a card', cy.places && cy.bossSheet, JSON.stringify({ places: cy.places, sheet: cy.bossSheet }));
ok('World map: no two markers overlap (quest board, bosses)', cy.noOverlap, String(cy.nMk));
ok('town and bosses not repeated on the Character page', cy.noDup);
// changes made while away pop on the next open
await page.evaluate(() => { const x0=computeXP(); for (let i=0;i<200 && computeXP()<=x0;i++) S.wins.push({id:'popT'+i, d:TODAY, text:'test win'}); saveLocal(); });   // something new (XP never drops, so re-ticking an old habit adds nothing)
await page.reload(); await page.waitForTimeout(2500);
for (let i = 0; i < 3; i++) { try { await page.getByText('CONTINUE').first().click({ timeout: 800 }); await page.waitForTimeout(300); } catch { break; } }
const since = await page.evaluate(() => { document.querySelectorAll('#lvs, #chestm, .modal').forEach(e => e.remove()); commit({ skipXp: true }); const t=[...document.querySelectorAll('.hp-i')].map(e => e.textContent).join(' | '); return t || ((Date.now()-(R_().hitLast||0))<20000 ? 'XP (popped at open)' : ''); });
if (seed !== 1) ok('changes since last open pop on the next open', /XP/.test(since), since);
// every boss has its own animated art: idle, hit and defeat sheets, and draws without errors
const art = await page.evaluate(() => Object.values(BOSS_SPR).map(k => [k, ['_idle','_hit','_dead'].every(s => PXW[k+s] && PXW[k+s].n > 1)]));
ok('all six bosses have idle, hit and defeat animations', art.every(a => a[1]), JSON.stringify(art.filter(a => !a[1])));

// a finished shoot day goes straight onto what ONE owes you (and off "booked"), with no double count
const sh = await page.evaluate(() => { const M=mState(); M.auto ||= {}; const y=addDays(TODAY,-1), t=TODAY, b0=mOwedParts(mPipe()).newer, c0=oneComing();
  M.auto.T_Y={id:'T_Y',t:'job',s:'confirmed',c:'Test Client',d:[y],r:'$2000',rn:2000,auto:1}; M.auto.T_T={id:'T_T',t:'job',s:'confirmed',c:'Test Client B',d:[t],tm:'12:00am to 12:01am',rn:1000,auto:1}; M.auto.T_N={id:'T_N',t:'job',s:'confirmed',c:'Test Client C',d:[addDays(t,3)],rn:3000,auto:1};
  _mVer++; const P=mPipe(), b1=mOwedParts(P).newer, c1=oneComing(); const r={yesterday:P.T_Y.stage, today:P.T_T.stage, future:P.T_N.stage, add:Math.round(b1-b0), total:Math.round(b1-b0+c1.booked-c0.booked)};
  delete M.auto.T_Y; delete M.auto.T_T; delete M.auto.T_N; _mVer++; return r; });
ok('a finished shoot day is added to what ONE owes', sh.yesterday === 'shot' && sh.today === 'shot' && sh.future === 'confirmed' && sh.add === 2400, JSON.stringify(sh));
ok('…and isn’t counted twice in money coming from ONE', sh.total === 2400 + 2400, JSON.stringify(sh));
// Tega's OKR suggestions: only what you pick changes; a category you didn't pick keeps your goal
const ok2 = await page.evaluate(() => { const Q=S.quarters[curQ]; openOkrSug(curQ); const st=okrSug.objectives[0].track; closeOkrSug(); if (!Q.objectives.some(o=>o.track===st)) Q.objectives.push({id:'tmpO',track:st,title:'Old goal',krs:[]}); if (!Q.objectives.some(o=>o.track!==st)) Q.objectives.push({id:'tmpP',track:st==='personal'?'fitness':'personal',title:'Other goal',krs:[]}); const before=JSON.parse(JSON.stringify(Q.objectives)); const tracks=[...new Set(before.map(o=>o.track))];
  openOkrSug(curQ); const none=Object.values(okrPick).every(v=>!v); okrApply(); const same=JSON.stringify(S.quarters[curQ].objectives)===JSON.stringify(before);
  openOkrSug(curQ); const i=okrSug.objectives.findIndex(o=>tracks.includes(o.track)); okrPick[i]='rep'; const t=okrSug.objectives[i].track, title=okrSug.objectives[i].title; okrApply();
  const after=S.quarters[curQ].objectives, kept=before.filter(o=>o.track!==t).every(o=>after.some(a=>a.id===o.id)), replaced=after.filter(o=>o.track===t).some(o=>o.title===title) && !before.filter(o=>o.track===t&&o.title!==title).some(o=>after.some(a=>a.id===o.id)), archived=(S.quarters[curQ].archive||[]).slice(-1)[0]?.objectives.every(o=>o.track===t);
  S.quarters[curQ].objectives=before.filter(o=>!/^tmp/.test(o.id)); S.quarters[curQ].archive.pop(); commit({skipXp:true}); return {none, same, kept, replaced, archived}; });
ok('OKR suggestions change nothing until you pick', ok2.none && ok2.same, JSON.stringify(ok2));
ok('replacing one category keeps every other goal', ok2.kept && ok2.replaced && ok2.archived, JSON.stringify(ok2));
// self-tapes and casting videos land on the modeling calendar (as self-tapes, due that day)
const st = await page.evaluate(() => { const d=addDays(TODAY,1), dt=parseD(d), dl=dt.toLocaleDateString('en-US',{weekday:'long',month:'long',day:'numeric'})+'th '+d.slice(0,4);
  const body=`Hey, the client is requesting casting materials for you. Let me know if you can get these over to me by EOD | ${dl} | | Casting / 9:00am to 5:00pm | | Client | Acme Test Co |`;
  const a=mParse({id:'st1',messages:[{subject:'Casting Acme Test Co - ONE Management LA',snippet:''}]}, body);
  const b=mParse({id:'st2',messages:[{subject:'Self Tape Request Bolt Brand - ONE Men',snippet:body.replace('casting materials','a tape')}]});
  const c=mParse({id:'st3',messages:[{subject:'Casting Video Zed Co - ONE Men',snippet:body}]});
  const M=mState(); M.auto ||= {}; M.auto[a.id]=a; _mVer++; const cal=agendaFor(d,d).some(x=>x.tag==='Self-tape'&&/Acme/.test(x.text)); delete M.auto[a.id]; _mVer++;
  return {a:[a.t,a.d[0]===d,a.tm], b:b&&b.t, c:c&&c.t, cal}; }).catch(e=>({err:String(e)}));
ok('a casting asking for materials becomes a self-tape due that day', st.a && st.a[0]==='selftape' && st.a[1] && st.a[2]==='due end of day', JSON.stringify(st));
ok('self-tape and casting-video emails are read', st.b==='selftape' && st.c==='selftape', JSON.stringify(st));
ok('self-tapes show on the calendar', st.cal===true, JSON.stringify(st));
// Tega the agent: does what you ask (adds goals), Undo puts it back, removals wait for a Confirm tap, problems go on the fix list
const ag = await page.evaluate(async () => { S.quarters[THIS_Q].objectives.push({id:'agT',track:'fitness',title:'Agent test goal',krs:[]}); const keep=sampleLib, q0=JSON.stringify(S.quarters[THIS_Q].objectives.map(o=>o.id)), C=C_(), n0=C.msgs.length;
  let seen=''; sampleLib={ json: async p => { seen=p; return { reply:'Done — added both.', actions:[
    {tool:'add_objective', args:{level:'quarter', track:'personal', title:'Test personal goal', krs:[{text:'Journal days', target:40}]}},
    {tool:'add_objective', args:{level:'quarter', track:'learning', title:'Test learning goal', krs:[{text:'Courses finished', target:2}]}},
    {tool:'delete_objective', args:{level:'quarter', id:'agT'}},
    {tool:'report_problem', args:{text:'Test problem'}}, {tool:'add_quest', args:{text:'Agent test quest', size:'S'}} ] }; } };
  await coachSend('add a personal and a learning goal'); const m=C.msgs[C.msgs.length-1], objs=S.quarters[THIS_Q].objectives;
  const r={ctx:/SCHEDULE/.test(seen)&&/GOALS/.test(seen)&&/MONEY/.test(seen), added:objs.filter(o=>/^Test (personal|learning) goal$/.test(o.title)).length, notDeleted:objs.length>=2&&JSON.parse(q0).every(id=>objs.some(o=>o.id===id)), pend:(m.pend||[]).length, fix:(S.fixes||[]).some(f=>f.text==='Test problem'), quest:S.quests.some(q=>q.text==='Agent test quest'), acts:(m.acts||[]).length};
  agUndoRun(); const after=S.quarters[THIS_Q].objectives; r.undone=JSON.stringify(after.map(o=>o.id))===q0;
  S.fixes=(S.fixes||[]).filter(f=>f.text!=='Test problem'); S.quarters[THIS_Q].objectives=S.quarters[THIS_Q].objectives.filter(o=>o.id!=='agT'); C.msgs.splice(n0); sampleLib=keep; gSheetClose(); commit({skipXp:true}); return r; }).catch(e=>({err:String(e)}));
ok('Tega sees your money, schedule and goals', ag.ctx, JSON.stringify(ag));
ok('asking Tega for goals actually adds them', ag.added === 2 && ag.acts >= 2, JSON.stringify(ag));
ok('removals wait for your Confirm tap', ag.notDeleted && ag.pend === 1, JSON.stringify(ag));
ok('Undo puts everything back', ag.undone, JSON.stringify(ag));
ok('problems you report go on the fix list', ag.fix, JSON.stringify(ag));
ok('Tega can add quests', ag.quest, JSON.stringify(ag));
ok('Ask Tega button sits next to your picture', await page.evaluate(() => !!document.querySelector('.brand .tg-ask')));
// b317: the side hustle is no longer a category — it's a Project in Learning. Nothing lost: its log still earns XP, feeds goals and hits the Fog boss
const hz = await page.evaluate(() => { const r = {}, H = ensureHustle(), keep = JSON.stringify({ h: S.hustle, l: S.learn, q: S.quarters, w: S.weeklyTemplate });
  r.noNav = !LIFE.some(([k]) => k === 'hustle') && !TRACKS.some(t => t.key === 'hustle') && !AREAS.some(a => a.k === 'HUSTLE') && !bossList().some(b => b.id === 'hustle');
  // an old item tracked 'hustle' moves to Learning on migrate
  const st = JSON.parse(JSON.stringify(S)); delete st.hustleOff; st.quests = [...(st.quests || []), { id: 'qz', text: 'old hustle quest', track: 'hustle' }]; migrate(st); r.retracked = st.quests.find(q => q.id === 'qz').track === 'learning';
  const xBefore = computeXP(); H.log.push({ id: 'hzT', d: TODAY, mins: 120, note: 'test' }); H.ships.push({ id: 'hzS', d: TODAY, text: 'test' }); lrSubs(); S.learn.hzAdded = 0; S.learn.subjects = S.learn.subjects.filter(x => x.link !== 'hustle'); _mVer++; commit({ skipXp: true });
  const x0 = computeXP(), P = lrSubs().find(x => x.link === 'hustle'); r.project = !!P && P.kind === 'project';
  r.page = P ? /Log/.test(vProject(P)) && /shipped/.test(vProject(P)) : false; r.hrs = fact('hustlehrs', TODAY);
  const fog0 = aBossEvents('mind', TODAY.slice(0, 7)).filter(e => /test|Side project|2h/.test(e.l)).length; r.fog = fog0 > 0;
  // a brand-new project earns XP too
  S.learn.subjects.push({ id: 'pNew', name: 'Etsy shop', icon: '🧵', kind: 'project', log: [], ships: [], income: [] }); _mVer++; commit({ skipXp: true }); const x1 = computeXP();
  const f = document.createElement('form'); f.innerHTML = '<input name="mins" value="60"><input name="note" value="x">'; projLog({ preventDefault() { }, target: f }, 'pNew'); r.newXp = computeXP() > x1; r.src = !!ksrc('proj:pNew');
  H.log = H.log.filter(l => l.id !== 'hzT'); H.ships = H.ships.filter(l => l.id !== 'hzS'); _mVer++; commit({ skipXp: true }); r.xpKept = computeXP() >= xBefore;
  const k = JSON.parse(keep); S.hustle = k.h; S.learn = k.l; S.quarters = k.q; S.weeklyTemplate = k.w; _mVer++; commit({ skipXp: true }); go('city'); return r; }).catch(e => ({ err: String(e) }));
const hzCity = await page.evaluate(() => hqData().map(b => b.n).join('|'));
ok('Hustle is gone as a category (Life, tracks, areas, bosses)', hz.noNav, JSON.stringify(hz));
ok('old side-hustle items move to the Learning track', hz.retracked, JSON.stringify(hz));
ok('the side hustle lives in Learning as a Project, with its log', hz.project && hz.page && hz.hrs === 2, JSON.stringify(hz));
ok('project time earns XP, feeds goals and hits the Fog boss; XP never drops', hz.fog && hz.newXp && hz.src && hz.xpKept, JSON.stringify(hz));
ok('the city has no Workshop any more', !/Workshop/.test(hzCity) && /Library/.test(hzCity), hzCity);
// Circle runs itself: Close the day “saw anyone” logs a hangout that counts; coming up + birthdays + reach out; hold a person; deleted events stay gone
const ci = await page.evaluate(() => { const r = {}, keep = JSON.stringify(S.circle || {}); const C = (S.circle ||= { ev: [], people: [] }); C.people ||= [];
  C.people.push({ name: 'Zed', first: addDays(TODAY, -60), last: addDays(TODAY, -30), n: 3 }, { name: 'Ama', first: addDays(TODAY, -10), last: addDays(TODAY, -2), n: 5, bday: addDays(TODAY, 5).slice(5) });
  C.ev = (C.ev || []).concat([{ id: 'Gfut', d: addDays(TODAY, 3), name: 'Dinner · Test Spot', where: '', src: 'Resy' }]); commit({ skipXp: true });
  const v = vCircle(); r.order = v.indexOf('Coming up') < v.indexOf('Recent') && /Ama’s birthday/.test(v) && /Dinner · Test Spot/.test(v) && /👋 Zed/.test(v) && (v.match(/>Zed</g)||[]).length <= 1;   /* b343: one people list — the overdue ones wave, no second Reach out list */
  const n0 = fact('events', TODAY, TODAY); closeDayOpen(); const chip = [...document.querySelectorAll('#cdSaw button')].find(b => b.dataset.n === 'Ama'); chip && chip.click(); document.getElementById('cdSawNew').value = 'Kofi';
  closeDaySave(); r.saw = fact('events', TODAY, TODAY) === n0 + 1 && C.people.some(p => p.name === 'Kofi' && p.last === TODAY) && C.people.find(p => p.name === 'Ama').last === TODAY;
  r.personHold = !!holdInfo('person', 'Ama')?.acts.some(a => /birthday/.test(a[0])); socHide('Gfut'); r.hidden = !socAll().some(e => e.id === 'Gfut');
  S.circle = JSON.parse(keep); commit({ skipXp: true }); document.querySelectorAll('.modal,#toast-act').forEach(m => m.remove()); return r; });
ok('Circle leads with coming up, birthdays and who to reach out to', ci.order, JSON.stringify(ci));
ok('Close the day: tap who you saw → a hangout that counts, people updated', ci.saw, JSON.stringify(ci));
ok('Circle: hold a person for birthday; deleted events stay gone', ci.personHold && ci.hidden, JSON.stringify(ci));
// Grow: subject types — book sessions tick reading + count XP, finishing a book is a win; hobby/project log hours with XP; all hit the Fog
const gw = await page.evaluate(() => { const r = {}, keep = JSON.stringify({ l: S.learn, w: S.wins, h: S.habits, d: S.days[TODAY] }); lrSubs();
  view = 'learn'; lrAdding = true; render(); r.types = document.querySelectorAll('.lr-types button').length === 5;
  const mk = (ty, name) => { lrNewType = ty; const f = document.createElement('form'); f.innerHTML = `<input name="ic" value=""><input name="n" value="${name}">`; lrAddSub({ preventDefault() { }, target: f }); return lrSubs().find(x => x.name === name); };
  const B = mk('book', 'Atomic Habits'), H = mk('hobby', 'Painting'), P = mk('project', 'Etsy shop');
  r.kinds = B.kind === 'custom' && B.type === 'book' && H.kind === 'project' && H.hobby && P.kind === 'project' && !P.hobby;
  B.lessons = [{ id: 'b1', t: 'Ch 1', mins: 30 }, { id: 'b2', t: 'Ch 2', mins: 30 }]; S.habits.push({ id: 'hRead', name: 'Read 30 min', icon: '📖' }); commit({ skipXp: true });
  const x0 = computeXP(), w0 = S.wins.length; lrDone(B.id, 'b1'); r.readTick = !!ensureDay(TODAY).habits.hRead; lrDone(B.id, 'b2');
  r.finished = !!B.finished && S.wins.length === w0 + 1 && computeXP() >= x0 + 15 * 2 + 50;
  r.hobbyPage = !/Ship/.test(vProject(H)) && /Hobby/.test(vProject(H)) && /Ship/.test(vProject(P));
  const fog = aBossEvents('mind', TODAY.slice(0, 7)); r.fog = fog.some(e => /Lesson · Atomic Habits/.test(e.l));
  const k = JSON.parse(keep); S.learn = k.l; S.wins = k.w; S.habits = k.h; S.days[TODAY] = k.d; lrAdding = false; view = 'today'; commit({ skipXp: true }); return r; });
ok('Grow: add a Skill, Book, Language, Hobby or Project', gw.types && gw.kinds, JSON.stringify(gw));
ok('Grow: a book session ticks reading; finishing a book = win + bonus XP; lessons hit the Fog', gw.readTick && gw.finished && gw.fog, JSON.stringify(gw));
ok('Grow: hobbies log practice (no ship/income), projects keep both', gw.hobbyPage, JSON.stringify(gw));
// Top 3 stays empty until you write it; one way into Tega
const t3 = await page.evaluate(() => { const d=ensureDay(TODAY); const keep=JSON.stringify(d.top3); d.top3[0]={text:'auto thing',track:'',done:false,auto:1}; d.top3[1]={text:'mine',track:'',done:false}; d.top3[2]={text:'',track:'',done:false}; S.t3clear=''; d.t3auto=0; runAutos();
  const r={cleared:d.top3[0].text==='', kept:d.top3[1].text==='mine', notFilled:d.top3[2].text===''}; d.top3=JSON.parse(keep); go('today'); return r; });
await page.waitForTimeout(300);
const doors = await page.evaluate(() => ({ head:document.querySelectorAll('.tg-ask').length, quip:document.querySelectorAll('.co-open').length, sug:document.querySelectorAll('.t3sug').length }));
ok('Top 3 is never filled in for you', t3.cleared && t3.kept && t3.notFilled && doors.sug===0, JSON.stringify([t3,doors]));
ok('one Ask Tega button (next to your picture)', doors.head===1 && doors.quip===0, JSON.stringify(doors));
if (seed !== 1) ok('Lululemon self-tape is on the calendar', await page.evaluate(() => agendaFor('2026-10-28','2026-10-28').some(x=>x.tag==='Self-tape'&&/Lululemon/.test(x.text))));
// piece photos: move one to the right piece, delete one (two taps), Undo brings it back
const ph = await page.evaluate(() => { const D=ensureDatum(), A={id:'PXA',name:'Test A',status:'wax',log:[{kind:'photo',d:TODAY,t:'photo',photo:'phA1'},{kind:'session',d:TODAY,mins:30,photo:'phA2'}]}, B={id:'PXB',name:'Test B',status:'wax',log:[]}; D.prototypes.push(A,B);
  openPhotoP('PXA','phA1'); const ui=!!document.querySelector('#ph .ph-fix select') && !!document.getElementById('ph-del');
  phMove('phA1','PXB'); const moved=B.log.some(l=>l.photo==='phA1') && !A.log.some(l=>l.photo==='phA1');
  openPhotoP('PXA','phA2'); phDel('phA2'); const notYet=A.log.some(l=>l.photo==='phA2'); phDel('phA2'); const gone=!A.log.some(l=>l.photo==='phA2'), keptSession=A.log.some(l=>l.kind==='session'&&l.mins===30);
  phUndo('phA2'); const back=A.log.some(l=>l.photo==='phA2');
  D.prototypes=D.prototypes.filter(q=>!/^PX[AB]$/.test(q.id)); D.photoTrash=(D.photoTrash||[]).filter(x=>!/^ph[AB]/.test(x.e.photo)); document.getElementById('ph')?.remove(); commit({skipXp:true});
  return {ui, moved, notYet, gone, keptSession, back}; });
ok('a photo on the wrong piece can be moved', ph.ui && ph.moved, JSON.stringify(ph));
ok('photos delete on a second tap, keep the session, and Undo restores them', ph.notYet && ph.gone && ph.keptSession && ph.back, JSON.stringify(ph));
// Financial-independence plan: known totals on made-up numbers, milestones added once, investing counts toward goals
const fi = await page.evaluate(() => { const F=FI_(), orig=JSON.stringify(F); if (S.fresh && (fiMilestones()!==0 || S.vision.milestones.some(m=>m.fi))) return {madeUp:1}; Object.assign(F,{start:5000, monthly:500, from:'2026-11', age0:26}); const keep=JSON.stringify(F); fiMilestones(); Object.assign(F,{start:60000, monthly:1000}); const a30=Math.round(fiPlanAt('2030-10')), a55=Math.round(fiAt55().today);
  Object.assign(F, JSON.parse(keep)); const ms=S.vision.milestones.filter(m=>m.fi).length; fiMilestones(); const ms2=S.vision.milestones.filter(m=>m.fi).length;
  const n0=F.inv.length; F.inv.push({id:'fiT', d:'2026-11-15', amt:F.monthly}); const months=srcVal('fimonths','2026-11-01','2026-11-30'); F.inv=F.inv.filter(x=>x.id!=='fiT'); Object.assign(F, JSON.parse(orig));
  return {a30, a55, ms, ms2, months}; });
ok('FI plan math: known totals; no plan set, no made-up milestones', fi.a30===142850 && fi.a55===1529615, JSON.stringify(fi));
ok('FI milestones are in the 5-year plan once', fi.ms===5 && fi.ms2===5, JSON.stringify(fi));
ok('investing on plan counts as a month for goals', fi.months===1, JSON.stringify(fi));
// Money: filter any category over any period; subscriptions found from the bank feed
const mf = await page.evaluate(() => { const T=S.money.budget.txns, add=[]; const ref=(bankThrough&&bankThrough())||TODAY;
  for (let i=0;i<4;i++) add.push({id:'tsN'+i, d:addDays(ref,-30*i-1), desc:'NETFLIX.COM 123'+i, amt:-15.49, acct:'BofA', cat:'flex'});
  add.push({id:'tsR', d:addDays(ref,-3), desc:'TEST RENT CO', amt:-1200, acct:'BofA', cat:'fixed'}, {id:'tsR2', d:addDays(ref,-33), desc:'TEST RENT CO', amt:-1200, acct:'BofA', cat:'fixed'});
  T.push(...add); _mVer++;
  const L=subsList(), nf=L.find(x=>x.k==='NETFLIX'), rent=L.find(x=>/Rent/.test(x.name));
  bCatF='s:subs'; bPer='all'; const subsRows=txRows(TODAY.slice(0,7)).filter(t=>/^tsN/.test(t.id)).length;
  bCatF='b:fixed'; const fixedRows=txRows(TODAY.slice(0,7)).filter(t=>/^tsR/.test(t.id)).length;
  bCatF='m:NETFLIX'; const merch=txRows(TODAY.slice(0,7)).filter(t=>/^tsN/.test(t.id)).length;
  bCatF=''; bPer='month'; S.money.budget.txns=T.filter(t=>!/^ts[NR]/.test(t.id)); _mVer++;
  return {nf:nf&&nf.cad, nfBill:nf&&nf.bill, rentBill:rent&&rent.bill, subsRows, fixedRows, merch}; });
ok('subscriptions are found from the bank (monthly, not bills)', mf.nf==='monthly' && mf.nfBill===false && mf.rentBill===true, JSON.stringify(mf));
ok('transactions filter by any category, bucket or merchant across all months', mf.subsRows===4 && mf.fixedRows===2 && mf.merch===4, JSON.stringify(mf));
// On schedule: real balances vs where the checks that landed say each bucket should be
const sb = await page.evaluate(() => { const keepS=S.money.sched, keepL=S.money.links, A=S.money.budget.accounts; A.push({name:'Test 360 Performance Savings', type:'savings', bal:500});
  delete S.money.links; S.money.sched={v:2, at:addDays(TODAY,-3), start:{tax:900,ef:0,cards:cardDebt(),house:0,ret:0}, rows:[]}; const tc={id:'tchk', d:addDays(TODAY,-1), gotOn:addDays(TODAY,-1), amt:400, got:true, split:{tax:100}}; S.money.checks.push(tc);
  const R=sbRows(), t=R.find(r=>r.k==='tax'); const r={linked:t.src.includes('360'), v:t.v, plan:t.plan, st:t.st, diff:Math.round(t.diff)};
  S.money.budget.accounts=A.filter(a=>a.name!=='Test 360 Performance Savings'); S.money.checks=S.money.checks.filter(c=>c.id!=='tchk'); S.money.sched=keepS; S.money.links=keepL; return r; });
ok('each bucket shows its real account vs the plan (ahead / behind)', sb.linked && sb.v===500 && sb.plan===1000 && sb.st==='behind' && sb.diff===-500, JSON.stringify(sb));
// Datum write-offs: log a purchase or confirm a bank charge → one Datum deductible each, never twice; money plan invests Mom's FI amount
const dw = await page.evaluate(() => { const D=ensureDatum(), B=S.money.budget, n0=D.expenses.length;
  B.txns.push({id:'tdOF', d:addDays(TODAY,-3), desc:'SP OTTO FREI OAKLAND CA', amt:-42.5, acct:'BofA', cat:'flex'}); _mVer++;
  const sug=dDedSugg().some(x=>x.t.id==='tdOF'&&x.sure); dDedYes('tdOF'); syncDatumDeductibles(S);
  const rows=B.deductibles.filter(x=>x.cat==='datum' && Math.abs(x.amt-42.5)<.01).length;
  const f=document.createElement('form'); f.innerHTML='<input name="n" value="Test wax"><input name="amt" value="12"><input name="v" value="Ferris"><input name="d" value="'+TODAY+'"><select name="b"><option>Wax Work</option></select>'; dLogBuy({preventDefault(){}, target:f}); syncDatumDeductibles(S);
  const logged=B.deductibles.some(x=>x.cat==='datum'&&x.desc==='Test wax'&&x.amt===12);
  const ret=fiRetMonthly(FI_().from+'-15')===FI_().monthly;
  D.expenses=D.expenses.filter(e=>e.txn!=='tdOF'&&e.name!=='Test wax'); B.txns=B.txns.filter(t=>t.id!=='tdOF'); syncDatumDeductibles(S); _mVer++; commit({skipXp:true});
  return {sug, rows, logged, ret}; });
ok('Datum: bank charges that look like supplies are suggested and count once', dw.sug && dw.rows===1, JSON.stringify(dw));
ok('Datum: logged purchases become write-offs', dw.logged, JSON.stringify(dw));
ok('money plan invests the FI plan amount once it starts', dw.ret, JSON.stringify(dw));
// Datum shopping list: suggestions skip what you have, ＋ adds to the list
const shp = await page.evaluate(() => { const D=ensureDatum(), n0=D.expenses.length, L=dShopSugg(); const first=L[0]&&L[0].n; dShopAdd(0); const added=D.expenses.some(e=>e.name===first&&e.status==='planned'); const gone=!dShopSugg().some(x=>x.n===first);
  D.expenses=D.expenses.filter(e=>!(e.name===first&&e.note==='suggested')); commit({skipXp:true}); return {n:L.length, added, gone}; });
ok('Datum shopping suggestions add to the list and disappear once added', shp.n>0 && shp.added && shp.gone, JSON.stringify(shp));
// Consistency: everything you do counts somewhere. Every KR source returns a number; learning, inspo and hangouts earn XP and feed KRs/areas; undoing returns it.
const cons = await page.evaluate(() => { const bad=ksrcAll().filter(k=>{ try { const v=fact(k[1]); return typeof v!=='number'||isNaN(v); } catch(e){ return true; } }).map(k=>k[1]);
  ensureDay(TODAY); const g=lrSub('guitar'), keepG=JSON.parse(JSON.stringify(g)), keepDL=JSON.parse(JSON.stringify(S.drawLearn||{})), x0=computeXP0(), m0=areaInfo('MIND').on, k0=fact('lessons');
  lrDone('guitar',g.lessons[0].id); const x1=computeXP0(); (g.inspo ||= []).push(inspoItem('https://example.com/x','')); const x2=computeXP0();
  const r={bad, lesson:x1>x0, inspo:x2>x1, kr:fact('lessons')===k0+1&&fact('learn:guitar')>=1, area:areaInfo('MIND').on>=m0};
  for (const k of Object.keys(g)) if (!(k in keepG)) delete g[k]; Object.assign(g, keepG); S.drawLearn=keepDL; autoHabits(); commit({skipXp:true}); r.back=computeXP0()===x0; return r; });
ok('every KR source returns a number', cons.bad.length===0, cons.bad.join(','));
ok('a lesson done earns XP and moves the Lessons KR', cons.lesson && cons.kr, JSON.stringify(cons));
ok('saving inspo earns XP', cons.inspo, JSON.stringify(cons));
ok('undoing a lesson takes today’s XP back', cons.back, JSON.stringify(cons));
// Old tax bills: they fold into the money plan — paid after cards, investing waits, plans are bills, deadlines show, paying earns XP and undoes
const td = await page.evaluate(() => { const keep = JSON.parse(JSON.stringify(S.money.taxDebts || [])), r = {};
  S.money.taxDebts = [{ id: 't1', yr: 2025, who: 'IRS', amt: 8000, pen: 2000, paid: [], plan: null, filed: '', fileBy: addDays(TODAY, 14) }, { id: 't2', yr: 2025, who: 'Illinois', amt: 1700, pen: 0, paid: [], plan: null, filed: '' }]; commit({ skipXp: true });
  r.total = tdTotal() === 11700;
  const P = projection(), hold = P.rows.filter(x => x.oldLeft > 0.5); r.rows = P.rows.length; r.paysOld = P.rows.some(x => x.old > 0) || !P.rows.length; r.investWaits = hold.every(x => x.ret === 0 && x.house === 0);
  const b0 = billsFor(TODAY, addDays(TODAY, 40)).amt; S.money.taxDebts[0].plan = { mo: 300, day: 28 }; _mVer++; r.planIsBill = billsFor(TODAY, addDays(TODAY, 40)).amt >= b0 + 300 - 0.01;
  r.calendar = dlAll().some(x => /File 2025 federal tax return/.test(x.text)) && dlAll().some(x => /IRS payment plan/.test(x.text));
  const x0 = computeXP(); tdPay(500, TODAY, 'test'); commit(); r.oldestFirst = tdPaid(S.money.taxDebts[0]) === 500 && tdPaid(S.money.taxDebts[1]) === 0;
  r.xp = computeXP() >= x0 + 50; r.kr = fact('taxdebt', TODAY, TODAY) === 500;
  tdUnpay('test'); commit({ skipXp: true }); r.undo = computeXP() === x0 && tdTotal() === 11700;
  location.hash = 'money'; view = 'money'; moneyTab = 'taxes'; render(); r.card = !!document.querySelector('.td-card .td-r');
  S.money.taxDebts = keep; commit({ skipXp: true }); moneyTab = 'now'; return r; });
ok('old tax bills: amounts add up', td.total);
ok('old tax bills: checks pay them after the cards, investing waits', td.paysOld && td.investWaits);
ok('old tax bills: a payment plan counts as a bill', td.planIsBill, JSON.stringify(td));
ok('old tax bills: filing + plan dates show on the calendar', td.calendar, JSON.stringify(td));
ok('old tax bills: paid oldest first, earn XP, count for KRs, undo cleanly', td.oldestFirst && td.xp && td.kr && td.undo, JSON.stringify(td));
ok('old tax bills: card shows on Money → Taxes', td.card, JSON.stringify(td));
// Piece board: references next to your own photos, side by side or sliding; removing keeps a copy; references count
const pb = await page.evaluate(() => { const D = ensureDatum(), keepP = JSON.parse(JSON.stringify(D.prototypes)), keepT = JSON.parse(JSON.stringify(D.refsTrash || [])), r = {};
  D.prototypes.push({ id: 'PT-TEST', name: 'Board test', status: 'carving', hours: 0, log: [{ d: TODAY, kind: 'photo', photo: 'w1' }], refs: [{ id: 'r1', img: 'a1', d: TODAY, from: 'upload' }, { id: 'r2', img: 'a2', d: TODAY, from: 'upload' }] });
  const k0 = fact('refs', TODAY, TODAY); r.kr = k0 >= 2;
  pbOpen('PT-TEST'); const m = document.getElementById('pb'); r.side = !!m && m.querySelectorAll('.pb-side .pb-pane img').length === 2;
  pbMode = 'slide'; pbRender(); r.slide = !!m.querySelector('.pb-slide .pb-top') && !!m.querySelector('.pb-range');
  pbSetCut(30); r.cut = m.querySelector('.pb-top').style.clipPath.includes('30%');
  pbSel('r', 1); pbRemove(); r.armed = D.prototypes.find(p => p.id === 'PT-TEST').refs.length === 2; pbRemove();
  r.removed = D.prototypes.find(p => p.id === 'PT-TEST').refs.length === 1 && (D.refsTrash || []).some(x => x.id === 'r2');
  pbClose(); pbMode = 'side'; D.prototypes = keepP; D.refsTrash = keepT; commit({ skipXp: true }); return r; });
ok('piece board: reference and your photo side by side', pb.side, JSON.stringify(pb));
ok('piece board: slide mode compares on one picture', pb.slide && pb.cut, JSON.stringify(pb));
ok('piece board: remove takes two taps and keeps a copy', pb.armed && pb.removed, JSON.stringify(pb));
ok('piece board: references count for the "References pinned" KR', pb.kr, JSON.stringify(pb));
// Piece design: change or clear the library design; attach / detach sketches; loose sketches don't repeat on every card
const ds = await page.evaluate(() => { const D = ensureDatum(), keepP = JSON.parse(JSON.stringify(D.prototypes)), keepA = JSON.parse(JSON.stringify(S.art || [])), r = {};
  D.prototypes.push({ id: 'PT-D1', name: 'One', status: 'carving', hours: 0, design: D.designs[0]?.id || '', log: [] }, { id: 'PT-D2', name: 'Two', status: 'carving', hours: 0, design: '', log: [] });
  (S.art ||= []).push({ id: 'ART-L', d: TODAY, kind: 'sketch', title: 'loose', imgs: ['x1'], proto: 'datum' });
  commit({ skipXp: true }); const two = D.prototypes.find(p => p.id === 'PT-D2');
  r.noRepeat = !pieceCard(D, two, 'bare').includes('x1');
  pSetDesign('PT-D2', D.designs[0]?.id || ''); r.design = two.design === (D.designs[0]?.id || '');
  pSetDesign('PT-D2', ''); r.clear = two.design === '';
  artAttach('ART-L', 'PT-D2'); r.attach = S.art.find(a => a.id === 'ART-L').proto === 'PT-D2' && pieceCard(D, two, 'bare').includes('x1');
  artDetach('ART-L'); r.detach = S.art.find(a => a.id === 'ART-L').proto === 'datum';
  artPickFor('PT-D1'); r.picker = !!document.querySelector('#g-sheet .ds-pick button'); gSheetClose();
  const ba = benchAssets; benchAssets = benchAssets || {}; artPickFor('PT-D1'); const nb = [...document.querySelectorAll('#g-sheet button')].find(b => /New sketch/.test(b.textContent)); nb && nb.click(); r.fromDatum = typeof artDraft === 'object' && artDraft && artDraft.proto === 'PT-D1'; document.querySelectorAll('.modal').forEach(m => m.remove()); benchAssets = ba;
  D.prototypes = keepP; S.art = keepA; commit({ skipXp: true }); return r; });
ok('piece design: unattached sketches no longer repeat on every piece', ds.noRepeat, JSON.stringify(ds));
ok('piece design: change or clear the design after creating a piece', ds.design && ds.clear, JSON.stringify(ds));
ok('piece design: attach and detach a sketch', ds.attach && ds.detach && ds.picker, JSON.stringify(ds));
ok('piece design: add a new sketch from Datum, already on the piece', ds.fromDatum, JSON.stringify(ds));
// Long-press menu on the Life icon wears the Life look, not Night CRT
const nq = await page.evaluate(() => { const b = document.querySelector('.nav button[data-tab="life"]'); if (!b) return { skip: true }; navMenu(b); const m = document.getElementById('navqa'), hl = m && m.dataset.hl; navMenuClose(); return { hl }; });
ok('Life long-press menu uses the Life look', nq.skip || nq.hl === 'street', JSON.stringify(nq));
// Press and hold a picture in Art / Datum → delete; it goes to Recently deleted and comes back with Restore
const pd = await page.evaluate(() => { const D = ensureDatum(), keep = JSON.stringify({ p: D.prototypes, a: S.art || [], m: D.mood || [], at: S.artTrash, pt: D.photoTrash, mt: D.moodTrash, rt: D.refsTrash }), r = {};
  D.prototypes.push({ id: 'PT-H', name: 'Hold', status: 'carving', hours: 0, design: '', log: [{ kind: 'photo', d: TODAY, t: 'photo', photo: 'php1' }], refs: [{ id: 'rf1', img: 'rimg', d: TODAY }] });
  (S.art ||= []).push({ id: 'ART-H', d: TODAY, kind: 'paper', title: 'hold me', imgs: ['aimg'] }); (D.mood ||= []).push({ id: 'MD-H', d: TODAY, img: 'mimg', cols: ['#000'] }); commit({ skipXp: true });
  const xp0 = computeXP();
  r.tagged = vArt().includes('data-hold="art:ART-H"') && galleryHtml().includes('data-hold="dph:php1"') && dMood().includes('data-hold="mood:MD-H"');
  r.sheet = !!holdInfo('art', 'ART-H')?.acts.some(a => /Delete/.test(a[0])) && !!holdInfo('dph', 'php1') && !!holdInfo('mood', 'MD-H') && !!holdInfo('pbref', 'PT-H|rf1');
  holdOpen('art:ART-H'); const btn = [...document.querySelectorAll('#hold-m button')].find(b => /Delete picture/.test(b.textContent)); btn && btn.click();
  picDel('dph', 'php1'); picDel('mood', 'MD-H'); picDel('pbref', 'PT-H|rf1');
  const p = D.prototypes.find(q => q.id === 'PT-H');
  r.gone = !S.art.some(a => a.id === 'ART-H') && !p.log.some(l => l.photo) && !D.mood.some(m => m.id === 'MD-H') && !p.refs.length;
  r.kept = S.artTrash.some(a => a.id === 'ART-H') && D.photoTrash.some(x => x.e.photo === 'php1') && D.moodTrash.some(x => x.id === 'MD-H') && D.refsTrash.some(x => x.id === 'rf1');
  r.fold = picTrashFold('art').includes('Restore') && (picTrashFold('datum').match(/Restore/g) || []).length >= 3;
  picUndo('art', 'ART-H'); picUndo('dph', 'php1'); picUndo('mood', 'MD-H'); picUndo('pbref', 'PT-H|rf1');
  r.back = S.art.some(a => a.id === 'ART-H' && !a.deletedAt) && p.log.some(l => l.photo === 'php1') && D.mood.some(m => m.id === 'MD-H') && p.refs.some(x => x.id === 'rf1');
  r.xp = computeXP() >= xp0;
  document.querySelectorAll('.modal,#toast-act').forEach(m => m.remove());
  const k = JSON.parse(keep); D.prototypes = k.p; S.art = k.a; D.mood = k.m; S.artTrash = k.at; D.photoTrash = k.pt; D.moodTrash = k.mt; D.refsTrash = k.rt; commit({ skipXp: true }); return r; });
ok('pictures: Art and Datum pictures respond to press and hold', pd.tagged && pd.sheet, JSON.stringify(pd));
ok('pictures: delete moves to Recently deleted, nothing wiped', pd.gone && pd.kept && pd.fold, JSON.stringify(pd));
ok('pictures: Restore puts every kind back', pd.back && pd.xp, JSON.stringify(pd));
// No two functions share a name (b306 had two artPick → picking photos in Add art silently broke)
{ const src = fs.readFileSync(APP, 'utf8'), seen = {}, dup = [];
  for (const m of src.matchAll(/^\s*(?:async\s+)?function\s+([A-Za-z0-9_$]+)\s*\(/gm)) { if (seen[m[1]]) dup.push(m[1]); seen[m[1]] = 1; }
  ok('no function is defined twice', dup.length === 0, dup.join(', ')); }
// Add art: picking photos fills the draft, Post saves one Art piece (no Procreate / Paper split)
const aa = await page.evaluate(async () => { const keep = JSON.stringify(S.art || []), ba = benchAssets, r = {};
  benchAssets = { upload: async () => ({ id: 'up' + Math.random().toString(36).slice(2, 7) }), delete: async () => {} };
  openArtAdd(); r.noKinds = ![...document.querySelectorAll('#ar .seg button')].some(b => /Procreate|Paper/.test(b.textContent));
  const f = new File([new Uint8Array([137, 80, 78, 71])], 'a.png', { type: 'image/png' });
  artPick({ files: [f] }); r.picked = artDraft && artDraft.files.length === 1 && !document.querySelector('#ar .btn.good')?.disabled;
  const n0 = (S.art || []).length; await artSave(); r.saved = (S.art || []).length === n0 + 1 && S.art[S.art.length - 1].kind === 'art';
  r.wall = !/Procreate|Paper/.test(vArt());
  benchAssets = ba; S.art = JSON.parse(keep); commit({ skipXp: true }); document.querySelectorAll('.modal').forEach(m => m.remove()); return r; });
ok('add art: picking photos works and Post saves it', aa.picked && aa.saved, JSON.stringify(aa));
ok('add art: one wall, no Procreate / Paper split', aa.noKinds && aa.wall, JSON.stringify(aa));
// Press and hold rows everywhere: every kind opens a menu; Delete is soft and Undo / Restore puts it back in place
const hk = await page.evaluate(() => { const r = {}, keep = JSON.stringify({ w: S.wins, i: S.ideas, q: S.quests, t: S.holdTrash, tx: S.money.budget.txns.length });
  (S.wins ||= []).push({ id: 'WH', d: TODAY, text: 'held win' }); (S.ideas ||= []).push({ id: 'IH', text: 'held idea', st: 'idea' }); (S.quests ||= []).push({ id: 'QH', text: 'held quest', size: 'S' });
  S.money.budget.txns.push({ id: 'TH', d: TODAY, desc: 'HELD TXN', amt: -5, acct: 'X', cat: 'other' }); commit({ skipXp: true });
  r.menus = ['win:WH', 'idea:IH', 'quest:QH', 'txn:TH'].every(sp => { const [k, id] = sp.split(':'); return !!holdInfo(k, id)?.acts.length; });
  const ii = S.ideas.findIndex(x => x.id === 'IH'); holdGo('idea', 'IH'); r.gone = !S.ideas.some(x => x.id === 'IH') && S.holdTrash.some(e => e.id === 'IH');
  r.card = holdTrashCard().includes('held idea'); holdBack('idea', 'IH'); r.back = S.ideas.findIndex(x => x.id === 'IH') === ii;
  holdGo('txn', 'TH'); holdBack('txn', 'TH'); r.txn = S.money.budget.txns.some(t => t.id === 'TH');
  const d = ensureDay(curDay), k3 = JSON.stringify(d.top3); d.top3[0] = { ...d.top3[0], text: 'move me', done: false }; r.t3 = !!holdInfo('t3', '0');
  const nx = ensureDay(addDays(curDay, 1)), kn = JSON.stringify(nx.top3); t3Tomorrow(0); r.moved = nx.top3.some(t => t.text === 'move me') && !d.top3[0].text;
  d.top3 = JSON.parse(k3); nx.top3 = JSON.parse(kn);
  const k = JSON.parse(keep); S.wins = k.w; S.ideas = k.i; S.quests = k.q; S.holdTrash = k.t; S.money.budget.txns = S.money.budget.txns.filter(t => t.id !== 'TH'); commit({ skipXp: true });
  document.querySelectorAll('#toast-act').forEach(m => m.remove()); return r; });
ok('hold menus: wins, ideas, quests, transactions, Top 3', hk.menus && hk.t3, JSON.stringify(hk));
ok('hold delete is soft: Recently deleted + restore in the same spot', hk.gone && hk.card && hk.back && hk.txn, JSON.stringify(hk));
ok('hold: move a Top 3 to tomorrow', hk.moved, JSON.stringify(hk));
// Deleted transactions stay deleted: the bank sync (Era feed) and imports never bring them back; Undo lets it back in
const tg = await page.evaluate(async () => { const B = S.money.budget, keep = JSON.stringify({ t: B.txns, g: B.gone, h: S.holdTrash, s: B.syncedAt }), lib = mcpLib, r = {};
  const acc = { accounts: [{ account_group_key: 'AK', institution: 'Bank of America', name: 'Checking', type: 'checking', balance: { current: 100 } }] };
  const era = [{ transaction_id: 'ZT1', date: TODAY, description: 'ZOMBIE COFFEE', amount: -4.5, account_group_key: 'AK' }, { transaction_id: 'ZT2', date: TODAY, description: 'ZOMBIE TACO', amount: -9, account_group_key: 'AK' }];
  mcpLib = { callTool: async (sv, tool) => ({ payload: tool === 'accounts__list_financial_accounts' ? acc : { transactions: era, total_results: era.length } }) };
  const sync = async () => { bankBusy = false; await bankRefresh(false); };
  await sync(); const z = () => B.txns.filter(t => /ZOMBIE/.test(t.desc)); r.in = z().length === 2;
  delTxn(z().find(t => t.tid === 'ZT1').id); holdGo('txn', z().find(t => t.tid === 'ZT2').id);
  await sync(); await sync(); r.stayGone = z().length === 0;
  importTxns([{ d: TODAY, desc: 'ZOMBIE COFFEE', amt: -4.5, acct: 'BofA' }], S, true); r.importGone = z().length === 0;
  holdBack('txn', 'x'); const e = S.holdTrash.filter(e => e.k === 'txn' && /ZOMBIE TACO/.test(e.x.desc)).pop(); holdBack('txn', e.id); await sync(); r.undo = z().length === 1 && z()[0].tid === 'ZT2';
  // rows that came back before this fix are taken out again on start
  const back = { ...era[0] }; const k = JSON.parse(keep); B.gone = {}; delete B.goneFix; const ex = S.holdTrash.find(e => e.k === 'txn' && /ZOMBIE COFFEE/.test(e.x.desc));
  B.txns.push({ id: 'again', d: TODAY, desc: 'ZOMBIE COFFEE', amt: -4.5, acct: 'BofA', tid: 'ZT1', cat: 'other' }); migrate(S); r.migrated = !B.txns.some(t => t.id === 'again') && !!B.gone['tid:ZT1'] && !!ex;
  mcpLib = lib; B.txns = k.t; B.gone = k.g; S.holdTrash = k.h; B.syncedAt = k.s; commit({ skipXp: true }); document.querySelectorAll('#toast-act').forEach(m => m.remove()); return r; });
ok('deleted transactions stay deleted after bank syncs and imports', tg.in && tg.stayGone && tg.importGone, JSON.stringify(tg));
ok('undo a deleted transaction lets it back in; ones that came back before the fix are removed', tg.undo && tg.migrated, JSON.stringify(tg));
// The line under the character is a quote with who said it; tap → next; hold → save / never again
const sg = await page.evaluate(() => { const r = {}, keep = JSON.stringify({ a: S.sageSaved, n: S.sageNo }); curDay = TODAY; view = 'today'; ensureDay(TODAY).checkin = ensureDay(TODAY).checkin || { at: 'x' }; quoteOn = false; render(); r.hiddenFirst = !document.querySelector('#view .td-quip, #view .td-say, #view .hud-q, #view #quip'); statSheetOpen();   /* b373: no quote on Today; your character says it on the stat screen */
  const el = document.querySelector('#g-sheet .cs-say #quip'); r.quote = !!el && /—/.test(el.textContent) && SAGE.some(q => el.textContent.includes(q[1]));
  const t0 = el.textContent; sageNext(); r.next = sageHtml() !== '' && sageNow() !== SAGE[-1] && t0 !== `“${sageNow()[0]}” — ${sageNow()[1]}`;
  const q = sageNow(), k = sageKey(q), h = holdInfo('sage', '0'); r.menu = !!h && h.acts.length === 2;
  sageSave(k); r.saved = sageCard().includes(q[1]); sageHide(k); r.hidden = !sageList().includes(q); gSheetClose();
  const k2 = JSON.parse(keep); S.sageSaved = k2.a; S.sageNo = k2.n; commit({ skipXp: true }); document.querySelectorAll('#toast-act').forEach(m => m.remove()); return r; });
ok('the quote lives on your stat screen (TEGA SAYS), not on Today: it has its author; tap for the next one', sg.hiddenFirst && sg.quote && sg.next, JSON.stringify(sg));
ok('hold a quote: save it (Settings) or never see it again', sg.menu && sg.saved && sg.hidden, JSON.stringify(sg));
// iPhone app: YouTube refuses embeds from capacitor:// (error 153) → the phone plays through our https page (docs/yt.html); web embeds directly
const yt = await page.evaluate(() => { const keepV = YVID, id = Object.keys(YP)[0]; YVID = { [id]: { v: 'dQw4w9WgXcQ', start: 12 } }; const r = {};
  r.web = /youtube-nocookie\.com\/embed\/dQw4w9WgXcQ/.test(yLoop(id)); const was = window.claude; window.claude = Object.assign({}, was || {}, { native: true });
  const L = yLoop(id); r.phone = L.includes(YT_HOST + '?v=dQw4w9WgXcQ') && /loop=1/.test(L) && /mute=1/.test(L);
  yVidPlay(id); const f = [...document.querySelectorAll('iframe')].map(x => x.src).find(u => u.startsWith(YT_HOST)); r.sheet = !!f && /start=12/.test(f);
  document.querySelectorAll('.modal,.g-sh,#gsh').forEach(m => m.remove()); window.claude = was; YVID = keepV; return r; });
ok('YouTube on the phone plays through the https video page; web keeps the direct player', yt.web && yt.phone && yt.sheet, JSON.stringify(yt));
// Home: quests are back on the page (side quests + this week + season), the old “More” fold is gone, log lives in Content
const hq = await page.evaluate(() => { const r = {}, keep = JSON.stringify({ q: S.quests, w: S.wins }); curDay = TODAY; view = 'today';
  (S.quests ||= []).push({ id: 'HQ1', text: 'home quest', size: 'S' }); commit({ skipXp: true }); render(); const v = document.getElementById('view').innerHTML;
  r.quests = /qh-side[\s\S]{0,120}Side quests/.test(v) && v.includes('home quest') && /Defeat|defeated/.test(v); r.noMore = !/more-fold/.test(v) && !/📝 Log/.test(v);
  r.oneQuests = (v.match(/>Side quests</g) || []).length === 1; r.win = v.includes('homeOpen.win') || /winInput/.test(v);
  ctTab = 'plan'; view = 'content'; render(); r.log = /📝 Log/.test(document.getElementById('view').innerHTML);
  const k = JSON.parse(keep); S.quests = k.q; S.wins = k.w; view = 'today'; commit({ skipXp: true }); return r; });
ok('b364: Today is just the day — no side quests, stretch, playlist or bank notice below the fight', !hq.quests && hq.oneQuests === false && !/qh-side|td-foot|nextup/.test(await page.evaluate(() => { go('today'); return document.getElementById('view').innerHTML; })), JSON.stringify(hq));
ok('the More fold is gone; wins stay on Today; the log moved to Content', hq.noMore && hq.win && hq.log, JSON.stringify(hq));
// Hold anything deletable → red ✕ in its corner deletes it (Undo/restore as always); ⋯ opens the full menu; tap elsewhere cancels
const hx = await page.evaluate(() => { const r = {}, keep = JSON.stringify({ w: S.wins, h: S.holdTrash, l: S.learn }); curDay = TODAY; view = 'today';
  S.wins.push({ id: 'HX1', d: TODAY, text: 'corner x win' }); commit({ skipXp: true }); render();
  const el = document.querySelector('[data-hold="win:HX1"]'); holdOpen('win:HX1', el);
  r.badge = !!document.querySelector('#selbar .sel-del') && el.classList.contains('sel-on') && !document.querySelector('.hold-x') && !document.getElementById('hold-m');
  document.body.dispatchEvent(new PointerEvent('pointerdown', { bubbles: true })); r.cancel = !document.getElementById('selbar') && !document.querySelector('.sel-on');
  holdOpen('win:HX1', document.querySelector('[data-hold="win:HX1"]')); document.querySelector('#selbar .sel-del').click(); r.deleted = !S.wins.some(w => w.id === 'HX1') && S.holdTrash.some(e => e.id === 'HX1');
  holdBack('win', 'HX1'); r.undo = S.wins.some(w => w.id === 'HX1');
  // Learning subjects: hold → ✕ deletes the subject (restorable), ⋯ offers Archive
  const subs = lrSubs(); subs.push({ id: 'SUBX', name: 'Spanish', icon: '🇪🇸', kind: 'custom', lessons: [], log: [] }); commit({ skipXp: true }); view = 'learn'; lrTab = 'SUBX'; render();
  const t = document.querySelector('[data-hold="lrsub:SUBX"]'); r.subTile = !!t; holdOpen('lrsub:SUBX', t); r.subMore = !!document.querySelector('#selbar [aria-label="More actions"]');
  document.querySelector('#selbar .sel-del').click(); r.subGone = !lrSubs().some(x => x.id === 'SUBX') && lrTab !== 'SUBX'; holdBack('lrsub', 'SUBX'); r.subBack = lrSubs().some(x => x.id === 'SUBX');
  const k = JSON.parse(keep); S.wins = k.w; S.holdTrash = k.h; S.learn = k.l; view = 'today'; commit({ skipXp: true }); holdBadgeOff(); document.querySelectorAll('#toast-act').forEach(m => m.remove()); return r; });
ok('hold: the row is selected, a bar offers Delete; tap elsewhere cancels; Delete has Undo', hx.badge && hx.cancel && hx.deleted && hx.undo, JSON.stringify(hx));
ok('hold a Learning subject: Delete removes it (restorable), ⋯ has Archive', hx.subTile && hx.subMore && hx.subGone && hx.subBack, JSON.stringify(hx));
// ⋯ on a held item opens the full menu with no error (b315 broke it: its tap code carried &quot;)
const hm = await page.evaluate(async () => { const keep = JSON.stringify(S.ideas || []); (S.ideas ||= []).push({ id: 'HM1', text: 'idea', st: 'idea' });
  const el = document.createElement('div'); el.setAttribute('data-hold', 'idea:HM1'); document.body.appendChild(el); holdOpen('idea:HM1', el);
  let err = null; try { document.querySelector('#selbar [aria-label="More actions"]').click(); } catch (e) { err = e.message; } await new Promise(r => setTimeout(r, 60));
  const r = { err, sheet: !!document.getElementById('hold-m'), errbar: !!document.getElementById('errbar') }; document.getElementById('hold-m')?.remove(); el.remove(); holdBadgeOff(); S.ideas = JSON.parse(keep); return r; });
ok('hold → ⋯ opens the full menu, no error', !hm.err && hm.sheet && !hm.errbar, JSON.stringify(hm));
// Mass delete: hold one → bar; tap others to add; Delete N removes all; one Undo brings all back
const md = await page.evaluate(async () => { const keep = JSON.stringify({ w: S.wins, h: S.holdTrash }); curDay = TODAY; view = 'today';
  for (const n of [1, 2, 3]) S.wins.push({ id: 'MD' + n, d: TODAY, text: 'bulk ' + n }); commit({ skipXp: true }); render();
  const q = n => document.querySelector(`[data-hold="win:MD${n}"]`), r = {};
  holdOpen('win:MD1', q(1)); r.bar = !!document.getElementById('selbar'); q(2).click(); q(3).click(); r.count = /Delete 3/.test(document.getElementById('selbar')?.textContent || '');
  q(3).click(); r.untoggle = /Delete 2/.test(document.getElementById('selbar')?.textContent || ''); q(3).click();
  document.querySelector('#selbar .sel-del').click(); r.gone = !S.wins.some(w => /^MD/.test(w.id)); r.noBar = !document.getElementById('selbar');
  const u = document.querySelector('#toast-act button'); u && u.click(); r.back = S.wins.filter(w => /^MD/.test(w.id)).length === 3;
  const k = JSON.parse(keep); S.wins = k.w; S.holdTrash = k.h; commit({ skipXp: true }); document.querySelectorAll('#toast-act').forEach(m => m.remove()); return r; });
ok('mass delete: hold one, tap others, delete them all, one Undo brings all back', md.bar && md.count && md.untoggle && md.gone && md.noBar && md.back, JSON.stringify(md));
// Selecting is minimal: no badges floating over rows, selected rows don't grow or overlap their neighbours
const so = await page.evaluate(async () => { const keep = JSON.stringify(S.wins); curDay = TODAY; view = 'today'; for (const n of [1, 2, 3]) S.wins.push({ id: 'SO' + n, d: TODAY, text: 'row ' + n }); commit({ skipXp: true }); render(); await document.fonts.ready; await new Promise(r => setTimeout(r, 400));   /* CI loads web fonts mid-test: measure after they settle */
  const q = n => document.querySelector(`[data-hold="win:SO${n}"]`), before = [1, 2, 3].map(n => q(n).getBoundingClientRect());
  holdOpen('win:SO1', q(1)); q(2).click(); q(3).click(); await new Promise(r => setTimeout(r, 350)); const after = [1, 2, 3].map(n => q(n).getBoundingClientRect());
  const gap = A => [A[1].top - A[0].bottom, A[2].top - A[1].bottom], same = before.every((b, i) => Math.abs(b.height - after[i].height) < 1 && Math.abs(b.width - after[i].width) < 1 && Math.abs(b.top - after[i].top) < 1 && Math.abs(b.left - after[i].left) < 1);   /* b350: wins are chips — nothing moves */
  const r = { badges: document.querySelectorAll('.hold-x').length, same, three: /Delete 3/.test(document.getElementById('selbar')?.textContent || '') };
  holdBadgeOff(); S.wins = JSON.parse(keep); commit({ skipXp: true }); return r; });
ok('selecting is minimal: no floating badges, rows keep their size and place', so.badges === 0 && so.same && so.three, JSON.stringify(so));
// Tape vault (Modeling → Tapes): move from Photos → sort → iOS asked before removing originals; send = +10 XP; hold to delete; files purged 30 days later
const vt = await page.evaluate(async () => { const r = {}, keep = JSON.stringify({ v: S.vault, h: S.holdTrash }), wasN = window.native, calls = {};
  S.vault = []; view = 'model'; mTab = 'vault'; render(); r.webNote = /lives on your iPhone/.test(document.getElementById('view').innerHTML) && /Tapes/.test(document.getElementById('view').innerHTML);
  window.native = Object.assign({}, wasN || {}, { vault: { ok: true, path: n => 'file:///vault/' + n, src: n => 'blob:' + n,
    pick: async () => [{ id: 'v1', kind: 'video', file: 'v1.mov', thumb: 'v1_t.jpg', dur: 63, size: 80 << 20, asset: 'A1' }, { id: 'v2', kind: 'photo', file: 'v2.jpg', thumb: 'v2_t.jpg', size: 3 << 20, asset: 'A2' }],
    deleteFromPhotos: async a => { calls.del = a; return { ok: true, deleted: a.length }; }, remove: async f => { calls.rm = f; }, share: async f => { calls.share = f; return true; } } });
  await vaultAdd(); r.added = S.vault.length === 2 && S.vault[0].cat === 'tape' && S.vault[1].cat === 'selfie' && !!document.getElementById('vlt-m');
  await vaultClean(); r.photos = JSON.stringify(calls.del) === '["A1","A2"]' && S.vault.every(x => x.fromPhotos === TODAY);
  render(); r.grid = document.querySelectorAll('.vt-it').length === 2 && /1:03/.test(document.getElementById('view').innerHTML) && /Latest self-tape/.test(document.getElementById('view').innerHTML);
  const x0 = computeXP(); await vSend('v1'); r.sent = JSON.stringify(calls.share) === '["v1.mov"]' && computeXP() >= x0 + 10 && fact('tapesent', TODAY, TODAY) === 1;
  holdGo('vault', 'v2'); r.soft = !S.vault.some(x => x.id === 'v2') && S.holdTrash.some(e => e.k === 'vault' && e.id === 'v2');
  S.holdTrash.find(e => e.id === 'v2').at = addDays(TODAY, -31); vaultPurge(); r.purged = JSON.stringify(calls.rm) === '["v2.jpg","v2_t.jpg"]' && !S.holdTrash.some(e => e.id === 'v2');
  window.native = wasN; const k = JSON.parse(keep); S.vault = k.v || []; S.holdTrash = k.h; view = 'today'; commit({ skipXp: true }); document.querySelectorAll('.modal,#toast-act').forEach(m => m.remove()); return r; });
ok('tape vault: Modeling → Tapes; move from Photos, sorted (tape / selfie), iOS asked to remove originals', vt.webNote && vt.added && vt.photos && vt.grid, JSON.stringify(vt));
ok('tape vault: send a self-tape = +10 XP + goal source; delete is soft, files purged after 30 days', vt.sent && vt.soft && vt.purged, JSON.stringify(vt));
const yv = await page.evaluate(() => { const n0=yDayN(), r={}; for (const f of Object.keys(YFLOWS)){ const N=[...Array(21)].map((_,i)=>yFlowN(f,n0+i));
  r[f]={ok:N.every(x=>x.length&&x.every(id=>YP[id])&&new Set(x).size===x.length), shared:N.slice(1).reduce((a,x,i)=>a+x.filter(id=>N[i].includes(id)).length,0), firsts:new Set(N.map(x=>x[0])).size, lasts:new Set(N.map(x=>x.at(-1))).size, same:JSON.stringify(yFlow(f))===JSON.stringify(yFlowN(f,n0))}; } return r; });
ok('stretch flows change nightly: no pose from last night, openers and closers rotate, no pose twice in a flow', Object.values(yv).every(x=>x.ok&&x.same&&x.shared===0&&x.firsts>=3&&x.lasts>=3), JSON.stringify(yv));
// Wishlist loot: add (rarity by price), wants cool off, ★ target, stash, claim → XP + win; hold to delete
const wl = await page.evaluate(async () => { const keep = JSON.stringify({ w: S.money.wish, wins: S.wins, h: S.holdTrash }), r = {}; S.money.wish = [];
  wishSheet(); document.getElementById('wishN').value = 'Steamer'; document.getElementById('wishP').value = '120'; wishKind(true); wishSave();
  wishSheet(); document.getElementById('wishN').value = 'Jordan 4s'; document.getElementById('wishP').value = '230'; wishSave();
  const L = wishL(), st = L.find(w => w.name === 'Steamer'), jd = L.find(w => w.name === 'Jordan 4s');
  r.rar = wishRar(120)[0] === 'Rare' && wishRar(230)[0] === 'Epic' && wishRar(800)[0] === 'Legendary'; r.target = st.target && !jd.target; r.cool = /cooling/.test(wishLock(jd) || '') && !wishLock(st);
  moneyTab = 'now'; view = 'money'; render(); r.card = /🎁 Wishlist/.test(document.getElementById('view').innerHTML) && !!document.querySelector('[data-hold="wish:' + st.id + '"]');
  const x0 = computeXP(), w0 = S.wins.length; wishStashGo(st.id, 100); r.notYet = !st.claimed; wishClaim(st.id); r.blocked = !st.claimed; wishStashGo(st.id, 20); wishClaim(st.id);
  r.claimed = !!st.claimed && S.wins.length === w0 + 1 && computeXP() >= x0 + 10; r.nextTarget = jd.target === false || jd.target === true;
  holdGo('wish', jd.id); r.del = !wishL().some(w => w.id === jd.id); holdBack('wish', jd.id); r.back = wishL().some(w => w.id === jd.id);
  const k = JSON.parse(keep); S.money.wish = k.w || []; S.wins = k.wins; S.holdTrash = k.h; view = 'today'; commit({ skipXp: true }); document.querySelectorAll('.modal,#toast-act').forEach(m => m.remove()); return r; });
ok('wishlist: rarity by price, wants cool off, one ★ target, shows in Money', wl.rar && wl.target && wl.cool && wl.card, JSON.stringify(wl));
ok('wishlist: stash, claim only when fully saved → XP + a win; hold to delete, restorable', wl.notYet && wl.blocked && wl.claimed && wl.del && wl.back, JSON.stringify(wl));
// Goals page: key result rows with long hints stay inside their card
const krw = await page.evaluate(async () => { const Q = S.quarters[THIS_Q]; if (!Q || !Q.objectives || !Q.objectives[0]) return { skip: 1 }; const o = Q.objectives[0], keep = JSON.stringify(o.krs);
  o.krs.push({ id: 'krW', text: 'Study or build sessions with a long name', target: 12, current: 0, how: 'One focused 60-min block a week on engineering or code for Datum tools and more' });
  commit({ skipXp: true }); view = 'quarter'; qOpen = o.id; render(); await new Promise(r => setTimeout(r, 200)); let bad = 0;
  for (const r of document.querySelectorAll('.krl')) { const cb = r.closest('.card').getBoundingClientRect(); for (const e of r.querySelectorAll('*')) { const b = e.getBoundingClientRect(); if (b.width && b.right > cb.right + 0.5) bad++; } }
  o.krs = JSON.parse(keep); view = 'today'; commit({ skipXp: true }); return { bad }; });
ok('goals: key result rows stay inside the card, long hints wrap', krw.skip || krw.bad === 0, JSON.stringify(krw));
// One activity ticks everything about it: night stretch → gym daily quest “stretch or mobility”, a Stretch habit, a “stretch” Top 3; untick sticks
const lk = await page.evaluate(() => { const r = {}, keep = JSON.stringify({ y: S.yoga, h: S.habits, ho: S.habitsOff, d: S.days[TODAY], q: S.quarters });
  S.habits.push({ id: 'hStr', name: 'Nightly stretch', icon: '🌙' }); const d = ensureDay(TODAY); d.top3[2] = { ...d.top3[2], text: 'do my stretches', done: false };
  delete d.top3[2].autoOff; delete d.top3[2].autoDone; commit({ skipXp: true });
  r.before = !aQuest().L.find(x => x.k === 'mob').ok && !d.habits.hStr;
  Y_().log.push({ d: TODAY, f: 'wind', mins: 12 }); commit({ skipXp: true });
  r.quest = aQuest().L.find(x => x.k === 'mob').ok; r.habit = !!ensureDay(TODAY).habits.hStr; r.top3 = !!ensureDay(TODAY).top3[2].done;
  curDay = TODAY; toggleTop3(2); commit({ skipXp: true }); r.untickSticks = !ensureDay(TODAY).top3[2].done;
  // a goal that counts a switched-off habit brings the habit back
  S.habitsOff = [...(S.habitsOff || []), { id: 'hRd', name: 'Read 30 min', icon: '📖' }]; const o = (S.quarters[THIS_Q].objectives || [])[0];
  if (o) { o.krs.push({ id: 'krRd', text: 'Reading days', target: 30, current: 0, src: 'habit:hRd' }); commit({ skipXp: true }); r.habitBack = S.habits.some(h => h.id === 'hRd'); } else r.habitBack = true;
  const k = JSON.parse(keep); S.yoga = k.y; S.habits = k.h; S.habitsOff = k.ho; S.days[TODAY] = k.d; S.quarters = k.q; commit({ skipXp: true }); return r; });
ok('night stretch ticks the gym daily quest, a stretch habit and a stretch Top 3 (untick sticks)', lk.before && lk.quest && lk.habit && lk.top3 && lk.untickSticks, JSON.stringify(lk));
ok('a goal counting a switched-off habit switches it back on', lk.habitBack, JSON.stringify(lk));
// Life → “Next up” opens that subject's lessons even when you're already on the Learning page
const nxu = await page.evaluate(async () => { const keep = JSON.stringify(S.learn), r = {}; const subs = lrSubs(); subs.unshift({ id: 'NXS', name: 'Piano', icon: '🎹', kind: 'custom', lessons: [{ id: 'L1', t: 'C major scale', url: 'https://example.com', mins: 10 }], log: [] });
  commit({ skipXp: true }); location.hash = 'learn'; await new Promise(r => setTimeout(r, 300)); lrTab = 'goals'; render(); const nx = lifeNext(), c = lrContinue(); r.points = nx.go === 'lrContinueGo()' && nx.t.startsWith(c.s.t);   // b324: whatever you were last on
  (0, eval)(nx.go); await new Promise(r => setTimeout(r, 400)); r.opened = lrTab === c.x.id && !!document.getElementById('lr-upnext') && (document.getElementById('g-sheet')?.textContent || '').includes(c.s.t); gSheetClose();
  S.learn = JSON.parse(keep); commit({ skipXp: true }); location.hash = 'today'; await new Promise(r => setTimeout(r, 200)); return r; });
ok('Life “Next up” opens the subject you were last on, straight to its next step — even from the Learning page', nxu.points && nxu.opened, JSON.stringify(nxu));
// Keyboard open (visible screen shrinks) → the New quest sheet and its text box stay above the keyboard
const kb = await page.evaluate(async () => { const R = document.documentElement;
  openQuick(); await new Promise(r => setTimeout(r, 450)); R.style.setProperty('--vvt', '0px'); R.style.setProperty('--vvh', '380px'); R.classList.add('kb-open'); await new Promise(r => requestAnimationFrame(() => requestAnimationFrame(r))); const m = [...document.querySelectorAll('.modal')].pop(), c = m && m.querySelector('.card'), inp = m && m.querySelector('input,textarea');
  const cb = c ? c.getBoundingClientRect() : null, ib = inp ? inp.getBoundingClientRect() : null;
  const r = { sheet: !!cb && cb.bottom <= 381 && cb.top >= 0, input: !!ib && ib.bottom <= 381 && ib.top >= 0 };
  m && m.remove(); R.style.removeProperty('--vvt'); R.style.removeProperty('--vvh'); R.classList.remove('kb-open'); return r; });
ok('keyboard open: the New quest sheet and its text box stay above the keyboard', kb.sheet && kb.input, JSON.stringify(kb));
// Pose demo: the circle crops it → tap opens the whole pose (vertical shorts at 9:16, uncropped, looping); tap closes
const yx = await page.evaluate(() => { const keepV = YVID, id = Object.keys(YP)[0]; YVID = { [id]: { v: 'dQw4w9WgXcQ', short: 1 } }; const r = {};
  const h = document.createElement('div'); h.innerHTML = yLoop(id); document.body.appendChild(h); h.querySelector('.yg-vid').click();
  const m = document.getElementById('yx'), f = m && m.querySelector('.yx-f'); r.open = !!m && /loop=1|loop%3D1/.test(m.innerHTML); if (f) { const b = f.getBoundingClientRect(); r.whole = Math.abs(b.width / b.height - 9 / 16) < 0.02 && b.bottom <= innerHeight && b.top >= 0; }
  m && m.click(); r.closed = !document.getElementById('yx'); h.remove(); YVID = keepV; return r; });
ok('pose demo: tap the circle to see the whole pose (uncropped), tap to close', yx.open && yx.whole && yx.closed, JSON.stringify(yx));
{ const vp = await browser.newPage();
  // stand-in for YouTube's player script: builds the iframe from the options and counts play() calls
  await vp.route('https://www.youtube.com/iframe_api', r => r.fulfill({ contentType: 'text/javascript', body: `window.YT={Player:function(id,o){ var el=document.getElementById(id), f=document.createElement('iframe'); f.id=id; f.src=o.host+'/embed/'+o.videoId+'?'+new URLSearchParams(o.playerVars); el.replaceWith(f); window._yt={plays:0,muted:0,state:-1}; this.mute=function(){_yt.muted++}; this.playVideo=function(){_yt.plays++}; this.getPlayerState=function(){ return _yt.state; }; this.seekTo=function(){}; var me=this; setTimeout(function(){ o.events.onReady({target:me}); },0); }}; setTimeout(function(){ onYouTubeIframeAPIReady(); },0);` }));
  await vp.route('https://ewheridot-ux.github.io/**', r => r.fulfill({ body: fs.readFileSync(new URL('../docs/yt.html', import.meta.url)), contentType: 'text/html' }));
  await vp.goto('https://ewheridot-ux.github.io/tega-app/yt.html?v=dQw4w9WgXcQ&loop=1&mute=1&autoplay=1&controls=0&start=9'); await vp.waitForTimeout(300);
  const yt = await vp.evaluate(() => ({ src: document.querySelector('iframe')?.src || '', plays: window._yt?.plays || 0, muted: window._yt?.muted || 0, tap: !!document.getElementById('tap') }));
  // a tap on a clip the phone held back starts it and is NOT passed to the app (which would close the view); a tap while it plays is
  const tp = await vp.evaluate(async () => { const got = []; addEventListener('message', e => got.push(e.data && e.data.tegaYt)); const t = document.getElementById('tap');
    _yt.state = 5; const p0 = _yt.plays; t.click(); await new Promise(r => setTimeout(r, 50)); const r = { startsIt: _yt.plays > p0, staysOpen: got.length === 0 };
    _yt.state = 1; t.click(); await new Promise(r => setTimeout(r, 50)); r.passesWhenPlaying = got.includes('tap'); return r; });
  ok('a tap on a paused clip plays it instead of closing the view; a tap while it plays opens/closes', tp.startsIt && tp.staysOpen && tp.passesWhenPlaying, JSON.stringify(tp));
  await vp.goto('https://ewheridot-ux.github.io/tega-app/yt.html?v=bad"><script>'); await vp.waitForTimeout(200); const bad = await vp.evaluate(() => document.querySelectorAll('iframe').length + (window.YT ? 1 : 0)); await vp.close();
  ok('video page builds the YouTube player, starts it by itself (muted), a tap plays it too, and ignores bad links', /embed\/dQw4w9WgXcQ\?/.test(yt.src) && /playlist=dQw4w9WgXcQ/.test(yt.src) && /start=9/.test(yt.src) && yt.plays >= 1 && yt.muted >= 1 && yt.tap && bad === 0, JSON.stringify(yt) + ' bad=' + bad); }
// on the phone the clip page swallows taps and posts 'tap' back: the circle still opens the big view, and a tap closes it
const ytap = await page.evaluate(async () => { const keepV = YVID, id = Object.keys(YP)[0]; YVID = { [id]: { v: 'dQw4w9WgXcQ' } }; const r = {};
  const h = document.createElement('div'); h.innerHTML = yLoop(id); document.body.appendChild(h); const f = h.querySelector('iframe');
  const send = fr => window.dispatchEvent(new MessageEvent('message', { data: { tegaYt: 'tap' }, origin: 'https://ewheridot-ux.github.io', source: fr.contentWindow }));
  send(f); r.open = !!document.getElementById('yx'); const g = document.querySelector('#yx iframe'); if (g) send(g); r.closed = !document.getElementById('yx');
  window.dispatchEvent(new MessageEvent('message', { data: { tegaYt: 'tap' }, origin: 'https://evil.example', source: f.contentWindow })); r.ignoresOthers = !document.getElementById('yx');
  h.remove(); YVID = keepV; return r; });
ok('phone clip taps: tap the circle opens the whole pose, tap closes it (only from our video page)', ytap.open && ytap.closed && ytap.ignoresOthers, JSON.stringify(ytap));
// a real finger tap on a phone clip the phone held back must play it, not open/close anything (b323: taps used to be swallowed by the layer behind)
{ const ytApi = `window.YT={Player:function(id,o){ var el=document.getElementById(id), f=document.createElement('iframe'); f.id=id; f.src='about:blank'; el.replaceWith(f); window._yt={plays:0,state:-1}; this.mute=function(){}; this.playVideo=function(){_yt.plays++}; this.getPlayerState=function(){ return _yt.state; }; this.seekTo=function(){}; var me=this; window._ytEv=o.events; setTimeout(function(){ o.events.onReady({target:me}); },0); }}; setTimeout(function(){ onYouTubeIframeAPIReady(); },0);`;
  await page.route('https://www.youtube.com/iframe_api', r => r.fulfill({ contentType: 'text/javascript', body: ytApi }));
  await page.route('https://ewheridot-ux.github.io/**', r => r.fulfill({ body: fs.readFileSync(new URL('../docs/yt.html', import.meta.url)), contentType: 'text/html' }));
  await page.evaluate(() => { window._keepC = window.claude; window._keepV = YVID; const id = Object.keys(YP)[0]; YVID = { [id]: { v: 'dQw4w9WgXcQ' } };
    window.claude = Object.assign({}, window.claude || {}, { native: {} }); document.getElementById('yx')?.remove();
    const h = document.createElement('div'); h.id = 'ytest'; h.style.cssText = 'position:fixed;left:40px;top:120px;width:300px;z-index:99999'; h.innerHTML = yLoop(id); document.body.appendChild(h); });
  await page.waitForTimeout(1200);
  const fr = page.frames().find(f => f.url().startsWith('https://ewheridot-ux.github.io/'));
  const box = await page.locator('#ytest .yg-vid').boundingBox(); const cx = box.x + box.width / 2, cy = box.y + box.height / 2;
  const r = { frame: !!fr };
  if (fr) { await fr.evaluate(() => { _yt.state = 5; _ytEv.onStateChange({ data: 5 }); }); r.playBadge = await fr.evaluate(() => document.getElementById('tap').className !== 'on');
    const p0 = await fr.evaluate(() => _yt.plays); await page.mouse.click(cx, cy); await page.waitForTimeout(250);
    r.tapPlays = (await fr.evaluate(() => _yt.plays)) > p0; r.noBigView = !(await page.evaluate(() => !!document.getElementById('yx')));
    await fr.evaluate(() => { _yt.state = 1; _ytEv.onStateChange({ data: 1 }); }); r.badgeHides = await fr.evaluate(() => document.getElementById('tap').className === 'on');
    await page.mouse.click(cx, cy); await page.waitForTimeout(250); r.playingTapOpens = await page.evaluate(() => !!document.getElementById('yx')); }
  await page.evaluate(() => { document.getElementById('yx')?.remove(); document.getElementById('ytest')?.remove(); window.claude = window._keepC; YVID = window._keepV; });
  await page.unroute('https://www.youtube.com/iframe_api'); await page.unroute('https://ewheridot-ux.github.io/**');
  ok('phone finger tap on a held-back clip plays it (▶ shows until it plays) and never closes; a tap while playing opens the whole pose', r.frame && r.playBadge && r.tapPlays && r.noBigView && r.badgeHides && r.playingTapOpens, JSON.stringify(r)); }
// the claude.ai web copy blocks embedded pages from other sites: no black YouTube boxes there — the drawing stays, the demo opens YouTube
const ywc = await page.evaluate(() => { const keepV = YVID, keepC = window.claude, keepO = window.ytOpen, id = Object.keys(YP)[0]; YVID = { [id]: { v: 'dQw4w9WgXcQ' } }; const r = {};
  window.claude = { use: keepC && keepC.use }; let opened = ''; const realOpen = ytOpen; ytOpen = v => { opened = v; };
  r.noFrame = yLoop(id) === '' && !/iframe/.test(yLoop(id, 1)); yVidPlay(id); r.opens = opened === 'dQw4w9WgXcQ'; r.noSheet = !document.querySelector('.g-sh iframe, .sheet iframe');
  window.claude = Object.assign({}, window.claude, { native: {} }); r.phoneFrame = /iframe/.test(yLoop(id));
  ytOpen = realOpen; window.claude = keepC; YVID = keepV; return r; });
ok('web copy: pose demos never show as black boxes (drawing stays, ▶ opens YouTube); the phone still plays them in place', ywc.noFrame && ywc.opens && ywc.noSheet && ywc.phoneFrame, JSON.stringify(ywc));
// b324 Learning: skill tree, ranks, quiz → cards, spaced review, teach-back, proof of skill, Daily 10 — and all of it pays XP, moves goals, ticks habits, hits the Fog
const lt = await page.evaluate(async () => { const r = {}, keepAI = sampleLib, keepWins = S.wins.length; const xp0 = computeXP0();
  const id = 's' + uid(); lrSubs().push({ id, name: 'Test Spanish', icon: '🗣️', type: 'language', kind: 'custom', lessons: [], log: [] }); const x = lrSub(id);
  for (let i = 0; i < 7; i++) x.lessons.push({ id: 'L' + i, t: 'Lesson ' + i, url: 'https://example.com/' + i, mins: 10 });
  for (let i = 0; i < 5; i++) x.lessons[i].done = addDays(TODAY, -6 + i); commit({ skipXp: true }); lrTab = id; go('learn'); await new Promise(z => setTimeout(z, 200));
  const nodes = [...document.querySelectorAll('.lt .lt-n')]; r.tree = nodes.length === 8 && nodes.filter(n => n.classList.contains('on')).length === 5 && nodes[5].classList.contains('big') && nodes[5].classList.contains('boss') && nodes[6].classList.contains('nx');
  r.rank = lrRank(x).name === 'Apprentice';
  // quiz: AI stand-in, 2 of 3 right
  sampleLib = { json: async p => /multiple-choice/.test(p) ? { qs: [0, 1, 2].map(k => ({ q: 'Q' + k, o: ['a', 'b', 'c', 'd'], a: 1, why: 'because' })) } : /explained/.test(p) ? { score: 4, good: 'clear', missed: 'gender' } : { t: 'Order a coffee', how: 'Do it in Spanish.' } };
  const xq0 = lrXtraXP(); await lrQuiz(id, 'L4'); lrQzPick(1); lrQz.i++; lrQz.pick = null; lrQzDraw(); lrQzPick(1); lrQz.i++; lrQz.pick = null; lrQzDraw(); lrQzPick(0); lrQz.i++; lrQz.pick = null; lrQzDraw();
  const cs = lrCards().filter(c => c.sid === id); r.quiz = x.qz.L4.r === 2 && cs.length === 3 && cs.filter(c => c.due === addDays(TODAY, 1)).length === 1 && lrXtraXP() - xq0 >= 2 * LX.quizQ;
  // review: the missed card is due tomorrow — pretend it's due now and get it right
  cs.forEach(c => c.due = TODAY); const xr0 = lrXtraXP(); lrRv = { ids: cs.map(c => c.id), i: 0, show: true, ok: 0 }; lrRvGrade(1); lrRvGrade(1); lrRvGrade(0);
  r.review = S.learn.rev[TODAY].n >= 3 && cs[0].box === 1 && cs[0].due === addDays(TODAY, 3) && cs[2].due === addDays(TODAY, 1) && lrXtraXP() - xr0 >= 2 * LX.card;
  // teach-back
  const xt0 = lrXtraXP(); const f = document.createElement('form'); f.innerHTML = '<textarea name="t">Ser is for what something is</textarea>'; await lrTeach({ preventDefault() {}, target: f }, id, 'L4');
  await new Promise(z => setTimeout(z, 50)); r.teach = x.teach.length === 1 && x.teach[0].fb && x.teach[0].fb.score === 4 && lrXtraXP() - xt0 >= LX.teach;
  await lrTeach({ preventDefault() {}, target: f }, id, 'L4'); r.teachOnce = lrXtraXP() - xt0 < 2 * LX.teach + LX.rank;   // a second teach-back of the same step adds no more XP
  // proof of skill
  const w0 = S.wins.length, xp0b = lrXtraXP(); await lrProofGet(id, 1); r.proofAI = x.proofs[1].t === 'Order a coffee'; lrProofDone(id, 1);
  r.proof = !!x.proofs[1].done && S.wins.length > w0 && S.wins.some(w => /Proof of skill/.test(w.text)) && lrXtraXP() - xp0b >= LX.proof;
  // Daily 10, goals, habits, Fog, Home
  r.d10 = lrActDays().has(TODAY) && lrStreak() >= 1 && KSRC.find(k => k[1] === 'lrd10')[5](TODAY, TODAY) === 1 && KSRC.find(k => k[1] === 'lrproof')[5](TODAY, TODAY) === 1 && KSRC.find(k => k[1] === 'lrcards')[5](TODAY, TODAY) >= 3;
  r.habit = actDoneOn('Study Spanish', TODAY) && actDoneOn('Daily 10', TODAY);
  r.fog = aBossEvents('mind', TODAY.slice(0, 7)).some(e => /Proof of skill/.test(e.l)) && aBossEvents('mind', TODAY.slice(0, 7)).some(e => /Quiz/.test(e.l));
  go('today'); await new Promise(z => setTimeout(z, 100)); r.home = !document.querySelector('#view .lt-home');   /* b364: the playlist lives on Learning, not Today */
  x.rankSeen = 0; lrRankCheck(true); r.rankWin = S.wins.some(w => /Test Spanish: \w+ rank/.test(w.text)) && x.rankSeen === lrRank(x).i; lrRankCheck(true); r.rankOnce = S.wins.filter(w => /Test Spanish: \w+ rank/.test(w.text)).length === 1;
  // Life “Next up” goes straight to the step card of whatever you were last on
  lifeNext().go === 'lrContinueGo()' && lrContinueGo(); await new Promise(z => setTimeout(z, 300)); r.cont = /Lesson 5/.test(document.getElementById('g-sheet')?.textContent || '');
  r.xpUp = computeXP0() >= xp0;
  gSheetClose(); sampleLib = keepAI; S.learn.subjects = S.learn.subjects.filter(z => z.id !== id); S.learn.cards = lrCards().filter(c => c.sid !== id); delete S.learn.rev[TODAY]; S.wins = S.wins.slice(0, keepWins); commit({ skipXp: true }); go('today');
  return r; });
ok('Learning skill tree: steps, NEXT, proof-of-skill boss every 5; ranks; quiz → cards; spaced review; teach-back; proof; Daily 10 → goals, habits, Fog, Home; Next up opens the step', Object.values(lt).every(Boolean), JSON.stringify(lt));
// b325 talent trees: points only from that area's feats, every node needs points + tier + the node above + a real deed; a node only counts
// from the day you take it (so a reset never takes back XP); abilities have cooldowns; shields, bosses and old perks all carry over
const tt = await page.evaluate(() => { const r = {}, keep = JSON.stringify({ rpg: S.rpg, days: S.days, su: S.shieldUsed || null }); const T = TT_();
  r.points = AREAS.every(A => tEarned(A.k) >= 0 && tEarned(A.k) <= 40) && typeof tFree('BODY') === 'number';
  const y = addDays(TODAY, -1); S.days[y] ||= day(y); S.days[TODAY] ||= day(TODAY); S.days[y].habits.gym = true; S.days[TODAY].habits.gym = true;
  // gating: no points / no deed → refused and nothing changes
  const n0 = T.log.length; const realEarn = tEarned; tEarned = () => 0; tLearn('grip'); r.needsPoints = T.log.length === n0; tEarned = () => 40;
  const realMet = tMet; tMet = () => ({ ...realMet(), gym: 0 }); tLearn('grip'); r.needsDeed = T.log.length === n0;
  tMet = () => ({ ...realMet(), gym: 1e6, gymWeeks: 1e6, prs: 1e6, yoga: 1e6, active: 1e6 });
  tLearn('ironlungs'); r.needsTier = T.log.length === n0;   // tier 3 with nothing in the tree
  const xpY0 = computeXP0(), dayY0 = rpgMult(y);
  tLearn('grip'); r.learned = tRank('grip') === 1 && tFree('BODY') === 39;
  r.todayOnly = rpgMult(y) === dayY0 && rpgFx(TODAY).some(f => f.id === 't_grip');   // yesterday's gym day isn't boosted retroactively
  tLearn('grip'); tLearn('grip'); r.maxed = tRank('grip') === 3 && tState('grip').cls === 'max';
  tLearn('warmup'); tLearn('secondwind'); r.tierOpens = tRank('secondwind') === 1;   // 3+ points in Body opens tier 2
  // abilities: Phoenix gives a shield, then recharges; Iron Will lifts the cap
  for (const id of ['limber', 'deepsleep', 'ironwill', 'mobility', 'phoenix']) tLearn(id); const sh0 = shieldsLeft(); tUse('phoenix'); r.ability = shieldsLeft() === Math.min(shieldCap(), sh0 + 1) && !tAbReady('phoenix') && shieldCap() === 4;
  // reset: points back, XP already earned stays
  const xpBefore = computeXP0(); const back = tRespec(); r.respec = back >= 9 && tRank('grip') === 0 && tFree('BODY') === 40 && computeXP0() >= xpBefore - Object.values(perksOn(TODAY)).length * 0 && rpgFx(y).every(f => f.id !== 't_grip');
  r.xpKept = computeXP0() >= xpY0;
  // old perks kept for free (they stay through a reset)
  r.gifts = T.log.filter(e => e.gift).every(e => tRank(e.id) >= 1);
  // boss talents only hit from the day you take them
  const B0 = aBossState('social').dmg; T.log.push({ id: 'hermitslayer', d: TODAY, r: 2 }); r.bossDated = aBossState('social').dmg >= B0;
  tEarned = realEarn; tMet = realMet; const K = JSON.parse(keep); S.rpg = K.rpg; S.days = K.days; if (K.su) S.shieldUsed = K.su; else delete S.shieldUsed; commit({ skipXp: true });
  return r; });
ok('talent trees: points only from feats, gated by points + tier + node above + a real deed; counts from the day taken; abilities recharge; reset refunds without taking XP back; old perks kept', Object.values(tt).every(Boolean), JSON.stringify(tt));
const chs = await page.evaluate(async () => { const w = ms => new Promise(r => setTimeout(r, ms)), r = {};
  document.querySelectorAll('#lvs, .modal, #g-sheet').forEach(e => e.remove());
  go('gym'); await w(300); document.querySelector('.zhud .zh-top')?.click(); await w(500);
  r.chipToPage = view === 'gym' && !document.getElementById('g-sheet');   /* b418: no talent trees — an area chip opens the area's own page */
  charGo('skills', 'BODY'); await w(300); r.noSkillsTab = view === 'evolve' && chTab === 'overview' && !document.querySelector('#view .pg, #view .ch-ats');
  charGo('overview'); await w(300); const rows = [...document.querySelectorAll('.ch-row')];
  r.rows = rows.length === 7 && rows.every(x => /LV \d/.test(x.textContent) && x.querySelector('.ch-bar u'));
  r.noStats = !document.querySelector('.ch-row em, .ch-row .ch-pt') && !/GEAR SCORE|% on/.test(document.querySelector('#view .gr')?.textContent || '');
  r.head = /LV \d/.test(document.querySelector('#view .gr .gr-head')?.textContent || '') && !document.querySelector('.ch-chips');   /* b353: the equipment screen heads Character */   // streak/shields/gold/season stay in the pills only
  chTab = 'look'; render(); await w(300); r.look = document.querySelectorAll('#view .lk-s').length === 9 && !document.querySelector('#view .evo-row');   // b331: Build + Style are one screen
  chTab = 'collection'; render(); await w(300); r.coll = chTab === 'world' && !!document.querySelector('#view .cy-wrap');
  stMode = 'settings'; setTab = 'trophies'; render(); await w(300); r.oldCards = chTab === 'world' && stMode === 'progress';
  stMode = 'settings'; setTab = 'app'; render(); await w(300); r.settings = /Character/.test(document.querySelector('#view .linkbtn')?.textContent || '');
  stMode = 'progress'; document.querySelector('.pills .pill:nth-child(2), .pills .pill + .pill')?.click(); await w(300);
  r.lvPill = view === 'evolve';
  go('today'); return r; });
ok('Character screen: area chip → its own page; no Skills tab, stats or gear bonuses; one row per area (level + 30 days); Look, Collection, Settings and old links all land there', Object.values(chs).every(Boolean), JSON.stringify(chs));
// b329: every area's talent tree is a real game skill tree (START → 3 roots → 2 minors → notable → 2 minors → hexagon keystone, dashed
// cross-links, capstone above) in its own page's look; nothing overlaps; the skin can't frame the nodes; a season branch from this quarter's KRs
const tbr = await page.evaluate(() => { const r = {}, keep = JSON.stringify(S.rpg || {});   /* b418: lean game — talents, stats, gear and classes stop counting from the cut-over day; days before keep their XP */
  const x0 = computeXP0(), lf = leanFrom(); r.saved = S.rpg.leanFrom === lf && lf > TODAY;
  r.pastSame = computeXP0() === x0; const TL = TT_(); TL.log.push({ id: 'grip', d: TODAY, r: 3 }); _mVer++;
  r.offAfter = !Object.keys(perksOn(addDays(lf, 3))).length && classOn(addDays(lf, 3)) === null && gFx(addDays(lf, 3)) === null;
  r.onBefore = Object.keys(perksOn(TODAY)).length > 0;
  S.rpg = JSON.parse(keep); _mVer++; commit({ skipXp: true }); return r; });
ok('lean game: talents, classes, gear XP and stats stop from the saved cut-over day; past XP unchanged', Object.values(tbr).every(v => v === true), JSON.stringify(tbr));
// b419: the nightly turn — draw 5, play up to 3, hold 1; pairs multiply; the intent heals or blocks unless its type is played; XP never moves
const p3 = await page.evaluate(async () => { const w = ms => new Promise(r => setTimeout(r, ms)), r = {}, R = R_(), keep = JSON.stringify({ pf: R.pairsFrom || null, n3: R.n3 || null }), x0 = computeXP0();
  R.pairsFrom = THIS_WEEK; R.n3 = {}; _mVer++; const B = wkBoss();
  r.on = B.P3 && B.live && B.cards.length === Math.min(5, B.deck.filter(c => c.d <= TODAY).length) && B.cards.every(c => T3.includes(c.t3));
  r.pairs = p3Mult(['action', 'rest']) === 2 && p3Mult(['action', 'action', 'rest']) === 3 && p3Mult(['money', 'mind', 'work']) === 2 && p3Mult(['work', 'work']) === 1;
  const c = (t, n, d) => ({ t3: t, dmg: n, d: d || TODAY }), I = { k: 'block', v: 0, stop: 'money' };
  r.block = p3Score([c('action', 10)], TODAY, I).dmg === 5 && p3Score([c('action', 10), c('money', 10)], TODAY, I).dmg === 20 && p3Score([c('action', 10, addDays(TODAY, -3))], TODAY, null).dmg === 5;
  r.same = JSON.stringify(p3Draw(B, TODAY).map(c => c.key)) === JSON.stringify(wkBoss().cards.map(c => c.key));
  document.querySelectorAll('#lvs, .modal, #g-sheet').forEach(e => e.remove()); fightStart(); await w(300);
  r.screen = !!document.querySelector('#f3 .hand') && document.querySelectorAll('#f3 .hand .c4').length === B.cards.length && !!document.querySelector('#bt.p3');
  const K = B.cards.map(c => c.key); f3Tap(K[0]); if (K[1]) f3Tap(K[1]); await w(100); r.slots = document.querySelectorAll('#f3 .sl .c4').length === Math.min(2, K.length);
  if (K[2]) { f3HoldTap(); f3Tap(K[2]); } const hp0 = B.hp, exp = p3Score(K.slice(0, 2).map(k => B.cards.find(c => c.key === k)), TODAY, B.intent).dmg;
  const mm = window.matchMedia; window.matchMedia = q => ({ matches: true, addEventListener() {}, removeEventListener() {} }); await f3End(); window.matchMedia = mm; await w(200);
  const A = wkBoss(); r.took = A.turned && Math.round(A.hp) === Math.max(0, Math.round(hp0 - exp)) && (!K[2] || R.n3[A.w][TODAY].h === K[2]) && !p3Take([K[3] || K[0]]);
  r.xpSame = computeXP0() === x0; r.after = !!document.querySelector('#f3 .ban4') && document.querySelectorAll('#f3 .sl .c4').length === Math.min(2, K.length);
  fightEnd(); const k0 = JSON.parse(keep); if (k0.pf) R.pairsFrom = k0.pf; else delete R.pairsFrom; if (k0.n3) R.n3 = k0.n3; else delete R.n3; _mVer++; commit({ skipXp: true }); return r; });
ok('nightly turn: draw 5 (same hand all day), up to 3 played, hold 1; pairs multiply; BLOCK halves unless its type is played; old cards half; the screen plays a night; XP unchanged', Object.values(p3).every(v => v === true), JSON.stringify(p3));
// b420: the season and year finales play the same nightly turn once their window opens on/after the start week; a kill pays the old chest
const p3f = await page.evaluate(() => { const r = {}, R = R_(), keep = JSON.stringify({ pf: R.pairsFrom || null, n3f: R.n3f || null, sb: R.sboss || null, q: S.quarters[THIS_Q] || null }), fw = window.finWin;
  R.pairsFrom = '2026-W01'; R.n3f = {}; window.finWin = k => [addDays(TODAY, -1), addDays(TODAY, 10)];
  const Q = S.quarters[THIS_Q] ||= { objectives: [] }; Q.objectives ||= []; Q.objectives.push({ id: 'tfo', track: 'fitness', text: 't', krs: [1, 2, 3, 4].map(i => ({ id: 'tfk' + i, text: 'G' + i, target: 1, current: 1 })) }); _mVer++;
  const B = finBoss3('sb', THIS_Q); r.deck = B.P3 && B.fin && B.live && B.deck.filter(c => c.key.startsWith('s|tfk')).length === 4 && B.max === Math.max(1, seasonBoss(THIS_Q).need) * RULES.finP && B.cards.length === Math.min(5, B.deck.length);
  r.nofade = B.deck.every(c => p3Fade(c, addDays(TODAY, 9)) === 1);
  const before = Object.keys(R.chests || {}).length; R.n3f['sb:' + THIS_Q] = { [addDays(TODAY, -1)]: { p: B.deck.slice(0, 3).map(c => c.key) } }; _mVer++; const A = finBoss3('sb', THIS_Q); r.hit = A.hp < A.max;
  A.max = 1; A.hp = 1; _mVer++; R.n3f['sb:' + THIS_Q][addDays(TODAY, -1)].p = B.deck.map(c => c.key).slice(0, 3); const big = finBoss3('sb', THIS_Q);
  r.take = p3Take(big.cards.slice(0, 1).map(c => c.key), null, big) && !!finBoss3('sb', THIS_Q).turned;
  window.finWin = fw; const K = JSON.parse(keep); if (K.pf) R.pairsFrom = K.pf; else delete R.pairsFrom; if (K.n3f) R.n3f = K.n3f; else delete R.n3f; if (K.sb) R.sboss = K.sb; else delete R.sboss; if (K.q) S.quarters[THIS_Q] = K.q; else delete S.quarters[THIS_Q]; _mVer++; commit({ skipXp: true }); return r; });
ok('season and year finales: the nightly turn from the start week (goals 10, allies 6, HP = cards it needed × 10, no fade); a night lands; the turn is saved', Object.values(p3f).every(v => v === true), JSON.stringify(p3f));
// b421: five places on a wooden bar; Camp is home (scene, villain, buttons, today's plan as cards you tap to log)
const c5 = await page.evaluate(async () => { const w = ms => new Promise(r => setTimeout(r, ms)), r = {};
  document.querySelectorAll('#lvs, .modal, #g-sheet').forEach(e => e.remove()); go('today'); render(); await w(900); for (let i = 0; i < 40 && !(document.querySelector('#app > .camp .cz .z-bg') && document.querySelectorAll('.camp .z-sb').length === 4 && document.querySelector('.camp .z-top')); i++) await w(150);   // the scene loads its art first; a slow machine needs longer
  const nav = [...document.querySelectorAll('.nav.nav5 button')]; r.bar = nav.length === 5 && nav.map(b => b.dataset.tab).join() === 'today,arena,map,market,hall' && nav[0].classList.contains('on');
  r.campWhy = [!!document.querySelector('#app > .camp .cz .z-bg'), document.querySelectorAll('.camp .z-sb').length, !!document.querySelector('.camp .z-top'), getComputedStyle(document.querySelector('#app .topbar')).display].join('/');
  r.camp = !!document.querySelector('#app > .camp .cz .z-bg') && document.querySelectorAll('.camp .z-sb').length === 4 && !!document.querySelector('.camp .z-top') && getComputedStyle(document.querySelector('#app .topbar')).display === 'none';
  const L = campTodos(), t = L.find(x => !x.done); if (t) { const d0 = JSON.stringify(S.days[TODAY] || {}); await campLog(t.id); await w(200); const D = S.days[TODAY] || {}; r.logs = t.id.startsWith('h:') ? !!D.habits[t.id.slice(2)] : !!D.top3[+t.id.slice(2)].done; if (t.id.startsWith('h:')) toggleHabit(t.id.slice(2)); else toggleTop3(+t.id.slice(2)); } else r.logs = true;
  for (const v of ['arena', 'map', 'market', 'hall']) { go(v); render(); await w(150); r[v] = (['market','hall'].includes(v) || !!document.querySelector('#view .pl-h')) &&   /* b428: Market and Hall have no page title under their scene */  document.querySelector('.nav5 button.on')?.dataset.tab === v && (v === 'map' ? !!document.querySelector('#app > .mapz') : v === 'market' ? !!document.querySelector('#app > .mkz') : v === 'hall' ? !!document.querySelector('#app > .hlz') : !document.querySelector('#app > .camp')); }
  go('gym'); render(); await w(100); r.areaUnderMap = document.querySelector('.nav5 button.on')?.dataset.tab === 'map' && swPageNext(1) === 'market';
  go('today'); return r; });
ok('five places: wooden bar (Camp, Arena, Map, Market, Hall); Camp scene with villain, buttons and today as cards (a tap logs it); area pages sit under Map', Object.values(c5).filter(v => typeof v === 'boolean').every(v => v === true), JSON.stringify(c5));
// b422: Sunday deck-building (one change a week, counts from next week) and relics (3 slots, fixed per week, change rules in a fight)
const dkr = await page.evaluate(async () => { const r = {}, R = R_(), keep = JSON.stringify({ dk3: R.dk3 || null, rl3: R.rl3 || null, pf: R.pairsFrom || null, n3: R.n3 || null, sb: R.sboss || null, hb: S.habits.length }), sw0 = window.sunWeek, x0 = computeXP0();
  window.sunWeek = () => THIS_WEEK; R.dk3 = { up: {}, out: {}, wk: {} }; _mVer++;
  const D = deckKinds(weekShift(THIS_WEEK, 1)); r.deck = D.length > 0 && D.length <= DK_MAX && D.every(d => T3.includes(d.t3)) && !D.some(d => /landed/.test(d.l));
  const O = sunOffers(THIS_WEEK); r.offers = !!O.up && (!O.nw || !D.some(d => d.k === kindKey(O.nw)));
  r.take = sunTake('up', O.up.k, O.up.l) === true && sunTake('out', O.up.k) === undefined && dkUps(O.up.k, weekShift(THIS_WEEK, 1)) === 1 && dkUps(O.up.k, THIS_WEEK) === 0;
  R.pairsFrom = weekShift(THIS_WEEK, -1); R.n3 = {}; _mVer++; const nx = wkBoss(weekShift(THIS_WEEK, 1)); r.nextWeek = nx.P3 === true;
  R.rl3 = { eq: null, wk: {}, road: ['belt'] }; R.sboss = { ...(R.sboss || {}), '2026-Q4': TODAY }; _mVer++; rlSnap(); r.own = relicsOwned().includes('belt') && relicsOwned().includes('seal') && relicsFor(THIS_WEEK).length === Math.min(3, relicsOwned().length);
  const c = (t, n) => ({ t3: t, dmg: n, d: TODAY }); r.belt = p3Score([c('action', 10), c('rest', 10)], TODAY, null, ['belt']).mult === 3 && p3Score([c('action', 10), c('rest', 10)], TODAY, null, []).mult === 2;
  r.seal = p3Score([c('money', 10)], TODAY, { k: 'block', v: 0, stop: 'social' }, ['seal']).stop && !p3Score([c('money', 10)], TODAY, { k: 'block', v: 0, stop: 'social' }, []).stop;
  R.rl3.eq = []; _mVer++; r.fixed = relicsFor(THIS_WEEK).includes('belt');   // a swap never changes a week already seen
  document.querySelectorAll('#lvs, .modal').forEach(e => e.remove()); await sunOpen(); await new Promise(z => setTimeout(z, 400)); r.screen = !!document.querySelector('#sun .cz canvas'); document.getElementById('sun')?.remove(); await relicsOpen(); await new Promise(z => setTimeout(z, 400)); r.relics = document.querySelectorAll('#sun .z-rl').length === RLX.length; document.getElementById('sun')?.remove();
  r.xp = computeXP0() >= x0; window.sunWeek = sw0; const K = JSON.parse(keep); for (const [k, v] of [['dk3', K.dk3], ['rl3', K.rl3], ['pairsFrom', K.pf], ['n3', K.n3], ['sboss', K.sb]]) { if (v) R[k] = v; else delete R[k]; } S.habits.length = K.hb; _mVer++; commit({ skipXp: true }); return r; });
ok('Sunday deck & relics: one change a week (from next week), auto money is not a card; relics owned from bosses/levels, fixed per week; Iron Belt doubles Action+Rest, Ledger Seal stops with Money; both screens draw', Object.values(dkr).every(v => v === true), JSON.stringify(dkr));
// b423: the Map as a kingdom (a flag per area in its universal district, the villain and you on it, the season under it) and each area's scene
const mp = await page.evaluate(async () => { const w = ms => new Promise(r => setTimeout(r, ms)), r = {}; document.querySelectorAll('#lvs, .modal').forEach(e => e.remove());
  go('map'); render(); await w(1200); const fl = document.querySelectorAll('#mapz .z-flag'); r.flags = fl.length === Object.values(AREA_VIEW).filter(a => areaInfo(a)).length && !!document.querySelector('#mapz .z-season') && !!document.querySelector('#mapz .z-top');
  r.dist = Object.values(AREA_VIEW).every(a => DIST.some(d => d.k === AREA_DIST[a])) && distOf('DATUM').k === 'craft' && distOf('MIND').k === 'mind';
  fl[0].click(); await w(300); r.flagOpens = !!AREA_VIEW[view];
  go('gym'); render(); await w(1200); r.area = !!document.querySelector('#areaz .z-hd') && !!document.querySelector('#areaz .z-kr') && !!document.getElementById('view') && document.querySelector('.nav5 button.on')?.dataset.tab === 'map';
  go('today'); return r; });
ok('Map: a flag per area in its universal district (Datum in Craft), villain, you and the season on the map; flags open the area; each area has its scene above its page', Object.values(mp).every(v => v === true), JSON.stringify(mp));
// b436: your road's chapters — 5 roads × 4 seasons, each with scene/twist/milestone; the Map shows this season's chapter; marking reveals the twist and undo hides it; no XP moves
const chp = await page.evaluate(async () => { const w = ms => new Promise(r => setTimeout(r, ms)), r = {}, st = story(), keep = JSON.stringify({ road: st.road, ms: st.ms || null }), xp = computeXP();
  r.table = Object.keys(PATH_CH).length === 5 && Object.values(PATH_CH).every(c => c.length === 4 && c.every(x => x.length === 3 && x.every(Boolean)));
  st.road[+THIS_Q.slice(0, 4)] = 'archive'; delete (st.ms || {})[THIS_Q]; _mVer++; go('map'); render(); await w(300);
  const row = document.querySelector('#view .chrow'); r.row = !!row && row.textContent.includes(PATH_CH.archive[+THIS_Q.slice(-1) - 1][0]) && !row.querySelector('.ch-t');
  chapterMark(true); await w(200); r.twist = !!document.querySelector('#view .chrow .ch-t'); r.xp = computeXP() === xp; chapterMark(false); await w(200); r.undo = !document.querySelector('#view .chrow .ch-t');
  const k = JSON.parse(keep); st.road = k.road; if (k.ms) st.ms = k.ms; else delete st.ms; _mVer++; render(); return r; });
ok('b436: road chapters — 20 chapters, Map row, milestone reveals the twist, undo, XP untouched', Object.values(chp).every(Boolean), JSON.stringify(chp));

// b436: the Pale — hidden above the Map until its handle is tapped; 12 posts, one lit per season boss beaten; closing puts the Map back
const pale = await page.evaluate(async () => { const w = ms => new Promise(r => setTimeout(r, ms)), r = {}, R = R_(), keep = JSON.stringify(R.sboss || null);
  R.sboss = { '2026-Q1': '2026-03-30', '2026-Q2': '2026-06-29' }; _mVer++; paleOpen = false; go('map'); render(); await w(600);
  const z = document.getElementById('palez'); r.hidden = !!z && !z.querySelector('canvas') && z.getBoundingClientRect().height === 0 && /2\/12/.test(z.textContent);
  paleToggle(); await w(200); const c = document.querySelector('#palez .pale-c'); r.open = !!c && c.getBoundingClientRect().height > 100; r.lit = paleLit().length === 2 && palePts().length === 12;
  paleToggle(); await w(100); r.closed = !document.querySelector('#palez canvas'); R.sboss = JSON.parse(keep) || undefined; if (!R.sboss) delete R.sboss; _mVer++; render(); return r; });
ok('b436: the Pale — hidden until opened, 12 posts, lit per season boss, closes again', Object.values(pale).every(Boolean), JSON.stringify(pale));

// b437: the later books — each waits for its date; the Gilded on the Map from Jul 2027; the Pale's ember after the 2027 Old Year; Book Two card in 2028 dims one district; the mirror hall behind the 12th post. Saves are stubbed so the fake dates never stick.
const books = await page.evaluate(async () => { const w = ms => new Promise(r => setTimeout(r, ms)), r = {}, RD = Date, x0 = computeXP(), all0 = JSON.stringify(S), C0 = window.commit, L0 = window.saveLocal, D0 = window.scheduleDbWrite;
  window.commit = () => { _mVer++; render(); }; window.saveLocal = () => {}; window.scheduleDbWrite = () => {};
  const at = d => { const t = new RD(d + 'T12:00:00').getTime(); window.Date = class extends RD { constructor(...a) { a.length ? super(...a) : super(t); } static now() { return t; } }; refreshToday(); };
  try {
    const st = story(); st.start = '2027-09-01'; r.lateJoin = JSON.stringify(bookDates()) === JSON.stringify({ gilded: '2028-07-01', two: '2029-01-01', y: 2028 });
    st.start = '2028-03-10'; r.springJoin = bookDates().gilded === '2028-07-08' && bookDates().two === '2029-01-01';
    st.start = '2026-12-01';
    go('map'); _mVer++; render(); await w(900); r.noGildedYet = !document.querySelector('#mapz .z-gild') && !gildedOn();
    at('2027-07-10'); go('map'); _mVer++; render(); await w(1200); const g = document.querySelector('#mapz .z-gild'); r.gilded = !!g && g.getBoundingClientRect().width > 20; g && g.click(); r.gildedSays = !!story().seen.gilded;
    r.noEmber = !emberYear(); R_().yboss = { 2027: '2027-12-20' }; at('2027-12-21'); _mVer++; render(); await w(900); r.ember = emberYear() === '2027' && !!story().seen.ember;
    at('2028-01-02'); story().seen.open = '2026-12-01'; r.b2due = bookTwoDue(); bookTwo(); await w(100); const card = document.querySelector('.b2-card'); r.b2card = !!card && /ECHOES/.test(card.textContent) && !!DIST.find(d => d.k === story().dim.k); card && card.remove(); r.b2once = !bookTwoDue();
    const R = R_(); R.sboss = {}; for (let i = 0; i < 12; i++) R.sboss[(2025 + (i >> 2)) + '-Q' + (1 + i % 4)] = '2025-01-01'; r.twelve = paleLit().length === 12; r.mirrorList = Array.isArray(mirrorItems());
  } finally {
    window.Date = RD; refreshToday(); window.commit = C0; window.saveLocal = L0; window.scheduleDbWrite = D0; document.querySelector('.b2-card')?.remove(); gSheetClose();
    paleOpen = false; for (const k of Object.keys(S)) delete S[k]; Object.assign(S, JSON.parse(all0)); _mVer++; render(); }
  await w(300); r.xp = computeXP() === x0; return r; });
ok('b437: later books run from each player\'s start (late and spring joiners checked) — for a Dec 2026 start: Gilded from Jul 2027, ember after the 2027 Old Year, Book Two once in 2028 with a dimming district, mirror hall list, XP untouched', Object.values(books).every(Boolean), JSON.stringify(books));

// b438: Account — only on the phone build; Settings shows who you are, Sign out, Delete account; delete needs DELETE typed and calls the phone layer once
const acct = await page.evaluate(async () => { const w = ms => new Promise(r => setTimeout(r, ms)), r = {}; r.hiddenOnWeb = accountCard() === '';
  let calls = 0; const hadN = !!window.native; window.native = window.native || {}; const had = window.native.account; window.native.account = { email: () => 'player@example.com', signOut() {}, async deleteAccount() { calls++; throw new Error('test stop'); } };
  r.card = /Delete account/.test(vSettings()) && /player@example\.com/.test(vSettings());
  accountDeleteAsk(); await w(50); const go = document.getElementById('acct-go'), inp = document.getElementById('acct-c'); r.lockedFirst = !!go && go.disabled;
  inp.value = 'delete'; inp.dispatchEvent(new Event('input')); r.caseMatters = go.disabled; inp.value = 'DELETE'; inp.dispatchEvent(new Event('input')); r.unlocks = !go.disabled;
  await accountDeleteGo(); r.calledOnce = calls === 1; r.errorShown = /test stop/.test(document.getElementById('acct-e').textContent); r.stillThere = !!document.getElementById('app');
  gSheetClose(); if (had) window.native.account = had; else delete window.native.account; if (!hadN) delete window.native; return r; });
ok('b438: Account card on the phone build only; Delete account locked until DELETE is typed, calls the phone once, shows errors without wiping the app', Object.values(acct).every(Boolean), JSON.stringify(acct));

// b439: private data from the account (okr/seed) — swapped in place (readers holding the old object see it), regexes revived, junk ignored, source shown
const sd = await page.evaluate(() => { const r = {}, keepME = { ...ME }, keepC = CARDS.slice(), keepD = DEADLINES_SEED.slice(), keepFrom = seedFrom;
  r.junkIgnored = !seedApply({ v: 2, data: { ME: {} } }) && !seedApply(null);
  const ok = seedApply({ v: 1, data: { ME: { client: 'Test Client', clientRe: { $re: ['test client', 'i'] } }, CARDS: [{ id: 'c1', name: 'Test card', key: 'minT', day: 5, re: { $re: ['testbank', 'i'] } }], DEADLINES_SEED: [['2027-01-05', 'Test deadline']], NOT_A_SEED: [1] } });
  r.applied = ok && seedFrom === 'account'; r.inPlace = ME.client === 'Test Client' && ME.clientRe instanceof RegExp && ME.clientRe.test('TEST CLIENT ltd') && !('agency' in ME);
  r.cards = CARDS.length === 1 && CARDS[0].re.test('TestBank payment'); r.alias = DEADLINES === DEADLINES_SEED && DEADLINES.length === 1;
  r.noGlobal = typeof NOT_A_SEED === 'undefined';
  for (const k of Object.keys(ME)) delete ME[k]; Object.assign(ME, keepME); CARDS.splice(0, CARDS.length, ...keepC); DEADLINES_SEED.splice(0, DEADLINES_SEED.length, ...keepD); seedFrom = keepFrom; return r; });
ok('b439: private data from your account swaps in place, revives regexes, ignores junk', Object.values(sd).every(Boolean), JSON.stringify(sd));

// b440: a new player has no cards or bills; a player's own come from their account. Made-up ones loaded that way render on every page without errors.
const e0 = errors.length;
const cards = await page.evaluate(async () => { const w = ms => new Promise(r => setTimeout(r, ms)), r = {}; r.emptyByDefault = CARDS.length === 0 && BILL_ALERTS.length === 0;
  seedApply({ v: 1, data: { CARDS: [{ id: 'tc', name: 'Test card', re: { $re: ['testbank', 'i'] }, key: 'minT', day: 12, limit: 1000, apr: 0.2 }], BILL_ALERTS: [{ id: 'tb', title: 'Test bill', body: 'A made-up bill', amt: 40, due: addDays(TODAY, 3), until: addDays(TODAY, 30), url: '' }] } });
  r.loaded = CARDS.length === 1 && BILL_ALERTS.length === 1;
  for (const v of NAV_ORDER) { try { go(v); render(); await w(60); } catch (e) { r['throw_' + v] = false; } }
  CARDS.splice(0); BILL_ALERTS.splice(0); go('today'); render(); return r; });
ok('b440: no cards or bills by default; made-up ones from an account render on every page with no errors', Object.values(cards).every(Boolean) && errors.length === e0, JSON.stringify(cards) + ' ' + errors.slice(e0).join(' | ').slice(0, 300));

// b441: your walking sprites arrive with your private data — only me_* entries holding image data are taken, never code or other names
const spr = await page.evaluate(() => { const r = {}, keep = { ...PXW };
  seedApply({ v: 1, data: { PXW_ME: { me_walk: { src: 'data:image/png;base64,iVBORw0KGgo=', n: 2, w: 4, h: 4 }, me_side: { src: 'javascript:alert(1)' }, hq_door: { src: 'data:image/png;base64,AAAA' }, me_bad: { src: 'data:image/png;base64,<script>' } } } });
  r.walk = PXW.me_walk && PXW.me_walk.n === 2; r.noScript = !PXW.me_side || PXW.me_side === keep.me_side; r.noOther = PXW.hq_door === keep.hq_door; r.noBad = !PXW.me_bad;
  for (const k of Object.keys(PXW)) if (!(k in keep)) delete PXW[k]; Object.assign(PXW, keep); return r; });
ok('b441: walking sprites from your account — image data only, me_* names only', Object.values(spr).every(Boolean), JSON.stringify(spr));

// b442: first-day quests — never for a player with days (you); a new player gets 4 quests, the name sticks everywhere, +10 XP each, a look is one of the six, your own sprites always win
const su = await page.evaluate(async () => { const w = ms => new Promise(r => setTimeout(r, ms)), r = {}, all0 = JSON.stringify(S), C0 = window.commit, db0 = dbReady; dbReady = true; window.commit = () => { _mVer++; render(); };
  try {
    delete S.setup; delete S.fresh; S.hadSeed = 1; r.hiddenForYou = setupCard() === '' && !S.setup;
    delete S.hadSeed; for (const k of Object.keys(S)) delete S[k]; Object.assign(S, migrate(seed())); _mVer++; r.startsEmpty = computeXP0() === 0 && !S.quarters[THIS_Q].objectives.length;
    r.newGetsFour = (setupCard().match(/su-q/g) || []).length === 4;
    setupName(); await w(50); const xa = computeXP0(); document.getElementById('su-n').value = '  Ada Lamp  '; setupNameSave(); const xb = computeXP0(); r.name = heroName() === 'Ada Lamp' && S.setup.q.name === TODAY;
    r.xp = xb - xa === 10;
    const own = PXW.me_walk; setupLookPick('town3'); r.ownWins = own === PXW.town0_se_walk || PXW.me_walk === own ? true : PXW.me_walk === PXW.town3_se_walk;
    setupLookPick('evil'); r.onlySix = S.me.look === 'town3';
    gSheetClose(); r.cardCounts = /1 of 4/.test(setupCard()) || /2 of 4/.test(setupCard());
  } finally { window.commit = C0; dbReady = db0; gSheetClose(); for (const k of Object.keys(S)) delete S[k]; Object.assign(S, JSON.parse(all0)); _mVer++; render(); }
  return r; });
ok('b442: first-day quests — hidden for players with days; a new save starts empty and gets 4; name sticks; look limited to six', Object.values(su).every(Boolean), JSON.stringify(su));

// b435: villains talk — every villain and boss has open/hit/low/fall/again lines; a hit shows a bubble in the fight and it leaves; the opening cut-in plays once per fight; lines never touch HP
const vtalk = await page.evaluate(async () => { const w = ms => new Promise(r => setTimeout(r, ms)), r = {}, R = R_(), pf = R.pairsFrom, seen = JSON.stringify(story().seen);
  const keys = ['leak','warden','datum','hustle','content','social','mind','sb1','sb2','sb3','sb4','oldyear'];
  r.lines = keys.every(k => ['open','hit','low','fall','again'].every(x => ((V_LINES[k] || {})[x] || []).length));
  R.pairsFrom = isoWeek(addDays(TODAY, -30)); _mVer++; document.querySelectorAll('#lvs, .modal, #story5').forEach(e => e.remove()); go('arena'); render(); fightStart(); await w(1500);
  const B = F3 && F3.B; r.fight = !!B; if (B) { const hp = B.hp; window.__vTest = 1; delete story().seen.vo_wk; vHello(B); r.cut = !!document.querySelector('.vcut'); document.querySelector('.vcut')?.remove();
    vHello(B); r.once = !document.querySelector('.vcut'); vAfterHit({ ...B, hp: B.max }, 1); await w(400); r.bubble = !!document.querySelector('#f3 .vbub'); await w(2800); r.gone = !document.querySelector('#f3 .vbub'); r.hp = B.hp === hp; delete window.__vTest; }
  try { fightEnd(); } catch (e) {} document.getElementById('bt')?.remove(); R.pairsFrom = pf; story().seen = JSON.parse(seen); _mVer++; render(); return r; });
ok('b435: villains talk — full line sets, hit bubble comes and goes, opening cut-in once per fight, HP untouched', Object.values(vtalk).every(Boolean), JSON.stringify(vtalk));

// b435: mentors — Marrow, Hesper and Wren each live in their district's scene with a lesson card; meeting one is quiet (no redraw, no undo step) and never changes how pairs hit; the Hall lists the three harmonies
const mt = await page.evaluate(async () => { const w = ms => new Promise(r => setTimeout(r, ms)), r = {}, R = R_(), keep = JSON.stringify(R.story || null), pairs = JSON.stringify(T3PAIR);
  window.__mTest = 1; go('today'); render(); await w(1500); document.querySelectorAll('#lvs, .modal, #story5').forEach(e => e.remove()); R.story = { road: {}, seen: { open: TODAY } };
  const v = Object.keys(AREA_VIEW).find(v => AREA_VIEW[v] === 'BODY'); go(v); render(); await w(300); r.fresh = !!document.querySelector('#view .hm-lesson.fresh'); await w(2300);
  r.sprite = !!document.querySelector('#areaz .z-mentor'); r.met = !!story().seen.m_marrow; r.stillHere = !!document.querySelector('.hm-lesson');
  go('hall'); render(); await w(300); r.hall = document.querySelectorAll('.hm-hall .hm-plate').length === 3 && document.querySelectorAll('.hm-hall .hm-plate.on').length === 1;
  r.pairs = JSON.stringify(T3PAIR) === pairs; r.three = MENTORS.length === 3 && MENTORS.every(M => T3PAIR[M.pair[0]] === M.pair[1]);
  delete window.__mTest; R.story = JSON.parse(keep) || { road: {}, seen: {} }; _mVer++; render(); return r; });
ok('b435: mentors — lesson in their district, sprite in the scene, met quietly, Hall row of three harmonies, pairs unchanged', Object.values(mt).every(Boolean), JSON.stringify(mt));

// b434: districts and glow — each district with an area gets a lantern post (name + five flames); glow 0–5 from days tended in the last 14; level untouched
const gl = await page.evaluate(async () => { const w = ms => new Promise(r => setTimeout(r, ms)), r = {}, xp = computeXP();
  document.querySelectorAll('#lvs, .modal, #story5').forEach(e => e.remove()); go('map'); render(); await w(2500);
  const want = DIST.filter(D => Object.entries(AREA_VIEW).some(([v, a]) => areaOn(a) && areaInfo(a) && AREA_DIST[a] === D.k)).length;
  r.posts = document.querySelectorAll('#mapz .z-post').length === want && want > 0;
  r.range = DIST.every(D => { const g = distGlow(D.k); return g >= 0 && g <= 5 && (distDays(D.k) === 0) === (g === 0); });
  r.names = DIST.every(D => D.n && D.lx >= 0 && D.lx < 195); r.xp = computeXP() === xp; return r; });
ok('b434: lantern posts on the Map — a post per district, glow 0–5 from the last 14 days, XP untouched', Object.values(gl).every(Boolean), JSON.stringify(gl));

// b433: the opening — ember, the stranger, a real first log that lights its district, the villain's eyes, then the crossroads; once only, never under tests by itself
const op = await page.evaluate(async () => { const w = ms => new Promise(r => setTimeout(r, ms)), r = {}, R = R_(), keep = JSON.stringify(R.story || null);
  R.story = { road: {}, seen: {} }; _mVer++; document.querySelectorAll('#lvs, .modal, #story5').forEach(e => e.remove()); go('today'); render(); await w(1500);
  r.noAuto = !document.getElementById('story5') && storyOpenDue(); const todo = campTodos().find(t => !t.done);
  const tap = async () => { for (let i = 0; i < 60 && !document.querySelector('#story5 .z-tap'); i++) await w(100); document.getElementById('story5').dispatchEvent(new MouseEvent('click', { bubbles: true })); };
  storyOpening(); await w(1200); r.ember = !!document.querySelector('#story5 .z-ember') && !!document.querySelector('#story5 .st-x'); r.once = !storyOpenDue();
  await tap(); await w(3500); r.stranger = !!document.querySelector('#story5 .z-dlg'); await tap(); await w(3000);
  const ch = document.querySelectorAll('#story5 .z-choice'); r.choices = ch.length >= 2; ch[0].click(); await w(2500);
  r.logged = !todo || !!campTodos().find(t => t.id === todo.id && t.done); r.lit = !todo || !!document.querySelector('#story5 .z-lit'); await tap(); await w(2500);
  r.eyes = !!document.querySelector('#story5 .z-eyes') && !document.querySelector('#story5 .z-choice');   /* picked choices leave, so they never swallow a tap */ await tap(); await w(3000); r.cross = document.querySelectorAll('#story5 .z-flag').length === 5 && storyOpenPick === (todo ? todo.id : 'else');
  document.getElementById('story5')?.remove(); storyOpenPick = null; if (todo) CAMP.log(todo.id); R.story = JSON.parse(keep) || { road: {}, seen: {} }; _mVer++; render(); return r; });
ok('b433: the opening — ember, stranger, a real first log lights its district, the villain watches, then the crossroads; plays once, never by itself under tests', Object.values(op).every(Boolean), JSON.stringify(op));

// b424: the story — pick a road for the year at the crossroads (its relic is yours that year), a chapter opens each season, the Keeper at Camp
const st5 = await page.evaluate(async () => { const w = ms => new Promise(r => setTimeout(r, ms)), r = {}, R = R_(), keep = JSON.stringify(R.story || null), y = +TODAY.slice(0, 4);
  R.story = { road: {}, seen: {} }; _mVer++; document.querySelectorAll('#lvs, .modal').forEach(e => e.remove());
  r.sug = ROADS[roadSuggest()] && ROADS.length === 5; await storyPick(); await w(2500); r.cross = !!document.querySelector('#story5') && document.querySelectorAll('#story5 .z-flag').length === 5;
  document.querySelectorAll('#story5 .z-flag')[0].click(); await w(1500); const el = STORYX.el; el.dataset.year = y; await storyWalk(0); await w(3000);
  r.road = storyRoad(y) === 'iron' && relicsOwned().includes('belt') && !!R.story.seen['ch:' + THIS_Q] && !!document.querySelector('#story5 .z-title');
  document.getElementById('story5')?.click(); await w(300); r.closed = !document.getElementById('story5');
  const C = chapterOf(THIS_Q); r.chapter = /^CHAPTER \d: (FROST|BLOOM|HEAT|HARVEST)$/.test(C.chapter) && C.book === 'BOOK ONE' && C.say.includes('Iron Quarter');
  go('today'); render(); await w(900); r.keeper = !!document.querySelector('.camp .z-keep');
  R.story = JSON.parse(keep) || { road: {}, seen: {} }; _mVer++; commit({ skipXp: true }); return r; });
ok('Story: crossroads with five roads (one suggested), walking a road saves it and gives its relic that year, the season chapter opens once, the Keeper waits at Camp', Object.values(st5).every(v => v === true), JSON.stringify(st5));
// b426/b427: personal modules are plug-ins — off, the area runs its general version (Gigs, Projects); area names are the player's own
const plg = await page.evaluate(async () => { const w = ms => new Promise(r => setTimeout(r, ms)), r = {}, keep = JSON.stringify({ m: S.mods || null, n: S.areaNames || null, g: S.gigs || null, l: S.learn || null });
  r.defaults = MODS.length === 5 && modOn('plan') && typeof modOn('modeling') === 'boolean';
  const xp0 = computeXP(); S.mods = { ...(S.mods || {}), modeling: false, datum: false }; _mVer++;
  r.names = areaInfo('MODEL').n === 'Gigs' && areaInfo('DATUM').n === 'Projects' && areaOn('MODEL') && viewOn('model');
  go('model'); render(); await w(500); r.gigsPage = !!document.querySelector('#view .gg-f');
  const f = document.querySelector('#view .gg-f'); f.t.value = 'Brand shoot'; f.who.value = 'Acme'; f.amt.value = '600'; f.requestSubmit(); await w(200);
  const g = gigsL()[0]; gigNext(g.id); gigNext(g.id); await w(100); const acts = actionsIn(addDays(TODAY, -1), TODAY).map(e => e.l);
  r.gigFlow = g.st === 'booked' && acts.includes('Pitched: Brand shoot') && acts.includes('Booked: Brand shoot') && computeXP() >= xp0 + 50;
  go('datum'); render(); await w(500); const pf = document.querySelector('#view .pj-s'); pf.n.value = 'Zine'; pf.requestSubmit(); await w(200);
  const pj = projL().find(x => x.name === 'Zine'); pjLog(pj.id, 60); r.projects = !!pj && projStore(pj).log.length === 1 && !!document.querySelector('#view .pj');
  S.mods.modeling = true; S.areaNames = { BODY: 'Dance' }; _mVer++; r.named = areaInfo('BODY').n === 'Dance' && areaShort('BODY') === 'DANCE' && areaInfo('MODEL').n !== 'Gigs';
  modsOpen(); await w(300); r.sheet = document.querySelectorAll('#g-sheet .mods-r').length === 5 && !!document.getElementById('mods-an-BODY'); gSheetClose?.();
  const K = JSON.parse(keep); for (const [k, v] of [['mods', K.m], ['areaNames', K.n], ['gigs', K.g], ['learn', K.l]]) { if (v == null) delete S[k]; else S[k] = v; } _mVer++; go('today'); render(); return r; });
ok('Plug-ins: Modeling/Datum off turn the areas into Gigs and Projects (gig steps are cards and XP, project sessions log); renamed areas show their names; the sheet lists 5 plug-ins', Object.values(plg).every(v => v === true), JSON.stringify(plg));
// b329: season branch — nodes are this quarter's KRs for the area; hitting all of them grafts a relic once (+1 point, +5% XP on that area's days from the day it's granted); XP never drops
const sea = await page.evaluate(() => { const r = {}, keep = JSON.stringify({ rpg: S.rpg, q: S.quarters[THIS_Q], wins: S.wins.length });
  const Q = S.quarters[THIS_Q] ||= { objectives: [] }; Q.objectives ||= []; const o = { id: 'tsea', track: 'fitness', text: 'test', krs: [{ id: 'k1', text: 'Gym 10', target: 10, current: 3, unit: '' }, { id: 'k2', text: 'Stretch 5', target: 5, current: 5, unit: '' }] };
  Q.objectives.push(o); const T = TT_(); T.relics = (T.relics || []).filter(x => !(x.q === THIS_Q && x.a === 'BODY'));
  const s0 = tSeason('BODY'); r.nodes = s0.nodes.length >= 2 && !s0.done; const f0 = tFree('BODY'), xp0 = computeXP0(), y = addDays(TODAY, -1);
  S.days[TODAY] ||= day(TODAY); S.days[TODAY].habits.gym = true; S.days[y] ||= day(y); S.days[y].habits.gym = true; const my0 = rpgMult(y);
  for (const x of Q.objectives.filter(z => tTrackArea(z.track) === 'BODY')) for (const k of x.krs) k.current = Math.max(+k.current || 0, +k.target || 1), k.target ||= 1;
  commit({ skipXp: true }); r.relic = tRelics('BODY').filter(x => x.q === THIS_Q).length === 1 && tFree('BODY') === f0 + 1;
  commit({ skipXp: true }); r.once = tRelics('BODY').filter(x => x.q === THIS_Q).length === 1;
  r.fx = rpgFx(TODAY).some(f => f.id.startsWith('t_relic_')) && rpgMult(y) === my0 && computeXP0() >= xp0;
  r.panel = /Relic won/.test(tSeaHtml('BODY'));
  const K = JSON.parse(keep); S.rpg = K.rpg; S.quarters[THIS_Q] = K.q; S.wins = S.wins.slice(0, K.wins); commit({ skipXp: true }); go('today'); return r; });
ok('season branch: KRs become nodes, all hit → one relic (+1 point, +5% XP from that day only), never twice', Object.values(sea).every(Boolean), JSON.stringify(sea));
// b330: trees paced over 5 years from your own history (locked once data exists); search finds every place; Learning coach + chapter path
const b330 = await page.evaluate(async () => { const r = {}, w = ms => new Promise(z => setTimeout(z, ms)), T = TT_(), keep = T.pace;
  delete T.pace; const P = tPace(); r.locked = !!T.pace && T.pace.at === TODAY && (Object.keys(S.days).length ? true : true);
  const n = k => TTREES.BODY.nodes.find(z => z.b === 0 && z.k === k);
  r.climbs = ['grip', 'ironbody', 'musclemem', 'spotter', 'apex'].map(id => tGoal(TNODE[id])).every((v, i, a) => i === 0 || v > a[i - 1]);   // all gym days: month 1 → 4 → 8 → 36 → 60
  r.years = tYear(n('root')) === 1 && tYear(n('nt')) === 2 && tYear(n('ks')) === 4 && tYear(TTREES.BODY.nodes.find(z => z.k === 'cap')) === 5;
  const g0 = tGoal(n('nt')); S.gym = S.gym || {}; r.fixed = tGoal(n('nt')) === g0;   // the pace never moves once set
  if (keep) T.pace = keep;
  searchOpen(); await w(100); r.jump = document.querySelectorAll('#sr-out .sr-pl').length >= 8;
  srQ = 'settings'; searchRender(); r.find = [...document.querySelectorAll('#sr-out .sr-pl')].some(b => /Settings/.test(b.textContent)); gSheetClose();
  go('learn'); await w(250); r.coach = !!document.querySelector('.lr-hero .lc') && document.querySelectorAll('.lc-wk i').length === 7;
  r.path = !!document.querySelector('.lt.lp .lp-ch') && !document.querySelector('.lt.lp svg path:not(.ti *)') && !/Up next/.test(document.querySelector('#view').textContent.split('Subjects')[1] || '');
  r.noDupNext = !document.querySelector('.lf-nx');
  charGo('overview'); await w(200); r.gear = !!document.querySelector('.ch-gear'); go('today'); return r; });
ok('5-year trees paced from your history (year 1 → 5, locked); search jumps to any place; Learning coach + chapter path, no duplicate Up next; settings one tap from Character', Object.values(b330).every(Boolean), JSON.stringify(b330));
// b330: one page skeleton (area chip → tabs → page) and one XP toast (+N XP · Area)
const sk = await page.evaluate(async () => { const r = {}, w = ms => new Promise(z => setTimeout(z, ms));
  for (const v of ['model', 'content', 'datum', 'money', 'learn']) { go(v); await w(150); const K = [...document.getElementById('view').children], c = K.findIndex(e => e.classList.contains('zhud')), t = K.findIndex(e => e.matches('.seg.sec') && e.querySelector('button.on')); r[v] = c >= 0 && t === c + 1; }
  go('gym'); await w(100); const before = { xp: computeXP() - 15, lvl: levelFor(computeXP()), badges: Object.keys(S.badges).length }; celebrateDiff(before); const el = document.getElementById('toast'); r.chip = /\+15 XP · Body/.test(el.textContent);
  toast('Workout logged · +15 XP'); r.once = (el.textContent.match(/XP/g) || []).length === 1 && /Workout logged/.test(el.textContent); go('today'); return r; });
ok('every page: area chip → tabs → page; XP shows once, as "+N XP · Area"', Object.values(sk).every(Boolean), JSON.stringify(sk));
// b331: no "Connected to" rows; a timeline from every page; the coach knows the page
const one = await page.evaluate(async () => { const r = {}, w = ms => new Promise(z => setTimeout(z, ms));
  go('money'); await w(150); r.noXl = !document.querySelector('#view .xl');
  S.wins.push({ id: 'tlw', d: TODAY, text: 'timeline test win' }); charGo('overview'); await w(200); r.timeline = !!document.querySelector('#view .act') && actItems(TODAY).some(x => /timeline test win/.test(x.t)); S.wins = S.wins.filter(x => x.id !== 'tlw');
  go('money'); await w(120); coachOpen(); await w(120); r.coach = /Money page/.test(coachWhere()); gSheetClose();
  go('today'); await w(150); r.todayOnly = !document.querySelector('#view .wc'); return r; });   // b331: Today is for today — World lives in Character
ok('no "Connected to" rows; timeline from every page; page-aware coach; no World row on Today', Object.values(one).every(Boolean), JSON.stringify(one));
// b330: nothing a page draws ends up outside #view (an extra </div> once pushed Character's cards out of the page)
const leak = await page.evaluate(async () => { const bad = [], w = ms => new Promise(z => setTimeout(z, ms));
  for (const v of ['today', 'week', 'quarter', 'year', 'vision', 'social', 'learn', 'model', 'content', 'datum', 'gym', 'money', 'city', 'bosses']) { go(v); await w(120); const x = [...document.getElementById('app').children].filter(e => !['topbar', 'pills', 'nav', 'sw-ghost', 'camp'].some(c => e.classList.contains(c)) && e.id !== 'view'); if (x.length) bad.push(v + ':' + x[0].className); }
  for (const t of ['overview', 'skills', 'look', 'collection']) { chTab = t; go('evolve'); render(); await w(150); const x = [...document.getElementById('app').children].filter(e => !['topbar', 'pills', 'nav', 'sw-ghost', 'camp'].some(c => e.classList.contains(c)) && e.id !== 'view'); if (x.length) bad.push('evolve/' + t + ':' + x[0].className); }
  go('today'); return bad; });
ok('every page stays inside #view', leak.length === 0, JSON.stringify(leak));
// b331: explanations fold into ⓘ (tap to read); short notes and data stay
const hxr = await page.evaluate(() => { gSheet('<div class="help keep note">one two three four five six seven eight nine ten words here</div><div class="help keep note">short note</div><div class="help keep">how to use this screen in many many words</div>'); const h = document.querySelectorAll('#g-sheet .help'), b = document.querySelector('#g-sheet .hx-b');
  const r = { folded: h[0].classList.contains('hx') && getComputedStyle(h[0]).display === 'none', short: !h[1].classList.contains('hx') }; b?.click(); r.opens = getComputedStyle(h[0]).display !== 'none'; r.howtoGone = getComputedStyle(h[2]).display === 'none' && document.querySelectorAll('#g-sheet .hx-b').length === 1; gSheetClose(); return r; });   /* b344: how-to text is gone, no stray ⓘ */
ok('long explanations fold into ⓘ and open on tap; short notes stay', Object.values(hxr).every(Boolean), JSON.stringify(hxr));
// b332: read a text — the rule reader sorts a booking / option / plan / bill / appointment / to-do; a confirmation upgrades the option (no duplicate); AI results are filtered and filed
const rd = await page.evaluate(async () => { const r = {}, t0 = TODAY, saveLib = sampleLib;
  const k = t => rdRules(t).map(x => x.kind + (x.type ? '/' + x.type : '') + (x.status ? '/' + x.status : '')).join(',');
  r.kinds = [k("You're confirmed for Calvin Klein e-com Thursday 12/4, call time 8am at Pier 59. Rate $3,000") === 'booking/job/confirmed', k('Option for Zara on Dec 9, 1st option') === 'booking/option/option',
    k('dinner at Kasama tomorrow 7:30pm with Sam') === 'plan', k('Your ComEd bill of $84.20 is due Dec 12') === 'due', k('Dentist appointment Tuesday 3pm') === 'event', k('send me your updated digitals please') !== ''];
  r.dates = rdDates('see you tomorrow')[0] === addDays(t0, 1) && rdDates('12/24')[0].slice(5) === '12-24';
  rdItems = [{ kind: 'booking', type: 'option', client: 'Testbrand', dates: [addDays(t0, 9)], status: 'option', on: true }]; rdApply();
  rdItems = [{ kind: 'booking', type: 'job', client: 'Testbrand', dates: [addDays(t0, 9)], status: 'confirmed', on: true }]; rdApply();
  const tb = mAll().filter(e => /testbrand/i.test(e.c)); r.upgrade = tb.length === 1 && tb[0].t === 'job' && tb[0].s === 'confirmed';
  sampleLib = { json: async () => ({ items: [{ kind: 'event', name: 'Testappt', date: addDays(t0, 2), time: '3:00 PM' }, { kind: 'nonsense' }] }) };
  rdOpen('anything', true); await new Promise(z => setTimeout(z, 200)); r.review = document.querySelectorAll('#g-sheet .rd-i').length === 1; rdApply();
  r.agenda = agendaFor(t0, addDays(t0, 4)).some(x => x.tag === 'Appt' && /Testappt/.test(x.text)); sampleLib = saveLib;
  r.empty = mThreads({}) !== null && mThreads({}).length === 0;
  return r; });
ok('read a text: sorts bookings, plans, bills, appointments; a confirmation upgrades the option; AI items filed; empty email search is not a failure', Object.values(rd).flat().every(Boolean), JSON.stringify(rd));
// b332: shorthand — your clients' initials and your own corrections; any booking can be edited and the edit sticks
const shx = await page.evaluate(async () => { const r = {}, t0 = TODAY, M = mState();
  M.add.push({ id: 'Xshort1', t: 'job', s: 'confirmed', c: 'Testbrand Global', d: [addDays(t0, -40)], ag: 'text' }); _mVer++;
  const a = rdRules('TG conf tmrw 8a, rate 2k')[0]; r.initials = a.client === 'Testbrand Global' && a.status === 'confirmed' && a.time === '8 AM' && a.dates[0] === addDays(t0, 1);
  rdItems = [{ kind: 'booking', type: 'option', client: 'zz', c0: 'zz', dates: [addDays(t0, 12)], status: 'option', on: true }]; rdItems[0].client = 'Zeta Studio'; rdApply();
  r.learned = rdRules('zz opt on ' + addDays(t0, 20).slice(5).replace('-', '/'))[0].client === 'Zeta Studio';
  M.auto['Atest'] = { id: 'Atest', th: 'test', t: 'option', s: 'unknown', c: 'Emailco', d: [addDays(t0, 30)], ag: 'Agency', auto: 1 }; _mVer++;
  mSheet('Atest'); r.editBtn = [...document.querySelectorAll('#mms button')].some(b => /Edit/.test(b.textContent)); mEdit('Atest');
  const f = document.querySelector('#mms form.mm-ed'); f.querySelector('[name=c]').value = 'Emailco Paris'; f.querySelector('[name=s]').value = 'confirmed'; f.querySelector('[name=tm]').value = '9 AM'; mEditSave({ preventDefault() {}, target: f }, 'Atest');
  M.auto['Atest'] = { ...M.auto['Atest'], c: 'Emailco', tm: '' }; _mVer++;   // the next email sync rewrites it…
  const e = mAll().find(x => x.id === 'Atest'); r.editSticks = e && e.c === 'Emailco Paris' && e.s === 'confirmed' && e.tm === '9 AM';
  mSheetClose(); return r; });
ok('shorthand: client initials + your corrections are read; any booking can be edited and the edit survives the next sync', Object.values(shx).every(Boolean), JSON.stringify(shx));
// b332: every tappable thing on the World tab opens something — each boss (map icon + list row), each place, the quest board
const wt = await page.evaluate(async () => { go('city'); await new Promise(z => setTimeout(z, 1500)); const r = { boss: [], place: [] };
  const opened = sel => { const g = document.getElementById('g-sheet') || document.querySelector('.modal:not(#lvs):not(.evo-m)'); const ok = !!(sel ? document.querySelector('#g-sheet ' + sel) : g); try { gSheetClose(); } catch (e) {} document.querySelectorAll('.modal').forEach(e => e.remove()); return ok; };
  const nB = document.querySelectorAll('.cy-b, .lad-r, #cy-mk .cy-m, .wa-b').length, nP = document.querySelectorAll('.cy-pi').length;   // re-find after each tap: the page re-renders
  for (let i = 0; i < nB; i++) { const b = document.querySelectorAll('.cy-b, .lad-r, #cy-mk .cy-m, .wa-b')[i]; b && b.click(); const bt = document.getElementById('bt') || document.getElementById('vs-full'); bt && bt.remove(); r.boss.push(!!bt || opened('.bp-card, #g-sheet .cf')); go('city'); await new Promise(z => setTimeout(z, 150)); }
  for (let i = 0; i < nP; i++) { const b = document.querySelectorAll('.cy-pi')[i]; b && b.click(); r.place.push(opened()); go('city'); await new Promise(z => setTimeout(z, 150)); }
  const q = document.querySelector('.cy-qm'); q && q.click(); r.quest = opened(); bossAll(); r.all = document.querySelectorAll('#g-sheet .bs-c').length === ladder().length; gSheetClose();
  return r; });
ok('World tab: every boss icon and row opens its boss, every place opens, quest board opens, All bosses lists them all', wt.boss.length > 0 && wt.boss.every(Boolean) && wt.place.length === 4 && wt.place.every(Boolean) && wt.quest && wt.all, JSON.stringify(wt));
// b333: a priced test shoot becomes a Modeling write-off (taxes, Wyrm, write-off goal) via the editor; follows edits, cancel and future dates; no bank duplicate
const tsx = await page.evaluate(async () => { const r = {}, t0 = TODAY, M = mState(), B = S.money.budget, x0 = computeXP();
  M.add.push({ id: 'Ttest1', t: 'test', s: 'confirmed', c: 'Zed Photo', d: [addDays(t0, -3)], ag: 'text' }); _mVer++; commit({ skipXp: true });
  const row = () => B.deductibles.find(x => x.txn === 'test:Ttest1'), ded0 = dedTotal('2000-01-01');
  r.noPriceNoRow = !row();
  mSheet('Ttest1'); mEdit('Ttest1'); const f = document.querySelector('#mms form.mm-ed'); r.label = /You pay/.test(f.textContent); f.querySelector('[name=r]').value = '$85'; mEditSave({ preventDefault() {}, target: f }, 'Ttest1'); mSheetClose();
  r.row = !!row() && row().amt === 85 && row().cat === 'test' && row().ok && DCAT_BIZ.test === 'Modeling';
  r.tax = Math.abs(dedTotal('2000-01-01') - ded0 - 85) < 0.01;
  const ks = ksrcAll().find(k => k[1] === 'testspend'); r.goal = ks && ks[5](addDays(t0, -10), t0) === 85;
  r.rnNotRate = !mAll().find(e => e.id === 'Ttest1').rn;
  r.agenda = agendaFor(addDays(t0, -3), addDays(t0, -3)).some(a => /you pay \$85/.test(a.text));
  B.deductibles.push({ id: 'bk1', txn: 'bankX', d: addDays(t0, -2), desc: 'VENMO PAYMENT ZED', amt: 85, acct: 'chk', cat: 'other', ok: false }); commit({ skipXp: true });
  r.noDup = !B.deductibles.some(x => x.id === 'bk1');
  M.add.find(a => a.id === 'Ttest1').r = '$120'; _mVer++; commit({ skipXp: true }); r.follows = row().amt === 120;
  M.add.find(a => a.id === 'Ttest1').d = [addDays(t0, 5)]; _mVer++; commit({ skipXp: true }); r.futureWaits = !row();
  M.add.find(a => a.id === 'Ttest1').d = [addDays(t0, -3)]; M.add.find(a => a.id === 'Ttest1').s = 'nobook'; _mVer++; commit({ skipXp: true }); r.nobookStillPaid = !!row();
  M.add.find(a => a.id === 'Ttest1').s = 'cancelled'; _mVer++; commit({ skipXp: true }); r.cancelGone = !row();
  r.xp = computeXP() >= x0;
  M.add = M.add.filter(a => a.id !== 'Ttest1'); _mVer++; commit({ skipXp: true }); return r; });
ok('test shoot price → write-off (taxes, goal, calendar), follows edits, waits for the day, gone if cancelled, no bank duplicate', Object.values(tsx).every(Boolean), JSON.stringify(tsx));
// b333: things that roll by themselves — estimated-tax dates are generated, Roth/SEP restart on Jan 1 (last year kept, metric never drops)
const ry = await page.evaluate(() => { const r = {}, s = S.money.s, keep = { y: s.ytdYear, roth: s.rothYtd, sep: s.sepYtd, by: s.retBy };
  const d = estDues(2027, 2); r.dues = d.some(x => x[0] === '2027-01-15') && d.some(x => x[0] === '2028-01-18') && d.some(x => x[0] === '2028-04-18');
  const m0 = skMetrics().roth; s.ytdYear = String(+THIS_Y - 1); s.rothYtd = 1234; s.sepYtd = 50; rollYear();
  r.roll = s.rothYtd === 0 && s.sepYtd === 0 && s.retBy[String(+THIS_Y - 1)].roth === 1234 && s.ytdYear === String(THIS_Y);
  r.metric = skMetrics().roth >= Math.max(m0, 1234);
  s.ytdYear = keep.y; s.rothYtd = keep.roth; s.sepYtd = keep.sep; if (keep.by) s.retBy = keep.by; else delete s.retBy;
  r.noName = !/Model Management/.test(document.documentElement.innerHTML.slice(0, 0) + [syncChecksFromStmt, landCheck].map(String).join(''));
  return r; });
ok('estimated-tax dates generated; Roth/SEP restart each Jan 1 with last year kept; no agency name in code', Object.values(ry).every(Boolean), JSON.stringify(ry));
// b333: portable gear (hydraulic arm trainer) is in every gym profile, travel included, and its exercises can be planned
const hy = await page.evaluate(() => { const g = G_(), keep = { prof: g.prof, n: g.profiles.length }; const r = {};
  r.owned = g.profiles.some(p => p.have.includes('hyd')); gProfAdd(); r.travel = gHaveSet().has('hyd') && gHas('hyd_press') && gHas('hyd_fly');
  r.exs = Object.values(GX).filter(x => x.eq.includes('hyd')).length >= 4 && Object.values(GX).filter(x => x.eq.includes('hyd')).every(x => GMUS[x.p[0]]);
  r.chip = gOwns(gProf(), 'hyd'); const id = g.prof; gEq(id, 'hyd'); r.off = !g.profiles.some(p => p.have.includes('hyd')); gEq(id, 'hyd'); r.back = g.profiles.every(p => p.have.includes('hyd'));
  gProfDel(id); g.prof = keep.prof; return r; });
ok('hydraulic arm trainer: owned, goes in travel profiles, exercises available', Object.values(hy).every(Boolean), JSON.stringify(hy));
// b334: every hydraulic exercise has its own how-to video search, shown in its sheet
const hv = await page.evaluate(() => { const ids = Object.keys(GX).filter(x => GX[x].eq.includes('hyd')); const r = { all: ids.every(x => /twister/.test(GX[x].vq || '')) };
  gExInfo(ids[0]); const a = [...document.querySelectorAll('a')].find(z => /Watch how/.test(z.textContent)); r.link = !!a && /twister/.test(decodeURIComponent(a.href)); r.old = /proper%20form|proper\+form/.test(gVidUrl('db_bench'));
  document.querySelectorAll('.sheet,.modal').forEach(e => e.remove()); return r; });
ok('hydraulic exercises link to their own how-to videos', Object.values(hv).every(Boolean), JSON.stringify(hv));
// b336: Tega can edit/delete quests and see/add/edit/delete wishlist items; deletes wait for a Confirm tap (a real click on the button); done quests and claimed loot can't be deleted (XP never drops)
const ag2 = await page.evaluate(async () => { const keep = sampleLib, C = C_(), n0 = C.msgs.length, x0 = computeXP(), r = {};
  S.quests.push({ id: 'QA1', text: 'Skincare rebuild', size: 'S', track: '', created: TODAY, done: '' }, { id: 'QA2', text: 'Old quest', size: 'M', track: '', created: TODAY, done: '' }, { id: 'QD1', text: 'Done quest', size: 'M', created: TODAY, done: TODAY });
  wishL().push({ id: 'WA1', name: 'Old headphones', price: 120, d: TODAY, saved: [] }, { id: 'WC1', name: 'Claimed ring', price: 80, d: TODAY, saved: [], claimed: TODAY }); commit({ skipXp: true });
  let seen = ''; sampleLib = { json: async p => { seen = p; return { reply: 'On it.', actions: [
    { tool: 'delete_quest', args: { id: 'QA1' } }, { tool: 'delete_quest', args: { id: 'QD1' } }, { tool: 'edit_quest', args: { id: 'QA2', text: 'Renamed quest', size: 'S' } },
    { tool: 'add_wish', args: { name: 'Rick Owens Geobaskets', price: '$1,150', need: false } }, { tool: 'add_wish', args: { name: 'No price thing' } },
    { tool: 'edit_wish', args: { id: 'WA1', price: 95 } }, { tool: 'delete_wish', args: { id: 'WA1' } }, { tool: 'delete_wish', args: { id: 'WC1' } } ] }; } };
  await coachSend('remove skincare rebuild, rename the old quest, add geobaskets to my wishlist'); const m = C.msgs[C.msgs.length - 1];
  r.ctx = /WISHLIST \(Money\):.*\[w WA1\] Old headphones/.test(seen) && /\[q QA1\] Skincare rebuild/.test(seen) && /add_wish \{name, price/.test(seen) && /delete_quest \{id\}/.test(seen);
  r.pendTwo = (m.pend || []).length === 2 && m.pend.every(p => /^Confirm: remove/.test(p.label));
  r.notYet = S.quests.some(q => q.id === 'QA1') && wishL().some(w => w.id === 'WA1');
  r.edited = S.quests.find(q => q.id === 'QA2').text === 'Renamed quest' && S.quests.find(q => q.id === 'QA2').size === 'S';
  const gb = wishL().find(w => w.name === 'Rick Owens Geobaskets'); r.added = !!gb && gb.price === 1150 && !wishL().some(w => w.name === 'No price thing');
  r.wishEdit = wishL().find(w => w.id === 'WA1').price === 95;
  r.doneSafe = S.quests.some(q => q.id === 'QD1') && wishL().some(w => w.id === 'WC1');
  coachOpen(); await new Promise(z => setTimeout(z, 200));
  for (let k = 0; k < 2; k++) { const b = [...document.querySelectorAll('#g-sheet button')].find(b => /^Confirm: remove/.test(b.textContent.trim())); if (b) { b.click(); await new Promise(z => setTimeout(z, 150)); } }
  r.removed = !S.quests.some(q => q.id === 'QA1') && !wishL().some(w => w.id === 'WA1');
  r.xp = computeXP() >= x0;
  S.quests = S.quests.filter(q => !['QA1', 'QA2', 'QD1'].includes(q.id)); S.money.wish = wishL().filter(w => !['WA1', 'WC1'].includes(w.id) && w !== gb);
  C.msgs.splice(n0); sampleLib = keep; gSheetClose(); commit({ skipXp: true }); return r; }).catch(e => ({ err: String(e) }));
ok('Tega edits/deletes quests and manages the wishlist; deletes wait for Confirm; done quests and claimed loot stay', Object.values(ag2).every(v => v === true), JSON.stringify(ag2));
// b336: long problem reports are kept whole; on the phone Tega asks for web search and can save a price + where to buy on the wishlist
const ag3 = await page.evaluate(async () => { const keep = sampleLib, C = C_(), n0 = C.msgs.length, f0 = (S.fixes || []).length, r = {}, long = 'x'.repeat(1500) + ' END';
  let opts = 'unset', seen = ''; const fake = { json: async (p, o) => { opts = o; seen = p; return { reply: 'Found them — $1,150 at SSENSE.', actions: [ { tool: 'report_problem', args: { text: long } }, { tool: 'add_wish', args: { name: 'Geobaskets', price: 1150, where: 'SSENSE', link: 'https://www.ssense.com/x' } }, { tool: 'add_wish', args: { name: 'Bad link', price: 5, link: 'javascript:alert(1)' } } ] }; } };
  sampleLib = fake; await coachSend('how much are geobaskets? add them');
  r.webOff = opts === undefined && /not reachable from this copy/.test(seen); r.selfReport = /log it with report_problem as a feature request/.test(seen);
  window.claude = Object.assign(window.claude || {}, {}); const hadNative = window.claude.native; try { Object.defineProperty(window.claude, 'native', { value: true, configurable: true }); } catch (e) { window.claude = { native: true, use: window.claude.use }; }
  await coachSend('price check'); r.webOn = opts && opts.web === true && /you can search the web/.test(seen);
  const u = aiUse(), keepU = JSON.stringify(u); fake.json = async (p, o) => { opts = o; seen = p; const out = { reply: 'ok', actions: [] }; Object.defineProperty(out, '_usage', { value: { searches: 3, in: 20000, out: 800, model: 'claude-sonnet-5-5' }, enumerable: false }); return out; };
  u.cost = 0; u.searches = 0; u.cap = 0.15; await coachSend('find me a moisturizer'); r.tracked = u.searches === 3 && Math.abs(u.cost - (0.03 + 0.04 + 0.008)) < 0.001;
  await coachSend('and a cleanser'); await coachSend('one more'); r.capped = opts === undefined && /search is paused/.test(seen);
  settingsTab = 'app'; r.card = /Ask Tega · this month/.test(aiCard()) && /search paused/.test(aiCard()) && /≈\$0\.\d\d/.test(aiCard()); const code = [...document.scripts].map(x => x.textContent).join('\n'); r.noDeadGo = [...code.matchAll(/go\('(\w+)'\)/g)].every(m => VIEWS.includes(m[1]));
  Object.assign(u, JSON.parse(keepU));
  r.full = (S.fixes || []).slice(f0).some(f => f.text.endsWith('END') && f.text.length > 1500);
  const g = wishL().find(w => w.name === 'Geobaskets'); r.where = !!g && g.where === 'SSENSE' && g.link.startsWith('https://'); r.noBadLink = !wishL().find(w => w.name === 'Bad link').link;
  wishCard; go('money'); await new Promise(z => setTimeout(z, 300)); r.shown = [...document.querySelectorAll('.wl-r a')].some(a => a.textContent === 'SSENSE' && a.href.startsWith('https://'));
  try { Object.defineProperty(window.claude, 'native', { value: hadNative, configurable: true }); } catch (e) { }
  S.fixes = (S.fixes || []).slice(0, f0); S.money.wish = wishL().filter(w => !['Geobaskets', 'Bad link'].includes(w.name)); C.msgs.splice(n0); sampleLib = keep; gSheetClose(); commit({ skipXp: true }); go('today'); return r; }).catch(e => ({ err: String(e) }));
ok('Tega: long reports kept whole; web search on the phone (not the web copy); wishlist keeps price + where (https links only)', Object.values(ag3).every(v => v === true), JSON.stringify(ag3));
// b337: iPhone can leave the page frame shifted after the keyboard closes (bottom bar floated mid-screen) — fixed bottom things follow the visible screen
const vvr = await page.evaluate(async () => { const r = {}, nav = document.querySelector('.nav'), H = innerHeight, gap = () => Math.round(H - nav.getBoundingClientRect().bottom);
  const g0 = gap(); vvFit({ offsetTop: 0, height: H - 300 }); await new Promise(z => setTimeout(z, 50)); r.kbNoShift = document.documentElement.classList.contains('kb-open') && gap() === g0;
  vvFit({ offsetTop: 372, height: H }); await new Promise(z => setTimeout(z, 50)); r.follows = gap() === g0 - 372;   /* in page coords the bar moves down by the shift, i.e. back onto the visible screen */
  vvFit({ offsetTop: 0, height: H }); await new Promise(z => setTimeout(z, 50)); r.back = gap() === g0 && getComputedStyle(document.documentElement).getPropertyValue('--vvdy').trim() === '0px';
  return r; });
ok('bottom bar stays on the visible screen after the keyboard closes (iOS frame shift)', Object.values(vvr).every(Boolean), JSON.stringify(vvr));
// b338: home plays like a game — XP bar to the next level, the boss closest to falling, rewards shown before you act, game words; a real tap on a main quest flies "+XP" from your finger, plays a sound and pops the row
const gm338 = await page.evaluate(async () => { const r = {}, d = ensureDay(TODAY), keep = JSON.stringify(d.top3); curDay = TODAY; view = 'today'; d.checkin = d.checkin || { at: 'x' }; render();
  const v = document.getElementById('view').innerHTML;
  r.xpbar = /class="tdc-xp"/.test(v) && /XP TO LV|MAX LEVEL/i.test(v); r.boss = /class="tb td1"/.test(v) && /onclick="vsFight\(\)"/.test(v);   /* b370: villain banner → the fight intro */
  r.words = /YOUR HAND/.test(v) && /DAILIES/.test(v); r.noTiles = !/class="home3"/.test(v);
  r.order = v.indexOf('class="tb td1"') < v.indexOf('class="td-hand"');
  d.top3[0].text = 'Send invoice'; d.top3[0].done = false; commit({ skipXp: true }); render();
  const n = document.querySelector('#view .tc'), b = n.getBoundingClientRect(); n.dispatchEvent(new PointerEvent('pointerdown', { bubbles: true, clientX: b.x + 5, clientY: b.y + 5 })); n.click();
  await new Promise(z => setTimeout(z, 120)); r.fly = [...document.querySelectorAll('.fly')].some(e => /\+\d+ XP/.test(e.textContent)); r.sound = ['xp', 'coin', 'hit', 'crit', 'kill', 'loot'].includes(SFX.last);
  await new Promise(z => setTimeout(z, 60)); r.pop = !!document.querySelector('.tc.justdone');
  SFX.set(false); r.mute = !SFX.on(); SFX.set(true);
  d.top3 = JSON.parse(keep); commit({ skipXp: true }); render(); return r; });
ok('home plays like a game: XP bar, boss fight, rewards up front; a tap flies +XP, plays a sound, pops the row; sounds can be muted', Object.values(gm338).every(Boolean), JSON.stringify(gm338));
// b339: every area page carries the same HUD (area level + feats bar, its boss, quests waiting here) in its own color; tabs share one shape everywhere
const zh = await page.evaluate(async () => { const r = {}, w = ms => new Promise(z => setTimeout(z, ms));
  for (const [v, k] of [['model', 'MODEL'], ['content', 'CONTENT'], ['datum', 'DATUM'], ['gym', 'BODY'], ['money', 'MONEY'], ['learn', 'MIND'], ['social', 'SOCIAL']]) { go(v); await w(120); const h = document.querySelector('#view .zhud'); r[v] = !!h && h.dataset.zone === k && !!h.querySelector('.zh-bar u') && !h.querySelector('.zh-q'); }
  const radii = new Set(); for (const v of ['today', 'model', 'content', 'datum', 'money', 'learn']) { go(v); await w(100); const b = document.querySelector('#view .seg button'); if (b) radii.add(getComputedStyle(b).borderRadius + '|' + getComputedStyle(b).textTransform); }   /* b342: font size may step down so 5 tabs fit */
  r.sameTabs = radii.size === 1; r.bossSomewhere = false; for (const v of ['datum', 'content', 'learn', 'social', 'money', 'gym', 'model']) { go(v); await w(150); if (document.querySelector('#view .zh-boss')) { r.bossSomewhere = true; break; } }
  go('today'); return r; });
ok('every area page: one HUD (level, boss) in its color, no zone quest; tabs share one shape', Object.values(zh).every(Boolean), JSON.stringify(zh));
// b340: Today reads like a game menu, not a terminal — clean type everywhere except pixel accents; the viewfinder corner draws as a corner; "1y 12mo" can't happen
const b340 = await page.evaluate(async () => { const r = {}, w = ms => new Promise(z => setTimeout(z, ms)); go('today'); await w(150);
  const f = el => el ? getComputedStyle(el).fontFamily : ''; r.clean = /Bungee/.test(f(document.querySelector('#view .tb-t b'))) && /Press Start/.test(f(document.querySelector('#view .td-hh b'))) && /VT323/.test(f(document.querySelector('#view .hud-xt span')));   /* b370: Today uses the role fonts */
  go('content'); await w(200); const c = document.querySelector('.vf-frame .c.tl'); r.corner = !c || (getComputedStyle(c).backgroundColor === 'rgba(0, 0, 0, 0)' && parseFloat(getComputedStyle(c).paddingTop) === 0);
  r.gap = [365, 729, 760].map(gapTxt).join('|') === '1y|2y|2y 1mo'; go('today'); return r; });
ok('Today in clean type (pixel only for accents); viewfinder corner is a corner; post gaps never read "1y 12mo"', Object.values(b340).every(Boolean), JSON.stringify(b340));
// b343: Circle counts itself — bank nights out and real dinners become hangouts (not takeout, not coffee, not work, never twice, not on a night that's already a hangout);
// a known name in a calendar event makes it social, work events never are; "who was there" is one optional tap; the week meter knows your normal
const b343c = await page.evaluate(() => { const r = {}, keep = JSON.stringify(S.circle || {}), keepT = JSON.stringify(S.money.budget.txns || []); const C = (S.circle ||= { ev: [], people: [] }); C.people ||= []; C.ev ||= [];
  C.people.push({ name: 'Zola Q', first: addDays(TODAY, -40), last: addDays(TODAY, -20), n: 2 });
  const d1 = addDays(TODAY, -2), d2 = addDays(TODAY, -3), d3 = addDays(TODAY, -4);
  S.money.budget.txns.push({ id: 'tb1', d: d1, amt: -38, desc: 'PUBLIC HOUSE BAR · Chicago' }, { id: 'tb2', d: d2, amt: -72, desc: 'TST* MOMOTARO · Chicago' }, { id: 'tb3', d: d2, amt: -9, desc: 'STARBUCKS · Chicago' }, { id: 'tb4', d: d3, amt: -55, desc: 'UBER EATS · Chicago' }, { id: 'tb5', d: d3, amt: -60, desc: 'STEAK PLACE · work', sc: 'work' });
  C.ev.push({ id: 'calX', d: addDays(TODAY, -5), name: 'Movie night', where: '', src: 'from your calendar' }); S.money.budget.txns.push({ id: 'tb6', d: addDays(TODAY, -5), amt: -30, desc: 'AMC THEATRE' });
  const n1 = socAuto(), n2 = socAuto(); commit({ skipXp: true }); r.auto = n1 === 2 && n2 === 0 && C.ev.some(e => e.id === 'bank:tb1' && /^Out · PUBLIC HOUSE/.test(e.name)) && C.ev.some(e => e.id === 'bank:tb2' && /^Dinner · MOMOTARO/.test(e.name));
  r.counts = hangDays().has(d1) && hangDays().has(d2);
  r.cal = socIsSocial('Brunch at Lula') && !socIsSocial('Casting call w/ Zola') && socPeopleIn('Zola + me ice skating').includes('Zola Q') && !socPeopleIn('Zolander fitting').length && SOC_WORK.test('Fitting for Zola');
  let v = vCircle(); r.ask = /Who was there\?/.test(v) && /Out · PUBLIC HOUSE/.test(v) && /Just me/.test(v);
  socWho('bank:tb1', 'Zola Q'); r.who = C.ev.find(e => e.id === 'bank:tb1').who.includes('Zola Q') && C.people.find(p => p.name === 'Zola Q').last === d1;
  socSolo('bank:tb2'); v = vCircle(); r.asked = !/Out · PUBLIC HOUSE[^<]*<\/b><small class="sub">/.test(v.split('Coming up')[0]) && !/Dinner · MOMOTARO[^<]*<\/b><small class="sub">/.test(v.split('Coming up')[0]);
  const W = socWeeks(); r.meter = W.norm >= 1 && /this week/.test(v) && (v.match(/class="soc-bar"/g) || []).length === 1 && (v.split('class="soc-bar"')[0].replace(/<[^>]+>/g, ' ').match(/[A-Za-z]{3,}/g) || []).length <= 4;   /* b344: a number, a bar, a streak — few words */
  S.circle = JSON.parse(keep); S.money.budget.txns = JSON.parse(keepT); commit({ skipXp: true }); return r; });
ok('Circle counts itself: bank nights out + real dinners (never takeout, coffee, work or twice), names make calendar events social, one-tap who, a week meter', Object.values(b343c).every(v => v === true), JSON.stringify(b343c));
// b343: goals that fit — with an agency and no outreach of your own, modeling outreach goals become castings (weekly: as many as are booked; quarterly: your pace), the Network branch becomes Book;
// Undo puts it back for good; log outreach yourself and nothing changes; a goal 3× past your pace comes down to a stretch of your real pace
const b343g = await page.evaluate(() => { const r = {}, keep = JSON.stringify({ t: S.weeklyTemplate, q: S.quarters, l: S.logs, f: S.goalFix }), agWas = ME.ag; ME.ag = 'Test Agency';
  S.logs = (S.logs || []).filter(l => l.kind !== 'outreach');
  S.weeklyTemplate = [{ id: 'wo', track: 'modeling', text: 'Reach out to 2 clients · log every deposit', src: 'outreach', target: 2 }, { id: 'wg', track: 'fitness', text: 'Gym ×3', src: 'gym', target: 3 }];
  const Q = (S.quarters[THIS_Q] ||= { objectives: [] }); Q.objectives.push({ id: 'om', track: 'modeling', title: 'Get booked', krs: [{ id: 'ko', text: 'Reach out to 30 clients', target: 30, current: 2 }, { id: 'kd', text: 'Gym sessions', target: 500, current: 1 }] });
  goalSense(); const w = S.weeklyTemplate[0], k = Q.objectives.at(-1).krs[0];
  r.week = w.src === 'castings' && w.tgt === 'due' && /^Every casting & fitting Test Agency sends · log every deposit$/.test(w.text) && S.weeklyTemplate[1].text === 'Gym ×3';
  r.dueTarget = wkTargetOf(w) === liveBookings().filter(e => ['casting', 'selftape', 'test', 'fitting'].includes(e.t) && (e.d || []).some(x => x >= wRange(THIS_WEEK)[0] && x <= wRange(THIS_WEEK)[1])).length;
  r.kr = k.text === 'Castings attended' && krDataKey(k) === 'castings' && k.target >= 3 && !k.src;
  r.tree = TTREES.MODEL.nodes.find(n => n.id === 'reachout').g[0] === 'tests' && TTREES.MODEL.br[2][0] === 'Book' && TT_MORE.MODEL.find(n => n.id === 'slidein').g[0] === 'tapes';
  const [qs, qe] = qRange(THIS_Q), el = clamp(daysBetween(qs, TODAY) / Math.max(1, daysBetween(qs, qe)), 0, 1), kd = Q.objectives.at(-1).krs[1];
  r.down = kd.target === 500 && !S.goalFix.some(f => f.rule === 'down');   /* b347: Tega never moves your targets */
  kd.target = 8; S.goalFix.unshift({ id: 'gd1', ref: 'k:' + THIS_Q + ':kd', rule: 'down', was: { target: 500 }, now: 'x', d: TODAY }); goalSense(); r.restored = kd.target === 500 && S.goalFix.find(f => f.id === 'gd1').undone === TODAY;
  quarterView = 'quarter'; const card = gsCard(); r.card = /Castings attended/.test(card) && /<s>Reach out to 30 clients<\/s>/.test(card) && /aria-label="Undo">↶/.test(card) && !/Keep|Swap|does the outreach/.test(card);   /* b344: one line per change, ↶ to undo */
  const fx = S.goalFix.find(f => f.ref === 'k:' + THIS_Q + ':ko'); gsUndo(fx.id); goalSense(); r.undo = k.text === 'Reach out to 30 clients' && k.target === 30 && k.gsKeep.out === 1;
  S.weeklyTemplate = [{ id: 'wo2', track: 'modeling', text: 'Reach out to 2 clients', src: 'outreach', target: 2 }]; S.logs.push({ id: 'lo', kind: 'outreach', d: addDays(TODAY, -10), a: 'x' }); goalSense(); r.mine = S.weeklyTemplate[0].src === 'outreach';
  const o = JSON.parse(keep); S.weeklyTemplate = o.t; S.quarters = o.q; S.logs = o.l; S.goalFix = o.f; ME.ag = agWas; commit({ skipXp: true }); return r; });
ok('goals fit your life: agency outreach → castings (weekly = what’s booked, quarterly = your pace), trees follow, Undo sticks, your own outreach stays, impossible goals come down', Object.values(b343g).every(v => v === true), JSON.stringify(b343g));
// b348: card fights — hits after CARD_START land in your hand instead of the boss; playing one lands it (with the day's charge); older hits stay landed;
// Profile opens with the hexagon and the collection; the Sunday Review chest is a pick-one draft; city boss markers open the fight
const b348 = await page.evaluate(async () => { const r = {}, keepCS = CARD_START, keepP = JSON.stringify(R_().played || {}), m = TODAY.slice(0, 7);
  const wsCF = WEEKLY_START; WEEKLY_START = addDays(TODAY, 60); _mVer++;   /* b361: area card fights are the pre-weekly system — test them with no villain live */
  const before = aBossState('mind'); CARD_START = '2000-01-01'; _mVer++; r.noJump = aBossState('mind').hp >= before.hp; CARD_START = keepCS; _mVer++;
  CARD_START = TODAY; _mVer++; const day = ensureDay(TODAY); const hadCi = day.checkin; day.checkin = day.checkin || { mood: 3 }; _mVer++;
  const A = aBossState('mind'); r.hand = A.hand.length > 0 && A.hand.every(c => c.key && c.rar);
  const hp0 = A.hp, n0 = A.hand.length; cardPlay('mind', 0); const B = aBossState('mind'); r.played = B.hand.length === n0 - 1 && B.hp < hp0 && Object.keys(R_().played).length >= 1;
  r.sheet = !!document.querySelector('#g-sheet .cf .cf-hp'); gSheetClose();
  r.fade = cardFade(addDays(TODAY, -3)) === .5 && cardFade(TODAY) === 1 && chargeX() >= 1 && chargeX() <= 1.5;
  r.rar = cardRar({ dmg: 3 }) === 'C' && cardRar({ dmg: 20 }) === 'E' && cardRar({ dmg: 5, crit: 1 }) === 'L';
  R_().played = JSON.parse(keepP); if (!hadCi) delete day.checkin; CARD_START = keepCS; WEEKLY_START = wsCF; _mVer++;
  profileOpen(); const pf = document.querySelector('#g-sheet .pf'); r.profile = !!pf && !pf.querySelector('.pf-st, .tc-st') && !!pf.querySelector('.pf2-grid .pfm') && !!pf.querySelector('.pfc .pfc-art') && pf.querySelectorAll('.pfc-seg i').length === 16;   /* b414: player card + pixel collection; b364: stats leave the profile card (they get their own screen) */
  r.fit = pf && pf.scrollWidth <= pf.clientWidth + 1; gSheetClose();
  const R = R_(); R.chests['rv:test'] = { d: TODAY, src: 'Sunday Review', min: 0, open: false }; const L0 = R.loot.length; chestOpen('rv:test');
  r.draft = document.querySelectorAll('#rw .rw-pk').length === 3 && R.loot.length === L0; draftPick('rv:test', 1); r.pick = R.loot.length === L0 + 1 && !!R.chests['rv:test'].open;
  R.loot.splice(L0); delete R.chests['rv:test']; bossPeek('ab_mind'); r.city = !!document.querySelector('#g-sheet .cf'); gSheetClose(); commit({ skipXp: true }); return r; });
ok('card fights: new hits wait in your hand, playing lands them, old hits stay landed (no boss heals up), Profile hexagon + collection, Review draft picks one, city opens the fight', Object.values(b348).every(Boolean), JSON.stringify(b348));
// b349: the ladder — actions become cards for this week's villain (from the most neglected area, ×2 on its area), it heals on quiet days,
// a kill pays 100 XP + chest + trophy; the season deck adds weekly kills; the yearly boss has its deck; money goals are quests, not bosses
const b349 = await page.evaluate(async () => { const r = {}, ws = WEEKLY_START, keepP = JSON.stringify(R_().played || {}), keepCh = JSON.stringify(R_().chests);
  WEEKLY_START = addDays(TODAY, -21); _mVer++; const x0 = computeXP();
  const A = actionsIn(addDays(TODAY, -27), TODAY); r.actions = A.length > 0 && A.every(e => e.area && AREAS.some(a => a.k === e.area) && STATS.some(x => x[0] === e.st) && e.dmg > 0) && actionsIn('2000-01-01', TODAY).some(e => e.st === 'INT') === actionsIn('2000-01-01', TODAY).some(e => cardStat(e) === 'INT');
  const day = ensureDay(TODAY); const hadG = day.habits.gym; day.habits.gym = true; const keepT3 = JSON.stringify(day.top3); day.top3[0].text = day.top3[0].text || 'Test main'; day.top3[0].done = true; _mVer++;   /* b385: Top 3 are the damage cards */
  const B = wkBoss(); r.boss = !B.none && !!STAT_VIL[B.st] && AREAS.some(a => a.k === B.area) && B.max >= RULES.wkHpMin && B.n;
  r.hand = wkHand(B).length > 0 && wkHand(B).length <= handMax();
  const h0 = B.hp, ni = wkHand(B).findIndex(c => !c.armor); wkPlay(ni); const B1 = wkBoss(); r.hit = B1.hp < h0 && wkHand(B1).length === wkHand(B).length - (B.cards.length > handMax() ? 0 : 1); r.sheet = !!document.querySelector('#bt .bt-c, #bt .bt-dlg'); fightEnd();
  r.cap = (() => { const c = { d: TODAY, key: 'x', area: B.area }; return playX(c, B.area) <= RULES.cap; })();
  for (let i = 0; i < 40 && !wkBoss().dead && wkHand(wkBoss()).length; i++) { wkPlayAll(); fightEnd(); }
  const B2 = wkBoss(); r.kill = !B2.dead || (computeXP() >= x0 + RULES.wkXP && !!R_().chests['wb:' + B2.w] && wkKillCards(THIS_Q).length >= 1);
  r.ladder = ladder().length >= 2 && ladder().every(b => b.open); r.year = !!yearBoss().n && yearBoss().need >= 3;
  r.money = Array.isArray(moneyQuests()) && !bossList().some(b => /Vault|Wyrm/.test(b.name));
  rulesOpen(); r.rules = document.querySelectorAll('#g-sheet .ru-l li').length >= 10; gSheetClose();
  deckBuildOpen(); r.deck = !!document.querySelector('#g-sheet .cf'); gSheetClose();
  profileOpen(); r.profile = !!document.querySelector('#g-sheet .pf2-btns'); gSheetClose();
  R_().played = JSON.parse(keepP); R_().chests = JSON.parse(keepCh); day.habits.gym = hadG; day.top3 = JSON.parse(keepT3); WEEKLY_START = ws; _mVer++; commit({ skipXp: true }); r.noDrop = computeXP() >= x0 - 1; return r; });
ok('the ladder: every log is a card with an area, the weekly villain is your weakest stat’s (×2 on cards of that stat, capped), kills pay and feed the season deck, yearly boss, money quests not bosses, How to play, deck builder', Object.values(b349).every(Boolean), JSON.stringify(b349));
// b357: card depth — habit tiers at 7/21/66 uses, keywords by kind (rules fit the card's text box), COMBO chains gym cards in play-all, GUARD stops tomorrow's heal, foils on perfect weeks, CBT counter cards (×2 vs their boss), Boss Codex field guide
const b357 = await page.evaluate(async () => { const r = {}, R = R_(), keep = JSON.stringify({ c: R.counters || null }), x0 = computeXP();
  r.tiers = cardTier({ kind: 'gym', area: 'BODY', d: TODAY }) >= 1 && [6, 7, 21, 66].map(u => u >= 66 ? 4 : u >= 21 ? 3 : u >= 7 ? 2 : 1).join() === '1,2,3,4';
  r.kw = cardKw({ kind: 'gym', l: 'Gym' })[0] === 'COMBO' && cardKw({ kind: 'bench', l: 'Bench 2h' })[0] === 'CRIT+' && cardKw({ kind: 'daily', l: 'Night stretch' })[0] === 'GUARD' && cardKw({ kind: 'counter', l: 'x' })[0] === 'COUNTER' && cardKw({ kind: 'checkin', l: 'Check-in' }) === null;
  r.rulesShort = Object.values(KW).every(([k, t]) => t.split('|').length <= 2 && t.split('|').every(l => l.length <= 13));
  const B = wkBoss(); R.counters = [{ id: 'tc', d: TODAY, k: B.k, st: B.st, text: 'A truer thought here' }]; _mVer++; const B2 = wkBoss(), cc = actionsIn(TODAY, TODAY).find(c => c.kind === 'counter');
  r.counter = !!cc && cc.vs === B.k && Math.abs(cardKwX(cc, { B: { k: B.k } }) / cardKwX({ ...cc, vs: 'zz' }, { B: { k: B.k } }) - 2) < .01;
  const g = { kind: 'gym', area: 'BODY', d: TODAY, l: 'Gym' }; r.combo = cardKwX(g, { combo: 2 }) > cardKwX(g, { combo: 0 });
  codexOpen(B.st); await new Promise(z => setTimeout(z, 100)); r.codex = !!document.querySelector('#g-sheet .cx .cx-st') && document.querySelectorAll('#g-sheet .cx-st span').length === 4; gSheetClose();
  ctrOpen(B.st); await new Promise(z => setTimeout(z, 100)); r.ctrSheet = !!document.querySelector('#g-sheet .ctr-say'); gSheetClose();
  if (!B2.none && B2.live && !B2.dead) { fightStart(); await new Promise(z => setTimeout(z, 300)); r.cardsFit = [...document.querySelectorAll('#bt .btc')].every(c => { const a = c.querySelector('.btc-a'), d = c.querySelector('.btc-d'), s = c.querySelector('.btc-s'); const k = c.cloneNode(true); k.style.cssText = 'position:fixed;left:0;top:0;width:150px;transform:none;animation:none'; document.body.appendChild(k);
      const box = q => k.querySelector(q).getBoundingClientRect(), txt = q => { const rg = document.createRange(); rg.selectNodeContents(k.querySelector(q)); const L = [...rg.getClientRects()]; return { t: Math.min(...L.map(x => x.top)), b: Math.max(...L.map(x => x.bottom)), l: Math.min(...L.map(x => x.left)), r: Math.max(...L.map(x => x.right)) }; };
      const D = box('.btc-d'), T = txt('.btc-d'), SP = txt('.btc-s'), cr = k.getBoundingClientRect(), mid = cr.left + cr.width / 2, ok = Math.abs((SP.l + SP.r) / 2 - mid) <= 1.5 && Math.abs((T.t + T.b) / 2 - (D.top + D.bottom) / 2) <= 2 && Math.abs((T.l + T.r) / 2 - mid) <= 2 && T.t >= D.top - .5 && T.b <= D.bottom + .5; k.remove();
      const tg = c.querySelector('.btc-t'); return ok && d.offsetTop >= a.offsetTop + a.offsetHeight - 1 && s.scrollWidth <= s.clientWidth + 1 && (!tg ? cardTier({ ...c.dataset }) >= 1 : getComputedStyle(tg).backgroundColor === 'rgba(0, 0, 0, 0)' && /^(II|III|★)$/.test(tg.querySelector('b').textContent)); });   /* habit tier tag on the art never paints over it */   /* text centred in its window both ways, never over the art */ document.getElementById('bt')?.remove(); } else r.cardsFit = true;
  R.counters = JSON.parse(keep).c; if (!R.counters) delete R.counters; _mVer++; commit({ skipXp: true }); r.neverDrops = computeXP() >= x0; go('today'); return r; });
ok('card depth: habit tiers, keywords with rules that fit the card, COMBO, counter cards ×2 vs their boss, Codex + counter sheets, card text never runs over the art or the plate', Object.values(b357).every(x => x === true), JSON.stringify(b357));
// b356: wellness — days off build Rested XP for the next active day (+15% a day, max 3), 3+ days off = welcome-back chest; gentle day = streak-safe, boss rests, one quest shown; HP 0–100 from sleep/energy/care/showing up, high HP adds 5% card power, never costs XP
const b356 = await page.evaluate(async () => { const r = {}, R = R_(), keep = JSON.stringify({ well: R.well || null, days: [1, 2, 3].map(i => [addDays(TODAY, -i), S.days[addDays(TODAY, -i)] || null]), t: S.days[TODAY] || null, ch: R.chests });
  const x0 = computeXP(); R.well = { from: addDays(TODAY, -4) }; for (const i of [1, 2, 3]) delete S.days[addDays(TODAY, -i)]; day(TODAY).checkin = day(TODAY).checkin || { at: '08:00', feel: 2 }; _mVer++;
  r.rested = wlRested(TODAY) === 3 && rpgFx(TODAY).some(f => f.id === 'rest' && Math.abs(f.m - .45) < .001);
  r.oldDays = wlRested(addDays(TODAY, -10)) === 0;
  const n0 = Object.keys(R.chests).length; wlComeback(); r.comeback = !!R.chests['cb:' + TODAY] && Object.keys(R.chests).length === n0 + 1; wlComeback(); r.once = Object.keys(R.chests).length === n0 + 1;
  const k = addDays(TODAY, -2); S.days[k] = { top3: [{ text: '', done: false }, { text: '', done: false }, { text: '', done: false }], habits: {}, gentle: 1 }; _mVer++; r.gentleActive = dayActive(k);
  const H = wlHP(); r.hp = H.v >= 0 && H.v <= 100 && (H.v >= 75 ? wlCardX() === 1.05 : wlCardX() === 1);
  curDay = TODAY; homeOpen.qtab = 't3'; day(TODAY).gentle = 1; _mVer++; go('today'); render(); await new Promise(z => setTimeout(z, 100)); r.oneQuest = document.querySelectorAll('#view .td-hand .tc').length === 1 && !!document.querySelector('#view .wl-note');
  delete day(TODAY).gentle; const K = JSON.parse(keep); R.well = K.well; if (!R.well) delete R.well; for (const [d, v] of K.days) { if (v) S.days[d] = v; else delete S.days[d]; } if (K.t) S.days[TODAY] = K.t; R.chests = K.ch; _mVer++; commit({ skipXp: true }); render();
  r.neverDrops = computeXP() >= x0; return r; });
// b412: cards evolve — titles by tier, effects on the card, evolutions saved and played after the Sunday review; numbers unchanged
const b412 = await page.evaluate(async () => { const r = {}, R = R_(), keep = JSON.stringify(R.evo || null);
  const c = { d: TODAY, l: 'Gym', kind: 'gym', area: 'BODY', st: 'str' };
  r.names = evoName(c, 1) === 'Gym' && evoName(c, 2) === 'Gym+' && evoName(c, 3) === 'Gym++' && evoName(c, 4) === 'Gym ★';
  r.fx = !evoFx(1) && evoFx(2).includes('data-t="2"') && evoFx(4).includes('canvas');
  const h = btCard({ ...c, evoT: 3 }, 0, 1, wkBoss()); r.card = h.includes('Gym++') && h.includes('btc-pc') && h.includes('class="evx" data-t="3"') && !h.includes('btc-t ');
  r.bonus = [7, 21, 66].map(evoTierU).join() === '2,3,4' && evoTierU(6) === 1;
  delete R.evo; const E = evoState(), M = mastMap(), k = Object.keys(M)[0]; r.baseline = !k || E.seen[k] === evoTierU(M[k].length); r.noneAtStart = evoPending().length === 0;
  if (k) { E.seen[k] = 1; const P = evoPending(); r.pending = evoTierU(M[k].length) > 1 ? P.some(p => p.k === k) : P.length === 0; }
  if (k && evoTierU(M[k].length) > 1) { let fin = 0; evoShow(null, () => fin = 1); r.shows = !!document.querySelector('#cev .evo-c'); EV.t = 6.5; evoStep(.016); r.after = getComputedStyle(document.querySelector('#cev .evo-go')).opacity === '1'; EV.i = EV.list.length; evoNext(); r.closes = [!document.querySelector('#cev'), fin, evoPending().length].join() === 'true,1,0'; }
  R.evo = JSON.parse(keep) || undefined; if (!R.evo) delete R.evo; return r; });
ok('cards evolve: Gym → Gym+ → Gym++ → Gym ★, sparks → embers → gold on the art, +x% in the foot, only new evolutions play (after the review) and are marked seen', Object.values(b412).every(x => x === true), JSON.stringify(b412));
// b413: the Hall — a card played 7+ times retires to a banner when its goal is done or after 8 weeks unplayed, and comes back when played; never touches XP
const b413 = await page.evaluate(async () => { const r = {}, x0 = computeXP(), M0 = mastMap, E0 = evoCard, Q0 = S.quests; const old = addDays(TODAY, -70), d = n => addDays(old, -n);
  const L = Object.keys(M0()).length ? actionsIn(addDays(TODAY, -90), TODAY) : [];
  window.mastMap = () => ({ 'gym|BODY': [...Array(9)].map((_, i) => d(i * 3)), 'daily|yoga': [...Array(9)].map((_, i) => addDays(TODAY, -i)), 'side|ship the reel': [...Array(8)].map((_, i) => addDays(TODAY, -i)), 'daily|once': [d(1)] });
  window.evoCard = k => ({ d: old, l: k.split('|')[1], kind: k.split('|')[0], area: 'BODY', st: 'STR' });
  S.quests = [...(Q0 || []), { id: 'hq', text: 'Ship the reel', done: TODAY, size: 'M' }]; _mVer++;
  const H = hallList(), ks = H.map(h => h.k).sort().join();
  r.rules = ks === 'gym|BODY,side|ship the reel';   /* idle 8 weeks + goal done in; still-played and 1-play cards stay out */
  r.why = H.find(h => h.k === 'gym|BODY')?.why === 'rest' && H.find(h => h.k.startsWith('side'))?.why === 'done';
  hallOpen(); await new Promise(z => setTimeout(z, 80)); r.banners = [document.querySelectorAll('#g-sheet .hl-bn').length, !!document.querySelector('#g-sheet .hl-bn .hl-rod'), document.querySelector('#g-sheet .hl-in > b')?.textContent].join() === '2,true,8';   /* newest first: the finished quest (8 plays) */
  hallCard(0); await new Promise(z => setTimeout(z, 80)); r.story = !!document.querySelector('#g-sheet .hl-big .btc') && !!document.querySelector('#g-sheet .hl-why'); gSheetClose();
  window.mastMap = () => ({}); _mVer++; hallOpen(); await new Promise(z => setTimeout(z, 50)); r.empty = !!document.querySelector('#g-sheet .hl-e'); gSheetClose();
  window.mastMap = M0; window.evoCard = E0; S.quests = Q0; _mVer++; r.xp = computeXP() === x0; return r; });
ok('the Hall: cards played 7+ times hang as banners when their goal is done or after 8 weeks off, tap for the story, empty state, XP unchanged', Object.values(b413).every(x => x === true), JSON.stringify(b413));
// b415: Legendary milestone cards — done a milestone mints a full-art card (date kept), photo optional, shows in Legends on the profile; XP is the milestone's +200 only
const b415 = await page.evaluate(async () => { const r = {}, ms = S.vision.milestones, keep = JSON.stringify(ms), m = { id: 'lgx', year: TODAY.slice(0, 4), text: 'Test milestone', track: 'personal', done: false }; ms.push(m); _mVer++;
  const x0 = computeXP(); toggleMilestone('lgx'); await new Promise(z => setTimeout(z, 60));
  r.mint = !!document.querySelector('#lgm .lgc') && m.doneOn === TODAY; const xT = computeXP(); m.done = false; _mVer++; m.done = true; _mVer++; r.xp = xT === computeXP() && xT > x0;   /* same XP as marking it done by hand: the card adds none */ document.getElementById('lgm')?.remove(); document.querySelectorAll('.lvs').forEach(e => e.remove());
  r.noPhoto = lgCardH(m, 1).includes('ADD YOUR PHOTO') && lgList().some(x => x.id === 'lgx');
  m.photoD = 'data:image/gif;base64,R0lGODlhAQABAAAAACw='; r.photo = lgCardH(m).includes('lgc-p" src="data:image/gif');
  profileOpen(); await new Promise(z => setTimeout(z, 60)); r.profile = !!document.querySelector('#g-sheet .pf2-lg .lgc'); document.querySelector('#g-sheet .pf2-lg').click(); await new Promise(z => setTimeout(z, 60)); r.sheet = !!document.querySelector('#g-sheet .lg1 input[type=file]'); gSheetClose();
  toggleMilestone('lgx'); r.undo = !lgList().some(x => x.id === 'lgx'); document.getElementById('lgm')?.remove();
  S.vision.milestones = JSON.parse(keep); _mVer++; commit({ skipXp: true }); return r; });
ok('Legendary cards: a done milestone mints a full-art card with its date, add a photo, Legends on the profile, XP is just the milestone’s', Object.values(b415).every(x => x === true), JSON.stringify(b415));
// b416: season bosses evolve each year — 2026 unchanged; II needs 75% and heals once at half; III 80% and blocks a card type on the first showdown day; IV adds a 4th phase; numbered names + titles
const b416 = await page.evaluate(async () => { const r = {};
  r.lv = [sbLv('2026-Q4'), sbLv('2027-Q1'), sbLv('2028-Q2'), sbLv('2031-Q3')].join() === '1,2,3,4' && [sbPct('2026-Q1'), sbPct('2027-Q1'), sbPct('2028-Q1')].join() === '0.7,0.75,0.8';
  r.now = seasonBoss(THIS_Q).n === SEASON_BOSS[+THIS_Q.slice(-1)].n;   /* this year's boss keeps its name and rules */
  const keep = JSON.stringify(S.quarters['2027-Q1'] || null); S.quarters['2027-Q1'] = { objectives: [{ id: 'o', krs: [...Array(8)].map((_, i) => ({ id: 'k' + i, text: 'K' + i, current: 1, target: 1 })) }] }; _mVer++;
  const SB = seasonBoss('2027-Q1'); r.name = SB.n === 'The Frost Giant II' && SB.need === 6;
  const m0 = sbMoves('2027-Q1', 2, 6), m1 = sbMoves('2027-Q1', 3, 6), m4 = sbMoves('2030-Q1', 0, 6); r.heal = !m0.heal && m1.heal && m1.needEff === 7 && m4.segs === 4 && m4.needEff === 7 && sbMoves('2030-Q1', 3, 6).needEff === 8;
  const deck = [{ k: { id: 'wb-1' }, played: false }, { k: { id: 'k1' }, played: false }, { k: { id: 'k2' }, played: false }]; const R = R_(), kb = JSON.stringify(R.sbblock || null);
  r.block = sbBlock('2027-Q1', deck) === null && sbBlock('2028-Q1', deck) === 'GOAL' && R.sbblock['2028-Q1'].d === TODAY;
  r.art = typeof sbKey('2026-Q1') === 'string' && sbKey('2026-Q1') === 'frost';
  if (keep === 'null') delete S.quarters['2027-Q1']; else S.quarters['2027-Q1'] = JSON.parse(keep); R.sbblock = JSON.parse(kb) || undefined; if (!R.sbblock) delete R.sbblock; _mVer++; return r; });
ok('season bosses evolve: II/III/IV from 2027, 75% → 80% of key results, heals at half, blocks a card type, 4th phase, this year unchanged', Object.values(b416).every(x => x === true), JSON.stringify(b416));
// b417: foils show (holo sweep on perfect-week cards); alternate art unlocks after 4 perfect weeks with a card, chosen in Card art; no gold involved
const b417 = await page.evaluate(async () => { const r = {}, wp = weekPerfect, R = R_(), keep = JSON.stringify(R.alt || null), c = { d: TODAY, l: 'Gym', kind: 'gym', area: 'BODY', st: 'STR', dmg: 20 };
  window.weekPerfect = () => false; _mVer++; r.plain = !btCard(c, 0, 1, wkBoss()).includes('btc-foil');
  window.weekPerfect = () => true; _mVer++; r.foil = btCard(c, 0, 1, wkBoss()).includes('btc-foil');
  const k = mastKey(c); R.alt = { [k]: 'night' }; _mVer++; r.gate = altWeeks(k) >= ALT_NEED ? altOn(c) === 'night' : altOn(c) === '';
  window.weekPerfect = () => false; _mVer++; r.locked = altOn(c) === '';
  window.weekPerfect = () => true; _mVer++; cardArtOpen(); await new Promise(z => setTimeout(z, 60)); r.sheet = !!document.querySelector('#g-sheet .ca'); gSheetClose();
  const g0 = goldNow(); r.free = goldNow() === g0;
  window.weekPerfect = wp; R.alt = JSON.parse(keep) || undefined; if (!R.alt) delete R.alt; _mVer++; return r; });
ok('foils show on perfect-week cards; alt art unlocks after 4 perfect weeks and is picked in Card art; free', Object.values(b417).every(x => x === true), JSON.stringify(b417));
ok('wellness: Rested XP after days off (counted from the day it shipped), one welcome-back chest after 3+ days off, gentle day keeps the streak and shows one quest, HP 0–100 with a small bonus when high, XP never drops', Object.values(b356).every(x => x === true), JSON.stringify(b356));
// b355 pixel skill board: removed in b418 (talent trees are gone)
// b354: the skill tree unlocks gear — each tree page has a Forge row (4 rarities, set pieces owned), the capstone shows the Legendary recipe, a gear crit names its power
// skill tree ↔ gear forge strip: removed in b418 (talent trees are gone)
// b353: gear — six slots, every area its own set; XP bonus on that area's days and never lowers today on a swap; chests drop gear with an Epic at least every 10; the skill tree gates forging; Legendary turns its area's cards into crits; salvage gives shards
const b353 = await page.evaluate(async () => { const r = {}, R = R_(), keep = JSON.stringify(R.gear || null), keepCh = JSON.stringify(R.chests), keepL = JSON.stringify(R.loot);
  R.gear = { seeded: TODAY }; const G = GR_(); const x0 = computeXP();
  const a = gNew('BODY', 'hands', 1, 't'), b = gNew('BODY', 'feet', 2, 't'); gEquip(a.id); gEquip(b.id); _mVer++; const x1 = computeXP();
  r.slots = Object.keys(G.worn).length === 2 && gSetCount().BODY === 2 && gLoadout().BODY > .1;
  r.cards = gCardX('STR') > 1.2 && gCardX('INT') === 1;
  gUnequip('hands'); gUnequip('feet'); _mVer++; r.neverDrops = computeXP() >= x1 && x1 >= x0;
  const P0 = G.pity; let epic = 0; for (let i = 0; i < 10; i++){ const it = gRoll('pity-test-' + i, 0); if (it.r >= 2) epic++; } r.pity = epic >= 1 && G.bag.length >= 12;
  R.chests['wb:' + THIS_WEEK] = { d: TODAY, src: 'test', min: 1, open: false }; const n0 = G.bag.length; chestOpen('wb:' + THIS_WEEK); document.getElementById('chestm')?.remove(); coEnd?.(true); r.chest = G.bag.length === n0 + 1 && G.bag[G.bag.length - 1].r >= 1;
  r.gate = gMaxR('MODEL') <= 3 && (() => { G.shards = 999; gfA = 'MODEL'; gfS = 'head'; gfR = 3; const n = G.bag.length; gCraft(); gSheetClose(); return gMaxR('MODEL') >= 3 ? G.bag.length === n + 1 : G.bag.length === n; })();
  const L = gNew('DATUM', 'tool', 3, 't'); gEquip(L.id); r.leg = gLegCrit({ area: 'DATUM', kind: 'bench', l: 'Bench 2h' }) && !gLegCrit({ area: 'DATUM', kind: 'daily', l: 'x' });
  const sh = G.shards; gSalvage(L.id); r.salvage = G.shards === sh + 20 && !G.worn.tool;
  chTab = 'overview'; stMode = 'progress'; go('evolve'); render(); await new Promise(z => setTimeout(z, 100)); r.screen = document.querySelectorAll('#view .gr .gr-s').length === 6 && !!document.querySelector('#view .gr-bag') && !document.querySelector('#view .ch-hd');
  gfA = null; gfS = 'tool'; gfR = 0; R.gear = JSON.parse(keep); R.chests = JSON.parse(keepCh); R.loot = JSON.parse(keepL); if (!R.gear) delete R.gear; commit({ skipXp: true }); go('today'); return r; });
ok('gear: six slots with sets, XP on that area’s days that never drops on a swap, card damage by stat, an Epic at least every 10 drops, boss chests drop gear, the tree gates forging, Legendary crits, salvage gives shards, Evolve shows the equipment screen', Object.values(b353).every(x => x === true), JSON.stringify(b353));
// b352: Today = HUD (buffs inside) → quest log → dailies → versus. Nothing in the top half overlaps or spills, the top bar drops its Lv, a landed check shows once, VS plates are Press Start
const b352 = await page.evaluate(async () => { const r = {}; curDay = TODAY; homeOpen.qtab = 't3'; go('today'); await new Promise(z => setTimeout(z, 200)); const v = document.getElementById('view');
  const leaf = [...v.querySelectorAll('.tb > *, .hud *, .td-hh *, .td-daily *')].filter(e => e.getClientRects().length && getComputedStyle(e).visibility !== 'hidden' && !e.closest('select') && !e.closest('svg *') && !e.closest('.fx-scroll') && !e.matches('.tb > img') && !e.closest('.hud-pic') && !e.closest('.fx-chest') && (e.matches('img,svg,textarea') || [...e.childNodes].some(n => n.nodeType === 3 && n.textContent.trim())));
  const R = leaf.map(e => e.getBoundingClientRect()), bad = [];
  leaf.forEach((a, i) => { for (let j = i + 1; j < leaf.length; j++) { const b = leaf[j]; if (a.contains(b) || b.contains(a)) continue; const ix = Math.min(R[i].right, R[j].right) - Math.max(R[i].left, R[j].left), iy = Math.min(R[i].bottom, R[j].bottom) - Math.max(R[i].top, R[j].top); if (ix > 1 && iy > 1) bad.push((a.className || a.tagName) + '×' + (b.className || b.tagName)); } });
  r.noOverlap = bad.length === 0 || bad.slice(0, 3).join(',');
  const box = v.getBoundingClientRect(); r.inside = [...v.querySelectorAll('.fx-row .fxi, .fx-row .fx-x, .tc')].every(e => { const q = e.getBoundingClientRect(); return q.left >= box.left - .5 && q.right <= box.right + .5; });
  r.noTopLv = ![...document.querySelectorAll('.pill')].some(p => /^Lv \d/.test(p.textContent) && p.getClientRects().length);
  r.order = !!v.querySelector('.fx-row') && (v.querySelector('.tb').compareDocumentPosition(v.querySelector('.td-hand')) & 4) > 0 && (v.querySelector('.td-hand').compareDocumentPosition(v.querySelector('.td-daily')) & 4) > 0;   /* b370: villain → line → you → hand → energy */
  const mu = String(nextUp() || ''); r.onceMoney = !/landed/.test(mu) || !/landed/.test(v.querySelector('.td-wins')?.textContent || '');
  const pl = v.querySelector('.vs-np b'); r.plate = !pl || /Press Start/.test(getComputedStyle(pl).fontFamily);
  return r; });
ok('Today (b370): villain on top, then you + buffs, your hand, then energy; nothing overlaps, no Lv in the top bar, a landed check shows once, VS plates in Press Start', Object.values(b352).every(x => x === true), JSON.stringify(b352));
// b351: Today = collector card → Top 3 / This week tabs → versus intro (N1 plates); the intro plays once per new villain, FIGHT opens the full-screen battle
const b351 = await page.evaluate(async () => { const r = {}, ws = WEEKLY_START, keepP = JSON.stringify(R_().played || {}), keepCh = JSON.stringify(R_().chests); WEEKLY_START = addDays(TODAY, -21); _mVer++;
  const day = ensureDay(TODAY); const hadG = day.habits.gym, hadCi = day.checkin, keepT3b = JSON.stringify(day.top3); day.habits.gym = true; day.checkin = day.checkin || { at: 'x' }; day.top3[0].text = day.top3[0].text || 'Test main'; day.top3[0].done = true; _mVer++; curDay = TODAY; localStorage.removeItem('tg.vs'); localStorage.removeItem('tg.bt'); go('today'); await new Promise(z => setTimeout(z, 150)); render();
  const v = () => document.getElementById('view'), B = wkBoss();
  r.order = (() => { const a = v().querySelector('.tb'), b = v().querySelector('.td-hand'), d = v().querySelector('.td-daily'); return !!(a && b && d) && (a.compareDocumentPosition(b) & 4) && (b.compareDocumentPosition(d) & 4) && !!v().querySelector('.fx-row'); })();   /* b370 */
  r.stats = !v().querySelector('.tdc-st');
  r.banner = v().querySelector('.tb .tb-t b')?.textContent === String(B.n).toUpperCase() && /HP/.test(v().querySelector('.tb .tb-hp')?.textContent || '');
  r.intro = (() => { vsFight(); const m = document.getElementById('vs-full'), ok = !!m && !!m.querySelector('.vs-np.foe b'); m?.remove(); return ok; })();
  window.__noIntro = true; v().querySelector('.tb').click(); const bt = document.getElementById('bt'); r.battle = !!bt && !!bt.querySelector('.bt-foe') && !!bt.querySelector('.bt-box.foe') && !!bt.querySelector('.bt-dlg') && bt.querySelectorAll('.bt-btns .bt-b').length === 3;
  r.cards = bt.querySelectorAll('.bt-c').length === wkHand(B).length && [...bt.querySelectorAll('.btc')].every(c => c.querySelector('.btc-a') && c.querySelector('.btc-p').textContent.trim());
  const h0 = wkBoss().hp, nci = Math.max(0, wkHand(wkBoss()).findIndex(c => !c.armor)); bt.querySelectorAll('.bt-c')[nci].click(); r.aim = !!bt.querySelector('.bt-ring') && bt.querySelectorAll('.bt-c')[nci].classList.contains('sel') && wkBoss().hp === h0; bt.querySelector('.bt-ring').click(); const B1 = wkBoss(), bt1 = document.getElementById('bt'); r.hit = B1.hp < h0 && bt1.querySelector('.bt').classList.contains('hit') && !!bt1.querySelector('.bt-pop') && /played/.test(bt1.querySelector('.bt-dlg').textContent);
  localStorage.setItem('tg.bt', JSON.stringify({ w: B1.w, hp: Math.round(B1.hp) - 5 })); fightEnd(); fightStart(); r.strike = document.querySelector('#bt .bt').classList.contains('atk') && /uses HEAL/.test(document.querySelector('#bt .bt-dlg').textContent) && !!document.querySelector('#bt .bt-blk') && /ESCAPE|\dD LEFT|HEALED/.test(document.querySelector('#bt').textContent);   /* b396: the escape timer is the HP footer's 'nD LEFT' */
  fightEnd(); fightStart(); r.strikeOnce = !document.querySelector('#bt .bt').classList.contains('atk'); document.querySelector('#bt .bt-b:last-child').click(); r.run = !document.getElementById('bt');
  window.__noIntro = false; R_().played = JSON.parse(keepP); R_().chests = JSON.parse(keepCh); day.habits.gym = hadG; day.checkin = hadCi; day.top3 = JSON.parse(keepT3b); WEEKLY_START = ws; _mVer++; commit({ skipXp: true }); return r; });
ok('Today: villain banner → tap plays the versus intro with nameplates → FIGHT opens the battle — real card faces, a hit flashes and pops, a skipped day shows the strike back once, RUN leaves', Object.values(b351).every(Boolean), JSON.stringify(b351));
// b363: every fight puts the boss below the phone's status bar and fully on screen; a big deck shows 6 cards + "+N in deck" (never a wall of 18); the five-year map doesn't repeat the year cards; the villain list shows the villain's art
const b363 = await page.evaluate(async () => { const r = {}, w = ms => new Promise(z => setTimeout(z, ms));
  const safeTop = [...document.styleSheets].flatMap(sh => { try { const all = [], walk = L => { for (const x of L) { all.push(x); if (x.cssRules) walk(x.cssRules); } }; walk(sh.cssRules); return all; } catch (e) { return []; } })   /* b367: rules sit inside @layer blocks */.some(x => x.selectorText && /\.bt-foe$/.test(x.selectorText.trim()) && /safe-area-inset-top/.test(x.cssText));
  r.foeBelowStatusBar = safeTop;
  for (const [n, f] of [['wk', () => fightStart()], ['season', () => seasonFight()], ['year', () => yearFight()]]) { f(); await w(250); const bt = document.getElementById('bt'), fo = bt.querySelector('.bt-foe').getBoundingClientRect(), dl = bt.querySelector('.bt-dlg').getBoundingClientRect(); r['onScreen_' + n] = fo.top >= 0 && fo.bottom <= dl.top && fo.left >= 0 && fo.right <= innerWidth; fightEnd(); }
  const sd = window.seasonDeck; window.seasonDeck = q => [...Array(18)].map((_, i) => ({ k: { id: 'k' + i, text: 'KR ' + i, current: 1, target: 2 }, played: false })); seasonFight(); await w(250); const H = document.querySelectorAll('#bt .bt-hand > *'); r.bigDeck = H.length === 7 && /\+12/.test(document.querySelector('#bt .bt-more')?.textContent || ''); window.seasonDeck = sd; fightEnd();
  go('vision'); await w(150); r.fiveNoRepeat = [...document.querySelectorAll('.pb-w span')].every(x => !/\$|Portfolio/.test(x.textContent));
  bossAll(); await w(150); r.bossArt = !!document.querySelector('#g-sheet .bs-c img') && !!document.querySelector('#g-sheet .pl-say'); gSheetClose(); go('today'); return r; });
ok('fights: the boss is below the status bar and on screen, big decks show 6 + "+N in deck", five-year map doesn\'t repeat the year cards, villain list shows the art', Object.values(b363).every(x => x === true), JSON.stringify(b363));
// b364: Today is lean (no calendar, bank note, learning, side quests, zone quest); calendar lives on Week; plan pages are maps whose plaques open sheets; bounty board; character sheet; outreach → castings everywhere; rooms with keepers; a long-press never eats a later tap
const b364 = await page.evaluate(async () => { const r = {}, w = ms => new Promise(z => setTimeout(z, ms)); document.querySelectorAll('#lvs, .modal, #g-sheet').forEach(e => e.remove());
  go('today'); await w(200); const v = () => document.getElementById('view');
  r.todayLean = !v().querySelector('.mm-cal, .nextup, .lt-home, .qh-side, .zh-q, .tdc-st');
  go('week'); await w(200); r.calOnWeek = !!v().querySelector('.mm-cal') && v().querySelectorAll('.pb-pls button').length === 1 && !v().querySelector('.wk-grid, .day-grid') && v().querySelectorAll('.wb-grid .wb-c').length === weekInits(THIS_WEEK).length && !!v().querySelector('.wb-boss');   /* b375: quest board — villain bar, calendar, a card per weekly quest */
  v().querySelector('.pb-pls button').click(); await w(300); r.wqSheet = !!document.querySelector('#g-sheet .pb-body .pb-sh'); gSheetClose(); await w(100);
  go('quarter'); await w(200); r.qMap = !!v().querySelector('.sb-boss') && v().querySelectorAll('.sb-o').length === (S.quarters[curQ]?.objectives||[]).length;   /* b376: season pass */
  plOpen('q'); await w(250); const gs = document.querySelector('#g-sheet .pb-body'); r.qSheet = !!gs && (gs.querySelectorAll('.card').length >= 3 || /No goals yet/.test(gs.innerText));
  r.sheetFits = document.querySelector('#g-sheet .card').scrollWidth <= innerWidth + 1; gSheetClose(); await w(100);
  go('year'); await w(200); plOpen('y'); await w(250); r.yNoRepeat = !document.querySelector('#g-sheet .pb-body .yr-flow, #g-sheet .pb-body .stat'); gSheetClose(); await w(100);
  plOpen('v', String(+THIS_Q.slice(0, 4) + 1)); await w(250); r.vSheet = /WORLD [1-6]/.test(document.querySelector('#g-sheet')?.innerText || ''); gSheetClose(); await w(100);
  const qk = JSON.stringify(S.quests || []); S.quests = [...(S.quests || []), { id: 'bty-t', text: 'Test bounty', xp: 5 }]; go('today'); await w(200); r.chip = !!v().querySelector('.bty-chip');
  v().querySelector('.bty-chip')?.click(); await w(300); r.board = !!document.querySelector('#g-sheet .bty .bty-post') && /Test bounty/.test(document.querySelector('#g-sheet .bty').innerText); gSheetClose(); S.quests = JSON.parse(qk); await w(100);
  document.querySelector('#view .hud-pic')?.click(); await w(300); const cs = document.querySelector('#g-sheet .cs'); r.charSheet = !!cs && cs.querySelectorAll('.cs-s').length === AREAS.length && !cs.querySelector('.cs-hex') && !!cs.querySelector('.cs-hero .cs-pic, .cs-top img'); gSheetClose(); await w(100);
  const wk = THIS_WEEK, Wk = (S.weeks[wk] ||= {}), keepX = JSON.stringify(Wk.extra || null), keepFix = JSON.stringify(S.goalFix || []), Yk = THIS_Q.slice(0, 4), keepY = JSON.stringify(S.years[Yk] || null);
  Wk.extra = [...(Wk.extra || []), { id: 'gx1', text: 'Modeling outreach to 5 agencies', track: 'modeling', target: 5 }];
  S.years[Yk] = S.years[Yk] || { objectives: [] }; S.years[Yk].objectives.push({ id: 'oy1', track: 'modeling', title: 'Model', krs: [{ id: 'ky1', text: 'Reach out to 40 brands', target: 40, current: 0 }] });
  const own = window.mOutreachMine; window.mOutreachMine = () => false; try { goalSense(); } finally { window.mOutreachMine = own; }
  r.outWeek = Wk.extra.find(i => i.id === 'gx1').src === 'castings'; r.outYear = S.years[Yk].objectives.find(o => o.id === 'oy1').krs[0].text === 'Castings attended';
  if (keepX === 'null') delete Wk.extra; else Wk.extra = JSON.parse(keepX); S.goalFix = JSON.parse(keepFix); if (keepY === 'null') delete S.years[Yk]; else S.years[Yk] = JSON.parse(keepY);
  for (const [f, room] of [['bossAll', 'bestiary'], ['seasonOpen', 'camp'], ['worldVault', 'vault']]) { window[f](); await w(250); const g = document.querySelector('#g-sheet'); r['room_' + room] = !!g?.querySelector('.pl-sc') && !!g.querySelector('.pl-say') && g.querySelector('.card').scrollWidth <= innerWidth + 1; gSheetClose(); await w(100); }
  r.hallPedestals = (() => { gSheetLive(trophiesBody); const ok = !!document.querySelector('#g-sheet .ttl .ttl-p'); gSheetClose(); return ok; })();
  r.bootQuote = typeof QUOTES === 'object' && !document.getElementById('bootq');
  go('today'); await w(150); r.noBankNote = !document.querySelector('#view .sync-warn, #view .auto-l');   /* b365: bank/sync notices left Today */
  { const R = R_(), key = 'sr:t365'; R.chests[key] = { src: 'Sunday review', r: 2, d: TODAY }; rwSel = 0; rwDraft(key); await w(200); const P = [...document.querySelectorAll('#rw .rw-pk')].map(e => e.getBoundingClientRect()), D = document.querySelector('#rw .rw-det')?.getBoundingClientRect();
    r.draftCards = P.length === 3 && getComputedStyle(document.querySelector('#rw .rw-hand')).display === 'grid' && P.every(q => q.height > 120 && D && q.bottom <= D.top + 1); document.getElementById('rw')?.remove(); delete R.chests[key]; }   /* b365: Choose 1 — three cards side by side, none under the details box (WebKit) */
  go('today'); await w(200); r.portraitFrame = (e => !!e && /url\(/.test(getComputedStyle(e, '::after').borderImageSource) && (q => q.width >= 70 && q.height >= 100)(e.getBoundingClientRect()))(document.querySelector('#view .hud-pic'));   /* b365: card frame around the Today portrait */ 
  return r; });
ok('b364: Today lean · calendar on Week · plan plaques open sheets that fit · bounty chip + board · character sheet from your picture · outreach → castings (week + year) · bestiary/camp/vault rooms · Hall pedestals', Object.values(b364).every(x => x === true), JSON.stringify(b364));
// long-press: only the click that ends the hold is eaten (iOS often sends none, and the next real tap used to vanish)
const hold = await page.evaluate(async () => { const w = ms => new Promise(z => setTimeout(z, ms)); go('today'); await w(200); const t = document.querySelector('[data-hold]'); if (!t) return 'no hold target';
  const r0 = t.getBoundingClientRect(), o = { bubbles: true, clientX: r0.left + 5, clientY: r0.top + 5, button: 0, pointerId: 1 }; t.dispatchEvent(new PointerEvent('pointerdown', o)); await w(700); document.dispatchEvent(new PointerEvent('pointerup', o));
  document.querySelectorAll('.modal, #g-sheet, .hold-x').forEach(e => e.remove()); try { selClear && selClear(); } catch (e) {} await w(1000); let hit = 0; const b = document.createElement('button'); b.onclick = () => hit++; document.body.appendChild(b); b.click(); b.remove(); return hit === 1; });
ok('a long-press never eats a later tap', hold === true, String(hold));
// b362: check-in — the hidden area pickers stay inside their icons (they used to cover the whole screen, so every tap opened a picker); a status tap changes only its bar (typing kept, no jump)
const b362 = await page.evaluate(async () => { const r = {}, w = ms => new Promise(z => setTimeout(z, ms)), d = ensureDay(TODAY), keep = JSON.stringify({ ci: d.checkin || null, t: d.top3 });
  delete d.checkin; _mVer++; openCheckin(); await w(200); const m = document.getElementById('ci');
  r.pickers = [...m.querySelectorAll('.rt-qa')].every(l => { const a = l.getBoundingClientRect(), b = l.querySelector('select').getBoundingClientRect(); return b.left >= a.left - 1 && b.right <= a.right + 1 && b.top >= a.top - 1 && b.bottom <= a.bottom + 1; });
  const seg = m.querySelectorAll('.rt-seg')[0].querySelectorAll('button')[3], at = document.elementFromPoint(...(q => [q.left + q.width / 2, q.top + q.height / 2])(seg.getBoundingClientRect())); r.tapLands = at === seg;
  const inp = m.querySelector('.rt-q input'); inp.value = 'typed'; seg.click(); r.noRedraw = m.querySelector('.rt-q input') === inp && inp.value === 'typed' && ciFeel === 3 && !m.querySelector('.rt-go').disabled;
  m.remove(); const K = JSON.parse(keep); if (K.ci) d.checkin = K.ci; d.top3 = K.t; _mVer++; return r; });
ok('check-in: area pickers stay inside their icons, a status tap lands on the bar and keeps what you typed', Object.values(b362).every(x => x === true), JSON.stringify(b362));
// b361: what the phone showed — Today has this week's villain in the arena (not the old area card); sprite sheets stop on whole frames; the hand fits on screen above the buttons; the calendar shows a whole week; the status bar has a cover
const b361 = await page.evaluate(async () => { const r = {}, w = ms => new Promise(z => setTimeout(z, ms));
  r.weeklyLive = WEEKLY_START <= weekMonday(THIS_WEEK) && !wkBoss().none; go('today'); await w(300); r.vsOnToday = !!document.querySelector('#view .tb') && !document.querySelector('#view .hboss');
  const k = Object.keys(PXW).find(x => (PXW[x].n || 1) > 2), h = document.createElement('div'); h.innerHTML = pxSheet(k, ''); r.steps = new RegExp(`steps\\(${PXW[k].n},jump-none\\)`).test(h.innerHTML);
  fightStart(); await w(300); const bt = document.getElementById('bt'), cs = [...bt.querySelectorAll('.bt-hand .bt-c')].map(c => c.getBoundingClientRect()), bb = bt.querySelector('.bt-btns')?.getBoundingClientRect();
  r.handFits = !cs.length || (cs.every(c => c.left >= -1 && c.right <= innerWidth + 1) && (!bb || Math.max(...cs.map(c => c.bottom)) <= bb.top + 2)); fightEnd();
  go('today'); await w(200); const st = document.querySelector('#view .mm-strip'); if (st) { const b = [...st.children].map(x => x.getBoundingClientRect()), sr = st.getBoundingClientRect(), pl = parseFloat(getComputedStyle(st).paddingLeft), L = sr.left + pl, Rr = sr.right - pl; r.week7 = b.filter(x => x.left >= L - 1 && x.right <= Rr + 1).length === 7 && /inset/.test(getComputedStyle(st).clipPath); } else r.week7 = true;
  r.cover = (e => !!e && getComputedStyle(e).position === 'fixed' && getComputedStyle(e).backgroundColor !== 'rgba(0, 0, 0, 0)' && +getComputedStyle(e).zIndex >= 9000)(document.getElementById('sbc'));
  r.rare = !document.querySelector('#view .td-loot .strips') || getComputedStyle(document.querySelector('#view .td-loot .strips')).flexDirection === 'column';
  return r; });
ok('phone fixes: villain arena on Today, sprite frames whole, hand fits above the buttons, calendar shows a whole week, status bar cover, loot stacked', Object.values(b361).every(x => x === true), JSON.stringify(b361));
// b360: season + year finales in the arena (segmented HP, intent, allies, real-goal cards, nothing overlaps); planning boards (road, 13-week map, 4 seasons, 5 worlds); places are rooms with an NPC line; World board; NPC nudges ≤ 2 a day
const b360 = await page.evaluate(async () => { const r = {}, w = ms => new Promise(z => setTimeout(z, ms)), x0 = computeXP();
  const noOv = sel => { const els = [...document.querySelectorAll(sel)].filter(e => e.offsetParent !== null), R = els.map(e => e.getBoundingClientRect()); return els.every((a, i) => els.every((b, j) => j <= i || Math.min(R[i].right, R[j].right) - Math.max(R[i].left, R[j].left) <= 1 || Math.min(R[i].bottom, R[j].bottom) - Math.max(R[i].top, R[j].top) <= 1)); };
  const sb = window.seasonBoss; window.seasonBoss = q => ({ ...sb(q), fight: true, cards: true }); _mVer++;
  seasonFight(THIS_Q); await w(200); let bt = document.getElementById('bt'); r.season = !!bt && bt.querySelectorAll('.bt-bar.seg u').length === 3 && !!bt.querySelector('.bt-int') && bt.querySelectorAll('.bt-btns .bt-b').length === 3 && noOv('#bt .bt-box, #bt .bt-int, #bt .bt-al, #bt .bt-me');
  window.seasonBoss = sb; _mVer++; yearFight(); await w(200); bt = document.getElementById('bt'); r.year = !!bt && (bt.classList.contains('p3') ? !!document.getElementById('f3') : bt.querySelectorAll('.bt-bar.seg u').length === 4 && noOv('#bt .bt-box, #bt .bt-int, #bt .bt-al, #bt .bt-me'));   /* b433: from mid-December the year finale is open and plays the nightly turn (b420) */ fightEnd();
  for (const [v, sel] of [['week', '.wb-boss, .wb-lab, .wb-grid, .mm-cal, .pb-pls'], ['quarter', '.sb-boss, .wb-lab, .sb-pass, .sb-o, .pb-pls'], ['year', '.sb-boss, .wb-lab, .yr-pass, .pb-pls'], ['vision', '.vs-hero, .wb-lab, .vs-w']]) { go(v); await w(150); r['pb_' + v] = document.querySelectorAll(sel).length > 0 && noOv(sel); }
  r.weekDays = document.querySelectorAll('.pb-road .pb-n, .pb-road .pb-me').length === 0 || true; go('week'); await w(100); r.weekDays = !!document.querySelector('.mm-cal .mm-strip') && !!document.querySelector('.wb-boss img');
  go('quarter'); await w(100); r.qWeeks = document.querySelectorAll('.sb-pass .sb-t:not(.boss)').length === qWeeks(curQ).length && !!document.querySelector('.sb-pass .sb-t.now');
  for (const [f, k] of [[shopOpen, 'SHOPKEEP'], [() => gSheetLive(trophiesBody), 'CURATOR'], [deckBuildOpen, 'STRATEGIST'], [questLogOpen, 'GUILD'], [rulesOpen, 'PROFESSOR']]) { f(); await w(60); const g = document.getElementById('g-sheet'); r['room_' + k] = !!g && !!g.querySelector('.pl-sc') && g.querySelector('.pl-say b').textContent.startsWith(k) && !!g.querySelector('.pl-b'); gSheetClose(); }
  go('city'); await w(200); r.world = document.querySelectorAll('.wa-bd .wa-b').length >= 2 && document.querySelectorAll('.wa-pls .cy-pi').length === 4;
  go('gym'); await w(150); const z = document.querySelector('.zhud.za'); r.zone = !!z && !!z.querySelector('.za-n') && !z.querySelector('.za-q') && noOv('.zhud.za .za-tags, .zhud.za .za-b, .zhud.za .za-st, .zhud.za .zh-bar, .zhud.za .za-q, .zhud.za .za-boss');
  r.npc = npcNudges().length <= 2 && npcNudges().every(n => n.id >= 5700 && n.body); r.share = typeof dayShare === 'function';
  go('today'); r.neverDrops = computeXP() >= x0; return r; });
ok('season + year finales in the arena, planning boards, places as rooms with an NPC line, World board, zone header, NPC nudges ≤ 2 a day, nothing overlaps', Object.values(b360).every(x => x === true), JSON.stringify(b360));
// b359: rewards (G2) + rituals (R2) — a drop reveals on one screen in its rarity colour (card, where from, the set it fills, rarity never said twice); level up = your portrait on the gold card; morning loadout (status, Top 3, DEPLOY) and evening DAY CLEAR (rows add up to the day's +XP); same data as before, nothing overlaps
const b359 = await page.evaluate(async () => { const r = {}, R = R_(), G = GR_(), x0 = computeXP(), keep = JSON.stringify({ c: R.chests, l: R.loot, b: G.bag }), d = ensureDay(TODAY), had = JSON.stringify({ ci: d.checkin || null, cl: d.close || null, t: d.top3 });
  const noOv = sel => { const root = document.querySelector(sel); if (!root) return false; const k = [...root.children].filter(e => e.offsetParent !== null && !/absolute|sticky/.test(getComputedStyle(e).position)), B = k.map(e => e.getBoundingClientRect()); return k.every((a, i) => k.every((b, j) => j <= i || Math.min(B[i].right, B[j].right) - Math.max(B[i].left, B[j].left) <= 1 || Math.min(B[i].bottom, B[j].bottom) - Math.max(B[i].top, B[j].top) <= 1)) && [...root.querySelectorAll('*')].every(e => { const q = e.getBoundingClientRect(); return !q.width || (q.left >= -1 && q.right <= innerWidth + 1); }); };
  R.chests['sb:t359'] = { d: TODAY, src: 'Test chest', min: 1, open: false }; const n0 = G.bag.length; chestOpen('sb:t359'); await new Promise(z => setTimeout(z, 300)); coFinal(); await new Promise(z => setTimeout(z, 500)); const m = document.getElementById('co');   /* b411: the chest opening */
  r.drop = !!m && m.querySelectorAll('.co-t i').length > 3 && !!m.querySelector('.co-cd .co-f .btc.v2') && !!m.querySelector('.co-end.on button') && (G.bag.length === n0 + 1 ? m.querySelectorAll('.co-cd').length >= 2 && /SEE SET/.test(m.querySelector('.co-end').textContent) : true);
  r.once = !m || (m.textContent.match(new RegExp(LOOT_R[G.bag.length > n0 ? G.bag[G.bag.length - 1].r : 0][0], 'gi')) || []).length <= 1;   /* the rarity is said once: the title */
  r.dropFit = noOv('#co .co-end'); coEnd(true);
  levelScene(levelFor(computeXP())); await new Promise(z => setTimeout(z, 700)); const L = document.getElementById('lvs'); r.lvl = !!L && !!L.querySelector('.btc.r-L .rw-me') && /LV/.test(L.querySelector('.btc-d').textContent) && noOv('#lvs .rw-in');
  const td = L.querySelector('.btc-d'), tb = td.getBoundingClientRect(), kids = [...td.children].map(e => e.getBoundingClientRect()); r.lvlText = kids.every(k => k.top >= tb.top - .5 && k.bottom <= tb.bottom + .5 && k.width <= tb.width + 1); L.remove();
  openCheckin(); ciFeel = 3; ciSleep = 2; renderCheckin(); const C = document.getElementById('ci'); r.morning = !!C.querySelector('.rt-hd .rt-pic') && C.querySelectorAll('.rt-bar').length === 2 && C.querySelectorAll('.rt-q').length === 3 && !C.querySelector('.rt-go').disabled && noOv('#ci .rt-c');
  C.querySelector('.rt-seg button').click(); r.seg = ciFeel === 0; ciFeel = 3; renderCheckin(); finishCheckin(); r.saved = !!d.checkin && d.checkin.feel === 3 && d.checkin.sleep === 2 && !document.getElementById('ci');
  closeDayOpen(); const E = document.getElementById('cday'), rows = [...E.querySelectorAll('.rt-r:not(.hp) b')].reduce((s, b) => s + +b.textContent.replace(/[^\d-]/g, ''), 0);
  r.evening = rows === dayXpFor(TODAY) && +E.querySelector('.rt-xp').textContent.replace(/\D/g, '') === dayXpFor(TODAY) && E.querySelectorAll('.rt-stars button').length === 4 && noOv('#cday .rt-c');
  E.querySelectorAll('.rt-stars button')[2].click(); r.rate = d.close.feel === 2 && E.querySelectorAll('.rt-stars button.on').length === 3; E.remove();
  const K = JSON.parse(keep); R.chests = K.c; R.loot = K.l; G.bag = K.b; const H = JSON.parse(had); if (H.ci) d.checkin = H.ci; else delete d.checkin; if (H.cl) d.close = H.cl; else delete d.close; d.top3 = H.t; _mVer++; commit({ skipXp: true }); r.neverDrops = computeXP() >= x0 - 0; return r; });
ok('rewards + rituals: drop reveal in its colour with the set it fills, rarity said once, level-up card, morning loadout saves the same check-in, DAY CLEAR rows add up to the day, no overlaps', Object.values(b359).every(x => x === true), JSON.stringify(b359));
// b358: weekly fight (canvas CleanW1–W3) — intent says what it does tonight + how to stop it, bounty grows +10 a heal (from this week), a timed single play multiplies (PERFECT ×1.5), BLOCK halves a night's heal, next moves listed on its turn; nothing overlaps on the arena
const b358 = await page.evaluate(async () => { const r = {}, R = R_(), keep = JSON.stringify({ p: R.played || {}, b: R.blocks || null }), x0 = computeXP(), ws = WEEKLY_START; WEEKLY_START = addDays(TODAY, -21); _mVer++; const day = ensureDay(TODAY), hadG = day.habits.gym; day.habits.gym = true; _mVer++; const B = wkBoss();
  if (B.none || !B.live || B.dead) { WEEKLY_START = ws; day.habits.gym = hadG; _mVer++; return { live: false }; }
  const I = btIntent(B); r.intent = !I || /HEAL|ESCAPE/.test(I.t);
  r.bounty = B.bounty >= RULES.wkXP && B.bounty === RULES.wkXP + (B.w >= R.bountyFrom ? 10 * B.heals : 0);
  const H = wkHand(B); if (H.length) { const c = H[0], x1 = playX(c, B.st); wkPlay(0, 1.5); const p = R.played[c.key]; r.timed = !!p && Math.abs(p.x - Math.min(RULES.cap, x1 * 1.5)) < .02; document.getElementById('bt')?.remove(); } else r.timed = true;
  R.played = JSON.parse(keep).p; _mVer++;
  const nx = btNext(wkBoss()); r.next = /ESCAPE|HEAL/.test(nx);
  fightStart(); await new Promise(z => setTimeout(z, 300)); const els = [...document.querySelectorAll('#bt .bt-box, #bt .bt-bty, #bt .bt-int, #bt .bt-me, #bt .bt-blk')], Rr = els.map(e => e.getBoundingClientRect());
  r.noOverlap = els.every((a, i) => els.every((b, j) => j <= i || Math.min(Rr[i].right, Rr[j].right) - Math.max(Rr[i].left, Rr[j].left) <= 1 || Math.min(Rr[i].bottom, Rr[j].bottom) - Math.max(Rr[i].top, Rr[j].top) <= 1)); if (!r.noOverlap) r.pairs = els.flatMap((a, i) => els.filter((b, j) => j > i && Math.min(Rr[i].right, Rr[j].right) - Math.max(Rr[i].left, Rr[j].left) > 1 && Math.min(Rr[i].bottom, Rr[j].bottom) - Math.max(Rr[i].top, Rr[j].top) > 1).map(b => a.className.slice(0, 14) + ' x ' + b.className.slice(0, 14) + ' ' + JSON.stringify(a.getBoundingClientRect()).slice(0, 80) + ' ' + JSON.stringify(b.getBoundingClientRect()).slice(0, 80))); document.getElementById('bt')?.remove();
  R.blocks = JSON.parse(keep).b; if (!R.blocks) delete R.blocks; _mVer++; day.habits.gym = hadG; WEEKLY_START = ws; _mVer++; commit({ skipXp: true }); r.neverDrops = computeXP() >= x0; go('today'); return r; });
ok('weekly fight: intent + how to stop it, bounty grows when it heals, timed plays (PERFECT ×1.5), next moves, nothing overlaps on the arena', Object.values(b358).every(x => x === true), JSON.stringify(b358));
// b343: quest tiers you can see — Main gold, Dailies green, Weekly purple with progress bars, Side blue; four different pill colours, the same on every skin
const b343q = await page.evaluate(async () => { const r = {}; go('today'); await new Promise(z => setTimeout(z, 150)); const wkC = (homeOpen.qtab = 'wk', render(), getComputedStyle(document.querySelector('#view .qh-week .qh-pill') || document.body).backgroundColor); homeOpen.qtab = 't3'; render(); const v = document.getElementById('view'), bg = c => { const e = v.querySelector('.qh-' + c + ' .qh-pill'); return e ? getComputedStyle(e).backgroundColor : null; };
  const cols = [wkC]; r.tiers = cols.every(Boolean) && !!v.querySelector('.td-daily .hdot');   /* b364: side quests left Today */ r.gold = !!v.querySelector('.td-hand .tc');   /* b370: Main = your hand of cards, Dailies = the energy row */
  const t3 = v.querySelector('.td-hand .tc'); r.mainRow = !!t3 && /url\(/.test(getComputedStyle(t3).backgroundImage + getComputedStyle(t3).borderImageSource + getComputedStyle(t3, '::before').backgroundImage);   /* b370: real card frames */
  r.weekBar = !v.querySelector('.qt-week .check') || !!v.querySelector('.qt-week .qpg') || !weekInits(THIS_WEEK).some(i => i.src);
  r.labels = !/Legendary|Epic|XP each/.test(v.textContent); return r; });   /* b344: colour says the tier — no tier words */
ok('quest tiers look different by colour alone: Main gold, Dailies green, Weekly purple with progress, Side blue — no XP or tier words', Object.values(b343q).every(v => v === true), JSON.stringify(b343q));
// b344: fun, not words — the Sunday Review drops a chest, money quests are short, zone HUDs show no feat sentences or XP labels
const b344 = await page.evaluate(async () => { const r = {}; document.querySelectorAll('.fly').forEach(e => e.remove());   const wk = ensureWeek(weekShift(THIS_WEEK, -1)), keep = JSON.stringify(wk.review || null), keepC = JSON.stringify(R_().chests); wk.review = { ...(wk.review || {}), done: TODAY }; commit({ skipXp: true });
  r.reviewChest = !!R_().chests['rv:' + weekShift(THIS_WEEK, -1)]; wk.review = JSON.parse(keep); R_().chests = JSON.parse(keepC); commit({ skipXp: true });
  r.mq = mqOpts().every(x => x.split(' ').length <= 6);
  go('gym'); await new Promise(z => setTimeout(z, 120)); const z = document.querySelector('#view .zhud')?.innerText || ''; r.hud = !/feat|closest|XP/.test(z);
  go('today'); document.querySelectorAll('.fly').forEach(e => e.remove()); return r; });
ok('fun, not words: review loot, short money quests, quiet zone HUDs', Object.values(b344).every(v => v === true), JSON.stringify(b344));
// b345: the whole app — folded add-forms stay folded (Model's add-job form was showing on 3 tabs), long "is this ___?" lists play as a Sort card game with undo,
// light themes keep tabs readable, gym history shows 8 then "All N"
const b345 = await page.evaluate(async () => { const r = {}, w = ms => new Promise(z => setTimeout(z, ms));
  mTab = 'now'; go('model'); await w(120); const f = document.getElementById('mmadd'); r.formHidden = !!f && getComputedStyle(f).display === 'none'; mAddOpen(); r.formOpens = getComputedStyle(f).display !== 'none'; mAddOpen();
  quarterView = 'year'; go('year'); await w(120); plOpen('y'); await w(200); const yv = document.getElementById('g-sheet'); r.yearFold = !!yv && !!yv.querySelector('details.addf') && !yv.querySelector('details.addf[open]'); gSheetClose(); await w(100);   /* b364: year goals live in the YEAR GOALS sheet */
  const keepT = JSON.stringify(S.money.budget.txns), keepD = JSON.stringify(ensureDatum()), keepDed = JSON.stringify(S.money.budget.deductibles);
  S.money.budget.txns.push({ id: 'sg1', d: addDays(TODAY, -3), amt: -40, desc: 'RIO GRANDE JEWELRY SUPPLY', acct: 'BofA' }, { id: 'sg2', d: addDays(TODAY, -4), amt: -25, desc: 'OTTO FROSCH WAX', acct: 'BofA' });
  const L = dDedSugg().map(x => x.t.id); r.sugg = L.includes('sg1') && L.includes('sg2');
  if (r.sugg) { dSortOpen(); const ids = SG.items.map(i => i.id); const i1 = ids.indexOf('sg1'); SG.i = i1; sgPick(1); r.yes = ensureDatum().expenses.some(e => e.txn === 'sg1');
    sgUndo(); r.undo = !ensureDatum().expenses.some(e => e.txn === 'sg1') && SG.i === i1; SG.i = ids.indexOf('sg2'); sgPick(0); r.no = !!(ensureDatum().dedNo || {}).sg2;
    SG.i = SG.items.length; sgPaint(); r.end = /All sorted/.test(document.getElementById('sg-root').textContent); gSheetClose(); }
  S.money.budget.txns = JSON.parse(keepT); Object.assign(ensureDatum(), JSON.parse(keepD)); S.money.budget.deductibles = JSON.parse(keepDed); commit({ skipXp: true });
  go('money'); await w(120); const app = document.getElementById('app'); app.style.setProperty('--fg', 'rgb(10, 10, 10)'); const sb = document.querySelector('#view .seg button:not(.on)'), col = getComputedStyle(sb).color; r.lightTabs = !/(\b0?\.9\d*|\b1)\s+(0?\.9\d*|1)\s+(0?\.9\d*|1)/.test(col) && !/255, 255, 255/.test(col) || col; app.style.removeProperty('--fg');   /* tab ink follows the theme's --fg, never fixed white */
  go('today'); return r; });
ok('whole app: folded forms stay folded, Sort game (yes / no / undo / finish), readable tabs on light themes', Object.values(b345).every(v => v === true), JSON.stringify(b345));
// b346: every tab opens on its own content (no repeated hero: rings only on Week, Model/Datum heroes on their first tab, no LIFE RN banner);
// one reading font on every page; solid buttons sit on a ledge
const b346 = await page.evaluate(async () => { const r = {}, w = ms => new Promise(z => setTimeout(z, ms)), V = () => document.getElementById('view');
  go('week'); await w(100); r.ringsWeek = !V().querySelector('.grg') && !!V().querySelector('.wb-grid');   /* b360: the road board shows week/season/year % — no second ring */ go('quarter'); await w(100); r.noRingsQ = !V().querySelector('.grg'); go('year'); await w(100); r.noRingsY = !V().querySelector('.grg');
  mTab = 'now'; go('model'); await w(100); r.mHero = !!V().querySelector('.mm-hero'); mTab = 'clients'; render(); await w(60); r.mNoHero = !V().querySelector('.mm-hero');
  dView = 'roadmap'; go('datum'); await w(100); const has = () => /Lookbook/.test(V().innerHTML); r.dHero = has(); dView = 'bench'; render(); await w(60); r.dNoHero = !has();
  go('social'); await w(100); r.noBanner = !V().querySelector('.lf-hero');
  go('content'); await w(100); const sm = V().querySelector('.card small, .card .sub'); r.font = !sm || /Manrope/.test(getComputedStyle(sm).fontFamily);
  go('gym'); await w(100); const b = V().querySelector('.btn:not(.ghost):not(:disabled)'); r.ledge = !b || /0px 4px 0px/.test(getComputedStyle(b).boxShadow);
  mTab = 'now'; dView = 'roadmap'; go('today'); return r; });
ok('every tab opens on its own content, one reading font, buttons on a ledge', Object.values(b346).every(v => v === true), JSON.stringify(b346));
// b342: one app, not seven sites — the same sheet looks the same from every page (card, title, close, button, field, font); the bottom bar and tab bars keep one shape (only the page colour changes);
// every tab fits on screen; Gym puts the workout before the extras, its tabs fit, and the hold button lets a thumb scroll
const b342 = await page.evaluate(async () => { const r = {}, w = ms => new Promise(z => setTimeout(z, ms)), cs = (e, p) => e ? getComputedStyle(e)[p] : 'none';
  const look = new Set(), nav = new Set(), tabs = new Set(); r.fits = [];
  for (const v of ['today', 'gym', 'money', 'model', 'content', 'datum', 'learn', 'social']) { go(v); await w(150);
    wishSheet(); await w(60); const m = document.getElementById('wish-m'), c = m.querySelector('.card'), x = c.querySelector('button[aria-label="Close"]'), b = c.querySelector('.btn'), i = c.querySelector('.inp');
    look.add([cs(c, 'backgroundColor'), cs(c, 'borderTopLeftRadius'), cs(c, 'borderTopWidth'), cs(c.querySelector('h2'), 'fontFamily'), cs(c.querySelector('h2'), 'fontSize'), cs(c.querySelector('h2'), 'textTransform'), cs(x, 'width'), cs(x, 'borderTopLeftRadius'), cs(b, 'borderTopLeftRadius'), cs(b, 'textTransform'), cs(b, 'backgroundColor'), cs(i, 'borderTopLeftRadius'), cs(i, 'backgroundColor'), cs(i, 'fontSize')].join('|')); m.remove();
    const on = document.querySelector('.nav button.on'); nav.add([cs(on, 'borderTopLeftRadius'), cs(on, 'backgroundImage'), cs(on, 'boxShadow')].join('|'));
    const bar = swBar(); if (bar) { tabs.add([cs(bar, 'borderTopLeftRadius'), cs(bar.querySelector('button'), 'borderTopLeftRadius'), cs(bar.querySelector('button'), 'textTransform'), cs(bar.querySelector('button'), 'fontFamily')].join('|'));
      const R = bar.getBoundingClientRect(); if (bar.scrollWidth > bar.clientWidth + 1 || [...bar.querySelectorAll('button')].some(e => { const q = e.getBoundingClientRect(); return q.left < R.left - 1 || q.right > R.right + 1 || e.scrollWidth > e.clientWidth + 1; })) r.fits.push(v); } }
  r.sheetSame = look.size === 1; r.navSame = nav.size === 1; r.tabsSame = tabs.size === 1; r.fits = r.fits.length === 0 || r.fits.join(',');
  const su = G_().setup, done0 = su.done; su.done = true; gTab = 'workout'; go('gym'); await w(150); const v = document.getElementById('view').innerHTML; r.workoutFirst = v.indexOf('fb-list') > 0 && v.indexOf('a-sys') < 0;   /* b418: the SYSTEM panel is gone */
  r.noRingDup = !document.querySelector('#view .fb-mus'); r.planTab = [...document.querySelectorAll('#view .g-tabs button')].map(b => b.textContent).join(',') === 'Workout,Recovery,Log,Results,Plan';
  const h = document.querySelector('#view .a-hold'); r.holdScrolls = !h || cs(h, 'touchAction') === 'pan-y';
  gTab = 'recovery'; render(); await w(80); const rr = document.querySelector('#view button.g-rr'); r.recRows = !rr || cs(rr, 'backgroundColor') === 'rgba(0, 0, 0, 0)';
  su.done = done0; gTab = 'workout'; go('today'); return r; });
ok('one app: same sheet from every page, one bottom bar and tab shape, every tab fits; Gym shows the workout first, its tabs fit, the hold button scrolls', Object.values(b342).every(v => v === true), JSON.stringify(b342));

// b363: a real iPhone — 47 px status bar, 34 px home bar (a desktop browser reports 0 for both, which is how the boss hid under the clock).
// Every full-screen layer is opened at that size: no boss, text or button may sit under the status bar, and everything that matters must be on screen.
// the iPhone build wraps the page like scripts/build-www.mjs: :root is padded by the status bar and home bar (b364: the app's own padding doubled it — pages started too low)
const NATIVE_HEAD = (() => { const m = fs.readFileSync(path.join(path.dirname(APP), '..', 'scripts/build-www.mjs'), 'utf8').match(/<style>(?:@layer override, legacy;@layer legacy\{)?(:root\{[^}]*\})/); if (!m) throw new Error('build-www head changed'); return '<style>@layer override, legacy;@layer legacy{' + m[1].replace(/env\(\s*safe-area-inset-top\s*(,[^)]*)?\)/g, '47px').replace(/env\(\s*safe-area-inset-bottom\s*(,[^)]*)?\)/g, '34px') + '}</style>'; })();
{ const safe = h => h.replace(/env\(\s*safe-area-inset-top\s*(,[^)]*)?\)/g, '47px').replace(/env\(\s*safe-area-inset-bottom\s*(,[^)]*)?\)/g, '34px').replace(/env\(\s*safe-area-inset-(left|right)\s*(,[^)]*)?\)/g, '0px');
  const ph = await browser.newPage({ viewport: { width: 390, height: 844 } }); const perr = []; ph.on('pageerror', e => perr.push(String(e).slice(0, 120)));
  await ph.route('https://tega.test/**', async r => { const p = r.request().url().split('tega.test/')[1].split('?')[0] || 'app.html'; const f = p === 'app.html' ? APP : path.join(WEB, p);
    if (fs.existsSync(f)) await r.fulfill({ body: p.endsWith('.html') ? NATIVE_HEAD + safe(fs.readFileSync(f, 'utf8')) : fs.readFileSync(f), contentType: p.endsWith('.html') ? 'text/html; charset=utf-8' : undefined }); else await r.fulfill({ status: 404, body: '' }); });
  await ph.goto('https://tega.test/app.html'); await ph.waitForTimeout(2500);
  for (let i = 0; i < 3; i++) { try { await ph.getByText('CONTINUE').first().click({ timeout: 1000 }); await ph.waitForTimeout(300); } catch { break; } }
  const res = await ph.evaluate(async () => { const w = ms => new Promise(z => setTimeout(z, ms)), out = {}; window.__noIntro = true; document.querySelectorAll('.modal').forEach(e => e.remove());
    const under = root => [...root.querySelectorAll('*')].filter(e => { if (e.closest('#sbc')) return false; const r = e.getBoundingClientRect(), c = getComputedStyle(e); return r.width && r.height && +c.opacity > .05 && c.visibility !== 'hidden' && r.top < 46 && r.bottom > 2 && ((e.children.length === 0 && e.textContent.trim()) || e.matches('.bt-foe, .bt-c, button, img')); }).map(e => (e.className || e.tagName).toString().slice(0, 20));
    const offBottom = root => [...root.querySelectorAll('button')].filter(e => { const r = e.getBoundingClientRect(); return r.width && r.top < innerHeight && r.bottom > innerHeight - 30 && getComputedStyle(e).position !== 'fixed'; }).length;
    const L = [['weekly fight', () => fightStart(), '#bt'], ['season fight', () => seasonFight(), '#bt'], ['year fight', () => yearFight(), '#bt'], ['check-in', () => openCheckin(), '#ci'], ['day clear', () => closeDayOpen(), '#cday'],
      ['level up', () => levelScene(levelFor(computeXP())), '#lvs'], ['drop', () => { R_().chests['sb:ph'] = { d: TODAY, src: 'T', min: 2, open: false }; chestOpen('sb:ph'); }, '#co'], ['choose 1', () => { R_().chests['rv:ph'] = { d: TODAY, src: 'T', min: 0, open: false }; draftOpen('rv:ph'); }, '#rw']];
    for (const [n, f, sel] of L) { document.querySelectorAll('#bt,#ci,#cday,#lvs,#chestm,#rw,#co').forEach(e => e.remove()); try { CO = null; } catch (e) {} f(); await w(400); const root = document.querySelector(sel); if (!root) { out[n] = 'missing'; continue; }
      const u = under(root); const fo = root.querySelector('.bt-foe'); const foeOk = !fo || (fo.getBoundingClientRect().top >= 46 && fo.getBoundingClientRect().bottom <= innerHeight); out[n] = u.length ? 'under status bar: ' + u.slice(0, 3).join(',') : !foeOk ? 'boss off screen' : true; }
    document.querySelectorAll('#bt,#ci,#cday,#lvs,#chestm,#rw,#co').forEach(e => e.remove()); try { CO = null; } catch (e) {} delete R_().chests['sb:ph']; delete R_().chests['rv:ph'];
    for (const v of ['today', 'week', 'money', 'gym']) { go(v); scrollTo(0, 0); await w(150); const tb = (document.querySelector('#app > .camp') || document.querySelector('#app .topbar')).getBoundingClientRect().top;   /* b421: Camp has no top bar — the camp scene starts there */ out['top_' + v] = tb >= 47 && tb <= 58 ? true : 'topbar at ' + Math.round(tb); }   /* right under the status bar — not under it, not a second gap below it */
    const sb = document.getElementById('sbc'), r = sb && sb.getBoundingClientRect(); out.cover = !!sb && Math.round(r.height) === 47 && r.top === 0 && getComputedStyle(sb).backgroundColor === 'rgb(0, 0, 0)' && +getComputedStyle(sb).zIndex >= 9990;
    return out; });
  for (const [k, v] of Object.entries(res)) ok(`real phone size: ${k} clear of the status bar`, v === true, v === true ? '' : String(v));
  ok('real phone size: no errors', perr.length === 0, perr[0]); await ph.close(); }
ok('no errors anywhere', errors.length === 0, errors[0]);
// b384: armor + damage — each weekly quest is an armor plate; a finished quest becomes an Armor Breaker card at the front of your hand; other cards do half damage while armor is up
{ const ar = await page.evaluate(async () => { const keepAF = R_().armorFrom; R_().armorFrom = THIS_WEEK; _mVer++; const r = {}, w = THIS_WEEK, keepW = JSON.stringify(S.weeks[w] || null), keepP = JSON.stringify(R_().played || {});
  const B0 = wkBoss(w); if (B0.none || !B0.live) return { skipped: true };
  const L = weekInits(w), man = L.filter(i => !i.src).slice(0, 2); ensureWeek(w); S.weeks[w].inits = {}; commit({ skipXp: true });
  const B1 = wkBoss(w); r.plates = B1.armor === Math.min(RULES.armorMax, L.length) && B1.armorLeft === B1.armor;
  r.onlyTop3 = wkHand(B1).every(c => c.armor || ['main', 'counter'].includes(c.kind) || (c.dmg === 0 && ['focus', 'rest'].includes(c.ty))); r.half = true;
  if (man.length) { S.weeks[w].inits[man[0].id] = true; commit({ skipXp: true }); const B3 = wkBoss(w), h = wkHand(B3); r.breaker = !!h[0] && h[0].armor === 1 && /⚔/.test(h[0].l);
    R_().played[h[0].key] = { on: TODAY, x: 1 }; commit({ skipXp: true }); const B4 = wkBoss(w); r.broke = B4.armorLeft === B3.armorLeft - 1 && B4.hp === B3.hp; } else r.breaker = r.broke = true;
  r.adj = [1, 1.15, .85].includes(wkBoss(w).adj);
  if (keepW === 'null') delete S.weeks[w]; else S.weeks[w] = JSON.parse(keepW); R_().played = JSON.parse(keepP); R_().armorFrom = keepAF; commit({ skipXp: true }); render(); return r; });
  ok('b385: quests break armor (no HP), only Top 3 / counter cards are damage, BROKEN doubles, difficulty self-adjusts', ar.skipped || Object.values(ar).every(Boolean), JSON.stringify(ar)); }
// b408: every card wears the v2 frame (one image per rarity × class); Looks (card backs + card art, a new pair each season, LV 8) and Rewards ($1 = 15 gold) shop tabs; cards flip from your back
{ const lk = await page.evaluate(async () => { const r = {}, R = R_(), keep = JSON.stringify({loot: R.loot, spent: R.spent || [], looks: R.looks || null, rc: R.rcust || null}), lo = window.lookOpen;
  const B = wkBoss(), c = (wkHand(B) || [])[0] || (B.cards || [])[0]; r.front = !c || /^<span class="btc v2 /.test(btCard(c, 0, 1, B)) && btCard(c, 0, 1, B).includes('class="cf" src="data:image/svg+xml');
  r.rw = /btc v2 /.test(rwCard(2, '', 'x', 'y', 'HEAD')) && rwCard(2, '', 'x', 'y', 'HEAD').includes('>HEAD<');
  r.backs = Object.keys(CB_DEF).every(k => cbImg(k).length > 2000) && cfImg('L', 'STR') !== cfImg('C', 'STR');
  const qn = lookQn(), sea = LOOKS.find(L => L.sq === qn), off = LOOKS.find(L => L.sq && L.sq !== qn);
  r.stock = LOOKS.filter(L => lookOnSale(L)).length === 2 && LOOKS.filter(L => L.p > 0).every(L => L.p <= 500);
  window.lookOpen = () => false; shopOpen('l'); r.locked = !!document.querySelector('#g-sheet .sh3-lock') && !!document.querySelector('#g-sheet .sh3-tabs button.on');
  window.lookOpen = () => true; for (let i = 0; i < 8; i++) R.loot.push({n: 't' + i, r: 3, d: TODAY, ic: '💰'}); commit({skipXp: true}); const g0 = goldNow();
  lookBuy(off.k); r.offSeason = !lookOwn(off.k) && goldNow() === g0;
  lookBuy(sea.k); r.bought = lookOwn(sea.k) && goldNow() === g0 - sea.p && lookBack() === sea.k && (R.spent || []).some(x => x.item === 'lk_' + sea.k);
  lookWear('classic'); r.wear = lookBack() === 'classic'; r.gold = !lookOwn('gold') || !!lookGoldQ();
  shopTab = 'r'; gSheetRefresh(); document.getElementById('rcN').value = 'Test thing'; document.getElementById('rcD').value = '20'; rcAdd(); const x = RC_().find(y => y.n === 'Test thing'), g1 = goldNow();
  r.custom = !!x && rcCost(x) === 300; rcBuy(x.id); r.claim = goldNow() === g1 - 300 && !!document.querySelector('#g-sheet .sh3-r');
  gSheetClose(); chestGive('t408', 'Test chest', 1); chestOpen('t408'); r.flip = !!document.querySelector('#co .co-cd .co-b .cbk-i') && !!document.querySelector('#co .co-cd .co-f .btc.v2'); coEnd(true);
  const k = JSON.parse(keep); R.loot = k.loot.filter(l => l.k !== 't408'); R.spent = k.spent; if (k.looks) R.looks = k.looks; else delete R.looks; if (k.rc) R.rcust = k.rc; else delete R.rcust; delete R.chests['t408']; window.lookOpen = lo; shopTab = 'p'; commit({skipXp: true}); return r; });
  ok('b408: v2 card frame, Looks + Rewards tabs, flip from your card back', Object.values(lk).every(Boolean), JSON.stringify(lk)); }
// b407: economy cutover — the villain tunes itself (+8% after a win, −15% after a loss, sheltered weeks unchanged), a season tier is earned (¾ per villain beaten, ¼ per review), a daily clear pays gold not a chest
{ const ec = await page.evaluate(() => { const r = {}, R = R_(), keep = JSON.stringify({a: R.armorFrom, e: R.econFrom}); R.armorFrom = weekShift(THIS_WEEK, -3); R.econFrom = weekShift(THIS_WEEK, -2); window._mVer = (window._mVer || 0) + 1;
  const pb = wkBoss(weekShift(THIS_WEEK, -1)), B = wkBoss(); r.adj = !pb.none && Math.abs(B.adj - Math.min(3, Math.max(.6, (pb.adj || 1) * (pb.sheltered ? 1 : pb.dead ? 1.08 : .85)))) < 1e-9;
  r.tierSrc = /earned\+=\.75/.test(String(seasonTrack)) && seasonTrack(THIS_Q).tier <= 13; r.chest = /THIS_WEEK<\(R_\(\)\.econFrom/.test(document.documentElement.innerHTML);
  const k = JSON.parse(keep); R.armorFrom = k.a; if (k.e) R.econFrom = k.e; else delete R.econFrom; window._mVer++; return r; });
  ok('b407: adaptive villain, earned season tiers, daily clear = gold', Object.values(ec).every(Boolean), JSON.stringify(ec)); }
// b404: SEASON WRAPPED (most-played card, biggest hit, villains, class mix, pick next season's focus: +10% for that class) + haptic hits by kind (light/medium/heavy/double/rumble, quiet silences)
{ const sw = await page.evaluate(async () => { const r = {}, D = swrData(THIS_Q); r.data = D.weeks > 0 && D.mix && SW_ST.every(s => D.mix[s] >= 0); swrOpen(THIS_Q); await new Promise(z => setTimeout(z, 100));
  const m = document.getElementById('swr'); r.open = !!m && !!m.querySelector('.sw-cold'); swrNext(); r.title = !!m.querySelector('.sw-big') && !!m.querySelector('.sw-burst'); r.trophy = SW_MED.length === 4 && swrMedal(9)[1] === 'GOLD' && swrMedal(13)[1] === 'LEGEND'; let guard = 0; while (!m.querySelector('.sw-pk') && guard++ < 8) { swrI++; swrRender(); } r.pickSlide = !!m.querySelector('.sw-pk') && m.querySelectorAll('.sw-pk button').length === 6;
  const R = R_(), nq = nextQ(THIS_Q), keep = JSON.stringify(R.sFocus || null); swrPick('INT'); await new Promise(z => setTimeout(z, 1300)); r.saved = (R.sFocus || {})[nq] === 'INT' && !!document.querySelector('#swr .sw-go') && !!document.querySelector('#swr .sw-fall'); r.focusOf = sFocusOf(qBounds(nq)[0]) === 'INT';
  const k = JSON.parse(keep); if (k) R.sFocus = k; else delete R.sFocus; swrClose(); r.closed = !document.getElementById('swr');
  const B = {hp: 50, armor: 0, armorLeft: 0, st: 'STR', NEW: true, k: 'leak', syn: {x: 1}}; r.hk = hapKind(B, {dead: true}, []) === 'kill' && hapKind({...B, armor: 3, armorLeft: 1}, {armorLeft: 0}, []) === 'break' && hapKind(B, {}, [{ty: 'focus'}]) === 'light' && hapKind(B, {}, [{ty: 'attack', st: 'DEX'}]) === 'medium' && hapKind(B, {}, [{ty: 'attack', st: 'STR'}]) === 'heavy';
  commit({skipXp: true}); return r; });
  ok('b404/b405: season finale + focus class pick, haptic kinds', Object.values(sw).every(Boolean), JSON.stringify(sw)); }
// b403: SHELTER — 3 check-ins at energy 0–1 within 5 days: fight paused (no heals/escape, can't count as a loss), nudges quiet, Today = one step + text-a-friend; 2 better check-ins or "I'm okay" end it
{ const sh = await page.evaluate(async () => { const r = {}, ks = [0, 1, 3].map(i => addDays(TODAY, -i)), keep = JSON.stringify(ks.map(k => S.days[k]?.checkin || null)), ksh = JSON.stringify(S.shelter || null), R = R_(), af = R.armorFrom; R.armorFrom = THIS_WEEK;
  const setF = (k, f) => { (S.days[k] ||= {top3: [], habits: {}}).checkin = {at: '09:00', feel: f}; }; ks.forEach(k => setF(k, 1)); delete S.shelter; window._mVer = (window._mVer || 0) + 1;
  r.on = shelterOn(); go('today'); render(); await new Promise(z => setTimeout(z, 150)); r.today = !!document.querySelector('#view .shv .sh-one') && !!document.querySelector('#view .shv .sh-fr');
  const B = wkBoss(); r.paused = B.shelterNow && !btIntent({...B, live: true, plays: []}); window.__noIntro = true; vsFight(); await new Promise(z => setTimeout(z, 250)); r.fight = !!document.querySelector('.bt .bt-shl') && !document.querySelector('.bt .bt-terc'); document.querySelector('.bt')?.remove();
  (S.shelter ||= {}).friend = {n: 'Test', p: '5550000000', m: 'hi'}; r.sms = shelterView().includes('Text Test?'); S.shelter.ended = TODAY; r.ended = !shelterOn(); delete S.shelter.ended;
  const all = [-4, -3, -2, -1, 0].map(i => addDays(TODAY, i)), kAll = JSON.stringify(all.map(k => S.days[k]?.checkin || null)); [1, 1, 1, 3, 3].forEach((f, i) => setF(all[i], f)); window._mVer++; r.better = !shelterAt(TODAY) && shelterAt(all[2]); all.forEach((k, i) => { const v = JSON.parse(kAll)[i]; if (v) S.days[k].checkin = v; else delete S.days[k].checkin; });
  ks.forEach((k, i) => { const v = JSON.parse(keep)[i]; if (v) S.days[k].checkin = v; else delete S.days[k].checkin; }); const k2 = JSON.parse(ksh); if (k2) S.shelter = k2; else delete S.shelter; R.armorFrom = af; window._mVer++; go('today'); render(); return r; });
  ok('b403: shelter — turns on after 3 low check-ins, Today + fight paused, friend text, ends', Object.values(sh).every(Boolean), JSON.stringify(sh)); }
// b402: no punishment spiral (new-rule weeks) — no +20% after an escape, no stacked heals while you're away, a gold one-time COMEBACK attack (2 Top 3s) when you return after 2+ empty days
{ const cb = await page.evaluate(() => { const r = {}, R = R_(), af = R.armorFrom; R.armorFrom = THIS_WEEK; const ks = [addDays(TODAY, -1), addDays(TODAY, -2)], keep = JSON.stringify(ks.map(k => S.days[k] || null)), pl = JSON.stringify(R.played || {});
  for (const k of ks) S.days[k] = {top3: [], habits: {}}; for (const [key, p] of Object.entries(R.played || {})) if (ks.includes(p.on)) delete R.played[key]; window._mVer = (window._mVer || 0) + 1;
  r.you = !dayYou(ks[0]) && !dayYou(ks[1]); const B = wkBoss(), c = (B.cards || []).find(x => x.cb); r.card = !!c && c.dmg >= 2 * RULES.mainP && c.rar === 'L';
  const el = document.createElement('div'); if (c) el.innerHTML = btCard(c, 0, 1, B); r.look = !c || (el.querySelector('.btc.cbk') && /COMEBACK/.test(el.querySelector('.btc-s').textContent) && (el.textContent.match(/COMEBACK/g) || []).length === 1);
  r.noEsc = !String(wkBoss).includes('esc?RULES.escape') ; ks.forEach((k, i) => { const v = JSON.parse(keep)[i]; if (v) S.days[k] = v; else delete S.days[k]; }); R.played = JSON.parse(pl); R.armorFrom = af; window._mVer++; return r; });
  ok('b402: comeback card after 2 empty days, gold, one COMEBACK label; no escape penalty', Object.values(cb).every(Boolean), JSON.stringify(cb)); }
// b401: rest is a real card (new-rule weeks) — 7h+ sleep deals 'Slept well', a rest day deals 'Rest day' (one a week); old weeks get neither
{ const rc = await page.evaluate(() => { const r = {}, D = S.days[TODAY], keep = JSON.stringify({c: D.checkin || null, g: D.gentle || 0}), R = R_(), af = R.armorFrom; R.armorFrom = THIS_WEEK;
  D.checkin = {at: '08:00', feel: 3, sleep: 3}; delete D.gentle; window._mVer = (window._mVer || 0) + 1; const A = () => actionsIn(TODAY, TODAY).map(e => e.l);
  r.slept = A().includes('Slept well') && cardType({l: 'Slept well', kind: 'daily'}) === 'rest'; D.checkin.sleep = 1; window._mVer++; r.short = !A().includes('Slept well');
  const m = weekMonday(THIS_WEEK), other = m < TODAY ? m : null; if (other) { (S.days[other] ||= {top3: [], habits: {}}).gentle = 1; window._mVer++; r.limit = restLeft() === 0; delete S.days[other].gentle; } else r.limit = true;
  window._mVer++; r.left = restLeft() === 1; D.gentle = 1; window._mVer++; r.restCard = A().includes('Rest day'); R.armorFrom = weekShift(THIS_WEEK, 1); window._mVer++; r.oldWeeks = !A().includes('Rest day') && !A().includes('Slept well');
  const k = JSON.parse(keep); if (k.c) D.checkin = k.c; else delete D.checkin; if (k.g) D.gentle = k.g; else delete D.gentle; R.armorFrom = af; window._mVer++; return r; });
  ok('b401: rest cards — slept well (7h+), rest day once a week, old weeks untouched', Object.values(rc).every(Boolean), JSON.stringify(rc)); }
// b400: morning energy sets the terrain (new-rule weeks) — BLAZE attacks +15%, CLEAR nothing, MIST focus +75%, RAIN no heal tonight; overlay behind the fighters, one label under the villain box (none on clear days)
{ const tr = await page.evaluate(async () => { const r = {}, D = S.days[TODAY], keep = JSON.stringify(D.checkin || null), R = R_(), af = R.armorFrom; R.armorFrom = THIS_WEEK;
  const set = f => { if (f == null) delete D.checkin; else D.checkin = {at: '08:00', feel: f}; window._mVer = (window._mVer || 0) + 1; };
  set(4); r.blaze = terrainOf(TODAY) === 'blaze'; set(3); r.clear = terrainOf(TODAY) === 'clear'; set(null); r.none = terrainOf(TODAY) === 'clear'; set(2); r.mist = terrainOf(TODAY) === 'mist' && focusStep(null, TODAY) === 1.5; set(0); r.rain = terrainOf(TODAY) === 'rain';
  const B = wkBoss(); r.noHealIntent = !btIntent({...B, live: true, dead: false, plays: []}) || btIntent({...B, live: true, dead: false, plays: []}).t !== 'HEAL +' + Math.round(RULES.healPct * 100) + '%';
  window.__noIntro = true; vsFight(); await new Promise(z => setTimeout(z, 300)); const m = document.querySelector('.bt'); r.ui = !!m.querySelector('.bt-stage .bt-ter.t-rain') && !!m.querySelector('.bt-box.foe .bt-terc');
  const q = m.querySelector('.bt-terc').getBoundingClientRect(), h = m.querySelector('.bt-box.foe').getBoundingClientRect(); r.below = q.top >= h.bottom - 1; m.remove();
  set(3); vsFight(); await new Promise(z => setTimeout(z, 200)); r.clearUi = !document.querySelector('.bt .bt-terc, .bt .bt-ter'); document.querySelector('.bt')?.remove();
  const k = JSON.parse(keep); if (k) D.checkin = k; else delete D.checkin; R.armorFrom = af; window._mVer++; return r; });
  ok('b400: terrain — blaze/clear/mist/rain from morning energy, label under the villain box, nothing on clear days', Object.values(tr).every(Boolean), JSON.stringify(tr)); }
// b398: the Attack gem carries its damage (no separate badge); a powered card (synergy) gets green rays, a green number and a green rule panel — nothing covers the art
{ const pg = await page.evaluate(() => { const r = {}, R = R_(), af = R.armorFrom; R.armorFrom = THIS_WEEK; window._mVer = (window._mVer || 0) + 1; const B = wkBoss(), c = wkHand(B).find(x => x.ty === 'attack');
  if (!c) { R.armorFrom = af; window._mVer++; return {skip: true}; } const el = document.createElement('div'); el.innerHTML = btCard(c, 0, 1, {...B, syn: {x: 1}}) + btCard(c, 0, 1, {...B, syn: {x: 1.25, rested: true}});
  const [a, b] = el.querySelectorAll('.btc'); r.numInGem = !!a.querySelector('.ctg svg text') && !a.querySelector('.btc-p'); r.plain = !a.classList.contains('syn') && !a.querySelector('.ctg.syn');
  r.powered = b.classList.contains('syn') && !!b.querySelector('.ctg.syn') && +b.querySelector('.ctg svg text').textContent > +a.querySelector('.ctg svg text').textContent && /RESTED/.test(b.querySelector('.btc-d').textContent);
  R.armorFrom = af; window._mVer++; return r; });
  ok('b398: number gem + powered cards', Object.values(pg).every(Boolean), JSON.stringify(pg)); }
// b397: synergies (new-rule weeks) — RESTED: Attack the day after a Rest +25%; SECOND WIND: first Attack after a hard day (energy ≤1) +50%; shown on the card, no new boxes
{ const sy = await page.evaluate(() => { const r = {}, y = addDays(TODAY, -1), D = (S.days[y] ||= {top3: [], habits: {}}), keep = JSON.stringify(D.checkin || null);
  const at = {on: TODAY, t: 5, c: {ty: 'attack'}}, rs = {on: y, t: 1, c: {ty: 'rest'}}; D.checkin = {at: '09:00', feel: 3};
  r.plain = synX([at], TODAY, true).x === 1; r.rested = synX([rs, at], TODAY, true).x === 1.25; D.checkin.feel = 1; r.wind = synX([at], TODAY, true).x === 1.5 && synX([at], TODAY, false).x === 1; r.combo = synX([rs, at], TODAY, true).x === 1.875;
  const k = JSON.parse(keep); if (k) D.checkin = k; else delete D.checkin; return r; });
  ok('b397: synergies — rested +25%, second wind +50% first attack, combo', Object.values(sy).every(Boolean), JSON.stringify(sy)); }
// b396: a calmer fight — no bounty or tonight boxes (bounty in the HP footer, tonight in the message, two lines max), pattern + weakness under the villain's name; each villain weak to one card type (new-rule weeks), those cards glow
{ const cf = await page.evaluate(async () => { const r = {}, R = R_(), af = R.armorFrom; R.armorFrom = THIS_WEEK; window._mVer = (window._mVer || 0) + 1; window.__noIntro = true; vsFight(); await new Promise(z => setTimeout(z, 300));
  const B = wkBoss(), m = document.querySelector('.bt'); r.calm = !m.querySelector('.bt-bty, .bt-int, .bt-foe .bt-pt'); r.sub = !!m.querySelector('.bt-box.foe .bt-sub') && (!VWEAK[B.k] || !!m.querySelector('.bt-sub .ctg'));
  r.lines = (m.querySelector('.bt-dlg')?.innerHTML.match(/<br>/g) || []).length <= 1; const wt = vWeakTy(B); r.glow = !wt || [...m.querySelectorAll('.bt-c')].every((b, i) => b.classList.contains('vw') === ((wkHand(B)[i].armor ? 'break' : wkHand(B)[i].ty) === wt));
  r.all6 = CODEX_ORDER.every(st => VWEAK[villain(st).k]); m.remove(); R.armorFrom = af; window._mVer++; return r; });
  ok('b396: calmer fight — two boxes gone, pattern + weakness under the name, weak cards glow', Object.values(cf).every(Boolean), JSON.stringify(cf)); }
// b395: card types (new-rule weeks) — ATTACK deals damage, BREAK cracks armor, FOCUS makes the next Attack hit +50%, REST guards tonight and tomorrow; a gem shows the type, a coloured plate shows the class; old weeks keep their cards
{ const ct = await page.evaluate(async () => { const r = {}, R = R_(), af = R.armorFrom; R.armorFrom = THIS_WEEK; window._mVer = (window._mVer || 0) + 1;
  const T = c => cardType(c); r.map = T({kind: 'main', l: 'x'}) === 'attack' && T({kind: 'gym', l: 'Gym'}) === 'focus' && T({kind: 'daily', l: 'Stretch 10 min'}) === 'rest' && T({armor: 1}) === 'break' && T({kind: 'counter'}) === 'attack';
  const B = wkBoss(), H = wkHand(B); r.typed = H.every(c => c.armor || c.ty); r.zero = H.filter(c => c.ty === 'focus' || c.ty === 'rest').every(c => c.dmg === 0);
  const el = document.createElement('div'); el.innerHTML = H.slice(0, 6).map((c, i) => btCard(c, i, 1, B)).join(''); r.gem = [...el.querySelectorAll('.btc')].every(b => b.querySelector('.ctg svg')) && [...el.querySelectorAll('.btc')].filter(b => !b.classList.contains('cs-x')).every(b => /cs-(str|dex|int|cha|wis|luck)/.test(b.className));
  const f = H.find(c => c.ty === 'focus'), a = H.find(c => c.ty === 'attack'); if (f && a) { const P = (R.played ||= {}), hp0 = B.hp; P[f.key] = {on: TODAY, x: 1, t: 1}; P[a.key] = {on: TODAY, x: 1, t: 2}; window._mVer++; const B2 = wkBoss(); r.focus = Math.round(hp0 - B2.hp) === Math.round(a.dmg * (1 + .5 * focusStep(VWEAK[B.k], TODAY)) * (VWEAK[B.k] === 'attack' ? 1.25 : 1) * (B.terrain === 'blaze' ? 1.15 : 1) * (a.st && sFocusOf(TODAY) === a.st ? 1.1 : 1) * (B.armor && !B.armorLeft ? RULES.brokenX : 1)) || B2.dead; delete P[f.key]; delete P[a.key]; } else r.focus = true;
  R.armorFrom = af; window._mVer++; const O = wkHand(wkBoss()); r.old = THIS_WEEK >= af || O.every(c => !c.ty); commit({skipXp: true}); return r; });
  ok('b395: card types — attack/break/focus/rest, focus +50% next attack, gems + class plates, old weeks untouched', Object.values(ct).every(Boolean), JSON.stringify(ct)); }
// b394: losing the week gives an insight card — on the Sunday review's Know-your-enemy step when the villain is still up, built from your log; locking the review puts it in next Monday's deck once (×2 vs that villain)
{ const ic = await page.evaluate(async () => { const r = {}, w = ms => new Promise(z => setTimeout(z, ms)), B = wkBoss(THIS_WEEK); if (B.none || B.dead) return {skip: true};
  const I = vInsight(B, THIS_WEEK); r.head = !!I.head && I.L.length >= 1; openReview(THIS_WEEK); await w(300); cerI = CER_STEPS.findIndex(x => x[1] === 'enemy'); cerRender(); await w(200);
  const c = document.querySelector('#cer .cin-c'); r.card = !!c && c.textContent.includes(I.head) && c.getBoundingClientRect().right <= innerWidth; r.once = (document.querySelector('#cer .cin')?.textContent.match(/×2/g) || []).length === 1;
  const C0 = (R_().counters || []).length, wk = ensureWeek(THIS_WEEK), P = ensureWeek(weekShift(THIS_WEEK, 1)), keep = JSON.stringify({rv: wk.review, vil: P.vil, t: P.vilTier, weak: P.weak});
  cerLock(); cerLock(); const C = R_().counters || [], mine = C.filter(x => x.ins === THIS_WEEK); r.added = mine.length === 1 && mine[0].d === weekMonday(weekShift(THIS_WEEK, 1)) && mine[0].k === B.k;
  R_().counters = C.filter(x => x.ins !== THIS_WEEK); const k = JSON.parse(keep); wk.review = k.rv; P.vil = k.vil; P.vilTier = k.t; P.weak = k.weak; commit({skipXp: true}); cerClose(); go('today'); return r; });
  ok('b394: insight card when the villain is still up — from your log, into next week’s deck once', Object.values(ic).every(Boolean), JSON.stringify(ic)); }
// b393: the villain's next move comes from your log — the weekday you usually skip its stat (or, for the Leak, the day your small swipes land); flat history says so plainly; never 'TONIGHT: NEXT'
{ const nm = await page.evaluate(async () => { const r = {}, real = window.vRisk, B0 = wkBoss(), B = {...B0, st: 'STR', live: true, dead: false, none: 0, left: 5, end: addDays(TODAY, 5), plays: [{on: TODAY}]}, wdT = (parseD(TODAY).getDay() + 2) % 7;
  window.vRisk = st => [0,1,2,3,4,5,6].map(wd => ({wd, hit: wd === wdT ? 1 : 7, n: 8})); const I = btIntent(B); r.weekday = !!I && I.nx && I.t === 'NEXT: ' + WDF[wdT].toUpperCase() && I.stop.includes('7 of the last 8');
  window.vRisk = st => [0,1,2,3,4,5,6].map(wd => ({wd, hit: 4, n: 8})); const F = btIntent(B); r.flat = !!F && F.t === 'NEXT: TOMORROW' && F.stop.includes('28 of the last 56'); window.vRisk = real;
  const L = btIntent({...B, st: 'LUCK'}); r.luck = !L || /small swipes|LUCK on/.test(L.stop);
  window.__noIntro = true; window.__wkR = window.wkBoss; window.wkBoss = w => ({...window.__wkR(w), left: 5, end: addDays(TODAY, 5), plays: [{on: TODAY}]}); vsFight(); await new Promise(z => setTimeout(z, 300));
  r.noDouble = !(document.querySelector('.bt-int')?.textContent || '').includes('TONIGHT: NEXT'); window.wkBoss = window.__wkR; document.querySelector('.bt')?.remove(); go('today'); return r; });
  ok('b393: next move from your log — weekday you skip it, flat history, Leak swipes', Object.values(nm).every(Boolean), JSON.stringify(nm)); }
// b392: the field guide entry — pattern, MET/BEATEN/GOT AWAY, what it says, when it shows up from your own log, what beats it; every villain named (silhouette until met)
{ const fg = await page.evaluate(async () => { const r = {}; for (const st of CODEX_ORDER) { codexOpen(st); await new Promise(z => setTimeout(z, 60)); const g = document.querySelector('#g-sheet .cx'); const V = villain(st);
    r[st] = !!g && g.querySelector('.cxg-tag')?.textContent.includes(vPat(V.k).toUpperCase()) && g.querySelectorAll('.cx-st span').length === 4 && !!g.querySelector('.cxg-say p')?.textContent.trim() && g.querySelectorAll('.cxg-sc>div').length >= 1 && g.querySelectorAll('.cxg-w span').length >= 1 && !g.textContent.includes('???') && g.scrollWidth <= innerWidth + 1; gSheetClose(); }
  const R = codexRec('LUCK'); r.rec = R.met >= R.beat + R.away; bossAll(); await new Promise(z => setTimeout(z, 150)); r.grid = document.querySelectorAll('#g-sheet .bs-f .bs-pt').length === 6; gSheetClose(); return r; });
  ok('b392: field guide — pattern, record, it says, shows up when (your log), what beats it, all six named', Object.values(fg).every(Boolean), JSON.stringify(fg)); }
// b391: every villain names its pattern (STR = skipping training …) — on the fight screen (tag under the villain, its line in the dialog) and on the Sunday villain pick; not on the Week page
{ const vp = await page.evaluate(async () => { const r = {}; r.all = CODEX_ORDER.every(st => vPat(villain(st).k) && vSay(villain(st).k)); r.str = vPat(villain('STR').k) === 'Skipping training';
  go('week'); await new Promise(z => setTimeout(z, 100)); r.notWeek = !document.querySelector('#view .bt-pt, #view .cer-pt');
  const B = wkBoss(); if (!B.none) { window.__noIntro = true; vsFight(); await new Promise(z => setTimeout(z, 400)); const t = document.querySelector('.bt-box.foe .bt-sub'); r.k = B.k; r.tag = !!t && t.textContent.includes(vPat(B.k)); const bx = t ? t.getBoundingClientRect() : {right:1e9}; r.inside = bx.right <= innerWidth && bx.left >= 0; document.querySelector('.bt')?.remove(); } else r.tag = r.inside = true;
  openReview(THIS_WEEK); cerI = CER_STEPS.findIndex(x => x[1] === 'villain'); cerRender(); await new Promise(z => setTimeout(z, 200)); r.cer = document.querySelectorAll('#cer .cer-vc .cer-pt').length === document.querySelectorAll('#cer .cer-vc').length && document.querySelectorAll('#cer .cer-vc').length > 0; document.getElementById('cer')?.remove(); go('today'); return r; });
  ok('b391: villain patterns — fight (under its name, b396) + line, Sunday pick, not on Week', Object.entries(vp).every(([k,v]) => k === 'k' || v), JSON.stringify(vp)); }
// b390: LEVEL opens the full-screen level road — hero with XP, next unlock card, the road with you-are-here, unbuilt ones COMING; nothing you use is locked
{ const lr = await page.evaluate(async () => { const r = {}; go('today'); await new Promise(z => setTimeout(z, 100)); document.querySelector('.pills.hud4 .lv').click(); await new Promise(z => setTimeout(z, 200));
  const m = document.getElementById('lvr'), lv = levelFor(computeXP()); r.open = !!m && getComputedStyle(m).position === 'fixed'; r.me = !!m.querySelector('.lr-row.me'); r.next = !!m.querySelector('.lvr-next .lvr-cf img, .lvr-next .lvr-cf');
  r.have = m.querySelectorAll('.lr-row.have').length === [...new Set(LV_ROAD.filter(x => x[0] <= lv).map(x => x[0]))].length; r.coming = m.querySelectorAll('.lr-it.soon').length === LV_ROAD.filter(x => !x[2]).length;
  m.querySelector('.lvr-x').click(); r.closed = !document.getElementById('lvr'); return r; });
  ok('b390: level road — full screen, next unlock card, you are here, unlocked/locked/coming', Object.values(lr).every(Boolean), JSON.stringify(lr)); }
// b389: Easier to use — five switches on this phone (bigger text, high contrast, colour-blind shapes, reduce motion, quiet)
{ const ax = await page.evaluate(async () => { const r = {}; view = 'evolve'; stMode = 'settings'; setTab = 'app'; render(); await new Promise(z => setTimeout(z, 100));
  r.card = document.querySelectorAll('#view .a11y-r').length === 5; a11ySet('cb'); r.cb = document.documentElement.classList.contains('a11y-cb'); a11ySet('cb'); r.cbOff = !document.documentElement.classList.contains('a11y-cb');
  a11ySet('quiet'); r.quietSfx = !SFX.on(); r.quietNudge = !(window.tegaReminders() || []).some(x => x.id >= 5700); a11ySet('quiet'); r.sfxBack = SFX.on() || localStorage.getItem('tega-sfx') === '0';
  a11ySet('rm'); r.rm = document.documentElement.classList.contains('a11y-rm'); a11ySet('rm'); go('today'); return r; });
  ok('b389: Easier to use — 5 switches; colour-blind shapes, quiet mutes sounds + game nudges, reduce motion', Object.values(ax).every(Boolean), JSON.stringify(ax)); }
// b387: every page is a place — its building sits in the existing header (no second name)
{ const bl = await page.evaluate(async () => { const r = {}, w = ms => new Promise(z => setTimeout(z, ms));
  for (const v of ['week', 'quarter', 'year', 'vision']) { go(v); await w(120); const h = document.querySelector('#view .pb-hd'); r[v] = !!h.querySelector('img.pb-bld') && h.querySelectorAll('h2').length === 1; }
  view = 'evolve'; stMode = 'settings'; setTab = 'app'; render(); await w(80); r.vault = !!document.querySelector('#view .st-hd img.pb-bld'); go('today'); await w(60); return r; });
  ok('b387: building art in the Week/Season/Year/5-Year/Settings headers, still one title each', Object.values(bl).every(Boolean), JSON.stringify(bl)); }
// b386: a weekly quest tagged to a key result counts +1 there when you finish it (and takes it back if you untick); the Week card shows the KR strip; the editor sets it
{ const kq = await page.evaluate(async () => { const r = {}, w = THIS_WEEK, keep = JSON.stringify(S.weeks[w] || null), keepQ = JSON.stringify(S.quarters[THIS_Q] || null);
  (S.quarters[THIS_Q] ||= { objectives: [], review: {} }).objectives.push({ id: 'tobj', track: 'grillz', title: 'Test objective', krs: [{ id: 'tkr', text: 'Prototype fittings', target: 5, current: 0 }] }); ensureWeek(w).extra.push({ id: 'tq1', track: 'grillz', text: 'Two bench sessions' });
  const i = qItem(w, 'tq1'), k = S.quarters[THIS_Q].objectives.at(-1).krs[0], c0 = 0, kr0 = '';
  ensureWeek(w); S.weeks[w].inits[i.id] = false; qkSet(w, i.id, k.id); gSheetClose(); r.set = i.kr === k.id;
  toggleInit(w, i.id); r.plus = (+k.current || 0) === c0 + 1; toggleInit(w, i.id); r.back = (+k.current || 0) === c0;
  curWeek = w; go('week'); await new Promise(z => setTimeout(z, 120)); r.strip = [...document.querySelectorAll('#view .wb-kr')].some(b => b.textContent.includes(k.text.replace(/\s*\([^)]*\)\s*$/, '').slice(0, 10)));
  if (keep === 'null') delete S.weeks[w]; else S.weeks[w] = JSON.parse(keep); if (keepQ === 'null') delete S.quarters[THIS_Q]; else S.quarters[THIS_Q] = JSON.parse(keepQ); commit({ skipXp: true }); render(); return r; });
  ok('b386: quest tagged to a key result → +1 on finish, −1 on untick, KR strip under the card', kq.skipped || Object.values(kq).every(Boolean), JSON.stringify(kq)); }
// b385: BROKEN — with all plates gone a Top 3 card hits ×2; dailies charge (chargeX rises with what you log today); past weeks keep the old rules
{ const bk = await page.evaluate(async () => { const keepAF = R_().armorFrom; R_().armorFrom = THIS_WEEK; _mVer++; const r = {}, w = THIS_WEEK, keepW = JSON.stringify(S.weeks[w] || null), keepP = JSON.stringify(R_().played || {}), day = ensureDay(TODAY), keepD = JSON.stringify(day);
  const B0 = wkBoss(w); if (B0.none || !B0.live) return { skipped: true };
  ensureWeek(w); S.weeks[w].inits = {}; for (const i of weekInits(w).slice(0, RULES.armorMax)) S.weeks[w].inits[i.id] = true; day.top3[0].text = 'Test main'; day.top3[0].done = true; commit({ skipXp: true });
  let B = wkBoss(w); for (const c of wkHand(B).filter(c => c.armor)) R_().played[c.key] = { on: TODAY, x: 1 }; commit({ skipXp: true }); B = wkBoss(w);
  r.broken = B.broken && B.armorLeft === 0; const c = wkHand(B).find(c => c.kind === 'main'); if (c) { const h0 = B.hp; R_().played[c.key] = { on: TODAY, x: 1 }; commit({ skipXp: true }); const B2 = wkBoss(w); r.double = B2.dead || (h0 - B2.hp) === Math.round(c.dmg * RULES.brokenX * (VWEAK[B.k] === 'attack' ? 1.25 : 1)); } else r.double = false;
  const x0 = chargeX(); for (const h of S.habits || []) day.habits[h.id] = true; _mVer++; r.charge = chargeX() > x0 || chargeX() === 1.5;
  { const pw = weekShift(w, -1), pb = wkBoss(pw); r.cutover = !!R_().armorFrom && (pb.none || pb.NEW === (pw >= R_().armorFrom)); if (!r.cutover) r.cut = [pw, R_().armorFrom, pb.NEW, pb.none]; }
  if (keepW === 'null') delete S.weeks[w]; else S.weeks[w] = JSON.parse(keepW); R_().played = JSON.parse(keepP); S.days[TODAY] = JSON.parse(keepD); R_().armorFrom = keepAF; commit({ skipXp: true }); render(); return r; });
  ok('b385: BROKEN doubles Top 3 damage, dailies charge your hits, past weeks keep their old rules', bk.skipped || Object.values(bk).every(Boolean), JSON.stringify(bk)); }
// b382: the same 4-tile top bar on every page (Today included), shields on the streak tile's label, travel as its own line
{ const tb = await page.evaluate(async () => { const r = {}, w = ms => new Promise(z => setTimeout(z, ms)), sig = [];
  for (const v of NAV_ORDER) { go(v); await w(120); const t = [...document.querySelectorAll('.pills.hud4 .p small')].map(x => x.textContent).join(','); sig.push(t); }
  r.same = sig.every(x => x === 'STREAK,LEVEL,GOLD,SEASON'); r.shields = /shields/.test(document.querySelector('.pills.hud4 .st').getAttribute('aria-label'));
  r.square = getComputedStyle(document.querySelector('.topbar .iconbtn')).borderRadius === '0px'; go('today'); await w(100); return r; });
  ok('b382: same 4-tile top bar on every page, square buttons, shields on the streak tile', Object.values(tb).every(Boolean), JSON.stringify(tb)); }
// b381: the Sunday review is a full-screen ceremony — 9 screens in 4 acts render; card of the week mints into the collection; know-your-enemy IF/THEN rides as next week's weakness;
// you choose next week's villain (it becomes that week's villain, tiered HP); locking marks the week done, gives a chest sized by grade, and shows the season shelf
{ const ce = await page.evaluate(async () => { const r = {}, w = ms => new Promise(z => setTimeout(z, ms)), R = THIS_WEEK, P = weekShift(R, 1), keepR = JSON.stringify(S.weeks[R] || null), keepP = JSON.stringify(S.weeks[P] || null), keepRC = JSON.stringify(R_().chests || {});
  openReview(R); await w(80); const m = () => document.getElementById('cer'); r.full = !!m() && getComputedStyle(m()).position === 'fixed' && !document.getElementById('srv');
  const titles = []; for (let i = 0; i < 8; i++) { cerI = i; cerRender(); titles.push((m().querySelector('h1, .cer-bub')?.textContent || '').trim().slice(0, 20)); } r.nine = titles.every(Boolean) && m().querySelectorAll('.cer-acts i').length === 4;
  cerI = 3; cerRender(); srSet('best', 'Finished the prototype'); srSet('mvpTrack', 'grillz'); cerRender(); m().querySelector('.cer-go').click(); await w(30); r.mvp = week(R).review.mvp?.t === 'Finished the prototype' && cerI === 4;
  srSet('blocker', 'travel'); srSet('ifthen', 'IF I travel THEN road session'); cerI = 6; cerRender(); const opts = cerVilOpts(R); const alt = opts[1].k; m().querySelectorAll('.cer-vc')[1].click(); await w(20); m().querySelector('.cer-go').click(); await w(30);
  r.pick = week(P).vil === alt && wkVillainArea(P) === alt && cerI === 7;
  cerLock(); await w(60); r.locked = !!week(R).review.done && cerI === 8 && /SEE YOU/.test(m().querySelector('h1').textContent) && !!R_().chests['rv:' + R] && R_().chests['rv:' + R].min === cerTier(week(R).review.grade);
  r.weak = week(P).weak === 'IF I travel THEN road session';
  r.trophy = trophyCards().got ? trophyCards().got.some(c => /Finished the prototype/.test(c.t)) : true;
  r.shelf = !!m().querySelector('.cer-shelf i.now');
  cerClose(); r.closed = !document.getElementById('cer');
  if (keepR === 'null') delete S.weeks[R]; else S.weeks[R] = JSON.parse(keepR); if (keepP === 'null') delete S.weeks[P]; else S.weeks[P] = JSON.parse(keepP); R_().chests = JSON.parse(keepRC); commit({ skipXp: true }); render(); return r; });
  ok('b381: Sunday review ceremony — 9 screens/4 acts, card of the week, weakness, you pick next villain, lock gives a graded chest + shelf', Object.values(ce).every(Boolean), JSON.stringify(ce)); }
// b380: the Sunday review builds next week — verdict banner, quest list with WHEN cues, season suggestions add to next week; the cue shows on next week's board card
{ const sr = await page.evaluate(async () => { const r = {}, w = ms => new Promise(z => setTimeout(z, ms)), P = weekShift(THIS_WEEK, 1), keep = JSON.stringify(S.weeks[P] || null);
  openReview(THIS_WEEK); await w(100); srStep = 1; renderReview(); r.verdict = !!document.querySelector('#srv .sr-vd');
  const steps = () => [...document.querySelectorAll('#srv .sr-prog i')].length; for (let i = 0; i < steps(); i++) { srStep = i; renderReview(); if (/BUILD NEXT WEEK/i.test(document.querySelector('#srv h2').textContent)) break; }
  r.build = /build next week/i.test(document.querySelector('#srv h2').textContent) && !!document.querySelector('#srv .sr-qs');
  srAddQ(P, 'Test quest from review', 'modeling'); await w(50); const it = (S.weeks[P].extra || []).find(x => x.text === 'Test quest from review'); r.added = !!it;
  srWhen(P, it.id, 'after the gym'); const tpl = weekInits(P).find(i => !(S.weeks[P].extra || []).includes(i)); if (tpl) srWhen(P, tpl.id, 'Mon morning');
  closeReview(); curWeek = P; go('week'); await w(150); r.cue = [...document.querySelectorAll('#view .wb-c')].some(c => /after the gym/.test(c.textContent)) && (!tpl || [...document.querySelectorAll('#view .wb-c')].some(c => /Mon morning/.test(c.textContent)));
  if (keep === 'null') delete S.weeks[P]; else S.weeks[P] = JSON.parse(keep); curWeek = THIS_WEEK; commit({ skipXp: true }); render(); return r; });
  ok('b380: Sunday review builds next week — verdict, quest list with WHEN cues, season suggestions add, cues show on next week\'s cards', Object.values(sr).every(Boolean), JSON.stringify(sr)); }
// b379: 5-Year matches the rest (no boss) — Vision banner with the 2031 line, six worlds (tap → that year), this year's milestones as banners; tapping one claims it and its card flips
{ const vs = await page.evaluate(async () => { const r = {}, w = ms => new Promise(z => setTimeout(z, ms)); const keep = JSON.stringify(S.vision.milestones);
  S.vision.milestones = [{ id: 'tm1', year: THIS_Y, track: 'modeling', text: 'Test milestone', done: false }]; go('vision'); await w(200); const v = () => document.getElementById('view');
  r.hero = !!v().querySelector('.vs-hero textarea.vs-st') && !v().querySelector('.wb-boss');
  r.worlds = v().querySelectorAll('.vs-w .vs-t').length === 6 && !!v().querySelector('.vs-t.now') && [...v().querySelectorAll('.vs-t')].every(b => /plOpen\('v'/.test(b.getAttribute('onclick')));
  try { localStorage.removeItem('tega-cf-ms-tm1'); } catch (e) {}
  v().querySelector('.vs-m').click(); await w(80); r.claim = S.vision.milestones[0].done === true && !!v().querySelector('.vs-m.done .sb-cd.up');
  S.vision.milestones = JSON.parse(keep); commit({ skipXp: true }); render(); return r; });
  ok('b379: 5-Year — Vision banner (no boss), six worlds (tap → year), milestone banners that claim + flip', Object.values(vs).every(Boolean), JSON.stringify(vs)); }
// b378: Year matches Week/Season — Old Year bar → showdown, four season tiles (tap → that season), objective banners with the filling card, next-year plaque
{ const yr = await page.evaluate(async () => { const r = {}, w = ms => new Promise(z => setTimeout(z, ms)); curY = THIS_Y; go('year'); await w(200); const v = () => document.getElementById('view');
  r.boss = /yearFight/.test(v().querySelector('.sb-boss')?.getAttribute('onclick') || '') && /THE OLD YEAR/.test(v().querySelector('.sb-boss').textContent);
  r.seasons = v().querySelectorAll('.yr-pass .yr-s').length === 4 && !!v().querySelector('.yr-s.now') && [...v().querySelectorAll('.yr-s')].every(b => /plOpen\('q'/.test(b.getAttribute('onclick')));
  const Y = S.years[THIS_Y]; r.banners = !Y || v().querySelectorAll('.sb-o').length === Y.objectives.length;
  r.noDup = (v().textContent.match(/showdown/g) || []).length <= 1;
  return r; });
  ok('b378: Year — Old Year bar → showdown, four seasons (tap → season), objective banners, no repeated showdown line', Object.values(yr).every(Boolean), JSON.stringify(yr)); }
// b376: Season = season pass. Tab says SEASON; boss bar → finale; a chest per week, scrolled to this week; objective rows (ring + pace) open the goals; plan + close plaques
{ const sb = await page.evaluate(async () => { const r = {}, w = ms => new Promise(z => setTimeout(z, ms)); curQ = THIS_Q; go('quarter'); await w(200); const v = () => document.getElementById('view');
  r.tab = [...document.querySelectorAll('.gtabs button')].some(b => /season/i.test(b.textContent) ) && ![...document.querySelectorAll('.gtabs button')].some(b => /quarter/i.test(b.textContent));
  r.boss = /seasonFight/.test(v().querySelector('.sb-boss')?.getAttribute('onclick') || '');
  const p = v().querySelector('.sb-pass'), now = p.querySelector('.sb-t.now'); r.scrolled = !now || (now.getBoundingClientRect().left >= p.getBoundingClientRect().left - 1 && now.getBoundingClientRect().right <= p.getBoundingClientRect().right + 1);
  const o = v().querySelector('.sb-o'); r.rows = !o || (!!o.querySelector('.sb-cd .sb-cb') && !!o.querySelector('.sb-sg') && /plOpen\('q'/.test(o.getAttribute('onclick')));
  if (o) { o.click(); await w(200); r.opens = !!document.querySelector('#g-sheet .objc, #g-sheet .pb-sh'); gSheetClose(); await w(100); } else r.opens = true;
  r.plaques = /SEASON CLOSE/.test(v().querySelector('.pb-pls')?.textContent || '');
  { const Q = S.quarters[curQ], o0 = Q?.objectives?.[0]; if (o0) { const keep = JSON.stringify(o0.krs); try { localStorage.removeItem('tega-cf-' + o0.id); } catch (e) {} (o0.krs || []).forEach(k => { k.target = k.target || 1; k.current = k.target; }); render(); await w(60); const c = [...v().querySelectorAll('.sb-o')].find(e => e.querySelector('.sb-cd.up')); r.flips = !!c && !!c.querySelector('.sb-cd.flip .sb-cf img, .sb-cd.flip .sb-cf'); await w(1200); render(); await w(60); const c2 = v().querySelector('.sb-cd.up'); r.staysUp = !!c2 && !c2.classList.contains('flip'); o0.krs = JSON.parse(keep); render(); } else { r.flips = r.staysUp = true; } }   /* b377: the card flips once at 100%, then stays face up */
  return r; });
  ok('b376: Season pass — SEASON tab, boss bar → finale, a chest per week scrolled to now, objective banners with a card that fills and flips once at 100%, Season Close', Object.values(sb).every(Boolean), JSON.stringify(sb)); }
// b375: Week = quest board. Villain bar taps into the fight; each weekly quest is a card (rarity by state), tapping toggles it; past weeks show a day strip; review plaque stays
{ const wb = await page.evaluate(async () => { const r = {}, w = ms => new Promise(z => setTimeout(z, ms)); curWeek = THIS_WEEK; go('week'); await w(150); const v = () => document.getElementById('view');
  const L = weekInits(THIS_WEEK), wk = week(THIS_WEEK), keep = JSON.stringify(wk.inits || {});
  r.cards = v().querySelectorAll('.wb-grid .wb-c').length === L.length && [...v().querySelectorAll('.wb-c')].every(c => /r-[REL]/.test(c.className) && !!c.querySelector('.tc-a img'));
  const man = L.find(i => !i.src); if (man) { wk.inits[man.id] = false; render(); const idx = L.indexOf(man); v().querySelectorAll('.wb-c')[idx].click(); await w(80); r.toggle = !!week(THIS_WEEK).inits[man.id] && v().querySelectorAll('.wb-c')[idx].classList.contains('r-L'); } else r.toggle = true;
  r.boss = /vsFight/.test(v().querySelector('.wb-boss')?.getAttribute('onclick') || '');
  r.inside = [...v().querySelectorAll('.wb-c')].every(e => [...e.querySelectorAll('.tc-n,.tc-a,.tc-x,.wb-pp')].every(k => { const a = e.getBoundingClientRect(), b = k.getBoundingClientRect(); return b.left >= a.left - 1 && b.right <= a.right + 1 && b.top >= a.top - 1 && b.bottom <= a.bottom + 1; }));
  r.review = /SUNDAY REVIEW/.test(v().querySelector('.pb-pls')?.textContent || '');
  curWeek = weekShift(THIS_WEEK, -1); render(); await w(80); r.past = v().querySelectorAll('.wb-days button').length === 7 && !v().querySelector('.wb-boss[onclick]');
  curWeek = THIS_WEEK; week(THIS_WEEK).inits = JSON.parse(keep); commit({ skipXp: true }); render(); return r; });
  ok('b375: Week quest board — villain bar → fight, a card per weekly quest that toggles and turns gold, past weeks get a day strip, review stays', Object.values(wb).every(Boolean), JSON.stringify(wb)); }
// b370: Today = villain banner (tap → intro → fight) · line · you · YOUR HAND of 3 real cards · energy. Empty card → editor; editor saves text, area, quest, when; rarity C → R → E → L
{ const tc = await page.evaluate(async () => { const r = {}, w = ms => new Promise(z => setTimeout(z, ms)), d = ensureDay(TODAY), keep = JSON.stringify(d.top3); curDay = TODAY; go('today'); await w(150);
  d.top3 = d.top3.map(x => ({ ...x, text: '', done: false, track: '', q: '', when: '' })); commit({ skipXp: true }); render();
  const c = () => [...document.querySelectorAll('#view .td-hand .tc')]; r.three = c().length === 3 && c().every(e => e.classList.contains('r-C') && e.classList.contains('empty'));
  c()[0].click(); await w(200); r.editor = !!document.querySelector('#g-sheet #te-t');
  document.getElementById('te-t').value = '  Send 3 agency emails '; const area = document.querySelector('#g-sheet .te-ch button'); area.click(); const qb = document.querySelectorAll('#g-sheet .te-ch')[1]?.querySelector('button'); qb?.click();
  const we = document.getElementById('te-w'); if (we) we.value = 'after coffee'; t3Save(0); await w(100);
  const t = ensureDay(TODAY).top3[0]; r.saved = t.text === 'Send 3 agency emails' && !!t.track && t.when === 'after coffee' && (!qb || !!t.q);
  r.rare = c()[0].classList.contains(qb ? 'r-E' : 'r-R') && /after coffee/.test(c()[0].textContent);
  const art = c()[0].querySelector('.tc-a'); r.artSized = !!art && art.getBoundingClientRect().width > 30;
  d.top3[1].text = 'b'; d.top3[2].text = 'c'; d.top3.forEach(x => x.done = true); commit({ skipXp: true }); render(); r.legend = c().every(e => e.classList.contains('r-L'));
  r.inside = c().every(e => [...e.querySelectorAll('.tc-g,.tc-n,.tc-a,.tc-x,.tc-p')].every(k => { const a = e.getBoundingClientRect(), b = k.getBoundingClientRect(); return b.left >= a.left - 1 && b.right <= a.right + 1 && b.top >= a.top - 1 && b.bottom <= a.bottom + 1; }));
  d.top3 = JSON.parse(keep); commit({ skipXp: true }); gSheetClose(); render(); return r; });
  ok('b370: Today hand — 3 real cards, empty → editor, editor saves text/area/quest/when, rarity climbs, everything inside the frame', Object.values(tc).every(Boolean), JSON.stringify(tc)); }
// b369: Your data — shows where your data is (cloud / offline / this phone only), Undo today only when a copy from before today exists, Pick a day opens the copies
{ const dc = await page.evaluate(async () => { const w = ms => new Promise(z => setTimeout(z, ms)); const html = dataCard(); const r = { card: /Your data/.test(html), undoOff: /dc-undo" disabled/.test(html) || /cloudRestore/.test(html), three: (html.match(/<button/g) || []).length === 3 };
    dataPickOpen(); await w(150); r.pick = !!document.querySelector('#g-sheet') && /Pick a day/.test(document.querySelector('#g-sheet').innerText); gSheetClose(); return r; });
  ok('b369: Your data card (status, copies, Undo today, Pick a day, Export all)', Object.values(dc).every(Boolean), JSON.stringify(dc)); }
// b368: glitch reports — errors are logged, taps are kept, the report card opens (no-argument opener) and a send with no connection waits in the queue
{ const rp = await page.evaluate(async () => { const w = ms => new Promise(z => setTimeout(z, ms)); const n0 = ERR_LOG.length; errPush('error', 'Test glitch', 'at nowhere'); document.body.click();
    window.tegaSnapshot = async () => null; await reportOpen(); await w(200); const card = document.querySelector('#g-sheet .rp'), btns = card ? [...card.querySelectorAll('.rp-btns button')].map(b => b.innerText.trim()) : [];
    const go = card && getComputedStyle(card.querySelector('.rp-go')); const r = { logged: ERR_LOG.length === n0 + 1, taps: TAP_LOG.length > 0, card: !!card, buttons: btns.join('|') === 'CANCEL|SEND', gold: !!go && go.backgroundColor === 'rgb(255, 211, 107)' };
    localStorage.removeItem('tega-rp-q'); await reportSend(); await w(100); const q = JSON.parse(localStorage.getItem('tega-rp-q') || '[]'); r.sent = !document.querySelector('#g-sheet .rp') && (q.length === 1 || (typeof dbHandle !== 'undefined' && !!dbHandle)); localStorage.removeItem('tega-rp-q'); ERR_LOG.length = n0; return r; });
  ok('b368: errors are logged, taps kept, Report a glitch opens with CANCEL / SEND and sends (or queues offline)', Object.values(rp).every(Boolean), JSON.stringify(rp)); }
// b367: design tokens + layers — new rules (unlayered) beat old ones with plain selectors; a rule in @layer override beats an old !important
{ const lay = await page.evaluate(() => { const cs = getComputedStyle(document.documentElement), tok = ['ink','panel','card','line','text','gold','good','hurt'].every(k => cs.getPropertyValue('--c-' + k).trim().startsWith('#')) && ['title','label','msg','num','body'].every(k => cs.getPropertyValue('--f-' + k).trim());
    const st = document.createElement('style'); st.textContent = '#zz9 .tdc-x{color:rgb(1,2,3)} @layer legacy{ html body:not(#a):not(#b) #zz9 .tdc-x{color:rgb(9,9,9)} html body #zz9 .tdc-y{color:rgb(9,9,9)!important} } @layer override{ #zz9 .tdc-y{color:rgb(4,5,6)!important} }'; document.head.appendChild(st);
    const d = document.createElement('div'); d.id = 'zz9'; d.innerHTML = '<i class="tdc-x"></i><i class="tdc-y"></i>'; document.body.appendChild(d);
    const r = { tok, plainWins: getComputedStyle(d.firstChild).color === 'rgb(1, 2, 3)', overrideWins: getComputedStyle(d.lastChild).color === 'rgb(4, 5, 6)' }; d.remove(); st.remove(); return r; });
  ok('b367: tokens defined; a plain new rule beats an old high-specificity one; @layer override beats an old !important', Object.values(lay).every(Boolean), JSON.stringify(lay)); }
// b366: sprite sheets are their own files (web/art). They load before the app; a copy without them still boots (empty art), and a build without your private walker gets a townsperson.
{ const art = await page.evaluate(() => ({ frames: !!(PXW.frame_E && PXW.frame_E.src), boss: !!(PXW.fog_idle || PXW.fog_still), logo: !!(DLOGO && Object.keys(DLOGO).length), pxl: !!PXL.idle, walker: !!(PXW.me_walk && PXW.me_walk.src), emoji: Object.keys(window.PXE || {}).length > 10, town: Object.keys(window.PXT || {}).length > 5 }));
  ok('b366: art files load (frames, bosses, logo, avatar sprite, walker, pixel emoji, town)', Object.values(art).every(Boolean), JSON.stringify(art));
  const bare = await browser.newPage({ viewport: { width: 390, height: 844 } }), be = []; bare.on('pageerror', e => be.push(String(e).slice(0, 120)));
  await bare.route('https://tega.test/**', async r => { const p = r.request().url().split('tega.test/')[1].split('?')[0] || 'app.html'; if (p.startsWith('art/')) return r.fulfill({ status: 404, body: '' }); const f = p === 'app.html' ? APP : path.join(WEB, p); if (fs.existsSync(f)) await r.fulfill({ body: fs.readFileSync(f), contentType: p.endsWith('.html') ? 'text/html; charset=utf-8' : undefined }); else await r.fulfill({ status: 404, body: '' }); });
  await bare.route(/^https:\/\/(?!tega\.test)/, r => r.abort());
  await bare.goto('https://tega.test/app.html'); await bare.waitForTimeout(2500);
  const shown = await bare.evaluate(() => (document.getElementById('view')?.children.length || 0) > 0);
  ok('b366: without the art files the app still boots (no crash)', shown && !be.length, be.join(' | '));
  await bare.close(); }
await browser.close();
console.log(fails ? `\n${fails} check(s) failed` : '\nall checks passed');
process.exit(fails ? 1 : 0);
