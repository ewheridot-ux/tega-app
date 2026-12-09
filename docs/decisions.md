# Design system — the current truth (check EVERY design against this before showing it)

Full history: docs/decisions-log.md. This page is the current state only. When one line here changes,
list every screen it touches (see "Where each rule shows up") and update them all in the same pass.

## 1. Look (applies to every screen)
- Base: Today's style — dark plum #120c16, panels #1d1424, rounded panels, thin borders.
- Type = variety by role (user's call): Bungee = big titles · Press Start 2P = VS nameplates + VS (intro and Today arena) · Press Start 2P = small labels/caps · VT323 = game message boxes + card text · Jersey 25 = HUD numbers, buttons · Pixelify/Jersey 15 = body. Places (shop, hall, war room, guild, library) use T3 (Jersey 25 / Silkscreen / Jersey 15) by the user's pick. Each face only in its role.
- Plates: the N1 skewed nameplate shape for names/titles.
- Game colours mean things: gold = main quests / level / legendary · purple = weekly / epic · red = villain HP · green = done. Area colours (Model pink, Datum gold, Content cyan, Body coral, Money green, Social lilac, Mind purple) tint area things only.
- Places get one accent each (shop, hall, war room, guild, library) on their chrome only.
- Pixel UI kit frames (status boxes, message box, buttons) inside battles. Painted PixelLab scenes for arenas and places; NPCs idle still, move briefly every ~8 s.
- Cards everywhere = the real PixelLab card (rarity frame, power on the gem, picture, centred name, stat label). Never a flat chip.
- "You" = the user's own avatar art, unchanged: never re-background, recolour, crop into a scene or redraw. No hand-made sprites of the user (scalable).
- Few words, phone-first, no number shown twice on a screen. Render and look before showing; fix overlaps and centring first.
- Options must differ in structure, but EVERY option must already obey this page.

## 2. Game rules (the designs must show these, never contradict them)
- One action → one card, XP once. XP and level never drop; earned XP is never taken.
- Villains per stat: STR Warden · DEX Golem · INT Spider · WIS Fog · CHA Hermit · LUCK Leak. Weekly villain = weakest stat. Season bosses Frost/Thorn/Sun/Reaper; year = the Old Year.
- Weekly fight: hand of cards, timing hits (×1.5 / ×1.2 / ×1, never less), BLOCK on its turn, intents with the real action that stops them, bounty (grows, lost if it escapes).
- Boss turn: Heal / Shield / Feast / Enrage + one signature move; touches the fight only.
- Season/Year fight: boss fills the top, HP in phases (goals / seals), countdown + raid log, beaten villains become ally cards.
- City: districts grow by tiers 1–5; area rank = the district's building tier. No combo. Money goals are quests, not bosses.
- Out of the game: Ask Tega, Tega Plan, morning brief, financial plan; measurements one tap from Profile.

## 3. Screens picked (layout)
- Today (V1 HUD, b352): status card (portrait, segmented XP, buffs + ×mult, stats, week) → quest log in the gold dialog (Today / Week tabs) → dailies hotbar + wins → versus arena (plays once per new villain) → loot banner → calendar → bounties → stretch/learning. Top bar hides Lv on Today; a landed check shows only in the loot banner.
- Battle: CleanW1–3 (weekly), CleanS1 (season), CleanY1 (year).
- Rewards: G2 card table (level-up / chest / Sunday pick).
- Planning: Week B road · Quarter B 13-week road · Year B four-season map · 5-Year B campaign of worlds.
- Area pages: Zone A district banner header (building at its tier, plate, stat bar, zone quest, villain sign).
- World: A full-bleed city, villain pin, place buttons, bosses side by side.
- Rituals: R2 loadout (start) / victory results (close), with the avatar portrait.
- Places: P1 rooms + NPC + message box — Shop, Hall (trophies, badges, card collection), War room (season deck), Guild (quest log), Library (how to play).
- Evolve: VA rejected (too city-like) — new options pending. Was: VA districts — Overview = slim collector card (opens Profile) + living mini town + district cards at their tier with spendable points; Skills = grow the district building tier 1→5, each tier a perk. Role fonts. Look tab next (avatar-rule questions: evolutions, backgrounds).

## Where each rule shows up (update all of them when a rule changes)
- Type roles/plates → Today, battles, rewards, planning ×4, area header, World, rituals, places ×5, Evolve.
- Colour meanings → every screen with quests, villains, levels, rarity.
- Avatar rule → Today card, VS intro, battles, rituals, rewards level-up, Evolve, Profile.
- District tiers → area header, World map, Evolve skills, boss rewards.
- Card design → battles, rewards, Today (wins), Hall collection, deck builder, rituals.
