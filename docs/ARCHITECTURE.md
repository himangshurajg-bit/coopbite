# Delivo 91 (CoopBite) — Architecture

## Product
Multi-restaurant food delivery marketplace, Guwahati-first (Assam), Delivo 91 branding from https://delivo91.in/. Customer app (this repo) + vision for partner/admin tooling per specs 01–06.

## Current implementation (this repo, v2.0.0)
- Customer app: React 18 + TypeScript + Vite, Capacitor Android shell (`com.coopbite.app`, app name "Delivo 91")
- Data: in-app `apiAdapter` (MODE=mock) with typed domain models; swap to REST remote when backend exists
- Local persistence: cart, orders, profile, notifications, support tickets, partner applications, auth flag — all localStorage
- Order lifecycle: CREATED → ACCEPTED → PREPARING → READY → RIDER_ASSIGNED → PICKED_UP → ON_WAY → DELIVERED, plus CANCELLED / REFUNDED / DISPUTED (mock auto-advance in Track)
- Service areas: PIN 781001/781009/781005/781016/781032 live; Tezpur 786001 coming soon (`src/data/serviceAreas.ts`)
- Payments: mocked; labels Cash on Delivery / UPI on Delivery / Pay now (delivo91.in parity); production → Razorpay with server-side verification
- Auth: phone OTP mock (DEMO 1234); production → MSG91/Twilio + server verify + throttling
- WhatsApp handoff: order message builder + wa.me link (Delivo pattern: after checkout, share order to restaurant)

## Reference production architecture (Spec 02)
- Mobile: Flutter (or this React/Capacitor app); Admin/Partner: Next.js; API: NestJS (modular monolith) or Symfony/CoopCycle
- DB: PostgreSQL; Cache/queue: Redis; Storage: S3-compatible; Maps: OSRM/Mapbox; Push: FCM; Payments: Razorpay; OTP: MSG91/Twilio; Analytics: server-side events
- Security: RBAC (Customer/Restaurant/Rider/Admin/Support/Finance/Moderator), JWT + refresh rotation, audit logs, idempotent order/payment APIs, rate limits, OWASP baseline
- Money: minor units (paise), single price calculator on server, ledger_entries for settlements/payouts

## Backend blueprint
See `docs/DB_SCHEMA.sql` and `docs/API_SPEC.yaml`. All money in paise. Base `/api/v1`. Customer/restaurant/rider/admin surfaces, webhooks for payments/dispatch.

## Environments
- dev: mock adapter, local build
- staging: remote adapter to staging API + Razorpay test keys
- prod: signed release APK/AAB, Play Console, legal pages, FSSAI/GST docs, real OTP provider
