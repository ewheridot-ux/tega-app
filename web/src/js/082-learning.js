/* ---- b290: Learning — its own page and its own look (a study notebook). Datum craft lessons, the drawing path, and your Learning goals in one place ---- */
let lrTab='datum';
const LR_LOOKS=[['zine','Zine'],['notebook','Notebook'],['chalk','Chalkboard'],['library','Library'],['gallery','Gallery']];
function lrLook(){ const i=LR_LOOKS.findIndex(([k])=>k===(S.learnLook||'zine')); S.learnLook=LR_LOOKS[(i+1)%LR_LOOKS.length][0]; commit({skipXp:true}); }
/* b292: Learning is a list of subjects you keep adding to. Datum craft and Drawing have their own built-in paths; every other subject
   (Guitar first) has lessons you add or let Tega suggest, a log of what you got out of each, and links to related pages. Archived, never deleted. */
const LR_SEED_GTR=[['Tune up and hold the pick','tuning a guitar and holding a pick beginner'],['First chords: D, A and E','justin guitar first chords D A E beginner'],['One-minute chord changes','one minute chord changes guitar exercise'],['Strumming: down-up in time','beginner strumming pattern down up guitar'],['G and C chords','beginner G and C chord guitar lesson'],['Your first 4-chord song','easy 4 chord songs guitar beginner lesson'],['Reading tabs','how to read guitar tabs beginner'],['Power chords','power chords beginner guitar lesson']].map(([t,q],i)=>({id:'g'+i,t,url:'https://www.youtube.com/results?search_query='+encodeURIComponent(q),src:'YouTube search',mins:15}));
function lrSubs(){ const L=(S.learn ||= {}); if (!L.subjects){ L.subjects=[{id:'datum',name:'Datum craft',icon:'◆',kind:'datum'},{id:'draw',name:'Drawing',icon:'✎',kind:'draw'},{id:'guitar',name:'Guitar',icon:'♪',kind:'custom',link:'guitar',lessons:LR_SEED_GTR,log:[]}]; }
  if (S.hustleOff && !L.hzAdded){ L.hzAdded=1; const H=S.hustle, goalUses=Object.values(S.quarters||{}).some(Q=>(Q.objectives||[]).some(o=>(o.krs||[]).some(k=>/^hustle/.test(k.src||''))));
    if (H && ((H.log||[]).length||(H.ships||[]).length||(H.income||[]).length||(H.name&&H.name!=='Side Hustle')||goalUses) && !L.subjects.some(x=>x.link==='hustle'))
    L.subjects.push({id:'proj-hz', name:H.name&&H.name!=='Side Hustle'?H.name:'Side project', icon:H.icon||'🚀', kind:'project', link:'hustle'}); }
  return L.subjects; }
const lrSub=id=>lrSubs().find(x=>x.id===id);
function lrProg(x){ if (x.kind==='project'){ const P=projStore(x), [qs]=qRange(THIS_Q), h=Math.round((P.log||[]).filter(l=>l.d>=qs).reduce((a,l)=>a+(+l.mins||0),0)/60); return [h, Math.max(10, Math.ceil((h+1)/10)*10)]; }
  if (x.kind==='datum'){ const D=ensureDatum(); D.learnDone ||= {}; const n=LEARN_RES.filter(r=>D.learnDone[r.url]).length; return [n,LEARN_RES.length]; }
  if (x.kind==='draw'){ const L=S.drawLearn||{}; return [DRAW_PATH.filter(z=>L[z.k]).length, DRAW_PATH.length]; }
  const ls=x.lessons||[]; return [ls.filter(l=>l.done).length, ls.length]; }
/* b324: Learning, levelled up — every subject is a skill tree you climb. Steps come from what each subject already has (lessons, Datum
   resources, Drawing stages, project hours), every 5th step a Proof of skill boss. Ranks, quick quizzes, flashcards that come back on a
   schedule, teach-it-back, Daily 10 and a Continue button all build on the same records — nothing is counted twice, all of it pays XP,
   moves the Learning track and goals, ticks habits and hits the Fog. */
const LX={quizQ:5, card:2, cardDay:30, teach:15, proof:60, rank:30, d10:5};
const LR_RANKS=[['Novice','🌱',0],['Apprentice','📗',5],['Adept','🧭',15],['Expert','⚔️',30],['Master','👑',50]];
const LR_BOX=[1,3,7,14,30,60,120], LR_PROOF_EVERY=5;
function lrSteps(x){ try {
  if (x.kind==='custom') return (x.lessons||[]).map(l=>({id:l.id, t:l.t, done:l.done||null, url:l.url, mins:+l.mins||0}));
  if (x.kind==='datum'){ const D=ensureDatum(), L=D.learnDone||{}; return LEARN_RES.map(r=>({id:'r'+hashS(r.url), t:r.title, done:L[r.url]?String(L[r.url]).slice(0,10):null, url:r.url, res:r})); }
  if (x.kind==='draw'){ const L=S.drawLearn||{}; return DRAW_PATH.map(z=>({id:'d_'+z.k, t:z.n, done:L[z.k]?String(L[z.k]).slice(0,10):null, k:z.k, ic:z.ic})); }
  if (x.kind==='project'){ const P=projStore(x), log=(P.log||[]).filter(l=>(+l.mins||0)>0).slice().sort((a,b)=>a.d.localeCompare(b.d)), out=[]; let m=0, n=1;
    for (const l of log){ m+=+l.mins||0; while (m>=n*300){ out.push({id:'h'+n, t:`${n*5} hours in`, done:l.d, hrs:n*5}); n++; } }
    for (let k=0;k<3;k++,n++) out.push({id:'h'+n, t:`${n*5} hours in`, done:null, hrs:n*5}); return out; }
} catch(e){} return []; }
function hashS(t){ let h=7; for (const c of String(t)) h=(h*31+c.charCodeAt(0))|0; return (h>>>0).toString(36); }
const lrStep=(x,id)=>lrSteps(x).find(z=>z.id===id);
function lrSP(x){ const st=lrSteps(x), qz=Object.values(x.qz||{});
  return st.filter(z=>z.done).length + 3*Object.values(x.proofs||{}).filter(p=>p.done).length + new Set((x.teach||[]).map(t=>t.step)).size + Math.floor(qz.reduce((a,q)=>a+(+q.r||0),0)/3); }
function lrRank(x){ const sp=lrSP(x); let i=0; LR_RANKS.forEach((r,j)=>{ if (sp>=r[2]) i=j; }); const nx=LR_RANKS[i+1];
  return {i, sp, name:LR_RANKS[i][0], ic:LR_RANKS[i][1], next:nx, need:nx?nx[2]-sp:0, pct:nx?(sp-LR_RANKS[i][2])/(nx[2]-LR_RANKS[i][2]):1}; }
// a rank-up is a win (once). The first look at a subject just records where it already is.
function lrRankCheck(quiet){ let ch=false; for (const x of lrSubs()){ const r=lrRank(x); if (x.rankSeen==null){ x.rankSeen=r.i; ch=true; continue; }
    if (r.i>x.rankSeen){ x.rankSeen=r.i; ch=true; S.wins.push({id:uid(), d:TODAY, text:`${r.ic} ${x.name}: ${r.name} rank`}); if (!quiet) setTimeout(()=>{ try { confetti(); } catch(e){} toast(`${r.ic} ${x.name} — ${r.name}! +${LX.rank} XP`); },350); } }
  return ch; }
// every day you did any learning at all — the Daily 10
function lrActDays(){ return rpgC('lrAct',()=>{ const A=new Set(), add=d=>{ if (d) A.add(String(d).slice(0,10)); }, L=S.learn||{};
  for (const [d,r] of Object.entries(L.rev||{})) if ((+r.n||0)>=5) add(d);
  for (const x of (L.subjects||[])){ for (const z of lrSteps(x)) add(z.done); for (const q of Object.values(x.qz||{})) add(q.d); for (const t of x.teach||[]) add(t.d);
    for (const p of Object.values(x.proofs||{})) add(p.done); for (const g of x.log||[]) if (g.out||x.kind==='project') add(g.d); }
  for (const l of (ensureDatum().learning||[])) if (l.output) add(l.d); return A; }); }
function lrStreak(){ const A=lrActDays(); let k=A.has(TODAY)?TODAY:addDays(TODAY,-1), n=0; while (A.has(k)){ n++; k=addDays(k,-1); } return n; }
function lrXtraXP(){ return rpgC('lrXP',()=>{ let x=0; const L=S.learn||{}, GS=GAME_START;
  for (const [d,r] of Object.entries(L.rev||{})) if (d>=GS) x+=Math.min(LX.cardDay,+r.ok||0)*LX.card;
  for (const sb of (L.subjects||[])){ for (const q of Object.values(sb.qz||{})) if ((q.d||'')>=GS) x+=(+q.r||0)*LX.quizQ;
    const tk=new Set(); for (const t of sb.teach||[]) if (t.d>=GS && !tk.has(t.step)){ tk.add(t.step); x+=LX.teach; }
    for (const p of Object.values(sb.proofs||{})) if ((p.done||'')>=GS) x+=LX.proof;
    x+=lrRank(sb).i*LX.rank; }
  for (const d of lrActDays()) if (d>=GS && d<=TODAY) x+=LX.d10; return x; }); }
