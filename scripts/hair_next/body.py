"""The bodies (b465): six classes, man and woman, standing and throwing a card. The drawn figures are ours (src/, made on art-places);
here they lose their old head, stand a little shorter so they match the Marshal, and get dressed for the part."""
import os,numpy as np
from PIL import Image
S=os.path.join(os.path.dirname(os.path.abspath(__file__)),'src/')
W,H=104,104; K=['titan','maker','sage','star','monk','tycoon']; CUT=[45,51,61,65,69,74]; FOOT=99
LX,LY=.55,-.83; yy,xx=np.mgrid[0:H,0:W].astype(float)
POS={'m':{'titan':[(-13,-1),(-12,-1),(-11,0),(-10,1),(-9,1),(-9,1),(-9,1),(-10,0),(-12,-1)],'maker':[(-12,-1),(-12,-1),(-11,-1),(-10,-1),(-9,-1),(-9,-1),(-10,-1),(-11,-1),(-12,-1)],'sage':[(-12,-1),(-12,-1),(-11,0),(-9,1),(-9,0),(-9,0),(-9,0),(-11,-1),(-12,-1)],'star':[(-13,-1),(-13,-1),(-13,1),(-11,0),(-10,1),(-9,2),(-10,0),(-12,0),(-13,-1)],'monk':[(-12,-1),(-12,-1),(-11,0),(-9,1),(-7,1),(-7,1),(-8,1),(-11,0),(-12,-1)],'tycoon':[(-12,-1),(-12,0),(-12,1),(-11,1),(-9,0),(-8,1),(-8,1),(-10,0),(-12,-1)]},
'f':{'titan':[(-13,-1),(-13,0),(-12,2),(-11,1),(-10,1),(-10,1),(-10,1),(-12,0),(-13,-1)],'maker':[(-12,-1),(-12,-1),(-11,-1),(-9,-1),(-8,-1),(-8,-1),(-8,-1),(-10,-1),(-12,-1)],'sage':[(-12,-1),(-12,-1),(-11,0),(-9,0),(-9,0),(-9,0),(-9,0),(-11,-1),(-12,-1)],'star':[(-13,-1),(-13,0),(-12,0),(-11,0),(-10,0),(-10,0),(-10,0),(-12,0),(-13,-1)],'monk':[(-13,-2),(-13,-2),(-13,-1),(-12,-3),(-12,-3),(-12,-3),(-12,-3),(-12,-3),(-13,-2)],'tycoon':[(-12,-1),(-12,0),(-11,0),(-11,-1),(-10,-1),(-10,-1),(-10,-1),(-11,-1),(-13,-1)]}}
def load(n): return np.array(Image.open(S+n+'.png').convert('RGBA'))
def comps(m):
    import cv2; return cv2.connectedComponentsWithStats(m.astype('uint8'),connectivity=8)
def clean(a,ox,oy):
    """take the old head off: ox,oy = where the drawing's head moved to"""
    a=a.copy(); h,w=a.shape[:2]; Y,X=np.mgrid[0:h,0:w]; r,g,b=[a[...,i].astype(int) for i in range(3)]; al=a[...,3]>90; x,y=X-ox,Y-oy
    box=(x>=38)&(x<=60)&(y>=8)&(y<=30)&al; green=(g>r*1.15)&(g>b*1.15); mag=(r>g*1.5)&(b>g*1.35); dark=a[...,:3].max(2)<70; grey=(abs(r-g)<26)&(abs(g-b)<30); a[box&((y<28)|green|mag|dark|grey)]=0
    n,lab,st,_=comps(a[...,3]>90); big=1+np.argmax(st[1:,4]) if n>1 else 0
    for q in range(1,n):
        if q!=big: a[lab==q]=0
    a[a[...,3]<=90]=0; return a
def squash(a,oy=0):
    c=[y+0 for y in CUT]; return np.delete(a,c,0)
