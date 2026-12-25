# b458: playable fighters for everyone. Skin is drawn in key green and hair in key magenta, so the app can colour both to fit the player.
# sprites/plan17.json: [{id, kind: pro|edit|anim, ...}]. Generic people only: nothing personal here.
import os, sys, time, json, base64, io, requests
from PIL import Image
K = os.environ.get('PXKEY'); B = 'https://api.pixellab.ai/v2'; H = {'Authorization': 'Bearer ' + (K or '')}; D = 'sprites'; log = lambda *a: print(*a, flush=True)
def b64(im): b = io.BytesIO(); im.save(b, 'PNG'); return {'type': 'base64', 'base64': base64.b64encode(b.getvalue()).decode(), 'format': 'png'}
def img(o):
    if isinstance(o, dict): o = o.get('base64') or o.get('image') or o.get('url')
    if isinstance(o, dict): return img(o)
    if o.startswith('http'): return Image.open(io.BytesIO(requests.get(o, timeout=60).content)).convert('RGBA')
    if o.startswith('data:'): o = o.split(',', 1)[1]
    return Image.open(io.BytesIO(base64.b64decode(o))).convert('RGBA')
def left(): return float(requests.get(B + '/balance', headers=H, timeout=60).json()['subscription']['generations'])
def start(path, body):
    for _ in range(20):
        r = requests.post(B + path, json=body, headers=H, timeout=300)
        if r.status_code == 429: time.sleep(10); continue
        if r.status_code >= 300: log('ERR', path, r.status_code, r.text[:400]); return None
        return r.json()
def finish(r):
    t0 = time.time()
    if r and not r.get('background_job_id'): j = r
    else:
        j = None
        while r and time.time() - t0 < 900:
            time.sleep(5); q = requests.get(f"{B}/background-jobs/{r['background_job_id']}", headers=H, timeout=60).json()
            if q.get('status') == 'completed': j = q.get('last_response') or {}; break
            if q.get('status') == 'failed': log('FAILED', json.dumps(q)[:300]); return []
    if not j: return []
    return [img(x) for x in (j.get('images') or ([j['image']] if j.get('image') else []))]
def src(s):   # "name" or "name#2" = that frame of a strip, optionally padded to a square
    n, _, i = s['from'].partition('#'); p = f'{D}/{n}.png'
    if not os.path.exists(p): return None
    im = Image.open(p).convert('RGBA'); h = im.height; im = im.crop((int(i or 0) * h, 0, int(i or 0) * h + h, h)); q = s.get('pad')
    if q: im = im.crop(im.getbbox()); o = Image.new('RGBA', (q, q)); o.paste(im, ((q - im.width) // 2 + s.get('dx', 0), q - im.height - 3)); im = o
    return im
floor = 2
P = [s for s in json.load(open(f'{D}/plan17.json')) if not os.path.exists(f"{D}/{s['id']}.png")]
while P:   # several at once, and anything waiting for its source goes round again
    now, P2 = [], []
    for s in P:
        if len(now) >= 5: P2.append(s); continue
        bal = left()
        if bal < floor + 2: log('stopping, left', bal); P2 = []; break
        k = s['kind']
        if k == 'pro':
            body = {'description': s['desc'], 'image_size': {'width': s['w'], 'height': s['w']}, 'no_background': True}
            if s.get('style'): st = Image.open(f"{D}/{s['style']}.png").convert('RGBA'); st = st.crop((0, 0, st.height, st.height)); body['style_image'] = {'image': b64(st), 'size': {'width': st.width, 'height': st.height}}; body['style_options'] = {'color_palette': False, 'outline': True, 'detail': True, 'shading': True}
            j = start('/generate-image-v2', body)
        elif k == 'new': j = start('/create-image-pixen', {'description': s['desc'], 'image_size': {'width': s['w'], 'height': s['w']}, 'no_background': True, 'seed': s.get('seed', 1), **({'direction': s['dir']} if s.get('dir') else {}), **({'view': 'side'} if s.get('side') else {})})
        else:
            im = src(s)
            if im is None: P2.append(s); continue
            if k == 'edit': j = start('/edit-image-pixen', {'image': b64(im), 'description': s['desc'], 'no_background': True, **({'seed': s['seed']} if s.get('seed') else {})})
            else: j = start('/animate-with-text-v3', {'first_frame': b64(im), 'action': s['desc'], 'frame_count': s['n'], 'no_background': True, 'enhance_prompt': True})
        now.append((s, j, bal))
    if not now: log('nothing left to do'); break
    for s, j, bal in now:
        ims = finish(j)
        if not ims: log('none', s['id']); continue
        w, h = ims[0].size; sh = Image.new('RGBA', (w * len(ims), h))
        for i, x in enumerate(ims): sh.paste(x, (i * w, 0))
        sh.save(f"{D}/{s['id']}.png"); log(s['kind'], s['id'], len(ims), (w, h), 'left before', bal)
    P = P2
log('left after', left())
