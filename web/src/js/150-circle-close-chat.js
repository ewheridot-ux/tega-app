/* ===================== Circle: social life from Posh / Partiful / by hand ===================== */
function socAll(){ const C=(S.circle ||= {ev:[], people:[]}), m={}; for (const e of SOCIAL_SEED.concat(C.ev||[])) m[e.id]=e; return Object.values(m).filter(e=>!(C.hide||{})[e.id]).sort((a,b)=>b.d.localeCompare(a.d)); }
const MONW={january:1,february:2,march:3,april:4,may:5,june:6,july:7,august:8,september:9,october:10,november:11,december:12};
const SOC_Q='from:receipts.posh.vip OR from:partiful.com OR subject:partiful OR (from:resy.com subject:confirmed) OR (from:no-reply@opentable.com subject:reservation) OR (from:axs.com subject:"sent to you") newer_than:365d';
const MON3W={jan:1,feb:2,mar:3,apr:4,may:5,jun:6,jul:7,aug:8,sep:9,oct:10,nov:11,dec:12};
// one email → one hangout: Posh / Partiful tickets, Resy + OpenTable tables, AXS tickets someone sent you
function socParse(th){ const m0=(th.messages||[])[0]||{}, last=(th.messages||[]).slice(-1)[0]||m0, subj=String(m0.subject||''), from=String(m0.sender||'');
  const un=t=>String(t||'').replace(/&#39;/g,"'").replace(/&amp;/g,'&').replace(/&quot;/g,'"');
  const sn=un(last.snippet||m0.snippet), sn0=un(m0.snippet);
  const loc=dt=>{ try { const d=new Date(dt); return dkey(d); } catch(e){ return String(dt||'').slice(0,10); } }, got=loc(m0.date);
  const ymd=(y,mo,d)=>`${y}-${String(mo).padStart(2,'0')}-${String(d).padStart(2,'0')}`;
  const fix=d=>{ if (d < addDays(got,-20)) d=(+d.slice(0,4)+1)+d.slice(4); return d; };   // a date that reads as "before the email" belongs to next year
  if (/opentable/i.test(from)){ const c=/reservation cancellation for (.+)$/i.exec(subj); if (c) return {cancel:c[1].trim()};
    const nm=(/reservation confirmation for (.+)$/i.exec(subj)||[])[1]; if(!nm) return null;
    const dm=/on \w+, ([A-Z][a-z]+) (\d{1,2}), (\d{4})/.exec(sn)||/on \w+, ([A-Z][a-z]+) (\d{1,2}), (\d{4})/.exec(sn0); const mo=dm&&MONW[dm[1].toLowerCase()];
    const ppl=(/Table for (\d+)/i.exec(sn)||[])[1];
    return {d:mo?ymd(dm[3],mo,dm[2]):got, name:'Dinner · '+nm.trim(), where:(ppl?`table for ${ppl}`:''), src:'OpenTable', place:nm.trim()}; }
  if (/resy/i.test(from)){ const nm=(/reservation at (.+) is confirmed/i.exec(subj)||[])[1]; if(!nm) return null;
    let d=got; const a=/(?:Mon|Tue|Wed|Thu|Fri|Sat|Sun)[a-z]*,? ([A-Z][a-z]{2})[a-z]*\.? (\d{1,2})/.exec(sn0), b=/(?:Mon|Tue|Wed|Thu|Fri|Sat|Sun)[a-z]*,? (\d{1,2}) ([A-Z][a-z]{2})/.exec(sn0);
    if (a&&MON3W[a[1].toLowerCase()]) d=fix(ymd(got.slice(0,4),MON3W[a[1].toLowerCase()],a[2])); else if (b&&MON3W[b[2].toLowerCase()]) d=fix(ymd(got.slice(0,4),MON3W[b[2].toLowerCase()],b[1]));
    const ppl=(/(\d+) Guests?/i.exec(sn0)||[])[1];
    return {d, name:'Dinner · '+nm.trim(), where:(ppl?`${ppl} guests`:''), src:'Resy', place:nm.trim()}; }
  if (/axs/i.test(from)){ const m=/([A-Z][a-zA-Z'-]+(?: [A-Z][a-zA-Z'-]+){0,3}) has transferred \d+ tickets? to you for (.+?) at (.+?), [^,]+, [A-Z]{2} on \w+ (\d{2})-(\d{2})-(\d{2})/.exec(sn0); if(!m) return null;
    return {d:ymd('20'+m[6],+m[4],+m[5]), name:m[2].replace(/\s*-\s*Admissions?$/i,'').trim(), where:`${m[3].trim()} · with ${m[1].trim()}`, src:'AXS', who:m[1].trim()}; }
  const nm=(/Your Ticket for (.+)$/i.exec(subj)||/(?:invited to|RSVP'?d? (?:to|for)|you're going to) (.+)$/i.exec(subj)||[])[1]; if(!nm) return null;
  const dm=/([A-Z][a-z]+) (\d{1,2})(?:st|nd|rd|th)? (\d{4})/.exec(sn0); const mo=dm&&MONW[dm[1].toLowerCase()]; const d=mo?ymd(dm[3],mo,dm[2]):got;
  const where=(/(\d{1,2}:\d{2} [AP]M [A-Z]{3,4})\s+(.+?)\s+\d/.exec(sn0)||[])[2]||'';
  return {d, name:nm.replace(/\s*\(18\+\)/,'').slice(0,60), where:where.slice(0,50), src:/posh/i.test(from)?'Posh':'Partiful'}; }
