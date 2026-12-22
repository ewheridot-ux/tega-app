/* ===================== rendering ===================== */
const VIEWS = ['life','learn','hustle','city','today','goals','week','quarter','year','vision','model','datum','money','deadlines','content','gym','trophies','evolve','social','bosses','arena','map','market','hall'];
let view = (location.hash||'#today').slice(1); if(!VIEWS.includes(view)) view='today';
let curDay = TODAY, curWeek = THIS_WEEK, curQ = S.quarters[THIS_Q] ? THIS_Q : Object.keys(S.quarters).sort().pop(), curY = S.years[THIS_Y] ? THIS_Y : Object.keys(S.years).sort().pop();
// b301: each section remembers where you were (10 min), like a native tab bar; a tab change inside a section keeps your height
const _secY={}, secOf=v=>LIFE.some(([k])=>k===v)||v==='life'?'life':GOALS.some(([k])=>k===v)||v==='goals'?'today':v;
window.addEventListener('hashchange', () => { const v=location.hash.slice(1); if(VIEWS.includes(v)){ const from=secOf(view), to=secOf(v); if (from!==to) _secY[from]={y:scrollY, t:Date.now()};
  const fromV=view; view=v; _navR=true; render(); const ky=_swY!=null&&Date.now()-_swYt<1500, m=_secY[to];
  if (AREA_VIEW[v] && (fromV==='map'||fromV==='today')) window.scrollTo(0,0);   /* b428: an area opened from the Map or Camp starts at its header */
  else if (ky) scrollTo(0,_swY); else if (from!==to && m && Date.now()-m.t<6e5) scrollTo(0,m.y); else window.scrollTo(0,0); _swY=null; } });   // b300: a tab change keeps your scroll; a new section starts at the top
const GOALS = [['week','Week'],['quarter','Season'],['year','Year'],['vision','5-Year']];
// b290: Life = the real categories that aren't work: your people, the side hustle, and what you're learning
const LIFE = [['social','Circle'],['learn','Learning']];   // b317: Hustle moved into Learning
let lLast = 'social';
let gLast = 'week';

/* b297: Life = Streetwear · Safety Orange. One header for Circle · Hustle · Learning: the three numbers and what's next, live */
function lifeNext(){ try { const c=lrContinue(); if (c) return {t:`${c.s.t} · ${c.x.name}${c.s.mins?` · ${c.s.mins} min`:''}`, go:'lrContinueGo()'};   // b324: whatever you were last on, straight to its step card
  const h=socAll().filter(e=>e.d>TODAY).sort((a,b)=>a.d.localeCompare(b.d))[0]; if (h) return {t:`${h.name} · ${nice(h.d)}`, go:"go('social')"}; } catch(e){} return null; }
// b315: “Next up” opens that subject and scrolls to its lesson list — before, on the Learning page itself it only scrolled to the top
function lrGoNext(id){ lrTab=id; const jump=()=>setTimeout(()=>{ const c=document.getElementById('lr-upnext'); if (c) c.scrollIntoView({behavior:'smooth', block:'start'}); }, 80);
  if (view==='learn'){ render(); jump(); } else { location.hash='learn'; jump(); } }
/* b330: two-way doorways — the bottom of each page links to the pages that feed it and the pages it feeds, so a booking, a sale or a
   payment is one tap from everywhere it matters. Labels only: each number lives on its own page. Add a page → add its line here. */
const XLINKS={
  money:[['📸','Modeling statement',"mTab='book';go('model')"],['◆','Datum orders',"dView='biz';go('datum')"],['📅','Bills & deadlines','dlSheetOpen()'],['🎯','Money goals',"go('quarter')"]],
  model:[['💵','Checks in Money',"moneyTab='now';go('money')"],['🧾','Taxes',"moneyTab='taxes';go('money')"],['📅','Calendar','dlSheetOpen()'],['📱','Post from a shoot',"ctTab='plan';go('content')"]],
  datum:[['💵','Revenue in Money',"moneyTab='now';go('money')"],['📚','Datum craft lessons',"lrTab='datum';go('learn')"],['📱','Post a piece',"ctTab='plan';go('content')"],['🎯','Datum goals',"go('quarter')"]],
  content:[['📸','Shoots',"mTab='now';go('model')"],['◆','Datum pieces',"dView='bench';go('datum')"],['✏️','Drawing lessons',"lrTab='draw';go('learn')"],['🎸','Guitar lessons',"lrTab='guitar';go('learn')"]],
  gym:[['🧘','Night stretch',"gTab='recovery';go('gym')"],['📅','This week',"go('week')"]],
  learn:[['◆','Datum bench',"dView='bench';go('datum')"],['🎨','Art & guitar',"ctTab='create';go('content')"],['🎯','Learning goals',"lrTab='goals';go('learn')"]],
  social:[['📅','Calendar','dlSheetOpen()'],['📸','Shoots & travel',"mTab='now';go('model')"],['🎯','Circle goals',"go('quarter')"]],
  quarter:[['❄️','Season hub','seasonOpen()']],
  week:[['📅','Calendar','dlSheetOpen()'],['❄️','Season hub','seasonOpen()']],
  today:[['📅','Calendar','dlSheetOpen()'],['❄️','Season hub','seasonOpen()'],['🧭','Timeline',"charGo('overview')"]]};
function xlinks(){ const L=XLINKS[view]; if (!L) return ''; return `<div class="xl sec"><small>Connected to</small><div>${L.map(([ic,t,go])=>`<button onclick="${go.replace(/"/g,'&quot;')}"><i>${ic}</i>${esc(t)}<em>›</em></button>`).join('')}</div></div>`; }
/* b330: every page has the same skeleton — (Life's header) → the area chip → the page's tabs → the page. A page's own hero sits under
   its tabs, so the tabs are always in the same place when you move between pages. Done once after each render, for every page. */
