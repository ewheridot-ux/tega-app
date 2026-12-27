"""Everything you can put on (b463): hats and wraps, glasses, marks, jewellery. Drawn on the man's face; the app moves face things two up for the woman.
Pixels of pure magenta take the colour you pick; everything else stays as it is."""
from engine import N,xx,yy,LX,LY
import numpy as np
INK=(0,0,0,255)
class W:
    def __init__(s): s.o=np.zeros((N,N,4),'uint8')
    def px(s,m,c): 
        s.o[m]=(*c,255) if len(c)==3 else c; return s
    def rect(s,x,y,w,h,c): return s.px((xx>=x)&(xx<x+w)&(yy>=y)&(yy<y+h),c)
    def vol(s,m,cx,cy,rx,ry,c=None,k=.36,base=.55,tex=None):
        """a lit, rounded piece. c = its colour, or none for the colour you pick"""
        v=base+k*((xx-cx)/rx*LX+(yy-cy)/ry*LY)
        if tex is not None: v=v+tex
        v=np.floor(np.clip(v,0,.999)*6)/5
        if c is None: a=50+v*195; R=np.stack([a,a*0,a],-1)
        else:
            c=np.array(c,float); R=np.where(v[...,None]<.5,c*(.42+v[...,None]*1.16),c+(255-c)*((v[...,None]-.5)*1.1))
        s.o[m,:3]=np.clip(R,0,255)[m]; s.o[m,3]=255; return s
    def ell(s,cx,cy,rx,ry,c=None,cut=None,**k): m=((xx-cx)/rx)**2+((yy-cy)/ry)**2<=1; m=m if cut is None else m&cut; return s.vol(m,cx,cy,rx,ry,c,**k)
    def line(s,p,c,w=.7):
        for (x0,y0),(x1,y1) in zip(p,p[1:]):
            n=int(max(abs(x1-x0),abs(y1-y0))*2)+1
            for i in range(n+1): u=i/n; s.px((np.abs(xx-(x0+(x1-x0)*u))<w)&(np.abs(yy-(y0+(y1-y0)*u))<w),c)
        return s
    def out(s,ink=1):
        if ink: m=s.o[...,3]>0; d=(np.roll(m,1,0)|np.roll(m,-1,0)|np.roll(m,1,1)|np.roll(m,-1,1))&~m; s.o[d]=(24,8,30,255)
        return s.o
