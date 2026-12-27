/* ===================== b458: the rest of the app, speaking the Clash. Camp shows who he is, the colours you're bringing and which combo is one real thing away. ===================== */
const K6H={body:'#dc4338',rest:'#8a5ad8',mind:'#2f9ad8',work:'#e6842a',money:'#2fae58',people:'#dc4aa8'}, K6RING=K6E.KS;
/* six colours everywhere: making things and working are one */
PC_T.work=PC_T.make; T3C.work=T3C.make; BADGES3.Iwork=BADGES3.Imake; BADGES3.Dwork=BADGES3.Dmake; Object.assign(T3N,{action:'Body',make:'Work',social:'People'}); Object.assign(PC_AREA,{action:'Body',make:'Work'});
function k6Sym(k,s){ return `<i class="k6s" style="background:${K6H[k]}${s?`;width:${s}px;height:${s}px`:''}"><img src="${BADGES3['I'+K6T[k]]}" alt="${K6E.KNAME[k]}"></i>`; }

/* tonight, once per change: him, what you open with, the combos you hold, and what each open thing would add */
tnNow=function(){ return rpgC('k6now:'+TODAY,()=>{ let B; try { B=wkBoss(); } catch(e){ return null; } if (!B||B.none||!B.P3||!B.live) return null; const F=K6E.FOES[k6Foe(B)], o={B,F,by:{},best:{ids:[]}}; if (B.dead||B.turned) return {...o,done:B.dead?'dead':'played'};
  const L=k6Cards(B), real=L.filter(c=>!c.old), H=L.slice(0,5+(clNow()==='sage'?1:0)), KS=new Set(H.map(c=>c.k)), W=K6E.WS.filter(w=>K6E.WORD[w].every(k=>KS.has(k)));
  for (const t of campTodos().filter(t=>!t.done)){ const c=tnCard(t,B.w); if (!c) continue; const k=K6C[c.t3], w=K6E.WS.filter(w=>K6E.WORD[w].includes(k)&&!W.includes(w)&&K6E.WORD[w].every(x=>x===k||KS.has(x))); o.by[t.id]={k,w,p:k6Num(c,grNow())}; if (w.length&&o.best.ids.length<2) o.best.ids.push(t.id); }
  const near=Object.values(o.by).find(x=>x.w.length); return {...o,H,real,W,near,me:k6Me(B),full:k6Full(B)}; }); };
tnSort=function(T){ const N=tnNow(); if (!N||N.done) return T; const r=t=>{ const x=N.by[t.id]; return x?(x.w.length?100:0)+x.p:0; }; return T.map((t,i)=>[t,r(t),i]).sort((a,b)=>b[1]-a[1]||a[2]-b[2]).map(x=>x[0]); };
tnTag=function(c,id){ const N=tnNow(), x=N&&!N.done&&N.by[id]; if (!x||!x.w.length) return; c.classList.add('tn-pick'); const b=document.createElement('b'); b.className='tn-tag'; b.textContent=x.w[0].toUpperCase(); c.appendChild(b); };
tnMount=function(host){ const N=tnNow(); if (!N) return; const el=document.createElement('button'); el.className='tn5 k6t'; el.onclick=()=>tnOpen(); const B=N.B, nm=esc(vilShort(B));
  if (N.done){ el.classList.add('done'); el.innerHTML=N.done==='dead'?`<span class="tn-m"><b>${nm.toUpperCase()} IS BEATEN</b><em>A new villain comes Monday</em></span>`:`<span class="tn-m"><b>${B.left>0?'BACK TOMORROW':'THE WEEK IS OVER'}</b><em>${nm} has ${Math.round(B.hp)} of ${Math.round(B.max)} left</em></span>`; host.appendChild(el); return; }
  const H=N.H, was=_tnLast&&_tnLast.d===TODAY&&_tnLast.w===B.w&&Array.isArray(_tnLast.v)?_tnLast.v:null, fresh=was?H.filter(c=>c.today&&!was.includes(c.key)):[], n=N.real.filter(c=>c.today).length, gd=N.real.filter(c=>c.gold).length;
  el.innerHTML=`<span class="tn-m"><b>${esc(N.F.t).toUpperCase()}</b>${N.W.length?`<i class="ok">${N.W.slice(0,3).join(' + ')} ready</i>`:N.near?`<i>${K6E.KNAME[N.near.k]} gives you ${N.near.w[0]}</i>`:'<i>No combo yet</i>'}<em>${gd?`<q>${gd} GOLD</q> `:''}${n?`${n} card${n===1?'':'s'} from today`:'Nothing from today yet'}</em></span><span class="tn-n"><span class="tn-h">${H.slice().sort((a,b)=>K6RING.indexOf(a.k)-K6RING.indexOf(b.k)).map(c=>`<i class="${fresh.includes(c)?'new':''} ${c.old?'old':''} ${c.gold?'gd':''}" style="--t:${K6H[c.k]}"><img src="${BADGES3['I'+K6T[c.k]]}" alt=""></i>`).join('')}</span><span class="k6hp"><u style="width:${N.me/k6Mhp(B)*100}%"></u><b>YOU ${N.me}</b></span></span>`;
  el.setAttribute('aria-label',`${nm}: ${N.F.t}. ${N.W.length?N.W.join(', ')+' ready':''}. Your health ${N.me} of ${k6Mhp(B)}`); host.appendChild(el); tnSeen(H.map(c=>c.key),B.w);
  if (fresh.length){ setTimeout(()=>{ if (!el.isConnected) return; el.classList.add('hit'); const p=document.createElement('strong'); p.className='tn-up'; const w=N.W.find(w=>fresh.some(c=>K6E.WORD[w].includes(c.k))); p.textContent=w?w.toUpperCase()+' READY':'NEW CARD'; el.appendChild(p); setTimeout(()=>p.remove(),1500); try { SFX.play('hit'); hapHit('hit'); } catch(e){} },120); } };
