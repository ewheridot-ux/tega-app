// Synthetic, real-sized state for perf tests. Made-up data only — sized above the phone's real counts
// (ci/health.md: ~21+ days, ~850 txns, 30 checks, gym + yoga logs). Run inside the page after boot.
window.tegaFixture = function (n = { days: 60, txns: 1400, gym: 24, yoga: 20, wins: 30 }) {
  const D = ['WHOLE FOODS', 'UBER EATS', 'MTA*NYCT', 'SWEETGREEN', 'AMAZON MKTP', 'SPOTIFY', 'CVS', 'TRADER JOES', 'LYFT RIDE', 'BLUE BOTTLE', 'EQUINOX', 'APPLE.COM/BILL'];
  // b442: the app now starts empty, so the fixture brings its own made-up established player: every area has a goal and a daily
  delete S.fresh; S.hadSeed = 1;
  S.habits = [['gym', 'Gym', '💪'], ['content', 'Post', '📱'], ['datum', 'Datum', '◆'], ['journal', 'Journal', '✍️'], ['guitar', 'Art / guitar', '🎸']].map(([id, name, icon]) => ({ id, name, icon }));
  const Q0 = (S.quarters[THIS_Q] ||= { objectives: [], review: {} }); if (!Q0.objectives.length) Q0.objectives = TRACKS.map(t => ({ id: uid(), track: t.key, title: 'Goal', krs: [{ id: uid(), text: 'Key result', target: 10, current: 0, unit: '' }] }));
  const list = [];
  for (let i = 0; i < n.txns; i++) list.push({ d: addDays(TODAY, -(i % 120)), desc: D[i % D.length] + ' #' + i, amt: -(5 + (i * 37 % 140)), acct: i % 3 ? 'BofA' : 'Discover' });
  try { importTxns(list, S, true); } catch (e) { }
  for (let i = 0; i < n.days; i++) {
    const d = ensureDay(addDays(TODAY, -i));
    d.checkin = d.checkin || { feel: 1 + i % 3 };
    d.top3 = d.top3 && d.top3.length ? d.top3 : [0, 1, 2].map(j => ({ text: 'task ' + i + '.' + j, track: '', done: (i + j) % 2 === 0 }));
    d.habits = Object.assign({ gym: i % 2 === 0, content: i % 3 === 0, datum: i % 4 === 0 }, d.habits || {});
  }
  const g = G_(), ks = Object.keys(GX).slice(0, 6); g.setup.done = true; /* the real phone is past the setup questions — test the gym pages people actually see */
  for (let i = 0; i < n.gym; i++) g.sessions.push({ id: 'fx' + i, d: addDays(TODAY, -i * 2), t0: Date.now() - i * 2 * 864e5, t1: Date.now() - i * 2 * 864e5 + 3e6, name: 'Fixture', mode: 'push',
    ex: ks.map(x => ({ x, sets: [1, 2, 3].map(r => ({ w: 40 + r * 5, r: 8, t: 'n', ok: true })) })), prs: [] });
  try { S.yoga = S.yoga || {}; S.yoga.log = S.yoga.log || []; for (let i = 0; i < n.yoga; i++) S.yoga.log.push({ d: addDays(TODAY, -i * 3), id: 'quick', min: 12 }); } catch (e) { }
  try { S.wins = S.wins || []; for (let i = 0; i < n.wins; i++) S.wins.push({ d: addDays(TODAY, -i), text: 'win ' + i }); } catch (e) { }
  try { const C = C_(); C.msgs = C.msgs || []; for (let i = 0; i < 30; i++) C.msgs.push({ r: i % 2 ? 'a' : 'u', t: 'Chat line ' + i + ' — long enough to wrap onto a second line on a phone screen.' }); } catch (e) { }
  try { const P = TP_(); P.msgs = P.msgs || []; for (let i = 0; i < 30; i++) P.msgs.push({ r: i % 2 ? 'a' : 'u', t: 'Plan line ' + i + ' — long enough to wrap onto a second line on a phone screen.' }); } catch (e) { }
  commit({ skipXp: true });
  return { days: Object.keys(S.days).length, txns: S.money.budget.txns.length, gym: g.sessions.length };
};
