(function(){ let RX=null; const SKIP=new Set(['SCRIPT','STYLE','TEXTAREA','INPUT','SELECT','OPTION','TITLE','CANVAS','svg','text','NOSCRIPT','CODE','PRE']);
  const build=()=>{ const keys=Object.keys(PXE); if (!keys.length) return null; keys.sort((a,b)=>b.length-a.length); return new RegExp(keys.map(k=>[...k].map(c=>c.replace(/[.*+?^${}()|[\]\\]/g,'\\$&')).join('\\uFE0F?')+'\\uFE0F?').join('|'),'gu'); };
  const fix=root=>{ if (!RX) RX=build(); if (!RX) return; const w=document.createTreeWalker(root, NodeFilter.SHOW_TEXT, { acceptNode:n=>{ const p=n.parentNode; if (!p||SKIP.has(p.nodeName)||p.closest&&p.closest('svg,[contenteditable],.no-pxe')) return NodeFilter.FILTER_REJECT; RX.lastIndex=0; return RX.test(n.data)?NodeFilter.FILTER_ACCEPT:NodeFilter.FILTER_SKIP; } });
    const L=[]; while (w.nextNode()) L.push(w.currentNode);
    for (const n of L){ const f=document.createDocumentFragment(); let last=0; RX.lastIndex=0; const t=n.data; let m;
      while ((m=RX.exec(t))){ if (m.index>last) f.appendChild(document.createTextNode(t.slice(last,m.index))); const k=m[0].replace(/️/g,''); const im=document.createElement('img'); im.className='pxe'; im.src=PXE[k]; im.alt=m[0]; im.draggable=false; f.appendChild(im); last=m.index+m[0].length; }
      if (last<t.length) f.appendChild(document.createTextNode(t.slice(last))); n.parentNode.replaceChild(f,n); } };
  window.pxeFix=fix;
  const go=()=>{ if (!Object.keys(PXE).length) return; fix(document.body); new MutationObserver(ms=>{ for (const m of ms) for (const n of m.addedNodes){ if (n.nodeType===1) fix(n); else if (n.nodeType===3&&n.parentNode) fix(n.parentNode); } for (const m of ms) if (m.type==='characterData'&&m.target.parentNode) fix(m.target.parentNode); }).observe(document.body,{childList:true,subtree:true,characterData:true}); };
  if (document.readyState==='loading') document.addEventListener('DOMContentLoaded',go); else setTimeout(go,0); })();
