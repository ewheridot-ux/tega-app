// b443: what the public build drops and rewords. Every rule must still match something, or the build stops (no silent leftovers).
// rows: remove entries of a table whose source starts with this. text: [pattern, replacement] on the app script, before it is folded.
export const rows = {
  KSRC: /'(?:taxdebt|roth|cush|house|writeoffs|fiport|fiinv|fimonths|ef|tax)',|^\['(?:Modeling|Datum)'|^\['Content','(?:posts:|followers|igfollowers)|datumlessons/,
  PLACES: /^\['(?:Modeling|Content|Datum|Money) ·/,
  BADGES: /key:'(?:sale|rolled|s_owl|s_long)'/,
  LOOT: /Casting sign-in|Call sheet|Bond St|wax stick|Studio 6A/,
};
const AI = ['okrAsk', 'okrSend', 'coachSend', 'tpSend', 'agMoney'];
export const text = [
  // ---- b444 phase 4: AI only with permission; reminders, calendar and Health writing only when turned on; no portrait of the owner
  [/sampleLib = await claude\.use\('sample'\)/, "sampleLib = pubAiGate(await claude.use('sample'))"],
  [/toast\('Deadline added'\);/, "toast('Deadline added'); pubRemindAsk();"],
  [/localStorage\.getItem\('tega-cal'\)!=='off'/g, "localStorage.getItem('tega-cal')==='on'"], [/localStorage\.getItem\('tega-cal'\)==='off'/g, "localStorage.getItem('tega-cal')!=='on'"],
  [/localStorage\.getItem\('tega-hw'\)!=='off'/g, "localStorage.getItem('tega-hw')==='on'"],
  [/Put bookings and deadlines in my iPhone calendar/, 'Put deadlines in my iPhone calendar'],
  [/<div class="row between ss-r acct-src">[\s\S]*?<\/div>/, '', ['accountCard']],
  [/PXL\.idleHD\s*=\s*\{[^}]*\};?/, ''],
  [/Sent — thanks\. I’ll see it next session\./, 'Sent. Thank you.'],
  // where “Tega” meant the player or the app, not the guide (the rest is renamed by config/public-app.json)
  [/'Tega'\s*:\s*'Coach'/g, "'Player':'Coach'"], [/You are Tega's goals coach/g, "You are the player's goals coach"], [/\binto Tega\b/g, 'into Tega.exe'], [/isn\\'t an? Tega\.exe backup/g, 'isn’t a backup from this app'],
  [/'Newcomer':'Tega'/, "'Newcomer':'Player'"], [/>TEGA<\/text>/g, '>XP</text>'], [/Tega Classic/, 'Classic'],
  // ---- AI prompts: about whoever is playing, never about the owner
  [/You are a goals coach for Tega \(([^)]*)\), a 20-something[\s\S]*?getting his finances in order\.\$\{mOutreachMine\(\)\?''[\s\S]*?on set, income\.`\}/, 'You are a goals coach inside a life-planning game ($1). Write for the player described below.', ['okrAsk']],
  [/— the agent living inside Tega\.exe, his life-OS app\. He's a young fashion model[\s\S]*?goes to the tax buffer\)\./, '— the guide living inside Tega.exe, a game built on the player’s real life.', ['coachSend']],
  [/You are Tega's mini-me:[\s\S]*?you're just mini Tega\./, 'You are Tega, a small pixel guide inside the game Tega.exe. Casual, quick, honest, a little funny. Short: 2–5 sentences. If asked, say you are an AI guide.', ['tpSend']],
  [/one per area \(tracks: modeling, grillz=Datum, content, cad, financial, fitness, personal, relationships, learning\)/, 'one per area (tracks: modeling=Gigs, grillz=Projects, content, financial, fitness, personal, relationships, learning)', ['tpSend']],
  [/Days on set, Booked \(\$\), Castings attended, /g, '', ['okrAsk', 'okrSend', 'coachSend']], [/Datum posts, |Datum session days, /g, '', ['okrAsk', 'okrSend', 'coachSend']],
  [/The user is a fashion model \(agency: \$\{ME\.ag\}\) who also has a social life and bills\. Their clients/, 'The user plans work, a social life and bills. Their clients', ['rdPrompt']],
  [/- booking: modeling work — type one of job, option, casting, selftape, fitting, test, digitals, travel;/, '- booking: paid work — type one of job, option, travel;', ['rdPrompt']],
  [/use "datum" for jewelry\/dental\/casting\/wax\/tools\/supplies/, 'use "datum" for tools and supplies', ['receiptFile']], [/a work expense for a model or a grillz maker/, 'a work expense', ['receiptFile']],
  [/Financial independence plan \(Mom's roadmap, \$1\.5M today's \$ by 55\)/, 'Financial independence plan', ['agMoney']],
  [/'(?:Tega|Him): '/g, "'Player: '", ['coachSend', 'tpSend', 'okrSend']],
  [/\b[Hh]e\b/g, 'the player', AI], [/\b[Hh]is\b/g, 'the player’s', AI], [/\bhim(?:self)?\b/g, 'the player', AI],
  // ---- money
  [/raw\.acct\|\|'BofA'/, "raw.acct||'Cash'"],
  [/Mom[’']s FI plan/g, 'FI plan'], [/Mom[’']s milestones/g, 'milestones'], [/ \(Mom[’']s roadmap\)/g, ''], [/Mom[’']s roadmap — [^`'"]*/g, 'Your plan', ['fiGoal2027']],
  [/Discover \+ Savor paid to \$0/g, 'Credit cards paid to $0'], [/'BofA','Capital One Savor','Discover','Cash'/g, "...new Set(B.txns.map(t=>t.acct).filter(Boolean)),'Cash'"], [/'Capital One Savor'/g, "'Capital One'"], [/\/savor\|cap/g, '/cap'],
  [/Savor:'stinger', ?Discover:'drake'/g, "cardA:'stinger',cardB:'drake'"], [/The Stinger/g, 'The Scorpion'], [/The Orange Drake/g, 'The Drake'],
  [/Amounts pulled from your Gmail bills and Bank of America on Oct 8\./, 'Add each bill once.'], [/when the payment shows up in the bank feed/g, 'when a matching payment is in your spending'],
  [/Modeling check expected/g, 'Check expected'], [/Modeling paid since/g, 'Work paid since'],
  [/agency:'🧾 Agency fees · taken from checks', airport:'🛫 Ride home → ORD', nyride:'🚕 NYC ride → LGA \/ hotel', eats:'🍜 Uber Eats \(NY\)', transit:'🚇 NY transit fare', lodging:'🏨 NY hotel \/ motel', ride:'🚗 Uber \/ Lyft \(other\)', datum:'◆ Datum — tools & supplies', test:'📸 Test shoots · photographer'/, "agency:'🧾 Fees taken from checks', airport:'🛫 Airport rides', nyride:'🚕 Rides while traveling', eats:'🍜 Meals while traveling', transit:'🚇 Transit', lodging:'🏨 Hotels', ride:'🚗 Rides', datum:'🛠️ Tools & supplies', test:'📸 Photos & portfolio'"],
  [/DATUM\|GRILL/g, 'SHOP'], [/CASTING HOUSE\|CASTING CO\|/g, ''],
  // ---- talents, titles, reviews
  [/casting days/g, 'pitch days'], [/travel, casting and set days/g, 'travel, pitch and work days'], [/Travel, casting & set days/g, 'Travel, pitch & work days'], [/Datum days/g, 'Project days'], [/Datum day\b/g, 'Project day'], [/No Datum in 5 days/g, 'No project time in 5 days'],
  [/How often castings turn into bookings/g, 'How often pitches turn into bookings'], [/castings & fittings/g, 'pitches'], [/self-tapes sent/g, 'samples sent'], [/Datum sketches linked/g, 'project sketches'], [/dollars of Datum revenue/g, 'dollars of project revenue'],
  [/'First Casting'/g, "'First Pitch'"], [/'Ten Castings'/g, "'Ten Pitches'"], [/First piece sent to casting/g, 'First piece sent out'], [/First Datum order/g, 'First order'], [/First Datum sale delivered/g, 'First sale delivered'], [/Castings & tests/g, 'Pitches'], [/days you call home/g, 'days you call family'],
  [/Datum road sessions?/g, 'project session on the road'], [/Datum on the road/g, 'Projects on the road'], [/Datum session days/g, 'project days'], [/Datum clientele/g, 'Your customers'], [/your first Datum piece/g, 'your first piece'], [/\}<\/b> castings/g, '}</b> pitches'],
  [/one datum road session\. sketch counts\./g, 'one small session. sketching counts.'], [/datum is a jewelry brand not a note/g, 'a project is a thing you make, not a note'], [/the grillz said “who\?”/g, 'the project said “who?”'],
  [/the grillz won’t cast themselves\. I checked\./, 'it won’t build itself. I checked.'], [/nobody’s coming to make the grillz\./, 'nobody’s coming to make it for you.'], [/bars green\. datum real\./, 'bars green. it’s real.'], [/grillz by december\. lock in\./, 'one small step. lock in.'],
  [/same 32% tax/, 'same rules'], [/uber to ORD = write-off\. uber to the function = lesson\./, 'write it down. future you says thanks.'], [/ORD or LGA\? log it either way\./, 'big day or small day? log it.'],
  [/'Hundred Castings'/g, "'Hundred Pitches'"], [/'Datum Craft'/g, "'Making Things'"], [/`Datum Phase /g, '`Phase '], [/'Datum sessions'/g, "'project sessions'"], [/'Call Home'/g, "'Call Family'"], [/◆ Mirrors Datum → Money; change it there\./g, 'Added from a project.'], [/([{,])Casting:2/g, '$1Pitch:2'],
  [/'Bench session'/g, "'Project session'"], [/Bench session, timer on/g, 'Project session'], [/`Bench session · /g, '`Session · '], [/'Bench sessions/g, "'Project sessions"], [/Bench hours, Project days/g, 'Project hours and days'], [/'Call mom'/g, "'Call family'"],
  // ---- learning, art, gym
  [/\{id:'datum',name:'Datum craft',icon:'◆',kind:'datum'\},/, ''], [/grillz & jewelry references/, 'references'], [/This is the Datum one\. A grill only looks right/, 'Form matters most here. A drawing only looks right'], [/the two that matter for Datum/, 'the two that matter most'], [/Recommended for modeling — /, ''],
  [/Datum design link/g, 'Project link'], [/Not a Datum design/g, 'Not for a project'], [/◆ Datum design · no piece yet/g, '🛠️ For a project'], [/Linked to Datum/g, 'Linked to a project'], [/◆ Datum\b/g, '🛠️ Projects'],
  [/6-top grillz/g, 'caps'], [/Self-tape sent/g, 'Sample sent'], [/edit Datum photos/g, 'clear my inbox'], [/When is my next shoot\?/g, 'What’s due this week?'], [/Push Datum harder/g, 'Push my project'], [/I want Datum to be the big one/g, 'I want my project to be the big one'], [/make modeling more about new clients/g, 'make work more about new clients'], [/💎 Datum books/g, '💎 Project books'], [/\+ Datum sales/g, '+ Project sales'],
  [/!\/chicago\|chi\\b\|il\\b\/i\.test\([^)]*\)/g, 'true'],
  // ---- words the app matches on, and plain labels
  [/ if \(\/\^castings\/\.test\(src\)\) return \/casting\|fitting\|self-\?tape\/\.test\(l\);/g, ''],
  [/\bdatum(?= (?:posts|session)|\|| \.\*)/g, 'project'], [/datum-\$\{/g, 'project-${'], [/\|grillz\|/g, '|'], [/casting\|/g, 'pitch|'], [/\bcastings attended/g, 'pitches sent'], [/modeling income/g, 'gig income'], [/\|self\[\\s-\]\?tape/g, ''],
  [/(['"`>])Modeling(['"`<])/g, '$1Gigs$2'], [/(['"`>])Datum(['"`<])/g, '$1Projects$2'], [/(['"`])Castings?\1/g, '$1Pitch$1'], [/(['"`])Self-[Tt]apes?\1/g, '$1Sample$1'],
];
