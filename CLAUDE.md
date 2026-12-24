# Tega.exe — notes for Claude sessions

## Ask before shipping
- Every push to main builds a new iPhone app the user has to reinstall. Commit locally, show the change, and **ask before pushing or publishing the web copy**. Batch changes into one update.
- **Dec 24, the user's call: stop offering to ship each fix.** Work on `game-first` through as much of the app as possible; only bring up a build when the whole overhaul is worth showing, or when something on the phone is broken.
- Whenever you ship (push / publish), end that reply with a short "Shipping in this update" summary of everything in it. Only when shipping.

## Source lives in web/src (b366)
`web/app.html` is BUILT from the parts in `web/src/` (listed in order in `web/src/manifest.json`: css/, js/ by area, art/ for the big sprite blobs).
- Edit the part, then `node scripts/app-src.mjs pack` (rebuilds web/app.html byte for byte). Commit both.
- If a tool edits web/app.html directly (seed.py split, a one-off script): `node scripts/app-src.mjs unpack` afterwards.
- `node scripts/app-src.mjs check` runs in ios.yml before the seed goes in; the build refuses if they disagree.
- The sprite sheets are parts with `out`: pack writes them to `web/art/*.js`, loaded by `<script src>` before the app script (build-www copies web/art). Never read web/src/art.
- Your own walking sprites (`me_*`) are private: sealed in `ci/me.bin`. **b441:** they travel in your account's `okr/seed` as `PXW_ME` (image data only) and the build carries only the stub me.js; without them a townsperson walks instead.
- Find code with grep in web/src/js and web/src/css.
- **CSS (b367):** everything up to b366 is inside `@layer legacy`. New CSS goes in `css/80-one.css` (b445; the one style) or, for one feature, `css/70-new.css` above the `/* @css-insert` marker, unlayered: plain selectors win, no `:not(#z)` tricks. To beat an old `!important`, use `@layer override{ … !important }`. Use the tokens: `var(--c-ink|panel|card|line|text|text-soft|muted|gold|good|hurt|fire|cyan|blue|magic)` and `var(--f-title|label|msg|num|body)` (all Jersey 15 since b445). Canvas code can't use var().

## Private data is NOT in web/app.html
The repo is public. Everything personal (modeling history, agents, ONE statement, bank seeds, bills, events) sits between
`/*SEED:BEGIN*/` and `/*SEED:END*/`. In the repo that block is a **stub** (`SEED_STUB=1`); the real block is sealed in `ci/seed.bin`.

