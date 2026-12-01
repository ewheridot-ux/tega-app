# iPhone build #186 — success

Tue Dec  1 18:10:22 UTC 2026

```
✓ avatar painted within 300 ms of the app's first frame — 205 ms (best of 2: 415, 205)
page-change render ms today:29 week:15 quests:16 model:26 content:11 datum:13 gym:12 money:38 social:16 learn:13 city:18 evolve:41
after-data-change render ms today:40 week:25 quests:22 model:50 content:21 datum:22 gym:19 money:36 social:15 learn:27 city:54 evolve:68
✓ render today < 100 ms — 29 ms
✓ render week < 100 ms — 15 ms
✓ render quests < 100 ms — 16 ms
✓ render model < 100 ms — 26 ms
✓ render content < 100 ms — 11 ms
✓ render datum < 100 ms — 13 ms
✓ render gym < 100 ms — 12 ms
✓ render money < 100 ms — 38 ms
✓ render social < 100 ms — 16 ms
✓ render learn < 100 ms — 13 ms
✓ render city < 100 ms — 18 ms
✓ render evolve < 100 ms — 41 ms
✓ a tap that saves data (commit) on Today < 200 ms — 85 ms
✓ Life look via #life — study/street
✓ Life look via #social — study/street
✓ Life look via #learn — study/street
✓ swipe social: page never blank — min opacity 1.00 over 52 frames
✓ swipe social: one #view — 1
✓ swipe social: no transform left on #view
✓ swipe social: moved to next tab
✓ swipe social: header and tab bar hold still — 0 px
✓ swipe social: the tab's content slides — 390 px
✓ swipe week: page never blank — min opacity 1.00 over 41 frames
✓ swipe week: one #view — 1
✓ swipe week: no transform left on #view
✓ swipe week: moved to next tab
✓ swipe week: header and tab bar hold still — 0 px
✓ swipe week: the tab's content slides — 390 px
✓ swipe today: page never blank — min opacity 1.00 over 45 frames
✓ swipe today: one #view — 1
✓ swipe today: no transform left on #view
✓ swipe today: moved to next tab
✓ swipe today: header and tab bar hold still — 0 px
✓ swipe today: the tab's content slides — 390 px
✓ swipe money: page never blank — min opacity 1.00 over 38 frames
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
✔ Adding native Xcode project in ios in 23.44ms
✔ add in 23.87ms
✔ Copying web assets from www to ios/App/App/public in 52.66ms
✔ Creating capacitor.config.json in ios/App/App in 345.75μs
✔ copy ios in 117.94ms
✔ Updating iOS plugins in 1.52ms
✔ Updating iOS native dependencies with pod install in 18.43s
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
✔ update ios in 18.48s
[success] ios platform added!
Follow the Developer Workflow guide to get building:
https://capacitorjs.com/docs/basics/workflow
✔ Copying web assets from www to ios/App/App/public in 208.31ms
✔ Creating capacitor.config.json in ios/App/App in 3.17ms
✔ copy ios in 235.37ms
✔ Updating iOS plugins in 3.86ms
✔ Updating iOS native dependencies with pod install in 11.61s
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
✔ update ios in 11.67s
[info] Sync finished in 11.966s
app capabilities: ['IN_APP_PURCHASE', 'HEALTHKIT', 'IN_APP_PURCHASE', 'IN_APP_PURCHASE']
com.ewheridot.tegaexe.widgets ok
com.ewheridot.tegaexe.share ok
== try: full (health=yes widgets+share=yes)
native code added (healthkit=true, extensions=true)
** ARCHIVE SUCCEEDED **
entitlements: healthkit keychain-access-groups 
TIER=full
Running altool at path '/Applications/Xcode_26.3.app/Contents/SharedFrameworks/ContentDelivery.framework/Resources/altool'...

2026-12-01 18:10:22.284  INFO: [ContentDelivery.Uploader.60000172C4C0] 
==========================================
UPLOAD SUCCEEDED with no errors, 1 warning
Delivery UUID: 9f8f5402-37bc-4c51-8427-9b7038196883
Transferred 8397332 bytes in 0.725 seconds (11.6MB/s, 92.596Mbps)
==========================================
2026-12-01 18:10:22.285  WARN: [altool.60000172C4C0] SDK version issue. This app was built with the iOS 26.2 SDK. Starting April 2027, iOS and iPadOS apps must be built with the iOS 27 SDK or later, included in Xcode 27 or later, in order to be uploaded to App Store Connect or submitted for distribution. (90725)
   server_warning : 
      code : 90725
      description : SDK version issue. This app was built with the iOS 26.2 SDK. Starting April 2027, iOS and iPadOS apps must be built with the iOS 27 SDK or later, included in Xcode 27 or later, in order to be uploaded to App Store Connect or submitted for distribution.
No errors, 1 warnings, uploading archive at '/Users/runner/work/_temp/out/App.ipa'.
```
