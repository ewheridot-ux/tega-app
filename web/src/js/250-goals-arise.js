/* ===================== Goals that fill themselves: every KR and weekly goal can point at a real source in the app ===================== */
const yRange = y => [y+'-01-01', y+'-12-31'];
const wRange = w => { const d=weekDays(w); return [d[0], d[6]]; };
const dCount = (a,b,f) => Object.entries(S.days||{}).filter(([k,d])=>k>=a&&k<=b&&f(d,k)).length;
const pillarPosts = (a,b,p) => (S.logs||[]).filter(l=>l.kind==='post'&&l.d>=a&&l.d<=b&&(!p||(l.pillar||pillarOf(l.a||''))===p)).length;
function liveBookings(){ let E=[]; try{ E=mAll(); }catch(e){} return E.filter(e=>!['cancelled','released','declined','nobook'].includes(e.s)); }
// level:true = a balance or total that only means something "now" (frozen once the period is over)
const KSRC = [
  ['Content','posts','Posts (any)','📱','',(a,b)=>pillarPosts(a,b)],
  ['Content','posts:model','Modeling posts','📸','',(a,b)=>pillarPosts(a,b,'model')],
  ['Content','posts:datum','Datum posts','◆','',(a,b)=>pillarPosts(a,b,'datum')],
  ['Content','posts:art','Art & music posts','🎨','',(a,b)=>pillarPosts(a,b,'art')],
  ['Content','posts:life','Life posts','🌀','',(a,b)=>pillarPosts(a,b,'life')],
  ['Content','weeks2','Weeks with 2+ posts','🗓','',(a,b)=>{ const pw={}; for (const l of (S.logs||[])) if (l.kind==='post'&&l.d>=a&&l.d<=b) pw[isoWeek(l.d)]=(pw[isoWeek(l.d)]||0)+1; return Object.values(pw).filter(n=>n>=2).length; }],
  ['Content','followers','Followers gained','📈','',(a,b)=>{ const tot=src=>{ const h=(src&&src.hist)||{}, ks=Object.keys(h).filter(k=>k>=a&&k<=b).sort(); return ks.length?h[ks[ks.length-1]]-h[ks[0]]:null; }; const i=tot(S.ig), t=tot(S.tk); return i===null&&t===null?null:Math.max(0,(i||0)+(t||0)); }],
  ['Content','igfollowers','Instagram followers','👥','',()=>igData().followers||0,1],
  ['Modeling','outreach','Outreach logged','🤝','',(a,b)=>(S.logs||[]).filter(l=>l.kind==='outreach'&&l.d>=a&&l.d<=b).length],
  ['Modeling','proposals','Proposals sent','📨','',(a,b)=>(S.logs||[]).filter(l=>l.kind==='proposal'&&l.d>=a&&l.d<=b).length],
  ['Modeling','tapesent','Self-tapes sent (from the vault)','🎬','',(a,b)=>(S.vault||[]).filter(x=>x.cat==='tape').reduce((n,x)=>n+(x.sends||[]).filter(d=>d>=a&&d<=b).length,0)],
  ['Modeling','setdays','Days on set','🎬','',(a,b)=>liveBookings().filter(e=>e.t==='job').reduce((s,e)=>s+(e.d||[]).filter(k=>k>=a&&k<=b&&k<=TODAY).length,0)],
  ['Modeling','setdays:ck',("Days on set for "+ME.client),'🎬','',(a,b)=>liveBookings().filter(e=>e.t==='job'&&ME.clientRe.test(e.c||'')).reduce((s,e)=>s+(e.d||[]).filter(k=>k>=a&&k<=b&&k<=TODAY).length,0)],
  ['Modeling','jobs','Jobs','📸','',(a,b)=>liveBookings().filter(e=>e.t==='job'&&(e.d||[]).some(k=>k>=a&&k<=b&&k<=TODAY)).length],
  ['Modeling','booked','Booked ($)','💼','$',(a,b)=>liveBookings().filter(e=>e.t==='job').reduce((s,e)=>s+(e.rn||0)*e.d.filter(k=>k>=a&&k<=b).length,0)],
  ['Modeling','castings','Castings / fittings / tests','🎭','',(a,b)=>liveBookings().filter(e=>['casting','selftape','test','fitting'].includes(e.t)&&e.d.some(k=>k>=a&&k<=b&&k<=TODAY)).length],
  ['Modeling','testspend','Test shoots paid ($)','📸','$',(a,b)=>Math.round(mAll().filter(e=>!TEST_DEAD.includes(e.s)&&e.t==='test'&&e.start>=a&&e.start<=b&&e.start<=TODAY).reduce((s,e)=>s+mTestCost(e),0))],
  ['Modeling','checks','Checks received','💵','',(a,b)=>((S.money||{}).checks||[]).filter(c=>c.got&&(c.gotOn||c.d)>=a&&(c.gotOn||c.d)<=b).length],
  ['Modeling','income','Modeling income ($)','💰','$',(a,b)=>{ let t=0; const y0=Math.max(2020,+a.slice(0,4)||2020), y1=Math.min(+TODAY.slice(0,4)+1,+b.slice(0,4)||2100); for (let y=y0; y<=y1; y++) try { t+=stmtReceived(String(y)).filter(r=>r.d>=a&&r.d<=b).reduce((s,r)=>s+r.amt,0); } catch(e){} return Math.round(t*100)/100; }],
  ['Datum','benchhrs','Bench hours','⏱','h',(a,b)=>{ let m=0; for (const p of ensureDatum().prototypes) for (const l of (p.log||[])) if (l.kind==='session'&&l.d>=a&&l.d<=b) m+=+l.mins||0; return Math.round(m/6)/10; }],
  ['Datum','orders','Paid orders','🧾','',(a,b)=>ensureDatum().orders.filter(o=>['deposit','in-production','delivered','closed'].includes(o.status)&&(!o.opened||(o.opened>=a&&o.opened<=b))).length],
  ['Datum','revenue','Datum revenue ($)','💎','$',(a,b)=>Math.round(incomeBy(a,b).datum)],
  ['Datum','sets','Sets finished','🦷','',()=>ensureDatum().prototypes.filter(p=>p.status==='complete').length,1],
  ['Datum','refs','References pinned','📌','',(a,b)=>{ const D=ensureDatum(), inR=x=>(x.d||'')>=a&&(x.d||'')<=b; return (D.mood||[]).filter(inR).length + D.prototypes.reduce((t,p)=>t+(p.refs||[]).filter(r=>inR(r)&&r.from!=='mood').length,0); }],
  ['Days','gym','Gym workouts','💪','',(a,b)=>gymDays(a,b).size],
  ['Days','checkins','Check-ins','☀️','',(a,b)=>dCount(a,b,d=>d.checkin)],
  ['Days','top3','Top 3 items done','✅','',(a,b)=>Object.entries(S.days||{}).filter(([k])=>k>=a&&k<=b).reduce((s,[,d])=>s+(d.top3||[]).filter(t=>t.done).length,0)],
  ['Days','top3days','Days with all Top 3 done','🔥','',(a,b)=>dCount(a,b,d=>(d.top3||[]).length&&d.top3.every(t=>t.done&&t.text))],
  ['Days','wins','Wins logged','★','',(a,b)=>(S.wins||[]).filter(x=>x.d>=a&&x.d<=b).length],
  ['Days','reviews','Sunday Reviews done','🔁','',(a,b)=>Object.entries(S.weeks||{}).filter(([w,x])=>x.review?.done&&addDays(weekMonday(w),6)>=a&&addDays(weekMonday(w),6)<=b).length],
  ['Days','guitar','Guitar minutes','🎸','',(a,b)=>Math.round(gtr().log.filter(l=>l.d>=a&&l.d<=b).reduce((s,l)=>s+(+l.mins||0),0))],
  ['Money','budgetweeks','Weeks under spending budget','🧮','',(a,b)=>{ const wb=S.money.s.flexPerCheck/2, tx=S.money.budget?.txns||[], ws=[...new Set(Object.keys(S.days||{}).concat(tx.map(t=>t.d)).filter(k=>k>=a&&k<=b&&k<TODAY).map(isoWeek))].filter(w=>addDays(weekMonday(w),6)<TODAY); return ws.filter(w=>{ const days=weekDays(w); return tx.filter(t=>days.includes(t.d)&&isSpendTx(t)).reduce((s,t)=>s-t.amt,0)<=wb; }).length; }],
  ['Money','spent','Spent from spending money ($)','🛍','$',(a,b)=>Math.round((S.money.budget?.txns||[]).filter(t=>t.d>=a&&t.d<=b&&isSpendTx(t)).reduce((s,t)=>s-t.amt,0)*100)/100],
  ['Money','fiport','Portfolio ($) · FI plan','📈','$',()=>Math.round(fiActual().v),1],
  ['Money','fiinv','Invested ($) · FI plan','💹','$',(a,b)=>Math.round(FI_().inv.filter(x=>x.d>=a&&x.d<=b).reduce((s,x)=>s+(+x.amt||0),0))],
  ['Money','fimonths','Months invested on plan','🗓','',(a,b)=>{ const F=FI_(), by={}; for (const x of F.inv) if (x.d>=a&&x.d<=b) by[x.d.slice(0,7)]=(by[x.d.slice(0,7)]||0)+(+x.amt||0); return Object.entries(by).filter(([ym,v])=>ymDiff(F.from,ym)>=0 && v>=fiMonthly(F,ymDiff(F.from,ym))-0.5).length; }],
  ['Money','ef','Emergency fund ($)','🛟','$',()=>Math.round(bal('ef')),1],
  ['Money','tax','Tax Buffer ($)','🏛','$',()=>Math.round(bal('tax')),1],
  ['Money','taxdebt','Old tax bills paid ($)','🧾','$',(a,b)=>Math.round(tdPaidIn(a,b))],
  ['Money','roth','Roth this year ($)','🌱','$',()=>Math.round(+S.money.s.rothYtd||0),1],
  ['Money','cush','Cushion ($)','🛋','$',()=>Math.round(+S.money.s.cushNow||0),1],
  ['Money','house','House fund ($)','🏠','$',()=>Math.round(bal('house')),1],
  ['Money','writeoffs','Write-offs logged ($)','🧾','$',(a,b)=>Math.round(((S.money.budget||{}).deductibles||[]).filter(x=>(x.d||x.date||'')>=a&&(x.d||x.date||'')<=b).reduce((s,x)=>s+(+x.amt||0),0))],
  ['Learning','hustlehrs','Project hours (old side hustle)','🚀','h',(a,b)=>Math.round(ensureHustle().log.filter(l=>l.d>=a&&l.d<=b).reduce((s,l)=>s+(+l.mins||0),0)/6)/10],
  ['Learning','hustlen','Project sessions (old side hustle)','🛠️','',(a,b)=>new Set(ensureHustle().log.filter(l=>l.d>=a&&l.d<=b&&(+l.mins||0)>0).map(l=>l.d)).size],
  ['Learning','hustleship','Project things shipped (old side hustle)','📦','',(a,b)=>ensureHustle().ships.filter(x=>x.d>=a&&x.d<=b).length],
  ['Learning','hustleinc','Project income $ (old side hustle)','💸','$',(a,b)=>Math.round(ensureHustle().income.filter(x=>x.d>=a&&x.d<=b).reduce((s,x)=>s+(+x.amt||0),0))],
  ['People','events','Hangouts / events','🎉','',(a,b)=>{ try { return socAll().filter(e=>e.d>=a&&e.d<=b).length; } catch(e){ return null; } }],
  ['People','people','New people met','🙋','',(a,b)=>((S.circle||{}).people||[]).filter(p=>(p.first||'')>=a&&(p.first||'')<=b).length],
  ['People','spots','New places eaten','🍽','',(a,b)=>newSpots(a,b).length],
  ['Learning','lessons','Lessons done (all subjects)','📚','',(a,b)=>lrLessonsDone(a,b)],
  ['Learning','learnout','Lessons with what you got out of them','✍️','',(a,b)=>lrOutputs(a,b)],
  ['Learning','datumlessons','Datum craft lessons','◆','',(a,b)=>Object.values(ensureDatum().learnDone||{}).filter(d=>d>=a&&d<=b).length],
  ['Learning','drawstages','Drawing stages done','✏️','',(a,b)=>Object.values(S.drawLearn||{}).filter(d=>d>=a&&d<=b).length],
  ['Learning','lrd10','Daily 10 days (any learning)','🔥','',(a,b)=>[...lrActDays()].filter(d=>d>=a&&d<=b).length],
  ['Learning','lrcards','Flashcards reviewed','🃏','',(a,b)=>Object.entries((S.learn||{}).rev||{}).filter(([d])=>d>=a&&d<=b).reduce((n,[,r])=>n+(+r.n||0),0)],
  ['Learning','lrquiz','Quiz answers right','❓','',(a,b)=>lrSubs().reduce((n,x)=>n+Object.values(x.qz||{}).filter(q=>q.d>=a&&q.d<=b).reduce((m,q)=>m+(+q.r||0),0),0)],
  ['Learning','lrteach','Teach-backs','🎓','',(a,b)=>lrSubs().reduce((n,x)=>n+(x.teach||[]).filter(t=>t.d>=a&&t.d<=b).length,0)],
  ['Learning','lrproof','Proofs of skill','⚔️','',(a,b)=>lrSubs().reduce((n,x)=>n+Object.values(x.proofs||{}).filter(p=>p.done&&p.done>=a&&p.done<=b).length,0)],
  ['Learning','inspo','Inspo saved','✦','',(a,b)=>((S.learn||{}).subjects||[]).reduce((n,x)=>n+(x.inspo||[]).filter(i=>i.d>=a&&i.d<=b).length,0)],
  ['Days','yoga','Night stretches','🌙','',(a,b)=>Y_().log.filter(x=>x.d>=a&&x.d<=b).length],
  ['Days','art','Art pieces','🎨','',(a,b)=>(S.art||[]).filter(x=>x.d>=a&&x.d<=b).length],
  ['Money','sep','SEP-IRA this year ($)','🌱','$',()=>Math.round(+S.money.s.sepYtd||0),1],
  ['Money','retire','Retirement this year ($) · Roth + SEP','🌳','$',()=>Math.round((+S.money.s.rothYtd||0)+(+S.money.s.sepYtd||0)),1],
];
// b179: bench sessions as a count, overall and per weekday ("Bench day Monday")
const DAYN=['sun','mon','tue','wed','thu','fri','sat'], DAYL={sun:'Sundays',mon:'Mondays',tue:'Tuesdays',wed:'Wednesdays',thu:'Thursdays',fri:'Fridays',sat:'Saturdays'};
const benchSessions=(a,b,dw)=>{ const ds=new Set(); for (const p of ensureDatum().prototypes) for (const l of (p.log||[])) if (l.kind==='session'&&!l.adj&&l.d>=a&&l.d<=b&&(dw==null||parseD(l.d).getDay()===dw)) ds.add(dw==null?ds.size+':'+l.d:l.d); return ds.size; };
if (!KSRC.some(x=>x[1]==='benchn')){ KSRC.push(['Datum','benchn','Bench sessions','🔨','',(a,b)=>benchSessions(a,b)]); DAYN.forEach((d,i)=>KSRC.push(['Datum','bench:'+d,'Bench sessions on '+DAYL[d],'🔨','',(a,b)=>benchSessions(a,b,i)])); }
// b179: link weekly goals to tracked data as they're added (once per goal, so unlinking sticks)
function wkAutoLink2(){ const R=[[/bench day (mon|tue|wed|thu|fri|sat|sun)/i,m=>'bench:'+m[1].toLowerCase(),()=>1],[/(\d+)?\s*bench sessions?|bench session/i,()=>'benchn',m=>+m[1]||1],[/paid orders?\D{0,3}(\d+)/i,()=>'orders',m=>+m[1]||1],[/(\d+) (?:client )?outreach|reach out to (\d+)/i,()=>'outreach',m=>+(m[1]||m[2])||1],[/(\d+) (?:upwork )?proposals?/i,()=>'proposals',m=>+m[1]||1],[/gym (?:×|x)?\s*(\d+)|(\d+) gym/i,()=>'gym',m=>+(m[1]||m[2])||1],[/(\d+) posts?\b/i,()=>'posts',m=>+m[1]||1]];
  const L=[...(S.weeklyTemplate||[]), ...(ensureWeek(THIS_WEEK).extra||[])];
  for (const i of L){ if (i.src || i.srcTried) continue; i.srcTried=1; for (const [re,src,n] of R){ const m=re.exec(i.text||''); if (!m) continue; i.src=src(m); i.target=n(m); break; } } }
