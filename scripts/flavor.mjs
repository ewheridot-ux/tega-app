#!/usr/bin/env node
// b443: one codebase, two apps. web/app.html is the personal build; this makes the PUBLIC (App Store) page from it.
//   node scripts/flavor.mjs [--out DIR]     web/ → DIR (default dist/public): app.html + art/ + ex/, never rescue/
// The personal parts are REMOVED, not hidden (Apple 2.3.1): PUBLIC becomes the constant true, dead branches are folded away, then every
// top-level function or table that nothing left can reach is deleted, comments included. Reach is by word, so a name inside an
// onclick="…" string counts as a use. Then the gate: the build stops if any personal word is left anywhere in the page.
import fs from 'node:fs'; import path from 'node:path'; import { createRequire } from 'node:module';
const root = path.resolve(path.dirname(new URL(import.meta.url).pathname), '..');
const req = p => { for (const b of [root + '/', process.env.NODE_TOOLS || '/opt/npm-tools/node_modules/']) try { return createRequire(b)(p); } catch {} throw new Error(p + ' is missing — npm install'); };
const esbuild = req('esbuild'), acorn = req('acorn');
const oi = process.argv.indexOf('--out'), OUT = path.resolve(oi > 0 ? process.argv[oi + 1] : path.join(root, 'dist/public'));
const denyRe = s => s.startsWith('cs:') ? new RegExp(s.slice(3), 'g') : new RegExp(s, 'gi');   // cs: = exact capitals
export const DENY = JSON.parse(fs.readFileSync(path.join(root, 'config/public-deny.json'), 'utf8'));