def vol(o,m,cx,cy,rx,ry,c,k=.4,base=.55,tex=None,edge=1):
    v=base+k*((xx-cx)/rx*LX+(yy-cy)/ry*LY); v=v if tex is None else v+tex; v=np.floor(np.clip(v,0,.999)*6)/5; c=np.array(c,float); R=np.where(v[...,None]<.5,c*(.4+v[...,None]*1.2),c+(255-c)*((v[...,None]-.5)*.9))
    o[m,:3]=np.clip(R,0,255)[m]; o[m,3]=255
    if edge: d=(np.roll(m,1,0)|np.roll(m,-1,0)|np.roll(m,1,1)|np.roll(m,-1,1))&~m&(o[...,3]==0); o[d]=(24,8,20,255)
el=lambda cx,cy,rx,ry:((xx-cx)/rx)**2+((yy-cy)/ry)**2<=1
GO=(240,176,48); MAIN=dict(titan=(204,34,42),maker=(226,112,28),sage=(44,66,150),star=(134,40,160),monk=(120,58,160),tycoon=(20,140,132))
def blank(): return np.zeros((H,W,4),'uint8')
def cape(o,nx,ny,c,l0,l1,r0,r1,bot,f,fold=4.2,jag=1.4):
    t=np.clip((yy-ny-3)/bot,0,1); w=np.sin(f*1.1+t*4)*2.2*t; L=nx-l0-(l1-l0)*t**1.25-w-f_push(f)*t; Rr=nx+r0+(r1-r0)*t-w*.5; m=(yy>=ny+3)&(yy<=ny+3+bot+jag*np.sin((xx-nx)*1.1+f))&(xx>=L)&(xx<=Rr); u=(xx-L)/np.maximum(1,Rr-L); tex=.13*np.sin(u*np.pi*fold+t*1.5)-.18*(u>.72)-.1*t; vol(o,m,nx-6,ny+16,16,40,c,k=.2,base=.5,tex=tex)
