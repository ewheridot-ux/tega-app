from PIL import Image
import numpy as np, cv2, json
S='/tmp/art-wt/sprites/'; N=80; OX,OY=7,15
def load(p): return np.array(Image.open(S+p+'.png').convert('RGBA'))
def place(c,dx=OX,dy=OY):
    o=np.zeros((N,N,4),'uint8'); ys,xs=np.where(c[...,3]>90)
    for y,x in zip(ys,xs):
        if 0<=y+dy<N and 0<=x+dx<N: o[y+dy,x+dx]=c[y,x]
    return o
def ch(c): return [c[...,i].astype(int) for i in range(3)]
base=load('dx_mb2'); B=place(base)
def hairlayer(p):
    c=load(p); r,g,b=ch(c); a=c[...,3]>90; mag=a&(r>g*1.7)&(b>g*1.4)&(r>70); mag|=a&(r>g*2.2)&(b>g*1.6)&(r>45); k=mag.astype('uint8'); near=cv2.dilate(k,np.ones((3,3),'uint8'))>0; diff=(np.abs(c.astype(int)-base.astype(int)).sum(2)>40)|(base[...,3]<90); dark=a&(c[...,:3].max(2)<62)
    brow=np.zeros_like(mag); brow[14:18,26:42]=1; bb=(base[...,0].astype(int)>200)&(base[...,1]<90)
    keep=(mag&~(bb&brow&~diff))|(near&dark&diff)
    gre=a&(g>r*1.15)&(g>b*1.15); up=(np.arange(64)[:,None]<15)|((np.arange(64)[:,None]<30)&(np.arange(64)[None,:]<25)); keep|=a&diff&~gre&up
    n,lab,st,_=cv2.connectedComponentsWithStats(keep.astype('uint8'),connectivity=8)
    for q in range(1,n):
        if st[q,4]<9: keep[lab==q]=0
    hole=(base[...,3]>90)&(c[...,3]<90)&up; o=c.copy(); o[~keep]=0; o[hole]=(92,14,74,255); return place(o)
H={'swept':hairlayer('dx_m0'),'fade':hairlayer('dh_fade'),'afro':hairlayer('dh_afro'),'curls':hairlayer('dh_curls'),'locs':hairlayer('dh_locs'),'braids':hairlayer('dh_braids'),'long':hairlayer('dh_long'),'bob':hairlayer('dh_bob'),'pony':hairlayer('dh_pony'),'puffs':hairlayer('dh_puffs')}
_c=H['curls']; _m=(_c[...,3]>90).astype('uint8'); _f=(cv2.morphologyEx(_m,cv2.MORPH_CLOSE,np.ones((7,7),'uint8'))>0)&(_m==0); _g=load('dh_curls'); _face=place(_g); _r,_gg,_b=ch(_face); _f&=~((_face[...,3]>90)&(_gg>_r)&(_gg>_b)&(np.arange(N)[:,None]>27)&(np.arange(N)[None,:]<46)); _c[_f]=(120,14,92,255)  # fill curls
INK=(38,0,48,255)
def blank(): return np.zeros((N,N,4),'uint8')
def R(o,x,y,w,h,c): o[y:y+h,x:x+w]=(*c,255) if len(c)==3 else c
def rows(o,y,spans,c):   # one span a row
    for i,s in enumerate(spans):
        if s: o[y+i,s[0]:s[1]+1]=(*c,255) if len(c)==3 else c
def outline(o):
    m=o[...,3]>90; e=(cv2.dilate(m.astype('uint8'),np.array([[0,1,0],[1,1,1],[0,1,0]],'uint8'))>0)&~m; o[e]=INK; return o
# buzz: the scalp itself in hair colour, with a hairline
bz=blank(); r,g,b=ch(B); gr=(B[...,3]>90)&(g>r*1.4)&(g>b*1.6)
for y in range(17,37):
    for x in range(24,50):
        if gr[y,x] and (y<27 or (y<36 and x<30 and not (y>32 and x<27))) and not (y>24 and x>44) : v=g[y,x]; bz[y,x]=(int(60+v*.36),12,int(48+v*.28),255)
