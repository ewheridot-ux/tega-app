# HANDOFF — read this first, then CLAUDE.md
Updated Mon Dec 28, 2026, after b472 work. Replace this file each time; never let it grow past one page. The repo is public: no names, amounts or keys here.

## Goal
Tega.exe: real life is the deck, goals are the quests, bosses are the fights. Theme "Take It Back": last year's you runs the town. The user wants finished work to look at, in short plain replies, and wants us to think ahead.

## Where things are
- **On the phone:** b471 (sent Dec 27, 11:20pm). Branch `game-first` holds the same app; work there. `main` = a new iPhone build, only with a yes.
- **Preview for the user:** artifact "Tega.exe preview", slug `98576c67-3706-4be8-9adf-5c118fcb540a`. Build: `python3 proto/preview/build.py DIR`. Its JUMP tab opens any moment. Always give the link when there is something to look at.
- **Art:** branch `art-places`. PixelLab refills about Jan 1-2. Retro Diffusion is new (Dec 28): `scripts/retro.py` + `.github/workflows/retro.yml` run `ci/retro/plan.json` when `ci/run-retro` is pushed there; it prices everything first and stops at the plan's `max`. Key = GitHub secret RETRO_DIFFUSION_KEY (works). The eight pictures cost $0 of balance: the Starter plan covered them (94% of the month left on Dec 28).

## Done Dec 28, on `game-first`, NOT on the phone (b472)
`js/379-feel.js` + `css/97-feel.css`. The blackout: every redraw threw the scene away and repainted it; the old picture now stays until the new one is ready (`node tests/blink.mjs` guards it). The last villain is always "You, last year" and always looks like you (`oldyear` is only his key). Bottom of Today: two lines to write in; a rest day is taken at the fire, Edit habits sits under the shelf. Cut-off words and hints, bars half full at zero, "Sunday" on a Monday.

## Waiting for the user's picks (images sent Dec 28; all rough, made in code from PixelLab and Retro Diffusion pictures)
1. **Card designs, 12:** Barbell, Six strings, Wax, Contact sheet, Webbed, Sprung a leak, Town lights, Two years; redone: Gold, Gilded, Noir, Harvest back. Picked ones go on the level road: size with `tests/econ.mjs`, promise-check in `tests/road.mjs`.
2. **Versus You look:** 1 the card cape (recommended), 2 he got comfortable, 3 sun-faded. Storyboard in 8 pictures.
3. **More fun:** recommended "This day last year": he leaves the card of what he did on this date; do the same kind of thing and it leaves his cape and joins your deck; skip it and nothing happens. Build a plain playable version first.
4. **One test move on B in Retro Diffusion, up to $0.25: asked, no yes yet. Do not spend.**

## Then: the character redraw
B is picked (`sprites/rd/b_f.png`, `b_m.png` on `art-places`): four heads tall, beside the Marshal. If the test move looks right: bald bases for 6 classes x 2 bodies, idle, signature move. Hair, hats and marks stay layers (85 hairstyles refitted). Keep the six moves: leaping punch, great wrench, spell circle, high kick with a mic, palm strike, coin flip. Redo the stand-ins on the level road (6 hits `RDZ`, 6 flag cloths, 4 badges, gold card picture). Leave the PixelLab backdrops.

## How the user wants work done (Dec 28)
- **Looks:** rough options side by side first, they pick, then build only that.
- **Fights and features:** a plain playable version before any art.
- **Small fixes:** just do them.
- Say the price before spending. Say how art was made. Say when something runs out.

## Skills
antialgorithm is saved in the user's Claude: load it before any new look. Claude cannot write skills into this repo (blocked).

## Tried and turned down: never bring back
Flipping or poker feel; excuses, shaming, letter grades; losing a card at random; several lanes; score puzzles; creatures instead of cards; combos as the whole game; code-drawn faces and moves; buff bodies; default glasses; invented second names for places; the big streak count on Today; numbered steps; two copies of anything on Today; Ask Tega.

## Special days coming
Dec 29: the year sign and season sign open on Today. Jan 1: Frost season, last year's you becomes the year boss. Watch for reports from the phone on those days.

## Waiting on the user
The picks above; the Anthropic key (news is off without it); App Store name, support email and accounts. 48 personal mentions still to clean from the App Store copy.
