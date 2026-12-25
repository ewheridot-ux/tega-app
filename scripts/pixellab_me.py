# Private: your hero poses from your own walker. Runs in CI only. The walker is unsealed into $RUNNER_TEMP,
# PixelLab animates it, and every result is locked to ci/private/claude.pub (the session's key) before it is committed.
# Nothing personal is written to the repo or printed: only ci/private/*.bin.
import os, sys, json, base64, io, subprocess, time, requests
from PIL import Image
from cryptography.hazmat.primitives.asymmetric.x25519 import X25519PrivateKey, X25519PublicKey
from cryptography.hazmat.primitives.kdf.hkdf import HKDF
from cryptography.hazmat.primitives import hashes, serialization
from cryptography.hazmat.primitives.ciphers.aead import ChaCha20Poly1305
INFO = b'tega-hero v1'; raw = lambda k: k.public_bytes(serialization.Encoding.Raw, serialization.PublicFormat.Raw)
def seal(pk, data):
    ek = X25519PrivateKey.generate(); epk = raw(ek.public_key())
    k = HKDF(hashes.SHA256(), 32, salt=epk + pk, info=INFO).derive(ek.exchange(X25519PublicKey.from_public_bytes(pk)))
    n = os.urandom(12); return 'h1:' + base64.b64encode(epk + n + ChaCha20Poly1305(k).encrypt(n, data, None)).decode()
