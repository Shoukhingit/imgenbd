# LuminaFrame – Product Photo SaaS

LuminaFrame is a Next.js 14 application that helps brands transform raw product shots into production-ready visuals using Stability AI SDXL. It ships with subscription billing, monthly credit top-ups, admin tooling, and a marketing site ready for launch on Vercel.

## Features

- 🚀 **Next.js 14 App Router** with TypeScript, Tailwind CSS, and shadcn-inspired components.
- 🔐 **Clerk authentication** (email, SMS, Google) with automatic user provisioning and RBAC.
- 💳 **Stripe subscriptions** with webhooks that top up monthly credits and customer portal access.
- ☁️ **Cloudinary storage** for uploads and generated assets.
- 🧠 **Stability AI SDXL** adapter for text-to-image and image-to-image product renders.
- 🪙 **Credit ledger** with reservation, spend, and refund flows (default 5 credits per render).
- 🛠️ **Admin dashboard** to manage templates, users, jobs, and credit adjustments.
- 🧾 Marketing pages (hero, before/after slider, templates, pricing, FAQ) plus legal pages.

## Getting Started

### 1. Install dependencies

```bash
pnpm install
```

### 2. Generate Prisma client & run migrations

```bash
pnpm dlx prisma generate
pnpm dlx prisma migrate dev
```

### 3. Seed plans and templates

```bash
pnpm tsx scripts/seed.ts
```

### 4. Configure environment variables

Copy `.env.example` to `.env.local` and fill in credentials for Clerk, Stripe, Postgres, Cloudinary, and Stability AI.

### 5. Run the development server

```bash
pnpm dev
```

Visit [http://localhost:3000](http://localhost:3000) to view the marketing site. Authenticated routes under `/app` and `/admin` require a Clerk session.

## Stripe setup

1. Create Stripe products/prices for the Starter and Pro plans. Place the price IDs in `NEXT_PUBLIC_STRIPE_PRICE_STARTER` and `NEXT_PUBLIC_STRIPE_PRICE_PRO`.
2. Add a webhook endpoint in the Stripe dashboard pointing to `https://your-domain.com/api/stripe/webhook` (or `http://localhost:3000/api/stripe/webhook` in development using Stripe CLI).
3. Set `STRIPE_WEBHOOK_SECRET` to the signing secret from Stripe.
4. Use the billing page to trigger Checkout sessions and access the customer portal.

## Deployment

- Deploy to Vercel with the `NEXT_PUBLIC_SITE_URL` set to your production domain.
- Add required environment variables in the Vercel project settings.
- Provision a managed Postgres database and run migrations (`prisma migrate deploy`).
- Configure Clerk, Stripe, Cloudinary, and Stability AI credentials for production.

## Tech Stack

- Next.js 14 (App Router)
- TypeScript
- Tailwind CSS + custom shadcn-style components
- Prisma + PostgreSQL
- Clerk authentication
- Stripe billing
- Cloudinary asset storage
- Stability AI SDXL generation

## Scripts

- `pnpm dev` – start the local dev server.
- `pnpm build` – create a production build.
- `pnpm start` – run the production server.
- `pnpm seed` – run the Prisma seed script.

## Notes

- The generate API reserves credits before calling SDXL and refunds automatically on failure.
- Stripe `invoice.paid` events top up credits according to the subscribed plan.
- Admin users can adjust credits manually, create/update templates, and inspect recent jobs.
