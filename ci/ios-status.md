# iPhone build #193 — success

Wed Dec  2 22:04:06 UTC 2026

```
✓ avatar painted within 300 ms of the app's first frame — 189 ms (best of 3: 437, 337, 189)
page-change render ms today:44 week:16 quests:16 model:35 content:24 datum:14 gym:14 money:39 social:8 learn:17 city:27 evolve:48
after-data-change render ms today:44 week:34 quests:32 model:55 content:30 datum:33 gym:22 money:52 social:28 learn:24 city:44 evolve:67
✓ render today < 100 ms — 44 ms
✓ render week < 100 ms — 16 ms
✓ render quests < 100 ms — 16 ms
✓ render model < 100 ms — 35 ms
✓ render content < 100 ms — 24 ms
✓ render datum < 100 ms — 14 ms
✓ render gym < 100 ms — 14 ms
✓ render money < 100 ms — 39 ms
✓ render social < 100 ms — 8 ms
✓ render learn < 100 ms — 17 ms
✓ render city < 100 ms — 27 ms
✓ render evolve < 100 ms — 48 ms
✓ a tap that saves data (commit) on Today < 200 ms — 75 ms
✓ Life look via #life — study/street
✓ Life look via #social — study/street
✓ Life look via #learn — study/street
✓ swipe social: page never blank — min opacity 1.00 over 51 frames
✓ swipe social: one #view — 1
✓ swipe social: no transform left on #view
✓ swipe social: moved to next tab
✓ swipe social: header and tab bar hold still — 0 px
✓ swipe social: the tab's content slides — 390 px
✓ swipe week: page never blank — min opacity 1.00 over 47 frames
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
✓ swipe money: page never blank — min opacity 1.00 over 42 frames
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
✔ Adding native Xcode project in ios in 19.73ms
✔ add in 20.03ms
✔ Copying web assets from www to ios/App/App/public in 84.45ms
✔ Creating capacitor.config.json in ios/App/App in 684.79μs
✔ copy ios in 141.54ms
✔ Updating iOS plugins in 3.35ms
✔ Updating iOS native dependencies with pod install in 19.29s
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
✔ update ios in 19.35s
[success] ios platform added!
Follow the Developer Workflow guide to get building:
https://capacitorjs.com/docs/basics/workflow
✔ Copying web assets from www to ios/App/App/public in 267.05ms
✔ Creating capacitor.config.json in ios/App/App in 2.02ms
✔ copy ios in 336.57ms
✔ Updating iOS plugins in 2.27ms
✔ Updating iOS native dependencies with pod install in 11.52s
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
✔ update ios in 11.63s
[info] Sync finished in 12.039s
app capabilities: ['IN_APP_PURCHASE', 'HEALTHKIT', 'IN_APP_PURCHASE', 'IN_APP_PURCHASE']
com.ewheridot.tegaexe.widgets ok
com.ewheridot.tegaexe.share ok
== try: full (health=yes widgets+share=yes)
native code added (healthkit=true, extensions=true)
** ARCHIVE SUCCEEDED **
entitlements: healthkit keychain-access-groups 
TIER=full
Running altool at path '/Applications/Xcode_26.3.app/Contents/SharedFrameworks/ContentDelivery.framework/Resources/altool'...

2026-12-02 22:04:06.478  INFO: [ContentDelivery.Uploader.6000024904C0] 
==========================================
UPLOAD SUCCEEDED with no errors, 1 warning
Delivery UUID: 720b49c7-244f-4ff7-9b5f-0a79806e3321
Transferred 8402228 bytes in 0.398 seconds (21.1MB/s, 168.911Mbps)
==========================================
2026-12-02 22:04:06.480  WARN: [altool.6000024904C0] SDK version issue. This app was built with the iOS 26.2 SDK. Starting April 2027, iOS and iPadOS apps must be built with the iOS 27 SDK or later, included in Xcode 27 or later, in order to be uploaded to App Store Connect or submitted for distribution. (90725)
   server_warning : 
      code : 90725
      description : SDK version issue. This app was built with the iOS 26.2 SDK. Starting April 2027, iOS and iPadOS apps must be built with the iOS 27 SDK or later, included in Xcode 27 or later, in order to be uploaded to App Store Connect or submitted for distribution.
No errors, 1 warnings, uploading archive at '/Users/runner/work/_temp/out/App.ipa'.
```