K = os.environ.get('PXKEY'); B = 'https://api.pixellab.ai/v2'; H = {'Authorization': 'Bearer ' + (K or '')}
log = lambda *a: print(*a, flush=True)
tmp = os.environ.get('RUNNER_TEMP', '/tmp'); mejs = os.path.join(tmp, 'me.js')
subprocess.run([sys.executable, 'scripts/seed.py', 'inject-me', mejs], check=True, stdout=subprocess.DEVNULL)
s = open(mejs).read(); j = s.index('{', s.index('=')); d = json.JSONDecoder().raw_decode(s[j:])[0]
pk = base64.b64decode(open('ci/private/claude.pub').read().strip()); os.makedirs('ci/private', exist_ok=True)
def frames(key):
    e = d[key]; im = Image.open(io.BytesIO(base64.b64decode(e['src'].split(',', 1)[1]))).convert('RGBA'); w = e.get('w') or im.height
    return [im.crop((i * w, 0, (i + 1) * w, im.height)) for i in range(im.width // w)]
def lock(name, im):
    b = io.BytesIO(); im.save(b, 'PNG'); open(f'ci/private/{name}.bin', 'w').write(seal(pk, b.getvalue()))
def b64(im): b = io.BytesIO(); im.save(b, 'PNG'); return {'type': 'base64', 'base64': base64.b64encode(b.getvalue()).decode(), 'format': 'png'}
def img(o):
    if isinstance(o, dict): o = o.get('base64') or o.get('image') or o.get('url')
    if isinstance(o, dict): return img(o)
    if isinstance(o, str) and o.startswith('http'): return Image.open(io.BytesIO(requests.get(o, timeout=60).content)).convert('RGBA')
    if isinstance(o, str) and o.startswith('data:'): o = o.split(',', 1)[1]
    return Image.open(io.BytesIO(base64.b64decode(o))).convert('RGBA')
def run(body):
    for _ in range(20):
        r = requests.post(B + '/animate-with-text-v3', json=body, headers=H, timeout=300)
        if r.status_code == 429: time.sleep(10); continue
        if r.status_code >= 300: log('ERR', r.status_code, r.text[:300]); return []
        r = r.json(); break
    else: return []
    if r.get('background_job_id'):
        t0 = time.time()
        while time.time() - t0 < 900:
            time.sleep(6); jj = requests.get(f"{B}/background-jobs/{r['background_job_id']}", headers=H, timeout=60).json()
            if jj.get('status') == 'completed': r = jj.get('last_response') or {}; break
            if jj.get('status') == 'failed': log('FAILED'); return []
    return [img(x) for x in (r.get('images') or ([r['image']] if r.get('image') else []))]
log('keys:', sorted(k for k in d if k.startswith('me_')))
# every walker strip, locked, so the session can pick the best frame
for k in d:
    if k.startswith('me_'):
        fs = frames(k); sh = Image.new('RGBA', (sum(f.width for f in fs), fs[0].height)); x = 0
        for f in fs: sh.paste(f, (x, 0)); x += f.width
        lock('src_' + k, sh)
# ---- stage 1 of the fighter: four designs from your own portrait, locked like everything else here
def left(): return float(requests.get(B + '/balance', headers=H, timeout=60).json()['subscription']['generations'])
def pro(body):
    for _ in range(20):
        r = requests.post(B + '/generate-image-v2', json=body, headers=H, timeout=300)
        if r.status_code == 429: time.sleep(10); continue
        if r.status_code >= 300: log('ERR', r.status_code, r.text[:300]); return []
        r = r.json(); break
    else: return []
    t0 = time.time()
    while time.time() - t0 < 900:
        time.sleep(6); jj = requests.get(f"{B}/background-jobs/{r['background_job_id']}", headers=H, timeout=60).json()
        if jj.get('status') == 'completed': r = jj.get('last_response') or {}; return [img(x) for x in (r.get('images') or ([r['image']] if r.get('image') else []))]
        if jj.get('status') == 'failed': log('FAILED'); return []
    return []
MODE = open('ci/run-pixellab').read()
if 'hero2-concepts' in MODE:
    p = open('web/art/pxl.js').read(); P = json.JSONDecoder().raw_decode(p[p.index('{'):])[0]; e = P.get('idleHD') or P['idle']; im = Image.open(io.BytesIO(base64.b64decode(e['src'].split(',', 1)[1]))).convert('RGBA'); n = e.get('n') or im.width // im.height; face = im.crop((0, 0, im.width // n, im.height)); face = face.resize((face.width * max(1, 256 // face.width), face.height * max(1, 256 // face.width)), 0)
    boss = Image.open('sprites/src_boss.png').convert('RGBA') if os.path.exists('sprites/src_boss.png') else None
    who = 'Same man as the portrait: warm dark brown skin, short black hair, black-rimmed glasses, clean shaven, confident smirk. Full body video game hero sprite, side view facing right, strong athletic build with broad shoulders, slightly large head and big fists, wide low fighting stance with both fists up, ready to attack. Bright readable colours, thick dark outline, strong rim light, heroic silhouette, detailed 32-bit fighting game pixel art. '
    looks = {'a': 'Outfit: open black varsity bomber jacket with gold sleeves and gold trim over a white shirt, dark tapered pants with a gold side stripe, white high-top sneakers, both fists wrapped in glowing golden bandages.',
      'b': 'Outfit: long flowing crimson scarf blowing behind him, sleeveless dark navy hooded vest, one huge ornate gold and steel gauntlet on the front arm crackling with amber energy, white high-top sneakers.',
      'c': 'Outfit: street samurai: knee-length black coat with deep red lining flaring behind him, gold shoulder guard, white shirt, glowing amber energy fists, white high-top sneakers.'}
    for k, o in looks.items():
        bal = left()
        if bal < 150: log('stopping, left', bal); break
        body = {'description': who + o, 'image_size': {'width': 96, 'height': 96}, 'no_background': True, 'reference_images': [{'image': b64(face), 'size': {'width': face.width, 'height': face.height}, 'usage_description': 'The face, glasses, hair and skin colour of the hero'}]}
        if boss: body['style_image'] = {'image': b64(boss), 'size': {'width': boss.width, 'height': boss.height}}; body['style_options'] = {'color_palette': False, 'outline': True, 'detail': True, 'shading': True}
        ims = pro(body)
        if not ims: log('none', k); continue
        w, h = ims[0].size; sh = Image.new('RGBA', (w * len(ims), h))
        for i, x in enumerate(ims): sh.paste(x, (i * w, 0))
        lock('hero2_' + k, sh); log('locked concept', k, len(ims), (w, h), 'was', bal, 'now', left())
    os.remove(mejs); sys.exit(0)
src = 'me_walk' if 'me_walk' in d else sorted(k for k in d if k.startswith('me_'))[0]
f0 = frames(src)[0]; pad = Image.new('RGBA', (64, 64)); pad.paste(f0, ((64 - f0.width) // 2, 64 - f0.height - 2), f0)
for name, action in [('atk', 'side view fighter facing right: steps forward and throws one powerful punch with the right fist, body leaning into it, then returns to standing'), ('atk2', 'side view, facing right: swings the right arm forward in a strong overhand throw, then returns to standing'), ('idle2', 'standing still facing right, breathing slowly, shoulders and chest rise a little, feet planted, seamless loop')]:
    ims = run({'first_frame': b64(pad), 'action': action, 'frame_count': 6 if name == 'idle2' else 8, 'no_background': True, 'enhance_prompt': True})
    if not ims: log('none', name); continue
    w, h = ims[0].size; sh = Image.new('RGBA', (w * len(ims), h))
    for i, im in enumerate(ims): sh.paste(im, (i * w, 0))
    lock('hero_' + name, sh); log('locked', name, len(ims), (w, h))
os.remove(mejs)
