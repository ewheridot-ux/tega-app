/* ===================== b422: redesign stage 3 — Sunday deck-building and relics.
   Your deck is the kinds of action you've logged in the last 4 weeks (up to 12). Each Sunday (or the Monday after) you make ONE change:
   add a new card (it becomes a daily on Camp), upgrade a card (+15% from next week, up to 3 times) or retire one (it stops being a fight card
   from next week; logging it still pays XP). Relics: 3 slots, swapped only on Sundays, each changes one rule you can see in a fight. You earn them
   from season bosses and the level road (your class adds one at rank II, 355-class.js). The relics a week uses are fixed the first time that week is seen,
   so swapping never changes a past fight. ===================== */
const DK_MAX=12, DK_UP=.15, DK_UPMAX=3;
function dk3(){ const R=R_(); return (R.dk3 ||= {up:{}, out:{}, wk:{}}); }
function kindKey(c){ if (c&&(c.kind==='win'||c.kind==='main')) return 'top3:'+(c.area||''); if (c&&c.kind==='weekly') return 'weekly:'+(c.area||''); return String(c&&c.l||'').toLowerCase().replace(/^⚔\s*/,'').replace(/[\d$.,:+×x]+/g,' ').replace(/\s+/g,' ').trim().slice(0,24)||'card'; }
function dkSkip(e){ return /landed|\$\d/i.test(String(e.l||'')); }   /* money that arrives by itself is not a card you chose */
function dkLabel(e){ const A=(AREAS.find(a=>a.k===e.area)||{}).n||''; return e.kind==='win'||e.kind==='main'?`Top 3 · ${A.split(' ')[0]}`:e.kind==='weekly'?`Weekly · ${A.split(' ')[0]}`:String(e.l||'').replace(/^⚔\s*/,''); }
function dkUps(k, w){ return (dk3().up[k]||[]).filter(x=>x<w).length; }
/* an upgrade is 15%, and always at least 1 power (weeks from before b453 keep the plain 15%) */
function dkPow(n,up,w){ const x=Math.round(n*(1+DK_UP*(up||0))); return !up||w&&!evOn(w)?x:Math.max(x,n+up); }
function dkOut(k, w){ const o=dk3().out[k]; return !!o && o<w; }
/* the deck as it stands for week w (kinds from the 4 weeks before it, most used first) */
function deckKinds(w){ w=w||THIS_WEEK; return rpgC('dk:'+w,()=>{ const m=weekMonday(w), by={};
  for (const e of actionsIn(addDays(m,-28),addDays(m,6))){ if (dkSkip(e)) continue; const k=kindKey(e); if (dkOut(k,weekShift(w,1))) continue; const o=by[k] ||= {k, l:dkLabel(e), n:0, nw:0, last:'', dmg:0, area:e.area, kind:e.kind}; o.n++; if (e.d>=m) o.nw++; if (e.d>=o.last){ o.last=e.d; o.full=e.l; } o.dmg=Math.max(o.dmg,e.dmg); }
  return Object.values(by).map(o=>({...o, t3:c3Type(o), ups:dkUps(o.k,weekShift(w,1))})).sort((a,b)=>b.n-a.n||b.last.localeCompare(a.last)).slice(0,DK_MAX); }); }
