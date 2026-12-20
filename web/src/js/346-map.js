/* ===================== b423: redesign stage 4 — the Map as a kingdom, and each area's own scene.
   Six universal districts (Body, Mind, Money, Work, Craft, Social) hold your own areas under your own names: a flag over each with its level
   and this season's progress, this week's villain lurking in its district, you where you last logged, and the season under the map.
   Tap a flag (or an area page) for that area's scene: back to the Map, level and progress, its one action, this season's goals in that area
   and its cards. The area's full page continues below. ===================== */
const DIST=[
  {k:'work', u:'Work', n:'HIGH CITY', lx:88, ly:58, x:66, y:30, base:'#a8343c', art:'area_work', ic:'ic_swords'},
  {k:'mind', u:'Mind', n:'THE SPIRE', lx:124, ly:72, x:156, y:44, base:'#1f6f96', art:'area_mind', ic:'ic_deck'},
  {k:'body', u:'Body', n:'IRON QUARTER', lx:4, ly:160, x:36, y:104, base:'#b8641e', art:'area_gym', ic:'ic_swords'},
  {k:'money', u:'Money', n:'GILT WARD', lx:117, ly:181, x:162, y:116, base:'#2a8650', art:'area_money', ic:'ic_coin'},
  {k:'craft', u:'Craft', n:'THE GARDENS', lx:3, ly:238, x:52, y:200, base:'#8a3a8a', art:'area_craft', ic:'ic_talk'},
  {k:'social', u:'Social', n:'THE STAGE', lx:150, ly:231, x:130, y:196, base:'#b04a7a', art:'area_social', ic:'ic_talk'}];
/* b434: two kinds of light (Story Bible). Level is stone — it never drops. Glow is now: the days in the last 14 that any of a district's areas
   was tended, shown as five flames on the district's lantern post. A quiet day only fails to add; nothing is ever taken away. */
