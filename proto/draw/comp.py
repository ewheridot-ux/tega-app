from PIL import Image
import numpy as np, cv2
S='/tmp/art-wt/sprites/'; K='titan maker sage star monk tycoon'.split()
def one(p,i=0): im=Image.open(S+p+'.png').convert('RGBA'); return np.array(im.crop((i*96,0,i*96+96,96)))
def hair(c): r,g,b=[c[...,i].astype(int) for i in range(3)]; return (c[...,3]>90)&(r>g*1.6)&(b>g*1.6)&(r>b*1.08)&(b>r*.5)&(r>60)
def green(c): r,g,b=[c[...,i].astype(int) for i in range(3)]; return (c[...,3]>90)&(g>r*1.25)&(g>b*1.25)&(g>60)
fs=one('cx_fs'); g=green(fs); ys=np.where(g[:,:].sum(1)>7)[0]; ys=[y for y in ys if y<45]; chin=max(ys); print('face rows',min(ys),chin)
out=[]
for k in K:
    c=one('cx_f_'+k); h=hair(c); h[38:]=0; near=cv2.dilate(h.astype('uint8'),np.ones((3,3),'uint8'))>0; dark=(c[...,:3].max(2)<60)&(c[...,3]>90); kill=h|(near&dark&(np.arange(96)[:,None]<34)); kill[38:]=0
    o=c.copy(); o[:chin+1]=fs[:chin+1]
    for y in range(chin+1,38):
        for x in range(96):
            if kill[y,x]: o[y,x]=fs[y,x] if fs[y,x,3]>90 and (green(fs)[y,x]) else (0,0,0,0)
    Image.fromarray(o).save(f'/tmp/line/cz_f_{k}.png'); out.append(o); m=one('cx_m_'+k); Image.fromarray(m).save(f'/tmp/line/cz_m_{k}.png')
w=np.concatenate(out,1); im=Image.fromarray(w).crop((0,0,576,90)); bg=Image.new('RGB',im.size,(38,30,60)); bg.paste(im,(0,0),im); bg.resize((576*3,270),0).save('/tmp/c.png')