PUSH=None
def f_push(f): return PUSH if PUSH is not None else 0
def dress(k,body,nx,ny,f,b):
    """what goes behind and in front of this class's body. nx,ny = the collar"""
    back,front=blank(),blank(); a=body[...,3]>0; r,g,bl=[body[...,i].astype(int) for i in range(3)]; mx,mn=body[...,:3].max(2).astype(int),body[...,:3].min(2).astype(int); lum=(mx+mn)/2; sat=(mx-mn); c=MAIN[k]; rel=yy-ny; near=np.abs(xx-nx)
    if k=='titan':
        t=a&(sat<44)&(lum>95)&(rel<20)&(near<9); v=(lum/255.)[...,None]; body[t,:3]=(np.array([176,196,224])*(.35+v*.8)).clip(0,255)[t]; p=a&(sat<44)&(lum<=80)&(lum>14)&(rel>19); body[p,:3]=(body[...,:3]*.7+np.array([52,30,22])).astype('uint8')[p]; sh=a&(yy>FOOT-10)&(lum>30); body[sh,:3]=(np.array([120,74,40])*(.5+lum[...,None]/255.*1.1)).clip(0,255)[sh]
        belt=a&(rel>=17)&(rel<=19)&(near<8); body[belt,:3]=np.where((rel==18)[...,None],(255,226,130),(176,112,24))[belt]; bk=a&(np.abs(xx-nx-1)<2)&(rel>=16)&(rel<=20); body[bk,:3]=(255,240,170); 
        cape(back,nx,ny,c,8,16,7,8,41,f); vol(front,el(nx-7.6,ny+5.6,5,3.8),nx-7,ny+5,6,5,GO); vol(front,el(nx+7.4,ny+5,3.2,3),nx+7,ny+4,4,4,GO); e=el(nx-7.6,ny+6.6,3,1.6); vol(front,e,nx-7,ny+6,4,3,(255,232,150),edge=0); m=el(nx+1.4,ny+8.6,2.2,2.2); vol(front,m,nx+1,ny+8,2,2,c,edge=1)
    if k=='maker':
        vol(front,el(nx-7.8,ny+5.4,4.6,3.4),nx-7,ny+5,5,4,(126,78,44)); [front.__setitem__((int(ny+6),int(nx-7.8+i)),(255,214,110,255)) for i in (-2,0,2)]; sc=el(nx+.4,ny+1.6,6.4,2.8)&(rel>=0); vol(front,sc,nx,ny+1,7,3,(38,108,122),tex=np.where(((xx-yy)%3)<1,-.14,.04)); tl=(np.abs((yy-ny-7)-(nx+4-xx)*-1.4)<1.6)&(rel>3)&(rel<14)&(xx>nx+2)&(xx<nx+7); vol(front,tl,nx+4,ny+8,4,6,(38,108,122)); back_l=(np.abs((yy-ny-4)-(nx-6-xx)*.6)<1.8)&(xx<nx-5)&(xx>nx-14-f_push(f)); vol(back,back_l,nx-9,ny+6,6,4,(38,108,122))
    if k=='sage':
        cape(back,nx,ny,(34,46,104),8,12,7,8,36,f,fold=5); m=(rel>=1)&(rel<=9+1.2*np.cos((xx-nx)*.8))&(near<=5.6+rel*.72)&~((np.abs(xx-nx-2)<2.4)&(rel>2)); vol(front,m,nx-2,ny+4,10,7,c,tex=.08*np.sin((xx-nx)*1.3)); tr=m&~np.roll(m,-1,0); front[tr,:3]=(248,196,80); [front.__setitem__((int(ny+dy),int(nx+dx)),(255,240,170,255)) for dx,dy in ((-7,5),(-4,8),(6,5))]
    if k=='star':
        cape(back,nx,ny,c,8,14,2,3,33,f,fold=4); 
        for sx,rr in ((-7.8,4.4),(7.6,3)): vol(front,el(nx+sx,ny+4.6,rr,2.4),nx+sx,ny+4,rr,3,(255,206,70)); [front.__setitem__((slice(int(ny+7),int(ny+10)),int(nx+sx+i)),(232,158,34,255) if i%2 else (255,224,120,255)) for i in range(-int(rr)+1,int(rr))]
    if k=='monk':
        cape(back,nx-3,ny+15,c,3,8,0,-1,20,f,fold=2.4,jag=1)
        for i in range(9): t=np.pi*(.06+.88*i/8); x,y=nx+.5+np.cos(t)*6.6,ny+2.6+np.sin(t)*7.4; q=(np.abs(xx-round(x))<.9)&(np.abs(yy-round(y))<.9); front[q]=(150,84,40,255); front[int(round(y)),int(round(x))]=(226,152,84,255)
    if k=='tycoon':
        cape(back,nx,ny,(38,34,62),9,12,8,9,39,f,fold=4,jag=.4); fur=((rel>=0)&(rel<=5.4)&(near>=3.4)&(near<=11)&(rel>=(near-3)*.42)&(rel<=(near-3)*.42+4.6)); vol(front,fur,nx-3,ny+3,11,5,(236,226,210),base=.6,tex=np.where(((xx*2+yy*3)%4)<1.5,-.16,.05)); bt=a&(rel>=17)&(rel<=18)&(near<7); body[bt,:3]=(236,176,60)
    return back,front
# ---- a man and a woman are not the same drawing. How wide each row is, from the collar down: shoulders, chest, waist, hips, thigh, foot
SHAPE={'m':([0,3,9,14,18,23,30,45,60],[1.12,1.3,1.26,1.12,1.04,1.02,1.04,1.04,1.05]),'f':([0,3,9,14,18,23,30,45,60],[.86,.88,.96,.7,.8,1.22,1.14,.94,.9])}
def shape(o,nx,ny,b,hw=7.5,top=0):
    R,V=SHAPE[b]; h,w=o.shape[:2]; c=nx-1; out=o.copy(); x=np.arange(w).astype(float)
    for y in range(max(0,int(ny)+top),h):
        s=np.interp(y-ny,R,V); d=x-c; q=np.where(np.abs(d)<=hw*s,d/s,d-np.sign(d)*hw*(s-1)); j=np.clip(np.round(c+q).astype(int),0,w-1); out[y]=o[y,j]
    return out
