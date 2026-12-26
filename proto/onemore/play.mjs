import pw from '/home/claude/tega-app/node_modules/playwright/index.js';
const b=await pw.chromium.launch(),p=await b.newPage({viewport:{width:390,height:660},hasTouch:true,isMobile:true});let err=0;
p.on('pageerror',e=>{err++;console.log(String(e))});await p.goto('file://'+process.cwd()+'/index.html');
let seen={};for(const m of[0,1,2]){await p.locator('#modes button').nth(m).tap();
 for(let i=0;i<160;i++){const t=await p.locator('#say').textContent(),a=await p.locator('#a').textContent(),n=await p.locator('#tab .x').count();
  for(const w of['gone','Beaten','He got','Second','Hit lost','alive'])if(t.includes(w))seen[m+w]=(seen[m+w]||0)+1;
  if(i===9||t.includes('Second'))await p.screenshot({path:`/tmp/om${m}${i===9?'':'s'}.png`});
  if(/Beaten|got you|Second|lost/.test(t))await p.waitForTimeout(460);
  const hit=/Finish/.test(a)||(n&&Math.random()<.2&&/^Hit[1-9]/.test(a));await p.locator(hit?'#a':'#b').tap()}}
await p.reload();console.log(seen,'errors',err,'scroll',await p.evaluate(()=>[document.documentElement.scrollHeight,innerHeight,document.documentElement.scrollWidth]));await b.close();