// ---- flashcards: every quiz leaves cards; they come back after 1, 3, 7, 14, 30… days
const lrCards=()=>((S.learn ||= {}).cards ||= []);
const lrDue=()=>lrCards().filter(c=>!c.gone && (c.due||TODAY)<=TODAY);
function lrCardAdd(sid,step,q,a,soon){ const C=lrCards(); if (C.some(c=>c.q===q&&c.sid===sid)) return; C.push({id:uid(), sid, step, q:String(q).slice(0,200), a:String(a).slice(0,300), box:0, due:addDays(TODAY,soon?1:3), made:TODAY}); }
let lrRv=null;
function lrReview(){ const due=lrDue(); if (!due.length) return toast('No cards due — they come back on their own'); lrRv={ids:due.slice(0,40).map(c=>c.id), i:0, show:false, ok:0}; lrRvDraw(); }
function lrRvDraw(){ const R=lrRv, c=R&&lrCards().find(z=>z.id===R.ids[R.i]);
  if (!c){ const n=R?R.ids.length:0; gSheet(`<div class="lt-sh"><span class="tag">Flashcards</span><h2 class="g-sh-t">Done · ${R?R.ok:0}/${n}</h2><div class="sub">They’ll come back when you’re about to forget them. +${Math.min(LX.cardDay,R?R.ok:0)*LX.card} XP</div><button class="btn" style="width:100%;justify-content:center;margin-top:14px" onclick="gSheetClose();render()">Close</button></div>`); lrRv=null; return; }
  const x=lrSub(c.sid);
  gSheet(`<div class="lt-sh"><span class="tag">${esc(x?x.name:'Card')} · ${R.i+1}/${R.ids.length}</span><div class="lt-card-q">${esc(c.q)}</div>
    ${R.show?`<div class="lt-card-a">${esc(c.a)}</div><div class="row" style="gap:8px;margin-top:14px;flex-wrap:nowrap"><button class="btn ghost" style="flex:1;justify-content:center" onclick="lrRvGrade(0)">✗ Missed it</button><button class="btn" style="flex:1;justify-content:center" onclick="lrRvGrade(1)">✓ Got it</button></div>`
    :`<button class="btn" style="width:100%;justify-content:center;margin-top:16px" onclick="lrRv.show=true;lrRvDraw()">Show answer</button>`}</div>`); }
function lrRvGrade(ok){ const R=lrRv, c=lrCards().find(z=>z.id===R.ids[R.i]); if (!c) return;
  c.box=ok?Math.min(LR_BOX.length-1,(c.box||0)+1):0; c.due=addDays(TODAY,ok?LR_BOX[c.box]:1); c.last=TODAY;
  const V=((S.learn ||= {}).rev ||= {}), d=(V[TODAY] ||= {n:0, ok:0}); d.n++; if (ok){ d.ok++; R.ok++; }
  R.i++; R.show=false; commit(); lrRvDraw(); }
function lrCardNew(ev,sid){ ev.preventDefault(); const f=ev.target; if (!f.q.value.trim()||!f.a.value.trim()) return false; lrCardAdd(sid,'',f.q.value.trim(),f.a.value.trim(),true); commit({skipXp:true}); f.reset(); toast('Card made — first review tomorrow'); return false; }
// ---- the AI helper (same one that builds lesson plans)
async function lrAI(ask){ if (typeof sampleLib==='undefined'||!sampleLib||!sampleLib.json) throw new Error('Tega’s AI isn’t reachable here'); const r=await sampleLib.json(ask), o=r&&typeof r==='object'?r:{};
  for (const k of ['value','data','result']) if (o[k]&&typeof o[k]==='object'&&!o.qs&&!o.t&&!o.score) return o[k]; return o; }
function lrTake(x,z){ if (x.kind==='custom') return (x.log||[]).filter(g=>g.t===z.t).pop()||null; if (x.kind==='datum') return (ensureDatum().learning||[]).filter(l=>l.resource===z.t).map(l=>({id:l.id, out:l.output, dat:1})).pop()||null; return null; }
function lrTakeSet(sid,stepId,v){ const x=lrSub(sid), z=lrStep(x,stepId); v=v.trim(); if (!x||!z) return; const g=lrTake(x,z);
  if (x.kind==='datum'){ const L=(ensureDatum().learning||[]).filter(l=>l.resource===z.t).pop(); if (L) L.output=v; else (ensureDatum().learning ||= []).push({id:uid(), d:z.done||TODAY, skill:'', resource:z.t, output:v}); }
  else if (g) g.out=v; else (x.log ||= []).push({id:uid(), d:z.done||TODAY, t:z.t, out:v});
  commit(); toast(v?'Saved to your notebook':'Cleared'); }
// ---- quick check: 3 questions after a step; wrong answers come back tomorrow as cards, right ones in 3 days
let lrQz=null;
async function lrQuiz(sid,stepId){ const x=lrSub(sid), z=lrStep(x,stepId); if (!z) return; const tk=lrTake(x,z);
  gSheet(`<div class="lt-sh"><span class="tag">${esc(x.name)} · quick check</span><h2 class="g-sh-t">${esc(z.t)}</h2><div class="lt-load">Building 3 questions…</div></div>`);
  try { const o=await lrAI(`Write 3 short multiple-choice questions that check someone really understood this lesson. Subject: "${x.name}". Lesson: "${z.t}".${tk&&tk.out?` What they said they got out of it: "${tk.out}".`:''} Practical, not trivia. Each question under 120 characters, exactly 4 options under 60 characters each, one right answer. Return JSON only: {"qs":[{"q":"question","o":["a","b","c","d"],"a":0,"why":"one short sentence on why"}]}`);
    const qs=(o.qs||[]).filter(q=>q&&q.q&&Array.isArray(q.o)&&q.o.length>=2&&q.o[+q.a]!=null).slice(0,3); if (!qs.length) throw new Error('no questions came back');
    lrQz={sid, step:stepId, qs, i:0, r:0, pick:null}; lrQzDraw(); } catch(e){ gSheet(`<div class="lt-sh"><span class="tag">Quick check</span><div class="empty">${esc(String(e&&e.message||e).slice(0,80))}. Try again in a bit.</div></div>`); } }
function lrQzDraw(){ const Q=lrQz, x=lrSub(Q.sid), q=Q.qs[Q.i];
  if (!q){ const st=(x.qz ||= {}), prev=st[Q.step]; if (!prev||Q.r>(+prev.r||0)) st[Q.step]={d:prev?prev.d:TODAY, r:Q.r, n:Q.qs.length};
    for (const z of Q.qs) lrCardAdd(Q.sid,Q.step,z.q,z.o[+z.a]+(z.why?` — ${z.why}`:''),!z.ok);
    const gain=prev?Math.max(0,Q.r-(+prev.r||0))*LX.quizQ:Q.r*LX.quizQ; commit(); lrRankCheck();
    gSheet(`<div class="lt-sh"><span class="tag">${esc(x.name)} · quick check</span><div class="lt-score">${'★'.repeat(Q.r)}${'☆'.repeat(Q.qs.length-Q.r)}</div><h2 class="g-sh-t" style="text-align:center">${Q.r}/${Q.qs.length} right${gain?` · +${gain} XP`:''}</h2><div class="sub" style="text-align:center">${Q.qs.length} cards added — ${Q.qs.filter(z=>!z.ok).length?'the ones you missed come back tomorrow':'they come back in 3 days'}.</div><button class="btn" style="width:100%;justify-content:center;margin-top:14px" onclick="lrNode('${Q.sid}','${Q.step}')">Back</button></div>`); lrQz=null; return; }
  gSheet(`<div class="lt-sh"><span class="tag">${esc(x.name)} · question ${Q.i+1}/${Q.qs.length}</span><div class="lt-card-q">${esc(q.q)}</div>
    <div class="lt-opts">${q.o.map((t,j)=>`<button class="${Q.pick==null?'':j===+q.a?'right':j===Q.pick?'wrong':'dim'}" ${Q.pick==null?`onclick="lrQzPick(${j})"`:'disabled'}>${esc(t)}</button>`).join('')}</div>
    ${Q.pick==null?'':`<div class="lt-why">${Q.pick===+q.a?'✓ Right. ':'✗ '}${esc(q.why||'')}</div><button class="btn" style="width:100%;justify-content:center;margin-top:12px" onclick="lrQz.i++;lrQz.pick=null;lrQzDraw()">${Q.i+1<Q.qs.length?'Next':'Finish'}</button>`}</div>`); }