function pageSkeleton(){ const v=document.getElementById('view'); if (!v) return; const K=[...v.children], chip=K.find(e=>e.classList.contains('zhud')||e.classList.contains('ar-chip')), tabs=K.find(e=>e.matches('.seg.sec')&&e.querySelector('button.on'));
  if (!tabs) return; if (chip && (tabs.compareDocumentPosition(chip)&Node.DOCUMENT_POSITION_FOLLOWING)) { tabs.before(chip); return; }
  const at=chip||K.find(e=>e.classList.contains('lf-hero')); if (at && at.nextElementSibling!==tabs) at.after(tabs); }
/* b346: the LIFE RN banner is gone — it stacked a second hero under the zone card and repeated Circle/Learning numbers; each tab opens on its own content */
const lifeTabs = () => `<div class="seg sec" style="display:flex;width:100%;overflow:hidden">${LIFE.map(([k,l])=>`<button class="${view===k?'on':''}" style="flex:${l.length+2} 1 0;min-width:0;padding:9px 0;font-size:clamp(11px,3.4vw,12.5px);letter-spacing:0" onclick="go('${k}')">${l}</button>`).join('')}</div>`;
const goalsTabs = () => `<div class="seg sec gtabs" style="display:flex;width:100%;overflow:hidden">${[['today','Today'],...GOALS].map(([k,l])=>`<button class="${view===k?'on':''}" style="flex:${l.length+2} 1 0;min-width:0;padding:9px 0;font-size:clamp(11px,3.4vw,12.5px);letter-spacing:0" onclick="go('${k}')">${l}</button>`).join('')}</div>`;
const go = v => { if (v!=='today') pxNeed(); if (v==='city'||v==='bosses'){ chTab='world'; stMode='progress'; v='evolve'; if (view==='evolve'){ render(); window.scrollTo(0,0); return; } }   // b331: City + Bosses live in Character → World
  if (v === view && location.hash.slice(1) === v) { window.scrollTo({top:0, behavior:'smooth'}); return; } location.hash = v; };

function ring(pct, color, size=64){ const r=26, c=2*Math.PI*r; return `<div class="ring" style="width:${size}px;height:${size}px"><svg viewBox="0 0 64 64"><circle cx="32" cy="32" r="${r}" stroke="rgba(127,127,127,.2)"/><circle cx="32" cy="32" r="${r}" stroke="${color}" stroke-dasharray="${c}" stroke-dashoffset="${c - pct*c}"/></svg><div class="v">${Math.round(pct*100)}%</div></div>`; }
const bar = (pct,color='var(--accent)') => `<div class="bar"><b style="width:${Math.round(clamp(pct,0,1)*100)}%;background:${color}"></b></div>`;
const trackChip = k => `<span class="chip t" style="background:${tColor(k)}">${tIcon(k)} ${esc(T[k]?.name||k)}</span>`;
const trackSelect = (val, onchange) => `<select onchange="${onchange}"><option value="">track…</option>${TRACKS.map(t=>`<option value="${t.key}" ${t.key===val?'selected':''}>${t.icon} ${t.name}</option>`).join('')}</select>`;

