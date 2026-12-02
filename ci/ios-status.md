# iPhone build #187 — success

Wed Dec  2 01:17:15 UTC 2026

```
testing app.html · engine webkit
fixture {"days":60,"txns":2183,"gym":24}
✓ avatar gets baked and saved on the phone
✓ avatar is a real picture on the first render (not a placeholder), cloud still loading
✓ avatar painted within 300 ms of the app's first frame — 285 ms
page-change render ms today:23 week:19 quests:10 model:29 content:17 datum:21 gym:16 money:37 social:11 learn:14 city:16 evolve:33
after-data-change render ms today:35 week:29 quests:19 model:47 content:23 datum:20 gym:30 money:52 social:18 learn:26 city:35 evolve:44
✓ render today < 100 ms — 23 ms
✓ render week < 100 ms — 19 ms
✓ render quests < 100 ms — 10 ms
✓ render model < 100 ms — 29 ms
✓ render content < 100 ms — 17 ms
✓ render datum < 100 ms — 21 ms
✓ render gym < 100 ms — 16 ms
✓ render money < 100 ms — 37 ms
✓ render social < 100 ms — 11 ms
✓ render learn < 100 ms — 14 ms
✓ render city < 100 ms — 16 ms
✓ render evolve < 100 ms — 33 ms
✓ a tap that saves data (commit) on Today < 200 ms — 69 ms
✓ Life look via #life — study/street
✓ Life look via #social — study/street
✓ Life look via #learn — study/street
✓ swipe social: page never blank — min opacity 1.00 over 53 frames
✓ swipe social: one #view — 1
✓ swipe social: no transform left on #view
✓ swipe social: moved to next tab
✓ swipe social: header and tab bar hold still — 0 px
✓ swipe social: the tab's content slides — 390 px
✓ swipe week: page never blank — min opacity 1.00 over 51 frames
✓ swipe week: one #view — 1
✓ swipe week: no transform left on #view
✓ swipe week: moved to next tab
✓ swipe week: header and tab bar hold still — 0 px
✓ swipe week: the tab's content slides — 390 px
✓ swipe today: page never blank — min opacity 1.00 over 52 frames
✓ swipe today: one #view — 1
✓ swipe today: no transform left on #view
✓ swipe today: moved to next tab
✓ swipe today: header and tab bar hold still — 0 px
✓ swipe today: the tab's content slides — 390 px
✓ swipe money: page never blank — min opacity 1.00 over 47 frames
✓ swipe money: one #view — 1
✓ swipe money: no transform left on #view
✓ swipe money: moved to next tab
✓ swipe money: header and tab bar hold still — 0 px
✓ swipe money: the tab's content slides — 390 px
· gym: no tab bar
✓ swipe social: next tab keeps your scroll — was 500 → 500
✓ swipe today: next tab keeps your scroll — was 500 → 500
✓ swipe money: next tab keeps your scroll — was 500 → 500
✓ tab highlight slides to the new tab
✓ tab highlight cleans up after the slide
✓ changing section: the old page dissolves over the new one
✓ changing section: nothing left behind
✓ start: the avatar-style library is not loaded (your pixel avatar doesn't need it)
✓ no page errors
all perf checks passed

> tega-app@1.0.0 build
> node scripts/build-www.mjs

www built with Supabase config
✔ Adding native Xcode project in ios in 27.28ms
✔ add in 27.61ms
✔ Copying web assets from www to ios/App/App/public in 46.82ms
✔ Creating capacitor.config.json in ios/App/App in 452.46μs
✔ copy ios in 123.22ms
✔ Updating iOS plugins in 2.03ms
✔ Updating iOS native dependencies with pod install in 19.60s
[info] Found 10 Capacitor plugins for ios:
       @capacitor/app@7.1.2
       @capacitor/filesystem@7.1.9
       @capacitor/geolocation@7.1.8
       @capacitor/haptics@7.0.5
       @capacitor/local-notifications@7.0.7
       @capacitor/share@7.0.4
       @capacitor/splash-screen@7.0.5
       @capacitor/status-bar@7.0.6
       @capgo/capacitor-health@7.2.15
       @ebarooni/capacitor-calendar@7.5.0
✔ update ios in 19.88s
[success] ios platform added!
Follow the Developer Workflow guide to get building:
https://capacitorjs.com/docs/basics/workflow
✔ Copying web assets from www to ios/App/App/public in 239.03ms
✔ Creating capacitor.config.json in ios/App/App in 7.05ms
✔ copy ios in 288.05ms
✔ Updating iOS plugins in 4.69ms
✔ Updating iOS native dependencies with pod install in 14.69s
[info] Found 10 Capacitor plugins for ios:
       @capacitor/app@7.1.2
       @capacitor/filesystem@7.1.9
       @capacitor/geolocation@7.1.8
       @capacitor/haptics@7.0.5
       @capacitor/local-notifications@7.0.7
       @capacitor/share@7.0.4
       @capacitor/splash-screen@7.0.5
       @capacitor/status-bar@7.0.6
       @capgo/capacitor-health@7.2.15
       @ebarooni/capacitor-calendar@7.5.0
✔ update ios in 14.89s
[info] Sync finished in 15.261s
app capabilities: ['IN_APP_PURCHASE', 'HEALTHKIT', 'IN_APP_PURCHASE', 'IN_APP_PURCHASE']
com.ewheridot.tegaexe.widgets ok
com.ewheridot.tegaexe.share ok
== try: full (health=yes widgets+share=yes)
native code added (healthkit=true, extensions=true)
** ARCHIVE SUCCEEDED **
entitlements: healthkit keychain-access-groups 
TIER=full
Running altool at path '/Applications/Xcode_26.3.app/Contents/SharedFrameworks/ContentDelivery.framework/Resources/altool'...

2026-12-02 01:17:14.916  INFO: [ContentDelivery.Uploader.600001BF44C0] 
==========================================
UPLOAD SUCCEEDED with no errors
Delivery UUID: bbba16b5-9d7a-4508-a362-cde8e884ca87
Transferred 8399438 bytes in 0.212 seconds (39.5MB/s, 316.325Mbps)
==========================================
No errors uploading archive at '/Users/runner/work/_temp/out/App.ipa'.
```
