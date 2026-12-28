# The rulebook

This is the only place the game's rules are written. When a rule changes, change it here, in `rulesOpen` (How to Play) and in the code,
in the same update. `node tests/rules.mjs` reads every screen and fails if one mentions a system that is out, or if the maths disagrees.
Where the Game System Design doc, `decisions.md` or an old comment says something else, this page wins. The story lives in the Story Bible.

## Take It Back (b461, the user's pick Dec 26): what the year is about
- **You, last year, run this town.** Each of the seven places has one of his villains in it, his flag up, its lights off: Iron Warden in Body, the Fog in Mind, the Leak in Money, the Hermit King in Social, the Algorithm in Content, the Golem in Datum, the Someday Spider in Modeling.
- **One rule:** each day you do something real in a place takes back a piece of it; beating the villain who holds it takes five. Full, and it's yours: your flag, lights, people. It never goes back.
- Sizes: Body 30, Money 40, Social 44, Mind 45, Content 66, Modeling 72, Datum 84, scaled down for someone who starts mid-year. A typical year takes the first by March and the last in autumn (`node tests/take.mjs`).
- It pays no gold and no XP; it is the story, not an economy. Seasons end at a gate with a boss; in December he's on the throne (last year's you). On New Year's Day the town is held by the you from the year that just ended.
- First opened in November or December, it is already next year's town. Nothing in it may ever mention a missed day.

## Today (b463)
- It is your camp, one place from the sky down, everything once: the week as lanterns, your Top 3 in the firelight, habits (Edit habits sits under the shelf), the goals above today, tonight's villain, then two lines to write a to do or a good thing. The page ends there (b472): a rest day is taken at the fire, with the streak it protects. The Top 3 is always the biggest thing.
- **Your look is yours.** Hair, skin, build, face, jewellery and head coverings never cost anything or change a fight; seven pieces are won from villains. The flag you draw flies on every place you hold.
- **Your class is your clothes.** Picking a class changes what you wear everywhere; changing clothes at the mirror changes your class (same rule for when you can switch). Hair, face, hat and dye are free.

## What you do
1. **One real thing = one card + its XP, once.** Playing or losing a card never changes XP.
2. **XP and level only go up.** XP is the plain amount: no buffs, debuffs, random or bought multipliers. The one exception is a Hardcore week you
   chose on a Monday (double while it stays clean). Days before `honestFrom` keep the bonuses they were given.
3. **Rest counts.** Good sleep and a rest day each give a Rest card; one rest day a week keeps the streak and the villain doesn't heal.
   Three or more days away gives a welcome-back chest. A missed day takes nothing back.

## Cards
| Action | Power |
|---|---|
| Check-in, close the day | 2 |
| Daily, slept well, rest day | 3 |
| A win | 4 |
| Personal record | 5 |
| Weekly quest | 10 |
| Workout | 12 |
| Top 3 | 15 |
| Side quest S / M / Boss | 5 / 15 / 40 |

- Rarity follows power: under 6 Common, 6-14 Rare, 15-29 Epic, 30+ Legendary. Never set by hand.
- Seven types: Action, Rest, Money, Make, Social, Mind, Work. The area decides the type; rest is always Rest.
- **Stars** (from b453): a card you've done 7, 21 and 66 times has one, two and three stars, +1 power each in the weekly fight.
- A card 3 or more days old plays at half. The bomb doesn't fade.

## Quests and shields (from the week of b450)
- The week is a quest line that ends in its boss. On Monday he **calls you out** on up to three of your weekly goals (his own area first, then goals the app can count).
- Each goal holds up one shield. Every shield still up takes **16% off your hits**. Finish the goal in real life and the shield breaks, from that night on.
- He brings 5% less HP per shield. No goals set: no shields, full HP.
- The three goals are fixed once seen. Each played night remembers the shields it faced, so nothing you finish later changes a past night.
- A finished goal is still a 10-power card too.

## Stats (back since b450, the user's call Dec 23)
| Stat | Grows on days of |
|---|---|
| Strength | training |
| Dexterity | making things |
| Intellect | study |
| Charisma | people, work with people |
| Wisdom | reflection and rest |
| Luck | money care |

