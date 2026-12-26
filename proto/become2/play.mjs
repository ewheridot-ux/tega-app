import pw from '/home/claude/tega-app/node_modules/playwright/index.js';
const HH=+process.env.H||700,b=await pw.chromium.launch(),cx=await b.newContext({viewport:{width:+process.env.WD||390,height:HH},hasTouch:true,isMobile:true,deviceScaleFactor:2}),p=await cx.newPage();let err=0,miss=0,acts=0,n=0;
p.on('pageerror',e=>{err++;console.log('ERR',String(e.stack||e).slice(0,400))});p.on('console',m=>{if(m.type()==='error')console.log('console',m.text().slice(0,200))});
await p.goto('file://'+process.cwd()+'/index.html');await p.waitForTimeout(900);const shot=async k=>{await p.screenshot({path:`/tmp/f_${k}.png`})};await shot('0look');
if(process.env.K){await p.locator('[data-t=k]').tap();await p.locator(`[data-v=${process.env.K}]`).tap()}
await p.locator('#dn').tap();await p.waitForTimeout(900);await shot('1start');
const cdp=await cx.newCDPSession(p),T=(type,x,y)=>cdp.send('Input.dispatchTouchEvent',{type,touchPoints:type==='touchEnd'?[]:[{x,y}]});
const st=()=>p.evaluate(()=>{const g=__g();return{s:JSON.parse(JSON.stringify(g.S)),busy:g.busy,ov:!!document.querySelector('.ov'),fell:!!document.querySelector('#ag'),r:g.rec}});
const box=async s=>p.evaluate(s=>{const e=document.querySelector(s);if(!e)return null;const r=e.getBoundingClientRect();return[r.left,r.top,r.width,r.height]},s);
const fits=(a,c)=>p.evaluate(([a,c])=>!!merge(a,c),[a,c]);let got={},falls=0;const end=Date.now()+(+process.env.T||70000);
while(Date.now()<end&&falls<2){const g=await st();
 if(g.fell){await p.waitForTimeout(300);await shot('6fall');console.log('fell at',g.s.v,g.s.who,'turns',g.s.turns,'big',g.s.big);falls++;await p.locator('#ag').tap();await p.waitForTimeout(700);continue}
 if(g.ov){await p.waitForTimeout(260);if(!got.g||g.s.v===6){got.g=1;await shot(g.s.v===6?'7year':'5gift')}await p.locator('[data-g]').nth(Math.random()*3|0).tap();await p.waitForTimeout(900);const q=await st();if(!got['v'+q.s.v]&&q.s.v<7){got['v'+q.s.v]=1;await shot('v'+q.s.v)}continue}
 if(g.busy){await p.waitForTimeout(90);continue}
 const H=g.s.hand;let c=H[Math.random()*H.length|0];if(!H.length||n>5){n=0;const l=g.s.turns;await p.locator('#end').tap();if(!got.e&&g.s.v>1){got.e=1;await p.waitForTimeout(330);await shot('4end')}await p.waitForTimeout(500);continue}
 const cb=await box(`[data-c="${c.id}"]`);if(!cb)continue;const x=cb[0]+22,y=cb[1]+90;let to=null,e=g.s.spots.indexOf(null);const lim=Math.random();
 if(lim<.5){for(let i=0;i<3;i++)if(g.s.spots[i]&&await fits(g.s.spots[i],c)){const r=await box(`[data-s="${i}"]`);to=[r[0]+r[2]/2,r[1]+r[3]/2]}if(!to&&e>=0&&!c.g){const r=await box(`[data-s="${e}"]`);to=[r[0]+r[2]/2,r[1]+r[3]/2]}}
 const th=!to;if(th)to=[200,HH*.3];await T('touchStart',x,y);await T('touchMove',x,y-14);await T('touchMove',(x+to[0])/2,(y+to[1])/2);await T('touchMove',...to);
 if(!got[th?'t':'k']&&g.s.v>1&&(!th||await p.locator('.lit').count()>1)){got[th?'t':'k']=1;await p.waitForTimeout(160);await shot(th?'2throw':'3keep')}
 await T('touchEnd');acts++;n++;if(got.t===1&&th){got.t=2;await p.waitForTimeout(300);await shot('2z')}const q=await st();if(q.s.hand.length===g.s.hand.length&&JSON.stringify(q.s.hand)===JSON.stringify(H)&&JSON.stringify(q.s.spots)===JSON.stringify(g.s.spots)&&q.s.foe.hp===g.s.foe.hp){miss++;console.log('MISS',JSON.stringify({c,th,to,busy:g.busy,q:q.busy,ov:q.ov,box:cb,now:await box(`[data-c="${c.id}"]`)}))}
 await p.waitForTimeout(60)}
let q=await st();while(q.busy&&!q.ov){await p.waitForTimeout(100);q=await st()}await p.reload();await p.waitForTimeout(900);const z=await p.evaluate(()=>__g().S&&JSON.stringify(__g().S));console.log({acts,miss,err,falls,far:q.r,resume:q.fell||z===JSON.stringify(q.s),fit:await p.evaluate(()=>[document.documentElement.scrollHeight,innerHeight,document.documentElement.scrollWidth])});await b.close();
