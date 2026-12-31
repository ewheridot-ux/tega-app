"""the outpost picture without the people painted into it: every missing pixel is copied from the same picture's own road and grass. python3 plate.py SRC OUT"""
import sys,numpy as np; from PIL import Image
a=np.array(Image.open(sys.argv[1]).convert('RGB')).astype(np.int32); H,W=a.shape[:2]; m=np.zeros((H,W),bool); Y,X=np.mgrid[0:H,0:W]
def box(x0,y0,x1,y1): m[y0:y1,x0:x1]=1
def dot(x,y,r,q=None): m[((X-x)/r)**2+((Y-y)/(q or r))**2<1]=1
box(143,233,166,272); dot(168,252,14,15); dot(170,266,16,9)
for x0,y0,x1,y1,lx,ly in [(30,340,52,382,55,362),(52,356,74,398,77,378),(76,322,98,364,101,346),(152,406,176,448,149,430),(186,406,212,450,186,431),(180,436,206,478,177,458)]: box(x0,y0,x1,y1); dot(lx,ly,19,21)
box(18,376,50,392); box(28,392,72,410)
M=m.copy(); r=4; rng=np.random.default_rng(3); known=~m; b=a.copy()
def src(y0,y1,x0,x1):
    c=[(y,x) for y in range(max(r,y0),min(H-r,y1)) for x in range(max(r,x0),min(W-r,x1)) if not M[y-r:y+r+1,x-r:x+r+1].any()]; return np.array(c)
S={0:src(236,300,134,200),1:src(300,500,0,230)}
P={k:np.stack([a[y-r:y+r+1,x-r:x+r+1] for y,x in v]) for k,v in S.items()}
while m.any():
    e=m&(np.roll(known,1,0)|np.roll(known,-1,0)|np.roll(known,1,1)|np.roll(known,-1,1)); L=np.argwhere(e); L=[(y,x) for y,x in L]; L.sort(key=lambda q:-known[max(0,q[0]-r):q[0]+r+1,max(0,q[1]-r):q[1]+r+1].sum())
    for y,x in L[:max(1,len(L)//3)]:
        if not m[y,x]: continue
        yy=min(max(y,r),H-r-1); xx=min(max(x,r),W-r-1); k=known[yy-r:yy+r+1,xx-r:xx+r+1]; t=b[yy-r:yy+r+1,xx-r:xx+r+1]; s=0 if y<290 else 1; D=((P[s]-t)**2).sum(3); D=(D*k).sum((1,2)); D=D+((S[s]-[yy,xx])**2).sum(1)*2.0; i=np.argmin(D*(1+rng.random(len(D))*.06)); q=P[s][i]
        for dy in range(-2,3):
            for dx in range(-2,3):
                Yy,Xx=yy+dy,xx+dx
                if m[Yy,Xx]: b[Yy,Xx]=q[r+dy,r+dx]; m[Yy,Xx]=0; known[Yy,Xx]=1
        if m[y,x]: b[y,x]=q[y-yy+r,x-xx+r]; m[y,x]=0; known[y,x]=1
Image.fromarray(b.astype('uint8')).quantize(200,dither=0).save(sys.argv[2],optimize=True)
