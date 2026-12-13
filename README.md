# Kizuna — store

Kizuna is an Italian charm bracelet store. Phase 1 added the coming-soon page,
waitlist and admin table. Phase 2 adds customer accounts, roles and the admin
foundation the catalogue is built on.

## Stack

| Layer | Choice |
| --- | --- |
| Framework | Next.js 15 (App Router) + TypeScript |
| Styling | Tailwind CSS v4 with `@theme` brand tokens |
| Database | PostgreSQL (Neon) + Drizzle ORM / drizzle-kit |
| Auth | Better Auth (Drizzle adapter, email + password, roles) |
| Validation | Zod (shared by the client form and the server action) |
| Email | Resend |
| Images | `next/image`, WebP, uploads to Vercel Blob |
| Deploy | Vercel |

## Getting started

```bash
npm install
cp .env.example .env.local   # then fill in the values
npm run db:migrate           # create the waitlist table
npm run dev                  # http://localhost:3000
```

Node 20+ is required.

## Environment variables

| Variable | Required | Purpose |
| --- | --- | --- |
| `NEXT_PUBLIC_SITE_URL` | yes | Canonical URL used for metadata, sitemap and emails. Use `http://localhost:3000` locally. |
| `DATABASE_URL` | yes | Neon/PostgreSQL connection string. Use the pooled string and keep `sslmode=require`. |
| `RESEND_API_KEY` | no | Welcome, verification and password-reset emails. When empty, signups still succeed and the link is printed in the server log. |
| `RESEND_FROM` | no | Verified sender, e.g. `Kizuna <hello@yourdomain.com>`. Without a verified domain Resend only delivers to your own account address. |
| `BETTER_AUTH_SECRET` | yes | Signs session cookies and tokens. Long random string. |
| `BETTER_AUTH_URL` | yes | Public site URL; must match the address people sign in from. Vercel's own deployment addresses are trusted automatically, so a difference does not break sign-in. |
| `ADMIN_EMAILS` | yes | Comma-separated addresses that are always admins. The first admin is created this way. |
| `BLOB_STORE_ID` | no | Product photo uploads from the admin. A Vercel Blob store connected to the project sets this; on Vercel it is the only value uploads need. |
| `BLOB_READ_WRITE_TOKEN` | no | The long-lived Blob token, for uploads from outside Vercel (local dev). Not needed in production when the store is connected with OIDC. Without either value, paste an image address instead. |

Generate a secret:

```bash
node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"
```

Never commit `.env.local` — it is git-ignored.

## Database

The schema lives in `db/schema.ts`. Migrations are SQL files in `drizzle/`.

```bash
npm run db:generate   # after editing the schema: write a new migration
npm run db:migrate    # apply pending migrations (reads .env.local)
npm run db:studio     # browse the data
```

Tables: `waitlist`, the catalogue (`categories`, `products`, `product_images`,
`inventory_logs`, `bundles`, `bundle_items`, `settings`, `product_views`) and
the Better Auth tables `user`, `session`, `account` and `verification` (see
`db/auth-schema.ts`). Waitlist emails are stored trimmed and lowercased with a
unique index. `email_sent_at` records the welcome email and `launch_email_at`
the launch announcement, so a retry skips people who already received it. When
someone signs up with an email that is on the waitlist, `waitlist.user_id` is
filled in automatically.

Prices are integer **fils** (1 AED = 100 fils); `lib/money.ts` formats them.

Seed the launch catalogue (safe to run twice):

```bash
node scripts/seed-catalogue.mjs
```

## Waitlist behaviour

- `app/actions/waitlist.ts` validates input with Zod, normalises the email, and
  inserts with `onConflictDoNothing` so a repeat signup returns a friendly
  "you're already on the list" state instead of an error.
- A hidden honeypot field (`website`) and a per-IP rate limit (5 attempts /
  10 minutes) reduce spam. The limiter is in-memory, so on serverless it applies
  per instance; swap in Upstash Redis or Vercel KV for a global limit.
- The welcome email is sent with `after()`, so a Resend failure never fails the
  signup. Set `RESEND_API_KEY` and verify your sending domain in Resend first.

## Accounts

Sign up, sign in, email verification and password reset live under
`app/(auth)/`. Sessions are handled by Better Auth: `HttpOnly`, `SameSite=Lax`,
`Secure` in production, 8 days, with its own rate limiting on the auth routes.

- New accounts are customers. `ADMIN_EMAILS` makes an account an admin at
  sign-up and at every role check, so the first admin needs no public endpoint.
- `lib/session.ts` exposes `getCurrentUser`, `requireUser` and `requireAdmin`.
  Every admin page, action and route checks the role on the server.
- Profile fields (name, phone, shipping address) are extra Better Auth user
  fields, edited on `/account`.
- With no verified Resend domain, verification and reset links are printed in
  the dev server log after the failed send.

## Shop

