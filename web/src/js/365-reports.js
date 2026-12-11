/* b368: glitch reports. Every error is logged quietly; shaking the phone (or Settings → Report a glitch) sends a snapshot of the screen, your last taps and the errors.
   They are saved in your own private data (docs reports/…), and reach Claude encrypted (scripts/reports.py). Nothing here is ever public. */
const ERR_LOG=[], TAP_LOG=[]; let _errSaveT=0, _errSaving=false;
function tapName(el){ try { if (!el || !el.tagName) return '?'; const t=el.tagName.toLowerCase(), c=(el.className&&typeof el.className==='string'?el.className.trim().split(/\s+/)[0]:''), l=(el.getAttribute('aria-label')||el.innerText||el.value||'').replace(/\s+/g,' ').trim().slice(0,28); return t+(el.id?'#'+el.id:'')+(c?'.'+c:'')+(l?` "${l}"`:''); } catch(e){ return '?'; } }
function errPush(k, m, s){ try { if (/reports\//.test(String(m))) return; const e={t:Date.now(),k,m:String(m||'').slice(0,300),s:String(s||'').split('\n').slice(0,6).map(x=>x.replace(/data:[^)\s'"]+/g,'data:…').slice(0,160)).join('\n'),v:(typeof view!=='undefined'?view:''),b:(typeof BUILD!=='undefined'?BUILD:'')};
  const last=ERR_LOG[ERR_LOG.length-1]; if (last && last.m===e.m && e.t-last.t<2000) return; ERR_LOG.push(e); if (ERR_LOG.length>40) ERR_LOG.shift(); errSave(); } catch(_){} }
function errSave(){ if (_errSaving || Date.now()-_errSaveT<30000) { clearTimeout(errSave._t); errSave._t=setTimeout(errSave,31000); return; } try { if (typeof dbHandle==='undefined' || !dbHandle) return; } catch(e){ return; }
  _errSaveT=Date.now(); _errSaving=true; const day=new Date().toISOString().slice(0,10), list=ERR_LOG.filter(e=>new Date(e.t).toISOString().slice(0,10)===day);
  Promise.resolve(dbHandle.doc('reports/errors-'+day).set({kind:'errors',day,build:(typeof BUILD!=='undefined'?BUILD:''),ua:navigator.userAgent.slice(0,120),list})).catch(()=>{}).finally(()=>{ _errSaving=false; }); }
window.addEventListener('error', e=>errPush('error', e.message, e.error&&e.error.stack));
window.addEventListener('unhandledrejection', e=>errPush('promise', e.reason&&(e.reason.message||e.reason), e.reason&&e.reason.stack));
{ const ce=console.error; console.error=function(...a){ try { errPush('console', a.map(x=>x&&x.message||String(x)).join(' ').slice(0,300)); } catch(_){} return ce.apply(this,a); }; }
document.addEventListener('click', e=>{ try { const el=e.target.closest&&e.target.closest('button,a,[onclick],[role=button],input,select,summary,label')||e.target; TAP_LOG.push({t:Date.now(),v:(typeof view!=='undefined'?view:''),el:tapName(el)}); if (TAP_LOG.length>20) TAP_LOG.shift(); } catch(_){} }, true);
async function reportOpen(){ if (document.querySelector('#g-sheet .rp')) return; let shot=null;
  try { if (window.tegaSnapshot) shot=await Promise.race([window.tegaSnapshot(), new Promise(r=>setTimeout(()=>r(null),1500))]); } catch(e){ shot=null; }
  window.__rpShot=shot; const page=(typeof view!=='undefined'?view:''), sh=document.querySelector('#g-sheet')?'sheet open':'';
  gSheet(`<div class="rp"><div class="rp-h"><b>REPORT A GLITCH</b><small>${esc(String(page).toUpperCase())}${sh?' · '+sh.toUpperCase():''} · ${BUILD}</small></div>
    ${shot?`<img class="rp-shot" alt="Your screen" src="data:image/jpeg;base64,${shot}">`:`<div class="rp-noshot">No screenshot on this device — your taps and errors still go.</div>`}
    <div class="rp-meta"><span><b class="num">${TAP_LOG.length}</b> taps</span><span><b class="num">${ERR_LOG.length}</b> errors</span></div>
    <input class="rp-note" id="rp-note" maxlength="200" placeholder="Anything to add? (optional)" autocomplete="off">
    <div class="rp-btns"><button class="rp-x" onclick="gSheetClose()">CANCEL</button><button class="rp-go" onclick="reportSend()">SEND</button></div></div>`); }
async function reportSend(){ const r={kind:'shake',at:new Date().toISOString(),build:BUILD,view:(typeof view!=='undefined'?view:''),note:(document.getElementById('rp-note')||{}).value||'',shot:window.__rpShot?'data:image/jpeg;base64,'+window.__rpShot:null,
    taps:TAP_LOG.slice(),errors:ERR_LOG.slice(-15),ua:navigator.userAgent.slice(0,160),screen:innerWidth+'x'+innerHeight};
  gSheetClose(); window.__rpShot=null; const id='reports/r-'+Date.now();
  try { if (typeof dbHandle==='undefined' || !dbHandle) throw new Error('offline'); await dbHandle.doc(id).set(r); toast('Sent — thanks. I’ll see it next session.'); }
  catch(e){ try { const q=JSON.parse(localStorage.getItem('tega-rp-q')||'[]'); q.push([id,r]); localStorage.setItem('tega-rp-q', JSON.stringify(q.slice(-5))); } catch(_){} toast('Saved — it sends when you’re back online.'); } }
setTimeout(async function rpFlush(){ try { const q=JSON.parse(localStorage.getItem('tega-rp-q')||'[]'); if (!q.length || typeof dbHandle==='undefined' || !dbHandle) return; for (const [id,r] of q) await dbHandle.doc(id).set(r); localStorage.removeItem('tega-rp-q'); } catch(e){} }, 8000);
function reportCard(){ return `<div class="card sec"><div class="hdr"><h2>Report a glitch</h2><span class="sub">or shake your phone</span></div><button class="btn" style="width:100%;justify-content:center" onclick="reportOpen()">📸 Report a glitch</button></div>`; }
