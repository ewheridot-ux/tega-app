"""art for His Own Shadow: python3 bake.py. Takes the baked art of ../burst, adds the trees and two dyed watchmen. Only art we already own."""
import sys,json,re,colorsys; sys.path.insert(0,'../cast'); from lib import *
M=json.loads(re.search(r'\{.*\}',open('../burst/meta.js').read()).group(0)); O='../open/art/'
def save(nm,i,**k): i.quantize(255,method=Image.Quantize.FASTOCTREE,dither=0).save(f'art/{nm}.png',optimize=True); M[nm]=dict(w=i.width,h=i.height,**k)
for n in ('oak','pine','dead','stone'):
    i=op(O+n+'.png'); save(n,dim(i,1.1,(1.1,1,.8)),ax=i.width//2); save(n+'_d',dim(i,.6,(.7,.7,1.15)),ax=i.width//2)
def dye(i,f):
    a=np.array(i).astype(float)/255; o=a.copy()
    for y in range(a.shape[0]):
        for x in range(a.shape[1]):
            if a[y,x,3]>.3: h,s,v=colorsys.rgb_to_hsv(*a[y,x,:3]); o[y,x,:3]=colorsys.hsv_to_rgb(*f(h,s,v))
    return Image.fromarray((o*255).clip(0,255).astype(np.uint8))
red=lambda h,s,v:s>.45 and v>.25 and (h<.08 or h>.88)
for d in ('','_d'):
    g=op(f'art/guard{d}.png'); m=M['guard'+d]
    save('lamp_m'+d,dye(g,lambda h,s,v:(.13,.75,min(1,v*1.35)) if red(h,s,v) else (.11,.3,min(1,v*1.5))),n=8,ax=m['ax'])
    save('run'+d,dye(g,lambda h,s,v:(h,s,v) if red(h,s,v) else (.98,.62,min(1,v*1.5))),n=8,ax=m['ax'])
open('meta.js','w').write('const META='+json.dumps(M,separators=(',',':'))+';\n'); print({k:(M[k]['w'],M[k]['h']) for k in ('oak','pine','dead','stone','lamp_m','run')})
# you, rushing: the leaping punch we own, turned into lantern light
def body(i):   # only the biggest piece, so no loose specks
    a=np.array(i); on=a[...,3]>100; seen=np.zeros_like(on); best=None
    for y,x in zip(*np.nonzero(on)):
        if seen[y,x]: continue
        st=[(y,x)]; seen[y,x]=1; c=[]
        while st:
            p,q=st.pop(); c.append((p,q))
            for dy,dx in ((1,0),(-1,0),(0,1),(0,-1)):
                Y,X=p+dy,q+dx
                if 0<=Y<on.shape[0] and 0<=X<on.shape[1] and on[Y,X] and not seen[Y,X]: seen[Y,X]=1; st.append((Y,X))
        if best is None or len(c)>len(best): best=c
    o=np.zeros_like(a); 
    for y,x in best: o[y,x]=a[y,x] if not (a[y,x,:3].min()>225) else [244,236,210,255]
    return Image.fromarray(o)
F=[light(body(frame(RD+'mv_punch.png',k,96,96,5))) for k in (3,4,5,7,8)]; w=max(f.width for f in F); h=max(f.height for f in F); s=Image.new('RGBA',(w*5,h)); [s.paste(f,(k*w+(w-f.width)//2,h-f.height)) for k,f in enumerate(F)]; save('rush',s,n=5,ax=w//2)
open('meta.js','w').write('const META='+json.dumps(M,separators=(',',':'))+';\n'); print('rush',w,h)
