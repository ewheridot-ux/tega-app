import asyncio,sys,base64; sys.path.insert(0,'/home/claude'); from cap import boot; from playwright.async_api import async_playwright
async def main():
    async with async_playwright() as p:
        b,g=await boot(p,dsf=4)
        r=await g.evaluate("""()=>{const o={};for(const k in PXW)if(/^(arena_|cart_(gym|read|run|budget|call|cook|sleep|music|paint))/.test(k)&&PXW[k].src)o[k]=PXW[k].src;for(const k in (window.PXK||{}))if(/^area_/.test(k))o[k]=PXK[k].src||PXK[k];return o}""")
        for k,v in r.items():
            if isinstance(v,str) and v.startswith('data:'): open(f"a/{k}.{v.split('/')[1].split(';')[0]}",'wb').write(base64.b64decode(v.split(',',1)[1]))
        C=[['gym',18,'action','GYM','Push day'],['read',9,'mind','READ','20 pages'],['budget',12,'money','NO SPEND','Day 6'],['call',10,'social','CALL','Called home'],['cook',8,'rest','COOKED','Meal prep']]
        await g.evaluate("""C=>{document.body.innerHTML='<div id=z style="position:fixed;inset:0;background:transparent;display:flex;flex-wrap:wrap;gap:20px;padding:20px">'+C.map(c=>`<div class=q style="width:108px;height:167px;position:relative">${pcHtml({art:c[0],p:c[1],t:c[2],w:{k:c[3],x:c[4],n:0,t:0},l:c[3]})}</div>`).join('')+'</div>';for(const e of [document.documentElement,document.body])e.style.setProperty('background','transparent','important')}""",C)
        await g.wait_for_timeout(1500); q=g.locator('.q')
        for i in range(5): await q.nth(i).screenshot(path=f'a/card{i}.png',omit_background=True)
        print(await g.evaluate("document.querySelector('.q').innerHTML.replace(/base64,[^\"]*/g,'').slice(0,600)"),g.errs); await b.close()
asyncio.run(main())