function lrQzPick(j){ const Q=lrQz, q=Q.qs[Q.i]; Q.pick=j; q.ok=j===+q.a; if (q.ok) Q.r++; lrQzDraw(); }
// ---- teach it back: explain it in your own words, Tega says what you nailed and what you missed
async function lrTeach(ev,sid,stepId){ ev.preventDefault(); const x=lrSub(sid), z=lrStep(x,stepId), text=ev.target.t.value.trim(); if (!text) return false; const T=(x.teach ||= []);
  const e={id:uid(), d:TODAY, step:stepId, text:text.slice(0,1500), fb:null}; T.push(e); commit(); lrRankCheck(); lrNode(sid,stepId);
  try { const o=await lrAI(`The user is learning "${x.name}". They explained "${z.t}" in their own words: "${e.text}". Be a warm, honest coach. Return JSON only: {"score":1,"good":"what they got right, one short sentence","missed":"the most important thing missing or off, one short sentence, empty if nothing"} where score is 1-5.`);
    e.fb={score:Math.max(1,Math.min(5,+o.score||3)), good:String(o.good||'').slice(0,240), missed:String(o.missed||'').slice(0,240)}; commit({skipXp:true}); } catch(err){ e.fb={err:1}; }
  if (document.getElementById('g-sheet')) lrNode(sid,stepId); return false; }
// ---- proof of skill: a small real-world challenge every 5 steps — the boss of each stretch
async function lrProofGet(sid,pn){ const x=lrSub(sid), st=lrSteps(x), P=(x.proofs ||= {}), last=st.slice(Math.max(0,pn*LR_PROOF_EVERY-LR_PROOF_EVERY),pn*LR_PROOF_EVERY).map(z=>z.t);
  const fall={language:['Two-minute voice note','Record yourself saying 6 things you can now say, out loud, without notes.'], book:['Explain it to someone','Tell a friend the main idea of what you’ve read so far in 5 sentences.'], project:['Ship a small piece','Finish one small thing from this stretch and show it to someone.']}[x.type||(x.kind==='project'?'project':'')]||['Make something with it','Make one small thing using what you learned in the last 5 steps and show it to someone.'];
  P[pn]={t:fall[0], how:fall[1], at:TODAY}; commit({skipXp:true}); lrProof(sid,pn,true);
  try { const o=await lrAI(`The user is learning "${x.name}"${x.type?` (${x.type})`:''}. They just finished: ${JSON.stringify(last)}. Give one small real-world challenge (15-45 minutes) that proves they can actually do it — something they make, perform, or explain to someone. Return JSON only: {"t":"short title, max 6 words","how":"what to do and what counts as done, 2 short sentences"}`);
    if (o&&o.t){ P[pn]={...P[pn], t:String(o.t).slice(0,60), how:String(o.how||'').slice(0,300)}; commit({skipXp:true}); } } catch(e){}
  if (document.getElementById('g-sheet')) lrProof(sid,pn); }
function lrProofDone(sid,pn){ const x=lrSub(sid), p=(x.proofs||{})[pn]; if (!p) return; if (p.done){ p.done=null; commit(); return lrProof(sid,pn); }
  p.done=TODAY; p.note=(document.getElementById('lt-pnote')?.value||'').trim().slice(0,200); S.wins.push({id:uid(), d:TODAY, text:`⚔️ Proof of skill · ${x.name}: ${p.t}`}); commit(); lrRankCheck();
  gSheetClose(); setTimeout(()=>{ try { confetti(); } catch(e){} toast(`⚔️ Boss down · +${LX.proof} XP`); },200); }
function lrProof(sid,pn,busy){ const x=lrSub(sid), done=lrSteps(x).filter(z=>z.done).length, open=done>=pn*LR_PROOF_EVERY, p=(x.proofs||{})[pn];
  gSheet(`<div class="lt-sh"><span class="tag">${esc(x.name)} · proof of skill ${pn}</span><div class="lt-boss ${p&&p.done?'won':open?'':'lk'}">${p&&p.done?'🏆':open?'⚔️':'🔒'}</div>
    ${!open?`<h2 class="g-sh-t" style="text-align:center">Locked</h2><div class="sub" style="text-align:center">Clear ${pn*LR_PROOF_EVERY-done} more step${pn*LR_PROOF_EVERY-done===1?'':'s'} to open this challenge.</div>`
    :!p?`<h2 class="g-sh-t" style="text-align:center">Prove it</h2><div class="sub" style="text-align:center">A small real-world challenge that shows you can actually do what you just learned. +${LX.proof} XP and 3 skill points.</div><button class="btn" style="width:100%;justify-content:center;margin-top:14px" onclick="lrProofGet('${sid}',${pn})">⚔️ Get my challenge</button>`
    :`<h2 class="g-sh-t" style="text-align:center">${esc(p.t)}</h2><div style="font-size:15px;text-align:center;margin-top:6px">${esc(p.how||'')}</div>${busy?'<div class="lt-load">Tega is tailoring it to you…</div>':''}
      ${p.done?`<div class="sub" style="text-align:center;margin-top:10px">Cleared ${nice(p.done)}${p.note?` · “${esc(p.note)}”`:''}</div><button class="btn ghost sm" style="width:100%;justify-content:center;margin-top:12px" onclick="lrProofDone('${sid}',${pn})">Undo</button>`
      :`<input class="inp" id="lt-pnote" style="width:100%;margin-top:14px" placeholder="How did it go? (optional)"><button class="btn" style="width:100%;justify-content:center;margin-top:10px" onclick="lrProofDone('${sid}',${pn})">✓ Done it · +${LX.proof} XP</button><button class="linkbtn" style="display:block;margin:10px auto 0" onclick="lrProofGet('${sid}',${pn})">Different challenge</button>`}`}</div>`); }
// ---- one step: open it, clear it, write what stuck, quiz yourself, teach it back
function lrStepDone(sid,stepId){ const x=lrSub(sid), z=lrStep(x,stepId); if (!z) return;
  if (x.kind==='custom') return lrDone(sid,stepId);
  if (x.kind==='datum'){ learnDone(z.url,z.t,z.res.bucket); } else if (x.kind==='draw'){ drawDone(z.k); }
  lrRankCheck(); if (lrStep(x,stepId)?.done) setTimeout(()=>lrNode(sid,stepId,1),120); else gSheetClose(); }
function lrNode(sid,stepId,fresh){ const x=lrSub(sid); if (!x) return; if (/^P\d+$/.test(stepId)) return lrProof(sid,+stepId.slice(1));
  const st=lrSteps(x), i=st.findIndex(z=>z.id===stepId), z=st[i]; if (!z) return; const next=st.findIndex(q=>!q.done), tk=lrTake(x,z), qz=(x.qz||{})[stepId], T=(x.teach||[]).filter(t=>t.step===stepId), te=T[T.length-1];
  const status=z.done?`Cleared ${nice(z.done)}`:i===next?'Up next':'Ahead — you can still do it now';
  const act=x.kind==='project'?`<button class="btn" style="width:100%;justify-content:center" onclick="gSheetClose();document.querySelector('.hz-st')?.scrollIntoView({behavior:'smooth',block:'center'})">Log a session</button>`
    :`<div class="row" style="gap:8px;flex-wrap:nowrap">${z.url?`<a class="btn ghost" style="flex:1;justify-content:center" href="${esc(z.url)}" target="_blank" rel="noopener">▶ Open</a>`:x.kind==='draw'?`<button class="btn ghost" style="flex:1;justify-content:center" onclick="gSheetClose();document.querySelector('.dp-cur,.dp')?.scrollIntoView({behavior:'smooth',block:'start'})">✎ Lesson</button>`:''}<button class="btn ${z.done?'ghost':''}" style="flex:1;justify-content:center" onclick="lrStepDone('${sid}','${stepId}')">${z.done?'Undo':`✓ Clear · +${LXP.lesson}`}</button></div>`;
  const extra=!z.done||x.kind==='project'?'':`
    ${x.kind==='draw'?'':`<div class="tag" style="margin:16px 0 6px">What stuck · one line</div><input class="inp" style="width:100%" value="${esc(tk&&tk.out||'')}" placeholder="What can you do now that you couldn’t before?" onchange="lrTakeSet('${sid}','${stepId}',this.value)">`}
    <div class="lt-acts"><button onclick="lrQuiz('${sid}','${stepId}')"><i>❓</i><b>${qz?`Quiz ${qz.r}/${qz.n}`:'Quick check'}</b><small>${qz?'retake for a better score':`3 questions · up to +${3*LX.quizQ}`}</small></button>
      <button onclick="document.getElementById('lt-teach').hidden=false;document.querySelector('#lt-teach textarea').focus()"><i>🎓</i><b>${te?'Taught it':'Teach it back'}</b><small>${te?'try again any time':`explain it · +${LX.teach}`}</small></button></div>
    ${te?`<div class="lt-fb"><div class="sub">You said: “${esc(te.text.slice(0,160))}${te.text.length>160?'…':''}”</div>${te.fb&&!te.fb.err?`<div class="lt-stars">${'★'.repeat(te.fb.score)}${'☆'.repeat(5-te.fb.score)}</div><div>✓ ${esc(te.fb.good)}</div>${te.fb.missed?`<div>→ ${esc(te.fb.missed)}</div>`:''}`:te.fb?'<div class="sub">Saved. Tega couldn’t review it right now.</div>':'<div class="lt-load">Tega is reading it…</div>'}</div>`:''}
    <form id="lt-teach" hidden onsubmit="return lrTeach(event,'${sid}','${stepId}')"><textarea class="inp" name="t" rows="4" style="width:100%;margin-top:10px" placeholder="Explain ${esc(z.t)} like you’re teaching a friend"></textarea><button class="btn" style="width:100%;justify-content:center;margin-top:8px">Check my explanation</button></form>`;
  gSheet(`<div class="lt-sh">${fresh?`<div class="lt-clear">STEP CLEARED · +${LXP.lesson} XP</div>`:''}<span class="tag">${esc(x.name)} · step ${i+1}${z.mins?` · ~${z.mins} min`:''}</span><h2 class="g-sh-t">${esc(z.t)}</h2><div class="sub" style="margin-bottom:12px">${status}</div>${act}${extra}</div>`); }
