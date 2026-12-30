import asyncio,sys
from pathlib import Path
from playwright.async_api import async_playwright
R=Path('/home/claude/tega-app/proto/open')
async def boot(p,w=390,h=844,dsf=2):
    b=await p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--no-sandbox','--autoplay-policy=no-user-gesture-required']); c=await b.new_context(viewport={'width':w,'height':h},device_scale_factor=dsf,has_touch=True)
    async def h_(r):
        u=r.request.url
        if 'tega.test/' not in u: return await r.abort()
        f=R/(u.split('tega.test/')[1].split('?')[0] or 'index.html')
        await r.fulfill(body=f.read_bytes(),content_type={'html':'text/html; charset=utf-8','js':'application/javascript','png':'image/png','ttf':'font/ttf'}[f.suffix[1:]]) if f.exists() else await r.fulfill(status=404,body='')
    await c.route('**/*',h_); g=await c.new_page(); g.errs=[]; g.on('pageerror',lambda e:g.errs.append(str(e)[:300])); g.on('console',lambda m:m.type=='error' and g.errs.append(m.text[:200])); await g.goto('https://tega.test/index.html'); await g.wait_for_timeout(1500); return b,g
