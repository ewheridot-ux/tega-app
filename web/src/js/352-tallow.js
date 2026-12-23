/* ===================== b448: Book One, "The Rota" (docs/story.md). Thirteen scenes for chapter one. A new scene opens after a few real days, never by
   the calendar; closing one early keeps it waiting. Story only: no XP, gold or unlock.
   w = who speaks (N = what happens). c = your two answers, each with what comes back. note = what goes in the notebook. ===================== */
const TALLOW_LAMPS=212;
const CAST={M:['MOTT',null], O:['OTIS BELL','otis'], C:['CONSTANCE PIKE','constance'], B:['BIRDIE TIBBS','birdie']};
const EPS=[
 {t:'Soup', at:'camp', who:'M', l:[
  ['M','Sit. Not that log. That log’s wet.'],
  ['M','Lamplighter, is it? We had one. It’s a bad job. The hours are nights.'],
  ['M','Two hundred and twelve lamps in Tallow. {lamps}. I don’t count them. I just happen to know.'],
  {c:[['What happened to the last one?',[['M','Soup?']]],['What’s in the soup?',[['M','Winter, mostly.']]]]},
  ['M','They won’t take a match, before you try it. Everybody tries it. A Tallow lamp only catches off something you did that day.'],
  ['M','Did, mind. I’ve seen one turn down a very good intention.'],
  ['N','You ask about the last lamplighter again. He is suddenly extremely busy with the spoon.']],
  note:'The last lamplighter is gone, and Mott would rather talk about soup.'},
 {t:'Forty-one and nothing', at:'gym', who:'O', l:[
  ['N','The Arena. Four thousand empty seats, and one old man sweeping them.'],
  ['O','We’re shut! Come back when there’s a... are you the lamp?'],
  ['O','Otis Bell. Forty-one fights, forty-one wins. That’s my statue. That’s my other statue.'],
  ['O','And this is Gerald.'],
  ['N','He is pointing at his left knee.'],
  ['O','Gerald says snow by six.'],
  {c:[['Why is the Arena shut?',[['O','Refurbishment.'],['N','Nothing is being refurbished.']]],['Does the other knee have a name?',[['O','We don’t discuss the other knee.']]]]},
  ['O','If you’re lighting something, light the one over the door. I can’t reach it. I can reach it. I’m busy.']],
  note:'Otis Bell runs the Arena. It’s been shut for years. He says refurbishment.'},
 {t:'Wind', at:'camp', who:'M', l:[
  ['N','You lit the north gate lamp last night. This morning it’s out.'],
  ['M','Wind.'],
  ['N','There’s no wind.'],
  ['M','There was wind.'],
  {c:[['The glass was shut.',[['M','Was it.'],['N','He stirs the pot the other way for a while.']]],['I’ll light it again.',[['M','I’d leave that one. Long walk, for one lamp.']]]]},
  ['M','See that star, low down, over the wall? It’s early tonight.'],
  ['M','Eat something.']],
  note:'Something put out the north gate lamp. It wasn’t wind.'},
 {t:'An invoice', at:'money', who:'C', l:[
  ['N','There’s an envelope under your door. It is an invoice.'],
  ['C','To the lamplighter: use of one street, seven nights, at a halfpenny. Constance Pike, Gilt Ward.'],
  ['C','You’ll want to dispute it. Everyone does. I’ve left a space.'],
  {c:[['Dispute it.',[['C','On what grounds?'],['N','She has a pencil ready. She is having a lovely time.']]],['Pay it.',[['C','...Nobody has ever just paid it.'],['N','She gives you a receipt, and a biscuit, and then a receipt for the biscuit.']]]]},
  ['C','I had the last one on account. Nineteen years, never a day late. Then eleven years late.'],
  ['C','I keep the page open. It’s good practice to keep the page open.'],
  ['N','You can read upside down. The name at the top of the page is Nell Cobb.']],
  note:'Her name was Nell Cobb. She did the round for nineteen years. Constance never closed her account.'},
 {t:'Carrots', at:'camp', who:'M', l:[
  ['N','You say it at the fire. Nell Cobb.'],
  ['M','Who told you that?'],
  {c:[['Constance Pike.',[['M','Did she charge you for it?']]],['Is she dead?',[['M','No.'],['N','That was quick.'],['M','I don’t know. No.']]]]},
  ['M','Long Night, eleven years back. She went out to do the round, and the lamps went off behind her. Street by street. You could stand here and watch it.'],
  ['M','They’ll tell you in town she walked out on us. You’ll hear that a lot.'],
  ['N','You wait for him to say what he thinks.'],
  ['M','There’s carrots in it tonight. I went mad.']],
  note:'On Long Night eleven years ago, every lamp in Tallow went out. The town says Nell walked out. Mott didn’t say he agreed.'},
 {t:'A patient sailor', at:'craft', who:'B', l:[
  ['B','You’re the lamp! I’m Birdie, I do the Gardens. I don’t do the Gardens. Look at them. Don’t look at them.'],
  ['B','Is it Nell? It’s Nell, everyone asks. She ran off with a sailor.'],
  ['N','Tallow is ninety miles from the sea.'],
  ['B','A patient sailor. Or she’s in Brasswick with a new name and a little dog. I’ve heard all of them. I started most of them.'],
  {c:[['Which one is true?',[['N','For a second she doesn’t say anything. You get the feeling this is rare.'],['B','The dog, probably.']]],['Why start them?',[['B','People kept asking what I saw. It goes easier if there’s a dog in it.']]]]},
  ['B','Anyway! Mind the bed. There’s nothing in it, but mind it.'],
  ['N','Her window looks straight down the lane to the north gate.']],
  note:'Birdie has nine stories about Nell. She can see the north gate from her window.'},
 {t:'The bottom line', at:'gym', who:'O', l:[
  ['N','Under the stands there’s a fight board. Forty-one names. Somebody has painted over the bottom line.'],
  ['N','It comes off with a thumbnail. BELL v. HARGREAVE. LONG NIGHT. There’s no result.'],
  ['O','That’s not a fight.'],
  {c:[['It’s got your name on it.',[['O','Called off. Weather.'],['N','You are both standing indoors.']]],['Who’s Hargreave?',[['O','Nobody. Plumber.'],['O','Lovely left hand.']]]]},
  ['O','You can put forty-one and nothing. It’s still true. You can’t lose one you didn’t turn up for.'],
  ['N','He goes and sweeps a row he has already swept.']],
  note:'Otis was meant to fight on Long Night. He never turned up.'},
 {t:'The rota', at:'gym', who:'O', l:[
  ['N','There’s paper stuck to the back of the fight board. A strip, torn down both sides.'],
  ['N','LAMP ROTA. LONG NIGHT. O. BELL, IRON QUARTER, 40 LAMPS.'],
  ['O','You weren’t supposed to clean that well.'],
  ['O','She didn’t use to do it on her own. Has nobody said? There was a rota. Every house took a night.'],
  ['O','Then you’d miss one, and Nell’d cover it, and she’d never say. So you’d miss another one.'],
  ['O','That night it was me. Forty lamps. But I’d done my knee, and there was the fight.'],
  ['O','I didn’t do either. I sat in the ticket office with the door shut.'],
  ['O','I thought, it’s one name off a list.'],
  {c:[['There were other names on it.',[['O','Were there?'],['N','He looks at the torn edges for a long time.']]],['Pick up the other broom.',[['N','You do the row behind his. Neither of you says anything until the end of it.'],['O','You missed a bit.']]]]}],
  note:'There was a rota. The town was meant to light the lamps together. Otis missed his forty that night. The strip is torn on both sides.'},
 {t:'Stirring', at:'camp', who:'M', l:[
  ['M','Otis Bell told you that? Otis?'],
  ['M','Eleven years, and all he’s told me about is his knees.'],
  ['N','You ask who else was on the rota.'],
  ['M','Couldn’t say.'],
  {c:[['Couldn’t, or won’t?',[['M','I’m stirring.']]],['Were you on it?',[['N','The spoon stops.'],['M','I do the fire. I’ve always done the fire.'],['N','Which isn’t what you asked.']]]]},
  ['N','Halfway down the hill you look back. That low star has gone out. He’s on his feet, looking at the place where it was.']],
  note:'Mott won’t say who else was on the rota.'},
 {t:'The kit', at:'gym', who:'O', l:[
  ['O','You’ve met the big fella on the gate, then. The Warden.'],
  ['O','That’s my kit. I took it off that night and stood it by the door and locked up. One morning it was stood somewhere else.'],
  ['O','It still does my training. Every day. Never had a day off, never had a cold. Won’t let anyone past who’s had a bad week.'],
  ['O','I used to think that was a good rule.'],
  {c:[['Have you tried talking to it?',[['O','It said I looked tired.']]],['Do you want it back?',[['O','Gerald wouldn’t get in it.']]]]},
  ['O','Listen. When it’s stood in the gate, don’t give it a perfect night. It loves those. Two good ones and go home. It’s got no answer to that.']],
  note:'The Iron Warden is Otis’s old armour, still training without him. When it bars the gate, play two cards and stop.'},
 {t:'Past two in the morning', at:'gate', who:'N', l:[
  ['N','You light the north gate lamp again, and this time you sit down underneath it.'],
  ['N','Somewhere past two there’s someone in the lane. Slow. One foot heavier than the other.'],
  ['N','You only close your eyes for a second.'],
  ['N','The lamp’s out. The step is empty. There’s a wet ring on the stone, about the size of a bowl.'],
  {c:[['Smell it.',[['N','Carrots.']]],['Go after them.',[['N','The lane forks at the bottom. By the time you get there it’s just a lane.'],['N','Your hand smells of carrots.']]]]},
  ['N','You know exactly one person who makes soup.']],
  note:'Whoever puts out the north gate lamp has a limp, and stopped to eat carrot soup.'},
 {t:'Five bowls', at:'camp', who:'M', l:[
  ['M','Carrots. Right. And who’s had carrots?'],
  ['M','Otis has. Takes it out to the stands so nobody sees him eat. Constance has, she weighs it. Birdie’s had hers and yours.'],
  ['M','The Professor’s still got Tuesday’s. Dulcie Marsh takes two. The other one’s for nobody, she says.'],
  ['M','Five doors. I take it round. I’ve always taken it round.'],
  {c:[['Since when?',[['M','What’s this year?'],['N','You tell him.'],['M','Eleven years, then.']]],['Which of them has a limp?',[['M','At our age? It’s more of a club.']]]]},
  ['N','He puts a sixth bowl in front of you. You’d been about to ask him something.']],
  note:'Five people get Mott’s soup every night. Any of them could have been at the gate. Dulcie Marsh takes a bowl “for nobody”.'},
 {t:'Does that count', at:'gym', who:'O', l:[
  ['N','Dusk. Otis Bell is standing under the lamp over the Arena door with his hands in his pockets.'],
  ['O','I swept the whole place. Properly. It took all day.'],
  ['O','Does that count?'],
  {c:[['Hand him the pole.',[['N','He doesn’t need the pole. He could always reach it. He puts his hand flat on the glass, and it catches.']]],['Let’s find out.',[['N','He puts his hand flat on the glass, and holds his breath, and it catches.']]]]},
  ['O','Ha! Don’t tell anyone. No. Tell everyone. Tell Hargreave.'],
  ['N','You write O. BELL on a clean sheet of paper. It’s the first name on a rota in Tallow for eleven years.'],
  {camp:1},
  ['N','Up at the camp, Mott has already heard. He hands you a bowl.'],
  ['M','One back, then. Five to go.'],
  ['N','You’ve got one strip of paper, with one name on it.'],
  ['N','You never told him there were six.']],
  note:'Otis is back on the rota. And Mott knows how many names were on it.'}];