let _derived=null; let _nsKick=false; let _pgLast=null;
// b298: a render that only changes page or tab reuses this version's cached numbers; anything that changes data (commit, sync, feed, a new day) still starts fresh
let _navR=false, _navDay=null;
let _enterK='';
function render(){
  if (typeof viewOn==='function' && S && !viewOn(view)){ view='map'; try { history.replaceState(null,'','#map'); } catch(e){} }   // b426: a plug-in that's off has no page
  if (view!==_enterK){ _enterK=view; requestAnimationFrame(()=>{ const v=document.getElementById('view'); if (!v) return; v.classList.add('enter'); setTimeout(()=>v.classList.remove('enter'),900); }); }   /* b345: bars fill when you land on a page, not on every tap */
  if (window.__r0==null) window.__r0=performance.now(); window.__r1=(window.__r1||0)+1;   // numbers for tests/perf.mjs
  if (typeof S!=='undefined' && S && _derived!==S){ _derived=S; try { deriveAll(); saveLocal(); } catch(e){} }
  if (typeof S!=='undefined' && S && S.money && !S.money.m221 && (typeof _dbSettled==='undefined' || _dbSettled)) setTimeout(()=>{ try { if (!S.money.m221) m221(); } catch(e){} }, 0);
  if (!_nsKick && typeof _dbSettled!=='undefined' && _dbSettled){ _nsKick=true; setTimeout(()=>liveRefresh('open'), 1200); }
  if (!_navR || _navDay!==TODAY) _mVer++; _navR=false; _navDay=TODAY;
  // b298: resolve Life / Goals to the real page first — the skin below was picked from 'life' and fell back to Night CRT
  if (view==='life') view = LIFE.some(([k])=>k===lLast) ? lLast : 'social';
  if (LIFE.some(([k])=>k===view)) lLast = view;
  if (view==='goals') view = GOALS.some(([k])=>k===gLast) ? gLast : 'week';
  if (GOALS.some(([k])=>k===view)) gLast = view;
  try { const want = view==='gym' ? 'arise' : view==='model' ? 'holo' : view==='datum' ? 'chrome' : view==='money' ? 'lab' : view==='content' ? 'vf' : LIFE.some(([k])=>k===view) ? 'study' : (()=>{ let k=null; try{ k=localStorage.getItem('okrquest-skin'); }catch(e){} return k||(S&&S.skin)||'crt'; })(); if (document.documentElement.getAttribute('data-skin')!==want) document.documentElement.setAttribute('data-skin', want); if (want==='study'){ document.documentElement.setAttribute('data-look','street'); document.documentElement.removeAttribute('data-pal'); } else { document.documentElement.removeAttribute('data-look'); document.documentElement.removeAttribute('data-pal'); } } catch(e){}
  refreshToday(); releaseEvo(); try { travelTick(); } catch(e){}
  const xp=computeXP(), lvl=levelFor(xp), st=streaks();
  const app=document.getElementById('app');
  const nav = [['today','Today'],['life','Life'],['model','Model'],['content','Content'],['datum','Datum'],['gym','Gym'],['money','Money']];
  if (view==='deadlines'){ view='today'; setTimeout(()=>dlSheetOpen(),0); }
  if (view==='trophies'){ view='evolve'; stMode='settings'; setTab='trophies'; }
  const stg = stageOf(lvl);
  const _oldV=document.getElementById('view'), _oldR=(_oldV && _pgLast && _pgLast!==view && !_swAnim && secOf(_pgLast)!==secOf(view)) ? _oldV.getBoundingClientRect() : null;   // b302: for the section dissolve
  try { lookApply(); } catch(e){}   // b442: a new player's chosen look (your own sprites always win)
  app.innerHTML = `
    <div class="topbar">
      <div class="brand"><button class="pfp-sm ${view==='city'||view==='evolve'?'on':''}" style="--ringc:${ringCss(lvl)}" onclick="charGo('overview')" aria-label="Your character">${pfpMini(stg)}</button><button class="iconbtn tg-ask" onclick="coachOpen()" title="Ask Tega" aria-label="Ask Tega"><svg viewBox="0 0 24 24" width="19" height="19" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linejoin="round"><path d="M4 5h16v11H9l-5 4z"/><path d="M8 10h.01M12 10h.01M16 10h.01" stroke-linecap="round" stroke-width="3"/></svg></button></div>
      <div class="wordmark logo" role="button" tabindex="0" aria-label="Home" style="cursor:pointer" onclick="go('today');scrollTo({top:0,behavior:'smooth'})">${logoSVG(24)}</div>
      <div class="right"><span class="sync ${dbStatus==='cloud'?'on':''}" id="sync" onclick="syncInfo()" style="padding:10px 6px;cursor:pointer"><i></i></span><button class="iconbtn" onclick="searchOpen()" title="Search" aria-label="Search"><svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"><circle cx="10.5" cy="10.5" r="6.5"/><path d="M15.5 15.5 21 21"/></svg></button><button class="iconbtn" onclick="capOpen()" title="Quick capture" aria-label="Quick capture">＋</button></div>
    </div>
    <div class="pills hud4">${(()=>{ let t=0, sd=false; const se=season(); try { t=seasonTrack().tier; sd=seasonBoss().showdown&&!seasonBoss().dead; } catch(e){} const g=(()=>{ try { return goldNow().toLocaleString(); } catch(e){ return 0; } })();
      /* b382: the same 4 tiles on every page — streak, level, gold, season (shields live behind the streak tile) */
      return `<button class="p st" onclick="shopOpen()" aria-label="${st.daily} day streak, ${shieldsLeft()} of 3 shields"><b>🔥<span class="num">${st.daily}</span></b><small>STREAK</small></button><button class="p lv" onclick="levelRoadOpen()" aria-label="Level ${lvl}"><b class="num">${lvl}</b><small>LEVEL</small></button><button class="p gd" onclick="shopOpen()" aria-label="Gold ${g}"><b>💰<span class="num">${g}</span></b><small>GOLD</small></button><button class="p se" style="--sc:${se.c}" onclick="seasonOpen()" aria-label="Season ${se.no} · ${se.name}, week ${t} of 13"><b>${sd?'⚔️':se.ic}<span class="num">${t}/13</span></b><small>SEASON</small></button>`; })()}</div>
    ${S.travel&&S.travel.on?`<button class="hud4-tr" onclick="travelSheet()">✈️ ${esc(S.travel.city||'Away')}</button>`:''}
    ${navBar5()}
    ${view==='today'?campHtml():view==='map'?mapHtml():view==='market'?marketHtml():view==='hall'?hallHtml():AREA_VIEW[view]?areaHtml(view):''}<div id="view">${view==='today'?setupCard():''}${AREA_VIEW[view]?mentorHtml(AREA_VIEW[view]):view==='hall'?harmonyRow():view==='map'?chapterRow():''}${view==='today'?goalsTabs():GOALS.some(([k])=>k===view)?goalsTabs():LIFE.some(([k])=>k===view)?(AREA_VIEW[view]?zoneHud(AREA_VIEW[view]):'')+lifeTabs():(AREA_VIEW[view]?zoneHud(AREA_VIEW[view]):'')}${({today:vToday,arena:vArena,map:vMap,market:vMarket,hall:vHall,quests:vQuests,week:vWeek,quarter:vQuarter,year:vYear,vision:vVision,datum:PUBLIC?vProjects:vDatum,model:PUBLIC?vGigs:vModel,money:vMoney,deadlines:vDeadlines,content:vContent,gym:vGym,trophies:vTrophies,evolve:vEvolve,social:vSocial,bosses:vBosses,city:vCity,hustle:()=>{ setTimeout(()=>{ lrTab=(lrSubs().find(x=>x.link==='hustle')||{}).id||lrTab; location.hash='learn'; },0); return ''; },learn:vLearning})[view]()}</div>`;
  try { rlSnap(); app.classList.toggle('on-camp', view==='today'||view==='map'||view==='market'||view==='hall'||!!AREA_VIEW[view]); if (view==='today'){ setTimeout(campMount,0); if (!navigator.webdriver&&bookTwoDue()&&!document.querySelector('.b2-card')) setTimeout(()=>{ if (view==='today'&&bookTwoDue()) bookTwo(); },400); if (!navigator.webdriver&&storyOpenDue()&&!document.getElementById('story5')) setTimeout(()=>{ if (view==='today'&&storyOpenDue()&&!document.getElementById('story5')) storyOpening(); },900); } else if (view==='map') setTimeout(mapMount,0); else if (view==='market') setTimeout(marketMount,0); else if (view==='hall') setTimeout(hallMount,0); else if (AREA_VIEW[view]) setTimeout(areaMount,0); } catch(e){}   /* b421 */
  if (window.__avPaint==null) try { const p=document.querySelector('.pfp-sm img, .pfp-sm svg'); if (p){ const first=(window.__r1||0)===1, t=()=>{ if (window.__avPaint==null){ window.__avPaint=performance.now(); window.__avFirst=first; } }; if (p.tagName==='IMG'&&!p.complete){ const q=window.__pfpPre; if (q&&q.complete&&q.naturalWidth&&!q.isConnected&&q.src===p.src){ for (const a of p.attributes) if (a.name!=='src') q.setAttribute(a.name,a.value); p.replaceWith(q); } }   /* b362: use the picture already decoded at startup (WebKit won't call a fresh copy complete until a later task) */
    const p2=document.querySelector('.pfp-sm img, .pfp-sm svg')||p; if (p2.tagName!=='IMG'||p2.complete) t(); else p2.addEventListener('load',t,{once:true}); } } catch(e){}
  try { pageSkeleton(); tidyHelp(document.getElementById('view')); } catch(e){}
  dlSheetRefresh(); try { if (_swAnim) swAnimApply(); else if (_pgLast!==view){ const v=document.getElementById('view'); if (v&&_pgLast&&!pgDissolve(_oldR&&_oldV, _oldR)){ v.classList.remove('pg-in'); void v.offsetWidth; v.classList.add('pg-in'); } } _pgLast=view; } catch(e){}
  try { swRememberSoon(); } catch(e){}
  if (view==='quarter') sbScroll();   /* b376: season pass opens on this week */
  checkEvo();
  if (_dbSettled && richness(S)>0 && !document.getElementById('lvs')?.classList.contains('show')) { if (S.lvlSeen===undefined) S.lvlSeen=Math.max(1,lvl-1); if (lvl<S.lvlSeen) S.lvlSeen=lvl; if (lvl>S.lvlSeen) { S.lvlSeen=lvl; setTimeout(()=>{ levelScene(lvl); saveLocal(); scheduleDbWrite(); },400); } }
}
function renderSync(){ const el=document.getElementById('sync'); if(!el) return; el.className='sync '+(dbStatus==='cloud'?'on':''); el.title = dbStatus==='cloud'?'synced':dbStatus==='error'?'sync error':'this device only'; el.innerHTML=`<i></i>`; }
const ICONS = {
  goals:'<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="8.5"/><circle cx="12" cy="12" r="4.5"/><circle cx="12" cy="12" r=".8" fill="currentColor"/></svg>',
  model:'<svg viewBox="0 0 24 24"><path d="M4 8h3l1.6-2.4h6.8L17 8h3v11H4z"/><circle cx="12" cy="13.2" r="3.4"/></svg>',
  add:'<svg viewBox="0 0 24 24"><rect x="3.5" y="3.5" width="17" height="17" rx="5"/><path d="M12 8v8M8 12h8"/></svg>',
  today:'<svg viewBox="0 0 24 24"><path d="M3 11.5 12 4l9 7.5"/><path d="M5 10v10h5v-6h4v6h5V10"/></svg>',
  quests:'<svg viewBox="0 0 24 24"><path d="M13 2 4 14h6l-1 8 9-12h-6z"/></svg>',
  week:'<svg viewBox="0 0 24 24"><rect x="3" y="5" width="18" height="16" rx="3"/><path d="M3 10h18M8 3v4M16 3v4"/></svg>',
  quarter:'<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="5"/><circle cx="12" cy="12" r="1.2" fill="currentColor"/></svg>',
  year:'<svg viewBox="0 0 24 24"><rect x="3" y="5" width="18" height="16" rx="3"/><path d="M3 10h18M8 14h3M13 14h3M8 17h3"/></svg>',
  vision:'<svg viewBox="0 0 24 24"><path d="M2 12s4-7 10-7 10 7 10 7-4 7-10 7S2 12 2 12z"/><circle cx="12" cy="12" r="3"/></svg>',
  datum:'<span class="dlg dl-mark" style="width:27px" aria-hidden="true"></span>',
  money:'<svg viewBox="0 0 24 24"><path d="M12 3v18"/><path d="M16.5 7.5c0-1.9-2-3-4.5-3s-4.5 1.1-4.5 3 2 2.6 4.5 3 4.5 1.3 4.5 3.3-2 3.2-4.5 3.2-4.5-1.2-4.5-3.2"/></svg>',
  content:'<svg viewBox="0 0 24 24"><rect x="3" y="4" width="18" height="16" rx="4"/><path d="M10 9v6l5-3z"/></svg>',
  life:'<svg viewBox="0 0 24 24"><path d="M12 21v-8"/><path d="M12 13c0-4.2 3-7.2 8-7.2 0 4.2-3 7.2-8 7.2z"/><path d="M12 15.5c0-3.2-2.6-5.6-7-5.6 0 3.2 2.6 5.6 7 5.6z"/></svg>',
  gym:'<svg viewBox="0 0 24 24"><path d="M6.5 7v10M17.5 7v10M3.5 9.5v5M20.5 9.5v5M6.5 12h11"/></svg>',
  deadlines:'<svg viewBox="0 0 24 24"><circle cx="12" cy="13" r="8"/><path d="M12 9v4l3 2M9 3h6"/></svg>',
  trophies:'<svg viewBox="0 0 24 24"><path d="M7 4h10v5a5 5 0 0 1-10 0z"/><path d="M7 6H4v2a3 3 0 0 0 3 3M17 6h3v2a3 3 0 0 1-3 3M12 14v4M8 20h8"/></svg>',
  evolve:'<svg viewBox="0 0 24 24"><path d="M4 20V11M10 20V4M16 20v-7M21 20H3"/></svg>',
};

