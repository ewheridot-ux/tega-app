(()=>{ const st=document.createElement('style'); st.textContent='@layer legacy{.dlg{display:inline-block;background:currentColor;flex:none;vertical-align:middle}'+Object.entries(DLOGO).map(([k,v])=>`.dl-${k}{aspect-ratio:${v.r};-webkit-mask:url(${v.u}) center/contain no-repeat;mask:url(${v.u}) center/contain no-repeat}`).join('')+'}'; document.head.appendChild(st); })();
const dlogo=(k,css)=>`<span class="dlg dl-${k}" role="img" aria-label="Datum" style="${css}"></span>`;
/* ---------- seasons: each season has a theme and one limited background ---------- */
const SEASON_T=[null,{name:'Frost',ic:'❄️',c:'#7fd0ff'},{name:'Bloom',ic:'🌸',c:'#ff8fc7'},{name:'Heat',ic:'☀️',c:'#ff9a3c'},{name:'Harvest',ic:'🍂',c:'#e8a23a'}];
const SEASON_GOAL=1000;
const SEASON_BG={
  1:id=>{ const r=bgRnd(11); let o=bgLin(id,'#dff4ff','#3a6ea8','#9fd3f5'); for(let i=0;i<34;i++){ const x=r()*200,y=r()*240,z=r()*5+3; o+=`<g stroke="#fff" stroke-width="1.2" opacity="${(r()*.5+.4).toFixed(2)}"><path d="M${(x-z).toFixed(1)} ${y.toFixed(1)}h${(2*z).toFixed(1)}M${x.toFixed(1)} ${(y-z).toFixed(1)}v${(2*z).toFixed(1)}M${(x-z*.7).toFixed(1)} ${(y-z*.7).toFixed(1)}l${(1.4*z).toFixed(1)} ${(1.4*z).toFixed(1)}M${(x+z*.7).toFixed(1)} ${(y-z*.7).toFixed(1)}l${(-1.4*z).toFixed(1)} ${(1.4*z).toFixed(1)}"/></g>`; } return o; },
  2:id=>{ const r=bgRnd(23); let o=bgLin(id,'#ffe3f1','#ff7fb8','#ffc2de'); for(let i=0;i<30;i++){ const x=r()*200,y=r()*240,z=r()*7+5; o+=`<ellipse cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" rx="${z.toFixed(1)}" ry="${(z*.55).toFixed(1)}" transform="rotate(${Math.round(r()*180)} ${x.toFixed(1)} ${y.toFixed(1)})" fill="${r()>.5?'#fff':'#ff4f9a'}" opacity="${(r()*.4+.3).toFixed(2)}"/>`; } return o; },
  3:id=>bgLin(id,'#ffd23f','#e8441a','#ff8a1f')+`<circle cx="100" cy="70" r="40" fill="#fff6c9" opacity=".9"/>`+[0,1,2,3,4].map(i=>`<path d="M-10 ${150+i*20} q25 -14 50 0 t50 0 t50 0 t50 0 t50 0" fill="none" stroke="#fff" stroke-width="3" opacity="${.5-i*.07}"/>`).join(''),
  4:id=>{ const r=bgRnd(41); let o=bgLin(id,'#3a1d0b','#b5541a','#7a3410'); for(let i=0;i<26;i++){ const x=r()*200,y=r()*240,z=r()*8+6,c=['#f2b632','#e2711d','#c8451a','#ffd98a'][i%4]; o+=`<path d="M${x.toFixed(1)} ${y.toFixed(1)} q${z.toFixed(1)} ${(-z).toFixed(1)} ${(2*z).toFixed(1)} 0 q${(-z).toFixed(1)} ${z.toFixed(1)} ${(-2*z).toFixed(1)} 0" transform="rotate(${Math.round(r()*360)} ${x.toFixed(1)} ${y.toFixed(1)})" fill="${c}" opacity="${(r()*.4+.5).toFixed(2)}"/>`; } return o; },
};
function qBounds(q){ const [y,n]=q.split('-Q').map(Number), a=`${y}-${pad((n-1)*3+1)}-01`, e=new Date(y,n*3,0); return [a, dkey(e)]; }
function seasonNo(q){ const first=Object.keys(S.days).sort()[0]||TODAY, f=quarterOf(first), [fy,fn]=f.split('-Q').map(Number), [y,n]=q.split('-Q').map(Number); return Math.max(1,(y-fy)*4+(n-fn)+1); }
function seasonXp(q){ const [a,b]=qBounds(q); let x=0; for (const k of Object.keys(S.days)) if (k>=a&&k<=b) x+=dayXpFor(k); return x; }
function season(){ const q=THIS_Q, n=+q.split('-Q')[1], T=SEASON_T[n], [a,b]=qBounds(q), xp=seasonXp(q); return {q, n, no:seasonNo(q), ...T, xp, left:daysBetween(TODAY,b), earned:!!(S.seasonBg||{})[q]}; }
function recordSeason(){ try { const se=season(); let t7=false; try { t7=seasonTrack().tier>=7; } catch(e){} if (!se.earned && (se.xp>=SEASON_GOAL || t7)){ (S.seasonBg ||= {})[se.q]=se.n; setTimeout(()=>{ toast(`${se.ic} Season ${se.no} background earned: ${se.name}`); confetti(); },400); } } catch(e){} }
function seasonCard(){ const se=season(); let T={tier:0,played:0,kills:[]}, SB=null; try { T=seasonTrack(); SB=seasonBoss(); } catch(e){}
  return `<button class="card sec se-card" style="box-shadow:inset 0 3px 0 ${se.c}" onclick="seasonOpen()"><div class="hdr"><h2>${se.ic} Season ${se.no} · ${se.name}</h2><span class="sub">${se.left} day${se.left===1?'':'s'} left ›</span></div>
    <div class="se-row"><div><small>TIER</small><b class="num">${T.tier}/13</b></div><div class="se-pips">${Array.from({length:13},(_,i)=>`<i class="${i<T.tier?'on':''}"></i>`).join('')}</div></div>
    ${SB?`<div class="se-boss">${SB.dead?'💀':SB.ic} <b>${esc(SB.n)}</b><span>${SB.dead?'defeated':SB.hp?`${SB.hits}/${SB.need} key results`:'set goals to summon'}</span></div>`:''}</button>`; }
/* ---------- rival: a shadow levelling at the pace of the 5-year plan ---------- */
const PLAN_DAYS=1826;
function rival(){ const start=Object.keys(S.days).sort()[0]||TODAY, el=Math.max(0,daysBetween(start,TODAY)), top=xpForLevel(MAXLVL), rx=Math.min(top,Math.round(top*el/PLAN_DAYS)), xp=computeXP(), perDay=top/PLAN_DAYS; return {start, xp:rx, lvl:levelFor(rx), mine:xp, diff:xp-rx, days:Math.round(Math.abs(xp-rx)/perDay), perDay:Math.round(perDay)}; }
function shadowPeek(){ const r=rival(), ahead=r.diff>=0, k=n=>n>=1000?(Math.round(n/100)/10)+'k':n, sz=ahead?58:66;
  return `<button class="shpeek ${ahead?'ahead':'behind'}" onclick="event.stopPropagation();stMode='progress';go('evolve')" aria-label="Your Shadow is level ${r.lvl}, ${ahead?`${r.diff} XP behind you`:`${-r.diff} XP ahead of you`}">${avatarSVG(stageOf(r.lvl),'neutral',sz,S.evo||{},null,{locked:true})}<b style="background:${ahead?'var(--good)':'var(--bad)'}">${ahead?'+':'−'}${k(Math.abs(r.diff))}</b></button>`; }
/* b364: side quests are bounties — posted on the Quest Log's board; Today only shows how many are open */
function bountyBoard(k){ const open=openQuests().filter(q=>q.size!=='B'&&!q.mq).reverse(), today=questsDoneOn(k).length;
  return `<div class="bty td1"><div class="bty-h"><b>BOUNTY BOARD</b><span>${open.length} open${today?` · <span class="num">${today}</span> cleared today`:''}</span></div>
    <div class="bty-l">${open.map(q=>questRow(q,k)).join('')||'<div class="bty-e">No bounties up. Post one-off jobs here — small ones pay 5 XP, medium 15.</div>'}</div>
    <button class="bty-post" onclick="gSheetClose();openQuick()">＋ POST A BOUNTY</button></div>`; }
function bountyChip(){ const n=(S.quests||[]).filter(q=>!q.done).length; return n?`<button class="td1 bty-chip" onclick="questLogOpen()">${pxImg('ck_side','px-i')}<b>BOUNTIES · <span class="num">${n}</span></b><i>›</i></button>`:''; }
function homeStrips(){ const parts=[rareBanner(),annBanner()].filter(x=>x&&x.trim());   /* b364: the bank 'landed' notice left Today (Money has it) */ if(!parts.length) return ''; return `<div class="strips ${parts.length>1?'multi':''}">${parts.join('')}</div>`; }
function rivalCard(slim){ const r=rival(), my=levelFor(r.mine), ahead=r.diff>=0, mx=Math.max(r.mine,r.xp,1);
  if (slim) return `<button class="nextup sec" onclick="stMode='progress';go('evolve')" style="box-shadow:inset 3px 0 0 ${ahead?'var(--good)':'var(--bad)'}"><span class="nu-ic">👤</span><span class="nu-t"><b>Shadow · Lv ${r.lvl}</b><small>${ahead?`You’re ${r.diff.toLocaleString('en-US')} XP ahead of your 5-year pace`:`He’s ${(-r.diff).toLocaleString('en-US')} XP ahead · ${r.days} day${r.days===1?'':'s'} to catch up`}</small></span><span class="nu-go">›</span></button>`;
  const line = ahead ? `You’re ${r.diff.toLocaleString('en-US')} XP ahead · about ${r.days} day${r.days===1?'':'s'} of his pace` : `He’s ${(-r.diff).toLocaleString('en-US')} XP ahead · about ${r.days} day${r.days===1?'':'s'} to catch up`;
  const rowb=(lab,xp,col)=>`<div class="row" style="gap:8px;flex-wrap:nowrap;align-items:center;font-size:13px"><span style="width:52px;flex:none" class="sub">${lab}</span><div class="bar" style="flex:1"><b style="width:${Math.max(2,Math.round(xp/mx*100))}%;background:${col}"></b></div><span class="num" style="width:62px;text-align:right;flex:none">${xp.toLocaleString('en-US')}</span></div>`;
  return `<div class="card sec" ${slim?'style="padding:14px 16px"':''}><div class="hdr"><h2>Shadow</h2><span class="sub">Lv ${r.lvl} · ${ahead?'you’re ahead':'he’s ahead'}</span></div>
    <div class="stack" style="gap:6px;grid-template-columns:minmax(0,1fr)">${rowb('You · '+my,r.mine,'var(--fg)')}${rowb('Shadow',r.xp,'var(--muted)')}</div>
    <div class="sub" style="margin-top:8px">${line}</div>${(()=>{ try { const G=ghost(), gm=Math.max(G.me,G.gh,1); return `<div class="tag" style="margin:14px 0 6px">vs ${esc(G.label)}</div><div class="stack" style="gap:6px;grid-template-columns:minmax(0,1fr)">${[['Now',G.me,'var(--fg)'],['Then',G.gh,'var(--muted)']].map(([lab,xp,col])=>`<div class="row" style="gap:8px;flex-wrap:nowrap;align-items:center;font-size:13px"><span style="width:52px;flex:none" class="sub">${lab}</span><div class="bar" style="flex:1"><b style="width:${Math.max(2,Math.round(xp/gm*100))}%;background:${col}"></b></div><span class="num" style="width:62px;text-align:right;flex:none">${xp.toLocaleString('en-US')}</span></div>`).join('')}</div><div class="sub" style="margin-top:6px;color:${G.ahead?'var(--good)':'var(--bad)'}">${G.ahead?`+${G.me-G.gh}`:`−${G.gh-G.me}`} XP vs then</div>`; } catch(e){ return ''; } })()}${slim?'':`<div class="help" style="margin-top:8px">The Shadow is you on schedule: he earns ${r.perDay} XP every day, no days off, and hits Lv ${MAXLVL} exactly five years after your first day (${nice(r.start)}).</div>`}</div>`; }
/* ---------- level-up scene ---------- */
function lvsClose(){ const m=document.getElementById('lvs'); if(!m || Date.now()-(+m.dataset.at||0)<900) return; m.remove(); }
// the level-up shows YOUR character: its level-up clip, else its idle clip, else its last still, else the drawn avatar
function lvsAvatar(stage){ if (!AV_CLIPS) return avatarSVG(stage,'hype',150,S.evo||{}); try { const lu=clipFor('levelup'); if (lu) return animEl(lu,'',{once:1,next:clipFor('char_idle')||undefined});
  const ci=clipFor('char_idle'), rr=ci&&A_()[ci], pst=(rr&&rr.poster)||avCache().poster; if (ci){ const h=animEl(ci,''); if (h) return pst?`<div class="lvs-stack"><img class="anim" src="${pst}" alt="">${h}</div>`:h; }
  const r=ci&&A_()[ci], still=(r&&r.poster)||avCache().poster; if (still) return `<img class="anim" src="${still}" alt="">`; } catch(e){}
  return avatarSVG(stage,'hype',150,S.evo||{}); }
