# iPhone build #252 — success

Tue Dec 29 07:34:37 UTC 2026

```
✓ render evolve < 100 ms — 25 ms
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
✓ finger pass: every page/tab and 28 sheets scroll both ways under a finger, no sheet drags closed
✓ no page errors
all perf checks passed
testing app.html · engine webkit
fixture {"days":60,"txns":1400,"gym":24}
✓ avatar gets baked and saved on the phone
✓ avatar is a real picture on the first render (not a placeholder), cloud still loading
✓ avatar painted within 300 ms of the app's first frame — -98 ms
page-change render ms today:14 week:13 quests:13 model:12 content:13 datum:13 gym:13 money:14 social:15 learn:16 city:28 evolve:13
after-data-change render ms today:21 week:21 quests:20 model:20 content:24 datum:30 gym:19 money:25 social:24 learn:33 city:38 evolve:34
✓ render today < 100 ms — 14 ms
✓ render week < 100 ms — 13 ms
✓ render quests < 100 ms — 13 ms
✓ render model < 100 ms — 12 ms
✓ render content < 100 ms — 13 ms
✓ render datum < 100 ms — 13 ms
✓ render gym < 100 ms — 13 ms
✓ render money < 100 ms — 14 ms
✓ render social < 100 ms — 15 ms
✓ render learn < 100 ms — 16 ms
✓ render city < 100 ms — 28 ms
✓ render evolve < 100 ms — 13 ms
✓ a tap that saves data (commit) on Today < 200 ms — 43 ms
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
✔ Adding native Xcode project in ios in 22.07ms
✔ add in 22.40ms
✔ Copying web assets from www to ios/App/App/public in 83.28ms
✔ Creating capacitor.config.json in ios/App/App in 1.35ms
✔ copy ios in 163.32ms
✔ Updating iOS plugins in 762.17μs
✔ Updating iOS native dependencies with pod install in 19.69s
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
✔ update ios in 19.74s
[success] ios platform added!
Follow the Developer Workflow guide to get building:
https://capacitorjs.com/docs/basics/workflow
✔ Copying web assets from www to ios/App/App/public in 151.79ms
✔ Creating capacitor.config.json in ios/App/App in 1.37ms
✔ copy ios in 189.01ms
✔ Updating iOS plugins in 4.25ms
✔ Updating iOS native dependencies with pod install in 5.20s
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
✔ update ios in 5.26s
[info] Sync finished in 5.506s
app capabilities: ['IN_APP_PURCHASE', 'HEALTHKIT', 'IN_APP_PURCHASE', 'IN_APP_PURCHASE']
com.ewheridot.tegaexe.widgets ok
com.ewheridot.tegaexe.share ok
== try: full (health=yes widgets+share=yes)
native code added (healthkit=true, extensions=true)
** ARCHIVE SUCCEEDED **
entitlements: healthkit keychain-access-groups 
TIER=full
Running altool at path '/Applications/Xcode_26.3.app/Contents/SharedFrameworks/ContentDelivery.framework/Resources/altool'...

2026-12-29 07:34:36.327  INFO: [ContentDelivery.Uploader.6000030B8040] 
==========================================
UPLOAD SUCCEEDED with no errors, 1 warning
Delivery UUID: 3fc9a8f5-ed2f-4a48-b8af-7fca1f9e1fbb
Transferred 15353519 bytes in 0.924 seconds (16.6MB/s, 132.892Mbps)
==========================================
2026-12-29 07:34:36.328  WARN: [altool.6000030B8040] SDK version issue. This app was built with the iOS 26.2 SDK. Starting April 2027, iOS and iPadOS apps must be built with the iOS 27 SDK or later, included in Xcode 27 or later, in order to be uploaded to App Store Connect or submitted for distribution. (90725)
   server_warning : 
      code : 90725
      description : SDK version issue. This app was built with the iOS 26.2 SDK. Starting April 2027, iOS and iPadOS apps must be built with the iOS 27 SDK or later, included in Xcode 27 or later, in order to be uploaded to App Store Connect or submitted for distribution.
No errors, 1 warnings, uploading archive at '/Users/runner/work/_temp/out/App.ipa'.
```