- Point n costs n more days (1, 3, 6, 10, 15 days…), and each villain or side boss beaten gives +1 to its stat. Stats never go down and can't be bought.
- Every 5 points is **+1 on that stat's cards**, up to +5. The week fights with the stats you had when it began. A "small" card is judged before the bonus.
- Villains grow with 80% of your bonus, so a strong stat gives an edge without making the fight a walkover. Season and year bosses use goal cards, which take no bonus.

## Classes (b453, the user's call Dec 24; replaces the December 16 "no classes")
One class at a time, picked any day the first time and then only on Sundays. Each has one signature move, **once a fight**, ready after **three real
actions of its kind that week**.

| Class | Stat | Charged by | Move | What it does |
|---|---|---|---|---|
| Titan | Strength | Action | Haymaker | your strongest card counts two and a half times |
| Maker | Dexterity | Make | Masterwork | +1 to tonight's multiplier |
| Sage | Intellect | Mind | Foresight | draw four more cards tonight |
| Star | Charisma | Social, Work | Spotlight | any three cards hit as ×3 |
| Monk | Wisdom | Rest | Stillness | his move fails and your hit counts double |
| Tycoon | Luck | Money | Compound | +1 for every card made this week, up to 15 |

- Rank grows with weekly villains beaten in weeks you wore it: II at 3 (its relic), III at 8 (charges in two), IV at 16 (+2 on its own cards).
- He brings 4% more health in a week that began with a class (6% before b455). Class, clothes and move are written down with each played night.

## Clothes (b453; they were looks only)
- Six slots. Each piece belongs to an area and adds to that area's cards in every fight: Common +1, Rare +1, Epic +2, Legendary +3. **Only your best piece per area counts.**
- He grows with what you wore when the week began. No XP, no gold.
- They drop from chests. A spare piece comes apart into 1 / 3 / 8 / 20 scraps; 8 / 20 / 50 scraps raise a piece one step.

## Season quests: his four powers (from Frost 2027)
- The season boss has four powers. Each is held up by one key result of yours (one from each objective first, up to four). **Hit the goal and that power is gone for good**, from that moment; a night already played never changes.
- **His move** (Freeze, Thorns, Scorch, Reap): gone, those nights your hit counts ×1.5. **His hide**: 25% off every hit. **Second wind**: he gets back 25% once, at half health. **Healing**: 12% on quiet nights.
- Fewer than four goals: fewer powers, but also fewer cards. His health is the key results he needs × 17.
- A season with under 45 days left when this arrived (Harvest 2026) keeps its old rules.

## Side quests
- One at a time, picked from three areas you've touched least. Three steps within 14 days: do something for the area on 3 days, play 2 of its cards in the nightly fight, one big one (10 power or more).
- Then the area's boss comes out for 3 nights. Your deck is the best 14 cards from the quest, never more than three of a kind. His health is set the day he comes out.
- Win: **+1 to that area's stat** and a **20-power card** in your weekly deck from the next day until that week ends. No XP, no gold. An area rests 28 days after its quest. Running out of time costs nothing.

## Your corner and December
- A villain you've beaten stands in your corner against last year's you; the rest stand in his.
- From 2027 the year's last boss **is you, last year** (December 15 to January 14), one try a day. Each year goal you hit takes 8% off his health, up to 40%. Without a full last year in the app he plays five set cards instead. **He is always called “You, last year” and always looks like you** (b472): the name Old Year is gone from every screen; `oldyear` is only his key in the code.

