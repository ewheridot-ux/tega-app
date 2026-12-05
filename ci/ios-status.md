# iPhone build #195 — success

Sat Dec  5 21:02:32 UTC 2026

```
✓ avatar painted within 300 ms of the app's first frame — 253 ms (best of 3: 399, 314, 253)
page-change render ms today:42 week:19 quests:19 model:34 content:20 datum:19 gym:15 money:45 social:16 learn:17 city:12 evolve:44
after-data-change render ms today:61 week:28 quests:21 model:41 content:25 datum:34 gym:26 money:48 social:26 learn:24 city:44 evolve:64
✓ render today < 100 ms — 42 ms
✓ render week < 100 ms — 19 ms
✓ render quests < 100 ms — 19 ms
✓ render model < 100 ms — 34 ms
✓ render content < 100 ms — 20 ms
✓ render datum < 100 ms — 19 ms
✓ render gym < 100 ms — 15 ms
✓ render money < 100 ms — 45 ms
✓ render social < 100 ms — 16 ms
✓ render learn < 100 ms — 17 ms
✓ render city < 100 ms — 12 ms
✓ render evolve < 100 ms — 44 ms
✓ a tap that saves data (commit) on Today < 200 ms — 49 ms
✓ Life look via #life — study/street
✓ Life look via #social — study/street
✓ Life look via #learn — study/street
✓ swipe social: page never blank — min opacity 1.00 over 48 frames
✓ swipe social: one #view — 1
✓ swipe social: no transform left on #view
✓ swipe social: moved to next tab
✓ swipe social: header and tab bar hold still — 0 px
✓ swipe social: the tab's content slides — 390 px
✓ swipe week: page never blank — min opacity 1.00 over 40 frames
✓ swipe week: one #view — 1
✓ swipe week: no transform left on #view
✓ swipe week: moved to next tab
✓ swipe week: header and tab bar hold still — 0 px
✓ swipe week: the tab's content slides — 390 px
✓ swipe today: page never blank — min opacity 1.00 over 42 frames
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
✔ Adding native Xcode project in ios in 15.22ms
✔ add in 15.48ms
✔ Copying web assets from www to ios/App/App/public in 31.09ms
✔ Creating capacitor.config.json in ios/App/App in 317.29μs
✔ copy ios in 63.84ms
✔ Updating iOS plugins in 774.83μs
✔ Updating iOS native dependencies with pod install in 11.60s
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
✔ update ios in 11.62s
[success] ios platform added!
Follow the Developer Workflow guide to get building:
https://capacitorjs.com/docs/basics/workflow
✔ Copying web assets from www to ios/App/App/public in 127.29ms
✔ Creating capacitor.config.json in ios/App/App in 1.35ms
✔ copy ios in 167.05ms
✔ Updating iOS plugins in 1.70ms
✔ Updating iOS native dependencies with pod install in 5.46s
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
✔ update ios in 5.49s
[info] Sync finished in 5.715s
app capabilities: ['IN_APP_PURCHASE', 'HEALTHKIT', 'IN_APP_PURCHASE', 'IN_APP_PURCHASE']
com.ewheridot.tegaexe.widgets ok
com.ewheridot.tegaexe.share ok
== try: full (health=yes widgets+share=yes)
native code added (healthkit=true, extensions=true)
** ARCHIVE SUCCEEDED **
entitlements: healthkit keychain-access-groups 
TIER=full
Running altool at path '/Applications/Xcode_26.3.app/Contents/SharedFrameworks/ContentDelivery.framework/Resources/altool'...

2026-12-05 21:02:32.028  INFO: [ContentDelivery.Uploader.6000000484C0] 
==========================================
UPLOAD SUCCEEDED with no errors, 1 warning
Delivery UUID: 19d5bdc4-8801-4472-8afd-43a556deebf7
Transferred 8407249 bytes in 0.861 seconds (9.8MB/s, 78.128Mbps)
==========================================
2026-12-05 21:02:32.029  WARN: [altool.6000000484C0] SDK version issue. This app was built with the iOS 26.2 SDK. Starting April 2027, iOS and iPadOS apps must be built with the iOS 27 SDK or later, included in Xcode 27 or later, in order to be uploaded to App Store Connect or submitted for distribution. (90725)
   server_warning : 
      code : 90725
      description : SDK version issue. This app was built with the iOS 26.2 SDK. Starting April 2027, iOS and iPadOS apps must be built with the iOS 27 SDK or later, included in Xcode 27 or later, in order to be uploaded to App Store Connect or submitted for distribution.
No errors, 1 warnings, uploading archive at '/Users/runner/work/_temp/out/App.ipa'.
```
