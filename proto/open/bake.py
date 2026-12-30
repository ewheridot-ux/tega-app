import asyncio,sys,json,base64,io; sys.path.insert(0,'/home/claude'); from cap import boot
from playwright.async_api import async_playwright
from PIL import Image
async def main():
    async with async_playwright() as p:
        b,g=await boot(p,dsf=1); M=json.load(open('/home/claude/open/moves.json'))
        r=await g.evaluate("""async M=>{Object.assign(K6N.F,M);const o={};for(const k in M){const s=await K6L.figure({b:'m',s:1,h:'curls',c:0,e:1,k,d:{}},'sig');o[k]=[s.im.toDataURL(),s.n,s.w,s.h]};return o}""",M)
        for k,(u,n,w,h) in r.items(): Image.open(io.BytesIO(base64.b64decode(u.split(',')[1]))).save(f'/home/claude/open/art/me_{k[6:]}.png'); print(k,n,w,h)
        V=await g.evaluate("()=>Object.keys(PXW).filter(k=>/idle/.test(k))"); print(V); print(g.errs)
        for k in ['warden_idle','iron_idle','drake_idle']:
            q=await g.evaluate("k=>PXW[k]&&PXW[k].src",k)
            if q: im=Image.open(io.BytesIO(base64.b64decode(q.split(',')[1]))); im.save(f'/home/claude/open/art/{k}.png'); print(k,im.size)
        await b.close()
asyncio.run(main())
