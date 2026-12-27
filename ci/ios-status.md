# iPhone build #247 — success

Sun Dec 27 06:10:09 UTC 2026

```
✓ render evolve < 100 ms — 7 ms
✓ a tap that saves data (commit) on Today < 200 ms — 58 ms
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
✓ avatar painted within 300 ms of the app's first frame — -155 ms
page-change render ms today:12 week:6 quests:9 model:11 content:9 datum:9 gym:11 money:10 social:7 learn:9 city:23 evolve:7
after-data-change render ms today:25 week:16 quests:14 model:23 content:20 datum:21 gym:18 money:23 social:20 learn:22 city:39 evolve:25
✓ render today < 100 ms — 12 ms
✓ render week < 100 ms — 6 ms
✓ render quests < 100 ms — 9 ms
✓ render model < 100 ms — 11 ms
✓ render content < 100 ms — 9 ms
✓ render datum < 100 ms — 9 ms
✓ render gym < 100 ms — 11 ms
✓ render money < 100 ms — 10 ms
✓ render social < 100 ms — 7 ms
✓ render learn < 100 ms — 9 ms
✓ render city < 100 ms — 23 ms
✓ render evolve < 100 ms — 7 ms
✓ a tap that saves data (commit) on Today < 200 ms — 30 ms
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
✔ Adding native Xcode project in ios in 15.44ms
✔ add in 15.69ms
✔ Copying web assets from www to ios/App/App/public in 41.85ms
✔ Creating capacitor.config.json in ios/App/App in 307.88μs
✔ copy ios in 81.57ms
✔ Updating iOS plugins in 814.75μs
✔ Updating iOS native dependencies with pod install in 16.44s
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
✔ update ios in 16.46s
[success] ios platform added!
Follow the Developer Workflow guide to get building:
https://capacitorjs.com/docs/basics/workflow
✔ Copying web assets from www to ios/App/App/public in 110.65ms
✔ Creating capacitor.config.json in ios/App/App in 732.75μs
✔ copy ios in 141.17ms
✔ Updating iOS plugins in 1.20ms
✔ Updating iOS native dependencies with pod install in 3.65s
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
✔ update ios in 3.67s
[info] Sync finished in 3.859s
app capabilities: ['IN_APP_PURCHASE', 'HEALTHKIT', 'IN_APP_PURCHASE', 'IN_APP_PURCHASE']
com.ewheridot.tegaexe.widgets ok
com.ewheridot.tegaexe.share ok
== try: full (health=yes widgets+share=yes)
native code added (healthkit=true, extensions=true)
** ARCHIVE SUCCEEDED **
entitlements: healthkit keychain-access-groups 
TIER=full
Running altool at path '/Applications/Xcode_26.3.app/Contents/SharedFrameworks/ContentDelivery.framework/Resources/altool'...

2026-12-27 06:10:08.518  INFO: [ContentDelivery.Uploader.6000011C04C0] 
==========================================
UPLOAD SUCCEEDED with no errors, 1 warning
Delivery UUID: 07a3030c-a2e0-440d-a496-e761745fe67d
Transferred 14529697 bytes in 0.792 seconds (18.4MB/s, 146.808Mbps)
==========================================
2026-12-27 06:10:08.519  WARN: [altool.6000011C04C0] SDK version issue. This app was built with the iOS 26.2 SDK. Starting April 2027, iOS and iPadOS apps must be built with the iOS 27 SDK or later, included in Xcode 27 or later, in order to be uploaded to App Store Connect or submitted for distribution. (90725)
   server_warning : 
      code : 90725
      description : SDK version issue. This app was built with the iOS 26.2 SDK. Starting April 2027, iOS and iPadOS apps must be built with the iOS 27 SDK or later, included in Xcode 27 or later, in order to be uploaded to App Store Connect or submitted for distribution.
No errors, 1 warnings, uploading archive at '/Users/runner/work/_temp/out/App.ipa'.
```
