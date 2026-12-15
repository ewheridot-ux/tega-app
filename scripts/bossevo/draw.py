import math, sys, json, io, base64, os
from PIL import Image
ROOT=os.path.abspath(os.path.join(os.path.dirname(__file__),'..','..'))
_SRC=None
def sheet_of(k):
    global _SRC
    if _SRC is None: _SRC=open(os.path.join(ROOT,'web','art','pxw-world.js')).read()
    i=_SRC.index('"%s":{'%k); j=_SRC.index('}',i); o=json.loads(_SRC[i+len(k)+3:j+1])
    return o, Image.open(io.BytesIO(base64.b64decode(o['src'].split(',')[1]))).convert('RGBA')
def still(name): return sheet_of(name+'_still')[1]
S=128; OX,OY=16,30
def hx(h): h=h.lstrip('#'); return tuple(int(h[i:i+2],16) for i in (0,2,4))+(255,)
ICE=dict(hi=hx('#d8f4ff'),lt=hx('#7cc8ec'),md=hx('#3a8cbc'),dk=hx('#1f4f80'),dp=hx('#14305a'),ol=hx('#060a1c'))
OBS=dict(hi=hx('#e0a0ff'),lt=hx('#8a4ab8'),md=hx('#4a2470'),dk=hx('#2a1444'),dp=hx('#180a2a'),ol=hx('#05020a'))
GLD=dict(hi=hx('#fff6d0'),lt=hx('#f0d080'),md=hx('#c8a050'),dk=hx('#8a6a30'),dp=hx('#4a3418'),ol=hx('#120a04'))
class L:
    def __init__(s): s.p={}
    def put(s,x,y,c):
        if 0<=x<S and 0<=y<S: s.p[(x,y)]=c
def crystal(layer,bx,by,ang,length,width,P):
    # a faceted crystal: lit face on the left of its axis, shadow on the right, a bright ridge, a bright tip
    ax,ay=math.cos(ang),math.sin(ang); nx,ny=-ay,ax
    for y in range(S):
        for x in range(S):
            dx,dy=x+.5-bx,y+.5-by; t=dx*ax+dy*ay; s=dx*nx+dy*ny
            if t<0 or t>length: continue
            half=width/2*(1-t/length)**.9
            if abs(s)>half: continue
            u=s/max(half,.01)
            light = -nx*.6 - ny*.8   # light from the upper left
            side = u if light>0 else -u
            if t>length-2.2: c=P['hi']
            elif abs(u)<.18: c=P['hi'] if t<length*.85 else P['lt']
            elif side<0: c=P['lt'] if t>length*.35 or abs(u)<.6 else P['md']
            else: c=P['dk'] if abs(u)>.55 else P['md']
            if t<1.5: c=P['dp']
            layer.put(x,y,c)
def horn(layer,pts,r0,r1,P):
    # a curved horn: discs along a bezier, shaded top-left to bottom-right
    n=60
    for i in range(n+1):
        t=i/n; x=(1-t)**3*pts[0][0]+3*(1-t)**2*t*pts[1][0]+3*(1-t)*t*t*pts[2][0]+t**3*pts[3][0]; y=(1-t)**3*pts[0][1]+3*(1-t)**2*t*pts[1][1]+3*(1-t)*t*t*pts[2][1]+t**3*pts[3][1]
        r=r0+(r1-r0)*t
        for yy in range(int(y-r-1),int(y+r+2)):
            for xx in range(int(x-r-1),int(x+r+2)):
                d=math.hypot(xx+.5-x,yy+.5-y)
                if d<=r:
                    k=((xx+.5-x)+(yy+.5-y))/max(r,.5)
                    c=P['hi'] if k<-.9 else P['lt'] if k<-.2 else P['md'] if k<.6 else P['dk']
                    if i%9==0 and r>1.6: c=P['dp']   # ridges
                    layer.put(xx,yy,c)
def chain(layer,x0,y0,x1,y1,c1,c2):
    n=int(math.hypot(x1-x0,y1-y0)/2.2)
    for i in range(n):
        t=i/n; x=round(x0+(x1-x0)*t); y=round(y0+(y1-y0)*t+math.sin(t*math.pi)*4)
        if i%2: layer.put(x,y,c1); layer.put(x+1,y,c2)
        else: layer.put(x,y,c1); layer.put(x,y+1,c2)
def outline(layer,col,blocked):
    add={}
    for (x,y) in list(layer.p):
        for dx,dy in ((1,0),(-1,0),(0,1),(0,-1)):
            q=(x+dx,y+dy)
            if q not in layer.p and q not in blocked: add[q]=col
    for q,c in add.items(): layer.put(*q,c)
def compose(base,behind,front,recolor=None):
    out=Image.new('RGBA',(S,S),(0,0,0,0)); px=out.load()
    for (x,y),c in behind.p.items(): px[x,y]=c
    b=base.convert('RGBA'); bp=b.load()
    for y in range(b.height):
        for x in range(b.width):
            c=bp[x,y]
            if c[3]>0: px[x+OX,y+OY]=recolor(c,x,y) if recolor else c
    for (x,y),c in front.p.items(): px[x,y]=c
    return out
def spritemask(base):
    b=base.convert('RGBA'); bp=b.load(); return {(x+OX,y+OY) for y in range(b.height) for x in range(b.width) if bp[x,y][3]>0}
