"""The head (b465): one skull, everybody's face. Codes in the picture: red = what it is, green = how lit.
10 skin, 20/21 the two irises, 30 brow and hair, 40 lips, 250 white of the eye, 0 ink"""
from engine import N,xx,yy,LX,LY,nat
import numpy as np
SK,IR,IL,HR,LP,WH=10,20,21,30,40,250
def new(): return np.zeros((N,N,4),'uint8')
def put(o,x,y,c,v=0): o[y,x]=(c,v,0,255)
def skull(jaw):
    """jaw: soft, square, round, sharp, long"""
    top=((xx-36.6)/12.2)**2+((yy-29.4)/11.6)**2<=1
    L={'soft':[29,29.6,31,33.4,36],'square':[29,29.4,30,31.4,33.4],'round':[28.4,28.8,29.8,31.8,34.6],'sharp':[29.4,30.6,32.8,35.4,38],'long':[29.4,30,31.4,33.4,35.6]}[jaw]; Rr={'soft':[48,47.6,47,45.4,43],'square':[48,48,47.6,46.8,45],'round':[48.4,48.4,48,46.8,44.4],'sharp':[48,47.2,46,44.4,42.4],'long':[48,47.6,47,45.6,43.4]}[jaw]
    ys=[33,35.6,38.2,40.6,43.6 if jaw!='long' else 44.8]; j=(yy>=30)&(yy<=ys[-1])&(xx>=np.interp(yy,ys,L))&(xx<=np.interp(yy,ys,Rr)); up=top&(yy<=34); m=up|j
    ear=((xx-26.4)/2.6)**2+((yy-36)/3.4)**2<=1
    return m,ear
def head(jaw):
    m,ear=skull(jaw); a=m|ear; o=new(); v=.66+.3*((xx-37)/12*LX+(yy-31)/13*LY); v=np.where(xx<30.5,v-.12,v); v=np.where(ear,.5,v); v=np.where(ear&(((xx-26.6)/1.2)**2+((yy-36)/1.8)**2<=1),.24,v); v=np.where(m&(yy>40.4),v-.12,v); v=np.floor(np.clip(v,.1,.999)*7)/6
    o[a]=(SK,0,0,255); o[...,1]=np.where(a,np.clip(v,0,1)*250,0); d=(np.roll(a,1,0)|np.roll(a,-1,0)|np.roll(a,1,1)|np.roll(a,-1,1))&~a; o[d]=(0,0,0,255); return o,a
# eyes: two little pictures, the near one from column 28, the far one from column 33, row 26 on top. Both look the same way: a soft white behind, the iris in front.
# k ink, l lid (dark skin), s soft skin, w white, i iris, p dark of the eye
EYE={
'round':('Round',['...','.kk','.wp','.wi'],['...','kk.','wp.','wi.']),
'almond':('Almond',['...','.kk','kwi'],['...','kk.','wi.']),
'mono':('Monolid',['...','...','kkk','.wi'],['...','...','kk.','wi.']),
'hood':('Hooded',['...','lll','.kk','.wi'],['...','ll.','kk.','wi.']),
'up':('Upturned',['...','k..','.kk','.wi'],['...','..k','kk.','wi.']),
'down':('Downturned',['...','.kk','k.p','..i'],['...','kk.','.pk','.i.']),
'wide':('Big',['...','.kk','.pi','.ii'],['...','kk.','pi.','ii.']),
'deep':('Deep set',['...','lkk','.wi','.ss'],['...','kkl','wi.','ss.']),
'narrow':('Narrow',['...','...','.kk','.ip'],['...','...','kk.','ip.']),
'sleepy':('Sleepy',['...','.ll','kkk','..p'],['...','ll.','kk.','.p.']),
'smile':('Smiling',['...','...','.k.','k.k'],['...','...','.k.','k.k']),
'lash':('Long lashes',['...','kkk','.wp','.wi'],['...','kkk','wp.','wi.']),
}
BROW={'even':('Even',['.33'],['33.'],25),'thick':('Thick',['.33','33.'],['33.','.33'],24),'thin':('Thin',['.44'],['44.'],25),'arch':('Arched',['.33','3..'],['33.','..3'],24),'straight':('Straight',['333'],['333'],25),'bold':('Bold',['333','.33'],['333','33.'],24),'mono':('One brow',['.33333'],['33.'],25),'':('None',[],[],25)}
NOSE={'button':('Button',[(32,31,'d')]),'straight':('Straight',[(32,30,'s'),(32,31,'d')]),'broad':('Broad',[(31,31,'d'),(32,31,'s'),(33,31,'d')]),'arched':('Arched',[(32,29,'s'),(33,30,'s'),(32,31,'d'),(33,31,'d')]),'flat':('Soft',[(32,31,'s')]),'snub':('Snub',[(32,30,'h'),(32,31,'d'),(33,31,'s')])}
MOUTH={'smile':('Smile',['s..s','.dd.']),'even':('Even',['.dd.']),'full':('Full lips',['.LL.','.ll.']),'grin':('Grin',['dwwd','.dd.']),'smirk':('Smirk',['...s','.dd.']),'pout':('Pout',['.LL.']),'firm':('Firm',['dddd'])}
def eyes(k):
    n,a,b=EYE[k]; o=new()
    for R,x0,side in ((a,28,IR),(b,33,IL)):
        for y,r in enumerate(R):
            for x,c in enumerate(r):
                q=dict(k=(0,0),l=(SK,50),s=(SK,120),w=(WH,232),i=(side,170),p=(side,40)).get(c)
                if q: o[26+y,x0+x]=(q[0],q[1],0,255)
    return o
def brows(k):
    n,a,b,y0=BROW[k]; o=new()
    for R,x0 in ((a,28),(b,33)):
        for y,r in enumerate(R):
            for x,c in enumerate(r):
                if c in '34': o[y0+y,x0+x]=(HR,60 if c=='3' else 120,0,255)
    return o
def nose(k):
    o=new()
    for x,y,c in NOSE[k][1]: o[y-1,x]=(SK,{'d':84,'s':112,'h':235}[c],0,255)
    return o
def mouth(k):
    o=new(); R=MOUTH[k][1]
    for y,r in enumerate(R):
        for x,c in enumerate(r):
            q=dict(d=(LP,30),L=(LP,110),l=(LP,190),w=(WH,225),s=(SK,96)).get(c)
            if q: o[34-len(R)+y,30+x]=(q[0],q[1],0,255)
    return o
JAW={'soft':'Soft','round':'Full','square':'Square','sharp':'Pointed','long':'Long'}