// ONE SOURCE OF TRUTH: every count in the app (skill trees, goals, recaps, week view, bosses, stats) asks fact() — never re-derives it
function fact(key, a='0000-01-01', b=TODAY){ return rpgC('f:'+key+a+b,()=>{ const F=ksrcAll().find(x=>x[1]===key); if(!F) return 0; try { return +F[5](a,b)||0; } catch(e){ return 0; } }); }
const isPastDay = k => k<=TODAY;
function ksrcAll(){ const hab=(S.habits||[]).filter(h=>h.id!=='gym').map(h=>['Habits','habit:'+h.id,`${h.name} (days)`,h.icon,'',(a,b)=>dCount(a,b,d=>d.habits?.[h.id])]);
  const subs=((S.learn||{}).subjects||[]).filter(x=>x.kind==='custom').map(x=>['Learning','learn:'+x.id,`${x.name} lessons done`,x.icon||'✦','',(a,b)=>(x.lessons||[]).filter(l=>l.done&&l.done>=a&&l.done<=b).length]);
  for (const x of ((S.learn||{}).subjects||[]).filter(x=>x.kind==='project'&&x.link!=='hustle')) subs.push(['Learning','proj:'+x.id,`${x.name} hours`,x.icon||'🛠️','h',(a,b)=>Math.round((x.log||[]).filter(l=>l.d>=a&&l.d<=b).reduce((s,l)=>s+(+l.mins||0),0)/6)/10]);   // b317
  return KSRC.concat(hab, subs); }
