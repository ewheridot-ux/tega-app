# App Store paperwork

Paste these into App Store Connect. "Life RPG" is a working name; change it in `config/public-app.json` first.

## Listing
- **Name (30):** Life RPG
- **Subtitle (30):** Your real day, played as cards
- **Category:** Productivity. Second: Health & Fitness
- **Price:** Free, no in-app purchases
- **Availability:** United States
- **Devices:** iPhone only
- **Keywords (100):** habit,tracker,goals,rpg,pixel,quest,gamify,routine,streak,workout,journal,planner,budget,cards
- **Promotional text (170):** Check off your day, turn it into cards, and use them on this week's villain. Real habits, a pixel world, and rewards you choose.
- **Privacy policy URL:** https://ewheridot-ux.github.io/tega-app/privacy.html
- **Support URL:** https://ewheridot-ux.github.io/tega-app/support.html

**Description**

Your day is the game.

Do something real, like a workout, a chapter or a cooked meal, and it becomes a card. Play your cards at night against this week's villain. A good week wins.

- A pixel world where each part of your life is a place: body, mind, money, work, projects and people
- A few goals each season, with progress that counts itself from what you log
- A gym log with rest timers and a lock screen workout
- Spending by hand or from a bank statement file, with a weekly budget
- Gold you earn and spend on real rewards that you set
- Chests, gear, looks and a boss at the end of every season

Yours to run: no ads and nothing to buy. Apple Health, Calendar, reminders and AI help are optional and stay off until you turn them on.

## Privacy label
Tracking: **No**. Everything below is **linked to the user** and used only for **App Functionality**.

| Apple's type | What it is here |
|---|---|
| Email Address, User ID | the account |
| Health, Fitness | sleep, steps, weight, workouts (Apple Health only if turned on; also what the player logs) |
| Other Financial Info | spending, budget and pay typed in or imported |
| Photos or Videos | receipts, art, progress pictures |
| Other User Content | goals, journal, tasks, people, plans, AI questions |
| Crash Data, Other Diagnostic Data | error log and glitch reports |

Not collected: location, contacts, browsing, purchases, advertising data. This matches `native/public/PrivacyInfo.xcprivacy`; change both together.

## Age rating answers
Fantasy violence: infrequent, mild (pixel villains lose health). Health or wellness topics: yes. AI chat: yes. Everything else, including gambling, web browsing and players messaging each other: no. Minimum age in the policy: 13.

Chests are earned by playing and can't be bought. If the form asks about random rewards, say that.

## Notes for the reviewer
Sign in with the demo account (email and password in the fields above). It holds 24 days of made-up data, so every page has something in it. You may delete it from Settings > Account > Delete account.

- Account: it holds the player's save and past copies.
- AI (Ask, on Camp): uses Claude by Anthropic. The app first shows what is sent and asks. Not now keeps the rest of the app working.
- Apple Health and Calendar: Settings > Plug-ins, off by default. Health shows workouts, sleep, steps and weight in the gym log and check-in.
- Notifications: asked when you add a deadline or start a rest timer, never at launch.
- Gold, chests and gear are earned only. Nothing is sold.

## Steps, in order
1. Choose the name and support email. Set both in `config/public-app.json`, with `nameConfirmed: true`.
2. App Store Connect > Apps > New App: that name, bundle id `com.tegaexe.app`, SKU `public-1`. Apple says there if the name is taken. The bundle id appears after the first upload run registers it, or register it under Identifiers.
3. `node scripts/public-app.mjs pages`, commit, merge. Read the policy first: it is your promise to players.
4. Deploy the server part (touch `ci/run-supabase`).
5. Run "App Store app (public)" with upload off, then on.
6. Add DEMO_EMAIL and DEMO_PASSWORD, then run "App Review demo account".
7. Upload the screenshots from the build's downloads, fill in this page, submit.