function levelScene(lvl){ pxNeed(); sprPlay('levelup'); try { SFX.play('level'); } catch(e){}
  let m=document.getElementById('lvs'); if(!m){ m=document.createElement('div'); m.id='lvs'; document.body.appendChild(m); }
  const evo=lvl%5===0 && lvl<MAXLVL, ri=ringIdxAt(lvl), bi=bgIdxAt(lvl), stage=stageOf(lvl), un=[];
  if (ri>=0) un.push(`<span class="chip"><i style="display:inline-block;width:10px;height:10px;border-radius:50%;background:${RINGS[ri].css};margin-right:6px;vertical-align:-1px"></i>${esc(RINGS[ri].name)} ring</span>`);
  if (bi>=0) un.push(`<span class="chip">🖼️ ${esc(BGS[bi].name)} background</span>`);
  const top=STATS.map(([k])=>[k,Math.round(+statNow(k)||0)]).sort((a,b)=>b[1]-a[1]);
  m.className='lvs rw td1'; m.onclick=null; m.dataset.at=Date.now(); m.style.setProperty('--rc','#f5c542');
  m.innerHTML=`<div class="rw-in"><h2 class="rw-h">${lvl>=MAXLVL?'MAX LEVEL!':evo?'EVOLVED!':'LEVEL UP!'}</h2>
    <div class="rw-c rw-lvc">${rwCard(3, `<span class="btc-a rw-me">${lvsAvatar(stage)}</span>`, heroName().toUpperCase(), `<b class="rw-tt">${esc(String(titleOf(lvl)).toUpperCase())}</b><small>LV <span class="num">${lvl}</span> · ${top[0][0]} <span class="num">${top[0][1]}</span></small>`, '', 'rw-lv')}</div>
    ${un.length?`<div class="rw-box rw-un">${un.join('')}</div>`:''}
    <p class="rw-q">${esc(pick(lvl>=MAXLVL?['there is no next level. you finished the game. log off.']:evo?['new form unlocked. don’t make it weird.','he evolved. the group chat is not ready.','character development. literally.']:['number went up. that’s the whole plot.','level '+lvl+'. act like you’ve been here before.','ok ok ok. we see you.','he’s him. slightly more than yesterday.'],lvl))}</p>
    <div class="rw-row">${evo&&!(S.evo||{})[stage]?`<button class="rw-go dk" onclick="document.getElementById('lvs').remove();openEvo(${stage})">EVOLVE</button>`:''}<button class="rw-go lvs-go" onclick="lvsClose()">CONTINUE ▶</button></div></div>`;
  confetti(); setTimeout(confetti,500);
}
/* ---------- idle: small movements so he feels alive ---------- */
let idleIv=null;
function idleEmote(mood,isToday,d){ const hr=new Date().getHours(); if(!isToday) return ''; if (hr>=23||hr<5) return `<span class="emote zz" aria-hidden="true"><b>z</b><b>z</b><b>z</b></span>`; if (d&&d.checkin&&!d.top3.some(t=>t.text.trim())) return `<span class="emote dots" aria-hidden="true"><b></b><b></b><b></b></span>`; if (mood==='hype') return `<span class="emote spark" aria-hidden="true"><b>✦</b><b>✦</b><b>✦</b></span>`; return ''; }
function idleTick(){ if (document.hidden || view!=='today' || _swGesture || _swPair || _swBusy) return; /* b303: never mid-swipe (it forces a layout) */ const el=document.querySelector('.hero .avatar>svg'); if(!el) return; const a=['i-tilt','i-hop','i-look','i-nod','i-tilt2'][Math.floor(Math.random()*5)]; el.classList.remove('i-tilt','i-hop','i-look','i-nod','i-tilt2'); void el.getBoundingClientRect(); el.classList.add(a); }
function idleStart(){ if (idleIv || (window.matchMedia&&matchMedia('(prefers-reduced-motion: reduce)').matches)) return; idleIv=setInterval(idleTick,5200); }
/* ---------- the room: fills with what you've actually earned ---------- */
function roomItems(){
  const D=ensureDatum(), ps=D.prototypes, st=dailyStreak(), art=(S.art||[]).slice().sort((a,b)=>a.d<b.d?1:-1), g=gtrStats(), bm=benchMinsByWeek()[THIS_WEEK]||0;
  const posts=fact('posts',...wRange(THIS_WEEK)), badges=BADGES.filter(b=>S.badges[b.key]).length;
  return {ps, st, art, g, bm, posts, badges, artWk:art.filter(a=>isoWeek(a.d)===THIS_WEEK).length, landed:S.money.checks.filter(c=>c.got).length};
}
function roomSVG(mode){
  const R=roomItems(), hr=new Date().getHours(), night=hr>=20||hr<6, dusk=(hr>=17&&hr<20), se=season(), lvl=levelFor(computeXP());
  const sky=night?'#0c1238':dusk?'#ff9966':'#8fd3ff';
  const win=`<g><rect x="18" y="26" width="78" height="66" rx="6" fill="${sky}" stroke="#0d0d12" stroke-width="3"/>${night?`<circle cx="74" cy="46" r="9" fill="#f5edc8"/><circle cx="70" cy="43" r="8" fill="${sky}"/><circle cx="34" cy="40" r="1.2" fill="#fff"/><circle cx="48" cy="62" r="1" fill="#fff"/><circle cx="60" cy="36" r="1" fill="#fff"/>`:`<circle cx="${dusk?70:42}" cy="${dusk?74:46}" r="11" fill="${dusk?'#ffd166':'#fff3a6'}"/>${dusk?'':'<path d="M56 70 q8 -8 16 0 q8 -6 14 0 v6 h-30z" fill="#fff" opacity=".9"/>'}`}<path d="M57 26v66M18 59h78" stroke="#0d0d12" stroke-width="3"/></g>`;
  const frames=[0,1,2].map(i=>{ const a=R.art[i], x=112+i*46, y=[30,22,34][i]; return a?`<g><clipPath id="rf${i}"><rect x="${x+3}" y="${y+3}" width="34" height="42" rx="2"/></clipPath><rect x="${x}" y="${y}" width="40" height="48" rx="3" fill="#f3efe6" stroke="#0d0d12" stroke-width="2.5"/><image href="${BLOBURL}${a.imgs[a.imgs.length-1]}" x="${x+3}" y="${y+3}" width="34" height="42" preserveAspectRatio="xMidYMid slice" clip-path="url(#rf${i})"/></g>`:`<rect x="${x}" y="${y}" width="40" height="48" rx="3" fill="none" stroke="#fff" stroke-width="1.5" stroke-dasharray="4 4" opacity=".22"/>`; }).join('');
  const grill=(x,y,gold)=>`<g transform="translate(${x} ${y})"><path d="M0 0 h18 v7 q-9 5 -18 0z" fill="${gold?'#f5c542':'#4aa3ff'}" stroke="#0d0d12" stroke-width="1.6"/><path d="M4.5 0v8M9 0v9M13.5 0v8" stroke="#0d0d12" stroke-width="1"/></g>`;
  const shelf1=`<path d="M258 62h88" stroke="#0d0d12" stroke-width="4" stroke-linecap="round"/><path d="M258 62h88" stroke="#8a5a2b" stroke-width="2" stroke-linecap="round"/>${R.ps.slice(0,4).map((p,i)=>grill(262+i*21,48,p.status!=='wax'&&p.status!=='failed')).join('')||`<text x="302" y="56" text-anchor="middle" font-size="9" fill="#fff" opacity=".3">?</text>`}`;
  const cup=(x,y)=>`<g transform="translate(${x} ${y})"><path d="M0 0h10v4q0 5 -5 6q-5 -1 -5 -6z" fill="#f5c542" stroke="#0d0d12" stroke-width="1.4"/><path d="M5 10v3M2 14h6" stroke="#0d0d12" stroke-width="1.6"/></g>`;
  const shelf2=`<path d="M258 104h88" stroke="#0d0d12" stroke-width="4" stroke-linecap="round"/><path d="M258 104h88" stroke="#8a5a2b" stroke-width="2" stroke-linecap="round"/>${[...Array(Math.min(6,R.badges))].map((_,i)=>cup(262+i*14,88)).join('')||`<text x="302" y="98" text-anchor="middle" font-size="9" fill="#fff" opacity=".3">?</text>`}`;
  const leaves=Math.min(9,1+Math.floor(R.st/2)), plant=`<g transform="translate(34 196)"><path d="M-12 0h24l-3 22h-18z" fill="#c8552b" stroke="#0d0d12" stroke-width="2.5"/>${[...Array(leaves)].map((_,i)=>{ const h=10+i*7, sdx=i%2?1:-1; return `<path d="M0 ${-h+8} q${sdx*16} ${-10} ${sdx*14} ${-22} q${-sdx*14} 4 ${-sdx*14} 22" fill="${R.st?'#2fbf71':'#6b7a5a'}" stroke="#0d0d12" stroke-width="1.8"/>`; }).join('')}<path d="M0 0v${-(leaves*7+4)}" stroke="#0d0d12" stroke-width="2"/></g>`;
  const guitar=R.g.n?`<g transform="translate(318 132) rotate(8)"><rect x="-2.5" y="0" width="5" height="46" fill="#5a3a1a" stroke="#0d0d12" stroke-width="1.6"/><rect x="-4.5" y="-9" width="9" height="10" rx="2" fill="#2a1a0c" stroke="#0d0d12" stroke-width="1.6"/><path d="M0 40 q-16 2 -15 18 q1 18 15 18 q14 0 15 -18 q1 -16 -15 -18z" fill="${R.g.wk?'#e2711d':'#9a6a3a'}" stroke="#0d0d12" stroke-width="2.2"/><circle cx="0" cy="58" r="4.5" fill="#1a0f06"/><path d="M-1 0v62M1 0v62" stroke="#f3efe6" stroke-width=".5"/></g>`:`<path d="M318 208 v-40 M308 208h20" stroke="#fff" stroke-width="1.5" stroke-dasharray="3 4" opacity=".22"/>`;
  const bust=avatarSVG(stageOf(lvl),moodFor(TODAY),150,S.evo||{},null,{bare:true}).replace(/^<svg[^>]*>/,'').replace(/<\/svg>$/,'');
  const desk=`<rect x="92" y="176" width="176" height="60" rx="4" fill="#8a5a2b" stroke="#0d0d12" stroke-width="3"/><rect x="86" y="170" width="188" height="12" rx="4" fill="#a8733a" stroke="#0d0d12" stroke-width="3"/>`;
  const onDesk=`${R.bm?`<rect x="104" y="158" width="26" height="13" rx="2" fill="#4aa3ff" stroke="#0d0d12" stroke-width="2"/><path d="M134 169l22 -12" stroke="#0d0d12" stroke-width="4" stroke-linecap="round"/><path d="M134 169l22 -12" stroke="#c9ccd4" stroke-width="2" stroke-linecap="round"/>`:''}${R.artWk?`<g transform="translate(206 150) rotate(-6)"><rect width="34" height="22" rx="3" fill="#15151c" stroke="#0d0d12" stroke-width="2"/><rect x="3" y="3" width="28" height="16" rx="1" fill="#ff8fc7"/></g>`:''}${R.posts?`<rect x="250" y="156" width="10" height="16" rx="2" fill="#15151c" stroke="#0d0d12" stroke-width="1.8"/><rect x="252" y="158" width="6" height="10" fill="#22d3ee"/>`:''}`;
  const lamp=`<g transform="translate(96 150)"><path d="M0 20v-18" stroke="#0d0d12" stroke-width="3"/><path d="M-9 0h18l-4 -11h-10z" fill="${night?'#ffe08a':'#c9ccd4'}" stroke="#0d0d12" stroke-width="2"/>${night?'<path d="M-9 0 l-14 22 h46 l-14 -22z" fill="#ffe08a" opacity=".16"/>':''}</g>`;
  const jar=R.landed?`<g transform="translate(232 188)"><rect x="0" y="0" width="22" height="26" rx="4" fill="#bfe9ff" opacity=".35" stroke="#0d0d12" stroke-width="2"/>${[...Array(Math.min(4,R.landed))].map((_,i)=>`<ellipse cx="11" cy="${22-i*5}" rx="8" ry="2.6" fill="#f5c542" stroke="#0d0d12" stroke-width="1"/>`).join('')}</g>`:'';
  const front=`${desk}${jar}<g class="${night?'rm-lamp':''}">${lamp}</g>${onDesk}${roomAmbient(night)}`;
  if (mode==='front') return `<svg class="room-front" viewBox="0 0 360 236" aria-hidden="true">${front}</svg>`;
  return `<svg viewBox="0 0 360 236" style="width:100%;height:auto;display:block;border-radius:18px" role="img" aria-label="Your room"><rect width="360" height="236" fill="${night?'#16142a':'#2a2547'}"/><rect y="150" width="360" height="86" fill="${night?'#0f0d1c':'#1c1830'}"/><path d="M0 150h360" stroke="#0d0d12" stroke-width="3"/><rect x="0" y="144" width="360" height="6" fill="${se.c}" opacity=".5"/>
    ${win}${roomWindowFx(night)}${frames}${shelf1}${shelf2}${guitar}<g class="rm-plant">${plant}</g>
    ${mode==='back'?'':`<svg x="118" y="34" width="124" height="149" viewBox="${PXA.me?'0 0 96 115':'0 0 200 240'}" overflow="hidden"><g class="rm-bust">${bust}</g></svg>`}
    ${mode==='back'?'':front}</svg>`;
}
function vRoom(){
  const R=roomItems(), row=(on,ic,name,sub)=>`<div class="row" style="gap:10px;flex-wrap:nowrap;font-size:13px;${on?'':'opacity:.5'}"><span style="width:22px;text-align:center;flex:none">${on?ic:'🔒'}</span><span style="min-width:0"><b>${on?name:'???'}</b><div class="sub">${sub}</div></span></div>`;
  return `<div class="card sec" style="padding:10px">${roomLive()}</div>
  <div class="card sec"><div class="hdr"><h2>What’s in the room</h2></div>
    <div class="stack" style="gap:10px;grid-template-columns:minmax(0,1fr)">
      ${row(true,'🪟','The window','Shows your real time of day')}
      ${row(R.st>0,'🪴','The plant',R.st?`${R.st} day streak. It grows a leaf every two days and wilts if you break it.`:'Start a streak')}
      ${row(R.art.length>0,'🖼️','Frames on the wall',R.art.length?`Your ${Math.min(3,R.art.length)} newest piece${R.art.length===1?'':'s'} from the art wall`:'Post a piece to the art wall')}
      ${row(R.ps.length>0,'◆','Grillz shelf',R.ps.length?`${R.ps.length} piece${R.ps.length===1?'':'s'}. Blue is wax, gold is cast.`:'Start a Datum piece')}
      ${row(R.badges>0,'🏆','Trophy shelf',R.badges?`${R.badges} badge${R.badges===1?'':'s'}`:'Earn a badge')}
      ${row(R.g.n>0,'🎸','The guitar',R.g.n?(R.g.wk?'Played this week, so it’s polished':'Dusty. Play this week to shine it up.'):'Log a guitar session')}
      ${row(R.landed>0,'🫙','The coin jar',R.landed?`${R.landed} check${R.landed===1?'':'s'} landed`:'Land a check')}
      ${row(R.bm>0,'🕯️','Wax and carver on the desk',R.bm?'You’ve been at the bench this week':'Bench time this week puts tools on the desk')}
      ${row(R.artWk>0,'📱','The iPad',R.artWk?'You posted art this week':'Post art this week')}
      ${row(R.posts>0,'🤳','The phone',R.posts?'You logged a post this week':'Log a post this week')}
      ${(()=>{ let ck=0, ord=0, owe=1; try { ck=mAll().filter(e=>e.t==='job'&&ME.clientRe.test(e.c)&&e.s!=='cancelled').reduce((a,e)=>a+e.days,0); ord=ensureDatum().orders.filter(o=>['deposit','in-production','delivered','closed'].includes(o.status)).length; owe=mOwed(mPipe()); } catch(e){} return row(ck>=25,'🖤',(ME.client+" poster"),ck>=25?`${ck} days on set for ${ME.clientS}`:("25 "+ME.client+" days"))+row(ord>0,'🧾','First Datum receipt, framed',ord?`${ord} paid order${ord===1?'':'s'}`:'Your first paid Datum order')+row(owe<1,'💸',("\"Paid in full\" letter from "+ME.ag),owe<1?(ME.ag+" is caught up"):(ME.ag+" pays your balance down to $0")); })()}
    </div></div>`;
}
/* ---------- datum lookbook: a swipeable brand deck built from your own pieces ---------- */
function closeLook(){ const m=document.getElementById('lb'); if(m) m.remove(); document.documentElement.style.overflow=''; }
function openLook(){
  const D=ensureDatum(), se=season(), yr=TODAY.slice(0,4), serif="'Didot','Bodoni MT','Playfair Display',Georgia,serif";
  let m=document.getElementById('lb'); if(!m){ m=document.createElement('div'); m.id='lb'; document.body.appendChild(m); }
  const img=id=>`${BLOBURL}${id}`, plate=(inner,bg)=>`<section class="lkb-s"><div class="lkb-p" style="${bg||''}">${inner}</div></section>`;
  const slides=[plate(`<div style="position:absolute;inset:0;display:grid;place-items:center;text-align:center;padding:24px"><div>${dlogo('full','width:min(64%,250px);margin-bottom:22px')}<div></div><div style="font-size:13px;letter-spacing:.42em;opacity:.75">LOOKBOOK · ${se.name.toUpperCase()} ${yr}</div><div style="font:italic 400 15px/1.4 ${serif};opacity:.8;margin-top:26px">Organic × Structural</div></div></div><div class="lkb-f"><span>${D.prototypes.length} piece${D.prototypes.length===1?'':'s'}</span><span>swipe →</span></div>`)];
  D.prototypes.forEach((p,pi)=>{ const sk=artFor(p.id), ph=(p.log||[]).filter(l=>l.photo), hero=ph.length?ph[ph.length-1].photo:sk.length?sk[sk.length-1].imgs.slice(-1)[0]:null, stg=PSTAGES.find(x=>x[0]===p.status)?.[1]||p.status;
    const proc=[...sk.map(a=>[a.imgs.slice(-1)[0],'sketch']),...ph.map(l=>[l.photo,nice(l.d)])].filter(x=>x[0]!==hero).slice(-4);
    slides.push(plate(`${hero?`<img src="${img(hero)}" alt="${esc(p.name)}" style="position:absolute;inset:0;width:100%;height:100%;object-fit:cover"><div style="position:absolute;inset:0;background:linear-gradient(180deg,rgba(0,0,0,.55),transparent 30%,transparent 55%,rgba(0,0,0,.85))"></div>`:`<div style="position:absolute;inset:0;display:grid;place-items:center;font:400 120px/1 ${serif};opacity:.08">${String(pi+1).padStart(2,'0')}</div>`}
      <div style="position:absolute;left:20px;right:20px;top:18px;display:flex;justify-content:space-between;font-size:13px;letter-spacing:.34em">${dlogo('word','height:11px')}<span>${esc(p.id)}</span></div>
      <div style="position:absolute;left:20px;right:20px;bottom:${proc.length?86:22}px"><div style="font-size:13px;letter-spacing:.34em;opacity:.75">${esc((p.collection||'').toUpperCase())}</div><div style="font:400 clamp(34px,11vw,52px)/1 ${serif};margin:6px 0 10px">${esc(p.name)}</div><div style="font-size:13px;letter-spacing:.14em;opacity:.85">${[...new Set([p.material,stg,p.hours?p.hours+'h by hand':''].filter(Boolean).map(x=>esc(String(x)).toUpperCase()))].join('  ·  ')}</div></div>
      ${proc.length?`<div style="position:absolute;left:20px;right:20px;bottom:18px;display:flex;gap:8px">${proc.map(([id,lab])=>`<div style="width:54px"><img src="${img(id)}" alt="" style="width:54px;height:54px;object-fit:cover;border:1px solid rgba(255,255,255,.5);display:block"></div>`).join('')}<div style="align-self:flex-end;font-size:13px;letter-spacing:.3em;opacity:.7;margin-left:auto">PROCESS</div></div>`:''}`)); });
  const loose=artFor('datum'); if (loose.length) slides.push(plate(`<div style="position:absolute;left:20px;right:20px;top:18px;display:flex;justify-content:space-between;font-size:13px;letter-spacing:.34em">${dlogo('word','height:11px')}<span>SKETCHBOOK</span></div><div style="position:absolute;inset:52px 20px 20px;display:grid;grid-template-columns:1fr 1fr;gap:8px;align-content:start">${loose.slice(-4).map(a=>`<img src="${img(a.imgs.slice(-1)[0])}" alt="${esc(a.title||'')}" style="width:100%;aspect-ratio:1;object-fit:cover">`).join('')}</div>`));
  slides.push(plate(`<div style="position:absolute;inset:0;display:grid;place-items:center;text-align:center;padding:24px"><div><div style="font:italic 400 clamp(20px,6vw,26px)/1.35 ${serif}">Made by hand.<br>One mouth at a time.</div><div style="margin-top:26px">${dlogo('mark','width:64px')}</div></div></div>`,'background:#f3efe6;color:#111'));
  m.className='lkb'; m.innerHTML=`<button class="lkb-x" onclick="closeLook()" aria-label="Close lookbook">✕</button><div class="lkb-t">${slides.join('')}</div><div class="lkb-h">Swipe. Each page is sized to screenshot for Instagram.</div>`;
  document.documentElement.style.overflow='hidden';
}
/* ---------- instagram: live analytics through the Supermetrics connector ---------- */
const IG_SRV='Supermetrics Marketing Analytics', IG_ACCT='17841402070725524';
const IG_SEED={at:'2026-10-05',user:'organic_tega',followers:1316,follows:1158,media:5,
  daily:[['2026-09-06',2,2,1,0],['2026-09-07',4,60,0,0],['2026-09-08',4,30,3,1],['2026-09-09',4,17,0,0],['2026-09-10',291,386,0,16],['2026-09-11',139,232,0,6],['2026-09-12',181,440,1,8],['2026-09-13',88,256,0,5],['2026-09-14',4,32,1,0],['2026-09-15',3,47,0,0],['2026-09-16',2,22,3,0],['2026-09-17',1,1,0,0],['2026-09-18',542,780,1,11],['2026-09-19',692,913,0,3],['2026-09-20',2,52,0,0],['2026-09-21',1,10,1,0],['2026-09-22',115,149,0,2],['2026-09-23',46,102,1,0],['2026-09-24',1,4,0,0],['2026-09-25',0,7,1,0],['2026-09-26',3,16,0,0],['2026-09-27',106,219,0,3],['2026-09-28',57,79,0,0],['2026-09-29',1,20,0,0],['2026-09-30',3,15,0,0],['2026-10-01',4,20,0,0],['2026-10-02',2,8,1,0],['2026-10-03',0,1,0,0],['2026-10-04',2,11,0,0],['2026-10-05',2,8,0,0]],
  posts:[{ts:'2026-07-30',type:'FEED',cap:'Pt.✌🏿 📸: @thejesuscosta',link:'https://www.instagram.com/p/DbbrT6XiZy1/',views:2979,reach:1134,likes:141,comments:10,saves:0,shares:2},{ts:'2026-07-24',type:'FEED',cap:'📸: @thejesuscosta',link:'https://www.instagram.com/p/DbMZ5HuCez0/',views:2233,reach:726,likes:115,comments:7,saves:1,shares:0}],
  hist:{'2026-10-05':1316}};
