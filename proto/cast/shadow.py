from lib import *; import math
from PIL import ImageFont
G='/home/claude/tega-app/proto/burst/art/'
D=op(G+'woods_d.png'); L=op(G+'woods_l.png'); LK=op(G+'lantern.png'); F='/home/claude/tega-app/proto/burst/Jersey15.ttf'
gu=lambda i,d=0:frame(LT+'guard.png',i,58,58,8)
me=op(LT+'me_stand.png')
def scene(ox,oy,m,men,r,out,gone=(),card=None):
    b=D.crop((ox,oy,ox+W,oy+H)); l=L.crop((ox,oy,ox+W,oy+H)); y,x=np.mgrid[0:H,0:W]; lx,ly=m[0]+10,m[1]-4
    rr=np.hypot(x-lx,(y-ly)/.8); mk=np.clip(1.7*(1-rr/r),0,1)
    ang=np.arctan2((y-ly)/.8,x-lx); sh=np.zeros((H,W))
    for gx,gy,i,f in men:
        d=math.hypot(gx-lx,(gy-ly)/.8); a=math.atan2((gy-ly)/.8,gx-lx); h=math.atan2(13,d-4 if d>8 else 4); q=np.abs((ang-a+np.pi)%(2*np.pi)-np.pi); s=(q<h)&(rr>d-3); s=s&(rr<d+(260 if d<46 else 60)); sh=np.maximum(sh,s*1.0)
    q=steps(mk*(1-sh))[...,None]; A=np.array(b).astype(float); B2=np.array(l).astype(float); o=A*(1-q)+B2*q; dark=((sh>0)&(mk>.02))[...,None]; o=np.where(dark,o*np.array([.34,.26,.5,1]),o); o[...,3]=255; im=Image.fromarray(o.clip(0,255).astype(np.uint8))
    S=[(gy,('g',gx,gy,i,f)) for gx,gy,i,f in men]+[(m[1],('m',))]+[(p[1],('x',*p)) for p in gone]
    for _,s in sorted(S,key=lambda v:v[0]):
        if s[0]=='g': t=gu(s[3]); t=t if s[4]>0 else t.transpose(0); put(im,t,s[1],s[2])
        elif s[0]=='m': put(im,me,*m); im.alpha_composite(LK,(int(m[0]+5),int(m[1]-24))); gl=pool((m[0]+10,m[1]-15),20,20); add(im,steps(gl)*.4,(255,190,90))
        else:   # sinking into the shadow
            t=trim(gu(s[3])); t=t if s[4]>0 else t.transpose(0); k=s[5]; t=t.crop((0,0,t.width,int(t.height*k))); a=np.array(t).astype(float); a[...,:3]=a[...,:3]*.35+np.array([70,30,120])*.65*(a[...,:3].max(-1,keepdims=True)/255+.35); yy,xx=np.mgrid[0:t.height,0:t.width]; a[...,3]*=(yy/t.height*.9<B[yy%4,xx%4]+.25); t=Image.fromarray(a.clip(0,255).astype(np.uint8)); im.alpha_composite(t,(int(s[1]-t.width//2),int(s[2]-t.height)))
    finish(im,out,card or [])
def label(p,t,sub):
    i=Image.open(p).convert('RGB'); d=ImageDraw.Draw(i)
    for s,yy,sz,c in ((t,60,76,'#fff3df'),(sub,140,52,'#ffd98a')):
        f=ImageFont.truetype(F,sz); w=d.textlength(s,font=f); d.text(((i.width-w)/2,yy),s,font=f,fill=c,stroke_width=6,stroke_fill='#0b0710')
    i.save(p)
men=[(150,196,1,-1)]
scene(110,40,(48,300),[(128,196,2,-1),(166,232,4,-1),(172,150,1,-1),(120,120,6,-1)],210,'s1.png'); label('s1.png','Too early','thin shadows, nobody is caught')
scene(110,40,(48,300),[(72,268,2,-1)],250,'s2.png',gone=[(106,232,4,-1,.9),(138,196,1,-1,.72),(166,158,6,-1,.5)]); label('s2.png','Let go','his shadow swallows the rest')
A=Image.open('s1.png'); C=Image.open('s2.png'); O=Image.new('RGB',(A.width*2+24,A.height),(8,6,14)); O.paste(A,(0,0)); O.paste(C,(A.width+24,0)); O.save('/home/claude/open/send/Shadow idea.png'); O.resize((O.width//2,O.height//2)).save('/home/claude/open/look/c6.png')
