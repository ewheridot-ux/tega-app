/* ===================== Boss art: The Vault & The Tax Wyrm ===================== */
var _bossHit={};
function bossHitCheck(which, B){ const R=R_(), seen=(R.seen ||= {}), n=B.hits.length; if (_bossHit[which]) { const a=_bossHit[which]; delete _bossHit[which]; seen[which]=n; return a; }
  if (seen[which]==null){ seen[which]=n; return 0; } if (n>seen[which]){ const a=B.hits[0]?.amt||0; seen[which]=n; setTimeout(()=>commit({skipXp:true}),1600); return a; } return 0; }
function vaultArt(B, hit){ const p=B.pct, dead=B.hp<=0&&B.max>0, ph=p<.25?3:p<.5?2:p<.75?1:0;
  const bolts=[...Array(12)].map((_,i)=>{ const a=i*Math.PI/6; return `<circle cx="${100+44*Math.cos(a)}" cy="${75+44*Math.sin(a)}" r="3.2" fill="#3a4048"/>`; }).join('');
  const spokes=[0,120,240].map(d=>`<g transform="rotate(${d} 100 75)"><rect x="97" y="33" width="6" height="12" rx="2" fill="#3a4048"/><circle cx="100" cy="31" r="4" fill="#f5c542" stroke="#8a6a12" stroke-width="1.2"/></g>`).join('');
  const cracks=[ph>=1?'<path d="M62 52 l10 8 -4 8 9 6" class="crk"/>':'', ph>=2?'<path d="M140 92 l-9 -4 2 -9 -10 -5 3 -8" class="crk"/><path d="M78 112 l6 -9 -5 -6" class="crk"/>':'', ph>=3?'<path d="M120 30 l-6 12 6 7 -8 10" class="crk"/>':''].join('');
  if (dead) return `<svg viewBox="0 0 200 150" class="bossart"><ellipse cx="100" cy="138" rx="60" ry="7" fill="#000" opacity=".3"/><g class="b-glow"><ellipse cx="100" cy="112" rx="56" ry="18" fill="#f5c542" opacity=".25"/></g>
    ${[...Array(14)].map((_,i)=>`<ellipse cx="${56+(i*7)%88}" cy="${124-Math.floor(i/5)*7}" rx="9" ry="3.5" fill="#f5c542" stroke="#8a6a12"/>`).join('')}
    <g transform="translate(40 30) scale(.45 1)" opacity=".85"><circle cx="100" cy="75" r="52" fill="#7d858f" stroke="#2b3036" stroke-width="5"/></g><text x="100" y="40" text-anchor="middle" font-size="34">👑</text></svg>`;
  return `<svg viewBox="0 0 200 150" class="bossart ${hit?'b-hit':''}" role="img" aria-label="The Vault, ${['sealed','cracked','breached','wide open'][ph]}">
    <defs><radialGradient id="vg1" cx=".38" cy=".32"><stop offset="0" stop-color="#eef1f5"/><stop offset=".55" stop-color="#9aa3ad"/><stop offset="1" stop-color="#4c535c"/></radialGradient></defs>
    <ellipse class="b-shadow" cx="100" cy="140" rx="44" ry="6" fill="#000" opacity=".35"/>
    <g class="b-float">
      ${ph>=3?'<circle cx="100" cy="75" r="62" fill="#f5c542" opacity=".22" class="b-glow"/>':''}
      <path d="M54 84 q-24 4 -30 26" class="b-arm l" fill="none" stroke="#4c535c" stroke-width="9" stroke-linecap="round"/><path d="M146 84 q24 4 30 26" class="b-arm r" fill="none" stroke="#4c535c" stroke-width="9" stroke-linecap="round"/>
      <circle cx="24" cy="112" r="8" fill="#f5c542" stroke="#8a6a12" stroke-width="1.5" class="b-arm l"/><circle cx="176" cy="112" r="8" fill="#f5c542" stroke="#8a6a12" stroke-width="1.5" class="b-arm r"/>
      <g class="b-orbit">${[0,1,2].map(i=>`<g transform="rotate(${i*120} 100 75)"><circle cx="100" cy="12" r="5.5" fill="#f5c542" stroke="#8a6a12" stroke-width="1.2"/><text x="100" y="14.5" text-anchor="middle" font-size="6" font-weight="900" fill="#8a6a12">$</text></g>`).join('')}</g>
      <circle cx="100" cy="75" r="52" fill="url(#vg1)" stroke="#2b3036" stroke-width="4"/>
      <g class="b-bolts">${bolts}</g>
      <g class="b-wheel">${spokes}</g>
      <circle cx="100" cy="75" r="26" fill="#c6ccd3" stroke="#2b3036" stroke-width="3"/>
      <ellipse cx="100" cy="75" rx="16" ry="11" fill="#fff"/>
      <g class="b-pupil"><circle cx="100" cy="75" r="6.5" fill="${ph>=2?'#b91c1c':'#14161a'}"/><circle cx="102.4" cy="72.6" r="2" fill="#fff"/></g>
      <rect class="b-lid" x="83" y="63" width="34" height="24" fill="#c6ccd3"/>
      ${ph>=2?'<path d="M84 60 l14 6 M116 60 l-14 6" stroke="#2b3036" stroke-width="3" stroke-linecap="round"/>':''}
      ${cracks}
    </g>
    ${hit?`<text x="100" y="40" class="b-dmg" text-anchor="middle">−${money0(hit)}</text><path d="M40 20 L160 130" class="b-slash"/>`:''}
  </svg>`; }
function wyrmArt(B, hit){ const p=B.pct, dead=B.hp<=0&&B.need>1, ph=p<.33?2:p<.66?1:0, eye=ph>=2?'#ff453a':'#a3e635', body=dead?'#56605a':'#1f8a5b', belly=dead?'#7d877f':'#a7e3b5';
  const segs=[[46,104,15],[64,98,17],[84,102,18],[104,96,18],[122,100,16],[138,90,14]];
  const coins=[...Array(16)].map((_,i)=>`<ellipse cx="${30+(i*11)%140}" cy="${132-Math.floor(i/7)*5}" rx="8" ry="3" fill="#f5c542" stroke="#8a6a12" stroke-width="1"/>`).join('');
  const segH=segs.map(([x,y,r],i)=>`<g class="w-seg" style="animation-delay:${-i*.18}s"><circle cx="${x}" cy="${y}" r="${r}" fill="${body}" stroke="#0d3b27" stroke-width="2.5"/><path d="M${x-r*.6} ${y+r*.45} q${r*.6} ${r*.5} ${r*1.2} 0" fill="${belly}" opacity=".8"/><path d="M${x-4} ${y-r+1} l4 -8 4 8z" fill="#f5c542" stroke="#0d3b27" stroke-width="1.2"/>${ph>=1&&i%2?`<path d="M${x-6} ${y-5} l10 8 M${x-3} ${y-7} l8 9" stroke="#ff453a" stroke-width="2" stroke-linecap="round"/>`:''}</g>`).join('');
  return `<svg viewBox="0 0 200 150" class="bossart ${dead?'b-dead':''} ${hit?'b-hit':''}" role="img" aria-label="The Tax Wyrm${dead?', slain':''}">
    ${coins}
    <path d="M30 112 q-14 -2 -18 -14" fill="none" stroke="${body}" stroke-width="9" stroke-linecap="round" class="w-tail"/>
    ${segH}
    <g class="w-head">
      <path d="M140 86 q8 -22 22 -32" fill="none" stroke="${body}" stroke-width="20" stroke-linecap="round"/>
      ${dead?'':`<g class="w-smoke"><circle cx="186" cy="44" r="4" fill="#cbd5d0"/><circle cx="186" cy="44" r="3" fill="#cbd5d0" style="animation-delay:-1.1s"/><circle cx="186" cy="44" r="5" fill="#cbd5d0" style="animation-delay:-2.2s"/></g>`}
      <path d="M150 52 q6 -16 26 -14 q12 2 12 10 q0 8 -12 9 l-20 2z" fill="${body}" stroke="#0d3b27" stroke-width="2.5"/>
      <g class="w-jaw"><path d="M154 58 q14 6 30 0 q-2 8 -14 9 q-10 0 -16 -5z" fill="${body}" stroke="#0d3b27" stroke-width="2.5"/>${dead?'':'<path class="w-tongue" d="M182 61 l10 1 m-3 -1 l4 -3 m-4 3 l4 3" stroke="#ff4d8d" stroke-width="2" stroke-linecap="round" fill="none"/>'}</g>
      <path d="M160 40 l-6 -14 10 10z M170 38 l0 -15 6 13z" fill="#f5c542" stroke="#0d3b27" stroke-width="1.5"/>
      ${dead?'<path d="M166 44 l6 6 m0 -6 l-6 6" stroke="#0d3b27" stroke-width="2.4" stroke-linecap="round"/>':`<ellipse cx="169" cy="47" rx="5" ry="4" fill="${eye}" class="w-eye"/><rect x="168.2" y="44" width="1.6" height="6" rx=".8" fill="#0d1a12"/>`}
    </g>
    ${hit?`<text x="100" y="40" class="b-dmg" text-anchor="middle">−${money0(hit)}</text><path d="M60 20 L170 120" class="b-slash"/>`:''}
  </svg>`; }

