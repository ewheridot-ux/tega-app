import asyncio,time,sys; sys.path.insert(0,'/home/claude/open'); import run; from pathlib import Path; run.R=Path('/home/claude/tega-app/proto/light'); from run import *; from PIL import Image
D='/home/claude/open/look/'; fs=[]
async def main():
    async with async_playwright() as p:
        b,g=await boot(p,dsf=3); ev=g.evaluate; c=await g.context.new_cdp_session(g); pts={}
        async def T(k,i,x=0,y=0):
            if k=='touchEnd': x,y=pts.pop(i,(0,0))
            else: pts[i]=(x,y)
            await ev("([k,i,x,y])=>cv.dispatchEvent(new PointerEvent(k,{pointerId:i+10,clientX:x,clientY:y,bubbles:true,pointerType:'touch'}))",[{'touchStart':'pointerdown','touchMove':'pointermove','touchEnd':'pointerup'}[k],i,x,y])
        async def shot(n):
            if n not in fs: fs.append(n); await g.screenshot(path=f'{D}l_{n}.png')
        walk=lambda d:T('touchStart' if 0 not in pts else 'touchMove',0,110+d*40,700)
        async def go(d):
            if 0 not in pts: await T('touchStart',0,110,700)
            await T('touchMove',0,110+d*40,700)
        async def tap(): await T('touchStart',1,300,650); await g.wait_for_timeout(40); await T('touchEnd',1)
        async def throw(dx,dy,n=None):
            await T('touchStart',1,300,650); 
            for i in range(1,5): await T('touchMove',1,300+dx*i/4,650+dy*i/4); await g.wait_for_timeout(25)
            if n: await g.wait_for_timeout(200); await shot(n)
            await T('touchEnd',1)
        async def till(x,lim=9):
            t=time.time()
            while time.time()-t<lim and await ev(f"R.p.x<{x}&&mode==='run'"): await g.wait_for_timeout(16)
            return await ev(f"R.p.x>={x}-4")
        ok=lambda n,v:print(('ok   ' if v else 'FAIL ')+n)
        try:
            await shot('menu'); await g.locator('[data-go]').click(); mk={k:x for k,x in await ev("S.marks")}; safe=[s[0] for s in await ev("S.safe")]; 
            nxt=lambda k:[s for s in safe if s>mk[k]][0]
            await go(1); await till(mk['walk']+90); await shot('walk'); ok('walk',await till(nxt('walk')))
            await till(mk['ledge']+118); await tap(); await g.wait_for_timeout(200); await shot('lift'); ok('ledge',await till(nxt('ledge')))
            await till(mk['man']+40); await go(0); await throw(88,-62,'aim'); await g.wait_for_timeout(1150); await shot('past'); await tap(); await g.wait_for_timeout(230); await shot('back'); await g.wait_for_timeout(400); ok('man hit from behind',await ev("R.ko>0")); await go(1); ok('man passed',await till(nxt('man')))
            await till(mk['wall']+88); await shot('wall'); await T('touchStart',1,300,650); await g.wait_for_timeout(420); await shot('cover'); await g.wait_for_timeout(230); await T('touchEnd',1); ok('through the wall',await till(nxt('wall')))
            await till(mk['gap']+168); await tap(); await g.wait_for_timeout(330); await shot('gap'); ok('over the gap',await till(nxt('gap')) and await ev("R.falls")==0)
            await till(mk['high']+222); await go(0); await g.wait_for_timeout(300); await throw(3,-170); 
            t=time.time()
            while time.time()-t<4 and await ev("R.waves.length===0"): await g.wait_for_timeout(15)
            await go(1); await g.wait_for_timeout(260); await shot('high'); ok('up the high ledge',await till(nxt('high'),6)); print('   at',await ev("[R.p.x|0,R.p.y|0,R.falls,R.tricks,R.flow]"))
            print('   mode',await ev("[mode,R.p.x|0,S.end|0]")); await ev("()=>{R.p.x=S.end-50;R.p.y=S.endY;R.p.vy=0}"); await go(1); await g.wait_for_timeout(900); await g.wait_for_timeout(2200); await shot('lit'); await g.wait_for_timeout(1900); await shot('end'); await T('touchEnd',0)
            for i in range(3): await g.locator('[data-nx]').click(timeout=6000); await go(1); await g.wait_for_timeout(1500); await throw(70,-90); await g.wait_for_timeout(900); await shot('p%d'%i); await T('touchEnd',0); await g.locator('#men').click(); await g.wait_for_timeout(300)
        except Exception as e: print('STOP',str(e)[:160],await ev("[mode,R.p.x|0,R.p.y|0,R.over,S.end]"),g.errs); await shot('stop')
        print('fps',await ev("new Promise(r=>{let n=0,t=performance.now();const f=()=>{n++;performance.now()-t<2000?requestAnimationFrame(f):r(n/2)};f()})"),g.errs); await b.close()
    k=6; W=Image.new('RGB',(k*390,((len(fs)+k-1)//k)*844))
    for i,f in enumerate(fs): W.paste(Image.open(f'{D}l_{f}.png').convert('RGB').resize((390,844)),(i%k*390,i//k*844))
    W.save(D+'LB.png'); print(fs)
asyncio.run(main())