const DK_POOL={action:['Run','Gym','Long walk'],rest:['Yoga','Stretch','Lights out by 11'],money:['Budget','Pay a bill'],make:['Post','Bench session','Sketch'],social:['Call mom','Text a friend'],mind:['Read','Lesson'],work:['Outreach','Cold call']};
function sunWeek(){ const dw=new Date(TODAY+'T12:00').getDay(); return dw===0?THIS_WEEK:dw===1?weekShift(THIS_WEEK,-1):null; }
/* the three offers: a new card for your thinnest type, an upgrade for what you played most, a retire for what you haven't touched */
function sunOffers(w){ const D=deckKinds(weekShift(w,1)), ty={}; for (const d of D) ty[d.t3]=(ty[d.t3]||0)+d.n;
  const thin=T3.slice().sort((a,b)=>(ty[a]||0)-(ty[b]||0)), names=new Set(D.map(d=>d.k)); let nw=null;
  for (const t of thin){ const l=(DK_POOL[t]||[]).find(x=>!names.has(kindKey({l:x})) && !(S.habits||[]).some(h=>kindKey({l:h.name})===kindKey({l:x}))); if (l){ nw={l, t3:t}; break; } }
  const up=D.filter(d=>d.ups<DK_UPMAX).sort((a,b)=>b.nw-a.nw||b.n-a.n)[0]||null, cold=D.filter(d=>daysBetween(d.last,TODAY)>=21).sort((a,b)=>a.last.localeCompare(b.last))[0]||D.slice().sort((a,b)=>a.n-b.n)[0]||null;
  return {nw:D.length<DK_MAX?nw:null, up, out:cold&&cold!==up?cold:D.filter(d=>d!==up).sort((a,b)=>a.n-b.n)[0]||null, D}; }
function sunTake(kind, k, label){ const w=sunWeek(); if (!w) return toast('Deck changes open on Sunday'); const X=dk3(); if (X.wk[w]) return toast('One change a week — this one is done');
  if (kind==='up'){ (X.up[k] ||= []).push(w); toast('⬆ Upgraded. It hits harder from Monday'); }
  else if (kind==='out'){ X.out[k]=w; toast('Retired — logging it still pays XP'); }
  else if (kind==='new'){ const id='dk-'+kindKey({l:label}).replace(/\W+/g,'-'); if (!(S.habits||[]).some(h=>h.id===id)) (S.habits ||= []).push({id, name:label}); toast(`＋ ${label} joins your dailies on Camp`); }
  X.wk[w]={kind, k:k||kindKey({l:label}), on:TODAY}; _mVer++; commit({skipXp:true}); try { hapHit('kill'); } catch(e){} return true; }

/* ---------- relics ---------- */
const RLX=[
  {id:'belt', n:'Iron Belt', t:'Action + Rest pairs count double', src:'Titan, rank II', ic:'rl_belt'},
  {id:'quill', n:'Quill', t:'Play a Mind card: draw one more tomorrow', src:'Sage, rank II', ic:'rl_quill'},
  {id:'purse', n:'Iron Purse', t:'A Money card stops healing tonight and tomorrow', src:'Tycoon, rank II', ic:'rl_purse'},
  {id:'spot', n:'Spotlight', t:'Make cards pair with any type', src:'Maker, rank II', ic:'rl_spot'},
  {id:'banner', n:'City Banner', t:'First Work card each night ×2', src:'Star, rank II', ic:'rl_banner'},
  {id:'hearth', n:'Warm Stone', t:'First card after a night off ×2', src:'Beat the Frost boss', ic:'rl_hearth', q:1},
  {id:'seed', n:'Seed Pouch', t:'Played 3 nights running: that card +2', src:'Beat the Bloom boss', ic:'rl_seed', q:2},
  {id:'sundial', n:'Sundial', t:'Take the night’s turn on its own day: +30%', src:'Beat the Heat boss', ic:'rl_sundial', q:3},
  {id:'seal', n:'Ledger Seal', t:'A Money card stops any move', src:'Beat the Harvest boss', ic:'rl_seal', q:4},
  {id:'ember', n:'Spare Life', t:'One missed day a week keeps your streak', src:'Reach LV 5', ic:'rl_ember', lv:5},
  {id:'twin', n:'Twin Rings', t:'Two cards of the same type count as a pair', src:'Reach LV 10', ic:'rl_twin', lv:10},
  {id:'lamp', n:'Spyglass', t:'See his move for tomorrow too', src:'Reach LV 15', ic:'rl_lamp', lv:15},
  {id:'wind', n:'Second Wind', t:'Once a night, a hit that would knock you out leaves you at 1', src:'Reach LV 20', ic:'gr:gr_datum_acc', lv:20},   /* b468: the level road goes on; these three only do something in the Clash */
  {id:'wraps', n:'Last Round', t:'Your last clash of the night hits half again as hard', src:'Reach LV 25', ic:'gr:gr_body_hands', lv:25},
  {id:'watch', n:'Gold Watch', t:'Gold cards hit half again as hard', src:'Reach LV 32', ic:'gr:gr_money_acc', lv:32},
  {id:'bowl', n:'Prayer Beads', t:'Rest cards hit for 4 more', src:'Monk, rank II', ic:'gr:gr_mind_acc'}];