const ksrc = key => ksrcAll().find(s=>s[1]===key);
function srcVal(key,a,b){ const s=ksrc(key); if(!s) return null; if (s[6] && b<TODAY) return null; try { const v=s[5](a,b); return v===null||v===undefined||isNaN(v)?null:+v; } catch(e){ return null; } }
const srcLab = key => { const s=ksrc(key); return s?`${s[3]} ${s[2]}`:''; };
function srcOpts(cur){ const all=ksrcAll(), groups=[...new Set(all.map(s=>s[0]))];
  return `<option value="">✋ I update it myself</option>`+groups.map(g=>`<optgroup label="${g}">${all.filter(s=>s[0]===g).map(s=>`<option value="${s[1]}" ${s[1]===cur?'selected':''}>${s[3]} ${esc(s[2])}</option>`).join('')}</optgroup>`).join(''); }
// old KRs were matched by their wording; give them a visible, editable source instead
function legacySrc(t){ t=t||''; const dk=krDataKey({text:t}); const map={journal:'habit:journal', datumdays:'habit:datum', datumposts:'posts:datum'};
  if (dk) return map[dk]||dk;
  return /weeks with 2 posts/i.test(t)?'weeks2':/posts published/i.test(t)?'posts':/proposals sent/i.test(t)?'proposals':/outreach/i.test(t)?'outreach':/checks received/i.test(t)?'checks':/modeling income/i.test(t)?'income':/journal (days|entries)/i.test(t)?'habit:journal':/gym session/i.test(t)?'gym':/bench hours/i.test(t)?'benchhrs':/emergency fund/i.test(t)&&/\$|fund/i.test(t)?'ef':null; }
