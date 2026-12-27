# iPhone build #248 — success

Sun Dec 27 21:01:28 UTC 2026

```
✓ render evolve < 100 ms — 9 ms
✓ a tap that saves data (commit) on Today < 200 ms — 79 ms
✓ one look via #life — crt/undefined
✓ one look via #social — crt/undefined
✓ one look via #learn — crt/undefined
· social: no tab bar
· week: no tab bar
· today: no tab bar
· money: no tab bar
· gym: no tab bar
✓ swipe: past the last tab (or on a page with no tabs) it goes to the next page; short drags spring back; the ends stay put — {"lastTab":true,"spring":true,"next":true,"end":true,"prev":true}
✓ tab highlight slides to the new tab
✓ tab highlight cleans up after the slide
✓ changing section: the old page dissolves over the new one
✓ changing section: nothing left behind
✓ start: the avatar-style library is not loaded (your pixel avatar doesn't need it)
✓ finger pass: every page/tab and 27 sheets scroll both ways under a finger, no sheet drags closed
✓ no page errors
all perf checks passed
testing app.html · engine webkit
fixture {"days":60,"txns":1400,"gym":24}
✓ avatar gets baked and saved on the phone
✓ avatar is a real picture on the first render (not a placeholder), cloud still loading
✓ avatar painted within 300 ms of the app's first frame — -55 ms
page-change render ms today:12 week:6 quests:7 model:10 content:12 datum:8 gym:12 money:8 social:7 learn:9 city:24 evolve:7
after-data-change render ms today:31 week:17 quests:15 model:26 content:20 datum:21 gym:20 money:21 social:16 learn:23 city:42 evolve:24
✓ render today < 100 ms — 12 ms
✓ render week < 100 ms — 6 ms
✓ render quests < 100 ms — 7 ms
✓ render model < 100 ms — 10 ms
✓ render content < 100 ms — 12 ms
✓ render datum < 100 ms — 8 ms
✓ render gym < 100 ms — 12 ms
✓ render money < 100 ms — 8 ms
✓ render social < 100 ms — 7 ms
✓ render learn < 100 ms — 9 ms
✓ render city < 100 ms — 24 ms
✓ render evolve < 100 ms — 7 ms
✓ a tap that saves data (commit) on Today < 200 ms — 34 ms
✓ one look via #life — crt/undefined
✓ one look via #social — crt/undefined
✓ one look via #learn — crt/undefined
· social: no tab bar
· week: no tab bar
· today: no tab bar
· money: no tab bar
· gym: no tab bar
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
✔ Adding native Xcode project in ios in 22.42ms
✔ add in 22.71ms
✔ Copying web assets from www to ios/App/App/public in 60.16ms
✔ Creating capacitor.config.json in ios/App/App in 432.46μs
✔ copy ios in 224.00ms
✔ Updating iOS plugins in 838.00μs
✔ Updating iOS native dependencies with pod install in 17.55s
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
✔ update ios in 17.64s
[success] ios platform added!
Follow the Developer Workflow guide to get building:
https://capacitorjs.com/docs/basics/workflow
✔ Copying web assets from www to ios/App/App/public in 177.13ms
✔ Creating capacitor.config.json in ios/App/App in 752.50μs
✔ copy ios in 205.61ms
✔ Updating iOS plugins in 1.01ms
✔ Updating iOS native dependencies with pod install in 8.01s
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
✔ update ios in 8.09s
[info] Sync finished in 8.335s
app capabilities: ['IN_APP_PURCHASE', 'HEALTHKIT', 'IN_APP_PURCHASE', 'IN_APP_PURCHASE']
com.ewheridot.tegaexe.widgets ok
com.ewheridot.tegaexe.share ok
== try: full (health=yes widgets+share=yes)
native code added (healthkit=true, extensions=true)
** ARCHIVE SUCCEEDED **
entitlements: healthkit keychain-access-groups 
TIER=full
Running altool at path '/Applications/Xcode_26.3.app/Contents/SharedFrameworks/ContentDelivery.framework/Resources/altool'...

2026-12-27 21:01:26.517  INFO: [ContentDelivery.Uploader.6000032704C0] 
==========================================
UPLOAD SUCCEEDED with no errors, 1 warning
Delivery UUID: f77a22c2-aa3e-4945-baa8-739b411d021d
Transferred 14530081 bytes in 0.313 seconds (46.3MB/s, 370.800Mbps)
==========================================
2026-12-27 21:01:26.518  WARN: [altool.6000032704C0] SDK version issue. This app was built with the iOS 26.2 SDK. Starting April 2027, iOS and iPadOS apps must be built with the iOS 27 SDK or later, included in Xcode 27 or later, in order to be uploaded to App Store Connect or submitted for distribution. (90725)
   server_warning : 
      code : 90725
      description : SDK version issue. This app was built with the iOS 26.2 SDK. Starting April 2027, iOS and iPadOS apps must be built with the iOS 27 SDK or later, included in Xcode 27 or later, in order to be uploaded to App Store Connect or submitted for distribution.
No errors, 1 warnings, uploading archive at '/Users/runner/work/_temp/out/App.ipa'.
```
