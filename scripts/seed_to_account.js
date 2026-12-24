// b439 (App Store): turns the sealed private block (+ the card and bill lists still in the Money code) into JSON for your account's okr/seed.
// Run only in CI, by seed-to-account.yml. Prints counts, never values: the repository and its logs are public.
const vm = require('vm'), fs = require('fs');
// never let Node print a stack or a source line: they could show private text in the public log
const fail = e => { const m = String(e && e.message || ''); console.log('failed: ' + (e && e.name || 'Error') + (/^[A-Za-z_$][\w$]* is not defined$/.test(m) || /^no |^unclosed |refusing/.test(m) || / — refusing$/.test(m) ? ': ' + m : '')); process.exit(1); };
process.on('uncaughtException', fail);
try {
const [blkFile, outFile, meFile, me2File] = process.argv.slice(2);
const blk = fs.readFileSync(blkFile, 'utf8'), money = fs.readFileSync('web/src/js/100-money.js', 'utf8');
function grab(name) { const i = money.indexOf('const ' + name + ' = ['); if (money.indexOf('const ' + name + ' = [];') === i) return ''; if (i < 0) throw new Error('no ' + name); let d = 0; for (let k = money.indexOf('[', i); k < money.length; k++) { const c = money[k]; if (c === '[') d++; else if (c === ']' && !--d) return money.slice(i, k + 1) + ';'; } throw new Error('unclosed ' + name); }
const KEYS = ['ME', 'SEED_ACCTS', 'DEADLINES_SEED', 'OKR_SUGGEST', 'YEAR_SUGGEST', 'MALIAS', 'MODEL_SEED', 'MODEL_PAY', 'MODEL_AGENTS', 'MODEL_FIX', 'MODEL_STMT_ADD', 'TRAVEL_ADD', 'HIST_SEED', 'FID_SEED', 'SOCIAL_SEED', 'BILLS', 'SEED_BOFA', 'SEED_DISC', 'ONE_STMT', 'CARDS', 'BILL_ALERTS'];
const okr = fs.readFileSync('web/src/js/130-content-okr-ig.js', 'utf8'), kLine = (okr.match(/^function K_\(.*$/m) || [''])[0].split('   //')[0];   // public helpers the private block calls
const code = kLine + '\n' + blk.replace('/*SEED:BEGIN*/', '').replace('/*SEED:END*/', '') + '\n' + grab('BILL_ALERTS') + '\n' + grab('CARDS') + '\n;({' + KEYS.map(k => `${k}: typeof ${k} !== 'undefined' ? ${k} : undefined`).join(',') + ", SEED_STUB: typeof SEED_STUB !== 'undefined' ? SEED_STUB : 1})";
const ctx = { THIS_Y: '2026', THIS_Q: '2026-Q4', BLOBURL: '', window: {}, console: { log() {} } };
const vals = vm.runInNewContext(code, ctx, { timeout: 5000 });
const isRe = v => Object.prototype.toString.call(v) === '[object RegExp]';
if (vals.SEED_STUB) throw new Error('this is the stub, not your data — refusing');
const data = {}; let n = 0;
for (const k of KEYS) { if (vals[k] === undefined || typeof vals[k] === 'function' || (Array.isArray(vals[k]) && !vals[k].length && (k === 'CARDS' || k === 'BILL_ALERTS'))) continue; data[k] = JSON.parse(JSON.stringify(vals[k], (key, v) => isRe(v) ? { $re: [v.source, v.flags] } : typeof v === 'function' ? undefined : v)); n++; }
if (meFile && fs.existsSync(meFile)) {   // b441: your walking sprites, from ci/me.bin
  const me = vm.runInNewContext(fs.readFileSync(meFile, 'utf8').replace('/*ME:BEGIN*/', '').replace('/*ME:END*/', '') + ';window.PXW_ME', { window: {} }, { timeout: 5000 });
  const keep = {}; for (const [k, v] of Object.entries(me || {})) if (/^me_\w+$/.test(k) && v && typeof v.src === 'string' && v.src.startsWith('data:image/')) keep[k] = JSON.parse(JSON.stringify(v));
  if (me2File && fs.existsSync(me2File)) { const m2 = vm.runInNewContext(fs.readFileSync(me2File, 'utf8').replace('/*ME:BEGIN*/', '').replace('/*ME:END*/', '') + ';window.PXW_ME', { window: {} }, { timeout: 5000 }); for (const [k, v] of Object.entries(m2 || {})) if (/^me_\w+$/.test(k) && v && typeof v.src === 'string' && v.src.startsWith('data:image/')) keep[k] = JSON.parse(JSON.stringify(v)); }   // b454: your attack and standing frames, from ci/me2.bin
  if (!Object.keys(keep).length) throw new Error('no sprites in me block — refusing'); data.PXW_ME = keep; n++;
}
fs.writeFileSync(outFile, JSON.stringify({ v: 1, at: new Date().toISOString(), data }));
console.log(`seed JSON: ${n} parts, ${Math.round(fs.statSync(outFile).size / 1024)} KB`);
} catch (e) { fail(e); }
