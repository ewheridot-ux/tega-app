# HANDOFF — read this first, then RULES.md, then CLAUDE.md
Updated Mon Dec 28, 2026, 10:40am. Replace this file each time; never let it grow past one page. The repo is public: no names, amounts or keys here.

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

## Waiting for a pick (Dec 28, 10:10am, the user: "you made the card backing too complex now, there's a sweet spot"; "the punch and kick need to be more aggressive too")
- **Card backs:** the painted ones (b473) are too busy. The code cutouts (A, B, C) and a vidIQ picture were both turned down hard. Now: Retro Diffusion again, same size, one huge subject from a corner or edge, calm flat color, no scenery or heavy border. First three: `cc_classic`, `cc_frost`, `cc_harvest` on `art-places`. Drawn and shown Dec 28, 11:15am, waiting for a yes; they came back with no edge, so add one thin line in the app. After a yes: the other eight, then `scripts/pxr.py`. All 11 must be redone.
- **`scripts/retro.py` refuses to spend** until plan.json has a `check` block (their words, what changes, what it matches, not turned down, what is left alone).
- **Punch and kick:** redrawn (`mv_punch2`, `mv_kick2` on `art-places`, 144x112 frames, 2 across). What worked in the prompt: a wider canvas, "furious all-out attack", a wind-up, full stretch, "does not return to standing". Code does the return, the wind-up hold and the freeze on the hit. Skip punch frames 7-9 and kick frames 6-7 (skirt breaks). Use this recipe for all six moves.
- **Real cost: these two took the month from 40% to 34%** (3% each, double the old estimate). Twelve moves would be about 36%: more than is left, so the redraw needs a new plan with the user (six moves now, or wait for PixelLab).

## Next: the character redraw (spending is approved)
B is picked. Both test moves worked (`mv_punch`, `mv_kick` on `art-places`): a leaping punch and a high kick, about $0.25 each at list price, small white specks to clean (drop loose bits under 120 dots). Do: bald bases for 6 classes x 2 bodies, idle, signature move (leaping punch, great wrench, spell circle, high kick with a mic, palm strike, coin flip). Hair, hats and marks stay layers, 85 hairstyles refitted. **Retro Diffusion: 30% of the month left on Dec 28** (three backs took 4%) (renews Jan 28); see the real cost above. PixelLab refills Jan 1-2.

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
