"""The hair painter (b463). Every style is built from locks, plaits, twists, locs and coils laid on the real head, front and back layers apart.
A layer is a small picture: red = how lit (0 ink .. 250), green = how far from the root (for tips), blue = which lock (for streaks)."""
import numpy as np, math
N=64
# b465: one head for everybody, 12 pixels of face on a body four heads tall. Shapes are written in the old, bigger units and land on the small grid through this map
SC=.62; HX,HY=23,19
nat=lambda x,y:((x-24)*SC+HX,(y-18)*SC+HY)
def bez(p,n=60):
    p=np.array(p,float)
    if len(p)==2: t=np.linspace(0,1,n)[:,None]; return p[0]*(1-t)+p[1]*t
    q=np.vstack([2*p[0]-p[1],p,2*p[-1]-p[-2]]); o=[]; m=len(p)-1
    for i in range(m):
        a,b,c,d=q[i:i+4]; t=np.linspace(0,1,max(2,n//m),endpoint=i==m-1)[:,None]
        o.append(.5*((2*b)+(c-a)*t+(2*a-5*b+4*c-d)*t*t+(-a+3*b-3*c+d)*t**3))
    return np.vstack(o)
LX,LY=.55,-.83
IY,IX=np.mgrid[0:N,0:N]; xx=(IX-HX)/SC+24.; yy=(IY-HY)/SC+18.
class Hair:
    def __init__(s,body,sil,skin):
        s.f=body=='f'; s.sil=sil; s.skin=skin; s.L={k:dict(v=np.zeros((N,N)),a=np.zeros((N,N)),i=np.zeros((N,N)),m=np.zeros((N,N),bool)) for k in 'FB'}; s.k='F'; s.crown=0; s.n=0; s.rng=np.random.RandomState(7)
    def M(s,p):   # hair stays close to the head: whatever would stick out far is drawn in
        g=lambda d,r,k: d if abs(d)<=r else np.sign(d)*(r+(abs(d)-r)*k)
        return [(36.6+g(x-36.6,11,.62),y) for x,y in p]
    def on(s,k): s.k=k; return s
    def put(s,mask,v,al,i):
        L=s.L[s.k]; L['v'][mask]=v[mask] if hasattr(v,'shape') else v; L['a'][mask]=al[mask] if hasattr(al,'shape') else al; L['i'][mask]=i[mask] if hasattr(i,'shape') else i; L['m']|=mask
    def lock(s,p,w=2,w1=None,mid=None,kind='',tone=0,a0=0,a1=1,sheen=.22,raw=0,sep=1,per=3.4,amp=.0,wave=5.):
        w*=1.1; w1=None if w1 is None else max(.8,w1*1.1); w=max(w,.82); per=max(per*1.42,4.9)
        c=bez(p if raw else s.M(p)); d=np.r_[0,np.cumsum(np.hypot(*np.diff(c,axis=0).T))]; ln=d[-1]; t=d/max(ln,1e-6)
        if amp:   # a wave in it
            g=np.gradient(c,axis=0); g/=np.maximum(1e-6,np.hypot(g[:,0],g[:,1]))[:,None]; c=c+np.c_[-g[:,1],g[:,0]]*(np.sin(d/wave*2*np.pi+s.n)*amp*np.minimum(1,t*4))[:,None]
        w1=w*.35 if w1 is None else w1; W=w+(w1-w)*t if mid is None else np.where(t<.5,w+(mid-w)*np.sin(t*np.pi),w1+(mid-w1)*np.sin(t*np.pi))
        if kind=='braid': W=W*(1+.16*np.cos(d/per*2*np.pi))
        if kind=='loc': W=W*(1+.08*np.sin(d*.9+s.n*2.1))
        g=np.gradient(c,axis=0); g/=np.maximum(1e-6,np.hypot(g[:,0],g[:,1]))[:,None]
        x0,x1,y0,y1=0,N,0,N
        X,Y=xx[y0:y1,x0:x1],yy[y0:y1,x0:x1]; D=(X[...,None]-c[:,0])**2+(Y[...,None]-c[:,1])**2; j=D.argmin(-1); dd=np.sqrt(D.min(-1)); w_=W[j]; ins=dd<=w_
        sd=((X-c[j,0])*-g[j,1]+(Y-c[j,1])*g[j,0])/np.maximum(.6,w_); nx,ny=-g[j,1]*sd,g[j,0]*sd; T=t[j]; S=d[j]
        v=.56+tone+.34*(nx*LX+ny*LY)+sheen*np.exp(-((T-.3)/.16)**2)*(1-abs(sd))-.1*T
        if kind=='braid': ph=(S/per+abs(sd)*.45+s.n*s.n*.31)%1; v=np.where(ph<.24,.12,v+.12*(1-ph)); 
        elif kind=='twist': ph=(S/per+sd*.42+s.n*s.n*.31)%1; v=np.where(ph<.26,.16,v+.1)
        elif kind=='loc': v=v+.09*np.sin(S*1.7+s.n*2.4+sd*2)
        lit=nx*LX+ny*LY
        if sep and w_.max()>1.1: v=np.where((lit<-.62)&(dd>w_-1.45),.1,v)
        s.n+=1; m=np.zeros((N,N),bool); m[y0:y1,x0:x1]=ins; V=np.zeros((N,N)); V[y0:y1,x0:x1]=np.clip(v,.06,1); A=np.zeros((N,N)); A[y0:y1,x0:x1]=np.clip(a0+(a1-a0)*T,0,1); s.put(m,V,A,30+(s.n*67)%200); return s
    def sheet(s,A,B,n,w=2,**k):
        """hair combed from curve A to curve B, one lock at a time"""
        A,B=np.array(A,float),np.array(B,float); tn=k.pop('tones',(0,.05,-.05,.03,-.03))
        for i in range(n): u=i/max(1,n-1); s.lock([tuple(q) for q in A*(1-u)+B*u],w,sep=i%2 if n>4 else 1,tone=tn[i%len(tn)]+k.get('tone0',0),**{a:b for a,b in k.items() if a!='tone0'})
        return s
    def coil(s,cx,cy,rx,ry,grain=3.1,rough=.7,tone=0,raw=0,shape=None,cut=None,al=(0,1)):
        grain=grain*1.4 if grain<8 else grain; """a cloud of coils: a round body, lit like a ball, its surface and its edge made of little curls"""
        (cx,cy),=s.M([(cx,cy)]) if not raw else [(cx,cy)]; rx=rx if rx<=12 else 12+(rx-12)*.6; ry=ry if ry<=11 else 11+(ry-11)*.7; pts=[]; r=np.random.RandomState(int(cx*7+cy*13+rx*3)); step=grain*.86; row=0; y=cy-ry-2
        while y<cy+ry+2:
            x=cx-rx-2+(row%2)*grain*.5
            while x<cx+rx+2: pts.append((x+r.uniform(-.5,.5),y+r.uniform(-.45,.45))); x+=grain
            y+=step; row+=1
        P=np.array(pts); inside=((P[:,0]-cx)/rx)**2+((P[:,1]-cy)/ry)**2<=1 if shape is None else shape(P[:,0],P[:,1],cx,cy,rx,ry); P=P[inside]
        if not len(P): return s
        D=np.sqrt((xx[...,None]-P[:,0])**2+(yy[...,None]-P[:,1])**2); j=D.argmin(-1); d=D.min(-1); R=grain*rough; m=(d<=R) if shape is not None else (d<=R*1.6)&(((xx-cx)/(rx+.7))**2+((yy-cy)/(ry+.7))**2<=1)
        gx,gy=(P[j,0]-cx)/rx,(P[j,1]-cy)/ry; ball=.5+.34*(gx*LX+gy*LY)+.06*np.sqrt(np.clip(1-gx**2-gy**2,0,1)); lx,ly=(xx-P[j,0])/R,(yy-P[j,1])/R; loc=lx*LX+ly*LY
        v=ball+tone+.2*np.clip(loc,-1,1); v=np.where((d>R*.62)&(loc<-.25),v-.2,v)
        if cut is not None: m&=cut
        s.n+=1; A=np.clip(al[0]+(al[1]-al[0])*np.sqrt(gx**2+gy**2),0,1); s.put(m,np.clip(v,.08,1),A,(((np.arctan2(gy,gx)+3.15)*2.4).astype(int)*37+s.n*67)%200+30); return s
    # the scalp: where hair grows on this head
    def scalp(s,front=26.2,temple=30.5,burn=35,nape=0,grow=0,back=None):
        k=s.sil.copy()
        for _ in range(grow): k=k|np.roll(k,1,0)|np.roll(k,-1,0)|np.roll(k,1,1)|np.roll(k,-1,1)
        f=0; X=xx; hl=np.where(X>=32,front-1.9+1.6*np.clip((33.5-X)/2,0,1)-.9*np.exp(-((X-40)/4)**2)+1.2*np.clip((X-45)/3,0,1),burn); hl=np.where(X<temple-1.6,32.4,hl); m=k&(yy<=hl-f)
        if nape: m|=k&(X>=26)&(X<=30.6)&(yy>38-f)&(yy<=nape-f)&(X<30)
        return m
    def cap(s,tone=0,tex='',**k):
        m=s.scalp(**k); gx,gy=(xx-36.5)/12,(yy-29)/12; v=.5+tone+.27*(gx*LX+gy*LY); r=np.random.RandomState(3).rand(N,N)
        if tex=='buzz': v=v-.07+.09*(r-.5)
        if tex=='waves': q=np.hypot(xx-30,(yy-24)*1.15)-.5*np.sin(xx*.9); v=v+np.where((q/2.7)%1<.42,-.2,.1)
        if tex=='coil': v=v+.0
        s.put(m,np.clip(v,.08,.95),np.full((N,N),.05),30); return s
    def erase(s,m,k='FB'):
        for q in k: s.L[q]['m']&=~m
        return s
    def out(s,k,face=True):
        L=s.L[k]; m=L['m'].copy()
        # never over the eyes
        if k=='F' and face:
            e=np.zeros((N,N),bool); 
            e[27:30,29:31]=1; e[27:30,33:35]=1
            if getattr(s,'open',0): e[27:35,28:36]=1   # the face is never behind the hair
            m&=~e
            if getattr(s,'open',0):   # a crown is round: shave the square corners off the top of the head
                m&=~((yy<24)&(yy>14.4)&(np.abs(xx-36.6)>6)&(np.abs(xx-36.6)<16)&(((xx-36.6)/14.6)**2+((yy-28)/13.4)**2>1)) if s.crown else True
        if not m.any(): return None
        o=np.zeros((N,N,4),'uint8'); v=np.floor(np.clip(L['v'],0,.999)*5)/4
        o[...,0]=np.where(m,np.clip(28+v*222,28,250),0); o[...,1]=np.where(m,L['a']*250,0); o[...,2]=np.where(m,L['i'],0); o[...,3]=m*255
        d=(np.roll(m,1,0)|np.roll(m,-1,0)|np.roll(m,1,1)|np.roll(m,-1,1))&~m
        if k=='F':
            onsk=d&s.skin; o[onsk]=(28,0,30,255); d&=~s.skin
            if face: o[e]=0; d&=~e
        o[d]=(0,0,0,255); return o