function krLink(k, a, b, yr){ if (k.src || k.srcOff) return; const s=legacySrc(k.text); if(!s) return;
  if (s==='income'){ const m=/\((\w{3})[–-](\w{3})\)/.exec(k.text||''), MM={Jan:1,Feb:2,Mar:3,Apr:4,May:5,Jun:6,Jul:7,Aug:8,Sep:9,Oct:10,Nov:11,Dec:12}; if (m&&MM[m[1]]) k.from=a.slice(0,4)+'-'+String(MM[m[1]]).padStart(2,'0')+'-01'; }
  const n=srcVal(s, k.from&&k.from>a?k.from:a, b); k.src=s; k.base = Math.max(0,(+k.current||0)-(n||0)); if (ksrc(s)?.[4]==='$') k.unit='$'; }
function krPull(k,a,b){ if(!k.src) return; const n=srcVal(k.src, k.from&&k.from>a?k.from:a, b); if (n===null) return; if (k.base==null) k.base=Math.max(0,(+k.current||0)-n); k.srcN=n; k.current=Math.max(0,Math.round(((+k.base||0)+n)*10)/10); }
function syncSrcKRs(){
  for (const [q,Q] of Object.entries(S.quarters||{})){ const [a,b]=qRange(q); for (const o of Q.objectives||[]) for (const k of o.krs||[]){ krLink(k,a,b,false); krPull(k,a,b); } }
  for (const [y,Y] of Object.entries(S.years||{})){ const [a,b]=yRange(y); for (const o of Y.objectives||[]) for (const k of o.krs||[]){ krLink(k,a,b,true); krPull(k,a,b); } }
}
function setKrSrc(kind,key,oid,kid,v){ const k=objStore(kind,key).objectives.find(o=>o.id===oid)?.krs.find(k=>k.id===kid); if(!k) return;
  delete k.base; delete k.srcN; delete k.from; if (v){ k.src=v; delete k.srcOff; if (ksrc(v)?.[4]==='$') k.unit='$'; } else { delete k.src; k.srcOff=1; }
  commit({skipXp:true}); if (v) toast(`🔗 Now counts ${srcLab(v)}`); }

/* ---------- weekly goals: same idea, counted over the week ---------- */
/* b343: tgt 'due' = as many as are booked that week (castings your agency sends) — none booked, nothing to miss */
const wkTargetOf = (i,w=THIS_WEEK) => { if (i.tgt==='due'){ try { const [a,b]=wRange(w); return liveBookings().filter(e=>['casting','selftape','test','fitting'].includes(e.t)&&(e.d||[]).some(k=>k>=a&&k<=b)).length; } catch(e){ return 1; } } return Math.max(1, +i.target||1); };
function wkProg(w,i){ if(!i.src) return null; const [a,b]=wRange(w); return srcVal(i.src,a,b); }
function syncWeekGoals(){ const ws=[THIS_WEEK]; const pw=weekShift(THIS_WEEK,-1); if (!(week(pw).review||{}).done) ws.push(pw);
  for (const w of ws){ const L=weekInits(w).filter(i=>i.src); if(!L.length) continue; const wk=ensureWeek(w); wk.prog ||= {}; wk.autoT ||= {};
    for (const i of L){ const n=wkProg(w,i); if (n===null) continue; wk.prog[i.id]=n; const hit=n>=wkTargetOf(i,w);
      if (hit && !wk.inits[i.id]){ wk.inits[i.id]=true; (wk.initAt ||= {})[i.id]=TODAY; wk.autoT[i.id]=1; krCredit('in:'+w+':'+i.id, i.text, i.track, true); }
      else if (!hit && wk.autoT[i.id] && wk.inits[i.id]){ wk.inits[i.id]=false; delete wk.autoT[i.id]; krCredit('in:'+w+':'+i.id, i.text, i.track, false); } } } }