/* ===================== Room ambience ===================== */
function roomAmbient(night){ const dust=[...Array(7)].map((_,i)=>`<circle cx="${110+i*24}" cy="${150-(i%3)*22}" r="${1+(i%2)*.6}" fill="#fff" class="rm-dust" style="animation-delay:${-i*1.3}s;animation-duration:${7+(i%3)*2}s"/>`).join('');
  const mug=`<g transform="translate(222 152)"><rect x="0" y="4" width="14" height="15" rx="3" fill="#e9e4f7" stroke="#0d0d12" stroke-width="2"/><path d="M14 8 q6 1 0 8" fill="none" stroke="#0d0d12" stroke-width="2"/>${[0,1].map(i=>`<path d="M${4+i*5} 1 q-3 -5 0 -9 q3 -4 0 -8" fill="none" stroke="#fff" stroke-width="1.6" stroke-linecap="round" class="rm-steam" style="animation-delay:${-i*1.2}s"/>`).join('')}</g>`;
  return `${dust}${mug}`; }
function roomWindowFx(night){ return `<clipPath id="rwin"><rect x="21" y="29" width="72" height="60" rx="4"/></clipPath><g clip-path="url(#rwin)">${night
  ? [[30,36],[52,50],[84,62],[40,70],[66,34]].map(([x,y],i)=>`<circle cx="${x}" cy="${y}" r="1.1" fill="#fff" class="rm-twinkle" style="animation-delay:${-i*.7}s"/>`).join('')
  : `<g class="rm-cloud"><ellipse cx="30" cy="44" rx="11" ry="5" fill="#fff" opacity=".9"/><ellipse cx="38" cy="41" rx="8" ry="5" fill="#fff" opacity=".9"/></g><g class="rm-cloud slow"><ellipse cx="60" cy="68" rx="13" ry="5" fill="#fff" opacity=".7"/><ellipse cx="68" cy="65" rx="8" ry="4.5" fill="#fff" opacity=".7"/></g>`}</g>`; }

/* ===================== Animation studio · b128 ===================== */
const ANIM_STY='Static camera, no zoom or pan. Keep the art style, colors, proportions and background exactly the same as the image.';
const ANIM_SLOTS=[
  ['char_idle','Character · idle','Today + your room','char',`Animate this exact character in a subtle idle loop: slow breathing, two natural blinks, a small head tilt, then back to the starting pose. ${ANIM_STY} 5 seconds, seamless loop.`],
  ['char_hype','Character · hype','Hot streak, payday, all Top 3 done','char',`Animate this exact character celebrating: big grin, a fist pump and a little bounce, then back to the starting pose. ${ANIM_STY} 4 seconds, seamless loop.`],
  ['char_tired','Character · tired','2+ debuffs or a low-energy day','char',`Animate this exact character looking tired: slow heavy blink, a yawn, shoulders drop, then back to the starting pose. ${ANIM_STY} 5 seconds, seamless loop.`],
  ['levelup','Level-up','The level-up screen','char',`Animate this exact character powering up: a glowing aura rises around him, sparks fly, he strikes a confident pose and holds it. ${ANIM_STY} 4 seconds, end on the final pose.`],
  ['room_day','Room · day','Empty room · you get placed in it','room',`Animate this room as a cozy ambient loop: clouds drift past the window, the plant sways, steam rises from the mug, dust floats in the light. The room is empty — no people. ${ANIM_STY} 8 seconds, seamless loop.`],
  ['room_night','Room · night','Empty room · after 8pm','room',`Animate this room at night as a cozy ambient loop: stars twinkle in the window, the desk lamp glows and flickers softly, steam rises from the mug. The room is empty — no people. ${ANIM_STY} 8 seconds, seamless loop.`],
  ['vault_idle','Vault · idle','World + Money','vault',`Animate this floating vault-door golem as a video-game boss idle loop: it floats up and down, its single eye looks left and right and blinks, the bolts turn slowly, gold coins orbit around it. ${ANIM_STY} 5 seconds, seamless loop.`],
  ['vault_hit','Vault · hit',("Plays once when "+ME.ag+" pays you"),'vault',`Animate this floating vault-door golem getting hit in a video game: it flashes white, shakes hard, a crack appears and a few coins spill out, then it settles back to the starting pose. ${ANIM_STY} 2 seconds.`],
  ['vault_dead','Vault · defeated',("When "+ME.ag+" has paid everything"),'vault',`Animate this floating vault-door golem being defeated: the door swings open, gold light and coins pour out, it slumps to the ground and a crown pops out on top. ${ANIM_STY} 4 seconds, end on the final frame.`],
  ['wyrm_idle','Tax Wyrm · idle','World + Money','wyrm',`Animate this coin-scaled serpent dragon coiled on its gold hoard as a video-game boss idle loop: its body ripples like a wave, smoke puffs from its nostrils, its forked tongue flicks, its eye glows. ${ANIM_STY} 5 seconds, seamless loop.`],
  ['wyrm_hit','Tax Wyrm · hit','Plays once when you set tax aside','wyrm',`Animate this coin-scaled serpent dragon getting slashed in a video game: it flashes white, recoils and hisses, coins scatter, then it returns to the starting pose. ${ANIM_STY} 2 seconds.`],
  ['wyrm_dead','Tax Wyrm · slain','When taxes are fully covered','wyrm',`Animate this coin-scaled serpent dragon being slain: a final roar, it collapses onto the coin pile, its eyes close and the smoke fades. ${ANIM_STY} 4 seconds, end on the final frame.`]];
const ANIM_SRC={char:['🧍','Character'],room:['🛋️','Room'],vault:['🏦','Vault'],wyrm:['🐉','Wyrm']};
function A_(){ return (S.anim ||= {}); }
function animEl(slot, cls, opts={}){ const a=A_()[slot]; if (!a) return '';
  if (a.t==='img') return stillEl(slot, a, cls, opts);
  if (a.t==='lottie') return `<div class="anim ${cls||''}" data-lottie="${BLOBURL}${a.id}" data-loop="${opts.once?0:1}" ${opts.next?`data-next="${opts.next}"`:''} ${opts.style?`style="${opts.style}"`:''}></div>`;
  return `<video class="anim ${cls||''}" src="${BLOBURL}${a.id}" ${a.poster?`poster="${a.poster}"`:avPoster(BLOBURL+a.id)} preload="auto" autoplay muted playsinline ${opts.once?'':'loop'} ${opts.next?`onended="animNext(this,'${opts.next}')"`:''} ${opts.style?`style="${opts.style}"`:''}></video>`; }
