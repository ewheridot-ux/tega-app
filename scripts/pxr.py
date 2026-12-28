"""b473: packs the Retro Diffusion pictures (branch art-places, sprites/rd/) into web/src/art/pxr.js.  python3 scripts/pxr.py DIR_WITH_SPRITES
Card backs cc_* (Dec 28: one big thing from an edge, calm color; back() adds the thin line), kept as cb_* in the app, road lands rl_*, steps rs_*, stands rp_*, gates rg_* (y = middle of the name board), chests ch_*, badges bd_*, dye jars dy_*, hits fx_* (strips of 96)."""
import sys,io,base64,json,os
from PIL import Image,ImageDraw
D=sys.argv[1]; O={}
def add(k,im,n=64,**x):
    q=im.convert('RGBA'); a=q.getchannel('A').point(lambda v:255 if v>110 else 0); q.putalpha(a)
    if a.getextrema()[0]==255: p=q.convert('RGB').quantize(n,dither=0)
    else: p=q.quantize(n,method=Image.Quantize.FASTOCTREE,dither=0)
    b=io.BytesIO(); p.save(b,'PNG',optimize=True); O[k]={'src':'data:image/png;base64,'+base64.b64encode(b.getvalue()).decode(),'w':im.width,'h':im.height,**x}
op=lambda n: Image.open(f'{D}/{n}.png').convert('RGBA')
crop=lambda i:i.crop(i.getbbox())
LINE=dict(classic='#e8a83a',frost='#a6d8ee',bloom='#ec74b0',ember='#f08a2c',harvest='#e8902e',night='#c8d0ea',neon='#2af0ff',gold='#ffd95a',town='#7a5230',vault='#4fe07a',twinsbg='#ff6a5a')
def back(k):
    im=op('cc_'+k); g=ImageDraw.Draw(im); w,h=im.size
    g.rectangle((0,0,w-1,h-1),outline='#0b0710'); g.rectangle((1,1,w-2,h-2),outline=LINE[k])
    for x,y in((1,1),(w-2,1),(1,h-2),(w-2,h-2)): im.putpixel((x,y),(11,7,16,255))
    return im
for k in LINE: add('cb_'+{'town':'map','twinsbg':'twins'}.get(k,k),back(k),96)
for i in range(1,11): add(f'rl_{i}',op(f'rl_{i}'),64); add(f'rs_{i}',crop(op(f'rs_{i}')),32); add(f'rp_{i}',crop(op(f'rp_{i}')),40)
Y={2:27,3:25,4:21,5:26,6:24,7:49,8:26,9:24,10:24}
for i,y in Y.items():
    im=op(f'rg_{i}'); b=im.getbbox(); add(f'rg_{i}',im.crop(b),48,y=y-b[1])
for k in '123': add('ch_'+k,crop(op('ch_'+k)),32)
for k in 'RELP': add('bd_'+k,crop(op('bd_'+k)),40)
for k in 'ember mint midnight sunset aurora prism'.split(): add('dy_'+k.capitalize(),crop(op('dy_'+k)),40)
for k,F in dict(sparks=[0,1,8,9,10,3,4],petals=[0,6,1,8,7,9,3],frost=[1,8,11,0,6,14,15],bolt=[2,3,6,0,8,9,1],meteor=[2,8]).items():
    im=op('fx_'+k); s=Image.new('RGBA',(96*len(F),96))
    for i,f in enumerate(F): s.paste(im.crop((f%4*96,f//4*96,f%4*96+96,f//4*96+96)),(i*96,0))
    add('fx_'+k,s,32,f=len(F))
s='/* b473: road lands, steps, stands, gates, card backs, dye jars, hits (Retro Diffusion, Dec 28; made by scripts/pxr.py) */\nwindow.PXR='+json.dumps(O,separators=(',',':'))+';\n'
open('web/src/art/pxr.js','w').write(s); print(len(s)//1024,'KB',len(O))