/* him, close up: how he fights, what his cards are weak to, and how the week has gone */
tnOpen=function(){ const N=tnNow(); if (!N){ toast('A new villain comes Monday.'); return; } const B=N.B, F=N.F, wd=d=>parseD(d).toLocaleDateString('en-US',{weekday:'short'}).toUpperCase(), n={}; for (const c of F.c) for (const x of c[3]){ const k={b:'body',r:'rest',m:'mind',w:'work',k:'money',p:'people'}[x]; n[k]=(n[k]||0)+1; } const weak=Object.keys(n).sort((a,b)=>n[b]-n[a]).slice(0,2), rows=[], G=q5Quests(B.w);
  for (let d=B.m; d<=B.end; d=addDays(d,1)){ const t=(B.n3||{})[d], hit=Math.round(B.plays.filter(p=>p.on===d).reduce((a,p)=>a+p.real,0)), g=(t&&t.p||[]).filter(k=>/^gold\|/.test(k)).length; if (d>TODAY||!t) continue; rows.push(`<div class="tnw past"><span class="tnw-d"><b>${d===TODAY?'TODAY':wd(d)}</b></span><span class="tnw-m"><b>${t?(hit?`You took off ${hit}`:'He held you off'):'Not played'}</b>${g?`<em>${g===1?'A goal card':g+' goal cards'} landed</em>`:t&&t.k&&t.k.ko?'<em>He knocked you down</em>':''}</span></div>`); }
  gSheet(`<div class="k6v"><img src="${bigStill(B.k)}" alt=""><div><h2 class="g-sh-t">${esc(B.n)}</h2><div class="k6bar"><u style="width:${B.hp/B.max*100}%"></u><b>${Math.round(B.hp)}/${Math.round(B.max)}</b></div></div></div><div class="k6r"><p><b>${esc(F.t)}</b></p><p><b>${F.pw[0]}</b> ${F.pw[1]}</p><p>${weak.map(k=>k6Sym(k)).join('')} count double most often</p></div>${G.length&&!N.done?`<h3 class="k6h">Goals this week</h3>${G.map(q5Row).join('')}`:''}${rows.length?`<h3 class="k6h">This week</h3><div class="tnw-l">${rows.join('')}</div>`:''}${N.done?'':'<button class="btn" onclick="gSheetClose();vsFight()">FIGHT</button>'}`); };
/* a weekly goal turns into a gold card in your hand */
q5Row=function(q){ const st=k6GoldSt(THIS_WEEK,q.id); return `<button class="q5-r ${q.done?'ok':''}" onclick="gSheetClose();q5Go()"><i>${f3Ico('star',q.done?'#ffbe3a':'#8a7aa0',22)}</i><span><b>${esc(q5Short(q.text,60))}</b><em>${st==='played'?'Played':st==='hand'?'Gold card in your hand':q.n!=null?`${Math.min(q.t,Math.floor(q.n*10)/10)} of ${q.t}`:'Finish it for a gold card'}</em></span></button>`; };

/* the class says its one ability, always on */
for (const [k,p] of Object.entries({titan:'Haymaker',maker:'Masterwork',sage:'Foresight',star:'Spotlight',monk:'Stillness',tycoon:'Compound'})) Object.assign(CLS[k],{p,t:K6E.CLASS[k]});
CL_PERK.splice(0,4,'Its ability','Its relic','3 more health every night','Its own cards +2');
for (const [id,t] of Object.entries({belt:'Strong smashes two of his cards',quill:'Skill also draws a card',purse:'Paid also heals you 4',spot:'Team hits half again as hard',banner:'Your first Work card each night counts double',hearth:'After a night off, your first card counts double',seed:'You start each night with one more card',sundial:'You open every clash',seal:'Give takes his last two cards',twin:'Two of a color in a row: +3',lamp:'One of his cards is always face up',bowl:'Rest cards heal twice as much'})){ const R=RLX.find(r=>r.id===id); if (R) R.t=t; }