// ---- the tree
let lrTreeAll={};
/* b330: the path, like a course in a real app — chapters of five steps, each closed by a Proof of skill (the boss). Cleared chapters fold
   into one line, the chapter you're in is open with the next step highlighted, the one after is visible, later ones show as locked headers.
   Full titles, where each step comes from and how long it takes. Same data, XP and quizzes as before. */
function lrChapName(x,c,ci){ if (x.kind==='datum'){ const B={}; for (const z of c) if (z.res) B[z.res.bucket]=(B[z.res.bucket]||0)+1; const top=Object.entries(B).sort((p,q)=>q[1]-p[1])[0]; if (top) return LEARN_BUCKETS[top[0]]; }
  return `Chapter ${ci+1}`; }
function lrMeta(x,z){ if (z.res) return [z.res.source, z.res.length].filter(Boolean).join(' · '); if (z.mins) return `${z.mins} min`; if (x.kind==='draw') return 'rules, a drill, videos'; return ''; }
function lrTree(x){ const st=lrSteps(x); if (!st.length && x.kind!=='custom') return ''; const R=lrRank(x), next=st.findIndex(z=>!z.done), doneN=st.filter(z=>z.done).length, P=x.proofs||{}, E=LR_PROOF_EVERY;
  const C=[]; for (let i=0;i<st.length;i+=E) C.push(st.slice(i,i+E).map((z,k)=>({...z,n:i+k})));
  const bossOpen=ci=>C[ci].length===E && C[ci].every(z=>z.done), won=ci=>!!(P[ci+1]&&P[ci+1].done);
  let cur=C.findIndex((c,ci)=>c.some(z=>z.n===next) || (bossOpen(ci)&&!won(ci))); if (cur<0) cur=C.length-1;
  const row=z=>{ const isN=z.n===next, cls=z.done?'on':isN?'nx':'lk', hold=x.kind==='custom'?`data-hold="lesson:${x.id}|${z.id}"`:'', q3=(x.qz||{})[z.id]?.r===3, m=lrMeta(x,z);
    return `<button class="lt-n lp-s ${cls}" ${hold} onclick="lrNode('${x.id}','${z.id}')" aria-label="${esc(z.t)}, ${cls==='on'?'cleared':isN?'up next':'ahead'}"><i class="lp-d">${z.done?(q3?'★':'✓'):isN?'▶':z.n+1}</i><span class="lp-t"><b>${esc(z.t)}</b>${m?`<small>${esc(m)}</small>`:''}</span>${isN?'<em class="lp-go">Start</em>':''}</button>`; };
  const boss=ci=>{ const k=ci+1, p=P[k], w=won(ci), o=bossOpen(ci), cls=w?'won':o?'boss':'lk';
    return `<button class="lt-n big lp-b ${cls}" onclick="lrNode('${x.id}','P${k}')" aria-label="Proof of skill ${k}, ${w?'cleared':o?'open':'locked'}"><i class="lp-d">${tIco(w?'crown':o?'shield':'lock')}</i><span class="lp-t"><b>${w&&p.t?esc(p.t):'Proof of skill'}</b><small>${w?`cleared ${nice(p.done)}`:o?`boss ready · +${LX.proof} XP`:`unlocks after step ${k*E}`}</small></span>${o&&!w?'<em class="lp-go">Fight</em>':''}</button>`; };
  const ch=(c,ci)=>{ const dn=c.filter(z=>z.done).length, full=c.length===E, nm=lrChapName(x,c,ci);
    if (full && won(ci) && ci<cur && !lrTreeAll[x.id]) return `<button class="lp-ch lp-fold" onclick="lrTreeAll['${x.id}']=1;render()"><i>✓</i><span><b>${esc(nm)}</b><small>Chapter ${ci+1} · cleared · ${E} steps + proof</small></span><em>›</em></button>`;
    if (ci>cur+1) return `<div class="lp-ch lp-lk"><i>${tIco('lock')}</i><span><b>${esc(nm)}</b><small>Chapter ${ci+1} · ${c.length} steps${full?' + proof':''}</small></span></div>`;
    return `<div class="lp-ch ${ci===cur?'cur':''}"><div class="lp-hd"><span><small>Chapter ${ci+1}</small><b>${esc(nm)}</b></span><span class="lp-pr"><u style="--p:${Math.round(dn/c.length*100)}%"></u><small>${dn}/${c.length}</small></span></div>
      <div class="lp-list">${c.map(row).join('')}${full?boss(ci):''}</div></div>`; };
  const due=lrCards().filter(c=>c.sid===x.id&&!c.gone&&c.due<=TODAY).length;
  return `<div class="card sec lt lp" id="lr-upnext">
    <div class="lt-hud"><div class="lt-crest r${R.i}">${R.ic}</div><div class="lt-hud-t"><span class="lt-rk">${R.name.toUpperCase()}</span><b>${esc(x.name)}</b>
      <div class="lt-bar"><u style="width:${Math.round(R.pct*100)}%"></u></div><small>${R.sp} SP${R.next?` · ${R.need} to ${R.next[0]}`:' · max rank'} · ${doneN}/${st.length} steps</small></div>
      ${due?`<button class="lt-due" onclick="lrReview()"><b>${due}</b><small>cards</small></button>`:''}</div>
    <div class="lt-tree lp-path">${C.map(ch).join('')}</div>
    ${!st.length?'<div class="lt-empty">No steps yet — let Tega line up your path.</div>':next<0&&x.kind!=='project'?'<div class="lt-empty">Path cleared. Line up the next stretch.</div>':''}
    ${x.kind==='custom'?`<button class="btn sm" style="width:100%;justify-content:center;margin-top:12px" onclick="lrSuggest('${x.id}')">${lrBusy?'Thinking…':'✦ Extend the path'}</button>
    ${infold('lra_'+x.id,'Add a step','a video, article, or a song to learn',`<form onsubmit="return lrAddLesson(event,'${x.id}')" class="stack" style="gap:6px"><input class="inp" name="t" placeholder="What to learn (e.g. F barre chord)" required><input class="inp" name="u" placeholder="Link (optional — leave blank to search YouTube)"><div class="row" style="gap:6px;flex-wrap:nowrap"><input class="inp num" name="m" type="number" min="0" placeholder="min" style="width:80px"><button class="btn sm" style="flex:1;justify-content:center">Add</button></div></form>`)}`:''}
    <div class="lt-key">★ perfect quiz · a Proof of skill closes every chapter${x.kind==='custom'?' · hold a step to delete':''}</div></div>`; }
/* b330: the coach — Learning tells you what to do today instead of waiting to be asked: cards that are due first (fast, and what keeps
   things in your head), a boss that's ready, the next step where you left off, and a subject you've let slide for a week. Each says what
   it's worth. The week row shows the days you learned (Daily 10). */