// first time: link the default weekly goals that obviously map to something the app already tracks
function wkAutoLink(){ if (S.wkSrcV) return; S.wkSrcV=1; const R=[[/reach out to (\d+)/i,'outreach'],[/(\d+)-hr datum|datum .*session/i,'benchhrs'],[/post (tue|\d)/i,'posts'],[/send (\d+) upwork proposals|(\d+) proposals/i,'proposals'],[/log business expenses/i,'habit:expense'],[/journal (\d+)/i,'habit:journal'],[/gym ×?(\d+)/i,'gym'],[/(\d+) hangout|hangout or event/i,'events']];
  for (const i of S.weeklyTemplate||[]){ if (i.src) continue; for (const [re,src] of R){ const m=re.exec(i.text||''); if(!m) continue; const num=+((m.slice(1).find(x=>/^\d+$/.test(x||'')))||0); i.src=src; i.target = src==='posts'?2 : src==='benchhrs'?(num||2) : num||1; break; } } }
let wkEdit=false;
function wkFind(w,id){ return (S.weeklyTemplate||[]).find(i=>i.id===id) || (ensureWeek(w).extra||[]).find(i=>i.id===id); }
function setInit(w,id,f,v){ const i=wkFind(w,id); if(!i) return; if (f==='target') v=Math.max(1,+v||1); if (f==='src' && !v) { delete i.src; delete i.target; } else i[f]=v; if (f==='src'&&v&&!i.target) i.target=1; commit({skipXp:true}); }
let wkDelArm=null;
function delInit(w,id){ if (wkDelArm!==id){ wkDelArm=id; toast('Tap ✕ again to remove'); setTimeout(()=>{ if(wkDelArm===id) wkDelArm=null; },3000); return; } wkDelArm=null;
  if ((S.weeklyTemplate||[]).some(i=>i.id===id)) S.weeklyTemplate=S.weeklyTemplate.filter(i=>i.id!==id); else { const wk=ensureWeek(w); wk.extra=wk.extra.filter(i=>i.id!==id); } commit({skipXp:true}); }
function addInit2(e,w){ e.preventDefault(); const f=e.target, text=f.t.value.trim(); if(!text) return false; const it={id:uid(), track:f.tr.value, text}; if (f.src.value){ it.src=f.src.value; it.target=Math.max(1,+f.n.value||1); } if (f.sc.value==='tpl') S.weeklyTemplate.push(it); else ensureWeek(w).extra.push(it); commit({skipXp:true}); return false; }
function wkEditHTML(w){ const tplIds=new Set((S.weeklyTemplate||[]).map(i=>i.id)), list=weekInits(w);
  return `<div class="help" style="margin:2px 0 10px">Link a goal to something the app tracks and it ticks itself when you hit the number.</div>
  <div class="stack" style="gap:8px">${list.map(i=>`<div class="wk-ed">
    <div class="row" style="gap:6px;flex-wrap:nowrap"><textarea class="inp grow" rows="1" style="flex:1;min-width:0" onchange="setInit('${w}','${i.id}','text',this.value)">${esc(i.text)}</textarea><button class="x" onclick="delInit('${w}','${i.id}')" aria-label="Remove">✕</button></div>
    <div class="row" style="gap:6px;flex-wrap:nowrap"><select class="inp wk-tr" onchange="setInit('${w}','${i.id}','track',this.value)" aria-label="Track">${TRACKS.map(t=>`<option value="${t.key}" ${t.key===i.track?'selected':''}>${t.icon}</option>`).join('')}</select><select class="inp" style="flex:1;min-width:0" onchange="setInit('${w}','${i.id}','src',this.value)" aria-label="Updates from">${srcOpts(i.src)}</select>${i.src?`<input class="inp wk-n num" type="number" min="1" value="${wkTargetOf(i)}" onchange="setInit('${w}','${i.id}','target',this.value)" aria-label="Target">`:''}</div>
    <div class="sub" style="font-size:11px">${tplIds.has(i.id)?'Every week':'This week only'}</div></div>`).join('')}</div>
  <form class="wk-ed" style="margin-top:10px" onsubmit="return addInit2(event,'${w}')">
    <input class="inp" name="t" placeholder="new weekly goal" required>
    <div class="row" style="gap:6px;flex-wrap:nowrap"><select class="inp wk-tr" name="tr" aria-label="Track">${TRACKS.map(t=>`<option value="${t.key}">${t.icon}</option>`).join('')}</select><select class="inp" name="src" style="flex:1;min-width:0" aria-label="Updates from">${srcOpts('')}</select><input class="inp wk-n num" name="n" type="number" min="1" value="1" aria-label="Target"></div>
    <select class="inp" name="sc"><option value="tpl">Every week</option><option value="wk">This week only</option></select>
    <button class="btn sm" style="width:100%;justify-content:center">Add goal</button></form>`; }