function rl2From(){ const R=R_(); return (R.rl2From ||= addDays(TODAY,1)); }
function localDay(t){ return t.getFullYear()+'-'+String(t.getMonth()+1).padStart(2,'0')+'-'+String(t.getDate()).padStart(2,'0'); }
function rl3(){ const R=R_(); return (R.rl3 ||= {eq:null, wk:{}, road:[]}); }
function relicsOwned(){ return rpgC('rlown',()=>{ const lv=levelFor(computeXP()), sb=R_().sboss||{}, Q=Object.keys(sb).map(q=>+q.slice(-1)), sr=(()=>{ try { return [...storyRelics(), ...clRelics()]; } catch(e){ return []; } })(), road=[...(rl3().road||[]), ...sr];
  return RLX.filter(r=>(r.lv&&lv>=r.lv)||(r.q&&Q.includes(r.q))||road.includes(r.id)).map(r=>r.id); }); }
const rlMax=()=>levelFor(computeXP())>=RULES.rl4?4:3;   /* b468: a fourth relic at level 36 */
function relicsEq(){ const X=rl3(), own=relicsOwned(), n=rlMax(); if (!X.eq) return own.slice(0,n); return X.eq.filter(id=>own.includes(id)).slice(0,n); }
/* the relics a week fights with: fixed the first time that week is seen (render calls rlSnap), so later swaps never change it */
function relicsFor(w){ const X=rl3(); return X.wk[w]||[]; }   /* snapshot only: computing it here would loop through XP */
function rlSnap(){ try { xcStale(); } catch(e){} try { const X=rl3(); if (!X.wk[THIS_WEEK]){ X.wk[THIS_WEEK]=relicsEq(); _mVer++; } } catch(e){} q5Snap(); }
/* Spare Ember: in a week that wore it, the first missed day still counts for your streak */
function rlEmber(k){ try { const X=(R_().rl3||{}).wk||{}, w=isoWeek(k); if (!(X[w]||[]).includes('ember')||k>=TODAY) return false; const m=weekMonday(w);
  for (let d=m; d<TODAY&&d<=addDays(m,6); d=addDays(d,1)) if (!dayActive(d)&&!(S.shieldUsed||{})[d]&&!rpgSafe(d)) return d===k; return false; } catch(e){ return false; } }
function relicSwap(id){ if (!sunWeek()) return toast('Relics swap on Sundays'); const X=rl3(), own=relicsOwned(); if (!own.includes(id)) return; let eq=relicsEq();
  eq=eq.includes(id)?eq.filter(x=>x!==id):eq.length<rlMax()?[...eq,id]:[...eq.slice(1),id]; X.eq=eq; _mVer++; commit({skipXp:true}); relicsOpen(); }
