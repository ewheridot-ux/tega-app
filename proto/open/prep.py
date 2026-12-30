"""art for the open road trial: python3 prep.py RD_DIR ME_DIR. Trims the Retro Diffusion pictures, draws nothing."""
import sys,json,shutil
from PIL import Image
R,M=sys.argv[1:3]; o=lambda f:Image.open(f).convert('RGBA'); meta={}
def hard(im): im.putalpha(im.getchannel('A').point(lambda v:255 if v>110 else 0)); return im
def big(im):
    import numpy as np; from scipy import ndimage as nd
    a=np.array(im); l,n=nd.label(a[...,3]>0,np.ones((3,3)))
    for i in range(1,n+1):
        if (l==i).sum()<70: a[l==i]=0
    return Image.fromarray(a)
def small(im,k): return hard(im.resize((round(im.width*k),round(im.height*k)),Image.LANCZOS))
def save(nm,im,**k): im.quantize(255,method=Image.Quantize.FASTOCTREE,dither=0).save(f'art/{nm}.png',optimize=True); meta[nm]=dict(w=im.width,h=im.height,**k)
for n in 'woods river quarry ruins'.split(): Image.open(f'{R}/ow_{n}.png').convert('RGB').quantize(200,dither=0).save(f'art/{n}.png',optimize=True)
for n in 'oak pine dead lamp ore tent wagon gate stone bar boat fisher keeper'.split(): i=hard(o(f'{R}/op_{n}.png')); save(n,i.crop(i.getbbox()))
for s,N in (('it_all','trout cat moon perch boot page gold oil grill'),('it_tools','key bottle bait lantern shovel guitar wrench rod map')):
    i=hard(o(f'{R}/{s}.png'))
    for k,n in enumerate(N.split()): c=i.crop((k%3*64,k//3*64,k%3*64+64,k//3*64+64)); c=big(c); save('i_'+n,c.crop(c.getbbox()))
def strip(n,src,w,h,cols,cnt):
    i=hard(o(f'{R}/{src}.png')); s=Image.new('RGBA',(w*cnt,h))
    for k in range(cnt): s.paste(i.crop((k%cols*w,k//cols*h,k%cols*w+w,k//cols*h+h)),(k*w,0))
    b=s.getbbox(); save(n,s,n=cnt,foot=b[3])
strip('guard','wk_guard',96,96,4,8); strip('fire','fx_fire',64,64,4,16); strip('crow','an_crow',64,64,4,16)
i=small(o('art/crow.png'),.75); save('crow',i,n=16)
i=small(o('art/i_guitar.png'),.68); save('guitar',i)
for n in 'stand walk fish dig hit strum'.split(): i=o(f'{M}/me_{n}.png'); save('me_'+n,i,n=i.width//160)
i=o(f'{M}/warden_idle.png'); save('warden',i,n=9)
open('meta.js','w').write('const META='+json.dumps(meta,separators=(',',':'))+';\n'); print(meta)