function wkSide(w,i){ if (!i.src) return ''; const n=(week(w).prog||{})[i.id] ?? wkProg(w,i) ?? 0, t=wkTargetOf(i,w); return `<span class="wk-pg num ${n>=t?'ok':''}" title="${esc(srcLab(i.src))}">${Math.round(n*10)/10}/${t}</span>`; }


/* ===================== Gym × Arise: system window, stats, ranks, daily quest, boss gate, hold-to-start, potential ===================== */
const ARANK=['E','D','C','B','A','S'], ARCOL={E:'#8b93a7',D:'#5aa0ff',C:'#36d1a0',B:'#f5c542',A:'#ff8a3d',S:'#ff4fd8'};
const aRank = sc => ARANK[sc>=1050?5:sc>=850?4:sc>=650?3:sc>=450?2:sc>=250?1:0];
const aMRank = v => ARANK[v>=160?5:v>=130?4:v>=100?3:v>=70?2:v>=40?1:0];
const aNextAt = sc => [250,450,650,850,1050].find(t=>sc<t)||null;
function aStats(){ const g=G_(), su=g.setup, since=addDays(TODAY,-27), L=g.sessions.filter(s=>s.d>=since&&s.d<=TODAY);
  const sc=gScore(), days=new Set(L.map(s=>s.d)).size, cons=Math.min(1,days/Math.max(1,(su.days||3)*4));
  const hard=L.reduce((a,s)=>a+s.ex.reduce((b,e)=>b+(gLift(e.x)?e.sets.filter(z=>z.t!=='w').length:0),0),0)/4;
  const mob=L.reduce((a,s)=>a+s.ex.reduce((b,e)=>{ const k=GX[e.x]?.k; return b+(k==='cardio'?e.sets.reduce((c,z)=>c+(+z.r||0),0):k==='stretch'?e.sets.reduce((c,z)=>c+(+z.r||0),0)/60:0); },0),0);
  const ym=(S.yoga?.log||[]).filter(x=>x.d>=since).reduce((a,x)=>a+(+x.mins||0),0);
  const R=Object.values(gFatigue()).map(x=>x.pct), rec=R.length?R.reduce((a,b)=>a+b,0)/R.length:100;
  const sl=[...Array(7)].map((_,i)=>S.days[addDays(TODAY,-i)]?.checkin?.sleep).filter(v=>v!=null), slp=sl.length?sl.reduce((a,b)=>a+b,0)/sl.length/4:.6;
  return { STR:Math.min(99,Math.round(sc/12)), VIT:Math.min(99,Math.round(60*cons+40*Math.min(1,hard/Math.max(1,(su.days||3)*15)))), AGI:Math.min(99,Math.round((mob+ym)/1.6)), REC:Math.min(99,Math.round(rec*.7+slp*100*.3)), sc, rank:aRank(sc) }; }
const ASTAT=[['STR','Strength','strength score'],['VIT','Vitality','showing up + weekly sets'],['AGI','Agility','cardio, stretch + night yoga minutes, last 4 weeks'],['REC','Recovery','muscle recovery + your sleep']];

/* ---------- daily quest + penalty ---------- */
function aQday(k){ const g=G_(); g.q ||= {}; return g.q[k] ||= {done:{}}; }
function aDueToday(){ const g=G_(), n=g.setup.days||3, wc=gWeekCount(), dow=(parseD(TODAY).getDay()+6)%7, left=7-dow, need=n-wc; if (g.sessions.some(s=>s.d===TODAY)) return true; if (need<=0) return false; const pref=[...Array(n)].map((_,i)=>Math.round(i*7/n)); return need>=left || pref.includes(dow) || need>pref.filter(d=>d>dow).length; }
function aQuest(k){ k=k||TODAY; const g=G_(), Q=aQday(k), su=g.setup, sess=g.sessions.filter(s=>s.d===k), bw=Math.round(gBodyLb()), lean=(su.goal||'lean')==='lean';
  const mins=t=>sess.reduce((a,s)=>a+s.ex.reduce((b,e)=>b+(GX[e.x]?.k===t?e.sets.reduce((c,z)=>c+(+z.r||0),0)/(t==='stretch'?60:1):0),0),0);
  const pen=k===TODAY ? aPenalty() : !!Q.pen; if (k===TODAY) Q.pen=pen?1:0;
  const due=k===TODAY ? aDueToday() : !!Q.due; if (k===TODAY) Q.due=due?1:0;
  const L=[];
  if (due) L.push({k:'wo',t:'Clear today’s workout',auto:sess.length>0});
  else L.push({k:'walk',t:'Rest day · 20-min walk',auto:mins('cardio')>=20});
  L.push({k:'mob',t:'10 min stretch or mobility',auto:mins('stretch')>=8 || yogaMinsOn(k)>=5 || mins('stretch')+yogaMinsOn(k)>=8});   // b317: night stretches count too
  L.push({k:'pro',t:`Protein · ${lean?Math.round(bw*.9):bw} g`});
  L.push({k:'h2o',t:'Water · 3 L'});
  if (pen && k===TODAY && !Q.penSeen){ Q.penSeen=1; setTimeout(()=>sprPlay('missed'),400); }
  if (pen) L.push({k:'pen',t:'PENALTY · 10-min cardio finisher',auto:mins('cardio')>=10,pen:1});
  for (const x of L){ x.ok=!!(x.auto||Q.done[x.k]); }
  return {L, Q, all:L.every(x=>x.ok), n:L.filter(x=>x.ok).length}; }