function animNext(el, slot){ const a=A_()[slot]; if (!a || a.t!=='video') return; el.src=BLOBURL+a.id; el.loop=true; el.play().catch(()=>{}); }
function charSlot(){ try { const F=rpgFx(TODAY), d=S.days[TODAY]||{}; const good=F.some(f=>['hot','pay','strat','party'].includes(f.id)) || (d.top3||[]).filter(t=>t.done).length===3, bad=F.filter(f=>!f.b).length>=2 || d.checkin?.feel===0;
  if (good && clipFor('char_hype')) return clipFor('char_hype'); if (bad && clipFor('char_tired')) return clipFor('char_tired'); } catch(e){} return clipFor('char_idle'); }
const AV_CLIPS=false; // b240: no animated profile picture
function charAnim(size){ if (!AV_CLIPS) return ''; const s=charSlot(); if (!s) return ''; const a=A_()[s], st=`width:${size}px;height:${Math.round(size*1.2)}px`, still=a.poster||(avCache().src===BLOBURL+a.id?avCache().poster:'');
  return still ? `<span class="av-stack" style="${st}"><img class="av-still" src="${still}" alt="">${animEl(s,'av-v',{style:st})}</span>` : animEl(s,'av-v',{style:st}); }
function roomAnim(){ const hr=new Date().getHours(), night=hr>=20||hr<6, s=night&&A_().room_night?'room_night':A_().room_day?'room_day':A_().room_night?'room_night':null; return s ? `<div class="room-wrap ${roomPlace?'placing':''}" onclick="roomTap(event)">${animEl(s,'room-v')}${roomArt()}${roomMe()}${roomPlace?`<div class="room-hint">${roomHint()}</div>`:''}</div>` : ''; }
function bossAnim(which, B, hit){ const dead=which==='vault'?(B.hp<=0&&B.max>0):(B.hp<=0&&B.need>1);
  if (dead) return A_()[which+'_dead'] ? `<div class="boss-vw">${animEl(which+'_dead','boss-v',{once:1})}</div>` : A_()[which+'_idle']?.t==='img' ? `<div class="boss-vw st-dead">${animEl(which+'_idle','boss-v')}</div>` : '';
  if (!A_()[which+'_idle']) return '';
  const h = hit && A_()[which+'_hit'] ? animEl(which+'_hit','boss-v',{once:1,next:which+'_idle'}) : '';
  return `<div class="boss-vw ${hit&&!h?'b-hit':''}">${h||animEl(which+'_idle','boss-v')}${hit?`<span class="b-dmg2">−${money0(hit)}</span>`:''}</div>`; }
/* lottie playback (loaded only if a Lottie clip is used) */
let lottieP=null;
function lottieLib(){ if (window.lottie) return Promise.resolve(window.lottie); if (!lottieP) lottieP=new Promise((res,rej)=>{ const s=document.createElement('script'); s.src='https://cdnjs.cloudflare.com/ajax/libs/lottie-web/5.12.2/lottie.min.js'; s.onload=()=>res(window.lottie); s.onerror=rej; document.head.appendChild(s); }); return lottieP; }
async function mountLotties(){ const els=[...document.querySelectorAll('[data-lottie]:not([data-on])')]; if (!els.length) return; let L; try { L=await lottieLib(); } catch(e){ return; }
  for (const el of els){ el.dataset.on=1; try { const d=await (await fetch(el.dataset.lottie)).json(); const an=L.loadAnimation({container:el, renderer:'svg', loop:el.dataset.loop==='1', autoplay:true, animationData:d});
    if (el.dataset.next) an.addEventListener('complete',()=>{ const a=A_()[el.dataset.next]; if (!a) return; an.destroy(); el.dataset.lottie=BLOBURL+a.id; el.dataset.loop='1'; delete el.dataset.next; delete el.dataset.on; mountLotties(); }); } catch(e){} } }
(()=>{ try { let t=null; new MutationObserver(()=>{ if (t) return; t=setTimeout(()=>{ t=null; if (document.querySelector('[data-lottie]:not([data-on])')) mountLotties(); },60); }).observe(document.documentElement,{childList:true,subtree:true}); } catch(e){} })();
/* uploads */
async function animUp(slot, input){ const f=input.files&&input.files[0]; input.value=''; if (!f) return; if (!benchAssets) return toast('Uploading isn’t available in this view');
  const isJson=/json$/i.test(f.type)||/\.json$/i.test(f.name); const isImg=/^image\//.test(f.type); if (!isJson && !isImg && !/^video\//.test(f.type)) return toast('Use a video, a picture, or a Lottie .json');
  if (f.size>20*1024*1024) return toast('Over 20 MB — export a shorter or smaller clip');
  if (isJson){ try { const j=JSON.parse(await f.text()); if (!j.layers) throw 0; } catch(e){ return toast('That .json isn’t a Lottie animation'); } }
  toast('Uploading…'); try { const r=await benchAssets.upload(f, isJson?{type:'application/json'}:(f.type?undefined:{type:'video/mp4'})); const old=A_()[slot]; if (old) (S.animOld ||= []).push({...old, slot, replacedOn:TODAY}); A_()[slot]={id:r.id, t:isJson?'lottie':isImg?'img':'video', at:TODAY}; commit({skipXp:true}); toast('🎬 Live — it plays automatically'); }
  catch(e){ toast(e&&e.code==='quota_or_state'?'Out of storage — remove a clip first':'Upload failed — try again'); } }
function animDel(slot){ const a=A_()[slot]; if (!a) return; (S.animOld ||= []).push({...a, slot, replacedOn:TODAY}); delete A_()[slot]; commit({skipXp:true}); toast('Removed — back to the built-in art'); }
function animPrompt(slot){ const s=ANIM_SLOTS.find(x=>x[0]===slot); if (!s) return; let m=document.getElementById('anp'); if(!m){ m=document.createElement('div'); m.id='anp'; m.addEventListener('click',e=>{ if(e.target===m) m.remove(); }); document.body.appendChild(m); }
  m.className='modal'; m.innerHTML=`<div class="card ci-card"><div class="row between"><span class="tag">Prompt · ${esc(s[1])}</span><button class="x" onclick="document.getElementById('anp').remove()" aria-label="Close">✕</button></div>
    <div class="help keep note" style="margin:6px 0 8px">Source image: <b>${ANIM_SRC[s[3]][0]} ${ANIM_SRC[s[3]][1]}</b>. Paste this into Runway, Kling or Pika with that image.</div>
    <textarea id="anpT" class="inp" readonly style="width:100%;box-sizing:border-box;min-height:150px;font-size:13px;line-height:1.45">${esc(s[4])}</textarea>
    <div class="row" style="gap:8px;margin-top:10px"><button class="btn" style="flex:1;justify-content:center" onclick="animCopy()">Copy prompt</button><button class="btn ghost" style="flex:1;justify-content:center" onclick="document.getElementById('anp').remove();animExport('${s[3]}')">Save ${ANIM_SRC[s[3]][1].toLowerCase()} image</button></div></div>`; }
function animCopy(){ const t=document.getElementById('anpT'); if (!t) return; const v=t.value; try { navigator.clipboard.writeText(v).then(()=>toast('Copied'),()=>{ t.focus(); t.select(); toast('Select all and copy'); }); } catch(e){ t.focus(); t.select(); toast('Select all and copy'); } }
/* source images */
function svgX(svg){ return /^<svg[^>]*xmlns=/.test(svg) ? svg : svg.replace('<svg ','<svg xmlns="http://www.w3.org/2000/svg" '); }
async function svgPng(svg, W, H, bg, fit){ const img=new Image(); img.src='data:image/svg+xml;charset=utf-8,'+encodeURIComponent(svgX(svg)); await img.decode(); const c=document.createElement('canvas'); c.width=W; c.height=H; const x=c.getContext('2d'); x.fillStyle=bg; x.fillRect(0,0,W,H);
  const [w,h]=fit; x.drawImage(img,(W-w)/2,(H-h)/2,w,h); return new Promise(r=>c.toBlob(r,'image/png')); }
