from PIL import Image, ImageDraw, ImageFilter, ImageChops
import numpy as np
RD='/home/claude/art/sprites/rd/'; LT='/home/claude/tega-app/proto/light/art/'
W,H=195,422; B=np.array([[0,8,2,10],[12,4,14,6],[3,11,1,9],[15,7,13,5]])/16+1/32
op=lambda f:Image.open(f).convert('RGBA')
def frame(n,i,cw,ch,cols): s=op(n); return s.crop(((i%cols)*cw,(i//cols)*ch,(i%cols+1)*cw,(i//cols+1)*ch))
def trim(i): return i.crop(i.getchannel('A').point(lambda v:255 if v>100 else 0).getbbox())
def light(fig,k=1,tint=(255,196,84)):   # a figure turned into lantern light
    f=trim(fig); f=f.resize((f.width*k,f.height*k),0); f2=Image.new('RGBA',(f.width+4*k,f.height+4*k)); f2.paste(f,(2*k,2*k)); a=np.array(f2).astype(float); al=a[...,3]>100
    L=(a[...,0]*.3+a[...,1]*.59+a[...,2]*.11)/255; hi=np.percentile(L[al],97); L=np.clip(L/hi,0,1)
    st=np.array([[122,58,20],[190,104,28],[244,166,52],[255,214,110],[255,244,196]],float); q=np.clip((L**.75*4.99).astype(int),0,4); o=np.zeros(a.shape,np.uint8); o[...,:3]=st[q]; o[...,3]=np.where(al,[215,225,240,250,255][0]+q*10,0).clip(0,255)
    e=al.copy(); sh=[(k,0),(-k,0),(0,k),(0,-k)]; ed=np.zeros_like(al)
    for y,x in sh: ed|=np.roll(np.roll(al,y,0),x,1)
    ed&=~al; o[ed]=[255,236,160,255]; h=al.shape[0]; ys=np.arange(h)/h      # feet melt back into light, dithered
    for y in range(h):
        if ys[y]>.86:
            for x in range(al.shape[1]):
                if (ys[y]-.86)/.14*.8>B[(y//k)%4,(x//k)%4]: o[y,x,3]=0
    return Image.fromarray(o)
def glow(base,img,at,r=9,c=(255,170,60),s=.8):
    m=Image.new('L',base.size); m.paste(img.getchannel('A'),at); g=np.array(m.filter(ImageFilter.GaussianBlur(r))).astype(float)/255*s; g=np.floor(g*8)/8; add(base,g,c)
def add(base,g,c):
    b=np.array(base).astype(float); 
    for i in range(3): b[...,i]=np.clip(b[...,i]+g*c[i],0,255)
    base.paste(Image.fromarray(b.astype(np.uint8)))
def steps(m,n=5):   # smooth 0..1 map -> hard pixel steps with a dithered edge
    h,w=m.shape; d=np.tile(B,(h//4+1,w//4+1))[:h,:w]; return np.clip(np.floor(m*n+d*.9)/n,0,1)
def night(bg,m,dark=(.2,.2,.34),warm=(1.12,1.0,.8)):   # only what the light touches has color
    a=np.array(bg.convert('RGB')).astype(float); g=(a@[.3,.59,.11])[...,None]; d=(g*.55+a*.45)*np.array(dark)*1.25; l=np.clip(a*np.array(warm)*1.12,0,255); q=steps(m)[...,None]; return Image.fromarray(np.clip(d*(1-q)+l*q,0,255).astype(np.uint8)).convert('RGBA')
def cone(src,ang,half,length,soft=.25):
    y,x=np.mgrid[0:H,0:W]; dx,dy=x-src[0],y-src[1]; r=np.hypot(dx,dy); a=np.abs((np.arctan2(dy,dx)-ang+np.pi)%(2*np.pi)-np.pi); return np.clip((1-a/half)/soft,0,1)*np.clip((1-r/length)*1.8,0,1)
def pool(c,rx,ry): y,x=np.mgrid[0:H,0:W]; return np.clip(1.6*(1-np.hypot((x-c[0])/rx,(y-c[1])/ry)),0,1)
def shadow(b,cx,y,w):
    s=Image.new('RGBA',b.size); ImageDraw.Draw(s).ellipse((cx-w,y-3,cx+w,y+3),fill=(6,3,14,150)); b.alpha_composite(s)
def put(b,i,cx,foot,sh=1):
    i=trim(i)
    if sh: shadow(b,cx,foot,i.width//2)
    b.alpha_composite(i,(int(cx-i.width//2),int(foot-i.height+1)))
def dim(i,k,t=(1,1,1)): a=np.array(i).astype(float); a[...,:3]*=k*np.array(t); return Image.fromarray(a.clip(0,255).astype(np.uint8))
def finish(b,out,cards,S=4):   # cards: (n, center x, top y, width, angle) in css px*2
    o=b.convert('RGBA').resize((W*S,H*S),0)
    for n,cx,ty,w,an,*r in cards:
        c=op(f'a/card{n}.png'); w*=S; c=c.resize((w,c.height*w//c.width),Image.LANCZOS)
        if an: c=c.rotate(an,Image.BICUBIC,expand=True)
        s=Image.new('RGBA',c.size,(8,3,16,0)); s.putalpha(c.getchannel('A').point(lambda v:v*150//255)); o.alpha_composite(s,(int(cx*S-c.width/2),int(ty*S)+10)); o.alpha_composite(c,(int(cx*S-c.width/2),int(ty*S)))
    o.convert('RGB').save(out)

def epx(i):   # doubles a figure without making its pixels bigger
    a=np.array(trim(i)); a=np.pad(a,((1,1),(1,1),(0,0))); a[a[...,3]<100]=0; P=a; A=np.roll(P,1,0); Bb=np.roll(P,-1,1); C=np.roll(P,1,1); D=np.roll(P,-1,0); eq=lambda p,q:(p==q).all(-1)
    h,w=P.shape[:2]; o=np.repeat(np.repeat(P,2,0),2,1).copy()
    def f(oy,ox,c,v): t=o[oy::2,ox::2]; t[c]=v[c]
    f(0,0,eq(C,A)&~eq(C,D)&~eq(A,Bb),A); f(0,1,eq(A,Bb)&~eq(A,C)&~eq(Bb,D),Bb); f(1,0,eq(D,C)&~eq(D,Bb)&~eq(C,A),C); f(1,1,eq(Bb,D)&~eq(Bb,A)&~eq(D,C),D)
    return Image.fromarray(o)
