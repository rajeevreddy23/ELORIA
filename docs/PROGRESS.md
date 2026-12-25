# ÉLORIA build progress

STATUS: COMPLETE
HEARTBEAT: none       (UTC ISO time, updated and pushed by the working session at least every 30 min)

The user's full brief is docs/BRIEF.md. The user asked for the whole application, not a homepage.
From 2026-12-25 the build continues in the cloud from https://github.com/rajeevreddy23/ELORIA (branch main),
at the user's request. That GitHub copy is the source of truth.

## Decisions
- The repo is PUBLIC. Never commit .env files, keys, personal emails, test output or databases.
- Versions: see package.json. Read node_modules/next/dist/docs before using a Next.js API (error.tsx gets `retry`, Image uses `preload`).
- Supabase/Postgres is the production target; PGlite (real Postgres in-process) runs the SAME SQL migrations locally,
  so booking works without keys. A database exclusion constraint prevents double booking, not only code.
- Photos: Unsplash licence, each source recorded in docs/CREDITS.md. Look at each photo before using it.
- Makeover: never label tinting as AI. Provider adapter (src/lib/tryon.ts) plus prepared demo looks when no key is set.
- No fake payments, no invented reviews presented as real; sample content is marked as sample.
- Never create accounts, deploy, publish or spend money. Leave those to the user. Pushing code to this repo is approved.
- Design: follow the brief's palette; avoid generic templated layout, all-caps eyebrows, one-word italics.
  The three unforgettable moments: opening rose, makeover, bridal. Rosarivo for headings, Hanken Grotesk for text and prices.

## Steps
- [x] 1 Scaffold app, design tokens, git init, migrations, seed data
- [x] 2 Server APIs: auth, roles, availability, booking, cart, Stripe test mode, admin
- [x] 3 3D: procedural blooming rose, products, salon; 2D fallback and reduced motion
- [x] 4 Intro (skippable), hero, service garden, homepage, navigation
- [x] 5 Makeover studio, bridal page and package builder, quiz, skincare discovery, gallery
- [x] 6 Booking flow, reschedule/cancel, accounts, experts, shop, checkout, contact
- [x] 7 Admin dashboard with separate admin and staff permissions
- [x] 8 Production build, flow tests, mobile, accessibility, performance (screenshots looked at)
- [x] 9 README, .env.example

## What exists
- The whole application. README.md lists features, setup and what the owner must supply.
- Pages in src/app/(site) and src/app/admin; components in src/components; 3D in src/three; on-device makeup in src/lib/makeup.ts.
- public/models holds precomputed face landmarks and hair masks (node scripts/precompute-looks.mjs).

## Testing
- `npm run test:prepare`, `npm run test:server` (port 3100), then `test:flows`, `test:ui`, `test:screens`, `test:a11y` (see README).
- Next renames its server process to `next-server`: stop it before rebuilding, or the old build keeps being served.
- In the cloud, Chromium is at /opt/pw-browsers/chromium (the Playwright download host is blocked).

## Log
- 2026-12-25: tooling checked, brief saved. Backend, seed, photos and flow tests written.
- 2026-12-25: 3D flowers and products looked at; rose rebuilt as wrapped petals. Tokens, motion, header, footer type-checked.
- 2026-12-25: API flow tests (PAGES=0) 16 of 18 pass. The two failures need pages not built yet: /orders/[ref] and /experts/[id].
- 2026-12-25 (cloud): all pages built. Production build and typecheck pass; 38 of 38 flow tests; 26 of 26 browser journeys
  (desktop and phone); axe audit of 24 pages with no findings; screenshots looked at. Fixed on the way: flower images blocking
  clicks, two phone overflow bugs, and the face library reporting usage to Google (now blocked by a connect-src policy).
  Home page about 530 KB and book about 390 KB on a phone viewport with 3D off, measured on localhost only.
- Not verified: real Supabase, Stripe, email and try-on services (no keys); 3D on a physical phone or graphics card
  (software rendering only); the Google map (host blocked here).