G,GH,GD=(248,190,54),(255,240,160),(170,100,20)
T={}; Fc={}; M={}; J={}
def add(D,k,n,o,*a): D[k]=(n,o,*a)
hd=lambda y0,y1,g=1: (((xx-36.5)/(12+g))**2+((yy-29.5)/(12+g))**2<=1.0)&(yy>=y0)&(yy<=y1)
def dome(w,y1=27,g=1.6,c=None,**k): m=(((xx-36.6)/(12+g))**2+((yy-28.6)/(11.4+g))**2<=1)&(yy<=y1); return w.vol(m,36.6,25,12+g,10,c,**k)
# ---- hats. last number = the hair above this line is tucked in (99 = all of it)
w=W(); dome(w,27,2,tex=np.where((xx%3)<1,-.14,.03)); w.vol((xx>=23)&(xx<=50)&(yy>=24)&(yy<=28),36.5,26,14,4,tex=np.where((xx%2)<1,-.12,.08)); w.ell(36,13.6,4,3.6,(250,240,226),tex=np.where(((xx+yy)%3)<1,-.15,0)); add(T,'beanie','Beanie',w.out(),28)
w=W(); dome(w,26,1.6); w.vol((xx>=40)&(xx<=57)&(yy>=25)&(yy<=27.6+(xx-40)*.04),48,25,10,3,base=.42); w.vol((xx>=23)&(xx<=48)&(yy>=25)&(yy<=27),36,26,13,2,base=.3); w.rect(35,15,3,1,(250,240,226)); w.ell(41.6,21,3,2.8,(250,240,226)); add(T,'cap','Cap',w.out(),27)
w=W(); dome(w,26,1.6); w.vol((xx>=15)&(xx<=31)&(yy>=25)&(yy<=27.6),24,25,10,3,base=.4); w.vol((xx>=26)&(xx<=50)&(yy>=25)&(yy<=26.6),36,26,13,2,base=.3); w.rect(30,22,8,1,(250,240,226)); add(T,'snap','Cap, backwards',w.out(),27)
w=W(); m=(((xx-36.6)/13.4)**2+((yy-27)/12)**2<=1)&(yy<=25); w.vol(m,36.6,20,13,9); w.vol((yy>=25)&(yy<=30)&(np.abs(xx-36.5)<=13+(yy-25)*1.0),36.5,26,18,5,base=.46); w.rect(23,24,27,1,(20,10,30)); add(T,'bucket','Bucket hat',w.out(),29)
w=W(); w.ell(34,20.4,17,6.6); w.vol((xx>=24)&(xx<=49)&(yy>=24)&(yy<=26.4),36,25,13,2,base=.28); w.rect(33,12,2,2,(60,20,60)); add(T,'beret','Beret',w.out(),26)
w=W(); m=(np.abs(xx-36.5)<=9.4-np.clip((20-yy),0,9)*.12)&(yy>=12)&(yy<=25)&~((yy<14)&(np.abs(xx-36.5)<3)); w.vol(m,36.5,18,10,8); w.vol((yy>=24.4-np.abs(xx-36.5)**2*.012)&(yy<=27.6-np.abs(xx-36.5)**2*.013)&(np.abs(xx-36.5)<=20),36.5,25,20,4,base=.46); w.rect(27,22,20,2,(70,36,20)); w.rect(40,22,3,2,G); add(T,'cowboy','Cowboy hat',w.out(),27)
w=W(); q=np.where(((xx+yy)%3)<1,-.14,.05); w.vol(hd(16,25),36.5,20,12,8,(232,196,110),tex=q); w.vol((((xx-36.5)/21)**2+((yy-26)/3.6)**2<=1),36.5,25,21,5,(232,196,110),tex=q); w.vol((xx>=25)&(xx<=48)&(yy>=22)&(yy<=24),36.5,23,12,2); add(T,'straw','Straw hat',w.out(),28)
w=W(); w.vol((xx>=28)&(xx<=45)&(yy>=8)&(yy<=24),36.5,14,10,12); w.vol((np.abs(xx-36.5)<=15)&(yy>=24)&(yy<=26),36.5,25,15,2,base=.42); w.rect(28,21,18,3,(210,60,70)); add(T,'tophat','Top hat',w.out(),26)
w=W(); w.vol(hd(16,26,1.4)&(yy<=26.5),36.5,22,13,9,tex=np.where((np.abs((xx-24)*.5-(yy-20))%4)<1,-.16,.03)); w.vol((xx>=23)&(xx<=50)&(yy>=24)&(yy<=26.6),36.5,25,13,3,base=.4); w.vol((np.abs((yy-28)-(24-xx)*.5)<1.6)&(xx>=15)&(xx<=24),19,30,5,4); w.vol((np.abs((yy-31)-(24-xx)*1.2)<1.8)&(xx>=18)&(xx<=24),20,34,5,4,base=.42); [w.rect(x,y,1,1,(255,250,240)) for x,y in ((29,22),(34,19),(39,22),(44,20),(32,25),(42,25))]; add(T,'bandana','Bandana',w.out(),27)
w=W(); w.vol(hd(16,32,1.2)&(yy<=np.where(xx<31,32,25.4)),36.5,23,13,9,tex=np.where(np.abs(xx-37-(yy-18)*.2)<.7,-.2,.03)); w.vol((np.abs((yy-33)-(26-xx)*1.6)<2.4)&(xx>=20)&(xx<=26)&(yy<46),22,38,4,6,base=.45); add(T,'durag','Durag',w.out(),99)
fold=lambda a,b,p:np.where((((xx-30)*a+(yy-20)*b)%p)<1.1,-.2,.05)
w=W(); w.vol(((((xx-36.4)/14.6)**2+((yy-20)/10)**2<=1)|hd(16,28,1.6)&(xx<32))&(yy<=np.where(xx>32,26-(xx-32)*.02,31)),36,19,15,10,tex=np.where(((np.hypot(xx-40,(yy-30)*1.5))%4.4)<1.2,-.2,.05)); w.vol((np.abs(xx-41)<2.4)&(yy>=12)&(yy<=25),41,18,3,8,base=.6); add(T,'turban','Turban',w.out(),99)
w=W(); w.vol((((xx-35.4)/14.4)**2+((yy-17)/11.4)**2<=1)&(yy<=26)|hd(18,31,1.4)&(xx<30.6),35.4,17,15,11,tex=fold(.6,1.2,4.6)); w.ell(43,12.4,5.4,4.6,base=.6,tex=fold(1,-.6,3.6)); w.ell(37,10,4.2,4.2,base=.56,tex=fold(1,.8,3.4)); w.vol((yy>=22)&(yy<=25)&(xx>=25)&(xx<=49),36,23,13,3,G,base=.5,tex=np.where((xx%4)<1,-.3,0)); add(T,'wrap','Head wrap',w.out(),99)
# hijab: the face stays open, everything else is cloth, and it falls over the chest
face=(((xx-39.8)/8.9)**2+((yy-33.4)/9.9)**2<=1); cl=((((xx-36.4)/14.6)**2+((yy-30)/14.6)**2<=1)|((yy>=38)&(yy<=47.4-np.abs(xx-37)*.22)&(np.abs(xx-36.6)<=11.6+(yy-38)*.36)))&~face
w=W(); w.vol(cl,36,30,16,17,tex=np.where(np.abs(((np.hypot(xx-40,yy-33))%4.2)-1)<.6,-.14,.03)); r=(((xx-39.8)/9.7)**2+((yy-33.4)/10.7)**2<=1)&~face; w.vol(r,40,33,10,11,base=.36); add(T,'hijab','Hijab',w.out(),99)
w=W(); w.vol((((xx-33)/7.6)**2+((yy-20.6)/4.2)**2<=1)&(yy<=21.4),33,18,8,4,tex=np.where((xx%3)<1,-.12,.03)); add(T,'kippah','Kippah',w.out(),0)
w=W(); w.vol((xx>=24)&(xx<=49)&(yy>=24)&(yy<=26.6),36.5,25,13,3); w.rect(24,26,26,1,(250,240,226)); add(T,'headband','Headband',w.out(),0)
w=W(); w.vol((((xx-23.6)/5)**2+((yy-19.4)/4.4)**2<=1)&(np.abs(yy-19.4)<=1+np.abs(xx-26.6)*.8)|(((xx-31)/4.6)**2+((yy-17)/4.4)**2<=1)&(np.abs(yy-17.4)<=1+np.abs(xx-28)*.8),27,18,8,5); w.ell(27.8,18.4,1.8,1.8,base=.35); add(T,'bow','Bow',w.out(),0)
def flower(w,x,y,c,r=2.1):
    for a in range(5): w.ell(x+np.cos(a*1.257-1.57)*r,y+np.sin(a*1.257-1.57)*r,r*.82,r*.82,c,base=.66)
    w.ell(x,y,r*.6,r*.6,(255,214,80))
