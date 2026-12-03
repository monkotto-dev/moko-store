# AGENTS.md — Moko Store

Standing brief for coding agents working in `c:\moko-store`. Keep this file short and declarative; move detailed procedures to skills or docs behind context pointers.

## Stack & Commands
- Package manager: **pnpm** (never use npm/bun lockfiles).
- Dev server: `pnpm dev` (port 3000)
- Full verification gate (run before any commit/PR): `pnpm verify`
  - `pnpm typecheck` (`tsc --noEmit`, TypeScript `strict: true`)
  - `pnpm lint` (ESLint over `src/`)
  - `pnpm test` (Vitest + React Testing Library)
  - `pnpm build` (Vite production bundle -> `dist/`)

## Domain & Product Constraints
- **Brand & location:** Moko Store, Thongju, Imphal - 795003, Manipur, India.
- **Currency:** INR (`₹`) via `formatInr` in `src/data/catalog.ts`; free delivery >= `₹2,500`, standard shipping `₹180`, Thongju local pickup always `₹0`.
- **MVP boundary:** Client-side storefront persisting bag, wishlist, orders, and checkout contact draft in `localStorage`. Never store card numbers/CVVs in `localStorage`, and always keep the Demo Checkout disclosure visible until a real payment gateway is integrated.
- **Routing:** Hash-based routes (`#/`, `#/shop/:category`, `#/product/:id`, `#/checkout`, `#/showroom`, `#/orders`) handled in `src/context/StoreContext.tsx`.

## Code & UI Rules
- Validate all `localStorage` reads at runtime (`src/utils/storage.ts`); never trust raw `JSON.parse as T`.
- Associate every form input with `<label htmlFor>` + `id`, `aria-invalid`, and `aria-describedby` for errors.
- Modals and drawers must trap keyboard focus (`src/hooks/useFocusTrap.ts`), close on `Escape`, and lock body scroll.
- Keep `src/assets/images/` optimized in WebP; never add raw >300 KB JPEGs.
- GitHub repo: `monkotto-dev/moko-store` (repo-local Git author is `monkotto-dev`).

## Context Pointers
- Product types & entities: `src/types/store.ts`
- Catalog, INR pricing, & 28 States + 8 UTs list: `src/data/catalog.ts`
- Persistence seam (`localStorage` today, Supabase in Milestone 2): `src/services/storeRepository.ts`
- Checkout validation helpers: `src/utils/validation.ts`
- Global state & hash router: `src/context/StoreContext.tsx`
- Architecture decisions (ADRs): `docs/adr/`