function lrCoach(){ try { const live=lrSubs().filter(x=>!x.archived&&x.kind!=='project'), due=lrDue().length, on=lrActDays().has(TODAY), st=lrStreak(), E=LR_PROOF_EVERY, acts=[];
  if (due) acts.push({ic:'🃏', t:`Review ${due} card${due===1?'':'s'}`, s:`~${Math.max(1,Math.round(due*.3))} min`, go:'lrReview()'});
  for (const x of live){ const dn=lrSteps(x).filter(z=>z.done).length, k=Math.floor(dn/E); if (k>=1 && !((x.proofs||{})[k]||{}).done){ acts.push({ic:'⚔️', t:`Proof of skill · ${x.name}`, s:`chapter ${k} boss · +${LX.proof} XP`, go:`lrTab='${x.id}';go('learn');setTimeout(()=>lrNode('${x.id}','P${k}'),160)`}); break; } }
  const c=lrContinue(); if (c) acts.push({ic:'▶', t:c.s.t, s:`${c.x.name}${lrMeta(c.x,c.s)?` · ${lrMeta(c.x,c.s)}`:''}`, go:'lrContinueGo()'});
  const sl=live.map(x=>({x, d:lrLastAct(x), s:lrSteps(x).find(z=>!z.done)})).filter(o=>o.s && (!c||o.x.id!==c.x.id) && (!o.d || daysBetween(o.d,TODAY)>=7)).sort((p,q)=>(p.d||'').localeCompare(q.d||''))[0];
  if (sl) acts.push({ic:sl.x.icon||'✦', t:`${sl.x.name} · ${sl.s.t}`, s:sl.d?`untouched for ${daysBetween(sl.d,TODAY)} days — keep it alive`:'not started yet — one step gets it going', go:`lrGoNext('${sl.x.id}');setTimeout(()=>lrNode('${sl.x.id}','${sl.s.id}'),140)`});
  const wk=weekDays(THIS_WEEK), A=lrActDays(), n=wk.filter(k=>A.has(k)).length, goal=(S.learn||{}).wkGoal||5;
  const head=on?'Daily 10 done':acts.length?'Today in Learning':'All caught up';
  return `<div class="lc"><div class="lc-h"><b>${on?'✓ ':''}${head}</b><span>${st?`🔥 ${st} day${st===1?'':'s'}`:'no streak yet'}</span></div>
    <div class="lc-wk">${wk.map(k=>`<i class="${A.has(k)?'on':k===TODAY?'td':k<TODAY?'miss':''}" title="${k}">${'MTWTFSS'[weekDays(THIS_WEEK).indexOf(k)]}</i>`).join('')}<small>${n}/${goal} days this week${n>=goal?' · goal hit':''}</small></div>
    ${acts.slice(0,3).map((a,i)=>`<button class="lc-a ${i===0&&!on?'pri':''}" onclick="${a.go.replace(/"/g,'&quot;')}"><i>${esc(a.ic)}</i><span><b>${esc(a.t)}</b><small>${esc(a.s)}</small></span><em>${i===0&&!on?'Start':'›'}</em></button>`).join('')}</div>`; } catch(e){ return lrTopStrip(); } }
// ---- Continue: the next step of whatever you were last on
function lrLastAct(x){ let d=''; for (const z of lrSteps(x)) if (z.done&&z.done>d) d=z.done; for (const g of x.log||[]) if (g.d>d) d=g.d; for (const q of Object.values(x.qz||{})) if ((q.d||'')>d) d=q.d; return d; }
function lrContinue(){ const L=lrSubs().filter(x=>!x.archived&&x.kind!=='project').map(x=>({x, s:lrSteps(x).find(z=>!z.done), d:lrLastAct(x)})).filter(o=>o.s); L.sort((a,b)=>b.d.localeCompare(a.d)); return L[0]||null; }
function lrContinueGo(){ const c=lrContinue(); if (!c) return go('learn'); lrGoNext(c.x.id); setTimeout(()=>lrNode(c.x.id,c.s.id),140); }
// ---- weekly recap (Sunday for this week, Monday for last week)
function lrRecap(){ const dow=parseD(TODAY).getDay(); if (dow!==0&&dow!==1) return ''; const a=dow===0?weekMonday(THIS_WEEK):addDays(weekMonday(THIS_WEEK),-7), b=addDays(a,6), inr=d=>d&&d>=a&&d<=b, L=S.learn||{};
  let steps=0, mins=0, q=0, tk=0, te=0, pf=0; const per={};
  for (const x of lrSubs()){ for (const z of lrSteps(x)) if (inr(z.done)){ steps++; mins+=z.mins||0; per[x.id]=(per[x.id]||0)+1; } for (const v of Object.values(x.qz||{})) if (inr(v.d)) q+=+v.r||0;
    tk+=(x.log||[]).filter(g=>inr(g.d)&&g.out).length; te+=(x.teach||[]).filter(t=>inr(t.d)).length; pf+=Object.values(x.proofs||{}).filter(p=>inr(p.done)).length; }
  const cards=Object.entries(L.rev||{}).filter(([d])=>inr(d)).reduce((s,[,r])=>s+(+r.n||0),0), days=[...lrActDays()].filter(inr).length, c=lrContinue();
  const ranks=(S.wins||[]).filter(w=>inr(w.d)&&/ rank$/.test(w.text||'')).map(w=>w.text);
  const cell=(v,l)=>`<div><b class="num">${v}</b><small>${l}</small></div>`;
  return `<div class="card sec lt-rc"><div class="hdr"><h2>${dow===0?'This week':'Last week'} in learning</h2><span class="sub">${nice(a)} – ${nice(b)}</span></div>
    <div class="lt-rc-g">${cell(days+'/7','Daily 10')}${cell(steps,'steps')}${cell(mins?fmtMins(mins):'—','est. time')}${cell(cards,'cards')}${cell(q,'quiz right')}${cell(tk+te,'notes')}</div>
    ${pf||ranks.length?`<div class="lt-rc-w">${pf?`⚔️ ${pf} proof${pf===1?'':'s'} of skill`:''}${pf&&ranks.length?' · ':''}${ranks.map(esc).join(' · ')}</div>`:''}
    ${c?`<button class="nextup" style="margin-top:10px" onclick="lrContinueGo()"><span class="nu-ic">🎯</span><span class="nu-t"><b>Next week: ${esc(c.x.name)}</b><small>start with ${esc(c.s.t)}</small></span><span class="nu-go">›</span></button>`:''}</div>`; }
// ---- the top of Learning, and the one line on Home
function lrTopStrip(){ const due=lrDue().length, on=lrActDays().has(TODAY), st=lrStreak();
  return `<div class="lt-top"><div class="lt-chips"><span class="lt-d10 ${on?'on':''}">${on?'✓':'○'} Daily 10${st?` · 🔥 ${st}`:''}</span>${due?`<button class="lt-chip" onclick="lrReview()">🃏 ${due} card${due===1?'':'s'} due</button>`:''}</div></div>`; }
function learnToday(){ try { if (!lrSubs().some(x=>!x.archived)) return ''; const due=lrDue().length, on=lrActDays().has(TODAY), st=lrStreak(), c=lrContinue();
  return `<button class="qr sec lt-home ${on?'on':''}" onclick="${due?'lrReview()':c?'lrContinueGo()':"go('learn')"}"><i>${on?'✓':'📚'}</i><span>${on?'Daily 10 done':c?esc(c.s.t):'Learning'}</span>${due?`<em>${due} card${due===1?'':'s'}</em>`:st?`<em>🔥 ${st}</em>`:''}<u>›</u></button>`; } catch(e){ return ''; } }
/* b317: Grow — one place for anything you're getting better at. Pick a type when you add it; each gets its own plan,
   and all of it pays the same XP, moves the Learning track and your goals, and hits the Fog. */
const LR_TYPES={skill:['✦','Skill','What do you want to learn? (e.g. Photoshop)'], book:['📖','Book','Book title (e.g. Atomic Habits)'], language:['🗣️','Language','Which language? (e.g. Spanish)'], hobby:['🎨','Hobby','Which hobby? (e.g. guitar, painting)'], project:['🛠️','Project','What are you building? (e.g. Etsy shop)']};
let lrNewType='skill';
function lrAddSub(ev){ ev.preventDefault(); const f=ev.target, name=f.n.value.trim(); if (!name) return false; const id='s'+uid(), ty=lrNewType||'skill', ic=(f.ic.value.trim()||LR_TYPES[ty][0]).slice(0,2);
  const base={id, name:name.slice(0,40), icon:ic, type:ty};
  if (ty==='project'||ty==='hobby') lrSubs().push({...base, kind:'project', hobby:ty==='hobby'||undefined, log:[], ships:[], income:[]});
  else lrSubs().push({...base, kind:'custom', lessons:[], log:[], link:/guitar/i.test(name)?'guitar':undefined});
  lrTab=id; lrAdding=false; lrNewType='skill'; commit({skipXp:true}); if (['skill','book','language'].includes(ty)) setTimeout(()=>lrSuggest(id),50); return false; }
let lrAdding=false, lrEdit=false, lrBusy=false;
function lrArchive(id){ const x=lrSub(id); if (!x) return; x.archived=!x.archived; if (x.archived&&lrTab===id) lrTab=(lrSubs().find(z=>!z.archived)||{}).id||'news'; commit({skipXp:true}); toast(x.archived?`${x.name} archived — bring it back from Edit`:`${x.name} is back`); }
function lrRename(id,v){ const x=lrSub(id); if (x&&v.trim()){ x.name=v.trim().slice(0,40); commit({skipXp:true}); } }
function lrAddLesson(ev,id){ ev.preventDefault(); const f=ev.target, t=f.t.value.trim(); if (!t) return false; let u=f.u.value.trim(); if (u&&!/^https?:/i.test(u)) u='https://'+u;
  (lrSub(id).lessons ||= []).push({id:uid(), t:t.slice(0,90), url:u||'https://www.youtube.com/results?search_query='+encodeURIComponent(t+' '+lrSub(id).name), src:u?'':'YouTube search', mins:+f.m.value||0}); commit({skipXp:true}); return false; }
