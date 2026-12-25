import json,io,sys,os
sys.argv=[a for a in sys.argv]
src=open('/tmp/line/comp.py').read().split("fs=one(")[0]; exec(src)
P0=open('/tmp/line/pack.py').read(); ns={}; exec(P0.split("base=fr(")[0],ns); enc=ns['enc']; clean=ns['clean']; flat=ns['flat']
A=json.load(open('/tmp/line/assets.json')); D=96
base=one('cx_m',3)
def hbox(c): h=hair(c); h[40:]=0; ys,xs=np.where(h); return [int(xs.min()),int(ys.min()),int(xs.max())+1,int(ys.max())+1]
bm=hbox(base); bf=hbox(one('cx_fs')); print('hair',bm,bf)
def overlay(c,ref):   # everything that is hair, with its own dark outline
    h=hair(c); near=cv2.dilate(h.astype('uint8'),np.ones((3,3),'uint8'))>0; dark=(c[...,:3].max(2)<75)&(c[...,3]>90); diff=np.abs(c.astype(int)-ref.astype(int)).sum(2)>50; keep=h|(near&dark&diff); keep[60:]&=h[60:]; o=c.copy(); o[~keep]=0; return o
H={}
for k,p in {'afro':'ch_afro','locs':'ch_locs2','curly':'ch_curly','long':'ch_long','bun':'ch_bun','pony':'ch_pony','braids':'ch_braids2','bob':'cx_f'}.items():
    o=overlay(one(p),base); 
    if k=='bob': o=np.roll(o,bm[0]-bf[0],1)
    H[k]={'src':enc(o,20)}
def eyes(c,b):   # the whites of the eyes and what is between them
    L=[]; r=c[...,:3].min(2)>185; m=(r&(c[...,3]>90)).astype('uint8'); m[:b[1]+7]=0; m[b[3]+9:]=0; m[:,:b[0]]=0; m[:,b[2]+3:]=0; n,_,st,_=cv2.connectedComponentsWithStats(m,connectivity=8)
    for q in range(1,n): x,y,w,h,a=[int(v) for v in st[q]]; L.append([x-1,y,w+2 if w<3 else w+1,max(2,h)])
    return L[:2]
F={}; bad=[]
for b in 'mf':
    B=bm if b=='m' else bf; hx=B[2]-bm[2]; hy=B[1]-bm[1]
    for k in K:
        c=np.array(Image.open(f'/tmp/line/cz_{b}_{k}.png').convert('RGBA')); c=clean(c,6); ys,xs=np.where(c[...,3]>90); x0=8; y1=int(ys.max())+3; cr=c[4:y1]; s=cr; oy=-4
        F[f'{b}_{k}_stand']={'src':enc(s,64),'n':1,'w':96,'h':s.shape[0],'at':[[0,oy]],'hb':B,'hx':hx,'hy':hy,'wy':int(B[3]+20+oy),'eyes':[[e[0],e[1]+oy,e[2],e[3]] for e in eyes(c,B)]}
        p=S+f'cz_{b}_{k}_throw.png'
        if not os.path.exists(p): bad.append(p[-20:]); continue
        im=Image.open(p).convert('RGBA'); n=im.width//88; L=[clean(np.array(im.crop((i*88,0,i*88+88,88))),400) for i in range(n)]; tb=c[B[1]-2:B[3]+8,B[0]-3:B[2]+4]; tpl=flat(tb); at=[]; pr=None
        for f in L:
            Rm=cv2.matchTemplate(flat(f),tpl,cv2.TM_CCOEFF_NORMED)
            if pr is not None: yy,xx=np.mgrid[:Rm.shape[0],:Rm.shape[1]]; Rm=np.where((abs(xx-pr[0])<7)&(abs(yy-pr[1])<6),Rm,-1)
            _,v,_,l=cv2.minMaxLoc(Rm); pr=l if v>.45 or pr is None else pr; at.append([int(pr[0]-(B[0]-3)),int(pr[1]-(B[1]-2))]); 
        # same place on the floor as the standing figure
        ox,oy2=at[0]; W2=96; Z=[]; sh=[-ox, -oy2-4]
        for f in L:
            o=np.zeros((s.shape[0],96,4),'uint8'); M=np.float32([[1,0,sh[0]],[0,1,sh[1]]]); o=cv2.warpAffine(f,M,(96,s.shape[0]),flags=cv2.INTER_NEAREST,borderValue=(0,0,0,0)); Z.append(o)
        at=[[a[0]+sh[0],a[1]+sh[1]] for a in at]; reach=[int(np.where(o[...,3]>90)[1].max()) for o in Z]; F[f'{b}_{k}_throw']={'src':enc(np.concatenate(Z,1),64),'n':len(Z),'w':96,'h':s.shape[0],'at':at,'hb':B,'hx':hx,'hy':hy,'hit':max(2,int(np.argmax(reach)))}
print('missing',len(bad)); A['V'].pop('datum',None); A.update(F=F,H=H); A.pop('art',None)
s='window.ART='+json.dumps(A,separators=(',',':'))+';'; open('/tmp/line/s2/art.js','w').write(s); print(len(s)//1024,'KB',[ (k,F[k]['eyes']) for k in ('m_titan_stand','f_titan_stand')])
