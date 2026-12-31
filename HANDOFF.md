# HANDOFF — read this first, then RULES.md, then CLAUDE.md
Updated Tue Dec 29, 2026, 1:36am, after b477 shipped. Replace this file each time; never let it grow past one page. The repo is public: no names, amounts or keys here.

## Goal
Tega.exe: real life is the deck, goals are the quests, bosses are the fights. Theme "Take It Back": last year's you runs the town. The user wants finished work to look at, in short plain replies, and wants us to think ahead.

## Where things are
- **On the phone:** b477 (sent Dec 29, 1:34am). Branch `game-first` holds the same app; work there. `main` = a new iPhone build, only with a yes.
- **Preview for the user:** artifact "Tega.exe preview", slug `98576c67-3706-4be8-9adf-5c118fcb540a`. Build: `python3 proto/preview/build.py DIR`. Its JUMP tab opens any moment. Always give the link when there is something to look at.
- **Art:** branch `art-places`. PixelLab refills about Jan 1-2. Retro Diffusion is new (Dec 28): `scripts/retro.py` + `.github/workflows/retro.yml` run `ci/retro/plan.json` when `ci/run-retro` is pushed there; it prices everything first and stops at the plan's `max`. Key = GitHub secret RETRO_DIFFUSION_KEY (works). The eight pictures cost $0 of balance: the Starter plan covered them (94% of the month left on Dec 28).

## Done Dec 28, on the phone since b477
**b472** (`js/379-feel.js`): no blackout on redraw (`tests/blink.mjs`), one name for the last villain ("You, last year"), Today's bottom, cut-off words.
**b473, picked by the user:**
- **Card designs, all twelve** (`js/380-skins.js`, one painter for the app and the Clash). Free on the level road: Barbell 6, Town lights 9, Six strings 13, Wax 17, Contact sheet 21. Won: Webbed (Spider), Sprung a leak (Leak), Two years (last year's you). Redone: Gold card, Gilded, Noir.
- **Card backs, all redone** in Retro Diffusion; each season's back is its boss. New on the road: The map 11, The vault 19, Both of you 27 (drawn from the player's own look).
- **The level road rebuilt** (`js/377-road.js`): ten painted lands, each with its own steps, stands and gate; dye jars, badges, chests, painted hits. Art = `art/pxr.js`, built by `scripts/pxr.py DIR` from `sprites/rd/` on `art-places`.
- **Last year's you is your shadow** (`js/381-him.js`): your own look, no light, blank white eyes, white edge, smoke. The user's words: the feeling of an evil double. Always drawn from the player's look; takes no scene light (`himSrc`).

