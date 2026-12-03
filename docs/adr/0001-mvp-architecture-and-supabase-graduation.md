# ADR-0001: MVP Client Architecture & Milestone 2 Backend Direction

- **Status:** Accepted
- **Date:** 2026-12-03
- **Decider:** Project CTO

## Context
Moko Store is an INR boutique and architectural home-finishing storefront serving Thongju, Imphal - 795003 and pan-India shoppers. The immediate priority is shipping a fast, reliable, accessible MVP with zero infrastructure overhead while keeping a clean upgrade path to real orders, inventory, and payments.

## Decision
1. **Stay client-first for Milestone 1 (MVP):** Keep guest checkout with `localStorage` persistence behind `src/services/storeRepository.ts` and a visible Demo Checkout disclosure. Defer user accounts, Stripe, and Cloudflare until real order flow validates demand.
2. **Enforce deterministic CI on every push and PR:** Run `pnpm verify` (`typecheck`, `lint`, `test`, `build`) via `.github/workflows/verify.yml`.
3. **Target Supabase (PostgreSQL) for Milestone 2:** E-commerce entities (products, finish/size variants, stock counts, orders, line items, showroom inquiries) are inherently relational. Supabase provides SQL integrity, Row-Level Security, and zero-cost MVP hosting when we swap `src/services/storeRepository.ts` from `localStorage` to API calls.
4. **Target India-native payments for Milestone 2:** Prioritize UPI + RuPay + COD (e.g., Razorpay or Cashfree) over card-only gateways when enabling live payments.

## Consequences
- UI components depend on `storeRepository` rather than raw `localStorage` calls, isolating future backend migration to one module.
- No login wall blocks conversion during early Imphal customer validation.
- Every PR and push to `main` is gated by automated TypeScript, ESLint, Vitest, and Vite build checks.
