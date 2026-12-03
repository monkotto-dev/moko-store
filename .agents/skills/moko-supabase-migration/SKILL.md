---
name: moko-supabase-migration
description: >-
  Author, apply, and security-verify PostgreSQL migrations and RLS policies for
  the Moko Store Supabase project (yxxkrimxdovmyubmokzp). Use when changing order,
  inquiry, newsletter, or future inventory database schemas.
---

# Moko Store Supabase Migration Runbook

## Safety & Isolation Rules
- **Target project ONLY:** `moko-store` (`yxxkrimxdovmyubmokzp`, region `ap-northeast-1`). Never run DDL or queries against any other Supabase organization or project.
- **Zero card/CVV persistence:** Never create columns for card numbers, expiry, or CVV. Only masked summaries (`payment_detail_label`, e.g. `Card ending •••• 4242`) are allowed.
- **Strict RLS:** Enable Row-Level Security on every table in `public`. Guest (`anon`) traffic must be `INSERT`-only or via validated `SECURITY DEFINER` RPCs with `set search_path = public`. Never grant public `SELECT` on customer PII (`orders`, `order_items`, `showroom_inquiries`, `newsletter_subscribers`).
- **Hermetic tests:** Keep `vitest.config.ts` env overrides (`VITE_SUPABASE_URL: ''`) intact so unit tests never send live traffic to Supabase.

## Steps
1. Create a numbered migration file in `supabase/migrations/NNNN_<slug>.sql` with idempotent DDL (`if not exists`, `create or replace`).
2. Update `src/services/supabaseClient.ts` and `src/services/storeRepository.ts` if request/RPC contracts changed, keeping UI components decoupled from direct REST calls.
3. Add or update unit tests in `src/services/supabaseClient.test.ts`.
4. Apply the migration to `yxxkrimxdovmyubmokzp` via the `supabase` MCP (`apply_migration` / `execute_sql`) and reload PostgREST schema (`NOTIFY pgrst, 'reload schema';`).
5. Run a live smoke test with the public `anon` key confirming:
   - Authorized guest writes return `200`/`201`.
   - Guest `GET` on every PII table returns `[]` or `401`/`403`.
   - Clean up smoke-test rows immediately after verification.
6. Run `pnpm verify` before committing.