- **b440 (App Store): the iPhone build no longer injects the real block** — it must carry the stub. Your private data lives in your account as `okr/seed` (written by the one-off `seed-to-account.yml`, which merges and logs counts only) and the app swaps it in at sign-in (`seedApply`, cached as `tega-seed`). Cards and bills (`CARDS`, `BILL_ALERTS`) are empty in code and come from the account too. Never let a CI step print seed values: public logs.
- **Publishing the web copy (artifact TvPMmYZGiDdFeLaHdWBNVs):** never publish the stub. Read the live artifact first
  (Artifact read → saved file), then:
  `python3 scripts/seed.py take <saved-live.html> web/app.html /tmp/publish.html` and publish `/tmp/publish.html` as index.html
  together with every web/art/*.js as art/*.js and web/fonts/Jersey15.ttf as fonts/Jersey15.ttf (publish_files). For art/me.js use `python3 scripts/seed.py take-me <saved-live.html or its art/me.js> /tmp/me.js`.
  If you changed the seed data itself, edit it in that full copy, then `cp` it over web/app.html and run
  `python3 scripts/seed.py split web/app.html` (re-seals ci/seed.bin and puts the stub back), then `node scripts/app-src.mjs unpack`. Commit all.
- The app shows a warning toast if it ever runs with the stub.

## Glitch reports (b368) — check these at the start of every session
The phone logs every error and sends "Report a glitch" (shake, or Settings) into its own private data (`reports/…`). To read them:
`python3 scripts/reports.py keygen` → commit ONLY `ci/reports/claude.pub` to the `reports` branch and push that branch (never main) →
the Reports workflow locks every report to that key and commits `ci/reports/out/*.bin` → `git fetch origin reports && git checkout origin/reports -- ci/reports/out`
→ `python3 scripts/reports.py open` (json + screenshot in /tmp/reports). The private key stays in /tmp; never commit it.

## Accounts (b438) — App Store
Phone accounts are Supabase email/password; each save is a `docs` row locked to its owner (RLS), with `docs_history`. Settings → Account: sign out, Delete account (types DELETE → `supabase/functions/delete-account`: blobs via `owned_blobs`, history, then the auth user; docs cascade). The `claude` function refuses the public key alone (signed-in user or service key only). Deploy server changes by touching `ci/run-supabase`. The App Store plan: Docs artifact PHWJJR1YPoPukFPLGZjGGT; every update follows its 'Rules every update follows' list.

## THE ORDER NOW (Dec 23, the user's call): the game first, the App Store last
The user oversees finished stages; they don't want step-by-step questions. Rules: `docs/rulebook.md`. Decide small things from the Story Bible (Docs 7w7WD3f7hFqEtMLPjH3D54), Game System Design (Docs EK5J7QPAGACr6hdgoXzas6) and docs/decisions.md. When they disagree, the newest dated decision wins (Dec 16: deck + relics only; no stats, talents, classes, gear bonuses). Work on `game-first`; one build per finished stage, asked for once.
Audit at true phone width, Dec 23: the app is three designs at once.
1. **One app.** Old header + four boxes still on Arena, Week, Season, Year, 5-Year, Character, old city. Area pages = new scene, then the old area banner (second name + level), then the old tool in its own fonts (11+ font families in all). Cards in two designs; Today shows Top 3 a second time as big cards. Removed systems still on screen: Forge "+3% XP", buffs/debuffs ×1.05, HP, "Dexterity", skill tree text, stats in How to play. The old Tega City duplicates the Map. Cut names (MOLTEN GOL, GYM SESSIO). Up to 50 texts under 10 px on a page.
   **Built (b445, on `game-first`).** Scenes for the pages that had none are in `js/351-one.js`; the one style is `css/80-one.css` (loaded last, override layer: change looks there, not in the old sheets). `web/fonts/` ships in both builds; publish it with the web copy too. Removed from the screens: old header, Tega City, World tab, Forge, HP, buffs, Shadow, stats, classic/light looks. Still in the maths, for stage 2 to settle: XP multipliers (`xpMult`) and shop power-ups. `node tests/look.mjs --out DIR [pages|fn()]` photographs any screen; `node tests/monkey.mjs --n 500 --seed N` taps at random and reports glitches.
2. **One rulebook.** Merge the design docs, remove contradictions, one rule per thing.
   **Built (b446, on `game-first`).** `docs/rulebook.md` is the only rules page and wins over every other doc and comment; `node tests/rules.mjs` reads every screen and checks the maths against it. XP is the plain amount from `honestFrom` on. `retry-mac.yml` restarts a build that got no Mac.
3. **A fight worth playing.** Real choices each night, villains that play differently, checked by simulation and by playing.
   **Built (b447, on `game-first`).** Table `V4` in 343-fight3.js: one signature move per villain (Story Bible), a set rhythm (`V4PLAN`), a winded night after. Starts the first Monday after the build (`R.v4From`); older weeks keep `p3Intent0`. All damage maths is `p3RelicNight` in 345-deck.js. `node tests/fight.mjs` = thousands of weeks per villain; run it with econ.mjs after any fight change.
4. **The year is the story (Dec 23, the user's call).** The battles are the centre; no lore on the side. The user turned down the Lanternlands story (generic) and the Tallow lamp mystery (branch `story-tallow`: weak, too far from the fights). Direction they like: **The Callout** — villains call you out on your real weekly goals, beaten ones join your corner with their move, and the champion at the end is **you, last year**, with a deck of real dated actions.
   **Trial fight built (b449, on `game-first`)**: 352-champ.js, opened from the Arena; pays nothing. `node tests/champ.mjs --shots DIR` simulates and plays it. He is the **final** boss only; the user wants the bosses, quests, stats and the nightly card fight kept.
   **The week as a quest line built (b450, on `game-first`)**: 353-callout.js. Monday callout on up to three real weekly goals, each one a shield; six stats are back (this replaces Dec 16's no-stats rule). `node tests/callout.mjs`. 
   **b452 (on `game-first`)**: 354-quests.js: season boss powers (`sq*`, from Frost 2027), side quests (`sd*`), your corner, last year's you as the 2027 year boss (`chYear`). `node tests/quests.mjs [--sim]`.
   **b451 (on `game-first`)**: END TURN had ignored taps since b419 (`all:unset` wiped `pointer-events`); `node tests/taps.mjs` now presses with a real finger. Never test a button only by calling its function. The look below the scenes is `css/85-signs.css` (loaded last): coloured header plate per place (`--pl/--ph/--ps`), rows, tabs, sheets with a wooden plank. Change looks there.
   **b453 (on `game-first`, not shipped): the overhaul.** The old story is gone (`347-start.js`: the Marshal `mrSay`, season opening `seaCard`, first-day quests). `355-class.js`: six classes with one move a fight, clothes that add to an area's cards (`grNow`), stars +1 power (`evOn`); a played night stores `cl` and `gr`. `356-cards.js` + `css/86-play.css`: the one card (`pcHtml`; `btCard`, `rwCard` and `CAMP.kit.card` all draw it), pictures by words (`CART3`), the fight stage and its animation (`f3Strike`). `357-goals.js`: each goals page shows the card a goal deals. New art: `art/pxp.js`, made on the `art-places` branch (`sprites/plan16.json`, `ci/run-pixellab`; pushing there builds no app).
   **b454 (on `game-first`, not shipped): the user's notes on b453.** `356-cards.js`: the card is painted on a 72×111 grid (`pcPaint`), the ribbon says the kind, the paper says the real goal it moves (`goalOf`, `pcWords`) with its progress. `cbSort` puts partners side by side with a gold ×2 link; on the table a current joins them. `f3Strike`: ×N means he hits N times; every body on the stage is a `Body5` canvas playing its own frames (`_atk`, `_idle`, `_hit`), nothing is moved by a wobble. `f3Burn`: a beaten villain burns away and leaves his card. `sceneAlive`: people in scenes play standing frames. The user's own frames are `me_atk`/`me_idle`, sealed in `ci/me2.bin`; they reach the phone only when `seed-to-account.yml` is run at ship time. Never draw a sprite at a scale that isn't a whole number. The first draw can come before the last scripts have run: guard with `window.pcReady`.
5. **Polish, then the App Store** (phases 1-4 below are done and wait).

## App Store background (Dec 22)
- **Decided:** ship to the App Store. One codebase, **two builds**: the current app (bundle `com.ewheridot.tegaexe`) becomes your **personal** build (TestFlight internal only) with Modeling, Datum, Content and the Gmail/bank syncs; a **new public** app ships the core (Body, Mind, Money by hand, the game). Strip the personal areas at build time (a flavor flag), never hide them behind an account check (Apple 2.3.1 hidden features, 2.5.2 no downloaded code).
- **Phase 2 (new player) is built on `wip-b442`, not shipped:** a new save (`seed()` stub) is empty and carries `S.fresh` = the day it started; established saves never have it. With `S.fresh`: first-day quests (`setup*` in 347-story.js: name, look, first lantern, first goal), a townsperson portrait (`lookSVG`), no penalties for days before joining, no recap of a season they never played. Fillers with real people, purchases and pay were removed from code (they live in the user's save). Never put a real name, amount or date in a default.
- **Phase 3 (syncs + two builds) is built on `wip-b442`, not shipped.** `PUBLIC` (010-core.js) is false in web/app.html, your personal app. `node scripts/flavor.mjs` makes the App Store app in `dist/public`: PUBLIC becomes true, `web/src/public/public.mjs` drops table rows and rewords text, `web/src/public/overlay.js` replaces functions by name, everything unreachable is deleted, then `config/public-deny.json` is the gate (any personal word stops the build). `FLAVOR=public npm run build` makes the phone folder. A rule that no longer matches stops the build: fix it there, not in your own code.
  - Public app: areas are Gigs, Projects and Content (general versions); Money is by hand + CSV from any bank (no tax or investing advice); no connectors; Health and Calendar only after the player turns them on in Plug-ins; no location.
  - Ask Tega: 40 uses a player a day, counted in `ai_usage` (migration 20261222). `AI_UNCAPPED` = GitHub secret with your account id. Not live until merged and `ci/run-supabase` is touched.
  - Checks: `node tests/fresh.mjs --web dist/public --public` (plays the public app and reads every screen for personal words), `node tests/ai-cap.mjs`. Both run in ios.yml.
- **Phase 4 (store paperwork) is built on `wip-b442`, not shipped.** Everything that names the public app is in `config/public-app.json` (bundle `com.tegaexe.app`, US only, iPhone only). The user wants NO "Tega" in it; "Life RPG" / "Guide" are working names until `nameConfirmed` is true. `node scripts/public-app.mjs check` is the upload gate.
  - `ios-public.yml` (by hand only): upload off = practice compile, registers nothing; upload on = TestFlight. `scripts/public-app.mjs native DIR` makes the public Swift copies (no tape vault). Icon: `scripts/public_icon.py` → `assets-public/` (a lantern, no letters).
  - Asks in context: AI (`pubAiGate` in overlay.js: nothing goes to Anthropic before Allow, Apple 5.1.2(i)), reminders (deadline, rest timer, Settings), Health writing and calendar writing off until turned on, no location. Any new AI call must go through `sampleLib`.
  - Art the word filter can't see: your portrait (`pxl.js`, `PXL.idleHD`, `mood_*`) and the Datum logo are emptied in flavor.mjs.
  - Pop-up help text needs `class="help keep note"` or it is hidden.
  - Paperwork: `docs/store/listing.md` (listing, privacy label, review notes, steps), `web/src/public/pages/` → `public-app.mjs pages` → docs/. `tests/store.mjs` = demo player + screenshots; `demo-account.yml` = reviewer's account (secrets DEMO_EMAIL, DEMO_PASSWORD).
  - **Before any stranger signs up, the server part must be live:** the syncs write only to the owner (`scripts/owner.py`; optional secret TEGA_OWNER), players can't list others' photos (migration 20261223), health/reports jobs read only the owner. Copy `scripts/reports.py` and `scripts/owner.py` to the `reports` branch too.
- **Next: phase 5 (submit).** Needs the user: final name, support email, App Store Connect record, DEMO_* secrets, a working Anthropic key. Open risk: the app needs an account before anything opens (Apple 5.1.1(v) may ask for play without sign-in). `yt.html` is served from this repo's GitHub Pages, so the repo can't simply be made private.
- **Working rules (cost):** one TestFlight build per phase, not per step; run only the tests you touched locally and let CI run the full set; decide a phase's questions in one round; fresh session per phase.
- **Open:** the Anthropic key (GitHub secret ANTHROPIC_API_KEY) is rejected since Dec 19 — Ask Tega, news and video picks are off until the user replaces it.

## Checks
`node tests/shots.mjs --out DIR [--base DIR]` — #45 visual regression (made-up data, fixed date). ios.yml compares every page and sheet with the last build's;
a page that changed and is not listed for this build in `tests/shots-expect.txt` ("bNNN: page-x, sheet-y") stops the build. List the pages you meant to change.
`node tests/fresh.mjs [--shots DIR]` — a brand-new account: nothing in it, the four first-day quests, then 8 made-up days, every page and sheet, no errors. Runs in ios.yml.
`node tests/run.mjs [file]` — boots the app, renders every page, XP never drops, booking parser, yoga timer. Runs in ios.yml before every build.
`node tests/perf.mjs [file] [--shots DIR]` — phone feel on a real-sized made-up state (tests/fixture.js), iPhone 13 profile: swipe never blank, one #view, no transform left on #view, Life pages get `data-look="street"`, avatar on the first render, render() < 100 ms per page, finger drags (next tab beside the finger, spring-back, a seen tab drags with no redraw), tab highlight slide, section dissolve. Drag checks need Touch, so they run in Chromium only. `PW_ENGINE=webkit` for WebKit; ios.yml runs both.

## Economy & timeline (b408) — every update that gives, sells or unlocks anything
The user's rule: the amount and variety of rewards must match the game's economy and timeline, for every update.
- `node tests/econ.mjs` simulates 2027 for light / typical / strong players on the real rules (~30 s) and fails if sizing breaks. Run it, and add a check to it, whenever an update adds or changes a reward, price, drop rate, unlock, cosmetic or anything gold buys. Quote its numbers when showing the change.
- Reference (b408): gold a season ≈ 1,000 / 1,900 / 3,000; a year ≈ 4,100 / 7,500 / 11,600; LV 8 by Mar / Feb / Feb; villain wins ≈ 63 / 71 / 79%; season tiers ≈ 8 / 10 / 11.
- Sizing rules: one season's new cosmetics ≤ 40% of a typical season's gold; cosmetics ≤ 30% of anyone's year; light gets some, typical most, strong all; stretch rewards (tier 11+) never for light. Real rewards stay the main sink ($1 = 15 gold).
- Timeline: new content arrives with the seasons (Frost Jan, Bloom Apr, Heat Jul, Harvest Oct) and the level road (`LV_ROAD`), not all at once. Seasonal items return the next year. Unlocks promised on the level road must open at that level.

## Sync
- Gmail/Instagram: scheduled task "Tega.exe daily sync" (6:46am, 1:46pm, 7:46pm CT) seals a feed → ci/feed/feed.bin → feed.yml → Supabase `feed/latest`.
  Booking email bodies arrive as `gmail_bodies`. Each source's arrival time is in `feed/latest.stamps` (Settings → Sync status).
- Bank: bank.yml every 3h. Morning brief = the phone's own 9am notification (`window.tegaBrief`). The old Claude morning brief task is disabled because it read the web copy's database, not the phone's.
- **Finger pass (perf.mjs, Chromium):** every NAV_ORDER page and tab, and every no-argument `…Open/…Sheet/…Library/…More` sheet (found at run time), gets real finger drags both ways; each scroller must scroll and no sheet may drag closed. The fixture fills Ask Tega / Tega Plan chats so their lists scroll. New sheets: give them a no-argument opener with one of those names and they're covered.
