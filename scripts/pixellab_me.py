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
# ---- stage 2: the chosen frames come back in sealed (ci/private/in_hero2.bin), get their moves, and one standing pose each for the calm scenes
if 'hero2-anims' in MODE:
    ns = {'__name__': 'seedlib'}; exec(open('scripts/seed.py').read().split('cmd = sys.argv')[0], ns); t2 = ns['open_sealed']('ci/private/in_hero2.bin'); S2 = Image.open(io.BytesIO(base64.b64decode(t2.split(',', 1)[1]))).convert('RGBA')
    look = {'a': ('gold-sleeved varsity jacket', 'glowing golden fist'), 'b': ('long crimson scarf that whips behind him', 'giant golden gauntlet crackling with amber lightning'), 'c': ('long black coat with red lining that flares behind him', 'fist blazing with orange fire')}
    who2 = {'a': 'open black varsity bomber jacket with gold sleeves over a white shirt, dark tapered pants with a gold side stripe, white high-top sneakers', 'b': 'long crimson scarf, sleeveless dark navy hooded vest, one huge ornate gold and steel gauntlet on one arm, dark pants, white high-top sneakers', 'c': 'knee-length black coat with deep red lining, gold shoulder guard, white shirt, black pants, white high-top sneakers'}
    def strip(name, ims):
        w, h = ims[0].size; sh = Image.new('RGBA', (w * len(ims), h))
        for i, x in enumerate(ims): sh.paste(x, (i * w, 0))
        lock(name, sh)
    for n, k in enumerate('bac'):
        f0 = S2.crop(('abc'.index(k) * 128, 0, 'abc'.index(k) * 128 + 128, 128)); w1, w2 = look[k]
        for nm, fc, act in [
            ('idle', 8, f'fighting stance idle facing right: bounces lightly on his feet, fists up, breathing, {w1} moves gently, feet planted, seamless loop'),
            ('atk', 10, f'facing right: quick wind-up, then steps forward and throws a huge fast straight punch to the right with his {w2}, arm fully extended at impact with a burst of light on the fist, {w1} snaps back, then returns to the fighting stance'),
            ('atk2', 12, f'facing right: crouches low charging power in his {w2} as it glows brighter and brighter, then explodes upward with a massive uppercut to the right with a bright trail of light, then lands back in the fighting stance'),
            ('hit', 6, f'facing right: gets hit hard, head and chest snap backwards to the left, teeth clenched, slides back on his heels, then recovers into the fighting stance'),
            ('win', 10, f'facing right: relaxes, stands up tall, raises his {w2} high in the air in victory and holds it there, proud smile')]:
            bal = left()
            if bal < 150: log('stopping, left', bal); break
            ims = run({'first_frame': b64(f0), 'action': act, 'frame_count': fc, 'no_background': True, 'enhance_prompt': True})
            if not ims: log('none', k, nm); continue
            strip(f'hero2_{k}_{nm}', ims); log('locked', k, nm, len(ims), ims[0].size, 'was', bal, 'now', left())
        bal = left()
        if bal < 150: log('stopping, left', bal); break
        ims = pro({'description': 'The exact same man as the reference, full body from head to toe, standing upright and relaxed, side view facing right, arms resting at his sides, calm confident expression, feet close together. Outfit: ' + who2[k] + '. Broad shoulders, slightly large head, bright readable colours, thick dark outline, warm rim light, detailed 32-bit pixel art game sprite.', 'image_size': {'width': 64, 'height': 64}, 'no_background': True,
            'reference_images': [{'image': b64(f0), 'size': {'width': 128, 'height': 128}, 'usage_description': 'The man, his face, glasses, hair, skin, outfit and drawing style'}]})
        if ims: strip(f'hero2_{k}_stand', ims); log('locked', k, 'stand', len(ims), ims[0].size, 'was', bal, 'now', left())
    os.remove(mejs); sys.exit(0)
# ---- stage 3: the calm version of each outfit: walking, standing, stretching, working
if 'hero2-calm' in MODE:
    ns = {'__name__': 'seedlib'}; exec(open('scripts/seed.py').read().split('cmd = sys.argv')[0], ns); S3 = Image.open(io.BytesIO(base64.b64decode(ns['open_sealed']('ci/private/in_hero2st.bin').split(',', 1)[1]))).convert('RGBA')
    for k in 'bac':
        f0 = S3.crop(('abc'.index(k) * 64, 0, 'abc'.index(k) * 64 + 64, 64)); cloth = {'a': 'jacket', 'b': 'long scarf', 'c': 'long coat'}[k]
        for nm, fc, act in [('walk', 8, f'side view, walks to the right with a confident stride, arms swinging, {cloth} moving with each step, seamless walk cycle in place'), ('look', 8, f'stands still, breathes slowly, chest and shoulders rise a little, {cloth} moves gently in the wind, feet planted, seamless loop'), ('stretch', 10, 'stands and stretches both arms high above his head, then lowers them and stands relaxed again'), ('work', 8, 'stands and works with both hands in front of him at waist height, hands moving, looking down at his work, seamless loop')]:
            if k != 'b' and nm in ('stretch', 'work'): continue
            bal = left()
            if bal < 150: log('stopping, left', bal); break
            ims = run({'first_frame': b64(f0), 'action': act, 'frame_count': fc, 'no_background': True, 'enhance_prompt': True})
            if not ims: log('none', k, nm); continue
            w, h = ims[0].size; sh = Image.new('RGBA', (w * len(ims), h))
            for i, x in enumerate(ims): sh.paste(x, (i * w, 0))
            lock(f'hero2_{k}_{nm}', sh); log('locked', k, nm, len(ims), ims[0].size, 'was', bal, 'now', left())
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