/* anyone who saw the old opening gets the line it now starts with; the ending needs it */
const EP0_FIRST=[['N','The man at the fire looks up, and for a second his whole face changes.'],['M','You came ba... No. Sorry. My eyes. You’ve got her walk.']];
/* how far the light has got: days you did something real since the story began */
function lampsLit(){ return rpgC('lamps',()=>{ const a=story().ep0||TODAY; let n=0; for (let d=a, i=0; d<=TODAY && i<4000; d=addDays(d,1), i++) if (dayActive(d)) n++; return Math.min(TALLOW_LAMPS,n); }); }
const lampsSay=()=>{ const n=lampsLit(); return n===0?'None lit':n===1?'One lit':n+' lit'; };
/* the next scene waits for a few real days, so it always comes after something you did */
const EP_DAYS=3, EP_GAP=4;
function epWait(){ const s=story(); if (!s.epd) return 0; let n=0; for (let d=addDays(s.epd,1); d<=TODAY; d=addDays(d,1)) if (dayActive(d)) n++; return Math.max(0, EP_DAYS-n, EP_GAP-daysBetween(s.epd,TODAY)); }
function epDue(){ const s=story(), i=s.ep||0; if (i>=EPS.length || !s.seen.open) return -1; try { if (shelterOn()) return -1; } catch(e){} return epWait()===0?i:-1; }
function castPor(k){ const c=CAST[k]; if (!c||!c[1]) return null; const M=MENTORS.find(m=>m.id===c[1]); return M?mentorSprite(M,1).toDataURL():null; }
async function epPlay(i, again){ const E=EPS[i]; if (!E) return; const s=story(), K=window.PXK||{}; if (!K.st_keeper) return toast('The story art is still loading');
  if (!s.ep0){ s.ep0=TODAY; _mVer++; }
  const ok=await STORYX.sceneA({...storyAssets(), scbg:E.at==='camp'?null:E.at==='gate'?K.st_frost:K['area_'+E.at]}, {t:E.t, n:i+1, who:E.who, l:i===0&&!s.seen.open2?EP0_FIRST.concat(E.l):E.l, sub:x=>x.replace('{lamps}',lampsSay()), name:k=>(CAST[k]||[''])[0], por:castPor, sprite:E.who!=='M'&&E.who!=='N'?mentorSprite(MENTORS.find(m=>m.id===CAST[E.who][1]),7):null}, el=>addX(el));
  if (!ok) return; document.getElementById('story5')?.remove();
  if (!again && (s.ep||0)===i){ s.ep=i+1; s.epd=TODAY; _mVer++; commit({skipXp:true}); toast('Added to your notebook'); } else render(); }