async function animExport(kind){ if (!dlLib) return toast('Saving files isn’t available in this view'); let blob;
  try {
    if (kind==='char'){ if (!dbLib) toast('Heads up: your full character art hasn’t loaded, so this is the placeholder'); const lvl=levelFor(computeXP()); blob=await svgPng(avatarSVG(stageOf(lvl),'smile',640,S.evo||{}),1024,1024,'#241a3d',[640,768]); }
    else if (kind==='room'){ const s=roomSVG().replace('<svg viewBox="0 0 360 236" style="','<svg width="1440" height="944" viewBox="0 0 360 236" style="'); blob=await svgPng(s,1600,1040,'#16142a',[1440,944]); }
    else if (kind==='vault'){ blob=await svgPng(vaultArt({hp:1,max:1,pct:1,hits:[]},0).replace(/<rect class="b-lid"[^>]*\/>/,'').replace('<svg ','<svg width="1000" height="750" '),1280,960,'#15161b',[1000,750]); }
    else { blob=await svgPng(wyrmArt({hp:1,need:2,max:2,pct:1,hits:[]},0).replace(/<g class="w-smoke">.*?<\/g>/,'').replace('<svg ','<svg width="1000" height="750" '),1280,960,'#0f1a15',[1000,750]); }
    await dlLib.save({filename:`tega-${kind}.png`, data:blob}); toast('Saved — upload it to the video tool'); }
  catch(e){ if (e&&e.code==='declined') return; toast('Couldn’t make the image — try again'); } }
function animStudio(){ const n=Object.keys(A_()).length, groups=[['Character','char'],['Room','room'],['Bosses','vault'],['','wyrm']];
  const row=([base,name0,where])=>{ const isC=CHAR_BASE.includes(base), slot=isC?akey(base,formNow()):base, a=A_()[slot], fb=isC&&!a?clipFor(base):null, name=isC?`Form ${formNow()} · ${name0.replace(/^Character · /,'')}`:name0;
    return `<div class="an-row"><div class="an-t"><b>${a?'✅':fb?'↩️':'◻️'} ${esc(name)}</b><small>${esc(where)}${a?` · ${a.t==='lottie'?'Lottie':a.t==='img'?'picture · app-animated':'video'} · ${nice(a.at)}${a.cut?' · ✂️ cut out':''}`:fb?' · using your earlier clip':''}</small></div>
    <div class="an-act"><button class="btn ghost sm" onclick="animPrompt('${base}')">Prompt</button><label class="btn sm" style="cursor:pointer">${a?'Replace':'Upload'}<input type="file" accept="video/mp4,video/webm,video/quicktime,image/png,image/jpeg,image/webp,application/json,.json" style="display:none" onchange="animUp('${slot}',this)"></label>${a?`<button class="x" onclick="animDel('${slot}')" aria-label="Remove ${esc(name)}">✕</button>`:''}</div></div>`; };
  const body=`<div class="an-steps"><div><b>1</b>Save a source image</div><div><b>2</b>Runway, Kling or Pika: image + prompt → MP4</div><div><b>3</b>Upload it here</div></div>
    <div class="an-src">${Object.entries(ANIM_SRC).filter(([k])=>k==='char').map(([k,[ic,l]])=>`<button onclick="animExport('${k}')"><span>${ic}</span>${l}</button>`).join('')}</div>
    <div class="stack" style="gap:6px;margin-top:12px">${ANIM_SLOTS.filter(x=>x[3]==='char').map(row).join('')}</div>
    <div class="help keep" style="margin-top:10px"><b>Out of video credits?</b> Upload a still picture to any idle or room slot — the app animates it for you (floating, glow, coins, smoke, dust, hits and defeat). Bosses also take a Lottie .json from LottieFiles. Clips stay muted and loop; anything you haven’t uploaded keeps the built-in animation.</div>`;
  return `<div class="card sec" style="padding:4px 18px">${infold('anims','🎬 Character clips',`${CHAR_BASE.filter(b=>clipFor(b)).length}/${CHAR_BASE.length}`,body)}</div>`; }

