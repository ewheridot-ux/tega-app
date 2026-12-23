// Builds www/ for Capacitor: the same Tega.exe page as the Claude version, plus the native layer.
import fs from 'node:fs';
import path from 'node:path';
import { build } from 'esbuild';
import { APP } from './public-app.mjs';

const root = path.resolve(path.dirname(new URL(import.meta.url).pathname), '..');
const www = path.join(root, 'www');
const PUB = process.env.FLAVOR === 'public';   // b443: the App Store app — scripts/flavor.mjs removes everything personal first
const web = PUB ? path.join(root, 'dist/public') : path.join(root, 'web'); if (PUB) { const { execFileSync } = await import('node:child_process'); execFileSync(process.execPath, [path.join(root, 'scripts/flavor.mjs')], { stdio: 'inherit' }); }
fs.rmSync(www, { recursive: true, force: true });
fs.mkdirSync(www, { recursive: true });

await build({ entryPoints: [path.join(root, 'src/native.js')], bundle: true, format: 'iife', target: ['safari15'], outfile: path.join(www, 'native.js'), minify: true, define: { PUBLIC: String(PUB), BRAND: JSON.stringify(PUB ? APP.label : 'Tega.exe'), GUIDE: JSON.stringify(PUB ? APP.guide : 'Tega'), SITE: JSON.stringify(APP.site), MIN_AGE: String(APP.minimumAge) },
  plugins: PUB ? [{ name: 'no-location', setup(b) { b.onResolve({ filter: /^@capacitor\/geolocation$/ }, () => ({ path: 'none', namespace: 'none' })); b.onLoad({ filter: /.*/, namespace: 'none' }, () => ({ contents: 'export const Geolocation = {};' })); } }] : [] });   // b444

const pub = JSON.parse(fs.readFileSync(path.join(root, 'config/public.json'), 'utf8'));
const cfg = { url: process.env.SUPABASE_URL || pub.supabaseUrl || '', anon: process.env.SUPABASE_ANON_KEY || pub.supabaseAnonKey || '' };
const app = fs.readFileSync(path.join(web, 'app.html'), 'utf8');
const css = fs.readFileSync(path.join(root, 'src/native.css'), 'utf8');
const head = `<!doctype html><html><head><meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover,user-scalable=no">
<meta name="format-detection" content="telephone=no">
<style>@layer override, legacy;@layer legacy{:root{color-scheme:dark;box-sizing:border-box;padding-top:env(safe-area-inset-top,0px);padding-bottom:env(safe-area-inset-bottom,0px)}body{margin:0;padding:0;font:14px -apple-system,sans-serif;background:#000;color:#fff;-webkit-tap-highlight-color:transparent}img{max-width:100%}[hidden]{display:none!important}${css}}</style>
<script>window.TEGA_CONFIG=${JSON.stringify(cfg)};</script>
<script src="native.js"></script>
</head><body>`;
fs.writeFileSync(path.join(www, 'index.html'), head + app + '</body></html>');
fs.cpSync(path.join(web, 'art'), path.join(www, 'art'), { recursive: true });   // b366: sprite sheets load as their own files
if (fs.existsSync(path.join(root, 'web/ex'))) fs.cpSync(path.join(root, 'web/ex'), path.join(www, 'ex'), { recursive: true });
if (!PUB && fs.existsSync(path.join(root, 'web/rescue'))) fs.cpSync(path.join(root, 'web/rescue'), path.join(www, 'rescue'), { recursive: true });
fs.cpSync(path.join(root, 'fonts'), path.join(www, 'fonts'), { recursive: true }); fs.cpSync(path.join(web, 'fonts'), path.join(www, 'fonts'), { recursive: true });

// one-time import bundle (the Claude version's data + files)
const mig = path.join(root, 'migration');
if (!PUB && fs.existsSync(mig)) {
  fs.cpSync(mig, path.join(www, 'migration'), { recursive: true });
  fs.cpSync(path.join(root, 'fonts'), path.join(www, 'fonts'), { recursive: true }); fs.cpSync(path.join(web, 'fonts'), path.join(www, 'fonts'), { recursive: true });
  const assets = JSON.parse(fs.readFileSync(path.join(mig, 'assets.json'), 'utf8'));
  const docs = fs.readdirSync(path.join(mig, 'db/okr')).filter(f => f.endsWith('.json')).map(f => 'okr/' + f.replace(/\.json$/, ''));
  fs.writeFileSync(path.join(www, 'migration/manifest.json'), JSON.stringify({ assets, docs }));
}
if (PUB) { const { execFileSync } = await import('node:child_process'); execFileSync(process.execPath, [path.join(root, 'scripts/flavor.mjs'), '--scan', www], { stdio: 'inherit' }); }
console.log('www built', cfg.url ? 'with Supabase config' : '(no Supabase config yet)');