/* ---------- character: vibe, mood, quotes, check-in, petting ---------- */
/* b310: the line under your character is a quote from someone who did the work. Only quotes with a solid source (book, letter, speech, interview) — no internet misattributions. */
const SAGE = [
  ['The impediment to action advances action. What stands in the way becomes the way.','Marcus Aurelius'],
  ['Waste no more time arguing about what a good man should be. Be one.','Marcus Aurelius'],
  ['We suffer more often in imagination than in reality.','Seneca'],
  ['It is not that we have a short time to live, but that we waste a lot of it.','Seneca'],
  ['First say to yourself what you would be; and then do what you have to do.','Epictetus'],
  ['Men are disturbed not by things, but by the views which they take of things.','Epictetus'],
  ['A journey of a thousand miles begins with a single step.','Laozi'],
  ['We are what we repeatedly do. Excellence, then, is not an act, but a habit.','Will Durant'],
  ['How we spend our days is, of course, how we spend our lives.','Annie Dillard'],
  ['Our life is frittered away by detail. Simplify, simplify.','Henry David Thoreau'],
  ['The best way out is always through.','Robert Frost'],
  ['If there is no struggle, there is no progress.','Frederick Douglass'],
  ['Not everything that is faced can be changed, but nothing can be changed until it is faced.','James Baldwin'],
  ['If you can’t fly then run, if you can’t run then walk, if you can’t walk then crawl, but whatever you do you have to keep moving forward.','Martin Luther King Jr.'],
  ['Success is to be measured not so much by the position that one has reached in life as by the obstacles which he has overcome.','Booker T. Washington'],
  ['There are years that ask questions and years that answer.','Zora Neale Hurston'],
  ['You may encounter many defeats, but you must not be defeated.','Maya Angelou'],
  ['If there’s a book that you want to read, but it hasn’t been written yet, then you must write it.','Toni Morrison'],
  ['First forget inspiration. Habit is more dependable.','Octavia E. Butler'],
  ['I’ve failed over and over and over again in my life. And that is why I succeed.','Michael Jordan'],
  ['Don’t let what you cannot do interfere with what you can do.','John Wooden'],
  ['Be quick, but don’t hurry.','John Wooden'],
  ['Don’t look back. Something might be gaining on you.','Satchel Paige'],
  ['The credit belongs to the man who is actually in the arena.','Theodore Roosevelt'],
  ['I am not a product of my circumstances. I am a product of my decisions.','Stephen R. Covey'],
  ['Genius is one per cent inspiration and ninety-nine per cent perspiration.','Thomas Edison'],
  ['Life is like riding a bicycle. To keep your balance you must keep moving.','Albert Einstein'],
  ['The first principle is that you must not fool yourself — and you are the easiest person to fool.','Richard Feynman'],
  ['Great things are not done by impulse, but by a series of small things brought together.','Vincent van Gogh'],
  ['If you hear a voice within you say “you cannot paint,” then by all means paint, and that voice will be silenced.','Vincent van Gogh'],
  ['Inspiration is for amateurs — the rest of us just show up and get to work.','Chuck Close'],
  ['The most important possible thing you could do is do a lot of work.','Ira Glass'],
  ['Don’t think about making art, just get it done.','Andy Warhol'],
  ['The details are not the details. They make the design.','Charles Eames'],
  ['Less, but better.','Dieter Rams'],
  ['He who seeks beauty will find it.','Bill Cunningham'],
  ['Everything I do is for the 17-year-old version of myself.','Virgil Abloh'],
  ['The highest human act is to inspire.','Nipsey Hussle'],
  ['Be so good they can’t ignore you.','Steve Martin'],
  ['Real artists ship.','Steve Jobs'],
  ['You can’t connect the dots looking forward; you can only connect them looking backwards.','Steve Jobs'],
  ['If you are not embarrassed by the first version of your product, you’ve launched too late.','Reid Hoffman'],
  ['Make something people want.','Paul Graham'],
  ['The cowards never started and the weak died along the way. That leaves us.','Phil Knight'],
  ['Beware of little expenses; a small leak will sink a great ship.','Benjamin Franklin'],
  ['Price is what you pay. Value is what you get.','Warren Buffett'],
  ['Someone’s sitting in the shade today because someone planted a tree a long time ago.','Warren Buffett'],
];
let sageIdx = 0;
const sageKey = q => q[1]+': '+q[0].slice(0,40);
function sageList(){ const no=new Set(S.sageNo||[]), L=SAGE.filter(q=>!no.has(sageKey(q))); return L.length?L:SAGE; }
function sageNow(){ const L=sageList(), day=Math.floor(Date.parse(TODAY)/864e5); return L[((day*7+sageIdx)%L.length+L.length)%L.length]; }   // a new one each day, tap for the next
function sageHtml(q=sageNow()){ return `“${esc(q[0])}” <span class="sage-by">— ${esc(q[1])}</span>`; }
function sageNext(){ petLine=null; sageIdx++; const el=document.getElementById('quip'); if (!el) return; el.style.opacity=0; setTimeout(()=>{ el.innerHTML=sageHtml(); el.style.opacity=1; },120); }
function sageSave(k){ const q=SAGE.find(x=>sageKey(x)===k); if(!q) return; const A=(S.sageSaved ||= []); if (!A.includes(k)) A.push(k); commit({skipXp:true}); toast('★ Saved — Settings → Saved quotes'); }
function sageUnsave(k){ S.sageSaved=(S.sageSaved||[]).filter(x=>x!==k); commit({skipXp:true}); }
function sageHide(k){ (S.sageNo ||= []).includes(k) || S.sageNo.push(k); commit({skipXp:true}); toastAct('Won’t show that one again','Undo',()=>{ S.sageNo=S.sageNo.filter(x=>x!==k); commit({skipXp:true}); }); }
function sageCard(){ const A=(S.sageSaved||[]).map(k=>SAGE.find(q=>sageKey(q)===k)).filter(Boolean); if (!A.length) return '';
  return `<div class="card sec" style="padding:4px 18px">${infold('sagesv','Saved quotes',`${A.length}`,`<div class="stack" style="gap:10px">${A.map(q=>`<div class="row between hid-r" style="gap:10px;flex-wrap:nowrap"><span style="min-width:0">${sageHtml(q)}</span><button class="btn ghost sm" onclick="sageUnsave('${esc(sageKey(q)).replace(/'/g,'&#39;')}')">Remove</button></div>`).join('')}</div>`)}</div>`; }
