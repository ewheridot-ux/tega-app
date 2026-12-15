import math
from PIL import Image
from draw import *
base=still('frost'); M=spritemask(base); D=math.pi/180
def crown(B,P,scale=1):   # a tall war crown of crystals behind the head
    for i,(dx,ln) in enumerate([(-10,10),(-6,15),(-2,20),(2,22),(6,17),(10,12)]):
        crystal(B,OX+53+dx,OY+12,(-90+dx*2.2)*D,ln*scale,5.5,P)
def shoulders(B,P,scale=1):
    for sx,sgn in ((OX+20,-1),(OX+76,1)):
        for a,ln,w in ((-100,18,8),(-130 if sgn<0 else -50,24,9),(-155 if sgn<0 else -25,16,7)):
            crystal(B,sx,OY+16,a*D,ln*scale,w,P)
RUNE=lambda x,y:(32<=x<=70 and 30<=y<=50) or (44<=x<=62 and 18<=y<=23)
def ev2():
    B=L(); F=L(); crown(B,ICE); shoulders(B,ICE); outline(B,ICE['ol'],M); return compose(base,B,F)
def ev3():
    B=L(); F=L(); crown(B,ICE,1.15); shoulders(B,ICE,1.2)
    # cursed obsidian horns curling from the temples, in front of the head
    horn(F,[(OX+41,OY+12),(OX+26,OY+8),(OX+20,OY-6),(OX+30,OY-12)],5.2,1.2,OBS)
    horn(F,[(OX+65,OY+12),(OX+80,OY+8),(OX+86,OY-6),(OX+76,OY-12)],5.2,1.2,OBS)
    # shards orbiting
    for (x,y,a) in ((OX+2,OY+40,-60),(OX+94,OY+34,-120),(OX+8,OY+70,-80),(OX+90,OY+66,-100)): crystal(F,x,y,a*D,9,4,OBS)
    # chains from the wrists to the ground
    for d in (0,1): chain(F,OX+14+d,OY+66,OX+2+d,OY+92,hx('#8a8aa8'),hx('#3a3a50')); chain(F,OX+86+d,OY+64,OX+100+d,OY+92,hx('#8a8aa8'),hx('#3a3a50'))
    outline(B,ICE['ol'],M); outline(F,OBS['ol'],set())
    def rc(c,x,y):   # the runes and eyes burn violet
        r,g,b,a=c
        return (210,110,255,255) if (b>150 and g>130 and RUNE(x,y)) else c
    return compose(base,B,F,rc)
def ev4():
    B=L(); F=L()
    # a throne of crystal spires behind: the silhouette doubles in width
    for a,ln,w,x in ((-160,34,10,OX+30),(-140,44,12,OX+34),(-118,50,12,OX+40),(-62,50,12,OX+60),(-40,44,12,OX+66),(-20,34,10,OX+70),(-100,30,9,OX+46),(-80,30,9,OX+54)):
        crystal(B,x,OY+30,a*D,ln,w,ICE)
    crown(B,GLD,1.25); shoulders(B,ICE,1.3)
    horn(F,[(OX+41,OY+12),(OX+24,OY+8),(OX+16,OY-8),(OX+28,OY-16)],5.6,1.2,GLD)
    horn(F,[(OX+65,OY+12),(OX+82,OY+8),(OX+90,OY-8),(OX+78,OY-16)],5.6,1.2,GLD)
    # a halo ring of shards
    for k in range(10):
        a=k/10*2*math.pi; x=OX+53+math.cos(a)*22; y=OY+4+math.sin(a)*7
        if math.sin(a)<0: crystal(B,x,y,-90*D,5,3,GLD)
    outline(B,ICE['ol'],M); outline(F,GLD['ol'],set())
    def rc(c,x,y):
        r,g,b,a=c
        if b>150 and g>130 and RUNE(x,y): return (255,240,190,255)   # the runes and eyes go white-gold
        return (min(255,int(r*1.08+10)),min(255,int(g*1.1+8)),min(255,int(b*1.05+6)),a)
    return compose(base,B,F,rc)
if __name__=='__main__':
  y1=Image.new('RGBA',(S,S),(0,0,0,0)); y1.alpha_composite(base.convert('RGBA'),(OX,OY))
  out=[y1,ev2(),ev3(),ev4()]
  for i,o in enumerate(out): o.save(f'frost{i+1}.png')
  W=Image.new('RGBA',(S*4+30,S),(18,12,30,255))
  for i,o in enumerate(out): W.alpha_composite(o,(i*(S+10),0))
  W.resize((W.width*4,W.height*4),Image.NEAREST).save('frost_all.png')
