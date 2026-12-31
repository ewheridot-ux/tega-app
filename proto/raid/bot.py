import asyncio,time,sys; import run; from pathlib import Path; run.R=Path('/home/claude/tega-app/proto/raid'); from run import *; from PIL import Image
D='/home/claude/open/look/'; fs=[]
async def main():
    async with async_playwright() as p:
        b,g=await boot(p,dsf=3); ev=g.evaluate; ok=lambda n,c:print(('ok   ' if c else 'FAIL ')+n)
        async def shot(n): await g.screenshot(path=f'{D}r_{n}.png'); fs.append(n)
        async def put(k,x,y):
            bx=await g.locator(f'[data-k="{k}"]').bounding_box(); sx,sy=bx['x']+bx['width']/2,bx['y']+40; await g.mouse.move(sx,sy); await g.mouse.down(); await g.mouse.move(sx,sy-120,steps=4)
            for _ in range(60):
                q=await ev("[cam.x,cam.y,Z]"); px,py=(x-q[0])*q[2],(y-q[1])*q[2]+58
                await g.mouse.move(min(385,max(5,px)),min(720,max(60,py))); await g.wait_for_timeout(50)
                if 40<px<350 and 125<py<630: break
            if k=='wall' and 'drag' not in fs: await shot('drag')
            n=await ev("S.builds.length"); await g.mouse.up(); await g.wait_for_timeout(120); return await ev("S.builds.length")==n+1
        async def fight(tag,lim=110):
            t=time.time(); await g.mouse.move(120,560); await g.mouse.down(); got=False
            while time.time()-t<lim and await ev("mode")=='night':
                q=await ev("(()=>{if(lock||!R)return null;let q=null,d=1e9;for(const m of R.men)if(R.seen(m)){const z=D2(m.x,m.y,...FIRE);if(z<d){d=z;q=m}}return q?[q.x-me.x,q.y-me.y,R.men.filter(m=>D2(m.x,m.y,me.x,me.y)<80).length]:[0,0,0]})()")
                if q:
                    m=max(1,(q[0]**2+q[1]**2)**.5); await g.mouse.move(120+q[0]/m*60*(m>12),560+q[1]/m*60*(m>12))
                    if 0<m<32: await ev("document.querySelector('#hit').dispatchEvent(new PointerEvent('pointerdown',{bubbles:true}))")
                    if q[2]>2: await ev("document.querySelector('#lit').dispatchEvent(new PointerEvent('pointerdown',{bubbles:true}))")
                    if q[2]>=2 and not got: got=True; await g.wait_for_timeout(250); await shot(tag)
                await g.wait_for_timeout(40)
            await g.mouse.up(); await g.wait_for_timeout(2600); print('   ',tag,await ev("[R&&R.over,R&&R.fire,R&&R.t|0]"))
        await shot('deeds')
        for k in ['wall','lamp','gate','camp','helper','wagon']: await g.locator(f'[data-d="{k}"]').click()
        await g.locator('[data-x]').click(); await g.wait_for_timeout(500)
        P1=[('wall',250,425),('gate',285,420),('helper',230,400),('lamp',255,390),('camp',215,365),('wagon',205,425)]
        for k,x,y in P1: ok('place '+k,await put(k,x,y))
        await shot('camp'); 
        # move one that stands
        q=await ev("[(S.builds[0].x-cam.x)*Z,(S.builds[0].y-10-cam.y)*Z,S.builds[0].x]"); await g.mouse.move(q[0],q[1]); await g.mouse.down(); await g.mouse.move(q[0]-30,q[1]+20,steps=5); await g.mouse.up(); await g.wait_for_timeout(150); print('   moved',await ev("S.builds[0].x")-q[2])
        await g.locator('#night').click(); await g.wait_for_timeout(700); await shot('nightfall'); await fight('n1'); await shot('morning')
        await g.locator('[data-n]').click(); await g.wait_for_timeout(700)
        for k in ['wall','lamp','helper','gate']: await g.locator(f'[data-d="{k}"]').click()
        await g.locator('[data-x]').click(); await g.wait_for_timeout(300); print('   roads',await ev("Raid.roads(S.night)"))
        for k,x,y in [('wall',352,300),('helper',320,300),('lamp',335,270),('gate',340,200)]: ok('place '+k,await put(k,x,y))
        await g.locator('#night').click(); await fight('n2'); await g.locator('[data-n]').click(); await g.wait_for_timeout(700)
        await g.locator('[data-f]').click(); await g.locator('[data-x]').click(); await ev("for(let i=0;i<14;i++){const k=KS[[0,4,1,2][i%4]];for(let t=0;t<99;t++){const x=200+Math.random()*180,y=170+Math.random()*250;if(Raid.canPut(S.builds,x,y)){S.builds.push({k,x,y,hp:B[k].hp,mx:B[k].hp});break}}}"); await g.locator('#night').click()
        t=time.time()
        async def cap():
            while time.time()-t<100:
                if await ev("!!R&&R.men.some(m=>m.k==='cap'&&D2(m.x,m.y,me.x,me.y)<110)"): await shot('captain'); return
                await asyncio.sleep(.2)
        c=asyncio.create_task(cap()); await fight('n3'); c.cancel(); await g.wait_for_timeout(1500); await shot('end')
        fps=await ev("new Promise(r=>{let n=0,t=performance.now();const f=()=>{n++;performance.now()-t<2000?requestAnimationFrame(f):r(n/2)};f()})"); print('fps',fps,g.errs); await b.close()
    k=6; W=Image.new('RGB',(k*390,((len(fs)+k-1)//k)*844))
    for i,f in enumerate(fs): W.paste(Image.open(f'{D}r_{f}.png').resize((390,844)),(i%k*390,i//k*844))
    W.save(D+'RB.png'); print(fs)
asyncio.run(main())