**b474 (Dec 28, from the user's list of 17 and "yes, then continue with the rest"):**
- **Card backs, all 11 redone** in Retro Diffusion: `cc_*` on `art-places`, thin line added by `scripts/pxr.py`. One big subject from an edge, calm color. "Both of you" = the player small, their shadow leaning over (`himBack`), on the picked B build (`bb_*`, `bh_*` in pxr.js) in their body, skin and hair color; never the old big-head body on new art. The first smoke figure looked like someone else's character and was thrown out.
- **DONE plays in the camp** (`js/382-done.js`): the card burns in the fire, you throw your class's move, he shows in the smoke and is hit. Habits: a spark and a hop.
- **Tidy** (`js/383-tidy.js`): drawn crosses and plus signs, empty zeros hidden, long lists 40 at a time, one "!" on the Map, only waiting places under it, season and year villain as one strip (Week keeps the poster), gym photos in the app's colors, goal pictures follow the goal's words.

**b476 (Dec 28, the user's 29 picks): every tool page is new** (`js/384-tools.js`, `css/100-tools.css`). `TPG['place.tool']` = the question, `top()` = the picked layout from real data, `old` = what the old parts are now called. Each old part is one row that opens (`tpFold`), so nothing was lost. Bookings: next job, then the calendar (their ask), then the list. Review, Learning goals and Lookbook are pages of their own now. **Card looks rebuilt** (`js/385-looks.js`): what you use now, new this season, Fronts / Backs apart, even rows.
**b477: the player redrawn on the picked B build (the man).** Six figures (`nb_m_*`) and six moves (`mm_*`, `mv_punch2`) in Retro Diffusion on `art-places`; `scripts/newme.py DIR` finds skin and eyes, scales to the Marshal's height, tracks the head, fits all 85 hairstyles, hats and marks, writes `art/pxhero.js`. Drawn by `figN` in 363. Every old choice works. Last year's you and "Both of you" use it by themselves.

## THE OPEN ROAD (Dec 29, the user's pick): the weekly journey to the boss
- **Why:** bosses fell too fast, and things unrelated to the villain's goals helped too much. **Decided by the user:** he is LOCKED until you reach him; an open road you explore any way you like; "more immersive gameplay in that space".
- **Rough version built, NOT in the app:** `proto/open/` (artifact "The Open Road", slug `bcf1f80a-3d89-408b-b6c1-11db1975918a`). Four painted lands. Each finished goal of his = one key = one gate, your choice which. Things to do: light the lamps, fish (dock and boat), break ore, cook, play the guitar, dig up his pages by sound, sneak past his watchmen, a weekend merchant. Real clock; rain, weekend and goals are test switches in the map. What you gather helps the fight: pages show his cards, meals are health.
- **The user's notes, Dec 29, 10:13pm ("YES YES BETTER"):** likes the lantern light, watchmen, and people you can meet and do things for. Too small: pull back, much more room to roam and more to do. Opening the map must take less than a goal; goals are for the boss or a guard fight. No guitar. Everything on the road must be part of the game and feed the boss fight; it doesn't have to be cards. Wants variations and a more cohesive idea. **Pitched in words, waiting for the pick; next is still pictures only, no animation.**
- **Picked Dec 29, 11:13pm:** the camera is wide while you travel and moves in to talk, sneak or fight. Any real thing opens more map; one of his goals = a captain fight; captains beaten = his door. What you took from him is missing in the boss fight. **Helping people is a hidden extra (an easter egg): it helps, it is never the main way to win, and the app never points to it.** They also asked for real gameplay ideas; four pitched in words (light, break in, hold the land, climb), the light recommended. Waiting for the pick, then still pictures. Not answered: whether the boss fight itself stays cards (assumed yes).
- **Dec 30, 1:59pm: they like HOLD YOUR GROUND best** (fortify what you freed; keep fighting a boss you already beat, because beating him once doesn't finish that area's goals). Light and break in = the gameplay they meant, but goals must feed the game more directly. Pitched back in words, waiting: seven lands = the seven places of Take It Back; a real thing = a card you can build into that land; he raids only while you play; a loss cracks a wall, never takes land; a finished goal = a captain fight; each win pushes him to a deeper stronghold; gone for the season only when that area's goals are done. Three raid versions offered: on foot (recommended), set it up, push the line. Would change the rulebook's Take It Back (a full place is finished for the year today).
- **Dec 30, 3:31pm: "the cards have too many functions now, maybe different card types have different functions".** Pitched, waiting: every card has ONE job, set by where it came from. Everyday things = build cards (only placed on the land; each one placed also lights the ground around it, so nothing else opens the map). Steps toward his goals = fight cards (only for captains and the boss, kept until he falls). A finished goal = a gold card (calls out a captain). This also fixes the first complaint: unrelated things can no longer hurt him. The other split offered: by kind of activity. Raids on foot unless they say otherwise.
- **Dec 30, 3:35pm: the build/fight/gold split is TURNED DOWN: too many card types is confusing, and it must line up with the classes.** Pitched back, waiting: no new card types. Cards keep their six kinds (one per class) and are only for fights. Building is not a card: each real thing also gives one build, and your class decides what you build best.
- **Dec 30, 5:03pm: YES to:** do something real, get a card (fights only, the six kinds as they are) and a build (Titan walls, Sage towers, Maker gates and machines, Monk healing fires, Star helpers, Tycoon storehouses; everyone builds all six, your class builds its own stronger). Only his finished goals open captain fights; captains beaten = him. Raids on foot. He comes back until that land's goals are done.
- **Still pictures shown Dec 30, waiting for the pick:** A from above (`jr_t_a`, `jr_r_a`), B from the side (`jr_t_b2`, `jr_r_b`), C from behind (`jr_t_c2`, `jr_r_c`), on `art-places`. A recommended. 61% of the month's art credits left. Nothing animated until they pick.
- **Dec 30, 7:22pm: picked A, from above.** They asked how each weekly boss's own place looks. Six more stills shown, waiting for notes (`jl_fog leak hermit algo golem spider` on `art-places`; the Warden's is `jr_t_a`). Each land differs in shape, color, how you get around and how he raids, and none names a job, so it works for any player. The week's villain decides whose land the week is in. 52% of the month's art credits left. Next: stills of the close view and of building a camp, in versions.
- **Dec 30, 8:16pm, the user: NOT seven separate lands. ONE connected land with a section per villain; you unlock parts of the map.** The seven land pictures are now the looks of the sections. Three world shapes shown, waiting for the pick: 1 home in the middle (`jw_a`, recommended: any boss can be next), 2 the climb (`jw_b`), 3 the island (`jw_c`), and the border of two sections with a locked one (`jw_edge`). Last year's you sits in the castle. Also asked: should this land become the app's Map, so there is only one map (inside each section stand its place's pages). 46% of the month's art credits left.
- **Dec 30, 9:05pm: picked THE ISLAND (`jw_c`).** The Algorithm's section (tower of screens) is TURNED DOWN: too specific to a content creator. Three replacements shown, waiting: the fair that never closes (`js_fair`, recommended), the town where all is the same (`js_copy`), the garden that puts you to sleep (`js_bloom`). Also asked: a new name for him that isn't about media. Island must be redrawn with the picked section. Not answered yet: does the island replace the Map? 41% of the month's art credits left.
- `world.js` = lands and spots, `play.js` = the game, `prep.py` trims the art, `walk.py` + `bake.py` fit hair and skin on the new moves, `bot.py` plays a whole week by finger.
- **Art is all Retro Diffusion** (`ow_ op_ ac_ wk_ it_ an_ fx_` on `art-places`). New moves exist for the Maker (man) only: walk, fish, dig, strum.
- **Not decided:** small card fights on the way, how much each find is worth (run econ), how his health grows. **Next:** the user's notes, then into the app with real goals, the other five classes and the woman.
- **Art credits:** the user bought the yearly Starter plan and said to use it for anything needed. 74% of this month left on Dec 29; it refills every month.

## Waiting on art
- **The woman still has the old big-head body.** Same recipe: six figures (about 3%) and six moves (about 3.5% each). Retro Diffusion has room now (yearly plan).
- The tycoon's move is a coin flip with a big coin; the user has not said if it hits hard enough. The titan's punch was drawn with hair, so its bald crown comes from the standing figure.

## How the user wants work done (Dec 28)
- **Looks:** rough options side by side first, they pick, then build only that.
- **Fights and features:** a plain playable version before any art.
- **Small fixes:** just do them.
- Say the price before spending. Say how art was made. Say when something runs out.

## Skills
antialgorithm is saved in the user's Claude: load it before any new look. Claude cannot write skills into this repo (blocked).

## Tried and turned down: never bring back
Flipping or poker feel; excuses, shaming, letter grades; losing a card at random; several lanes; score puzzles; creatures instead of cards; combos as the whole game; code-drawn faces and moves; buff bodies; default glasses; invented second names for places; the big streak count on Today; numbered steps; two copies of anything on Today; Ask Tega; "This day last year" (cards he leaves from the same date).

## Special days coming
Dec 29: the year sign and season sign open on Today. Jan 1: Frost season, last year's you becomes the year boss. Watch for reports from the phone on those days.

## Waiting on the user
The Anthropic key (news is off without it); App Store name, support email and accounts. 48 personal mentions still to clean from the App Store copy.
