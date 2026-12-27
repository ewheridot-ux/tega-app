"""The six signature moves (b466). Real drawn frames, but the arm and the legs are cut loose so they can swing, on a bigger sheet so nobody is clipped,
with what each class is known for: a leaping punch, a great wrench, a spell, a high kick, a palm strike, a tossed coin."""
import numpy as np, math, body as B
OX,OY=42,30; W,H=188,134
def grid(w,h,f): B.W,B.H,B.FOOT=w,h,f; B.yy,B.xx=np.mgrid[0:h,0:w].astype(float)
def s2(a):   # scale2x, so a turned limb keeps clean edges
    h,w=a.shape[:2]; k=(a.astype(np.uint32)*np.array([1,256,65536,16777216],np.uint32)).sum(-1); p=np.pad(k,1); A,D_,C,D=p[:-2,1:-1],p[2:,1:-1],p[1:-1,:-2],p[1:-1,2:]
    o=np.repeat(np.repeat(k,2,0),2,1); o[::2,::2]=np.where((C==A)&(C!=D_)&(A!=D),A,k); o[::2,1::2]=np.where((A==D)&(A!=C)&(D!=D_),D,k); o[1::2,::2]=np.where((D_==C)&(D_!=D)&(C!=A),C,k); o[1::2,1::2]=np.where((D==D_)&(D!=A)&(D_!=C),D_,k)
    return np.stack([(o>>s)&255 for s in (0,8,16,24)],-1).astype('uint8')
def turn(a,px,py,deg,tx,ty,shape=None):
    """turn picture a round its point px,py and lay that point on tx,ty"""
    h,w=shape or (H,W); b=s2(s2(a)); t=math.radians(deg); y,x=np.mgrid[0:h,0:w].astype(float); u,v=x-tx,y-ty; X=(math.cos(t)*u+math.sin(t)*v+px+.5)*4; Y=(-math.sin(t)*u+math.cos(t)*v+py+.5)*4
    i,j=np.floor(X).astype(int),np.floor(Y).astype(int); ok=(i>=0)&(j>=0)&(i<b.shape[1])&(j<b.shape[0]); o=np.zeros((h,w,4),'uint8'); o[ok]=b[j[ok],i[ok]]; return o
def lay(c,l): q=l[...,3]>90; c[q]=l[q]
def ink(o,c=(24,8,20,255)):
    m=o[...,3]>0; d=(np.roll(m,1,0)|np.roll(m,-1,0)|np.roll(m,1,1)|np.roll(m,-1,1))&~m; o[d]=c; return o
def seg(p,q,r): x,y=B.xx,B.yy; d=np.array(q,float)-p; L=max(1e-6,(d**2).sum()); t=np.clip(((x-p[0])*d[0]+(y-p[1])*d[1])/L,0,1); return np.hypot(x-p[0]-d[0]*t,y-p[1]-d[1]*t)<=r
def px(o,m,c): o[m]=(*c,255)
def star4(o,x,y,r,c): X,Y=np.abs(B.xx-x),np.abs(B.yy-y); px(o,(X+Y<=r*.45)|((X<.6)&(Y<=r))|((Y<.6)&(X<=r)),c)
def ring(o,x,y,r,w,c,sq=1.,a0=None): d=np.hypot(B.xx-x,(B.yy-y)/sq); m=np.abs(d-r)<=w; px(o,m,c)
def rays(o,x,y,r0,r1,n,c,w=.16,ph=0): a=np.arctan2(B.yy-y,B.xx-x); d=np.hypot(B.xx-x,B.yy-y); k=np.abs(((a+ph)/(2*np.pi)*n)%1-.5); px(o,(d>=r0)&(d<=r1)&(k<w*(1.2-d/r1)),c)
HOT,GO,WH=(255,122,40),(255,206,70),(255,250,226)
# ---- what they hold and what it does. h = the hand, t = 0..1 through the move
def bam(o,x,y,s):
    rays(o,x,y,0,17*s,9,HOT,.5); rays(o,x,y,0,13*s,9,GO,.46); rays(o,x,y,0,8*s,9,WH,.5); px(o,np.hypot(B.xx-x,B.yy-y)<=4.5*s,WH)
def wrench(o,h,a):
    t=math.radians(a); d=np.array([math.cos(t),math.sin(t)]); h=np.array(h,float); e=h+d*25; p=h-d*5; m=seg(p,e,1.7); B.vol(o,m,h[0]+d[0]*10,h[1]+d[1]*10-2,16,14,(150,160,180),edge=0)
    X=(B.xx-e[0])*d[0]+(B.yy-e[1])*d[1]; Y=-(B.xx-e[0])*d[1]+(B.yy-e[1])*d[0]; m=(np.hypot(X,Y)<=7)&~((X>0)&(np.abs(Y)<2.4)); B.vol(o,m,e[0],e[1],8,8,(190,200,216),edge=0); g=seg(h-d*4,h+d*4,1.9); B.vol(o,g,h[0],h[1],5,5,(210,70,30),edge=0); ink(o)
