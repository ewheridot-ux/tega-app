# Design system — the current truth (check EVERY design against this before showing it)

Full history: docs/decisions-log.md. This page is the current state only. When one line here changes,
list every screen it touches (see "Where each rule shows up") and update them all in the same pass.


**Dec 25, 6:30pm (the user: losing the plot of a card game):** the game's checklist is written in CLAUDE.md, and the fight is cards again: one thing leads to another (`proto/lead/`).

**Dec 25, 5:40pm (the user: not the chain; something to grind on instinct):** the fight goes live and wordless (`proto/orb/`): pile up a colour, throw it, block in time.

**Dec 25, 5pm (the user: not addicting in an intricate way, too much fluff):** the extras round the fight are cut. The depth is the chain and the habits (`proto/chain/`).

**Dec 25, 11am (the user: The Weekly Fight is better, round it out):** it is the base from here. Added days, dares, class powers, villain cards, last year's you as the last boss, and an ending.

**Dec 25, 10:30am (the user: Take Back the Day is all over the place; inspiration is fine, copying is not):** The Weekly Fight is on trial (`proto/duel/`): one number for his move, three cards a night, hit / block / heal, partners double.

**Dec 25, 3am (the user: a real battle is better, keep links, never plagiarize):** Take Back the Day is on trial (`proto/day/`): hold the four parts of your day against him, flames grow like habits. Tonight's Hand is dropped; its character screen and class abilities stay.

**Dec 25, 2am (the user on Draw the Line: it lost the cards, and the customize screen, outfits and options were poor; every class keeps its own iconic move; start with one haircut and change it later):** Tonight's Hand is on trial (`proto/match/`): a hand of seven real cards, play up to five, matching kinds multiply, swap the rest, charms bend it. The character is built in layers (body, skin, eyes, hair, hat, face, outfit and dye) with a full mirror screen. Not in the app until the user has played it.

**Dec 25, later (the user on The Line: too complicated and surface level; make it easy to play and still intricate; characters less buff, cleaner animations):** Draw the Line is on trial (`proto/draw/`): one rule, drop then draw. Not in the app until the user has played it.

**Dec 25 (the user: the trap is boring; wants a more intricate, fun, mentally challenging card system; no glasses; characters for everybody, women too, costume by class):** The Line is on trial as a playable page (`proto/line/`). Not in the app until the user has played it.

**Dec 24, b457 (the user: too many words on screen; his fighter looked generic; losing a card you had no say in would upset people):** symbols and numbers over sentences, one short help line for the first four nights only; three new fighters made from the user's own portrait; every card shows its trap odds, being caught is a choice between the hit and the card, and doing the same kind of real thing again brings a taken card home.

**Dec 24, b456 (the user: showing the hit took the stake out of the battle; approved this design, "more stuff like this"):** the day decides what you bring, the fight decides whether you win. One card at a time, traps he sets by reading you, stopping early or pushing, and real cards that can be taken and won back. XP and levels are never at stake.

**Dec 24, b455 (the user: think further than my notes):** the fight pushes back on the day. What you do today is what you fight with tonight, his plan is known all day, and Camp says which real thing beats him. Doing more never hurts.

