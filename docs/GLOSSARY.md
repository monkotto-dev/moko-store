# Moko Store — Domain Glossary

Canonical vocabulary for Moko Store (`c:\moko-store`). Use these exact terms in code, issues, tests, and PRs.

| Term | Meaning | Avoid |
| :--- | :--- | :--- |
| **Department** | One of the 6 top-level storefront categories (`jewellery`, `clothing`, `hardware`, `decor`, `textiles`, `kitchenware`). | "section", "aisle" |
| **SKU** | Unique product code formatted `MK-<DEPT>-<NN>` (e.g., `MK-HDW-01`). | "item code", "part number" |
| **Variant Delta** | Optional `priceDeltaInr` adjustment added to a product's base `priceInr` when selecting a finish or size variant. | "surcharge", "modifier" |
| **Bag** | Active shopping cart (`BagItem[]` keyed by `${productId}::${variantId}`). | "basket", "trolley" |
| **Thongju Pickup** | Free (`₹0`) same-day local store pickup fulfillment mode at `Thongju, Imphal - 795003, Manipur`. | "curbside", "click-and-collect" |
| **Demo Checkout** | Current MVP checkout flow where payment processing (UPI/Card/COD) is simulated and disclosed to shoppers; orders persist locally and sync to Supabase when configured. | "live payment", "Stripe checkout" |
| **Repository Seam** | `src/services/storeRepository.ts` — the single persistence boundary decoupling UI components from `localStorage` and Supabase REST/RPC calls. | calling `localStorage` directly in views |
| **Smart Image Framing** | Using `imageObjectPosition` and `imageScale` on shared studio WebP assets inside `SmartImage.tsx` so sibling SKUs focus cleanly without conflicting with hover zoom. | inline `style={{ transform }}` on hover containers |
