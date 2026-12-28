"""Retro Diffusion (b472): runs ci/retro/plan.json. Every job is priced first; the run stops before the plan's "max" dollars. Never prints the key.
A job whose picture already exists is skipped, so a rerun costs nothing."""
import base64,io,json,os,sys,time,uuid,requests
from PIL import Image
K=os.environ.get('RDKEY','').strip(); B='https://api.retrodiffusion.ai/v2/inferences'; H={'X-RD-Token':K}
if not K: print('KEY MISSING'); sys.exit(1)
P=json.load(open('ci/retro/plan.json')); os.makedirs('sprites/rd',exist_ok=True)
# Dec 28: no picture is paid for until the user's rules are answered in the plan
C=P.get('check') or {}; miss=[k for k in('user_words','changes_only','matches','not_turned_down','left_alone') if len(str(C.get(k,'')).strip())<15]
if miss: print('NOT RUN: plan.json "check" is missing',miss); sys.exit(1)
r=requests.get(B+'/credits',headers=H,timeout=60); print('balance',r.status_code,r.text[:200] if r.ok else r.json().get('detail','refused') if 'json' in r.headers.get('content-type','') else 'refused')
if not r.ok: sys.exit(1)
b64=lambda f: base64.b64encode(open(f,'rb').read()).decode()
def body(j):
    d={k:v for k,v in j.items() if k not in('name','refs','start')}; d.setdefault('num_images',1)
    if j.get('refs'): d['reference_images']=[b64(f'sprites/rd/{x}.png') for x in j['refs']]
    if j.get('start'): d['input_image']=b64(f"sprites/rd/{j['start']}.png")
    return d
J=[j for j in P['jobs'] if not os.path.exists(f"sprites/rd/{j['name']}.png")]; cost=0; good=[]
for j in J:
    r=requests.post(B,headers=H,json={**body(j),'check_cost':True},timeout=90)
    if not r.ok: print('price refused',j['name'],r.status_code,r.text[:300]); continue
    c=float(r.json().get('balance_cost') or 0); cost+=c; good.append(j); print('price',j['name'],c)
print('total',round(cost,2),'limit',P['max'])
if cost>P['max']: print('over the limit, nothing made'); sys.exit(1)
T=[]
for j in good:
    r=requests.post(B,headers={**H,'Idempotency-Key':str(uuid.uuid4())},json=body(j),timeout=120)
    if not r.ok: print('refused',j['name'],r.status_code,r.text[:300]); continue
    d=r.json(); T.append((j,d.get('task_id'),d))
    time.sleep(1)
for j,t,d in T:
    res=d if d.get('base64_images') else None; end=time.time()+600
    while not res and time.time()<end:
        q=requests.get(f'{B}/tasks/{t}',headers=H,timeout=60).json(); s=q.get('status')
        if s=='succeeded': res=q.get('result') or {}
        elif s=='failed': print('failed',j['name'],str(q.get('error'))[:300]); break
        else: time.sleep(3)
    for n,x in enumerate((res or {}).get('base64_images') or []):
        f=f"sprites/rd/{j['name']}{'' if n==0 else '_'+str(n+1)}.png"; raw=base64.b64decode(x); Image.open(io.BytesIO(raw)).save(f); print('made',f,Image.open(f).size,'cost',res.get('balance_cost'))
print('left',requests.get(B+'/credits',headers=H,timeout=60).json())