const QUOTES = {
  morning:[
    'lock in. top 3. one has to pay.','new day. same 32% tax. go.','three lines. not a vision board.','phone down. chat is not needed rn.',
    'perfect day? no. logged day? yes.','be so fr and write the three.','the IRS is up. be up.','top 3 before the group chat. it’s a trap.',
    'manifesting is not a track.','gm. aura check: pending.','it’s giving start the day.','we go jim after. top 3 first.',
  ],
  sad:[
    'you ghosted me. -100 aura.','streak cooked. one tap revives.','bro logged nothing and expected a W.','I’m an svg and even I showed up.',
    'yesterday was an L. today optional.','not the 0/3 top 3 \U0001F480','crash out later. tick one thing now.','the grillz won’t cast themselves. I checked.',
    'unemployed behavior fr.','it’s so over. (one habit and we’re so back.)','day 0 again. diabolical.','I’m not mad. I’m 2 pixels.',
  ],
  tired:[
    'one habit. that’s it. that’s the bar.','rot in bed but tick “read 30.”','low energy fine. zero logged? cooked.','bare minimum era. respectfully.',
    'you can yap later. one checkbox.','fit check: mid. still log it.','half a day > imaginary full day.','the bars don’t know you’re tired.',
    'tap one. then nap. deal.','“ugh” counts as a journal line.',
  ],
  neutral:[
    'tick one thing. farm the dopamine.','log the expense or tip the government.','two posts. not three. not zero.','one DM > 5k views from nobodies.',
    'uber to ORD = write-off. uber to the function = lesson.','nine tracks. one body. pick the one that pays.','nobody’s coming to make the grillz.','“research” on your phone is just scrolling.',
    'logging the win is the win. lowkey.','stop negotiating with a checkbox.','shoot now. edit later. later exists.',
    'be him or be an NPC. choose.','mid day. post anyway.',
  ],
  focused:[
    'locked in. don’t get cute.','one more = perfect day. no cap.','we’re cooking. nobody touch the stove.','this is where people quit. don’t be people.',
    'two down. the money one is staring.','tripod up. always recording.','flow state. notifications are a scam.','bro is actually him today??',
    'keep the rep going.','aura farming in real time.',
  ],
  smile:[
    'that’s a day. log the win. touch grass.','top 3 cleared. unglamorous. works.','W day. tomorrow you says thanks.','not bad for “I’m just gonna rest.”',
    'clean day. screenshot it.','you ate. lowkey.','5-year plan nodded. barely. still.','consistency looks boring. that’s the point.',
  ],
  hype:[
    'WE’RE SO BACK.','perfect day. do NOT open tiktok.','he’s him. confirmed.','caught in 4k being productive. embarrassing for haters.',
    'nobody can tell you nothing. except the IRS.','streak hot. bars green. datum real.','main character. finally.','+1000 aura. don’t spend it.',
  ],
  pet:['ayy.','say less.','still here. still building.','fr.','ong.','grillz by december. lock in.','that’s love.','run it back tmrw.',
       'why are you petting me. go post.','I’m an svg. anyway, thanks.','deductible.','not the top 3 tho.','ORD or LGA? log it either way.','aura +1. that’s it.','fit check: pass. barely.','me when the check clears.'],
  petDone:['ok go do the top 3.','that’s enough. go be productive.','logging this as “pets avatar instead of working.”','chat he’s stalling.'],
  checkin:['checked in. go be him.','day started. three things. nothing else is real.','good. money one first. yes first.','locked. go earn the flex.','vibes recorded. now receipts.','streak safe. government still owed. go.'],
};
function pick(a, salt=0){ const i=(parseInt(TODAY.replace(/-/g,''),10)+salt+a.length)%a.length; return a[i]; }
function vibeFor(k){
  const d=S.days[k]; const y=addDays(k,-1); const base = dayActive(y) ? 40 : (Object.keys(S.days).some(k=>k<TODAY&&dayActive(k))? 12 : 35);
  if(!d) return base;
  const t3=d.top3.filter(x=>x.done).length, h=Object.values(d.habits).filter(Boolean).length, wins=S.wins.filter(x=>x.d===k).length;
  const earned = (d.checkin?25:0) + t3*10 + h*5 + wins*8 + Math.min(d.pets||0,5)*3 + (d.top3.every(x=>x.done)&&d.top3.some(x=>x.text.trim())?10:0);
  return clamp(base+earned, 0, 100);
}
function moodFor(k){ const v=vibeFor(k); const d=S.days[k]; const t3=d?d.top3.filter(x=>x.done).length:0; if(v>=95) return 'hype'; if(v>=75) return 'smile'; if(v>=35) return t3>0?'focused':'neutral'; if(v>=18) return 'tired'; return 'sad'; }
/* b364: a quote on the way in — opening the app shows one line, then gets out of the way (never blocks a tap) */
(function bootQuote(){ try { if (window.__noBootQuote || /[?&]noquote/.test(location.search)) return; const hr=new Date().getHours(), L=hr<12?QUOTES.morning:QUOTES.neutral, q=L[(new Date().getDate()*7+hr)%L.length];
  const d=document.createElement('div'); d.id='bootq'; d.setAttribute('aria-hidden','true'); d.innerHTML=`<b>TEGA.exe</b><p>“${q.replace(/</g,'&lt;')}”</p>`;
  const put=()=>{ (document.body||document.documentElement).appendChild(d); setTimeout(()=>{ d.classList.add('out'); setTimeout(()=>d.remove(),450); }, 1500); };
  if (document.body) put(); else document.addEventListener('DOMContentLoaded',put,{once:true}); } catch(e){} })();
