# ÉLORIA Beauty Lounge

A beauty salon website with an animated 3D opening, a makeover studio, a bridal package builder,
online booking, a small shop, customer accounts and a staff dashboard.

Built with Next.js, TypeScript, Tailwind CSS, React Three Fiber, GSAP, Framer Motion, Lenis and Zustand.
Data lives in Postgres (Supabase in production, an embedded Postgres locally).

## Start it

You need Node.js 22 or newer.

```bash
npm ci
npm run dev          # http://localhost:3000
```

No keys are needed. On first start a local database is created in `.data/db` with sample content.

For a production run: `npm run build && npm start`.

### Make yourself the admin

1. Register on the site.
2. Stop the site (the local database allows one process at a time).
3. `npm run make-admin -- you@example.com`
4. Start the site again and open `/admin`.

Staff logins: register them, then `npm run make-admin -- name@example.com staff tara-iyer`, or set
the role under Customers and link the account under Hours and services.

`npm run db:reset-local` deletes the local database.

## What works

| Area | Notes |
|---|---|
| Opening shot and hero | 3D rose, petals and studio set. Skippable, once per visit, off for reduced motion, pictures where 3D is unavailable |
| Service garden | 28 services as flowers, with price, time, benefits and booking |
| Makeover studio | Lips, eyes, liner, brows, blush, foundation, hair colour, lighting, slider and side by side, saved looks. Works on four demo models and on your own photo, processed in the browser. **This is colour tinting, not AI** |
| Bridal | Journey, comparisons, albums, packages, builder with live estimate, enquiry |
| Booking | Live availability, double booking blocked by the database, reference, reschedule and cancel |
| Shop | 3D products, bag, offer codes, stock, reserve and pay at salon, Stripe when configured |
| Accounts | Appointments, orders, looks, favourites, points, offers, reviews |
| Dashboard | Appointments, time off, hours, services, staff, packages, gallery, products, orders, enquiries, customers, offers, reviews, business details, revenue. Staff see only their own appointments and time off |
| Also | Gallery, 3D lounge, quiz, skincare guide, expert profiles, contact |

## What you need to supply

Copy `.env.example` to `.env.local` and fill in what you want to use.

| For | Variables | Without them |
|---|---|---|
| Real database and logins | `DATABASE_URL`, `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_ANON_KEY`, `SUPABASE_SERVICE_ROLE_KEY` | Local database and built-in login |
| Card payment | `STRIPE_SECRET_KEY`, `STRIPE_WEBHOOK_SECRET` | Pay at the salon only |
| Email | `RESEND_API_KEY`, `MAIL_FROM` | No emails; guests keep the private booking link shown on screen |
| Reminders | `CRON_SECRET` | None sent |
| Photorealistic try-on | `TRYON_API_URL`, `TRYON_API_KEY`, `TRYON_MODEL`, `TRYON_LABEL` | Colour preview only, and the site says so |

**Supabase:** set the four variables, run `npm run db:migrate` then `npm run db:seed`, and create a public
storage bucket named `gallery`.

**Stripe:** point a webhook at `/api/stripe/webhook` for `checkout.session.completed` and
`checkout.session.expired`. Orders are marked paid only by that signed webhook.

**Reminders:** call `GET /api/cron/reminders` hourly with `Authorization: Bearer <CRON_SECRET>`.

## Before you open to the public

The site currently says it is a sample. Replace:

- Phone, WhatsApp, email, address, map, hours and social links (dashboard, Business details; then set `sample_content` to `no`).
- The team, prices, packages and products, which are invented samples.
- The photographs, which are licensed stock (`docs/CREDITS.md`), with your own work and permission from anyone shown.
- Have the privacy page checked for the law that applies to you.

## Tests

```bash
npm run typecheck
npm run build
npm run test:prepare      # throwaway database with test accounts
npm run test:server       # leave running (port 3100)
npm run test:flows        # API and page checks
npm run test:ui           # browser journeys, desktop and phone
npm run test:screens      # screenshots into tests/output/screens
npm install --no-save axe-core && npm run test:a11y
```

Browser tests need Chrome: `npx playwright-core install --with-deps chromium`, or set `CHROME` to its path.

Stripe checkout, Supabase, email and the try-on provider have not been run against real services.
3D was checked with software rendering, not on a physical phone or graphics card.
