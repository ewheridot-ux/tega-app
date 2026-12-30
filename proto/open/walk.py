"""the player's new moves for the open road: same treatment as scripts/newme.py (skin found, shrunk, head tracked) -> look/moves.json for the app's own painter"""
import re,sys,json,numpy as np
sys.argv=['x','/home/claude/art/sprites/rd']; src=open('/home/claude/tega-app/scripts/newme.py').read(); src=src[:src.index('F={}; REF={}')]
__file__='/home/claude/tega-app/scripts/newme.py'; exec(src)
import os
f0=op('st_m_maker'); t=np.where((f0[...,3]>90).any(1))[0][0]; xs=np.where(f0[t+8,:,3]>90)[0]; hx0=int(xs[0]); hw=int(xs[-1]-xs[0]+1); T0=f0[t:t+21,hx0:hx0+hw]
def cells(n,ix,w=144,h=112,c=2):
    m=op(n); return [m[(i//c)*h:(i//c)*h+h,(i%c)*w:(i%c)*w+w].copy() for i in ix]
MV=dict(maker_stand=([f0],[0],1),maker_walk=(cells('wk_m_maker',range(8)),list(range(8)),1),maker_fish=(cells('ac_fish',range(10)),list(range(10)),1),maker_dig=(cells('ac_dig',range(10)),list(range(10)),1),
 maker_hit=([frames('maker')[i] for i in [2,3,4,7,8,9]],[0,1,1,2,3,4,5,5,0],1))
if os.path.exists(D+'/ac_strum.png'):
    m=op('ac_strum'); n=(m.shape[0]//112)*2; MV['maker_strum']=(cells('ac_strum',range(n)),list(range(n)),.83)
BOX['maker']={}
out={}
for k,(fs,seq,z) in MV.items():
    if z!=1:
        q=[]
        for f in fs:
            i=Image.fromarray(f).resize((round(144*z),round(112*z)),Image.LANCZOS); o=Image.new('RGBA',(144,112)); o.paste(i,(round(72-72*z),112-round(112*z)-4)); q.append(np.array(o))
        fs=q; f1=fs[0]; t1=np.where((f1[...,3]>90).any(1))[0][0]; r=f1[t1+8,:,3]>90; x1=np.where(r)[0]; T=f1[t1:t1+21,x1[0]:x1[-1]+1]; HW=T.shape[1]
        print('strum head',HW,hw)
    else: T=T0; HW=hw
    C_=[];at=[];ey=[]
    for i,f in enumerate(fs):
        f=loose(f.copy()); x,y=seek(f,T); sk=skin(f,'maker',99,x,y,HW); s=shrink(f,sk); C_.append(s); at.append((x*S,y*S)); ey.append([(a*S,b*S) for a,b in eyes(f,x,y,HW)])
    a=C_[0][...,3]>0; by=np.where(a.any(1))[0][-1]; 
    if k=='maker_stand': q=np.where(a[by-4:by+1].any(0))[0]; OX=CX-round((q[0]+q[-1])/2); OY=FOOT-by
    ox,oy=OX,(FOOT-by if z!=1 else OY); o=np.zeros((H,W*len(C_),4),'uint8'); P=[];EY=[]
    for n,s in enumerate(C_):
        hh,ww=s.shape[:2]; sy0=max(0,-oy); y0=max(0,oy); hh2=min(hh-sy0,H-y0); x0=max(0,ox); sx0=max(0,-ox); ww2=min(ww-sx0,W-x0); o[y0:y0+hh2,n*W+x0:n*W+x0+ww2]=s[sy0:sy0+hh2,sx0:sx0+ww2]; P.append([round(at[n][0]+ox,1),round(at[n][1]+oy,1)]); EY.append([[round(e+ox),round(g+oy)] for e,g in ey[n]])
    out[k]=dict(src=url(o),at=P,ey=EY,hw=round(HW*S,1),seq=seq,hit=0); print(k,P)
json.dump(out,open('/home/claude/open/moves.json','w'))
