# ForgeFuel — Sports Nutrition E-Commerce Platform

A production-ready e-commerce platform for sports nutrition & fitness supplements, built with
Next.js App Router, React Server Components, Tailwind CSS, Prisma/PostgreSQL, Auth.js (NextAuth
v5), and Zustand.

## Tech Stack

- **Framework:** Next.js 15 (App Router, React 19)
- **Language:** JavaScript (JSX)
- **Styling:** Tailwind CSS + shadcn/ui-style primitives, Lucide icons, Framer Motion
- **Theme:** `next-themes` — flicker-free dark/light mode
- **Database/ORM:** PostgreSQL + Prisma
- **Auth:** Auth.js (NextAuth v5) Credentials provider, JWT sessions, RBAC (`CUSTOMER` / `ADMIN`)
- **Client state:** Zustand (`useCartStore`) with localStorage persistence
- **Data fetching:** React Server Components + TanStack Query (client-side where needed)

## Project Structure

```
forgefuel/
├── app/
│   ├── (storefront)/
│   │   ├── products/page.js            # catalog grid + filters
│   │   ├── products/[slug]/page.js     # PDP: gallery, supplement facts, tabs
│   │   └── checkout/page.js            # multi-step checkout
│   ├── admin/
│   │   ├── layout.js                   # RBAC-guarded admin shell
│   │   ├── page.js                     # metrics overview
│   │   ├── products/page.js            # product CRUD table
│   │   └── orders/page.js              # order tracking table
│   ├── api/
│   │   ├── auth/[...nextauth]/route.js
│   │   ├── products/route.js
│   │   ├── orders/route.js
│   │   └── admin/{products,orders}/[id]/route.js
│   ├── login/page.js
│   ├── layout.js
│   └── globals.css
├── components/
│   ├── ui/              # Button, Badge, Card, Skeleton, Toast…
│   ├── storefront/      # ProductCard, CartDrawer, ProductGallery…
│   └── admin/           # Sidebar, ProductsTable, OrdersTable…
├── store/
│   ├── useCartStore.js  # Zustand shopping cart
│   └── useToastStore.js
├── lib/
│   ├── prisma.js
│   ├── utils.js
│   └── data/             # server-side data-access functions
├── prisma/
│   ├── schema.prisma
│   └── seed.js
├── auth.js               # Auth.js config (Node runtime)
├── auth.config.js        # Edge-safe config shared with middleware
└── middleware.js          # RBAC route guard
```

## Getting Started

### 1. Install dependencies

```bash
npm install
```

### 2. Get a PostgreSQL database

You need a running Postgres instance and its connection string before anything else will work
— this is the #1 source of the `Environment variable not found: DATABASE_URL` /
`PrismaClientInitializationError` crash on first run. Pick whichever is easiest:

**Option A — Docker (fastest, no account needed)**

```bash
docker run --name forgefuel-db -e POSTGRES_PASSWORD=postgres -e POSTGRES_DB=forgefuel -p 5432:5432 -d postgres:16
```

Your connection string is then:
`postgresql://postgres:postgres@localhost:5432/forgefuel?schema=public`

**Option B — Free hosted Postgres (no local install)**

Create a free database at [Neon](https://neon.tech) or [Supabase](https://supabase.com) and
copy the connection string they give you.

**Option C — Local Postgres install**

If you already have Postgres running locally, just create a database (`createdb forgefuel`) and
use its connection string.

### 3. Create `.env`

```bash
cp .env.example .env
```

Open `.env` and set:

```bash
DATABASE_URL="postgresql://postgres:postgres@localhost:5432/forgefuel?schema=public"  # from step 2
```

Then generate an auth secret and paste it in as `AUTH_SECRET`:

```bash
npx auth secret   # prints a value, or writes it to .env directly depending on version
```

If that command isn't available, generate one yourself and paste it into `.env` as `AUTH_SECRET`:

```bash
node -e "console.log(require('crypto').randomBytes(32).toString('base64'))"
```

**`AUTH_SECRET` is not optional.** Without it, `/api/auth/session` fails silently and every page
crashes with `ClientFetchError: Unexpected end of JSON input` — the app now throws a clear error
naming this instead (see `auth.js`), but it's worth calling out up front.

### 4. Run migrations & seed data

```bash
npx prisma migrate dev --name init
npm run prisma:seed       # loads sample products + demo accounts
```

### 5. Start the app

```bash
npm run dev
```

> **If the dev server was already running** while you edited `.env` in steps 3–4, stop it
> (`Ctrl+C`) and run `npm run dev` again. Next.js only reads `.env` at process startup — it does
> **not** hot-reload environment variable changes, so `DATABASE_URL`/`AUTH_SECRET` edits won't
> take effect until you restart.

Visit `http://localhost:3000`.

> If you ever see a database-related error on a page (missing `DATABASE_URL`, Postgres not
> running, migrations not applied), the app now shows an in-page "Database not connected" card
> with the exact commands to fix it, instead of crashing — see `components/db-setup-notice.jsx`.

**Demo accounts** (created by the seed script):

| Role     | Email                  | Password      |
| -------- | ----------------------- | ------------- |
| Admin    | admin@forgefuel.ge      | Admin123!     |
| Customer | customer@forgefuel.ge   | Customer123!  |

Sign in at `/login`, then visit `/admin` with the admin account.

New shoppers can self-register at `/register` (creates a `CUSTOMER` account via
`POST /api/auth/register` and signs them straight in). There's no public admin signup — admin
accounts are seeded via `prisma/seed.js` or promoted directly in the database
(`UPDATE users SET role = 'ADMIN' WHERE email = '...'`, or via Prisma Studio).

## Notable Implementation Details

- **RBAC:** `middleware.js` + `auth.config.js` guard `/admin/**` for `ADMIN` only and
  `/account/**` / `/checkout/**` for any authenticated user. `app/admin/layout.js` re-checks
  the session server-side as defense-in-depth.
- **Cart:** `store/useCartStore.js` keys line items by `productId + variantId`, persists to
  `localStorage`, and exposes primitive derived selectors (`getSubtotal`, `getItemCount`).
  Non-primitive derived values (like free-shipping progress) are computed in the component with
  `useMemo` rather than as a store selector — a selector returning a new object/array on every
  call breaks React's `useSyncExternalStore` equality check. See `CartDrawer` for the pattern.
- **Stock-aware UI:** `lib/utils.js#getStockStatus` is the single source of truth for the
  in-stock / low-stock / out-of-stock thresholds, used by `StockBadge` (storefront) and the
  low-stock alert column in the admin products table.
- **Orders:** `POST /api/orders` runs inside a Prisma transaction that re-validates stock and
  decrements it atomically before creating the order, so overselling under concurrent checkouts
  isn't possible.
- **Payment:** the checkout's payment step is an explicit placeholder — wire it to Stripe
  Elements (or another PSP) using the keys in `.env.example`.

## Scripts

| Command                  | Description                          |
| ------------------------- | ------------------------------------- |
| `npm run dev`              | Start the dev server                  |
| `npm run build` / `start` | Production build / start              |
| `npm run prisma:migrate`  | Run Prisma migrations                 |
| `npm run prisma:seed`     | Seed demo products & accounts         |
| `npm run prisma:studio`   | Open Prisma Studio                    |
