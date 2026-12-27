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
def f_push(f): return [0,0,1,3,5,5,4,2,1][int(f)%9]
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
def build():
    out={}
    for b in 'mf':
        for k in K:
            st=load(f'cz_{b}_{k}'); th=load(f'cz_{b}_{k}_throw'); P=POS[b][k]; dx0=12; fr=[]
            r0=P[0]; J=[(clean(st,0,0),r0[0]+dx0,(0,0),0)]
            for f in range(9): J.append((clean(th[:,f*88:(f+1)*88],*P[f]),dx0,P[f],f))
            for n,(a,dx,p,f) in enumerate(J):
                gy=r0[1] if n else 0; lift=0; a=np.delete(a,[y+gy for y in CUT],0); ys=np.where((a[...,3]>0).any(1))[0]
                o=blank(); bot=(86+gy-len(CUT)) ; sy=FOOT-bot+1
                for y,x in zip(*np.where(a[...,3]>0)):
                    Y,X=y+sy,x+dx
                    if 0<=Y<H and 0<=X<W: o[Y,X]=a[y,x]
                nx,ny=48+p[0]+dx,31+p[1]+sy; bk,ft=dress(k,o,nx,ny,f,b); fr.append((bk,o,ft,(17+p[0]+dx,-5+p[1]+sy)))
            out[b,k]=fr
    return out
if __name__=='__main__':
    import sys; sys.path.insert(0,os.path.dirname(S[:-1])); sys.argv=['x']; import view; from view import *
    B=build(); lk=[('fair','blond','quiff'),('gold','black','twoblock'),('tan','black','middle'),('deep','black','hightop'),('fair','red','beach'),('peach','brown','sidebraid')]; Z=3; w,h=88,100; sh=Image.new('RGB',(6*w*Z,4*h*Z),(106,90,136))
    def paint(o,sk):
        o=o.copy(); r,g,b=[o[...,i].astype(int) for i in range(3)]; m=(o[...,3]>90)&(g>40)&(r<g*.82)&(b<g*.76); o[m,:3]=ramp(SKIN[sk],(g-45)/195.)[m]; return o
    n=0
    for f in (0,6):
        for b in 'mf':
            for i,k in enumerate(K):
                bk,o,ft,(ax,ay)=B[b,k][f]; L=lk[(i+(b=='f')*3)%6]; hd=comp(L[2],L[0],L[1],eye=list(HD.EYE)[n%9],jaw=list(HD.JAW)[n%5]); c=blank(); 
                import styles as ST
                for l in (bk,paint(o,L[0]),ft): q=l[...,3]>90; c[q]=l[q]
                for y,x in zip(*np.where(hd[...,3]>90)):
                    if 0<=y+ay<H and 0<=x+ax<W: c[y+ay,x+ax]=hd[y,x]
                j=Image.fromarray(c).crop((8,2,8+w,2+h)).resize((w*Z,h*Z),0); sh.paste(j,((n%6)*w*Z,(n//6)*h*Z),j); n+=1
    sh.save('/tmp/a.png')
