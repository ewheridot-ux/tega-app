import pw from '/home/claude/tega-app/node_modules/playwright/index.js';
const b=await pw.chromium.launch(),p=await b.newPage({viewport:{width:390,height:+process.env.H||660},hasTouch:true,isMobile:true});let err=0,miss=0,acts=0;
p.on('pageerror',e=>{err++;console.log(String(e))});await p.goto('file://'+process.cwd()+'/index.html');
await p.screenshot({path:'/tmp/b0.png'});await p.locator('[data-k=star]').tap();await p.locator('#s').tap();
const cdp=await p.context().newCDPSession(p),T=(type,x,y)=>cdp.send('Input.dispatchTouchEvent',{type,touchPoints:type==='touchEnd'?[]:[{x,y}]});
const mid=async s=>{const r=await p.locator(s).first().boundingBox();return[r.x+r.width/2,r.y+r.height/2]};
const snap=()=>p.evaluate(()=>JSON.parse(localStorage.getItem('become')));let shots=0,overs=0;const end=Date.now()+75000;
while(Date.now()<end&&overs<2){const g=await snap();
 if(g.scr==='over'){overs++;await p.screenshot({path:'/tmp/b4.png'});console.log('run over at',g.S.v,g.S.who,'turns',g.S.turns,'book',g.book.length);await p.locator('#s').tap();continue}
 if(g.scr==='gift'){if(shots<2){await p.screenshot({path:'/tmp/b3.png'});shots=Math.max(shots,0);await p.screenshot({path:'/tmp/b3.png'})}await p.waitForTimeout(380);await p.locator('[data-g]').nth(Math.random()*3|0).tap();continue}
 if(!g.S.hand.length||(acts%7===6)){acts++;await p.locator('#go').tap();await p.waitForTimeout(1050);continue}
 const c=g.S.hand[Math.random()*g.S.hand.length|0],a=await mid(`[data-c="${c.id}"]`);
 await T('touchStart',...a);await T('touchMove',a[0],a[1]-12);
 const on=await p.locator('.on:not(#foe)').count();if(shots===0&&g.S.v>=2&&g.S.hand.length>3&&on>1){shots=1;await T('touchMove',a[0]-20,a[1]-60);await p.screenshot({path:'/tmp/b2.png'})}
 const t=await mid(on&&Math.random()<.8?'.on:not(#foe)':'#foe');await T('touchMove',...t);await T('touchEnd');acts++;
 const n=await snap();if(JSON.stringify(n.S)===JSON.stringify(g.S))miss++;
 if(acts===3)await p.screenshot({path:'/tmp/b1.png'})}
const bf=await snap();await p.reload();const af=await snap();
console.log({acts,miss,err,resume:JSON.stringify(bf.S)===JSON.stringify(af.S),fit:await p.evaluate(()=>[document.documentElement.scrollHeight,innerHeight,document.documentElement.scrollWidth])});await b.close();
