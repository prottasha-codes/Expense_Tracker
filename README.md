# Hishab 7.2 Public Beta

[Web](https://prottasha-codes.github.io/Expense_Tracker/) · [Android APK](https://prottasha-codes.github.io/Expense_Tracker/Hishab-7.2-Public-Beta.apk) · [SHA-256](https://prottasha-codes.github.io/Expense_Tracker/SHA256SUMS.txt)

বাংলা ও ইংরেজিতে আয়, খরচ, ওয়ালেট, বাজেট এবং সঞ্চয়ের হিসাব। Android অ্যাপ ও ওয়েব সংস্করণ একই ফ্রন্টএন্ড ব্যবহার করে।

## শুরু করুন

- Android 8 বা পরের সংস্করণে সংযুক্ত `release/Hishab-7.2-Public-Beta.apk` খুলুন। APK ডাউনলোডের লিংক নিচে দেওয়া আছে। আগের Standard থাকলে প্রথমে JSON ব্যাকআপ নিন এবং Update বাছুন। ইনস্টল আটকে গেলে পুরোনো অ্যাপ মুছবেন না।
- হোমে সহজ বা মজার মোড বাছুন। ব্যালেন্সের নিচে “মুখে বলুন” চাপুন, বলা শেষে ➜ চাপুন অথবা খরচ বা আয় বাছুন। অঙ্ক, ওয়ালেট ও তারিখ দেখে সেভ করুন। মজার মোডে ব্যালেন্সের নিচে ৭ দিনের গ্রাফ চাপলে সাপ্তাহিক সারাংশ পাবেন।
- ওয়েবের স্থানীয় প্রিভিউ চালাতে Node.js 22 বা পরের সংস্করণে এই ফোল্ডার থেকে নিচের কমান্ড চালান।

```powershell
Set-Location Hishab
npm start
```

Open [local preview](http://127.0.0.1:18334). The preview deliberately disables Firebase and service worker caching. A static deployment should serve the contents of `Hishab/app` over HTTPS. The repository root is not the website.

## Source map

| Path | Purpose |
| --- | --- |
| app/index.html, home.css | Main screen and styling |
| app/js/home.js | Screen rendering and action handlers |
| app/js/ledger.js, finance.js | Amounts, transfers and totals |
| app/js/understand.js, rc72.js | Text parsing, spending pace and projections |
| app/js/safety.js, recovery.js | Wallet copy and backup validation |
| app/js/device-store.js, cloud-store.js | Device and cloud persistence |
| app/ocr | Local OCR runtime, language data and licenses |
| android | Android manifest, Java sources, resources and build script |
| tests | Node test suites |
| firestore.rules | Proposed database rules, tested locally only |
| operator | Separate administrator-only account deletion tools |

Numbered filenames are active feature modules. Keep them with the application. The classic interface is available from the footer.

## Run tests

From Hishab, install dependencies with `npm ci` and `npm ci --prefix operator`. Start a local Firestore emulator using a compatible JDK in another terminal. Supply your own emulator JAR path.

```powershell
java -jar C:\tools\firestore-emulator.jar --host 127.0.0.1 --port 18792 --project_id demo-hishab-security
npm test
```

Use a dedicated test emulator. The suites clear test records. No real account or production database is needed.

## Build Android on Windows

Use JDK 21, Android SDK platform 36, compatible SDK build tools and PowerShell. Run from Hishab. Set HISHAB_SIGN privately in the current environment. Keep the keystore outside the project. The script generates a new key if the given file does not exist. A new key cannot update the original installation.

```powershell
npm ci
npm ci --prefix android/bundle
$Sdk = "$env:LOCALAPPDATA\Android\Sdk"
.\android\build.ps1 -Tools "$Sdk\build-tools\35.0.0" -Platform "$Sdk\platforms\android-36" -Output "$env:TEMP\HishabBuild73" -Key "$env:USERPROFILE\HishabSigning.p12"
```

Use a fresh output folder for each build. For an existing release, verify the original key is present before building.

## Before distributing your own copy

- Configure your own Firebase client in `app/js/config.js` and review project identifiers in `operator`. The included client settings identify the original project. Never bundle administrator credentials or signing keys.
- Review Firestore rules, privacy text, support address and account deletion flow before deploying. No cloud deployment runs automatically. Do not run administrator operations on a project you do not own.
- Standard does not read the SMS inbox. Voice may use the selected speech provider. Saving a suggestion requires review unless an optional automatic paste setting is enabled.
- Device copies are one-time imports. Custom wallets map into selected standard cloud wallets. Separate names stay on the original device. Keep a JSON backup outside the phone.
- This is a public beta. Real-device testing, live account sync and an independent security review are still pending.

## Release checks

The current app lives in Hishab/. The separate legacy Node/SQLite project remains in Git history at 6d8be04. Its database is independent. Keep existing legacy installations and their data intact. To stage the website, download the signed APK to release/Hishab-7.2-Public-Beta.apk and run node Hishab/publish72.mjs ../new-site.

[Privacy](https://prottasha-codes.github.io/Expense_Tracker/help/privacy.html) · [Terms](https://prottasha-codes.github.io/Expense_Tracker/help/terms.html) · [Support](https://prottasha-codes.github.io/Expense_Tracker/help/support.html) · [Account deletion](https://prottasha-codes.github.io/Expense_Tracker/help/account-deletion.html)

Before public release, run a 14-day trial with 10–20 volunteers using synthetic records. Keep Play Protect enabled. Record Android version, build, steps, expected and actual result. Never collect real statements, credentials or backups.

- Day 1. Check fresh install and update with an existing test ledger. Compare balances after relaunch. Try Bengali voice entry with a ten-second pause and cancel before saving.
- Days 2–13. Use two phones with one test account. Add, edit and delete offline, reconnect and check both for missing entries, duplicate IDs or silent overwrites. Restore the same backup twice in a separate test profile.
- Day 14. Reconcile totals by wallet and date. Stop release for any data mismatch or account leak. Obtain independent security review and written confirmation of free distribution from bdapps.
