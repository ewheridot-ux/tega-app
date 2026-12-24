# camp v5: phone-shaped camp, icon set, ui buttons
import os, sys, time, json, base64, io, requests
from PIL import Image
K = os.environ.get('PXKEY'); B = 'https://api.pixellab.ai/v2'; H = {'Authorization': 'Bearer ' + (K or '')}
D = 'sprites'; log = lambda *a: print(*a, flush=True)
def b64(im): bio = io.BytesIO(); im.save(bio, 'PNG'); return {'type': 'base64', 'base64': base64.b64encode(bio.getvalue()).decode(), 'format': 'png'}
def img(o):
    if isinstance(o, dict): o = o.get('base64') or o.get('image') or o.get('url')
    if isinstance(o, dict): return img(o)
    if isinstance(o, str) and o.startswith('http'): return Image.open(io.BytesIO(requests.get(o, timeout=60).content)).convert('RGBA')
    if isinstance(o, str) and o.startswith('data:'): o = o.split(',', 1)[1]
    return Image.open(io.BytesIO(base64.b64decode(o))).convert('RGBA')
def post(path, body):
    for _ in range(20):
        r = requests.post(B + path, json=body, headers=H, timeout=300)
        if r.status_code == 429: time.sleep(10); continue
        if r.status_code == 402: log('OUT OF CREDITS'); raise SystemExit(0)
        if r.status_code >= 300: log('ERR', path, r.status_code, r.text[:600]); return None
        return r.json()
def wait(jid):
    t0 = time.time()
    while time.time() - t0 < 900:
        time.sleep(6); j = requests.get(f'{B}/background-jobs/{jid}', headers=H, timeout=60).json()
        if j.get('status') == 'completed': return j.get('last_response') or {}
        if j.get('status') == 'failed': log('FAILED', json.dumps(j)[:500]); return None
    return None
def images(r):
    if not r: return []
    lr = wait(r['background_job_id']) if r.get('background_job_id') else r
    if not lr: return []
    if lr.get('image'): return [img(lr['image'])]
    return [img(x) for x in (lr.get('images') or [])]
log('balance', requests.get(B + '/balance', headers=H, timeout=60).text[:300])
def left():
    try: return float(requests.get(B + '/balance', headers=H, timeout=60).json()['subscription']['generations'])
    except Exception as e: log('balance?', e); return 0
for it in json.load(open(f'{D}/plan16.json')):
    out = f"{D}/{it['id']}.png"
    if os.path.exists(out): continue
    k = it['kind']
    bal = left()
    if bal < 90: log('stopping, left', bal); break
    if k == 'scene': ims = images(post('/generate-image-v2', {'description': it['desc'], 'image_size': {'width': it['w'], 'height': it['h']}, 'no_background': False}))
    elif k == 'ui': ims = images(post('/generate-ui-v2', {'description': it['desc'], 'image_size': {'width': it['w'], 'height': it['h']}, 'no_background': it.get('nobg', True), 'color_palette': it.get('pal', 'deep purple, gold and plum')}))
    elif k == 'panel': ims = images(post('/create-ui-asset', {'description': it['desc'], 'image_size': {'width': it['w'], 'height': it['h']}, 'no_background': True, 'color_palette': it.get('pal', 'deep purple and gold')}))
    elif k == 'art': ims = images(post('/create-image-pro-flash', {'description': it['desc'], 'image_size': {'width': it.get('w', 64), 'height': it.get('h', 64)}, 'no_background': it.get('nobg', False)}))
    elif k == 'image': ims = images(post('/create-image-pixflux', {'description': it['desc'], 'image_size': {'width': it['w'], 'height': it['h']}, 'no_background': it.get('nobg', True)}))
    else:
        if not os.path.exists(f"{D}/{it['from']}.png"): log('skip', it['id']); continue
        src = Image.open(f"{D}/{it['from']}.png").convert('RGBA')
        ims = images(post('/animate-with-text-v3', {'first_frame': b64(src), 'action': it['action'], 'frame_count': it['frames'], 'no_background': True, 'enhance_prompt': True}))
        if ims:
            w, h = ims[0].size; sh = Image.new('RGBA', (w * len(ims), h))
            for i, f in enumerate(ims): sh.paste(f, (i * w, 0))
            sh.save(out); log('anim', it['id'], len(ims), w, h, 'was', bal); continue
    if not ims: log('none', it['id']); continue
    ims[0].save(out)
    for j, x in enumerate(ims[1:4]): x.save(f"{D}/{it['id']}_alt{j+1}.png")
    log(k, it['id'], ims[0].size, len(ims), 'was', bal)
log('balance after', requests.get(B + '/balance', headers=H, timeout=60).text[:300])
