# HANDOFF — read this first, then CLAUDE.md
Updated Mon Dec 28, 2026, 2:55am CT. Replace this file each time; never let it grow past one page. The repo is public: no names, amounts or keys here.

## Goal
Tega.exe: real life is the deck, goals are the quests, bosses are the fights. Theme "Take It Back": last year's you runs the town. The user wants finished work to look at, in short plain replies, and wants us to think ahead.

## Where things are
- **On the phone:** b471 (sent Dec 27, 11:20pm). Branch `game-first` holds the same app; work there. `main` = a new iPhone build, only with a yes.
- **Preview for the user:** artifact "Tega.exe preview", slug `98576c67-3706-4be8-9adf-5c118fcb540a`. Build: `python3 proto/preview/build.py DIR`. Its JUMP tab opens any moment. Always give the link when there is something to look at.
- **Art:** branch `art-places`. PixelLab refills about Jan 1-2. Retro Diffusion is new (Dec 28): `scripts/retro.py` + `.github/workflows/retro.yml` run `ci/retro/plan.json` when `ci/run-retro` is pushed there; it prices everything first and stops at the plan's `max`. Key = GitHub secret RETRO_DIFFUSION_KEY (works). The eight pictures cost $0 of balance: the Starter plan covered them (94% of the month left on Dec 28).

## Doing now: the character redraw
Problem: the character is a giant head on a small body (about 2.5 heads tall); the Marshal beside them is a normal person (about 5 heads). The user has no references and said "you do it": the Marshal (`sprites/rd/ref_marshal.png`) is the style reference.
1. **Picked Dec 28, 2:53am: B** (`sprites/rd/b_f.png`, `b_m.png` on `art-places`): four heads tall, clear face, made with Retro Diffusion. A, C and D are turned down.
2. **Wait for antialgorithm first (the user's order, see below). Then:** one signature move on B ($0.25 or less) in Retro Diffusion, to compare with PixelLab. Say the price before starting.
3. If the move looks right: bald bases for 6 classes x 2 bodies, idle, signature move. Hair, hats and marks stay separate layers (85 hairstyles must still fit). Keep the six signature moves: leaping punch, great wrench, spell circle, high kick with a mic, palm strike, coin flip.
4. **Redo every stand-in made while PixelLab was empty (the user, Dec 28).** On the level road (`js/377-road.js`), all drawn in code: 6 winning hits (`RDZ`), 6 flag cloths, 4 level badges, the gold card picture. Hair, hats and marks (`scripts/hair/`) are code too and must be refitted to B. The backdrops are real PixelLab paintings: leave them. Rough options side by side first.

## How the user wants work done (Dec 28)
- **Looks:** rough options side by side first, they pick, then build only that.
- **Fights and features:** a plain playable version before any art.
- **Small fixes:** just do them.
- Say the price before spending. Say how art was made. Say when something runs out.

## Skills
Offered to the user Dec 28 for them to save in Claude; saved or not is unknown, so check the skill list. **antialgorithm** (mankidev, MIT, files read, no hooks or network): names the first average pick, then moves off it for a reason from the project. The user wants it in place before any art is redone. For pixel art it only guides subject, palette and composition; the look stays ours. Also offered: tega-design-review, tega-app-store-check. Claude cannot write skills into this repo itself (blocked).

## Tried and turned down: never bring back
Flipping or poker feel; excuses, shaming, letter grades; losing a card at random; several lanes; score puzzles; creatures instead of cards; combos as the whole game; code-drawn faces and moves; buff bodies; default glasses; invented second names for places; the big streak count on Today; numbered steps; two copies of anything on Today; Ask Tega.

## Special days coming
Dec 29: the year sign and season sign open on Today. Jan 1: Frost season, last year's you becomes the year boss. Watch for reports from the phone on those days.

## Waiting on the user
Saving the antialgorithm skill; the Anthropic key (news is off without it); App Store name, support email and accounts. 48 personal mentions still to clean from the App Store copy.