function lrDone(id,lid){ const x=lrSub(id), l=(x.lessons||[]).find(z=>z.id===lid); if (!l) return; l.done=l.done?null:TODAY;
  if (x.type==='book' && l.done && (x.lessons||[]).every(z=>z.done) && !x.finished){ x.finished=TODAY; S.wins.push({id:uid(), d:TODAY, text:`📖 Finished ${x.name}`}); setTimeout(()=>{ confetti(); toast(`📖 Finished ${x.name} · +${LXP.book} XP`); },300); } if (l.done) (x.log ||= []).push({id:uid(), d:TODAY, t:l.t, out:''}); else x.log=(x.log||[]).filter(g=>!(g.t===l.t&&g.d===TODAY&&!g.out)); commit(); lrRankCheck(); if (l.done) setTimeout(()=>lrNode(id,lid,1),120); else if (document.getElementById('g-sheet')) lrNode(id,lid); }
function lrDelLesson(id,lid){ const x=lrSub(id); x.lessons=(x.lessons||[]).filter(z=>z.id!==lid); commit({skipXp:true}); }
function lrLogOut(id,gid,v){ const g=(lrSub(id).log||[]).find(z=>z.id===gid); if (g){ g.out=v.trim(); commit(); } }
function lrLogAdd(ev,id){ ev.preventDefault(); const f=ev.target; if (!f.t.value.trim()) return false; (lrSub(id).log ||= []).push({id:uid(), d:TODAY, t:f.t.value.trim().slice(0,90), out:f.o.value.trim()}); commit(); return false; }
async function lrSuggest(id){ const x=lrSub(id); if (lrBusy) return; if (typeof sampleLib==='undefined'||!sampleLib||!sampleLib.json) return toast('Tega can’t suggest right now — add lessons by hand');
  lrBusy=true; render(); try { const have=(x.lessons||[]).map(l=>l.t), done=(x.log||[]).map(g=>g.t);
    const ask = x.type==='book'
      ? `The user is reading the book "${x.name}". Done so far: ${JSON.stringify(done.slice(-15))}. Already on the list: ${JSON.stringify(have)}. Split the rest of the book into reading sessions of about 30 minutes each (by chapter or part, in order, up to 10 at a time). For each give a search query for a short summary or discussion of that part. Return JSON only: {"lessons":[{"t":"Ch 1–2 · short topic","q":"search query","mins":30}]}`
      : x.type==='language'
      ? `The user is learning ${x.name} from where they are. Done so far: ${JSON.stringify(done.slice(-15))}. Already on the list: ${JSON.stringify(have)}. Suggest the next 7 daily practice sessions of 10-15 minutes (one per day: words, phrases, listening, speaking), in order. For each give a YouTube search query for a good free lesson. Return JSON only: {"lessons":[{"t":"Day N · short topic","q":"youtube search query","mins":12}]}`
      : `The user is learning "${x.name}". Done so far: ${JSON.stringify(done.slice(-15))}. Already on the list: ${JSON.stringify(have)}. Suggest the next 6 lessons in a sensible order, each a concrete 10-30 minute step a beginner-to-intermediate can do. For each give a YouTube search query that will surface a good free lesson. Return JSON only: {"lessons":[{"t":"short title","q":"youtube search query","mins":15}]}`;
    const r=await sampleLib.json(ask);
    const o=r&&(r.lessons?r:r.value||r.data||r.result)||{}, L=(o.lessons||[]).filter(l=>l&&l.t&&!have.includes(l.t)).slice(0,8);
    for (const l of L) (x.lessons ||= []).push({id:uid(), t:String(l.t).slice(0,90), url:(x.type==='book'?'https://www.google.com/search?q=':'https://www.youtube.com/results?search_query=')+encodeURIComponent(l.q||l.t), src:x.type==='book'?'summary search':'YouTube search', mins:+l.mins||15});
    commit({skipXp:true}); toast(L.length?`Added ${L.length} lessons`:'No new lessons came back'); } catch(e){ toast('Couldn’t get suggestions: '+String(e&&e.message||e).slice(0,50)); }
  lrBusy=false; render(); }
function lrLinked(x){ if (x.link!=='guitar'||!S.gtr) return ''; const G=S.gtr, wk=weekMonday(THIS_WEEK), mins=(G.log||[]).filter(l=>l.d>=wk).reduce((a,l)=>a+(+l.mins||0),0), lrn=(G.songs||[]).filter(z=>z.status===0);
  return `<button class="card sec lr-link" onclick="crMode='guitar';ctTab='create';go('content')"><span><b>🎸 Practice</b><small>${mins} min this week${lrn.length?` · learning ${lrn.slice(0,2).map(z=>esc(z.t||z.name||'')).join(', ')}`:''}</small></span><i>›</i></button>`; }
function lrCustom(x){ const log=(x.log||[]).slice().reverse(), T=(x.teach||[]).slice().reverse();
  return `${lrLinked(x)}
<div class="card sec lr-log"><div class="hdr"><h2>Notebook</h2></div>
    <div class="stack">${log.map(g=>`<div class="check ${g.out?'on':''}" style="cursor:default"><div class="box" style="${g.out?'':'border-color:var(--warn)'}">${g.out?'✓':'!'}</div><div class="txt" style="text-decoration:none;color:var(--fg);min-width:0"><b>${esc(g.t)}</b> <span class="sub">· ${nice(g.d)}</span>${g.out?`<div style="font-size:13px">${esc(g.out)}</div>`:`<input class="inp" style="margin-top:6px;width:100%" placeholder="What can you do now? (e.g. clean D→A change)" onchange="lrLogOut('${x.id}','${g.id}',this.value)">`}</div></div>`).join('')||'<div class="empty">📚 Finish a lesson to fill this</div>'}</div>
    ${T.length?infold('lrt_'+x.id,'Teach-backs',`${T.length}`,`<div class="stack" style="gap:8px">${T.map(t=>`<div style="font-size:14px"><b>${esc((lrStep(x,t.step)||{}).t||'')}</b> <span class="sub">· ${nice(t.d)}${t.fb&&t.fb.score?` · ${'★'.repeat(t.fb.score)}`:''}</span><div class="sub">${esc(t.text.slice(0,200))}</div></div>`).join('')}</div>`):''}
    ${infold('lrl_'+x.id,'Log something else','',`<form class="inline" onsubmit="return lrLogAdd(event,'${x.id}')"><input class="inp" name="t" placeholder="what you learned" required><input class="inp" name="o" placeholder="what you can do now"><button class="btn sm">+ Log</button></form>`)}
    ${infold('lrc_'+x.id,'Make a flashcard',`${lrCards().filter(c=>c.sid===x.id&&!c.gone).length} cards`,`<form class="stack" style="gap:6px" onsubmit="return lrCardNew(event,'${x.id}')"><input class="inp" name="q" placeholder="Front — a question" required><input class="inp" name="a" placeholder="Back — the answer" required><button class="btn sm" style="justify-content:center">＋ Card</button></form>`)}</div>`; }

