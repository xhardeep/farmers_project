# Farmers Project App — ਕਿਸਾਨ ਐਪ

A **small, light, installable PWA** (Progressive Web App) for Punjab wheat & rice farmers.
One codebase → works on **Android and iPhone**, installs like an app, works offline.
No app store, no build step, no dependencies. Total size ≈ a few dozen KB.

## What the farmer gets

- 🏠 **ਹੋਮ** — this month's job for their crop (rice/wheat toggle), today's weather + spray advice at their field
- 📍 **ਮੇਰਾ ਖੇਤ (My Field)** — tap-to-pin map (drag to pan, ＋/－ zoom, 🎯 GPS): weather, soil moisture & temperature, elevation and village/district for that exact spot; 🛰️ satellite layer to see vegetation/greenness of the field
- 🌦️ **ਮੌਸਮ** — 3-day forecast (Open-Meteo, free, no key) for the pinned field + field tips ("don't spray today, rain coming")
- 📸 **ਜਾਂਚ** — take a crop photo + tap what you see → safe, plain-language first-aid advice
- 📈 **ਮੰਡੀ** — wheat/rice MSP + selling tips (live daily mandi feed: roadmap)
- ℹ️ **ਜਾਣਕਾਰੀ** — seasonal calendar, PM-KISAN & helplines, about the project

Punjabi-first UI (Gurmukhi script), big touch targets, voice-friendly short text.
Works offline after first load (service worker caches the shell; last weather kept as fallback).

## Install on a phone (farmer instructions)

- **Android (Chrome):** open the link → tap **Install / Add to Home screen**
- **iPhone (Safari):** open the link → **Share → Add to Home Screen**

That's it — the icon sits on the home screen like any app and opens full-screen.

## Run / deploy

Static files only — host `app/` anywhere:

```bash
# local preview
cd app && python3 -m http.server 8000   # → http://localhost:8000

# GitHub Pages (this repo): the app/ folder is published to the gh-pages
# branch by `git subtree push --prefix=app origin gh-pages`
# → https://xhardeep.github.io/farmers_project/
```

## Configure for your village

Edit `config.js`: set the default field location shown before a farmer pins
their own field (their choice is saved on their phone). No other setup needed.

## Why PWA (not Play Store / App Store apps)?

| | Native app | This PWA |
|---|---|---|
| Size | 20–100 MB download | ~50 KB, loads in seconds |
| Update | Store review, user must update | Instant, everyone current |
| Reach | Store account, fees, review delays | One link anyone can share |
| Both platforms | Two codebases (or heavy cross-platform runtime) | One codebase, Android + iOS |
| Offline | Yes | Yes (service worker) |

Trade-off: if we later need background GPS/Bluetooth/hardware, we wrap this
same web app with Capacitor into store apps without rewriting it.

## Structure

```
app/
├── index.html          # UI (Punjabi-first, sections = tabs)
├── styles.css          # mobile-first, big targets, bottom nav
├── app.js              # crop calendar, weather, symptom guide, nav — vanilla JS
├── config.js           # default field location
├── manifest.webmanifest# installable-app metadata
├── sw.js               # offline cache
└── icon.svg            # sprout icon
```
