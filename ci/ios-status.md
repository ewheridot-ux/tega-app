# iPhone build #215 — failure

Sat Dec 12 20:49:39 UTC 2026

```
✓ real phone size: year fight clear of the status bar
✓ real phone size: check-in clear of the status bar
✓ real phone size: day clear clear of the status bar
✓ real phone size: level up clear of the status bar
✓ real phone size: drop clear of the status bar
✓ real phone size: choose 1 clear of the status bar
✓ real phone size: top_today clear of the status bar
✓ real phone size: top_week clear of the status bar
✓ real phone size: top_money clear of the status bar
✓ real phone size: top_gym clear of the status bar
✓ real phone size: cover clear of the status bar
✓ real phone size: no errors
✓ no errors anywhere
✓ b381: Sunday review ceremony — 9 screens/4 acts, card of the week, weakness, you pick next villain, lock gives a graded chest + shelf — {"full":true,"nine":true,"mvp":true,"pick":true,"locked":true,"weak":true,"trophy":true,"shelf":true,"closed":true}
✓ b380: Sunday review builds next week — verdict, quest list with WHEN cues, season suggestions add, cues show on next week's cards — {"verdict":true,"build":true,"added":true,"cue":true}
✓ b379: 5-Year — Vision banner (no boss), six worlds (tap → year), milestone banners that claim + flip — {"hero":true,"worlds":true,"claim":true}
✓ b378: Year — Old Year bar → showdown, four seasons (tap → season), objective banners, no repeated showdown line — {"boss":true,"seasons":true,"banners":true,"noDup":true}
✓ b376: Season pass — SEASON tab, boss bar → finale, a chest per week scrolled to now, objective banners with a card that fills and flips once at 100%, Season Close — {"tab":true,"boss":true,"scrolled":true,"rows":true,"opens":true,"plaques":true,"flips":true,"staysUp":true}
✓ b375: Week quest board — villain bar → fight, a card per weekly quest that toggles and turns gold, past weeks get a day strip, review stays — {"cards":true,"toggle":true,"boss":true,"inside":true,"review":true,"past":true}
✓ b370: Today hand — 3 real cards, empty → editor, editor saves text/area/quest/when, rarity climbs, everything inside the frame — {"three":true,"editor":true,"saved":true,"rare":true,"artSized":true,"legend":true,"inside":true}
✓ b369: Your data card (status, copies, Undo today, Pick a day, Export all) — {"card":true,"undoOff":true,"three":true,"pick":true}
✓ b368: errors are logged, taps kept, Report a glitch opens with CANCEL / SEND and sends (or queues offline) — {"logged":true,"taps":true,"card":true,"buttons":true,"gold":true,"sent":true}
✓ b367: tokens defined; a plain new rule beats an old high-specificity one; @layer override beats an old !important — {"tok":true,"plainWins":true,"overrideWins":true}
✓ b366: art files load (frames, bosses, logo, avatar sprite, walker, pixel emoji, town) — {"frames":true,"boss":true,"logo":true,"pxl":true,"walker":true,"emoji":true,"town":true}
✓ b366: without the art files the app still boots (no crash)

all checks passed
testing app.html · engine chromium
fixture {"days":60,"txns":2183,"gym":24}
✓ avatar gets baked and saved on the phone
✓ avatar is a real picture on the first render (not a placeholder), cloud still loading
✓ avatar painted within 300 ms of the app's first frame — -495 ms
page-change render ms today:80 week:100 quests:70 model:92 content:70 datum:69 gym:99 money:68 social:41 learn:68 city:52 evolve:149
after-data-change render ms today:125 week:133 quests:120 model:150 content:143 datum:121 gym:143 money:108 social:88 learn:131 city:119 evolve:195
✓ render today < 100 ms — 80 ms
✓ render week < 100 ms — 66 ms (first look 100)
✓ render quests < 100 ms — 70 ms
✓ render model < 100 ms — 92 ms
✓ render content < 100 ms — 70 ms
✓ render datum < 100 ms — 69 ms
✓ render gym < 100 ms — 99 ms
✓ render money < 100 ms — 68 ms
✓ render social < 100 ms — 41 ms
✓ render learn < 100 ms — 68 ms
✓ render city < 100 ms — 52 ms
✗ render evolve < 100 ms — 109 ms (first look 149)
✓ a tap that saves data (commit) on Today < 200 ms — 190 ms
✓ Life look via #life — study/street
✓ Life look via #social — study/street
✓ Life look via #learn — study/street
✓ swipe social: page never blank — min opacity 1.00 over 28 frames
✓ swipe social: one #view — 1
✓ swipe social: no transform left on #view
✓ swipe social: moved to next tab
✓ swipe social: header and tab bar hold still — 0 px
✓ swipe social: the tab's content slides — 390 px
✓ swipe week: page never blank — min opacity 1.00 over 21 frames
✓ swipe week: one #view — 1
✓ swipe week: no transform left on #view
✓ swipe week: moved to next tab
✓ swipe week: header and tab bar hold still — 0 px
✓ swipe week: the tab's content slides — 390 px
✓ swipe today: page never blank — min opacity 1.00 over 24 frames
✓ swipe today: one #view — 1
✓ swipe today: no transform left on #view
✓ swipe today: moved to next tab
✓ swipe today: header and tab bar hold still — 0 px
✓ swipe today: the tab's content slides — 390 px
✓ swipe money: page never blank — min opacity 1.00 over 32 frames
✓ swipe money: one #view — 1
✓ swipe money: no transform left on #view
✓ swipe money: moved to next tab
✓ swipe money: header and tab bar hold still — 0 px
✓ swipe money: the tab's content slides — 390 px
✓ swipe gym: page never blank — min opacity 1.00 over 38 frames
✓ swipe gym: one #view — 1
✓ swipe gym: no transform left on #view
✓ swipe gym: moved to next tab
✓ swipe gym: header and tab bar hold still — 0 px
✓ swipe gym: the tab's content slides — 390 px
✓ swipe social: next tab keeps your scroll — was 500 → 500
✓ swipe today: next tab keeps your scroll — was 500 → 500
✓ swipe money: next tab keeps your scroll — was 500 → 503
✓ swipe: past the last tab (or on a page with no tabs) it goes to the next page; short drags spring back; the ends stay put — {"lastTab":true,"spring":true,"next":true,"end":true,"prev":true}
✓ drag social (scrolled 300): next tab shows beside your finger, no gap
✓ drag social: scroll holds while dragging
✓ drag social: let go early → back on the same tab
✓ drag social: long drag → next tab, same height
✓ drag social: nothing left transformed
✓ drag today (scrolled 300): next tab shows beside your finger, no gap
✓ drag today: scroll holds while dragging
✓ drag today: let go early → back on the same tab
✓ drag today: long drag → next tab, same height
✓ drag today: nothing left transformed
✓ drag money (scrolled 300): next tab shows beside your finger, no gap
✓ drag money: scroll holds while dragging
✓ drag money: let go early → back on the same tab
✓ drag money: long drag → next tab, same height
✓ drag money: nothing left transformed
✓ swipe to a seen tab (social): its copy is right beside your finger
✓ swipe to a seen tab (social): no redraw while dragging — 0 redraws
✓ swipe to a seen tab (social): let go early → nothing redrawn, same tab — 0 redraws
✓ swipe to a seen tab (social): lands with one redraw, same height — 1 redraws
✓ swipe to a seen tab (money): its copy is right beside your finger
✓ swipe to a seen tab (money): no redraw while dragging — 0 redraws
✓ swipe to a seen tab (money): let go early → nothing redrawn, same tab — 0 redraws
✓ swipe to a seen tab (money): lands with one redraw, same height — 1 redraws
✓ lost finger-lift: a new touch settles the half-way swipe
✓ lost finger-lift: redraws are not held afterwards
✓ lost finger-lift: with no new touch, it settles by itself (past a quarter → next tab)
✓ tab highlight slides to the new tab
✓ tab highlight cleans up after the slide
✓ changing section: the old page dissolves over the new one
✓ changing section: nothing left behind
✓ start: the avatar-style library is not loaded (your pixel avatar doesn't need it)
✓ Ask Tega: finger drag scrolls the chat up, sheet stays open — {"st0":1356,"open":true,"st":1114}
✓ Ask Tega: at the top of the chat, pulling down still closes the sheet
✓ finger pass: every page/tab and 27 sheets scroll both ways under a finger, no sheet drags closed
✓ no page errors
1 check(s) failed
```