/* ===================== World map v2 · b130 ===================== */
const WM_LAND=[
 [[-166,68.8],[-162,70.2],[-156.5,71.3],[-150,70.4],[-141,69.6],[-135,69.4],[-128,70.2],[-121,69.6],[-115,68.6],[-108,68.3],[-100,67.8],[-95,68.2],[-90,68.8],[-85,69.5],[-82,68.2],[-81.5,66],[-86,64],[-90,63.8],[-93.5,61],[-94.5,58.7],[-92.5,57],[-88,56],[-82.5,55],[-82,52.5],[-79.5,51.5],[-78.5,54.5],[-77,58],[-78,60.5],[-77.5,62.4],[-74,62.3],[-70,61],[-67,58.4],[-64.5,60.3],[-61.5,56.5],[-57.5,54],[-55.7,52],[-59,48.5],[-64.5,48.5],[-66,44.8],[-64,45.5],[-61,45.6],[-63.5,44.5],[-66,43.8],[-70.5,43.1],[-70,41.7],[-74,40.6],[-75.5,38.8],[-76.3,37],[-75.7,35.3],[-77.8,34],[-80.9,32.1],[-81.4,30.5],[-80.1,26.8],[-80.4,25.2],[-81.8,26],[-82.8,28],[-83.6,29.9],[-85.4,29.7],[-88,30.5],[-89.6,29.3],[-91.5,29.5],[-94.5,29.5],[-97.2,27.8],[-97.5,25],[-97.8,22.3],[-96,19.2],[-94.5,18.2],[-91.5,18.5],[-90.5,21],[-87.2,21.5],[-87.5,18.4],[-88.3,16],[-86,15.9],[-83.3,15],[-83.5,11.5],[-81.8,9],[-79.6,9.5],[-77.4,8.7],[-77.8,7.4],[-78.5,8.2],[-80.4,7.4],[-82.7,8.3],[-85.7,10],[-87.5,13],[-91.4,13.9],[-94,16],[-96.5,15.7],[-101,17.3],[-105.5,20],[-105.3,21.6],[-106,23],[-109,25.8],[-111.2,27.9],[-112.8,30],[-114.7,31.6],[-113,28.5],[-111.5,26],[-110,24],[-109.5,23.1],[-111.5,24.5],[-112.2,26],[-114.2,28],[-115.7,30],[-117.1,32.5],[-118.5,34],[-120.6,34.6],[-121.9,36.6],[-122.5,37.8],[-123.8,39.8],[-124.3,42],[-124,46.2],[-124.7,48.4],[-123,49],[-127.5,50.5],[-130.5,54],[-133,57],[-137,58.8],[-141,60],[-146,61],[-150,59.5],[-152,57.5],[-157,56.5],[-162,55],[-164.5,54.5],[-158,58.5],[-162,60],[-165,61.5],[-166,63.5],[-161,64.5],[-166.5,65.4],[-168,65.5]],
 [[-90,72],[-85,73.5],[-80,73.7],[-73,72],[-68,70.5],[-66,67],[-62,66.5],[-64,63.5],[-68,62.2],[-72.5,64],[-78,64.5],[-74,66.5],[-73,68.5],[-80,70],[-88,70.5]],
 [[-120,71],[-110,73],[-100,73.5],[-95,74.5],[-80,76],[-75,79],[-70,82.5],[-85,83],[-95,81],[-110,78],[-120,76],[-125,74],[-117,70.5]],
 [[-73,78],[-68,76],[-61,76],[-57,74.5],[-55,71],[-53,68],[-51,64],[-48,61],[-43.5,59.8],[-41,62],[-39,65.5],[-33,68],[-26,69.5],[-22,71],[-21.5,74],[-19,77],[-20,80],[-30,83],[-45,83],[-60,82],[-70,80]],
 [[-24,65.5],[-22,66.4],[-18,66.2],[-15,66.3],[-13.6,65.2],[-15,64.3],[-18.5,63.4],[-22.5,63.8]],
 [[-77.3,8.6],[-75.5,10.8],[-72,12],[-70,12.2],[-67,10.6],[-62,10.7],[-60.5,8.5],[-58,6.5],[-54,5.6],[-51.5,4.2],[-50,1.8],[-49.5,0],[-47.5,-0.8],[-44.5,-2.5],[-41,-2.9],[-38.5,-3.8],[-35.2,-5.5],[-34.9,-8],[-37,-11],[-39,-14.5],[-39,-17.8],[-40.8,-22],[-43.5,-23],[-46.5,-24],[-48.5,-26.5],[-48.7,-28.6],[-50.5,-31],[-53,-33.7],[-55.5,-34.8],[-58.4,-34.5],[-57,-36.5],[-57.7,-38.3],[-62,-39],[-62.3,-41],[-65,-42.5],[-64.5,-45],[-67.5,-46.5],[-66,-48],[-68.5,-50.5],[-68.5,-52.5],[-71,-54.5],[-74,-52.5],[-75.5,-48.5],[-74.5,-44],[-73.5,-40],[-73.6,-37],[-71.6,-33],[-71.4,-28.5],[-70.4,-23],[-70.3,-18.4],[-71.5,-17],[-75.2,-15.3],[-76.4,-13],[-78.2,-10],[-79.8,-7],[-81.2,-5.3],[-80,-2.5],[-80.5,-0.5],[-80,1],[-78.8,1.8],[-77.8,4],[-77.4,6.5],[-77.9,7.3]],
 [[-5.6,36],[-7.4,37.2],[-8.9,37],[-8.8,38.7],[-9.5,38.8],[-8.9,40.5],[-8.8,42],[-9.3,43],[-8,43.7],[-5,43.5],[-1.8,43.4],[-1.2,46],[-2.2,47.2],[-4.6,48],[-1.6,48.7],[-1.4,49.7],[0.2,49.5],[1.6,50.9],[3,51.3],[4.2,52],[4.8,53],[7,53.6],[8.6,53.9],[8.6,55.5],[8.2,56.8],[10.5,57.7],[10.6,56.2],[10,55],[11,54.1],[12.5,54.4],[14.5,54],[18.5,54.6],[21,55.2],[21,56.8],[23.7,57],[24.3,57.9],[23.4,59.2],[28,59.6],[29.8,60],[26,60.4],[22.9,59.8],[21.4,60.6],[21.4,62.5],[23.8,64.2],[25.5,65],[22,65.8],[21,64.5],[19.5,63.5],[17.5,62.2],[17.3,60.6],[18.8,60],[18.2,59.3],[16.5,58],[16.5,56.5],[14.3,55.5],[12.9,55.5],[12.5,56.3],[11.8,57.7],[11,59],[10.5,59.5],[9.6,59],[8,58.1],[6.6,58.1],[5.6,58.9],[5,60.5],[5,62],[6.5,62.6],[8.5,63.5],[10.5,64.5],[12.5,66],[14.5,67.8],[16,68.5],[18,69.7],[21,70.2],[24,71],[27,71],[30,70],[33,69.4],[36,69],[41,67.4],[38.5,66],[34.8,65.9],[34.5,64.5],[37,63.8],[40.5,64.6],[44,66.5],[44.2,68.3],[46,68.2],[53.5,68.8],[58,68.6],[60,69.5],[64.5,69.5],[68,68.5],[69,72.8],[73.5,71],[80,72.5],[83,71],[86.5,74],[95,76],[104,77.5],[113,76],[113.5,73.5],[120,73],[128,72.5],[131,71],[140,72.4],[150,71.5],[160,69.7],[170,69.9],[180,69],[180,65],[178.5,62.5],[173,61.5],[170,60],[164,59.9],[163,57.8],[162,56],[160,53.2],[156.7,51],[156,53],[155.5,57],[156.8,57.8],[160.5,60.3],[158,61.8],[154,59.2],[149,59.3],[144,59.3],[141,58.4],[137.5,54],[141.4,52.5],[140.5,48.5],[138.5,46.7],[135,43.5],[131.5,42.6],[130,42.3],[129.6,37],[129.4,35.4],[127.4,34.7],[126.4,34.5],[126.5,36.9],[125.3,37.7],[124.7,39.6],[122,40.5],[121.2,40.9],[121.8,39],[118.5,39.2],[117.6,38.4],[118.9,37.4],[120.8,37.8],[122.5,37.2],[120.3,36],[119.2,34.8],[120.8,32.6],[121.9,30.8],[121.4,28.5],[119.6,26],[118,24.5],[115,22.7],[113.5,22.2],[110.5,21.2],[110.3,20.3],[108.7,21.6],[106.6,20.3],[105.7,18.8],[107,17],[108.8,15.3],[109.3,12.5],[109,11.3],[106.8,10.3],[104.8,8.6],[104.9,10.4],[102.9,11.8],[100.9,12.7],[100,13.3],[99.2,10],[100.4,7.3],[101.3,6.9],[103.4,4.8],[103.5,1.4],[101.3,2.8],[100.4,5.5],[98.3,8.2],[98.6,10],[97.7,16.5],[94.6,16],[94.3,18.5],[92.4,20.6],[91.7,22.4],[90,21.8],[88,21.6],[86.9,20.9],[85,19.3],[82.2,16.6],[80.3,15.5],[80.1,13],[79.8,10.3],[78.2,8.9],[77.5,8],[76.5,8.9],[75.8,11.2],[74.7,13.5],[73.4,16.4],[72.8,19],[72.6,21.4],[70.5,20.9],[69,22.4],[70.4,22.9],[68.2,23.7],[67,24.8],[66.6,25.4],[64.6,25.2],[61.6,25.2],[57.4,25.7],[56.9,27.1],[54.7,26.6],[51.6,27.9],[50.1,30.2],[48,30],[48.6,28.1],[49.5,26.6],[50.8,24.8],[51.6,25.3],[51.6,24.2],[54,24.1],[56.4,26.4],[56.6,24.4],[58.6,23.6],[59.8,22.4],[57.8,19],[55.4,17.4],[52.2,16],[48.6,14],[45,12.8],[43.5,12.7],[42.7,16],[41.2,19.6],[38.9,22.5],[37.6,24.8],[35.3,28],[34.6,29.5],[34.2,31.3],[35,33],[35.9,35.4],[36.2,36.6],[34.6,36.8],[32.5,36.1],[30.5,36.3],[28,36.8],[27.2,37.9],[26.3,38.9],[26.6,40.2],[28.8,41],[26,40.8],[24.4,40.9],[23,40.4],[22.6,39.5],[23.3,38],[22.8,36.5],[21.7,36.8],[21.1,38.3],[20.2,39.6],[19.4,40.4],[19.4,41.8],[18.5,42.5],[16,43.5],[14.5,45.2],[13.6,45.8],[12.3,45.3],[12.4,44.2],[13.6,43.5],[14.7,42.1],[16.1,41.4],[18.5,40.2],[17,39],[16.6,38],[15.7,37.9],[16.2,38.9],[15.6,40],[14.4,40.6],[12.4,41.7],[10.5,42.9],[10.2,43.9],[8.7,44.4],[7.5,43.8],[6.2,43.1],[4.6,43.4],[3.1,43.1],[3.2,41.9],[0.8,41],[0,39.4],[-0.3,38.4],[-0.7,37.6],[-2.1,36.7],[-4.4,36.7]],
 [[-180,65],[-180,68.8],[-174,67.2],[-171,66.3],[-173,64.4]],
 [[52,71.5],[55,73.5],[59,75.8],[68,76.8],[60,74],[56,71]],
 [[-5.9,35.8],[-2,35.1],[1.3,36.6],[4.5,36.9],[8.6,36.9],[10.3,37.3],[11.1,36.8],[10.2,35.3],[11.1,33.3],[15.2,32.3],[18.5,30.5],[20,31],[20,32.2],[23.1,32.6],[25.2,31.6],[29,30.9],[31,31.6],[32.3,31.3],[32.6,29.9],[33.5,27.2],[35.5,23.9],[37.2,21],[38.4,18],[39.7,15.2],[41.2,14.5],[43.2,11.5],[44.6,10.4],[48,11.2],[51.2,11.8],[51,10.4],[49.5,6.8],[47.9,4.5],[45.6,2],[43,-0.4],[41,-2],[39.5,-4.6],[38.8,-6.5],[39.4,-8],[40.5,-10.5],[40.6,-14.2],[39.5,-16.8],[35.5,-21],[35.5,-24],[32.9,-25.9],[32.6,-28.6],[30.9,-30.3],[28.2,-32.8],[25.7,-34],[22.6,-33.9],[20,-34.8],[18.4,-34],[17.9,-31.5],[16.3,-28.6],[15.2,-26.6],[14.4,-22.7],[13,-19],[11.8,-17.3],[12,-13.7],[13.6,-12],[13.1,-9.5],[12.2,-6.1],[12,-4.8],[9.6,-2],[9.3,0.3],[9.8,2.6],[9.5,3.9],[8.5,4.6],[6.7,4.3],[5,5.6],[3.4,6.4],[1.5,6.1],[-2,4.8],[-4,5.2],[-7.5,4.4],[-9.4,5.4],[-11.2,6.8],[-13.2,8.9],[-15,10.9],[-16.7,12.4],[-17.2,14.7],[-16.4,16.5],[-16.2,20],[-17,21],[-14.9,24.3],[-13.5,27.6],[-11.4,28],[-9.7,30],[-9.8,32.2],[-6.8,34.1]],
 [[49.3,-12],[50.4,-15.5],[49.8,-17.5],[48.5,-21.5],[47.1,-24.9],[45.3,-25.5],[43.7,-23.5],[43.4,-21],[44.4,-17],[46.4,-15.8],[48,-13.5]],
 [[-5.7,50],[-3,50.6],[1.4,51.2],[1.7,52.6],[0.2,53.4],[-0.5,54.4],[-1.6,55.6],[-2.1,57.1],[-1.8,57.7],[-4,57.6],[-3.1,58.6],[-5,58.6],[-5.8,57.5],[-5.6,56.3],[-5,55],[-4.6,54.8],[-3.2,54.9],[-3.4,54],[-3,53.4],[-4.6,53.2],[-4.1,52.3],[-5.2,51.7],[-3.4,51.4]],
 [[-6,52.2],[-6.2,53.9],[-5.6,54.5],[-6.2,55.2],[-7.5,55.3],[-8.6,54.4],[-10,54],[-9.9,52.2],[-10.3,51.6],[-8.2,51.6]],
 [[130.9,34],[132.5,35.4],[135.5,35.6],[136.8,37.2],[138.5,37.6],[140,39.5],[140,41.2],[141.6,41.3],[141.9,39],[141,37],[140.7,35.7],[139.7,34.9],[138.5,34.6],[136.8,34.4],[135.1,33.6],[133,34.3],[131.5,33.6]],
 [[129.6,33.5],[131,33.9],[131.8,32],[131,31],[130.2,31.3],[129.8,32.7]],
 [[140,41.5],[141,43.2],[141.6,45.4],[143.5,44.2],[145.5,43.3],[143.3,42],[141.2,42.4]],
 [[142,46],[143.2,47],[142.6,49.5],[143.2,52.5],[142.6,54.3],[141.8,52.8],[142,49]],
 [[120.1,23],[121,25.2],[121.9,24.9],[120.8,22]],
 [[108.7,19],[110.5,20.1],[111,19.6],[109.6,18.2]],
 [[79.8,6.2],[79.9,9.8],[81.2,8.6],[81.8,7],[80.5,5.9]],
 [[120,18.5],[122.3,18.4],[122.2,16],[124,13],[122,13.8],[120.6,14.3],[119.8,16.3]],
 [[122,7],[124,8],[125.5,9.6],[126.6,7.3],[125.5,5.8],[124,6.4]],
 [[109,1.5],[110,-1.5],[111,-3],[114,-3.6],[116.4,-3.5],[116.5,-1],[117.9,1],[119,5],[117.2,7],[115.5,5.3],[113,3.2],[111.3,2.2],[109.6,2]],
 [[95.3,5.6],[97.5,5.2],[100.4,2.3],[103.5,-0.5],[106,-3],[106,-5.9],[104.5,-5.8],[102,-4],[100.5,-1.6],[98.5,1.8]],
 [[105.2,-6.8],[106.5,-6],[110.5,-6.9],[114.5,-7.7],[114.4,-8.6],[110,-8.2],[106.4,-7.4]],
 [[119.5,-5.5],[119.6,-3],[118.8,-2.6],[120.9,1.3],[124.9,1.6],[122,0.7],[121.3,-1.9],[123.4,-4],[121.3,-4.7]],
 [[131,-1.4],[134.2,-0.9],[137,-1.5],[141,-2.6],[145.5,-4.5],[147.5,-6],[147.8,-8.1],[150,-10.6],[146,-8.1],[143.5,-9],[141,-9.1],[138.5,-8.4],[137.8,-5.5],[135,-4.4],[132.8,-4],[132,-2.7]],
 [[113.4,-22],[114.2,-26],[115,-29.5],[115.6,-33.6],[117.9,-35.1],[121.5,-33.8],[124,-33],[126,-32.3],[129,-31.6],[131.3,-31.5],[134.2,-32.6],[135.6,-34.9],[137.8,-35.8],[139.6,-36.2],[140.6,-38],[143.5,-38.8],[146.3,-39.1],[147.9,-37.9],[150,-37.4],[150.8,-34.6],[152.9,-31],[153.6,-28.3],[153.2,-25.4],[150.8,-22.6],[149.3,-21.2],[146.4,-18.9],[145.4,-15],[143.6,-14.2],[142.5,-10.7],[141.6,-12.9],[141.5,-15.8],[140.6,-17.6],[139.2,-17.4],[136.8,-15.9],[135.8,-14.3],[136.9,-12.3],[132.6,-11.5],[131,-12.2],[129.4,-14.9],[127.7,-14.3],[125,-14.6],[123.5,-16.8],[121.3,-19.5],[118.8,-20.3],[116.7,-20.6]],
 [[144.6,-40.7],[148.3,-40.9],[148,-43.2],[146.9,-43.6],[145.2,-42.2]],
 [[172.7,-34.4],[174.8,-36.8],[176,-37.6],[178.5,-37.7],[177,-39.3],[176.8,-40.2],[175.2,-41.6],[174.6,-39.5],[173.8,-39.1],[174.6,-37.1]],
 [[172.7,-40.5],[174.2,-41.3],[173.3,-43],[171.2,-44.5],[170.6,-45.9],[169.3,-46.6],[166.5,-46],[166.7,-45],[168.3,-44],[170.5,-42.8]],
 [[-84.9,21.9],[-82.6,23],[-80,23.1],[-77.5,21.8],[-74.3,20.1],[-77.7,19.9],[-78.7,21.6],[-81.5,22.2],[-83.8,22.2]],
 [[-74.4,19.8],[-72.8,19.9],[-70,19.7],[-68.4,18.6],[-70.5,18.2],[-72.8,18.1],[-74.3,18.4]]];
