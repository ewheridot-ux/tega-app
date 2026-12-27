import sys,importlib,numpy as np
from PIL import Image
sys.path.insert(0,'/home/claude/tega-app/scripts/hair')
import engine,styles
def heads():
    o={}
    for b in 'mf':
        a=np.array(Image.open(f'/tmp/base_{b}.png')); r,g,bl=[a[...,i].astype(int) for i in range(3)]; al=a[...,3]>90
        sk=al&(g>r*1.2)&(g>bl*1.3); sil=al.copy(); sil[43:]=0; ey=39 if b=='m' else 37; sil[33 if b=='m' else 31:,:26]=0
        o[b]=(a,sil,sk&(np.arange(80)[:,None]<44))
    return o
RAMP=[np.array(c) for c in [(28,15,10),(58,33,21),(90,54,35),(125,81,55),(176,124,86)]]
def tint(L,ramp):
    o=L.copy(); m=(L[...,3]>0)&(L[...,0]>0); v=(L[...,0].astype(float)-28)/222*3.2; i=np.clip(v.astype(int),0,3); f=np.clip(v-i,0,1)[...,None]; R=np.array(ramp,float); c=R[i]*(1-f)+R[i+1]*f; o[m,:3]=c[m]; o[(L[...,3]>0)&(L[...,0]==0),:3]=(20,8,24); return o
def comp(b,name,H,ramp=RAMP,skin=((61,32,22),(173,115,73))):
    a,sil,sk=H[b]
    r=g=None
    if name[0]=="@": h=engine.Hair(b,sil,sk); styles.B[name[1:]][1](h)
    else: h=styles.make(name,b,sil,sk)
    F,B=h.out('F'),h.out('B'); base=a.copy(); r,g,bl=[a[...,i].astype(int) for i in range(3)]; gr=(a[...,3]>90)&(g>r*1.2)&(g>bl*1.3); t=np.clip((g-45)/195,0,1)[...,None]; base[gr,:3]=(np.array(skin[0])*(1-t)+np.array(skin[1])*t)[gr]
    mg=(a[...,3]>90)&(r>150)&(g<90)&(bl>90)&(np.arange(80)[:,None]<33); base[mg,:3]=ramp[1]
    c=np.zeros((80,80,4),'uint8')
    for l in (tint(B,ramp) if B is not None else None,base,tint(F,ramp) if F is not None else None):
        if l is not None: m=l[...,3]>90; c[m]=l[m]
    return c
if __name__=='__main__':
    H=heads(); names=sys.argv[2].split(',') if len(sys.argv)>2 and sys.argv[2] else list(styles.S); bs=sys.argv[3] if len(sys.argv)>3 else 'mf'; C=int(sys.argv[4]) if len(sys.argv)>4 else 8; Z=int(sys.argv[5]) if len(sys.argv)>5 else 4
    x0,y0,w,h=12,0,50,66; L=[(b,n) for n in names for b in bs]; o=Image.new('RGB',(C*w*Z,-(-len(L)//C)*h*Z),(106,90,136))
    for i,(b,n) in enumerate(L): f=Image.fromarray(comp(b,n,H)).crop((x0,y0,x0+w,y0+h)).resize((w*Z,h*Z),0); o.paste(f,((i%C)*w*Z,(i//C)*h*Z),f)
    o.save(sys.argv[1])