def skirt(o,nx,ny,c,y0,y1,w0,w1,f=0,trim=None):
    r=yy-ny; t=np.clip((r-y0)/(y1-y0),0,1); half=w0+(w1-w0)*t; cx=nx-1-np.sin(f)*2*t; hem=y1+1.3*np.cos((xx-cx)*.9); m=(r>=y0)&(r<=hem)&(np.abs(xx-cx)<=half); u=(xx-cx)/np.maximum(1,half); vol(o,m,nx-3,ny+(y0+y1)/2,w1+3,(y1-y0),c,k=.24,base=.5,tex=np.where(np.abs((u*3.1)%1-.5)<.16,-.17,.04)+.06*np.cos(u*3))
    if trim: q=m&~np.roll(m,-1,0); o[q,:3]=trim
def wear_f(k,o,nx,ny,f):
    if k=='star': skirt(o,nx,ny,(128,42,158),17,28,6.4,11.5,f,(255,214,96))
    if k=='titan': skirt(o,nx,ny,(196,34,44),18,25,7.4,10,f,(255,206,90))
def sig(b,k,st,th):
    """the signature move, frame by frame, on the bigger sheet"""
    import moves as M
    w0,h0,f0=W,H,FOOT; M.grid(M.W,M.H,FOOT+M.OY); fr=[]
    try:
        for i,q in enumerate(M.P[k],0):
            bf,arm,lean,dx,dy,push=q[:6]; legs=q[6:]; global PUSH; PUSH=push; p=POS[b][k][bf]; a=clean(th[:,bf*88:(bf+1)*88],*p); gy=p[1]; pic=None
            if arm is not None: pic,a,ay,ln=M.cut_arm(a,48+p[0]+(6 if b=='f' else 7),31+p[1]+5)
            nn,lab,stt,_=comps(a[...,3]>0); [a.__setitem__(lab==q,0) for q in range(1,nn) if stt[q,4]<14]; a=np.delete(a,[y+gy for y in CUT],0); o=blank(); sy=FOOT-(86+gy-len(CUT))+1; X0=12+M.OX
            o[max(0,sy):sy+a.shape[0],X0:X0+88]=a[:H-sy]; nx,ny=48+p[0]+X0,31+p[1]+sy; hip=ny+24
            if k=='titan': lm=(o[...,:3].max(2).astype(int)+o[...,:3].min(2).astype(int))/2; q=(o[...,3]>0)&(yy>FOOT-10)&(lm>30); o[q,:3]=(np.array([120,74,40])*(.5+lm[...,None]/255.*1.1)).clip(0,255)[q]
            if legs:   # the legs, one by one
                L=o.copy(); L[:hip+1]=0; o[hip+1:]=0; split=nx-2; fl,bl=L.copy(),L.copy(); fl[:,:split]=0; bl[:,split:]=0; o2=blank(); M.lay(o2,M.turn(bl,nx-5,hip,legs[1],nx-4,hip-1)); M.lay(o2,M.turn(fl,nx+3,hip,legs[0],nx+1,hip-1)); M.lay(o2,o); o=o2
            bk,ft=dress(k,o,nx,ny,i,b)
            o=shape(o,nx,ny,b); bk=shape(bk,nx,ny,b); ft=shape(ft,nx,ny,b,top=-3)
            if b=='f': wear_f(k,ft if k=='star' and legs else o,nx,ny,i)
            sx=nx+7.2*np.interp(3,*SHAPE[b])-1.6; S0=(sx,ny+5.4); hd=(sx+3,ny+22)
            if pic is not None:
                ax=48+p[0]+(6 if b=='f' else 7); cut=9; up,fo=pic.copy(),pic.copy(); up[:,ax+cut+1:]=0; fo[:,:ax+cut-1]=0; r=lambda d:(np.cos(np.radians(d)),np.sin(np.radians(d))); E=(S0[0]+r(arm[0])[0]*cut,S0[1]+r(arm[0])[1]*cut); hd=(E[0]+r(arm[1])[0]*(ln-cut-2),E[1]+r(arm[1])[1]*(ln-cut-2)); A=blank(); M.lay(A,M.turn(up,ax,ay,arm[0],*S0)); M.lay(A,M.turn(fo,ax+cut,ay,arm[1],*E)); M.lay(o,M.ink(A))
            hy=FOOT-26; T=lambda l:M.turn(l,nx-1,hy,lean,nx-1+dx,hy+dy); t=np.radians(lean); mv=lambda x,y:((x-nx+1)*np.cos(t)-(y-hy)*np.sin(t)+nx-1+dx,(x-nx+1)*np.sin(t)+(y-hy)*np.cos(t)+hy+dy)
            bk,o,ft=T(bk),T(o),T(ft); nn,lab,stt,_=comps(o[...,3]>0); [o.__setitem__(lab==q,0) for q in range(1,nn) if stt[q,4]<20]; hd=mv(*hd); cx,cy=mv(nx,ny); gb,gf=blank(),blank(); M.fxs(k,i,gb,gf,hd,(cx,cy),FOOT); M.lay(o,ft)
            fr.append((bk,o,(gb,gf),(int(round(cx-31)),int(round(cy-36)))))
    finally: M.grid(w0,h0,f0); PUSH=None
    return fr
