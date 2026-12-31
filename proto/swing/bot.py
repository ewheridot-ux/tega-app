import asyncio,time,sys; sys.path.insert(0,'/home/claude/open'); import run; from pathlib import Path; run.R=Path('/home/claude/tega-app/proto/swing'); from run import *; from PIL import Image
D='/home/claude/open/look/'; fs=[]
src=open('/home/claude/tega-app/proto/swing/sim.mjs').read(); drv=src[src.index('const drive='):src.index('const go=')]
async def main():
    async with async_playwright() as p:
        b,g=await boot(p,dsf=3); ev=g.evaluate
        async def shot(n):
            if n not in fs: fs.append(n); await g.screenshot(path=f'{D}w_{n}.png')
        await shot('menu'); await g.locator('[data-go]').click(); await g.wait_for_timeout(400)
        # by finger: run right with the left thumb, jump and throw with the right (two real touches)
        c=await g.context.new_cdp_session(g); T=lambda k,pts:c.send('Input.dispatchTouchEvent',{'type':k,'touchPoints':[{'x':x,'y':y,'id':i} for i,x,y in pts]})
        await T('touchStart',[(0,90,700)]); await T('touchMove',[(0,130,700)]); 
        while await ev("R.p.x")<150: await g.wait_for_timeout(10)
        await shot('hint'); await T('touchStart',[(0,130,700),(1,300,700)]); await g.wait_for_timeout(330); print('hooked by thumb',await ev("!!R.rope")); await shot('rope')
        t=time.time()
        while time.time()-t<3 and not await ev("R.rope&&R.p.vy<-40&&R.p.x>R.rope.x+20||!R.rope"): await g.wait_for_timeout(8)
        await T('touchEnd',[(0,130,700)]); await g.wait_for_timeout(500); print('flew to',await ev("[R.p.x|0,R.p.y|0,R.falls,R.links]")); await T('touchEnd',[])
        await ev("()=>{"+drv+";window.__st={r:.5};const o=Run.prototype.step;Run.prototype.step=function(dt,m){return o.call(this,dt,this.over?m:drive(this,2,window.__st))}}")
        for st in range(5):
            t=time.time(); n=0
            while time.time()-t<80 and await ev("mode")=='run':
                await g.wait_for_timeout(60); n+=1
                h=await ev("[R.hot,!!R.rope,!!R.zip,R.men.some(m=>m.dead)]")
                if st==0 and h[0]: await shot('blaze')
                if st==0 and h[3]: await shot('ko')
                if n>90 and h[1]: await shot('land%d'%(st+1))
            await g.wait_for_timeout(1500)
            if st==0: await shot('end')
            print('stage',await ev("[D.stage,R.t.toFixed(1),R.falls,R.best,R.over]"))
            if st==1: await g.locator('[data-ag]').click(); await g.wait_for_timeout(3500); await shot('ghost'); 
            else: await g.locator('[data-nx]').click()
            if st==1:
                t=time.time()
                while time.time()-t<80 and await ev("mode")=='run': await g.wait_for_timeout(200)
                await g.wait_for_timeout(1400); await g.locator('[data-nx]').click()
        print('fps',await ev("new Promise(r=>{let n=0,t=performance.now();const f=()=>{n++;performance.now()-t<2000?requestAnimationFrame(f):r(n/2)};f()})"),g.errs); await b.close()
    k=6; W=Image.new('RGB',(k*390,((len(fs)+k-1)//k)*844))
    for i,f in enumerate(fs): W.paste(Image.open(f'{D}w_{f}.png').convert('RGB').resize((390,844)),(i%k*390,i//k*844))
    W.save(D+'WB.png'); print(fs)
asyncio.run(main())