/* last year's you: his cards are things you really did, with your pictures and your dates */
const _champOpenK=champOpen;
champOpen=async function(Y){ Y=Y&&Y.sp?Y:null; if (!k6On(TODAY)) return _champOpenK(Y); const sp=Y?Y.sp:champSplit(); if (!sp) return toast('He needs a few weeks of your days first'); const R=R_(), rec=(R.champ ||= {n:0,w:0}), seed='c'+rec.n+TODAY, C=champCorners(), mix=(L,s)=>[...L].filter(e=>!dkSkip(e)).sort((a,b)=>hashN(a.d+a.l+s)-hashN(b.d+b.l+s)), kinds=new Set(), his=[];
  for (const e of mix(sp.he,seed)){ const k=kindKey(e); if (kinds.has(k)) continue; kinds.add(k); const c=k6Card({...e,key:'he|'+e.d+e.l},null), i=K6RING.indexOf(c.k); his.push([c.n,0,Math.min(8,c.p),K6WK[(i+2)%6]+K6WK[(i+4)%6],{t3:c.t3,rar:c.rar||cardRar(e),l:e.l,kind:e.kind,area:e.area,d:e.d,mine:1}]); if (his.length>=8) break; }
  const deck=mix(sp.me,'m'+seed).slice(0,46).map((e,i)=>k6Card({...e,key:'me|'+i,rar:cardRar(e)},grNow())); if (Y) Y.gold.forEach((c,i)=>deck.splice(Math.min(deck.length,i*6),0,k6GoldCard(c,.08))); const Yn=k6Info(THIS_WEEK), full=Math.max(30,Math.round(k6NightWorth(Yn)*2.6)-3*C.me.length), B={k:'you',n:'You, '+sp.name,ctx:{kind:'you',id:seed},m:TODAY,end:TODAY,n3:{},deck:[],hp:full,max:full,live:true};
  K6.open(B,{name:Y?'You, last year':'You, '+sp.name,long:1,win:'',start:()=>{ const X=K6E.start({f:'you',cl:clNow()||'',rl:(()=>{ try { return relicsFor(THIS_WEEK); } catch(e){ return []; } })(),deck,hp:K6E.T.mhp,max:K6E.T.mhp,fhp:full,fmax:full,fl:flHit(),lift:Yn.s-4.3+1,his,clashes:99}); X.base={d:0,p:[],cb:0}; X.mult=1; return X; },save:X=>{ if (!X.over) return; rec.n++; if (X.over===1) rec.w++; rec.d=TODAY; if (Y){ (R.chY ||= {})[Y.y]=TODAY; if (X.over===1) finKill('yb',Y.y); } _mVer++; commit({skipXp:true}); }}); };
const K6WK=['b','r','m','w','k','p'];

rulesOpen=function(){ const P=RULES; gSheet(plHead('library','THE RULES','Your real life is the deck. Your goals are the quests. The bosses are the fights.')+`<div class="cf rules pl-b td1"><ol class="ru-l">
      <li><b>Do something real, get a card.</b> Today’s cards are dealt first tonight. Each one is played once.</li>
      <li><b>Get past his total.</b> Then he has to answer. Whoever stops or runs out takes the hit.</li>
      <li><b>Every card makes the hit bigger,</b> for both of you.</li>
      <li><b>Colors do things.</b> ${K6RING.map(k=>`${k6Sym(k)} ${K6E.VERB[k]}`).join(', ')}.</li>
      <li><b>Two cards that fit are a combo.</b> ${K6E.WS.map(w=>`${k6Sym(K6E.WORD[w][0])}${k6Sym(K6E.WORD[w][1])} <b>${w}</b> ${K6E.WSAY[w]}`).join('. ')}.</li>
      <li><b>His weak colors count double.</b> They’re printed on his last card.</li>
      <li><b>Fight until you’re out of cards.</b> Or leave and keep the rest for tomorrow. His health and yours last the week. Sleep, rest and recovery bring yours back faster.</li>
      <li><b>A finished goal is a gold card.</b> It fits any color and takes ${Math.round(P.k6Goal*100)}% off him when it lands. Keep it until you want it.</li>
      <li><b>Your streak is a flame.</b> ${FLAME.slice(1).map(([n],i)=>`${n} days: +${i+1}`).join(', ')} to every hit you land. Miss a day and it only drops one step.</li>
      <li><b>Beat villains in a row</b> and you get 2 more health for each, up to 10.</li>
      <li><b>Cards grow the more you do them:</b> + at 7, ++ at 21, ★ at 66.</li>
      <li><b>Class, stats and clothes make cards stronger.</b> Switch class any day from level ${P.clLv}.</li>
      <li><b>Season goals are gold cards for the season boss,</b> year goals for the last one: you, last year.</li>
      <li><b>You never lose what you built.</b> XP, level, stats and cards only go up.</li>
    </ol></div>`); };