/* a relic-aware night: the card numbers after relics, the pairs, the stop */
function p3RelicNight(cs, d, I, rl, ctx){ ctx=ctx||{}; const has=id=>rl.includes(id); let first=true, work=true;
  const cl=ctx.cl||'', gr=ctx.gr||{};   /* b453: the class power used tonight, and what you wear */
  const nums=cs.map(c=>{ let n=Math.round((c.dmg+grAdd(gr,c))*p3Fade(c,d)); if (has('bowl')&&c.t3==='rest') n+=4; if (has('hearth')&&first&&ctx.off) n*=2; if (has('banner')&&work&&c.t3==='work'){ n*=2; work=false; } if (has('seed')&&ctx.streak&&ctx.streak(c)) n+=2; first=false; return n; });
  if (cl==='titan'&&nums.length){ const i=nums.indexOf(Math.max(...nums)); nums[i]=Math.round(nums[i]*2.5); }
  let base=nums.reduce((a,b)=>a+b,0); if (cl==='tycoon'&&nums.length){ const x=Math.min(RULES.clCoin, ctx.n||0); nums[0]+=x; base+=x; } const v2=d>=rl2From();   /* b428: Sundial and Twin Lanterns changed; nights before keep the old rule so no past fight changes */
  if (has('sundial')&&ctx.at){ const t=new Date(ctx.at); if (v2){ if (localDay(t)===d) base=Math.round(base*1.3); } else if (t.getHours()<12) base=Math.round(base*1.5); }
  const ty=cs.map(c=>c.t3), n=t=>ty.filter(x=>x===t).length; let pairs=n('action')*n('rest')*(has('belt')?2:1)+n('make')*n('social')+n('money')*n('mind');
  if (has('spot')) pairs+=n('make')*(ty.length-n('make')-n('social')); if (has('twin')) pairs+=v2?[...new Set(ty)].reduce((a,x)=>a+n(x)*(n(x)-1)/2,0):n('work')*n('make');
  if (cl==='maker'&&cs.length) pairs+=1; if (cl==='star'&&cs.length>2) pairs=Math.max(pairs,2);
  /* b447: the villain's move changes what tonight's cards are worth */
  const stop=!!I&&I.k!=='open'&&((I.small?cs.filter(c=>Math.round((c.dmg-(c.sb||0))*p3Fade(c,d))<=I.small).length>1:ty.includes(I.stop))||(has('seal')&&ty.includes('money'))||cl==='monk'), dead=[], k=I&&!stop?I.k:I&&I.k==='open'?'open':'';
  if (k==='hide'&&nums.length) dead.push(nums.indexOf(Math.max(...nums))); if (k==='web'&&nums.length>2) dead.push(nums.lastIndexOf(Math.min(...nums)));
  if (dead.length) base=Math.round(base*(1-nums[dead[0]]/Math.max(1,nums.reduce((a,b)=>a+b,0))));
  const half=k==='block'||(k==='gate'&&cs.length>2), mult=k==='lock'?1:1+pairs, off=k==='armour'?I.v:0, x=(half?.5:1)*(ctx.held?RULES.xcHalf:1)*(cl==='monk'?2:1)*(k==='open'?1.5:1)*(1-RULES.shieldPct*(ctx.sh||0));   /* b450: his shields */
  return {base, mult, stop, half, dead, off, dmg:Math.max(0,Math.round(base*mult*x)-off), nums:nums.map((n,i)=>dead.includes(i)?0:n)}; }