def sparks(o,x,y,n,r,seed):
    R=np.random.RandomState(seed)
    for i in range(n): a=-math.pi*R.rand(); d=r*(.4+.6*R.rand()); X,Y=x+math.cos(a)*d*1.2,y+math.sin(a)*d; m=seg((X,Y),(X-math.cos(a)*3,Y-math.sin(a)*3),.7); px(o,m,[HOT,GO,WH][i%3])
def swing(o,x,y,r,a0,a1,c): a=np.degrees(np.arctan2(B.yy-y,B.xx-x)); d=np.hypot(B.xx-x,B.yy-y); k=np.clip((a-a0)/(a1-a0),0,1); m=(a>=min(a0,a1))&(a<=max(a0,a1))&(d<=r)&(d>=r-7*k); px(o,m,c); m2=m&(d>=r-2.5*k); px(o,m2,WH)
def rune(o,x,y,r,ph):
    C,D=(96,200,255),(216,246,255); ring(o,x,y,r,.8,C); ring(o,x,y,r*.68,.6,C)
    for i in range(3):
        for a,b in ((0,1),(1,2),(2,0)): p,q=[(x+math.cos(ph+k*2.094)*r*.9,y+math.sin(ph+k*2.094)*r*.9) for k in (a,b)]; px(o,seg(p,q,.55),D)
    for i in range(6): star4(o,x+math.cos(ph*-.7+i*1.047)*r*1.14,y+math.sin(ph*-.7+i*1.047)*r*1.14,1.6,GO)
def orb(o,x,y,r,f): px(o,np.hypot(B.xx-x,B.yy-y)<=r+1.6,(60,120,230)); px(o,np.hypot(B.xx-x,B.yy-y)<=r,(120,214,255)); px(o,np.hypot(B.xx-x+r*.25,B.yy-y+r*.25)<=r*.55,WH); [star4(o,x+math.cos(f+i*2.1)*(r+5),y+math.sin(f+i*2.1)*(r+4),2,(190,236,255)) for i in range(3)]
def mic(o,h,a): t=math.radians(a); d=np.array([math.cos(t),math.sin(t)]); h=np.array(h,float); px(o,seg(h-d*1,h+d*6,1.1),(60,56,76)); e=h+d*8; B.vol(o,np.hypot(B.xx-e[0],B.yy-e[1])<=2.9,e[0],e[1],3,3,(216,220,234),edge=0); ink(o)
def note(o,x,y,c): px(o,np.hypot((B.xx-x)*.8,B.yy-y)<=1.7,c); px(o,seg((x+1.6,y),(x+1.6,y-6),.6),c); px(o,seg((x+1.6,y-6),(x+4,y-4.4),.7),c)
def spot(o,x,y0,y1,w,c): t=np.clip((B.yy-y0)/(y1-y0),0,1); m=(B.yy>=y0)&(B.yy<=y1)&(np.abs(B.xx-x)<=3+w*t)&(((B.xx.astype(int)+B.yy.astype(int))%2)==0); px(o,m,c)
def palm(o,x,y,s,f):   # a pressing wave: three bows of air, each wider
    for i in range(3):
        r=(7+i*6)*s; m=(np.abs(np.hypot((B.xx-(x+i*4*s))*1.9,B.yy-y)-r)<=1.5+.5*(i==0))&(B.xx>x+i*4*s+r*.12); px(o,m,[WH,(255,214,120),(240,150,60)][i])
    px(o,np.hypot(B.xx-x,B.yy-y)<=3.4*s,WH)
def coin(o,x,y,f,r=4.6): k=[1,.62,.2,.62][int(f)%4]; m=np.hypot((B.xx-x)/max(.16,k),B.yy-y)<=r; B.vol(o,m,x,y,r,r,(246,184,44),edge=0,base=.62); 
def coins(o,x,y,n,t,seed):
    R=np.random.RandomState(seed)
    for i in range(n): a=-.35-2.3*R.rand(); v=22+20*R.rand(); X,Y=x+math.cos(a)*v*t*1.25,y+math.sin(a)*v*t+46*t*t; q=np.zeros_like(o); coin(q,X,Y,i+int(t*9),3); ink(q); lay(o,q)
