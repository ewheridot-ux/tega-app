/* ===================== character ===================== */
// Three evolution paths. At every level from 2 up you pick ONE piece; picks stack.
const PATHS = { M:{name:'Model',icon:'📸',color:'#e5e7eb'}, E:{name:'Engineer',icon:'⚙️',color:'#22d3ee'}, D:{name:'Datum',icon:'🔥',color:'#f4c84a'} };
const INK='#0b0b10';
const SILVER='#d9dde3', SILVER_DK='#8d94a0', GOLD='#f4c84a', GOLD_DK='#b8891a', CYAN='#22d3ee';
const chainSVG = (metal, dk, drop=16) => `<g>${[...Array(13)].map((_,i)=>{const t=i/12;const x=74+t*52;const y=160+Math.sin(t*Math.PI)*drop;return `<ellipse cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" rx="3.2" ry="2.2" fill="${metal}" stroke="${INK}" stroke-width="1.3" transform="rotate(${(t-0.5)*60} ${x.toFixed(1)} ${y.toFixed(1)})"/>`;}).join('')}</g>`;
const crossSVG = (metal, dk, iced=false) => `<g transform="translate(100 182)"><rect x="-1.8" y="-6" width="3.6" height="16" rx="1" fill="${metal}" stroke="${INK}" stroke-width="1.2"/><rect x="-6" y="-2" width="12" height="3.6" rx="1" fill="${metal}" stroke="${INK}" stroke-width="1.2"/><line x1="0" y1="-6" x2="0" y2="-8" stroke="${dk}" stroke-width="1"/>${iced?`<g fill="#fff" opacity=".9"><circle cx="0" cy="-3" r=".9"/><circle cx="0" cy="1" r=".9"/><circle cx="0" cy="5" r=".9"/><circle cx="-3.5" cy="0" r=".9"/><circle cx="3.5" cy="0" r=".9"/></g>`:''}</g>`;
const studsSVG = (c='#eef4ff') => `<rect x="59" y="92" width="4" height="4" transform="rotate(45 61 94)" fill="${c}" stroke="${INK}" stroke-width=".8"/><rect x="137" y="92" width="4" height="4" transform="rotate(45 139 94)" fill="${c}" stroke="${INK}" stroke-width=".8"/>`;
const grillzSVG = (metal, dk) => `<rect x="90" y="117.5" width="20" height="4.5" rx="1" fill="${metal}" stroke="${INK}" stroke-width=".8"/><g stroke="${dk}" stroke-width=".8"><path d="M93.5 117.5 V122 M97 117.5 V122 M100.5 117.5 V122 M104 117.5 V122 M107 117.5 V122"/></g>`;
const auraSVG = (c, id) => `<defs><radialGradient id="${id}" cx=".5" cy=".45" r=".5"><stop offset="0" stop-color="${c}" stop-opacity=".55"/><stop offset="1" stop-color="${c}" stop-opacity="0"/></radialGradient></defs><circle cx="100" cy="110" r="95" fill="url(#${id})"><animate attributeName="r" values="90;98;90" dur="3s" repeatCount="indefinite"/></circle>`;
// DiceBear-fit cap: low dome following the round head (top ≈ y58), brim on the brow line (≈ y92)
// backwards fitted: low dome, snap strap at the front, brim pokes out behind the head (drawn behind the figure)
const capDB = (c='#111114', c2='#0b0b0e') => `<path d="M36 93 Q38 60 100 56 Q162 60 164 93 Z" fill="${c}" stroke="${INK}" stroke-width="2.5" stroke-linejoin="round"/><path d="M100 56 V86" stroke="#222226" stroke-width="1"/><path d="M62 70 Q80 60 98 59" stroke="#fff" stroke-opacity=".3" stroke-width="2.5" stroke-linecap="round" fill="none"/><path d="M36 93 Q100 86 164 93 L164 97 Q100 90 36 97 Z" fill="${c2}" stroke="${INK}" stroke-width="1.5" stroke-linejoin="round"/><path d="M96 88 L100 95 L104 88 Z" fill="#763900" stroke="${INK}" stroke-width="1.2" stroke-linejoin="round"/><g fill="#8d94a0"><circle cx="90" cy="90.5" r="1.1"/><circle cx="110" cy="90.5" r="1.1"/></g>`;
const capBackDB = (c2='#0b0b0e') => `<path d="M138 74 Q176 62 194 78 Q180 90 144 90 Z" fill="${c2}" stroke="${INK}" stroke-width="2.5" stroke-linejoin="round"/><path d="M150 78 Q172 72 186 79" stroke="#fff" stroke-opacity=".15" stroke-width="1.5" fill="none"/>`;
const studDB = `<rect x="167.5" y="138.5" width="5" height="5" transform="rotate(45 170 141)" fill="#eef4ff" stroke="${INK}" stroke-width=".8"/>`;
const hoopDB = `<circle cx="171" cy="151" r="4.5" fill="none" stroke="${GOLD}" stroke-width="1.8"/>`;
const hudSVG = () => `<g stroke="${CYAN}" fill="none" stroke-width="1" opacity=".85"><rect x="150" y="12" width="38" height="24" rx="3"/><path d="M155 21 H183 M155 26 H176 M155 31 H180"/><circle cx="155" cy="17" r="1.3" fill="${CYAN}"/></g><text x="159" y="18.5" font-size="4.5" fill="${CYAN}" font-family="monospace">FUSION</text>`;
const haloSVG = (c='#e5e7eb') => `<g transform="translate(100 4)"><ellipse rx="34" ry="8" fill="none" stroke="${c}" stroke-width="3.5"/><ellipse rx="34" ry="8" fill="none" stroke="#fff" stroke-width="3.5" pathLength="100" stroke-dasharray="24 76" stroke-linecap="round"><animate attributeName="stroke-dashoffset" from="100" to="0" dur="2s" repeatCount="indefinite"/></ellipse><ellipse rx="34" ry="8" fill="none" stroke="#fff" stroke-width="1" opacity=".5"><animate attributeName="stroke-width" values="1;5;1" dur="1.6s" repeatCount="indefinite"/><animate attributeName="opacity" values=".5;.05;.5" dur="1.6s" repeatCount="indefinite"/></ellipse><g fill="#fff">${[[-44,-6,0],[42,-10,.5],[8,-16,1],[-20,10,1.5],[30,6,.8]].map(([x,y,d])=>`<path transform="translate(${x} ${y})" d="M0 -5 l1.4 3.6 3.6 1.4 -3.6 1.4 -1.4 3.6 -1.4 -3.6 -3.6 -1.4 3.6 -1.4z"><animate attributeName="opacity" values="0;1;0" dur="1.8s" begin="${d}s" repeatCount="indefinite"/><animateTransform attributeName="transform" type="scale" values=".3;1.2;.3" dur="1.8s" begin="${d}s" repeatCount="indefinite" additive="sum"/></path>`).join('')}</g></g>`;
const capSVG = (c='#111114', c2='#0b0b0e', patch=true) => `<path d="M58 78 Q58 30 100 28 Q142 30 142 78 L138 80 Q130 56 100 54 Q70 56 62 80 Z" fill="${c}" stroke="${INK}" stroke-width="2.5" stroke-linejoin="round"/><path d="M60 78 Q100 70 140 78 L144 86 Q100 78 56 86 Z" fill="${c2}" stroke="${INK}" stroke-width="2.5" stroke-linejoin="round"/><path d="M70 40 Q84 32 98 32" stroke="#fff" stroke-opacity=".35" stroke-width="2.5" stroke-linecap="round" fill="none"/><path d="M100 28 V54" stroke="#222226" stroke-width="1"/>${patch?`<rect x="93" y="40" width="14" height="9" rx="1.5" fill="#fff"/><rect x="95" y="42" width="4" height="5" fill="#1b2b6b"/><rect x="101" y="42" width="4" height="5" fill="#c8102e"/>`:''}`;