w=W(); [w.ell(x,y,2.4,1.5,(70,140,66)) for x,y in ((24,29),(29.6,28.6))]; flower(w,27,26.6,None,2.7); add(T,'bloom','Flower',w.out(),0)
w=W(); [w.ell(x,y,1.8,1.4,(70,140,66)) for x,y in ((25,26),(29,22.6),(33.6,21),(38.6,21),(43,22),(47.6,25))]; [flower(w,x,y,c,1.8) for x,y,c in ((26,24.6,(255,246,240)),(31.2,21.6,None),(36.4,20,(255,246,240)),(41.4,20.8,None),(46.2,23,(255,246,240)))]; add(T,'flowers','Flower crown',w.out(),0)
w=W(); [w.ell(x,y,2.5,1.2,(222,176,60),base=.6) for x,y in ((25,25),(27.4,22),(30.8,20.2),(34.6,19.4),(39,19.4),(43,20.4),(46.4,22.4),(48.4,25.2))]; add(T,'laurel','Laurel',w.out(),0)
w=W(); [ (w.vol((np.abs(xx-cx)<=(yy-8)*.62)&(yy>=8.6)&(yy<=19),cx,14,5,6),w.px((np.abs(xx-cx-.4)<=(yy-12)*.42)&(yy>=12)&(yy<=18),(255,170,190))) for cx in (28.4,44)]; add(T,'ears','Cat ears',w.out(),0)
w=W(); [ (w.ell(cx,9.4,3,9),w.ell(cx+.4,10,1.4,6.6,(255,170,190))) for cx in (30,41.6)]; add(T,'bunny','Bunny ears',w.out(),0)
w=W()
for sx,x0 in ((-1,27.6),(1,45.4)):
    for i in range(26): u=i/25; cx=x0+sx*(np.sin(u*2.1)*6.4); cy=21-u*13.6; w.ell(cx,cy,3*(1-u*.8)+.4,2.4*(1-u*.7)+.3,(226,210,182),base=.55+.14*((i//4)%2))
add(T,'horns','Horns',w.out(),0)
w=W(); 
for sx,x0 in ((-1,28.6),(1,44)):
    for P in ([(0,20),(3,13),(4.6,5)],[(2.6,14),(7,11.6)],[(4,9),(8,6)],[(1.4,17),(-1.4,12)]): w.line([(x0+sx*a,b) for a,b in P],(150,98,58),1.05)
add(T,'antlers','Antlers',w.out(),0)
w=W(); w.vol(((yy>=22)&(yy<=25)|(yy>=np.interp(xx,[26,29,32,35,37,39,42,45,47],[22,15,20,12,18,12,20,15,22]))&(yy<=23))&(xx>=26)&(xx<=47),36,19,12,8,G); [w.ell(x,22.6,1.5,1.4,c,base=.7) for x,c in ((30,(80,150,250)),(36.5,(230,60,80)),(43,(80,200,120)))]; add(T,'crown','Crown',w.out(),0)
w=W(); w.vol((np.abs(yy-(24.6-np.exp(-((xx-39)/4)**2)*6))<1.3)&(xx>=26)&(xx<=49),38,22,12,5,(226,232,246),base=.62); w.ell(39,18.6,1.9,2.2); w.ell(33,23,1.1,1.1); w.ell(45,23,1.1,1.1); add(T,'tiara','Tiara',w.out(),0)
w=W(); w.vol((((xx-36.5)/9)**2+((yy-10)/3.4)**2<=1)&(((xx-36.5)/6.4)**2+((yy-10)/1.6)**2>1),36.5,9,9,4,(255,226,120),base=.75); add(T,'halo','Halo',w.out(0),0)
w=W(); d1=((xx-36.5)/8)**2+((yy-9.6)/8)**2<=1; d2=((xx-40)/7)**2+((yy-7.6)/7)**2<=1; w.vol(d1&~d2,35,10,8,8,(236,240,255),base=.7); add(T,'moon','Moon',w.out(),0)
w=W(); hgt=np.interp(xx,[24,27,29,32,34,37,40,42,45,47,50],[25,16,21,9,18,4,17,8,20,15,25]); w.vol((yy>=hgt)&(yy<=25)&(xx>=24)&(xx<=49),36.5,16,13,10,(238,84,30),base=.5); w.px((yy>=hgt+5)&(yy<=25)&(xx>=26)&(xx<=47),(255,166,40)); w.px((yy>=hgt+10)&(yy<=25)&(xx>=29)&(xx<=44),(255,240,150)); add(T,'flame','Crown of fire',w.out(),0)
w=W(); w.line([(25,31),(25.4,22),(30,17),(37,15.6),(44,17),(48.6,22),(49,30)],(60,66,86),1.2); w.line([(31,16),(37,14.8),(43,16)],(130,142,170),.6); w.ell(25,33.6,4,5.4); w.ell(25,33.6,2,3.2,base=.8); w.ell(49.4,33,2.2,4.8,base=.4); add(T,'phones','Headphones',w.out(),0)
w=W(); w.vol((yy>=2)&(yy<=25)&(xx>=np.interp(yy,[2,9,25],[40,34,25]))&(xx<=np.interp(yy,[2,5,9,25],[45,45,42,48])),36,14,12,12); w.vol((np.abs(yy-26)<=1.5)&(np.abs(xx-36.5)<=18),36.5,26,18,3,base=.42); w.rect(26,22,22,2,G); [w.rect(x,y,2,2,GH) for x,y in ((38,10),(33,16),(42,17))]; add(T,'wizard','Wizard hat',w.out(),27)
w=W(); dome(w,26,1.6,(206,44,50)); [w.ell(29-i*1.15,15+i*i*.09,5-i*.34,4.4-i*.3,(206,44,50),base=.5) for i in range(9)]; w.vol((xx>=22)&(xx<=51)&(yy>=24)&(yy<=28),36.5,26,15,4,(250,244,236),tex=np.where(((xx+yy)%3)<1,-.1,.05)); w.ell(18.6,22.6,3.4,3.2,(250,244,236)); add(T,'santa','Santa hat',w.out(),28)
w=W(); dome(w,27,1.8); [ (w.ell(x,15.6,4,4),w.ell(x+.6,15.4,2.4,2.4,(250,250,240),base=.8),w.rect(x,15,2,2,(20,10,24))) for x in (29.6,43)]; [w.rect(x,24,3,1,(255,150,160)) for x in (28,44)]; w.line([(32,24),(36.5,25.4),(41,24)],(24,8,30),.5); add(T,'frog','Frog hat',w.out(),28)
w=W(); w.vol(np.abs(xx-36.5)+np.abs(yy-17)*2.6<=17,36.5,15,17,7,(40,40,58)); w.vol((xx>=26)&(xx<=47)&(yy>=20)&(yy<=26),36.5,22,11,5,(40,40,58)); w.line([(37,17),(48,20),(48.6,26)],G,.6); w.rect(47,26,3,3,G); add(T,'grad','Graduation cap',w.out(),26)
w=W(); w.vol(hd(15,26,1.8),36.5,20,13,9,(150,158,176)); w.rect(35,14,3,12,(196,150,60)); w.vol((xx>=23)&(xx<=50)&(yy>=24)&(yy<=26.6),36.5,25,13,3,(196,150,60))
for sx,x0 in ((-1,24),(1,49)):
    for i in range(20): u=i/19; w.ell(x0+sx*np.sin(u*1.7)*6,22-u*13,2.8*(1-u*.8)+.4,2.4*(1-u*.7)+.3,(240,228,204),base=.6)
add(T,'viking','Horned helmet',w.out(),27)
# ---- b465: more of the world
w=W(); dome(w,25,1.8,tex=np.where(((xx+yy)%4)<1.4,-.1,.03)); w.vol((xx>=38)&(xx<=54)&(yy>=23)&(yy<=25.6),46,24,9,2,base=.36); add(T,'flat','Flat cap',w.out(),25)
w=W(); w.vol((((xx-36.5)/20)**2+((yy-25)/3)**2<=1)|(np.abs(xx-36.5)<=(yy-9)*1.25)&(yy>=9)&(yy<=25),36.5,20,20,10,(226,190,112),tex=np.where(((yy*1.2)%3)<1,-.12,.04)); w.line([(27,26),(29.6,36),(35,43)],(150,60,50),.7); add(T,'cone','Conical hat',w.out(),26)
w=W(); w.vol((np.abs(xx-36.5)<=9.6+(yy-11)*.14)&(yy>=11)&(yy<=24),36.5,17,11,8); w.line([(37,11.5),(27,13),(25,20)],(30,24,40),.7); w.ell(25,21,1.6,2.6,(30,24,40)); add(T,'fez','Fez',w.out(),24)
w=W(); dome(w,24,2.4,(120,80,54),tex=np.where(((xx*2+yy)%3)<1,-.12,.05)); w.vol((xx>=23)&(xx<=50)&(yy>=19)&(yy<=25.4),36.5,22,14,4,(196,160,120),tex=np.where(((xx+yy*2)%3)<1,-.12,.05)); w.ell(25,31,3.6,7,(196,160,120),tex=np.where(((xx+yy*2)%3)<1,-.12,.05)); w.ell(50,30,2.6,6,(196,160,120)); add(T,'ushanka','Fur hat',w.out(),26)
face2=(((xx-40)/8.8)**2+((yy-33.4)/10.4)**2<=1)
w=W(); w.vol(((((xx-36)/14.8)**2+((yy-29)/14.4)**2<=1)&~((xx>31)&(yy>24.6)&(xx<50))|(yy>=30)&(yy<=58)&(xx>=20-(yy-30)*.1)&(xx<=30.4))&~face2,33,32,16,22,(244,240,232),tex=np.where((((xx-yy)%6)<1)|(((xx+yy)%6)<1),-.3,.02)); w.vol((yy>=22.6)&(yy<=24.8)&(xx>=24)&(xx<=49.4),36,23,13,2,(34,28,42)); w.vol((yy>=19.6)&(yy<=21.4)&(xx>=25)&(xx<=48.4),36,20,13,2,(34,28,42)); add(T,'keff','Keffiyeh',w.out(),99)
w=W(); w.vol((((xx-33)/14.6)**2+((yy-28)/14)**2<=1)&(xx<=np.interp(yy,[14,20,26,34],[42,36,31,29]))|(yy>=28)&(yy<=62)&(xx>=17.6-(yy-28)*.02)&(xx<=28+(yy-28)*.06),28,36,14,24,tex=np.where(np.abs(((xx*1.2-yy*.25)%5)-1)<.7,-.14,.03)); w.line([(42,14.6),(36,20),(31,27),(29.4,36),(30,62)],G,.8); add(T,'dupatta','Dupatta',w.out(),0)
w=W(); w.line([(20,17),(33,14)],(196,150,70),.8); flower(w,33,15,None,2.3); w.line([(34.6,18),(35,23)],(255,226,150),.7); add(T,'pin','Hair pin',w.out(),0)
w=W(); w.vol((((xx-36.4)/14.4)**2+((yy-19)/8.6)**2<=1)&(yy<=25.6),36,18,15,9,tex=np.where((np.abs((yy-12)-np.abs(xx-39)*.62)%3.6)<1.1,-.22,.05)); w.vol((((xx-36.6)/12.6)**2+((yy-29)/11.6)**2<=1)&(yy<=25)&(yy>=22),36,23,13,3,(240,236,226),base=.5); add(T,'dastar','Dastar',w.out(),99)
# ---- glasses
E1,E2=(35.6,35.2),(45,35.2)
def frame(w,shape,c,lens=None):
    for i,(cx,cy) in enumerate((E1,E2)):
        m=shape(cx,cy,4.7 if i==0 else 3.5); inner=m&np.roll(m,1,0)&np.roll(m,-1,0)&np.roll(m,1,1)&np.roll(m,-1,1)
        if lens is not None:
            w.px(inner,lens); w.px(inner&(np.abs((xx-cx)+(yy-cy)+1)<1),tuple(min(255,int(v*.5+130)) for v in lens[:3])+((lens[3],) if len(lens)>3 else ()))
        w.px(m&~inner,c)
    w.rect(40,34,2,1,c); w.rect(27,34,5,1,c)
circ=lambda cx,cy,r:((xx-cx)/r)**2+((yy-cy)/3.9)**2<=1; box=lambda cx,cy,r:(np.abs(xx-cx)<=r-.2)&(np.abs(yy-cy)<=3.2)
MGc=lambda v:(v,0,v)
for k,n,sh,c,l in (('glasses','Round glasses',circ,G,(200,230,255,50)),('square','Square glasses',box,MGc(110),(200,230,255,50)),('shades','Shades',box,(20,14,30),(44,38,62)),('avi','Aviators',lambda cx,cy,r:(np.abs(xx-cx)<=r-.2-np.clip(yy-cy-.5,0,3)*.7)&(np.abs(yy-cy)<=3.2),G,(70,96,70)),('cat','Cat-eye glasses',lambda cx,cy,r:(np.abs(xx-cx)<=r-.4-np.clip(yy-cy,0,3)*.5)&(np.abs(yy-cy)<=2.8)|((yy-cy<-1.4)&(yy-cy>=-4)&(np.abs(xx-cx+(r if cx<40 else -r))<1)),MGc(170),(200,230,255,50))):
    w=W(); frame(w,sh,c,l); add(Fc,k,n,w.out(0))
w=W(); heart=lambda cx,cy,r:((((xx-cx+r*.46)/(r*.62))**2+((yy-cy+1.4)/2.4)**2<=1)|(((xx-cx-r*.46)/(r*.62))**2+((yy-cy+1.4)/2.4)**2<=1)|((np.abs(xx-cx)<=(cy+4.2-yy)*r*.26)&(yy>=cy-1.4))); frame(w,heart,MGc(120),MGc(200)); add(Fc,'hearts','Heart shades',w.out(0))
w=W(); w.vol((xx>=30)&(xx<=49)&(yy>=32.6)&(yy<=37.6-np.clip(xx-44,0,4)*.3),40,33,10,4,base=.62); w.rect(32,33,8,1,(255,255,255,200)); w.rect(25,34,5,2,(40,40,56)); add(Fc,'visor','Visor',w.out())
w=W(); w.vol(((xx-35.6)/4.6)**2+((yy-35.4)/4)**2<=1,35.6,35,5,4,(44,36,56)); w.line([(27,38),(31.4,36)],(44,36,56),.6); w.line([(38.6,32),(47.4,25)],(44,36,56),.6); add(Fc,'patch','Eye patch',w.out(0))
w=W(); m=circ(*E1,4.7); inn=m&np.roll(m,1,0)&np.roll(m,-1,0)&np.roll(m,1,1)&np.roll(m,-1,1); w.px(inn,(200,230,255,60)); w.px(m&~inn,G); w.line([(31.6,37.6),(30.4,41),(31,46)],G,.5); add(Fc,'monocle','Monocle',w.out(0))
w=W(); w.vol((yy>=37.6-np.exp(-((xx-41)/3)**2)*.9)&(yy<=43.4)&(xx>=31)&(xx<=47.4),39,39,9,5,base=.62,tex=np.where((yy%3)<1,-.08,0)); w.line([(31,38),(27,35.6)],(236,236,244),.5); add(Fc,'mask','Mask',w.out())
# ---- marks on the skin; wear as many as you like
def dots(P,c): 
    w=W(); [w.rect(x,y,1,1,c) for x,y in P]; return w.out(0)
add(M,'freckles','Freckles',dots(((32,38),(34,39),(36,38),(35,40),(43,39),(45,38),(46,39),(40,37)),(110,44,26,170)))
w=W(); w.rect(31,38,4,2,(240,90,100,110)); w.rect(44,38,3,2,(240,90,100,110)); add(M,'blush','Blush',w.out(0))
add(M,'mole','Beauty mark',dots(((36,40),),(50,20,20,255)))
w=W(); pale=(255,226,204,190); w.px((((xx-34)/3.6)**2+((yy-29.6)/2.4)**2<=1)|(((xx-32)/2.6)**2+((yy-40)/2.6)**2<=1)|(((xx-45.6)/2.4)**2+((yy-32)/3.4)**2<=1)|(((xx-41)/4.4)**2+((yy-41.4)/1.8)**2<=1)|(((xx-28.6)/1.8)**2+((yy-34)/3)**2<=1),pale); add(M,'vitiligo','Vitiligo',w.out(0),'skin')
w=W(); w.px((((xx-45)/3)**2+((yy-38.4)/3.2)**2<=1)|(((xx-46.4)/2)**2+((yy-34)/2.4)**2<=1),(150,40,60,110)); add(M,'birth','Birthmark',w.out(0),'skin')
w=W(); w.line([(36.6,28),(35.4,32)],(255,214,196,170),.5); w.line([(35,38),(34.4,40.6)],(255,214,196,170),.5); add(M,'scar','Scar, brow',w.out(0))
w=W(); w.line([(43,37.6),(46.6,41)],(255,206,190,170),.5); [w.rect(x,y,1,1,(120,50,50)) for x,y in ((45,38),(43,39.6),(46,40.6))]; add(M,'scar2','Scar, cheek',w.out(0))
w=W(); lc=(60,24,20,120); w.line([(31.6,34),(31,35.6)],lc,.5); w.line([(36,38.4),(35.4,40.4)],lc,.5); w.line([(44.6,38.6),(45,40.2)],lc,.5); w.line([(36,28),(44,28)],lc,.5); add(M,'lines','Laugh lines',w.out(0))
w=W(); w.rect(33,33,6,1,(20,8,24)); w.line([(33,33),(31.4,31.8)],(20,8,24),.5); w.rect(43,33,4,1,(20,8,24)); add(M,'liner','Eyeliner',w.out(0))
w=W(); w.rect(33,32,6,1,MGc(180)); w.rect(32,31,2,1,MGc(180)); w.rect(43,32,5,1,MGc(180)); add(M,'shadow','Eye shadow',w.out(0),'dye')
w=W(); w.rect(38,40,5,1,MGc(170)); w.rect(39,41,3,1,MGc(120)); add(M,'lips','Lipstick',w.out(0),'dye')
w=W(); w.ell(41,28.4,1.3,1.5,(220,40,60)); add(M,'bindi','Bindi',w.out(0))
w=W(); w.rect(31,38,6,1,MGc(190)); w.rect(32,40,5,1,(250,240,226)); w.rect(43,38,5,1,MGc(190)); w.rect(43,40,4,1,(250,240,226)); add(M,'paint','War paint',w.out(0),'dye')
w=W(); w.rect(29,33,20,5,MGc(150)); w.o[(xx>=33)&(xx<=38)&(yy>=33)&(yy<=38)|(xx>=43)&(xx<=46)&(yy>=33)&(yy<=38)]=0; add(M,'band','Painted band',w.out(0),'dye')
w=W(); [w.rect(x,y,1,1,(255,250,240)) for x,y in ((41,25),(41,27),(41,29),(33,39),(35,40),(31,37),(44,40),(46,39),(38,28),(44,28))]; add(M,'dots','White dots',w.out(0))
w=W(); [w.line(p,(30,14,30),.5) for p in ([(31,38),(34,39)],[(31,40),(34,40)],[(47,38),(45,39)],[(47,40),(45,40)])]; add(M,'whisk','Whiskers',w.out(0))
w=W(); w.rect(32,37,1,5,G); w.rect(30,39,5,1,G); w.rect(31,38,3,3,G); w.rect(32,39,1,1,GH); add(M,'mark','Star mark',w.out(0))
w=W(); w.line([(45.6,37),(44.4,39),(46,39.4),(44.8,42)],(110,226,255),.5); add(M,'bolt','Lightning',w.out(0))
w=W(); [w.rect(x,y,1,1,c) for x,y,c in ((32,38,GH),(34,39,(180,240,255)),(33,40,(255,190,240)),(44,38,GH),(46,39,(180,240,255)),(36,38,(255,190,240)))]; add(M,'glit','Glitter',w.out(0))
w=W(); w.line([(47.4,29),(45.4,31)],(30,60,80),.5); w.line([(38,42),(38,43.4)],(30,60,80),.5); w.line([(40,42),(40,43.6)],(30,60,80),.5); w.line([(42,42),(42,43)],(30,60,80),.5); add(M,'chin','Chin lines',w.out(0))
# ---- jewellery and hearing; also as many as you like
w=W(); w.rect(26,39,2,2,GH); w.rect(26,40,1,1,GD); add(J,'stud','Studs',w.out())
w=W(); m=(((xx-26.4)/3.4)**2+((yy-42)/3.6)**2<=1)&(((xx-26.4)/2)**2+((yy-42)/2.2)**2>1); w.vol(m,26,41,4,4,G); add(J,'hoop','Hoops',w.out())
w=W(); w.rect(26,39,1,3,G); w.ell(26.4,43.6,1.8,2.2); add(J,'drop','Drops',w.out())
w=W(); w.ell(26.6,38.6,2.3,2.4,(40,34,50)); w.ell(26.6,38.6,1.1,1.2,(150,150,170)); add(J,'gauge','Gauges',w.out(0))
w=W(); w.rect(24,34,2,1,G); w.rect(24,36,1,1,G); w.rect(25,33,2,1,G); add(J,'cuff','Ear cuff',w.out(0))
w=W(); w.rect(40,38,1,1,GH); add(J,'nose','Nose stud',w.out(0))
w=W(); w.rect(40,39,1,1,G); w.rect(42,39,1,1,G); w.rect(41,40,1,1,GH); add(J,'septum','Septum ring',w.out(0))
w=W(); w.rect(42,41,1,2,GH); add(J,'lip','Lip ring',w.out(0))
w=W(); w.rect(38,29,1,1,GH); w.rect(38,32,1,1,GH); add(J,'brow','Brow ring',w.out(0))
w=W(); w.vol((((xx-24.4)/2.2)**2+((yy-34.6)/3.6)**2<=1),24,33,3,4,base=.6); w.line([(26,33),(28,35),(27.4,37)],(230,240,255),.5); add(J,'aid','Hearing aid',w.out())
w=W(); w.vol((((xx-24.4)/2)**2+((yy-34.6)/3.4)**2<=1),24,33,3,4,(70,74,92)); w.line([(24,31),(26,27)],(70,74,92),.6); w.ell(27.4,25.6,2.8,2.8,base=.6); w.rect(27,25,1,1,(240,250,255)); add(J,'coch','Cochlear implant',w.out())

# ---- four from the later set, laid on this face
w=W(); [w.rect(x,y,2,1,(220,70,70,110)) for x,y in ((31,37),(34,39),(32,40),(44,37),(46,39))]; add(M,'acne','Rosy skin',w.out(0))
w=W(); [w.rect(x,24.6,1,4,(255,214,90)) for x in (39,42)]; w.rect(40,28,2,1,(255,214,90)); w.rect(40,25.4,2,3,(220,40,50)); add(M,'tilak','Tilak',w.out(0))
w=W(); w.rect(26,40,2,1,G); w.rect(25,41,4,2,G); w.rect(25,41,1,1,GH); [w.rect(x,43,1,1,(255,250,240)) for x in (25,27)]; add(J,'jhum','Jhumkas',w.out(0))
w=W(); w.rect(41,38,1,1,GH); w.rect(42,39,1,1,G); w.rect(41,40,1,1,G); add(J,'nath','Nose ring',w.out(0))