function distDays(k){ const d=new Set(); for (const e of actionsIn(addDays(TODAY,-13),TODAY)) if ((AREA_DIST[e.area]||'mind')===k) d.add(e.d); return d.size; }
function distGlow(k){ const n=distDays(k); return n>=10?5:n>=8?4:n>=6?3:n>=3?2:n>=1?1:0; }
const AREA_DIST={MODEL:'work', SOCIAL:'social', MIND:'mind', BODY:'body', MONEY:'money', CONTENT:'craft', DATUM:'craft'};
function distOf(a){ return DIST.find(d=>d.k===(AREA_DIST[a]||'mind'))||DIST[1]; }
function areaShort(a){ return String(areaName(a)).split(/[\s&·]/)[0].toUpperCase().slice(0,8); }
function areaSeason(a){ const L=[]; for (const o of S.quarters?.[THIS_Q]?.objectives||[]) if (areaOfTrack(o.track)===a) for (const k of o.krs||[]) if (+k.target>0) L.push({n:String(k.text||'').toUpperCase().slice(0,16), now:Math.min(+k.target, +(k.current||0)), of:+k.target}); return L; }
/* b433: a scene's height is known before its art loads, so the placeholder takes it at render time — the page below never moves (CI scroll anchoring jumped by the scene's height) */
function sceneS(){ try { return CAMP.kit.S; } catch(e){ return 2; } }
function sceneH(h){ const S=sceneS(), k=Math.min(1.4,innerWidth/390,Math.max(.62,innerHeight*.78/(h*S))); return h*S*k; }
function mapHtml(){ return paleHtml()+`<div class="camp mapz" id="mapz" style="height:${sceneH(300)}px" aria-label="Map of your areas"></div>`; }
function areaHtml(v){ return `<div class="camp areaz" id="areaz" style="height:${sceneH(260)}px" data-a="${AREA_VIEW[v]}" aria-label="${esc(areaShort(AREA_VIEW[v]))}"></div>`; }
const MAPZ=(()=>{
  let el;
  const K=()=>CAMP.kit;
  const place=(n,x,y,cls)=>{ const s2=K().S; n.style.position='absolute'; n.style.left=x*s2+'px'; n.style.top=y*s2+'px'; if (cls) n.className=cls; el.appendChild(n); return n; };
  const host=(id,h)=>{ const H=document.getElementById(id); if (!H) return null; H.innerHTML=''; const hh=sceneH(h), k=hh/(h*K().S); el=document.createElement('div'); el.className='cz'; el.style.transform=`scale(${k})`; el.style.left=Math.max(0,(innerWidth-390*k)/2|0)+'px';   /* b428: on a short phone the scene shrinks (centred) so the page still starts on screen */ H.style.height=hh+'px'; H.appendChild(el); return H; };
  const art=k=>(window.PXC||{})[k]||(window.PXK||{})[k];
  async function topBar(){ const root=el; const {cv,btn,px,t5,PAL,OUT,load}=K(), A=window.PXC||{}, lv=levelFor(computeXP()), lo=xpForLevel(lv), hi=xpForLevel(Math.min(MAXLVL,lv+1)), pct=lv>=MAXLVL?1:Math.max(0,Math.min(1,(computeXP()-lo)/Math.max(1,hi-lo))), gold=(()=>{ try { return goldNow(); } catch(e){ return 0; } })();
    const top=cv(187,24), t=top.getContext('2d'); btn(t,22,3,70,18,PAL.plum); t5(t,String(ME.name||'Tega').toUpperCase().slice(0,10),28,5,'#fff',OUT); px(t,28,14,58,4,OUT); px(t,29,15,56,2,'#1a1028'); px(t,29,15,Math.round(56*pct),2,'#6aa8ff');
    px(t,1,0,22,20,OUT); px(t,0,1,24,18,OUT); for (let y=0;y<6;y++) px(t,2+y,18+y,20-2*y,1,OUT); for (let y=1;y<19;y++) px(t,1,y,22,1,y<4?'#8ac0ff':'#3a7ad8'); for (let y=0;y<5;y++) px(t,3+y,19+y,18-2*y,1,'#2a5ab8'); const ls=String(lv); t5(t,ls,12-(K().w5(ls)/2|0),7,'#fff',OUT);
    btn(t,100,3,56,18,PAL.plum); if (A.ic_coin) t.drawImage(await load(A.ic_coin),0,0,32,32,102,4,16,16); t5(t,gold>=10000?Math.round(gold/1000)+'K':gold.toLocaleString('en-US'),120,8,'#ffe08a',OUT);
    btn(t,158,3,12,18,'#3fbf5f',2); px(t,163,7,2,8,'#fff'); px(t,160,10,8,2,'#fff'); btn(t,171,3,16,18,PAL.plum); ['..#.#..','.#####.','##...##','.#.#.#.','##...##','.#####.','..#.#..'].forEach((r,y)=>[...r].forEach((ch,x)=>{ if (ch==='#') px(t,175+x,7+y,1,1,'#d8d0e8'); }));
    if (el!==root||!root.isConnected) return; const p=place(top,4,2,'z-top'); p.onclick=e=>{ const x=(e.offsetX/K().S)|0; if (x<96) charGo('overview'); else if (x<156) shopOpen(); else if (x<170) openQuick(); else { stMode='settings'; setTab='app'; go('evolve'); } }; }
  /* the kingdom */
  async function mountMap(){ if (!host('mapz',300)) return; if (paleOpen) paleDraw(); const root=el, place=(n,x,y,cls)=>{ const s2=K().S; n.style.position='absolute'; n.style.left=x*s2+'px'; n.style.top=y*s2+'px'; if (cls) n.className=cls; if (root.isConnected&&el===root) root.appendChild(n); return n; };   /* b434: a scene draws only into itself, even after you've moved on */ const {cv,btn,px,t3,t5,w3,w5,load,OUT,PAL}=K(), A=window.PXC||{};
    const base=cv(195,300), g=base.getContext('2d'); px(g,0,0,195,300,OUT); const mk=art('map_k1'); if (mk) g.drawImage(await load(mk),-3,24); { const so=(window.PXK||{}).map_social, D=DIST.find(d=>d.k==='social'); if (so&&D) g.drawImage(await load(so),D.x-21,24+D.y-12,42,42); }   /* b430: the Social district gets its garden stage */
    const vg=g.createLinearGradient(0,0,0,300); vg.addColorStop(0,'#0b0710'); vg.addColorStop(.08,'#0b0710'); vg.addColorStop(.12,'#0b071000'); vg.addColorStop(.86,'#0b071000'); vg.addColorStop(.9,'#0b0710'); g.fillStyle=vg; g.fillRect(0,0,195,300); place(base,0,0,'z-bg');
    const B=(()=>{ try { return wkBoss(); } catch(e){ return {none:1}; } })(), last=(()=>{ let best=null; for (const e of actionsIn(addDays(TODAY,-14),TODAY)) if (!best||e.d>=best.d) best=e; return best; })();
    const byD={}; for (const [v,a] of Object.entries(AREA_VIEW)){ if (!areaOn(a)) continue; const I=areaInfo(a); if (!I) continue; (byD[AREA_DIST[a]] ||= []).push({v,a,I}); }
    for (const D of DIST){ const L=byD[D.k]||[]; L.forEach(async(o,i)=>{ const nm=areaShort(o.a), fw=Math.max(w5(nm),26)+10, c=cv(fw+6,26), f=c.getContext('2d'), S0=areaSeason(o.a), p=S0.length?S0.reduce((s,k)=>s+k.now/k.of,0)/S0.length:(o.I.toNext>0?1-o.I.toNext/Math.max(1,(AREA_STEPS[o.I.lvl]||1)-(AREA_STEPS[o.I.lvl-1]||0)):1);
      btn(f,0,0,fw,19,D.base,2); t5(f,nm,5,3,'#fff',OUT); t3(f,'LV '+o.I.lvl,5,12,'#ffe9a6'); px(f,22,13,fw-27,3,OUT); px(f,23,14,fw-29,1,'#2a1e40'); px(f,23,14,Math.round((fw-29)*Math.max(0,Math.min(1,p))),1,'#ffe9a6'); px(f,(fw/2|0)-1,19,3,2,OUT); px(f,fw/2|0,21,1,4,OUT);
      const fp=place(c,Math.max(1,Math.min(193-fw-6,D.x-3-fw/2+(i?fw*.55:0)|0)),24+D.y-30+(i?16:0),'z-flag'); fp.setAttribute('role','button'); fp.setAttribute('aria-label',`${o.I.n}, level ${o.I.lvl}`); fp.onclick=()=>go(o.v); }); }
    // b434: each district's lantern post — its name and five flames of glow
    for (const D of DIST){ if (!(byD[D.k]||[]).length) continue; const g=distGlow(D.k), nw=w3(D.n), W=Math.max(nw+6,29), c=cv(W,14), q=c.getContext('2d');
      for (let i=0;i<5;i++){ const x=(W-29)/2+i*6|0, on=i<g; px(q,x,0,5,6,OUT); px(q,x+1,1,3,4,on?'#ffbe3a':'#1a1228'); if (on) px(q,x+2,2,1,2,'#fff4d0'); }
      const dm=dimDist()===D.k; px(q,0,7,W,7,OUT); px(q,1,8,W-2,5,dm?'#1a2a40':'#2a1e40'); t3(q,D.n,(W-nw)/2|0,8,dm?'#8ab0d8':g?'#ffe9a6':'#9b8fb0');
      const pp=place(c,D.lx,24+D.ly-30,'z-post'+(g?' lit':'')); pp.setAttribute('role','button'); pp.setAttribute('aria-label',`${D.n.toLowerCase()}, glow ${g} of 5`);
      pp.onclick=()=>toast(dm?`${D.n.toLowerCase().replace(/\b\w/g,c=>c.toUpperCase())} is going dark again. Bring its glow back to 3 and it holds.`:`${D.n[0]+D.n.slice(1).toLowerCase()} · glow ${g}/5 — tended ${distDays(D.k)} of the last 14 days. Glow follows the last two weeks; levels never drop.`); }
    // b437: the Gilded (summer of your first full year) stands one district ahead of your brightest
    if (gildedOn()){ const GD=gildedDist(Object.keys(byD)); if (GD&&el===root&&root.isConnected){ const gc=mentorSprite(GILDED,K().S); gc.classList.add('z-gild'); gc.setAttribute('role','button'); gc.setAttribute('aria-label','the Gilded'); place(gc,Math.min(170,GD.x+8),24+GD.y-20); gc.onclick=gildedSay; } }
    emberNote();
    // this week's villain lurks in its district
    if (!B.none&&!B.dead){ const sp=BOSS_SPR[B.k]||B.k, st=PXW[sp+'_still']||PXW[sp+'_idle']; if (st){ const bi=await load(st.src), D=distOf(B.area), bc=cv(26,30), b2=bc.getContext('2d'); b2.imageSmoothingEnabled=false; b2.drawImage(bi,0,0,bi.width/(st.n||1),bi.height,1,0,24,24);
      const d=b2.getImageData(0,0,26,30); for (let i=0;i<d.data.length;i+=4) if (d.data[i+3]>40){ d.data[i]=24; d.data[i+1]=14; d.data[i+2]=34; d.data[i+3]=255; } b2.putImageData(d,0,0); px(b2,9,9,2,1,'#ff3a5a'); px(b2,15,9,2,1,'#ff3a5a'); px(b2,2,25,22,4,OUT); px(b2,3,26,20,2,'#3a0e18'); px(b2,3,26,Math.round(20*B.hp/Math.max(1,B.max)),2,'#e8344c');
      const bp=place(bc,Math.min(165,D.x+14),24+D.y+8,'z-boss'); bp.setAttribute('role','button'); bp.setAttribute('aria-label',`${vilShort(B)} is here`); bp.onclick=()=>vsFight(); } }
    // you, where you last logged
    try { const sp=PXW.me_side||PXW.me_walk, D=distOf(last?last.area:'BODY'); if (sp){ const im=await load(sp.src), fw=sp.w||im.height, f=document.createElement('canvas'); f.width=fw; f.height=im.height; f.getContext('2d').drawImage(im,0,0,fw,im.height,0,0,fw,im.height);
      const L=K().lit(f), hc=document.createElement('canvas'); hc.width=L.width; hc.height=L.height; hc.getContext('2d').drawImage(L,0,0); hc.className='z-me'; hc.style.cssText=`position:absolute;left:${(D.x-14)*K().S}px;top:${(24+D.y-2)*K().S}px;width:${L.width*1.2}px;height:${L.height*1.2}px;image-rendering:pixelated`; (el===root&&root.isConnected&&root.appendChild(hc)); } } catch(e){}
    // the season, under the map
    const sn=+THIS_Q.slice(-1), SS=[null,['FROST','ic_snow','#3a7ab0'],['BLOOM','ic_bloom','#3f8a4a'],['HEAT','ic_fire','#b8641e'],['HARVEST','ic_harvest','#8a5a1a']][sn]||['SEASON','ic_snow','#3a7ab0'], dl=daysBetween(TODAY,qBounds(THIS_Q)[1]);
    let hit=0, all=0; for (const o of S.quarters?.[THIS_Q]?.objectives||[]) for (const k of o.krs||[]) if (+k.target>0){ all++; if (krHit(k)) hit++; }
    const SB=(()=>{ try { return seasonBoss(THIS_Q); } catch(e){ return null; } })(), sp2=cv(187,50), s=sp2.getContext('2d'); btn(s,0,0,187,50,SS[2]); if (A[SS[1]]||(window.PXK||{})[SS[1]]) s.drawImage(await load(A[SS[1]]||(window.PXK||{})[SS[1]]),3,3,32,32,4,6,32,32);
    t5(s,SS[0]+' SEASON',40,5,'#fff',OUT); btn(s,128,3,24,11,'#0b1a2a',2); t3(s,dl+'D',132,6,'#d8f4ff'); t3(s,'KEY RESULTS',40,17,'#d8f4ff'); px(s,40,24,106,6,OUT); px(s,41,25,104,4,'#0b1a2a'); px(s,41,25,Math.round(104*(all?hit/all:0)),4,'#8ad8ff'); t3(s,hit+'/'+all,150,25,'#fff',OUT);
    if (SB){ const nm=String(SB.n||'').replace(/^The /,'').toUpperCase().slice(0,12); t3(s,nm,40,35,'#ffb0c0'); px(s,88,36,58,4,OUT); px(s,89,37,56,2,'#3a0e18'); px(s,89,37,Math.round(56*(SB.dead?0:SB.pct!=null?SB.pct:1)),2,'#e8344c'); }
    btn(s,152,34,32,12,'#ffbe3a',2); t3(s,'GOALS',156,37,'#2a1405'); const spp=place(sp2,4,246,'z-season'); spp.setAttribute('role','button'); spp.setAttribute('aria-label','This season: goals'); spp.onclick=()=>go('quarter');
    if (el===root) await topBar(); }
  /* an area's scene */
  async function mountArea(){ const H=document.getElementById('areaz'); if (!H) return; const a=H.dataset.a, D=distOf(a), I=areaInfo(a); if (!I||!host('areaz',260)) return; const root=el, place=(n,x,y,cls)=>{ const s2=K().S; n.style.position='absolute'; n.style.left=x*s2+'px'; n.style.top=y*s2+'px'; if (cls) n.className=cls; if (root.isConnected&&el===root) root.appendChild(n); return n; };   /* b434: a scene draws only into itself, even after you've moved on */ const {cv,btn,px,t3,t5,w5,load,OUT,PAL}=K(), A=window.PXC||{};
    const base=cv(195,260), g=base.getContext('2d'); px(g,0,0,195,260,OUT); const ar=art(D.art); if (ar) g.drawImage(await load(ar),-3,-60);
    const vg=g.createLinearGradient(0,0,0,260); vg.addColorStop(0,'#0b0710d0'); vg.addColorStop(.18,'#0b071000'); vg.addColorStop(.55,'#0b071000'); vg.addColorStop(.7,'#0b0710a0'); vg.addColorStop(1,'#0b0710'); g.fillStyle=vg; g.fillRect(0,0,195,260); place(base,0,0,'z-bg');
    try { const sp=PXW.me_side||PXW.me_walk; if (sp){ const im=await load(sp.src), fw=sp.w||im.height, f=document.createElement('canvas'); f.width=fw; f.height=im.height; f.getContext('2d').drawImage(im,0,0,fw,im.height,0,0,fw,im.height);
      const L=K().lit(f), sc=3, hc=document.createElement('canvas'); hc.width=L.width; hc.height=L.height; hc.getContext('2d').drawImage(L,0,0); hc.className='z-hero'; hc.style.cssText=`position:absolute;left:${200-L.width*sc/2|0}px;top:${300-L.height*sc|0}px;width:${L.width*sc}px;height:${L.height*sc}px;image-rendering:pixelated`; (el===root&&root.isConnected&&root.appendChild(hc)); } } catch(e){}
    { const M=mentorOf(a); if (M&&el===root&&root.isConnected){ const m=mentorSprite(M,3); m.style.position='absolute'; m.style.left='262px'; m.style.top=(300-m.height*3)+'px'; m.onclick=()=>toast(`${M.n[0]+M.n.slice(1).toLowerCase()}: “${M.say}”`); root.appendChild(m); setTimeout(()=>{ if (AREA_VIEW[view]===a&&root.isConnected&&(!navigator.webdriver||window.__mTest)) mentorMeet(a); },1200);   /* tests meet mentors only when asked, so screenshots stay the same */ } }
    const toN=I.toNext>0?1-I.toNext/Math.max(1,(AREA_STEPS[I.lvl]||1)-(AREA_STEPS[I.lvl-1]||0)):1, nm=areaShort(a), act=a==='BODY'?['TRAIN','TODAY']:['LOG','AN ACTION'];
    const hd=cv(187,34), h=hd.getContext('2d'); btn(h,0,0,187,34,D.base); btn(h,3,3,16,16,'#0b071060',2); [[9,6],[8,7],[7,8],[8,9],[9,10]].forEach(([x,y])=>px(h,x,y+1,4,1,'#fff'));
    if (A[D.ic]) h.drawImage(await load(A[D.ic]),0,0,32,32,22,1,20,20); t5(h,nm,44,4,'#fff',OUT); const lx=44+w5(nm)+4; btn(h,lx,3,24,11,'#0b0710',2); t3(h,'LV '+I.lvl,lx+4,6,'#ffe9a6');
    t3(h,'TO LV '+(I.lvl+1),6,24,'#ffe0c0'); px(h,36,23,60,6,OUT); px(h,37,24,58,4,'#0b071080'); px(h,37,24,Math.round(58*toN),4,'#ffd36b'); t3(h,Math.round(toN*100)+'%',99,24,'#fff',OUT);
    btn(h,120,4,64,26,'#ffbe3a',4); t5(h,act[0],152-(w5(act[0])/2|0),7,'#fff',OUT); t3(h,act[1],152-(K().w3(act[1])/2|0),18,'#4a2008');
    const hp=place(hd,4,4,'z-hd'); hp.onclick=e=>{ const x=(e.offsetX/K().S)|0; if (x<20) return go('map'); if (x>=120){ if (a==='BODY') document.getElementById('view')?.scrollIntoView({behavior:'smooth'}); else openQuick(); } };
    const L=areaSeason(a).slice(0,3), kr=cv(187,14+Math.max(1,L.length)*10), k=kr.getContext('2d'); btn(k,0,0,187,kr.height,PAL.plum); t5(k,'THIS SEASON',6,4,'#fff',OUT);
    if (!L.length) t3(k,'NO GOALS HERE THIS SEASON',72,6,'#c8b8e0'); L.forEach((r,i)=>{ const y=16+i*10; t3(k,r.n,6,y,'#f4ead8'); px(k,72,y-1,68,6,OUT); px(k,73,y,66,4,'#1a1028'); px(k,73,y,Math.round(66*r.now/Math.max(1,r.of)),4,T3C[T3AREA[a]||'mind']); t3(k,r.now+'/'+r.of,144,y,'#fff',OUT); });
    place(kr,4,150-Math.max(0,L.length-1)*10,'z-kr');
    const cards=deckKinds().filter(d=>d.area===a).slice(0,4), lab=cv(120,10), l=lab.getContext('2d'); t5(l,nm+' CARDS',1,1,'#fff',OUT); place(lab,6,184,'z-lab');
    for (let i=0;i<cards.length;i++){ const d=cards[i], c=await K().card({id:d.k, l:String(d.l).replace(/^(Top 3|Weekly) · /,'').slice(0,10), p:Math.round((d.dmg||RULES.dailyP)*(1+DK_UP*(d.ups||0))), suit:d.t3, art:cartOf({l:d.l, area:d.area, kind:d.kind}), pair:T3PAIR[d.t3]}, d.last===TODAY); place(c,2+i*48,194,'z-card'); }
    if (!cards.length){ const c=cv(180,20), q=c.getContext('2d'); t3(q,'LOG SOMETHING HERE AND IT BECOMES A CARD',2,6,'#c8b8e0',OUT); place(c,6,200,'z-none'); } }
  async function scene(id,h,fn){ if (!host(id,h)) return; const root=el, place=(n,x,y,cls)=>{ const s2=K().S; n.style.position='absolute'; n.style.left=x*s2+'px'; n.style.top=y*s2+'px'; if (cls) n.className=cls; if (root.isConnected&&el===root) root.appendChild(n); return n; };   /* b434: a scene draws only into itself, even after you've moved on */ await fn({place, K:K(), art}); if (el===root) await topBar(); }   /* b425: Market and Hall use the same stage */
  return { mountMap, mountArea, scene };
})();
function mapMount(){ try { MAPZ.mountMap(); } catch(e){ console.warn('map', e); } }
function areaMount(){ try { MAPZ.mountArea(); } catch(e){ console.warn('area', e); } }
/* b436: the Pale (Story Bible) — a pale country above the Map. A road of 12 lantern posts winds to the Unlit Door: one post lights for each
   season boss you beat (4 a year, so about three years). Hidden until you open it from the handle at the top of the Map. */