function quipFor(mood,k){ const hr=new Date().getHours(); const d=S.days[k]; if(mood==='neutral' && hr<12 && !d?.checkin) return pick(QUOTES.morning); const st=streaks(); if(mood==='neutral' && st.daily>2 && TODAY===k) return `${st.daily} day streak. don’t fumble it.`; return pick(QUOTES[mood]||QUOTES.neutral, hr); }
let petLine = null, petT=0;
/* b340: fewer words on Today — the quote waits behind your character: tap him for one (tap again for the next, hold it to save); it tucks away after a bit */
let quoteOn=false, quoteT=0;
function petAvatar(){ const d=ensureDay(curDay); if(curDay===TODAY && !d.checkin){ openCheckin(); return; } d.pets=(d.pets||0)+1; const el=document.querySelector('.avatar'); if(el){ el.classList.remove('bounce'); void el.offsetWidth; el.classList.add('bounce'); }
  if (quoteOn) sageNext(); else quoteOn=true; commit({skipXp:true}); clearTimeout(quoteT); quoteT=setTimeout(()=>{ quoteOn=false; if (view==='today') render(); }, 12000); }
/* morning check-in */
let ciStep=0, ciFeel=null;
function openCheckin(){ ciStep=0; ciFeel=null; ciSleep=null; renderCheckin(); }
/* b362: a status tap changes only that bar (no redraw: nothing jumps, typing isn't lost) */
function ciSet(k,i){ if (k==='ciFeel') ciFeel=i; else ciSleep=i; const m=document.getElementById('ci'); if (!m) return; const seg=m.querySelector(`.rt-seg[data-k="${k}"]`); if (!seg) return renderCheckin();
  seg.querySelectorAll('button').forEach((b,j)=>b.classList.toggle('f',j<=i)); const lab=seg.parentElement.querySelector(':scope > b'); if (lab) lab.textContent=(k==='ciFeel'?CI_EN:SLEEP)[i];
  const go=m.querySelector('.rt-go'); if (go) go.disabled=ciFeel==null; const ft=m.querySelector('.rt-ft'); if (ft) ft.textContent=ciFeel==null?'set your energy first':`+${XP.checkin} XP for checking in · each Top 3 done = a card`; }
