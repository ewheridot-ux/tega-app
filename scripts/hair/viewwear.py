import sys; sys.argv=[sys.argv[0]]+sys.argv[1:]
from view import *; import wear
H=heads(); RP=[np.array(c) for c in [(60,14,40),(130,30,70),(206,56,96),(240,130,150)]]
def dye(o):
    o=o.copy(); r,g,b=[o[...,i].astype(int) for i in range(3)]; m=(o[...,3]>0)&(g==0)&(r==b)&(r>40); v=np.clip((r-50)/195,0,.999)*3; i=v.astype(int); f=(v-i)[...,None]; R=np.array(RP,float); o[m,:3]=(R[i]*(1-f)+R[np.minimum(3,i+1)]*f)[m]; return o
def over(c,l,dy=0):
    l=np.roll(l,dy,0); a=l[...,3:]/255; c=c.astype(float); c[...,:3]=c[...,:3]*(1-a)+l[...,:3]*a; c[...,3]=np.maximum(c[...,3],l[...,3]); return c.astype('uint8')
def cc(b,hair,hat=None,items=()):
    a,sil,sk=H[b]; cut=wear.T[hat][2] if hat else 0
    import types; old=styles.make
    def mk(k,b_,s_,k_): h=old(k,b_,s_,k_); [h.L[q]['m'].__iand__(yy>=cut) for q in 'FB'] if cut else 0; return h
    styles.make=mk; c=comp(b,hair,H); styles.make=old
    for D,k in items: c=over(c,dye(D[k][1]),-2 if b=='f' else 0)
    if hat: c=over(c,dye(wear.T[hat][1]))
    return c
yy=engine.yy; hs=['afro','swept','curls','bob','locs','buzz','straight','braids']; L=[cc('mf'[i%2],hs[i%8],k) for i,k in enumerate(wear.T)]+[cc('mf'[i%2],'buzz' if i%2==0 else 'lowpony',None,[(D,k)]) for D in (wear.Fc,wear.M,wear.J) for i,k in enumerate(D)]
C,Z,w,h=11,3,50,56; o=Image.new('RGB',(C*w*Z,-(-len(L)//C)*h*Z),(106,90,136))
for i,c in enumerate(L): f=Image.fromarray(c).crop((12,0,12+w,h)).resize((w*Z,h*Z),0); o.paste(f,((i%C)*w*Z,(i//C)*h*Z),f)
o.save('/tmp/h2.png'); print(len(wear.T),len(wear.Fc),len(wear.M),len(wear.J))
