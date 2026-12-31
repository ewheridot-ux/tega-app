"""art for the swing trial, all already owned: python3 prep.py SPRITES_DIR"""
import sys,json; from PIL import Image
S=sys.argv[1]; meta={}; o=lambda f:Image.open(f).convert('RGBA')
def hard(i): i.putalpha(i.getchannel('A').point(lambda v:255 if v>110 else 0)); return i
def sz(i,k): return hard(i.resize((max(1,round(i.width*k)),max(1,round(i.height*k))),Image.LANCZOS))
def save(nm,i,**k): i.quantize(255,method=Image.Quantize.FASTOCTREE,dither=0).save(f'art/{nm}.png',optimize=True); meta[nm]=dict(w=i.width,h=i.height,**k)
def strip(n,f,w,k):
    i=o(f); c=i.width//w; p=[sz(i.crop((j*w,0,j*w+w,i.height)),k) for j in range(c)]; s=Image.new('RGBA',(p[0].width*c,p[0].height))
    for j,q in enumerate(p): s.paste(q,(j*q.width,0))
    save(n,s,n=c,cw=p[0].width,foot=s.getbbox()[3])
A='../open/art/'
for n in 'stand walk hit dig'.split(): strip('me_'+n,A+f'me_{n}.png',160,.6)
strip('guard',A+'guard.png',96,.6); strip('crow',A+'crow.png',48,.75)
save('lamp',sz(o(A+'lamp.png'),.6)); save('gate',sz(o(A+'gate.png'),.9)); save('lantern',sz(o(A+'i_lantern.png'),.4)); save('oil',sz(o(A+'i_lantern.png'),1))
Image.open(S+'/rd/jr_t_b2.png').convert('RGB').crop((0,0,234,400)).quantize(200,dither=0).save('art/bg0.png',optimize=True)
for i,n in enumerate((1,3,5,8,2,6)): Image.open(S+f'/rd/rl_{n}.png').convert('RGB').quantize(200,dither=0).save(f'art/bg{i+1}.png',optimize=True)
open('meta.js','w').write('const META='+json.dumps(meta,separators=(',',':'))+';\n'); print(meta)
