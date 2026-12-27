"""python3 scripts/hair/build.py : draws everybody (bodies, heads, faces, hair, hats, marks) and writes web/src/art/pxk6.js. Then: node scripts/app-src.mjs pack"""
import sys,os,json,base64,io,numpy as np
from PIL import Image
D=os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0,D); import engine,styles,wear,body,head as HD
P=os.path.join(D,'../../web/src/art/pxk6.js'); s=open(P).read(); p0,p1=s.index('{'),s.rindex('}')+1; A=json.loads(s[p0:p1]); N=engine.N
def url(o): f=io.BytesIO(); Image.fromarray(o).save(f,'PNG',optimize=True); return 'data:image/png;base64,'+base64.b64encode(f.getvalue()).decode()
def sheet(T): C=16; o=np.zeros((-(-len(T)//C)*N,C*N,4),'uint8'); [o.__setitem__((slice(i//C*N,i//C*N+N),slice(i%C*N,i%C*N+N)),t) for i,t in enumerate(T)]; return url(o)
F={}
def strip(fr,split=0):
    h,w=fr[0][1].shape[:2]; n=len(fr); P=[np.zeros((h,w*n,4),'uint8') for _ in range(4)]
    for i,(back,o,ft,at) in enumerate(fr):
        sl=slice(i*w,(i+1)*w); P[0][:,sl]=back
        if split: P[2][:,sl]=ft[1]; P[3][:,sl]=ft[0]
        else: q=ft[...,3]>90; o[q]=ft[q]
        o[o[...,3]>0,3]=255; P[1][:,sl]=o
    return {'bk':url(P[0]),'src':url(P[1]),**({'fx':url(P[2]),'fb':url(P[3])} if split else {}),'at':[[int(v) for v in f[3]] for f in fr],'w':w,'h':h}
for (b,k),(st,mv) in body.build().items(): F[f'{b}_{k}']=strip(st); F[f'{b}_{k}_sig']=strip(mv,1)
T=[]
def tile(o):
    if o is None: return -1
    o=o.copy(); ink=(o[...,3]>0)&(o[...,0]==0); o[...,1]=(o[...,1]//36)*36; o[...,2]=(o[...,2]//32)*32; o[ink,:3]=0; T.append(o); return len(T)-1
_,sil=HD.head('soft'); cap=sil&(engine.yy<43)&~((engine.xx<28.6)&(engine.yy>32.4)); L={'H':{},'B':{}}
for cat in ('short','long','tied','curly','coily','braids'):
    for k,(n,c,fn) in styles.S.items():
        if c==cat: h=styles.make(k,'m',cap,sil); L['H'][k]=[n,c,tile(h.out('F')),tile(h.out('B'))]
for k,(n,fn) in styles.B.items(): h=engine.Hair('m',sil,sil&(engine.xx>28)); fn(h); L['B'][k]=[n,tile(h.out('F'))]
L['src']=sheet(T); U=[]
for g,Q in (('T',wear.T),('Fc',wear.Fc),('M',wear.M),('J',wear.J)): L[g]={k:[v[0],len(U)+i]+list(v[2:]) for i,(k,v) in enumerate(Q.items())}; U+=[v[1] for v in Q.values()]
L['wear']=sheet(U); V=[]
def face(key,Q,fn,nm):
    L[key]={}
    for k in Q: L[key][k]=[nm(k),len(V)]; V.append(fn(k))
face('ja',HD.JAW,lambda k:HD.head(k)[0],lambda k:HD.JAW[k]); face('ey',HD.EYE,HD.eyes,lambda k:HD.EYE[k][0]); face('br',HD.BROW,HD.brows,lambda k:HD.BROW[k][0]); face('ns',HD.NOSE,HD.nose,lambda k:HD.NOSE[k][0]); face('mo',HD.MOUTH,HD.mouth,lambda k:HD.MOUTH[k][0])
L['face']=sheet(V); A['F']=F; A['L']=L; out=s[:p0]+json.dumps(A,separators=(',',':'))+s[p1:]; open(P,'w').write(out); print(len(L['H']),'hair',len(L['B']),'beards',len(U),'to wear',len(V),'face parts;',len(out)//1024,'KB; head at',F['m_titan']['at'][:2])
