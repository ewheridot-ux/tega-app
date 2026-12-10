# iPhone build #204 — failure

Thu Dec 10 05:46:18 UTC 2026

```
✓ swipe today: one #view — 1
✓ swipe today: no transform left on #view
✓ swipe today: moved to next tab
✓ swipe today: header and tab bar hold still — 0 px
✓ swipe today: the tab's content slides — 390 px
✓ swipe money: page never blank — min opacity 1.00 over 51 frames
✓ swipe money: one #view — 1
✓ swipe money: no transform left on #view
✓ swipe money: moved to next tab
✓ swipe money: header and tab bar hold still — 0 px
✓ swipe money: the tab's content slides — 390 px
✓ swipe gym: page never blank — min opacity 1.00 over 40 frames
✓ swipe gym: one #view — 1
✓ swipe gym: no transform left on #view
✓ swipe gym: moved to next tab
✓ swipe gym: header and tab bar hold still — 0 px
✓ swipe gym: the tab's content slides — 390 px
✓ swipe social: next tab keeps your scroll — was 500 → 500
✓ swipe today: next tab keeps your scroll — was 500 → 501
✓ swipe money: next tab keeps your scroll — was 500 → 500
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
✓ Ask Tega: finger drag scrolls the chat up, sheet stays open — {"st0":1356,"open":true,"st":1171}
✓ Ask Tega: at the top of the chat, pulling down still closes the sheet
✓ finger pass: every page/tab and 24 sheets scroll both ways under a finger, no sheet drags closed
✓ no page errors
all perf checks passed
testing app.html · engine webkit
fixture {"days":60,"txns":2183,"gym":24}
✓ avatar gets baked and saved on the phone
✓ avatar is a real picture on the first render (not a placeholder), cloud still loading
✗ avatar painted within 300 ms of the app's first frame — 385 ms (best of 3: 468, 385, 485)
page-change render ms today:22 week:9 quests:11 model:27 content:18 datum:22 gym:24 money:28 social:13 learn:22 city:24 evolve:36
after-data-change render ms today:54 week:44 quests:53 model:71 content:54 datum:64 gym:79 money:89 social:70 learn:90 city:74 evolve:114
✓ render today < 100 ms — 22 ms
✓ render week < 100 ms — 9 ms
✓ render quests < 100 ms — 11 ms
✓ render model < 100 ms — 27 ms
✓ render content < 100 ms — 18 ms
✓ render datum < 100 ms — 22 ms
✓ render gym < 100 ms — 24 ms
✓ render money < 100 ms — 28 ms
✓ render social < 100 ms — 13 ms
✓ render learn < 100 ms — 22 ms
✓ render city < 100 ms — 24 ms
✓ render evolve < 100 ms — 36 ms
✗ a tap that saves data (commit) on Today < 200 ms — 208 ms
✓ Life look via #life — study/street
✓ Life look via #social — study/street
✓ Life look via #learn — study/street
✓ swipe social: page never blank — min opacity 1.00 over 44 frames
✓ swipe social: one #view — 1
✓ swipe social: no transform left on #view
✓ swipe social: moved to next tab
✓ swipe social: header and tab bar hold still — 0 px
✓ swipe social: the tab's content slides — 390 px
✓ swipe week: page never blank — min opacity 1.00 over 44 frames
✓ swipe week: one #view — 1
✓ swipe week: no transform left on #view
✓ swipe week: moved to next tab
✓ swipe week: header and tab bar hold still — 0 px
✓ swipe week: the tab's content slides — 390 px
✓ swipe today: page never blank — min opacity 1.00 over 40 frames
✓ swipe today: one #view — 1
✓ swipe today: no transform left on #view
✓ swipe today: moved to next tab
✓ swipe today: header and tab bar hold still — 0 px
✓ swipe today: the tab's content slides — 390 px
✓ swipe money: page never blank — min opacity 1.00 over 39 frames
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
✓ swipe money: next tab keeps your scroll — was 500 → 500
✓ tab highlight slides to the new tab
✓ tab highlight cleans up after the slide
✓ changing section: the old page dissolves over the new one
✓ changing section: nothing left behind
✓ start: the avatar-style library is not loaded (your pixel avatar doesn't need it)
✓ no page errors
2 check(s) failed
```