/* b359: morning ritual, canvas R2a — a loadout before the day: status (energy, sleep), today's Top 3 equipped, DEPLOY. Same data as the old 3-step check-in. */
const CI_EN=['EMPTY','MEH','OK','READY','LOCKED IN'];
function renderCheckin(){
  let m=document.getElementById('ci'); if(!m){ m=document.createElement('div'); m.id='ci'; document.body.appendChild(m); }
  const d=ensureDay(TODAY), now=new Date(), y=S.days[addDays(TODAY,-1)], carry=y?y.top3.filter(t=>t.text.trim()&&!t.done):[], lvl=levelFor(computeXP()), st=streaks().daily, rest=TODAY>=WL_().from?Math.min(3,wlGap(TODAY)):0;
  const seg=(v,col,set,lab)=>`<span class="rt-seg" data-k="${set}">${[0,1,2,3,4].map(i=>`<button class="${v!=null&&i<=v?'f':''}" style="--c:${col}" onclick="ciSet('${set}',${i})" aria-label="${lab[i]}"></button>`).join('')}</span>`;
  m.className='modal rt'; m.innerHTML=`<div class="rt-c td1">
    <div class="rt-hd" style="--bg:url(${(PXW.arena_forest||{}).src||''})"><button class="rt-x" onclick="closeCheckin()" aria-label="Close">✕</button>
      <div class="rt-id"><b class="rt-nm">${esc(heroName().toUpperCase())}</b><span class="rt-tl">${esc(String(titleNow()||titleOf(lvl)).toUpperCase())} · LV <span class="num">${lvl}</span></span>${st>1?`<span class="rt-st">${pxImg('ck_daily','px-i')}${st}-DAY STREAK</span>`:''}<small>${now.toLocaleDateString('en-US',{weekday:'short'}).toUpperCase()} · ${now.toLocaleTimeString('en-US',{hour:'numeric',minute:'2-digit'}).toUpperCase()}</small></div>
      <div class="rt-pic">${meArt(92)}</div></div>
    <div class="rt-box"><div class="rt-bh"><b>STATUS</b><small>tap to set</small></div>
      <div class="rt-bar"><em>EN</em>${seg(ciFeel,'#7dffa8','ciFeel',CI_EN)}<b>${ciFeel!=null?CI_EN[ciFeel]:'—'}</b></div>
      <div class="rt-bar"><em>SL</em>${seg(ciSleep,'#6cc6ff','ciSleep',SLEEP)}<b>${ciSleep!=null?SLEEP[ciSleep]:'—'}</b></div>
      ${rest?`<div class="rt-buff">✦ WELL RESTED · +${rest*15}% XP TODAY</div>`:''}</div>
    <div class="rt-lbl"><b>EQUIP · TODAY’S TOP 3</b>${carry.length&&d.top3.some(t=>!t.text.trim())?`<button onclick="ciCarry()">↺ YESTERDAY</button>`:''}</div>
    ${d.top3.map((t,i)=>`<div class="rt-q ${t.text.trim()?'on':''}"><label class="mq-tr rt-qa" aria-label="Area">${T[t.track]?T[t.track].icon:'＋'}${trackSelect(t.track,`S.days[TODAY].top3[${i}].track=this.value;commit({skipXp:true});renderCheckin()`)}</label>
      <div class="rt-qm"><small>${['I · MONEY MOVE','II · BUILD','III · LIFE'][i]}</small><input type="text" placeholder="tap to equip" value="${esc(t.text)}" onchange="S.days[TODAY].top3[${i}].text=this.value;commit({skipXp:true})"></div><b class="num">+${RULES.mainP}</b></div>`).join('')}
    <button class="rt-go" onclick="finishCheckin()" ${ciFeel==null?'disabled':''}>▶ DEPLOY</button>
    <p class="rt-ft">${ciFeel==null?'set your energy first':`+${XP.checkin} XP for checking in · each Top 3 done = a card`}</p></div>`;
}
function ciCarry(){ const d=ensureDay(TODAY); const y=S.days[addDays(TODAY,-1)]; const carry=y.top3.filter(t=>t.text.trim()&&!t.done); let i=0; for(const t of d.top3){ if(!t.text.trim() && carry[i]){ t.text=carry[i].text; t.track=carry[i].track; i++; } } commit({skipXp:true}); renderCheckin(); }
function closeCheckin(){ const m=document.getElementById('ci'); if(m) m.remove(); }
function finishCheckin(){ const d=ensureDay(TODAY); d.checkin={at:new Date().toTimeString().slice(0,5),feel:ciFeel}; if (ciSleep!==null) d.checkin.sleep=ciSleep; else { const h=(S.health||{}).sleep?.[TODAY]; if (h) d.checkin.sleep=h<5?0:h<6?1:h<7?2:h<8?3:4; } closeCheckin(); commit(); confetti(); toast('☀️ Checked in. +15 XP'); if (ciFeel<=1 && !wlGentle()) setTimeout(wlHPOpen,700);   /* b356: a low-energy morning offers a gentle day */  if (false && S.voiceAuto && sampleLib && !(S.voice&&S.voice.d===TODAY)) voiceGen(true); }

