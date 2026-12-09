# Roadmap status (Spec 04)

| Phase | Scope | Status in this repo |
|---|---|---|
| 0 | Discovery, branding, service-area scoping | ✅ Delivo 91 brand, Guwahati PINs, spec review |
| 1 | Customer MVP (search, menu, cart, checkout, tracking, orders, profile, ratings, notifications) | ✅ v1.0 → v2.0.0 (mock adapter) |
| 2 | Auth + serviceability + payments labels + WhatsApp handoff | ✅ v2.0.0 (OTP mock, COD/UPI-on-delivery/pay-now) |
| 3 | Support desk + partner onboarding (forms + local queue) | ✅ v2.0.0 demo; production needs backend + verification queues |
| 4 | Admin/Ops preview (metrics from local orders) | ✅ v2.0.0 demo; production needs RBAC API, audit logs, settlements |
| 5 | Backend: PostgreSQL + NestJS/Symfony modular monolith, Redis, Razorpay, FCM, maps | ⏳ Blueprint only (`docs/DB_SCHEMA.sql`, `docs/API_SPEC.yaml`) — needs server keys/accounts |
| 6 | Partner apps (restaurant / rider) | ⏳ Vision in specs; forms exist in customer app |
| 7 | Launch: FSSAI/GST, policy pages, Play release, support SLA, metrics | ⏳ Policy summary in-app; full legal + go-live checklist pending |

Definition of Done per phase applies when backend phases land. Do not represent mock phases as production-ready.
