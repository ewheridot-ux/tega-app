from lib import *; import math
LK=op('/home/claude/tega-app/proto/light/art/lantern.png')
guard=lambda i:frame(LT+'guard.png',i,58,58,8); me=op(LT+'me_stand.png'); GB=op(RD+'op_guard.png')
giant=lambda i:frame(RD+'mv_punch2.png',i,144,112,2)
HAND=[(1,33,360,38,6),(2,70,356,38,2),(3,107,356,38,-2),(4,144,360,38,-6)]
N=(.5,.5,.78); far=(.75,.75,1.1)
# 1 from the side
bg=op('a/arena_forest.png').crop((40,60,40+W,60+H)); foot=318; lan=(44,foot-26)
m=np.maximum(cone(lan,-.3,.7,260),pool((34,foot-10),52,44)); b=night(bg,m,dark=N); add(b,steps(cone(lan,-.3,.62,215))*.17,(255,190,90))
put(b,dim(guard(5).transpose(0),.6,far),176,foot-62); put(b,guard(2).transpose(0),172,foot-2)
put(b,me,24,foot); g=light(giant(7)); at=(50,foot-g.height-6); shadow(b,at[0]+38,foot-3,22); glow(b,g,at,9); b.alpha_composite(g,at)
b.alpha_composite(LK,(lan[0]-5,lan[1]-8)); finish(b,'1.png',HAND+[(0,57,foot-46,18,-8)])
# 2 from behind
bg=op(RD+'jr_t_c2.png').crop((20,84,20+W,84+H)); lan=(105,340); m=np.maximum(cone(lan,-1.52,.52,330),pool((92,350),80,80)); b=night(bg,m,dark=(.55,.55,.8)); add(b,steps(cone(lan,-1.52,.46,270))*.2,(255,190,90))
put(b,guard(1).transpose(0),166,205); g=light(epx(giant(7)).quantize(28,method=2).convert('RGBA') if 0 else epx(giant(7))); at=(186-g.width,246-g.height); glow(b,g,at,12); b.alpha_composite(g,at)
fg=bg.crop((36,205,120,W+200)); # you stay in front of the light
src=np.array(op(RD+'jr_t_c2.png').crop((20,84,20+W,84+H))); 
finish(b,'2.png',[(1,42,384,38,6),(2,79,380,38,2),(3,116,380,38,-2),(4,153,384,38,-6),(0,112,296,24,-10)])
# 3 from above
bg=op(RD+'ow_woods.png'); bg=bg.crop((110,0,110+W,0+H)); c=(66,286); lan=(80,c[1]-20)
an=-.85; m=np.maximum(cone(lan,an,.62,260),pool((c[0],c[1]-10),56,46)); b=night(bg,m,dark=N); add(b,steps(cone(lan,an,.55,210))*.17,(255,190,90))
for x,y,i,k in [(172,186,1,1),(30,176,3,0),(24,344,6,0),(172,330,4,0)]: put(b,guard(i).transpose(0) if (k and x>c[0]) or x>c[0] else dim(guard(i),.7,far),x,y)
g=light(giant(7)); at=(62,238-g.height); shadow(b,at[0]+40,241,24); glow(b,g,at,9); b.alpha_composite(g,at); put(b,me,c[0]-6,c[1]); b.alpha_composite(LK,(lan[0]-5,lan[1]-8)); finish(b,'3.png',HAND+[(0,lan[0]+8,lan[1]-26,18,-14)])
W3=Image.new('RGB',(W*4*3+40,H*4))
for i,n in enumerate(['1','2','3']): W3.paste(Image.open(n+'.png'),(i*(W*4+20),0))
W3.resize((W3.width//2,W3.height//2)).save('/home/claude/open/look/c4.png')
