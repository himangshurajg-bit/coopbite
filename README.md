# Delivo 91 — Food Delivery App (Delivo 91 v3.0)

> **Good food. Delivered to you.** — Your local food delivery, Guwahati-first. Delivo 91 branding from [delivo91.in](https://delivo91.in/), powered by the CoopBite (CoopCycle-inspired) food-delivery platform.

Multi-restaurant marketplace (Zomato-style discovery, original Delivo 91 code/UI): home feed with auto-rotating offer banners + offers row, cuisine tiles, restaurant discovery with search/filters (cuisine, veg/non-veg, favourites, under-30-min) and sorting (rating, delivery time, fee, distance, min order), favourite restaurants (heart, persisted), menus with add-ons + reviews, persistent cart, offers & pricing, checkout (delivery/pickup, Cash on Delivery / UPI on Delivery / Pay now), phone-OTP sign-in (mock adapter), live order tracking, order history + reorder, profiles/addresses, ratings & reviews, notifications, support desk, partner onboarding, and wa.me WhatsApp order handoff after checkout.

Runs today fully offline with realistic seed data. Payments/OTP/maps are mocked with adapter swap points; the production blueprint (DB schema + OpenAPI) is in `docs/` for wiring a real backend (NestJS/Symfony + PostgreSQL + Razorpay + FCM + OSRM/Mapbox).

## Screenshots
The app runs as a full-screen Android app (Capacitor). Screenshots are best captured from the running app / web build (`pnpm run dev`) — replace this note with store screenshots before Play submission.

## Features (all working)
- **Discovery & search** — auto-rotating offer banners, cuisine tiles, restaurants with rating, ETA, fees; cuisine chips, veg filter, favourites + under-30-min filters, 6-way sort, search; Assamese thali, North Indian, burgers, bowls, pizza, momos
- **Serviceability** — PIN check; live: 781001/781009/781005/781016/781032; Tezpur 786001 coming soon
- **Menu & customization** — diet badges, spice, prep time, add-ons + kitchen notes
- **Cart** — cross-restaurant guard, qty stepping, add-on pricing, persistent localStorage
- **Offers & pricing** — auto best-offer, promo codes, subtotal/discount/delivery bill, free-delivery threshold
- **Auth** — phone OTP (demo OTP `1234` in mock build); sign-in gate before ordering; guest browsing allowed
- **Checkout & payments (mock)** — Cash on Delivery · UPI on Delivery · Pay now (UPI/card) · Coop Wallet; address picker
- **WhatsApp handoff** — after placing, order text opens in WhatsApp to send to the restaurant (Delivo91 pattern)
- **Live tracking** — placed → confirmed → preparing → courier assigned → picked up → on the way → delivered, auto-advancing timeline + courier card + cancel
- **Orders** — active/past, reorder, ratings
- **Profile & privacy** — account, addresses with defaults, favourite restaurants list, logout, Privacy/Terms/Refunds summary, account-deletion request via Support
- **Support desk** — ticket categories (Spec 05), local queue, safety escalation path
- **Partner onboarding** — restaurant / rider application forms (Spec 01/05 checklists)
- **Ops preview** — demo admin metrics from local orders (production: RBAC API, audit logs, settlements)
- **States** — loading, empty, error + retry, responsive mobile→desktop

## Architecture
```
src/
  domain/types.ts        # pure domain (order state machine, cart, money in rupees)
  data/seed.ts           # 6 seed restaurants (Baanhfol Assamese, Spice Route, Desi Burger, Green Bowl, Downtown Pizza, Momo Street)
  data/serviceAreas.ts   # Guwahati service zones, support categories, WhatsApp message builder, demo OTP
  services/apiAdapter.ts # repository adapter: MODE='mock' | 'remote', API_BASE, idempotency
  store/AppStore.tsx     # Context + hooks: cart, orders, profile, notifications
  components/            # TopBar, RestaurantCard, CartDrawer, CheckoutModal, NotificationsPanel
  pages/                 # Home, Restaurant, Orders, Track, Profile, Auth, Support, Partner, Ops, Policy/Welcome
  styles/app.css         # Delivo 91 light theme (#ed682b / #fff0e6 / #fffdf9)
android/                 # Capacitor shell (com.coopbite.app, app name "Delivo 91")
docs/                    # ARCHITECTURE.md, DB_SCHEMA.sql, API_SPEC.yaml, ROADMAP_STATUS.md, POLICY.md
```

Remote integration: set `MODE='remote'` + `API_BASE` in `src/services/apiAdapter.ts` and implement the endpoints in `docs/API_SPEC.yaml` (PostgreSQL schema in `docs/DB_SCHEMA.sql`). All money in paise server-side; `Idempotency-Key` on order/payment creation.

## Tech stack
React 18 · TypeScript · Vite 5 · Capacitor 6 · Gradle 8 / AGP 8 · Android SDK 35 · JDK 17 · Node 20+ with pnpm.

## Run & verify
```bash
pnpm install
pnpm run dev      # http://localhost:5173
pnpm run build    # production web build → dist/
```

Try it: search "thali", open Baanhfol, add items + add-ons, sign in with any 10-digit number + OTP `1234`, checkout with Cash on Delivery, then watch Track auto-advance and open the WhatsApp share.

## Android — signed release APK (v3.0.0)

Native Android app via Capacitor (`android/`), **Delivo 91**, package `com.coopbite.app`, version **3.0.0** (versionCode 3), min SDK 22 / target 35. Permissions: `INTERNET`, `ACCESS_NETWORK_STATE`. Release builds are signed with an RSA release keystore (`delivo91-release.jks`, outside the repo) via `signingConfigs` reading `android/keystore.properties` — verified with `apksigner verify --print-certs` (v1+v2 signature). **Never commit** `*.jks`, `*.keystore`, `keystore.properties`, or passwords to a public repo.

### Install directly (no computer needed)
1. Download `Delivo91-v3.0.0-release.apk` from the [v3.0.0 GitHub Release](https://github.com/himangshurajg-bit/coopbite/releases/tag/v3.0.0). Signed with the Delivo 91 release key (RSA 2048, v1+v2), verified via `apksigner verify`. (3.1 MB, SHA-256 `f32111a29ce4e6f4b45f94c4d13dc2ae67786bbe55eb8af53a3cd0e3aac3141b`, versionCode 3, apksigner v1+v2 verified.)
2. Open it from Downloads → Install. If asked, allow "Install unknown apps" for your browser, then Install.
3. Open **Delivo 91** — runs offline with bundled demo data.

### Rebuild the signed APK yourself
Prereqs: Node 20+ with pnpm, JDK 17, Android SDK (platform 35, build-tools 35+).
```bash
pnpm install
pnpm run build
pnpm exec cap sync android
# 1) one-time keystore (keep it safe — losing it means a new app identity):
keytool -genkeypair -keystore ~/.keystores/delivo91-release.jks -alias delivo91-release -keyalg RSA -keysize 2048 -validity 10000
# 2) android/keystore.properties (never commit):
#    storeFile=/home/user/.keystores/delivo91-release.jks
#    storePassword=...  keyAlias=delivo91-release  keyPassword=...
cd android && ./gradlew assembleRelease --no-daemon
# → android/app/build/outputs/apk/release/app-release.apk
# verify:
$ANDROID_HOME/build-tools/35.0.0/apksigner verify --verbose --print-certs app-release.apk
```

## Payments, OTP & maps
Mocked in this build (no real charge, no real SMS, timeline tracking). Production: Razorpay with server-side verification, MSG91/Twilio OTP + throttling, FCM push, OSRM/Mapbox live map. See `docs/ARCHITECTURE.md` + `docs/API_SPEC.yaml`.

## Download APK from GitHub
- Repo: https://github.com/himangshurajg-bit/coopbite
- Latest release: https://github.com/himangshurajg-bit/coopbite/releases/tag/v3.0.0 — download `Delivo91-v3.0.0-release.apk`, open on your Android phone, allow install if asked, tap Install. No computer needed.

## Originality note
This is an **original Delivo 91 implementation** — Zomato-style functionality (discovery, banners, favourites, tracking) rebuilt from scratch in React/TypeScript with original UI, copy, seed data and branding. It does not contain, copy or reproduce Zomato's proprietary APK code, UI assets, logos or branding. Do not add trademarked assets before any commercial release; get legal advice on food-delivery branding and FSSAI/licensing.

## Signing-key backup (important)
The release keystore (`~/.keystores/delivo91-release.jks`) and `android/keystore.properties` are **outside GitHub and never committed**. Back them up in two safe places (password manager / encrypted drive) — losing the key means future updates cannot use the same signature and users would need to uninstall/reinstall. See the rebuild steps above.

## License / attribution
CoopCycle-inspired (self-hosted co-op food delivery by bike couriers). This project is a clean React/TypeScript rewrite with Delivo 91 branding. Original CoopCycle: symfony/php platform — this repo reuses its domain concepts without requiring PHP/Docker to run the demo.