let igBusy=false, igErr='', igTried=false, igLastTry=0;
// a post found on Instagram/TikTok counts toward "posts this week" without logging it by hand
function autoLogPosts(posts, plat){ const since=addDays(TODAY,-14), L=(S.logs ||= []), norm=u=>String(u||'').replace(/[?#].*$/,'').replace(/\/$/,''); let n=0;
  for (const p of posts||[]){ if (!p.ts||p.ts<since||p.ts>TODAY||p.collab) continue; const ln=norm(p.link);
    if (L.some(l=>l.kind==='post'&&(norm(l.b)===ln||(l.d===p.ts&&(l.a===plat||!l.b))))) continue;
    L.push({id:uid(), d:p.ts, kind:'post', a:plat, b:p.link||'', auto:1}); const h=S.habits.find(h=>/post/i.test(h.name)); if(h) ensureDay(p.ts).habits[h.id]=true; n++; }
  return n; }
const igData = () => S.ig || IG_SEED;
function igRows(p){ let hit=null; const walk=(o,dep)=>{ if(hit||!o||typeof o!=='object'||dep>5) return; if (Array.isArray(o.requested_field_ids) && Array.isArray(o.data)){ hit=o; return; } for (const v of Object.values(o)) walk(v,dep+1); }; walk(p,0); if(!hit) return null; const ids=hit.requested_field_ids; return hit.data.slice(1).map(r=>Object.fromEntries(ids.map((id,i)=>[id,r[i]]))); }
async function igQuery(fields, range, extra){ const r=await mcpLib.callTool(IG_SRV,'instagram_insights',{ds_id:'IGI',ds_accounts:IG_ACCT,fields,date_range_type:range,timezone:'America/New_York',...(extra||{})}); const rows=igRows(r&&r.payload!==undefined?r.payload:r); if(!rows) throw {code:'no_rows'}; return rows; }
async function igRefresh(manual){
  if (igBusy) return; if (!mcpLib){ if(manual) toast('Instagram refresh isn’t available in this view'); return; }
  igBusy=true; igErr=''; igTried=true; if (view==='content') render();
  try {
    const [prof,daily,posts]=await Promise.all([igQuery('username,followers_count,follows_count,media_count','last_30_days'), igQuery('date,reach,profile_views,follower_count,accounts_engaged','last_30_days'), igQuery('timestamp,media_product_type,media_caption,media_permalink,media_views,media_reach,media_like_count,media_comments_count,media_saved,media_shares','last_90_days_inc',{max_rows:50})]);
    const n=v=>+v||0, p=prof[0]||{}, old=thaw(igData());
    if (!n(p.followers_count) && !daily.length) throw {code:'empty'};
    const hist=old.hist||{}; hist[TODAY]=n(p.followers_count);
    const byLink={}; for (const x of (old.posts||[])) byLink[x.link]=x;
    for (const m of posts) byLink[m.media_permalink]={ts:String(m.timestamp||'').slice(0,10),type:m.media_product_type||'',cap:String(m.media_caption||'').replace(/\s+/g,' ').slice(0,90),link:m.media_permalink,views:n(m.media_views),reach:n(m.media_reach),likes:n(m.media_like_count),comments:n(m.media_comments_count),saves:n(m.media_saved),shares:n(m.media_shares)};
    S.ig={at:TODAY,t:Date.now(),user:p.username||old.user,followers:n(p.followers_count),follows:n(p.follows_count),media:n(p.media_count),daily:daily.map(d=>[String(d.date).slice(0,10),n(d.reach),n(d.profile_views),n(d.follower_count),n(d.accounts_engaged)]).sort((a,b)=>a[0]<b[0]?-1:1),posts:Object.values(byLink).filter(x=>x.link).sort((a,b)=>a.ts<b.ts?1:-1).slice(0,40),hist,aud:old.aud,stories:old.stories,stAt:old.stAt};
    let tkOk=true; try { await tkPull(); } catch(e2){ tkOk=false; }
    try { autoLogPosts(S.ig.posts,'Instagram'); if (S.tk) autoLogPosts(S.tk.posts,'TikTok'); } catch(e4){}
    try { await Promise.all([igAudPull(), igStoriesPull()]); } catch(e3){}
    igBusy=false; commit({skipXp:true}); if (manual) toast(tkOk?'Instagram and TikTok updated':'Instagram updated. TikTok didn’t respond.');
  } catch(e){ igBusy=false; const c=e&&e.code; igErr = c==='server_not_connected'||c==='needs_reauth' ? 'Supermetrics isn’t reachable. Reconnect it in Claude’s connector settings.' : c==='not_granted' ? 'Allow the Supermetrics connector to refresh.' : c==='tool_error' ? 'Supermetrics returned an error. The trial may have ended or Instagram needs signing in again.' : 'Couldn’t refresh just now. Showing the last saved numbers.'; if (view==='content') render(); }
}
function igStats(){ const G=igData(), D=G.daily||[], last7=D.slice(-7), prev7=D.slice(-14,-7), sum=(a,i)=>a.reduce((t,r)=>t+r[i],0), lastPost=(G.posts||[]).map(x=>x.ts).sort().pop()||''; return {G, views7:sum(last7,2), viewsP:sum(prev7,2), views30:sum(D,2), new30:sum(D,3), eng30:sum(D,4), best:D.slice().sort((a,b)=>b[2]-a[2])[0], lastPost, gap:lastPost?daysBetween(lastPost,TODAY):null}; }
function igCard(){
  const st=igStats(), G=st.G, D=G.daily||[], mx=Math.max(1,...D.map(r=>r[2])), k=n=>n>=10000?(Math.round(n/100)/10)+'k':n.toLocaleString('en-US');
  const tile=(v,l)=>`<div class="stat"><b class="num">${v}</b><small>${l}</small></div>`, d7=st.viewsP?Math.round((st.views7-st.viewsP)/st.viewsP*100):null;
  const top=(G.posts||[]).slice().sort((a,b)=>b.views-a.views).slice(0,3);
  return `<div class="card sec"><div class="hdr"><h2>Instagram</h2><span class="sub">@${esc(G.user||'')} · ${igBusy?'updating…':G.at===TODAY?'updated today':'as of '+nice(G.at)}</span></div>
    <div class="grid g4 acct-tiles" style="margin-bottom:12px">${tile(k(G.followers),'followers')}${tile('+'+st.new30,'new in 30 days')}${tile(k(st.views30),'views in 30 days')}${tile(k(st.views7)+(d7===null?'':`<span class="sub" style="font-size:12px;font-weight:600;color:${d7<0?'var(--bad)':'var(--good)'}"> ${d7>0?'+':''}${d7}%</span>`),'views this week')}</div>
    <div class="tag" style="margin-bottom:6px">Content views per day · last ${D.length} days</div>
    <div class="igbars" role="img" aria-label="Daily content views, peak ${mx} on ${st.best?nice(st.best[0]):''}">${D.map(r=>`<i title="${nice(r[0])}: ${r[2]} views, reach ${r[1]}" style="height:${Math.max(3,Math.round(r[2]/mx*100))}%;${r[2]===mx?'background:var(--accent2)':''}"></i>`).join('')}</div>
    <div class="row between sub" style="margin-top:4px"><span>${D.length?nice(D[0][0]):''}</span><span>${st.best?`peak ${k(st.best[2])} on ${nice(st.best[0])}`:''}</span><span>${D.length?nice(D[D.length-1][0]):''}</span></div>
    <div style="font-size:14px;margin-top:12px">${st.gap===null?'No posts found in the last 90 days.':`<b>Last post:</b> ${nice(st.lastPost)} · ${st.gap} day${st.gap===1?'':'s'} ago`} · ${G.media} posts on the profile</div>
    ${top.length?`<div class="tag" style="margin:12px 0 6px">Top posts</div><div class="stack" style="gap:6px;grid-template-columns:minmax(0,1fr)">${top.map(x=>`<a href="${esc(x.link)}" target="_blank" rel="noopener" style="display:block;padding:10px 12px;border-radius:var(--r2);background:var(--card2);color:var(--fg);text-decoration:none"><div class="row between" style="gap:8px;flex-wrap:nowrap"><span style="min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;font-size:13px">${esc(x.cap||x.type||'post')}</span><span class="sub" style="flex:none">${nice(x.ts)}</span></div><div class="sub num" style="margin-top:4px">${k(x.views)} views · reach ${k(x.reach)} · ${x.likes} likes · ${x.comments} comments · ${x.saves} saves · ${x.shares} shares</div></a>`).join('')}</div>`:''}
    </div>`;
}
/* ---------- tiktok + content tab ---------- */
const TK_SEED={at:'2026-10-05',user:'ewheridotega',followers:120,
  daily:[['2026-09-06',0,0,0],['2026-09-07',0,0,0],['2026-09-08',0,0,0],['2026-09-09',1,0,0],['2026-09-10',0,0,0],['2026-09-11',0,0,0],['2026-09-12',0,2,0],['2026-09-13',0,0,0],['2026-09-14',0,0,0],['2026-09-15',0,0,0],['2026-09-16',0,5,0],['2026-09-17',0,0,0],['2026-09-18',0,2,0],['2026-09-19',0,0,0],['2026-09-20',0,0,0],['2026-09-21',0,2,0],['2026-09-22',0,1,0],['2026-09-23',0,0,0],['2026-09-24',0,0,0],['2026-09-25',0,0,0],['2026-09-26',0,0,0],['2026-09-27',0,0,0],['2026-09-28',0,3,0],['2026-09-29',0,0,0],['2026-09-30',0,0,0],['2026-10-01',1,0,0],['2026-10-02',0,1,0],['2026-10-03',0,0,0],['2026-10-04',0,0,0],['2026-10-05',0,0,0]],
  posts:[{ts:'2020-04-20',cap:'Tag a friend who can\'t spell massetwosets',link:'https://www.tiktok.com/@ewheridotega/video/6817596351761730822',views:1718,likes:146,comments:7,shares:6},{ts:'2024-09-25',cap:'😘😘💞💘💗',link:'https://www.tiktok.com/@ewheridotega/video/7418606543580531999',views:1163,likes:59,comments:5,shares:9},{ts:'2020-07-25',cap:'Brock #brock',link:'https://www.tiktok.com/@ewheridotega/video/6853457246316186886',views:735,likes:49,comments:7,shares:1},{ts:'2020-10-26',cap:'brock :( #pain #brock',link:'https://www.tiktok.com/@ewheridotega/video/6888018601241070853',views:685,likes:34,comments:6,shares:1},{ts:'2020-04-22',cap:'Forgot to put toothbrush #earthday',link:'https://www.tiktok.com/@ewheridotega/video/6818648299017374982',views:548,likes:28,comments:1,shares:2},{ts:'2024-12-10',cap:'🤯',link:'https://www.tiktok.com/@ewheridotega/video/7446879707435470123',views:454,likes:6,comments:1,shares:0}],
  hist:{'2026-10-05':120}};
const tkData = () => S.tk || TK_SEED;
async function tkQuery(fields, range, rt, extra){ const r=await mcpLib.callTool(IG_SRV,'data_query',{ds_id:'TIKBA',fields,date_range_type:range,settings:{report_type:rt},...(extra||{})}); const rows=igRows(r&&r.payload!==undefined?r.payload:r); if(!rows) throw {code:'no_rows'}; return rows; }
async function tkPull(){
  const [daily,vids]=await Promise.all([tkQuery('profile__date,profile__username,profile__video_views,profile__profile_views,profile__likes,profile__profile_followers__current_followers','last_30_days','profile'), tkQuery('videos__create_date,videos__caption,videos__share_url,videos__video_views,videos__likes,videos__comments,videos__shares','last_90_days_inc','videos',{max_rows:50})]);
  const n=v=>+v||0, old=thaw(tkData()), lastRow=daily.slice().sort((a,b)=>String(a.profile__date)<String(b.profile__date)?-1:1).pop()||{};
  if (!daily.length) throw {code:'empty'};
  const followers=n(lastRow.profile__profile_followers__current_followers)||old.followers, hist=old.hist||{}; hist[TODAY]=followers;
  const byLink={}; for (const x of (old.posts||[])) byLink[x.link]=x;
  for (const v of vids){ const link=String(v.videos__share_url||'').split('?')[0]; if(!link) continue; byLink[link]={ts:String(v.videos__create_date||'').slice(0,10),cap:String(v.videos__caption||'').replace(/\s+/g,' ').slice(0,90),link,views:n(v.videos__video_views),likes:n(v.videos__likes),comments:n(v.videos__comments),shares:n(v.videos__shares)}; }
  S.tk={at:TODAY,user:lastRow.profile__username||old.user,followers,daily:daily.map(d=>[String(d.profile__date).slice(0,10),n(d.profile__video_views),n(d.profile__profile_views),n(d.profile__likes)]).sort((a,b)=>a[0]<b[0]?-1:1),posts:Object.values(byLink).sort((a,b)=>a.ts<b.ts?1:-1).slice(0,40),hist};
}
function tkStats(){ const G=tkData(), D=G.daily||[], sum=(a,i)=>a.reduce((t,r)=>t+r[i],0), lastPost=(G.posts||[]).map(x=>x.ts).sort().pop()||''; return {G, views30:sum(D,1), views7:sum(D.slice(-7),1), pviews30:sum(D,2), lastPost, gap:lastPost?daysBetween(lastPost,TODAY):null}; }
const gapTxt = n => n===null?'—':n>=365?(()=>{ let y=Math.floor(n/365), m=Math.round((n%365)/30.44); if (m>=12){ y++; m=0; } return m?`${y}y ${m}mo`:`${y}y`; })():n>=60?`${Math.floor(n/30)} months`:`${n} day${n===1?'':'s'}`;
function tkCard(){
  const st=tkStats(), G=st.G, D=G.daily||[], mx=Math.max(1,...D.map(r=>r[1])), k=n=>n>=10000?(Math.round(n/100)/10)+'k':n.toLocaleString('en-US');
  const tile=(v,l)=>`<div class="stat"><b class="num">${v}</b><small>${l}</small></div>`, top=(G.posts||[]).slice().sort((a,b)=>b.views-a.views).slice(0,3);
  return `<div class="card sec"><div class="hdr"><h2>TikTok</h2><span class="sub">@${esc(G.user||'')} · ${igBusy?'updating…':G.at===TODAY?'updated today':'as of '+nice(G.at)}</span></div>
    <div class="grid g4 acct-tiles" style="margin-bottom:12px">${tile(k(G.followers),'followers')}${tile(k(st.views30),'video views in 30 days')}${tile(k(st.pviews30),'profile views in 30 days')}${tile(gapTxt(st.gap),'since last video')}</div>
    ${st.views30>=10?`<div class="tag" style="margin-bottom:6px">Video views per day · last ${D.length} days</div><div class="igbars" role="img" aria-label="Daily video views, peak ${mx}">${D.map(r=>`<i title="${nice(r[0])}: ${r[1]} views" style="height:${Math.max(3,Math.round(r[1]/mx*100))}%"></i>`).join('')}</div>`:''}
    ${st.views30<10?`<div style="font-size:14px">Nothing is being watched right now. ${st.lastPost?`Your last video went up ${nice(st.lastPost)}, ${st.lastPost.slice(0,4)}.`:''} This one is a clean slate.</div>`:''}
    ${top.length?`<div class="tag" style="margin:12px 0 6px">Top videos · all time</div><div class="stack" style="gap:6px;grid-template-columns:minmax(0,1fr)">${top.map(x=>`<a href="${esc(x.link)}" target="_blank" rel="noopener" style="display:block;padding:10px 12px;border-radius:var(--r2);background:var(--card2);color:var(--fg);text-decoration:none"><div class="row between" style="gap:8px;flex-wrap:nowrap"><span style="min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;font-size:13px">${esc(x.cap||'video')}</span><span class="sub" style="flex:none">${x.ts.slice(0,4)}</span></div><div class="sub num" style="margin-top:4px">${k(x.views)} views · ${x.likes} likes · ${x.comments} comments · ${x.shares} shares</div></a>`).join('')}</div>`:''}</div>`;
}
function ideaAdd(e){ e.preventDefault(); const el=document.getElementById('ideaNew'), t=el.value.trim(); if(!t) return false; (S.ideas ||= []).push({id:uid(), text:t.slice(0,140), d:TODAY, done:'', stage:'idea', pillar:pillarOf(t)}); commit({skipXp:true}); setTimeout(()=>document.getElementById('ideaNew')?.focus(),0); return false; }
function ideaToggle(id){ const x=(S.ideas||[]).find(x=>x.id===id); if(!x) return; x.done=x.done?'':TODAY; commit({skipXp:true}); if (x.done) toast('Shot. Now log the post when it’s up.'); }
function ideaDel(id){ S.ideas=(S.ideas||[]).filter(x=>x.id!==id); commit({skipXp:true}); }
/* ---------- skill trees: branching nodes that only light up from logged work ---------- */
let skTree='datum', skSel=null;
function skMetrics(){
  const D=ensureDatum(), ps=D.prototypes, A=S.art||[], G=S.gtr||{}, L=S.logs||[], order=['wax','cast','finishing','qc','complete'], atLeast=st=>ps.filter(p=>order.indexOf(p.status)>=order.indexOf(st)).length;
  const dlogs=ps.flatMap(p=>p.log||[]), sess=dlogs.filter(l=>l.kind==='session'&&!l.adj), gl=G.log||[], days=Object.keys(S.days), wkOf=a=>new Set(a.map(isoWeek)).size;
  const byWk={}; for (const a of A) byWk[isoWeek(a.d)]=(byWk[isoWeek(a.d)]||0)+1;
  const pw={}; for (const l of L) if (l.kind==='post') pw[isoWeek(l.d)]=(pw[isoWeek(l.d)]||0)+1;
  const ig=igData(), tk=tkData();
  return {
    benchH:fact('benchhrs'), benchLong:Math.max(0,...sess.map(l=>+l.mins||0)), sketches:A.filter(a=>a.proto).length, pins:(D.mood||[]).length+((((S.learn||{}).subjects||[]).find(x=>x.kind==='datum')||{}).inspo||[]).length,
    learned:(D.learning||[]).filter(l=>l.output).length, pieces:ps.length, photos:dlogs.filter(l=>l.photo).length, cast:atLeast('cast'), done:atLeast('complete'), shot:ps.filter(p=>(p.log||[]).some(l=>l.photo)).length,
    sold:(D.orders||[]).filter(o=>o.status==='delivered'||o.status==='closed').length, revenue:fact('revenue'),
    art:A.length, paper:A.filter(a=>a.kind!=='procreate').length, digi:A.filter(a=>a.kind!=='paper').length,   /* b308: new pieces aren't split, they count in both lanes */ process:A.filter(a=>a.imgs.length>1).length, artWeeks:wkOf(A.map(a=>a.d)), artBest:Math.max(0,...Object.values(byWk)),
    gSess:gl.length, gH:Math.round(gl.reduce((a,l)=>a+l.mins,0)/6)/10, gLong:Math.max(0,...gl.map(l=>l.mins)), songs:(G.songs||[]).length, canPlay:(G.songs||[]).filter(x=>x.status>=1).length, clean:(G.songs||[]).filter(x=>x.status===2).length, riffs:(G.riffs||[]).length, gWeeks:wkOf(gl.map(l=>l.d)),
    posts:fact('posts'), weeks2:Object.values(pw).filter(n=>n>=2).length, ideas:(S.ideas||[]).length, ideasShot:(S.ideas||[]).filter(x=>x.done).length, outreach:L.filter(l=>l.kind==='outreach').length, pitches:L.filter(l=>l.kind==='proposal').length, tests:(()=>{ try { return mAll().filter(e=>e.t==='test'&&!TEST_DEAD.includes(e.s)&&e.start<=TODAY).length; } catch(e){ return 0; } })(), tapes:fact('tapesent'),
    igF:ig.followers||0, igPeak:Math.max(0,...(ig.daily||[]).map(r=>r[2])), tkF:tk.followers||0,
    active:days.filter(dayActive).length, streak:bestDailyStreak(), early:days.filter(k=>S.days[k].checkin&&S.days[k].checkin.at<'09:00').length, perfect:days.filter(k=>{ const t=S.days[k].top3; return t.every(x=>x.text.trim()&&x.done); }).length,
    resets:Object.values(S.weeks||{}).filter(w=>w.review&&w.review.done).length, pWeeks:perfectWeeks(), quests:(S.quests||[]).filter(q=>q.done).length, dls:(S.dl||[]).filter(x=>x.done).length,
    split:S.money.checks.filter(c=>c.got&&c.split&&!openMoves(c).length).length, tax:bal('tax'), ef:bal('ef'),
    benchSess:sess.length, wins:S.wins.length, landed:fact('checks'), income:Math.round(fact('income')),
    roth:Math.max(+S.money.s.rothYtd||0, ...Object.values(S.money.s.retBy||{}).map(x=>+x.roth||0)), house:bal('house'), net:Math.round(netWorth()),
    ...(()=>{ let E=[]; try{ E=liveBookings(); }catch(e){} const jobs=E.filter(e=>e.t==='job'), past=k=>k<=TODAY;
      const gw={}; for (const k of gymDays()) gw[isoWeek(k)]=(gw[isoWeek(k)]||0)+1;
      let soc=[]; try { soc=socAll(); } catch(e){}
      return { setDays:fact('setdays'), castings:fact('castings'), mIncome:Math.round(fact('booked')), gymWeeks:Object.values(gw).filter(n=>n>=3).length,
        prs:((S.gym||{}).sessions||[]).reduce((a,x)=>a+((x.prs||[]).length),0), hang:fact('events'), people:fact('people',''), nights:fact('spots') }; })(),
    hustleH:fact('hustlehrs'), hustleN:fact('hustlen'), hustleShip:fact('hustleship'), hustleInc:fact('hustleinc'),
    gym:fact('gym'), read:fact('habit:read'), journal:fact('habit:journal'), morning:fact('habit:morning'), learn:fact('habit:read')+lrLessonsDone('0000-01-01',TODAY), learnOut:fact('habit:morning')+lrOutputs('0000-01-01',TODAY),
  };
}
// Each tree has three lanes of twelve steps and a capstone. A step: [icon, name, metric, target]. Rows are paced as five years.
const SK_UNIT={tests:'test shoots',tapes:'self-tapes sent',hustleH:'side hustle hours',hustleN:'side hustle sessions',hustleShip:'things shipped',hustleInc:'dollars earned on the side',setDays:'days on set',castings:'castings & fittings',mIncome:'dollars booked',gymWeeks:'weeks with 3+ workouts',prs:'personal records',hang:'hangout days',people:'people in your circle',nights:'new places eaten',benchH:'hours at the bench',benchLong:'minutes in one bench session',benchSess:'bench sessions',sketches:'Datum sketches linked',pins:'moodboard pins',learned:'lessons with an output',pieces:'pieces started',photos:'bench photos',cast:'pieces sent to cast',done:'pieces completed',shot:'pieces photographed',sold:'orders delivered',revenue:'dollars of Datum revenue',
  art:'pieces on the art wall',paper:'paper pieces',digi:'Procreate pieces',process:'pieces with sketch → final',artWeeks:'weeks with art in them',artBest:'pieces in one week',
  gSess:'guitar sessions',gH:'hours of guitar',gLong:'minutes in one guitar session',songs:'songs on the list',canPlay:'songs you can play',clean:'songs clean',riffs:'clips in the riff vault',gWeeks:'weeks with guitar in them',
  posts:'posts logged',weeks2:'weeks with 2+ posts',ideas:'ideas banked',ideasShot:'ideas shot',outreach:'outreach logged',pitches:'proposals sent',igF:'Instagram followers',igPeak:'Instagram views in one day',tkF:'TikTok followers',
  active:'active days',streak:'day best streak',early:'check-ins before 9am',perfect:'days at 3/3',resets:'weekly resets',pWeeks:'perfect weeks',quests:'quests done',dls:'deadlines met',wins:'wins logged',
  landed:'checks landed',income:'dollars landed',split:'checks fully split',tax:'dollars in the Tax Buffer',ef:'dollars in the emergency fund',roth:'dollars into the Roth',house:'dollars in the house fund',net:'dollars across your accounts',
  gym:'gym days',read:'reading days',journal:'journal days',morning:'morning routines',learn:'lessons done',learnOut:'takeaways written'};
const SK_ACTS=[[0,'Year 1'],[3,'Year 2'],[6,'Year 3'],[9,'Year 4'],[11,'Year 5']];
const SK_TREES={
  hustle:{name:'Side Hustle',ic:'🚀',c:'#c6ff4d',ranks:['Dreamer','Tinkerer','Builder','Operator','Founder','Mogul'],cap:['👑','Mogul','hustleInc',10000],lanes:[
    [['🔧','First Hour','hustleH',1],['⏱️','','hustleH',5],['🛠️','Ten Hours','hustleH',10],['🔩','','hustleH',20],['⚙️','','hustleH',35],['🏗️','Fifty Hours','hustleH',50],['🧱','','hustleH',75],['💯','Hundred Hours','hustleH',100],['🌙','','hustleH',150],['🏭','','hustleH',200],['🧠','','hustleH',300],['⏳','Five Hundred','hustleH',500]],
    [['🌱','First Session','hustleN',1],['📅','','hustleN',5],['🔁','Ten Sessions','hustleN',10],['📈','','hustleN',20],['🗓️','','hustleN',30],['🔥','Fifty Sessions','hustleN',50],['🧭','','hustleN',75],['🏃','','hustleN',100],['🛤️','','hustleN',150],['🏔️','','hustleN',200],['🌋','','hustleN',250],['♾️','Three Hundred','hustleN',300]],
    [['📦','First Ship','hustleShip',1],['🚚','','hustleShip',3],['🎁','Five Shipped','hustleShip',5],['💵','First Dollar','hustleInc',1],['🧾','','hustleShip',10],['💰','$500','hustleInc',500],['🏷️','','hustleShip',20],['💎','$1K','hustleInc',1000],['🚀','','hustleShip',35],['🏦','$5K','hustleInc',5000],['📣','','hustleShip',50],['👑','$10K','hustleInc',10000]]]},
  datum:{name:'Datum Craft',ic:'◆',c:'#f97316',ranks:['Newcomer','Apprentice','Bench Hand','Journeyman','Maker','Jeweler'],cap:['👑','Jeweler','revenue',100000],lanes:[
    [['🕯️','First Cut','benchH',1],['🤚','Steady Hand','benchH',5],['⏳','Long Session','benchLong',120],['🐀','Bench Rat','benchH',30],['🔁','Fifty Sessions','benchSess',50],['💯','Hundred Hours','benchH',100],['🌙','Deep Work','benchLong',240],['⚒️','','benchH',250],['📅','','benchSess',200],['🛠️','Five Hundred','benchH',500],['🧱','','benchH',750],['🏛️','Thousand Hours','benchH',1000]],
    [['✏️','Sketchbook','sketches',1],['📌','Reference Eye','pins',5],['📐','Design Language','sketches',8],['📚','Student','learned',3],['🗂️','Moodboard','pins',25],['✒️','','sketches',25],['📷','Documented','photos',10],['🎓','Scholar','learned',10],['📖','Lookbook Ready','shot',3],['🖼️','','sketches',50],['📸','Archive','photos',100],['🧬','Signature Style','sketches',100]],
    [['🧩','First Piece','pieces',1],['🗃️','Collection','pieces',3],['🔥','Sent to Fire','cast',1],['✨','Finisher','done',1],['🤝','First Sale','sold',1],['💵','First $1K','revenue',1000],['🧰','Ten Finished','done',10],['🛍️','Ten Orders','sold',10],['💰','$10K','revenue',10000],['🏷️','','sold',25],['🏦','$50K','revenue',50000],['💎','Hundred Orders','sold',100]]]},
  draw:{name:'Drawing',ic:'✏️',c:'#ff8fc7',ranks:['Doodler','Sketcher','Draughtsman','Illustrator','Stylist','Artist'],cap:['👑','Artist','art',1000],lanes:[
    [['🖍️','First Mark','paper',1],['📓','Graphite','paper',3],['📔','Sketchbook Habit','paper',10],['🖋️','Draughtsman','paper',25],['📄','Fifty Pages','paper',50],['📚','Hundred Pages','paper',100],['🗓️','Half a Year','artWeeks',26],['📜','','paper',200],['🎂','Full Year','artWeeks',52],['🗞️','','paper',350],['⏳','Two Years','artWeeks',104],['🏛️','Five Hundred Pages','paper',500]],
    [['🖌️','Pixels','digi',3],['🧩','Show Your Work','process',1],['🧱','Layers','digi',10],['🔬','Process Nerd','process',5],['💾','Digital Native','digi',25],['⚡','Prolific Week','artBest',5],['🖥️','','digi',50],['🎞️','','process',15],['🌐','','digi',100],['🌪️','Ten in a Week','artBest',10],['🛰️','','digi',200],['🪐','','digi',350]],
    [['🧷','Five Up','art',5],['📆','Weekly Artist','artWeeks',4],['🗂️','','art',15],['💎','Designer','sketches',5],['🧮','','art',30],['🗄️','Body of Work','art',50],['💍','','sketches',20],['🎖️','Hundred Pieces','art',100],['🏅','','art',200],['🔷','','sketches',50],['🏆','','art',400],['🌟','','art',750]]]},
  gtr:{name:'Guitar',ic:'🎸',c:'#e2711d',ranks:['Bedroom','Beginner','Player','Regular','Gigging','Musician'],cap:['👑','Musician','gH',750],lanes:[
    [['🎵','First Chord','gSess',1],['🩹','Calluses','gH',3],['⏱️','Half Hour','gLong',30],['🎚️','Ten Hours','gH',10],['🪵','Woodshed','gH',20],['🏃','Marathon','gLong',60],['🔊','Fifty Hours','gH',50],['💯','Hundred Hours','gH',100],['🌙','Two Hour Set','gLong',120],['⚡','','gH',200],['🔥','','gH',350],['🏛️','Five Hundred Hours','gH',500]],
    [['📝','Setlist','songs',3],['🙂','Can Play It','canPlay',2],['🧼','Clean','clean',1],['🎶','','canPlay',5],['✅','Three Clean','clean',3],['📒','Songbook','songs',15],['🎼','Repertoire','clean',5],['🎤','','canPlay',15],['🎹','Ten Clean','clean',10],['🎺','','clean',15],['🎻','','clean',25],['🎷','Forty Clean','clean',40]],
    [['🎬','On Tape','riffs',1],['🗓️','Weekly Player','gWeeks',4],['📼','','riffs',5],['📆','Regular','gWeeks',12],['🗃️','Archive','riffs',10],['🔁','Fifty Sessions','gSess',50],['🌗','Half a Year','gWeeks',26],['🎞️','','riffs',25],['🔂','','gSess',150],['🎂','Full Year','gWeeks',52],['📀','','riffs',50],['⏳','','gWeeks',150]]]},
  content:{name:'Content',ic:'📱',c:'#22d3ee',ranks:['First Draft','Poster','Regular','Voice','Brand','Creator'],cap:['👑','Creator','igF',100000],lanes:[
    [['📤','First Post','posts',1],['✌️','Two A Week','weeks2',1],['🔟','Ten Posts','posts',10],['📈','Consistent','weeks2',4],['🗃️','Thirty Posts','posts',30],['⚙️','Machine','weeks2',12],['📚','','posts',75],['🌗','Half a Year','weeks2',26],['🗄️','','posts',150],['🎂','Full Year','weeks2',52],['🏛️','','posts',300],['⏳','Two Years','weeks2',104]],
    [['💡','Idea Bank','ideas',5],['🎥','Shooter','ideasShot',5],['🚀','Spike','igPeak',1000],['👥','1.5K','igF',1500],['📣','2.5K','igF',2500],['🌋','Eruption','igPeak',5000],['🧲','5K','igF',5000],['🎶','TikTok Alive','tkF',500],['🔥','10K','igF',10000],['🎵','','tkF',5000],['🌍','25K','igF',25000],['🪩','50K','igF',50000]],
    [['👋','Reach Out','outreach',3],['📨','Pitch','pitches',3],['🕸️','Networker','outreach',15],['📬','Ten Pitches','pitches',10],['🤝','','outreach',40],['🎞️','','ideasShot',25],['📮','','pitches',25],['🌐','Hundred Reached','outreach',100],['🎬','','ideasShot',75],['💼','','pitches',60],['🛰️','','outreach',250],['📽️','','ideasShot',200]]]},
  disc:{name:'Discipline',ic:'🔥',c:'#22c55e',ranks:['NPC','Showed Up','Locked In','Relentless','Machine','Him'],cap:['👑','Him','active',1500],lanes:[
    [['👟','Showed Up','active',1],['📆','Week Straight','streak',7],['🗓️','Thirty Days','active',30],['🌕','Month Straight','streak',30],['💯','Hundred Days','active',100],['⛓️','Sixty Straight','streak',60],['🏃','','active',200],['🔥','Hundred Straight','streak',100],['🎂','A Full Year','active',365],['🧱','','streak',200],['🗻','Two Years','active',730],['♾️','Year Straight','streak',365]],
    [['🌅','Early Bird','early',3],['🎯','Perfect Day','perfect',1],['☀️','','early',20],['🏹','Ten Perfect','perfect',10],['🏅','Perfect Week','pWeeks',1],['⚔️','Quest Runner','quests',10],['🎖️','','perfect',50],['🥇','','pWeeks',5],['🗡️','','quests',50],['💠','','perfect',150],['🏆','','pWeeks',15],['🛡️','','quests',150]],
    [['🔁','First Reset','resets',1],['⏰','On Time','dls',3],['🧭','Reviewer','resets',4],['📌','','dls',10],['🗂️','Season Reviewed','resets',12],['🏁','','wins',25],['🌗','','resets',26],['📎','','dls',30],['🎂','Year Reviewed','resets',52],['🎉','','wins',150],['⏳','','resets',104],['📜','','resets',200]]]},
  money:{name:'Money',ic:'💰',c:'#f5c542',ranks:['Starter','Paid','Buffered','Stable','Funded','Free'],cap:['👑','Free','net',250000],lanes:[
    [['💵','First Check','landed',1],['🧾','$5K In','income',5000],['📬','Five Checks','landed',5],['💸','$20K In','income',20000],['🗓️','Twelve Checks','landed',12],['💰','$50K In','income',50000],['📮','','landed',24],['🏦','$100K In','income',100000],['📫','','landed',40],['💎','$200K In','income',200000],['🗄️','','landed',60],['🏛️','$350K In','income',350000]],
    [['🪣','Split It','split',1],['📊','Tax Ready','tax',1000],['✂️','','split',3],['🛟','Cushion','ef',1000],['🧮','','tax',5000],['🛡️','','ef',5000],['🔪','Twelve Split','split',12],['🏛️','','tax',15000],['🏰','Six Months Safe','ef',15000],['⚖️','','split',30],['🧱','','ef',30000],['🗡️','','split',60]],
    [['🌱','First Roth Dollar','roth',500],['🏠','House Fund Open','house',500],['🌿','','roth',3000],['🧱','','house',5000],['📈','$10K Net','net',10000],['🌳','Roth Maxed','roth',7000],['🏗️','','house',15000],['📊','$25K Net','net',25000],['🏘️','','house',40000],['🚀','$75K Net','net',75000],['🔑','Down Payment','house',80000],['🌍','$150K Net','net',150000]]]},
  body:{name:'Body',ic:'💪',c:'#ff5a5a',ranks:['Soft','Started','Steady','Strong','Sharp','Built'],cap:['👑','Built','gym',1200],lanes:[
    [['🏋️','First Lift','gym',1],['💪','','gym',5],['🔩','','gym',15],['🧱','Thirty Sessions','gym',30],['⚙️','','gym',60],['💯','Hundred Sessions','gym',100],['🦾','','gym',150],['🐂','','gym',250],['🏔️','','gym',400],['🦍','','gym',600],['🗿','','gym',800],['🏛️','Thousand','gym',1000]],
    [['📆','Three In A Week','gymWeeks',1],['🔁','','gymWeeks',2],['🗓️','A Month Of Threes','gymWeeks',4],['📈','','gymWeeks',8],['🧭','','gymWeeks',12],['⛓️','','gymWeeks',16],['🌗','Half A Year','gymWeeks',26],['🏃','','gymWeeks',40],['🎂','A Year Of Threes','gymWeeks',52],['🔥','','gymWeeks',78],['💎','','gymWeeks',104],['👑','','gymWeeks',156]],
    [['🥇','First PR','prs',1],['🎯','','prs',3],['📊','','prs',5],['🚀','Ten PRs','prs',10],['⚡','','prs',15],['🏆','','prs',25],['💥','','prs',40],['🦁','','prs',60],['🌋','','prs',80],['💯','Hundred PRs','prs',100],['🛡️','','prs',150],['🗡️','','prs',200]]]},
  mind:{name:'Mind',ic:'🧠',c:'#ff9ad5',ranks:['Foggy','Curious','Steady','Sharp','Clear','Sage'],cap:['👑','Sage','learn',500],lanes:[
    [['📖','First Lesson','learn',1],['📗','','learn',5],['📘','','learn',15],['📙','Thirty Lessons','learn',30],['📚','','learn',60],['🧠','Hundred Lessons','learn',100],['🔭','','learn',150],['🗝️','','learn',200],['🧩','','learn',250],['🎓','','learn',300],['📜','','learn',365],['🏛️','','learn',450]],
    [['✍️','First Entry','journal',1],['📓','','journal',5],['🗒️','','journal',15],['🖊️','Thirty Entries','journal',30],['📔','','journal',60],['💭','Hundred Entries','journal',100],['🪶','','journal',150],['🧾','','journal',200],['📚','','journal',250],['🗃️','','journal',300],['📜','','journal',365],['🏛️','','journal',450]],
    [['🌅','First Takeaway','learnOut',1],['☀️','','learnOut',5],['🌄','','learnOut',15],['🌞','Thirty Takeaways','learnOut',30],['⏰','','learnOut',60],['🌤️','Hundred Takeaways','learnOut',100],['🐓','','learnOut',150],['🌻','','learnOut',200],['🔆','','learnOut',250],['🌈','','learnOut',300],['🌍','','learnOut',365],['👑','','learnOut',450]]]},
  model:{name:'Modeling',ic:'📸',c:'#ff3df2',ranks:['Fresh Face','Working','Booked','Regular','In Demand','Face'],cap:['👑','Face','mIncome',500000],lanes:[
    [['🎬','First Day On Set','setDays',1],['📸','','setDays',3],['🎞️','','setDays',5],['🎥','Ten Days','setDays',10],['💡','','setDays',15],['🌟','','setDays',25],['🏙️','','setDays',35],['💯','Fifty Days','setDays',50],['🛫','','setDays',75],['🎖️','Hundred Days','setDays',100],['👔','','setDays',150],['🏛️','','setDays',200]],
    [['🎭','First Casting','castings',1],['🚪','','castings',3],['📋','','castings',5],['🗂️','Ten Castings','castings',10],['🎯','','castings',15],['🧾','','castings',25],['🔑','','castings',40],['📈','','castings',60],['🧠','','castings',80],['💯','Hundred Castings','castings',100],['🪪','','castings',150],['🌐','','castings',200]],
    [['💵','First $1K','mIncome',1000],['🧧','','mIncome',2500],['💸','$5K Booked','mIncome',5000],['💰','$10K Booked','mIncome',10000],['🏦','','mIncome',20000],['💎','','mIncome',35000],['📊','$50K Booked','mIncome',50000],['🚀','','mIncome',75000],['🏆','$100K Booked','mIncome',100000],['🌟','','mIncome',150000],['👑','','mIncome',200000],['🏛️','','mIncome',300000]]]},
  social:{name:'Social',ic:'🤝',c:'#b98cff',ranks:['New in Town','Out','Social','Known','Plugged In','Connector'],cap:['👑','Connector','hang',365],lanes:[
    [['🍻','First Hang','hang',1],['🎉','','hang',3],['🕺','','hang',5],['🌃','Ten Hangs','hang',10],['🍕','','hang',15],['🎶','','hang',25],['🥂','','hang',40],['🗓️','','hang',60],['🌆','','hang',80],['💯','Hundred Hangs','hang',100],['🎡','','hang',150],['🏛️','','hang',200]],
    [['👋','First Friend','people',1],['🤝','','people',2],['👥','Three Deep','people',3],['🫂','','people',5],['🧑‍🤝‍🧑','','people',8],['🔗','','people',12],['🏘️','','people',16],['🌐','Twenty Deep','people',20],['🎯','','people',25],['🧲','','people',30],['🏟️','','people',40],['👑','','people',50]],
    [['🍽️','First New Spot','nights',1],['🌮','','nights',3],['🍜','Five Spots','nights',5],['🍣','','nights',8],['🍷','Ten Spots','nights',10],['🥘','','nights',15],['🍤','Twenty Spots','nights',20],['🍕','','nights',30],['🥂','','nights',40],['🍱','Fifty Spots','nights',50],['🌍','','nights',75],['🏆','Hundred Spots','nights',100]]]},

};
const skFmt = (m,t) => (['revenue','income','tax','ef','roth','house','net','hustleInc'].includes(m)?'$':'')+(t>=1000?(t%1000===0?t/1000+'K':(t/1000).toFixed(1)+'K'):t);
function skBuild(key){ const T=SK_TREES[key], M=skMetrics(), by={}, nodes=[];
  T.lanes.forEach((lane,col)=>lane.forEach(([ic,name,m,t],row)=>{ const id=key+col+'_'+row, req=[]; if (row>0) req.push(key+col+'_'+(row-1));
    if ((row===3||row===6||row===9)&&col!==1) req.push(key+'1_'+(row-1)); if ((row===4||row===8)&&col===1) req.push(key+'0_'+(row-1)); if (row===7&&col===1) req.push(key+'2_'+(row-1));
    const short=({tax:'Tax Buffer',ef:'emergency fund',roth:'in the Roth',house:'house fund',net:'net',revenue:'revenue',income:'landed',hustleInc:'earned'})[m] || (SK_UNIT[m]||m).replace(/ (at the bench|on the art wall|in the riff vault|in them|logged|linked)$/,'');
    nodes.push(by[id]={id,col,row,ic,name:name||`${skFmt(m,t)} ${short}`.trim(),m,t,u:SK_UNIT[m],req,v:M[m]||0}); }));
  const R=T.lanes[0].length, cap={id:key+'cap',col:1,row:R,ic:T.cap[0],name:T.cap[1],m:T.cap[2],t:T.cap[3],u:SK_UNIT[T.cap[2]],req:[0,1,2].map(c=>key+c+'_'+(R-1)),v:M[T.cap[2]]||0,cap:true}; nodes.push(by[cap.id]=cap);
  for (const n of nodes){ n.avail=n.req.every(r=>by[r].on); n.on=n.avail&&n.v>=n.t; n.pct=Math.min(1,n.v/n.t); n.year=n.cap?5:(SK_ACTS.filter(a=>a[0]<=n.row).pop()[1].slice(5)|0); }
  const on=nodes.filter(n=>n.on).length, rk=T.ranks, rank=on===nodes.length?rk[rk.length-1]:rk[Math.min(rk.length-2,Math.floor(on/nodes.length*(rk.length-1)))];
  return {...T, key, nodes, by, on, rank}; }
function openSkill(id){ skSel=id; renderSkill(); }
function closeSkill(){ const m=document.getElementById('skm'); if(m) m.remove(); skSel=null; }
function renderSkill(){ const T=skBuild(skTree), n=T.by[skSel]; if(!n){ closeSkill(); return; } let m=document.getElementById('skm'); if(!m){ m=document.createElement('div'); m.id='skm'; m.addEventListener('click',e=>{ if(e.target===m) closeSkill(); }); document.body.appendChild(m); }
  const fmt=x=>(+x).toLocaleString('en-US'), reqs=n.req.map(r=>T.by[r]), leads=T.nodes.filter(x=>x.req.includes(n.id));
  m.className='modal'; m.innerHTML=`<div class="card ci-card"><div class="row between" style="margin-bottom:10px"><span class="tag" style="color:${T.c}">${T.ic} ${esc(T.name)} · tier ${n.row+1} · year ${n.year}</span><button class="x" onclick="closeSkill()" aria-label="Close">✕</button></div>
    <div class="row" style="gap:14px;flex-wrap:nowrap;align-items:center"><div class="skorb ${n.on?'on':n.avail?'av':'lk'}" style="--c:${T.c};--p:${Math.round(n.pct*360)}deg;position:static;transform:none;width:64px;height:64px;font-size:26px"><span>${n.avail||n.on?n.ic:'🔒'}</span></div><div style="min-width:0"><h2 style="font-size:22px">${esc(n.name)}</h2><div class="sub">${n.on?'Unlocked':n.avail?'In progress':'Locked'}</div></div></div>
    <div style="font-size:14px;margin:12px 0">${n.cap?'The end of the tree. ':''}Reach ${(['revenue','income','tax','ef','roth','house','net'].includes(n.m)?'$':'')+fmt(n.t)} ${esc(n.u.replace(/^dollars? /,''))}.</div>
    <div class="row between" style="font-size:13px;margin-bottom:4px"><span>${fmt(Math.min(n.v,n.t))} / ${fmt(n.t)} ${esc(n.u)}</span><b class="num">${Math.round(n.pct*100)}%</b></div>${bar(n.pct,T.c)}
    ${reqs.length?`<div class="tag" style="margin:14px 0 6px">Requires</div><div class="row" style="gap:6px">${reqs.map(r=>`<button class="chip" style="border:0;cursor:pointer;${r.on?`background:${T.c};color:#111`:''}" onclick="openSkill('${r.id}')">${r.on?'✓ ':''}${esc(r.name)}</button>`).join('')}</div>`:''}
    ${leads.length?`<div class="tag" style="margin:14px 0 6px">Leads to</div><div class="row" style="gap:6px">${leads.map(r=>`<button class="chip" style="border:0;cursor:pointer" onclick="openSkill('${r.id}')">${esc(r.name)}</button>`).join('')}</div>`:''}
    ${!n.avail?`<div class="help" style="margin-top:12px">Progress still counts while it’s locked. It lights up the moment everything before it is unlocked.</div>`:''}</div>`; }
/* b331: one tree per area. Feats (real milestones) no longer have their own tree — they show as the "next point" bar above the talent
   tree, and the full list is one tap away. Same feats, same points, same XP. */
function featAll(a){ const A=areaInfo(a); return (A?A.trees:[]).flatMap(k=>{ const T=skBuild(k); return T.nodes.map(n=>({...n, c:T.c})); }); }
function featBar(a){ const L=featAll(a), on=L.filter(n=>n.on).length, nx=L.filter(n=>n.avail&&!n.on).sort((p,q)=>q.pct-p.pct)[0];
  return `<button class="fb" onclick="featsSheet('${a}')"><span class="fb-t"><small>Next point</small><b>${nx?esc(nx.name):'All feats done'}</b></span>${nx?`<span class="fb-bar"><u style="width:${Math.round(nx.pct*100)}%"></u></span><em>${Math.round(nx.pct*100)}%</em>`:''}<i>${on}/${L.length} ›</i></button>`; }
function featsSheet(a){ const L=featAll(a), A=AREAS.find(x=>x.k===a), nx=L.filter(n=>n.avail&&!n.on).sort((p,q)=>q.pct-p.pct), dn=L.filter(n=>n.on), later=L.filter(n=>!n.avail&&!n.on);
  const row=(n,st)=>`<div class="fs-r ${st}"><i>${st==='on'?'✓':st==='nx'?Math.round(n.pct*100)+'%':'·'}</i><span><b>${esc(n.name)}</b>${st==='nx'?`<small>${(+n.v||0).toLocaleString('en-US')} / ${(+n.t||0).toLocaleString('en-US')} ${esc(n.u||'')}</small>`:''}</span></div>`;
  gSheet(`<div class="hdr"><h2>${esc(A.n)} feats</h2><span class="sub">${dn.length}/${L.length}</span></div><div class="sub" style="margin:-4px 0 10px">Each feat = 1 talent point.</div>
    ${nx.length?`<div class="tag" style="margin:6px 0">Next</div>${nx.slice(0,6).map(n=>row(n,'nx')).join('')}`:''}
    ${dn.length?`<div class="tag" style="margin:12px 0 6px">Done</div>${dn.map(n=>row(n,'on')).join('')}`:''}
    ${later.length?`<div class="tag" style="margin:12px 0 6px">Later · ${later.length}</div>${later.slice(0,8).map(n=>row(n,'lk')).join('')}`:''}`); }
function vSkills(){
  const AA=skArea?areaInfo(skArea):null, keys=AA?AA.trees:Object.keys(SK_TREES), all=keys.map(skBuild), T=all.find(t=>t.key===skTree)||all[0], rows=Math.max(...T.nodes.map(n=>n.row))+1, RH=100, H=rows*RH+24, X=[50,150,250], Y=r=>52+r*RH;
  const lines=T.nodes.flatMap(n=>n.req.map(r=>{ const a=T.by[r], lit=a.on&&n.on, half=a.on&&!n.on, x1=X[a.col], y1=Y(a.row), x2=X[n.col], y2=Y(n.row), my=(y1+y2)/2; return `<path d="M${x1} ${y1} C${x1} ${my} ${x2} ${my} ${x2} ${y2}" fill="none" stroke="${lit?T.c:half?T.c:'currentColor'}" stroke-width="${lit?3:2}" ${lit?'':`stroke-dasharray="${half?'5 5':'2 6'}"`} opacity="${lit?1:half?.7:.25}" vector-effect="non-scaling-stroke"/>`; })).join('');
  const next=T.nodes.filter(n=>n.avail&&!n.on).sort((a,b)=>b.pct-a.pct)[0];
  const acts=SK_ACTS.map(([r,l])=>`<div class="skact" style="top:${Y(r)-RH/2+13}px"><span>${l}</span></div>`).join('');
  return `<div class="tchips" style="margin:0 -2px 12px">${all.length<2?'':all.map(t=>`<button class="${t.key===T.key?'on':''}" onclick="skTree='${t.key}';skArea?areaSheet():render()">${t.ic} ${esc(t.name)} <span class="num">${t.on}/${t.nodes.length}</span></button>`).join('')}</div>
  <div class="card sec" style="box-shadow:inset 0 3px 0 ${T.c};padding-bottom:10px"><div class="hdr"><h2>${T.ic} ${esc(T.name)}</h2><span class="chip" style="background:${T.c};color:#111">${esc(AA?T.ranks[AA.lvl]:T.rank)}</span></div>
    <div class="row between sub" style="margin-bottom:6px"><span>${T.on} of ${T.nodes.length} unlocked</span><span>${next?`closest: ${esc(next.name)} · ${Math.round(next.pct*100)}%`:T.on===T.nodes.length?'tree complete':''}</span></div>${bar(T.on/T.nodes.length,T.c)}
    <div class="sktr" style="height:${H}px">${acts}<svg viewBox="0 0 300 ${H}" preserveAspectRatio="none" aria-hidden="true">${lines}</svg>
      ${T.nodes.map(n=>`<button class="skorb ${n.on?'on':n.avail?'av':'lk'} ${n.cap?'cap':''}" style="left:${X[n.col]/3}%;top:${Y(n.row)}px;--c:${T.c};--p:${Math.round(n.pct*360)}deg" onclick="openSkill('${n.id}')" aria-label="${esc(n.name)}, ${n.on?'unlocked':n.avail?Math.round(n.pct*100)+' percent':'locked'}"><span>${n.avail||n.on?n.ic:'🔒'}</span><small>${esc(n.name)}</small></button>`).join('')}</div>
    <div class="help">Tap a node for what it needs. Nothing can be ticked by hand: nodes light up from work logged elsewhere, and a node only unlocks once everything feeding into it has. The year bands are pacing for the 5-year plan, not locks; you can run ahead.</div></div>`;
}
/* ---------- your tells: patterns he has noticed in your own data ---------- */
function tells(){
  const first=Object.keys(S.days).sort()[0]||TODAY, days=[]; for (let k=first; k<TODAY; k=addDays(k,1)) days.push(k);
  const out=[], pend=[], N=days.length, t3=k=>S.days[k]?S.days[k].top3.filter(t=>t.done).length:0, avg=a=>a.length?a.reduce((x,y)=>x+y,0)/a.length:0, r1=x=>Math.round(x*10)/10, pc=x=>Math.round(x*100);
  const need=(label,have,want)=>pend.push({label,have:Math.min(have,want),want});
  // 1 weekday
  { const wd=[0,1,2,3,4,5,6].map(d=>days.filter(k=>parseD(k).getDay()===d)), ok=wd.filter(a=>a.length>=3); if (ok.length>=5){ const rate=wd.map(a=>a.length>=3?a.filter(dayActive).length/a.length:null), nm=['Sundays','Mondays','Tuesdays','Wednesdays','Thursdays','Fridays','Saturdays']; let hi=-1,lo=-1; rate.forEach((r,i)=>{ if(r===null) return; if(hi<0||r>rate[hi]) hi=i; if(lo<0||r<rate[lo]) lo=i; }); if (rate[hi]-rate[lo]>=.3) out.push({ic:'📅',t:`You show up on ${pc(rate[hi])}% of ${nm[hi]} and ${pc(rate[lo])}% of ${nm[lo]}.`,q:`${nm[lo].toLowerCase()} are your villain arc. ${pc(rate[lo])}% attendance.`,n:N}); } else need('Best and worst weekday',Math.min(...wd.map(a=>a.length))*7,21); }
  // 2 energy
  { const hiE=days.filter(k=>S.days[k]?.checkin?.feel>=3), loE=days.filter(k=>S.days[k]?.checkin&&S.days[k].checkin.feel<=1); if (hiE.length>=3&&loE.length>=3){ const a=avg(hiE.map(t3)), b=avg(loE.map(t3)); if (Math.abs(a-b)>=.5) out.push({ic:'⚡',t:`On high-energy days you finish ${r1(a)} of your top 3. On low-energy days, ${r1(b)}.`,q:a>b?`low energy days you do ${r1(b)}/3. it’s not laziness it’s a pattern.`:`you somehow do more on low energy days. ${r1(b)}/3 vs ${r1(a)}/3. explain.`,n:hiE.length+loE.length}); else out.push({ic:'⚡',t:`Your energy check-in barely changes what you get done: ${r1(a)} vs ${r1(b)} of the top 3.`,q:'your energy level changes nothing. you’re the same guy tired.',n:hiE.length+loE.length}); } else need('Energy vs what gets done',Math.min(hiE.length,loE.length),3); }
  // 3 check-in time
  { const ci=days.filter(k=>S.days[k]?.checkin?.at), early=ci.filter(k=>S.days[k].checkin.at<'10:00'), late=ci.filter(k=>S.days[k].checkin.at>='12:00'); if (early.length>=3&&late.length>=3){ const a=avg(early.map(t3)), b=avg(late.map(t3)); if (Math.abs(a-b)>=.5) out.push({ic:'🌅',t:`Check in before 10am and you finish ${r1(a)} of 3. After noon, ${r1(b)}.`,q:`before 10am you do ${r1(a)}/3. after noon ${r1(b)}/3. the math is mathing.`,n:early.length+late.length}); } else need('Early vs late check-in',Math.min(early.length,late.length),3); }
  // 4 habit pairs
  { let best=null; for (const a of S.habits) for (const b of S.habits){ if (a.id===b.id) continue; const A=days.filter(k=>S.days[k]?.habits?.[a.id]), nA=days.filter(k=>dayActive(k)&&!S.days[k]?.habits?.[a.id]); if (A.length<5||nA.length<5) continue; const p1=A.filter(k=>S.days[k].habits[b.id]).length/A.length, p0=nA.filter(k=>S.days[k]?.habits?.[b.id]).length/nA.length; if (p1-p0>=.35 && (!best||p1-p0>best.d)) best={a,b,p1,p0,d:p1-p0,n:A.length+nA.length}; } if (best) out.push({ic:'🔗',t:`On days you do ${best.a.name}, you also do ${best.b.name} ${pc(best.p1)}% of the time. Without it, ${pc(best.p0)}%.`,q:`${best.a.name.toLowerCase()} days are ${best.b.name.toLowerCase()} days. ${pc(best.p1)}% vs ${pc(best.p0)}%. do the first one.`,n:best.n}); else need('Habits that travel together',days.filter(dayActive).length,14); }
  // 5 after a miss
  { const miss=days.filter((k,i)=>i<days.length-1&&!dayActive(k)&&days.slice(0,i).some(dayActive)); if (miss.length>=4){ const again=miss.filter(k=>!dayActive(addDays(k,1))).length/miss.length; out.push({ic:'🕳️',t:`After a missed day, you miss the next one too ${pc(again)}% of the time.`,q:again>=.5?`one missed day turns into two ${pc(again)}% of the time. you don’t skip, you spiral.`:`you bounce back after a miss ${pc(1-again)}% of the time. annoying. respect.`,n:miss.length}); } else need('What happens after a missed day',miss.length,4); }
  // 6 top 3 slot
  { const w=[0,0,0], dn=[0,0,0]; for (const k of days){ const d=S.days[k]; if(!d) continue; d.top3.forEach((t,i)=>{ if (t.text.trim()){ w[i]++; if (t.done) dn[i]++; } }); } if (Math.min(...w)>=6){ const r=w.map((x,i)=>dn[i]/x), nm=['the money one','the build one','the life one']; let lo=0,hi=0; r.forEach((x,i)=>{ if(x<r[lo]) lo=i; if(x>r[hi]) hi=i; }); if (r[hi]-r[lo]>=.25) out.push({ic:'🎯',t:`You finish ${nm[hi]} ${pc(r[hi])}% of the time and ${nm[lo]} ${pc(r[lo])}%.`,q:`${nm[lo]} gets done ${pc(r[lo])}% of the time. you know which one you’re avoiding.`,n:Math.min(...w)}); } else need('Which top 3 slot you avoid',Math.min(...w),6); }
  // 7 money after a check
  { const C=S.money.checks.filter(c=>c.got&&(c.gotOn||c.d)>=first), tx=(S.money.budget.txns||[]).filter(t=>t.cat==='flex'&&t.d>=first); if (C.length>=2&&tx.length>=10){ const near=k=>C.some(c=>{ const g=c.gotOn||c.d; return k>=g&&k<=addDays(g,3); }), sp={a:0,an:0,b:0,bn:0}; for (const k of days){ const v=tx.filter(t=>t.d===k).reduce((x,t)=>x+Math.abs(t.amt),0); if (near(k)){ sp.a+=v; sp.an++; } else { sp.b+=v; sp.bn++; } } if (sp.an>=4&&sp.bn>=8){ const a=sp.a/sp.an, b=sp.b/sp.bn; if (b>0&&a/b>=1.4) out.push({ic:'💸',t:`In the three days after a check lands you spend ${money0(a)} a day on flex. Other days, ${money0(b)}.`,q:`check lands and you spend ${money0(a)} a day. normal days ${money0(b)}. the check is not a personality.`,n:sp.an+sp.bn}); } } else need('Spending after a check lands',Math.min(C.length,2),2); }
  // 8 bench and the rest
  { const bd=new Set(ensureDatum().prototypes.flatMap(p=>(p.log||[]).filter(l=>l.kind==='session'&&l.d>=first).map(l=>l.d))), on=days.filter(k=>bd.has(k)), off=days.filter(k=>!bd.has(k)&&dayActive(k)); if (on.length>=4&&off.length>=6){ const a=avg(on.map(t3)), b=avg(off.map(t3)); if (Math.abs(a-b)>=.5) out.push({ic:'◆',t:`On bench days you finish ${r1(a)} of your top 3. On other active days, ${r1(b)}.`,q:a>b?`bench days you do ${r1(a)}/3. the wax fixes you apparently.`:`bench days you only do ${r1(b)>r1(a)?r1(a):r1(b)}/3 of the rest. the bench eats the day.`,n:on.length+off.length}); } else need('Bench days vs the rest',on.length,4); }
  return {found:out, pend, N};
}
function tellsCard(){ const T=tells();
  return `<div class="card sec"><div class="hdr"><h2>Your tells</h2><span class="sub">${T.found.length} found · ${T.N} day${T.N===1?'':'s'} of data</span></div>
    ${T.found.length?`<div class="stack" style="gap:8px;grid-template-columns:minmax(0,1fr)">${T.found.map(x=>`<div class="row" style="gap:10px;flex-wrap:nowrap;padding:10px 12px;border-radius:var(--r2);background:var(--card2);align-items:flex-start"><span style="flex:none;width:22px;text-align:center">${x.ic}</span><span style="min-width:0;font-size:14px">${esc(x.t)}<div class="sub" style="margin-top:2px">from ${x.n} day${x.n===1?'':'s'}</div></span></div>`).join('')}</div>`:`<div class="empty">📊 Needs a few more days</div>`}
    ${T.pend.length?`<details style="margin-top:12px"><summary>${T.pend.length} still being watched</summary><div class="stack" style="gap:8px;margin-top:8px;grid-template-columns:minmax(0,1fr)">${T.pend.map(p=>`<div style="font-size:13px"><div class="row between" style="gap:8px;flex-wrap:nowrap"><span style="min-width:0">${esc(p.label)}</span><span class="sub num" style="flex:none">${p.have}/${p.want}</span></div>${bar(p.want?p.have/p.want:0,'var(--muted)')}</div>`).join('')}</div></details>`:''}
    <div class="help" style="margin-top:10px">These are counted from your own log, not guessed. A pattern only shows once there are enough days behind it, and it disappears if it stops being true.</div></div>`; }
/* ---------- anniversaries: dates he marks that you didn't ---------- */
const ANN_MARKS=[7,30,50,100,150,200,250,300,365,500,730,1000,1095,1461,1826];
function annSources(){
  const D=ensureDatum(), min=a=>a.filter(Boolean).sort()[0]||'', logs=D.prototypes.flatMap(p=>p.log||[]), A=[];
  const add=(ic,name,d)=>{ if (d && d<=TODAY) A.push({ic,name,d}); };
  add('🚀','your first day in Tega.exe',min(Object.keys(S.days)));
  add('◆','you started your first Datum piece',min(D.prototypes.map(p=>p.started)));
  add('🕯️','your first bench session',min(logs.filter(l=>l.kind==='session').map(l=>l.d)));
  add('🎨','the first piece on your art wall',min((S.art||[]).map(a=>a.d)));
  add('🎸','your first logged guitar session',min((S.gtr?.log||[]).map(l=>l.d)));
  add('📱','your first logged post',min((S.logs||[]).filter(l=>l.kind==='post').map(l=>l.d)));
  add('🔁','your first weekly reset',min(Object.values(S.weeks||{}).map(w=>w.review&&w.review.done&&(w.review.at||w.reset))));
  for (const p of D.prototypes) if (p.completed) add('✅',`you finished ${p.name}`,p.completed);
  for (const x of (S.gtr?.songs||[])) if (x.cleanOn) add('🎶',`you got “${x.name}” clean`,x.cleanOn);
  for (const [l,d] of Object.entries(S.lvlAt||{})) add('⚡',`you evolved at Lv ${l}`,d);
  return A;
}
const annLabel = n => n===365?'1 year':n===730?'2 years':n===1095?'3 years':n===1461?'4 years':n===1826?'5 years':`${n} days`;
function annToday(){ return annSources().filter(a=>ANN_MARKS.includes(daysBetween(a.d,TODAY))).map(a=>({...a,n:daysBetween(a.d,TODAY)})); }
function annNext(k=5){ const out=[]; for (const a of annSources()){ const el=daysBetween(a.d,TODAY), m=ANN_MARKS.find(x=>x>el); if (m) out.push({...a,n:m,inD:m-el,on:addDays(a.d,m)}); } return out.sort((x,y)=>x.inD-y.inD).slice(0,k); }
function annBanner(){ const A=annToday(); if(!A.length) return ''; return A.slice(0,2).map(a=>`<div class="rare"><span>${a.ic}</span><div><b>${annLabel(a.n)} since ${esc(a.name)}</b><small>${nice(a.d)} · he remembered so you didn’t have to</small></div></div>`).join(''); }
function annCard(){ const N=annNext(6), T=annToday(); return `<div class="card sec"><div class="hdr"><h2>Dates to remember</h2><span class="sub">${T.length?`${T.length} today`:'next up'}</span></div>
    ${N.length?`<div class="stack" style="gap:8px;grid-template-columns:minmax(0,1fr)">${N.map(a=>`<div class="row between" style="gap:10px;flex-wrap:nowrap;font-size:13px"><span style="min-width:0">${a.ic} <b>${annLabel(a.n)}</b> since ${esc(a.name)}</span><span class="sub" style="flex:none">${a.inD===1?'tomorrow':`in ${a.inD}d`} · ${nice(a.on)}</span></div>`).join('')}</div>`:`<div class="empty">📅 No dates yet</div>`}</div>`; }
/* ---------- datum moodboard: pinned references and the palette inside them ---------- */
let moodBusy=false, moodOpenId=null, moodDel=false;
async function moodPalette(file){ try { const bmp=await createImageBitmap(file), c=document.createElement('canvas'); c.width=c.height=48; const x=c.getContext('2d'); x.drawImage(bmp,0,0,48,48); const d=x.getImageData(0,0,48,48).data, cnt={};
    for (let i=0;i<d.length;i+=4){ const k=((d[i]>>4)<<8)|((d[i+1]>>4)<<4)|(d[i+2]>>4); (cnt[k] ||= [0,0,0,0]); cnt[k][0]++; cnt[k][1]+=d[i]; cnt[k][2]+=d[i+1]; cnt[k][3]+=d[i+2]; }
    const cols=Object.values(cnt).sort((a,b)=>b[0]-a[0]).map(v=>[Math.round(v[1]/v[0]),Math.round(v[2]/v[0]),Math.round(v[3]/v[0]),v[0]]), pick=[];
    for (const c2 of cols){ if (pick.every(p=>Math.abs(p[0]-c2[0])+Math.abs(p[1]-c2[1])+Math.abs(p[2]-c2[2])>70)) pick.push(c2); if (pick.length>=5) break; }
    return pick.map(p=>'#'+[p[0],p[1],p[2]].map(v=>v.toString(16).padStart(2,'0')).join('')); } catch(e){ return []; } }
async function moodAdd(input){ const fs=[...(input.files||[])].filter(f=>!f.type||f.type.startsWith('image/')).slice(0,12); if(!fs.length) return; if(!benchAssets){ toast('Pinning needs the app signed in with edit access'); return; }
  moodBusy=true; render(); const D=ensureDatum(); D.mood ||= []; let ok=0;
  for (const f of fs){ try { const cols=await moodPalette(f), id=await artUpload(f); D.mood.push({id:uid(), d:TODAY, img:id, note:'', cols}); ok++; } catch(e){} }
  moodBusy=false; commit({skipXp:true}); toast(ok?`Pinned ${ok}`:'Upload failed. Try again.'); }
function moodAddColor(e){ e.preventDefault(); const v=document.getElementById('moodHex').value.trim(), m=v.match(/^#?([0-9a-f]{6})$/i); if(!m){ toast('Use a hex colour like #c9a54a'); return false; } const D=ensureDatum(); (D.mood ||= []).push({id:uid(), d:TODAY, img:'', note:'', cols:['#'+m[1].toLowerCase()]}); commit({skipXp:true}); return false; }
function moodBoardPalette(){ const M=ensureDatum().mood||[], all=M.flatMap(m=>(m.cols||[]).map((c,i)=>[c,m.img?5-i:8])), pick=[]; const rgb=h=>[1,3,5].map(i=>parseInt(h.slice(i,i+2),16));
  for (const [c,w] of all){ const a=rgb(c), hit=pick.find(p=>{ const b=rgb(p.c); return Math.abs(a[0]-b[0])+Math.abs(a[1]-b[1])+Math.abs(a[2]-b[2])<60; }); if (hit) hit.w+=w; else pick.push({c,w}); }
  return pick.sort((x,y)=>y.w-x.w).slice(0,7).map(p=>p.c); }
function moodCopy(c){ const done=()=>toast(c+' copied'); try { navigator.clipboard.writeText(c).then(done).catch(()=>toast(c)); } catch(e){ toast(c); } }
function openMood(id){ moodOpenId=id; moodDel=false; renderMood(); }
function closeMood(){ const m=document.getElementById('md'); if(m) m.remove(); moodOpenId=null; }
function moodSet(v){ const x=(ensureDatum().mood||[]).find(x=>x.id===moodOpenId); if(x){ x.note=v.trim().slice(0,200); commit({skipXp:true}); } }
function moodRemove(){ const D=ensureDatum(), x=(D.mood||[]).find(x=>x.id===moodOpenId); if(!x) return; if(!moodDel){ moodDel=true; renderMood(); return; } D.mood=D.mood.filter(m=>m.id!==x.id); if (x.img&&benchAssets&&!D.prototypes.some(p=>(p.refs||[]).some(r=>r.img===x.img))) Promise.resolve().then(()=>benchAssets.delete(x.img)).catch(()=>{}); closeMood(); commit({skipXp:true}); toast('Unpinned'); }
function renderMood(){ const x=(ensureDatum().mood||[]).find(x=>x.id===moodOpenId); if(!x){ closeMood(); return; } let m=document.getElementById('md'); if(!m){ m=document.createElement('div'); m.id='md'; document.body.appendChild(m); }
  m.className='modal'; m.innerHTML=`<div class="card ci-card"><div class="row between" style="margin-bottom:10px"><span class="tag" style="color:var(--accent2)">Pinned ${nice(x.d)}</span><button class="x" onclick="closeMood()" aria-label="Close">✕</button></div>
    ${x.img?`<img src="${BLOBURL}${x.img}" alt="" style="width:100%;border-radius:14px;display:block;background:var(--card2)">`:`<div style="height:140px;border-radius:14px;background:${x.cols[0]}"></div>`}
    <div class="row" style="gap:6px;margin-top:10px">${(x.cols||[]).map(c=>`<button class="mdsw" style="background:${c}" onclick="moodCopy('${c}')" aria-label="Copy ${c}"></button>`).join('')}</div>
    <input class="inp" style="width:100%;box-sizing:border-box;margin-top:10px" placeholder="why this one? (texture, shape, mood)" value="${esc(x.note||'')}" onchange="moodSet(this.value)">
    <div class="row between" style="margin-top:12px"><span class="sub">tap a colour to copy its hex</span><button class="btn ghost sm" style="${moodDel?'color:var(--bad)':''}" onclick="moodRemove()">${moodDel?'Tap again to unpin':'Unpin'}</button></div></div>`; }
function dMood(){ const D=ensureDatum(), M=(D.mood||[]).slice().reverse(), P=moodBoardPalette();
  return `<div class="card sec"><div class="hdr"><h2>Moodboard</h2><span class="sub">${M.length} pinned</span></div>
    ${P.length?`<div class="tag" style="margin-bottom:6px">Palette he pulled from your pins</div><div class="mdpal">${P.map(c=>`<button style="background:${c}" onclick="moodCopy('${c}')" aria-label="Copy ${c}"><span>${c}</span></button>`).join('')}</div>`:''}
    <div class="row" style="gap:8px;margin-top:${P.length?12:0}px;flex-wrap:nowrap"><label class="btn" style="flex:1;justify-content:center;cursor:pointer">${moodBusy?'Pinning…':'＋ Pin references'}<input type="file" accept="image/*" multiple hidden ${moodBusy?'disabled':''} onchange="moodAdd(this)"></label></div>
    <form class="inline" style="margin-top:8px" onsubmit="return moodAddColor(event)"><input class="inp" id="moodHex" placeholder="or pin a colour · #c9a54a" required><button class="btn ghost sm">Pin</button></form>
    <div class="help" style="margin-top:8px">Screenshots, textures, other people’s work, a colour you saw. Save to Photos, then pin. Private to you.</div></div>
  ${M.length?`<div class="mdgrid sec">${M.map(x=>`<button data-hold="mood:${x.id}" onclick="openMood('${x.id}')" aria-label="Open pin">${x.img?`<img src="${BLOBURL}${x.img}" alt="" loading="lazy">`:`<div style="aspect-ratio:1;background:${x.cols[0]}"></div>`}<span class="mdc">${(x.cols||[]).slice(0,5).map(c=>`<i style="background:${c}"></i>`).join('')}</span>${x.note?`<small>${esc(x.note)}</small>`:''}</button>`).join('')}</div>`:''}`; }
/* ---------- b305: piece board — references for one piece next to your own photos of it ---------- */
let pbId=null, pbR=0, pbW=-1, pbMode='side', pbCut=50, pbPick=false, pbBusy=false, pbDel=false;
const pbP = () => ensureDatum().prototypes.find(p=>p.id===pbId);
const pbWork = p => (p.log||[]).filter(l=>l.photo);
function pbOpen(id){ pbId=id; pbR=0; pbW=-1; pbPick=false; pbDel=false; pbRender(); }
function pbClose(){ document.getElementById('pb')?.remove(); pbId=null; }
async function pbAdd(input){ const fs=[...(input.files||[])].filter(f=>!f.type||f.type.startsWith('image/')).slice(0,12), p=pbP(); if (!fs.length||!p) return;
  if (!benchAssets){ toast('Adding pictures needs the app signed in with edit access'); return; }
  pbBusy=true; pbRender(); let ok=0; for (const f of fs){ try { const img=await artUpload(f); (p.refs ||= []).push({id:uid(), img, d:TODAY, from:'upload'}); ok++; } catch(e){} }
  pbBusy=false; pbR=(p.refs||[]).length-1; commit({skipXp:true}); pbRender(); toast(ok?`Added ${ok}`:'Upload failed. Try again.'); }
function pbFromMood(mid){ const p=pbP(), m=(ensureDatum().mood||[]).find(x=>x.id===mid); if (!p||!m||!m.img) return;
  if ((p.refs ||= []).some(r=>r.img===m.img)){ toast('Already on this board'); return; } p.refs.push({id:uid(), img:m.img, d:TODAY, from:'mood'}); pbR=p.refs.length-1; pbPick=false; commit({skipXp:true}); pbRender(); }
// taking a reference off keeps the picture itself (it may be pinned elsewhere); a second tap confirms
function pbRemove(){ const p=pbP(), r=(p?.refs||[])[pbR]; if (!r) return; if (!pbDel){ pbDel=true; pbRender(); return; }
  (ensureDatum().refsTrash ||= []).push({...r, piece:p.id, deletedAt:TODAY}); p.refs.splice(pbR,1); pbR=Math.max(0,pbR-1); pbDel=false; commit({skipXp:true}); pbRender(); }
function pbSel(k,i){ if (k==='r') pbR=i; else pbW=i; pbDel=false; pbRender(); }
function pbSetCut(v){ pbCut=+v; const t=document.querySelector('#pb .pb-top'), h=document.querySelector('#pb .pb-hand'); if (t) t.style.clipPath=`inset(0 0 0 ${pbCut}%)`; if (h) h.style.left=pbCut+'%'; }
function pbRender(){ const p=pbP(); if (!p){ pbClose(); return; } let m=document.getElementById('pb');
  if (!m){ m=document.createElement('div'); m.id='pb'; m.addEventListener('click',e=>{ if (e.target===m) pbClose(); }); document.body.appendChild(m); }
  const R=p.refs||[], W=pbWork(p), r=R[Math.min(pbR,R.length-1)], wi=pbW<0?W.length-1:Math.min(pbW,W.length-1), w=W[wi], M=(ensureDatum().mood||[]).filter(x=>x.img);
  const pane=(src,label,empty)=>`<figure class="pb-pane">${src?`<img src="${BLOBURL}${src}" alt="">`:`<div class="pb-empty">${empty}</div>`}<figcaption>${label}</figcaption></figure>`;
  const cmp = pbMode==='slide' && r && w
    ? `<div class="pb-slide"><img src="${BLOBURL}${r.img}" alt=""><img class="pb-top" src="${BLOBURL}${w.photo}" alt="" style="clip-path:inset(0 0 0 ${pbCut}%)"><i class="pb-hand" style="left:${pbCut}%"></i><span class="pb-l">Reference</span><span class="pb-r">Yours</span></div>
       <input class="pb-range" type="range" min="0" max="100" value="${pbCut}" oninput="pbSetCut(this.value)" aria-label="Slide between reference and yours">`
    : `<div class="pb-side">${pane(r&&r.img,'Reference','Add a reference ↓')}${pane(w&&w.photo,'Yours'+(w?` · ${nice(w.d)}`:''),'Add a photo ↓')}</div>`;
  const thumbs=(L,k,cur,img)=>L.map((x,i)=>`<button class="${i===cur?'on':''}" data-hold="${k==='r'?`pbref:${p.id}|${x.id}`:`dph:${x.photo}`}" onclick="pbSel('${k}',${i})" aria-label="${k==='r'?'Reference':'Photo'} ${i+1}"><img src="${BLOBURL}${img(x)}" alt="" loading="lazy"></button>`).join('');
  m.className='modal'; m.innerHTML=`<div class="card pb-card">
    <div class="row between"><span class="tag">${esc(p.id)} · ${esc(p.name)}</span><button class="x" onclick="pbClose()" aria-label="Close">✕</button></div>
    <div class="seg pb-mode"><button class="${pbMode==='side'?'on':''}" onclick="pbMode='side';pbRender()">Side by side</button><button class="${pbMode==='slide'?'on':''}" onclick="pbMode='slide';pbRender()" ${r&&w?'':'disabled'}>Slide</button></div>
    ${cmp}
    <div class="row between pb-h"><b>References <span class="sub">${R.length}</span></b>${r?`<button class="btn ghost sm" style="${pbDel?'color:var(--bad)':''}" onclick="pbRemove()">${pbDel?'Tap again':'Remove'}</button>`:''}</div>
    <div class="pb-strip">${thumbs(R,'r',Math.min(pbR,R.length-1),x=>x.img)}<label class="pb-add">${pbBusy?'…':'＋'}<input type="file" accept="image/*" multiple hidden ${pbBusy?'disabled':''} onchange="pbAdd(this)"></label>${M.length?`<button class="pb-add" onclick="pbPick=!pbPick;pbRender()" aria-label="From the moodboard">📌</button>`:''}</div>
    ${pbPick?`<div class="pb-strip pb-mood">${M.slice().reverse().map(x=>`<button onclick="pbFromMood('${x.id}')" aria-label="Add this pin"><img src="${BLOBURL}${x.img}" alt="" loading="lazy"></button>`).join('')}</div>`:''}
    <div class="row between pb-h"><b>Yours <span class="sub">${W.length}</span></b></div>
    <div class="pb-strip">${thumbs(W,'w',wi,x=>x.photo)}<label class="pb-add">📷<input type="file" accept="image/*" capture="environment" hidden onchange="benchPhoto('${p.id}',this).then(()=>{ pbW=-1; pbRender(); })"></label></div></div>`; }
/* ---------- riff vault: short clips of you playing, kept in order ---------- */
let riffBusy=false, riffPlay=null, riffDel=null;
async function riffAdd(input){ const f=(input.files||[])[0]; if(!f) return; if(!benchAssets){ toast('Adding clips needs the app signed in with edit access'); return; }
  if (f.size>20*1024*1024){ toast('That clip is over 20 MB. Trim it to about 10 seconds or record at a lower quality.'); return; }
  riffBusy=true; render(); const G=gtr(); G.riffs ||= []; let id=null, code='';
  const types=[f.type&&f.type.startsWith('video/')?undefined:null, {type:'video/mp4'}, {type:'video/quicktime'}].filter(t=>t!==null);
  for (const t of types){ try { const r=await benchAssets.upload(f,t); id=r.id; break; } catch(e){ code=e&&e.code||code; if (code!=='unsupported_type') break; } }
  riffBusy=false;
  if (!id){ render(); toast(code==='unsupported_type'?'That file type can’t be stored. Record a short video clip instead of a voice memo.':code==='too_large'?'That clip is too big. Keep it to about 10 seconds.':'Upload failed. Try again.'); return; }
  G.riffs.push({id:uid(), d:TODAY, vid:id, t:(document.getElementById('riffNote')?.value||'').trim().slice(0,80), song:document.getElementById('riffSong')?.value||''});
  const d=ensureDay(TODAY); if (S.habits.some(h=>h.id==='guitar')) d.habits.guitar=true; commit(); toast('🎸 Clip saved to the vault'); }
function riffRemove(id){ const G=gtr(); if (riffDel!==id){ riffDel=id; render(); return; } const x=(G.riffs||[]).find(r=>r.id===id); G.riffs=(G.riffs||[]).filter(r=>r.id!==id); if (x&&benchAssets) Promise.resolve().then(()=>benchAssets.delete(x.vid)).catch(()=>{}); riffDel=null; commit({skipXp:true}); }
function riffCard(){ const G=gtr(), R=(G.riffs||[]).slice().sort((a,b)=>a.d<b.d?1:-1), sName=id=>G.songs.find(x=>x.id===id)?.name||'';
  const item=(r,lab)=>`<div data-hold="riff:${r.id}" style="padding:10px 12px;border-radius:var(--r2);background:var(--card2)"><div class="row between" style="gap:8px;flex-wrap:nowrap"><span style="min-width:0;font-size:13px"><b>${lab?lab+' · ':''}${nice(r.d)}</b>${r.song&&sName(r.song)?` · ${esc(sName(r.song))}`:''}${r.t?`<div class="sub">${esc(r.t)}</div>`:''}</span><span class="row" style="gap:6px;flex-wrap:nowrap;flex:none"><button class="btn ghost sm" onclick="riffPlay=riffPlay==='${r.id}'?null:'${r.id}';render()">${riffPlay===r.id?'Hide':'▶ Play'}</button><button class="x" style="${riffDel===r.id?'color:var(--bad)':''}" onclick="riffRemove('${r.id}')" aria-label="${riffDel===r.id?'Tap again to delete':'Delete clip'}">${riffDel===r.id?'sure?':'✕'}</button></span></div>${riffPlay===r.id?`<video src="${BLOBURL}${r.vid}" controls playsinline autoplay style="width:100%;max-height:300px;border-radius:12px;margin-top:8px;background:#000"></video>`:''}</div>`;
  return `<div class="card sec"><div class="hdr"><h2>Riff vault</h2><span class="sub">${R.length} clip${R.length===1?'':'s'}</span></div>
    ${R.length>=2?`<div class="tag" style="margin-bottom:6px">Then and now</div><div class="stack" style="gap:6px;margin-bottom:12px;grid-template-columns:minmax(0,1fr)">${item(R[R.length-1],'First')}${item(R[0],'Latest')}</div>`:''}
    <div class="stack" style="gap:8px;grid-template-columns:minmax(0,1fr)"><input class="inp" id="riffNote" style="width:100%;box-sizing:border-box" placeholder="what is it? (riff, solo, chord change)">${G.songs.length?`<select class="inp" id="riffSong" style="width:100%;box-sizing:border-box"><option value="">no song</option>${G.songs.map(x=>`<option value="${x.id}">${esc(x.name)}</option>`).join('')}</select>`:''}<label class="btn" style="justify-content:center;cursor:pointer">${riffBusy?'Uploading…':'＋ Add a clip'}<input type="file" accept="video/*" hidden ${riffBusy?'disabled':''} onchange="riffAdd(this)"></label></div>
    <div class="help" style="margin-top:8px">Film about 10 seconds of you playing with your phone camera, then add it here. The app can’t use your microphone directly, so it has to be a clip you recorded. 20 MB limit per clip.</div>
    ${R.length>2||R.length===1?`<div class="tag" style="margin:12px 0 6px">${R.length===1?'In the vault':'All clips'}</div><div class="stack" style="gap:6px;grid-template-columns:minmax(0,1fr)">${R.map(r=>item(r,'')).join('')}</div>`:''}</div>`; }
/* ---------- art viewer: swipe through pieces, pinch or double-tap to zoom, crop ---------- */
let avList=[], avIdx=0, avZ={s:1,x:0,y:0}, avG=null, avTap=0, avBusy=false;
const avPiece = () => (S.art||[]).find(a=>a.id===avList[avIdx]);
function openViewer(id){ const A=(S.art||[]).slice().sort((a,b)=>a.d<b.d?1:a.d>b.d?-1:0).filter(a=>artFilter!=='datum'||!!a.proto); avList=A.map(a=>a.id); avIdx=Math.max(0,avList.indexOf(id)); if (!avList.length) return; renderViewer(); }
function closeViewer(){ const m=document.getElementById('av'); if(m) m.remove(); document.documentElement.style.overflow=''; avList=[]; }
function avHead(){ const a=avPiece(), h=document.getElementById('av-h'), c=document.getElementById('av-c'); if(!a||!h) return; h.textContent=`${avIdx+1} / ${avList.length}`; c.innerHTML=`<b>${esc(a.title||'Untitled')}</b><span>${nice(a.d)}${a.imgs.length>1?` · ${a.imgs.length} steps`:''}${a.proto?` · ◆ ${a.proto==='datum'?'Datum':a.proto}`:''}</span>`; const u=document.getElementById('av-u'); if (u) u.hidden=!(a.crops&&a.crops[a.imgs[a.imgs.length-1]]); }
function avApply(anim){ const img=document.querySelector(`#av .av-s[data-i="${avIdx}"] img`), t=document.querySelector('#av .av-t'); if(!img||!t) return; img.style.transition=anim?'transform .2s ease':'none'; img.style.transform=`translate(${avZ.x}px,${avZ.y}px) scale(${avZ.s})`; t.style.overflowX=avZ.s>1.01?'hidden':'auto'; }
function avClamp(){ const sl=document.querySelector(`#av .av-s[data-i="${avIdx}"]`), img=sl&&sl.querySelector('img'); if(!img) return; const w=img.offsetWidth, h=img.offsetHeight, mx=Math.max(0,(w*avZ.s-sl.clientWidth)/2), my=Math.max(0,(h*avZ.s-sl.clientHeight)/2); avZ.x=clamp(avZ.x,-mx,mx); avZ.y=clamp(avZ.y,-my,my); }
function avReset(anim){ avZ={s:1,x:0,y:0}; avApply(anim); }
function avToggle(cx,cy){ const sl=document.querySelector(`#av .av-s[data-i="${avIdx}"]`); if(!sl) return; if (avZ.s>1.01){ avReset(true); return; } const r=sl.getBoundingClientRect(), s=2.6; avZ={s, x:(r.left+r.width/2-cx)*(s-1), y:(r.top+r.height/2-cy)*(s-1)}; avClamp(); avApply(true); }
function avTouch(e){ const T=e.touches;
  if (e.type==='touchstart'){ if (T.length===2){ avG={d:Math.hypot(T[0].clientX-T[1].clientX,T[0].clientY-T[1].clientY), s:avZ.s, x:avZ.x, y:avZ.y, cx:(T[0].clientX+T[1].clientX)/2, cy:(T[0].clientY+T[1].clientY)/2}; e.preventDefault(); } else if (T.length===1){ avG={one:true, px:T[0].clientX, py:T[0].clientY, x:avZ.x, y:avZ.y, moved:false}; } return; }
  if (e.type==='touchmove'){ if(!avG) return; if (T.length===2 && avG.d){ const d=Math.hypot(T[0].clientX-T[1].clientX,T[0].clientY-T[1].clientY), cx=(T[0].clientX+T[1].clientX)/2, cy=(T[0].clientY+T[1].clientY)/2; avZ.s=clamp(avG.s*d/avG.d,1,6); avZ.x=avG.x+(cx-avG.cx); avZ.y=avG.y+(cy-avG.cy); avClamp(); avApply(false); e.preventDefault(); }
    else if (T.length===1 && avG.one){ const dx=T[0].clientX-avG.px, dy=T[0].clientY-avG.py; if (Math.abs(dx)+Math.abs(dy)>8) avG.moved=true; if (avZ.s>1.01){ avZ.x=avG.x+dx; avZ.y=avG.y+dy; avClamp(); avApply(false); e.preventDefault(); } } return; }
  if (T.length===0){ const g=avG; avG=null; if (avZ.s<1.05) avReset(true); if (g&&g.one&&!g.moved){ const now=Date.now(); if (now-avTap<320){ avTap=0; avToggle(g.px,g.py); } else avTap=now; } } }
function avScroll(){ const t=document.querySelector('#av .av-t'); if(!t) return; const i=Math.round(t.scrollLeft/Math.max(1,t.clientWidth)); if (i!==avIdx && i>=0 && i<avList.length){ avReset(false); avIdx=i; avZ={s:1,x:0,y:0}; avHead(); } }
function renderViewer(){ let m=document.getElementById('av'); if(!m){ m=document.createElement('div'); m.id='av'; document.body.appendChild(m); }
  const P=avList.map(id=>(S.art||[]).find(a=>a.id===id)).filter(Boolean); avList=P.map(a=>a.id); if(!P.length){ closeViewer(); return; } avIdx=clamp(avIdx,0,P.length-1); avZ={s:1,x:0,y:0};
  m.className='artv'; m.innerHTML=`<div class="av-top"><button class="lkb-x" style="position:static" onclick="closeViewer()" aria-label="Close">✕</button><span id="av-h" class="num"></span><span class="row" style="gap:6px;flex-wrap:nowrap"><button class="av-b" id="av-u" hidden onclick="avUncrop()">Undo crop</button>${benchAssets?`<button class="av-b" onclick="avCropOpen()">Crop</button>`:''}<button class="av-b" onclick="const id=avList[avIdx];closeViewer();openArt(id)">Details</button></span></div>
    <div class="av-t">${P.map((a,i)=>`<div class="av-s" data-i="${i}"><img src="${BLOBURL}${a.imgs[a.imgs.length-1]}" alt="${esc(a.title||'art')}" ${Math.abs(i-avIdx)>1?'loading="lazy"':''} draggable="false"></div>`).join('')}</div>
    <div class="av-cap" id="av-c"></div>`;
  document.documentElement.style.overflow='hidden';
  const t=m.querySelector('.av-t'); t.scrollLeft=avIdx*t.clientWidth; t.addEventListener('scroll',avScroll,{passive:true});
  for (const ev of ['touchstart','touchmove','touchend','touchcancel']) t.addEventListener(ev,avTouch,{passive:false});
  t.addEventListener('dblclick',e=>avToggle(e.clientX,e.clientY));
  requestAnimationFrame(()=>{ t.scrollLeft=avIdx*t.clientWidth; }); avHead(); }
/* crop */
let avC=null;
function avCropOpen(){ const a=avPiece(); if(!a||!benchAssets) return; avReset(false); let m=document.getElementById('avc'); if(!m){ m=document.createElement('div'); m.id='avc'; document.body.appendChild(m); }
  m.className='artvc'; m.innerHTML=`<div class="av-top"><button class="av-b" onclick="avCropClose()">Cancel</button><span class="row" style="gap:6px;flex-wrap:nowrap">${[['free','Free'],['1','1:1'],['0.8','4:5']].map(([k,l])=>`<button class="av-b avr" data-r="${k}" onclick="avCropRatio('${k}')">${l}</button>`).join('')}</span><button class="av-b" style="background:#fff;color:#000" id="avc-save" onclick="avCropSave()">Save</button></div>
    <div class="avc-stage"><div class="avc-wrap"><img id="avc-img" src="${BLOBURL}${a.imgs[a.imgs.length-1]}" alt="" draggable="false"><div class="avc-box" id="avc-box"><i data-h="nw"></i><i data-h="ne"></i><i data-h="sw"></i><i data-h="se"></i></div></div></div>
    <div class="av-cap"><span>Drag the corners, or drag inside the box to move it. Your original is kept, so a crop can be undone.</span></div>`;
  const img=m.querySelector('#avc-img'), init=()=>{ const w=img.clientWidth, h=img.clientHeight; avC={x:w*.08,y:h*.08,w:w*.84,h:h*.84,W:w,H:h,r:0}; avCropPaint(); avCropRatio('free'); };
  if (img.complete&&img.naturalWidth) init(); else img.onload=init;
  const box=m.querySelector('#avc-box'); let g=null;
  box.addEventListener('pointerdown',e=>{ if(!avC) return; box.setPointerCapture(e.pointerId); g={h:e.target.dataset.h||'move',px:e.clientX,py:e.clientY,o:{...avC}}; e.preventDefault(); });
  box.addEventListener('pointermove',e=>{ if(!g) return; const dx=e.clientX-g.px, dy=e.clientY-g.py, o=g.o, MIN=44; let {x,y,w,h}=o;
    if (g.h==='move'){ x=clamp(o.x+dx,0,avC.W-o.w); y=clamp(o.y+dy,0,avC.H-o.h); }
    else { const L=g.h.includes('w'), Tp=g.h.includes('n'); let x1=o.x, y1=o.y, x2=o.x+o.w, y2=o.y+o.h;
      if (L) x1=clamp(o.x+dx,0,x2-MIN); else x2=clamp(o.x+o.w+dx,x1+MIN,avC.W);
      if (Tp) y1=clamp(o.y+dy,0,y2-MIN); else y2=clamp(o.y+o.h+dy,y1+MIN,avC.H);
      if (avC.r){ let nw=x2-x1, nh=nw/avC.r; const maxH=Tp?y2:avC.H-y1; if (nh>maxH){ nh=maxH; nw=nh*avC.r; } if (L) x1=x2-nw; else x2=x1+nw; if (Tp) y1=y2-nh; else y2=y1+nh; }
      x=x1; y=y1; w=x2-x1; h=y2-y1; }
    Object.assign(avC,{x,y,w,h}); avCropPaint(); });
  const end=()=>{ g=null; }; box.addEventListener('pointerup',end); box.addEventListener('pointercancel',end); }
function avCropPaint(){ const b=document.getElementById('avc-box'); if(!b||!avC) return; b.style.left=avC.x+'px'; b.style.top=avC.y+'px'; b.style.width=avC.w+'px'; b.style.height=avC.h+'px'; }
function avCropRatio(k){ if(!avC) return; avC.r=k==='free'?0:+k; document.querySelectorAll('#avc .avr').forEach(b=>b.classList.toggle('on',b.dataset.r===k)); if (avC.r){ let w=avC.W*.9, h=w/avC.r; if (h>avC.H*.9){ h=avC.H*.9; w=h*avC.r; } Object.assign(avC,{w,h,x:(avC.W-w)/2,y:(avC.H-h)/2}); avCropPaint(); } }
function avCropClose(){ const m=document.getElementById('avc'); if(m) m.remove(); avC=null; }
async function avCropSave(){ const a=avPiece(), img=document.getElementById('avc-img'); if(!a||!img||!avC||avBusy) return; avBusy=true; const btn=document.getElementById('avc-save'); if(btn){ btn.textContent='Saving…'; btn.disabled=true; }
  try { const k=img.naturalWidth/avC.W, sw=Math.max(1,Math.round(avC.w*k)), sh=Math.max(1,Math.round(avC.h*k)), c=document.createElement('canvas'); c.width=sw; c.height=sh; c.getContext('2d').drawImage(img,Math.round(avC.x*k),Math.round(avC.y*k),sw,sh,0,0,sw,sh);
    const blob=await new Promise((res,rej)=>{ try { c.toBlob(b=>b?res(b):rej({code:'canvas'}),'image/jpeg',.93); } catch(e){ rej({code:'canvas'}); } });
    const r=await benchAssets.upload(blob), old=a.imgs[a.imgs.length-1], orig=(a.crops&&a.crops[old])||old; a.imgs[a.imgs.length-1]=r.id; a.crops={...(a.crops||{})}; delete a.crops[old]; a.crops[r.id]=orig;
    if (old!==orig) Promise.resolve().then(()=>benchAssets.delete(old)).catch(()=>{});
    avBusy=false; avCropClose(); const keep=avIdx; commit({skipXp:true}); avIdx=keep; renderViewer(); toast('Cropped. The original is kept.');
  } catch(e){ avBusy=false; if(btn){ btn.textContent='Save'; btn.disabled=false; } toast(e&&e.code==='canvas'?'Couldn’t read that image to crop it.':e&&e.code==='not_granted'?'Saving isn’t allowed on this view.':'Crop didn’t save. Try again.'); } }
function avUncrop(){ const a=avPiece(); if(!a) return; const cur=a.imgs[a.imgs.length-1], orig=a.crops&&a.crops[cur]; if(!orig) return; a.imgs[a.imgs.length-1]=orig; delete a.crops[cur]; if (benchAssets) Promise.resolve().then(()=>benchAssets.delete(cur)).catch(()=>{}); const keep=avIdx; commit({skipXp:true}); avIdx=keep; renderViewer(); toast('Back to the original'); }
/* ---------- learn to draw: a fundamentals path with tips, a drill and somewhere to watch ---------- */
const ytq = q => 'https://www.youtube.com/results?search_query='+encodeURIComponent(q);
const DRAW_PATH=[
  {k:'lines',ic:'〰️',n:'Confident lines',why:'Everything else is made of lines. Wobbly lines make good ideas look bad.',
   tips:['Draw from your shoulder, not your wrist. Lock the wrist and move the whole arm.','Ghost the stroke in the air two or three times, then commit in one motion.','One fast line beats a slow hairy one. Don’t scratch back and forth.','Rotate the page so every line is pulled in your most comfortable direction.'],
   drill:'Put two dots anywhere on the page and join them with one straight stroke. Fill the page. Then repeat with curves through three dots.',
   links:[['Drawabox · Lesson 1: lines, ellipses and boxes (free course)','https://drawabox.com/lesson/1'],['Watch: ghosting and line confidence',ytq('drawing confident lines ghosting method beginner')]]},
  {k:'ellipses',ic:'⭕',n:'Circles and ellipses',why:'A tooth, a ring and a stone are all ellipses in perspective.',
   tips:['Draw through the shape twice before lifting the pen. It evens out the curve.','An ellipse is a circle seen at an angle. The narrower it is, the more side-on the circle.','Find the minor axis (the short line through the middle). It points where the cylinder points.','Aim for even, not perfect. Symmetry comes from speed and repetition.'],
   drill:'Rule a row of boxes and fit one ellipse inside each, touching all four sides. Then draw a tube as a stack of ellipses that get rounder toward the bottom.',
   links:[['Drawabox · Lesson 1 (ellipses section)','https://drawabox.com/lesson/1'],['Watch: how to draw ellipses in perspective',ytq('how to draw ellipses in perspective minor axis')]]},
  {k:'boxes',ic:'📦',n:'Boxes and perspective',why:'If you can turn a box in space, you can turn anything in space.',
   tips:['Start with a horizon line. Parallel edges going away from you meet at a point on it.','One point for looking straight at a face, two points for looking at a corner.','Edges that are further away are shorter. If the back of the box is bigger than the front, it’s wrong.','Draw the hidden back edges lightly. It forces the box to make sense.'],
   drill:'Draw ten boxes at ten different angles, all sitting on the same ground. Draw through them so the back edges show.',
   links:[['Watch: one and two point perspective basics',ytq('one point two point perspective drawing basics boxes')],['Drawabox · the 250 box challenge','https://drawabox.com/lesson/250boxes']]},
  {k:'light',ic:'🌗',n:'Light and shadow',why:'This is what made your ball study read as round. Shading is five named parts, not smudging.',
   tips:['Pick one light source and say out loud where it is before you shade.','The five parts: highlight, halftone, core shadow (darkest band on the object), reflected light, cast shadow.','Reflected light is never as bright as anything on the lit side. Keep it darker than you think.','Squint. If the light side and shadow side don’t separate into two clear shapes, push the darks.','Cast shadows are darkest and sharpest where the object touches the ground.'],
   drill:'Shade a sphere, a cube and a cylinder under the same light. Label the five parts on the sphere. Then do the sphere again with the light on the other side.',
   links:[['Proko · Pro tips for better shading','https://www.proko.com/lesson/pro-tips-for-better-shading'],['Watch: shading a sphere, light on form',ytq('proko shading light and form basics sphere')]]},
  {k:'measure',ic:'📏',n:'Proportion and measuring',why:'Most “I can’t draw” is measuring, not talent. It can be checked.',
   tips:['Hold your pencil at arm’s length to compare one length against another. Elbow locked every time.','Check angles by lining your pencil up with an edge, then carrying that tilt to the page.','Draw the empty shapes between things (negative space). They’re easier to see honestly.','Block the whole thing in lightly as big simple shapes before any detail.'],
   drill:'Draw a mug, a shoe and your own hand from life, ten minutes each. Measure at least three lengths against each other on every one.',
   links:[['Watch: how to measure proportions when drawing',ytq('how to measure proportions drawing sight size pencil beginner')]]},
  {k:'form',ic:'🧊',n:'Building form',why:'Complex objects are boxes, cylinders and spheres stuck together.',
   tips:['Break the object into two or three simple solids first. Detail goes on top of those.','Wrap contour lines around a form like rubber bands to show which way it turns.','Where two forms meet, draw the line where they intersect. That’s what makes it look solid.','Overlap sells depth: the thing in front cuts off the thing behind.'],
   drill:'Pick five objects on your desk. Draw each as simple solids with contour lines, no shading.',
   links:[['Drawabox · Lesson 2: contour lines and form','https://drawabox.com/lesson/2'],['Watch: constructing objects from simple forms',ytq('drawing objects from simple forms construction beginner')]]},
  {k:'teeth',ic:'🦷',n:'Teeth and the mouth',why:'This is the Datum one. A grill only looks right if the arch underneath it is right.',
   tips:['The teeth sit on a horseshoe curve. Draw that arch as an ellipse first, then place teeth on it.','Mark the centerline between the two front teeth and build outward in pairs.','Each tooth is a rounded box, not a flat tile. Side teeth turn away, so they get narrower.','Front six on top: two wide centrals, two smaller laterals, two pointed canines.','The gum line is a row of scallops. Getting that curve right does more than outlining each tooth.'],
   drill:'Draw the six upper front teeth from the front, from three-quarters, and from below. Then sketch one grill design over the three-quarter view.',
   links:[['Watch: how to draw teeth, structure first',ytq('how to draw teeth structure arch perspective tutorial')],['Watch: dental anatomy for artists',ytq('dental anatomy tooth shapes for artists')]]},
  {k:'metal',ic:'💍',n:'Rendering metal and stones',why:'So a sketch can show a client gold versus silver before anything is carved.',
   tips:['Metal is contrast. Put your darkest dark right next to your brightest highlight, with a hard edge between.','Polished metal reflects its surroundings as stripes. Matte metal is soft gradients.','Gold has warm brown darks and a yellow-white highlight. Silver is cool grey with a near-white highlight.','Leave the highlight as bare paper. You can’t draw white back in with a pencil.','A cut stone is a pattern of light and dark triangles. Draw the facets, then shade each one flat.'],
   drill:'Render a plain band in gold and again in silver. Then render one grill bar across two teeth with a single stone set in it.',
   links:[['Watch: how to render metal in a drawing',ytq('how to draw shiny metal chrome gold rendering tutorial')],['Watch: jewelry design sketching and gemstone rendering',ytq('jewelry design sketching rendering gemstones tutorial')]]},
  {k:'procreate',ic:'🖌️',n:'Procreate basics',why:'So a paper sketch can become a clean design you can recolour.',
   tips:['One thing per layer: sketch, line, colour, shadow. Name them.','Hold at the end of a stroke for QuickShape: clean lines, circles and ellipses.','Turn up StreamLine on your inking brush for smoother curves.','Alpha Lock or a clipping mask lets you shade inside a shape without going over the edge.','Two-finger tap is undo. Use it freely; that’s the advantage over paper.'],
   drill:'Photograph one paper sketch, import it, drop its opacity, and ink over it on a new layer. Add flat colour on a layer underneath.',
   links:[['Procreate · Beginners Series (official, free)','https://procreate.com/beginners-series'],['Ctrl+Paint · free digital painting library','https://www.ctrlpaint.com/library']]},
];
const DRAW_TIPS=DRAW_PATH.flatMap(st=>st.tips.map(t=>[st.n,t]));
function drawDone(k){ const L=(S.drawLearn ||= {}); if (L[k]) delete L[k]; else L[k]=TODAY; commit(); if (L[k]){ toast('Stage done. Next one’s open.'); } }
function drawDrill(k){ const st=DRAW_PATH.find(x=>x.k===k); if(!st) return; openArtAdd(); if (artDraft){ artDraft.title='Drill · '+st.n; artDraft.kind='art'; renderArtAdd(); } }