- `/shop` lists active charms with category filter chips and the gift sets row.
- `/shop/[slug]` shows one charm, its gallery, stock state, add-to-bag button,
  details and related charms. It records a view through `/api/views`; the
  admin analytics page aggregates those.
- `/build` is the bracelet builder: filter by theme, tap charms, see the live
  total and reward progress, then add the whole bracelet to the bag.

## Cart

The bag is client-side only and stored in `localStorage`, one entry for each
account (`kizuna-cart-v2:<user id>`), plus `kizuna-cart-v2:guest` for visitors who
are not signed in. `CartProvider` lives in the root layout, so the header bag and
the drawer share one state. When the session changes, the provider loads the bag
of the new account, so another person never sees your charms. Signing out shows
the empty guest bag, and your own bag comes back the next time you sign in. Rewards: 3 charms = free charm pouch, 6 = free bracelet base, 12 =
free UAE delivery. Checkout and payments are Phase 3, so the drawer stops at a
"coming soon" button.

## Admin

`/admin` is admin-only and guarded by `app/admin/layout.tsx` plus a check in
every action. Sections: overview (stock and signups), products (create, edit,
archive, inline stock, stock history), gift sets, categories, customers,
waitlist (search, CSV, launch email) and analytics (14-day views, most viewed).

The waitlist CSV is at `/admin/export`. The launch email sends up to 50
messages per run to people with no `launch_email_at`, and failed sends are not
marked so they can be retried after the Resend domain is verified.

- `middleware.ts` checks for a session cookie as a fast gate; the page and the
  CSV handler re-check the admin role themselves.
- Non-admins are sent to `/account?denied=admin`.
- `robots.txt` disallows `/admin` and the pages are marked `noindex`.

## Images

The original product photos live in the project root. `npm run images` converts
them to WebP under `public/images/` and writes `public/images/manifest.json`.

The admin product form uploads new photos to **Vercel Blob** (chosen because it
is first-party on Vercel, needs no extra account, and returns a CDN URL that
`next/image` can optimise). Create a **Public** Blob store and connect it to the
project: Vercel then adds `BLOB_STORE_ID` and a short-lived OIDC token, so no
long-lived secret is needed. For local uploads, run `vercel env pull`, or add a
read-write token as `BLOB_READ_WRITE_TOKEN`. Uploads are limited to JPEG, PNG,
WebP or AVIF under 5 MB and are admin-only. Without a store, paste an image
address instead.

Fonts are self-hosted in `app/fonts` and loaded with `next/font/local`, so the
build never downloads from Google. To use the licensed **Tropika** wordmark
font, put the file in `app/fonts` and add it to the `logoFace` source list in
`app/layout.tsx`. Until then the wordmark uses Cormorant Garamond as a
placeholder display face.

## Project structure

```
app/
  layout.tsx           fonts, metadata, theme colour
  page.tsx             landing page composition
  actions/waitlist.ts  server action for signups
  (auth)/              sign in, sign up, forgot/reset password, verify email
  account/             customer profile page
  admin/               admin-only waitlist (page, actions, CSV)
  api/auth/[...all]/   Better Auth route handler
  opengraph-image.tsx  generated share image
  sitemap.ts robots.ts
components/            page sections and UI primitives
config/brand.ts        brand copy, Instagram handle, contact email, photos
db/schema.ts           Drizzle schema (waitlist, re-exported auth tables)
db/auth-schema.ts      Better Auth tables
lib/                   db client, validation, rate limit, email, auth, session
drizzle/               generated SQL migrations
```

All brand copy, the Instagram handle and the contact email live in
`config/brand.ts` — change them there, not in the components.

## Deploying to Vercel

1. Push the repo to GitHub and import it in Vercel.
2. Create a Neon database and copy its pooled connection string.
3. Add every variable from `.env.example` in **Project → Settings → Environment
   Variables** (`NEXT_PUBLIC_SITE_URL` should be your production domain).
4. Run `DATABASE_URL="..." npm run db:migrate` locally against the Neon database,
   or from a one-off job — migrations are not run automatically on deploy.
5. Deploy, then verify `/`, a signup, `/admin` and the CSV export. Set
   `BETTER_AUTH_URL` and `NEXT_PUBLIC_SITE_URL` to the production domain.
   Sign-in accepts the production domain, `NEXT_PUBLIC_SITE_URL` and the Vercel
   deployment addresses (`VERCEL_URL`, `VERCEL_BRANCH_URL`,
   `VERCEL_PROJECT_PRODUCTION_URL`). Any other address gets "Invalid origin".

On Vercel the waitlist rate limiter is per serverless instance; see the note
above if you need a strict global limit.

## Roadmap

- **Phase 2** — customer accounts, catalogue, admin CRUD, shop, bracelet
  builder, cart drawer, analytics, customers and the launch email. Done.
- **Phase 3** — checkout and payments.
