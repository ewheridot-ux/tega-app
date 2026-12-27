// The first open after an update, on a real-sized older save: make yourself, the story, camp; then every page, and nothing lost.  PW_ENGINE=webkit = the phone's engine.
import pw from '../node_modules/playwright/index.js';import fs from 'fs';import path from 'path';import {fileURLToPath} from 'url';
const root=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'..'),WEB=root+'/web',i=process.argv.indexOf('--shots'),DIR=i>0?process.argv[i+1]:null;if(DIR)fs.mkdirSync(DIR,{recursive:true});
let bad=0;const ok=(c,m)=>{console.log((c?'✓ ':'✗ ')+m);if(!c)bad++};
const b=await pw[process.env.PW_ENGINE||'chromium'].launch(),ctx=await b.newContext({viewport:{width:390,height:844},hasTouch:true,deviceScaleFactor:DIR?2:1}),E=[];
await ctx.addInitScript(()=>{Object.defineProperty(navigator,'webdriver',{get:()=>false});window.claude={use:()=>new Promise(r=>setTimeout(()=>r(null),800))};window.__noBootQuote=1});
await ctx.route('https://tega.test/**',async r=>{const p=r.request().url().split('tega.test/')[1].split('?')[0]||'app.html',f=p==='fixture.js'?root+'/tests/fixture.js':path.join(WEB,p);fs.existsSync(f)?await r.fulfill({body:fs.readFileSync(f),contentType:p.endsWith('.html')?'text/html; charset=utf-8':p.endsWith('.ttf')?'font/ttf':'application/javascript'}):await r.fulfill({status:404,body:''})});
await ctx.route(/^https:\/\/(?!tega\.test)/,r=>r.abort());const p=await ctx.newPage();p.on('pageerror',e=>E.push(String(e.stack||e).slice(0,300)));
const go=async()=>{await p.goto('https://tega.test/app.html');await p.waitForFunction(()=>typeof S!=='undefined'&&S&&document.getElementById('view'),null,{timeout:60000});await p.waitForTimeout(3500)},shot=async n=>DIR&&p.screenshot({path:`${DIR}/${n}.png`}),
 num=()=>p.evaluate(()=>[computeXP(),levelFor(computeXP()),goldNow(),Object.keys(S.days||{}).length,S.habits.length,S.wins.length].join());
await go();await p.addScriptTag({url:'https://tega.test/fixture.js'});await p.evaluate(()=>{tegaFixture();S.updatedAt=Date.now();commit();saveLocal()});await p.waitForTimeout(1500);const A=await num();
await go();ok(await num()===A,'the save comes back whole: '+A);ok(await p.evaluate(()=>![...document.querySelectorAll('#evo,.modal')].length),'nothing old in the way');
await p.evaluate(()=>{dbReady=true;render()});await p.waitForTimeout(3500);await shot('1-mirror');
const press=async re=>{const r=await p.evaluate(s=>{const re=new RegExp(s,'i'),H=[...document.querySelectorAll('*')].filter(e=>e.shadowRoot).flatMap(e=>[...e.shadowRoot.querySelectorAll('button')]),b=[...H,...document.querySelectorAll('button')].find(b=>re.test(b.textContent.trim())&&b.getBoundingClientRect().width>20);if(!b)return null;const q=b.getBoundingClientRect();return[q.x+q.width/2,q.y+q.height/2]},re);if(r)await p.touchscreen.tap(...r);return !!r};
ok(await press('^THIS IS ME'),'first you make yourself');await p.waitForTimeout(3500);await shot('2-story');
for(const n of ['^NEXT','^NEXT','^LET.S GO']){ok(await press(n),'the story: '+n.slice(1));await p.waitForTimeout(2200);await shot('3-'+n.replace(/\W/g,'')+Date.now()%1000)}
ok(await p.evaluate(()=>!document.getElementById('tkw')&&K6L.made()&&view==='today'),'then camp');
for(const v of await p.evaluate(()=>[...new Set(NAV_ORDER.map(x=>typeof x==='string'?x:x[0]))])){const n=E.length;await p.evaluate(v=>go(v),v);await p.waitForTimeout(1300);const t=await p.evaluate(()=>document.getElementById('view').innerText.trim().length);if(E.length>n||t<20)ok(false,'page '+v);await shot('p-'+v)}
await p.evaluate(()=>go('today'));ok(await num()===A,'nothing lost after a look at every page');ok(!E.length,'no errors '+E.join('\n'));await b.close();console.log(bad?bad+' wrong':'first open is right');process.exit(bad?1:0);