# ---- the timing. (body frame, arm: None as drawn or (shoulder, elbow) degrees, 0 = forward, -90 = up; lean; dx; dy; cape; front leg, back leg)
P={
'titan':[(1,None,4,0,1,0),(5,(150,60),9,-4,3,1),(5,(165,40),12,-6,4,2),(5,(160,20),4,0,-4,5,-38,14),(5,(120,10),0,8,-15,8,-52,22),(5,(10,0),12,18,-17,10,-34,30),(5,(-4,-4),16,24,-12,10,-16,30),(5,(-2,-2),13,25,-3,8),(5,(0,0),10,24,1,5),(5,(4,8),7,18,1,3),(7,None,2,9,0,2),(8,None,0,3,0,1)],
'maker':[(1,None,0,0,0,0),(5,(80,70),4,-2,1,0),(5,(-20,-60),-3,-3,0,1),(5,(-100,-120),-9,-5,-1,2),(5,(-112,-150),-12,-6,-2,2),(5,(-70,-80),-2,2,-4,4),(5,(10,30),12,9,0,5),(5,(38,46),16,11,1,4),(5,(36,44),15,11,1,2),(5,(30,40),12,9,1,1),(7,None,4,4,0,0),(8,None,0,1,0,0)],
'sage':[(1,None,0,0,0,0),(5,(60,20),-2,-1,0,1),(5,(-40,-70),-5,-2,-2,3),(5,(-80,-92),-6,-2,-4,5),(5,(-86,-90),-6,-2,-6,6),(5,(-86,-90),-6,-2,-6,6),(5,(-60,-50),0,2,-4,7),(5,(-6,-4),9,7,-1,7),(5,(-2,0),9,8,0,5),(5,(0,4),7,7,0,3),(7,None,2,3,0,1),(8,None,0,1,0,0)],
'star':[(1,None,0,0,0,0),(5,(70,-60),-4,-2,1,1),(5,(-50,-100),-8,-2,0,3,-20,0),(5,(-60,-96),-12,0,-3,5,-52,4),(5,(-70,-92),-16,3,-5,7,-84,6),(5,(-74,-90),-18,5,-6,8,-98,8),(5,(-74,-90),-17,6,-5,7,-94,8),(5,(-66,-88),-12,6,-2,5,-56,4),(5,(-60,-90),-4,5,0,3),(5,(-72,-84),-6,5,0,2),(7,None,0,3,0,1),(8,None,0,1,0,0)],
'monk':[(1,None,0,0,0,0),(5,(100,20),-3,-3,1,1),(5,(130,-10),-7,-6,2,2),(5,(150,-20),-9,-8,2,2),(5,(150,-10),-6,-6,2,3),(5,(20,6),9,8,1,6),(5,(0,0),14,16,1,8),(5,(0,0),14,17,1,7),(5,(0,0),12,17,1,5),(5,(4,10),8,14,1,3),(7,None,2,7,0,1),(8,None,0,2,0,0)],
'tycoon':[(1,None,0,0,0,0),(5,(70,10),2,0,1,0),(5,(60,0),2,0,1,0),(5,(-10,-60),-4,0,-1,2),(5,(-30,-70),-6,0,-1,3),(5,(-20,-60),-5,0,0,3),(5,(-10,-50),-4,0,0,2),(5,(-34,-60),-6,0,0,2),(5,(6,-4),8,5,0,5),(5,(0,0),9,6,0,5),(7,None,2,3,0,2),(8,None,0,1,0,0)]}
def fxs(k,i,back,front,h,c,foot):
    x,y=h; n=lambda: np.zeros((H,W,4),'uint8')
    if k=='titan':
        if i in (4,5,6):
            for j in range(4): px(back,(np.abs(B.yy-(c[1]+4+j*9+i))<.8)&(B.xx<c[0]-9)&(B.xx>c[0]-26-j*5),[(255,220,190),(255,150,110)][j%2])
        if i in (6,7,8): bam(front if i==6 else back,x+5,y,[1,1.25,.8][i-6])
        if i==7: ring(back,x+4,y,22,1.1,GO)
        if i==8: ring(back,x+4,y,28,.7,HOT)
        if i in (7,8): [px(back,np.hypot(B.xx-(c[0]-12+s*9*(i-6)),B.yy-foot)<=3-(i-7),(196,170,150)) for s in (-1,.4,1.6)]
    if k=='maker' and 1<=i<=9:
        a=[0,40,-70,-125,-155,-40,42,56,54,48][i]; q=n(); wrench(q,h,a); 
        if i in (5,6): swing(back,c[0]+4,c[1]+6,44,-95,[0,-20,40][i-4],(255,170,80))
        lay(front,q); e=(x+math.cos(math.radians(a))*27,y+math.sin(math.radians(a))*27)
        if i==6: bam(front,e[0],e[1],.8)
        if i in (6,7,8,9): sparks(front,e[0],e[1],[16,20,16,8][i-6],[12,20,27,32][i-6],3)
        if i in (7,8): ring(back,e[0],foot-1,[16,26][i-7],1,(255,190,120),.22)
    if k=='sage':
        if 2<=i<=6: rune(back,c[0]+2,c[1]+14,[0,0,16,24,29,31,33][i],i*.5); orb(front,x,y-7,[0,0,2,4,6,7.4,5][i],i)
        if i in (7,8,9): orb(front,x+[8,20,32][i-7],y,[7,6,3.4][i-7],i); [px(front,(np.abs(B.yy-(y+d))<.7)&(B.xx>x)&(B.xx<x+[8,20,28][i-7]),(170,226,255)) for d in (-3,0,3)]; rays(back,x,y,6,[17,12,0][i-7],8,(150,220,255),.2)
    if k=='star':
        if 3<=i<=9: spot(back,c[0]+1,0,foot,20,(255,224,150) if i%2 else (255,190,230))
        if 1<=i<=9: q=n(); mic(q,h,[0,-60,-100,-96,-92,-90,-90,-88,-90,-84][i]); lay(front,q)
        if 4<=i<=8: q=n(); r=(i-3)*7; [note(q,c[0]+6+math.cos(-.4-j*.72)*(13+r),c[1]-2+math.sin(-.4-j*.72)*(8+r*.8),[(255,220,90),(255,130,200),(130,220,255),(190,150,255)][j]) for j in range(4)]; lay(front,ink(q))
        if i in (4,5,6): star4(front,c[0]+30,c[1]+15,[4,7,5][i-4],WH); star4(front,c[0]+37,c[1]+6,[2,4,6][i-4],GO)
        if i==9: [star4(front,c[0]+math.cos(j*1.2)*26,c[1]+4+math.sin(j*1.2)*24,3,GO) for j in range(6)]
    if k=='monk':
        if i in (2,3,4): ring(front,x+1,y,[9,6.5,4][i-2],.8,(255,206,120)); px(front,np.hypot(B.xx-x-1,B.yy-y)<=[1.5,2.8,4][i-2],WH); rays(front,x+1,y,[11,9,7][i-2],[17,14,11][i-2],8,GO,.18,i)
        if i in (6,7,8,9): palm(front,x+[3,8,14,20][i-6],y,[.8,1.1,1.3,1.35][i-6],i)
        if i in (6,7,8): [px(back,(np.abs(B.yy-(foot-j*2))<.7)&(B.xx<c[0]-4)&(B.xx>c[0]-24+j*6),(226,200,160)) for j in range(3)]
    if k=='tycoon':
        cy={1:0,2:0,3:-12,4:-26,5:-31,6:-20,7:-3}.get(i)
        if cy is not None: q=n(); coin(q,x+1,y-5+cy,i); ink(q); lay(front,q); (star4(front,x+4,y-9+cy,[3,5,3][i-4],WH) if i in(4,5,6) else 0); (px(back,(np.abs(B.xx-x-1)<.8)&(B.yy<y-6)&(B.yy>y-5+cy+6),(255,226,140)) if i in (3,4) else 0)
        if i in (8,9,10,11): coins(front,x+2,y,[9,14,14,9][i-8],[.25,.55,.85,1.1][i-8],5); 
        if i in (8,9): rays(back,x+3,y,3,[20,13][i-8],10,GO,.3); star4(front,x+4,y,[8,4][i-8],WH)
