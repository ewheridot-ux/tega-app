#!/usr/bin/env node
// b444: everything that names the PUBLIC (App Store) app lives in config/public-app.json. This applies it.
//   node scripts/public-app.mjs check            is it ready to upload? (name confirmed, support email set) — the workflow's gate
//   node scripts/public-app.mjs pages [DIR]      privacy + support pages → docs/ (GitHub Pages)
//   node scripts/public-app.mjs native DIR       public copies of native/ios, capacitor.config.json and env.sh → DIR
import fs from 'node:fs'; import path from 'node:path';
const root = path.resolve(path.dirname(new URL(import.meta.url).pathname), '..');
export const APP = JSON.parse(fs.readFileSync(path.join(root, 'config/public-app.json'), 'utf8'));
export const problems = (a = APP) => { const p = [];
  if (!a.nameConfirmed) p.push('the name isn’t confirmed yet (nameConfirmed)');
  if (!a.name || a.name.length > 30) p.push('the App Store name must be 1–30 characters');
  if (/["&<>\\$`]/.test(a.name + a.label + a.guide)) p.push('the name can’t hold quotes, &, <, >, $ or backslashes');
  if (!/^[^\s@]+@[^\s@]+\.[a-z]{2,}$/i.test(a.supportEmail)) p.push('no support email yet (supportEmail)');
  if (!/^[a-z0-9]+(\.[a-z0-9-]+){2,}$/i.test(a.bundleId) || a.bundleId === 'com.ewheridot.tegaexe') p.push('the bundle id is missing or is the personal app’s'); return p; };
// the old name → the public one. "Tega.exe" is the app, "Tega" on its own is the guide who talks to you.
export const brand = s => s.replace(/\bTEGA\.EXE\b/g, APP.label.toUpperCase()).replace(/\b(?:Tega|TEGA)\.exe\b/g, APP.label).replace(/\btega-exe\b/g, APP.label.toLowerCase().replace(/[^a-z0-9]+/g, '-')).replace(/\bTega\b/g, APP.guide);

export function native(out) {
  const src = path.join(root, 'native/ios'); fs.rmSync(out, { recursive: true, force: true }); fs.mkdirSync(out, { recursive: true });
  const once = (s, a, b, what) => { if (!(a instanceof RegExp ? a.test(s) : s.includes(a))) throw new Error('public native: rule no longer matches — ' + what); return a instanceof RegExp ? s.replace(a, b) : s.split(a).join(b); };
  for (const d of ['App', 'Share', 'Widgets']) { fs.mkdirSync(path.join(out, d), { recursive: true });
    for (const f of fs.readdirSync(path.join(src, d))) { if (f === 'TegaVault.swift') continue;   // the tape vault (reads and deletes Photos) is personal only
      let s = fs.readFileSync(path.join(src, d, f), 'utf8');
      if (f === 'TegaNativePlugin.swift') s = once(s, /^ *CAPPluginMethod\(name: "vault\w+".*\n/gm, '', 'vault methods');
      if (f === 'TegaIntents.swift') s = once(s, 'com.ewheridot.tegaexe.refresh', APP.bundleId + '.refresh', 'refresh id');
      if (f === 'TegaWidgets.swift') s = once(s, 'tegaexe://', APP.scheme + '://', 'widget links');
      s = brand(s.replace(/^\s*\/\/.*\n/gm, '')); if (/ewheridot|tegaexe:\/\/|casting|Modeling|Datum|\bvault(?:Pick|Delete|Remove)\b/i.test(s)) throw new Error('public native: something personal is left in ' + f);
      fs.writeFileSync(path.join(out, d, f), s); } }
  fs.copyFileSync(path.join(root, 'native/public/PrivacyInfo.xcprivacy'), path.join(out, 'App/PrivacyInfo.xcprivacy'));
  const cap = JSON.parse(fs.readFileSync(path.join(root, 'capacitor.config.json'), 'utf8')); cap.appId = APP.bundleId; cap.appName = APP.label;
  fs.writeFileSync(path.join(out, 'capacitor.config.json'), JSON.stringify(cap, null, 2) + '\n');
  fs.writeFileSync(path.join(out, 'env.sh'), `export FLAVOR=public APP_BUNDLE='${APP.bundleId}' APP_LABEL='${APP.label.replace(/'/g, "'\\''")}' APP_SCHEME='${APP.scheme}' APP_VERSION='${APP.version}' NATIVE_DIR='${out}'\n`); }

export function pages(out) { const dir = path.join(root, 'web/src/public/pages'); fs.mkdirSync(out, { recursive: true });
  for (const f of fs.readdirSync(dir)) { const s = fs.readFileSync(path.join(dir, f), 'utf8').replace(/\{\{(\w+)\}\}/g, (m, k) => k === 'supportEmail' ? (APP.supportEmail ? `<a href="mailto:${APP.supportEmail}">${APP.supportEmail}</a>` : '<b>[support email goes here before launch]</b>') : k in APP ? String(APP[k]) : (() => { throw new Error('unknown ' + m); })()); fs.writeFileSync(path.join(out, f), s); } }

if (process.argv[1] && path.resolve(process.argv[1]) === path.resolve(new URL(import.meta.url).pathname)) { const [, , cmd, arg] = process.argv;
  if (cmd === 'check') { const p = problems(); const f = path.join(root, 'docs/privacy.html'); if (!p.length && (!fs.existsSync(f) || !fs.readFileSync(f, 'utf8').includes(APP.supportEmail) || !fs.readFileSync(f, 'utf8').includes(APP.name))) p.push('docs/privacy.html is missing or out of date: run “public-app.mjs pages”, then commit'); console.log(p.length ? 'Not ready to upload:\n- ' + p.join('\n- ') : `✓ ready: ${APP.name} (${APP.bundleId})`); process.exit(p.length ? 1 : 0); }
  else if (cmd === 'pages') { if (!arg && problems().length) { console.log('Not writing docs/ yet (it is a public website):\n- ' + problems().join('\n- ')); process.exit(1); } pages(path.resolve(arg || path.join(root, 'docs'))); console.log('privacy and support pages written'); }
  else if (cmd === 'native' && arg) { native(path.resolve(arg)); console.log('public native copies written: ' + APP.bundleId); }
  else { console.log('usage: public-app.mjs check | pages [DIR] | native DIR'); process.exit(1); } }