/* the notebook: what you know so far, how many lamps are lit, and every scene to read again */
function notebookBody(){ const n=story().ep||0, L=lampsLit(), w=epWait(), due=epDue()>=0, end=n>=EPS.length;
  return `<div class="nbk"><h2 class="g-sh-t">Notebook</h2><p class="nbk-l"><b>${L}</b> of ${TALLOW_LAMPS} lamps lit</p><span class="bar"><b style="width:${Math.max(1,L/TALLOW_LAMPS*100)}%"></b></span>
    ${due?`<button class="btn nbk-go" onclick="gSheetClose();epPlay(${epDue()})">${n?'What happens next':'Go and see Mott'}</button>`:`<p class="nbk-w">${end?'That’s the end of chapter one. Constance Pike has gone very quiet.':w?`The next scene comes after ${w} more day${w===1?'':'s'} with something done.`:'Mott will wait.'}</p>`}
    ${n?`<div class="tag">What you know</div><ol class="nbk-n">${EPS.slice(0,n).map(E=>`<li>${esc(E.note)}</li>`).join('')}</ol><div class="tag">Read again</div><div class="nbk-r">${EPS.slice(0,n).map((E,i)=>`<button class="btn ghost sm" onclick="gSheetClose();epPlay(${i},true)">${i+1}. ${esc(E.t)}</button>`).join('')}</div>`:''}
    <button class="btn ghost sm" onclick="gSheetClose();storyOpening(true)">Watch the opening</button></div>`; }
function notebookOpen(){ gSheetLive(notebookBody); }
