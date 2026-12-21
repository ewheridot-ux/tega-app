# iPhone build #236 — failure

Mon Dec 21 21:31:28 UTC 2026

```
✓ phone finger tap on a held-back clip plays it (▶ shows until it plays) and never closes; a tap while playing opens the whole pose — {"frame":true,"playBadge":true,"tapPlays":true,"noBigView":true,"badgeHides":true,"playingTapOpens":true}
✓ web copy: pose demos never show as black boxes (drawing stays, ▶ opens YouTube); the phone still plays them in place — {"noFrame":true,"opens":true,"noSheet":true,"phoneFrame":true}
✓ Learning skill tree: steps, NEXT, proof-of-skill boss every 5; ranks; quiz → cards; spaced review; teach-back; proof; Daily 10 → goals, habits, Fog, Home; Next up opens the step — {"tree":true,"rank":true,"quiz":true,"review":true,"teach":true,"teachOnce":true,"proofAI":true,"proof":true,"d10":true,"habit":true,"fog":true,"home":true,"rankWin":true,"rankOnce":true,"cont":true,"xpUp":true}
✓ talent trees: points only from feats, gated by points + tier + node above + a real deed; counts from the day taken; abilities recharge; reset refunds without taking XP back; old perks kept — {"points":true,"needsPoints":true,"needsDeed":true,"needsTier":true,"learned":true,"todayOnly":true,"maxed":true,"tierOpens":true,"ability":true,"respec":true,"xpKept":true,"gifts":true,"bossDated":true}
✓ Character screen: area chip → its own page; no Skills tab, stats or gear bonuses; one row per area (level + 30 days); Look, Collection, Settings and old links all land there — {"chipToPage":true,"noSkillsTab":true,"rows":true,"noStats":true,"head":true,"look":true,"coll":true,"oldCards":true,"settings":true,"lvPill":true}
✓ lean game: talents, classes, gear XP and stats stop from the saved cut-over day; past XP unchanged — {"saved":true,"pastSame":true,"offAfter":true,"onBefore":true}
✓ nightly turn: draw 5 (same hand all day), up to 3 played, hold 1; pairs multiply; BLOCK halves unless its type is played; old cards half; the screen plays a night; XP unchanged — {"on":true,"pairs":true,"block":true,"same":true,"screen":true,"slots":true,"took":true,"xpSame":true,"after":true}
✓ season and year finales: the nightly turn from the start week (goals 10, allies 6, HP = cards it needed × 10, no fade); a night lands; the turn is saved — {"deck":true,"nofade":true,"hit":true,"take":true}
✓ five places: wooden bar (Camp, Arena, Map, Market, Hall); Camp scene with villain, buttons and today as cards (a tap logs it); area pages sit under Map — {"bar":true,"campWhy":"true/4/true/none","camp":true,"logs":true,"arena":true,"map":true,"market":true,"hall":true,"areaUnderMap":true}
✓ Sunday deck & relics: one change a week (from next week), auto money is not a card; relics owned from bosses/levels, fixed per week; Iron Belt doubles Action+Rest, Ledger Seal stops with Money; both screens draw — {"deck":true,"offers":true,"take":true,"nextWeek":true,"own":true,"belt":true,"seal":true,"fixed":true,"screen":true,"relics":true,"xp":true}
✓ Map: a flag per area in its universal district (Datum in Craft), villain, you and the season on the map; flags open the area; each area has its scene above its page — {"flags":true,"dist":true,"flagOpens":true,"area":true}
✓ b436: road chapters — 20 chapters, Map row, milestone reveals the twist, undo, XP untouched — {"table":true,"row":true,"twist":true,"xp":true,"undo":true}
✓ b436: the Pale — hidden until opened, 12 posts, lit per season boss, closes again — {"hidden":true,"open":true,"lit":true,"closed":true}
✓ b437: later books run from each player's start (late and spring joiners checked) — for a Dec 2026 start: Gilded from Jul 2027, ember after the 2027 Old Year, Book Two once in 2028 with a dimming district, mirror hall list, XP untouched — {"lateJoin":true,"springJoin":true,"noGildedYet":true,"gilded":true,"gildedSays":true,"noEmber":true,"ember":true,"b2due":true,"b2card":true,"b2once":true,"twelve":true,"mirrorList":true,"xp":true}
✓ b438: Account card on the phone build only; Delete account locked until DELETE is typed, calls the phone once, shows errors without wiping the app — {"hiddenOnWeb":true,"card":true,"lockedFirst":true,"caseMatters":true,"unlocks":true,"calledOnce":true,"errorShown":true,"stillThere":true}
✓ b439: private data from your account swaps in place, revives regexes, ignores junk — {"junkIgnored":true,"applied":true,"inPlace":true,"cards":true,"alias":true,"noGlobal":true}
✓ b440: no cards or bills by default; made-up ones from an account render on every page with no errors — {"emptyByDefault":true,"loaded":true} 
✓ b435: villains talk — full line sets, hit bubble comes and goes, opening cut-in once per fight, HP untouched — {"lines":true,"fight":true,"cut":true,"once":true,"bubble":true,"gone":true,"hp":true}
✓ b435: mentors — lesson in their district, sprite in the scene, met quietly, Hall row of three harmonies, pairs unchanged — {"fresh":true,"sprite":true,"met":true,"stillHere":true,"hall":true,"pairs":true,"three":true}
✓ b434: lantern posts on the Map — a post per district, glow 0–5 from the last 14 days, XP untouched — {"posts":true,"range":true,"names":true,"xp":true}
✓ b433: the opening — ember, stranger, a real first log lights its district, the villain watches, then the crossroads; plays once, never by itself under tests — {"noAuto":true,"ember":true,"once":true,"stranger":true,"choices":true,"logged":true,"lit":true,"eyes":true,"cross":true}
✓ Story: crossroads with five roads (one suggested), walking a road saves it and gives its relic that year, the season chapter opens once, the Keeper waits at Camp — {"sug":true,"cross":true,"road":true,"closed":true,"chapter":true,"keeper":true}
✓ Plug-ins: Modeling/Datum off turn the areas into Gigs and Projects (gig steps are cards and XP, project sessions log); renamed areas show their names; the sheet lists 5 plug-ins — {"defaults":true,"names":true,"gigsPage":true,"gigFlow":true,"projects":true,"named":true,"sheet":true}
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
✓ every area page: one HUD (level, boss) in its color, no zone quest; tabs share one shape — {"model":true,"content":true,"datum":true,"gym":true,"money":true,"learn":true,"social":true,"sameTabs":true,"bossSomewhere":true}
✓ Today in clean type (pixel only for accents); viewfinder corner is a corner; post gaps never read "1y 12mo" — {"clean":true,"corner":true,"gap":true}
✓ Circle counts itself: bank nights out + real dinners (never takeout, coffee, work or twice), names make calendar events social, one-tap who, a week meter — {"auto":true,"counts":true,"cal":true,"ask":true,"who":true,"asked":true,"meter":true}
✓ goals fit your life: agency outreach → castings (weekly = what’s booked, quarterly = your pace), trees follow, Undo sticks, your own outreach stays, impossible goals come down — {"week":true,"dueTarget":true,"kr":true,"tree":true,"down":true,"restored":true,"card":true,"undo":true,"mine":true}
✓ card fights: new hits wait in your hand, playing lands them, old hits stay landed (no boss heals up), Profile hexagon + collection, Review draft picks one, city opens the fight — {"noJump":true,"hand":true,"played":true,"sheet":true,"fade":true,"rar":true,"profile":true,"fit":true,"draft":true,"pick":true,"city":true}
✓ the ladder: every log is a card with an area, the weekly villain is your weakest stat’s (×2 on cards of that stat, capped), kills pay and feed the season deck, yearly boss, money quests not bosses, How to play, deck builder — {"actions":true,"boss":"The Hermit King","hand":true,"hit":true,"sheet":true,"cap":true,"kill":true,"ladder":true,"year":true,"money":true,"rules":true,"deck":true,"profile":true,"noDrop":true}
✓ card depth: habit tiers, keywords with rules that fit the card, COMBO, counter cards ×2 vs their boss, Codex + counter sheets, card text never runs over the art or the plate — {"tiers":true,"kw":true,"rulesShort":true,"counter":true,"combo":true,"codex":true,"ctrSheet":true,"cardsFit":true,"neverDrops":true}
✓ cards evolve: Gym → Gym+ → Gym++ → Gym ★, sparks → embers → gold on the art, +x% in the foot, only new evolutions play (after the review) and are marked seen — {"names":true,"fx":true,"card":true,"bonus":true,"baseline":true,"noneAtStart":true,"pending":true,"shows":true,"after":true,"closes":true}
✓ the Hall: cards played 7+ times hang as banners when their goal is done or after 8 weeks off, tap for the story, empty state, XP unchanged — {"rules":true,"why":true,"banners":true,"story":true,"empty":true,"xp":true}
✓ Legendary cards: a done milestone mints a full-art card with its date, add a photo, Legends on the profile, XP is just the milestone’s — {"mint":true,"xp":true,"noPhoto":true,"photo":true,"profile":true,"sheet":true,"undo":true}
✓ season bosses evolve: II/III/IV from 2027, 75% → 80% of key results, heals at half, blocks a card type, 4th phase, this year unchanged — {"lv":true,"now":true,"name":true,"heal":true,"block":true,"art":true}
✓ foils show on perfect-week cards; alt art unlocks after 4 perfect weeks and is picked in Card art; free — {"plain":true,"foil":true,"gate":true,"locked":true,"sheet":true,"free":true}
✓ wellness: Rested XP after days off (counted from the day it shipped), one welcome-back chest after 3+ days off, gentle day keeps the streak and shows one quest, HP 0–100 with a small bonus when high, XP never drops — {"rested":true,"oldDays":true,"comeback":true,"once":true,"gentleActive":true,"hp":true,"oneQuest":true,"neverDrops":true}
✓ gear: six slots with sets, XP on that area’s days that never drops on a swap, card damage by stat, an Epic at least every 10 drops, boss chests drop gear, the tree gates forging, Legendary crits, salvage gives shards, Evolve shows the equipment screen — {"slots":true,"cards":true,"neverDrops":true,"pity":true,"chest":true,"gate":true,"leg":true,"salvage":true,"screen":true}
✓ Today (b370): villain on top, then you + buffs, your hand, then energy; nothing overlaps, no Lv in the top bar, a landed check shows once, VS plates in Press Start — {"noOverlap":true,"inside":true,"noTopLv":true,"order":true,"onceMoney":true,"plate":true}
✓ Today: villain banner → tap plays the versus intro with nameplates → FIGHT opens the battle — real card faces, a hit flashes and pops, a skipped day shows the strike back once, RUN leaves — {"order":true,"stats":true,"banner":true,"intro":true,"battle":true,"cards":true,"aim":true,"hit":true,"strike":true,"strikeOnce":true,"run":true}
✓ fights: the boss is below the status bar and on screen, big decks show 6 + "+N in deck", five-year map doesn't repeat the year cards, villain list shows the art — {"foeBelowStatusBar":true,"onScreen_wk":true,"onScreen_season":true,"onScreen_year":true,"bigDeck":true,"fiveNoRepeat":true,"bossArt":true}
✓ b364: Today lean · calendar on Week · plan plaques open sheets that fit · bounty chip + board · character sheet from your picture · outreach → castings (week + year) · bestiary/camp/vault rooms · Hall pedestals — {"todayLean":true,"calOnWeek":true,"wqSheet":true,"qMap":true,"qSheet":true,"sheetFits":true,"yNoRepeat":true,"vSheet":true,"chip":true,"board":true,"charSheet":true,"outWeek":true,"outYear":true,"room_bestiary":true,"room_camp":true,"room_vault":true,"hallPedestals":true,"bootQuote":true,"noBankNote":true,"draftCards":true,"portraitFrame":true}
✓ a long-press never eats a later tap — true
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
✓ real phone size: top_today clear of the status bar
✓ real phone size: top_week clear of the status bar
✓ real phone size: top_money clear of the status bar
✓ real phone size: top_gym clear of the status bar
✓ real phone size: cover clear of the status bar
✓ real phone size: no errors
✓ no errors anywhere
✓ b385: quests break armor (no HP), only Top 3 / counter cards are damage, BROKEN doubles, difficulty self-adjusts — {"plates":true,"onlyTop3":true,"half":true,"breaker":true,"broke":true,"adj":true}
✓ b408: v2 card frame, Looks + Rewards tabs, flip from your card back — {"front":true,"rw":true,"backs":true,"stock":true,"locked":true,"offSeason":true,"bought":true,"wear":true,"gold":true,"custom":true,"claim":true,"flip":true}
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

1 check(s) failed
```
