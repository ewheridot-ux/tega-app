import asyncio,time,sys; sys.path.insert(0,'/home/claude/open'); import run; from pathlib import Path; run.R=Path('/home/claude/tega-app/proto/outpost'); from run import *; from PIL import Image
D='/home/claude/open/look/'; fs=[]
async def main():
    async with async_playwright() as p:
        b,g=await boot(p,dsf=3); ev=g.evaluate; ok=lambda n,c:print(('ok   ' if c else 'FAIL ')+n)
        async def shot(n):
            if n in fs: return
            fs.append(n); await g.screenshot(path=f'{D}o_{n}.png')
        BOT="""()=>{window.__b=setInterval(()=>{if(!R||mode!=='night'||lock)return;const N=R.men.filter(m=>!m.fly&&D2(m.x,m.y,me.x,me.y)<26);if(N.some(m=>m.wind>0&&m.wind<.26)){strike();return}if(N.length&&!N.some(m=>m.wind>0)&&Math.random()<.05)strike();const k=R.nearPart();if(k&&R.ready(k)&&R.men.length>1&&Math.random()<.2)work(k);if(go||N.length)return;const q=R.men.filter(m=>!m.fly).sort((a,b)=>D2(a.x,a.y,...FIRE)-D2(b.x,b.y,...FIRE))[0];if(q){if(q.w==='climb'&&!q.in&&q.i>3)go={L:route(...PARTS.wall.at),k:'wall',n:0};else if(q.w==='back'&&!q.in)go={L:route(...PARTS.hall.at),n:0};else go={L:route(cl(q.x,140,166),cl(q.y,215,262)),n:0}}},60)}"""
        async def fight(lim=120):
            t=time.time()
            while time.time()-t<lim and await ev("mode")=='night':
                s=await ev("R?[R.men.some(m=>m.wind>0&&m.wind<.34),R.men.some(m=>m.fly>0),R.shut>0,R.beam>0,R.burn>0,R.call>0,R.men.some(m=>m.k==='cap'&&m.y<330),R.men.some(m=>m.w==='climb'&&m.y<285)]:[]")
                for v,n in zip(s,['flash','fly','slam','beam','burn','call','captain','climb']):
                    if v and n not in fs: await shot(n); break
                await g.wait_for_timeout(30)
            await g.wait_for_timeout(2500); print('   ',await ev("R?[R.over,R.fire,R.t|0,R.kills,R.best]:0"))
        await shot('start')
        for k in ['wall','tower','gate','fire','store']: await g.locator(f'[data-d="{k}"]').click(); await g.wait_for_timeout(150)
        await g.wait_for_timeout(900); await shot('raised'); await g.locator('[data-n]').click(); await g.wait_for_timeout(2300)
        # walk with a finger, out of the gate and back
        await g.mouse.move(120,650); await g.mouse.down(); await g.mouse.move(135,720,steps=4); await g.wait_for_timeout(1300); a=await ev("[me.x|0,me.y|0]"); await g.mouse.up(); ok('walks out of the gate '+str(a),a[1]>235)
        await g.mouse.click(150/234*390,225*5/3); await g.wait_for_timeout(1800); ok('tap the gate: runs and slams',await ev("R.cd.gate>0")); await ev(BOT); await fight(); await shot('morning'); await g.locator('#sheet button').click()
        for n in range(2):
            for k in ['wall','tower','gate','fire','hall','store']: await g.locator(f'[data-d="{k}"]').click()
            if n==1: await g.locator('[data-f]').click()
            await g.wait_for_timeout(300); await g.locator('[data-n]').click(); await g.wait_for_timeout(1900); await fight()
            if n==0: await g.locator('#sheet button').click()
        await g.wait_for_timeout(1500); await shot('end'); print('fps',await ev("new Promise(r=>{let n=0,t=performance.now();const f=()=>{n++;performance.now()-t<2000?requestAnimationFrame(f):r(n/2)};f()})"),g.errs); await b.close()
    k=7; W=Image.new('RGB',(k*330,((len(fs)+k-1)//k)*714))
    for i,f in enumerate(fs): W.paste(Image.open(f'{D}o_{f}.png').convert('RGB').resize((330,714)),(i%k*330,i//k*714))
    W.save(D+'OB.png'); print(fs)
asyncio.run(main())
