"""art for the raid trial, all of it already owned: python3 prep.py RD_DIR. Everything 0.6 of the road trial's size, so the camp feels wide. Draws nothing."""
import sys,json; from PIL import Image
O='../open/art/'; K=.6; meta={}; o=lambda f:Image.open(f).convert('RGBA')
def hard(i): i.putalpha(i.getchannel('A').point(lambda v:255 if v>110 else 0)); return i
def sz(i,k): return hard(i.resize((max(1,round(i.width*k)),max(1,round(i.height*k))),Image.LANCZOS))
def save(nm,i,**k): i.quantize(255,method=Image.Quantize.FASTOCTREE,dither=0).save(f'art/{nm}.png',optimize=True); meta[nm]=dict(w=i.width,h=i.height,**k)
def strip(n,f,w,k=K):
    i=o(f); c=i.width//w; p=[sz(i.crop((j*w,0,j*w+w,i.height)),k) for j in range(c)]; s=Image.new('RGBA',(p[0].width*c,p[0].height))
    for j,q in enumerate(p): s.paste(q,(j*q.width,0))
    save(n,s,n=c,cw=p[0].width,foot=s.getbbox()[3])
for n in 'stand walk hit'.split(): strip('me_'+n,O+f'me_{n}.png',160)
strip('guard',O+'guard.png',96); strip('captain',O+'guard.png',96,1); strip('fire',O+'fire.png',64,.8); strip('camp',O+'fire.png',64,.5)
for n,k in dict(oak=.62,pine=.55,tent=.7,wagon=.5,bar=.55,lamp=.6,stone=.42,fisher=.6,keeper=.6,i_wrench=1,i_lantern=1).items(): save(n,sz(o(O+n+'.png'),k))
i=hard(o(sys.argv[1]+'/jv_body1.png')); save('boss',i.crop(i.getbbox())); Image.open(O+'woods.png').save('art/woods.png')
open('meta.js','w').write('const META='+json.dumps(meta,separators=(',',':'))+';\n'); print(meta)