// slot order decides stacking: bg → aura → torso → neck → pendant → ears → (face) → eyewear → mouthwear → headwear → crown → fx → filter
const EVO = {
  2:{ M:{slot:'neck',  name:'Silver Cuban link',      svg:()=>chainSVG(SILVER,SILVER_DK)},
      E:{slot:'eyes',  name:'Clear engineer frames',  svg:()=>`<g fill="none" stroke="${INK}" stroke-width="2.4"><rect x="75" y="77" width="20" height="13" rx="4"/><rect x="105" y="77" width="20" height="13" rx="4"/><path d="M95 83 H105"/></g>`},
      D:{slot:'mouth', name:'Single gold tooth',       svg:()=>`<rect x="96.5" y="117.5" width="3.5" height="4.5" rx=".8" fill="${GOLD}" stroke="${GOLD_DK}" stroke-width=".6"/>`} },
  3:{ M:{slot:'pendant',name:'Cross pendant + studs',  svg:()=>crossSVG(SILVER,SILVER_DK)+studsSVG(), dbSvg:()=>crossSVG(SILVER,SILVER_DK), dbEar:()=>studDB},
      E:{slot:'torso', name:'Tech hoodie, circuit stitch', svg:()=>`<path d="M38 240 V190 Q40 162 70 152 L88 146 Q100 160 112 146 L130 152 Q160 162 162 190 V240 Z" fill="#101318" stroke="${INK}" stroke-width="3" stroke-linejoin="round"/><path d="M62 150 Q100 136 138 150 Q130 170 100 172 Q70 170 62 150 Z" fill="#171b22"/><g stroke="${CYAN}" stroke-width="1" fill="none" opacity=".8"><path d="M50 200 H70 V215 H85"/><path d="M150 195 H132 V212 H118"/><circle cx="85" cy="215" r="1.6"/><circle cx="118" cy="212" r="1.6"/><circle cx="50" cy="200" r="1.6"/></g>`},
      D:{slot:'ears',  name:'Diamond studs + gold hoop', svg:()=>studsSVG()+`<circle cx="138" cy="99" r="3.5" fill="none" stroke="${GOLD}" stroke-width="1.6"/>`, dbSvg:()=>studDB+hoopDB} },
  4:{ M:{slot:'torso', name:'Black long-sleeve, contrast stitch', svg:()=>`<path d="M38 240 V190 Q40 162 70 152 L88 146 Q100 160 112 146 L130 152 Q160 162 162 190 V240 Z" fill="#141416" stroke="${INK}" stroke-width="3" stroke-linejoin="round"/><path d="M70 152 Q100 184 130 152" fill="none" stroke="#4a4a52" stroke-width="1.2"/><path d="M58 240 V178 M142 240 V178" stroke="#4a4a52" stroke-width="1" fill="none"/>`},
      E:{slot:'fx',    name:'Holo HUD',               svg:()=>hudSVG(), dbSvg:()=>hudSVG()},
      D:{slot:'neck',  name:'Gold rope chain',         svg:()=>chainSVG(GOLD,GOLD_DK,18)} },
  5:{ M:{slot:'head',  name:'Backwards fitted',        svg:()=>capSVG(), dbSvg:()=>capDB(), dbBack:()=>capBackDB()},
      E:{slot:'eyes',  name:'Carbon visor',            svg:()=>`<path d="M70 76 Q100 70 130 76 L128 90 Q100 96 72 90 Z" fill="#0b0d12" stroke="#4b5563" stroke-width="1.5"/><path d="M76 80 Q100 76 124 80" stroke="${CYAN}" stroke-width="1.2" fill="none" opacity=".9"/>`},
      D:{slot:'mouth', name:'Silver 6-top grillz',     svg:()=>grillzSVG(SILVER,SILVER_DK)} },
  6:{ M:{slot:'eyes',  name:'Rectangular silver shades', svg:()=>`<g><rect x="74" y="77" width="22" height="13" rx="2" fill="#0b0d12" stroke="${INK}" stroke-width="2.2"/><rect x="104" y="77" width="22" height="13" rx="2" fill="#0b0d12" stroke="${INK}" stroke-width="2.2"/><path d="M96 83 H104" stroke="#cfd4dc" stroke-width="1.5"/><path d="M78 80 H90 M108 80 H120" stroke="#fff" stroke-opacity=".25" stroke-width="2"/></g>`},
      E:{slot:'bg',    name:'CAD workshop',            svg:()=>`<rect x="0" y="0" width="200" height="240" rx="28" fill="#0b1220"/><g stroke="${CYAN}" stroke-width=".6" opacity=".35" fill="none">${[...Array(10)].map((_,i)=>`<path d="M${i*22} 0 V240 M0 ${i*26} H200"/>`).join('')}</g><g stroke="${CYAN}" stroke-width="1" fill="none" opacity=".7"><path d="M20 60 L50 45 L80 60 L50 75 Z M50 45 V20 M20 60 V36 L50 20 L80 36 V60"/><circle cx="160" cy="72" r="18"/><path d="M142 72 H178 M160 54 V90"/></g>`},
      D:{slot:'mouth', name:'Gold 6-top grillz',       svg:()=>grillzSVG(GOLD,GOLD_DK)} },
  7:{ M:{slot:'bg',    name:'Runway spotlight',        svg:()=>`<rect x="0" y="0" width="200" height="240" rx="28" fill="#0a0a0c"/><defs><linearGradient id="spot" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff" stop-opacity=".45"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></linearGradient></defs><path d="M80 0 L120 0 L190 240 L10 240 Z" fill="url(#spot)"/>`},
      E:{slot:'torso', name:'Exo-shoulder rig',        svg:()=>`<path d="M38 240 V190 Q40 162 70 152 L88 146 Q100 160 112 146 L130 152 Q160 162 162 190 V240 Z" fill="#14181f" stroke="${INK}" stroke-width="3" stroke-linejoin="round"/><g fill="#2a313c" stroke="${CYAN}" stroke-width="1"><path d="M40 190 Q44 164 70 154 L78 168 Q56 176 52 196 Z"/><path d="M160 190 Q156 164 130 154 L122 168 Q144 176 148 196 Z"/></g><g fill="${CYAN}"><circle cx="60" cy="178" r="1.8"/><circle cx="140" cy="178" r="1.8"/></g>`},
      D:{slot:'pendant',name:'Iced-out cross',          svg:()=>crossSVG(GOLD,GOLD_DK,true)+studsSVG(), dbSvg:()=>crossSVG(GOLD,GOLD_DK,true), dbEar:()=>studDB} },
  8:{ M:{slot:'filter',name:'Editorial black & white', svg:()=>''},
      E:{slot:'aura',  name:'Neon circuit aura',       svg:()=>auraSVG(CYAN,'auE')+`<g stroke="${CYAN}" stroke-width="1" fill="none" opacity=".6"><path d="M20 120 H40 V140 H30"/><path d="M180 100 H160 V84 H170"/><circle cx="30" cy="140" r="1.5"/><circle cx="170" cy="84" r="1.5"/></g>`},
      D:{slot:'bg',    name:'Chicago skyline, gold hour', svg:()=>`<defs><linearGradient id="skyD" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#1b1340"/><stop offset="1" stop-color="#6b3a1a"/></linearGradient></defs><rect x="0" y="0" width="200" height="240" rx="28" fill="url(#skyD)"/><g fill="#0f0a24" opacity=".9"><rect x="8" y="150" width="14" height="60"/><rect x="26" y="110" width="18" height="100"/><rect x="48" y="138" width="12" height="72"/><rect x="140" y="128" width="16" height="82"/><rect x="160" y="96" width="22" height="114"/><rect x="186" y="146" width="10" height="64"/></g><g fill="${GOLD}" opacity=".8"><rect x="30" y="118" width="3" height="3"/><rect x="36" y="134" width="3" height="3"/><rect x="164" y="104" width="3" height="3"/><rect x="172" y="120" width="3" height="3"/><rect x="166" y="140" width="3" height="3"/></g>`} },
  9:{ M:{slot:'aura',  name:'Platinum aura',           svg:()=>auraSVG('#e5e7eb','auM')},
      E:{slot:'fx',    name:'Cyber eye glint',         svg:()=>`<circle cx="115" cy="84" r="4" fill="none" stroke="${CYAN}" stroke-width="1.2"><animate attributeName="r" values="4;5.5;4" dur="1.6s" repeatCount="indefinite"/></circle><path d="M119 84 H128" stroke="${CYAN}" stroke-width="1"/>`},
      D:{slot:'aura',  name:'Gold aura',               svg:()=>auraSVG(GOLD,'auD')} },
  10:{M:{slot:'crown', name:'Platinum halo — cover star', svg:()=>haloSVG(), dbSvg:()=>`<g transform="translate(0 20)">${haloSVG()}</g>`},
      E:{slot:'crown', name:'Gear halo',               svg:()=>`<g transform="translate(100 22)" fill="none" stroke="${CYAN}" stroke-width="2"><circle r="14"/>${[...Array(8)].map((_,i)=>`<path d="M0 -14 V-19" transform="rotate(${i*45})"/>`).join('')}<circle r="5" fill="${CYAN}" opacity=".5"/><animateTransform attributeName="transform" type="rotate" from="0 100 22" to="360 100 22" dur="12s" repeatCount="indefinite"/></g>`},
      D:{slot:'crown', name:'The crown',               svg:()=>`<g transform="translate(100 24)"><defs><clipPath id="crownClip"><path d="M-30 6 L-22 -14 L-10 0 L0 -18 L10 0 L22 -14 L30 6 Z"/><rect x="-30" y="4" width="60" height="7"/></clipPath></defs><path d="M-30 6 L-22 -14 L-10 0 L0 -18 L10 0 L22 -14 L30 6 Z" fill="${GOLD}" stroke="${GOLD_DK}" stroke-width="1.5"/><rect x="-30" y="4" width="60" height="7" fill="${GOLD}" stroke="${GOLD_DK}" stroke-width="1.5"/><g clip-path="url(#crownClip)"><rect x="-8" y="-24" width="7" height="40" fill="#fff" opacity=".75" transform="skewX(-25)"><animateTransform attributeName="transform" type="translate" values="-48 0;48 0" dur="2.2s" repeatCount="indefinite" additive="sum"/></rect><rect x="-4" y="-24" width="3" height="40" fill="#fff" opacity=".5" transform="skewX(-25)"><animateTransform attributeName="transform" type="translate" values="-48 0;48 0" dur="2.2s" begin=".15s" repeatCount="indefinite" additive="sum"/></rect></g><path d="M-30 6 L-22 -14 L-10 0 L0 -18 L10 0 L22 -14 L30 6 Z" fill="none" stroke="#fff" stroke-width="1" opacity=".3"><animate attributeName="opacity" values=".2;.8;.2" dur="2.2s" repeatCount="indefinite"/></path>${[[-22,-14,'#ef4444',0],[0,-18,CYAN,.4],[22,-14,'#ef4444',.8]].map(([x,y,c,d])=>`<circle cx="${x}" cy="${y}" r="2.5" fill="${c}"><animate attributeName="r" values="2.5;3.8;2.5" dur="1.5s" begin="${d}s" repeatCount="indefinite"/><animate attributeName="fill" values="${c};#fff;${c}" dur="1.5s" begin="${d}s" repeatCount="indefinite"/></circle><path transform="translate(${x} ${y})" d="M0 -5 l1.2 3.3 3.3 1.2 -3.3 1.2 -1.2 3.3 -1.2 -3.3 -3.3 -1.2 3.3 -1.2z" fill="#fff"><animate attributeName="opacity" values="0;1;0" dur="1.5s" begin="${d}s" repeatCount="indefinite"/></path>`).join('')}</g>`} },
};
// Resolve equipped pieces for a level given picks {level: 'M'|'E'|'D'}; later levels override the same slot.
function equipped(level, picks, extra){
  const slots = {};
  for (let l=2; l<=level; l++){ const p = picks[l]; if (p && EVO[l]?.[p]) slots[EVO[l][p].slot] = EVO[l][p]; }
  if (extra) slots[extra.slot] = extra;
  return slots;
}
/* ---------- DiceBear mode (adventurer style, drawn in the browser, our gear layered on top) ---------- */
let dbLib = null, dbLoadState = 'idle', dbSeq = 0; // dbLib = {createAvatar, style}
const DB_SEED = 'tega';
const DB_HAIR = [...Array(19)].map((_,i)=>'short'+String(i+1).padStart(2,'0')).concat([...Array(26)].map((_,i)=>'long'+String(i+1).padStart(2,'0')));
const DB_LOOK = { // what you can cycle through yourself
  hair:  {label:'Hair',  list: DB_HAIR, def:'short16'},
  brows: {label:'Brows', list: [...Array(15)].map((_,i)=>'variant'+String(i+1).padStart(2,'0')), def:'variant09'},
  eyes:  {label:'Eyes',  list: [...Array(26)].map((_,i)=>'variant'+String(i+1).padStart(2,'0')), def:'variant12'},
  mouth: {label:'Mouth', list: [...Array(30)].map((_,i)=>'variant'+String(i+1).padStart(2,'0')), def:'variant26'},
};
function dbLook(){ const L = S.dbLook || {}; return Object.fromEntries(Object.entries(DB_LOOK).map(([k,v])=>[k, v.list.includes(L[k]) ? L[k] : v.def])); }
let prefsRef = null;
function dbLookStep(k, d){ const v = DB_LOOK[k]; const cur = dbLook()[k]; const i = (v.list.indexOf(cur) + d + v.list.length) % v.list.length; S.dbLook = {...dbLook(), [k]: v.list[i]}; commit({skipXp:true}); if (prefsRef) prefsRef.set({dbLook:S.dbLook, evo:S.evo||{}, updatedAt:Date.now()}).catch(()=>{}); }
// off-mood faces: tired / sad / focused get their own eyes & mouth; your chosen look is used for smile / neutral / hype
const DB_MOOD = { focused:{eyes:'variant11', mouth:'variant09'}, tired:{eyes:'variant17', mouth:'variant05'}, sad:{eyes:'variant03', mouth:'variant16'} };
const DB_GLASSES = {'Clear engineer frames':'variant02','Carbon visor':'variant04','Rectangular silver shades':'variant01'};
// Dominant path for a build → gives each route its own background, frame colour and default shirt
function pathTheme(level, picks, extra){
  const n = {M:0,E:0,D:0};
  for (let l=2; l<=level; l++){ const p = picks[l]; if (p && n[p]!==undefined) n[p]++; }
  if (extra){ const k = Object.keys(EVO[level]||{}).find(k=>EVO[level][k]===extra); if (k) n[k]++; }
  const top = Object.entries(n).sort((a,b)=>b[1]-a[1])[0];
  const k = top[1] ? top[0] : null;
  const T = {
    M:{ frame:'#cfd4dc', shirt:'#f4f4f2', shirtLine:'#d6d6d2',
        bg:(id)=>`<defs><linearGradient id="pbg${id}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#2b2d33"/><stop offset="1" stop-color="#101114"/></linearGradient><radialGradient id="pspot${id}" cx=".5" cy=".1" r=".7"><stop offset="0" stop-color="#fff" stop-opacity=".22"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></radialGradient></defs><rect x="0" y="0" width="200" height="240" rx="28" fill="url(#pbg${id})"/><rect x="0" y="0" width="200" height="240" rx="28" fill="url(#pspot${id})"/>` },
    E:{ frame:CYAN, shirt:'#161a22', shirtLine:'#22d3ee',
        bg:(id)=>`<rect x="0" y="0" width="200" height="240" rx="28" fill="#0b1324"/><g stroke="${CYAN}" stroke-width=".6" opacity=".22" fill="none">${[...Array(9)].map((_,i)=>`<path d="M${i*25} 0 V240 M0 ${i*30} H200"/>`).join('')}</g>` },
    D:{ frame:GOLD, shirt:'#f6efe2', shirtLine:GOLD_DK,
        bg:(id)=>`<defs><linearGradient id="pbg${id}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#2a1230"/><stop offset="1" stop-color="#5a2e12"/></linearGradient><radialGradient id="pglow${id}" cx=".5" cy=".85" r=".6"><stop offset="0" stop-color="${GOLD}" stop-opacity=".35"/><stop offset="1" stop-color="${GOLD}" stop-opacity="0"/></radialGradient></defs><rect x="0" y="0" width="200" height="240" rx="28" fill="url(#pbg${id})"/><rect x="0" y="0" width="200" height="240" rx="28" fill="url(#pglow${id})"/>` },
  };
  return k ? {key:k, count:top[1], ...T[k]} : {key:null, count:0, frame:INK, shirt:'#f2f2f0', shirtLine:'#d6d6d2', bg:()=>null};
}
// Path frames — build up in four stages as more levels go to that path (1–2 · 3–5 · 6–8 · all 9)
function frameSVG(th, id){
  if (!th.key) return '';
  const n = th.count, st = n>=9 ? 4 : n>=6 ? 3 : n>=3 ? 2 : 1;
  const R = (inset, rx, extra='') => `<rect x="${inset}" y="${inset}" width="${200-inset*2}" height="${240-inset*2}" rx="${rx}" fill="none" ${extra}/>`;
  if (th.key==='M'){ // editorial silver → platinum
    let out = R(4, 25, `stroke="#cfd4dc" stroke-width="${st>=4?2.5:1.5}"`);
    if (st>=2) out += R(8, 22, `stroke="#fff" stroke-width=".8" opacity=".7"`);
    if (st>=3) out += `<g stroke="#fff" stroke-width="1.6" fill="none" stroke-linecap="round"><path d="M14 30 V18 Q14 14 18 14 H30 M170 14 H182 Q186 14 186 18 V30 M14 210 V222 Q14 226 18 226 H30 M170 226 H182 Q186 226 186 222 V210"/></g>`;
    if (st>=4) out += `<defs><linearGradient id="plat${id}" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#fff"/><stop offset=".5" stop-color="#9aa3b2"/><stop offset="1" stop-color="#fff"/></linearGradient></defs>${R(4,25,`stroke="url(#plat${id})" stroke-width="3"`)}<rect x="4" y="4" width="192" height="232" rx="25" fill="none" stroke="#fff" stroke-width="4" pathLength="100" stroke-dasharray="18 82" stroke-linecap="round"><animate attributeName="stroke-dashoffset" from="100" to="0" dur="2.6s" repeatCount="indefinite"/></rect><rect x="4" y="4" width="192" height="232" rx="25" fill="none" stroke="#fff" stroke-width="2.5" pathLength="100" stroke-dasharray="8 92" stroke-linecap="round" opacity=".8"><animate attributeName="stroke-dashoffset" from="0" to="100" dur="3.4s" repeatCount="indefinite"/></rect><rect x="4" y="4" width="192" height="232" rx="25" fill="none" stroke="#fff" stroke-width="1" opacity=".5"><animate attributeName="stroke-width" values="1;6;1" dur="2s" repeatCount="indefinite"/><animate attributeName="opacity" values=".5;.05;.5" dur="2s" repeatCount="indefinite"/></rect><g fill="#fff">${[[18,14,0],[182,226,.7],[182,14,1.4],[18,226,.35],[100,8,1.05],[100,232,1.75]].map(([x,y,d],i)=>`<path transform="translate(${x} ${y})" d="M0 -6 l1.6 4.4 4.4 1.6 -4.4 1.6 -1.6 4.4 -1.6 -4.4 -4.4 -1.6 4.4 -1.6z"><animate attributeName="opacity" values="0;1;0" dur="2.1s" begin="${d}s" repeatCount="indefinite"/><animateTransform attributeName="transform" type="scale" values=".4;1.3;.4" dur="2.1s" begin="${d}s" repeatCount="indefinite" additive="sum"/></path>`).join('')}</g>`;
    return out;
  }
  if (th.key==='E'){ // circuit trace that lights up around the border
    const pct = Math.round(n/9*100);
    let out = R(5, 24, `stroke="${CYAN}" stroke-width="1.2" opacity=".25"`);
    out += R(5, 24, `stroke="${CYAN}" stroke-width="${st>=3?2.2:1.6}" pathLength="100" stroke-dasharray="${pct} 100" stroke-linecap="round"`);
    if (st>=2) out += `<g fill="${CYAN}"><circle cx="100" cy="5" r="2.2"/><circle cx="195" cy="120" r="2.2"/><circle cx="100" cy="235" r="2.2"/><circle cx="5" cy="120" r="2.2"/></g>`;
    if (st>=3) out += `<g stroke="${CYAN}" stroke-width="1" fill="none" opacity=".8"><path d="M5 60 H14 V72 M195 60 H186 V72 M5 180 H14 V168 M195 180 H186 V168"/></g><g fill="${CYAN}"><circle cx="14" cy="72" r="1.5"/><circle cx="186" cy="72" r="1.5"/><circle cx="14" cy="168" r="1.5"/><circle cx="186" cy="168" r="1.5"/></g>`;
    if (st>=4) out += `<rect x="5" y="5" width="190" height="230" rx="24" fill="none" stroke="#fff" stroke-width="2" pathLength="100" stroke-dasharray="6 94" stroke-linecap="round" opacity=".9"><animate attributeName="stroke-dashoffset" from="100" to="0" dur="3s" repeatCount="indefinite"/></rect>`;
    return out;
  }
  // D — gold bezel that gets jeweled
  let out = R(4, 25, `stroke="${GOLD}" stroke-width="${st>=2?3:1.5}"`);
  if (st>=2) out += R(7, 22, `stroke="${GOLD_DK}" stroke-width=".9"`);
  if (st>=3) out += `<g>${[[18,18],[182,18],[18,222],[182,222]].map(([x,y],i)=>`<circle cx="${x}" cy="${y}" r="3.2" fill="${i%2?CYAN:'#ef4444'}" stroke="${GOLD_DK}" stroke-width="1">${st>=4?`<animate attributeName="r" values="3.2;5.5;3.2" dur="1.6s" begin="${i*0.4}s" repeatCount="indefinite"/><animate attributeName="fill" values="${i%2?CYAN:'#ef4444'};#fff;${i%2?CYAN:'#ef4444'}" dur="1.6s" begin="${i*0.4}s" repeatCount="indefinite"/>`:''}</circle>`).join('')}</g>`;
  if (st>=4){
    const gem = (x,y,i) => `<rect x="${x-.4}" y="${y-.4}" width="3.4" height="3.4" transform="rotate(45 ${x+1.3} ${y+1.3})" fill="#fff"><animate attributeName="opacity" values=".15;1;.15" dur="1.8s" begin="${(i*0.06).toFixed(2)}s" repeatCount="indefinite"/></rect>`;
    let k = 0;
    out += `<g>${[...Array(10)].map((_,i)=>gem(34+i*14,2.6,k++)).join('')}${[...Array(11)].map((_,i)=>gem(194.8,44+i*15,k++)).join('')}${[...Array(10)].map((_,i)=>gem(160-i*14,234.8,k++)).join('')}${[...Array(11)].map((_,i)=>gem(2.6,194-i*15,k++)).join('')}</g>`;
    out += `<rect x="4" y="4" width="192" height="232" rx="25" fill="none" stroke="#fff" stroke-width="4" pathLength="100" stroke-dasharray="16 84" stroke-linecap="round"><animate attributeName="stroke-dashoffset" from="100" to="0" dur="2.4s" repeatCount="indefinite"/></rect><rect x="4" y="4" width="192" height="232" rx="25" fill="none" stroke="${GOLD}" stroke-width="5" pathLength="100" stroke-dasharray="10 90" stroke-linecap="round" opacity=".9"><animate attributeName="stroke-dashoffset" from="0" to="100" dur="3.2s" repeatCount="indefinite"/></rect><rect x="4" y="4" width="192" height="232" rx="25" fill="none" stroke="${GOLD}" stroke-width="1" opacity=".6"><animate attributeName="stroke-width" values="1;7;1" dur="1.8s" repeatCount="indefinite"/><animate attributeName="opacity" values=".6;.05;.6" dur="1.8s" repeatCount="indefinite"/></rect>`;
  }
  return out;
}
function avatarDB(level, mood, size, eq, picksRef={}, extraRef=null, o={}){
  const look = dbLook(); const m = DB_MOOD[mood] || {};
  const opts = {
    seed: DB_SEED, size: 762, backgroundColor: ['transparent'],
    skinColor: ['763900'], hairColor: ['0e0e0e'], hair: [look.hair], hairProbability: 100,
    eyes: [m.eyes || look.eyes], eyebrows: [look.brows], mouth: [m.mouth || look.mouth],
    featuresProbability: mood==='hype' ? 100 : 0, features: ['blush'],
    glassesProbability: eq.eyes ? 100 : 0, glasses: [DB_GLASSES[eq.eyes?.name] || 'variant02'],
    earringsProbability: 0,
  };
  let raw = '';
  try { raw = dbLib.createAvatar(dbLib.style, opts).toString(); } catch(e){ return null; }
  // keep ids unique per instance, drop the outer <svg> and re-nest it inside our 200×240 frame
  const sfx = 'db' + (++dbSeq);
  raw = raw.replace(/id="([^"]+)"/g, (_,id)=>`id="${id}-${sfx}"`).replace(/url\(#([^)]+)\)/g, (_,id)=>`url(#${id}-${sfx})`).replace(/href="#([^"]+)"/g, (_,id)=>`href="#${id}-${sfx}"`);
  const inner = raw.replace(/^[\s\S]*?<svg[^>]*>/, '').replace(/<\/svg>\s*$/, '');
  // figure box: 216 units wide, centred, from the top of the frame — head lands roughly x 25..175, y 52..174
  const figure = `<svg x="-8" y="0" width="216" height="216" viewBox="0 0 762 762" overflow="visible">${inner}</svg>`;
  const th = pathTheme(level, picksRef, extraRef);
  let bg = eq.bg ? eq.bg.svg() : (th.bg(sfx) || `<rect x="0" y="0" width="200" height="240" rx="28" fill="${level>=5?'#2a1f4a':'#3b2a6b'}"/>`); { const ub=!o.locked && userBg(sfx); if (ub) bg=ub; } if (o.bare) bg='';
  const aura = eq.aura ? eq.aura.svg() : '';
  const torsoSvg = eq.torso ? eq.torso.svg() : `<path d="M38 240 V190 Q40 162 70 152 L88 146 Q100 160 112 146 L130 152 Q160 162 162 190 V240 Z" fill="${th.shirt}" stroke="${INK}" stroke-width="3" stroke-linejoin="round"/><path d="M86 146 Q100 162 114 146" fill="none" stroke="${th.shirtLine}" stroke-width="1.5"/>${th.key==='E'?`<path d="M56 240 V186 M144 240 V186" stroke="${CYAN}" stroke-width="1" opacity=".6"/>`:th.key==='D'?`<path d="M70 152 Q100 184 130 152" fill="none" stroke="${GOLD_DK}" stroke-width="1.2" opacity=".7"/>`:''}`;
  // shirt: full width (shoulders 38..162), dropped so the collar sits just under the chin (~y 174)
  const torso = `<g transform="translate(100 262) scale(0.96) translate(-100 -240)">${torsoSvg}</g>`;
  const neck = eq.neck ? `<g transform="translate(100 199) scale(1.2) translate(-100 -168)">${eq.neck.svg()}</g>` : '';
  const pendant = eq.pendant ? `<g transform="translate(100 216) scale(1.2) translate(-100 -182)">${(eq.pendant.dbSvg||eq.pendant.svg)()}</g>` : '';
  const ear = (eq.ears ? eq.ears.dbSvg() : '') + (eq.pendant?.dbEar && !eq.ears ? eq.pendant.dbEar() : '');
  const mouthGear = eq.mouth && mood!=='tired' && mood!=='sad' ? `<g transform="translate(100 146) scale(1.5) translate(-100 -119.75)">${eq.mouth.svg()}</g>` : '';
  const cap = eq.head ? (eq.head.dbSvg ? eq.head.dbSvg() : `<g transform="translate(100 98) scale(1.55) translate(-100 -84)">${eq.head.svg()}</g>`) : '';
  const crown = eq.crown ? `<g transform="translate(100 18) scale(1.5) translate(-100 0)">${(eq.crown.dbSvg||eq.crown.svg)()}</g>` : '';
  const fx = eq.fx ? (eq.fx.dbSvg ? eq.fx.dbSvg() : `<g transform="translate(7 26)">${eq.fx.svg()}</g>`) : '';
  const behind = eq.head?.dbBack ? eq.head.dbBack() : '';
  const character = `${behind}${figure}${torso}${neck}${pendant}${ear}${mouthGear}${cap}${crown}${fx}`;
  const body = o.locked
    ? `<g opacity=".45">${bg}</g><g opacity=".5">${aura}</g><filter id="sil-${sfx}"><feColorMatrix type="matrix" values="0 0 0 0 0.03  0 0 0 0 0.03  0 0 0 0 0.05  0 0 0 1 0"/></filter><g filter="url(#sil-${sfx})">${character}</g><text x="100" y="135" text-anchor="middle" font-family="Inter, sans-serif" font-weight="700" font-size="44" fill="#fff" opacity=".18">?</text>`
    : `${bg}${aura}${character}`;
  const inner2 = eq.filter ? `<filter id="bw-${sfx}"><feColorMatrix type="saturate" values="0"/><feComponentTransfer><feFuncR type="linear" slope="1.15"/><feFuncG type="linear" slope="1.15"/><feFuncB type="linear" slope="1.15"/></feComponentTransfer></filter><g filter="url(#bw-${sfx})">${body}</g><rect x="4" y="4" width="192" height="232" rx="26" fill="none" stroke="#fff" stroke-width="2"/><text x="100" y="229" text-anchor="middle" font-family="Inter, sans-serif" font-weight="700" font-size="13" fill="#fff" letter-spacing="3">TEGA</text>` : body;
  return `<svg viewBox="0 0 200 240" width="${size}" height="${Math.round(size*1.2)}" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="Level ${level}"><clipPath id="fr-${sfx}"><rect x="0" y="0" width="200" height="240" rx="28"/></clipPath><g clip-path="url(#fr-${sfx})">${inner2}</g>${o.bare?'':(th.key?'':`<rect x="1.5" y="1.5" width="197" height="237" rx="27" fill="none" stroke="${INK}" stroke-width="3"/>`)+frameSVG(th, sfx)}</svg>`;
}
async function loadDiceBear(){
  if (dbLib || dbLoadState==='loading') return;
  dbLoadState = 'loading'; if (!PXA.me) render();
  const sources = [
    ['https://cdn.jsdelivr.net/npm/@dicebear/core@9/+esm', 'https://cdn.jsdelivr.net/npm/@dicebear/adventurer@9/+esm'],
    ['https://unpkg.com/@dicebear/core@9?module', 'https://unpkg.com/@dicebear/adventurer@9?module'],
  ];
  for (const [coreUrl, styleUrl] of sources){
    try {
      const [core, style] = await Promise.all([import(coreUrl), import(styleUrl)]);
      const createAvatar = core.createAvatar; const st = style.default || style;
      if (typeof createAvatar !== 'function') throw new Error('no createAvatar');
      createAvatar(st, {seed:DB_SEED, size:64}).toString(); // smoke test
      dbLib = {createAvatar, style: st}; dbLoadState = 'ready'; render(); return;
    } catch(e){ console.warn('DiceBear load failed from', coreUrl, e); }
  }
  dbLoadState = 'error'; render();
}
function avatarStyleToggle(){
  if (dbLoadState==='idle') setTimeout(loadDiceBear, 0);   // b302: the style library loads when this picker is on screen, not at every start
  const look = dbLook();
  const status = dbLoadState==='loading' ? '<span class="sub">loading art…</span>' : dbLoadState==='error' ? '<span class="sub" style="color:#ef4444">art couldn\'t load — <a href="#" onclick="dbLoadState=\'idle\';loadDiceBear();return false">retry</a></span>' : '';
  if (!dbLib) return `<div class="row" style="gap:6px;align-items:center"><span class="tag">Look</span>${status}</div>`;
  return `<div class="row" style="gap:6px 14px;align-items:center;flex-wrap:wrap"><span class="tag">Look</span>${Object.entries(DB_LOOK).map(([k,v])=>`<span class="row" style="gap:4px;align-items:center;font-size:12px"><span class="sub">${v.label}</span><button class="btn ghost sm" style="padding:2px 8px" onclick="dbLookStep('${k}',-1)">◀</button><span class="num" style="min-width:34px;text-align:center">${v.list.indexOf(look[k])+1}/${v.list.length}</span><button class="btn ghost sm" style="padding:2px 8px" onclick="dbLookStep('${k}',1)">▶</button></span>`).join('')}</div>`;
}

const avatarCache = new Map();
/* ---- b267: your character in PixelLab pixel art — base from your picture, every build piece and mood is a layer ---- */
