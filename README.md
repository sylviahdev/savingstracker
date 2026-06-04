# 💰 Savings Tracker

A production-style, mobile-first personal finance PWA built with **React + Vite**.
Save daily, split across two accounts, keep a streak alive, and watch your money
grow — all stored locally on your device, installable like a native app.

![icon](public/icons/icon-192.png)

## Features

- **Modern fintech UI** — mobile-first, light/dark, gradient hero balance card, bottom tab nav.
- **Dashboard** — total balance, Account A / B breakdown, monthly target with a live progress bar.
- **Streak system** — 🔥 consecutive-day counter with a one-day grace window + personal best.
- **Calendar history** — month grid highlighting saved vs missed days, tap any day to add/edit.
- **Charts** — cumulative growth area chart + Account A vs B monthly comparison bars (Recharts).
- **PWA** — installable on Android/iOS, offline support, service worker, app icons, manifest.
- **Local-first data** — everything in `localStorage`, defensively parsed so it never resets or crashes.
- **Editable plan** — change the split, monthly target, account names and currency in Settings.

## Getting started

```bash
npm install
npm run dev        # http://localhost:5173
npm run build      # production build (also generates sw.js + manifest)
npm run preview    # serve the production build
npm run icons      # regenerate PWA PNG icons (zero-dependency generator)
```

> Installing on Android: open the built/served app in Chrome → an **Install** banner
> appears (or use the browser's "Add to Home screen"). The app then launches
> standalone and works offline.

## Project structure

```
src/
  App.jsx                 # shell: header, tab routing, modals
  main.jsx                # React entry
  index.css               # design tokens, reset, theme (light/dark)
  App.css                 # component styles
  hooks/
    useSavings.js         # central state, persistence, derived stats + actions
    usePWAInstall.js      # captures beforeinstallprompt for the custom Install button
  utils/
    date.js               # timezone-safe date keys, calendar matrix, formatting
    storage.js            # localStorage load/save with safe parsing + defaults
    finance.js            # totals, streaks, cumulative + monthly series (pure)
  components/
    Dashboard.jsx         # home tab composition
    StatsCards.jsx        # total + Account A/B cards
    ProgressBar.jsx       # monthly target progress
    StreakCounter.jsx     # streak banner
    AddSavingsButton.jsx  # one-tap "Save today"
    HistoryView.jsx       # calendar + recent activity
    Charts.jsx            # growth + comparison charts (Recharts)
    EntryModal.jsx        # add/edit a single day's split
    SettingsModal.jsx     # edit the savings plan
    Modal.jsx             # accessible base modal
    BottomNav.jsx         # mobile tab bar
    InstallPrompt.jsx     # install banner
scripts/
  generate-icons.mjs      # renders PWA PNG icons with no native deps
```

## Data model (`localStorage` key `savings-tracker:v1`)

```js
{
  version: 1,
  settings: { dailyAmount, splitA, splitB, monthlyTarget,
              accountAName, accountBName, currency },
  entries: { '2026-06-04': { a: 500, b: 500 }, ... }  // keyed by local date
}
```

Entries are keyed by day, so a date can never be double-counted, and lookups for
the calendar/streak are O(1).

## Libraries

- [`react`](https://react.dev) + [`vite`](https://vite.dev) — app + build.
- [`recharts`](https://recharts.org) — line/area + bar charts.
- [`vite-plugin-pwa`](https://vite-pwa-org.netlify.app) — manifest, service worker, offline caching.
