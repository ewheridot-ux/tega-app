"""Rough card back levels (Dec 28): one() = A, deck() = B, scene() = C, cut from the Retro Diffusion paintings. Set D to sprites/rd/ of art-places; makes pg/*.png and sh.png."""
from PIL import Image,ImageDraw,ImageFilter
import numpy as np
from collections import deque
D='/home/claude/tega-app/sprites/rd/'
O='#0b0710'
def cut(k,poly):
    m=Image.open(D+f'cb_{k}.png').convert('RGBA'); a=Image.new('L',m.size,0); ImageDraw.Draw(a).polygon(poly,fill=255); m.putalpha(a); return m
def drop(m,test):
    "clears background reachable from the cut edge"
    p=m.load(); w,h=m.size; q=deque((x,y) for x in range(w) for y in range(h) if p[x,y][3] and any(not(0<=x+i<w and 0<=y+j<h) or p[x+i,y+j][3]==0 for i,j in((1,0),(-1,0),(0,1),(0,-1)))); seen=set(q)
    while q:
        x,y=q.popleft()
        if not test(*p[x,y][:3]): continue
        p[x,y]=(0,0,0,0)
        for i,j in((1,0),(-1,0),(0,1),(0,-1)):
            n=(x+i,y+j)
            if 0<=n[0]<w and 0<=n[1]<h and n not in seen and p[n][3]: seen.add(n); q.append(n)
    return m
lum=lambda r,g,b:.3*r+.59*g+.11*b
fire=drop(cut('classic',[(24,117),(25,109),(30,104),(36,102),(38,96),(41,93),(45,90),(47,88),(50,92),(54,94),(57,98),(58,103),(64,104),(70,109),(71,115),(66,120),(56,123),(40,123),(29,121)]),lambda r,g,b:False)
sun=drop(cut('ember',[(8,8),(88,8),(88,136),(8,136)]),lambda r,g,b:r<150)
FACE=[(27,37),(30,33),(34,44),(40,47),(44,40),(48,26),(52,40),(56,47),(62,44),(66,33),(69,37),(71,52),(73,60),(73,76),(70,85),(63,97),(55,104),(48,107),(41,104),(33,97),(26,85),(23,76),(23,60),(25,52)]
face=cut('ember',FACE)
pump=drop(cut('harvest',[(29,40),(31,33),(38,29),(45,29),(45,23),(50,19),(54,22),(52,29),(60,30),(65,37),(66,46),(62,54),(54,58),(42,58),(33,54),(29,47)]),lambda r,g,b:False)
ice=drop(cut('frost',[(41,40),(42,27),(46,23),(54,21),(62,26),(64,40),(62,52),(58,58),(53,62),(47,57),(43,50)]),lambda r,g,b:False)
def big(m):
    import cv2
    A=np.array(m); n,l,st,_=cv2.connectedComponentsWithStats((A[...,3]>0).astype('uint8'),connectivity=8); k=1+st[1:,4].argmax(); A[l!=k,3]=0; return Image.fromarray(A)
sun=big(sun)
S=dict(classic=(fire,'#2a1a4a','#3a2664','#ffcf4a'),frost=(ice,'#0f2747','#1a3a63','#c8f6ff'),ember=(sun,'#3a0c08','#561510','#ffb040'),harvest=(pump,'#3a1d3a','#4f2a4c','#ffb43c'))
crop=lambda m:m.crop(m.getbbox())
def flat(m,n):
    A=np.array(m); o=A[...,3]>0; px=A[o][:,:3]; strip=Image.fromarray(px[None],'RGB'); q=strip.quantize(n,method=Image.Quantize.MAXCOVERAGE,dither=0).convert('RGB'); q=q if n>14 else strip.quantize(n,method=Image.Quantize.MEDIANCUT,kmeans=3,dither=0).convert('RGB'); A[o,:3]=np.array(q)[0]; return Image.fromarray(A)
def edge(m,c=O):
    b=Image.new('RGBA',(m.width+2,m.height+2)); a=m.getchannel('A'); s=Image.new('RGBA',m.size,c); s.putalpha(a)
    for i,j in((0,1),(2,1),(1,0),(1,2)): b.alpha_composite(s,(i,j))
    b.alpha_composite(m,(1,1)); return b
def frame(c,rim,g,t=1):
    d=ImageDraw.Draw(c); w,h=c.size
    d.rectangle((0,0,w-1,h-1),outline=O); d.rectangle((t,t,w-1-t,h-1-t),outline=rim,width=t); 
    for x,y in((0,0),(w-1,0),(0,h-1),(w-1,h-1)): c.putpixel((x,y),(0,0,0,0))
