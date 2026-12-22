const PXA_ORDER=['torso','neck','pendant','ears','eyes','mouth','head','crown','fx'];
function pxaKey(item){ for (const l in EVO) for (const k in EVO[l]) if (EVO[l][k]===item) return 'L'+l+k; return null; }
const pxaAuraC={};
function pxaAura(c){ if (pxaAuraC[c]) return pxaAuraC[c]; try { const cv=document.createElement('canvas'); cv.width=96; cv.height=116; const x=cv.getContext('2d'); x.fillStyle=c;
    const B=[0,8,2,10,12,4,14,6,3,11,1,9,15,7,13,5]; for (let y=0;y<116;y++) for (let X=0;X<96;X++){ const d=Math.hypot((X-48)/44,(y-58)/52); const a=Math.max(0,1-d)*1.4; if (a>B[(y&3)*4+(X&3)]/16+.08){ x.globalAlpha=Math.min(.55,a*.5); x.fillRect(X,y,1,1); } }
    return pxaAuraC[c]=cv.toDataURL(); } catch(e){ return ''; } }
pxAvatarSVG.n=0;
const PXBG={};
function pxBg(){ if (S.bg==null) return null; const k=String(S.bg); if (PXBG[k]) return PXBG[k]==='…'?null:PXBG[k]; let ub=null; try { ub=userBg('pxb'+k.replace(/\W/g,'')); } catch(e){} if (!ub) return null;
  PXBG[k]='…'; try { const svg=`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 240" width="96" height="115">${ub}</svg>`, img=new Image();
    img.onload=()=>{ try { const a=document.createElement('canvas'); a.width=96; a.height=115; a.getContext('2d').drawImage(img,0,0,96,115); const b=document.createElement('canvas'); b.width=384; b.height=460; const x=b.getContext('2d'); x.imageSmoothingEnabled=false; x.drawImage(a,0,0,384,460); PXBG[k]=b.toDataURL(); } catch(e){ PXBG[k]=null; return; } try { avatarCache.clear(); render(); } catch(e){} };
    img.onerror=()=>{ PXBG[k]=null; }; img.src='data:image/svg+xml;charset=utf-8,'+encodeURIComponent(svg); } catch(e){ PXBG[k]=null; } return null; }
function pxAvatarSVG(level, mood, size, picks, extra, opts){ if (!PXA.me) return null; opts=opts||{};
  const eq=equipped(level, picks||{}, extra), n={M:0,E:0,D:0}; for (let l=2;l<=level;l++){ const p=(picks||{})[l]; if (p&&n[p]!==undefined) n[p]++; }
  if (extra){ const k=pxaKey(extra); if (k) n[k.slice(-1)]++; } const top=Object.entries(n).sort((a,b)=>b[1]-a[1])[0], th=top[1]?top[0]:'0';
  const H=115, im=(src,y,h,extra2)=>src?`<image href="${src}" x="0" y="${y}" width="96" height="${h}" preserveAspectRatio="${extra2||'xMidYMax meet'}"/>`:'';
  let L='';
  if (!opts.bare){ const pb=!opts.locked&&pxBg(); if (pb) L+=`<rect width="96" height="${H}" rx="13" fill="#15122a"/>`+im(pb,0,H,'xMidYMid slice'); else { const bk=eq.bg?pxaKey(eq.bg):null; L+=`<rect width="96" height="${H}" rx="13" fill="#15122a"/>`+im(PXA[bk]||PXA['bg_'+th]||PXA.bg_0, 0, H, 'xMidYMid slice'); } }
  if (eq.aura){ const c=eq.aura.name.includes('Gold')?GOLD:eq.aura.name.includes('Platinum')?'#e5e7eb':CYAN; L+=im(pxaAura(c),0,H,'none'); }
  L+=im(PXA.me, H-96, 96);
  const md={smile:'smile',hype:'hype',focused:'focused',tired:'tired',sad:'sad',happy:'smile'}[mood]; if (md&&PXA['mood_'+md]) L+=im(PXA['mood_'+md], H-96, 96);
  for (const sl of PXA_ORDER){ const it=eq[sl]; if (!it) continue; const k=pxaKey(it); if (k&&PXA[k]) L+=im(PXA[k], H-96, 96); }
  const flt=eq.filter?'filter:grayscale(1) contrast(1.1);':'', lock=opts.locked?'filter:brightness(0);opacity:.45;':'';
  return `<svg viewBox="0 0 96 ${H}" width="${size}" height="${Math.round(size*1.2)}" xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink" role="img" aria-label="Level ${level}" style="${flt}${lock}"><defs><clipPath id="pxac"><rect width="96" height="${H}" rx="13"/></clipPath></defs><g clip-path="url(#pxac)">${L}</g></svg>`; }
