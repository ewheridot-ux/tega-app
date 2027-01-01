"""plays the page with ONE finger: drags to walk, lets go to flare, swipes to rush (also without lifting), taps cards. python3 bot.py [width height]"""
import asyncio,sys,math,random; sys.path.insert(0,'/home/claude/open'); from runs import boot; from playwright.async_api import async_playwright
W,H=(int(sys.argv[1]),int(sys.argv[2])) if len(sys.argv)>2 else (390,844)
ST="""()=>{const M=S.me,hy=Math.hypot;const L=S.men.map(m=>[hy(m.x-M.x,m.y-M.y),m.x,m.y,m]).sort((a,b)=>a[0]-b[0]);const ok=m=>SH.los(S,M.x,M.y,m.x,m.y)&&hy(m.x-M.x,m.y-M.y)<120;
 const op=L.map(q=>q[3]).filter(ok).sort((a,b)=>(SH.sees(S,a,M.x,M.y)-SH.sees(S,b,M.x,M.y))*200+hy(a.x-M.x,a.y-M.y)-hy(b.x-M.x,b.y-M.y))[0];
 const go=(tx,ty)=>{const s=Object.assign(Object.create(S),{me:{x:tx,y:ty},nk:null});const r=SH.round(s,{x:M.x,y:M.y});return r?Math.atan2(r[1],r[0]):Math.atan2(ty-M.y,tx-M.x)};
 const T=S.open?S.L.out:L[0]?[L[0][1],L[0][2]]:[M.x,M.y];const c=L.filter(q=>q[0]<110).length,H=S.hand,P=SH.pairs(S);let card=null,i=H.findIndex(q=>P.has(q));if(i<0&&(H.length>=3||M.hp===1))i=0;if(i>=0&&c>=2&&!(S.hid>0)&&!(S.stop>0)&&!S.leap){const r=els.get(H[i])?.getBoundingClientRect();if(r)card=[r.x+30,r.y+70]}
 return{x:M.x,y:M.y,hp:M.hp,near:L[0]?L[0][0]:999,men:L.length,go:go(T[0],T[1]),op:op?Math.atan2(op.y-M.y,op.x-M.x):null,pau:paused,ln,t:S.t,best:S.best,card,busy:!!(S.dash||S.leap),slow,say:document.querySelector('#say').classList.contains('on')?document.querySelector('#say').textContent:''}}"""
async def main():
    lag=float(sys.argv[3]) if len(sys.argv)>3 else .12
    async with async_playwright() as p:
        b,g=await boot(p,W,H); m=g.mouse; down=False; D='/home/claude/open/look/'; N=dict(taps=0,slides=0); low=1; walked=at=None; ends=[]; said=[]; best=0; cx,cy=W/2,H*.6; shots=0
        async def lift():
            nonlocal down
            if down: await m.up(); down=False
        for i in range(5000):
            s=await g.evaluate(ST); best=max(best,s['best'])
            if i%150==149: print(i,'land',s['ln'],'t',round(s['t']),'men',s['men'],'near',round(s['near']),'at',round(s['x']),round(s['y']),flush=True)
            if s['say'] and (not said or said[-1]!=s['say']): said.append(s['say'])
            if s['pau']:
                await lift(); await g.wait_for_timeout(250); t=(await g.locator('#sheet').inner_text()).split('\n')[0]; ends.append((s['ln'],round(s['t']),t)); print(ends[-1],flush=True)
                if 'door' in t or len(ends)>10: break
                await g.locator('#sheet .b.g').click(); continue
            if s['card']:
                await lift(); await g.wait_for_timeout(260); low=min(low,await g.evaluate("slow")); await g.screenshot(path=D+f'hc{min(4,N["taps"])}.png'); c=(await g.evaluate(ST))['card']
                if c: await m.click(*c); N['taps']+=1
                await g.wait_for_timeout(150); continue
            f=s['op']
            if f is not None and s['men']:
                await g.wait_for_timeout(int(lag*1000))
                if not down: cx,cy=W/2,H*.55; await m.move(cx,cy); await m.down(); down=True
                await m.move(cx+math.cos(f)*18,cy+math.sin(f)*18); cx+=math.cos(f)*42; cy+=math.sin(f)*42; await m.move(cx,cy); N['slides']+=1; at=None; await g.wait_for_timeout(110)
                if not(50<cx<W-50 and H*.3<cy<H*.75): await lift()
                if shots<6 and N['slides']%2==0: await g.screenshot(path=D+f'hp{shots}.png'); shots+=1
                continue
            a=s['go']
            if walked!=round(a,1): await lift(); walked=round(a,1)
            if not down: cx,cy=W/2,H*.55; await m.move(cx,cy); await m.down(); down=True
            for k in (12,24,36,44) if not at==a else (44,43): await m.move(cx+math.cos(a)*k,cy+math.sin(a)*k); await g.wait_for_timeout(35)
            at=a
        fps=await g.evaluate("()=>new Promise(r=>{let n=0,t=performance.now(),w=0,l=t;const f=()=>{const q=performance.now();w=Math.max(w,q-l);l=q;n++;q-t<2000?requestAnimationFrame(f):r([n/2,Math.round(w)])};requestAnimationFrame(f)})"); print('ended',ends[-1:],'steps',i,N,'best',best,'slowest',round(low,2),'fps, longest frame',fps,'errors',g.errs); print(said[:16]); await b.close()
asyncio.run(main())