function aPenalty(){ const y=addDays(TODAY,-1), g=G_(), Q=(g.q||{})[y]; if (!Q || !Q.due) return false; return !g.sessions.some(s=>s.d===y); }
function aQTick(k){ const Q=aQday(TODAY); Q.done[k]=!Q.done[k]; const x0=computeXP(); commit({skipXp:true}); if (document.querySelector('#g-sheet .a-sys')) aSysSheet(); const q=aQuest(); if (q.all && !Q.cleared){ Q.cleared=1; commit({skipXp:true}); aSys('DAILY QUEST COMPLETE',`+${computeXP()-x0} XP · the System approves.`); } }
function aQuestXP(){ const g=S.gym; if(!g||!g.q) return 0; let x=0; for (const [k,Q] of Object.entries(g.q)){ const n=Object.values(Q.done||{}).filter(Boolean).length; x+=n*5+(Q.cleared?20:0); } return x; }

/* ---------- monthly boss: The Iron Warden (volume = damage, records = crits) ---------- */
function aBoss(){ const g=G_(), m=TODAY.slice(0,7), prevM=[1,2].map(i=>{ const d=new Date(+m.slice(0,4), +m.slice(5,7)-1-i, 1); return dkey(d).slice(0,7); });
  const vol=mm=>g.sessions.filter(s=>s.d.slice(0,7)===mm).reduce((a,s)=>a+gVol(s),0), past=prevM.map(vol).filter(Boolean);
  const max=Math.max(20000, Math.round((past.length?past.reduce((a,b)=>a+b,0)/past.length:20000)*1.1/1000)*1000);
  const S_=g.sessions.filter(s=>s.d.slice(0,7)===m).sort((a,b)=>a.d.localeCompare(b.d)), hits=S_.map(s=>({d:s.d, dmg:Math.round(gVol(s)+(s.prs||[]).length*max*.05), crit:(s.prs||[]).length, sid:s.id}));
  const dealt=hits.reduce((a,h)=>a+h.dmg,0); return {max, hp:Math.max(0,max-dealt), dealt, hits, dead:dealt>=max, m}; }
function aBossBar(B){ const pct=Math.max(0,B.hp/B.max); return `<div class="a-boss" role="button" tabindex="0" onclick="bossOpen()" style="cursor:pointer"><div class="row between"><b>🗿 The Iron Warden</b><span class="a-dim">${B.dead?'DEFEATED':MON3[+B.m.slice(5)-1]+' gate'}</span></div><div class="a-hp"><i style="width:${Math.round(pct*100)}%"></i></div><div class="row between a-dim"><span>${Math.round(gShowW(B.hp)).toLocaleString()} / ${Math.round(gShowW(B.max)).toLocaleString()} ${gU()} HP</span><span>with the bosses ›</span></div></div>`; }

/* ---------- system window on the Workout tab ---------- */
function aSysCard(){ try { const st=aStats(), q=aQuest(), B=aBoss(), g=G_(); aRankCheck(st);
  return `<div class="a-sys sec"><div class="a-hd"><span>◆ SYSTEM</span><button class="a-rank" style="--rc:${ARCOL[st.rank]}" onclick="aPotential()" aria-label="Rank ${st.rank}, see your potential">${st.rank}<small>RANK</small></button></div>
    <div class="a-stats">${ASTAT.map(([k,n,h])=>`<button onclick="aStatInfo('${k}')"><small>${k}</small><b class="num">${st[k]}</b><i><u style="width:${st[k]}%"></u></i></button>`).join('')}</div>
    <div class="a-q"><div class="row between"><b>DAILY QUEST</b><span class="a-dim">${q.n}/${q.L.length}${q.all?' · CLEARED':''}</span></div>
      ${q.L.map(x=>`<button class="a-qr ${x.ok?'on':''} ${x.pen?'pen':''}" ${x.auto?'disabled':''} onclick="aQTick('${x.k}')"><span>${x.ok?'■':'□'}</span>${esc(x.t)}${x.auto?'<em>auto</em>':''}</button>`).join('')}
      </div>
    ${aBossBar(B)}</div>`; } catch(e){ console.warn('arise',e); return ''; } }
function aStatInfo(k){ const st=aStats(), m=ASTAT.find(x=>x[0]===k); gSheet(`<div class="a-sys" style="margin:0"><div class="a-hd"><span>◆ ${m[1].toUpperCase()}</span></div><div class="a-big num">${st[k]}</div><div class="a-dim" style="font-size:13px">From ${m[2]}.</div>
  <div class="a-dim" style="margin-top:10px;font-size:13px">${k==='STR'?`Strength score ${st.sc}. Rank ${st.rank}${aNextAt(st.sc)?` · ${aNextAt(st.sc)-st.sc} to ${ARANK[ARANK.indexOf(st.rank)+1]}`:' · max rank'}`:k==='VIT'?'Hit your days per week and keep ~15 hard sets per workout.':k==='AGI'?'Add cardio or stretches to workouts. A 20-min walk on rest days counts.':'Train fresh muscles and log sleep in your check-in.'}</div></div>`); }
function aRankCheck(st){ const g=G_(); if (!g.sessions.length) return; if (!g.rank){ g.rank=st.rank; return; } if (ARANK.indexOf(st.rank)>ARANK.indexOf(g.rank)){ g.rank=st.rank; setTimeout(()=>{ commit({skipXp:true}); aSys('RANK UP',`You are now ${st.rank}-Rank.`,st.rank); confetti(); },300); } }
function aSys(title, body, big){ document.getElementById('a-pop')?.remove(); const m=document.createElement('div'); m.id='a-pop'; m.className='a-pop'; m.onclick=()=>m.remove();
  m.innerHTML=`<div class="a-sys a-popw"><div class="a-hd"><span>◆ SYSTEM NOTICE</span></div>${big?`<div class="a-big" style="color:${ARCOL[big]}">${big}</div>`:''}<b class="a-pt">${esc(title)}</b><div class="a-dim">${esc(body)}</div><div class="a-dim" style="margin-top:10px;font-size:11px">tap to close</div></div>`;
  document.body.appendChild(m); try { window.native?.haptic?.(); } catch(e){} setTimeout(()=>m.remove(),6000); }