**Dec 24, b454 (the user's notes):** cards show the goal in the player's own words, not one word. Pairs must be seen: linked in the hand, joined on the table, and ×2 hits twice. No shattering villains and no wobbling people: real frames or stillness. A beaten villain leaves a card.

## 0. Dec 24 (b453): the overhaul
- **The old story is out** (Keeper, lanterns, Pale, books, mentors, district names). The Marshal stands at the fire and says the one most useful next thing. No lore on the side.
- **Classes and clothes are back in the fight** (rules in `rulebook.md`); the user asked for both. They replace the yearly road and "clothes are looks only".
- **One card design everywhere** (`js/356-cards.js`, `css/86-play.css`): power and type on the left edge so a fanned hand reads, name on a band in its type's colour, frame metal = rarity, stars = how often you've done it. Hold to read. This replaces the PixelLab `card2_*` frame.
- **Every action has its own picture** (`cartOf`, words first, then kind, then area). New art goes through the `art-places` branch, never main.
- **The fight is a stage**: he stands large, you stand in front of him, cards fly at him one by one, then his turn plays out or visibly fails. A finished night shows what you won.
- **Every goals page shows the card a finished goal deals** (`js/357-goals.js`).

## 1. Look (applies to every screen)
- **Dec 23 (b445), one look:** every page opens with a painted scene and the same top bar; everything under it is one kit in `web/src/css/80-one.css`: plum panels #231733 with stepped corners and a dark outline, gold #ffbe3a for what you tap or have chosen, plum for the second choice, no rounded corners.
- **One typeface: Jersey 15** (`web/fonts/`, ships with the app), nothing under 13 px. This follows the Dec design doc's "one font" and replaces the old five-font role list. Pixelify Sans was tried first and dropped: its 5 reads as an S.
- Each thing appears once. Today: the camp holds the hero, villain and cards; below it you write the Top 3, tick dailies, log a win, rest, close the day.
- Plates: the N1 skewed nameplate shape for names/titles.
- Game colours mean things: gold = main quests / level / legendary · purple = weekly / epic · red = villain HP · green = done. Area colours (Model pink, Datum gold, Content cyan, Body coral, Money green, Social lilac, Mind purple) tint area things only.
- Places get one accent each (shop, hall, war room, guild, library) on their chrome only.
- Pixel UI kit frames (status boxes, message box, buttons) inside battles. Painted PixelLab scenes for arenas and places; NPCs idle still, move briefly every ~8 s.
- "You" = the user's own avatar art, unchanged: never re-background, recolour, crop into a scene or redraw. No hand-made sprites of the user (scalable).
- Few words, phone-first, no number shown twice on a screen. Render and look before showing; fix overlaps and centring first.
- Options must differ in structure, but EVERY option must already obey this page.

## 2. Game rules
Moved to `docs/rulebook.md` (b446). That page is the only one that counts; sections below about gear, trees, HP, buffs and timed hits are history.

## 3. Screens picked (layout)
- Today (V1 HUD, b352): status card (portrait, segmented XP, buffs + ×mult, stats, week) → quest log in the gold dialog (Today / Week tabs) → dailies hotbar + wins → versus arena (plays once per new villain) → loot banner → calendar → bounties → stretch/learning. Top bar hides Lv on Today; a landed check shows only in the loot banner.
- Battle: CleanW1–3 (weekly), CleanS1 (season), CleanY1 (year).
- Rewards: G2 card table (level-up / chest / Sunday pick).
- Planning: Week B road · Quarter B 13-week road · Year B four-season map · 5-Year B campaign of worlds.
- Area pages: Zone A district banner header (building at its tier, plate, stat bar, zone quest, villain sign).
- World: A full-bleed city, villain pin, place buttons, bosses side by side.
- Rituals: R2 loadout (start) / victory results (close), with the avatar portrait.
- Places: P1 rooms + NPC + message box — Shop, Hall (trophies, badges, card collection), War room (season deck), Guild (quest log), Library (how to play).
- Evolve: VA rejected (too city-like) — new options pending. Was: VA districts — Overview = slim collector card (opens Profile) + living mini town + district cards at their tier with spendable points; Skills = grow the district building tier 1→5, each tier a perk. Role fonts. Look tab next (avatar-rule questions: evolutions, backgrounds).

## Where each rule shows up (update all of them when a rule changes)
- Type roles/plates → Today, battles, rewards, planning ×4, area header, World, rituals, places ×5, Evolve.
- Colour meanings → every screen with quests, villains, levels, rarity.
- Avatar rule → Today card, VS intro, battles, rituals, rewards level-up, Evolve, Profile.
- District tiers → area header, World map, Evolve skills, boss rewards.
- Card design → battles, rewards, Today (wins), Hall collection, deck builder, rituals.

## Gear + skill tree + the connected loop (b353, user-approved 2026-12-09)
- Gear = what you wear (swap any time). Skill tree = who you've become (permanent, earned by deeds). Points stay skill points.
- 6 slots: head, body, hands, feet, tool, accessory. Every area has its own set of real things from that part of your life (Bench: loupes, lab coat, nitrile gloves, clogs, handpiece, gold grill · Runway · Creator · Iron · Ledger · Circle · Scholar). Names/art come from the area's type so other users get their own; personal set names live in the seed when they're personal.
- Rarity = same item, better material: Common +3% XP · Rare +5% & that stat's cards +10% · Epic +8% & +20% · Legendary +12% & +30% + a power tied to real life (its area's cards of one kind crit: bench, paid, gym, post, hangout, lesson, booked job).
- Sets: 2 = +10% that area's XP · 4 = that stat's cards +20% · 6 = its class (Icon, Artisan, Creator, Titan, Tycoon, Connector, Sage). Classes come from gear now.
- XP bonus only on days you did that area; counted from the day you wore it; the best loadout of the day counts, so a swap never lowers XP.
- Getting it: every chest drops a piece from the areas you worked this week; weekly boss chest = its (weakest) area, Rare+; season Epic+; year Legendary. An Epic at least every 10 drops. Salvage → shards (1/3/8/20). Forge: craft or upgrade for shards (3/8/20/50); the area's skill tree decides the top rarity (3 pts Rare, 8 Epic, top node Legendary).
- Items level from doing their area (150 per level), capped at your level.
- Starter pieces on first run for every area you'd put tree points into (rarer the more points). Nothing earned is lost.
- Evolve Overview = the equipment screen (portrait in the middle, slots both sides, gear score, totals, set progress, bag, chests, forge).
- Tree ↔ gear (b354): the existing branches and perks stay exactly as they are (renaming them would change perks already earned and past XP). Instead every tree page has a Forge row: points in the tree unlock Rare (3) and Epic (8) gear of that area's set, and the capstone is the Legendary recipe. Gear crits name their power in fights.
- Next, in order: wellness (rested XP, Gentle Day, comeback bonus, HP = how you're doing) · card depth (habit cards level at 7/21/66, deck of 12 + keywords, foils) · CBT counter cards + Boss Codex · hooks (iPhone widget/lock screen, season track, NPC notifications max 2/day, shareable recap).
- The loop everything hangs on: real action → card + XP + item XP + tree deeds → boss fights (gear/tree make cards hit harder) → chests/gear/trophies → City places (Forge, Hall, Shop, Guild, Library) → stronger you → more real action. Buffs/debuffs come from real behaviour; the real action is the cure.
- Skill tree look (b355): pixel board (Sphere Grid / Path of Exile). Each area its own carved-stone board art; forged frames by node kind (iron socket = minor, gold-cornered square = notable, ruby octagon = keystone, winged crown = capstone, spiked frame with the area's gear tool = start); stepped paths that turn solid gold when learned; iron/gold name plates on notables; tap a node → details panel under the board (no pop-up), Learn / Activate in place.
- Wellness (b356): Rested XP — each day off right before an active day adds +15% that day (max +45%), counted only from the day it shipped. 3+ days off = one Welcome-back chest (gear included). Gentle Day — offered after a low-energy check-in (or tap HP): streak-safe, boss doesn't heal, quest log shows one quest. HP (0–100) in the HUD = last 3 days of sleep 35% · energy 30% · body care 20% · showing up 15%; ≥75 = cards +5%; never costs XP.
- Card depth (b357, picks C1 / X2 / K1): battle cards keep the approved frame; the text box shows the keyword + its rule (≤ 2 short lines, must fit — tested), the plate shows only the stat; the habit tier is on the art itself: bronze / silver / gold rim (II at 7 uses, III at 21, ★ Mastered at 66) with a tier tag + its bonus (+10% per tier). Keywords: gym COMBO, bench/post/paid/booking CRIT+, hangout ALLY, stretch GUARD (no boss heal tomorrow), lesson SCOUT (next card +20%), counter COUNTER (×2 vs its boss). Foil = perfect week (every daily every day so far, ≥3 days in): pixel sparkles + stepped glint, +5%. Counter cards: answer the thought the boss feeds on (K1 dialog), one per boss per day. Codex = Monster Hunter field guide page per weekly villain (📖 on the boss box in a fight), feeds on / weak to / beaten count, unmet bosses are silhouettes.

## b358 weekly fight (canvas CleanW1–W3)
- Boss shows its intent for tonight (HEAL / ESCAPE) and how to stop it; on its turn, a next-moves list replaces the hand.
- Bounty = base + 10 per heal (from this week on, past weeks unchanged).
- Single card play is timed: tap card, tap on gold — PERFECT ×1.5, GOOD ×1.2, MISS ×1 (never below normal).
- BLOCK halves that night's heal.

## b359 rewards (canvas G2) + rituals (R2)
- Every drop reveals on one full screen framed in its rarity colour: the card, where it came from, the set it fills (6 slots × 4 rarities). Rarity said once (the title).
- Level up = your portrait on the gold card, title + level + top stat; unlocks as chips.
- Sunday Review draft = CHOOSE 1: three cards, the picked one raised, details below, TAKE.
- Morning check-in = one loadout screen: status (energy/sleep bars), today's Top 3, DEPLOY. Same data.
- Close the day = DAY CLEAR: rows that add up to today's +XP, boss damage, items obtained, 4-star rating (same 0–3 feel), party, one win.
- Hit pops wait until a level-up screen is closed.

## b360 season/year finales, planning boards, places, zone + world, hooks
- Season and year bosses fight in the same arena as the weekly one: segmented HP (3 phases / 4 seals), what it's doing, allies (weekly kills / season kills), real-goal cards.
- Week/Quarter/Year/5-Year open on a map: the road to Sunday, the season's weeks to its boss, 4 seasons around the Old Year, one world per year. The week rings are gone (the road shows the %s).
- Shop, Hall, War Room, Quest Log, How to Play are rooms with an NPC (still, never looping) who says the one thing that matters now. Hall links the Codex.
- Area pages: zone header with its building (grows with level), its boss, one zone quest. World: city card + places with their buildings + "On the board" (weekly, season, year).
- NPC phone nudges: villain / strategist / shopkeep, only when true, two a day at most. DAY CLEAR can be shared as plain text.
- Not done: iOS lock-screen widget (needs native Swift extension).

## b361 phone pass (from the user's screenshot)
- Weekly villains start this week (WEEKLY_START = 2026-12-07): Today shows the arena + intro, never the old area-boss card. Screenshots must never override game constants.
- The fight intro also plays with Reduce Motion on (it just doesn't move).
- Sprite sheets step whole frames (steps(n, jump-none)) — before, every animated sprite slid between frames (the "two bosses").
- The hand always fits on screen above the buttons (card size from the room it has).
- Status bar has a black cover when you scroll. Calendar shows exactly a week. Loot/challenge stacked, not a peeking carousel.
- Game look carried to: page tabs, bottom bar, toasts, hit pops, calendar/deadline rows, side-quest header, Evolve overview + Look tab. Quest tier colours kept.
- This week's villain shows on its own area page.

## b362 check-in fix + sweep
- Check-in: the invisible area pickers were covering the whole screen (every tap opened a picker). Now they sit inside their icons. Status taps update only their bar (no redraw, typing kept).
- Sweep: tapped every button on every page and every sheet/fight/ritual — no errors (one share-copy error fixed); no hidden layer covering taps anywhere else.

## b363 real-phone pass
- Root cause of misses: checks ran in a desktop browser where the iPhone status bar/home bar are 0 px, and some checks only read CSS instead of looking at pixels. Now every full-screen layer is also tested at real iPhone size (47 px status bar, 34 px home bar).
- Bosses stand below the status bar in every fight. Big decks show 6 cards + "+N in deck". Empty hands say so in a full-width box.
- Status-bar cover is a real element (the old pseudo-element never painted).
- Reward buttons stay on screen (sticky); Shop prices/empty states in the game look; villain list shows villain art and real HP; five-year map doesn't repeat the year cards.

## b364
- Today is lean: no calendar, bank "landed" note, learning, side quests, zone quest or stat icons. Open bounties show as one chip.
- Calendar moved under the Week road. Week/Quarter/Year/5-Year pages are the map only; plaques and tiles open sheets with that period's goals (plOpen).
- Side quests → a Bounty board in the quest log. Zone quest removed.
- Tapping your picture opens a Character sheet (portrait in its frame, 6 stats with bars and sources, radar). Stat icons left the profile card.
- Outreach goals in this/future weeks' added quests and year modeling goals now become castings too (agency does outreach).
- Rooms with keepers: Bestiary (scholar, light grid, 28 ms vs 132 ms), Season war camp (marshal), Vault treasury (goblin banker); the Hall titles stand on pedestals.
- A quote shows for 1.5 s when the app opens (never blocks taps).
- Fixes: top bar sat under the status bar (the real "cut-off profile pic"); sheets no longer stretch off screen when a scroller is wide; a long-press no longer eats the next tap; pixel fonts lose the fi ligature ("Atting").

## b365
- Top-left icon → Character screen (gear, look, world) again. Today portrait → stats sheet, in the collector-card frame (picked C from screenshots).
- The iPhone build already pads :root for the status bar (scripts/build-www.mjs); b364's extra #app padding doubled it. Removed; tests now wrap the page the same way.
- Week/Quarter/Year/5-Year = map + 3 tiles + the goals on the page (picked B from screenshots). Tiles never repeat a number on the map/header. Week keeps calendar + Review plaque.
- Choose 1: cards in a grid with width-based height (WebKit gave flex items with aspect-ratio + container query no height).
- Bank/sync warning chip and the auto-log line left Today.
- Bestiary field guide (all 6 villains, unmet as silhouettes); tap-to-name chapter / tap-to-write vision; empty Year goals offers suggestions.
- Options are shown as real screenshots, never text descriptions.

## b450 the week is a quest line; stats are back (Dec 23)
- The user turned down replacing the villains with last year's you: "I still want bosses and quest aspect to it", then "keep the same card fighting concept as before and stats as well and bosses". This replaces the Dec 16 "no stats" decision.
- Shape of the year: dailies and Top 3 are cards; weekly goals are the quests that break the weekly villain's shields; season goals lead to the season boss; last year's you is the final boss in December.
- Built: callout, shields, stats (353-callout.js). Next: the season quest line (each finished step removes one of the boss's powers), area side quests, villains joining your corner in December.
- An escaped villain still comes back 15% easier, not stronger: two lost weeks in a row must not snowball.

## b452 season quests, side quests, the corner, December (Dec 24)
- Season boss: four powers on four real key results. Starts with Frost 2027, because Harvest's fight opens Dec 25 and new rules a day before would be unfair.
- Side quests replace the monthly area bosses that stopped working when the weekly villain arrived. They pay a stat point and a card, never XP or gold, so the economy doesn't move.
- Last year's you becomes the year boss from 2027. The Old Year 2026 is already open and keeps its rules.
- Simulated: season boss with half the goals hit, careful play wins about 70%; with three quarters, about all. Side bosses about 65-90%.

**Dec 28 (b472), the user:** the last villain has one name and one face: "You, last year", who looks like you. The name Old Year is gone from the screens.