async function socSync(manual){ if (!mcpLib){ if(manual) toast('Email check isn’t available here'); return; }
  try { const r=await mcpLib.callTool('Gmail','search_threads',{query:SOC_Q, pageSize:50}); const ths=mThreads(r&&r.payload!==undefined?r.payload:r)||[]; const C=(S.circle ||= {ev:[],people:[]}); let n=0;
    const P=ths.map(th=>[th,socParse(th)]).filter(x=>x[1]), gone=new Set(P.filter(x=>x[1].cancel).map(x=>x[1].cancel.toLowerCase()));
    for (const [th,e] of P){ if (e.cancel) continue; const id='G'+th.id;
      if (e.place && gone.has(e.place.toLowerCase())){ C.ev=(C.ev||[]).filter(x=>x.id!==id); continue; }
      if (C.ev.some(x=>x.id===id) || SOCIAL_SEED.some(x=>x.d===e.d&&x.name.toLowerCase().slice(0,8)===e.name.toLowerCase().slice(0,8)) || C.ev.some(x=>x.d===e.d&&x.name.toLowerCase()===e.name.toLowerCase())) continue;
      C.ev.push({id, d:e.d, name:e.name.slice(0,60), where:(e.where||'').slice(0,60), src:e.src, url:th.viewUrl||''}); n++;
      if (e.who && e.d<=TODAY) socSeen(e.who, e.d); }
    C.syncDay=TODAY; commit({skipXp:true}); if (manual) toast(n?`${n} new hangout${n===1?'':'s'}`:'Up to date'); } catch(e){ if (manual) toast('Couldn’t reach Gmail'); } }

// b285: plans made over text never reach email — paste the invite and Tega pulls out the hangout
let socPasteBusy=false;
async function socPaste(ev){ ev.preventDefault(); const ta=ev.target.querySelector('textarea'), txt=(ta.value||'').trim(); if (!txt) return false; const n=await socFromText(txt); if (n) ta.value=''; return false; }
async function socFromText(txt){ if (socPasteBusy) return 0;
  if (typeof sampleLib==='undefined'||!sampleLib||!sampleLib.json){ const C=(S.circle ||= {ev:[],people:[]}); C.ev.push({id:'P'+uid(), d:TODAY, name:txt.slice(0,60), where:'', src:'shared'}); commit(); toast('🤝 Logged for today — change it in Social'); return 1; }
  socPasteBusy=true; toast('Reading the invite…'); let n=0;
  try { const prompt=`Today is ${TODAY} (${new Date(TODAY+'T12:00').toLocaleDateString('en-US',{weekday:'long'})}). Extract every social plan from this text the user pasted (a text message, a Partiful invite, an OpenTable or Resy reservation, an iMessage). For each: name (short, e.g. "Partiful · Sam's birthday" or "Dinner · Kasama"), date YYYY-MM-DD (resolve words like "tonight", "Friday" against today; if no date, use today), time (like "8:00 PM" or ""), where (venue/area or ""), who (names mentioned, comma separated, or ""), src ("Partiful", "OpenTable", "Resy", "text" …). Ignore anything that isn't a plan. TEXT:\n"""${txt.slice(0,4000)}"""\nReturn JSON only: {"hangouts":[{"name":"","date":"","time":"","where":"","who":"","src":""}]}`;
    const r=await sampleLib.json(prompt), o=r&&(r.hangouts?r:r.value||r.data||r.result)||{}, L=(o.hangouts||[]).filter(h=>h&&h.name&&/^\d{4}-\d{2}-\d{2}$/.test(h.date||''));
    const C=(S.circle ||= {ev:[],people:[]});
    for (const h of L){ if (C.ev.some(x=>x.d===h.date&&x.name.toLowerCase()===String(h.name).toLowerCase())) continue; C.ev.push({id:'P'+uid(), d:h.date, name:String(h.name).slice(0,80), where:[h.time,h.where,h.who].filter(Boolean).join(' · ').slice(0,100), src:(h.src||'pasted')+' · pasted'}); for (const p of String(h.who||'').split(',').map(x=>x.trim()).filter(Boolean)) socSeen(p, h.date); n++; }
    if (n){ commit(); toast(`🤝 Logged ${n} hangout${n===1?'':'s'}`); } else toast('Couldn’t find a plan in that — try the form');
  } catch(e){ toast('Couldn’t read it: '+String(e&&e.message||e).slice(0,60)); }
  socPasteBusy=false; return n; }