/* ---------- the Sunday screen (A) and the change screen (C), drawn on the camp's pixel grid ---------- */
let SUNx=null;
async function sunOpen(change){ const w=sunWeek(), K=CAMP.kit, {S:s2,OUT,px,t3,w3,t5,w5,cv,btn,PAL}=K; document.getElementById('sun')?.remove();
  const root=document.createElement('div'); root.id='sun'; root.className='sun'; root.innerHTML='<div class="cz"></div>'; document.body.appendChild(root);
  const el=root.querySelector('.cz'), k=Math.min(1.4,innerWidth/390); el.style.transform=`translateX(-50%) scale(${k})`;
  const place=(n,x,y,cls)=>{ n.style.position='absolute'; n.style.left=x*s2+'px'; n.style.top=y*s2+'px'; if (cls) n.className=cls; el.appendChild(n); return n; };
  const panel=(g,x,y,w2,h,base)=>{ btn(g,x,y,w2,h,base||'#2a1a40',3); px(g,x+3,y+3,w2-6,1,'#e8a83a'); px(g,x+3,y+h-7,w2-6,1,'#8a5a1a'); };
  const txt=(x,y,w2,s,size=16,col='#f4ead8')=>{ const d=document.createElement('div'); d.textContent=s; d.style.cssText=`position:absolute;left:${x*s2}px;top:${y*s2}px;width:${w2*s2}px;font:${size}px/1.05 'Jersey 15',monospace;color:${col};text-shadow:2px 2px 0 #0b0710`; el.appendChild(d); return d; };
  const cardOf=d=>({id:d.k, l:String(d.l).replace(/^(Top 3|Weekly) · /,'').slice(0,40), full:d.full||d.l, kind:d.kind, area:d.area, p:dkPow(d.dmg||RULES.dailyP,d.ups), suit:d.t3, art:cartOf({l:d.l, area:d.area, kind:d.kind}), pair:T3PAIR[d.t3]});
  const bg=cv(195,405), g=bg.getContext('2d'); px(g,0,0,195,405,OUT); const A=window.PXC||{}; if (A.bg){ g.globalAlpha=.4; g.drawImage(await K.load(A.bg),-3,-104); g.globalAlpha=1; } place(bg,0,0,'z-bg');
  const close=cv(26,22), cq=close.getContext('2d'); btn(cq,0,0,24,20,PAL.plum); for (let i=0;i<8;i++){ px(cq,8+i,6+i,2,1,'#fff'); px(cq,15-i,6+i,2,1,'#fff'); } place(close,165,28,'z-x').onclick=()=>root.remove();
  const O=w?sunOffers(w):{D:deckKinds(weekShift(THIS_WEEK,1))}, X=dk3(), done=w&&X.wk[w], D=O.D;
  const top=cv(160,40), tg=top.getContext('2d'); panel(tg,0,0,160,40); t5(tg,w?'SUNDAY':'YOUR DECK',8,8,'#ffe08a',OUT); t3(tg,w?(done?'DONE FOR THIS WEEK':change?'PICK A CARD TO '+(change==='up'?'UPGRADE':'RETIRE'):'CHOOSE ONE CHANGE FOR NEXT WEEK'):'CHANGES OPEN ON SUNDAY',8,24,'#f4ead8'); place(top,4,28,'z-top');
  if (w&&!done&&!change){ const offers=[['nw','NEW','#2a8650',O.nw&&{k:kindKey(O.nw), l:O.nw.l, t3:O.nw.t3, dmg:RULES.dailyP, ups:0},O.nw?`${O.nw.l} joins your dailies.`:'Your deck is full.'],
      ['up','UPGRADE','#c98a3a',O.up&&{...O.up, ups:(O.up.ups||0)+1},O.up?`${O.up.l} goes from ${dkPow(O.up.dmg,O.up.ups)} to ${dkPow(O.up.dmg,(O.up.ups||0)+1)}.`:'Nothing to upgrade yet.'],
      ['out','RETIRE','#5a5070',O.out,O.out?`${O.out.l} leaves the fights.`:'Nothing to retire.']];
    for (let i=0;i<3;i++){ const [key,l,col,d,t]=offers[i], x=4+i*63, c=cv(61,150), q=c.getContext('2d'); panel(q,0,0,61,150,i===1?'#4a3416':'#2a1a40'); btn(q,6,6,49,12,col,2); t3(q,l,6+(49-w3(l))/2|0,9,'#fff');
      let cc=null; if (d){ cc=await K.card(cardOf(d)); cc.style.pointerEvents='none'; if (key==='out') cc.style.filter='grayscale(1) brightness(.7)'; } if (key!=='nw'&&d){ btn(q,12,131,37,12,'#3a2a50',2); t3(q,'CHANGE',31-w3('CHANGE')/2|0,134,'#d8c8f0'); }
      const p=place(c,x,76,'z-off'); if (cc) place(cc,x+6,96,'z-offc'); p.setAttribute('role','button'); p.setAttribute('aria-label',`${l}: ${t}`); txt(x+5,170,52,t,15);
      p.onclick=e=>{ if (!d) return; const y=e.offsetY/s2/k; if (key!=='nw'&&y>=127) return sunOpen(key); SUNx={key, d}; el.querySelectorAll('.z-off').forEach(n=>n.classList.remove('on')); p.classList.add('on'); }; } }
  if (change&&!done){ for (let i=0;i<Math.min(12,D.length);i++){ const d=D[i], cc=await K.card(cardOf(d)); cc.style.transform='scale(.9)'; const p=place(cc,1+(i%4)*48,76+(i/4|0)*70,'z-mini'); p.setAttribute('role','button'); p.setAttribute('aria-label',`${change==='up'?'Upgrade':'Retire'} ${d.l}`); p.onclick=()=>{ SUNx={key:change, d}; el.querySelectorAll('.z-mini').forEach(n=>n.classList.remove('on')); p.classList.add('on'); }; } }
  if (!w||done){ for (let i=0;i<Math.min(12,D.length);i++){ const cc=await K.card(cardOf(D[i])); cc.style.transform='scale(.9)'; place(cc,1+(i%4)*48,76+(i/4|0)*70,'z-mini'); } if (!D.length) txt(12,90,170,'Log a few actions this week and they become your deck.',17); }
  const dk=cv(187,24), dq=dk.getContext('2d'); btn(dq,0,0,187,22,'#2a1a40',2); t5(dq,'DECK',6,7,'#fff',OUT); t3(dq,D.length+'/'+DK_MAX,34,9,'#ffe08a'); const eq=relicsEq(); t3(dq,'RELICS '+eq.length+'/3',120,9,'#c8b8e0'); const dp=place(dk,4,(change||!w||done)?292:232,'z-deck'); dp.onclick=()=>{ root.remove(); relicsOpen(); };
  if (!change&&(!w||done)){ const k=clNow(), gb=Object.values(grBest())[0], r0=RLX.find(r=>r.id===eq[0]), L=document.createElement('div'); L.innerHTML=`<div class="lod"><button onclick="classOpen()">${k?clImg(k):`<img src="${A.ic_swords||''}" alt="">`}<b>${k?CLS[k].n:'Class'}</b><small>${k?CLS[k].p:'Pick one'}</small></button><button onclick="document.getElementById('sun')?.remove();chTab='look';stMode='progress';go('evolve')">${gb?gIcon(gb):`<img src="${A.ic_sneaker||''}" alt="">`}<b>Clothes</b><small>${Object.keys(grBest()).length?Object.keys(grBest()).length+' area'+(Object.keys(grBest()).length===1?'':'s')+' sharper':'Nothing on'}</small></button><button onclick="relicsOpen()"><img src="${r0?rlSrc(r0.ic):A.rl_seal||''}" alt=""><b>Relics</b><small>${eq.length} of 3</small></button></div>`; place(L,4,322,'z-lod'); }
  if (w&&!done){ const go=cv(187,30), gq=go.getContext('2d'); btn(gq,0,0,187,28,'#ffbe3a',4); const s=change?'CONFIRM':'TAKE IT'; t5(gq,s,(187-w5(s))/2|0,9,'#fff',OUT); const p=place(go,4,(change?324:264),'z-go'); p.setAttribute('role','button');
    p.onclick=()=>{ if (!SUNx) return toast(change?'Tap a card first':'Tap one of the three first'); const {key,d}=SUNx; SUNx=null; if (sunTake(key==='nw'?'new':key, d.k, d.l)){ root.remove(); try { render(); } catch(e){} } }; }
  SUNx=null; }

