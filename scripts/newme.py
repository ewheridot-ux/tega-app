"""b477: the player on the picked B build (Dec 28). python3 scripts/newme.py DIR  (DIR = sprites/rd from the art-places branch)
Six standing figures (nb_m_*) and six moves (mm_*, mv_punch2) drawn in Retro Diffusion. This script does no drawing: it finds the skin and the eyes, scales everything
to the height of the rest of the cast, says where the head is in each frame, and fits the 85 hairstyles, hats and marks (pxk6.js) onto the smaller head. Writes web/src/art/pxhero.js."""
import sys,io,base64,json,os,numpy as np
from PIL import Image
from scipy import ndimage as nd
D=sys.argv[1]; HERE=os.path.dirname(os.path.abspath(__file__)); ART=os.path.join(HERE,'../web/src/art'); S=.8; W,H=160,94; FOOT=92; CX=80
op=lambda n:np.array(Image.open(f'{D}/{n}.png').convert('RGBA'))
C='titan maker sage star monk tycoon'.split()
USE=dict(titan=[1,2,3,4,5,6],maker=[2,3,4,7,8,9],sage=[2,3,4,6,7,8,9,10],star=[2,3,4,5,6,7],monk=[2,4,5,6,7,8,9],tycoon=[2,3,4,6,8,10])
# the order they play in: wind up, hold, hit, hold, come back; and which step lands
SEQ=dict(titan=([1,2,2,3,4,5,6,6,6,2,1],4),maker=([2,3,3,4,4,7,8,9,9,9,2],5),sage=([2,3,4,6,6,7,8,9,10,10,2],6),star=([2,3,4,5,6,7,6,6,4,2],4),monk=([2,4,5,6,6,7,8,9,7,4,2],5),tycoon=([2,3,4,4,6,8,10,10,3,2],4))
# where the hands are when the clothes are the same brown as the skin
BOX=dict(maker={0:[(37,60,47,78),(66,60,74,76)],2:[(66,50,78,60),(42,58,60,68)],3:[(40,42,52,56),(64,41,80,52)],4:[(39,42,51,56),(62,38,78,46)],7:[(84,62,102,76)],8:[(84,62,102,76)],9:[(84,60,102,74)]},
 sage={0:[(34,66,44,80),(64,66,74,80)],2:[(20,62,34,78),(78,60,92,74)],3:[],4:[],6:[(18,50,32,62)],7:[],8:[(96,62,110,76)],9:[(94,62,110,76)],10:[(94,62,110,76)]})