// storage keys (a track called 'grillz', an area called 'MODEL') are how saves are stored: never shown, and renaming them would break every save
const KEYS = /(["'`])(?:grillz|modeling|datum|DATUM|castings?|castp|selftape)\1|\b(?:grillz|modeling|datum|DATUM|castings?|selftape)\s*:|\.(?:grillz|modeling|datum|castings?|selftape)\b|--(?:grillz|modeling)\b/g;
let bad = 0; const scan = (name, s) => { s = s.replace(/data:[a-z]+\/[\w+.-]+;base64,[A-Za-z0-9+/=]+/g, '').replace(KEYS, ''); for (const [why, src] of Object.entries(DENY)) { const re = denyRe(src); let m, k = 0; while ((m = re.exec(s))) { bad++; if (k++ < (process.argv.includes('--all') ? 99 : 4)) console.log(`✗ ${name}: ${why}: …${s.slice(Math.max(0, m.index - 60), m.index + 70).replace(/\s+/g, ' ')}…`); } } };

const si = process.argv.indexOf('--scan'); if (si > 0) { const D = path.resolve(process.argv[si + 1]); (function walk(d) { for (const f of fs.readdirSync(d, { withFileTypes: true })) { const p = path.join(d, f.name); if (f.isDirectory()) walk(p); else if (/\.(html|js|json|txt|css)$/.test(f.name)) scan(path.relative(D, p), fs.readFileSync(p, 'utf8')); } if (/rescue|migration/.test(path.basename(d))) { bad++; console.log('✗ personal backup folder in the build: ' + d); } })(D); console.log(bad ? `${bad} personal mention(s) in ${D} — refused` : '✓ nothing personal in the finished app folder'); process.exit(bad ? 1 : 0); }

let html = fs.readFileSync(path.join(root, 'web/app.html'), 'utf8');
html = html.replace(/<style[^>]*>[\s\S]*?<\/style>/g, m => m.replace(/\/\*[\s\S]*?\*\//g, '')).replace(/<!--[\s\S]*?-->/g, '');   // notes in the styles and the page go too
const a = html.indexOf('<script>\n/*SEED:BEGIN*/') + 9, z = html.indexOf('</script>', a); if (a < 9 || z < 0) throw new Error('app script not found');
let js = html.slice(a, z); const FLAG = 'const PUBLIC=false;'; if (js.split(FLAG).length !== 2) throw new Error('PUBLIC flag not found once');
js = js.replace(FLAG, '');
// web/src/public: rows dropped, text reworded, then whole functions and tables replaced by name
const { APP, brand } = await import(new URL('./public-app.mjs', import.meta.url));   // b444: its own name
const { rows, text } = await import(new URL('../web/src/public/public.mjs', import.meta.url)); const stale = [];
const edit = (s, cuts) => cuts.sort((x, y) => y[0] - x[0]).reduce((o, [b, e, t]) => o.slice(0, b) + t + o.slice(e), s);
{ const t = acorn.parse(js, { ecmaVersion: 'latest' }), cuts = [], seen = new Set(); for (const n of t.body) if (n.type === 'VariableDeclaration') for (const d of n.declarations) { const re = rows[d.id.name]; if (!re || d.init?.type !== 'ArrayExpression') continue; const E = d.init.elements, keep = E.map(x => js.slice(x.start, x.end)).filter(x => !re.test(x)); if (keep.length < E.length) seen.add(d.id.name); cuts.push([d.init.start, d.init.end, '[' + keep.join(',\n') + ']']); } for (const k in rows) if (!seen.has(k)) stale.push('rows ' + k); js = edit(js, cuts); }
for (const [re, to, only] of text) { let hit = false;   // third value: only inside these functions
  if (!only) { const b = js; js = js.replace(re, to); hit = js !== b; }
  else { const T = acorn.parse(js, { ecmaVersion: 'latest' }), cuts = []; for (const n of T.body) if (n.type === 'FunctionDeclaration' && only.includes(n.id.name)) { const b = js.slice(n.start, n.end), c = b.replace(re, to); if (c !== b) { hit = true; cuts.push([n.start, n.end, c]); } } js = edit(js, cuts); }
  if (!hit) stale.push('text ' + String(re).slice(0, 90)); }
{ const ov = fs.readFileSync(path.join(root, 'web/src/public/overlay.js'), 'utf8').replace(/\{\{(\w+)\}\}/g, (m, k) => APP[k].replace(/'/g, "\\'")), names = n => n.type === 'FunctionDeclaration' ? [n.id.name] : n.type === 'VariableDeclaration' ? n.declarations.map(d => d.id.name) : [], put = new Map(), O = acorn.parse(ov, { ecmaVersion: 'latest' });
  for (const n of O.body) { if (n.type === 'FunctionDeclaration') put.set(n.id.name, ov.slice(n.start, n.end)); else if (n.type === 'VariableDeclaration') for (const d of n.declarations) put.set(d.id.name, `${n.kind} ${ov.slice(d.start, d.end)};`); else throw new Error('overlay.js holds only functions and tables'); }
  const T = acorn.parse(js, { ecmaVersion: 'latest' }), cuts = [], done = new Set();
  for (const n of T.body) { if (n.type === 'FunctionDeclaration' && put.has(n.id.name)) { cuts.push([n.start, n.end, put.get(n.id.name)]); done.add(n.id.name); } else if (n.type === 'VariableDeclaration' && n.declarations.some(d => put.has(d.id.name))) { cuts.push([n.start, n.end, n.declarations.map(d => put.has(d.id.name) ? (done.add(d.id.name), put.get(d.id.name)) : `${n.kind} ${js.slice(d.start, d.end)};`).join(' ')]); } }
  js = edit(js, cuts) + '\n' + [...put].filter(([k]) => !done.has(k)).map(([, v]) => v).join('\n'); const fresh = [...put.keys()].filter(k => !done.has(k) && !/^pub/i.test(k)); if (fresh.length) stale.push('overlay replaces nothing: ' + fresh.join(', ')); }
if (stale.length) { console.log('✗ rules that no longer match:\n  ' + stale.join('\n  ')); if (!process.argv.includes('--where')) process.exit(1); }
js = brand(js);
js = esbuild.transformSync(js, { define: { PUBLIC: 'true' }, minifySyntax: true, legalComments: 'none', charset: 'utf8', target: 'safari15' }).code;

const outside = [html.slice(0, a), html.slice(z)]; for (const d of ['src', 'native/ios/App', 'native/ios/Share', 'native/ios/Widgets']) if (fs.existsSync(path.join(root, d))) for (const f of fs.readdirSync(path.join(root, d))) if (/\.(js|swift)$/.test(f)) outside.push(fs.readFileSync(path.join(root, d, f), 'utf8'));
const words = s => new Set(s.replace(/data:[a-z]+\/[\w+.-]+;base64,[A-Za-z0-9+/=]+/g, '').match(/[A-Za-z_$][\w$]*/g) || []);
const pure = n => { let ok = true; (function w(x) { if (!ok || !x || typeof x !== 'object') return; if (Array.isArray(x)) return x.forEach(w); if (/^(ArrowFunctionExpression|FunctionExpression)$/.test(x.type)) return; if (/^(CallExpression|NewExpression|AssignmentExpression|UpdateExpression|AwaitExpression|TaggedTemplateExpression|ClassExpression)$/.test(x.type)) { ok = false; return; } for (const k in x) if (k !== 'type' && typeof x[k] === 'object') w(x[k]); })(n); return ok; };
const pats = (p, o = []) => { if (p.type === 'Identifier') o.push(p.name); else (p.properties || p.elements || []).forEach(q => q && pats(q.value || q.argument || q, o)); return o; };
const ast = acorn.parse(js, { ecmaVersion: 'latest' }), items = [], roots = [];
for (const n of ast.body) { const text = js.slice(n.start, n.end);
  if (n.type === 'FunctionDeclaration') items.push({ names: [n.id.name], text, n, w: words(text) });
  else if (n.type === 'VariableDeclaration') for (const d of n.declarations) { const t = js.slice(d.start, d.end), it = { names: pats(d.id), text: t, kind: n.kind, w: words(t) }; items.push(it); if (d.init && !pure(d.init)) roots.push(it); }
  else { const it = { names: [], text, w: words(text) }; items.push(it); roots.push(it); } }
const by = new Map(); for (const it of items) for (const n of it.names) (by.get(n) || by.set(n, []).get(n)).push(it);
const live = new Set(roots), q = [...roots]; const touch = w => { for (const n of w) for (const it of by.get(n) || []) if (!live.has(it)) { live.add(it); q.push(it); } };
for (const s of outside) touch(words(s)); while (q.length) touch(q.pop().w);
const gone = items.filter(it => !live.has(it));
js = items.filter(it => live.has(it)).map(it => it.kind ? `${it.kind} ${it.text};` : it.text).join('\n') + '\n';
new Function(js);   // must still parse
const page = brand(html.slice(0, a)) + '/*public build*/\n' + js.replace(/<\/script/gi, '<\\/script') + brand(html.slice(z));
fs.rmSync(OUT, { recursive: true, force: true }); fs.mkdirSync(OUT, { recursive: true }); fs.writeFileSync(path.join(OUT, 'app.html'), page);
for (const d of ['art', 'ex', 'fonts']) fs.cpSync(path.join(root, 'web', d), path.join(OUT, d), { recursive: true });
// b444: art that is you or your brand never ships: the drawn portrait and its moods, and the Datum logo
for (const [f, g] of [['pxl.js', 'PXL'], ['dlogo.js', 'DLOGO']]) { fs.accessSync(path.join(OUT, 'art', f)); fs.writeFileSync(path.join(OUT, 'art', f), `window.${g}={};\n`); }
{ const f = path.join(OUT, 'art/pxa.js'), s = fs.readFileSync(f, 'utf8'), c = s.replace(/["']?mood_\w+["']?\s*:\s*(["'])data:[^"']*\1,?/g, ''); if (c === s) { bad++; console.log('✗ pxa.js: the portrait’s moods were not found'); } new Function(c); fs.writeFileSync(f, c); }
if (/PXL\.idleHD\s*=/.test(page)) { bad++; console.log('✗ your drawn portrait is still in the page'); }
console.log(`public build: ${gone.length} personal or unused pieces removed (${Math.round(gone.reduce((s, x) => s + x.text.length, 0) / 1024)} KB)`);
if (process.argv.includes('--list')) console.log(gone.map(x => x.names.join(',')).join(' '));

// the gate: nothing personal in the page or its art scripts
scan('app.html', page); for (const f of fs.readdirSync(path.join(OUT, 'art'))) if (/\.js$/.test(f)) scan('art/' + f, fs.readFileSync(path.join(OUT, 'art', f), 'utf8'));
console.log(bad ? `\n${bad} personal mention(s) left — the public build is refused` : '✓ no personal data, names or accounts in the public build'); 
if (process.argv.includes('--where')) { const L = []; for (const it of items) if (live.has(it)) { let t = it.text.replace(/data:[a-z]+\/[\w+.-]+;base64,[A-Za-z0-9+/=]+/g, '').replace(KEYS, ''), hits = []; for (const src of Object.values(DENY)) for (const m of t.matchAll(denyRe(src))) hits.push(t.slice(Math.max(0, m.index - 25), m.index + 35).replace(/\s+/g, ' ')); if (hits.length) { const nm = it.names[0], by = items.filter(o => live.has(o) && o !== it && nm && o.w.has(nm)).map(o => o.names[0] || '(boot)').slice(0, 5); L.push([hits.length, nm || '(boot)', t.length, by.join(','), hits.slice(0, 3).join(' ¦ ')]); } } L.sort((x, y) => y[0] - x[0]); for (const l of L) console.log(l.join(' | ')); }
if (bad) process.exit(1);
