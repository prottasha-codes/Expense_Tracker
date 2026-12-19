# Hishab 2.1

[Open Hishab](https://prottasha-codes.github.io/Expense_Tracker/) · [Web source](Hishab/app) · [Tests](Hishab/tests)

## শুরু করুন

1. নিজের ডিভাইসে হিসাব রাখুন অথবা একাধিক ডিভাইসে ব্যবহার করতে সাইন ইন করুন।
2. লিখুন “চা ২০” বা রসিদের ছবি দিন। টাকার অঙ্ক আর ওয়ালেট দেখে সেভ করুন।
3. অন্য ডিভাইসে যাওয়ার আগে JSON ব্যাকআপ রাখুন। লোকাল হিসাব ক্লাউডে নেওয়ার আগে সঠিক অ্যাকাউন্ট বেছে নিন।

The website accepts pasted payment messages. It cannot read your SMS inbox. The optional Android prototype in Hishab/android runs locally. Family Wallet shares group entries with members. Keep personal entries in your own wallet.

## Run a practice copy

With Node.js 24 installed, run

    cd Hishab
    npm ci
    npm start

Open http://127.0.0.1:8797/ in a separate browser profile. This preview disables live Firebase access.

Start a local Firestore emulator on 127.0.0.1 port 18792 before running npm test in Hishab. The tests load Hishab/firestore.rules locally. The gh-pages branch serves the contents of Hishab/app directly.

---

## Original Node.js and SQLite project

The instructions below apply to the older server in the repository root.

# Expense Tracker

Track spending, set budgets and review monthly trends in English or বাংলা. Use the app offline on one device or sign in to sync across devices.

## Run locally

Use Node.js 22.13 or later. The app uses built-in Node.js modules, including SQLite, and needs no package installation.

From the project directory, run `npm start` and open [localhost:3000](http://localhost:3000). Run `npm test` to check the API and app assets against an in-memory database.

The server listens on all network interfaces by default. Use a trusted network for local testing.

## Storage

- **Device mode** stores records in the current browser using IndexedDB. Export your transactions before clearing browser data.
- **Account mode** syncs records to SQLite on the server. The local database and signing secret in `data/` are excluded from Git.

<details>
<summary>Project structure</summary>

- `package.json` — Scripts (`start`, `test`)
- `server.js` — Zero-dependency Node.js HTTP server & static PWA host
- `src/db.js` — Built-in `node:sqlite` schema (`users`, `categories`, `transactions`)
- `src/auth.js` — `scrypt` password hashing & HMAC-SHA256 session tokens
- `src/routes.js` — REST API (`/api/auth/*`, `/api/categories`, `/api/transactions`, `/api/sync`, `/api/reports/summary`)
- `public/index.html` — Responsive PWA shell (Dashboard, Budgets & Alerts, Transactions, Reports, Settings)
- `public/styles.css` — Dark/Light theme, mobile bottom navigation, print styles
- `public/manifest.webmanifest` & `public/sw.js` — PWA installability & offline caching
- `public/js/idb.js` — Offline IndexedDB storage & sync queue
- `public/js/api.js` — Hybrid local/cloud API, budget alerts & inspiration engine
- `public/js/charts.js` — Interactive pure SVG Donut & Monthly Bar charts
- `public/js/app.js` — Main UI controller, quick-add chips, CSV export & EN/বাংলা switcher
- `tests/api.test.js` — Automated end-to-end API & PWA asset test suite

</details>