const WM_WATER=[
 [[28,41.2],[28.6,43.4],[30,45.8],[32.5,45.5],[33.5,44.5],[36.5,45.2],[38.2,47],[39.5,47.1],[37.5,46],[38,44.6],[40,43.4],[41.6,41.6],[39,41],[35.5,42],[33,42],[31,41.2]],
 [[47,44.8],[49,46.5],[52.5,46.9],[53.2,45],[51.3,44.4],[52.7,42],[53.9,40.6],[53.8,38.5],[53.8,37],[50.4,37.2],[49,38.3],[49.5,40.4],[48.5,41.8],[47.5,43]],
 [[-92,46.7],[-89.5,48],[-86,48.8],[-84.8,47],[-87.5,46.5]],
 [[-87.8,41.6],[-87.2,44.5],[-86.3,45.9],[-85,45.8],[-86.4,44.2],[-86.5,42.2]],
 [[-84,45.9],[-81.6,45.5],[-80.6,44.6],[-81.7,43.3],[-82.4,43],[-82.5,44.3],[-83.4,45.5]],
 [[-83.4,41.7],[-82,42.1],[-79,42.9],[-79.3,42.5],[-81.5,41.6]],
 [[-79.8,43.3],[-76.3,43.5],[-76.4,44.1],[-79.4,43.7]]];
