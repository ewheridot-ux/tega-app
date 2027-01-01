"""plays the page with ONE finger: drags to walk, lets go to flare, swipes to rush (also without lifting), taps cards. python3 bot.py [width height]"""
import asyncio,sys,math,random; sys.path.insert(0,'/home/claude/open'); from runs import boot; from playwright.async_api import async_playwright
W,H=(int(sys.argv[1]),int(sys.argv[2])) if len(sys.argv)>2 else (390,844)
ST="""()=>{const M=S.me,hy=Math.hypot;const n=S.cd<=0?SH.inShade(S).size:0;const L=S.men.map(m=>[hy(m.x-M.x,m.y-M.y),m.x,m.y]).sort((a,b)=>a[0]-b[0]);
 const op=S.men.filter(m=>!SH.sees(S,m,M.x,M.y)&&SH.los(S,M.x,M.y,m.x,m.y)&&hy(m.x-M.x,m.y-M.y)<115).sort((a,b)=>hy(a.x-M.x,a.y-M.y)-hy(b.x-M.x,b.y-M.y))[0];const wi=S.men.find(m=>(m.wind>0&&m.wind<.3||m.lun>0)&&hy(m.x-M.x,m.y-M.y)<72);
 const go=(tx,ty)=>{const o={x:M.x,y:M.y};let b=null,bd=1e9;const s=Object.assign(Object.create(S),{me:{x:tx,y:ty},nk:null});const r=SH.round(s,{x:M.x,y:M.y});return r?Math.atan2(r[1],r[0]):Math.atan2(ty-M.y,tx-M.x)};
 const T=S.open?S.L.out:L[0]?[L[0][1],L[0][2]]:[M.x,M.y];let fx=0,fy=0;for(const [d,a,b] of L.slice(0,5))if(d<110){fx+=(M.x-a)/(d*d+60);fy+=(M.y-b)/(d*d+60)}let fl=Math.atan2(fy,fx);for(const k of [0,.6,-.6,1.2,-1.2,1.9,-1.9])if(SH.can(S,M.x+Math.cos(fl+k)*16,M.y+Math.sin(fl+k)*14)){fl+=k;break}
 const c=L.filter(q=>q[0]<110).length;let card=null;const H=S.hand,box=i=>{const r=els.get(H[i])?.getBoundingClientRect();return r?[r.x+40,r.y+60]:null};if(S.lk){const i=H.findIndex(q=>SH.fit(S.lk.c,q));if(i>=0)card=box(i)}else if(H.length&&(c>=2||M.hp===1)&&!(S.hid>0)&&!(S.stop>0)&&!S.leap){let i=H.findIndex(a=>H.some(b=>SH.fit(a,b)));if(i<0&&H.length>=3)i=0;if(i>=0)card=box(i)}
 return{x:M.x,y:M.y,hp:M.hp,n:n+L.filter(q=>q[0]<43).length,near:L[0]?L[0][0]:999,c,men:L.length,go:go(T[0],T[1]),fl,op:op?Math.atan2(op.y-M.y,op.x-M.x):null,wi:wi?Math.atan2(M.y-wi.y,M.x-wi.x)+(Math.random()<.5?1.2:-1.2):null,cd:S.cd,pau:paused,ln,t:S.t,best:S.best,card,busy:!!(S.dash||S.leap),say:document.querySelector('#say').classList.contains('on')?document.querySelector('#say').textContent:''}}"""
async def main():
    async with async_playwright() as p:
        b,g=await boot(p,W,H); m=g.mouse; down=False; D='/home/claude/open/look/'; N=dict(taps=0,flares=0,swipes=0,slides=0); ends=[]; said=[]; best=0; cx,cy=W/2,H*.6; shots=0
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
            if s['card']: await lift(); await m.click(*s['card']); N['taps']+=1; await g.wait_for_timeout(120); continue
            f=s['op'] if s['op'] is not None else s['wi']
            if f is not None and s['men'] and not s['busy']:
                if down: x,y=cx,cy; await m.move(x+math.cos(f)*18,y+math.sin(f)*18); await m.move(x+math.cos(f)*40,y+math.sin(f)*40); cx,cy=x+math.cos(f)*40,y+math.sin(f)*40; N['slides']+=1; await g.wait_for_timeout(150); 
                else: cx,cy=W/2,H*.55; await m.move(cx,cy); await m.down(); down=True; await m.move(cx+math.cos(f)*20,cy+math.sin(f)*20); await m.move(cx+math.cos(f)*44,cy+math.sin(f)*44); cx,cy=cx+math.cos(f)*44,cy+math.sin(f)*44; N['swipes']+=1; await g.wait_for_timeout(130)
                if not(50<cx<W-50 and H*.3<cy<H*.75): await lift()
                if shots<6: await g.screenshot(path=D+f'hp{shots}.png'); shots+=1
                continue
            if s['cd']<=0 and s['men'] and (s['n']>=2 or (s['n'] and (s['c']<3 or s['near']<42))):
                if not down: await m.move(W/2,H*.55); await m.down(); down=True
                await g.wait_for_timeout(430 if s['near']>60 else 260); await lift(); N['flares']+=1; await g.wait_for_timeout(50); continue
            a=s['fl'] if s['near']<32 or (s['cd']>.2 and s['near']<60) else s['go']
            if not down: cx,cy=W/2,H*.55; await m.move(cx,cy); await m.down(); down=True
            await m.move(cx+math.cos(a)*22,cy+math.sin(a)*22); await g.wait_for_timeout(45); await m.move(cx+math.cos(a)*44,cy+math.sin(a)*44); await g.wait_for_timeout(45)
        fps=await g.evaluate("()=>new Promise(r=>{let n=0,t=performance.now(),w=0,l=t;const f=()=>{const q=performance.now();w=Math.max(w,q-l);l=q;n++;q-t<2000?requestAnimationFrame(f):r([n/2,Math.round(w)])};requestAnimationFrame(f)})"); print('ended',ends[-1:],'steps',i,N,'best',best,'fps, longest frame',fps,'errors',g.errs); print(said[:16]); await b.close()
asyncio.run(main())
