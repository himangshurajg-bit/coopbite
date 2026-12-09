# CoopBite — Professional Food Delivery App (CoopCycle-inspired)

A complete, working food-delivery product built from the supplied **CoopCycle** source (`coopcycle-web-master.zip` — Symfony API Platform + React + Vroom dispatch, self-hosted co-op food delivery by bike couriers).

This repo recreates the customer experience as a clean, advanced React + TypeScript app with a swappable data adapter, so it runs today with seeded realistic data and can point at a real CoopCycle/REST backend tomorrow.

## Source inspected
- File: `coopcycle-web-master.zip` (15 MB, CoopCycle web platform)
- Stack there: PHP/Symfony, API Platform (`src/Api`, `src/Controller`), React (`assets/react`), pricing (`src/Pricing`), payment (`src/Payment`, Stripe), dispatch (`src/Vroom`, OSRM), entities (`src/Entity`)
- What was reused conceptually: co-op ownership model, bike-courier dispatch flow, restaurant/product/order domains, pricing/offers, delivery fees — implemented here with no heavy PHP/Docker requirement.

## Features (all working)
- **Discovery & search**: restaurants with ratings, delivery time, distance, fees; cuisine chips, veg/non-veg filter, debounced search
- **Menu & customization**: diet badges, spice, prep time, bestseller tags, add-ons + kitchen notes
- **Cart**: cross-restaurant guard, qty stepping, add-on pricing, persistent (localStorage)
- **Offers & pricing**: auto best-offer, promo codes, subtotal/discount/delivery bill, free-delivery threshold
- **Checkout & payments**: address picker, delivery/pickup, UPI/Card/Cash/Coop Wallet (mock — wire to Stripe/Razorpay/CoopCycle Payment in production)
- **Live order tracking**: placed → confirmed → preparing → courier assigned → picked up → on the way → delivered, with auto-advancing simulated courier dispatch (Vroom-inspired), timeline, courier card, cancel
- **Order history**: active/past filter, reorder, rate affordance
- **Profile & addresses**: edit account, multiple saved addresses, default handling, add/remove
- **Ratings & reviews**: restaurant ratings, per-dish reviews with helpful counts
- **Push-style notifications**: in-app inbox + toasts for order events, offers, system
- **States**: loading skeletons/spinners, empty states, error + retry, responsive mobile→desktop, accessible labels

## Architecture (advanced, clean)
```
src/
  domain/types.ts       # pure domain (no IO) — mirrors CoopCycle entities
  data/seed.ts          # realistic seed restaurants/dishes/offers/reviews
  services/apiAdapter.ts# repository + adapter: mock today, remote tomorrow
                        #   MODE='mock' | 'remote', API_BASE, idempotency, jitter/latency, error handling
  store/AppStore.tsx    # React Context + hooks: cart, orders, profile, notifications
  components/           # TopBar, RestaurantCard, CartDrawer, CheckoutModal, NotificationsPanel
  pages/                # Home, Restaurant, Orders, Track (live dispatch engine), Profile
```

Remote integration: set `MODE = 'remote'` and `API_BASE` in `src/services/apiAdapter.ts`, then map to CoopCycle endpoints (`GET /api/restaurants`, `POST /api/orders`, etc.) — the adapters already return typed domain models.

## Run & verify
```bash
npm install
npm run dev      # http://localhost:5173
npm run build    # production build -> dist/
```

Try it: search “thali”, open Baanhfol, add items + add-ons, checkout with UPI, then watch the Track page auto-advance the courier. Add `?fail=1` to see the error + retry path.

## Notes on payments & maps
Payments are mocked (no real charge). Replace `CheckoutModal` + `api.createOrder` with your PSP / CoopCycle Payment integration. The tracking route is a Vroom-inspired timeline; plug in OSRM/Mapbox/Leaflet for a real map.

## Android APK (direct install)

Native Android app via Capacitor 6.2 (`android/`), app name **CoopBite**, package `com.coopbite.app`, version 1.0 (code 1), min SDK 22 / target 35. Permissions: `INTERNET`, `ACCESS_NETWORK_STATE`. Signed with the Android Debug keystore (`Android Debug` cert) — valid v1+v2 signature, installable on any Android 5.1+ phone. For Google Play / public release, sign `assembleRelease` with your own release keystore (keep it safe — this debug key is only for direct sideloading).

### Install directly on your phone (no computer needed)
1. Download `CoopBite-debug.apk` (3.9 MB, SHA-256 `57da8fa6dfece1d290738de1c36497690cadbaebd82e19f8563e85ede46ab073`) to your Android phone.
2. Open it from Downloads, tap **Install**. If Android asks, allow "Install unknown apps" for Chrome/your browser, then Install.
3. Open **CoopBite** — it runs fully offline with seeded demo data; no server needed.

### Rebuild the APK yourself
Prereqs: Node 20+ with pnpm, JDK 17, Android SDK (platform 35, build-tools 35+).
```bash
pnpm install
pnpm run build
pnpm exec cap sync android
cd android && ./gradlew assembleDebug --no-daemon
# -> android/app/build/outputs/apk/debug/app-debug.apk
```
Web assets ship inside the APK (`assets/public/`), identical to `dist/`. Icon is the Capacitor placeholder (teal); splash uses the default splash screen. To rebuild after web changes, repeat `pnpm run build` + `pnpm exec cap sync android` + gradle step.

## Download APK from GitHub

- Latest build: https://github.com/himangshurajg-bit/coopbite/releases/tag/v1.0.0
- Download `CoopBite-debug.apk` from Assets, open it on your Android phone, allow install if asked, and tap Install. No computer needed — it runs offline with bundled demo data.

## Project structure

- `src/` — React + TypeScript app (domain, data, services, store, components, pages)
- `android/` — Capacitor Android shell (`com.coopbite.app`)
- `dist/` — production web build (generated, not committed)
- `CoopBite-debug.apk` — installable APK (attached to each GitHub Release, not committed to git history)

## Tech stack

React 18, TypeScript, Vite 5, Capacitor 6, Gradle 8.2 / AGP 8.2, Android SDK 35. Payments are mocked (wire Stripe/Razorpay in production); tracking is a Vroom-inspired timeline (plug OSRM/Mapbox for a live map).

## License / attribution

Built as a CoopCycle-inspired application. Original CoopCycle is a self-hosted co-op food-delivery platform; this project reuses its domain concepts with a clean React/TypeScript rewrite.
