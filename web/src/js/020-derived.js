/* ===================== derived data ===================== */
const day = k => S.days[k] || {top3:[{text:'',track:'',done:false},{text:'',track:'',done:false},{text:'',track:'',done:false}],habits:{},win:''};
const ensureDay = k => { if (!S.days[k]) S.days[k] = day(k); return S.days[k]; };
const week = w => S.weeks[w] || {inits:{},extra:[],review:{done:false,tracks:{},blocker:'',oneThing:'',notes:''}};
const ensureWeek = w => { if (!S.weeks[w]) S.weeks[w] = week(w); if(!S.weeks[w].review) S.weeks[w].review={done:false,tracks:{}}; if(!S.weeks[w].extra) S.weeks[w].extra=[]; return S.weeks[w]; };
const dayActive = k => { const d = S.days[k]; if (!d) return false; return !!d.gentle || !!d.checkin || d.top3.some(t=>t.done) || Object.values(d.habits).filter(Boolean).length >= 3 || !!(d.win||'').trim(); };
const habitDays = (w,h) => weekDays(w).filter(k => S.days[k]?.habits?.[h]).length;
const krPct = kr => kr.target ? clamp(kr.current/kr.target,0,1) : 0;
const objPct = o => o.krs.length ? o.krs.reduce((s,k)=>s+krPct(k),0)/o.krs.length : 0;
const weekInits = w => [...((S.tplCut && w>=S.tplCut) ? (S.weeklyTemplate||[]) : (S.tplOld||S.weeklyTemplate||[])), ...(S.weeks[w]?.extra||[])];
function weekPct(w){ const wk = week(w), list = weekInits(w); if(!list.length) return 0; return list.filter(i=>wk.inits[i.id]).length/list.length; }
function dailyPct(w){ let done=0,total=0; for (const k of weekDays(w)) { const d=S.days[k]; if(!d) continue; for(const t of d.top3){ if(t.text.trim()){ total++; if(t.done) done++; } } const h=Object.values(d.habits); total+=S.habits.length; done+=h.filter(Boolean).length; } return total? done/total : 0; }

function dailyStreak(){ let n=0, k=TODAY; if(!dayOn(k)) k=addDays(k,-1); while(dayOn(k)){ n++; k=addDays(k,-1); if(n>4000) break; } return n; }
function bestDailyStreak(){ const keys=[...new Set([...Object.keys(S.days).filter(dayActive),...Object.keys(S.shieldUsed||{})])].sort(); let best=0,run=0,prev=null; for(const k of keys){ run = (prev && addDays(prev,1)===k) ? run+1 : 1; best=Math.max(best,run); prev=k; } return best; }
function weekStreak(test){ let n=0, w=THIS_WEEK; if(!test(w)) w=weekShift(w,-1); while(test(w)){ n++; w=weekShift(w,-1); if(n>500) break; } return n; }
const reviewDone = w => !!S.weeks[w]?.review?.done;
const gymWeek = w => habitDays(w,'gym') >= 3;
const postWeek = w => habitDays(w,'content') >= 2;
const expenseWeek = w => habitDays(w,'expense') >= 4 || !!weekInits(w).find(i=>/expense/i.test(i.text) && week(w).inits[i.id]);
const fullStackWeek = w => { const tr = S.weeks[w]?.review?.tracks || {}; return TRACKS.every(t => tr[t.key]==='ok'); };
const streaks = () => ({ daily:dailyStreak(), review:weekStreak(reviewDone), gym:weekStreak(gymWeek), post:weekStreak(postWeek), expense:weekStreak(expenseWeek) });

function allKRs(){ const out=[]; for(const q of Object.values(S.quarters)) for(const o of q.objectives) for(const k of o.krs) out.push(k); for(const y of Object.values(S.years)) for(const o of y.objectives) for(const k of o.krs) out.push(k); return out; }
// HISTORY IS PERMANENT: XP earned on days already finished can never go down because the app changed.
// (Today can still move both ways — undoing a mistake today works.)
function computeXP(){ const raw=rpgC('xp0', computeXP0);   // b298: the total is worked out once per data version (was several times per render)
  try { if (typeof S==='undefined'||!S) return raw; const F=S.xpFloor||null;
    if (!F || F.d!==TODAY){ const base=F?Math.max(F.v, F.raw??F.v):raw; S.xpFloor={d:TODAY, v:F?base:raw, raw}; } else S.xpFloor.raw=raw;
    return Math.max(raw, S.xpFloor.v); } catch(e){ return raw; } }
function computeXP0(){
  let xp=0;
  for (const [dk,d] of Object.entries(S.days)) { const t=d.top3.filter(x=>x.done).length, h=Object.values(d.habits).filter(Boolean).length, base=t*XP.top3 + h*XP.habit + (h>=habitNeed(d) && S.habits.length? XP.dayBonus:0) + (d.checkin?XP.checkin:0); xp += base + rareXp(dk, base) + rpgAdj(dk, base); }
  xp += S.wins.length*XP.win;
  xp += (S.art||[]).length*ART_XP + gtrXP();
  for (const [w,wk] of Object.entries(S.weeks)) { xp += Object.values(wk.inits||{}).filter(Boolean).length*XP.init + (wk.review?.done? XP.review+(+wk.review.bonus||0):0); }
  xp += allKRs().filter(k=>k.target && k.current>=k.target).length*XP.kr;
  xp += Object.values(S.quarters||{}).filter(Q=>Q.review?.closed).length*200;
  xp += Object.keys(S.badges).length*XP.badge;
  xp += S.vision.milestones.filter(m=>m.done).length*XP.milestone;
  xp += questXP();
  xp += rpgExtraXP();
  xp += datumXP();
  try { const H=ensureHustle(); xp += Math.round(H.log.reduce((a,l)=>a+(+l.mins||0),0)/60*10) + H.ships.length*40; } catch(e){}
  try { for (const x of ((S.learn||{}).subjects||[])) if (x.kind==='project' && x.link!=='hustle') xp += Math.round((x.log||[]).reduce((a,l)=>a+(+l.mins||0),0)/60*10) + (x.ships||[]).length*40; } catch(e){}   // b317: every Learning project earns like the old hustle
  xp += gymXP();
  xp += moneyXP();
  xp += bossXP();
  try { xp += wkBossXP() + yearBossXP(); } catch(e){}
  try { xp += sbossXP(); } catch(e){}
  try { xp += yogaXP() + dungeonXP(); } catch(e){}
  try { xp += learnXP() + socialXP(); } catch(e){}
  try { xp += vaultXP(); } catch(e){}   // b320: self-tapes sent from the vault
  return xp;
}
// b295: learning pays like everything else — a lesson done 15, what it gave you written down 10, a drawing stage 25, inspo 3 (5 a day)
const LXP={lesson:15, out:10, stage:25, inspo:3, inspoDay:5, hang:20, book:50};
function learnXP(){ let x=0; const D=ensureDatum();
  x+=Object.values(D.learnDone||{}).filter(d=>String(d)>=GAME_START).length*LXP.lesson + (D.learning||[]).filter(l=>l.output&&(l.d||'')>=GAME_START).length*LXP.out;
  x+=Object.values(S.drawLearn||{}).filter(d=>String(d)>=GAME_START).length*LXP.stage;
  const byDay={}; for (const sb of ((S.learn||{}).subjects||[])){ x+=(sb.lessons||[]).filter(l=>l.done).length*LXP.lesson + (sb.log||[]).filter(g=>g.out).length*LXP.out + (sb.finished&&sb.finished>=GAME_START?LXP.book:0); for (const it of sb.inspo||[]) byDay[it.d]=(byDay[it.d]||0)+1; }
  for (const n of Object.values(byDay)) x+=Math.min(LXP.inspoDay,n)*LXP.inspo; try { x+=lrXtraXP(); } catch(e){} return x; }
