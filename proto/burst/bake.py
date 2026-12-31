"""art for The Burst: python3 bake.py. Only art we already own: the painted grounds, the watchman, you, and the six class moves turned into lantern light."""
import sys,json; sys.path.insert(0,'../cast'); from lib import *
O='/home/claude/tega-app/proto/open/art/'; M={}
def save(nm,i,**k): i.quantize(255,method=Image.Quantize.FASTOCTREE,dither=0).save(f'art/{nm}.png',optimize=True) if i.mode=='RGBA' else i.quantize(200,dither=0).save(f'art/{nm}.png',optimize=True); M[nm]=dict(w=i.width,h=i.height,**k)
for n,k in (('woods',.95),('quarry',.6),('ruins',.8)):
    a=np.array(Image.open(f'{RD}ow_{n}.png').convert('RGB')).astype(float); g=(a@[.3,.59,.11])[...,None]
    save(n+'_d',Image.fromarray(np.clip((g*.55+a*.45)*np.array([.62,.62,1.0])*k,0,255).astype(np.uint8))); save(n+'_l',Image.fromarray(np.clip(a*np.array([1.2,1.02,.8]),0,255).astype(np.uint8)))
def strip(n,src,w,h,cols,cnt,f,**k):
    F=[f(frame(src,i,w,h,cols)) for i in range(cnt)]; x0=min(q.getbbox()[0] for q in F); x1=max(q.getbbox()[2] for q in F); y0=min(q.getbbox()[1] for q in F); y1=max(q.getbbox()[3] for q in F); s=Image.new('RGBA',((x1-x0)*cnt,y1-y0)); [s.paste(q.crop((x0,y0,x1,y1)),(i*(x1-x0),0)) for i,q in enumerate(F)]; save(n,s,n=cnt,ax=w//2-x0,**k)
def lit(i):   # keep the frame in place while it turns to light
    b=i.getbbox(); g=light(i); o=Image.new('RGBA',(i.width+8,i.height+8)); t=i.getchannel('A').point(lambda v:255 if v>100 else 0).getbbox(); o.paste(g,(t[0]+2,t[1]+2)); return o
for n,s in (('body',RD+'mv_punch2.png'),('mind',RD+'mm_sage.png'),('people',RD+'mm_star.png'),('rest',RD+'mm_monk.png'),('money',RD+'mm_tycoon.png'),('work',RD+'mm_maker.png')): strip('g_'+n,s,144,112,2,10,lit)
dk=lambda i:dim(i,1.15,(1,1,1.45))
for n,s,w,h,c in (('guard',LT+'guard.png',58,58,8),('cap',O+'guard.png',96,Image.open(O+'guard.png').height,8),('me',LT+'me_walk.png',96,56,8)):
    strip(n,s,w,h,c,8,lambda i:i)
    strip(n+'_d',s,w,h,c,8,dk)
for n in ('lantern','lamp'): i=op(LT+n+'.png'); save(n,i)
open('meta.js','w').write('const META='+json.dumps(M,separators=(',',':'))+';\n'); print({k:(v['w'],v['h'],v.get('ax')) for k,v in M.items()})