def one(k):
    m,b1,b2,ac=S[k]; m=face if k=='ember' else m; c=Image.new('RGBA',(60,90),b1); e=edge(crop(flat(m,12)))
    if e.width>56: # the sun: keep the face, short rays
        q=m.crop((22,26,74,112)); q=flat(q,10); e=q.crop((4,0,48,86))
        mask=Image.new('L',q.size,0); ImageDraw.Draw(mask).ellipse((1,4,43,82),fill=255)
        e=q.copy(); from PIL import ImageChops
        e.putalpha(ImageChops.multiply(q.getchannel('A'),mask)); e=edge(crop(e))
    c.alpha_composite(e,((60-e.width)//2,(90-e.height)//2)); frame(c,ac,b1); return c
def deck(k):
    m,b1,b2,ac=S[k]; m=face if k=='ember' else m; c=Image.new('RGBA',(96,144),b1); d=ImageDraw.Draw(c)
    for y in range(144):
        for x in range(96):
            u,v=(x-48)%16,(y-72)%16; q=abs(u-8)+abs(v-8)
            if q==8: c.putpixel((x,y),tuple(int(b2[i:i+2],16) for i in(1,3,5))+(255,))
            if q<=1: c.putpixel((x,y),tuple(int(b2[i:i+2],16) for i in(1,3,5))+(255,))
    R=40 if k=='ember' else 33; pts=[(48,72-R-9),(48+R,72),(48,72+R+9),(48-R,72)]
    d.ellipse((48-R,72-R,48+R,72+R),fill=O); d.ellipse((48-R+2,72-R+2,48+R-2,72+R-2),fill=ac); d.ellipse((48-R+4,72-R+4,48+R-4,72+R-4),fill=b1)
    e=edge(crop(flat(m,10)))
    if e.width>99: q=m.crop((22,26,74,112)); q=flat(q,10); mask=Image.new('L',q.size,0); ImageDraw.Draw(mask).ellipse((2,14,50,70),fill=255); from PIL import ImageChops; q.putalpha(ImageChops.multiply(q.getchannel('A'),mask)); e=edge(crop(q))
    c.alpha_composite(e,((96-e.width)//2,(144-e.height)//2)); frame(c,ac,b1,2); d.rectangle((6,6,89,137),outline=b2); return c
bust=dict(classic=None,
 frost=[(18,100),(16,72),(18,52),(19,40),(25,33),(32,36),(38,44),(41,40),(42,27),(46,23),(54,21),(62,26),(64,40),(70,36),(78,38),(80,52),(82,70),(82,92),(76,104),(30,104)],
 ember=None,
 harvest=[(0,15),(8,4),(30,1),(64,1),(84,9),(92,20),(84,18),(66,10),(46,10),(26,15),(16,21),(14,27),(20,41),(27,47),(30,54),(30,32),(38,28),(45,28),(45,21),(50,19),(54,22),(52,29),(60,30),(65,37),(66,46),(64,53),(74,58),(80,72),(83,92),(76,100),(22,100),(17,88),(18,62),(16,50),(10,28),(3,28)])
def scene(k):
    m,b1,b2,ac=S[k]; c=Image.new('RGBA',(96,144),b1); d=ImageDraw.Draw(c); src=Image.open(D+f'cb_{k}.png').convert('RGBA')
    if k=='classic':
        for x,y in((12,24),(23,29),(35,32),(48,34),(61,32),(73,29),(84,24)):
            d.ellipse((x-6,y+20,x+6,y+32),fill=b2); d.ellipse((x-3,y+23,x+3,y+29),fill='#ffe9a0'); d.rectangle((x-2,y+20,x+2,y+22),fill='#8a5a2a')
        P=[(3,38)]+[(12,43),(23,48),(35,51),(48,53),(61,51),(73,48),(84,43)]+[(92,38)]; d.line(P,fill='#8a5a2a')
        e=edge(flat(crop(fire),14)); c.alpha_composite(e,((96-e.width)//2,86))
    elif k=='ember': e=flat(sun,14); c.alpha_composite(e,(0,0))
    else:
        d.ellipse((12,22,84,94),fill=b2); e=cut(k,bust[k]); e=drop(e,lambda r,g,b:r>120 and r-b>70) if k=='harvest' else e; e.alpha_composite(pump) if k=='harvest' else 0; e=edge(flat(big(e),20)); c.alpha_composite(e,(0,20 if k=='harvest' else 18)); y=e.getbbox()[3]+(20 if k=='harvest' else 18)-3
        d=ImageDraw.Draw(c); d.rectangle((0,y,96,144),fill=O if k=='x' else b1); d.line((10,y,85,y),fill=ac); d.line((22,y+5,73,y+5),fill=b2); d.line((34,y+10,61,y+10),fill=b2)
    frame(c,ac,b1,2); return c
if __name__=='__main__':
    K=list(S); sh=Image.new('RGB',(4*300,3*440),'#15101c')
    for i,k in enumerate(K):
        a=one(k); a.save(f'pg/one_{k}.png'); b=deck(k); b.save(f'pg/deck_{k}.png')
        sh.paste(a.resize((300,450),0).convert('RGB').resize((288,432)),(i*300,0)); sh.paste(b.resize((288,432),0).convert('RGB'),(i*300,440))
        z=scene(k); z.save(f'pg/scene_{k}.png'); sh.paste(z.resize((288,432),0).convert('RGB'),(i*300,880))
    sh.save('sh.png')
