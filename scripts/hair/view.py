import sys,numpy as np
from PIL import Image
sys.path.insert(0,'/home/claude/tega-app/scripts/hair')
import engine,styles,head as HD
from engine import N
hx=lambda s:np.array([int(s[i:i+2],16) for i in (1,3,5)],float)
SKIN={'deep':['#2c1a17','#442a22','#624033','#8a5a48'],'brown':['#663a26','#8c5637','#ad7349','#c48a5c'],'tan':['#805626','#a97a3c','#cda05c','#e8c080'],'gold':['#b07c38','#dcac5e','#f6d28a','#ffe6b0'],'fair':['#cc8d78','#f3c3ab','#ffe3d2','#fff2e8'],'peach':['#a87452','#d8a57c','#f2caa2','#ffe0c0']}
HAIR={'black':['#08070b','#17141d','#2a2633','#474254'],'brown':['#1c0f0a','#3a2115','#5a3623','#7d5137'],'blond':['#6b4a14','#a87a26','#dcb04a','#f7dc8a'],'red':['#4a2410','#7d431c','#b0692f','#d9934f'],'chest':['#2a120a','#542618','#7e3f28','#a8623f'],'grey':['#4a4a55','#7a7a88','#aeaebb','#e2e2ea']}
def ramp(L,v): L=np.array([hx(c) for c in L]); v=np.clip(v,0,.999)*3; i=v.astype(int); f=(v-i)[...,None]; return L[i]*(1-f)+L[np.minimum(3,i+1)]*f
def tintH(L,r):
    o=L.copy(); m=(L[...,3]>0)&(L[...,0]>0); o[m,:3]=ramp(HAIR[r],(L[...,0].astype(float)-28)/222)[m]; o[(L[...,3]>0)&~m,:3]=(18,7,24); return o
def tintF(L,sk,hr,eye='#5a3418'):
    o=L.copy(); a=L[...,3]>0; c=L[...,0]; v=L[...,1]/250.; S=ramp(SKIN[sk],v); m=a&(c==10); o[m,:3]=S[m]
    for k in (20,21): m=a&(c==k); o[m,:3]=(hx(eye)*(v[...,None]*1.25))[m].clip(0,255)
    m=a&(c==30); o[m,:3]=ramp(HAIR[hr],v)[m]; m=a&(c==40); lp=ramp(SKIN[sk],np.full(v.shape,.16))*.82+np.array([190,70,80])*.18; o[m,:3]=(lp*(.8+v[...,None]*.55)).clip(0,255)[m]; m=a&(c==250); o[m,:3]=(np.repeat(L[...,1:2],3,2)*.62+np.array(hx(SKIN[sk][3]))*.38)[m]; m=a&(c==0); o[m,:3]=(22,8,24); return o
def over(c,l):
    if l is not None: m=l[...,3]>90; c[m]=l[m]
WC=['#3c0a1a','#8a1c32','#d23a4c','#ff8a86']
def dye(o):
    o=o.copy(); r,g,b=[o[...,i].astype(int) for i in range(3)]; m=(o[...,3]>0)&(g==0)&(r==b)&(r>40); L=np.array([hx(c) for c in WC]); q=np.clip((r-50)/195.,0,.999)*3; i=q.astype(int); f=(q-i)[...,None]; o[m,:3]=(L[i]*(1-f)+L[np.minimum(3,i+1)]*f)[m]; return o
def blend(c,l): a=l[...,3:]/255.; z=c.astype(float); z[...,:3]=z[...,:3]*(1-a)+l[...,:3]*a; z[...,3]=np.maximum(z[...,3],l[...,3]); c[:]=z.astype('uint8')
def comp(style=None,sk='fair',hr='brown',jaw='soft',eye='round',brow='even',nose='button',mouth='smile',beard=None,hat=None,on=()):
    import wear; cut=wear.T[hat][2] if hat else 0
    h0,sil=HD.head(jaw); c=np.zeros((N,N,4),'uint8'); H=None
    if style: H=styles.make(style,'m',sil&(engine.yy<43)&~((engine.xx<28.6)&(engine.yy>32.4)),sil); [H.L[q]['m'].__iand__(engine.yy>=cut) for q in 'FB']; over(c,(lambda q:None if q is None else tintH(q,hr))(H.out('B')))
    for l in (h0,HD.nose(nose),HD.mouth(mouth),HD.eyes(eye),HD.brows(brow)): over(c,tintF(l,sk,hr))
    if beard: b=engine.Hair('m',sil,sil&(engine.xx>28)); styles.B[beard][1](b); over(c,tintH(b.out('F'),hr))
    if H: q=H.out('F'); over(c,None if q is None else tintH(q,hr))
    for D_,k in on: blend(c,dye(D_[k][1]))
    if hat: blend(c,dye(wear.T[hat][1]))
    return c
def sheet(L,out,C=10,Z=6,box=(12,4,46,52)):
    w,h=box[2]-box[0],box[3]-box[1]; o=Image.new('RGB',(C*w*Z,-(-len(L)//C)*h*Z),(106,90,136))
    for i,c in enumerate(L): f=Image.fromarray(c).crop(box).resize((w*Z,h*Z),0); o.paste(f,((i%C)*w*Z,(i//C)*h*Z),f)
    o.save(out)
if __name__=='__main__':
    P=[('fair','blond'),('gold','black'),('tan','black'),('deep','black'),('fair','red'),('peach','brown'),('brown','black'),('fair','chest')]
    ns=sys.argv[2].split(',') if len(sys.argv)>2 and sys.argv[2] else list(styles.S); sheet([comp(n,*P[i%len(P)]) for i,n in enumerate(ns)],sys.argv[1],int(sys.argv[3]) if len(sys.argv)>3 else 12,int(sys.argv[4]) if len(sys.argv)>4 else 4)