/* b442: a new player's portrait is the townsperson they chose at the fire; the drawn portrait is yours */
function lookSVG(size, opts={}){ const L=(S.me&&S.me.look)||'town0', s=PXW[L+'_se_walk']; if (!s) return ''; const n=s.n||1, w=s.w||48, cw=w*.42, cx=w*.29;   // head and shoulders of the first frame, as a background so the rest of the strip takes no room
  return `<svg class="look-av" width="${size}" height="${Math.round(size*(opts.sq?1:1.2))}" viewBox="0 0 10 ${opts.sq?10:12}" preserveAspectRatio="none" style="background:url('${s.src}') ${(cx/(w*n-cw)*100).toFixed(3)}% 0/${(w*n/cw*100).toFixed(2)}% auto no-repeat;image-rendering:pixelated${opts.locked?';filter:brightness(0) opacity(.5)':''}" role="img" aria-label="Your character"></svg>`; }
function avatarSVG(level, mood='neutral', size=160, picks={}, extra=null, opts={}){
  if (typeof S!=='undefined' && S && S.fresh){ const o=lookSVG(size, opts); if (o) return o; }
  if (PXA.me){ const o=pxAvatarSVG(level, mood, size, picks, extra, opts); if (o) return o; }
  const key = dbLib ? `${level}|${mood}|${size}|${JSON.stringify(picks)}|${extra?extra.name:''}|${opts.locked?1:0}${opts.bare?'b':''}|${S.bg??''}|${JSON.stringify(S.dbLook||{})}` : null;
  if (key && avatarCache.has(key)) return avatarCache.get(key);
  const out = avatarSVG_(level, mood, size, picks, extra, opts);
  if (key) { if (avatarCache.size > 600) avatarCache.clear(); avatarCache.set(key, out); }
  return out;
}
function avatarSVG_(level, mood='neutral', size=160, picks={}, extra=null, opts={}){
  const eq = equipped(level, picks, extra);
  if (dbLib) { const out = avatarDB(level, mood, size, eq, picks, extra, opts); if (out) return out; }
  // DiceBear not loaded yet (or couldn't load): themed frame with a soft silhouette
  const th = pathTheme(level, picks, extra), sfx = 'ph' + (++dbSeq);
  let bg = eq.bg ? eq.bg.svg() : (th.bg(sfx) || `<rect x="0" y="0" width="200" height="240" rx="28" fill="${level>=5?'#2a1f4a':'#3b2a6b'}"/>`); { const ub=!opts.locked && userBg(sfx); if (ub) bg=ub; } if (opts.bare) bg='';
  const sil = `<g opacity="${opts.locked?'.08':'.35'}"><ellipse cx="100" cy="118" rx="64" ry="60" fill="#fff"/><path d="M38 240 V200 Q40 170 70 160 L130 160 Q160 170 162 200 V240 Z" fill="#fff"/></g>`;
  const msg = dbLoadState==='error' ? 'art failed to load' : 'loading…';
  return `<svg viewBox="0 0 200 240" width="${size}" height="${Math.round(size*1.2)}" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="Level ${level}"><clipPath id="fr-${sfx}"><rect x="0" y="0" width="200" height="240" rx="28"/></clipPath><g clip-path="url(#fr-${sfx})">${bg}${sil}<text x="100" y="228" text-anchor="middle" font-family="Inter, sans-serif" font-size="11" fill="#fff" opacity=".7">${msg}</text></g>${opts.bare?'':(th.key?'':`<rect x="1.5" y="1.5" width="197" height="237" rx="27" fill="none" stroke="${INK}" stroke-width="3"/>`)+frameSVG(th, sfx)}</svg>`;
}

