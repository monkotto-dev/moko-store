# AGENTS.md — Moko Store

Standing brief for coding agents working in `c:\moko-store`. Keep this file short and declarative; move detailed procedures to `.agents/skills/` or `docs/` behind context pointers.

## Stack & Commands
- Package manager: **pnpm** (never use npm/bun lockfiles).
- Dev server: `pnpm dev` (port 3000)
- Full verification gate (run before any commit/PR): `pnpm verify`
  - `pnpm typecheck` (`tsc --noEmit`, TypeScript `strict: true`)
  - `pnpm lint` (ESLint over `src/`)
  - `pnpm test` (Vitest + React Testing Library — hermetic via `vitest.config.ts`)
  - `pnpm build` (Vite production bundle -> `dist/`)

## Domain & Product Constraints
- **Brand & location:** Moko Store, Thongju, Imphal - 795003, Manipur, India.
- **Currency:** INR (`₹`) via `formatInr` in `src/data/catalog.ts`; free delivery >= `₹2,500`, standard shipping `₹180`, Thongju local pickup always `₹0`.
- **Persistence & checkout boundary:** Local-first `localStorage` + optional Supabase sync (`src/services/storeRepository.ts`). Never store card numbers/CVVs in `localStorage` or Supabase, and keep the Demo Checkout disclosure visible until a live payment gateway is integrated.
- **Routing:** Hash-based routes (`#/`, `#/shop/:category`, `#/product/:id`, `#/checkout`, `#/showroom`, `#/orders`).

## Code & UI Rules
- Validate all `localStorage` reads at runtime (`src/utils/storage.ts`); never trust raw `JSON.parse as T`.
- Associate every form input with `<label htmlFor>` + `id`, `aria-invalid`, and `aria-describedby` for errors.
- Modals and drawers must trap keyboard focus (`src/hooks/useFocusTrap.ts`), close on `Escape`, and lock body scroll.
- Keep `src/assets/images/` optimized in WebP (`<= 160 KB` target); never commit raw >300 KB JPEGs.
- GitHub repo: `monkotto-dev/moko-store` (repo-local Git author is `monkotto-dev`).

## Context Pointers
- Visual & UX direction: `DESIGN.md`
- Domain glossary, conventions & ADRs: `docs/GLOSSARY.md`, `docs/domain.md`, `docs/adr/`
- Issue tracker & triage labels: `docs/issue-tracker.md`, `docs/triage-labels.md`
- Project & engineering skills (on-demand): `.agents/skills/` (`moko-catalog-curation`, `moko-supabase-migration`, `grill-with-docs`, `improve-codebase-architecture`, `codebase-design`, `tdd`, `code-review`, `writing-for-agents`, `retro`)
- Core seams: `src/types/store.ts`, `src/data/catalog.ts`, `src/services/storeRepository.ts`, `src/utils/validation.ts`

<!-- antislop:start -->
## antislop
For UI, copy, accessibility, mobile layout, or code comment work, follow `DESIGN.md` alongside the installed `antislop` plugin skills (`antislop`, `antislop-ui`, `antislop-copywriting`, `antislop-human`, `antislop-layoutmobile`, `antislop-code`).
<!-- antislop:end -->
