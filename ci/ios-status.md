# iPhone build #201 — failure

Tue Dec  8 19:24:57 UTC 2026

```
✓ Character screen: area chip → its tree on the page; 7 area tabs; feats a tap away; one row per area (level + stat + 30 days); Look, Collection, Settings and old links all land there — {"chipToTree":true,"areaTabs":true,"switch":true,"feats":true,"nodeBack":true,"rows":true,"stats":true,"statList":true,"head":true,"look":true,"coll":true,"oldCards":true,"settings":true,"lvPill":true}
✓ skill trees: every area a real game skill tree — start, three roots, minors that meet at notables, hexagon keystones, dashed cross-links, capstone — in its own look, no overlaps, season branch under it — {"MONEY":true,"BODY":true,"MODEL":true,"DATUM":true,"CONTENT":true,"SOCIAL":true,"MIND":true}
✓ season branch: KRs become nodes, all hit → one relic (+1 point, +5% XP from that day only), never twice — {"nodes":true,"relic":true,"once":true,"fx":true,"panel":true}
✓ 5-year trees paced from your history (year 1 → 5, locked); search jumps to any place; Learning coach + chapter path, no duplicate Up next; settings one tap from Character — {"locked":true,"climbs":true,"years":true,"fixed":true,"jump":true,"find":true,"coach":true,"path":true,"noDupNext":true,"gear":true}
✓ every page: area chip → tabs → page; XP shows once, as "+N XP · Area" — {"model":true,"content":true,"datum":true,"money":true,"learn":true,"chip":true,"once":true}
✓ no "Connected to" rows; timeline from every page; page-aware coach; no World row on Today — {"noXl":true,"timeline":true,"coach":true,"todayOnly":true}
✓ every page stays inside #view — []
✓ long explanations fold into ⓘ and open on tap; short notes stay — {"folded":true,"short":true,"opens":true,"howtoGone":true}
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
✓ Circle counts itself: bank nights out + real dinners (never takeout, coffee, work or twice), names make calendar events social, one-tap who, a week meter — {"auto":true,"counts":true,"cal":true,"ask":true,"who":true,"asked":true,"meter":true}
✓ goals fit your life: agency outreach → castings (weekly = what’s booked, quarterly = your pace), trees follow, Undo sticks, your own outreach stays, impossible goals come down — {"week":true,"dueTarget":true,"kr":true,"tree":true,"down":true,"card":true,"undo":true,"mine":true}
✓ quest tiers look different by colour alone: Main gold, Dailies green, Weekly purple with progress, Side blue — no XP or tier words — {"tiers":true,"gold":true,"mainRow":true,"weekBar":true,"labels":true}
✓ fun, not words: review loot, short money quests, quiet zone HUDs — {"reviewChest":true,"mq":true,"hud":true}
✓ whole app: folded forms stay folded, Sort game (yes / no / undo / finish), readable tabs on light themes — {"formHidden":true,"formOpens":true,"yearFold":true,"sugg":true,"yes":true,"undo":true,"no":true,"end":true,"lightTabs":true}
✓ every tab opens on its own content, one reading font, buttons on a ledge — {"ringsWeek":true,"noRingsQ":true,"noRingsY":true,"mHero":true,"mNoHero":true,"dHero":true,"dNoHero":true,"noBanner":true,"font":true,"ledge":true}
✓ one app: same sheet from every page, one bottom bar and tab shape, every tab fits; Gym shows the workout first, its tabs fit, the hold button scrolls — {"fits":true,"sheetSame":true,"navSame":true,"tabsSame":true,"workoutFirst":true,"noRingDup":true,"planTab":true,"holdScrolls":true,"recRows":true}
✓ no errors anywhere

all checks passed
testing app.html · engine chromium
fixture {"days":60,"txns":2183,"gym":24}
✓ avatar gets baked and saved on the phone
✓ avatar is a real picture on the first render (not a placeholder), cloud still loading
✓ avatar painted within 300 ms of the app's first frame — -1340 ms
page-change render ms today:276 week:146 quests:210 model:228 content:150 datum:207 gym:197 money:169 social:106 learn:175 city:106 evolve:279
after-data-change render ms today:395 week:316 quests:233 model:384 content:270 datum:244 gym:293 money:293 social:166 learn:268 city:265 evolve:354
✗ render today < 100 ms — 276 ms
✗ render week < 100 ms — 103 ms (first look 146)
✓ render quests < 100 ms — 83 ms (first look 210)
✗ render model < 100 ms — 146 ms (first look 228)
✓ render content < 100 ms — 95 ms (first look 150)
✓ render datum < 100 ms — 97 ms (first look 207)
✗ render gym < 100 ms — 197 ms
✗ render money < 100 ms — 159 ms (first look 169)
✓ render social < 100 ms — 98 ms (first look 106)
✗ render learn < 100 ms — 160 ms (first look 175)
✗ render city < 100 ms — 106 ms
✗ render evolve < 100 ms — 260 ms (first look 279)
✗ a tap that saves data (commit) on Today < 200 ms — 615 ms (first look 950)
✓ Life look via #life — study/street
✓ Life look via #social — study/street
✓ Life look via #learn — study/street
✓ swipe social: page never blank — min opacity 0.60 over 7 frames
✓ swipe social: one #view — 1
✓ swipe social: no transform left on #view
✓ swipe social: moved to next tab
✓ swipe social: header and tab bar hold still — 0 px
✓ swipe social: the tab's content slides — 390 px
✓ swipe week: page never blank — min opacity 1.00 over 2 frames
✓ swipe week: one #view — 1
✓ swipe week: no transform left on #view
✓ swipe week: moved to next tab
✓ swipe week: header and tab bar hold still — 0 px
✓ swipe week: the tab's content slides — 390 px
✓ swipe today: page never blank — min opacity 1.00 over 3 frames
✓ swipe today: one #view — 1
✓ swipe today: no transform left on #view
✓ swipe today: moved to next tab
✓ swipe today: header and tab bar hold still — 0 px
✓ swipe today: the tab's content slides — 390 px
✓ swipe money: page never blank — min opacity 1.00 over 10 frames
✓ swipe money: one #view — 1
✓ swipe money: no transform left on #view
✓ swipe money: moved to next tab
✓ swipe money: header and tab bar hold still — 0 px
✓ swipe money: the tab's content slides — 390 px
✓ swipe gym: page never blank — min opacity 1.00 over 5 frames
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
✓ finger pass: every page/tab and 19 sheets scroll both ways under a finger, no sheet drags closed
✓ no page errors
9 check(s) failed
```
