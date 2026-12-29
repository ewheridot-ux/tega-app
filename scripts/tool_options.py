import asyncio,sys,io; sys.path.insert(0,'/home/claude'); from cap import boot
from playwright.async_api import async_playwright
from PIL import Image,ImageDraw,ImageFont
CSS="""#pl{position:absolute;left:0;right:0;top:124px;min-height:900px;z-index:50;padding:20px 20px 120px;font-family:'Jersey 15',monospace;color:#fff;font-size:24px;line-height:1.1}
#pl.m{background:#12261c;--d:#a9cbb8;--a:#5fe09a;--t:#0a1710}#pl.b{background:#211a20;--d:#c9b8bd;--a:#ff8a5c;--t:#120d11}
#pl *{font-weight:400;box-sizing:border-box}#pl .q{color:var(--d);font-size:24px}#pl .n{display:block;font-size:104px;line-height:.86;margin:6px 0 14px}
#pl .bar{height:18px;background:var(--t);margin-bottom:12px}#pl .bar i{display:block;height:100%;background:var(--a)}
#pl h3{margin:30px 0 4px;font-size:28px;color:#ffd36b;display:flex;justify-content:space-between;letter-spacing:0}#pl h3 span{color:#fff}
#pl .r{display:grid;grid-template-columns:1fr auto;align-items:center;min-height:50px;border-bottom:2px solid var(--t)}#pl .r em{font-style:normal;color:var(--d);font-size:20px;margin-left:8px}#pl .r b{font-size:28px}#pl .r u{text-decoration:none;color:#7dffa8;font-size:22px;margin-left:10px}
#pl .go{display:flex;justify-content:space-between;align-items:center;min-height:50px;color:var(--d);font-size:22px}"""
row=lambda n,s,v,u='':f'<div class="r"><span>{n}<em>{s}</em></span><span><b>{v}</b>{f"<u>{u}</u>" if u else ""}</span></div>'
M='<span class="q">Left to spend</span><b class="n">$340</b><div class="bar"><i style="width:43%"></i></div><span>$31 a day <span class="q">until Jan 8</span></span><h3>Where it went <span>$460</span></h3>'+row('Food out','','$212')+row('Shopping','','$140')+row('Rides','','$64')+row('Going out','','$44')+'<div class="go"><span>All transactions</span><span>&gt;</span></div><h3>Every month <span>$217</span></h3>'+row('Apple','Jan 17','$112')+row('Equinox','Jan 18','$75')+row('Spotify','Jan 23','$30')
B='<span class="q">Strength score</span><div style="display:flex;align-items:flex-end;justify-content:space-between"><b class="n" style="margin-bottom:8px">90</b><svg width="168" height="84" viewBox="0 0 84 42" shape-rendering="crispEdges" style="margin-bottom:12px"><path fill="none" stroke="#ff8a5c" stroke-width="3" d="M1 38h12v-5h12v3h12v-10h12v-6h12v-4h12v-9h10"/></svg></div><span><span style="color:#7dffa8">Up 6</span> <span class="q">in the last 30 days</span></span><h3>Best lifts</h3>'+row('Deadlift','','245 lb','+10')+row('Squat','','205 lb','+15')+row('Bench press','','155 lb','+5')+row('Overhead press','','95 lb')+'<h3>Train next</h3>'+row('Back','no sets this week','')+row('Legs','no sets this week','')+'<h3>This month</h3>'+row('Workouts','','15')+row('Time','','12.5 hours')
async def main():
    async with async_playwright() as p:
        b,g=await boot(p,dsf=2); I=[]
        for v,i,h,c in(('money',1,M,'m'),('gym',2,B,'b')):
            await g.evaluate("([v,i])=>{document.querySelectorAll('.modal,#g-sheet,#lvs,#pl').forEach(e=>e.remove());go(v);const d=document.createElement('div');d.innerHTML=plDoors(v);document.body.append(d);d.querySelectorAll('button')[i].click();d.remove()}",[v,i]); await g.wait_for_timeout(3000); await g.evaluate("scrollTo(0,0)")
            I.append(Image.open(io.BytesIO(await g.screenshot())).convert('RGB'))
            await g.evaluate("([h,c,s])=>{const S=document.createElement('style');S.textContent=s;document.head.append(S);const d=document.createElement('div');d.id='pl';d.className=c;d.innerHTML=h;document.body.append(d)}",[h,c,CSS]); await g.wait_for_timeout(300)
            I.append(Image.open(io.BytesIO(await g.screenshot())).convert('RGB'))
        f=ImageFont.truetype('/home/claude/tega-app/web/fonts/Jersey15.ttf',72); s=Image.new('RGB',(2*820+40,2*1798+30),'#000'); d=ImageDraw.Draw(s)
        for k,m in enumerate(I):
            x,y=40+k%2*820,k//2*1798; d.text((x,y+14),['NOW','NEW'][k%2],font=f,fill=['#8a7f94','#ffd36b'][k%2]); s.paste(m,(x,y+100))
        s.save('/home/claude/spending and records.png'); s.resize((s.width//2,s.height//2)).save('/tmp/w/pl.png'); print(g.errs); await b.close()
asyncio.run(main())
