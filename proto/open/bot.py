import asyncio,time,sys; from run import *
from PIL import Image
D='/home/claude/open/look/'; fs=[]
async def main():
    async with async_playwright() as p:
        b,g=await boot(p); ev=g.evaluate; ok=lambda n,c:print(('ok   ' if c else 'FAIL ')+n)
        async def shot(n): await g.screenshot(path=f'{D}b_{n}.png'); fs.append(n)
        async def walk(x,y,tol=9,lim=12,slow=False):
            await g.mouse.move(120,620); await g.mouse.down(); t=time.time(); r=False
            while time.time()-t<lim:
                q=await ev("[me.x,me.y,lock]"); dx,dy=x-q[0],y-q[1]; m=max(1,(dx*dx+dy*dy)**.5)
                if m<tol: r=True; break
                k=32 if slow else 70; await g.mouse.move(120+dx/m*k,620+dy/m*k); await g.wait_for_timeout(50)
            await g.mouse.up(); await g.wait_for_timeout(120)
            if not r: print('   stuck going to',x,y,'at',await ev("[S.land,me.x|0,me.y|0]"))
            return r
        async def path(*P):
            for q in P: await walk(*q)
        async def act(label):
            s=await ev("document.querySelector('#act').classList.contains('on')?document.querySelector('#act span').textContent:''")
            if s!=label: print('   button says',repr(s),'not',label)
            
            try: await g.locator('#act').click(timeout=2500)
            except Exception: print('   no button at',await ev("[S.land,me.x|0,me.y|0,mode,lock]"))
            return s==label
        lands=lambda:ev("S.land")
        # woods
        await path((262,440),(300,372)); ok('light a lamp',await act('Light')); await g.wait_for_timeout(500); await shot('lamp')
        await path((345,300),(352,240)); 
        bd=await ev("M.bd"); await path((352,324)); ok('dig by sound',await act('Dig')); await g.wait_for_timeout(900); await shot('dig'); await g.wait_for_timeout(1000); ok('page found',await ev("S.pages")==1)
        await path((372,276),(425,276)); await act('Locked'); await g.wait_for_timeout(400); await shot('goals')
        for _ in range(4): await g.locator('[data-g="0"]').click(); await g.wait_for_timeout(120)
        await g.wait_for_timeout(600); await shot('key'); ok('unlock river',await act('Unlock')); await g.wait_for_timeout(250); await shot('unlock'); await g.wait_for_timeout(900)
        await walk(505,262,6,8); await g.wait_for_timeout(900); ok('in river',await lands()=='river')
        await path((120,262),(262,262)); ok('fish',await act('Fish')); n=0
        async def catch(lim=70):
            t=time.time(); f0=await ev("Object.values(S.fish).reduce((a,b)=>a+b,0)"); down=False; sh=0
            while time.time()-t<lim:
                m=await ev("({p:M.p,run:M.run,tn:M.tn,mode,f:Object.values(S.fish).reduce((a,b)=>a+b,0)})")
                if m['f']>f0: break
                if m['p']=='bite' and not down: await g.mouse.move(200,400); await g.mouse.down(); down=True
                elif m['p']=='pull':
                    want=not m['run'] and m['tn']<.75
                    if want!=down: await (g.mouse.down() if want else g.mouse.up()); down=want
                    if not sh: sh=1; await shot('pull')
                elif down: await g.mouse.up(); down=False
                await g.wait_for_timeout(50)
            if down: await g.mouse.up()
            return m['f']>f0
        ok('caught a fish',await catch()); await g.wait_for_timeout(200); await shot('catch'); await g.wait_for_timeout(500)
        await path((262,278)); ok('row',await act('Row')) ; await g.wait_for_timeout(900); await path((330,330),(438,405,20)); await shot('boat'); ok('bottle',await act('Grab'))
        await path((424,150)); await ev("S.when='night'"); await g.wait_for_timeout(1800); ok('fish from boat',await act('Fish')); ok('moon fish',await catch() and await ev("!!S.fish.moon")); await shot('moon'); await g.wait_for_timeout(600)
        await path((330,310),(285,325)); ok('ashore',await act('Ashore')); await g.wait_for_timeout(900); await path((180,262),(100,262)); await walk(3,262,6,6); await g.wait_for_timeout(900); ok('back in woods',await lands()=='woods')
        await path((400,276),(330,290),(230,345),(216,360)); ok('cook',await act('Cook')); await g.wait_for_timeout(400); await g.mouse.move(100,600); await g.mouse.down()
        while await ev("M.v||0")<.78: await g.wait_for_timeout(40)
        await shot('cook'); await g.mouse.up(); await g.wait_for_timeout(1300); ok('perfect meal',await ev("S.meals")==2)
        await path((236,404)); ok('guitar',await act('Play')); await g.wait_for_timeout(900)
        for k in range(6):
            x=60+k*60; await g.mouse.move(x,530); await g.mouse.down(); await g.mouse.move(x,800,steps=12); await g.mouse.up(); await g.wait_for_timeout(150)
        await shot('guitar'); ok('fireflies follow',await ev("S.flies")>0); await g.locator('#off').click(); await g.wait_for_timeout(900)
        await ev("S.goals=[4,4,0];hud()"); await path((250,430),(330,300),(352,240),(352,118)); ok('unlock quarry',await act('Unlock')); await g.wait_for_timeout(1000); await walk(352,4,6,8); await g.wait_for_timeout(900); ok('in quarry',await lands()=='quarry')
        await path((300,440),(200,410),(196,384)); ok('break',await act('Break')); t=time.time()
        while time.time()-t<15 and await ev("mode")=='mine':
            if await ev("!M.o.open&&!(M.sw>0)&&Math.abs(mineAt()-.42)<.05"): await g.mouse.click(200,400); await g.wait_for_timeout(330); (await shot('mine')) if 'mine' not in fs else None
            await g.wait_for_timeout(15)
        await g.wait_for_timeout(500); ok('gold',await ev("S.gold")==2); await ev("S.goals=[4,4,3];hud()")
        await path((300,410),(420,340),(440,290)); ok('unlock ruins',await act('Unlock')); await g.wait_for_timeout(1000); await walk(512,262,8,8); await g.wait_for_timeout(1000); ok('in ruins',await lands()=='ruins')
        await path((108,240,12,8,True)); await shot('sneak'); await ev("me.x=250;me.y=300"); t=time.time(); ch=False
        while time.time()-t<14:
            if await ev("guards.some(q=>q.m==='chase')") and not ch: ch=True; await g.wait_for_timeout(500); await shot('chase')
            if ch and await ev("me.x<160&&me.y>470||lampOn('ruins',0)&&me.y<240"): break
            await g.wait_for_timeout(60)
        ok('seen and walked out',ch); await g.wait_for_timeout(700); await ev("guards.forEach(q=>q.see=-99);me.x=262;me.y=150"); await g.wait_for_timeout(200); ok('knock',await act('Knock')); await g.wait_for_timeout(3100); await shot('boss'); await g.locator('#end button').click()
        await g.locator('#mapb').click(); await g.wait_for_timeout(300); await shot('map'); await g.locator('[data-x]').click()
        # the merchant, rain, tap to walk, a short phone
        await ev("S.wknd=true;S.rain=true;S.when='now';S.gold=6;enter('woods',300,260,true)"); await g.wait_for_timeout(1500); await path((300,214)); ok('trade',await act('Trade')); await g.wait_for_timeout(300); await shot('shop'); await g.locator('[data-b="oil"]').click(); ok('bigger light',await ev("S.oil")==1); await g.locator('[data-x]').click()
        x0=await ev("me.x"); await g.mouse.click(80,640); await g.wait_for_timeout(1500); ok('tap to walk',await ev("me.x")<x0-20); await shot('rain')
        await ev("for(const l in LANDS)LANDS[l].lamps.forEach((_,i)=>S.lamps[l+i]=1);S.rain=false;S.when='day';enter('quarry',300,330,true)"); await g.wait_for_timeout(2500); await shot('allday'); await ev("S.when='night';enter('ruins',250,240,true);guards.forEach(q=>q.see=-99)"); await g.wait_for_timeout(2500); await shot('allnight')
        await g.set_viewport_size({'width':375,'height':667}); await ev("S.when='dusk';enter('river',200,262,true)"); await g.wait_for_timeout(2000); await shot('short'); await g.set_viewport_size({'width':390,'height':844})
        r=await ev("JSON.parse(localStorage['open-road']).land"); await g.reload(); await g.wait_for_timeout(1500); ok('comes back where you left',await ev("S.land")==r)
        fps=await ev("new Promise(r=>{let n=0,t=performance.now();const f=()=>{n++;performance.now()-t<2000?requestAnimationFrame(f):r(n/2)};f()})"); print('fps',fps,'errors',g.errs)
        await b.close()
    k=6; W=Image.new('RGB',(k*390,((len(fs)+k-1)//k)*844))
    for i,f in enumerate(fs): W.paste(Image.open(f'{D}b_{f}.png').resize((390,844)),(i%k*390,i//k*844))
    W.save(D+'B.png'); print(fs)
asyncio.run(main())