def cut_arm(a,cx,cy):
    """the straight front arm of drawn frame 5: its own picture, and the body without it"""
    h,w=a.shape[:2]; y,x=np.mgrid[0:h,0:w]; m=(a[...,3]>90)&(x>=cx)&(y>=cy-11)&(y<=cy+12); n,lab,st,_=B.comps(m); best=max(range(1,n),key=lambda q:st[q,2]); m=lab==best; m0=m
    g=(a[...,1]>60)&(a[...,0]<a[...,1]*.82)&(a[...,2]<a[...,1]*.76)&m; hx=x[g&(x>cx+8)]; far=hx.max(); near_=np.sort(hx)[len(hx)//12] if len(hx) else far   # an empty hand: no card left in it
    a=a.copy(); junk=m&(x>=near_)&~g&(a[...,:3].max(2)>120); a[junk]=(44,176,34,255); m&=x<=far+1; ys=[y[m&(x==c)].mean() for c in range(cx+2,cx+st[best,2]-1) if (m&(x==c)).any()]; o=np.zeros_like(a); o[m]=a[m]; r=a.copy(); r[m|m0]=0; r[(x>=cx+2)&(y>=cy-11)&(y<=cy+12)]=0; ay=float(np.polyfit(range(len(ys)),ys,1)[1]); o[(x<cx+6)&(np.abs(y-ay)>4.6)]=0; return o,r,ay,st[best,2]
