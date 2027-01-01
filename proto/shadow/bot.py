"""plays the page with real fingers: drags to walk, lets go to flare, flicks to rush, drags cards onto cards and onto the road. python3 bot.py [width height]"""
import asyncio,sys,math,random; sys.path.insert(0,'/home/claude/open'); from runs import boot; from playwright.async_api import async_playwright
W,H=(int(sys.argv[1]),int(sys.argv[2])) if len(sys.argv)>2 else (390,844)
ST="""()=>{const M=S.me,o={};const h=S.cd<=0?SH.inShade(S):{size:0};const op=S.men.filter(m=>!SH.sees(S,m,M.x,M.y)&&SH.los(S,M.x,M.y,m.x,m.y)&&Math.hypot(m.x-M.x,m.y-M.y)<112).sort((a,b)=>Math.hypot(a.x-M.x,a.y-M.y)-Math.hypot(b.x-M.x,b.y-M.y))[0];const wi=S.men.find(m=>(m.wind>0&&m.wind<.34||m.lun>0)&&Math.hypot(m.x-M.x,m.y-M.y)<72);const L=S.men.map(m=>[Math.hypot(m.x-M.x,m.y-M.y),m.x,m.y,m.st>0]).sort((a,b)=>a[0]-b[0]);
 let w=null;if(S.men.length){const s=window.__s=window.__s||S;S.f=S.f||0;if(!window.__think)window.__think=1;}
 const flee=()=>{let x=0,y=0;for(const [d,a,b] of L.slice(0,5))if(d<110){x+=(M.x-a)/(d*d+60);y+=(M.y-b)/(d*d+60)}const a=Math.atan2(y,x);for(const k of [0,.6,-.6,1.2,-1.2,1.9,-1.9])if(SH.can(S,M.x+Math.cos(a+k)*16,M.y+Math.sin(a+k)*14))return a+k;return a};
 let b=null,bs=1e9;for(const m of S.men)for(const q of [...S.obs,...S.men]){if(q===m||q.k==='lamp')continue;const e=Math.hypot(q.x-m.x,q.y-m.y);if(e>75)continue;const a=Math.atan2(q.y-m.y,q.x-m.x),r=q.hp?30:22+q.r*.6,x=q.x+Math.cos(a)*r,y=q.y+Math.sin(a)*r;if(!SH.can(S,x,y))continue;const c=Math.hypot(x-M.x,y-M.y)+e*.5;if(c<bs){bs=c;b=[x,y]}}
 const T=S.open?S.L.out:b||(L[0]?[L[0][1],L[0][2]]:[M.x,M.y]);
 let pr=null,one=null;S.hand.forEach((c,i)=>S.hand.forEach((q,j)=>{if(i!==j&&SH.fit(c,q)&&!pr)pr=[i,j]}));const two=S.hand.findIndex(c=>c.w);
 return{x:M.x,y:M.y,hp:M.hp,n:h.size+L.filter(q=>q[0]<43).length,op:op?Math.atan2(op.y-M.y,op.x-M.x):null,wi:wi?Math.atan2(M.y-wi.y,M.x-wi.x)+(Math.random()<.5?1.2:-1.2):null,L:L.slice(0,4),c:L.filter(q=>q[0]<110).length,men:L.length,T,fl:flee(),cd:S.cd,pau:paused,ln,t:S.t,best:S.best,open:S.open,pr,two,hn:S.hand.length,cards:S.hand.map(c=>{const r=els.get(c)?.getBoundingClientRect();return r?[r.x+35,r.y+60]:[0,0]}),nx:L[0]?[(L[0][1]-cam.x)*Z,(L[0][2]-cam.y)*Z]:null,tut,say:document.querySelector('#say').classList.contains('on')?document.querySelector('#say').textContent:''}}"""
