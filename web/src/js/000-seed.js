<script>
/*SEED:BEGIN*/const ME={client:'your top client', clientS:'Top client', clientRe:/(?!)/, agency:'your agency', ag:'Agency', agRe:/(?!)/, payer:'Agency', payRe:/(?!)/, employer:'your old employer', broker:'your brokerage', modelCtx:'', planCtx:'', debtCtx:''};const SEED_ACCTS={bills:{}, dl:[], roth:0, a1:[], a2:[]}, DEADLINES_SEED=[], OKR_SUGGEST={}, YEAR_SUGGEST={}, MALIAS=[];const SEED_INIT=(kr,obj)=>({v:2, updatedAt:0, vision:{statement:'', milestones:[]}, years:{[THIS_Y]:{objectives:[]}}, quarters:{[THIS_Q]:{objectives:['modeling','grillz','content','financial','personal','relationships','fitness','learning'].map(t=>obj(t,'Goal',[kr('Key result',10,'')])), review:{}}}, weeklyTemplate:[], habits:[{id:'gym',name:'Gym',icon:'💪'},{id:'content',name:'Filmed / posted',icon:'📱'},{id:'expense',name:'Logged expenses',icon:'💰'},{id:'datum',name:'Bench session',icon:'◆'},{id:'read',name:'Read 30 min',icon:'📖'},{id:'journal',name:'Journal',icon:'✍️'},{id:'morning',name:'Morning routine',icon:'🌅'},{id:'guitar',name:'Guitar / art',icon:'🎸'}], weeks:{}, days:{}, wins:[], badges:{}, evo:{}, rewards:{review4:'',gym4:'',post4:'',fullstack:'',closer:''}, money:{s:{taxRate:0.3,rent:0,car:0,grocW:0,elec:0,gas:0,ins:0,net:0,efMonthly:0,retMonthly:0,cushionMonthly:0,flexPerCheck:0,efMonths:6,rothLimit:7500,efNow:0,taxBufNow:0,rothYtd:0}, checks:[], taxPaid:[]}});const SEED_STUB=1, MODEL_SEED=[], MODEL_PAY=[], MODEL_AGENTS=[], MODEL_FIX={}, MODEL_STMT_ADD=[], TRAVEL_ADD=[], HIST_SEED={BofA:[],Discover:[]}, FID_SEED=[], SOCIAL_SEED=[], BILLS=[], GM=id=>'', SEED_BOFA=[], SEED_DISC=[], ONE_STMT={from:'2026-01-01',asOf:'2026-01-01',balance:0,opening:0,invoiced:0,paid:0,charges:0,check:0,inv:[],pays:[],chg:[],file:''};/*SEED:END*/
var BLOBURL = window.BLOBURL || '/_blob/';

const BUILD='b365';
/* b316: bottom sheets sit above the iPhone keyboard — the sheet follows the visible part of the screen (visualViewport),
   and the field you tap scrolls into view inside it. Before, the keyboard slid over “New quest” and every other sheet. */
(function(){ const v=window.visualViewport, R=document.documentElement; if (!v) return;
  /* b337: after the keyboard closes, iPhone can leave the page's frame shifted under the screen, so the bottom bar (and toasts, the select bar) float mid-screen.
     --vvdy is that gap; fixed bottom things slide by it, and we nudge the page so iOS re-lines its frame up. */
  let wasKb=false;
  const fit=(vv=v)=>{ const kb=innerHeight - vv.height > 120, dy=kb?0:Math.round(vv.offsetTop + vv.height - innerHeight);
    R.style.setProperty('--vvt', vv.offsetTop+'px'); R.style.setProperty('--vvh', vv.height+'px'); R.style.setProperty('--vvdy', (Math.abs(dy)>2?dy:0)+'px'); R.classList.toggle('kb-open', kb);
    if (wasKb && !kb) setTimeout(()=>{ try { window.scrollTo(window.scrollX, window.scrollY); } catch(_){} }, 60); wasKb=kb;
    /* if it ever happens, it lands in the fix list by itself (once a day) so it can be checked */
    if (Math.abs(dy)>40 && vv===v) try { const k='tega-vvlog', d=new Date().toISOString().slice(0,10); if (localStorage.getItem(k)!==d && typeof S!=='undefined' && S){ localStorage.setItem(k,d); (S.fixes ||= []).push({id:uid(), at:new Date().toISOString(), text:`Auto: iPhone shifted the screen ${dy}px after the keyboard (bar kept at the bottom). offsetTop ${Math.round(vv.offsetTop)}, height ${Math.round(vv.height)}, innerHeight ${innerHeight}.`, build:BUILD, view:typeof view!=='undefined'?view:''}); } } catch(_){} };
  window.vvFit=fit;
  v.addEventListener('resize', ()=>fit()); v.addEventListener('scroll', ()=>fit()); fit();
  document.addEventListener('focusout', ()=>setTimeout(()=>fit(), 350));
  document.addEventListener('focusin', e=>{ const f=e.target; if (!f.matches || !f.matches('input,textarea,select') || !f.closest('.modal')) return;
    setTimeout(()=>{ fit(); try { f.scrollIntoView({block:'center', behavior:'smooth'}); } catch(_){} }, 320); }); })();
const thaw = o => JSON.parse(JSON.stringify(o)); // cloud snapshots arrive frozen — always work on a plain copy
function showErr(m){ try{ let el=document.getElementById('errbar'); if(!el){ el=document.createElement('div'); el.id='errbar'; el.style.cssText='position:fixed;left:8px;right:8px;top:calc(8px + env(safe-area-inset-top,0px));z-index:999;background:#b00020;color:#fff;font:600 12px/1.35 system-ui;padding:10px 12px;border-radius:12px;white-space:pre-wrap;word-break:break-word'; el.onclick=()=>el.remove(); document.body.appendChild(el); } el.textContent='App error ('+BUILD+') — screenshot this for Claude · tap to dismiss\n'+m; }catch(e){} }
// a bare "Script error." (no file, no line) comes from the phone's bridge and can't be acted on: the bridge guard reports the real one, so just note it
window.addEventListener('error', e=>{ const m=e.message||'error'; if (/^Script error\.?$/i.test(m) && !e.lineno){ try { localStorage.setItem('tega-lasterr', new Date().toISOString()+' bare script error'); } catch(_){} console.warn('bare script error'); return; } showErr(m+' @'+(e.lineno||'?')+':'+(e.colno||'?')+(e.error&&e.error.stack?'\n'+String(e.error.stack).split('\n').slice(0,3).join('\n'):'')); });
window.addEventListener('unhandledrejection', e=>showErr('promise: '+String(e.reason&&e.reason.message||e.reason).slice(0,200)));
let lastCloudSave=0;
function syncInfo(){ toast(BUILD+' · '+(dbStatus==='cloud'?'cloud on':dbStatus==='error'?'cloud error':'this device only')+(dbReady?'':' · still loading cloud')+' · last cloud save '+(lastCloudSave?new Date(lastCloudSave).toLocaleTimeString([], {hour:'numeric',minute:'2-digit'}):'none this visit')); }
// ---- bank history pulled through the finance connector (Apr 5 – Sep 11, 2026) ----
