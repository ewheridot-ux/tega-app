# Tega.exe — notes for Claude sessions

## Ask before shipping
- Every push to main builds a new iPhone app the user has to reinstall. Commit locally, show the change, and **ask before pushing or publishing the web copy**. Batch changes into one update.
- Whenever you ship (push / publish), end that reply with a short "Shipping in this update" summary of everything in it. Only when shipping.

## Private data is NOT in web/app.html
The repo is public. Everything personal (modeling history, agents, ONE statement, bank seeds, bills, events) sits between
`/*SEED:BEGIN*/` and `/*SEED:END*/`. In the repo that block is a **stub** (`SEED_STUB=1`); the real block is sealed in `ci/seed.bin`.

- iPhone build (ios.yml) injects the real block with the Supabase key before building, and refuses to build without it.
- **Publishing the web copy (artifact TvPMmYZGiDdFeLaHdWBNVs):** never publish the stub. Read the live artifact first
  (Artifact read → saved file), then:
  `python3 scripts/seed.py take <saved-live.html> web/app.html /tmp/publish.html` and publish `/tmp/publish.html`.
  If you changed the seed data itself, edit it in that full copy, then `cp` it over web/app.html and run
  `python3 scripts/seed.py split web/app.html` (re-seals ci/seed.bin and puts the stub back). Commit both.
- The app shows a warning toast if it ever runs with the stub.

## Checks
`node tests/run.mjs [file]` — boots the app, renders every page, XP never drops, booking parser, yoga timer. Runs in ios.yml before every build.
`node tests/perf.mjs [file] [--shots DIR]` — phone feel on a real-sized made-up state (tests/fixture.js), iPhone 13 profile: swipe never blank, one #view, no transform left on #view, Life pages get `data-look="street"`, avatar on the first render, render() < 100 ms per page, finger drags (next tab beside the finger, spring-back, a seen tab drags with no redraw), tab highlight slide, section dissolve. Drag checks need Touch, so they run in Chromium only. `PW_ENGINE=webkit` for WebKit; ios.yml runs both.

## Sync
- Gmail/Instagram: scheduled task "Tega.exe daily sync" (6:46am, 1:46pm, 7:46pm CT) seals a feed → ci/feed/feed.bin → feed.yml → Supabase `feed/latest`.
  Booking email bodies arrive as `gmail_bodies`. Each source's arrival time is in `feed/latest.stamps` (Settings → Sync status).
- Bank: bank.yml every 3h. Morning brief = the phone's own 9am notification (`window.tegaBrief`). The old Claude morning brief task is disabled because it read the web copy's database, not the phone's.
- **Finger pass (perf.mjs, Chromium):** every NAV_ORDER page and tab, and every no-argument `…Open/…Sheet/…Library/…More` sheet (found at run time), gets real finger drags both ways; each scroller must scroll and no sheet may drag closed. The fixture fills Ask Tega / Tega Plan chats so their lists scroll. New sheets: give them a no-argument opener with one of those names and they're covered.
