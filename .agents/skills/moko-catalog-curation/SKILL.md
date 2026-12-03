---
name: moko-catalog-curation
description: >-
  Add, update, or price Moko Store products, variants, categories, and studio WebP
  photography in src/data/catalog.ts. Use when adding SKUs, adjusting INR pricing
  or variant deltas, or optimizing product images.
---

# Moko Store Catalog Curation

Follow this procedure whenever adding or editing catalog products, categories, or images in `c:\moko-store`.

## Rules
- **Currency & pricing:** Store prices as whole-integer INR in `priceInr` and optional `priceDeltaInr` on variants. Render all amounts through `formatInr` in `src/data/catalog.ts`.
- **SKU naming:** Follow `MK-<DEPT>-<NN>` (`JWL`, `CLT`, `HDW`, `DCR`, `TXT`, `KTC`).
- **Garment Size Guide trigger:** Only clothing items whose variants start with `Size ` (e.g., `Size S`, `Size M`) trigger the garment measurement table on PDP. Non-sized wraps/stoles must not use `Size ` labels.
- **Image budget:** Never commit raw JPEGs over 300 KB. Convert all product/hero photography to `.webp` (`quality=82`, max width `1600px` hero / `1200px` studio `4:3`, target `<= 160 KB` each) under `src/assets/images/`.

## Steps
1. Optimize any new image to `.webp` using `uv run --with pillow` (resize + WebP save) and place it in `src/assets/images/`.
2. Import the `.webp` asset statically in `src/data/catalog.ts` (never use external stock URLs).
3. Add or update the `Product` object in `PRODUCTS` with accurate `sku`, `category`, `priceInr`, `shortDescription`, `story`, `material`, `dimensions`, `care`, `origin`, `imageAlt`, and at least one `ProductVariant` with `swatchHex`.
4. Run `pnpm test src/data/catalog.test.ts` and `pnpm verify` to verify catalog integrity, types, lint, and production bundle.
