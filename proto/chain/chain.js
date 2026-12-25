/* THE CHAIN. Play up to three cards, in order. A partner next to its partner, or any habit that fires, adds one to the chain. Each card lands times the chain. That is the whole game; habits are how you break it. */
const KINDS=['action','make','money','social','rest','mind'], DOES={action:'hit',make:'hit',money:'block',social:'block',rest:'heal',mind:'heal'}, PAIR={action:'rest',rest:'action',make:'social',social:'make',money:'mind',mind:'money'}, NIGHTS=7, PLAYS=3, SLOTS=5, LMAX=5;
const CLASS={titan:{t:'Your first hit each night lands twice'},maker:{t:'Every card you play is +1 for good'},sage:{t:'One more card every morning'},star:{t:'Partners add 2 to the chain'},monk:{t:'Damage you block hits him back'},tycoon:{t:'Cards you keep grow +3 a night'}};
const PC=n=>25+n*25;
/* n = its level, 1 to 5. Text shows the level's own number */
const HAB={
 early:{n:'Early Riser',t:n=>`First card: chain +${n}`},
 mix:{n:'Balanced Day',t:n=>`Third different kind: chain +${n+1}`},
 track:{n:'One Track Mind',t:n=>`Same kind twice in a row: chain +${n+1}`},
 change:{n:'Spare Change',t:n=>`Cards of 5 or less: chain +${n}`},
 streak:{n:'Streak',t:n=>`A kind you also played last night: chain +${n}`},
 scar:{n:'Scar Tissue',t:n=>`He hurt you last night: start at chain +${n+1}`},
 leg:{n:'Leg Day',t:n=>`Body card: all Body cards +${n+1} for good`},
 craft:{n:'Good Tools',t:n=>`Make card: all Make cards +${n+1} for good`},
 wind:{n:'Second Wind',t:n=>`After a heal, next card +${PC(n)}% of it`},
 lend:{n:'Pay It Forward',t:n=>`After a block, next card +${PC(n)}% of it`},
 encore:{n:'Encore',t:n=>`Last card plays again${n>1?' ×'+n:''}`},
 solo:{n:'Night In',t:n=>`Play just one card: chain +${n*2+2}`},
 copy:{n:'Study Buddy',t:n=>`Mind card: borrows ${PC(n)}% of the power of the card before`},
 chat:{n:'Group Chat',t:n=>`People card: draw ${n} for tomorrow`},
 over:{n:'Overtime',t:n=>`Hits +${n*6}, each costs you 2 health`},
 spill:{n:'Deep Sleep',t:n=>`Healing past full hits him${n>1?' ×'+n:''}`},
 interest:{n:'Interest',t:n=>`Money cards you keep grow +${n*4} a night`},
 big:{n:'Heavy Lift',t:n=>`Cards of 9 or more: chain +${n}`}};
