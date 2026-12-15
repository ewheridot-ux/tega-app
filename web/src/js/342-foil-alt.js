/* ===================== b417: foils you can see, and alternate art (#30).
   Foil: a card played in a perfect week (every daily done) already hits +5%; now it wears a holo sweep across the whole card.
   Alt art: play a card in 4 perfect weeks and its picture unlocks three alternates — Neon night, Gold leaf, Ink sketch. Pick one (or the original) in Card art.
   Free to earn (no gold), so the economy is unchanged. ===================== */
const ALT_V={night:'Neon night', gold:'Gold leaf', ink:'Ink sketch'}, ALT_NEED=4;
function altWeeks(k){ return rpgC('altw:'+k,()=>{ const s=new Set(); for (const d of (mastMap()[k]||[])){ const w=isoWeek(d); if (weekPerfect(w)) s.add(w); } return s.size; }); }
function altOn(c){ const k=mastKey(c), v=(R_().alt||{})[k]; return v && ALT_V[v] && altWeeks(k)>=ALT_NEED ? v : ''; }
const ALT_C={}; let altBusy=0, altRT=0;
function altSrc(src, v){ if (!src||!v) return src; const key=v+'|'+src; if (ALT_C[key]) return ALT_C[key]; if (ALT_C[key]===undefined){ ALT_C[key]=''; altMake(src,v).then(u=>{ ALT_C[key]=u; clearTimeout(altRT); altRT=setTimeout(()=>{ try { render(); if (document.querySelector('#g-sheet .ca')) cardArtOpen(); } catch(e){} },60); }).catch(()=>{ delete ALT_C[key]; }); } return src; }
async function altMake(src, v){ const im=new Image(); im.src=src; await im.decode(); const c=document.createElement('canvas'); c.width=im.width; c.height=im.height; const x=c.getContext('2d'); x.drawImage(im,0,0);
  const d=x.getImageData(0,0,c.width,c.height), p=d.data, w=c.width, h=c.height, R={night:[[10,8,40],[40,20,90],[120,40,160],[255,80,200],[120,240,255]], gold:[[30,16,6],[90,56,20],[170,120,40],[240,200,110],[255,250,220]]}[v];
  if (R) for (let i=0;i<p.length;i+=4){ const L=(p[i]*.3+p[i+1]*.59+p[i+2]*.11)/255, k=Math.min(4,Math.floor(L*5)); [p[i],p[i+1],p[i+2]]=R[k]; }
  else { const g=new Float32Array(w*h); for (let i=0;i<w*h;i++) g[i]=p[i*4]*.3+p[i*4+1]*.59+p[i*4+2]*.11; for (let y=0;y<h;y++) for (let q=0;q<w;q++){ const i=y*w+q, e=Math.abs(g[i]-(q<w-1?g[i+1]:g[i]))+Math.abs(g[i]-(y<h-1?g[i+w]:g[i])), val=e>40?40:240; p[i*4]=val; p[i*4+1]=val-10; p[i*4+2]=val-30; } }
  x.putImageData(d,0,0); return c.toDataURL(); }
function altPick(c, src){ const v=altOn(c); return v?altSrc(src,v):src; }
/* the card-art sheet: cards that have earned alternates, and the ones getting close */
let caKeys=[];
function cardArtOpen(){ const M=mastMap(), keys=caKeys=Object.keys(M).map(k=>({k, n:altWeeks(k), c:evoCard(k)})).filter(x=>x.c&&x.n>0).sort((a,b)=>b.n-a.n).slice(0,12), B=wkBoss(), cur=R_().alt||{};
  const row=x=>{ const open=x.n>=ALT_NEED, base={...x.c,rar:'R'}; return `<div class="ca-r"><div class="ca-c">${btCard(base,0,1,B)}</div><div class="ca-o">
      <b>${esc(String(x.c.l||'').replace(/^(Top 3|Main): ?/,''))}</b><small>${open?'pick its art':`${x.n}/${ALT_NEED} perfect weeks to unlock`}</small>
      ${open?`<div class="ca-b">${[['','Original'],...Object.entries(ALT_V)].map(([v,n])=>`<button class="${(cur[x.k]||'')===v?'on':''}" onclick="altSet(${keys.indexOf(x)},'${v}')">${n}</button>`).join('')}</div>`:`<i class="ca-p"><u style="width:${Math.round(x.n/ALT_NEED*100)}%"></u></i>`}</div></div>`; };
  gSheet(`<div class="ca"><div class="ca-t">CARD ART</div><div class="ca-s">Play a card in ${ALT_NEED} perfect weeks to unlock 3 new looks for it</div>${keys.length?keys.map(row).join(''):`<div class="ca-e">No perfect weeks yet. Do every daily for a week and the cards you played go foil.</div>`}</div>`); }
function altSet(i, v){ const k=(caKeys[i]||{}).k; if (!k) return; const R=R_(); (R.alt ||= {}); if (v) R.alt[k]=v; else delete R.alt[k]; commit({skipXp:true}); cardArtOpen(); }