let paleOpen=false;
function paleLit(){ return Object.keys(R_().sboss||{}).sort().slice(0,12); }
function paleHtml(){ const n=paleLit().length;
  return `<div class="camp palez${paleOpen?' open':''}" id="palez"><button class="pale-h" aria-expanded="${paleOpen}" aria-controls="palez" onclick="paleToggle()">${paleOpen?'▲ THE PALE':'▼ PALE'} · ${n}/12</button>${paleOpen?'<canvas class="pale-c" width="195" height="150" role="img" aria-label="The Pale: a road of twelve lantern posts to the Unlit Door, '+n+' lit"></canvas>':''}</div>`; }
function paleToggle(){ paleOpen=!paleOpen; const w=document.getElementById('palez'); if (!w) return; w.outerHTML=paleHtml(); if (paleOpen){ paleDraw(); scrollTo({top:0,behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'auto':'smooth'}); } }
const palePts=()=>Array.from({length:12},(_,i)=>{ const t=(i+1)/13; return [97+52*Math.sin(t*5.6)*(1-t*.35), 142-t*116]; });
function paleDraw(){ const c=document.querySelector('#palez .pale-c'); if (!c) return; const g=c.getContext('2d'), lit=paleLit(), n=lit.length, P=palePts();
  const sky=g.createLinearGradient(0,0,0,150); sky.addColorStop(0,'#f4f0fa'); sky.addColorStop(.55,'#bdb4d0'); sky.addColorStop(1,'#5e5478'); g.fillStyle=sky; g.fillRect(0,0,195,150);
  for (let i=0;i<40;i++){ const h=hashN("pale"+i), x=h%195, y=(h>>>8)%120, r=4+(h>>>16)%9; g.fillStyle='rgba(255,255,255,.12)'; g.beginPath(); g.arc(x,y,r*.8,0,7); g.fill(); }
  const road=[[97,150],...P,[97,30]]; g.lineCap='round'; g.lineJoin='round';
  for (const [w,col] of [[7,'#8f86a8'],[5,'#d6cfe4']]){ g.strokeStyle=col; g.lineWidth=w; g.beginPath(); road.forEach(([x,y],i)=>i?g.lineTo(x,y):g.moveTo(x,y)); g.stroke(); }
  g.fillStyle='#8a7fa0'; g.fillRect(89,7,16,24); g.fillRect(91,5,12,2); g.fillStyle=n>=12?'#ffe9a6':'#fffdf8'; g.fillRect(91,9,12,22); g.fillRect(93,7,8,2); g.fillStyle='#8a7fa0'; g.fillRect(100,19,1,2);
  P.forEach(([x,y],i)=>{ x=Math.round(x); y=Math.round(y); const on=i<n;
    if (on){ const gl=g.createRadialGradient(x,y-6,0,x,y-6,12); gl.addColorStop(0,'rgba(255,190,58,.75)'); gl.addColorStop(1,'rgba(255,190,58,0)'); g.fillStyle=gl; g.fillRect(x-12,y-18,24,24); }
    g.fillStyle='#3a2a20'; g.fillRect(x,y-4,1,7); g.fillStyle='#0b0710'; g.fillRect(x-2,y-9,5,5); g.fillStyle=on?'#ffbe3a':'#4a4060'; g.fillRect(x-1,y-8,3,3); if (on){ g.fillStyle='#fff4d0'; g.fillRect(x,y-7,1,1); } });
  const ey=emberYear(); if (ey){ const gl=g.createRadialGradient(158,40,0,158,40,16); gl.addColorStop(0,'rgba(255,233,166,.95)'); gl.addColorStop(.35,'rgba(255,190,58,.55)'); gl.addColorStop(1,'rgba(255,190,58,0)'); g.fillStyle=gl; g.fillRect(140,22,36,36); g.fillStyle='#3a2a20'; g.fillRect(158,42,1,8); g.fillStyle='#0b0710'; g.fillRect(156,36,5,6); g.fillStyle='#ffe9a6'; g.fillRect(157,37,3,4); }   /* b437: Book One's last page */
  c.onclick=e=>{ const r=c.getBoundingClientRect(), x=(e.clientX-r.left)/r.width*195, y=(e.clientY-r.top)/r.height*150;
    if (Math.abs(x-97)<10&&y<34) return n>=12?mirrorShow():toast('The Unlit Door. Not yet.');
    if (ey&&Math.hypot(x-158,y-40)<12) return toast(`Lit by itself after the Old Year fell in ${ey}. Nobody on this side lit it.`);
    let best=-1, bd=99; P.forEach(([px,py],i)=>{ const d=Math.hypot(px-x,py-6-y); if (d<bd){ bd=d; best=i; } }); if (best<0||bd>14) return;
    const k=lit[best]; if (k){ const [yy,q]=k.split('-Q'); return toast(`${['','Frost','Bloom','Heat','Harvest'][+q]} ${yy} · lit when ${String((SEASON_BOSS[+q]||{}).n||'its boss').replace(/^The /,'the ')} fell.`); }
    toast(best===n?'The next post lights when this season’s boss falls.':'Still dark. One post for each season boss.'); }; }