H['buzz']=bz
# ---------- hats: 25-48 is the head, 18 its top, 30 the brows
def dome(y0,c,hi,lo,w=0):
    o=blank(); sp=[(32,41),(29,44),(27,46),(26,47),(25,48),(25,48),(24,49),(24,49),(24,49),(24,49),(24,49)]; rows(o,y0,[(a-w,b+w) for a,b in sp],c); rows(o,y0,[(a-w,a-w+3+i//3) for i,(a,b) in enumerate(sp)],lo); rows(o,y0+1,[(38,41),(37,42),(38,41)],hi); return o
T={}
o=dome(16,(214,72,52),(255,140,110),(150,40,40)); R(o,24,25,26,4,(250,236,214)); R(o,24,28,26,1,(200,180,170)); [R(o,x,25,1,3,(214,198,186)) for x in range(26,50,3)]; R(o,34,12,6,5,(250,236,214)); R(o,34,15,6,2,(210,190,180)); T['beanie']=[outline(o),29,'trim','']
o=dome(17,(48,106,190),(110,170,240),(28,64,124)); R(o,24,26,26,2,(28,64,124)); R(o,42,27,14,2,(48,106,190)); R(o,42,29,13,1,(28,64,124)); R(o,34,20,6,5,(250,240,220)); R(o,36,21,2,3,(48,106,190)); R(o,36,16,2,1,(110,170,240)); T['cap']=[outline(o),28,'trim','']
o=blank(); G,GH,GD=(248,190,54),(255,240,150),(186,116,20); R(o,27,18,20,6,G); R(o,27,18,3,6,GD); R(o,38,18,5,5,GH); R(o,27,23,20,1,GD); [ (R(o,x,13,3,5,G),R(o,x+1,11,1,2,GH)) for x in (27,35,44)]; [R(o,x,15,2,3,G) for x in (31,40)]; R(o,36,19,3,3,(220,50,60)); R(o,30,20,2,2,(70,150,240)); R(o,43,20,2,2,(70,150,240)); T['crown']=[outline(o),0,'','Beat the Night Spider']
o=blank(); R(o,25,25,24,3,(220,60,50)); R(o,25,27,24,1,(150,36,36)); R(o,34,25,5,3,(250,240,220)); T['headband']=[outline(o),0,'','']
o=blank(); C1,C2=(58,64,84),(110,122,150); rows(o,15,[(31,42),(28,45)],C1); rows(o,17,[(26,28),(25,27),(24,26),(24,26),(24,26),(24,26),(24,26)],C1); rows(o,17,[(45,47),(46,48),(47,49),(47,49),(47,49),(47,49)],C1); R(o,32,15,8,1,C2); R(o,22,26,7,11,(236,96,40)); R(o,22,26,2,11,(170,58,24)); R(o,25,28,3,6,(255,170,110)); R(o,48,25,3,9,(236,96,40)); T['phones']=[outline(o),0,'','Beat the Gold Slime']
o=blank(); [R(o,x,24,2,2,(64,120,60)) for x in range(25,49,3)]; [ (R(o,x,y,4,4,c),R(o,x+1,y+1,2,2,(255,226,120))) for x,y,c in ((25,22,(255,255,255)),(30,20,(255,140,170)),(35,19,(255,255,255)),(40,20,(120,170,255)),(45,22,(255,140,170)))]; T['flowers']=[outline(o),0,'','']
o=blank(); W1,WH,WD=(52,62,150),(110,128,224),(30,34,92); rows(o,2,[(41,43),(39,43),(37,43),(36,43),(35,43),(34,43),(33,43),(32,43),(31,44),(30,44),(30,45),(29,45),(28,46),(28,46),(27,47),(27,47),(26,47),(26,48),(26,48),(26,48),(25,48),(25,48),(25,48)],W1); rows(o,6,[(35,36),(34,35),(33,34),(32,33),(31,33),(30,32),(30,31),(29,31),(28,31),(28,30),(27,30),(27,30),(26,29),(26,29),(26,29),(25,28),(25,28)],WD); R(o,19,25,36,3,W1); R(o,19,27,36,1,WD); R(o,26,22,22,3,G); R(o,36,12,3,3,G); R(o,41,17,2,2,G); R(o,33,18,2,2,G); T['wizard']=[outline(o),28,'trim','Beat the Fog']
o=blank(); [ (rows(o,10,[(x+2,x+3),(x+1,x+4),(x+1,x+5),(x,x+6),(x,x+6),(x,x+6),(x,x+6)],(70,60,84)),rows(o,13,[(x+2,x+3),(x+2,x+4),(x+2,x+4)],(250,150,170))) for x in (27,40)]; T['ears']=[outline(o),0,'','']
o=blank(); rows(o,9,[(31,42),(28,45),(27,46),(28,45),(31,42)],GH); rows(o,10,[(32,41),(30,43),(32,41)],(0,0,0,0)); R(o,30,13,13,1,G); T['halo']=[o,0,'','Win with a Full day']
o=dome(16,(206,44,50),(255,120,110),(140,24,40)); rows(o,10,[(26,33),(24,36),(23,38),(23,40),(24,42),(26,43)],(206,44,50)); R(o,18,14,7,7,(255,250,240)); R(o,18,19,7,2,(214,206,214)); R(o,23,25,28,4,(255,250,240)); R(o,23,28,28,1,(214,206,214)); T['santa']=[outline(o),29,'trim','']
# ---------- faces, in the man's place; the woman's eyes sit two higher
Fc={}
o=blank(); [R(o,x,y,1,1,(190,120,95)) for x,y in ((31,38),(33,39),(35,38),(41,38),(43,39),(45,38))]; Fc['freckles']=o
o=blank(); R(o,31,38,4,2,(255,130,130,255)); R(o,43,38,3,2,(255,130,130,255)); Fc['blush']=o
MG=lambda v:(int(60+v*.7),12,int(48+v*.55))
o=blank(); rows(o,36,[(30,31),(30,32),(30,34),(30,36),(31,36),(32,47),(33,47),(34,46),(36,45)],MG(90)); R(o,36,39,9,2,MG(90)); R(o,38,41,4,1,(90,40,70)); R(o,31,39,3,2,MG(150)); Fc['beard']=o
o=blank(); R(o,37,39,8,1,MG(90)); R(o,36,40,2,1,MG(90)); R(o,44,40,2,1,MG(90)); R(o,38,42,5,2,MG(90)); Fc['goatee']=o
def ring(o,x,y,w,h,c,f=None):
    if f: R(o,x,y,w,h,f)
    R(o,x+1,y,w-2,1,c); R(o,x+1,y+h-1,w-2,1,c); R(o,x,y+1,1,h-2,c); R(o,x+w-1,y+1,1,h-2,c)
o=blank(); ring(o,31,31,10,9,G); ring(o,42,31,7,9,G); R(o,28,34,3,1,G); Fc['glasses']=o
o=blank(); R(o,31,32,10,6,(30,26,40)); R(o,42,32,7,6,(30,26,40)); R(o,41,33,1,1,(30,26,40)); R(o,27,33,4,1,(30,26,40)); R(o,33,33,3,2,(120,130,170)); R(o,43,33,2,2,(120,130,170)); Fc['shades']=o
o=blank(); R(o,32,32,8,7,(30,26,40)); rows(o,24,[(46,47),(45,46),(43,45),(42,43),(40,42),(39,40),(38,39),(37,38)],(30,26,40)); R(o,28,33,4,1,(30,26,40)); R(o,33,33,3,1,(80,76,100)); Fc['patch']=o
o=blank(); R(o,30,37,6,1,(220,50,50)); R(o,31,39,5,1,(250,240,220)); R(o,43,37,5,1,(220,50,50)); R(o,43,39,4,1,(250,240,220)); Fc['paint']=o
o=blank(); R(o,32,37,1,5,G); R(o,30,39,5,1,G); R(o,31,38,3,3,G); R(o,32,39,1,1,GH); Fc['mark']=o
if __name__=='__main__':
    F=[]; W=place(load('dx_fb'),5,15)
    for k,h in H.items(): c=B.copy(); m=h[...,3]>90; c[m]=h[m]; F.append(c)
    for k,(h,cut,_,_) in T.items():
        c=B.copy(); q=H['curls'].copy(); q[:cut]=0; m=q[...,3]>90; c[m]=q[m]; m=h[...,3]>90; c[m]=h[m]; F.append(c)
    for k,h in Fc.items():
        c=B.copy(); m=h[...,3]>90; c[m]=h[m]; F.append(c)
    z=2; C=11; o=Image.new('RGB',(C*(N*z+2),-(-len(F)//C)*(N*z+2)),(58,46,86))
    for i,f in enumerate(F): f=Image.fromarray(f).resize((N*z,N*z),0); o.paste(f,((i%C)*(N*z+2),(i//C)*(N*z+2)),f)
    o.save('/tmp/c.png')