const FOES=[{k:'leak',n:'Gold Slime',t:'Eats one leftover card',hp:70},{k:'warden',n:'Iron Warden',t:'His shield stays up',hp:170},{k:'mind',n:'The Fog',t:'Hides one of your cards',hp:360},{k:'social',n:'Hermit King',t:'Big nights: partners don’t link',hp:700},{k:'hustle',n:'Someday Spider',t:'Hurting you heals him',hp:1300},{k:'you',n:'You, last year',t:'Feeds on your best habit',hp:2600}];
const PAT=['h','h','s','b','h','s','b'], ATK=[13,19,28,42,62,90];
const foeAt=f=>{ const F=FOES[f%6], z=f/6|0; return {...F,hp:Math.round(F.hp*Math.pow(30,z)),atk:Math.round((ATK[f%6])*Math.pow(10,z))}; };
const planOf=(F,rnd)=>PAT.map((a,n)=>({a,v:Math.round(F.atk*(a==='b'?1.9:a==='s'?.7:1+n*.06)*(.92+rnd()*.16))}));
const half=(v,n)=>Math.ceil(v*PC(n)/100);
/* s = {cl, H:{habit:level}, up:{kind:bonus}, last:[kinds last night], hurt, me, max, foe, big, sh, m}. Returns the steps to show, and the totals */
function night(L,s){ const H=s.H, st=[]; let ch=1, hit=0, block=0, me=s.me, sh=(s.sh||0)+(s.m.a==='s'?s.m.v:0), add=0, prev=null, draw=0, first=true, pain=0; const up={...s.up}, seen=new Set(), sh0=sh; const link=(n,h,i)=>{ ch+=n; st.push({t:'chain',h,n,ch,i}); };
 if (H.scar&&s.hurt&&L.length) link(H.scar+1,'scar',0); if (H.solo&&L.length===1) link(H.solo*2+2,'solo',0);
 const Q=L.map((c,i)=>({c,i})); if (H.encore&&Q.length) for (let q=0;q<H.encore;q++) Q.push({c:L[L.length-1],i:L.length-1,again:'encore'});
 for (const {c,i,again} of Q){ const wild=0; if (again) st.push({t:'again',h:again,i}); if (prev&&!again&&PAIR[prev.k]===c.k&&!(s.foe==='social'&&s.big)) link(s.cl==='star'?2:1,'pair',i); if (!again){ if (H.early&&first) link(H.early,'early',i); if (H.track&&prev&&prev.k===c.k) link(H.track+1,'track',i); if (H.streak&&s.last.includes(c.k)) link(H.streak,'streak',i); if (H.mix){ seen.add(c.k); if (seen.size===3) link(H.mix+1,'mix',i); } }
  let p=c.p+(up[c.k]||0); if (H.change&&p<=5) link(H.change,'change',i); if (H.big&&p>=9) link(H.big,'big',i); if (H.copy&&c.k==='mind'&&prev){ const b=half(prev.p+(up[prev.k]||0),H.copy); p+=b; st.push({t:'plus',h:'copy',i,v:b}); } if (add){ p+=add.v; st.push({t:'plus',h:add.h,i,v:add.v}); add=0; }
  const d=DOES[c.k]; if (H.over&&d==='hit'){ p+=H.over*6; pain+=2; me-=2; st.push({t:'plus',h:'over',i,v:H.over*6}); } const times=d==='hit'&&s.cl==='titan'&&!hit&&!again?2:1, v=p*ch;
  for (let q=0;q<times;q++){ if (d==='hit'){ const a=Math.min(sh,v); sh-=a; hit+=v-a; st.push({t:'hit',i,v,through:v-a,ch}); } if (d==='block'){ block+=v; st.push({t:'block',i,v,ch}); } if (d==='heal'){ me+=v; st.push({t:'heal',i,v,ch}); if (H.spill&&me>s.max){ const o=(me-Math.max(s.max,me-v))*H.spill, a=Math.min(sh,o); sh-=a; hit+=o-a; st.push({t:'hit',h:'spill',i,v:o,through:o-a,ch}); } } }
  if (d==='heal'&&H.wind) add={h:'wind',v:half(v,H.wind)}; if (d==='block'&&H.lend) add={h:'lend',v:half(v,H.lend)}; if (c.k==='action'&&H.leg){ up.action=(up.action||0)+H.leg+1; st.push({t:'grow',h:'leg',i}); } if (c.k==='make'&&H.craft){ up.make=(up.make||0)+H.craft+1; st.push({t:'grow',h:'craft',i}); } if (c.k==='social'&&H.chat){ draw+=H.chat; st.push({t:'draw',h:'chat',i}); } if (s.cl==='maker'&&!again) st.push({t:'grow',h:'cls',i,k:'one'}); prev=c; first=false; }
 const atk=s.m.a==='s'?0:s.m.v, stop=Math.min(block,atk), back=s.cl==='monk'?stop:0; return {st,hit,block,atk,stop,hurt:atk-stop,back,me,left:sh,ch,up,draw,kinds:[...new Set(L.map(c=>c.k))]}; }
if (typeof module!=='undefined') module.exports={KINDS,DOES,PAIR,NIGHTS,PLAYS,SLOTS,LMAX,CLASS,HAB,FOES,foeAt,planOf,night};
