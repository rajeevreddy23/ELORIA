# ÉLORIA build progress

STATUS: IN PROGRESS   (change to COMPLETE only when every box is ticked and tested)
HEARTBEAT: 2026-12-25T09:48       (local ISO time, updated by the working session at least every 15 min)

The user's full brief is docs/BRIEF.md. The user asked for the whole application, not a homepage.

## Decisions
- Project lives in D:\eloria because C: is nearly full. Keep npm cache, temp and builds on D:.
- Latest at start: next 16.5.3, react 19.3.1, three 0.188.0, @react-three/fiber 9.8.2, drei 10.7.9,
  gsap 3.15.1, framer-motion 15.0.3, lenis 1.3.32, zustand 5.1.1, tailwindcss 4.3.5, typescript 7.1.2,
  supabase-js 2.121.0, @supabase/ssr 0.12.7, stripe 23.4.0, @electric-sql/pglite 0.6.4, zod 4.6.7.
- No Docker, psql, Supabase CLI or ffmpeg here. Supabase/Postgres is the production target; use PGlite
  (real Postgres in-process) locally running the SAME SQL migrations, so booking works without keys.
  Prevent double booking in the database (exclusion constraint), not only in code.
- Photos: licensed (Unsplash/Pexels licence), record each source in docs/CREDITS.md. Look at each photo first.
- Makeover: never label CSS/canvas tinting as AI. Provider adapter + prepared demo looks when no key is set.
- No fake payments, no invented reviews presented as real; sample content is marked as sample.
- Never create cloud accounts, deploy, publish, push or spend money. Leave those to the user.
- Design: follow the brief's palette; avoid generic templated layout, all-caps eyebrows, one-word italics.
  The three unforgettable moments: opening rose, makeover, bridal.

## Steps
- [ ] 1 Scaffold app, design tokens, git init, migrations, seed data
- [ ] 2 Server APIs: auth, roles, availability, booking, cart, Stripe test mode, admin
- [ ] 3 3D: procedural blooming rose, products, salon; 2D fallback and reduced motion
- [ ] 4 Intro (skippable), hero, service garden, homepage, navigation
- [ ] 5 Makeover studio, bridal page and package builder, quiz, skincare discovery, gallery
- [ ] 6 Booking flow, reschedule/cancel, accounts, experts, shop, checkout, contact
- [ ] 7 Admin dashboard with separate admin and staff permissions
- [ ] 8 Production build, flow tests, mobile, accessibility, performance (look at screenshots)
- [ ] 9 README, .env.example

## Log
- 2026-12-25: tooling checked, brief saved. No app code written yet.