// a hangout that happened (logged, pasted, shared or from the calendar once its day passes) is worth 20
function socialXP(){ try { return socAll().filter(e=>e.d>=GAME_START&&e.d<=TODAY).length*LXP.hang; } catch(e){ return 0; } }
function lrLessonsDone(a,b){ const D=ensureDatum(), inr=d=>{ d=String(d||''); return d>=a&&d<=b; }; let n=Object.values(D.learnDone||{}).filter(inr).length+Object.values(S.drawLearn||{}).filter(inr).length;
  for (const sb of ((S.learn||{}).subjects||[])) n+=(sb.lessons||[]).filter(l=>inr(l.done)).length; return n; }
function lrOutputs(a,b){ const D=ensureDatum(), inr=d=>{ d=String(d||''); return d>=a&&d<=b; }; let n=(D.learning||[]).filter(l=>l.output&&inr(l.d)).length; for (const sb of ((S.learn||{}).subjects||[])) n+=(sb.log||[]).filter(g=>g.out&&inr(g.d)).length; return n; }
function questXP(){
  const qs = S.quests||[]; let xp = 0; const smallByDay = {};
  for (const q of qs){ if (!q.done) continue; xp += QSIZE[q.size]?.xp||0; if (q.size==='S') smallByDay[q.done] = (smallByDay[q.done]||0)+1; }
  for (const n of Object.values(smallByDay)) if (n>=5) xp += XP.questCombo; // 5 smalls in one day → combo
  return xp;
}
const questsDoneOn = k => (S.quests||[]).filter(q=>q.done===k);
// 50 levels across the five-year plan. LEVELS are the ten STAGES (the evolutions): a new stage every 5th level (5,10…45), level 50 is the capstone.
const MAXLVL = 50;
const xpForLevel = l => Math.round(200*Math.pow(Math.max(0,l-1),1.6)/10)*10;
const levelFor = xp => { let l=1; while (l<MAXLVL && xp>=xpForLevel(l+1)) l++; return l; };
const stageOf = l => Math.min(LEVELS.length, 1+Math.floor(l/5));
const evoLevel = stage => stage<=1 ? 1 : (stage-1)*5;
const ROMAN = ['I','II','III','IV','V'];
const titleOf = l => l>=MAXLVL ? 'Apex · Max' : LEVELS[stageOf(l)-1] + ' ' + ROMAN[l<5 ? l-1 : l%5];
// a ring unlocks at every level that isn't an evolution
const RING_FAM = ['Ember','Gold','Lime','Jade','Cyan','Cobalt','Violet','Rose'];
const RING_LEVELS = [...Array(MAXLVL-1)].map((_,i)=>i+2).filter(l=>l%5!==0);
const RINGS = RING_LEVELS.map((lv,i)=>{ const f=i%8, t=Math.floor(i/8), h=[14,44,84,150,188,222,268,332][f], h2=h+[0,28,-40,70,160][t]; return {lv, name:RING_FAM[f]+' '+ROMAN[t], css: t===0 ? `linear-gradient(135deg,hsl(${h} 92% 60%),hsl(${h} 85% 42%))` : t===4 ? `conic-gradient(from 210deg,hsl(${h} 95% 62%),hsl(${h2} 95% 62%),#fff,hsl(${h} 95% 62%))` : `linear-gradient(135deg,hsl(${h} 95% 62%),hsl(${h2} 92% 55%))`}; });
RINGS.push({lv:MAXLVL, name:'Apex', css:'conic-gradient(from 0deg,#f5c542,#fff7d6,#f5c542,#b8891a,#f5c542)'});
/* ---------- backgrounds: unlock on every second ring level, pick one in Customize ---------- */
const bgR = (fill) => `<rect x="0" y="0" width="200" height="240" fill="${fill}"/>`;
const bgLin = (id,a,b,c) => `<defs><linearGradient id="${id}" x1="0" y1="0" x2="0.6" y2="1"><stop offset="0" stop-color="${a}"/>${c?`<stop offset=".5" stop-color="${c}"/>`:''}<stop offset="1" stop-color="${b}"/></linearGradient></defs>${bgR(`url(#${id})`)}`;
const bgRad = (id,a,b,cy=.55) => `<defs><radialGradient id="${id}" cx=".5" cy="${cy}" r=".75"><stop offset="0" stop-color="${a}"/><stop offset="1" stop-color="${b}"/></radialGradient></defs>${bgR(`url(#${id})`)}`;
function bgRnd(seed){ let x=seed; return ()=>{ x=(x*1103515245+12345)&0x7fffffff; return x/0x7fffffff; }; }
const bgRays = (n,cx,cy,col,op) => [...Array(n)].map((_,i)=>{ const a=i/n*Math.PI*2, b=a+Math.PI/n*.9, r=340; return `<path d="M${cx} ${cy} L${(cx+Math.cos(a)*r).toFixed(1)} ${(cy+Math.sin(a)*r).toFixed(1)} L${(cx+Math.cos(b)*r).toFixed(1)} ${(cy+Math.sin(b)*r).toFixed(1)} Z" fill="${col}" opacity="${op}"/>`; }).join('');
const bgGrid = (step,col,w,op) => `<g stroke="${col}" stroke-width="${w}" opacity="${op}">${[...Array(Math.ceil(240/step)+1)].map((_,i)=>`<path d="M0 ${i*step}H200"/>`).join('')}${[...Array(Math.ceil(200/step)+1)].map((_,i)=>`<path d="M${i*step} 0V240"/>`).join('')}</g>`;
const BG_DEFS = [
  ['Dusk', id=>bgLin(id,'#ff8a5c','#4a1fa8','#d4388a')],
  ['Grid', id=>bgR('#0e1322')+bgGrid(20,'#3b4f8f',1,.8)],
  ['Sunburst', id=>bgR('#f2b632')+bgRays(14,100,150,'#d98a12',.75)],
  ['Halftone', id=>{ let o=bgLin(id,'#ff4f9a','#b3125e'); for(let y=0;y<13;y++) for(let x=0;x<11;x++) o+=`<circle cx="${x*20+(y%2?10:0)}" cy="${y*20}" r="${(1+y*.55).toFixed(1)}" fill="#fff" opacity=".22"/>`; return o; }],
  ['Tide', id=>bgLin(id,'#7fe0ff','#0b3a8f')+[0,1,2,3].map(i=>`<path d="M-10 ${150+i*26} q26 -16 52 0 t52 0 t52 0 t52 0 t52 0 V260 H-10 Z" fill="#fff" opacity="${.10+i*.05}"/>`).join('')],
  ['Night', id=>{ const r=bgRnd(7); let o=bgLin(id,'#0a0f2e','#221a52'); for(let i=0;i<46;i++) o+=`<circle cx="${(r()*200).toFixed(1)}" cy="${(r()*240).toFixed(1)}" r="${(r()*1.4+.4).toFixed(1)}" fill="#fff" opacity="${(r()*.7+.25).toFixed(2)}"/>`; return o+`<circle cx="158" cy="42" r="15" fill="#f5edc8"/><circle cx="152" cy="38" r="13" fill="#141440"/>`; }],
  ['Stripe', id=>bgR('#12a15a')+`<g stroke="#0b7a43" stroke-width="16">${[...Array(16)].map((_,i)=>`<path d="M${-260+i*36} 250 L${-20+i*36} -10"/>`).join('')}</g>`],
  ['Checker', id=>{ let o=bgR('#f1ece0'); for(let y=0;y<8;y++) for(let x=0;x<7;x++) if((x+y)%2) o+=`<rect x="${x*30-5}" y="${y*30}" width="30" height="30" fill="#191919"/>`; return o; }],
  ['Horizon', id=>bgLin(id,'#2b0f54','#ff5e62','#a8327a')+`<circle cx="100" cy="150" r="58" fill="#ffd166"/>${[0,1,2,3,4].map(i=>`<rect x="30" y="${150+i*12}" width="140" height="${2+i}" fill="#a8327a"/>`).join('')}<rect x="0" y="196" width="200" height="44" fill="#1a0b33"/>`+`<g stroke="#ff5e62" stroke-width="1" opacity=".7">${[0,1,2,3].map(i=>`<path d="M0 ${200+i*i*3+i*6}H200"/>`).join('')}${[...Array(11)].map((_,i)=>`<path d="M100 196 L${-100+i*40} 240"/>`).join('')}</g>`],
  ['Blueprint', id=>bgR('#0c3f96')+bgGrid(10,'#fff',.4,.25)+bgGrid(50,'#fff',1,.45)+`<circle cx="100" cy="118" r="70" fill="none" stroke="#fff" stroke-width="1" stroke-dasharray="4 4" opacity=".6"/><path d="M100 30V206M20 118H180" stroke="#fff" stroke-width=".8" opacity=".5"/>`],
  ['Ember', id=>bgRad(id,'#ff8a1f','#160400',.8)+(()=>{ const r=bgRnd(31); let o=''; for(let i=0;i<26;i++) o+=`<circle cx="${(r()*200).toFixed(1)}" cy="${(r()*220).toFixed(1)}" r="${(r()*1.8+.5).toFixed(1)}" fill="#ffd27a" opacity="${(r()*.6+.2).toFixed(2)}"/>`; return o; })()],
  ['Topo', id=>bgR('#0d3b33')+`<g fill="none" stroke="#3fe0b0" stroke-width="1.2" opacity=".7">${[...Array(9)].map((_,i)=>`<ellipse cx="${60+i*3}" cy="${90+i*4}" rx="${14+i*17}" ry="${10+i*13}" transform="rotate(${-18+i*2} 60 90)"/>`).join('')}${[...Array(6)].map((_,i)=>`<ellipse cx="160" cy="210" rx="${10+i*14}" ry="${8+i*11}"/>`).join('')}</g>`],
  ['Aurora', id=>bgR('#07122b')+`<defs><linearGradient id="${id}" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#22e3a4"/><stop offset=".5" stop-color="#5b8cff"/><stop offset="1" stop-color="#c04bff"/></linearGradient></defs>${[0,1,2].map(i=>`<path d="M-10 ${70+i*34} C40 ${20+i*30} 80 ${130+i*24} 120 ${70+i*30} S190 ${40+i*30} 210 ${90+i*30} V${130+i*34} C170 ${100+i*30} 130 ${160+i*26} 90 ${120+i*30} S20 ${90+i*30} -10 ${130+i*34} Z" fill="url(#${id})" opacity="${.5-i*.12}"/>`).join('')}`],
  ['Chrome', id=>`<defs><linearGradient id="${id}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#f4f6fa"/><stop offset=".45" stop-color="#8c96a8"/><stop offset=".5" stop-color="#2c3340"/><stop offset=".56" stop-color="#aab3c2"/><stop offset="1" stop-color="#eef1f6"/></linearGradient></defs>${bgR(`url(#${id})`)}<path d="M-20 80 L80 -20 M40 260 L240 60" stroke="#fff" stroke-width="14" opacity=".35"/>`],
  ['Vapor', id=>bgLin(id,'#ff7ad9','#3be8ff','#8f7bff')+`<g stroke="#fff" stroke-width="1" opacity=".55">${[0,1,2,3,4].map(i=>`<path d="M0 ${170+i*i*3+i*5}H200"/>`).join('')}${[...Array(13)].map((_,i)=>`<path d="M100 170 L${-140+i*40} 240"/>`).join('')}</g><circle cx="100" cy="92" r="46" fill="#fff" opacity=".28"/>`],
  ['Marble', id=>bgLin(id,'#f6f3ee','#d9d4cb')+`<g fill="none" stroke="#7d7a85" opacity=".55"><path d="M-10 40 C40 70 60 20 110 60 S170 90 210 50" stroke-width="1.4"/><path d="M-10 130 C30 110 80 170 120 140 S180 110 210 150" stroke-width="1"/><path d="M40 -10 C60 60 20 120 70 170 S60 220 90 250" stroke-width=".8"/><path d="M150 -10 C130 50 180 100 150 160 S170 220 160 250" stroke-width="1.2"/></g><g fill="none" stroke="#c9a54a" stroke-width=".8" opacity=".7"><path d="M-10 44 C40 74 60 24 110 64"/><path d="M150 100 C160 130 140 150 152 180"/></g>`],
  ['Circuit', id=>{ const r=bgRnd(99); let o=bgR('#06141a')+'<g fill="none" stroke="#22d3ee" stroke-width="1.4" opacity=".75">'; const n=[]; for(let i=0;i<12;i++){ const x=Math.round(r()*9)*20+10, y=Math.round(r()*11)*20+10, dx=(r()>.5?1:-1)*(20+Math.round(r()*3)*20), dy=(r()>.5?1:-1)*(20+Math.round(r()*2)*20); o+=`<path d="M${x} ${y}h${dx}v${dy}"/>`; n.push([x,y],[x+dx,y+dy]); } o+='</g>'; for(const [x,y] of n) o+=`<circle cx="${x}" cy="${y}" r="3" fill="#06141a" stroke="#22d3ee" stroke-width="1.4"/>`; return o; }],
  ['Gold Leaf', id=>{ const r=bgRnd(5); let o=bgLin(id,'#f7d774','#9a6b12','#d6a52e'); for(let i=0;i<60;i++){ const x=r()*200,y=r()*240,w=r()*14+3; o+=`<rect x="${x.toFixed(1)}" y="${y.toFixed(1)}" width="${w.toFixed(1)}" height="${(w*.6).toFixed(1)}" transform="rotate(${Math.round(r()*180)} ${x.toFixed(1)} ${y.toFixed(1)})" fill="${r()>.5?'#fff3b8':'#7a5208'}" opacity="${(r()*.3+.12).toFixed(2)}"/>`; } return o; }],
  ['Void', id=>bgRad(id,'#3d1470','#000',.5)+`<circle cx="100" cy="118" r="84" fill="none" stroke="#b56bff" stroke-width="2" opacity=".8"/><circle cx="100" cy="118" r="96" fill="none" stroke="#b56bff" stroke-width=".8" opacity=".5"/><circle cx="100" cy="118" r="112" fill="none" stroke="#b56bff" stroke-width=".5" opacity=".35"/>`],
  ['Apex', id=>bgRad(id,'#fffbe6','#b8891a',.5)+bgRays(18,100,120,'#fff',.35)+`<circle cx="100" cy="120" r="92" fill="none" stroke="#fff" stroke-width="2" opacity=".7"/>`],
];
const BG_LEVELS = [...RING_LEVELS.filter((_,i)=>i%2===1), MAXLVL];
const BGS = BG_DEFS.map(([name,svg],i)=>({name, svg, lv:BG_LEVELS[i]}));
const bgIdxAt = l => BGS.findIndex(b=>b.lv===l);
function userBg(sfx){ if (typeof S.bg==='string' && S.bg.startsWith('s:')){ const n=(S.seasonBg||{})[S.bg.slice(2)]; return n?SEASON_BG[n]('ubg-'+sfx):null; } const b=BGS[S.bg]; if (!b || b.lv>levelFor(computeXP())) return null; return b.svg('ubg-'+sfx); }
function setBgSeason(q){ if (!(S.seasonBg||{})[q]){ toast('Earn it this season first'); return; } S.bg='s:'+q; avatarCache.clear(); commit({skipXp:true}); }
function setBg(i){ const lvl=levelFor(computeXP()); if (i>=0 && (!BGS[i] || BGS[i].lv>lvl)){ const gap=BGS[i].lv-lvl; toast(gap<=2?'Close. Keep going.':gap<=10?'A few levels out.':'Further than you can see.'); return; } if (i<0) delete S.bg; else S.bg=i; avatarCache.clear(); commit({skipXp:true}); }
let bgAll=false;
function bgsCard(real){
  const have=BGS.map((b,i)=>[b,i]).filter(([b])=>b.lv<=real), next=BGS.map((b,i)=>[b,i]).filter(([b])=>b.lv>real), list=bgAll?[...have,...next]:[...have,...next.slice(0,3)];
  const sw=(inner)=>`<svg viewBox="0 0 200 240" width="50" height="60" style="border-radius:10px;display:block" aria-hidden="true">${inner}</svg>`;
  return `<div class="card sec"><div class="hdr"><h2>Backgrounds</h2><span class="sub">${have.length}/${BGS.length} unlocked</span></div>
    <div class="bgs"><button class="bgsw ${S.bg==null?'on':''}" onclick="setBg(-1)" title="Path default">${sw(bgR('#3b2a6b')+'<path d="M60 150 L100 90 L140 150" fill="none" stroke="#fff" stroke-width="10" opacity=".5"/>')}<small>auto</small></button>${list.map(([b,i])=>`<button class="bgsw ${S.bg===i?'on':''} ${b.lv>real?'lock':''}" onclick="setBg(${i})" title="${b.lv>real?'Locked':b.name}">${b.lv>real?sw(bgR('#1c1c22')+'<text x="100" y="140" text-anchor="middle" font-size="70" font-weight="700" fill="#fff" opacity=".25">?</text>'):sw(b.svg('sw'+i))}<small>${b.lv>real?'???':esc(b.name)}</small></button>`).join('')}</div>
    <button class="btn ghost sm" style="margin-top:10px;width:100%;justify-content:center" onclick="bgAll=!bgAll;render()">${bgAll?'Show fewer':`Show all ${BGS.length}`}</button>
    <div class="tag" style="margin:14px 0 8px">Seasonal · limited</div>
    <div class="bgs">${(()=>{ const se=season(), qs=[...new Set([...Object.keys(S.seasonBg||{}),se.q])].sort(); return qs.map(q=>{ const n=(S.seasonBg||{})[q]||(q===se.q?se.n:0), got=!!(S.seasonBg||{})[q]; return `<button class="bgsw ${S.bg==='s:'+q?'on':''} ${got?'':'lock'}" onclick="setBgSeason('${q}')" title="${got?SEASON_T[n].name:'Earn '+SEASON_GOAL+' XP this season'}">${sw(got?SEASON_BG[n]('ssw'+q):`<g style="filter:grayscale(1) brightness(.45)">${SEASON_BG[n]('ssw'+q)}</g>`)}<small>${got?SEASON_T[n].name:Math.min(99,Math.round(se.xp/SEASON_GOAL*100))+'%'}</small></button>`; }).join(''); })()}</div>
    <div class="help keep" style="margin-top:8px">A new background unlocks every couple of levels. Your next one is at Lv ${next.length?next[0][0].lv:MAXLVL}.</div>
  </div>`;
}
const ringIdxAt = l => { const i=RINGS.findIndex(r=>r.lv===l); return i; };
function ringCss(lvl){ const r=RINGS[S.ring]; if (r && r.lv<=lvl) return r.css; const th=pathTheme(stageOf(lvl),S.evo||{}); return th.key?`linear-gradient(135deg,${th.frame},${th.frame}66)`:'linear-gradient(135deg,#f9ce34,#ee2a7b,#6228d7)'; }
function setRing(i){ const lvl=levelFor(computeXP()); if (i>=0 && (!RINGS[i] || RINGS[i].lv>lvl)){ const gap=RINGS[i].lv-lvl; toast(gap<=2?'Close. Keep going.':gap<=10?'A few levels out.':'Further than you can see.'); return; } if (i<0) delete S.ring; else S.ring=i; commit({skipXp:true}); }
function ringsCard(lvl){ const have=RINGS.filter(r=>r.lv<=lvl).length, nx=RINGS.find(r=>r.lv>lvl);
  return `<div class="card sec"><div class="hdr"><h2>Rings</h2><span class="sub">${have}/${RINGS.length} unlocked${nx?` · next at Lv ${nx.lv}`:''}</span></div>
    <div class="help keep" style="margin-bottom:10px">A new ring unlocks at every level between evolutions. Tap one to wear it around your character.</div>
    <div class="rings"><button class="ringsw ${S.ring==null?'on':''}" onclick="setRing(-1)" title="Path default"><i style="background:linear-gradient(135deg,#f9ce34,#ee2a7b,#6228d7)"></i><small>auto</small></button>${RINGS.map((r,i)=>`<button class="ringsw ${S.ring===i?'on':''} ${r.lv>lvl?'lock':''}" onclick="setRing(${i})" title="${r.name} · Lv ${r.lv}"><i style="background:${r.css}"></i><small>${r.lv>lvl?'Lv '+r.lv:esc(r.name)}</small></button>`).join('')}</div></div>`; }

/* ===================== badges ===================== */
const BADGES = [
  {key:'first',name:'First Step',icon:'🚀',hint:'Log your first day',auto:()=>Object.keys(S.days).some(dayActive)},
  {key:'streak7',name:'One Week Deep',icon:'⚡',hint:'7-day daily streak',auto:()=>Math.max(dailyStreak(),bestDailyStreak())>=7,prog:()=>[Math.max(dailyStreak(),bestDailyStreak()),7]},
  {key:'streak30',name:'On Fire',icon:'🔥',hint:'30-day daily streak',auto:()=>Math.max(dailyStreak(),bestDailyStreak())>=30,prog:()=>[Math.max(dailyStreak(),bestDailyStreak()),30]},
  {key:'review4',name:'Sunday Ritual',icon:'🔁',hint:'4 Sunday reviews in a row',auto:()=>weekStreak(reviewDone)>=4,prog:()=>[weekStreak(reviewDone),4]},
  {key:'gym4',name:'Iron Month',icon:'🏋️',hint:'4 weeks of gym 3×',auto:()=>weekStreak(gymWeek)>=4,prog:()=>[weekStreak(gymWeek),4]},
  {key:'post4',name:'Consistent Poster',icon:'📝',hint:'4 weeks of posting 2×',auto:()=>weekStreak(postWeek)>=4,prog:()=>[weekStreak(postWeek),4]},
  {key:'fullstack',name:'Full Stack Week',icon:'⭐',hint:'Every track ✅ in one Sunday review',auto:()=>Object.keys(S.weeks).some(fullStackWeek)},
  {key:'wins25',name:'Receipts',icon:'🧾',hint:'25 wins logged',auto:()=>S.wins.length>=25,prog:()=>[S.wins.length,25]},
  {key:'kr1',name:'KR Crusher',icon:'🎯',hint:'Hit your first key result',auto:()=>allKRs().some(k=>k.target&&k.current>=k.target)},
  {key:'ef',name:'Emergency Fund',icon:'🛡️',hint:'HYSA hits the 6-month target',auto:()=>bal('ef')>=efTarget(),prog:()=>[bal('ef'),efTarget()]},
  {key:'tax',name:'Tax Master',icon:'📊',hint:'Jan 15 payment logged, buffer funded',auto:()=>S.money.taxPaid.some(p=>p.d>='2027-01-01')},
  {key:'sale',name:'First Sale',icon:'💎',hint:'First paid Datum Grillz order',manual:true},
  {key:'rolled',name:'Rolled Over',icon:'🏦',hint:(ME.employer+" 401(k) lands at "+ME.broker),manual:true},
  {key:'pro',name:'Hired a Pro',icon:'🤝',hint:'CPA engaged before Jan 31',manual:true},
  {key:'friend',name:'Friend Builder',icon:'🫂',hint:'3 people hung out with twice',manual:true},
  {key:'closer',name:'Season Closer',icon:'🏁',hint:'Season review done on time',auto:()=>Object.values(S.quarters).some(q=>q.review?.closed)},
  {key:'milestone',name:'Future Proof',icon:'🗺️',hint:'First 5-year milestone done',auto:()=>S.vision.milestones.some(m=>m.done)},
  {key:'boss1',name:'Boss Slayer',icon:'👹',hint:'Clear your first Boss quest',auto:()=>(S.quests||[]).some(q=>q.done&&q.size==='B')},
  {key:'quests50',name:'Quest Grinder',icon:'🗡️',hint:'50 quests cleared',auto:()=>(S.quests||[]).filter(q=>q.done).length>=50,prog:()=>[(S.quests||[]).filter(q=>q.done).length,50]},
  {key:'s_owl',name:'Night Shift',icon:'🦉',hint:'Ended a bench session after midnight',secret:true,auto:()=>(S.datum?.prototypes||[]).some(p=>(p.log||[]).some(l=>l.kind==='session'&&l.h!=null&&l.h<5))},
  {key:'s_early',name:'First Light',icon:'🌅',hint:'Checked in before 6 am',secret:true,auto:()=>Object.values(S.days).some(d=>d.checkin&&d.checkin.at>='03:00'&&d.checkin.at<'06:00')},
  {key:'s_back',name:'The Comeback',icon:'🪃',hint:'Came back after three or more days away',secret:true,auto:()=>{ const k=Object.keys(S.days).filter(dayActive).sort(); for(let i=1;i<k.length;i++) if(daysBetween(k[i-1],k[i])>=4) return true; return false; }},
  {key:'s_fish',name:'Big Fish',icon:'🐋',hint:'A single check of $10,000 or more landed',secret:true,auto:()=>S.money.checks.some(c=>c.got&&c.amt>=10000&&(c.gotOn||c.d)>='2026-10-05')},
  {key:'s_long',name:'Marathon',icon:'⏳',hint:'One bench session over three hours',secret:true,auto:()=>(S.datum?.prototypes||[]).some(p=>(p.log||[]).some(l=>l.kind==='session'&&(+l.mins||0)>=180))},
];
const BADGE_MYST = {first:'Show up once.',streak7:'Seven sunrises, none skipped.',streak30:'A month without blinking.',review4:'Four Sundays, phone on the table.',gym4:'Iron. Three times. Four weeks.',post4:'Be seen twice a week for a month.',fullstack:'One Sunday where nothing is starving.',wins25:'Twenty-five receipts.',kr1:'Finish one thing you promised the season.',ef:'Six months of breathing room.',tax:'Pay the man in January.',closer:'End a chapter on time.',milestone:'Touch the five-year line.',boss1:'Kill something big.',quests50:'Fifty small fights.'};
function evalBadges(){ const newly=[]; for(const b of BADGES){ if(!b.auto) continue; const ok=b.auto(); if(!S.badges[b.key] && ok){ S.badges[b.key]=TODAY; newly.push(b);} } return newly; }

/* ===================== celebration ===================== */
/* ===================== b247: hit pops — every action shows what it hit ===================== */
let lastGame=null;
// what the game looks like right now: XP, stats, every boss's HP, buffs, chests, gold, season tier
function gameSnap(){ const g={v:1, d:TODAY, xp:computeXP(), st:{}, b:{}, fx:[], ch:0, gold:0, tier:0};
  try { for (const [k] of STATS) g.st[k]=statNow(k); } catch(e){}
  try { const V=vault(); if (V.max) g.b.vault=[Math.round(V.hp),'🏦','Vault','$']; } catch(e){}
  try { const W=wyrm(); if (W.need>1) g.b.wyrm=[Math.round(W.hp),'🐉','Wyrm','$']; } catch(e){}
  try { for (const k of Object.keys(ABOSS)){ const B=aBossState(k); g.b['ab_'+k]=[Math.round(B.hp),B.ic,B.name.replace(/^The /,''),'']; } } catch(e){}
  try { const W=aBoss(); if (W.max) g.b.warden=[Math.round(W.hp),'🗿','Iron Warden','w']; } catch(e){}
  try { for (const c of cardBosses()) g.b['card_'+c.name]=[Math.round(c.bal),c.ic,c.name,'$']; } catch(e){}
  try { g.fx=rpgFx(TODAY).map(f=>[f.id,f.ic,f.n,f.b?1:0]); } catch(e){}
  try { g.ch=chestsWaiting().length; } catch(e){}
  try { if (typeof goldNow==='function') g.gold=goldNow(); if (typeof seasonTrack==='function') g.tier=seasonTrack().tier; } catch(e){}
  return g; }
// the baseline after a load: the snapshot saved with your data (so changes since last time still pop), else now
function gameBase(fresh){ try { const o=S.rpg&&S.rpg.snap; if (!fresh && o && o.v===1 && o.b) return o; } catch(e){} return fresh ? gameSnap() : null; }  // null → the first change only sets the baseline (no pops on a first install)
const fmtHit=(n,u)=>u==='$'?money0(n):u==='w'?Math.round(gShowW(n)).toLocaleString()+' '+gU():Math.round(n).toLocaleString();
function hitDiff(a, b){ const L=[]; let boss=false, crit=false; const sameDay=a.d===b.d;
  if (b.xp<a.xp && sameDay){ hitUndo(); try { SFX.play('undo'); } catch(e){} return; }   // an undo: take back the last hits instead of popping
  const dx=b.xp-a.xp, dg=(b.gold||0)-(a.gold||0); if (dx>0||dg>0) L.push({ic:'✦', t:[dx>0?`+${dx} XP`:'', dg>0?`+${dg} 💰`:''].filter(Boolean).join(' · '), k:'xp'});
  if (sameDay) for (const [k,ic] of STATS) if ((b.st[k]||0)>(a.st[k]||0)) L.push({ic, t:`${k} +${b.st[k]-a.st[k]}`, k:'st'});
  if (a.d.slice(0,7)===b.d.slice(0,7)) for (const [id,v] of Object.entries(b.b)){ const o=a.b[id]; if (!o) continue; const dmg=o[0]-v[0]; if (dmg<=0.5) continue;
    boss=true; const kill=v[0]<=0.5&&o[0]>0.5, big=kill||(v[3]===''&&dmg>=40);
    if (big) crit=true; L.push({ic:kill?'💀':v[1], t:kill?`${v[2]} defeated`:`${v[2]} −${fmtHit(dmg,v[3])}`, k:kill?'kill':big?'crit':'hit'}); }
  const had=new Set(a.fx.map(f=>f[0])), has=new Set(b.fx.map(f=>f[0]));
  if (sameDay) for (const f of a.fx) if (!f[3] && !has.has(f[0])) L.push({ic:'✓', t:`${f[2]} cured`, k:'cure'});
  for (const f of b.fx) if (f[3] && !had.has(f[0]) && a.d===b.d) L.push({ic:f[1], t:f[2], k:'buff'});
  if ((b.ch||0)>(a.ch||0)) L.push({ic:'🎁', t:b.ch-a.ch>1?`${b.ch-a.ch} chests`:'Chest earned', k:'loot'});
  if ((b.tier||0)>(a.tier||0)) L.push({ic:'🏆', t:`Season tier ${b.tier}`, k:'tier'});
  if (!L.length) return;
  hitLog(L); if (window.__quietPop){ window.__quietPop=0; return; } hitShow(L); hitSound(L, dx, dg); hitFly(L, dx); if (boss){ try { sprPlay('hype'); } catch(e){} }
  /* big moments look big: a kill, loot, a season tier, a 100+ XP move or real money in */
  if (L.some(x=>x.k==='kill'||x.k==='tier') || dx>=100 || dg>=50) setTimeout(confetti,200); else if (crit) try { nat('haptic','heavy'); } catch(e){} }
/* b338: game sounds — tiny synth blips (no files). Ambient audio session: the silent switch mutes them and music keeps playing. Settings → Sounds. */
const SFX=(()=>{ let ctx=null; const on=()=>{ try { return localStorage.getItem('tega-sfx')!=='0' && localStorage.getItem('tega-a11y-quiet')!=='1'; } catch(e){ return true; } };
  const ac=()=>{ if (!ctx){ const C=window.AudioContext||window.webkitAudioContext; if (!C) return null; try { if (navigator.audioSession) navigator.audioSession.type='ambient'; } catch(e){} try { ctx=new C(); } catch(e){ return null; } } if (ctx.state==='suspended') ctx.resume().catch(()=>{}); return ctx; };
  const tone=(f,t0,dur,type,vol,f2)=>{ const c=ac(); if (!c) return; const o=c.createOscillator(), g=c.createGain(), t=c.currentTime+t0; o.type=type||'square'; o.frequency.setValueAtTime(f,t); if (f2) o.frequency.exponentialRampToValueAtTime(f2,t+dur); g.gain.setValueAtTime(vol||.05,t); g.gain.exponentialRampToValueAtTime(.0001,t+dur); o.connect(g); g.connect(c.destination); o.start(t); o.stop(t+dur+.03); };
  const P={ xp:()=>{ tone(660,0,.07,'square',.04); tone(990,.06,.1,'square',.04); },
    coin:()=>{ tone(988,0,.06,'square',.05); tone(1319,.06,.2,'square',.05); },
    hit:()=>{ tone(240,0,.13,'sawtooth',.07,90); tone(150,.02,.1,'square',.05,70); },
    crit:()=>{ tone(280,0,.18,'sawtooth',.08,60); tone(1400,.05,.14,'square',.04,500); },
    kill:()=>[523,659,784,1047,1319].forEach((f,i)=>tone(f,i*.09,.18,'square',.06)),
    level:()=>[392,523,659,784,1047].forEach((f,i)=>tone(f,i*.08,.22,'triangle',.09)),
    loot:()=>[784,988,1175,1568].forEach((f,i)=>tone(f,i*.05,.13,'triangle',.06)),
    undo:()=>tone(420,0,.14,'triangle',.04,200),
    fanfare:()=>{ [392,392,392,523,659,784].forEach((f,i)=>tone(f,[0,.12,.24,.36,.6,.84][i],i<3?.1:.3,'square',.07)); [196,262,330].forEach((f,i)=>tone(f,.36+i*.24,.5,'triangle',.08)); },   /* b405: season finale */
    boom:()=>{ tone(90,0,.5,'sawtooth',.12,30); tone(60,.02,.6,'square',.08,25); },
    tick:()=>tone(1200,0,.03,'square',.03),
    whoosh:()=>tone(200,0,.25,'sawtooth',.04,1200) };
  const api={ on, play(k){ if (!on()) return; try { P[k]&&P[k](); } catch(e){} }, set(v){ try { localStorage.setItem('tega-sfx', v?'1':'0'); } catch(e){} if (v) api.play('coin'); }, last:'' };
  const play0=api.play; api.play=k=>{ api.last=k; play0(k); };
  document.addEventListener('pointerdown', ()=>{ if (on()) ac(); }, {once:true, capture:true});   /* iPhone only lets sound start from a tap */
  return api; })();
let tapAt={x:0,y:0,t:0,act:''};
document.addEventListener('pointerdown', e=>{ const el=e.target.closest&&e.target.closest('[onclick]'); tapAt={x:e.clientX, y:e.clientY, t:Date.now(), act:el?el.getAttribute('onclick'):''}; }, true);
function hitFly(L, dx){ if (Date.now()-tapAt.t>2500 || !tapAt.x) return; const big=dx>=50;
  const parts=[...(dx>0?[[`+${dx} XP`,'xp']]:[]), ...L.filter(x=>/^(hit|crit|kill)$/.test(x.k)).slice(0,2).map(x=>[x.k==='kill'?'💀 KO':(x.t.match(/−\S+/)||[''])[0], x.k])];
  parts.forEach(([t,k],i)=>{ if (!t) return; const e=document.createElement('div'); e.className='fly fly-'+k+(big?' big':''); e.textContent=t;
    e.style.left=Math.max(40,Math.min(innerWidth-40,tapAt.x))+'px'; e.style.top=(tapAt.y-10-i*26)+'px'; e.style.animationDelay=(i*.08)+'s'; document.body.appendChild(e); setTimeout(()=>e.remove(),1300); });
  const act=tapAt.act; if (act) requestAnimationFrame(()=>requestAnimationFrame(()=>{ for (const el of document.querySelectorAll('[onclick]')) if (el.getAttribute('onclick')===act){ const t=el.closest('.t3,.check,.hdot,.qrow')||el; t.classList.remove('justdone'); void t.offsetWidth; t.classList.add('justdone'); setTimeout(()=>t.classList.remove('justdone'),700); break; } })); }
function hitSound(L, dx, dg){ const k=L.some(x=>x.k==='kill')?'kill':L.some(x=>x.k==='tier'||x.k==='loot')?'loot':L.some(x=>x.k==='crit')?'crit':L.some(x=>x.k==='hit')?'hit':dg>0?'coin':dx>0?'xp':''; if (k) SFX.play(k); }
function hitLog(L){ const R=R_(), H=(R.hits ||= {}), g=Date.now(); (H[TODAY] ||= []).push(...L.filter(x=>x.k!=='xp').map(x=>({ic:x.ic,t:x.t,k:x.k,g}))); H[TODAY]=H[TODAY].slice(-40); R.hitLast=g;
  for (const k of Object.keys(H)) if (k<addDays(TODAY,-14)) delete H[k]; }
function hitShow(L, tries){ if (hitBusy() && (tries||0)<60){ setTimeout(()=>hitShow(L,(tries||0)+1),500); return; } let box=document.getElementById('hitpop'); if (!box){ box=document.createElement('div'); box.id='hitpop'; box.setAttribute('aria-live','polite'); document.body.appendChild(box); }
  const show=L.slice(0,3), more=L.length-show.length;
  for (const [i,x] of show.entries()){ const e=document.createElement('div'); e.className='hp-i hp-'+x.k; e.style.animationDelay=(i*.12)+'s'; e.innerHTML=`<span>${x.ic}</span><b>${esc(x.t)}</b>`; box.appendChild(e); setTimeout(()=>e.remove(),2800+i*120); }
  if (more>0){ const e=document.createElement('div'); e.className='hp-i hp-more'; e.style.animationDelay=(show.length*.12)+'s'; e.textContent=`+${more} more · see Close the day`; box.appendChild(e); setTimeout(()=>e.remove(),3200); } }
function hitUndo(){ try { const R=R_(), A=(R.hits||{})[TODAY]; if (A && R.hitLast) R.hits[TODAY]=A.filter(x=>x.g!==R.hitLast); R.hitLast=0; } catch(e){} }
// pops wait while a full-screen moment (level-up, chest, sheet) is open
function hitBusy(){ return [...document.querySelectorAll('#lvs, #chestm, #g-sheet, .modal')].some(e=>{ if (!e.getClientRects().length) return false; const c=getComputedStyle(e); return c.display!=='none' && c.visibility!=='hidden' && +c.opacity>.05; }); }
function hitsToday(){ try { return (R_().hits||{})[TODAY]||[]; } catch(e){ return []; } }
function snapshotProgress(){ return { xp:computeXP(), lvl:levelFor(computeXP()), badges:Object.keys(S.badges).length }; }
function celebrateDiff(before){
  const newly = evalBadges();
  const xp = computeXP(), lvl = levelFor(xp);
  if (xp > before.xp) xpChip(xp - before.xp);
  if (newly.length) { newly.forEach(b => toast(b.secret ? `🕵️ Secret badge found: ${b.name}` : `🏆 Badge unlocked: ${b.name}`)); confetti(); }
  if (lvl > before.lvl) { S.lvlAt ||= {}; for (let m=5;m<=MAXLVL;m+=5) if (m>before.lvl && m<=lvl && !S.lvlAt[m]) S.lvlAt[m]=TODAY; }
  if (lvl > before.lvl) { S.lvlSeen=lvl; levelScene(lvl); }
  else if (false) { const ri=ringIdxAt(lvl); toast(lvl>=MAXLVL ? '👑 Level 50 — Apex. Max level.' : lvl%5===0 ? `⬆️ Level ${lvl} — EVOLUTION` : `⬆️ Level ${lvl} · ${titleOf(lvl)}${ri>=0?` — ${RINGS[ri].name} ring${bgIdxAt(lvl)>=0?' + '+BGS[bgIdxAt(lvl)].name+' background':''} unlocked`:''}`); confetti(); }
}
let toastT, toastQ=[];
// toast with one action button (e.g. Undo) — stays 5s
function toastAct(m, lab, fn){ if (window._bulkQuiet) return; let el=document.getElementById('toast-act'); if (!el){ el=document.createElement('div'); el.id='toast-act'; el.className='toast-act'; document.body.appendChild(el); } el.innerHTML=`<span>${esc(m)}</span><button>${esc(lab)}</button>`; el.querySelector('button').onclick=()=>{ el.classList.remove('show'); fn(); }; el.classList.add('show'); clearTimeout(el._t); el._t=setTimeout(()=>el.classList.remove('show'),5000); }
/* b330: one XP toast — every gain shows the same "+N XP · Area" badge in that area's colour; a message that comes with it keeps its words
   and carries the badge (its own "+N XP" text is dropped so the number shows once). */
let _xpChip=null;
function toast(m){ if (window._bulkQuiet) return; const el=document.getElementById('toast'); const fresh=_xpChip && Date.now()-_xpChip.t<900;
  if (fresh) m=String(m).replace(/\s*[·—–-]?\s*\+\s?\d[\d,]*\s*XP\b/,'').trim();
  el.textContent=m; if (fresh) el.insertAdjacentHTML('beforeend',_xpChip.html); el.classList.remove('xp'); el.classList.add('show'); clearTimeout(toastT); toastT=setTimeout(()=>el.classList.remove('show'),2200); }
function xpChip(n){ if (window._bulkQuiet || !(n>0)) return; const a=AREAS.find(x=>x.k===(AREA_VIEW[view]||'')), el=document.getElementById('toast'); if (!el) return;
  const html=`<b class="tx" style="--c:${a?a.c:'#39ff9f'}">+${Math.round(n).toLocaleString('en-US')} XP${a?` · ${esc(a.n.split(' ')[0])}`:''}</b>`; _xpChip={html, t:Date.now()};
  if (el.classList.contains('show') && !el.querySelector('.tx')) { el.insertAdjacentHTML('beforeend',html); return; }
  el.innerHTML=html; el.classList.add('show','xp'); clearTimeout(toastT); toastT=setTimeout(()=>el.classList.remove('show','xp'),1800); }
function toastXp(n){ xpChip(n); }
function confetti(){ const c=document.getElementById('confetti'); const cols=['#8b5cf6','#22d3ee','#fbbf24','#22c55e','#f97316','#ec4899']; for(let i=0;i<60;i++){ const p=document.createElement('i'); p.style.left=Math.random()*100+'vw'; p.style.background=cols[i%cols.length]; p.style.animationDelay=(Math.random()*.4)+'s'; p.style.transform=`rotate(${Math.random()*360}deg)`; c.appendChild(p); setTimeout(()=>p.remove(),2000);} }

