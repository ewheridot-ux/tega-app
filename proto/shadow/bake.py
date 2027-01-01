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
    save('run'+d,dye(g,lambda h,s,v:(h,s,v) if red(h,s,v) else (.42,.55,min(1,v*1.55))),n=8,ax=m['ax'])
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
# you, smoother and your own size: all ten frames of the leap at half scale in light, your walk in light, and your walk as a shadow
def tone(a,st): L=(a[...,0]*.3+a[...,1]*.59+a[...,2]*.11)/255; on=a[...,3]>110; L=np.clip(L/max(.01,np.percentile(L[on],97)),0,1); q=np.clip((L**.8*len(st)*.999).astype(int),0,len(st)-1); o=np.zeros(a.shape,np.uint8); o[...,:3]=np.array(st)[q]; o[...,3]=np.where(on,255,0); return o,on
def rim(o,on,c):
    e=np.zeros_like(on)
    for dy,dx in ((1,0),(-1,0),(0,1),(0,-1)): e|=np.roll(np.roll(on,dy,0),dx,1)
    o[e&~on]=c; return Image.fromarray(o)
GOLD=[(150,74,24),(206,118,34),(250,178,62),(255,222,128),(255,247,212)]; DUSK=[(10,5,22),(22,10,46),(40,20,80),(70,40,130)]
def half(i):
    a=np.array(body(i)).astype(float); h,w=a.shape[:2]; a=a.reshape(h//2,2,w//2,2,4); al=a[...,3:]/255; n=al.sum((1,3)); c=(a[...,:3]*al).sum((1,3))/np.maximum(n,.01); return np.dstack([c,np.where(n[...,0]>=2,255,0)])
def pad(a): return np.pad(a,((2,2),(2,2),(0,0)))
F=[pad(half(frame(RD+'mv_punch.png',k,96,96,5))) for k in range(10)]; s=Image.new('RGBA',(52*10,52)); feet=[max(np.nonzero(f[...,3])[0]) for f in F]
for k,f in enumerate(F): s.paste(rim(*tone(f,GOLD),(255,240,170,255)),(k*52,49-int(feet[k]) if k not in (4,5) else 49-int(max(feet))))
save('hero',s,n=10,ax=26); del M['rush']
def strip2(nm,src,st,c):
    i=op(f'art/{src}.png'); n=M[src].get('n',8); w=i.width//n; o=Image.new('RGBA',(i.width,i.height))
    for k in range(n): o.paste(rim(*tone(np.array(i.crop((k*w,0,(k+1)*w,i.height))).astype(float),st),c),(k*w,0))
    save(nm,o,n=n,ax=M[src]['ax'])
strip2('me_l','me',GOLD,(255,240,170,255)); strip2('me_s','me',DUSK,(150,90,240,255)); strip2('guard_s','guard',DUSK,(120,60,220,255)); strip2('cap_s','cap',DUSK,(120,60,220,255))
RED=[(70,8,22),(140,18,38),(214,40,56),(255,120,110)]; strip2('guard_r','guard',RED,(255,190,170,255)); strip2('cap_r','cap',RED,(255,190,170,255))
for n in list(M):
    if n.startswith('g_'): del M[n]
open('meta.js','w').write('const META='+json.dumps(M,separators=(',',':'))+';\n')
import os; [os.remove(f'art/{f}') for f in os.listdir('art') if f[:-4] not in M and not f.startswith('c')]
Z=Image.new('RGB',(1100,330),(60,50,80)); y=0
for n in ('hero','me_l','me_s','guard_s'): i=op(f'art/{n}.png'); Z.paste(i,(0,y),i); y+=70
Z.resize((2200,660),0).save('/home/claude/open/look/p1.png')
