/* ===================== b474: the user's list, Dec 28: web-looking signs on the tool pages, zeros everywhere, lists that never end, a "!" on everything, the wanted poster three times over.
   One pass over what is on the screen after it is drawn. It only changes how things look: every button keeps its tap and its name. ===================== */
const TD_Z=/^\s*0(?:\s+(?:photos?|pins?|pieces?|total|coming|open|clients?|notes?|cards?|items?|times out|made|so far))?\s*(›?)\s*$/i;
function tidyUp(root){ if (!root) return;
  /* a drawn cross in place of the typed one, and the drawn plus */
  for (const b of root.querySelectorAll('button,[role="button"]')) if (!b.dataset.td&&/^[✕×✖]$/.test(b.textContent.trim())){ b.dataset.td=1; if (!b.getAttribute('aria-label')) b.setAttribute('aria-label','Remove'); b.textContent=''; b.classList.add('td6-x'); }
  const w=document.createTreeWalker(root,NodeFilter.SHOW_TEXT); let t; while ((t=w.nextNode())) if (/[＋]/.test(t.data)) t.data=t.data.replace(/＋\s*/g,'+ ');
  if (!root.closest('#view')&&root.id!=='view') return tidyCap(root);
  /* nothing yet is not a number: a zero beside a row says nothing, and a block of nothing but zeros is a hole */
  for (const s of root.querySelectorAll('summary,.row,[class*="row"],.rmt .card>*')) for (const e of [s,...s.querySelectorAll('*')]) if (e.childNodes.length===1&&e.firstChild.nodeType===3){ const m=e.firstChild.data.match(TD_Z); if (m&&e!==s&&!e.nextElementSibling) e.firstChild.data=m[1]||''; }
  for (const g of [...root.querySelectorAll('div')]){ const c=[...g.children]; if (c.length<3||c.length>9||g.closest('svg,form,[data-keep0]')||g.querySelector('button,input,canvas,img,svg')) continue; if (c.every(x=>x.textContent.length<34&&/^\s*(?:\$?0(?:\/\d+)?|—)(?![\d.,])/.test(x.textContent))){ const k=g.closest('.card'); g.remove(); if (k&&k!==root&&!k.querySelector('button,input,a,summary,canvas,img,svg,[onclick]')){ const h=k.querySelector('h2,h3,.tag'); if (h&&k.textContent.trim()===h.textContent.trim()) k.remove(); } } }
  tidyCap(root); }
/* forty at a time */
const CAP_N=40, capAt={};
function tidyCap(root){ if (root.querySelector('input[type="search"],input[placeholder*="earch"]')) return; for (const p of root.querySelectorAll('div,ul,section,tbody,details')){ if (p.childElementCount<=CAP_N+15||p.dataset.cap||p.closest('svg,form')) continue; const k=p.children[CAP_N].className, L=[...p.children].filter(e=>e.className===k&&e.tagName===p.children[CAP_N].tagName); if (L.length<=CAP_N+15||!L[0].offsetWidth||L[0].offsetHeight<24) continue; p.dataset.cap=1; const id=view+'|'+k; let n=Math.max(CAP_N,capAt[id]||0); const b=document.createElement('button'); b.type='button'; b.className='btn sec td6-more'; const put=()=>{ L.forEach((e,i)=>e.classList.toggle('td6-h',i>=n)); if (n>=L.length) b.remove(); else b.textContent=`Show ${Math.min(CAP_N,L.length-n)} more of ${L.length-n}`; }; b.onclick=()=>{ n+=CAP_N; capAt[id]=n; put(); }; L[L.length-1].after(b); put(); } }
{ const f=render; render=function(){ const r=f.apply(this,arguments); try { tidyUp(document.getElementById('view')); } catch(e){ console.warn('tidy',e); } return r; }; }
{ const f=gSheet; gSheet=function(){ const r=f.apply(this,arguments); try { tidyUp(document.getElementById('g-sheet')); } catch(e){ console.warn('tidy',e); } return r; }; }
/* the doors on a place page say what is inside, or that it is waiting for its first one */
{ const f=plDoors; plDoors=function(){ return f.apply(this,arguments).replace(/<em>0 (?!of)[^<]*<\/em>/g,'<em>None yet</em>'); }; }
/* the Map: the signs on the picture are the places. Under it only what is waiting somewhere, three at most; when nothing is, the one thing most worth doing */
{ const f=vMap; vMap=function(){ const h=f.apply(this,arguments), T=document.createElement('template'); T.innerHTML=h; const L=T.content.querySelector('.tkl'); if (!L) return h; const B=[...L.children], due=B.filter(b=>b.classList.contains('due')).slice(0,3), keep=due.length?due:B.slice(0,1); B.forEach(b=>{ if (!keep.includes(b)) b.remove(); }); return T.innerHTML; }; }
/* the week's villain keeps his poster and his FIGHT. The season's and the year's are on the Arena already: here they are one line above the board */
{ const f=glHtml; glHtml=function(v){ const h=f.apply(this,arguments); return v==='quarter'||v==='year'?h.replace('class="wtd ','class="wtd slim '):h; }; }