/* ---------- potential: 90-day projection ---------- */
function aPotential(){ const g=G_(), sc=gScore(), pts=[56,42,28,14,0].map(n=>gScore(addDays(TODAY,-n))).filter((v,i,a)=>v>0);
  let slope=0; if (pts.length>=2) slope=(pts[pts.length-1]-pts[0])/Math.max(1,(pts.length-1)*2); if (slope<=0) slope=Math.max(4, sc*.012);
  const p90=Math.round(sc+slope*13), bl=(g.bwLog||[]).slice().sort((a,b)=>a.d.localeCompare(b.d)), w0=bl[0], w1=bl[bl.length-1];
  let wTxt='Log your weight once a week and the 90-day line shows here.';
  if (bl.length>=2 && daysBetween(w0.d,w1.d)>=7){ const perWk=(w1.lb-w0.lb)/(daysBetween(w0.d,w1.d)/7); wTxt=`${gShowW(w1.lb)} ${gU()} now → about <b>${gShowW(w1.lb+perWk*13)} ${gU()}</b> in 90 days at your current pace (${perWk>0?'+':''}${Math.round(perWk*10)/10} lb/week).`; }
  const last=bl[bl.length-1]||{}, lastW=(g.wLog||[]).slice(-1)[0]||{};
  gSheet(`<div class="a-sys" style="margin:0"><div class="a-hd"><span>◆ POTENTIAL · 90 DAYS</span></div>
    <div class="a-pot"><div><small>NOW</small><b style="color:${ARCOL[aRank(sc)]}">${aRank(sc)}</b><span class="num">${sc}</span></div><i>→</i><div><small>DAY 90</small><b style="color:${ARCOL[aRank(p90)]}">${aRank(p90)}</b><span class="num">${p90}</span></div></div>
    <div class="a-dim" style="font-size:12.5px;margin:6px 0 12px">Strength score projected from your last 8 weeks${pts.length<2?' (not enough history yet, so this uses a beginner pace)':''}. Estimate, not a promise.</div>
    <div style="font-size:13.5px;line-height:1.45">${wTxt}</div>
    <form class="a-wf" onsubmit="return aLogBody(event)"><input class="inp num" name="w" type="number" step="0.1" inputmode="decimal" placeholder="weight ${gU()}" value=""><input class="inp num" name="wa" type="number" step="0.1" inputmode="decimal" placeholder="waist in"><button class="btn sm">Log</button></form>
    <div class="a-dim" style="font-size:11.5px">${last.d?`Last weight ${gShowW(last.lb)} ${gU()} · ${nice(last.d)}`:''}${lastW.d?` · waist ${lastW.in}" · ${nice(lastW.d)}`:''}</div>
    <div class="a-dim" style="margin-top:12px;font-size:12px">Muscle ranks</div><div class="a-mr">${Object.entries(gMStrength()).filter(([,v])=>v).sort((a,b)=>b[1]-a[1]).map(([m,v])=>`<span style="--rc:${ARCOL[aMRank(v)]}"><b>${aMRank(v)}</b>${GMUS[m]}</span>`).join('')||'<span class="a-dim">Train to unlock</span>'}</div></div>`); }
function aLogBody(e){ e.preventDefault(); const g=G_(), w=+e.target.w.value, wa=+e.target.wa.value; if (!w && !wa) return false;
  if (w){ const lb=gFromU(w); g.bwLog=(g.bwLog||[]).filter(x=>x.d!==TODAY); g.bwLog.push({d:TODAY, lb}); g.setup.bw=w; }
  if (wa){ g.wLog=(g.wLog||[]).filter(x=>x.d!==TODAY); g.wLog.push({d:TODAY, in:wa}); }
  commit({skipXp:true}); toast('Logged'); aPotential(); return false; }

/* ---------- hold to start ---------- */
const A_LINES=['The gate is open. Go.','Daily quest accepted.','Arise.','Rank doesn’t move itself.','No skipping the warm-up, hunter.','Lean and dangerous. Let’s work.'];
let aHoldT=null;
function aHoldStart(ev,btn){ if (G_().live){ gStart(); return; } ev.preventDefault(); btn.classList.add('holding'); aHoldT=setTimeout(()=>{ btn.classList.remove('holding'); aHoldT=null; try { window.native?.haptic?.(); } catch(e){} toast('◆ '+A_LINES[Math.floor(Math.random()*A_LINES.length)]); gStart(); },850); }
function aHoldEnd(btn){ if (aHoldT){ clearTimeout(aHoldT); aHoldT=null; btn.classList.remove('holding'); } }

/* ---------- loot screen extras for the finish sheet ---------- */
function aLoot(s){ try { const B=aBoss(), h=B.hits.find(x=>x.sid===s.id), st=aStats(), q=aQuest();
  return `<div class="a-sys a-loot"><div class="a-hd"><span>◆ LOOT</span></div>
    ${h?`<div class="a-lr"><span>🗿 Damage to the Iron Warden</span><b class="num">${Math.round(gShowW(h.dmg)).toLocaleString()}${h.crit?` · ${h.crit} crit${h.crit>1?'s':''}`:''}</b></div>`:''}
    ${B.dead?`<div class="a-lr"><span>Boss</span><b>DEFEATED · ${MON3[+B.m.slice(5)-1]}</b></div>`:`<div class="a-lr"><span>Boss HP left</span><b class="num">${Math.round(gShowW(B.hp)).toLocaleString()}</b></div>`}
    <div class="a-lr"><span>Daily quest</span><b>${q.n}/${q.L.length}</b></div><div class="a-lr"><span>Rank</span><b style="color:${ARCOL[st.rank]}">${st.rank} · STR ${st.STR}</b></div></div>`; } catch(e){ return ''; } }