## The Clash (from b458; replaces "The night", the signature moves, traps, shields and class charges below for every night from the day it arrives)
- **You fight until you're out of cards** (b469), knocked down, or you leave: what you didn't play stays for tomorrow, and one more real thing today opens the fight again. Cards pile up on both sides. Get past his total and he has to answer. Whoever stops or runs out takes the hit: 1 + a quarter of the cards on the table squared.
- **Your deck is the last seven days.** Today's cards are dealt first; each is played once. Under nine cards, things you usually do fill in at half strength.
- **A card's number:** 3 to 9 by how big the real thing was, +1/+3/+5 at 7/21/66 times done, up to +3 from its stat, up to +3 from clothes. His weak colors double it.
- **Six colors, one small thing each:** Body hits 2, Rest heals 2, Mind shows one of his cards, Work +1 per card you have down, Money draws one, People gives the next card +3. Making and working are one color.
- **Combos** (neighbours on the ring): Strong smashes his last card, Calm freezes him, Skill doubles your total, Paid refills your hand, Give takes his last card, Team hits with a third of your total.
- **His health and yours last the week.** You have 40; 5 come back each night and 3 more for every real rest. Knocked down: the night ends and he gets back 8%.
- **A finished goal is a gold card** (b459). It fits any colour, plays as an 8, and takes 10% of his whole health as it lands. It is dealt first and stays yours until you play it, any week, any villain; up to three a night. Season goals are gold cards for the season boss and year goals for the last one: all of a boss's goals together take 80% off him (8% each, five at most, against last year's you). Nothing hits by itself.
- **The streak is a flame** (b459): 3 days +1, 7 days +2, 21 days +3, 50 days +4, 100 days +5 to every hit you land. It counts what was burning when the day began. A missed day drops it to the last mark, never to nothing; a shield holds it.
- **Villains beaten in a row** give 2 health each, up to 10.
- **Goals feed upward** (b459): a week goal feeds a season goal, that feeds a year goal, that feeds a 5-Year one. The link is made by itself when two goals talk about the same thing, and can be changed on the board. When both count the same thing, the year is at least the sum of its seasons.
- He is 7% tougher after a win, 20% easier after an escape. Class: one ability, always on, switched any day from level 5.

## The night
- One turn a night: draw 5, play up to 3, hold 1 for tomorrow. Unplayed cards stay in the deck.
- **Today is tonight's hand (b455):** the week deals five without looking at today, then everything made today is dealt too, and the five that stay always hold the strongest play among them. One more real thing never makes tonight worse (`tnPool`, `p3Draw` in 358-tonight.js).
- **His move is known from the morning**, and his whole week can be seen. Camp shows his move, what stops it and the types in tonight's hand; it never shows the damage or who wins (b456).
- **He reads you (b456, `359-trap.js`).** Cards are played one at a time and stay played. The first always lands. After that he waits for one of two or three types (the Fog always three). Every card shows its odds: the type he usually goes for (`XCK`: strongest, pair, most, last) 60%, the others share 40%; a card he isn't watching says SAFE.
- **Caught is a choice (b457).** Finish the hit at full power and he takes the card, or keep the card and the hit is halved (`xcHalf`); a kept card is held for tomorrow. Either way the night ends. The combo never breaks. You may always hit early instead.
- **A Mind card** played safely shows his next trap. The Sage's move shows them all night.
- **Cards he holds** block 35% of their power from every hit, never more than 40% of it. Three ways home: do the same kind of thing on a later day and it is back in your hand that night (`xcReal`); stop his move (the strongest one); beat him (all). If he gets away he keeps up to three and brings them the next week he is the villain, where any day of that kind wins them back.
- A choice counts the moment it is made: closing the app keeps it, and cards left on the table overnight still land (a catch you never answered keeps the card, at half). XP and levels are never touched.
- Hit = the played numbers added up × (1 + pairs). Pairs: Action + Rest, Make + Social, Money + Mind.
- The villain shows tonight's move and what stops it. Three kinds of night, in a set rhythm: a plain night (**Heal** 5% of its HP, or
  **Block**, your hit is halved), its **signature move**, and the night after that, **Winded**: your hit counts x1.5. So a strong card is worth holding.