ROSE=dict(hi=hx('#ffc0e0'),lt=hx('#ff5aa8'),md=hx('#c02a6a'),dk=hx('#7a1040'),dp=hx('#40061e'),ol=hx('#0c0208'))
BLOOD=dict(hi=hx('#ff9a9a'),lt=hx('#e02a3a'),md=hx('#9a1020'),dk=hx('#5a0612'),dp=hx('#300208'),ol=hx('#0a0002'))
VINE=dict(hi=hx('#8ac87a'),lt=hx('#4a8a4a'),md=hx('#2a5a3a'),dk=hx('#18382a'),dp=hx('#0c2018'),ol=hx('#040a06'))
FIRE=dict(hi=hx('#fff6c0'),lt=hx('#ffd04a'),md=hx('#ff8a1a'),dk=hx('#c8400a'),dp=hx('#6a1804'),ol=hx('#1a0602'))
STEEL=dict(hi=hx('#d8d8e8'),lt=hx('#8a8aa0'),md=hx('#54546a'),dk=hx('#30303e'),dp=hx('#1c1c26'),ol=hx('#06060a'))
BONE=dict(hi=hx('#fff8e8'),lt=hx('#e8dcc0'),md=hx('#b8a888'),dk=hx('#7a6a52'),dp=hx('#40362a'),ol=hx('#0e0a06'))
CLOTH=dict(hi=hx('#8a8a6a'),lt=hx('#5e5e48'),md=hx('#3e3e30'),dk=hx('#26261e'),dp=hx('#161610'),ol=hx('#060604'))
def bez(p,t): return [ (1-t)**3*p[0][i]+3*(1-t)**2*t*p[1][i]+3*(1-t)*t*t*p[2][i]+t**3*p[3][i] for i in (0,1)]
def vine(layer,pts,r0,r1,P,thorns=6):
    horn(layer,pts,r0,r1,P)
    for k in range(1,thorns+1):
        t=k/(thorns+1); x,y=bez(pts,t); x2,y2=bez(pts,min(1,t+.02)); a=math.atan2(y2-y,x2-x)+(math.pi/2 if k%2 else -math.pi/2)
        crystal(layer,x,y,a,4.5,2.6,dict(P,hi=P['hi'],lt=P['lt']))
def petal(layer,cx,cy,ang,rl,rw,P):
    ax,ay=math.cos(ang),math.sin(ang)
    for y in range(int(cy-rl-2),int(cy+rl+2)):
        for x in range(int(cx-rl-2),int(cx+rl+2)):
            dx,dy=x+.5-cx,y+.5-cy; t=dx*ax+dy*ay; s=-dx*ay+dy*ax
            if (t/rl)**2+(s/rw)**2<=1:
                k=t/rl; c=P['hi'] if k>.75 else P['lt'] if k>.3 else P['md'] if k>-.3 else P['dk']
                if abs(s)<.6 and k<.6: c=P['dk']
                layer.put(x,y,c)
def ring(layer,cx,cy,r0,r1,P,rays=0,rl=0):
    for y in range(int(cy-r1-rl-2),int(cy+r1+rl+2)):
        for x in range(int(cx-r1-rl-2),int(cx+r1+rl+2)):
            d=math.hypot(x+.5-cx,y+.5-cy)
            if r0<=d<=r1:
                k=(d-r0)/max(1,r1-r0); c=P['hi'] if k<.25 else P['lt'] if k<.6 else P['md']
                layer.put(x,y,c)
    for i in range(rays):
        a=i/rays*2*math.pi; crystal(layer,cx+math.cos(a)*r1,cy+math.sin(a)*r1,a,rl*(1 if i%2 else .6),5 if i%2 else 3.5,P)
VINE2=dict(hi=hx('#7aa890'),lt=hx('#3e6a5c'),md=hx('#26463e'),dk=hx('#16302a'),dp=hx('#0c1c18'),ol=hx('#030806'))
ROSE2=dict(hi=hx('#e86aa8'),lt=hx('#a02a68'),md=hx('#681848'),dk=hx('#3e0c2c'),dp=hx('#220618'),ol=hx('#0a0208'))
FEATH=dict(hi=hx('#7a7a9a'),lt=hx('#4a4a62'),md=hx('#2e2e40'),dk=hx('#1c1c28'),dp=hx('#101018'),ol=hx('#040408'))
def cloak(layer,tx,ty,dir,length,spread,P,teeth=5):
    # a tattered cloak wing hanging from (tx,ty): widens downward and outward, jagged hem, vertical fold shading
    import random; rnd=random.Random(int(tx*7+ty))
    hem=[length-rnd.randint(0,7) for _ in range(teeth*2+1)]
    for y in range(int(length)+1):
        w=spread*(y/length)**.8
        for x in range(int(w)+1):
            u=x/max(w,1); k=min(len(hem)-1,int(u*(len(hem)-1)))
            if y>hem[k]: continue
            px=tx+dir*(x+y*.25); fold=(x+int(y*.25)+int(3*math.sin(y*.35)))%11
            c=P['lt'] if fold==0 else P['dk'] if fold in (5,6) else P['md']
            if y>hem[k]-2: c=P['dk']
            if y<2: c=P['dp']
            layer.put(int(px),int(ty+y),c)
