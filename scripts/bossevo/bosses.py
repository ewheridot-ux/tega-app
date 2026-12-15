import math, sys
from PIL import Image
from draw import *
D=math.pi/180
def mk(name, stages):
    base=still(name); M=spritemask(base)
    y1=Image.new('RGBA',(S,S),(0,0,0,0)); y1.alpha_composite(base.convert('RGBA'),(OX,OY)); out=[y1]
    for st in stages:
        B=L(); F=L(); rc=st(B,F); outline(B,hx('#06040a'),M); outline(F,hx('#06040a'),set()); out.append(compose(base,B,F,rc))
    for i,o in enumerate(out): o.save(f'{name}{i+1}.png')
    return out
X=lambda v:OX+v; Y=lambda v:OY+v
# ---------- Thorn Queen ----------
def t_crown(B,P,sc=1,bud=ROSE2):
    for dx,ln in ((-12,9),(-8,13),(-4,17),(0,21),(4,17),(8,13),(12,9)):
        a=(-90+dx*2.6)*D; crystal(B,X(48+dx),Y(12),a,ln*sc,3.4,P); petal(B,X(48+dx)+math.cos(a)*ln*sc*.8,Y(12)+math.sin(a)*ln*sc*.8,a,2.6,2,bud)
def t_vines(B,P,sc=1):
    for s in (-1,1):
        vine(B,[(X(48+s*10),Y(34)),(X(48+s*26),Y(20)),(X(48+s*30),Y(0)),(X(48+s*22),Y(-14*sc))],3.2,1,P,7)
def th2(B,F):
    t_crown(B,VINE2); t_vines(B,VINE2); return None
def th3(B,F):
    t_crown(B,VINE2,1.2,BLOOD); t_vines(B,VINE2,1.3)
    for s in (-1,1):   # bramble wings
        for k,(a,ln) in enumerate(((-150,40),(-165,34),(-178,26),(165,18))):
            crystal(B,X(48+s*8),Y(36),(a if s<0 else 180-a)*D,ln,6,VINE2)
    for (x,y,a) in ((4,30,40),(90,26,140),(10,60,-20),(86,58,200),(46,-6,90)): petal(F,X(x),Y(y),a*D,4,2.4,BLOOD)
    def rc(c,x,y):
        r,g,b,a=c
        return (min(255,int(r*1.1+30)),int(g*.35),int(b*.35),a) if (r>150 and r>g+40) else c   # roses turn blood red
    return rc
def th4(B,F):
    for k in range(7):   # a giant dark bloom opens behind her
        a=(-90+(k-3)*30)*D; petal(B,X(48)+math.cos(a)*26,Y(30)+math.sin(a)*26,a,20,10,ROSE2)
    for k in range(4):
        a=(-90+(k-1.5)*34)*D; petal(B,X(48)+math.cos(a)*14,Y(30)+math.sin(a)*14,a,12,6,BLOOD)
    t_crown(B,GLD,1.3,GLD); t_vines(B,VINE2,1.4)
    def rc(c,x,y):
        r,g,b,a=c
        return (255,int(min(255,g*1.2+60)),int(b*.4),a) if (r>150 and r>g+40) else c   # roses turn gold
    return rc
# ---------- Sun Tyrant ----------
def s_crown(B,P,sc=1):
    for dx,ln in ((-12,12),(-7,18),(-2,24),(3,22),(8,16),(13,10)): crystal(B,X(48+dx),Y(10),(-90+dx*2.4)*D,ln*sc,5,P)
def s_pauldrons(F,P):
    for sx,s in ((30,-1),(66,1)):
        for a,ln in ((-110 if s<0 else -70,14),(-140 if s<0 else -40,12),(-165 if s<0 else -15,9)): crystal(F,X(sx),Y(38),a*D,ln,5.5,P)
def su2(B,F):
    s_crown(B,FIRE); s_pauldrons(F,STEEL); return None
