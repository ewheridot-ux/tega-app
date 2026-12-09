# Every feature counts somewhere

Before a feature ships, it answers each of these. If the answer is "no" for something you do (not something you read), wire it in or say why not.

| Hook | Where it lives | Example |
|---|---|---|
| **XP** | `computeXP0()` — add a `…XP()` function; history counts from `GAME_START` | lesson done +15, takeaway +10, drawing stage +25, inspo +3 (5/day), hangout +20 |
| **KR source** | `KSRC` (fixed) or `ksrcAll()` (generated, e.g. one per habit, one per Learning subject) | `lessons`, `learn:<subject>`, `yoga`, `art`, `sep` |
| **Area / skill tree** | `SK_TREES` metrics in `skMetrics()`; each area in `AREAS` | Mind & Learning grows with lessons and takeaways |
| **Habit auto-tick** | `autoHabits()` | a guitar lesson or drawing stage ticks Guitar / art |
| **Boss / season** | the area's boss damage, if it has one | tax moves hit the Tax Wyrm |
| **Feedback** | `commit()` (not `commit({skipXp:true})`) so the XP pop shows | |

Rules that never bend:
- XP and level never drop because of an app change. New sources only add; finished days are floored (`S.xpFloor`).
- Things you *read* (news, demos) don't pay XP; things you *do or make* do.
- Anything a person can add (subjects, habits) gets its KR source generated, never hard-coded.
- `tests/run.mjs` checks every KR source returns a number and that a learning action pays and undoes.
- Money: anything owed (cards, old tax bills) gets a step in the waterfall, a KR source, XP per $100 paid, and a calendar date — entered by you in the app, never written into code.

## Look and feel
- Circle, Hustle and Learning share one Life look: Streetwear · Safety Orange (`data-look="street"`), with the LIFE RN. header holding the three numbers + next up. No per-page switchers, no repeated counters.
- New CSS goes right above the `/* @css-insert */` marker, between whole rules — never inside a selector.
- Tab bars (`.seg` or `[role=tablist]`) get swipe + slide animation for free; new pages should use one.
- Wishlist (Money → Now): claiming loot you saved for gives 10 XP per $100 (same as old tax bills) and logs a win.
- Side hustle (b318): no longer its own category. It is a Learning Project (old data stays in S.hustle; its XP, badges and goal sources still count; items tracked 'hustle' moved to 'learning'). Projects earn 10 XP/hour + 40 per thing shipped, have goal sources (proj:<id> hours) and hit the Fog boss.
- Learning (b318): subject types Skill / Book / Language / Hobby / Project. Lessons 15 XP; finishing a book +50 XP and a win; book sessions tick a "Read" habit; every lesson and project session hits the Fog boss.
- Circle (b318): Close the day "Saw anyone?" logs a hangout for today (counts as an event: XP, SOCIAL, Plaza, Hermit King); calendar plans "with Sam" update people.
- Activities link by words (b317): stretch/mobility/yoga, gym/workout, guitar/practice, bench/Datum, post/film, read (books), study/lesson/learn — matching habits and Top 3 tick themselves.

- Learning skill tree (b324): every subject is a tree of its own steps (lessons, Datum resources, Drawing stages, every 5 project hours) with a Proof of skill boss every 5 steps. Nothing is ticked twice — the tree reads the same records the subject already keeps.
  - XP: quiz 5 per right answer (best score per step), flashcards 2 per card you get right (max 30 a day), teach-back 15 (once per step), proof of skill 60 + a win, rank-up 30 per rank (Novice → Apprentice → Adept → Expert → Master, from skill points) + a win, Daily 10 5 per day with any learning.
  - Goals: Daily 10 days, flashcards reviewed, quiz answers right, teach-backs, proofs of skill (all generated, Learning track).
  - Habits / Top 3: "study / learn / lesson / Daily 10 / flashcards" tick on any learning day.
  - Fog boss: quiz 2, 5+ flashcards 2, teach-back 3, proof of skill 8 (crit).
  - Home shows one Daily 10 line (+ cards due); Life → Next up opens the next step of whatever you were last on; the weekly recap shows on Learning on Sunday (this week) and Monday (last week).