const WM_GEO={chi:[-87.63,41.88],nyc:[-74.0,40.71],ind:[-86.16,39.77],la:[-118.24,34.05],mia:[-80.19,25.76],lon:[-0.13,51.51],par:[2.35,48.86],mil:[9.19,45.46]};
const WM_CC={chi:'US',nyc:'US',ind:'US',la:'US',mia:'US',lon:'GB',par:'FR',mil:'IT'};
const WM_COL={chi:'#22d3ee',nyc:'#f5c542',ind:'#f97316',la:'#ff6b9a',mia:'#2dd4bf',lon:'#ef4444',par:'#a78bfa',mil:'#34d399'};
const WM_VIEWS={world:[10,10,350,140],usa:[54,36,62,38.75],eur:[166,29,36,22.5]};
const wmX=([lon,lat])=>[+(lon+180).toFixed(2), +(90-lat).toFixed(2)];
const wmPath=pts=>'M'+pts.map(p=>wmX(p).join(' ')).join('L')+'Z';
var wmLandD=null, wmWaterD=null, wmView=null, wmTw=null;
function wmPaths(){ if (!wmLandD){ wmLandD=WM_LAND.map(wmPath).join(''); wmWaterD=WM_WATER.map(wmPath).join(''); } return [wmLandD, wmWaterD]; }
function wmHav(a,b){ const R=3958.8, r=x=>x*Math.PI/180, dLa=r(b[1]-a[1]), dLo=r(b[0]-a[0]); const h=Math.sin(dLa/2)**2+Math.cos(r(a[1]))*Math.cos(r(b[1]))*Math.sin(dLo/2)**2; return 2*R*Math.asin(Math.sqrt(h)); }
function wmTrips(z){ const ds=[...z.days].sort(); let n=0, prev=null; for (const d of ds){ if (!prev || daysBetween(prev,d)>2) n++; prev=d; } return n; }
function wmStats(W){ const open=Object.values(W).filter(z=>z.open), away=open.filter(z=>!z.home);
  const trips=away.reduce((a,z)=>a+wmTrips(z),0), miles=away.reduce((a,z)=>a+wmTrips(z)*2*wmHav(WM_GEO.chi,WM_GEO[z.k]),0), days=away.reduce((a,z)=>a+z.n_,0);
  return {cities:open.length, countries:new Set(open.map(z=>WM_CC[z.k])).size, trips, miles:Math.round(miles/100)*100, days}; }
function wmArc(a,b){ const [x1,y1]=wmX(a), [x2,y2]=wmX(b), dx=x2-x1, dy=y2-y1, d=Math.hypot(dx,dy), mx=(x1+x2)/2, my=(y1+y2)/2; return `M${x1} ${y1} Q${(mx+dy*0.18).toFixed(2)} ${(my-d*0.32).toFixed(2)} ${x2} ${y2}`; }
function wmFs(w){ return +(w/(w>150?40:28)).toFixed(3); }
function wmSvg(W){ const [land,water]=wmPaths(), V=wmView||(wmView=WM_VIEWS.usa.slice()), fs=wmFs(V[2]), Z=Object.values(W), open=Z.filter(z=>z.open);
  const grat=[...Array(25)].map((_,i)=>`<path d="M${i*15} 0V180"/>`).join('')+[...Array(13)].map((_,i)=>`<path d="M0 ${i*15}H360"/>`).join('');
  const arcs=open.filter(z=>!z.home).map(z=>{ const d=wmArc(WM_GEO.chi,WM_GEO[z.k]); return `<path d="${d}" class="wm2-arc" style="--c:${WM_COL[z.k]}"/><g class="wm2-plane"><path d="M-1 -.55L1.1 0L-1 .55L-.55 0Z" fill="#fff" class="wm2-sc" transform="scale(${fs*.55})"/><animateMotion dur="${5+wmHav(WM_GEO.chi,WM_GEO[z.k])/900}s" repeatCount="indefinite" rotate="auto" path="${d}"/></g>`; }).join('');
  const glow=open.map(z=>{ const [x,y]=wmX(WM_GEO[z.k]); return `<circle cx="${x}" cy="${y}" r="${z.home?9:5+z.lvl}" fill="url(#wm2g)"/>`; }).join('');
  const pins=Z.map(z=>{ const [x,y]=wmX(WM_GEO[z.k]), sel=wmSel===z.k;
    if (!z.open) return `<g class="wm2-fog" onclick="toast('🌫️ Undiscovered — a real trip unlocks it')"><circle cx="${x}" cy="${y}" r="${fs*.9}" class="wm2-sc-r" data-k=".9"/><text x="${x}" y="${y+fs*.35}" class="wm2-q" font-size="${fs*.9}">?</text></g>`;
    return `<g class="wm2-pin ${sel?'sel':''} ${z.done?'done':''}" data-k="${z.k}" data-n="${z.n_}" onclick="wmPick('${z.k}')" style="--c:${WM_COL[z.k]}">${z.home?`<circle cx="${x}" cy="${y}" r="${fs*1.4}" class="wm2-pulse wm2-sc-r" data-k="1.4"/>`:''}<circle cx="${x}" cy="${y}" r="${fs*(.42+z.lvl*.08)}" class="wm2-dot wm2-sc-r" data-k="${.42+z.lvl*.08}"/>
      <text x="${x}" y="${y-fs*.95}" class="wm2-lab" font-size="${fs*.78}">${esc(z.n)}${z.done?' ★':''}</text><text x="${x}" y="${y+fs*1.55}" class="wm2-lv" font-size="${fs*.55}">LV ${z.lvl}</text></g>`; }).join('');
  return `<svg viewBox="${V.join(' ')}" class="wm2-svg" id="wm2svg" preserveAspectRatio="xMidYMid meet" role="img" aria-label="World map of your travels">
    <defs><radialGradient id="wm2g"><stop offset="0" stop-color="#fff"/><stop offset=".55" stop-color="#fff" stop-opacity=".55"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></radialGradient>
      <mask id="wm2m" maskUnits="userSpaceOnUse" x="-20" y="-20" width="400" height="220"><rect x="-20" y="-20" width="400" height="220" fill="#000"/>${glow}</mask>
      <pattern id="wm2dots" width=".7" height=".7" patternUnits="userSpaceOnUse"><circle cx=".35" cy=".35" r=".13" fill="#9fe7d0" opacity=".35"/></pattern>
      <linearGradient id="wm2sea" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#0a1b2b"/><stop offset="1" stop-color="#0c2638"/></linearGradient></defs>
    <rect x="-40" y="-40" width="440" height="260" fill="url(#wm2sea)"/>
    <g class="wm2-grat">${grat}</g>
    <path d="${land}" class="wm2-land"/><path d="${land}" fill="url(#wm2dots)"/>
    <g mask="url(#wm2m)"><path d="${land}" class="wm2-lit"/></g>
    <path d="${water}" class="wm2-water"/>
    <g class="wm2-fx" aria-hidden="true">${[[40,30],[150,60],[260,22],[320,90],[90,120]].map(([x,y],i)=>`<g class="wm2-cloud" style="animation-delay:-${i*9}s"><rect x="${x}" y="${y}" width="14" height="3" fill="#cfe8ff" opacity=".18"/><rect x="${x+3}" y="${y-2}" width="8" height="2" fill="#cfe8ff" opacity=".18"/></g>`).join('')}${[...Array(26)].map((_,i)=>`<rect class="wm2-spark" x="${(i*53)%360}" y="${(i*37)%180}" width=".9" height=".9" fill="#9fe7d0" style="animation-delay:-${(i*.37).toFixed(2)}s"/>`).join('')}</g>
    ${arcs}${pins}</svg>`; }