/* ---------- relics screen: 3 slots, the collection and where each comes from ---------- */
async function relicsOpen(){ const K=CAMP.kit, {S:s2,OUT,px,t3,w3,t5,cv,btn,circle,PAL}=K; document.getElementById('sun')?.remove(); const root=document.createElement('div'); root.id='sun'; root.className='sun'; root.innerHTML='<div class="cz"></div>'; document.body.appendChild(root);
  const el=root.querySelector('.cz'), k=Math.min(1.4,innerWidth/390); el.style.transform=`translateX(-50%) scale(${k})`; const A=window.PXC||{};
  const place=(n,x,y,cls)=>{ n.style.position='absolute'; n.style.left=x*s2+'px'; n.style.top=y*s2+'px'; if (cls) n.className=cls; el.appendChild(n); return n; };
  const medal=async(g,cx,cy,r,ic,on)=>{ circle(g,cx,cy,r,OUT); circle(g,cx,cy,r-1,on?'#ffe08a':'#5a5070'); circle(g,cx,cy,r-3,on?'#3a2410':'#1a1028'); if (rlSrc(ic)){ const im=await K.load(rlSrc(ic)), d=2*r-6; g.imageSmoothingEnabled=false; if (!on) g.globalAlpha=.35; g.drawImage(im,cx-d/2,cy-d/2,d,d); g.globalAlpha=1; } };
  const wrap=(s,max)=>{ const L=[]; let ln=''; for (const wd of s.toUpperCase().split(' ')){ if ((ln+' '+wd).trim().length*4>max){ L.push(ln.trim()); ln=wd; } else ln+=' '+wd; } L.push(ln.trim()); return L; };
  const bg=cv(195,405), g=bg.getContext('2d'); px(g,0,0,195,405,'#1a1226'); for (let y=0;y<405;y+=8) px(g,0,y,195,1,'#22182e'); place(bg,0,0,'z-bg');
  const hd=cv(187,26), h=hd.getContext('2d'); btn(h,0,0,187,24,'#2a1a40',2); t5(h,'RELICS',8,9,'#fff',OUT); t3(h,sunWeek()?'TAP TO SWAP':'SWAP ON SUNDAYS',92,10,'#c8b8e0'); place(hd,4,28,'z-top');
  const close=cv(26,22), cq=close.getContext('2d'); btn(cq,0,0,24,20,PAL.plum); for (let i=0;i<8;i++){ px(cq,8+i,6+i,2,1,'#fff'); px(cq,15-i,6+i,2,1,'#fff'); } place(close,165,30,'z-x').onclick=()=>root.remove();
  const own=relicsOwned(), eq=relicsEq(), sl=cv(187,104), q=sl.getContext('2d'); btn(q,0,0,187,104,'#2a1a40',3); t3(q,'EQUIPPED  '+eq.length+' OF 3',8,8,'#ffe08a');
  for (let i=0;i<3;i++){ const R=RLX.find(r=>r.id===eq[i]), x=8+i*59; btn(q,x,16,55,80,'#3a2a50',2); if (!R){ t3(q,'EMPTY',x+28-w3('EMPTY')/2|0,50,'#6a5a88'); continue; } await medal(q,x+27,34,14,R.ic,1); const n=R.n.toUpperCase(); t3(q,n,x+28-w3(n)/2|0,52,'#fff'); wrap(R.t,50).slice(0,4).forEach((l,j)=>t3(q,l,x+28-w3(l)/2|0,60+j*7,'#ffe9a6')); }
  place(sl,4,58,'z-slots');
  const lab=cv(187,10), l=lab.getContext('2d'); t5(l,'COLLECTION',1,1,'#fff',OUT); t3(l,own.length+' OF '+RLX.length,80,2,'#c8b8e0'); place(lab,6,168,'z-lab');
  RLX.forEach(async(R,i)=>{ const c=cv(61,60), hh=c.getContext('2d'), on=own.includes(R.id), worn=eq.includes(R.id); btn(hh,0,0,61,58,worn?'#4a3416':'#241a34',2); await medal(hh,30,17,12,R.ic,on); const n=R.n.toUpperCase(); t3(hh,n,30-w3(n)/2|0,33,on?'#fff':'#b8a8d0');
    const s=on?(worn?'EQUIPPED':'OWNED'):R.lv?'LV '+R.lv:R.q?['','FROST','BLOOM','HEAT','HARVEST'][R.q]+' BOSS':'CLASS'; btn(hh,6,42,49,11,on?'#2a8650':'#3a2a50',1); t3(hh,s,30-w3(s)/2|0,45,on?'#fff':'#ffd0a0');
    const p=place(c,4+(i%3)*63,180+(i/3|0)*62,'z-rl'); p.setAttribute('role','button'); p.setAttribute('aria-label',`${R.n}: ${R.t}. ${on?(worn?'Equipped':'Owned'):'From: '+R.src}`); p.onclick=()=>on?relicSwap(R.id):toast(`${R.n}: ${R.t}. ${R.src}.`); }); }
