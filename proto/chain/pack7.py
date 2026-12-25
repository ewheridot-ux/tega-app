import json,io,os,cv2,numpy as np
from PIL import Image
P0=open('/tmp/line/pack.py').read(); ns={}; exec(P0.split("base=fr(")[0],ns); enc,clean,flat=ns['enc'],ns['clean'],ns['flat']
import parts as Q
A=json.load(open('/tmp/line/assets6.json')); A.pop('art',None); K=['titan','maker','sage','star','monk','tycoon']; W,HH=96,94
def big(c,ox,oy):
    o=np.zeros((HH,W,4),'uint8'); M=np.float32([[1,0,ox],[0,1,oy]]); return cv2.warpAffine(c,M,(W,HH),flags=cv2.INTER_NEAREST,borderValue=(0,0,0,0))
def green(c): r,g,b=[c[...,i].astype(int) for i in range(3)]; return (c[...,3]>90)&(g>r*1.25)&(g>b*1.35)&(g>40)
def pale(c):  # a stray light patch: back to the bright skin key when it touches the head, gone when it floats
    r,g,b=[c[...,i].astype(int) for i in range(3)]; m=(c[...,3]>90)&(g>210)&(r>150)&(b>140)&(g>r+6)&(g>b+12); c=c.copy(); c[m]=(120,240,60,255); return c
def headtpl(c): return flat(c)
F={}; dbg=[]
for b in 'mf':
    bb=big(Q.load('dx_mb2' if b=='m' else 'dx_fb'),12,30); g=green(bb); y0=int(np.where(g.any(1))[0][0])-1; xs=np.where(g[y0+4:y0+14].any(0))[0]; x0,x1=int(xs[0])-1,int(xs[-1])+2; yb=y0+24; tb=flat(bb)[y0:yb,x0:x1]; print(b,'head',x0,y0,x1,yb)
    top=tb[:13]
    def find(f,pr,rx,ry):
        R=cv2.matchTemplate(flat(f),top,cv2.TM_SQDIFF_NORMED); yy,xx=np.mgrid[:R.shape[0],:R.shape[1]]; R=np.where((abs(xx-pr[0])<=rx)&(abs(yy-pr[1])<=ry),R,9); _,_,l,_=cv2.minMaxLoc(R); return l,float(R[l[1],l[0]])
    for k in K:
        s=big(clean(Q.load(f'dx_{b}_{k}'),6),12,30); l,v=find(s,(x0,y0),4,4); at=[[l[0]-x0,l[1]-y0]]; hx,hy=l
        # eyes: whites and irises inside the face
        r,G,B=[s[...,i].astype(int) for i in range(3)]; m=((s[...,3]>90)&((s[...,:3].min(2)>150)|((r>G*1.35)&(B>G*1.35)&(r<175)&(r>50)&(B>50)))).astype('uint8'); m[:hy+12]=0; m[hy+(22 if b=='m' else 20):]=0; m[:,:hx+5]=0; m[:,hx+27:]=0
        n,_,st,_=cv2.connectedComponentsWithStats(m,connectivity=8); ey=[[int(v) for v in st[q][:4]] for q in range(1,n) if st[q,4]>4]
        F[f'{b}_{k}_stand']={'src':enc(s,90),'n':1,'at':at,'eyes':[[39 if b=='m' else 40,(49 if b=='m' else 47)+at[0][1],5,4],[48 if b=='m' else 49,(49 if b=='m' else 47)+at[0][1],3 if b=='m' else 4,4]],'wy':int(hy+34)}
        im=Image.open(Q.S+f'dx_{b}_{k}_sig.png').convert('RGBA'); L=[]; at2=[]; pr=(hx,hy)
        for i in range(im.width//80):
            f=big(clean(pale(np.array(im.crop((i*80,0,i*80+80,80)))),10 if k!='maker' else 60),8,14); l,v=find(f,pr,6,9); pr=l; at2.append([l[0]-x0,l[1]-y0]); L.append(f)
        L=L[1:]; at2=at2[1:]; reach=[int(np.where(o[...,3]>90)[1].max()) for o in L]; F[f'{b}_{k}_sig']={'src':enc(np.concatenate(L,1),90),'n':len(L),'at':at2,'hit':{'titan':3,'maker':4,'sage':3,'star':4 if b=='m' else 5,'monk':5 if b=='m' else 4,'tycoon':3}[k]}
        print(b,k,ey,at2,F[f'{b}_{k}_sig']['hit'])
    F[b+'_box']=[x0,y0,x1,yb]
def L(o): return enc(o,40)
LAY={'H':{k:L(v) for k,v in Q.H.items()},'T':{k:[L(v[0]),v[1],v[2],v[3]] for k,v in Q.T.items()},'Fc':{k:L(v) for k,v in Q.Fc.items()}}
C={}
for f in sorted(os.listdir('/tmp/line/cards4')):
    c=Image.open('/tmp/line/cards4/'+f).convert('RGBA'); a=np.array(c.resize((72,round(c.height/3)),0)); gm=(a[...,1]>240)&(a[...,0]<20)&(a[...,2]<20); a[gm]=0; o=io.BytesIO(); C[f[:-4]]=enc(a,96)
rl=json.load(open('/tmp/line/relics.json')); 
import base64
IC={"early": "rl_sundial", "mix": "rl_banner", "track": "gr_mind_hands_E", "change": "rl_purse", "streak": "gr_body_acc_E", "scar": "rl_belt", "leg": "gr_body_tool_E", "craft": "gr_mind_tool_E", "wind": "rl_hearth", "lend": "gr_money_hands_E", "encore": "gr_content_tool_E", "solo": "rl_lamp", "copy": "gr_money_tool_E", "chat": "gr_social_tool_E", "over": "gr_body_hands_E", "spill": "rl_ember", "interest": "rl_seal", "big": "gr_social_acc_E"}
icons={k:rl[v] for k,v in IC.items()}
rm=Image.open('/tmp/rooms/PXK.place_hall.png').convert('RGBA'); A.update(ROOM=enc(np.array(rm),128),F=F,L=LAY,C=C,I=icons); s='window.ART='+json.dumps(A,separators=(',',':'))+';'; open('/tmp/line/s7/art.js','w').write(s); print(len(s)//1024,'KB')
