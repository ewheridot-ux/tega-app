/* ===================== b425: redesign stage 6 — Market and Hall as places. Each opens with its painted room (the approved mocks): the same top bar
   as Camp, the place's tabs, and the things you came for up front — Market: your next real reward and six rewards you can buy; Hall: your best card,
   title and banners on display, and your cards. The full shop and trophy room continue below. ===================== */
function marketHtml(){ return `<div class="camp mkz" id="mkz" aria-label="Market"></div>`; }
function hallHtml(){ return `<div class="camp hlz" id="hlz" aria-label="Hall"></div>`; }
const MK_IC=[[/coffee|latte|cafe/i,'ic_coffee'],[/sushi|dinner|takeout|food|meal|pizza/i,'ic_sushi'],[/game|switch|steam/i,'ic_gamepad'],[/spa|massage|facial/i,'ic_spa'],[/sneaker|shoe|clothes|fit/i,'ic_sneaker'],[/movie|ticket|concert|show/i,'ic_ticket'],[/book|course|class/i,'ic_scroll'],[/frame|art|print/i,'ic_frame']];
function mkIcon(n){ for (const [re,k] of MK_IC) if (re.test(n)) return k; return 'ic_star'; }
function mkRewards(){ const L=[...SHOP.filter(it=>it.g==='r').map(it=>({n:it.n, c:it.cost, on:()=>shopBuy(it.id)})), ...RC_().map(x=>({n:x.n, c:rcCost(x), on:()=>rcBuy(x.id)}))]; return L.sort((a,b)=>a.c-b.c); }
async function marketMount(){ try { await MAPZ.scene('mkz', 300, async ({place, K, art})=>{ const {cv,btn,px,t3,t5,w3,w5,load,OUT,PAL}=K, A={...(window.PXC||{}), ...(window.PXK||{})}, g0=goldNow();
  const base=cv(195,300), g=base.getContext('2d'); px(g,0,0,195,300,OUT); if (A.place_shop) g.drawImage(await load(A.place_shop),-3,10);
  const vg=g.createLinearGradient(0,0,0,300); vg.addColorStop(0,'#0b0710c0'); vg.addColorStop(.14,'#0b071000'); vg.addColorStop(.6,'#0b071000'); vg.addColorStop(.72,'#0b0710c0'); vg.addColorStop(1,'#0b0710'); g.fillStyle=vg; g.fillRect(0,0,195,300); place(base,0,0,'z-bg');
  const hd=cv(187,22), h=hd.getContext('2d'); btn(h,0,0,187,22,'#2a8650'); if (A.ic_pouch) h.drawImage(await load(A.ic_pouch),0,0,32,32,3,1,20,20); t5(h,'MARKET',26,7,'#fff',OUT);
  const tabs=[['r','REWARDS'],['l','LOOKS'],['p','POWER']]; let tx=187-4; const hits=[]; for (const [k,l] of tabs.slice().reverse()){ const w=w3(l)+10; tx-=w; btn(h,tx,4,w-2,14,shopTab===k?'#ffbe3a':'#3a2a50',2); t3(h,l,tx+4,8,shopTab===k?'#2a1405':'#e8d8b8'); hits.push([tx,tx+w,k]); tx-=2; }
  const hp=place(hd,4,26,'z-hd'); hp.onclick=e=>{ const x=e.offsetX/K.S; const t=hits.find(([a,b])=>x>=a&&x<b); if (t){ shopTab=t[2]; render(); } };
  const L=mkRewards(), next=L.find(x=>x.c>g0)||L[L.length-1];
  if (next){ const pace=Math.max(1,goldPace()), wk=Math.max(0,Math.ceil((next.c-g0)/pace)), bn=cv(187,36), b=bn.getContext('2d'); btn(b,0,0,187,36,'#3a7ab0'); if (A[mkIcon(next.n)]) b.drawImage(await load(A[mkIcon(next.n)]),0,0,32,32,4,2,32,32);
    t5(b,'NEXT REWARD',40,4,'#fff',OUT); t3(b,String(next.n).toUpperCase().slice(0,22),40,16,'#d8f4ff'); t3(b,g0>=next.c?'YOURS NOW':`ABOUT ${wk} WEEK${wk===1?'':'S'} AWAY`,40,25,'#ffe9a6'); px(b,40,32,100,2,'#0b1a2a'); px(b,40,32,Math.round(100*Math.min(1,g0/Math.max(1,next.c))),2,'#ffe08a');
    btn(b,144,8,40,20,'#ffbe3a',3); const ps=next.c>=10000?Math.round(next.c/1000)+'K':String(next.c); t5(b,ps,164-(w5(ps)/2|0),14,'#fff',OUT); const bp=place(bn,4,52,'z-next'); bp.setAttribute('role','button'); bp.setAttribute('aria-label',`Next reward: ${next.n}, ${next.c} gold`); bp.onclick=()=>next.on(); }
  const six=L.slice(0,6); for (let i=0;i<six.length;i++){ const x=six[i], can=g0>=x.c, c=cv(61,58), q=c.getContext('2d'); btn(q,0,0,61,56,can?'#3a2a50':'#241a34',3); const ic=A[mkIcon(x.n)]; if (ic){ if (!can) q.globalAlpha=.45; q.drawImage(await load(ic),14,2); q.globalAlpha=1; }
    const n=String(x.n).toUpperCase().slice(0,11); t3(q,n,30-(w3(n)/2|0),35,can?'#fff':'#b8a8d0'); btn(q,6,42,49,11,can?'#ffbe3a':'#4a4058',2); const ps=x.c>=10000?Math.round(x.c/1000)+'K':x.c.toLocaleString('en-US'); t3(q,ps,30-(w3(ps)/2|0),45,can?'#2a1405':'#9a90b0');
    const p=place(c,4+(i%3)*63,182+(i/3|0)*58,'z-rw'); p.setAttribute('role','button'); p.setAttribute('aria-label',`${x.n}, ${x.c} gold${can?'':' — not yet'}`); p.onclick=()=>can?x.on():toast(`${x.c-g0} more gold for ${x.n}`); }
  if (!six.length){ const c=cv(180,20), q=c.getContext('2d'); t3(q,'ADD A REAL REWARD BELOW TO SAVE TOWARD IT',2,6,'#e8d8b8',OUT); place(c,8,200,'z-none'); } }); } catch(e){ console.warn('market', e); } }
