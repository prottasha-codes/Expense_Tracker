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
