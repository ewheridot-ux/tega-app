import asyncio,sys,io; sys.path.insert(0,'/home/claude'); from cap import boot; from playwright.async_api import async_playwright; from PIL import Image
K=dict(body='action',mind='mind',people='social',money='money',work='make',rest='rest')
C=[['body','GYM','Push day','gym',4],['mind','READ','20 pages','read',2],['people','CALL','Called home','call',2],['money','NO SPEND','Day 6','budget',2],['work','PAINT','Two hours','paint',2],['rest','SLEPT','8 hours','sleep',2],['body','RUN','5K','run',4],['work','PRACTICE','30 min','music',2]]
async def main():
    async with async_playwright() as p:
        b,g=await boot(p,dsf=3); await g.evaluate("""([C,K])=>{document.body.innerHTML='<div id=z style="position:fixed;inset:0;display:flex;flex-wrap:wrap;gap:16px;padding:16px">'+C.map(c=>`<div class=q style="width:72px;height:111px;position:relative">${pcHtml({art:c[3],p:c[4],t:K[c[0]],w:{k:c[1],x:c[2],n:0,t:0},l:c[1]})}</div>`).join('')+'</div>';for(const e of [document.documentElement,document.body])e.style.setProperty('background','transparent','important')}""",[C,K]); await g.wait_for_timeout(1500)
        for i in range(8): Image.open(io.BytesIO(await g.locator('.q').nth(i).screenshot(omit_background=True))).quantize(255,method=Image.Quantize.FASTOCTREE,dither=0).save(f'art/c{i}.png',optimize=True)
        await b.close()
asyncio.run(main())
