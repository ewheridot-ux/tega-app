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
# eyes: two little pictures, the near one from column 28, the far one from column 36, row 24 on top. k ink, l lid (dark skin), s soft skin, w white, i iris, p pupil, h light
EYE={
'round':('Round',['kkkk','wiph','wiii'],['kkk','iph','iiw']),
'almond':('Almond',['.kkk','kwip','.wii'],['kkk','ipk','iw.']),
'mono':('Monolid',['....','kkkk','.ipw'],['...','kkk','ipw']),
'hood':('Hooded',['llll','kkkk','wipw'],['lll','kkk','ipw']),
'up':('Upturned',['k...','.kkk','wipw'],['..k','kkk','ipw']),
'down':('Downturned',['..kk','kkip','kwii'],['kk.','ipk','iik']),
'wide':('Wide',['.kk.','wphw','wiiw','.ss.'],['kk.','phw','iiw','ss.']),
'deep':('Deep set',['llll','.kkk','.wip'],['lll','kkk','ipw']),
'narrow':('Narrow',['....','kkkk','.wip'],['...','kkk','ip.']),
'sleepy':('Sleepy',['....','llll','kkkk','.ip.'],['...','lll','kkk','ip.']),
'smile':('Smiling',['....','.kk.','k..k'],['...','kk.','..k']),
'lash':('Long lashes',['kkkk','kwip','.wii'],['kkkk','iph','iiw']),
}
BROW={'even':('Even',['3333'],['333'],22),'thick':('Thick',['3333','333.'],['333','.33'],21),'thin':('Thin',['.444'],['44.'],22),'arch':('Arched',['.33.','3..3'],['33.','..3'],21),'straight':('Straight',['33333'],['333'],22),'bold':('Bold',['.333','3333'],['333','333'],21),'mono':('One brow',['3333333'],['3333'],22),'':('None',[],[],22)}
NOSE={'button':('Button',[(35,30,'d')]),'straight':('Straight',[(34,28,'s'),(34,29,'s'),(35,30,'d')]),'broad':('Broad',[(33,30,'s'),(34,30,'d'),(35,30,'s'),(36,30,'d')]),'arched':('Arched',[(35,27,'s'),(35,28,'h'),(36,29,'s'),(35,30,'d'),(36,30,'d')]),'flat':('Soft',[(34,30,'s'),(35,30,'s')]),'snub':('Snub',[(35,29,'h'),(34,30,'d'),(35,30,'s')])}
MOUTH={'smile':('Smile',['d...d','.ddd.']),'even':('Even',['.....','dddd.']),'full':('Full lips',['.LLL.','LLLLL','.ll..']),'grin':('Grin',['ddddd','dwwwd','.ddd.']),'smirk':('Smirk',['....d','dddd.']),'pout':('Pout',['.LL..','.ll..']),'firm':('Firm',['.....','ddddd','.ss..'])}
def eyes(k):
    n,a,b=EYE[k]; o=new()
    for R,x0,side in ((a,28,IR),(b,36,IL)):
        for y,r in enumerate(R):
            for x,c in enumerate(r):
                q=dict(k=(0,0),l=(SK,40),s=(SK,110),w=(WH,240),h=(WH,250),i=(side,190),p=(side,70)).get(c)
                if q: o[26+y,x0+x]=(q[0],q[1],0,255)
    return o
def brows(k):
    n,a,b,y0=BROW[k]; o=new()
    for R,x0 in ((a,28),(b,36)):
        for y,r in enumerate(R):
            for x,c in enumerate(r):
                if c in '34': o[y0+2+y,x0+x]=(HR,70 if c=='3' else 120,0,255)
    return o
def nose(k):
    o=new()
    for x,y,c in NOSE[k][1]: o[y+1,x]=(SK,{'d':34,'s':92,'h':250}[c],0,255)
    return o
def mouth(k):
    o=new()
    for y,r in enumerate(MOUTH[k][1]):
        for x,c in enumerate(r):
            q=dict(d=(SK,6),L=(LP,110),l=(LP,200),w=(WH,240),s=(SK,100)).get(c)
            if q: o[33+y,32+x]=(q[0],q[1],0,255)
    return o
JAW={'soft':'Soft','round':'Full','square':'Square','sharp':'Pointed','long':'Long'}
