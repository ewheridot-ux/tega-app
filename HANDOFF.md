# HANDOFF — read this first, then RULES.md, then CLAUDE.md
Updated Mon Dec 28, 2026, 12:15pm, after b474. Replace this file each time; never let it grow past one page. The repo is public: no names, amounts or keys here.

## Goal
Tega.exe: real life is the deck, goals are the quests, bosses are the fights. Theme "Take It Back": last year's you runs the town. The user wants finished work to look at, in short plain replies, and wants us to think ahead.

## Where things are
- **On the phone:** b471 (sent Dec 27, 11:20pm). Branch `game-first` holds the same app; work there. `main` = a new iPhone build, only with a yes.
- **Preview for the user:** artifact "Tega.exe preview", slug `98576c67-3706-4be8-9adf-5c118fcb540a`. Build: `python3 proto/preview/build.py DIR`. Its JUMP tab opens any moment. Always give the link when there is something to look at.
- **Art:** branch `art-places`. PixelLab refills about Jan 1-2. Retro Diffusion is new (Dec 28): `scripts/retro.py` + `.github/workflows/retro.yml` run `ci/retro/plan.json` when `ci/run-retro` is pushed there; it prices everything first and stops at the plan's `max`. Key = GitHub secret RETRO_DIFFUSION_KEY (works). The eight pictures cost $0 of balance: the Starter plan covered them (94% of the month left on Dec 28).

## Done Dec 28, on `game-first`, NOT on the phone
**b472** (`js/379-feel.js`): no blackout on redraw (`tests/blink.mjs`), one name for the last villain ("You, last year"), Today's bottom, cut-off words.
**b473, picked by the user:**
- **Card designs, all twelve** (`js/380-skins.js`, one painter for the app and the Clash). Free on the level road: Barbell 6, Town lights 9, Six strings 13, Wax 17, Contact sheet 21. Won: Webbed (Spider), Sprung a leak (Leak), Two years (last year's you). Redone: Gold card, Gilded, Noir.
- **Card backs, all redone** in Retro Diffusion; each season's back is its boss. New on the road: The map 11, The vault 19, Both of you 27 (drawn from the player's own look).
- **The level road rebuilt** (`js/377-road.js`): ten painted lands, each with its own steps, stands and gate; dye jars, badges, chests, painted hits. Art = `art/pxr.js`, built by `scripts/pxr.py DIR` from `sprites/rd/` on `art-places`.
- **Last year's you is your shadow** (`js/381-him.js`): your own look, no light, blank white eyes, white edge, smoke. The user's words: the feeling of an evil double. Always drawn from the player's look; takes no scene light (`himSrc`).

**b474 (Dec 28, from the user's list of 17 and "yes, then continue with the rest"):**
- **Card backs, all 11 redone** in Retro Diffusion: `cc_*` on `art-places`, thin line added by `scripts/pxr.py`. One big subject from an edge, calm color. "Both of you" = the player small, their shadow leaning over (`himBack`). The first smoke figure looked like someone else's character and was thrown out.
- **DONE plays in the camp** (`js/382-done.js`): the card burns in the fire, you throw your class's move, he shows in the smoke and is hit. Habits: a spark and a hop.
- **Tidy** (`js/383-tidy.js`): drawn crosses and plus signs, empty zeros hidden, long lists 40 at a time, one "!" on the Map, only waiting places under it, season and year villain as one strip (Week keeps the poster), gym photos in the app's colors, goal pictures follow the goal's words.

## Waiting for a pick
- **Tool pages (items 1, 4, 5):** turned down: recolored boxes (mundane), then the scene / the number / the cards (trying too hard, not readable, don't fit the job). Shown Dec 28, 10:20pm, waiting for a yes: one plain page, no boxes, the answer first (`scripts/tool_options.py`). Spending = left to spend, a day, until when; then where it went; then every month. Records = strength score and its trend; the four lifts with their change; what to train next. After a yes: write each tool page's question first, then rebuild all of them this way. Keep every tool and tap the old pages had (scan receipt, refresh, cut a subscription, transactions, report periods, charts).
- Item 3 (big head) waits for the character redraw. Item 9 (pages that just stop) goes with the tool pages.
- **Punch and kick:** redrawn (`mv_punch2`, `mv_kick2` on `art-places`, 144x112 frames, 2 across). What worked in the prompt: a wider canvas, "furious all-out attack", a wind-up, full stretch, "does not return to standing". Code does the return, the wind-up hold and the freeze on the hit. Skip punch frames 7-9 and kick frames 6-7 (skirt breaks). Use this recipe for all six moves.
- **Real cost: about 3% a move.** Twelve moves would be about 36%: more than the 21% left, so the redraw needs a new plan with the user (six moves now, or wait for PixelLab).

## Next: the character redraw (spending is approved)
B is picked. Both test moves worked (`mv_punch`, `mv_kick` on `art-places`): a leaping punch and a high kick, about $0.25 each at list price, small white specks to clean (drop loose bits under 120 dots). Do: bald bases for 6 classes x 2 bodies, idle, signature move (leaping punch, great wrench, spell circle, high kick with a mic, palm strike, coin flip). Hair, hats and marks stay layers, 85 hairstyles refitted. **Retro Diffusion: 21% of the month left on Dec 28** (all 11 backs took 13%; about 1% a picture, 3% a move) (renews Jan 28); see the real cost above. PixelLab refills Jan 1-2.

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
The picks above; the Anthropic key (news is off without it); App Store name, support email and accounts. 48 personal mentions still to clean from the App Store copy.
