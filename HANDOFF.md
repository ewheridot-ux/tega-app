# HANDOFF — read this first, then CLAUDE.md
Updated Mon Dec 28, 2026, 2:30am CT (second time). Replace this file each time; never let it grow past one page. The repo is public: no names, amounts or keys here.

## Goal
Tega.exe: real life is the deck, goals are the quests, bosses are the fights. Theme "Take It Back": last year's you runs the town. The user wants finished work to look at, in short plain replies, and wants us to think ahead.

## Where things are
- **On the phone:** b471 (sent Dec 27, 11:20pm). Branch `game-first` holds the same app; work there. `main` = a new iPhone build, only with a yes.
- **Preview for the user:** artifact "Tega.exe preview", slug `98576c67-3706-4be8-9adf-5c118fcb540a`. Build: `python3 proto/preview/build.py DIR`. Its JUMP tab opens any moment. Always give the link when there is something to look at.
- **Art:** branch `art-places`. PixelLab refills about Jan 1-2. Retro Diffusion is new (Dec 28): `scripts/retro.py` + `.github/workflows/retro.yml` run `ci/retro/plan.json` when `ci/run-retro` is pushed there; it prices everything first and stops at the plan's `max`. Key = GitHub secret RETRO_DIFFUSION_KEY (works). The free allowance does not work through the API; only prepaid money does.

## Doing now: the character redraw
Problem: the character is a giant head on a small body (about 2.5 heads tall); the Marshal beside them is a normal person (about 5 heads). The user has no references and said "you do it": the Marshal (`sprites/rd/ref_marshal.png`) is the style reference.
1. **The user said go; the first eight pictures were started Dec 28, 2:25am and were still being made when this was written** (GitHub run 52256297488, $1.12 at most): `sprites/rd/{a,b,c,d}_{f,m}.png` on `art-places`, log in `ci/retro/run.log`. a = five heads, b = four heads with a clear face, c = today's outfit at new proportions, d = travel clothes; f/m = woman/man. **The user has NOT seen them yet.** Check the log first; never push `ci/run-retro` again just to look (finished pictures are skipped, missing ones are paid for).
2. **Next step: show them** side by side with the Marshal (`ref_marshal`) and today's character (`ref_now_f`, `ref_now_m`), enlarged by a whole number, on a dark ground. The user picks. Then one move ($0.25) on the pick, to compare with PixelLab.
3. Only after a pick: bald bases for 6 classes x 2 bodies, idle, signature move. Hair, hats and marks stay separate layers (85 hairstyles must still fit). Keep the six signature moves: leaping punch, great wrench, spell circle, high kick with a mic, palm strike, coin flip.
4. Then the level road's real prizes.

## How the user wants work done (Dec 28)
- **Looks:** rough options side by side first, they pick, then build only that.
- **Fights and features:** a plain playable version before any art.
- **Small fixes:** just do them.
- Say the price before spending. Say how art was made. Say when something runs out.

## Also asked for, not started: plugins
The user sent a video of five Claude Code tools and said "add whatever plugin you think is helpful". Nothing is installed yet. The five: Impeccable (finds and fixes generic AI-looking design; the most useful one here), Claudex Loop (a ChatGPT model reviews the plan; needs a paid OpenAI login), Playwright MCP (our tests already use Playwright), HyperFrames (makes videos), Last 30 Days (research on Reddit, X, TikTok). Read a tool's files before adding it, and tell the user what was added and why.

## Tried and turned down: never bring back
Flipping or poker feel; excuses, shaming, letter grades; losing a card at random; several lanes; score puzzles; creatures instead of cards; combos as the whole game; code-drawn faces and moves; buff bodies; default glasses; invented second names for places; the big streak count on Today; numbered steps; two copies of anything on Today; Ask Tega.

## Special days coming
Dec 29: the year sign and season sign open on Today. Jan 1: Frost season, last year's you becomes the year boss. Watch for reports from the phone on those days.

## Waiting on the user
Their pick of the four directions; the Anthropic key (news is off without it); App Store name, support email and accounts. 48 personal mentions still to clean from the App Store copy.
