# Decisions log — check every design and build against this before showing it

Agreed with the user. Newest last. If a design breaks one of these, fix it before sending.

## Look
- Calm palette (collector-card direction): dark plum base #120c16, cards #1d1424. Colour only means something: gold = main quests / level / legendary, purple = weekly / epic, red = villain HP, green = done. No neon across whole sections.
- Collector-card aesthetic for the profile: foil frame, avatar window, LV badge, 3×2 stat grid, XP bar.
- **The avatar and name are the user's own art and name. Never re-background, recolour, crop into a new scene or restyle them.** (Season backdrops go behind bosses/arena, not behind the user's picture.)
- Fewer words; icons and pictures over lists. Phone-first. No duplicated numbers.
- Every option set must differ clearly in structure, not just colour.

## Game
- One action → one card, XP once. Villains per stat (STR Warden, DEX Golem, INT Spider, WIS Fog, CHA Hermit, LUCK Leak). Weekly / season / yearly bosses. Money goals are money quests, not bosses. No gym-only boss.
- No combo. Buffs untouched until the user decides. XP/level never drop.
- Personal items: keep the user's name and art (not scaling yet); measurements out of the game but one tap from Profile; Ask Tega / Tega Plan / morning brief out of the game; financial plan untouched.

## Today (in progress)
- Chosen direction: collector-card profile on top, then the Arena as the intro into the boss battle; Versus layout (option V3) is closest.
- Today's boss area is a versus INTRO only (fighting-game style, closest to VS-A) — no cards spread on Today. Cards spread only inside the battle.
- Tapping FIGHT opens a full-screen battle arena, like a video-game battle screen.
- Top 3 and weekly quests must say plainly what they are (named headers + one short line saying what they are).
- After Today + Battle are settled: map the other screens (Week, Quarter, Year, 5-Year, quests, bosses) the same way.
- Today order: collector profile card → Top 3 + this week's quests together in ONE card → the versus intro art (fighting-game look, more character). Your side of any versus art sits on your own profile sky, never a season scene.
- Battle screen = layout A (villain big, HP on top, you lower-left, hand fanned at the bottom) with game character (impact, slashes, "your turn", taunts).
- Cards anywhere in the UI use the real card design: PixelLab rarity frame, power, picture, name, stat icon, rarity label.
- Today = U2's tabbed Top 3 / This week card + U1's intro, cleaned up: ONE clean diagonal strike between you (your own sky) and the villain (its scene). No clutter: no speed lines, taunts or extra badges on the intro.
- Battle must read as a real game screen: pixel HUD panels (framed boxes, pixel font for numbers), one clear layout, a ground shadow under each fighter, real card faces in the hand. No decoration piled on.
- Before showing any design: render it, look at it, fix alignment (seams, overlaps, unreadable text) first.
- Picked: Today intro X1 (low strike, split-colour VS with sparks). Battle Y2 (G2 layout: Leak top-right on a platform, you bottom-left, framed HP boxes, message box, real cards, PLAY ALL / BAG / RUN; hits fly, slash, shake, damage rises).
- Type: different faces and sizes by role (display for VS/damage, pixel for names/buttons, a readable pixel face for the message box, small caps for labels). Options F1 Arcade / F2 RPG classic / F3 Neo-retro on the canvas.
- Battle is built from real PixelLab art: painted arenas (forest / vault / rooftop) with platforms, pixel UI kit (dialog, status boxes, buttons) used as 9-slice frames, illustrated card frames (common/rare/epic recoloured from one frame, legendary gold) with painted card art, sprite-sheet effects (slash, impact, coin burst) and the Leak's attack animation.
- Intro: Z3 without the banner, N1 nameplates (skewed fighting-game plates, Bungee + Press Start 2P). Keep all battle animations (R1–R3).
- Versus intro plays only (a) once when a new weekly villain appears and (b) as the swoosh after tapping FIGHT; otherwise Today shows it settled (idle bob, rays, leaves).
- b351 built: Today = collector card → Top 3 / This week tabs (dailies + wins inside Top 3) → versus intro (N1) → the rest. Weekly villain fights open the full-screen battle; season/year keep their sheets for now. Arena adapts: Leak → vault, after 7pm → rooftop, else forest.
- Planning tabs follow Week B (road + map): Week = road to Sunday's villain; Quarter = 13-week road to the season boss; Year = world map of four seasons around the Old Year; 5-Year = campaign of worlds, one per year.
- Area pages (Body, Money, Datum, Model, Content, Life): header = Zone A district banner (district building at its tier, N1 plate with rank + LV, stat bar to next rank, gold zone-quest card, villain sign when this week's villain is that stat). Page content below unchanged.
- World page = A: full-bleed city map, N1 city plate, villain pin on its district, pixel place buttons, bosses side by side in pixel boxes.
- Fonts standard: Bungee titles, Press Start 2P small labels, VT323 game messages, Pixelify Sans / Jersey 25 HUD.
- Rewards = G2 card table (green felt, gold frame, chunky PixelLab card frames that flip and jiggle; level-up reprints your player card in the legendary frame; chest card + collection slots; Sunday pick = 3 cards, chosen one raised, detail box, TAKE). Pixel-only — no holo/glass/beams.
- Season/Year fights = mix of F1+F2+F3: boss fills the top (F2) with its attack animation; HP split into phases, one per goal (season) / one seal per season (year) (F1); countdown + raid log of what each day did (F2); beaten weekly villains become ally cards (F3).
- Boss turn (APPROVED): the boss acts at day close and plays when you next open the fight. Moves come only from real data — Heal (skipped dailies), Shield (goal behind pace), Feast (weekly villain escaped), Enrage (last 2 weeks) + one signature move per boss. Moves hit the fight only: boss HP, shields, your charge for that fight, a locked card. Never XP, level, coins or streaks.
- Weekly fight interactivity: timing hits (shrinking ring; PERFECT ×1.5, GOOD ×1.2, MISS ×1 — skill never makes a card weaker; tap BLOCK on its turn to halve a heal/drain) + boss intents (next moves shown with the real action that stops them) + bounty (bonus XP, chest, coins; grows +10/day it lives; lost if it escapes on Sunday — earned XP is never taken). Hardcore mode / wager: not now.
- Daily rituals = R2 with character: Start the day = loadout (morning garden scene, your character stretching, TEGA plate, streak + time tags, STATUS panel with EN/SL gauges + well-rested buff, equip Top 3 into card slots, DEPLOY). Close the day = victory results (night rooftop, character pose, DAY CLEAR!, EXP bar, itemised rows with card icons, items obtained, rate stars, party portraits, one-win dialog, CONTINUE).
- Scalable: no hand-made sprites of the user in designs. "You" is always the user's own avatar slot (portrait). The rituals use the portrait.
- To fix when building: the app's city still uses hand-made me_* walking sprites baked into app.html (me_walk, me_side, me_look, me_stretch, me_work). Move them out of code — per-user art goes in the seed block (or is generated from the user's avatar), with a generic walker as the fallback.
- Places = P1 (shopkeeper shop, trophy hall) with PixelLab interiors + NPCs (shopkeeper, curator) who speak in the message box. Hall includes the card collection (recent cards, counts by rarity, open binder). Font: the Bungee/VT323 mix felt inauthentic — choosing an all-pixel type + window system (T1 8-bit, T2 16-bit JRPG, T3 cozy indie).
- Type + window system = T3 cozy indie (Jersey 25 titles/numbers, Silkscreen labels, Jersey 15 body; wooden panels, parchment tiles, parchment title plates). Used on shop + hall now; carried to every screen when building.
- NPCs stand still and only play their idle once every ~8s (not a constant loop). Places in T3: war room (season deck builder, strategist), guild quest board (guild clerk), library (owl professor) for How to play.
- Standard look: Today's style everywhere (dark plum rounded panels, T3 pixel fonts Jersey/Silkscreen) + one accent colour per place (shop gold, hall purple, war room red, guild green, library blue). Painted interiors + NPCs stay. Battles keep their pixel UI frames.