/* b294: Inspo — every subject opens with the same strip: photos, videos, links that pull you toward it. Save from Photos, a link, or Share → Tega.exe */
const LR_INSP_HINT={datum:'grillz & jewelry references',draw:'artists & references to study',guitar:'songs, players & riffs'};
const ytId=u=>{ const m=/(?:youtu\.be\/|youtube\.com\/(?:watch\?(?:.*&)?v=|shorts\/|embed\/|live\/))([A-Za-z0-9_-]{11})/.exec(u||''); return m?m[1]:null; };
function inspoItem(u,t){ u=(u||'').trim(); if (u&&!/^https?:/i.test(u)) u='https://'+u; const y=ytId(u); if (y) return {id:uid(), kind:'yt', v:y, url:u, t:t||'', d:TODAY, short:/\/shorts\//.test(u)};
  if (/\.(png|jpe?g|webp|gif|avif)(\?|$)/i.test(u)) return {id:uid(), kind:'imgurl', url:u, t:t||'', d:TODAY}; return {id:uid(), kind:'link', url:u, t:t||'', d:TODAY}; }
function inspoTile(x,it){ const host=(()=>{ try { return new URL(it.url).hostname.replace(/^www\./,''); } catch(e){ return ''; } })();
  const bg=it.kind==='img'?`${BLOBURL}${it.blob}`:it.kind==='imgurl'?it.url:it.kind==='yt'?`https://i.ytimg.com/vi/${it.v}/hqdefault.jpg`:'';
  return `<button class="lr-in ${it.kind}" onclick="inspoOpen('${x.id}','${it.id}')" ${bg?`style="background-image:url('${esc(bg)}')"`:''} aria-label="${esc(it.t||host||'Inspo')}">${it.kind==='yt'?'<b class="lr-play">▶</b>':''}${it.kind==='link'?`<span class="lr-lk"><small>${esc(host)}</small>${esc((it.t||it.url).slice(0,60))}</span>`:it.t?`<span class="lr-cap">${esc(it.t.slice(0,40))}</span>`:''}</button>`; }
function lrInspo(x){ const L=(x.inspo||[]).slice().reverse(), key=x.kind==='custom'?(x.link||''):x.kind;
  return `<div class="card sec lr-insp"><div class="hdr"><h2>Inspo</h2><span class="sub">${esc(LR_INSP_HINT[key]||'anything that pulls you toward it')}</span></div>
    <div class="lr-strip" data-noswipe><button class="lr-in add" onclick="inspoAdd('${x.id}')"><i>＋</i><span>Save</span></button>${x.kind==='datum'?`<button class="lr-in add" onclick="openLook()"><i>◆</i><span>Lookbook</span></button>`:''}${L.map(it=>inspoTile(x,it)).join('')}</div>
    ${L.length?'':`<div class="help" style="margin-top:6px">Save photos, videos or links here — or share one from any app with Share → Tega.exe → Inspo.</div>`}</div>`; }
let inspoBusy=false;
function inspoAdd(sid){ const x=lrSub(sid); gSheet(`<span class="tag">${esc(x.name)}</span><h2 class="g-sh-t">Save inspo</h2>
  <label class="btn" style="width:100%;justify-content:center;cursor:pointer;margin-top:8px">📷 From Photos<input type="file" accept="image/*" multiple hidden onchange="inspoPhotos('${sid}',this)"></label>
  <form onsubmit="return inspoLink(event,'${sid}')" class="stack" style="gap:6px;margin-top:12px"><input class="inp" name="u" placeholder="Paste a link — YouTube, Instagram, Pinterest, a site" required><input class="inp" name="t" placeholder="What you like about it (optional)"><button class="btn ghost" style="justify-content:center">Save link</button></form>`); }
async function inspoPhotos(sid,inp){ const F=[...(inp.files||[])]; if (!F.length||inspoBusy) return; inspoBusy=true; toast('Saving…'); let n=0;
  for (const f of F.slice(0,12)){ try { const id=await artUpload(f); (lrSub(sid).inspo ||= []).push({id:uid(), kind:'img', blob:id, t:'', d:TODAY}); n++; } catch(e){} }
  inspoBusy=false; if (n){ commit(); gSheetClose(); toast(`Saved ${n} to Inspo`); } else toast('Couldn’t save that photo here'); }
function inspoLink(ev,sid){ ev.preventDefault(); const f=ev.target; (lrSub(sid).inspo ||= []).push(inspoItem(f.u.value,f.t.value.trim().slice(0,120))); commit(); gSheetClose(); toast('Saved to Inspo'); return false; }
function inspoOpen(sid,iid){ const x=lrSub(sid), it=(x.inspo||[]).find(z=>z.id===iid); if (!it) return;
  const media=it.kind==='img'?`<img src="${BLOBURL}${it.blob}" alt="" style="width:100%;border-radius:12px;display:block">`:it.kind==='imgurl'?`<img src="${esc(it.url)}" alt="" style="width:100%;border-radius:12px;display:block">`:it.kind==='yt'?(!ytCanFrame()?`<button class="btn ghost sm" onclick="ytOpen('${esc(it.v)}')">▶ Watch on YouTube</button>`:`<div class="yv-wrap ${it.short?'sh':''}"><iframe src="${ytSrc(it.v)}" allow="autoplay; encrypted-media; picture-in-picture; fullscreen" allowfullscreen></iframe></div>`):'';
  gSheet(`<span class="tag">${esc(x.name)} · inspo · ${nice(it.d)}</span>${media}<input class="inp" style="margin-top:10px;width:100%" value="${esc(it.t||'')}" placeholder="What you like about it" onchange="inspoNote('${sid}','${iid}',this.value)">
    <div class="row" style="gap:6px;margin-top:10px;flex-wrap:wrap">${it.url?`<a class="btn ghost sm" href="${esc(it.url)}" target="_blank" rel="noopener">Open ↗</a>`:''}<button class="btn ghost sm" onclick="inspoDel('${sid}','${iid}')">Remove</button></div>`); }
function inspoNote(sid,iid,v){ const it=(lrSub(sid).inspo||[]).find(z=>z.id===iid); if (it){ it.t=v.trim().slice(0,120); commit({skipXp:true}); } }
function inspoDel(sid,iid){ const x=lrSub(sid), it=(x.inspo||[]).find(z=>z.id===iid); if (!it) return; x.inspo=x.inspo.filter(z=>z.id!==iid); (x.inspoGone ||= []).push({...it, gone:TODAY}); commit({skipXp:true}); gSheetClose(); toast('Removed'); }
// today's news + things to learn come from a daily cloud job (Claude searches the web each morning)
let lrNews=null, lrNewsAt=0;
async function lrNewsLoad(force){ if (!dbHandle||!dbHandle.doc) return; if (!force && Date.now()-lrNewsAt<10*60e3) return; lrNewsAt=Date.now();
  try { const sn=await dbHandle.doc('news/latest').get(); const d=sn&&sn.exists?sn.data():null; if (d&&(!lrNews||d.at!==lrNews.at)){ lrNews=d; if (view==='learn') render(); } } catch(e){} }
function fySeen(t,v){ const N=(S.newsSeen ||= {learn:[]}); N.learn=(N.learn||[]).filter(x=>x.t!==t); N.learn.push({t, v, d:TODAY}); N.learn=N.learn.slice(-80); }
function fyAct(i,v){ const x=(lrNews?.learn||[])[i]; if (!x) return; fySeen(x.t,v);
  if (v==='sub'){ const id='s'+uid(); lrSubs().push({id, name:String(x.t).slice(0,40), icon:'✦', kind:'custom', lessons:x.first?[{id:uid(), t:String(x.first).slice(0,90), url:x.url||'https://www.youtube.com/results?search_query='+encodeURIComponent(x.t), src:'', mins:+x.mins||0}]:[], log:[]}); lrTab=id; commit({skipXp:true}); toast('Added as a subject'); return; }
  commit({skipXp:true}); if (v==='no') toast('Got it — fewer like that'); }
function lrNewsHtml(){ const N=lrNews; if (!N) return `<div class="card sec"><div class="empty">${dbHandle&&dbHandle.doc?'Today’s news arrives each morning around 6. Pull down to check again.':'News shows in the iPhone app.'}</div></div>`;
  const item=x=>`<a class="nw-i" href="${esc(x.url)}" target="_blank" rel="noopener">${x.tag?`<span class="nw-tag">${esc(x.tag)}</span>`:''}<b>${esc(x.h)}</b><p>${esc(x.sum||'')}</p>${x.why?`<span class="nw-why">→ ${esc(x.why)}</span>`:''}<small>${esc(x.src||'')}</small></a>`;
  return `<div class="card sec"><div class="hdr"><h2>Today</h2><span class="sub">${nice(N.day||TODAY)}</span></div>${(N.top||[]).map(item).join('')||'<div class="empty">🌱 Nothing yet</div>'}</div>
    ${(N.yours||[]).length?`<div class="card sec"><div class="hdr"><h2>Your world</h2></div>${N.yours.map(item).join('')}</div>`:''}`; }
function lrForYouHtml(){ const L=(lrNews?.learn||[]), seen=new Set(((S.newsSeen||{}).learn||[]).map(x=>x.t)), open=L.map((x,i)=>[x,i]).filter(([x])=>!seen.has(x.t));
  if (!lrNews) return lrNewsHtml();
  return `<div class="card sec"><div class="hdr"><h2>Worth learning</h2></div>${open.length?open.map(([x,i])=>`<div class="fy-i"><b>${esc(x.t)}</b><p>${esc(x.why||'')}</p>${x.first?`<div class="sub" style="font-size:13px;margin-bottom:8px">Start: ${x.url?`<a href="${esc(x.url)}" target="_blank" rel="noopener" style="color:inherit;text-decoration:underline">${esc(x.first)}</a>`:esc(x.first)}${x.mins?` · ~${x.mins} min`:''}</div>`:''}<div class="row"><button class="btn sm" onclick="fyAct(${i},'sub')">＋ Start learning it</button><button class="btn ghost sm" onclick="fyAct(${i},'later')">Not now</button><button class="btn ghost sm" onclick="fyAct(${i},'no')">Not for me</button></div></div>`).join(''):'<div class="empty">🌅 New picks tomorrow</div>'}</div>`; }
function vLearning(){ lrNewsLoad(); const SUB=lrSubs(), live=SUB.filter(x=>!x.archived), arch=SUB.filter(x=>x.archived), mo=TODAY.slice(0,7), D=ensureDatum(), L=S.drawLearn||{};
  if (lrTab==='craft') lrTab='datum'; if (!['goals','news','foryou'].includes(lrTab) && !live.some(x=>x.id===lrTab)) lrTab=(live[0]||{}).id||'news';
  const month=(D.learning||[]).filter(l=>(l.d||'').startsWith(mo)).length+Object.values(L).filter(d=>String(d).startsWith(mo)).length+SUB.reduce((a,x)=>a+(x.log||[]).filter(g=>(g.d||'').startsWith(mo)).length,0);
  const objs=(S.quarters?.[THIS_Q]?.objectives||[]).filter(o=>o.track==='learning'), op=objs.length?Math.round(objs.reduce((a,o)=>a+objPct(o),0)/objs.length*100):null;
  const owed=(D.learning||[]).filter(l=>!l.output).length+SUB.reduce((a,x)=>a+(x.log||[]).filter(g=>!g.out).length,0), seen=new Set(((S.newsSeen||{}).learn||[]).map(x=>x.t)), fyN=(lrNews?.learn||[]).filter(x=>!seen.has(x.t)).length, nwN=(lrNews?.top||[]).length+(lrNews?.yours||[]).length;
  const look=(LR_LOOKS.find(([k])=>k===(S.learnLook||'zine'))||LR_LOOKS[0])[1];
  const tile=(k,ic,l,v,f,w)=>`<button role="tab" aria-selected="${lrTab===k}" class="${lrTab===k?'on':''} ${w||''}" onclick="lrTab='${k}';render()"><i>${esc(ic)}</i><b class="num">${v}</b><span>${esc(l)}</span>${f==null?'':`<em><u style="width:${Math.round(Math.min(1,f)*100)}%"></u></em>`}</button>`;
  const subT=live.map(x=>{ const [n,t]=lrProg(x); return tile(x.id,x.icon||'✦',x.name,`${n}<small>/${t}</small>`,t?n/t:0).replace('<button ',`<button data-hold="lrsub:${x.id}" `); }).join('');
  const goals=`<div class="card sec"><div class="hdr"><h2>Learning goals · ${THIS_Q}</h2><button class="btn ghost sm" onclick="curQ=THIS_Q;qAdd=true;qAddTrack='learning';go('quarter')">＋ Goal</button></div>${objs.length?objs.map(o=>`<button class="hz-o" onclick="curQ='${THIS_Q}';qOpen='${o.id}';go('quarter')"><span><b>${esc(o.title)}</b><small>${(o.krs||[]).map(k=>`${esc(k.text)} ${k.target===1?(krHit(k)?'✓':'—'):`${k.current||0}/${k.target}`}`).join(' · ')}</small></span><em class="num">${Math.round(objPct(o)*100)}%</em></button>`).join(''):'<div class="empty">No Learning goals this quarter.</div>'}</div>`;
  const cur=live.find(x=>x.id===lrTab);
  setTimeout(()=>{ try { if (lrRankCheck()) commit({skipXp:true}); } catch(e){} },0);
  const body=lrTab==='goals'?goals:lrTab==='news'?lrNewsHtml():lrTab==='foryou'?lrForYouHtml():!cur?'':lrTree(cur)+lrInspo(cur)+(cur.kind==='datum'?dLearn(true):cur.kind==='draw'?vLearn():cur.kind==='project'?vProject(cur):lrCustom(cur));
  const edit=lrEdit?`<div class="lr-edit">${SUB.map(x=>`<div class="row" style="gap:6px;flex-wrap:nowrap"><span style="width:22px;text-align:center">${esc(x.icon||'✦')}</span><input class="inp" style="flex:1;min-width:0" value="${esc(x.name)}" onchange="lrRename('${x.id}',this.value)"><button class="btn ghost sm" onclick="lrArchive('${x.id}')">${x.archived?'Restore':'Archive'}</button></div>`).join('')}</div>`:'';
  return `<div class="card sec lr-hero"><div class="lr-top"><div class="lr-k">Learning · ${new Date(TODAY+'T12:00').toLocaleDateString('en-US',{month:'long'})}</div></div>${lrCoach()}<h2 class="lr-h">Subjects</h2>
    <div class="lr-tiles lr-subs" role="tablist">${subT}</div>
    ${''}${lrAdding?`<div class="lr-types" role="tablist">${Object.entries(LR_TYPES).map(([k,[ic,l]])=>`<button type="button" class="${lrNewType===k?'on':''}" onclick="lrNewType='${k}';render()">${ic} ${l}</button>`).join('')}</div><form class="row lr-new" onsubmit="return lrAddSub(event)"><input class="inp" name="ic" placeholder="${LR_TYPES[lrNewType][0]}" style="width:48px;text-align:center;padding-left:4px;padding-right:4px"><input class="inp" name="n" placeholder="${LR_TYPES[lrNewType][2]}" style="flex:1;min-width:0" required><button class="btn sm">Add</button></form>${['skill','book','language'].includes(lrNewType)?'<div class="help" style="margin-top:6px">Tega builds the plan for you right after.</div>':''}`:''}
    <div class="lr-tiles lr-more" role="tablist">${[['goals','★','Goals',op==null?'':op+'%'],['news','◉','News',lrNews?nwN:''],['foryou','✦','For you',lrNews&&fyN?fyN:'']].map(([k,ic,l,n])=>`<button role="tab" aria-selected="${lrTab===k}" class="${lrTab===k?'on':''}" onclick="lrTab='${k}';render()"><i>${ic}</i><span style="color:var(--lr-ink);font-weight:600">${l}</span>${n!==''?`<small class="num lr-n">${n}</small>`:''}</button>`).join('')}</div>
    ${owed?`<div class="lr-owe">✍️ ${owed} lesson${owed===1?'':'s'} still need what you got out of ${owed===1?'it':'them'} — see each subject’s log</div>`:''}
    <div class="row" style="gap:14px;margin-top:8px"><button class="linkbtn" style="font-size:12px" onclick="lrAdding=!lrAdding;render()">${lrAdding?'Cancel':'＋ Subject'}</button><button class="linkbtn" style="font-size:12px" onclick="lrEdit=!lrEdit;render()">${lrEdit?'Done editing':`Edit subjects${arch.length?` · ${arch.length} archived`:''}`}</button></div>${edit}</div>
  ${lrRecap()}${body}`; }
function vLearn(){ const L=S.drawLearn||{}, done=DRAW_PATH.filter(x=>L[x.k]).length, cur=DRAW_PATH.find(x=>!L[x.k]), tip=DRAW_TIPS[dayHash(TODAY)%DRAW_TIPS.length];
  const drills=k=>(S.art||[]).filter(a=>(a.title||'').startsWith('Drill · '+DRAW_PATH.find(x=>x.k===k).n)).length;
  return `<div class="card sec"><div class="hdr"><h2>Learn to draw</h2><span class="sub">${done} of ${DRAW_PATH.length} stages</span></div>${bar(done/DRAW_PATH.length,'#ff8fc7')}
    <div class="quip say" style="margin-top:14px"><div class="tag" style="margin-bottom:4px">Tip of the day · ${esc(tip[0])}</div>${esc(tip[1])}</div>
    <div class="help" style="margin-top:10px">Nine stages in the order they build on each other, ending in the two that matter for Datum. Each has a few rules, one drill, and somewhere to watch it done. Videos open in YouTube or the course site.</div></div>
  <div class="card sec" style="padding-top:6px;padding-bottom:6px">${DRAW_PATH.map((st,i)=>{ const dn=!!L[st.k], n=drills(st.k);
    return infold('dl_'+st.k, `<span style="display:inline-block;width:26px">${dn?'✅':st.ic}</span>${i+1}. ${esc(st.n)}`, dn?`done ${nice(L[st.k])}`:(cur&&cur.k===st.k?'you’re here':''), `
      <div style="font-size:14px;margin-bottom:10px">${esc(st.why)}</div>
      <div class="tag" style="margin-bottom:6px">Rules</div>
      <ul style="margin:0 0 12px;padding-left:18px;font-size:14px;line-height:1.45">${st.tips.map(t=>`<li style="margin-bottom:5px">${esc(t)}</li>`).join('')}</ul>
      <div style="padding:12px;border-radius:var(--r2);background:var(--card2);margin-bottom:12px"><div class="tag" style="margin-bottom:4px">Drill · about 20 minutes</div><div style="font-size:14px">${esc(st.drill)}</div>${n?`<div class="sub" style="margin-top:6px">${n} posted to your wall</div>`:''}</div>
      <div class="tag" style="margin-bottom:6px">Watch and read</div>
      <div class="stack" style="gap:6px;margin-bottom:12px;grid-template-columns:minmax(0,1fr)">${st.links.map(([t,u])=>`<a href="${esc(u)}" target="_blank" rel="noopener" style="display:flex;justify-content:space-between;gap:10px;padding:10px 12px;border-radius:var(--r2);background:var(--card2);color:var(--fg);text-decoration:none;font-size:13px"><span style="min-width:0">${u.includes('youtube.com/results')?'▶️':'🔗'} ${esc(t)}</span><span class="sub" style="flex:none">↗</span></a>`).join('')}</div>
      <div class="row" style="gap:8px;flex-wrap:nowrap"><button class="btn" style="flex:1;justify-content:center" onclick="drawDrill('${st.k}')">Post the drill</button><button class="btn ghost" onclick="drawDone('${st.k}')">${dn?'Undo':'Mark done'}</button></div>`, cur&&cur.k===st.k); }).join('')}</div>`; }
