import pw from '/home/claude/tega-app/node_modules/playwright/index.js';
/* plays with real drags. ST=smart uses the planner, else colour/random. K class, H height, T ms, R start rank */
const HH=+process.env.H||680,b=await pw.chromium.launch(),cx=await b.newContext({viewport:{width:+process.env.WD||390,height:HH},hasTouch:true,isMobile:true,deviceScaleFactor:2}),p=await cx.newPage();let err=0,miss=0,acts=0,wins=0,falls=0,wrong=0;
p.on('pageerror',e=>{err++;console.log('ERR',String(e.stack||e).slice(0,500))});
const url='file://'+process.cwd()+'/index.html';await p.goto(url);if(process.env.R){await p.evaluate(r=>{const m=makeDeck(Math.random);for(const k in m.g)m.g[k]+=r*1.6|0;localStorage.setItem('rival-g',JSON.stringify({rank:r,deck:m.d,grow:m.g}))},+process.env.R);await p.reload()}
await p.waitForTimeout(700);if(process.env.K){await p.locator('[data-t=k]').tap();await p.locator(`[data-v=${process.env.K}]`).tap()}
await p.locator('#dn').tap();await p.waitForTimeout(1100);const got={},shot=async k=>{if(!got[k]){got[k]=1;await p.screenshot({path:`/tmp/r_${k}.png`})}};await shot('1start');
const cdp=await cx.newCDPSession(p),T=(t,x,y)=>cdp.send('Input.dispatchTouchEvent',{type:t,touchPoints:t==='touchEnd'?[]:[{x,y}]});
const st=()=>p.evaluate(()=>{const g=__g(),s=g.S;return{busy:g.busy,ov:!!document.querySelector('.ov'),v:s.rank,f:s.f,over:s.over,hand:s.me.hand.map(c=>({id:c.id,tired:c.tired,m:match(c,s.he.front),j:fit(s.me.front,c),p:c.p})),front:!!s.me.front,hef:!!s.he.front,t:s.t,plays:s.me.plays,he:s.he.hp,me:s.me.hp,fan:!!document.querySelector('.fan')}});
const end=Date.now()+(+process.env.T||60000);let last=null;
while(Date.now()<end){const g=await st();if(g.ov){if(last!==g.v+'|'+g.over){last=g.v+'|'+g.over;g.over===1?wins++:falls++;await p.waitForTimeout(280);await shot(g.over===1?'6win':'7fall')}const k=await p.locator('[data-g]').count();if(k)await p.locator('[data-g]').nth(Math.random()*k|0).tap();else await p.locator('#ag').tap();await p.waitForTimeout(1300);await shot('f'+(await st()).f);continue}
 if(g.busy||!g.fan){await p.waitForTimeout(70);continue}last=null;const L=g.hand.filter(c=>!c.tired);if(!L.length){await p.locator('#go').tap();await p.waitForTimeout(200);continue}
 const mt=L.filter(c=>c.m),j=L.filter(c=>c.j),P=mt.length?mt:j.length&&Math.random()<.7?j:L,c=P[Math.random()*P.length|0],r=await p.evaluate(id=>{const e=document.querySelector(`[data-c="${id}"]`).getBoundingClientRect();return[e.left,e.top]},c.id);
 if(r[0]>370||r[1]>HH-90){await p.waitForTimeout(60);continue}
 await T('touchStart',r[0]+20,r[1]+80);await T('touchMove',r[0]+20,r[1]+60);await T('touchMove',190,HH-330);
 const say=await p.evaluate(()=>[...document.querySelectorAll('.mini.will')].map(e=>+e.dataset.h)),pv=await p.evaluate(()=>!!document.querySelector('.fc.on'));if(c.m&&say.length)await shot('2aim');if(c.j)await shot('3join');await T('touchEnd');acts++;await p.waitForTimeout(90);
 const q=await st();if(!q.busy&&q.hand.some(x=>x.id===c.id))miss++;if(acts%5===2){await p.waitForTimeout(420);await shot('4clash')}if(acts===9){await p.waitForTimeout(1100);await shot('5his')}}
let q=await st();for(let i=0;i<80&&q.busy&&!q.ov;i++){await p.waitForTimeout(100);q=await st()}const a=await p.evaluate(()=>JSON.stringify(__g().S));await p.reload();await p.waitForTimeout(1200);const z=await p.evaluate(()=>JSON.stringify(__g().S));
console.log({acts,miss,err,wins,falls,rank:q.v+1,resume:q.ov||a===z,fit:await p.evaluate(()=>[document.documentElement.scrollHeight,innerHeight,document.documentElement.scrollWidth])});await b.close();