async def main():
    async with async_playwright() as p:
        b,g=await boot(p,W,H); m=g.mouse; down=False; D='/home/claude/open/look/'; joins=casts=flares=flicks=0; ends=[]; last=None; lost=0; esc=0; ea=0; said=[]; shots=0; best=0
        async def up():
            nonlocal down
            if down: await m.up(); down=False
        async def carry(a,c):
            await m.move(*a); await m.down(); await m.move((a[0]+c[0])/2,(a[1]+c[1])/2,steps=2); await m.move(c[0],c[1],steps=3); await g.wait_for_timeout(40); await m.up(); await g.wait_for_timeout(60)
        for i in range(6000):
            s=await g.evaluate(ST); best=max(best,s['best'])
            if i%300==299: print(i,'land',s['ln'],'t',round(s['t']),'at',round(s['x']),round(s['y']),'hp',s['hp'],'men',s['men'],'near',[(round(q[0]),round(q[1]),round(q[2]),q[3]) for q in s['L'][:2]],'T',[round(q) for q in s['T']],'hand',s['hn'],'open',s['open'],flush=True)
            if s['say'] and (not said or said[-1]!=s['say']): said.append(s['say'])
            if s['pau']:
                await up(); await g.wait_for_timeout(250); t=(await g.locator('#sheet').inner_text()).split('\n')[0]; ends.append((s['ln'],round(s['t']),t)); print(ends[-1],flush=True)
                if 'door' in t or len(ends)>14: await g.screenshot(path=D+'hend.png'); break
                await g.locator('#sheet .b.g').click(); continue
            near=s['L'][0][0] if s['L'] else 999
            if s['two']>=0 and s['nx'] and near<105: await up(); await carry(s['cards'][s['two']],[max(20,min(W-20,s['nx'][0])),max(90,min(H-190,s['nx'][1]))]); casts+=1; continue
            if s['pr'] and near<130: await up(); await carry(s['cards'][s['pr'][0]],s['cards'][s['pr'][1]]); joins+=1; continue
            if s['nx'] and s['hn'] and (s['hn']>=4 or s['hp']==1) and near<120: await up(); await carry(s['cards'][0],[max(20,min(W-20,s['nx'][0])),max(90,min(H-190,s['nx'][1]))]); casts+=1; continue
            f=s['wi'] if s['wi'] is not None and s['op'] is None else s['op']
            if f is not None and s['men']:
                if down: await up(); await g.wait_for_timeout(15)
                x,y=W/2,H*.6; await m.move(x,y); await m.down(); await m.move(x+math.cos(f)*25,y+math.sin(f)*25); await m.move(x+math.cos(f)*55,y+math.sin(f)*55); await m.up(); flicks+=1
                if shots<5: await g.wait_for_timeout(70); await g.screenshot(path=D+f'hp{shots}.png'); shots+=1
                else: await g.wait_for_timeout(90)
                continue
            if s['cd']<=0 and s['men'] and (s['n']>=2 or (s['n'] and (s['c']<3 or near<42))):
                if not down: await m.move(W/2,H*.6); await m.down(); down=True; await g.wait_for_timeout(240)
                await up(); flares+=1; await g.wait_for_timeout(60); continue
            a=(math.atan2(s['L'][0][2]-s['y'],s['L'][0][1]-s['x']) if near>32 else s['fl']) if s['men'] and s['men']<3 and s['cd']<=0 else s['fl'] if near<30 or (s['cd']>0 and near<58) else math.atan2(s['T'][1]-s['y'],s['T'][0]-s['x'])
            if last and math.hypot(last[0]-s['x'],last[1]-s['y'])<.6 and down: lost+=1
            else: lost=max(0,lost-1)
            last=(s['x'],s['y'])
            if lost>5: esc=14; ea=a+random.choice([1.7,-1.7]); lost=0
            if esc: esc-=1; a=ea
            if not down: await m.move(W/2,H*.6); await m.down(); down=True
            await m.move(W/2+math.cos(a)*44,H*.6+math.sin(a)*44); await g.wait_for_timeout(30)
        fps=await g.evaluate("()=>new Promise(r=>{let n=0,t=performance.now();const f=()=>{n++;performance.now()-t<2000?requestAnimationFrame(f):r(n/2)};requestAnimationFrame(f)})"); print('ended',ends[-1:] ,'steps',i,'land',s['ln'],'flares',flares,'flicks',flicks,'joins',joins,'throws',casts,'best',best,'fps',fps,'errors',g.errs); print(said[:14]); await b.close()
asyncio.run(main())
