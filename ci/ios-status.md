# iPhone build #211 — failure

Thu Dec 10 23:00:18 UTC 2026

```
✓ transactions filter by any category, bucket or merchant across all months — {"nf":"monthly","nfBill":false,"rentBill":true,"subsRows":4,"fixedRows":2,"merch":4}
✓ each bucket shows its real account vs the plan (ahead / behind) — {"linked":true,"v":500,"plan":1000,"st":"behind","diff":-500}
✓ Datum: bank charges that look like supplies are suggested and count once — {"sug":true,"rows":1,"logged":true,"ret":true}
✓ Datum: logged purchases become write-offs — {"sug":true,"rows":1,"logged":true,"ret":true}
✓ money plan invests the FI plan amount once it starts — {"sug":true,"rows":1,"logged":true,"ret":true}
✓ Datum shopping suggestions add to the list and disappear once added — {"n":6,"added":true,"gone":true}
✓ every KR source returns a number
✓ a lesson done earns XP and moves the Lessons KR — {"bad":[],"lesson":true,"inspo":true,"kr":true,"area":true,"back":true}
✓ saving inspo earns XP — {"bad":[],"lesson":true,"inspo":true,"kr":true,"area":true,"back":true}
✓ undoing a lesson takes today’s XP back — {"bad":[],"lesson":true,"inspo":true,"kr":true,"area":true,"back":true}
✓ old tax bills: amounts add up
✓ old tax bills: checks pay them after the cards, investing waits
✓ old tax bills: a payment plan counts as a bill — {"total":true,"rows":21,"paysOld":true,"investWaits":true,"planIsBill":true,"calendar":true,"oldestFirst":true,"xp":true,"kr":true,"undo":true,"card":true}
✓ old tax bills: filing + plan dates show on the calendar — {"total":true,"rows":21,"paysOld":true,"investWaits":true,"planIsBill":true,"calendar":true,"oldestFirst":true,"xp":true,"kr":true,"undo":true,"card":true}
✓ old tax bills: paid oldest first, earn XP, count for KRs, undo cleanly — {"total":true,"rows":21,"paysOld":true,"investWaits":true,"planIsBill":true,"calendar":true,"oldestFirst":true,"xp":true,"kr":true,"undo":true,"card":true}
✓ old tax bills: card shows on Money → Taxes — {"total":true,"rows":21,"paysOld":true,"investWaits":true,"planIsBill":true,"calendar":true,"oldestFirst":true,"xp":true,"kr":true,"undo":true,"card":true}
✓ piece board: reference and your photo side by side — {"kr":true,"side":true,"slide":true,"cut":true,"armed":true,"removed":true}
✓ piece board: slide mode compares on one picture — {"kr":true,"side":true,"slide":true,"cut":true,"armed":true,"removed":true}
✓ piece board: remove takes two taps and keeps a copy — {"kr":true,"side":true,"slide":true,"cut":true,"armed":true,"removed":true}
✓ piece board: references count for the "References pinned" KR — {"kr":true,"side":true,"slide":true,"cut":true,"armed":true,"removed":true}
✓ piece design: unattached sketches no longer repeat on every piece — {"noRepeat":true,"design":true,"clear":true,"attach":true,"detach":true,"picker":true,"fromDatum":true}
✓ piece design: change or clear the design after creating a piece — {"noRepeat":true,"design":true,"clear":true,"attach":true,"detach":true,"picker":true,"fromDatum":true}
✓ piece design: attach and detach a sketch — {"noRepeat":true,"design":true,"clear":true,"attach":true,"detach":true,"picker":true,"fromDatum":true}
✓ piece design: add a new sketch from Datum, already on the piece — {"noRepeat":true,"design":true,"clear":true,"attach":true,"detach":true,"picker":true,"fromDatum":true}
✓ Life long-press menu uses the Life look — {"hl":"street"}
✓ pictures: Art and Datum pictures respond to press and hold — {"tagged":true,"sheet":true,"gone":true,"kept":true,"fold":true,"back":true,"xp":true}
✓ pictures: delete moves to Recently deleted, nothing wiped — {"tagged":true,"sheet":true,"gone":true,"kept":true,"fold":true,"back":true,"xp":true}
✓ pictures: Restore puts every kind back — {"tagged":true,"sheet":true,"gone":true,"kept":true,"fold":true,"back":true,"xp":true}
✓ no function is defined twice
✓ add art: picking photos works and Post saves it — {"noKinds":true,"picked":true,"saved":true,"wall":true}
✓ add art: one wall, no Procreate / Paper split — {"noKinds":true,"picked":true,"saved":true,"wall":true}
✓ hold menus: wins, ideas, quests, transactions, Top 3 — {"menus":true,"gone":true,"card":true,"back":true,"txn":true,"t3":true,"moved":true}
✓ hold delete is soft: Recently deleted + restore in the same spot — {"menus":true,"gone":true,"card":true,"back":true,"txn":true,"t3":true,"moved":true}
✓ hold: move a Top 3 to tomorrow — {"menus":true,"gone":true,"card":true,"back":true,"txn":true,"t3":true,"moved":true}
✓ deleted transactions stay deleted after bank syncs and imports — {"in":true,"stayGone":true,"importGone":true,"undo":true,"migrated":true}
✓ undo a deleted transaction lets it back in; ones that came back before the fix are removed — {"in":true,"stayGone":true,"importGone":true,"undo":true,"migrated":true}
✓ the quote waits behind the character (tap him): it has its author; tap for the next one — {"hiddenFirst":true,"quote":true,"next":true,"menu":true,"saved":true,"hidden":true}
✓ hold a quote: save it (Settings) or never see it again — {"hiddenFirst":true,"quote":true,"next":true,"menu":true,"saved":true,"hidden":true}
✓ YouTube on the phone plays through the https video page; web keeps the direct player — {"web":true,"phone":true,"sheet":true}
✓ home shows Quests again (side quests, this week, season), once — {"quests":true,"noMore":true,"oneQuests":true,"win":true,"log":true}
✓ the More fold is gone; wins stay on Today; the log moved to Content — {"quests":true,"noMore":true,"oneQuests":true,"win":true,"log":true}
✓ hold: the row is selected, a bar offers Delete; tap elsewhere cancels; Delete has Undo — {"badge":true,"cancel":true,"deleted":true,"undo":true,"subTile":true,"subMore":true,"subGone":true,"subBack":true}
✓ hold a Learning subject: Delete removes it (restorable), ⋯ has Archive — {"badge":true,"cancel":true,"deleted":true,"undo":true,"subTile":true,"subMore":true,"subGone":true,"subBack":true}
✓ hold → ⋯ opens the full menu, no error — {"err":null,"sheet":true,"errbar":false}
✓ mass delete: hold one, tap others, delete them all, one Undo brings all back — {"bar":true,"count":true,"untoggle":true,"gone":true,"noBar":true,"back":true}
✓ selecting is minimal: no floating badges, rows keep their size and place — {"badges":0,"same":true,"three":true}
✓ tape vault: Modeling → Tapes; move from Photos, sorted (tape / selfie), iOS asked to remove originals — {"webNote":true,"added":true,"photos":true,"grid":true,"sent":true,"soft":true,"purged":true}
✓ tape vault: send a self-tape = +10 XP + goal source; delete is soft, files purged after 30 days — {"webNote":true,"added":true,"photos":true,"grid":true,"sent":true,"soft":true,"purged":true}
✓ stretch flows change nightly: no pose from last night, openers and closers rotate, no pose twice in a flow — {"wind":{"ok":true,"shared":0,"firsts":5,"lasts":3,"same":true},"hips":{"ok":true,"shared":0,"firsts":4,"lasts":3,"same":true},"upper":{"ok":true,"shared":0,"firsts":3,"lasts":3,"same":true},"legs":{"ok":true,"shared":0,"firsts":3,"lasts":3,"same":true},"quick":{"ok":true,"shared":0,"firsts":4,"lasts":4,"same":true}}
✓ wishlist: rarity by price, wants cool off, one ★ target, shows in Money — {"rar":true,"target":true,"cool":true,"card":true,"notYet":true,"blocked":true,"claimed":true,"nextTarget":false,"del":true,"back":true}
✓ wishlist: stash, claim only when fully saved → XP + a win; hold to delete, restorable — {"rar":true,"target":true,"cool":true,"card":true,"notYet":true,"blocked":true,"claimed":true,"nextTarget":false,"del":true,"back":true}
✓ goals: key result rows stay inside the card, long hints wrap — {"bad":0}
✓ night stretch ticks the gym daily quest, a stretch habit and a stretch Top 3 (untick sticks) — {"before":true,"quest":true,"habit":true,"top3":true,"untickSticks":true,"habitBack":true}
✓ a goal counting a switched-off habit switches it back on — {"before":true,"quest":true,"habit":true,"top3":true,"untickSticks":true,"habitBack":true}
✓ Life “Next up” opens the subject you were last on, straight to its next step — even from the Learning page — {"points":true,"opened":true}
✓ keyboard open: the New quest sheet and its text box stay above the keyboard — {"sheet":true,"input":true}
✓ pose demo: tap the circle to see the whole pose (uncropped), tap to close — {"open":true,"whole":true,"closed":true}
✓ a tap on a paused clip plays it instead of closing the view; a tap while it plays opens/closes — {"startsIt":true,"staysOpen":true,"passesWhenPlaying":true}
✓ video page builds the YouTube player, starts it by itself (muted), a tap plays it too, and ignores bad links — {"src":"https://www.youtube-nocookie.com/embed/dQw4w9WgXcQ?playsinline=1&rel=0&modestbranding=1&iv_load_policy=3&enablejsapi=1&origin=https%3A%2F%2Fewheridot-ux.github.io&start=9&loop=1&playlist=dQw4w9WgXcQ&autoplay=1&mute=1&controls=0","plays":1,"muted":1,"tap":true} bad=0
✓ phone clip taps: tap the circle opens the whole pose, tap closes it (only from our video page) — {"open":true,"closed":true,"ignoresOthers":true}
✓ phone finger tap on a held-back clip plays it (▶ shows until it plays) and never closes; a tap while playing opens the whole pose — {"frame":true,"playBadge":true,"tapPlays":true,"noBigView":true,"badgeHides":true,"playingTapOpens":true}
✓ web copy: pose demos never show as black boxes (drawing stays, ▶ opens YouTube); the phone still plays them in place — {"noFrame":true,"opens":true,"noSheet":true,"phoneFrame":true}
✓ Learning skill tree: steps, NEXT, proof-of-skill boss every 5; ranks; quiz → cards; spaced review; teach-back; proof; Daily 10 → goals, habits, Fog, Home; Next up opens the step — {"tree":true,"rank":true,"quiz":true,"review":true,"teach":true,"teachOnce":true,"proofAI":true,"proof":true,"d10":true,"habit":true,"fog":true,"home":true,"rankWin":true,"rankOnce":true,"cont":true,"xpUp":true}
✓ talent trees: points only from feats, gated by points + tier + node above + a real deed; counts from the day taken; abilities recharge; reset refunds without taking XP back; old perks kept — {"points":true,"needsPoints":true,"needsDeed":true,"needsTier":true,"learned":true,"todayOnly":true,"maxed":true,"tierOpens":true,"ability":true,"respec":true,"xpKept":true,"gifts":true,"bossDated":true}
✓ Character screen: area chip → its tree on the page; 7 area tabs; feats a tap away; one row per area (level + stat + 30 days); Look, Collection, Settings and old links all land there — {"chipToTree":true,"areaTabs":true,"switch":true,"feats":true,"nodeBack":true,"rows":true,"stats":true,"statList":true,"head":true,"look":true,"coll":true,"oldCards":true,"settings":true,"lvPill":true}
✓ skill trees: every area the same game tree shape (start, three roots, minors to notables, keystones, 4 cross-links, capstone) on its own carved board, nothing overlaps, season branch under it — {"MODEL":true,"DATUM":true,"CONTENT":true,"BODY":true,"MONEY":true,"SOCIAL":true,"MIND":true}
✓ season branch: KRs become nodes, all hit → one relic (+1 point, +5% XP from that day only), never twice — {"nodes":true,"relic":true,"once":true,"fx":true,"panel":true}
✓ 5-year trees paced from your history (year 1 → 5, locked); search jumps to any place; Learning coach + chapter path, no duplicate Up next; settings one tap from Character — {"locked":true,"climbs":true,"years":true,"fixed":true,"jump":true,"find":true,"coach":true,"path":true,"noDupNext":true,"gear":true}
✓ every page: area chip → tabs → page; XP shows once, as "+N XP · Area" — {"model":true,"content":true,"datum":true,"money":true,"learn":true,"chip":true,"once":true}
✓ no "Connected to" rows; timeline from every page; page-aware coach; no World row on Today — {"noXl":true,"timeline":true,"coach":true,"todayOnly":true}
✓ every page stays inside #view — []
✓ long explanations fold into ⓘ and open on tap; short notes stay — {"folded":true,"short":true,"opens":true,"howtoGone":true}
✓ read a text: sorts bookings, plans, bills, appointments; a confirmation upgrades the option; AI items filed; empty email search is not a failure — {"kinds":[true,true,true,true,true,true],"dates":true,"upgrade":true,"review":true,"agenda":true,"empty":true}
✓ shorthand: client initials + your corrections are read; any booking can be edited and the edit survives the next sync — {"initials":true,"learned":true,"editBtn":true,"editSticks":true}
✓ World tab: every boss icon and row opens its boss, every place opens, quest board opens, All bosses lists them all — {"boss":[true,true,true,true],"place":[true,true,true,true],"quest":true,"all":true}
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
✓ goals fit your life: agency outreach → castings (weekly = what’s booked, quarterly = your pace), trees follow, Undo sticks, your own outreach stays, impossible goals come down — {"week":true,"dueTarget":true,"kr":true,"tree":true,"down":true,"restored":true,"card":true,"undo":true,"mine":true}
✓ card fights: new hits wait in your hand, playing lands them, old hits stay landed (no boss heals up), Profile hexagon + collection, Review draft picks one, city opens the fight — {"noJump":true,"hand":true,"played":true,"sheet":true,"fade":true,"rar":true,"profile":true,"fit":true,"draft":true,"pick":true,"city":true}
✓ the ladder: every log is a card with an area, the weekly villain is your weakest stat’s (×2 on cards of that stat, capped), kills pay and feed the season deck, yearly boss, money quests not bosses, How to play, deck builder — {"actions":true,"boss":"The Hermit King","hand":true,"hit":true,"sheet":true,"cap":true,"kill":true,"ladder":true,"year":true,"money":true,"rules":true,"deck":true,"profile":true,"noDrop":true}
✓ card depth: habit tiers, keywords with rules that fit the card, COMBO, counter cards ×2 vs their boss, Codex + counter sheets, card text never runs over the art or the plate — {"tiers":true,"kw":true,"rulesShort":true,"counter":true,"combo":true,"codex":true,"ctrSheet":true,"cardsFit":true,"neverDrops":true}
✓ wellness: Rested XP after days off (counted from the day it shipped), one welcome-back chest after 3+ days off, gentle day keeps the streak and shows one quest, HP 0–100 with a small bonus when high, XP never drops — {"rested":true,"oldDays":true,"comeback":true,"once":true,"gentleActive":true,"hp":true,"oneQuest":true,"neverDrops":true}
✗ skill tree pixel board: area board art, forged frames sized to each node, name plates on notables, tap → details panel in place, nothing off the edge — {"board":true,"frames":true,"plates":true,"panel":false,"inside":true}
✓ skill tree ↔ gear: Forge row under every tree, Legendary recipe on the capstone, the tree sets the forge rarity — {"strip":true,"recipe":true,"gate":true}
✓ gear: six slots with sets, XP on that area’s days that never drops on a swap, card damage by stat, an Epic at least every 10 drops, boss chests drop gear, the tree gates forging, Legendary crits, salvage gives shards, Evolve shows the equipment screen — {"slots":true,"cards":true,"neverDrops":true,"pity":true,"chest":true,"gate":true,"leg":true,"salvage":true,"screen":true}
✓ Today HUD: buffs sit inside the status card, quest log and dailies come before the fight, nothing overlaps, no Lv in the top bar, a landed check shows once, VS plates in Press Start — {"noOverlap":true,"inside":true,"noTopLv":true,"order":true,"onceMoney":true,"plate":true}
✓ Today: collector card → Top 3 / This week tabs → versus intro with nameplates; intro plays once then stays settled; FIGHT opens the battle — real card faces, a hit flashes and pops, a skipped day shows the strike back once, RUN leaves — {"order":true,"stats":true,"plates":true,"playsOnce":true,"settled":true,"tabWk":true,"tabT3":true,"battle":true,"cards":true,"aim":true,"hit":true,"strike":true,"strikeOnce":true,"run":true}
✓ fights: the boss is below the status bar and on screen, big decks show 6 + "+N in deck", five-year map doesn't repeat the year cards, villain list shows the art — {"foeBelowStatusBar":true,"onScreen_wk":true,"onScreen_season":true,"onScreen_year":true,"bigDeck":true,"fiveNoRepeat":true,"bossArt":true}
✓ check-in: area pickers stay inside their icons, a status tap lands on the bar and keeps what you typed — {"pickers":true,"tapLands":true,"noRedraw":true}
✓ phone fixes: villain arena on Today, sprite frames whole, hand fits above the buttons, calendar shows a whole week, status bar cover, loot stacked — {"weeklyLive":true,"vsOnToday":true,"steps":true,"handFits":true,"week7":true,"cover":true,"rare":true}
✓ season + year finales in the arena, planning boards, places as rooms with an NPC line, World board, zone header, NPC nudges ≤ 2 a day, nothing overlaps — {"season":true,"year":true,"pb_week":true,"pb_quarter":true,"pb_year":true,"pb_vision":true,"weekDays":true,"qWeeks":true,"room_SHOPKEEP":true,"room_CURATOR":true,"room_STRATEGIST":true,"room_GUILD":true,"room_PROFESSOR":true,"world":true,"zone":true,"npc":true,"share":true,"neverDrops":true}
✓ rewards + rituals: drop reveal in its colour with the set it fills, rarity said once, level-up card, morning loadout saves the same check-in, DAY CLEAR rows add up to the day, no overlaps — {"drop":true,"once":true,"dropFit":true,"lvl":true,"lvlText":true,"morning":true,"seg":true,"saved":true,"evening":true,"rate":true,"neverDrops":true}
✓ weekly fight: intent + how to stop it, bounty grows when it heals, timed plays (PERFECT ×1.5), next moves, nothing overlaps on the arena — {"intent":true,"bounty":true,"timed":true,"next":true,"noOverlap":true,"neverDrops":true}
✓ quest tiers look different by colour alone: Main gold, Dailies green, Weekly purple with progress, Side blue — no XP or tier words — {"tiers":true,"gold":true,"mainRow":true,"weekBar":true,"labels":true}
✓ fun, not words: review loot, short money quests, quiet zone HUDs — {"reviewChest":true,"mq":true,"hud":true}
✓ whole app: folded forms stay folded, Sort game (yes / no / undo / finish), readable tabs on light themes — {"formHidden":true,"formOpens":true,"yearFold":true,"sugg":true,"yes":true,"undo":true,"no":true,"end":true,"lightTabs":true}
✓ every tab opens on its own content, one reading font, buttons on a ledge — {"ringsWeek":true,"noRingsQ":true,"noRingsY":true,"mHero":true,"mNoHero":true,"dHero":true,"dNoHero":true,"noBanner":true,"font":true,"ledge":true}
✓ one app: same sheet from every page, one bottom bar and tab shape, every tab fits; Gym shows the workout first, its tabs fit, the hold button scrolls — {"fits":true,"sheetSame":true,"navSame":true,"tabsSame":true,"workoutFirst":true,"noRingDup":true,"planTab":true,"holdScrolls":true,"recRows":true}
✓ real phone size: weekly fight clear of the status bar
✓ real phone size: season fight clear of the status bar
✓ real phone size: year fight clear of the status bar
✓ real phone size: check-in clear of the status bar
✓ real phone size: day clear clear of the status bar
✓ real phone size: level up clear of the status bar
✓ real phone size: drop clear of the status bar
✓ real phone size: choose 1 clear of the status bar
✓ real phone size: cover clear of the status bar
✓ real phone size: no errors
✓ no errors anywhere

1 check(s) failed
```
