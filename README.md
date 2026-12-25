# ÉLORIA Beauty Lounge

Next.js, TypeScript, Tailwind, React Three Fiber, GSAP, Motion, Lenis, Zustand, Supabase and Stripe (test mode).

## Run it
Needs Node 22 or newer.

    npm install
    npm run dev

Open http://localhost:3000. No keys are needed: records are kept in `.data/db.json`.

To open the salon desk at `/admin`, create an account on the site, then run:

    npm run admin -- you@example.com

## Make it yours
Prices, hours, artists, products, phone and address are all in `src/lib/content.ts`. They are samples. When they are real, set `SAMPLE` to `false` to remove the preview notice.

## Connect the services
Copy `.env.example` to `.env.local`.

- **Supabase:** run `supabase/schema.sql` in the SQL editor, then set `SUPABASE_URL` and `SUPABASE_SERVICE_ROLE_KEY`. Required for hosting on Vercel, which can't keep `.data`. The service role key is used only on the server. After this, stock and prices live in the database and are edited at `/admin`.
- **Stripe:** set a test `STRIPE_SECRET_KEY` and the `STRIPE_WEBHOOK_SECRET` for `/api/stripe/webhook` (events: `checkout.session.completed`, `.async_payment_succeeded`, `.async_payment_failed`, `.expired`). Live keys are refused on purpose. Without keys, customers reserve and pay at the salon.
- Set `SITE_URL` to the public https address. It also makes the sign-in cookie https-only.

## How it behaves
- The makeover studio runs MediaPipe face and hair models in the browser. Photos are never uploaded. It overlays colour; it does not generate faces.
- 3D falls back to drawings without WebGL, with reduced motion or data saver on, or when turned off in the footer.
- Double bookings are refused by the database itself. Orders are marked paid only by Stripe's signed message.
- The site sends no email or SMS. Staff confirm bookings from the salon desk and contact the customer. There is no self-service password reset.
- Sign-in and form limits are counted per server instance.

## Check it
    npm run typecheck
    npm test
    BASE=http://localhost:3000 node tests/browser/flows.cjs    # needs Playwright and the local store

`tests/supabase.test.ts` runs only when pointed at a throwaway PostgREST; see the top of the file.
