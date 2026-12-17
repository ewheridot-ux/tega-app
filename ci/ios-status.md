# iPhone build #225 — failure

Thu Dec 17 03:49:44 UTC 2026

```
✓ b407: adaptive villain, earned season tiers, daily clear = gold — {"adj":true,"tierSrc":true,"chest":true}
✓ b404/b405: season finale + focus class pick, haptic kinds — {"data":true,"open":true,"title":true,"trophy":true,"pickSlide":true,"saved":true,"focusOf":true,"closed":true,"hk":true}
✓ b403: shelter — turns on after 3 low check-ins, Today + fight paused, friend text, ends — {"on":true,"today":true,"paused":true,"fight":true,"sms":true,"ended":true,"better":true}
✓ b402: comeback card after 2 empty days, gold, one COMEBACK label; no escape penalty — {"you":true,"card":true,"look":true,"noEsc":true}
✓ b401: rest cards — slept well (7h+), rest day once a week, old weeks untouched — {"slept":true,"short":true,"limit":true,"left":true,"restCard":true,"oldWeeks":true}
✓ b400: terrain — blaze/clear/mist/rain from morning energy, label under the villain box, nothing on clear days — {"blaze":true,"clear":true,"none":true,"mist":true,"rain":true,"noHealIntent":true,"ui":true,"below":true,"clearUi":true}
✓ b398: number gem + powered cards — {"numInGem":true,"plain":true,"powered":true}
✓ b397: synergies — rested +25%, second wind +50% first attack, combo — {"plain":true,"rested":true,"wind":true,"combo":true}
✓ b396: calmer fight — two boxes gone, pattern + weakness under the name, weak cards glow — {"calm":true,"sub":true,"lines":true,"glow":true,"all6":true}
✓ b395: card types — attack/break/focus/rest, focus +50% next attack, gems + class plates, old weeks untouched — {"map":true,"typed":true,"zero":true,"gem":true,"focus":true,"old":true}
✓ b394: insight card when the villain is still up — from your log, into next week’s deck once — {"head":true,"card":true,"once":true,"added":true}
✓ b393: next move from your log — weekday you skip it, flat history, Leak swipes — {"weekday":true,"flat":true,"luck":true,"noDouble":true}
✓ b392: field guide — pattern, record, it says, shows up when (your log), what beats it, all six named — {"LUCK":true,"STR":true,"DEX":true,"INT":true,"CHA":true,"WIS":true,"rec":true,"grid":true}
✓ b391: villain patterns — fight (under its name, b396) + line, Sunday pick, not on Week — {"all":true,"str":true,"notWeek":true,"k":"social","tag":true,"inside":true,"cer":true}
✓ b390: level road — full screen, next unlock card, you are here, unlocked/locked/coming — {"open":true,"me":true,"next":true,"have":true,"coming":true,"closed":true}
✓ b389: Easier to use — 5 switches; colour-blind shapes, quiet mutes sounds + game nudges, reduce motion — {"card":true,"cb":true,"cbOff":true,"quietSfx":true,"quietNudge":true,"sfxBack":true,"rm":true}
✓ b387: building art in the Week/Season/Year/5-Year/Settings headers, still one title each — {"week":true,"quarter":true,"year":true,"vision":true,"vault":true}
✓ b386: quest tagged to a key result → +1 on finish, −1 on untick, KR strip under the card — {"set":true,"plus":true,"back":true,"strip":true}
✓ b385: BROKEN doubles Top 3 damage, dailies charge your hits, past weeks keep their old rules — {"broken":true,"double":true,"charge":true,"cutover":true}
✓ b382: same 4-tile top bar on every page, square buttons, shields on the streak tile — {"same":true,"shields":true,"square":true}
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
✓ avatar painted within 300 ms of the app's first frame — -372 ms
page-change render ms today:48 week:72 quests:61 model:62 content:48 datum:38 gym:27 money:50 social:20 learn:64 city:66 evolve:151
after-data-change render ms today:90 week:107 quests:99 model:147 content:103 datum:69 gym:82 money:98 social:57 learn:102 city:137 evolve:207
✓ render today < 100 ms — 48 ms
✓ render week < 100 ms — 72 ms
✓ render quests < 100 ms — 61 ms
✓ render model < 100 ms — 62 ms
✓ render content < 100 ms — 48 ms
✓ render datum < 100 ms — 38 ms
✓ render gym < 100 ms — 27 ms
✓ render money < 100 ms — 50 ms
✓ render social < 100 ms — 20 ms
✓ render learn < 100 ms — 64 ms
✓ render city < 100 ms — 66 ms
✗ render evolve < 100 ms — 123 ms (first look 151)
✓ a tap that saves data (commit) on Today < 200 ms — 198 ms
✓ Life look via #life — study/street
✓ Life look via #social — study/street
✓ Life look via #learn — study/street
✓ swipe social: page never blank — min opacity 1.00 over 19 frames
✓ swipe social: one #view — 1
✓ swipe social: no transform left on #view
✓ swipe social: moved to next tab
✓ swipe social: header and tab bar hold still — 0 px
✓ swipe social: the tab's content slides — 390 px
✓ swipe week: page never blank — min opacity 1.00 over 15 frames
✓ swipe week: one #view — 1
✓ swipe week: no transform left on #view
✓ swipe week: moved to next tab
✓ swipe week: header and tab bar hold still — 0 px
✓ swipe week: the tab's content slides — 390 px
✓ swipe today: page never blank — min opacity 1.00 over 15 frames
✓ swipe today: one #view — 1
✓ swipe today: no transform left on #view
✓ swipe today: moved to next tab
✓ swipe today: header and tab bar hold still — 0 px
✓ swipe today: the tab's content slides — 390 px
✓ swipe money: page never blank — min opacity 1.00 over 29 frames
✓ swipe money: one #view — 1
✓ swipe money: no transform left on #view
✓ swipe money: moved to next tab
✓ swipe money: header and tab bar hold still — 0 px
✓ swipe money: the tab's content slides — 390 px
✓ swipe gym: page never blank — min opacity 1.00 over 36 frames
✓ swipe gym: one #view — 1
✓ swipe gym: no transform left on #view
✓ swipe gym: moved to next tab
✓ swipe gym: header and tab bar hold still — 0 px
✓ swipe gym: the tab's content slides — 390 px
✓ swipe social: next tab keeps your scroll — was 500 → 500
✓ swipe today: next tab keeps your scroll — was 500 → 500
✓ swipe money: next tab keeps your scroll — was 500 → 500
✓ swipe: past the last tab (or on a page with no tabs) it goes to the next page; short drags spring back; the ends stay put — {"lastTab":true,"spring":true,"next":true,"end":true,"prev":true}
✓ drag social (scrolled 300): next tab shows beside your finger, no gap
✓ drag social: scroll holds while dragging
✓ drag social: let go early → back on the same tab
✓ drag social: long drag → next tab, same height
✓ drag social: nothing left transformed
· drag today: no plain spot to drag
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
✓ tab highlight slides to the new tab
✓ tab highlight cleans up after the slide
✓ changing section: the old page dissolves over the new one
✓ changing section: nothing left behind
✓ start: the avatar-style library is not loaded (your pixel avatar doesn't need it)
✓ Ask Tega: finger drag scrolls the chat up, sheet stays open — {"st0":1356,"open":true,"st":1171}
✓ Ask Tega: at the top of the chat, pulling down still closes the sheet
✓ finger pass: every page/tab and 29 sheets scroll both ways under a finger, no sheet drags closed
✓ no page errors
1 check(s) failed
```