## Villains (from the first Monday after b447; earlier weeks only healed and blocked)
| Villain | Arrives when you skip | Signature move | Stopped by |
|---|---|---|---|
| The Leak | money care | FLOOD: heals three times as much | a Money card |
| The Fog | reflection | HIDE: your strongest card counts for nothing | a Rest card |
| Hermit King | people | LOCK: pairs don't count | a Social card |
| Molten Golem | hands-on work | ARMOUR: takes a chunk off your hit, more each night | two small cards (5 or less) |
| Someday Spider | study | WEB: only two cards count | a Make card |
| Iron Warden | training | GATE: halves a full three-card night | an Action card, or stop at two |
| Frost / Bloom / Heat / Harvest boss | | FREEZE (web) / THORNS (armour) / SCORCH (gate) / REAP (hide) | Rest / two small / Rest / Money |
| You, last year | | ALMOST (lock) | a Mind card |

- On a plain night the same type stops it (Golem: Make).
- One villain a week, Monday to Sunday night: the pattern most in your way over the last two weeks.
- HP is sized to you. **From the first Monday after b455:** a third of what your last four weeks could really have hit for, pairs and all (never under 24). 13% tougher after a win, 22% easier after an escape,
  between 60% and 600%, so a stronger you keeps meeting a stronger him. 4% more in a week with a class. Weeks begun before that keep 60% of the best three cards a night (55-165%; 185% with a class). `node tests/fight.mjs` keeps it honest: thinking must beat throwing your three biggest cards against every villain.
- Season boss: last week of the season; key results you hit hurt it. You, last year: December 15 to January 14.

## Closing a week, a season, a year
- The week closes from Sunday to Wednesday, the season in its last 3 days or the 3 weeks after, the year from Dec 29 to Jan 31. The sign stands on Today until it is done, then never nags. Missing one costs nothing.
- It shows only what you did. No grade, no question about what went wrong. A goal you didn't reach is taken on (what is left of it) or let go.
- Closing a week pays 50 XP (and its bonus) and a chest; a season 200 XP and a blue chest; a year a blue chest.
- After 8 pm the day can be closed, and tomorrow's three set.

## Sunday and relics
- Your deck grows by choice: on Sunday add a card, upgrade one (+15%, at least 1 power, up to three times), or retire one.
- Three relic slots, swapped on Sundays. Relics come from the season bosses, your class at rank II (or a yearly road picked before b453), and levels 5, 10, 15, 20, 25 and 32. A fourth slot opens at level 36. None are sold.

## What each reward is for
| | From | For |
|---|---|---|
| XP | every real action, wins over villains | level |
| Level | XP | something at every level to 30, then the big ones to 50 (`LV_ROAD` in 377-road.js): badge (5, 15, 30, 50), relics (5, 10, 15, 20, 25, 32), a fourth relic slot (36), a gold card (8, 16, 24, 32, 40), card looks (8), outfit colors, flag cloths, backdrops, strikes. A chest every level; blue at 10, purple at 20 and 30, gold at 40 and 50 |
| Area level | that area's actions | new Sunday cards for it |
| Gold | villains, chests, season tiers | the Market: real rewards first, then looks and streak shields (b459: no chests, re-rolls or bombs for sale) |
| Chests | villains, reviews, milestones | loot and clothes |
| Season tiers | weeks played and villains beaten | the season track |

## Out of the game
Ask Tega, Plan with Tega and the goals chat (b465, the user's call); the trial fight against last year's you (he is the December boss only); card bosses in Money. The Keeper, lanterns, the Pale and every other piece of the old story; the yearly road; talent trees, stat points to spend, gear XP, Forge, HP, buffs and debuffs, the Shadow, the old city, hand slots, daily charge, Double XP,
timed hits, damage from worn titles. Fights from before the nightly turn keep the rules they were played under, so no past win changes.

## Card designs and backs (b473)
- A card design or back changes how your cards look, never what they do. Five designs and three backs come free on the level road (levels 6, 9, 11, 13, 17, 19, 21, 27). Three designs are won: Webbed from the Someday Spider, Sprung a leak from the Leak, Two years from you, last year. The season backs, Noir, Gilded and Gold Foil stay in the Market at the same prices.
- A gold card always wears its own design. You, last year, is your shadow: your own look with the light taken out.
