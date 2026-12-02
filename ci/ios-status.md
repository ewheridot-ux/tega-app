# iPhone build #188 — success

Wed Dec  2 05:57:28 UTC 2026

```
✓ avatar painted within 300 ms of the app's first frame — 288 ms
page-change render ms today:30 week:9 quests:14 model:30 content:14 datum:14 gym:9 money:30 social:10 learn:20 city:16 evolve:31
after-data-change render ms today:35 week:25 quests:26 model:48 content:27 datum:21 gym:18 money:57 social:22 learn:28 city:31 evolve:45
✓ render today < 100 ms — 30 ms
✓ render week < 100 ms — 9 ms
✓ render quests < 100 ms — 14 ms
✓ render model < 100 ms — 30 ms
✓ render content < 100 ms — 14 ms
✓ render datum < 100 ms — 14 ms
✓ render gym < 100 ms — 9 ms
✓ render money < 100 ms — 30 ms
✓ render social < 100 ms — 10 ms
✓ render learn < 100 ms — 20 ms
✓ render city < 100 ms — 16 ms
✓ render evolve < 100 ms — 31 ms
✓ a tap that saves data (commit) on Today < 200 ms — 70 ms
✓ Life look via #life — study/street
✓ Life look via #social — study/street
✓ Life look via #learn — study/street
✓ swipe social: page never blank — min opacity 1.00 over 44 frames
✓ swipe social: one #view — 1
✓ swipe social: no transform left on #view
✓ swipe social: moved to next tab
✓ swipe social: header and tab bar hold still — 0 px
✓ swipe social: the tab's content slides — 390 px
✓ swipe week: page never blank — min opacity 1.00 over 46 frames
✓ swipe week: one #view — 1
✓ swipe week: no transform left on #view
✓ swipe week: moved to next tab
✓ swipe week: header and tab bar hold still — 0 px
✓ swipe week: the tab's content slides — 390 px
✓ swipe today: page never blank — min opacity 1.00 over 49 frames
✓ swipe today: one #view — 1
✓ swipe today: no transform left on #view
✓ swipe today: moved to next tab
✓ swipe today: header and tab bar hold still — 0 px
✓ swipe today: the tab's content slides — 390 px
✓ swipe money: page never blank — min opacity 1.00 over 40 frames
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
✔ Adding native Xcode project in ios in 20.38ms
✔ add in 20.69ms
✔ Copying web assets from www to ios/App/App/public in 47.68ms
✔ Creating capacitor.config.json in ios/App/App in 330.58μs
✔ copy ios in 100.26ms
✔ Updating iOS plugins in 2.18ms
✔ Updating iOS native dependencies with pod install in 14.08s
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
✔ update ios in 14.12s
[success] ios platform added!
Follow the Developer Workflow guide to get building:
https://capacitorjs.com/docs/basics/workflow
✔ Copying web assets from www to ios/App/App/public in 188.11ms
✔ Creating capacitor.config.json in ios/App/App in 3.74ms
✔ copy ios in 228.25ms
✔ Updating iOS plugins in 948.87μs
✔ Updating iOS native dependencies with pod install in 5.67s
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
✔ update ios in 5.72s
[info] Sync finished in 6.006s
app capabilities: ['IN_APP_PURCHASE', 'HEALTHKIT', 'IN_APP_PURCHASE', 'IN_APP_PURCHASE']
com.ewheridot.tegaexe.widgets ok
com.ewheridot.tegaexe.share ok
== try: full (health=yes widgets+share=yes)
native code added (healthkit=true, extensions=true)
** ARCHIVE SUCCEEDED **
entitlements: healthkit keychain-access-groups 
TIER=full
Running altool at path '/Applications/Xcode_26.3.app/Contents/SharedFrameworks/ContentDelivery.framework/Resources/altool'...

2026-12-02 05:57:28.264  INFO: [ContentDelivery.Uploader.600003224040] 
==========================================
UPLOAD SUCCEEDED with no errors, 1 warning
Delivery UUID: 81e308a8-a7d0-4813-bc95-4360b482f71d
Transferred 8399619 bytes in 0.361 seconds (23.3MB/s, 186.279Mbps)
==========================================
2026-12-02 05:57:28.266  WARN: [altool.600003224040] SDK version issue. This app was built with the iOS 26.2 SDK. Starting April 2027, iOS and iPadOS apps must be built with the iOS 27 SDK or later, included in Xcode 27 or later, in order to be uploaded to App Store Connect or submitted for distribution. (90725)
   server_warning : 
      code : 90725
      description : SDK version issue. This app was built with the iOS 26.2 SDK. Starting April 2027, iOS and iPadOS apps must be built with the iOS 27 SDK or later, included in Xcode 27 or later, in order to be uploaded to App Store Connect or submitted for distribution.
No errors, 1 warnings, uploading archive at '/Users/runner/work/_temp/out/App.ipa'.
```