- Talent trees (b325): the character's skill tree. 7 areas × (3 specializations × 4 tiers + capstone).
  - Points per area come only from that area's feats (the milestone trees, which light up by themselves) — up to 40 per area. You choose where they go; every node also needs a real deed (a skMetrics number), tier gates (2/4/7 points in the tree, capstone 12) and the node above it.
  - Effects plug into the existing day XP (rpgFx multipliers, rpgAdj flat XP), debuffs (immunity), boss damage (aBossEvents), shields (cap + ability shields). Every talent is dated: it only counts from the day you take it, and a reset (shop item / once a quarter) never reaches back.
  - Old stat-point perks were carried over once as free nodes (dated before the game started, so past XP is unchanged). Stats now = real-life base + talents in that area. Classes already picked keep their quarter; later quarters use specializations.
  - New talents follow the same rule as everything else: tie them to a real number, never to a tap.
- Character screen (b326): one home for everything about you — Overview (level, XP, one row per area: level + stat + last 30 days + talent points), Skills (talent tree on the page, areas as tabs, feats a tap away), Look (build, style), Collection (cards & loot, trophies & titles, quest log, shop, season, bosses, City). Avatar, Lv pill, every area chip and old links land here. Streak / shields / gold / season live only in the top pills.
- Talent tree look (b328): every area's tree grows like a real tree — roots and one trunk forking into three limbs (the specializations) that spread wider as they climb, twigs off them, the capstone floating above the canopy (limbs never rejoin) — drawn in its own page's look: Money coins on mint limbs, Body neon diamonds, Modeling holo glass, Datum chrome gems, Content viewfinder frames on film, Social street stickers, Mind an inked notebook. A new area gets a theme in TT_TH and a `.tt[data-th=…]` block of CSS variables. (Replaces b327's style picker.)
- **Skill trees (b329):** each area is a real game skill tree — START → 3 roots → 2 minors → notable → 2 minors → hexagon keystone, dashed cross-links, capstone on top. 22 talents per area; old talents kept their ids and ranks. New minors pay XP on that area's days (dated from when learned). Any one learned parent opens a node.
- **Season branches (b329):** each quarter, an area's KRs become its season branch. All hit → a relic for good: +1 talent point and +5% XP on that area's days, counted from the grant date only; logged as a win. Unfinished branches just stop showing at quarter end; no XP is taken.
- **5-year pacing (b330):** tree goals come from your own history — beat your monthly rate by 25% (never under 75% of an effort baseline), placed on a month-1 → month-60 timeline (year bands on the tree, "Year N goal · on pace by Mon YYYY" on each node). Locked once your data exists; never moves.
- **Places (b330):** `PLACES` lists every page/tab; search shows them and an empty search lists the main ones. New page or tab → add one line there.
- **Learning (b330):** a coach card on top (cards due → boss ready → next step → a subject left 7+ days), week row = Daily 10 days. The path is chapters of 5 steps + a Proof of skill; the old Datum "Up next" list is gone from Learning (the path has every step).
- **Private data (b330):** names (client, agency, employer, brokerage), the check schedule, account digits/balances, starter goals/vision, goal suggestions and the coach bio live in the seed block (`ME`, `SEED_INIT`, `SEED_ACCTS`, `DEADLINES_SEED`, `OKR_SUGGEST`, `YEAR_SUGGEST`, `MALIAS`). Public code uses `ME.*`; never write a real name into the public code.
- **One app (b330):** swipe = tabs, then the next bottom-bar page; each page keeps its own fonts (one-font change reverted at your request); every page = area chip → tabs → page; one XP toast "+N XP · Area"; Season hub = the quarter in one sheet; Timeline in Character; coach knows the page; "Connected to" doorways at the bottom of each page (`XLINKS`, labels only — numbers stay on their page). Nothing a page draws may land outside `#view` (tested).
- **Character (b331):** Overview (you + 30-day shape side by side) · Skills (one talent tree per area; feats = the "next point" bar, list one tap away) · Look (evolutions row, rings, backgrounds) · World (City + Bosses + Collection: map, bosses open as cards, places = quest board, shop, vault, titles, season gate). `go('city')`/`go('bosses')` land on World. Today has no World row (Today is for today).
- **Words (b331):** visible notes (`.help.keep`, tree footnotes, season text) of 10+ words fold into ⓘ via `tidyHelp`; plain `.help` stays hidden (b183). Empty states ≤ ~6 words. Card subtitles only when they carry data.
- **Read a text (b332):** paste, share (Share sheet → "✨ Read it for me"), screenshot, or `tegaexe://add?text=` → one review sheet. Each item lands where that kind already counts: bookings → Modeling (days on set, booked, pay pipeline; a confirmation upgrades the matching option, never duplicates), plans → Circle (social XP, people seen), appointments → `S.events` on the calendar, bills/deadlines → `S.dl` (deadline XP when done), to-dos → Quests (S), ideas → Content ideas. AI reads it when reachable; a rule reader works offline. Agency email freshness shows in Modeling and Sync status (`mState().agLast`, quiet after 21 days).
- **Edit + shorthand (b332):** any booking can be edited (✏️ Edit in its sheet); edits to email/history bookings live in `mState().ed` and win over the next sync. The reader turns shorthand into full client names — your clients' initials (CK → Calvin Klein), the private alias list, and every correction you make (`mState().alias`, learned in the review ✏️ or the booking editor).
- **Auto-follow (b333):** a test shoot's price ("You pay" in its editor, or a rate in a read text) is a Modeling write-off (`syncTestDeductibles`, cat `test`) from the shoot day on — taxes, Tax Wyrm, write-off goal and the Write-offs list follow edits, cancels and date moves; a matching Venmo/Zelle bank row isn't counted twice. Goal source `testspend`. Estimated-tax dates are generated (`estDues`) and show on the calendar when you haven't written one; Roth/SEP "this year" restart each Jan 1 (`rollYear`, last year kept in `retBy`).
- **Portable gear (b333):** `GPORT` items (hydraulic arm trainer ✈︎) you own are in every gym profile, travel too; ticking one ticks it everywhere. Its exercises log reps (set the dial).
- **Agent (b336):** Tega can `edit_quest` / `delete_quest` (open quests only) and sees the Money wishlist with `add_wish` / `edit_wish` / `delete_wish` (unclaimed only). Deletes show a Confirm button; Undo covers the wishlist too.
- **Agent web search (b336):** on the phone, Ask Tega runs with Anthropic's web search (cloud function `claude`, `web:true`) for prices, product picks and current info, and can save price + where/link on wishlist items. The web copy says it can't search. When he asks for something no action covers, Tega logs a feature request itself. Problem reports keep up to 6000 characters (was 600 — that cut a report mid-sentence).
- **Game feel (b338):** Today leads with the climb (XP bar to the next level, today's gain) and the fight (the monthly boss closest to falling, tap for its sheet); the count tiles are gone (their numbers sit on their own sections). Main quests / Dailies / Wins show their XP before you act. Every action that pays out flies "+XP" / "−HP" from your finger, pops the row you finished and plays a sound (SFX: xp, coin, hit, crit, kill, loot, level, undo; ambient audio so the silent switch mutes it; Settings → Sounds). 100+ XP, real money, loot, a season tier or a kill gets confetti. Order on Today: hero → main quests/dailies/wins → buffs → money moves → side + weekly quests → yoga/learning → calendar.
- **One HUD, many worlds (b339):** every area page (Modeling, Content, Datum, Body, Money, Mind, Social) opens with the same zone HUD (`zoneHud`) tinted by that area's color: area · rank · LV, the feats bar to the next LV (closest feat named), the area's boss (`zoneBoss`: Vault for Modeling, Tax Wyrm / closest card boss for Money, Iron Warden for Body, monthly bosses for the rest) and the open quests tagged to that area with their XP. Page tabs (`.seg`) share one shape, size and case everywhere; each page still colors them. A new area: add it to AREAS + AREA_VIEW and give `zoneBoss` its boss.

## b343
- **Goal check (goalSense):** goals follow what you actually do. With an agency (ME.ag) and no outreach of your own in 120 days, modeling outreach goals become castings (weekly target = castings booked that week, `tgt:'due'`; quarterly = your castings pace +15%), and the MODEL tree's Network branch becomes Book (tests, self-tapes). Quarter goals hit early move up to your pace; goals needing 3× your pace come down to 1.25× it; goals at 0 past half the quarter get flagged. Every change shows in the Quarter tab's Goal check with Undo (`gsKeep` stops that rule for good).
- **Circle counts itself (socAuto):** bank "going out" spends and sit-down dinners ≥ $45 become hangouts (not takeout, coffee, work, or a night already logged); calendar events with a known person's name count; "Who was there?" is an optional one-tap chip row.
- **Quest tiers:** Main gold/Legendary, Weekly purple/Epic, Side blue/Rare, Dailies green/Common, bosses red — `qHead()` + `.qt-*` classes.

## b348 — card fights, Profile, finale, draft, city
- Area bosses (Spider, Golem, Algorithm, Hermit, Fog): from CARD_START every hit is a card in your hand (rarity by damage; crit = Legendary). Played in the fight sheet (fightOpen). Dailies done today charge cards up to ×1.5; cards 3+ days old play at half. Heals still land on their own. Hits before CARD_START stay landed — no HP or XP goes back.
- Kill = 300 XP (bossXP, unchanged) + chest + a Legendary card in the collection.
- Season boss: from SEASON_CARDS the deck is every key result hit; showdown in the last 7 days of the quarter (+14 after); need = 70% of KRs. Kill = sboss (300 XP) + chest.
- Sunday Review chest = draft: 3 face up, keep 1 (same loot pool and gold).
- Profile (tap your name on Today, or the Hall in the city): holo card, hexagon of the six stats, records, collection (kills, crit hits, epic+ loot, season kills), titles to wear.
- City: boss markers and rows show a gold card count and open the fight; Titles building is now the Hall.

## b349 — the game ladder (design doc: "Tega.exe — Game System Design")
- RULES table holds every number (powers, hand, fade, charge, weakness, cap, HP %, rewards). How to play (rulesOpen) is written from it.
- Action stream (actionsIn): dailies (habit.area or a name guess), check-in, close day, Top 3, wins, side/weekly quests, gym, checks, debt payments, bookings/castings/options, deadlines, plus every old area-boss event. Each has an area from AREAS (tracks + villain live on the area).
- Weekly villain (wkBoss) from WEEKLY_START: one villain per STAT (STAT_VIL: STR Warden, DEX Golem, INT Spider, WIS Fog, CHA Hermit, LUCK Leak), the weakest stat (last 2 weeks vs last 8); HP 60% of your weekly power; heals 5% per day with no play; +20% if it escaped and returns; kill = 100 XP + chest + trophy. Monthly area bosses stop at WEEKLY_START (past kills keep their XP).
- Season deck = key results hit + weekly kills. Yearly boss (yearBoss) Dec 15–Jan 14: season kills ×3, yearly KRs, milestones; kill = 1,000 XP, title, gold frame.
- Money goals (Vault, Tax Wyrm, card debts) are money quests (Money page, Money/Model HUD), not bosses.
- Card damage: fade × charge × weakness × (1 + stat%) × title 10% × crit (LUCK%) — capped ×4. XP math unchanged; buffs untouched.
- City: villain on its district, a 🏆 per kill this quarter; ladder replaces the boss list. Profile: frame earned, 3 pinned cards, How to play, Measurements.
- Season deck builder (deckBuildOpen): key results suggested from last quarter's actions, one notch up.
- b351: Today restructured (collector card, quest tabs, versus intro); the weekly fight is a full-screen battle built from PXW battle art. Nothing new to count — plays still go through wkPlay → R_().played, so XP, chests and trophies are unchanged.