function socAdd(ev){ ev.preventDefault(); const f=ev.target, g=k=>f.querySelector(`[name=${k}]`).value.trim(); if(!g('name')) return false; const C=(S.circle ||= {ev:[],people:[]}); C.ev.push({id:'M'+uid(), d:g('d')||TODAY, name:g('name'), where:g('who'), src:'by hand'}); for (const p of g('who').split(',').map(x=>x.trim()).filter(Boolean)) socSeen(p, g('d')||TODAY); commit(); toast('🤝 Logged'); return false; }
function socSeen(name,d){ const C=(S.circle ||= {ev:[],people:[]}); const p=C.people.find(p=>p.name.toLowerCase()===name.toLowerCase()); if (p){ p.last=d>p.last?d:p.last; p.n=(p.n||1)+1; } else C.people.push({name, first:d, last:d, n:1}); }
function socPersonAdd(ev){ ev.preventDefault(); const v=ev.target.querySelector('input').value.trim(); if(!v) return false; socSeen(v,TODAY); commit({skipXp:true}); return false; }
/* b317: Circle runs itself. Plans from email and your calendar come in on their own; Close the day asks who you saw (one tap);
   the page leads with what's coming up and who you haven't seen. Typing a plan is still there, behind “＋ Log a plan”. */
const qa = v => JSON.stringify(v).replace(/"/g,'&quot;');
function socTop(n){ const C=S.circle||{people:[]}; return (C.people||[]).slice().sort((a,b)=>(b.last||'').localeCompare(a.last||'') || (b.n||0)-(a.n||0)).slice(0,n); }
function socBdayNext(p){ if (!p.bday) return null; const y=+TODAY.slice(0,4); let d=`${y}-${p.bday}`; if (d<TODAY) d=`${y+1}-${p.bday}`; return d; }
function socLogOpen(){ document.getElementById('soc-m')?.remove(); const m=document.createElement('div'); m.id='soc-m'; m.className='modal';
  m.innerHTML=`<div class="card"><div class="row between" style="margin-bottom:10px"><h2 style="font-size:20px">＋ Log a plan</h2><button class="btn ghost sm" onclick="this.closest('.modal').remove()" aria-label="Close">✕</button></div>
    <form onsubmit="this.closest('.modal').remove();return socPaste(event)" style="margin-bottom:10px"><textarea class="inp grow" rows="2" placeholder="Paste an invite — a Partiful link or text, an OpenTable or Resy text, a group chat plan"></textarea><button class="btn sm" style="margin-top:6px;width:100%;justify-content:center">Log from the invite</button></form>
    <form class="mm-add" onsubmit="this.closest('.modal').remove();return socAdd(event)"><input class="inp" name="name" placeholder="What (dinner, game, party)" required><input class="inp" type="date" name="d" value="${TODAY}"><input class="inp" name="who" placeholder="Who (names, comma separated)" style="grid-column:1/-1"><button class="btn">Log it</button></form></div>`;
  m.addEventListener('click',e=>{ if (e.target===m) m.remove(); }); document.body.appendChild(m); }
function socBday(name){ const C=S.circle||{people:[]}, p=(C.people||[]).find(x=>x.name===name); if (!p) return; document.getElementById('soc-m')?.remove(); const m=document.createElement('div'); m.id='soc-m'; m.className='modal';
  m.innerHTML=`<div class="card"><div class="row between" style="margin-bottom:10px"><h2 style="font-size:20px">🎂 ${esc(name)}’s birthday</h2><button class="btn ghost sm" onclick="this.closest('.modal').remove()" aria-label="Close">✕</button></div>
    <form class="inline" onsubmit="event.preventDefault();socBdaySave(${qa(name)},this.d.value);this.closest('.modal').remove();return false"><input class="inp" type="date" name="d" value="${p.bday?THIS_Y+'-'+p.bday:''}" required><button class="btn">Save</button></form>
    <div class="help" style="margin-top:8px">Only the month and day are kept. It shows in Coming up two weeks before.</div></div>`;
  m.addEventListener('click',e=>{ if (e.target===m) m.remove(); }); document.body.appendChild(m); }
function socBdaySave(name,v){ const p=((S.circle||{}).people||[]).find(x=>x.name===name); if (!p||!/^\d{4}-\d{2}-\d{2}$/.test(v)) return; p.bday=v.slice(5); commit({skipXp:true}); toast('🎂 Saved'); }
// Close the day: who did you see? one hangout for today, counted like any other night out
function socHide(id){ const C=(S.circle ||= {ev:[],people:[]}); (C.hide ||= {})[id]=1; commit({skipXp:true}); toastAct('🗑 Deleted','Undo',()=>{ delete C.hide[id]; commit({skipXp:true}); }); }
function socSawToday(names){ names=[...new Set((names||[]).map(x=>String(x).trim()).filter(Boolean))]; if (!names.length) return; const C=(S.circle ||= {ev:[],people:[]}); C.ev ||= [];
  for (const n of names) if (!((C.saw ||= {})[TODAY]||[]).includes(n)){ socSeen(n, TODAY); (C.saw[TODAY] ||= []).push(n); }
  const id='D'+TODAY, all=C.saw[TODAY], e=C.ev.find(x=>x.id===id); const nm='Hung out · '+all.slice(0,3).join(', ')+(all.length>3?` +${all.length-3}`:'');
  if (e){ e.name=nm; e.where=all.join(', '); } else C.ev.push({id, d:TODAY, name:nm, where:all.join(', '), src:'close the day'}); }
/* b343: Circle counts itself. Nights out come from the bank (bars, shows, events, a real dinner), plans from your calendar, texts and email,
   and the people in them from their names. You never log a hangout — at most you tap who was there. Close the day still asks, one tap. */
const SOC_WORK=/casting|fitting|shoot|call ?time|booking|\boption|go-?see|\bjob\b|dentist|doctor|\bdr\.|appointment|\bappt|interview|meeting|\bclass\b|lesson|flight|\bgym\b|bench|datum|therapy|haircut|nails|\bbill\b|\brent\b|payment|deadline|tega\.exe/i;
const SOC_MORE=/coffee|walk|picnic|beach|karaoke|bowling|museum|gallery|visit|sleepover|watch party|road ?trip|catch ?up|link ?up|kick it|pull up|hoop|golf|spa day|game day|tailgate|bonfire|sleepover/i;
const socIsSocial = t => (SOC_RE.test(t) || SOC_MORE.test(t)) && !SOC_WORK.test(t);
function socPeopleIn(t){ const P=(S.circle||{}).people||[], txt=' '+String(t||'')+' '; return P.filter(p=>{ const f=String(p.name||'').split(/\s+/)[0]; return f.length>=3 && new RegExp('[^A-Za-z]'+f.replace(/[.*+?^${}()|[\]\\]/g,'\\$&')+'[^A-Za-z]','i').test(txt); }).map(p=>p.name); }
const SOC_SOLO=/UBER\s*\*?\s*EATS|DOORDASH|GRUBHUB|SEAMLESS|POSTMATES|STARBUCKS|DUNKIN|COFFEE|VENDING|HUDSONNEWS|CONCS|CONCESSIO|AIRPORT|\bAIR\b/i;
function socAuto(){ const C=(S.circle ||= {ev:[],people:[]}); C.ev ||= []; const since=addDays(TODAY,-60), has=new Set(C.ev.map(e=>e.id)); let n=0;
  for (const t of (S.money?.budget?.txns||[])){ if (!(t.amt<0) || t.d<since || t.d>TODAY || has.has('bank:'+t.id)) continue;
    const c=t.sc||spendCat(t), desc=String(t.desc||''); if (c==='work') continue;
    const fun=c==='fun', meal=c==='food' && -t.amt>=45 && !SOC_SOLO.test(desc); if (!fun && !meal) continue;
    if (C.ev.some(e=>e.d===t.d && !String(e.id).startsWith('bank:'))) continue;   // that night is already a hangout (calendar, email, close the day)
    const m=desc.split(' · ')[0].replace(/^(TST|SQ|SP|UEP)\s*\*\s*/i,'').replace(/\s{2,}/g,' ').trim().slice(0,28);
    C.ev.push({id:'bank:'+t.id, d:t.d, name:(fun?'Out · ':'Dinner · ')+(m||'somewhere'), where:'', src:'from your bank', who:[]}); n++; }
  return n; }
function socWho(id,name){ const C=S.circle||{}, e=(C.ev||[]).find(x=>x.id===id); if (!e||!name) return; e.who=[...new Set([...(e.who||[]), name])]; e.where=e.who.join(', '); socSeen(name, e.d); commit({skipXp:true}); }
function socSolo(id){ const e=((S.circle||{}).ev||[]).find(x=>x.id===id); if (!e) return; e.solo=1; commit({skipXp:true}); }
function socWhoAdd(id){ const v=prompt('Who else was there?'); if (v&&v.trim()) socWho(id, v.trim()); }
function socWeeks(){ const ds=hangDays(), cnt=w=>{ const [a,b]=wRange(w); let n=0; for (const d of ds) if (d>=a&&d<=b) n++; return n; };
  const past=[1,2,3,4,5,6,7,8].map(i=>cnt(weekShift(THIS_WEEK,-i))), now=cnt(THIS_WEEK), norm=Math.max(1, Math.round(past.reduce((a,b)=>a+b,0)/8));
  let st=0; for (const n of past){ if (n>0) st++; else break; } return {now, norm, streak:st+(now>0?1:0)}; }
function socRhythm(p){ const gap=(p.n||1)>1 ? daysBetween(p.first||p.last, p.last)/((p.n||1)-1) : 30; return Math.max(7, Math.round(gap||30)); }
function vCircle(){
  if (mcpLib && (S.circle||{}).syncDay!==TODAY) setTimeout(()=>socSync(false),0);
  const E=socAll(), C=S.circle||{people:[]}, W=socWeeks();
  const up=E.filter(e=>e.d>TODAY).sort((a,b)=>a.d.localeCompare(b.d)), past=E.filter(e=>e.d<=TODAY);
  const bdays=(C.people||[]).map(p=>[p,socBdayNext(p)]).filter(([,d])=>d && daysBetween(TODAY,d)<=14).sort((a,b)=>a[1].localeCompare(b[1]));
  const P=(C.people||[]).filter(p=>p.last).map(p=>({p, dd:daysBetween(p.last,TODAY), r:socRhythm(p)})).sort((a,b)=>b.dd/b.r-a.dd/a.r);
  const top=socTop(6).map(p=>p.name), ask=past.filter(e=>daysBetween(e.d,TODAY)<=10 && !(e.who||[]).length && !e.solo && !e.where && e.src!=='close the day').slice(0,3);
  const evRow=e=>`<div class="ag-r" style="cursor:default" data-hold="socev:${e.id}"><span class="ag-d num">${nice(e.d)}${e.d.slice(0,4)!==THIS_Y?' '+e.d.slice(2,4):''}</span><span class="ag-t"><b>${esc(e.name)}</b><small class="sub" style="display:block;font-size:11.5px">${esc(e.where||'')}${e.where&&e.src?' · ':''}${e.src?esc(e.src):''}</small></span>${e.url?`<a href="${e.url}" target="_blank" rel="noopener" class="mm-pl">📎</a>`:''}</div>`;
  const seg=Array.from({length:Math.max(W.norm,W.now)},(_, i)=>`<i class="${i<W.now?'on':''}"></i>`).join('');
  return `<div class="card sec soc-hero"><div class="soc-top"><b class="num">${W.now}</b><span>this week</span>${W.streak?`<em class="num">🔥 ${W.streak} wk</em>`:''}</div><div class="soc-bar">${seg}</div></div>
    ${ask.length?`<div class="card sec mm-list"><div class="tag mm-lab">Who was there?</div>${ask.map(e=>`<div class="soc-ask"><div><b>${esc(e.name)}</b><small class="sub">${nice(e.d)}</small></div><div class="soc-chips">${top.map(n=>`<button onclick='socWho(${qa(e.id)},${qa(n)})'>${esc(n.split(' ')[0])}</button>`).join('')}<button onclick='socWhoAdd(${qa(e.id)})' aria-label="Someone else">＋</button><button class="solo" onclick='socSolo(${qa(e.id)})'>Just me</button></div></div>`).join('')}</div>`:''}
    <div class="card sec mm-list"><div class="tag mm-lab">Coming up</div>${up.length||bdays.length?[...bdays.map(([p,d])=>`<div class="ag-r" style="cursor:default"><span class="ag-d num">${nice(d)}</span><span class="ag-t"><b>🎂 ${esc(p.name)}’s birthday</b><small class="sub" style="display:block;font-size:11.5px">${daysBetween(TODAY,d)===0?'today':`in ${daysBetween(TODAY,d)} days`}</small></span></div>`), ...up.map(evRow)].join(''):'<button class="soc-empty" onclick="socLogOpen()">🗓️ Nothing planned · <b>＋ plan something</b></button>'}</div>
    <div class="card sec mm-list"><div class="tag mm-lab">Your people</div>${P.map(({p,dd,r})=>{ const b=bondOf(p), late=dd>r*1.5; return `<div class="mm-pay" data-hold="person:${esc(p.name)}"><span>${late?'👋':'<span class="fire" style="opacity:'+Math.max(.15,1-dd/45)+'">🔥</span>'} ${esc(p.name)}${p.bday?' <span class="sub">🎂</span>':''}</span><span class="sub"><span class="bond b${b.i}">${b.name}</span></span><b class="num" style="${late?'color:var(--warn)':''}">${dd===0?'today':dd+'d'}</b><button class="mm-dis" onclick="socSawToday([${qa(p.name)}]);commit()" aria-label="Saw ${esc(p.name)} today">✓</button></div>`; }).join('')||'<div class="sub" style="padding:6px 10px">No one yet</div>'}
      <div style="padding:6px 10px">${addFold('socp','Person',`<form class="ct-add" onsubmit="return socPersonAdd(event)"><input class="inp" placeholder="name"><button class="btn sm">Add</button></form>`)}</div></div>
    <div class="card sec mm-list"><div class="tag mm-lab">Recent</div>${past.slice(0,5).map(evRow).join('')||'<div class="empty">🌱 Nothing yet</div>'}${past.length>5?infold('socmore','Older',`${past.length-5}`,past.slice(5).map(evRow).join('')):''}</div>
    <div class="row" style="justify-content:center;gap:8px;margin-bottom:8px">${mcpLib?`<button class="btn ghost sm" onclick="socSync(true)" aria-label="Check email">↻</button>`:''}<button class="btn ghost sm" onclick="socLogOpen()">＋ Plan</button></div>`;
}

/* ===================== Quarter Close: a ceremony, not a form ===================== */
let qcStep=0, qcQ=null;
function qcData(q){ const [a,b]=qRange(q), inQ=k=>k>=a&&k<=b, Q=S.quarters[q]||{objectives:[]};
  let E=[]; try{ E=mAll(); }catch(e){}
  const jobs=E.filter(e=>e.t==='job'&&!DEAD_S.includes(e.s)&&e.d.some(inQ)), setDays=fact('setdays',a,b), booked=fact('booked',a,b), paid=fact('income',a,b);
  const days=Object.keys(S.days).filter(inQ), active=days.filter(dayActive).length, posts=fact('posts',a,b);
  const datum=fact('habit:datum',a,b), wins=S.wins.filter(w=>inQ(w.d)), events=(()=>{ try{ return socAll().filter(e=>inQ(e.d)); }catch(e){ return []; } })();
  const weeks=Object.entries(S.weeks||{}).filter(([w])=>inQ(weekMonday(w))), grades=weeks.map(([,x])=>x.review?.grade).filter(Boolean);
  const best=grades.slice().sort()[0]||'—', objs=Q.objectives.map(o=>({o,p:objPct(o)})).sort((x,y)=>y.p-x.p);
  const firsts=(()=>{ try { return landmarks().done.filter(x=>x.date&&x.date!=='done'&&inQ(x.date)).map(x=>({ic:x.ic,text:x.name,d:x.date})).slice(0,6); } catch(e){ return []; } })();
  return {q, a, b, Q, jobs, setDays, booked, paid, active, posts, datum, wins, events, best, objs, firsts};
}
function qcAwards(D){ const A=[], top=D.objs[0], low=D.objs[D.objs.length-1];
  if (top) A.push(['🏆','MVP lane', `${tIcon(top.o.track)} ${top.o.title}`, `${Math.round(top.p*100)}%`]);
  if (D.setDays) A.push(['📸','Booked & busy', `${D.setDays} days on set`, D.booked?money0(D.booked):'']);
  if (D.paid) A.push(['💵','Bag secured', `${money0(D.paid)} landed`, '']);
  if (D.datum) A.push(['◆','Craftsman', `${D.datum} Datum session days`, '']);
  if (D.events.length) A.push(['🪩','Social butterfly', `${D.events.length} nights out`, '']);
  if (D.posts) A.push(['📱','Main character', `${D.posts} posts`, '']);
  A.push(['🔥','Showed up', `${D.active} active days`, '']);
  if (low && low!==top && low.p<.3) A.push(['🧟','Comeback arc (next quarter)', `${tIcon(low.o.track)} ${low.o.title}`, `${Math.round(low.p*100)}%`]);
  return A; }
function openQClose(q){ qcQ=q||THIS_Q; qcStep=0; renderQClose(); }
function closeQClose(){ document.getElementById('qcl')?.remove(); }
function qcFeel(oid,v){ const R=(S.quarters[qcQ].review ||= {}); (R.feel ||= {})[oid]=v; commit({skipXp:true}); renderQClose(); }
function renderQClose(){
  let m=document.getElementById('qcl'); if(!m){ m=document.createElement('div'); m.id='qcl'; document.body.appendChild(m); }
  const D=qcData(qcQ), Q=D.Q, R=(Q.review ||= {}), ch=Object.keys(S.quarters).sort().indexOf(qcQ)+1, nq=qShift(qcQ,1);
  const big=(v,l)=>`<div class="qc-t"><b class="num">${v}</b><small>${l}</small></div>`;
  const steps=[
    ['', `<div class="qc-open"><div class="qc-ch">CHAPTER ${ch}</div><h1>${esc(Q.chapter?.title||qcQ)}</h1><div class="qc-sub">${qcQ} · ${nice(D.a)} – ${nice(D.b)}</div>
      <div class="qc-tiles">${big(D.active,'days you showed up')}${big(D.setDays,'days on set')}${big(money0(D.paid),'landed')}${big(D.posts,'posts')}${big(D.datum,'Datum days')}${big(D.best,'best week')}</div>
      <div class="qc-note">Grab your drink, put your phone on DND, put on the playlist. This is the victory lap.</div></div>`],
    ['The highlight reel', `<div class="sr-reel">${[
        ...D.jobs.slice(-3).reverse().map(e=>`<div class="sr-story" style="--sbg:#3b2410"><div class="sr-sh">📸 Booked</div><div class="sr-big" style="font-size:44px">${esc(e.c)}</div><div class="sr-sub">${mDates(e)}${e.rn?` · ${money0(e.rn)}/day`:''}</div></div>`),
        ...D.wins.slice(-3).map(w=>`<div class="sr-story" style="--sbg:#2a1b5c"><div class="sr-sh">★ Win</div><div class="sr-big" style="font-size:30px;line-height:1.15">${esc(w.text)}</div><div class="sr-sub">${nice(w.d)}</div></div>`),
        ...D.events.slice(0,2).map(e=>`<div class="sr-story" style="--sbg:#36102c"><div class="sr-sh">🪩 Night out</div><div class="sr-big" style="font-size:34px">${esc(e.name)}</div><div class="sr-sub">${esc(e.where||'')} · ${nice(e.d)}</div></div>`),
        ...D.firsts.map(e=>`<div class="sr-story" style="--sbg:#0f3324"><div class="sr-sh">${e.ic||'✨'} First</div><div class="sr-big" style="font-size:30px;line-height:1.15">${esc(e.text||'')}</div><div class="sr-sub">${e.d?nice(e.d):''}</div></div>`)
      ].join('')||'<div class="empty">🏆 Wins land here</div>'}</div><div class="sub" style="text-align:center;font-size:12px;margin-top:8px">swipe</div>`],
    ['Score the chapter', `<div class="stack" style="gap:10px">${D.objs.map(({o,p})=>`<div class="qc-o" style="--tc:${tColor(o.track)}"><div class="row between"><b>${tIcon(o.track)} ${esc(o.title)}</b><span class="num">${Math.round(p*100)}%</span></div>${bar(p,tColor(o.track))}<div class="qc-f">${[['nailed','🔥 Nailed'],['solid','👍 Solid'],['partial','🤏 Partial'],['missed','💀 Missed']].map(([k,l])=>`<button class="${(R.feel||{})[o.id]===k?'on':''}" onclick="qcFeel('${o.id}','${k}')">${l}</button>`).join('')}</div></div>`).join('')}</div>`],
    ['The awards', `<div class="qc-aw">${qcAwards(D).map(([ic,t,s,v],i)=>`<div class="qc-a" style="animation-delay:${i*0.12}s"><span>${ic}</span><div><small>${t}</small><b>${s}</b></div>${v?`<em class="num">${v}</em>`:''}</div>`).join('')}</div>`],
    ['Real talk', [['hit','What actually moved the needle?'],['miss','What kept not happening — and the real reason?'],['change','Which goal was wrong for you?'],['next','If next quarter had one theme…']].map(([k,q])=>`<div class="sr-q"><div class="quip say">${q}</div><textarea class="inp" rows="2" onchange="setQReview('${qcQ}','${k}',this.value)">${esc(R[k]||'')}</textarea></div>`).join('')+`<div class="sr-q"><div class="quip say">how does this chapter end? one line.</div><input class="inp" value="${esc(Q.chapter?.ending||'')}" onchange="setChapter('${qcQ}','ending',this.value)"></div>`],
    ['Next chapter', `<div class="tag" style="margin-bottom:6px">Name chapter ${ch+1}</div><input class="inp" style="width:100%;box-sizing:border-box;font-size:18px" placeholder="e.g. LA Season" value="${esc(S.quarters[nq]?.chapter?.title||R.nextTitle||'')}" onchange="setQReview('${qcQ}','nextTitle',this.value);if(S.quarters['${nq}']) setChapter('${nq}','title',this.value)">
      <button class="btn" style="width:100%;justify-content:center;margin-top:12px" onclick="openOkrSug('${nq}')">💬 Plan ${nq} with Claude</button><div class="tag" style="margin:16px 0 8px;color:#fff;opacity:.8">Class for ${nq}</div>${classPickHtml(nq)}<button class="btn ghost sm" style="color:#fff;margin-top:10px;width:100%;justify-content:center" onclick="respecOpen()">🔄 Respec stat points</button><div class="help keep note" style="margin-top:8px">${S.quarters[nq]?`${nq} goals are set.`:'Talk through the suggestions, change them, then approve.'}</div>`],
    ['', `<div class="qc-open"><div class="qc-ch">CHAPTER ${ch} · COMPLETE</div><h1>🏁</h1><div class="qc-sub">+200 XP · Chapter badge · you made it through another one.</div><button class="btn good" style="margin-top:18px;padding:14px 26px;font-size:16px" onclick="qcFinish()">Close the chapter</button></div>`]
  ];
  const [t,body]=steps[qcStep], last=qcStep===steps.length-1;
  m.className='qcl'; m.innerHTML=`<div class="qc-in"><div class="row between"><div class="sr-prog" style="flex:1">${steps.map((s,i)=>`<i class="${i<=qcStep?'on':''}"></i>`).join('')}</div><button class="x" style="color:#fff" onclick="closeQClose()">✕</button></div>${t?`<h2 class="qc-h">${t}</h2>`:''}${body}
    ${last?'':`<div class="row between" style="margin-top:18px">${qcStep>0?`<button class="btn ghost sm" style="color:#fff" onclick="qcStep--;renderQClose()">‹ Back</button>`:'<span></span>'}<button class="btn" onclick="qcStep++;renderQClose()">${qcStep===0?'Start the ceremony':'Next ›'}</button></div>`}</div>`;
  if (qcStep===0||last) confetti();
}
function qcFinish(){ const R=(S.quarters[qcQ].review ||= {}); R.closed=TODAY; R.ceremony=1; const nq=qShift(qcQ,1); if (R.nextTitle && S.quarters[nq]) setChapter(nq,'title',R.nextTitle); closeQClose(); commit(); confetti(); setTimeout(confetti,600); toast('🏁 Chapter closed · +200 XP'); }

/* ===================== OKR chat: bounce ideas with Claude before approving ===================== */
let okrChat=[], okrChatBusy=false;
async function okrSend(ev){ ev.preventDefault(); const inp=document.getElementById('okrMsg'), msg=(inp?.value||'').trim(); if(!msg||okrChatBusy) return false; if(!sampleLib){ toast('Tega needs a connection for this'); return false; }
  okrChat.push({r:'you',t:msg}); okrChatBusy=true; renderOkrSug();
  const draft=JSON.stringify({theme:okrSug?.theme, objectives:(okrSug?.objectives||[]).map((o,i)=>({...o, picked:okrPick[i]||'not picked'})), current:okrOld(okrSugQ).map(o=>({track:o.track,title:o.title}))});
  const prompt=`You are Tega's goals coach inside his app (say "quarterly goals" and "yearly goals", never "OKRs"). Be warm, direct and brief (2–4 sentences), like a smart friend who knows his life.\n\nWhere he is:\n${okrContext(okrSugQ)}\n\nCurrent draft for ${okrSugQ}:\n${draft}\n\nConversation so far:\n${okrChat.map(m=>`${m.r==='you'?'Tega':'Coach'}: ${m.t}`).join('\n')}\n\nRespond to his latest message. If he asks for changes (or a change clearly helps), return the FULL revised draft. Keep auto-countable key result names when they fit (Days on set, Booked ($), Castings attended, Weeks under spending budget, Datum posts, Check-ins, Datum session days, Gym sessions, Journal days, Weekly reviews done, Paid orders, Revenue, Combined followers, Posts published, Weeks with 2 posts). Tracks: ${TRACKS.map(t=>t.key).join('|')}.\n\nReturn JSON: {"reply": string, "theme": string, "objectives": [{"track","title","why","done","krs":[{"text","target","unit","due","how"}]}] } — omit "objectives" if nothing changes.`;
  const prevPicked=(okrSug?.objectives||[]).map((o,i)=>({title:o.title,v:okrPick[i]})).filter(x=>x.v);
  try { const r=await sampleLib.json(prompt); const o=r&&(r.reply?r:r.value||r.data||r.result)||{};
    okrChat.push({r:'ai', t:String(o.reply||'Updated.').slice(0,700)});
    if (Array.isArray(o.objectives) && o.objectives.length){ okrSug={theme:String(o.theme||okrSug?.theme||''), src:'claude', objectives:o.objectives.slice(0,8).map(x=>({track:TRACKS.some(t=>t.key===x.track)?x.track:'personal', title:String(x.title||'').slice(0,90), why:String(x.why||'').slice(0,160), done:String(x.done||'').slice(0,160), krs:(x.krs||[]).slice(0,7).map(k=>({text:String(k.text||'').slice(0,90), target:Math.max(1,+k.target||1), unit:k.unit==='$'?'$':'', due:/^\d{4}-\d{2}-\d{2}$/.test(k.due||'')?k.due:'', how:String(k.how||'').slice(0,80)})).filter(k=>k.text)}))}; { okrDefaultPick(); okrSug.objectives.forEach((x,i)=>{ const p=prevPicked.find(y=>y.title===x.title); if (p) okrPick[i]=p.v; }); } }
  } catch(e){ okrChat.push({r:'ai', t:'Lost my train of thought — try again in a sec.'}); }
  okrChatBusy=false; renderOkrSug(); setTimeout(()=>{ const c=document.querySelector('.okc-log'); if(c) c.scrollTop=c.scrollHeight; },50); return false; }

