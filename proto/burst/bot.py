"""plays the page with real fingers (drags, taps on the ground, taps on cards): python3 bot.py [width height]"""
import asyncio,sys,math; sys.path.insert(0,'/home/claude/open'); from runb import boot; from playwright.async_api import async_playwright
W,H=(int(sys.argv[1]),int(sys.argv[2])) if len(sys.argv)>2 else (390,844)
ST="""()=>{const M=S.me;return{x:M.x,y:M.y,hp:M.hp,done:S.done,open:S.open,out:S.L.out,glow:S.glow,n:S.hand.length,k:S.hand.map(c=>c.k),pau:paused,ln,lap,t:S.t,fl:S.fl,best:S.best,men:S.men.map(m=>[Math.hypot(m.x-M.x,m.y-M.y),Math.atan2(m.y-M.y,m.x-M.x),m.m]).sort((a,b)=>a[0]-b[0]),cards:S.hand.map(c=>{const r=els.get(c).getBoundingClientRect();return[r.x+20,r.y+60]})}}"""
async def main():
    async with async_playwright() as p:
        b,g=await boot(p,W,H); m=g.mouse; down=False; D='/home/claude/open/look/'; O=dict(mind=0,people=1,body=2,money=3,rest=4,work=5); shots=0; log=[]; wait=0
        async def walk(a):
            nonlocal down
            if not down: await m.move(W/2,H*.62); await m.down(); down=True
            await m.move(W/2+math.cos(a)*42,H*.62+math.sin(a)*42)
        async def up():
            nonlocal down
            if down: await m.up(); down=False
        last=None; lost=0; esc=0; ea=0
        for i in range(5200):
            s=await g.evaluate(ST)
            if s['pau']:
                await up(); await g.wait_for_timeout(300); txt=await g.locator('#sheet').inner_text(); log.append((s['ln'],round(s['t']),txt.split('\n')[0],s['best'])); print(log[-1]); await g.screenshot(path=D+f'bs{len(log)}.png')
                if 'door' in txt or len(log)>7: break
                await g.locator('#sheet .b.g').click(); continue
            if i%150==0: print(i,'land',s['ln'],'t',round(s['t']),'at',round(s['x']),round(s['y']),'hp',s['hp'],'men',len(s['men']),'near',s['men'] and round(s['men'][0][0]),'hand',s['n'],'open',s['open'],'best',s['best'])
            if s['open']: a=math.atan2(s['out'][1]-s['y'],s['out'][0]-s['x']); 
            elif s['men']:
                d,a,md=s['men'][0]; c=sum(1 for q in s['men'] if q[0]<82)
                if s['glow']>0 or (s['n']>=4 and d<62 and (c>=min(3,len(s['men'])) or d<36 or wait>25)):
                    if s['cards'] and d<110:
                        await up(); j=min(range(s['n']),key=lambda q:O[s['k'][q]]); x,y=s['cards'][j]; await m.click(x,y); await g.wait_for_timeout(90); wait=0
                        if shots<6: await g.screenshot(path=D+f'bp{shots}.png'); shots+=1
                        continue
                    a+=math.pi
                elif s['n']<4: a+=math.pi; 
                elif d<120 and s['fl']<=0 and wait==0: await up(); await m.click(W/2,H*.35); wait=1; continue
                elif wait: wait+=1; a+=math.pi if d<70 else 0; wait=0 if wait>60 else wait; 
                if wait and 70<=d<110: await up(); await g.wait_for_timeout(50); continue
            if last and math.hypot(last[0]-s['x'],last[1]-s['y'])<.6 and down: lost+=1
            else: lost=max(0,lost-1)
            last=(s['x'],s['y'])
            if lost>4: esc=14; ea=a+(1.7 if i%2 else -1.7); lost=0
            if esc: esc-=1; a=ea
            await walk(a); await g.wait_for_timeout(45)
        fps=await g.evaluate("()=>new Promise(r=>{let n=0,t=performance.now();const f=()=>{n++;performance.now()-t<2000?requestAnimationFrame(f):r(n/2)};requestAnimationFrame(f)})"); print('fps',fps,'errors',g.errs,'steps',i); await b.close()
asyncio.run(main())
