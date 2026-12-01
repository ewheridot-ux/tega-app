# iPhone build #183 — success

Tue Dec  1 09:01:04 UTC 2026

```
✓ avatar painted within 300 ms of the app's first frame — 238 ms (best of 3: 357, 330, 238)
page-change render ms today:44 week:18 quests:16 model:31 content:17 datum:20 gym:15 money:51 social:12 learn:19 city:24 evolve:54
after-data-change render ms today:58 week:39 quests:25 model:62 content:35 datum:39 gym:25 money:56 social:35 learn:38 city:65 evolve:67
✓ render today < 100 ms — 44 ms
✓ render week < 100 ms — 18 ms
✓ render quests < 100 ms — 16 ms
✓ render model < 100 ms — 31 ms
✓ render content < 100 ms — 17 ms
✓ render datum < 100 ms — 20 ms
✓ render gym < 100 ms — 15 ms
✓ render money < 100 ms — 51 ms
✓ render social < 100 ms — 12 ms
✓ render learn < 100 ms — 19 ms
✓ render city < 100 ms — 24 ms
✓ render evolve < 100 ms — 54 ms
✓ a tap that saves data (commit) on Today < 200 ms — 77 ms
✓ Life look via #life — study/street
✓ Life look via #social — study/street
✓ Life look via #learn — study/street
✓ swipe social: page never blank — min opacity 1.00 over 52 frames
✓ swipe social: one #view — 1
✓ swipe social: no transform left on #view
✓ swipe social: moved to next tab
✓ swipe social: header and tab bar hold still — 0 px
✓ swipe social: the tab's content slides — 390 px
✓ swipe week: page never blank — min opacity 1.00 over 35 frames
✓ swipe week: one #view — 1
✓ swipe week: no transform left on #view
✓ swipe week: moved to next tab
✓ swipe week: header and tab bar hold still — 0 px
✓ swipe week: the tab's content slides — 390 px
✓ swipe today: page never blank — min opacity 1.00 over 34 frames
✓ swipe today: one #view — 1
✓ swipe today: no transform left on #view
✓ swipe today: moved to next tab
✓ swipe today: header and tab bar hold still — 0 px
✓ swipe today: the tab's content slides — 390 px
✓ swipe money: page never blank — min opacity 1.00 over 41 frames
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
✔ Adding native Xcode project in ios in 23.10ms
✔ add in 23.45ms
✔ Copying web assets from www to ios/App/App/public in 54.75ms
✔ Creating capacitor.config.json in ios/App/App in 402.75μs
✔ copy ios in 140.13ms
✔ Updating iOS plugins in 825.08μs
✔ Updating iOS native dependencies with pod install in 25.33s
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
✔ update ios in 25.43s
[success] ios platform added!
Follow the Developer Workflow guide to get building:
https://capacitorjs.com/docs/basics/workflow
✔ Copying web assets from www to ios/App/App/public in 288.63ms
✔ Creating capacitor.config.json in ios/App/App in 831.04μs
✔ copy ios in 336.33ms
✔ Updating iOS plugins in 856.00μs
✔ Updating iOS native dependencies with pod install in 14.45s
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
✔ update ios in 14.70s
[info] Sync finished in 15.195s
app capabilities: ['IN_APP_PURCHASE', 'HEALTHKIT', 'IN_APP_PURCHASE', 'IN_APP_PURCHASE']
com.ewheridot.tegaexe.widgets ok
com.ewheridot.tegaexe.share ok
== try: full (health=yes widgets+share=yes)
native code added (healthkit=true, extensions=true)
** ARCHIVE SUCCEEDED **
entitlements: healthkit keychain-access-groups 
TIER=full
Running altool at path '/Applications/Xcode_26.3.app/Contents/SharedFrameworks/ContentDelivery.framework/Resources/altool'...

2026-12-01 09:01:04.308  INFO: [ContentDelivery.Uploader.6000001A44C0] 
==========================================
UPLOAD SUCCEEDED with no errors, 1 warning
Delivery UUID: c8dfa4af-f412-4c38-9def-122c29082cd8
Transferred 8396900 bytes in 0.816 seconds (10.3MB/s, 82.280Mbps)
==========================================
2026-12-01 09:01:04.311  WARN: [altool.6000001A44C0] SDK version issue. This app was built with the iOS 26.2 SDK. Starting April 2027, iOS and iPadOS apps must be built with the iOS 27 SDK or later, included in Xcode 27 or later, in order to be uploaded to App Store Connect or submitted for distribution. (90725)
   server_warning : 
      code : 90725
      description : SDK version issue. This app was built with the iOS 26.2 SDK. Starting April 2027, iOS and iPadOS apps must be built with the iOS 27 SDK or later, included in Xcode 27 or later, in order to be uploaded to App Store Connect or submitted for distribution.
No errors, 1 warnings, uploading archive at '/Users/runner/work/_temp/out/App.ipa'.
```
