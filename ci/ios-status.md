# iPhone build #196 — failure

Sat Dec  5 21:33:07 UTC 2026

```
✓ pose demo: tap the circle to see the whole pose (uncropped), tap to close — {"open":true,"whole":true,"closed":true}
✓ a tap on a paused clip plays it instead of closing the view; a tap while it plays opens/closes — {"startsIt":true,"staysOpen":true,"passesWhenPlaying":true}
✓ video page builds the YouTube player, starts it by itself (muted), a tap plays it too, and ignores bad links — {"src":"https://www.youtube-nocookie.com/embed/dQw4w9WgXcQ?playsinline=1&rel=0&modestbranding=1&iv_load_policy=3&enablejsapi=1&origin=https%3A%2F%2Fewheridot-ux.github.io&start=9&loop=1&playlist=dQw4w9WgXcQ&autoplay=1&mute=1&controls=0","plays":1,"muted":1,"tap":true} bad=0
✓ phone clip taps: tap the circle opens the whole pose, tap closes it (only from our video page) — {"open":true,"closed":true,"ignoresOthers":true}
✓ phone finger tap on a held-back clip plays it (▶ shows until it plays) and never closes; a tap while playing opens the whole pose — {"frame":true,"playBadge":true,"tapPlays":true,"noBigView":true,"badgeHides":true,"playingTapOpens":true}
✓ web copy: pose demos never show as black boxes (drawing stays, ▶ opens YouTube); the phone still plays them in place — {"noFrame":true,"opens":true,"noSheet":true,"phoneFrame":true}
✓ Learning skill tree: steps, NEXT, proof-of-skill boss every 5; ranks; quiz → cards; spaced review; teach-back; proof; Daily 10 → goals, habits, Fog, Home; Next up opens the step — {"tree":true,"rank":true,"quiz":true,"review":true,"teach":true,"teachOnce":true,"proofAI":true,"proof":true,"d10":true,"habit":true,"fog":true,"home":true,"rankWin":true,"rankOnce":true,"cont":true,"xpUp":true}
✓ talent trees: points only from feats, gated by points + tier + node above + a real deed; counts from the day taken; abilities recharge; reset refunds without taking XP back; old perks kept — {"points":true,"needsPoints":true,"needsDeed":true,"needsTier":true,"learned":true,"todayOnly":true,"maxed":true,"tierOpens":true,"ability":true,"respec":true,"xpKept":true,"gifts":true,"bossDated":true}
✓ Character screen: area chip → its tree on the page; 7 area tabs; feats a tap away; one row per area (level + stat + 30 days); Look, Collection, Settings and old links all land there — {"chipToTree":true,"areaTabs":true,"switch":true,"feats":true,"nodeBack":true,"rows":true,"stats":true,"statList":true,"head":true,"look":true,"coll":true,"oldCards":true,"settings":true,"lvPill":true}
✓ skill trees: every area a real game skill tree — start, three roots, minors that meet at notables, hexagon keystones, dashed cross-links, capstone — in its own look, no overlaps, season branch under it — {"MONEY":true,"BODY":true,"MODEL":true,"DATUM":true,"CONTENT":true,"SOCIAL":true,"MIND":true}
✓ season branch: KRs become nodes, all hit → one relic (+1 point, +5% XP from that day only), never twice — {"nodes":true,"relic":true,"once":true,"fx":true,"panel":true}
✓ 5-year trees paced from your history (year 1 → 5, locked); search jumps to any place; Learning coach + chapter path, no duplicate Up next; settings one tap from Character — {"locked":true,"climbs":true,"years":true,"fixed":true,"jump":true,"find":true,"coach":true,"path":true,"noDupNext":true,"gear":true}
✓ every page: area chip → tabs → page; XP shows once, as "+N XP · Area" — {"model":true,"content":true,"datum":true,"money":true,"learn":true,"chip":true,"once":true}
✓ no "Connected to" rows; timeline from every page; page-aware coach; no World row on Today — {"noXl":true,"timeline":true,"coach":true,"todayOnly":true}
✓ every page stays inside #view — []
✓ long explanations fold into ⓘ and open on tap; short notes stay — {"folded":true,"short":true,"opens":true}
✓ read a text: sorts bookings, plans, bills, appointments; a confirmation upgrades the option; AI items filed; empty email search is not a failure — {"kinds":[true,true,true,true,true,true],"dates":true,"upgrade":true,"review":true,"agenda":true,"empty":true}
✓ shorthand: client initials + your corrections are read; any booking can be edited and the edit survives the next sync — {"initials":true,"learned":true,"editBtn":true,"editSticks":true}
✓ World tab: every boss icon and row opens its boss, every place opens, quest board opens, All bosses lists them all — {"boss":[true,true,true,true,true,true,true,true,true,true,true,true,true,true],"place":[true,true,true,true],"quest":true,"all":true}
✓ test shoot price → write-off (taxes, goal, calendar), follows edits, waits for the day, gone if cancelled, no bank duplicate — {"noPriceNoRow":true,"label":true,"row":true,"tax":true,"goal":true,"rnNotRate":true,"agenda":true,"noDup":true,"follows":true,"futureWaits":true,"nobookStillPaid":true,"cancelGone":true,"xp":true}
✓ estimated-tax dates generated; Roth/SEP restart each Jan 1 with last year kept; no agency name in code — {"dues":true,"roll":true,"metric":true,"noName":true}
✓ hydraulic arm trainer: owned, goes in travel profiles, exercises available — {"owned":true,"travel":true,"exs":true,"chip":true,"off":true,"back":true}
✓ hydraulic exercises link to their own how-to videos — {"all":true,"link":true,"old":true}
✓ Tega edits/deletes quests and manages the wishlist; deletes wait for Confirm; done quests and claimed loot stay — {"ctx":true,"pendTwo":true,"notYet":true,"edited":true,"added":true,"wishEdit":true,"doneSafe":true,"removed":true,"xp":true}
✓ Tega: long reports kept whole; web search on the phone (not the web copy); wishlist keeps price + where (https links only) — {"webOff":true,"selfReport":true,"webOn":true,"tracked":true,"capped":true,"card":true,"noDeadGo":true,"full":true,"where":true,"noBadLink":true,"shown":true}
✓ bottom bar stays on the visible screen after the keyboard closes (iOS frame shift) — {"kbNoShift":true,"follows":true,"back":true}
✓ home plays like a game: XP bar, boss fight, rewards up front; a tap flies +XP, plays a sound, pops the row; sounds can be muted — {"xpbar":true,"boss":true,"words":true,"noTiles":true,"order":true,"fly":true,"sound":true,"pop":true,"mute":true}
✓ every area page: one HUD (level, boss, quests here) in its color; tabs share one shape — {"model":true,"content":true,"datum":true,"gym":true,"money":true,"learn":true,"social":true,"sameTabs":true,"bossSomewhere":true}
✓ Today in clean type (pixel only for accents); viewfinder corner is a corner; post gaps never read "1y 12mo" — {"clean":true,"corner":true,"gap":true}
✓ no errors anywhere

all checks passed
testing app.html · engine chromium
fixture {"days":60,"txns":2183,"gym":24}
✓ avatar gets baked and saved on the phone
✓ avatar is a real picture on the first render (not a placeholder), cloud still loading
✓ avatar painted within 300 ms of the app's first frame — -153 ms
page-change render ms today:52 week:33 quests:28 model:43 content:29 datum:35 gym:15 money:49 social:17 learn:32 city:28 evolve:65
after-data-change render ms today:69 week:43 quests:38 model:67 content:41 datum:48 gym:26 money:68 social:31 learn:48 city:68 evolve:113
✓ render today < 100 ms — 52 ms
✓ render week < 100 ms — 33 ms
✓ render quests < 100 ms — 28 ms
✓ render model < 100 ms — 43 ms
✓ render content < 100 ms — 29 ms
✓ render datum < 100 ms — 35 ms
✓ render gym < 100 ms — 15 ms
✓ render money < 100 ms — 49 ms
✓ render social < 100 ms — 17 ms
✓ render learn < 100 ms — 32 ms
✓ render city < 100 ms — 28 ms
✓ render evolve < 100 ms — 65 ms
✓ a tap that saves data (commit) on Today < 200 ms — 113 ms
✓ Life look via #life — study/street
✓ Life look via #social — study/street
✓ Life look via #learn — study/street
✓ swipe social: page never blank — min opacity 1.00 over 26 frames
✓ swipe social: one #view — 1
✓ swipe social: no transform left on #view
✓ swipe social: moved to next tab
✓ swipe social: header and tab bar hold still — 0 px
✓ swipe social: the tab's content slides — 390 px
✓ swipe week: page never blank — min opacity 1.00 over 19 frames
✓ swipe week: one #view — 1
✓ swipe week: no transform left on #view
✓ swipe week: moved to next tab
✓ swipe week: header and tab bar hold still — 0 px
✓ swipe week: the tab's content slides — 390 px
✓ swipe today: page never blank — min opacity 1.00 over 27 frames
✓ swipe today: one #view — 1
✓ swipe today: no transform left on #view
✓ swipe today: moved to next tab
✓ swipe today: header and tab bar hold still — 0 px
✓ swipe today: the tab's content slides — 390 px
✓ swipe money: page never blank — min opacity 1.00 over 46 frames
✓ swipe money: one #view — 1
✓ swipe money: no transform left on #view
✓ swipe money: moved to next tab
✓ swipe money: header and tab bar hold still — 0 px
✓ swipe money: the tab's content slides — 390 px
· gym: no tab bar
✓ swipe social: next tab keeps your scroll — was 500 → 500
✓ swipe today: next tab keeps your scroll — was 500 → 500
✓ swipe money: next tab keeps your scroll — was 500 → 500
✗ swipe: past the last tab (or on a page with no tabs) it goes to the next page; short drags spring back; the ends stay put — {"noTabs":true,"spring":false,"next":true,"end":true,"prev":true}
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
✓ Ask Tega: finger drag scrolls the chat up, sheet stays open — {"st0":1350,"open":true,"st":1165}
✓ Ask Tega: at the top of the chat, pulling down still closes the sheet
✓ finger pass: every page/tab and 17 sheets scroll both ways under a finger, no sheet drags closed
✓ no page errors
1 check(s) failed
```