def frames(k):
    m=op('mm_'+k if k!='titan' else 'mv_punch2'); return {0:op('st_m_'+k),**{i+1:m[(i//2)*112:(i//2)*112+112,(i%2)*144:(i%2)*144+144].copy() for i in range(10)}}
def seek(f,T):
    h,w=T.shape[:2]; tm=T[...,3]>90; best=None
    for y in range(2,62):
        for x in range(20,min(144-w,118)):
            q=f[y:y+h,x:x+w].astype(int); d=np.where(q[...,3]>90,np.abs(q[...,:3]-T[...,:3].astype(int)).sum(-1),420); s=np.minimum(d,300)[tm].mean()
            if best is None or s<best[0]: best=(s,x,y)
    return best[1:]
def loose(f):
    """the generator leaves white specks and loose bits round the figure"""
    a=f[...,3]>90; r,g,b=[f[...,i].astype(int) for i in range(3)]; lab,n=nd.label(a,np.ones((3,3)));
    for i in range(1,n+1):
        c=lab==i
        if c.sum()<26 and not (b[c].mean()>r[c].mean()+60): f[c]=0
    a=f[...,3]>90; edge=a&~nd.binary_erosion(a,np.ones((3,3)),border_value=0); w=edge&(f[...,:3].min(-1)>215); nb=nd.convolve((a&~w).astype(int),np.ones((3,3)),mode='constant'); f[w&(nb<5)]=0; return f
def lum(f): return f[...,0]*.3+f[...,1]*.59+f[...,2]*.11
def skin(f,k,i,hx,hy,hw):
    a=f[...,3]>90; r,g,b=[f[...,c].astype(int) for c in range(3)]; L=lum(f); brown=a&(r>=g+12)&(g>=b+4)&(r<172)&(L>=30)&(r<2.1*g+4)&(L<118); yy,xx=np.mgrid[0:112,0:144]
    inh=(xx>=hx-1)&(xx<=hx+hw+1)&(yy>=hy-1)&(yy<=hy+21); tint=a&(L>=30)&(L<150)&~((b>r+50)&(g>r+50)) if k=='sage' and i in(3,4,6,7) else brown; row=yy-hy; m=inh&np.where(row<15,tint&~((r>150)&(g<70)),brown); lab,n=nd.label(m,np.ones((3,3)))
    if n: m=lab==1+np.argmax([(lab==j).sum() for j in range(1,n+1)])
    if k in BOX:
        for x0,y0,x1,y1 in BOX[k].get(i,[]): m|=brown&(xx>=x0)&(xx<=x1)&(yy>=y0)&(yy<=y1)
        return m
    lab,n=nd.label(brown&~m&~(inh&(row<18)),np.ones((3,3))); cx=hx+hw/2
    for j in range(1,n+1):
        c=lab==j; q=c.sum(); y,x=yy[c].mean(),xx[c].mean(); ww,hh=np.ptp(xx[c])+1,np.ptp(yy[c])+1
        if q<5 or y>hy+(66 if k!='star' else 58) or ww>2.4*hh: continue
        if k=='star' and (x>cx+38 or (y<hy+30 and x<cx) ): continue
        if k=='tycoon' and ((abs(x-cx)<11 and hy+20<y<hy+42) or (y<hy+17 and x>cx+20)): continue
        if k=='monk' and (q<16 or (abs(x-cx)<12 and y>hy+36)): continue
        if k=='titan' and abs(x-cx)<8 and hy+18<y<hy+30: continue
        m|=c
    return m
def shrink(f,sk):
    h,w=round(112*S),round(144*S); q=f.astype(float); q[...,3]=np.where(q[...,3]>90,255,0); q[...,:3]*=q[...,3:]/255; rs=lambda c,md=Image.BICUBIC:np.array(Image.fromarray(c.astype('float32')).resize((w,h),md)); al=rs(q[...,3]); rgb=np.dstack([rs(q[...,c]) for c in range(3)])*255/np.maximum(al,1)[...,None]; a=al>120
    e=a&~(np.roll(a,1,0)&np.roll(a,-1,0)&np.roll(a,1,1)&np.roll(a,-1,1)); L=lum(f); sw=rs(sk*1.,Image.BOX); sl=rs(np.where(sk,L,0),Image.BOX)/np.maximum(sw,.01); rgb=rgb.clip(0,255); bright=(rgb[...,2]>rgb[...,0]+90)&(rgb[...,1]>170); d=e&~bright; rgb[d]*=.25; ks=a&(sw>.5)&~e
    o=np.dstack([np.maximum(rgb,1),a*255.]); v=((sl-30)/72).clip(0,1); o[ks,0]=0; o[ks,2]=0; o[ks,1]=(45+195*v)[ks]; return o.round().astype('uint8')
def eyes(f,hx,hy,hw):
    """white of the eye, and the dark dot beside it"""
    out=[]; q=f[hy+7:hy+15,hx:hx+hw+2]; wh=(q[...,3]>90)&(q[...,:3].min(-1)>150); lab,n=nd.label(wh,np.ones((3,3))); K=sorted([(int((lab==j).sum()),j) for j in range(1,n+1)],reverse=True)[:2]
    for _,j in K: y,x=np.where(lab==j); out.append((hx+x.mean(),hy+7+y.mean()))
    return sorted(out)
def url(im,n=0):
    b=io.BytesIO(); i=Image.fromarray(im); (i.quantize(n,method=Image.Quantize.FASTOCTREE,dither=0) if n else i).save(b,'PNG',optimize=True); return 'data:image/png;base64,'+base64.b64encode(b.getvalue()).decode()
F={}; REF={}
for k in C:
    fs=frames(k); f0=fs[0]; t=np.where((f0[...,3]>90).any(1))[0][0]; xs=np.where(f0[t+8,:,3]>90)[0]; hx0=xs[0]; hw=int(xs[-1]-xs[0]+1); T=f0[t:t+21,hx0:hx0+hw]; cells=[]; at=[]; ey=[]
    for i in [0]+USE[k]:
        f=loose(fs[i])
        if i==0: x,y=int(hx0),int(t)
        elif k=='titan': x,y=seek(f,T[7:]); y-=7; x+=1
        else: x,y=seek(f,T)
        if k=='titan' and i: # this move was drawn with hair: the bald crown from the standing figure goes back on, so any hairstyle fits
            yy,xx=np.mgrid[0:112,0:144]; L=lum(f); cape=(f[...,0].astype(int)>f[...,1].astype(int)+45); hair=(f[...,3]>90)&(L<62)&~cape&(xx>=x-9)&(xx<=x+hw+8)&(yy>=y-11)&(yy<=y+13)&~((xx>=x+2)&(xx<=x+hw-1)&(yy>=y+8)); f[hair]=0; crown=T[:9]; a=crown[...,3]>90; f[y:y+9,x:x+hw][a]=crown[a]; side=T[9:15]; a=side[...,3]>90; tgt=f[y+9:y+15,x:x+hw]; miss=a&(tgt[...,3]<90); tgt[miss]=side[miss]; lab,n=nd.label(f[...,3]>90,np.ones((3,3))); big=1+np.argmax([(lab==j).sum() for j in range(1,n+1)]); f[lab!=big]=0
        sk=skin(f,k,i,x,y,hw); s=shrink(f,sk); E=eyes(f,x,y,hw); cells.append(s); at.append((x*S,y*S,hw*S)); ey.append([(ex*S,yy_*S) for ex,yy_ in E])
    a=cells[0][...,3]>0; by=np.where(a.any(1))[0][-1]; sole=np.where(a[by-4:by+1].any(0))[0]; ox=CX-round((sole[0]+sole[-1])/2); oy=FOOT-by; o=np.zeros((H,W*len(cells),4),'uint8'); P=[]; EY=[]
    for n,s in enumerate(cells):
        hh,ww=s.shape[:2]; sy0=max(0,-oy); y0=max(0,oy); hh2=min(hh-sy0,H-y0); x0=max(0,ox); sx0=max(0,-ox); ww2=min(ww-sx0,W-x0); o[y0:y0+hh2,n*W+x0:n*W+x0+ww2]=s[sy0:sy0+hh2,sx0:sx0+ww2]
        P.append([round(at[n][0]+ox,1),round(at[n][1]+oy,1)]); EY.append([[round(ex+ox),round(e+oy)] for ex,e in ey[n]])
    ix=[0]+USE[k]; F[k]=dict(src=url(o),at=P,ey=EY,hw=round(hw*S,1),seq=[ix.index(q) for q in SEQ[k][0]],hit=SEQ[k][1]); print(k,P[0],EY[0],hw)
    REF[k]=o
s=open(ART+'/pxk6.js').read(); A=json.loads(s[s.index('{'):s.rindex('}')+1]); L=A['L']
im=lambda u:np.array(Image.open(io.BytesIO(base64.b64decode(u.split(',')[1]))).convert('RGBA')); SX,SY=.66*S,.74*S; TW,TH=round(80*SX),round(80*SY)
def sheet(o,hair):
    n=(o.shape[0]//80)*16; out=np.zeros(((n//16)*TH,16*TW,4),'uint8')
    for i in range(n):
        t=o[(i//16)*80:(i//16)*80+80,(i%16)*80:(i%16)*80+80].astype(float); a=t[...,3]>90
        if not a.any(): continue
        rs=lambda c,md=Image.BOX:np.array(Image.fromarray(c.astype('float32')).resize((TW,TH),md)); al=rs(a*1.); on=al>.42; e=on&~(np.roll(on,1,0)&np.roll(on,-1,0)&np.roll(on,1,1)&np.roll(on,-1,1)); q=np.zeros((TH,TW,4))
        if hair:
            ink=a&(t[...,0]==0); v=np.where(ink,20,t[...,0]); r=rs(np.where(a,v,0))/np.maximum(al,.01); q[...,0]=np.maximum(r,28); 
            for c in(1,2): q[...,c]=rs(np.where(a,t[...,c],0),Image.NEAREST)
            q[e,0]=0
        else:
            key=a&(t[...,1]==0)&(t[...,0]==t[...,2])&(t[...,0]>40); kw=rs(key*1.); mk=on&(kw>.5*al); 
            for c in range(3): q[...,c]=rs(np.where(a,t[...,c],0))/np.maximum(al,.01)
            z=rs(np.where(key,t[...,0],0))/np.maximum(kw,.01); q[mk,0]=np.maximum(z[mk],50); q[mk,1]=0; q[mk,2]=q[mk,0]; nk=on&~mk; q[nk,1]=np.maximum(q[nk,1],1); big=on.sum()>90; q[e&big]*=.3; q[e&big,1]=np.maximum(q[e&big,1],1)
        q[...,3]=on*255; q[~on]=0; q=q.round(); 
        if not hair: same=(q[...,1]==0)&on; q[same,2]=q[same,0]
        y,x=(i//16)*TH,(i%16)*TW; out[y:y+TH,x:x+TW]=q.clip(0,255).astype('uint8')
    return out
hs=sheet(im(L['src']),1); ws=sheet(im(L['wear']),0)
O=dict(w=W,h=H,tw=TW,th=TH,F=F,hair=url(hs),wear=url(ws)); js='/* b477: your body on the picked build. Made by scripts/newme.py from sprites/rd (Retro Diffusion) */\nwindow.K6N='+json.dumps(O,separators=(',',':'))+';\n'; open(ART+'/pxhero.js','w').write(js); print(len(js)//1024,'KB')
if len(sys.argv)>2:
    G=Image.new('RGBA',(W*9,H*6),(85,75,102,255))
    for j,k in enumerate(C): G.alpha_composite(Image.fromarray(REF[k]),(0,j*H))
    G.resize((G.width*2,G.height*2),0).save(sys.argv[2])
