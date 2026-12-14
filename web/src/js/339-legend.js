/* ===================== b415: Legendary cards for life milestones (#28) — full-art: your real photo is the card, inside a gold pixel border,
   with a name plate at the bottom and a holo shine. One per milestone ("1 OF 1"). Done a milestone → the card is minted → add a photo (one tap).
   The photo goes to your private asset store (never the repo); the card never changes XP (the milestone's +200 is unchanged). ===================== */
function lgList(){ return (S.vision?.milestones||[]).filter(m=>m.done).sort((a,b)=>String(b.doneOn||b.year).localeCompare(String(a.doneOn||a.year))); }
function lgSrc(m){ return m.photo?BLOBURL+m.photo:(m.photoD||''); }
function lgDate(m){ return m.doneOn?new Date(m.doneOn+'T12:00').toLocaleDateString('en-US',{month:'short',day:'numeric',year:'numeric'}).toUpperCase():String(m.year||''); }
function lgTrack(m){ return (TRACKS.find(t=>t.key===m.track)||{}).name||'Life'; }
function lgCardH(m, big){ const src=lgSrc(m);
  return `<div class="lgc ${big?'big':''} ${src?'':'nop'}">${src?`<img class="lgc-p" src="${esc(src)}" alt="">`:`<div class="lgc-p lgc-e">${big?'ADD YOUR PHOTO':''}</div>`}
    <i class="lgc-b"></i><i class="lgc-h"></i><div class="lgc-top"><span>LIFE MILESTONE</span><span>1 OF 1</span></div>
    <div class="lgc-pl"><b>${esc(String(m.text||'').toUpperCase())}</b><small>${esc(lgTrack(m).toUpperCase())} · ${lgDate(m)}</small></div></div>`; }
function lgOpen(id){ const m=(S.vision?.milestones||[]).find(x=>x.id===id); if (!m) return;
  gSheet(`<div class="lg1"><div class="lg1-t">LEGENDARY</div><div class="lg1-c">${lgCardH(m,1)}</div>
    <label class="lg1-b">${lgSrc(m)?'CHANGE PHOTO':'ADD YOUR PHOTO'}<input type="file" accept="image/*" onchange="lgPhoto('${m.id}',this.files[0])" hidden></label></div>`); }
async function lgPhoto(id, f){ const m=(S.vision?.milestones||[]).find(x=>x.id===id); if (!m||!f) return; toast('Saving your photo…');
  try { if (typeof benchAssets!=='undefined' && benchAssets){ m.photo=await artUpload(f); delete m.photoD; }
    else { const bmp=await createImageBitmap(f), k=Math.min(1,900/Math.max(bmp.width,bmp.height)), c=document.createElement('canvas'); c.width=Math.round(bmp.width*k); c.height=Math.round(bmp.height*k); c.getContext('2d').drawImage(bmp,0,0,c.width,c.height); m.photoD=c.toDataURL('image/jpeg',.8); }
    commit({skipXp:true}); lgOpen(id); toast('📸 Photo on your Legendary card'); } catch(e){ toast('That photo didn’t save — try another'); } }
/* the moment: the card spins in from its back and lands gold, then asks for the photo */
function lgMint(id){ const m=(S.vision?.milestones||[]).find(x=>x.id===id); if (!m) return; document.getElementById('lgm')?.remove();
  const el=document.createElement('div'); el.id='lgm'; el.className='td1';
  el.innerHTML=`<div class="lgm-r"></div><div class="lgm-t">LEGENDARY CARD</div><div class="lgm-s">${esc(String(m.text||''))}</div>
    <div class="lgm-c"><div class="lgm-in"><div class="lgm-f">${lgCardH(m,1)}</div><div class="lgm-bk" style="background-image:url(&quot;${cbImg(lookBack())}&quot;)"></div></div></div>
    <div class="lgm-btns"><label class="lgm-go">ADD YOUR PHOTO<input type="file" accept="image/*" onchange="document.getElementById('lgm')?.remove();lgPhoto('${m.id}',this.files[0])" hidden></label><button class="lgm-no" onclick="document.getElementById('lgm')?.remove()">LATER</button></div>`;
  document.body.appendChild(el); try { SFX.play('fanfare'); } catch(e){} try { hapHit('kill'); } catch(e){} try { setTimeout(confetti,900); } catch(e){} }
