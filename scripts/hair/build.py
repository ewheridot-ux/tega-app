"""python3 scripts/hair/build.py : draws every hairstyle, beard, hat and mark and writes them into web/src/art/pxk6.js as two sheets of 80x80 tiles."""
import sys,os,json,base64,io,numpy as np
from PIL import Image
D=os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0,D); import engine,styles,wear
P=os.path.join(D,'../../web/src/art/pxk6.js'); s=open(P).read(); p0,p1=s.index('{'),s.rindex('}')+1; A=json.loads(s[p0:p1])
im=lambda u:np.array(Image.open(io.BytesIO(base64.b64decode(u.split(',')[1]))).convert('RGBA'))
def url(o,q=0): f=io.BytesIO(); i=Image.fromarray(o); i.save(f,'PNG',optimize=True); return 'data:image/png;base64,'+base64.b64encode(f.getvalue()).decode()
W,H=96,94
# her eyebrows were holes in the drawing: fill them with hair colour, every class and every frame
x0,y0,x1,y1=A['F']['f_box']
for k,F in A['F'].items():
    if not k.startswith('f_') or k=='f_box': continue
    o=im(F['src']); ch=0
    for f in range(F['n']):
        ax,ay=F['at'][f]; g=o[:,f*W:(f+1)*W]; t=g[...,3]<90; out=np.zeros_like(t); out[0]=t[0]; out[-1]=t[-1]; out[:,0]=t[:,0]; out[:,-1]=t[:,-1]
        while 1:
            n=t&(out|np.roll(out,1,0)|np.roll(out,-1,0)|np.roll(out,1,1)|np.roll(out,-1,1))
            if (n==out).all(): break
            out=n
        h=t&~out; yy,xx=np.mgrid[0:H,0:W]; h&=(xx>=x0+ax)&(xx<=x1+ax+2)&(yy>=y0+ay+8)&(yy<=y0+ay+15); g[h]=(236,41,146,255); ch+=int(h.sum())
    if ch: F['src']=url(o)
def head(b):
    f=im(A['F'][b+'_titan_stand']['src'])[:,:W]; o=np.zeros((80,80,4),'uint8'); ox=5 if b=='m' else 7; o[0:79]=f[15:94,ox:ox+80]; r,g,bl=[o[...,i].astype(int) for i in range(3)]; al=o[...,3]>90; sk=al&(g>r*1.2)&(g>bl*1.3)&(np.arange(80)[:,None]<44); sil=al.copy(); sil[43:]=0; sil[33 if b=='m' else 31:,:26]=0; return sil,sk
HD={b:head(b) for b in 'mf'}; T=[]
def tile(o):
    if o is None: return -1
    o=o.copy(); ink=(o[...,3]>0)&(o[...,0]==0); o[...,1]=(o[...,1]//36)*36; o[...,2]=(o[...,2]//32)*32; o[ink,:3]=0
    for i,q in enumerate(T):
        if (q==o).all(): return i
    T.append(o); return len(T)-1
Hs,Bs={},{}
for k,(n,cat,fn) in styles.S.items():
    Hs[k]=[n,cat]+[tile(styles.make(k,b,*HD[b]).out(q)) for b in 'mf' for q in 'FB']
for k,(n,fn) in styles.B.items():
    r=[]
    for b in 'mf': h=engine.Hair(b,*HD[b]); fn(h); r.append(tile(h.out('F')))
    Bs[k]=[n]+r
def sheet(T): C=16; o=np.zeros((-(-len(T)//C)*80,C*80,4),'uint8'); [o.__setitem__((slice(i//C*80,i//C*80+80),slice(i%C*80,i%C*80+80)),t) for i,t in enumerate(T)]; return url(o)
U=[]; L={'H':Hs,'B':Bs,'src':sheet(T)}
for g,Q in (('T',wear.T),('Fc',wear.Fc),('M',wear.M),('J',wear.J)):
    L[g]={k:[v[0],len(U)+i]+list(v[2:]) for i,(k,v) in enumerate(Q.items())}; U+=[v[1] for v in Q.values()]
L['wear']=sheet(U); A['L']=L; out=s[:p0]+json.dumps(A,separators=(',',':'))+s[p1:]; open(P,'w').write(out); print(len(Hs),'hair',len(Bs),'beards',len(U),'to wear;',len(T),'tiles;',len(L['src'])//1024,'+',len(L['wear'])//1024,'KB')