def build():
    import sys; me=sys.modules[__name__]; sys.modules['body']=me; out={}
    for b in 'mf':
        for k in K:
            st=load(f'cz_{b}_{k}'); th=load(f'cz_{b}_{k}_throw'); p=POS[b][k][0]; a=np.delete(clean(st,0,0),CUT,0); o=blank(); sy=FOOT-(86-len(CUT))+1; dx=p[0]+12
            for y,x in zip(*np.where(a[...,3]>0)):
                if 0<=y+sy<H and 0<=x+dx<W: o[y+sy,x+dx]=a[y,x]
            nx,ny=48+dx,31+sy; bk,ft=dress(k,o,nx,ny,0,b); o=shape(o,nx,ny,b); bk=shape(bk,nx,ny,b); ft=shape(ft,nx,ny,b,top=-3)
            if b=='f': wear_f(k,o,nx,ny,0)
            out[b,k]=[(bk,o,ft,(17+dx,-5+sy))],sig(b,k,st,th)
    return out
if __name__=='__main__':   # a look at every move: python3 scripts/hair/body.py OUT.png [m|f]
    import sys,os as _o; sys.path.insert(0,_o.path.dirname(_o.path.abspath(__file__))); o0=sys.argv[1]; bb=sys.argv[2] if len(sys.argv)>2 else 'mf'; sys.argv=['x']; import view; from view import *
    D=build(); lk=[('fair','blond','quiff'),('gold','black','twoblock'),('tan','black','curlytop'),('deep','black','hightop'),('fair','red','swept'),('peach','brown','sidepart')]; lf=[('gold','black','straight'),('fair','red','pony'),('brown','black','bob'),('peach','blond','wavy'),('deep','black','puffs'),('tan','brown','lob')]
    def paint(o,sk):
        o=o.copy(); r,g,b=[o[...,i].astype(int) for i in range(3)]; m=(o[...,3]>90)&(g>40)&(r<g*.82)&(b<g*.76); o[m,:3]=ramp(SKIN[sk],(g-45)/195.)[m]; return o
    rowsz=[]
    for b in bb:
        for i,k in enumerate(K):
            L=(lk if b=='m' else lf)[i]; hd=comp(L[2],L[0],L[1]); fr=D[b,k][1]; h,w=fr[0][1].shape[:2]; sh=Image.new('RGB',(w*13,h),(106,90,136)); s0=D[b,k][0]
            for n,(bk,o,ft,(ax,ay)) in enumerate(s0+fr):
                c=np.zeros_like(o); j=lambda l:c.__setitem__(l[...,3]>90,l[l[...,3]>90]); (j(ft[0]) if type(ft) is tuple else 0); ft=ft[1] if type(ft) is tuple else ft; j(bk); j(paint(o,L[0]))
                for y,x in zip(*np.where(hd[...,3]>90)):
                    if 0<=y+ay<c.shape[0] and 0<=x+ax<c.shape[1]: c[y+ay,x+ax]=hd[y,x]
                j(ft); f=Image.fromarray(c); sh.paste(f,(n*w,h-f.height),f)
            rowsz.append(sh)
    S_=Image.new('RGB',(rowsz[0].width,sum(r.height for r in rowsz))); y=0
    for r in rowsz: S_.paste(r,(0,y)); y+=r.height
    S_.save(o0)