/* ---------- evolution choice ---------- */
let evoSnooze = false;
function pendingEvo(){ const lvl=stageOf(levelFor(computeXP())); S.evo ||= {}; for(let l=2;l<=lvl;l++) if(!S.evo[l]) return l; return 0; }
function openEvo(l){ evoSnooze=false; renderEvo(l); }
function renderEvo(l){
  let m=document.getElementById('evo'); if(!m){ m=document.createElement('div'); m.id='evo'; document.body.appendChild(m); }
  const opts=EVO[l];
  m.className='modal'; m.innerHTML=`<div class="card evo-card">
    <div class="tag" style="color:var(--gold)">Evolution</div>
    <h2 style="font-size:24px;margin:2px 0 4px">Level ${evoLevel(l)} · ${LEVELS[l-1]}</h2>
    <div class="sub" style="margin-bottom:12px">You leveled up. Pick one piece — it stays with you. Three paths, your call.</div>
    <div class="evo-opts">${['M','E','D'].map(k=>`<button class="evo-opt" onclick="pickEvo(${l},'${k}')"><div>${avatarSVG(l,'smile',110,S.evo||{},opts[k])}</div><b style="color:${PATHS[k].color}">${PATHS[k].icon} ${PATHS[k].name}</b><span>${esc(opts[k].name)}</span></button>`).join('')}</div>
    <div class="row between" style="margin-top:10px"><span class="help keep note">Evolution ${l-1} of ${LEVELS.length-1}</span><button class="btn ghost sm" onclick="evoSnooze=true;closeEvo()">Decide later</button></div></div>`;
  confetti();
}
function closeEvo(){ const m=document.getElementById('evo'); if(m) m.remove(); }
function pickEvo(l,k){ setTimeout(()=>{ if (prefsRef) prefsRef.set({dbLook:S.dbLook||null, evo:S.evo||{}, updatedAt:Date.now()}).catch(()=>{}); }, 0); S.evo ||= {}; S.evo[l]=k; commit({skipXp:true}); closeEvo(); toast(`${PATHS[k].icon} ${EVO[l][k].name} — equipped`); confetti(); const n=pendingEvo(); if(n) setTimeout(()=>renderEvo(n),600); else if (formNeedsClips()) setTimeout(()=>formSheet(),900); }
function checkEvo(){ if(evoSnooze) return; const l=pendingEvo(); if(l && !document.getElementById('evo') && !document.getElementById('ci')) renderEvo(l); }