function wmApply(V){ const s=document.getElementById('wm2svg'); if (!s) return; s.setAttribute('viewBox',V.map(n=>n.toFixed(3)).join(' ')); const fs=wmFs(V[2]);
  s.querySelectorAll('.wm2-sc-r').forEach(c=>c.setAttribute('r',fs*(+c.dataset.k)));
  s.querySelectorAll('.wm2-pin').forEach(g=>{ const d=g.querySelector('.wm2-dot'), x=+d.getAttribute('cx'), y=+d.getAttribute('cy'), [lab,lv]=g.querySelectorAll('text'); lab.setAttribute('y',y-fs*.95); lab.setAttribute('font-size',fs*.78); lv.setAttribute('y',y+fs*1.55); lv.setAttribute('font-size',fs*.55); });
  s.querySelectorAll('.wm2-fog text').forEach(t=>{ const c=t.previousElementSibling; t.setAttribute('font-size',fs*.9); t.setAttribute('y',+c.getAttribute('cy')+fs*.35); });
  s.querySelectorAll('.wm2-sc').forEach(p=>p.setAttribute('transform',`scale(${fs*.55})`));
  const pins=[...s.querySelectorAll('.wm2-pin')].sort((a,b)=>(b.classList.contains('sel')-a.classList.contains('sel'))||(+b.dataset.n-+a.dataset.n)), placed=[];
  for (const g of pins){ const d=g.querySelector('.wm2-dot'), x=+d.getAttribute('cx'), y=+d.getAttribute('cy'), hit=placed.some(([a,b])=>Math.abs(a-x)<fs*4.2&&Math.abs(b-y)<fs*2.2); g.classList.toggle('nolab',hit); if (!hit) placed.push([x,y]); } }
function wmGo(to){ const from=(wmView||WM_VIEWS.usa).slice(), t0=performance.now(), D=650; cancelAnimationFrame(wmTw);
  const ease=t=>t<.5?4*t*t*t:1-Math.pow(-2*t+2,3)/2;
  const step=now=>{ const t=Math.min(1,(now-t0)/D), e=ease(t); wmView=from.map((v,i)=>v+(to[i]-v)*e); wmApply(wmView); if (t<1) wmTw=requestAnimationFrame(step); };
  if (window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches){ wmView=to.slice(); wmApply(wmView); return; } wmTw=requestAnimationFrame(step); }
function wmRegion(k){ wmReg=k; document.querySelectorAll('.wm2-chips button').forEach(b=>b.classList.toggle('on',b.dataset.k===k)); wmGo(WM_VIEWS[k]); }
function wmPick(k){ wmSel=k; document.querySelectorAll('.wm2-pin').forEach(g=>g.classList.toggle('sel',g.dataset.k===k)); const [x,y]=wmX(WM_GEO[k]), w=k==='lon'||k==='par'||k==='mil'?26:30, h=w/1.6; wmGo([x-w/2,y-h/2,w,h]); const el=document.getElementById('wm2city'); if (el) el.outerHTML=wmCity(world()); }
var wmReg='usa';
function wmCity(W){ const z=W[wmSel]||W.chi, nx=ZLV.find(l=>l>z.n_), prev=[...ZLV].reverse().find(l=>l<=z.n_)||0, pct=nx?(z.n_-prev)/(nx-prev):1, first=[...z.days].sort()[0];
  return `<div class="wm2-city" id="wm2city" style="--c:${WM_COL[z.k]}"><div class="wm2-ring" style="--p:${Math.round(pct*100)}"><span>${z.ic}</span><b class="num">${z.lvl}</b></div>
    <div class="wm2-ci"><div class="row between" style="gap:6px"><b style="font-size:18px">${esc(z.n)}</b>${z.done?'<span class="chip" style="background:var(--gold);color:#1a1200">Cleared</span>':''}</div>
      <div class="wm2-cs"><span><b class="num">${z.n_}</b> days</span><span><b class="num">${z.jobs}</b> jobs</span><span><b class="num">${z.nights}</b> nights out</span>${!z.home&&z.n_?`<span><b class="num">${wmTrips(z)}</b> trips</span>`:''}</div>
      <div class="sub" style="font-size:11.5px">${first?`First here ${nice(first)} ’${first.slice(2,4)}`:''}${nx?` · ${nx-z.n_} more day${nx-z.n_===1?'':'s'} to Lv ${z.lvl+1}`:' · max level'}</div>
      <div class="wm2-qs">${z.quests.map(([t,ok])=>`<span class="${ok?'on':''}">${ok?'✓':'○'} ${esc(t)}</span>`).join('')}</div></div></div>`; }
function wmPassport(W){ const Z=Object.values(W).filter(z=>!z.home);
  return `<div class="card sec"><div class="hdr"><h2>Passport</h2><span class="sub">${Z.filter(z=>z.open).length}/${Z.length} stamps</span></div><div class="pp-grid">${Z.map(z=>{ const first=[...z.days].sort()[0], rot=(hashN(z.k)%17)-8;
    return z.open?`<button class="pp-st" style="--c:${WM_COL[z.k]};--r:${rot}deg" onclick="wmPick('${z.k}');document.getElementById('wm2svg')?.scrollIntoView({behavior:'smooth',block:'center'})"><span class="pp-ic">${z.ic}</span><b style="${z.n.length>9?'font-size:9.5px;letter-spacing:.06em':''}">${esc(z.n.toUpperCase())}</b><small>${first?parseD(first).toLocaleDateString('en-US',{month:'short',year:'numeric'}).toUpperCase():''}</small><i>${WM_CC[z.k]}</i></button>`
      :`<div class="pp-st lock" style="--r:${rot}deg"><span class="pp-ic">🌫️</span><b>???</b><small>NOT YET</small></div>`; }).join('')}</div></div>`; }
function wmCard(W){ const S2=wmStats(W);
  return `<div class="card sec wm2"><div class="wm2-head"><div><span class="tag">World</span><div class="wm2-big"><b class="num">${S2.cities}</b>/${ZONES.length} cities · <b class="num">${S2.countries}</b> countries</div></div><div class="wm2-mini"><span><b class="num">${S2.miles.toLocaleString()}</b> mi flown</span><span><b class="num">${S2.days}</b> days away</span></div></div>
    <div class="wm2-frame">${wmSvg(W)}<div class="wm2-chips">${[['world','🌎 World'],['usa','🇺🇸 USA'],['eur','🇪🇺 Europe']].map(([k,l])=>`<button data-k="${k}" class="${wmReg===k?'on':''}" onclick="wmRegion('${k}')">${l}</button>`).join('')}</div></div>
    ${wmCity(W)}</div>${(setTimeout(()=>wmApply(wmView||WM_VIEWS.usa),0),'')}`; }
function vWorld(){ const W=world(), F=factions();
  return wmCard(W)+wmPassport(W)+`<div class="card sec"><div class="hdr"><h2>Reputation</h2><span class="sub">${F.list.filter(f=>repTier(f.rep).i>=1).length} friendly or better</span></div>
    <div class="stack" style="gap:10px">${[F.one, ...F.list.filter(f=>f.jobs).slice(0,8), F.dc].map(f=>`<div class="facr"><b>${esc(f.n)}</b>${repBar(f.rep)}</div>`).join('')}</div></div>`+vJourney(); }