async function hallMount(){ try { await MAPZ.scene('hlz', 300, async ({place, K})=>{ const {cv,btn,px,t3,t5,w3,load,OUT,PAL}=K, A={...(window.PXC||{}), ...(window.PXK||{})};
  const base=cv(195,300), g=base.getContext('2d'); px(g,0,0,195,300,OUT); if (A.place_hall) g.drawImage(await load(A.place_hall),-3,10);
  const vg=g.createLinearGradient(0,0,0,300); vg.addColorStop(0,'#0b0710c0'); vg.addColorStop(.14,'#0b071000'); vg.addColorStop(.45,'#0b071000'); vg.addColorStop(.6,'#0b0710c0'); vg.addColorStop(1,'#0b0710'); g.fillStyle=vg; g.fillRect(0,0,195,300); place(base,0,0,'z-bg');
  const hd=cv(187,22), h=hd.getContext('2d'); btn(h,0,0,187,22,'#6a3a9a'); if (A.ic_trophy) h.drawImage(await load(A.ic_trophy),0,0,32,32,3,1,20,20); t5(h,'HALL',26,7,'#fff',OUT); place(hd,4,26,'z-hd');
  // the showcase: your best card, your title, your banners
  const yr=actionsIn(addDays(TODAY,-365),TODAY), best=yr.filter(e=>!dkSkip(e)).sort((a,b)=>b.dmg-a.dmg)[0], sc=cv(187,70), s=sc.getContext('2d'); btn(s,0,0,187,70,'#2a1a40',3); t5(s,'SHOWCASE',6,4,'#fff',OUT);
  if (best){ const t=c3Type(best), cc=await K.card({id:'best', l:String(best.l).replace(/^⚔\s*/,'').slice(0,10), p:best.dmg, suit:t, art:cartOf(best), pair:T3PAIR[t]}); s.drawImage(cc,4,12,cc.width*.8,cc.height*.8); }
  const tl=String(titleNow()||titleOf(levelFor(computeXP()))||'').toUpperCase(), words=tl.split(' '); btn(s,50,14,64,48,'#c98a3a',3); t3(s,'TITLE',56,18,'#2a1405'); words.slice(0,3).forEach((wd,i)=>t3(s,wd.slice(0,13),56,28+i*8,'#fff',OUT));
  const nb=(()=>{ try { return hallList().length; } catch(e){ return 0; } })(); btn(s,118,14,64,48,'#6a3a9a',3); if (A.ic_banner) s.drawImage(await load(A.ic_banner),0,0,32,32,134,16,30,30); t3(s,nb+' BANNER'+(nb===1?'':'S'),124,50,'#fff',OUT);
  const sp=place(sc,4,130,'z-show'); sp.onclick=e=>{ const x=e.offsetX/K.S; if (x>=118) hallOpen(); else if (x>=50) charGo('look'); };
  // your cards
  const D=deckKinds(), kinds=new Set(yr.filter(e=>!dkSkip(e)).map(kindKey)).size, lab=cv(187,10), l=lab.getContext('2d'); t5(l,'CARDS',1,1,'#fff',OUT); t3(l,kinds+' KINDS THIS YEAR',120,2,'#c8b8e0'); place(lab,6,204,'z-lab');
  for (let i=0;i<Math.min(4,D.length);i++){ const d=D[i], c=await K.card({id:d.k, l:String(d.l).replace(/^(Top 3|Weekly) · /,'').slice(0,10), p:Math.round((d.dmg||RULES.dailyP)*(1+DK_UP*(d.ups||0))), suit:d.t3, art:cartOf({l:d.l, area:d.area, kind:d.kind}), pair:T3PAIR[d.t3]}); place(c,2+i*48,214,'z-card'); } }); } catch(e){ console.warn('hall', e); } }
