import json,io,base64,os,sys
from PIL import Image
import numpy as np, cv2
S='/tmp/art-wt/sprites/'; A=json.load(open('/tmp/line/assets.json'))
def fr(p,n=None):
    im=Image.open(S+p+'.png').convert('RGBA'); h=im.height; return [np.array(im.crop((i*h,0,i*h+h,h))) for i in range(im.width//h)]
def mask(c):
    r,g,b=[c[...,i].astype(int) for i in range(3)]; a=c[...,3]>90; hi=np.maximum(np.maximum(r,g),b); lo=np.minimum(np.minimum(r,g),b); sat=(hi>=28)&(hi-lo>=hi*.42)&a
    gr=sat&(g==hi)&(r<g*.72)&(b<g*.62); mg=sat&~gr&(b>g*1.7)&(r>g*1.7)&(r>b*.82); return gr,mg
def clean(c,drop):
    m=(c[...,3]>110).astype('uint8'); n,lab,st,_=cv2.connectedComponentsWithStats(m,connectivity=8)
    for q in range(1,n):
        if st[q,4]<drop: m[lab==q]=0
    c=c.copy(); c[...,3]=m*255; c[m==0]=0; return c
def enc(a,q=80):
    im=Image.fromarray(a); al=im.split()[3]; r=im.convert('RGB').quantize(q,method=Image.MEDIANCUT,dither=0).convert('RGBA'); r.putalpha(al); o=io.BytesIO(); r.quantize(q+1,method=Image.FASTOCTREE,dither=0).save(o,'PNG'); return 'data:image/png;base64,'+base64.b64encode(o.getvalue()).decode()
def flat(c): o=np.zeros(c.shape[:2]+(3,),'uint8')+40; m=c[...,3]>90; o[m]=c[m][:,:3]; return o
base=fr('hx_m')[1]; g,mg=mask(base); ys,xs=np.where(mg); ys=ys; HB=(xs.min(),ys.min(),xs.max(),ys.max()); print('hair box',HB)
def headbox(c):
    g,m=mask(c); m=m.copy(); m[45:]=0; ys,xs=np.where(m); return (max(0,xs.min()-2),max(0,ys.min()-2),xs.max()+5,ys.min()+30)
fb=fr('hx_f2')[0]; hm,hf=headbox(base),headbox(fb); print(hm,hf); FO=(hf[2]-hm[2],hf[1]-hm[1])
def hairpts(c):   # every patch of key hair with a green face just under its front: (front edge, top, size)
    g,_=mask(c); r,G,B=[c[...,i].astype(int) for i in range(3)]; m=((c[...,3]>90)&(r>G*2.1)&(B>G*2.1)&(B>r*.72)&(r>B*.86)&(r>48)).astype('uint8'); m=cv2.morphologyEx(m,cv2.MORPH_CLOSE,np.ones((3,3),'uint8')); n,lab,st,_=cv2.connectedComponentsWithStats(m,connectivity=8); out=[]
    for q in range(1,n):
        x,y,w,h,a=[int(v) for v in st[q]]
        if a<18 or w>34: continue
        if g[y+4:y+24,max(0,x+w-14):x+w+6].sum()<45: continue
        out.append((x+w,y,a))
    return out
def nearest(L,p): return min(L,key=lambda q:abs(q[0]-p[0])+abs(q[1]-p[1])) if L else None
H={}
for k in 'afro locs curly long bun mohawk braids'.split():
    c=fr('hh_'+k)[0]; _,m=mask(c); near=cv2.dilate(m.astype('uint8'),np.ones((3,3)))>0; diff=np.abs(c.astype(int)-base.astype(int)).sum(2)>60; dark=(c[...,:3].max(2)<70)&(c[...,3]>90); keep=m|(near&dark&diff); keep[62:]&=m[62:]; o=c.copy(); o[~keep]=0; H[k]={'src':enc(o,24),'dx':0,'dy':0}
F={}; miss=[]
HIT={'atk':None,'pow':None}
for b in 'mf':
    for k in 'titan maker sage star monk tycoon'.split():
        src=f'hx_{b}_{k}'
        if k=='sage' and os.path.exists(S+src+'2_hit.png'): src+='2'
        if not os.path.exists(S+src+'.png'): miss.append(src); continue
        ed=fr(src)[0]; bx=hm if b=='m' else hf; tpl=flat(ed)[bx[1]:bx[3],bx[0]:bx[2]]; off=(0,0) if b=='m' else FO
        for mv in ('idle','atk','pow','hit'):
            p=f'{src}_{mv}'
            if not os.path.exists(S+p+'.png'): miss.append(p); continue
            L=[clean(c,2 if mv in('atk','pow') else 6) for c in fr(p)]; L=L[1:] if mv=='idle' else L[1:] if len(L)>6 else L; at=[]; sc=[]
            tm=src=='hx_f_sage2'; ref=None if tm else nearest(hairpts(ed),(bx[2]-5,bx[1]+2)); prev=None; raw=[]
            for c in L:
                q=nearest(hairpts(c),(ref[0]+prev[0],ref[1]+prev[1]) if ref and prev else (ref[0]+20,ref[1]+14)) if ref else None; good=bool(q) and (prev is None or abs(q[0]-ref[0]-prev[0])+abs(q[1]-ref[1]-prev[1])<(40 if mv=="hit" else 24))
                if good: p0=[q[0]-ref[0],q[1]-ref[1]]
                else:
                    R=cv2.matchTemplate(flat(c),tpl,cv2.TM_CCOEFF_NORMED)
                    if prev is not None: yy,xx=np.mgrid[:R.shape[0],:R.shape[1]]; R=np.where((abs(xx-bx[0]-prev[0])<9)&(abs(yy-bx[1]-prev[1])<8),R,-1)
                    _,v,_,l=cv2.minMaxLoc(R); p0=[l[0]-bx[0],l[1]-bx[1]] if v>(.3 if tm else .5) else None
                if p0: prev=p0
                raw.append(p0); sc.append(1 if good else 0)
            ok=[i for i,p in enumerate(raw) if p]
            for i in range(len(L)):   # hidden by light: slide between the frames on either side
                p=raw[i] or [round(float(np.interp(i,ok,[raw[j][z] for j in ok]))) for z in (0,1)]; at.append([p[0]+off[0],p[1]+off[1]])
            e=[int(((c[...,3]>90)&(np.arange(c.shape[1])[None]>70)).sum()) for c in L]; F[f'{b}_{k}_{mv}']={'src':enc(np.concatenate(L,1)),'n':len(L),'w':L[0].shape[0],'hb':[int(v) for v in (hm if b=='m' else hf)],'fo':[int(v) for v in off],'at':[[int(x) for x in q] for q in at],**({'hit':max(1,int(np.argmax(e)))} if mv in('atk','pow') else {})}
            if sum(sc)<len(sc)*.6: print(p,sc)
print('missing',miss)
if '--write' in sys.argv:
    A.update(F=F,H=H); A['V'].pop('datum',None); s='window.ART='+json.dumps(A,separators=(',',':'))+';'; open('/tmp/line/site/art.js','w').write(s); print(len(s)//1024,'KB')
