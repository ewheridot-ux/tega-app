#!/usr/bin/env node
// web/app.html is BUILT from web/src/ (b366). The parts are plain slices of the page, in order:
//   node scripts/app-src.mjs pack     src → web/app.html (byte for byte)
//   node scripts/app-src.mjs unpack   web/app.html → src (after a tool edits app.html directly, e.g. seed.py)
//   node scripts/app-src.mjs check    fails if web/app.html and src disagree
// Parts with `out` (the sprite sheets) are written to web/<out> instead of into the page.
// Each part starts at the line its `anchor` begins with, so unpack finds the same seams again.
import fs from 'node:fs'; import path from 'node:path'; import { fileURLToPath } from 'node:url';
const root = path.join(path.dirname(fileURLToPath(import.meta.url)), '..'), SRC = path.join(root, 'web/src'), APP = path.join(root, 'web/app.html');
const M = JSON.parse(fs.readFileSync(path.join(SRC, 'manifest.json'), 'utf8'));
const PAGE = M.parts.filter(p => !p.out), OUT = M.parts.filter(p => p.out);   // b366: parts with `out` are files of their own (web/art/*.js)
const pack = () => PAGE.map(p => fs.readFileSync(path.join(SRC, p.file), 'utf8')).join('');
const outs = () => OUT.map(p => [path.join(root, 'web', p.out), fs.readFileSync(path.join(SRC, p.file), 'utf8')]);
function cut(s) {
  const starts = []; let from = 0;
  for (const p of PAGE) {
    let i = from === 0 && s.startsWith(p.anchor) ? 0 : s.indexOf('\n' + p.anchor, from === 0 ? 0 : from - 1);
    if (i < 0) throw new Error(`seam not found for ${p.file}: ${JSON.stringify(p.anchor.slice(0, 60))}`);
    if (i > 0 || !s.startsWith(p.anchor)) i += 1;
    starts.push(i); from = i + 1;
  }
  return PAGE.map((p, k) => [p.file, s.slice(starts[k], k + 1 < starts.length ? starts[k + 1] : s.length)]);
}
const cmd = process.argv[2];
if (cmd === 'pack') { fs.writeFileSync(APP, pack()); for (const [f, t] of outs()) { fs.mkdirSync(path.dirname(f), { recursive: true }); fs.writeFileSync(f, t); } console.log('packed', PAGE.length, 'parts +', OUT.length, 'art files →', (fs.statSync(APP).size / 1048576).toFixed(2), 'MB'); }
else if (cmd === 'unpack') { const s = fs.readFileSync(APP, 'utf8'); for (const [f, t] of cut(s)) { fs.mkdirSync(path.dirname(path.join(SRC, f)), { recursive: true }); fs.writeFileSync(path.join(SRC, f), t); } if (pack() !== s) throw new Error('unpack did not round-trip'); console.log('unpacked', PAGE.length, 'parts'); }
else if (cmd === 'check') { const ok = pack() === fs.readFileSync(APP, 'utf8') && outs().every(([f, t]) => fs.existsSync(f) && (fs.readFileSync(f, 'utf8') === t || (/\/me\.js$/.test(f) && /\/\*ME:BEGIN\*\//.test(fs.readFileSync(f, 'utf8'))))); console.log(ok ? 'app.html matches web/src' : 'app.html and web/src differ — run pack (edited src) or unpack (edited app.html)'); process.exit(ok ? 0 : 1); }
else { console.log('usage: app-src.mjs pack|unpack|check'); process.exit(2); }
