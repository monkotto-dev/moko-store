# Moko Store

Curated boutique and architectural home-finishing storefront rooted in **Thongju, Imphal - 795003, Manipur**.

- **Live Preview:** [monkotto-dev.github.io/moko-store](https://monkotto-dev.github.io/moko-store/)
- **Architecture Decision Log:** [docs/adr/0001-mvp-architecture-and-supabase-graduation.md](./docs/adr/0001-mvp-architecture-and-supabase-graduation.md)

## Features (MVP)
- **Six Departments (18 SKUs):** Jewellery, Clothing, Home Finishing Hardware, Decorative Items, Handloom & Home Textiles, and Kitchenware & Tableware.
- **Catalog & Search:** Instant search (`Cmd/Ctrl + K`), category filters, INR price bands, availability toggle, sorting, and recently viewed tracking.
- **Product Detail View (PDP):** Finish/size variant swatches with live price deltas, contextual garment size guide / hardware fitting specs, and full-screen zoom inspection.
- **Shopping Bag & Wishlist:** Persistent slide-over drawers (`localStorage`), promo code support (`MOKO10` for 10% off), and free-shipping threshold tracker (`₹2,500`).
- **Demo INR Checkout & Orders:** Home delivery across all 28 Indian states & 8 Union Territories or free same-day **Thongju Local Pickup**, simulated UPI/Card/COD flow, printable receipts, and local order history.

## Getting Started

**Prerequisites:** Node.js 22+ and `pnpm`

```bash
pnpm install
pnpm dev
```

Open [http://localhost:3000](http://localhost:3000).

## Enabling Milestone 2 Supabase Persistence (Optional)

The storefront runs out of the box in local-only MVP mode. To persist orders, showroom inquiries, and newsletter signups in a dedicated Supabase PostgreSQL project:

1. Create a new Supabase project for `moko-store` and run [supabase/migrations/0001_moko_store_mvp.sql](./supabase/migrations/0001_moko_store_mvp.sql) in its SQL Editor.
2. Copy `.env.example` to `.env.local` and set `VITE_SUPABASE_URL` and `VITE_SUPABASE_ANON_KEY`.
3. For GitHub Pages deployments, add `VITE_SUPABASE_URL` and `VITE_SUPABASE_ANON_KEY` under **GitHub Repo Settings → Secrets and variables → Actions → Variables**.

## Scripts

| Command | Description |
| :--- | :--- |
| `pnpm dev` | Start Vite dev server on port 3000 |
| `pnpm typecheck` | Run TypeScript strict type checking (`tsc --noEmit`) |
| `pnpm lint` | Run ESLint static checks on `src/` |
| `pnpm test` | Run Vitest unit & component tests |
| `pnpm build` | Build production bundle into `dist/` |
| `pnpm verify` | Run full verification gate (`typecheck` + `lint` + `test` + `build`) |
