# Tega.exe — notes for Claude sessions

## Ask before shipping
- Every push to main builds a new iPhone app the user has to reinstall. Commit locally, show the change, and **ask before pushing or publishing the web copy**. Batch changes into one update.
- Whenever you ship (push / publish), end that reply with a short "Shipping in this update" summary of everything in it. Only when shipping.

## Source lives in web/src (b366)
`web/app.html` is BUILT from the parts in `web/src/` (listed in order in `web/src/manifest.json`: css/, js/ by area, art/ for the big sprite blobs).
- Edit the part, then `node scripts/app-src.mjs pack` (rebuilds web/app.html byte for byte). Commit both.
- If a tool edits web/app.html directly (seed.py split, a one-off script): `node scripts/app-src.mjs unpack` afterwards.
- `node scripts/app-src.mjs check` runs in ios.yml before the seed goes in; the build refuses if they disagree.
- The sprite sheets are parts with `out`: pack writes them to `web/art/*.js`, loaded by `<script src>` before the app script (build-www copies web/art). Never read web/src/art.
- Your own walking sprites (`me_*`) are private: sealed in `ci/me.bin`, put into `web/art/me.js` by ios.yml (`seed.py inject-me`). The public me.js is a stub; without it a townsperson walks instead.
- Find code with grep in web/src/js and web/src/css.
- **CSS (b367):** everything up to b366 is inside `@layer legacy`. New CSS goes in `css/70-new.css` above the `/* @css-insert` marker, unlayered: plain selectors win, no `:not(#z)` tricks. To beat an old `!important`, use `@layer override{ … !important }`. Use the tokens: `var(--c-ink|panel|card|line|text|text-soft|muted|gold|good|hurt|fire|cyan|blue|magic)` and `var(--f-title|label|msg|num|body)` (Bungee, Press Start 2P, VT323, Jersey 25, Pixelify Sans). Canvas code can't use var().

## Private data is NOT in web/app.html
The repo is public. Everything personal (modeling history, agents, ONE statement, bank seeds, bills, events) sits between
`/*SEED:BEGIN*/` and `/*SEED:END*/`. In the repo that block is a **stub** (`SEED_STUB=1`); the real block is sealed in `ci/seed.bin`.

- iPhone build (ios.yml) injects the real block with the Supabase key before building, and refuses to build without it.
- **Publishing the web copy (artifact TvPMmYZGiDdFeLaHdWBNVs):** never publish the stub. Read the live artifact first
  (Artifact read → saved file), then:
  `python3 scripts/seed.py take <saved-live.html> web/app.html /tmp/publish.html` and publish `/tmp/publish.html` as index.html
  together with every web/art/*.js as art/*.js (publish_files). For art/me.js use `python3 scripts/seed.py take-me <saved-live.html or its art/me.js> /tmp/me.js`.
  If you changed the seed data itself, edit it in that full copy, then `cp` it over web/app.html and run
  `python3 scripts/seed.py split web/app.html` (re-seals ci/seed.bin and puts the stub back), then `node scripts/app-src.mjs unpack`. Commit all.
- The app shows a warning toast if it ever runs with the stub.

## Glitch reports (b368) — check these at the start of every session
The phone logs every error and sends "Report a glitch" (shake, or Settings) into its own private data (`reports/…`). To read them:
`python3 scripts/reports.py keygen` → commit ONLY `ci/reports/claude.pub` to the `reports` branch and push that branch (never main) →
the Reports workflow locks every report to that key and commits `ci/reports/out/*.bin` → `git fetch origin reports && git checkout origin/reports -- ci/reports/out`
→ `python3 scripts/reports.py open` (json + screenshot in /tmp/reports). The private key stays in /tmp; never commit it.

## Checks
`node tests/shots.mjs --out DIR [--base DIR]` — #45 visual regression (made-up data, fixed date). ios.yml compares every page and sheet with the last build's;
a page that changed and is not listed for this build in `tests/shots-expect.txt` ("bNNN: page-x, sheet-y") stops the build. List the pages you meant to change.
`node tests/run.mjs [file]` — boots the app, renders every page, XP never drops, booking parser, yoga timer. Runs in ios.yml before every build.
`node tests/perf.mjs [file] [--shots DIR]` — phone feel on a real-sized made-up state (tests/fixture.js), iPhone 13 profile: swipe never blank, one #view, no transform left on #view, Life pages get `data-look="street"`, avatar on the first render, render() < 100 ms per page, finger drags (next tab beside the finger, spring-back, a seen tab drags with no redraw), tab highlight slide, section dissolve. Drag checks need Touch, so they run in Chromium only. `PW_ENGINE=webkit` for WebKit; ios.yml runs both.

## Sync
- Gmail/Instagram: scheduled task "Tega.exe daily sync" (6:46am, 1:46pm, 7:46pm CT) seals a feed → ci/feed/feed.bin → feed.yml → Supabase `feed/latest`.
  Booking email bodies arrive as `gmail_bodies`. Each source's arrival time is in `feed/latest.stamps` (Settings → Sync status).
- Bank: bank.yml every 3h. Morning brief = the phone's own 9am notification (`window.tegaBrief`). The old Claude morning brief task is disabled because it read the web copy's database, not the phone's.
- **Finger pass (perf.mjs, Chromium):** every NAV_ORDER page and tab, and every no-argument `…Open/…Sheet/…Library/…More` sheet (found at run time), gets real finger drags both ways; each scroller must scroll and no sheet may drag closed. The fixture fills Ask Tega / Tega Plan chats so their lists scroll. New sheets: give them a no-argument opener with one of those names and they're covered.
