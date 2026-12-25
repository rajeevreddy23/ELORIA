# ÉLORIA build progress

STATUS: IN PROGRESS   (change to COMPLETE only when every box is ticked and tested)
HEARTBEAT: 2026-12-25T09:07:12Z       (UTC ISO time, updated and pushed by the working session at least every 30 min)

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
- [ ] 1 Scaffold app, design tokens, git init, migrations, seed data (written; tick after the first page renders)
- [ ] 2 Server APIs: auth, roles, availability, booking, cart, Stripe test mode, admin (written; see the log for test results)
- [ ] 3 3D: procedural blooming rose, products, salon; 2D fallback and reduced motion (the salon is missing)
- [ ] 4 Intro (skippable), hero, service garden, homepage, navigation (header, footer, motion written, not yet seen in a browser)
- [ ] 5 Makeover studio, bridal page and package builder, quiz, skincare discovery, gallery
- [ ] 6 Booking flow, reschedule/cancel, accounts, experts, shop, checkout, contact
- [ ] 7 Admin dashboard with separate admin and staff permissions
- [ ] 8 Production build, flow tests, mobile, accessibility, performance (look at screenshots)
- [ ] 9 README, .env.example

## What exists
- Backend: supabase/migrations, supabase/seed.sql (made by scripts/build-seed.mjs), src/lib, src/app/api. Do not rewrite it.
- src/three: flower.ts (rose, lotus, dahlia, tulip, cosmos; setOpen 0 to 1), parts.tsx (Studio light, Flower, Petals, Float),
  products.tsx (ProductModel), Stage.tsx (canvas only near the viewport, still fallback), quality.ts (?3d=off|low|high).
  public/stills holds 2D pictures of every flower (open and -bud) and product.
- src/app/globals.css (tokens and classes: wrap, sect, h1-h3, lede, btn, chip, field, rail, petal-a, petal-b, soft, on-plum).
- src/components: ui.tsx, form.tsx, Motion.tsx (Lenis, GSAP, data-reveal, data-words, data-bloom, data-parallax, data-stagger,
  data-draw, cursor), Words.tsx, Header.tsx, Footer.tsx. src/lib/client.ts (api helper), src/lib/bag.ts (Zustand bag).
- Public pages go in src/app/(site), whose layout adds the footer. There are NO pages yet: tests/flows.mjs has the page list
  and the exact behaviour expected.

## Plan for the remaining work
- Hero and intro are one continuous 3D shot: champagne background, a bud opens, petals and gold dust drift, the wordmark appears, then
  the camera pulls back to a studio set (plaster arches, marble plinths with perfume, serum, jar, lipstick) with the hero text on the
  left. Skip button; once per session; none with reduced motion.
- Service garden: one species per category (skincare lotus, makeup rose, hair dahlia, nails tulip, grooming cosmos). A category shows
  a bed with one flower per service; choosing a flower opens it and shows photo, price, time, benefits, Book. Real buttons sit over
  the canvas so keyboard and phone users get everything.
- Makeover: MediaPipe files are in public/mediapipe. Precompute landmarks and hair masks for model-ivory, model-honey, model-deep and
  model-olive into public/models so demos work at once; run MediaPipe on the device only for uploads. Canvas drawing of lips, eyes,
  liner, brows, blush, base, hair; before/after slider, side by side, lighting, saved looks, consent, delete.
- Lounge: 3D salon with camera moves between reception, makeup, skincare, nails, shelves; hotspots; photo fallback.
- Pin sections with CSS sticky plus ScrollTrigger scrub, not ScrollTrigger pin, so React page changes stay safe.

## Testing
- `npm run test:prepare` (fresh database and accounts), `npm run test:server` (production, port 3100; add `-- dev` for dev), then
  `npm run test:flows` (`PAGES=0` for APIs only). Browser: `node tests/chrome.mjs` in the background, then scripts using tests/browser.mjs.
- On Linux: `npx playwright-core install --with-deps chromium`. Software WebGL reads as tier "off"; add ?3d=high to see 3D.
- tests/screens.mjs is named in package.json but not written: it should capture every page at desktop and phone width.

## Log
- 2026-12-25: tooling checked, brief saved. Backend, seed, photos and flow tests written.
- 2026-12-25: 3D flowers and products looked at; rose rebuilt as wrapped petals. Tokens, motion, header, footer type-checked.
- 2026-12-25: API flow tests (PAGES=0) 16 of 18 pass. The two failures need pages not built yet: /orders/[ref] and /experts/[id].
