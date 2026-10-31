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

```bash
npm install
cp .env.example .env     # fill in DATABASE_URL and AUTH_SECRET
npx auth secret           # generates AUTH_SECRET if you don't have one

npx prisma migrate dev --name init
npm run prisma:seed       # loads sample products + demo accounts

npm run dev
```

Visit `http://localhost:3000`.

**Demo accounts** (created by the seed script):

| Role     | Email                  | Password      |
| -------- | ----------------------- | ------------- |
| Admin    | admin@forgefuel.ge      | Admin123!     |
| Customer | customer@forgefuel.ge   | Customer123!  |

Sign in at `/login`, then visit `/admin` with the admin account.

## Notable Implementation Details

- **RBAC:** `middleware.js` + `auth.config.js` guard `/admin/**` for `ADMIN` only and
  `/account/**` / `/checkout/**` for any authenticated user. `app/admin/layout.js` re-checks
  the session server-side as defense-in-depth.
- **Cart:** `store/useCartStore.js` keys line items by `productId + variantId`, persists to
  `localStorage`, and exposes derived selectors (`getSubtotal`, `getFreeShippingProgress`, etc.)
  consumed by `CartDrawer` and the checkout flow.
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