def su3(B,F):
    s_crown(B,FIRE,1.2); s_pauldrons(F,STEEL)
    horn(F,[(X(41),Y(14)),(X(30),Y(10)),(X(26),Y(-4)),(X(34),Y(-10))],4.6,1.1,STEEL)
    horn(F,[(X(57),Y(14)),(X(68),Y(10)),(X(72),Y(-4)),(X(64),Y(-10))],4.6,1.1,STEEL)
    for (x,y) in ((84,30),(90,50),(8,24)): crystal(F,X(x),Y(y),-90*D,10,5,FIRE)   # floating flames
    def rc(c,x,y):   # the armour's glowing seams run white-hot
        r,g,b,a=c
        return (255,250,220,a) if (r>230 and g>150) else c
    return rc
def su4(B,F):
    ring(B,X(48),Y(26),26,31,GLD,rays=16,rl=12)
    s_crown(B,FIRE,1.35); s_pauldrons(F,GLD)
    horn(F,[(X(41),Y(14)),(X(28),Y(10)),(X(22),Y(-6)),(X(32),Y(-14))],5,1.1,GLD)
    horn(F,[(X(57),Y(14)),(X(70),Y(10)),(X(76),Y(-6)),(X(66),Y(-14))],5,1.1,GLD)
    return None
# ---------- Harvest Reaper ----------
def r_cape(B,sc=1):
    for s in (-1,1): cloak(B,X(50+s*10),Y(28),s,52*sc,26*sc,CLOTH,6)
def re2(B,F):
    r_cape(B)
    for (x,y) in ((44,6),(56,6)): crystal(F,X(x),Y(y),-90*D,7,3,FIRE)   # candles of flame on the pumpkin
    return None
def re3(B,F):
    r_cape(B,1.2)
    horn(F,[(X(42),Y(12)),(X(32),Y(6)),(X(28),Y(-8)),(X(36),Y(-14))],4,1,VINE)
    horn(F,[(X(58),Y(12)),(X(68),Y(6)),(X(72),Y(-8)),(X(64),Y(-14))],4,1,VINE)
    for d in (0,1): chain(F,X(30+d),Y(56),X(18+d),Y(90),hx('#8a8aa8'),hx('#3a3a50')); chain(F,X(70+d),Y(56),X(82+d),Y(90),hx('#8a8aa8'),hx('#3a3a50'))
    def rc(c,x,y):   # the pumpkin's fire turns ghost-green
        r,g,b,a=c
        return (int(g*.6),min(255,int(r*1.05)),int(b*.6+40),a) if (r>200 and g>100 and b<120) else c
    return rc
def re4(B,F):
    ring(B,X(52),Y(20),24,30,BONE)   # a pale harvest moon behind
    r_cape(B,1.35)
    for s in (-1,1):   # crow wings of long dark feathers
        for k in range(7):
            a=((-170+k*16) if s<0 else (-10-k*16))*D; petal(B,X(50+s*10)+math.cos(a)*20,Y(30)+math.sin(a)*20,a,20-k,4.2,FEATH)
    horn(F,[(X(42),Y(12)),(X(30),Y(6)),(X(24),Y(-10)),(X(34),Y(-18))],4.6,1,GLD)
    horn(F,[(X(58),Y(12)),(X(70),Y(6)),(X(76),Y(-10)),(X(66),Y(-18))],4.6,1,GLD)
    return None
if __name__=='__main__':
  res={}
  res['thorn']=mk('thorn',[th2,th3,th4]); res['sun']=mk('sun',[su2,su3,su4]); res['reaper']=mk('reaper',[re2,re3,re4])
  for k,out in res.items():
    W=Image.new('RGBA',(S*4+30,S),(18,12,30,255))
    for i,o in enumerate(out): W.alpha_composite(o,(i*(S+10),0))
    W.resize((W.width*3,W.height*3),Image.NEAREST).save(f'{k}_all.png')
