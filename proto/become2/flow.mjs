import pw from '/home/claude/tega-app/node_modules/playwright/index.js';
const b=await pw.chromium.launch(),cx=await b.newContext({viewport:{width:390,height:680},hasTouch:true,isMobile:true,deviceScaleFactor:2}),p=await cx.newPage();p.on('pageerror',e=>console.log('ERR',String(e)));
await p.goto('file://'+process.cwd()+'/index.html');await p.waitForTimeout(700);await p.locator('#dn').tap();await p.waitForTimeout(800);
await p.locator('#ps').tap();await p.waitForTimeout(300);await p.screenshot({path:'/tmp/f_menu.png'});await p.locator('#sn').tap();await p.locator('#bk').tap();
/* tap to pick, tap to place */
const id=await p.evaluate(()=>__g().S.hand[0].id);await p.locator(`[data-c="${id}"]`).tap({position:{x:20,y:90}});await p.waitForTimeout(150);await p.locator('.stage').tap({position:{x:200,y:200}});await p.waitForTimeout(700);console.log('tap throw',await p.evaluate(id=>!__g().S.hand.some(c=>c.id===id),id));
const i2=await p.evaluate(()=>__g().S.hand[0].id);await p.locator(`[data-c="${i2}"]`).tap({position:{x:20,y:90}});await p.locator('[data-s="0"]').tap();await p.waitForTimeout(300);console.log('tap keep',await p.evaluate(()=>!!__g().S.spots[0]));
/* swap two spots with a drag */
const c=await cx.newCDPSession(p),T=(t,x,y)=>c.send('Input.dispatchTouchEvent',{type:t,touchPoints:t==='touchEnd'?[]:[{x,y}]}),bx=async s=>{const r=await p.locator(s).boundingBox();return[r.x+r.width/2,r.y+r.height/2]};
const a=await bx('[data-s="0"]'),z=await bx('[data-s="2"]'),was=await p.evaluate(()=>__g().S.spots[0].id);await T('touchStart',...a);await T('touchMove',a[0]+20,a[1]);await T('touchMove',...z);await T('touchEnd');await p.waitForTimeout(200);console.log('move',await p.evaluate(w=>__g().S.spots[2]?.id===w,was));
for(let i=0;i<30&&!(await p.locator('#ag').count());i++){await p.waitForTimeout(200);if(await p.locator('#end:not([disabled])').count())await p.locator('#end').tap();await p.waitForTimeout(1300);if(await p.locator('[data-g]').count()){await p.locator('[data-g]').first().tap();await p.waitForTimeout(700)}}
await p.waitForTimeout(500);await p.screenshot({path:'/tmp/f_fall.png'});console.log('fell',JSON.stringify(await p.evaluate(()=>{const s=__g().S;return[s.v,s.t,s.hp,s.turns,s.foe.hp,__g().busy]})),await p.locator('#ag').count());
if(await p.locator('#lk').count()){await p.locator('#lk').tap();await p.waitForTimeout(500);await p.locator('[data-t=k]').tap();await p.waitForTimeout(500);await p.screenshot({path:'/tmp/f_cls.png'});await p.locator('#dn').tap();await p.waitForTimeout(700);console.log('new run',await p.evaluate(()=>__g().S.v))}
await b.close();
