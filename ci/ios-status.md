# iPhone build #238 — success

Tue Dec 22 04:42:46 UTC 2026

```
✓ render quests < 100 ms — 23 ms
✓ render model < 100 ms — 9 ms
✓ render content < 100 ms — 10 ms
✓ render datum < 100 ms — 12 ms
✓ render gym < 100 ms — 9 ms
✓ render money < 100 ms — 8 ms
✓ render social < 100 ms — 6 ms
✓ render learn < 100 ms — 13 ms
✓ render city < 100 ms — 12 ms
✓ render evolve < 100 ms — 23 ms
✓ a tap that saves data (commit) on Today < 200 ms — 38 ms
✓ Life look via #life — study/street
✓ Life look via #social — study/street
✓ Life look via #learn — study/street
✓ swipe social: page never blank — min opacity 1.00 over 52 frames
✓ swipe social: one #view — 1
✓ swipe social: no transform left on #view
✓ swipe social: moved to next tab
✓ swipe social: header and tab bar hold still — 0 px
✓ swipe social: the tab's content slides — 390 px
✓ swipe week: page never blank — min opacity 1.00 over 50 frames
✓ swipe week: one #view — 1
✓ swipe week: no transform left on #view
✓ swipe week: moved to next tab
✓ swipe week: header and tab bar hold still — 0 px
✓ swipe week: the tab's content slides — 390 px
✓ swipe today: page never blank — min opacity 1.00 over 51 frames
✓ swipe today: one #view — 1
✓ swipe today: no transform left on #view
✓ swipe today: moved to next tab
✓ swipe today: header and tab bar hold still — 0 px
✓ swipe today: the tab's content slides — 390 px
✓ swipe money: page never blank — min opacity 1.00 over 51 frames
✓ swipe money: one #view — 1
✓ swipe money: no transform left on #view
✓ swipe money: moved to next tab
✓ swipe money: header and tab bar hold still — 0 px
✓ swipe money: the tab's content slides — 378 px
✓ swipe gym: page never blank — min opacity 1.00 over 51 frames
✓ swipe gym: one #view — 1
✓ swipe gym: no transform left on #view
✓ swipe gym: moved to next tab
✓ swipe gym: header and tab bar hold still — 0 px
✓ swipe gym: the tab's content slides — 378 px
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
✔ Adding native Xcode project in ios in 41.65ms
✔ add in 41.92ms
✔ Copying web assets from www to ios/App/App/public in 134.94ms
✔ Creating capacitor.config.json in ios/App/App in 411.42μs
✔ copy ios in 195.22ms
✔ Updating iOS plugins in 1.05ms
✔ Updating iOS native dependencies with pod install in 14.51s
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
✔ update ios in 14.55s
[success] ios platform added!
Follow the Developer Workflow guide to get building:
https://capacitorjs.com/docs/basics/workflow
✔ Copying web assets from www to ios/App/App/public in 151.47ms
✔ Creating capacitor.config.json in ios/App/App in 990.58μs
✔ copy ios in 180.05ms
✔ Updating iOS plugins in 2.67ms
✔ Updating iOS native dependencies with pod install in 7.53s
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
✔ update ios in 7.57s
[info] Sync finished in 7.834s
app capabilities: ['IN_APP_PURCHASE', 'HEALTHKIT', 'IN_APP_PURCHASE', 'IN_APP_PURCHASE']
com.ewheridot.tegaexe.widgets ok
com.ewheridot.tegaexe.share ok
== try: full (health=yes widgets+share=yes)
native code added (healthkit=true, extensions=true)
** ARCHIVE SUCCEEDED **
entitlements: healthkit keychain-access-groups 
TIER=full
Running altool at path '/Applications/Xcode_26.3.app/Contents/SharedFrameworks/ContentDelivery.framework/Resources/altool'...

2026-12-22 04:42:45.373  INFO: [ContentDelivery.Uploader.600001DF84C0] 
==========================================
UPLOAD SUCCEEDED with no errors, 1 warning
Delivery UUID: 5a5d5dc3-c87b-4156-ade2-4015f2328a0e
Transferred 13232356 bytes in 1.016 seconds (13.0MB/s, 104.232Mbps)
==========================================
2026-12-22 04:42:45.375  WARN: [altool.600001DF84C0] SDK version issue. This app was built with the iOS 26.2 SDK. Starting April 2027, iOS and iPadOS apps must be built with the iOS 27 SDK or later, included in Xcode 27 or later, in order to be uploaded to App Store Connect or submitted for distribution. (90725)
   server_warning : 
      code : 90725
      description : SDK version issue. This app was built with the iOS 26.2 SDK. Starting April 2027, iOS and iPadOS apps must be built with the iOS 27 SDK or later, included in Xcode 27 or later, in order to be uploaded to App Store Connect or submitted for distribution.
No errors, 1 warnings, uploading archive at '/Users/runner/work/_temp/out/App.ipa'.
```
