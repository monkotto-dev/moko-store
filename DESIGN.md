# DESIGN.md — Moko Store Visual & UX Direction

Source of truth for visual craft, copy tone, accessibility, and responsive layout across `c:\moko-store`.

## 1. Brand Identity & Aesthetic Direction
- **Identity:** Moko Store — Curated Boutique & Architectural Home Finishing, anchored in **Thongju, Imphal - 795003, Manipur**.
- **Mood:** Warm architectural gallery. Tactile solid brass hardware, Manipuri handloom textiles, stoneware vessels, and gold filigree jewellery presented with calm daylight breathing room—never loud e-commerce discount clutter.
- **Anti-Slop Guardrails:** No rainbow gradients, no floating pill-badge spam, no fake countdown timers, no stock-photo placeholders, no ungrounded glassmorphism cards on light backgrounds.

## 2. Color Palette (60-30-10 Discipline)
- **60% Neutral Canvas:**
  - `--color-cream: #F6F3EC` (page canvas)
  - `--color-alabaster: #EFEAE0` (subtle surface bands, image frames)
  - `--color-ivory: #FBF9F5` (elevated cards, drawers, form panels)
- **30% Structural Ink & Hairlines:**
  - `--color-charcoal: #1C1B19` (primary text, primary CTAs, dark editorial bands)
  - `--color-graphite: #32302C` (CTA hover, secondary strong text)
  - `--color-stone-ink: #625D55` (secondary copy — >= 5.5:1 on `#F6F3EC` and `#FBF9F5`)
  - Hairline borders: `rgba(28, 27, 25, 0.10–0.18)`
- **10% Focused Accent & Semantic States:**
  - `--color-brass: #9A7B3E` (focus rings, hairline indicators, progress bars, non-text icons)
  - `--color-brass-dark: #7D612D` (accent text on light cream/ivory — >= 4.9:1 WCAG AA contrast)
  - `--color-brass-light: #C9AF79` / `#E2CCA0` (accent text on dark `#1C1B19` surfaces only)
  - Success ink: `#2D5E2A` · Error ink: `#9E2B20`

## 3. Typography & Hierarchy
- **Display & Wordmark:** `Cormorant Garamond` (weights 400–600, `text-wrap: balance` on headings).
- **UI & Body Prose:** `Plus Jakarta Sans` (14px–16px body, crisp single-line nav controls).
- **Prices, SKUs & Specs:** `JetBrains Mono` with `.tabular-nums` (`font-variant-numeric: tabular-nums`) so every `₹` amount, SKU, and measurement aligns vertically.

## 4. Layout, Motion & Interaction Rules
- **Container:** `max-w-[1360px]` with responsive padding (`px-4 sm:px-6 lg:px-10`).
- **Top Bar Contract:** Strict single-row 3-zone sticky header (`Moko Store` wordmark | 4 single-line links | Search, Wishlist, Bag).
- **Cards:** Uniform `4:3` studio frames, clean typographic dot separators (`Department · Note`) instead of boxed pills, subtle hover lift (`-translate-y-0.5`), and accessible `>= 36px` variant swatch hit targets.
- **Motion:** Restrained `150ms–300ms` easing on `transform`, `opacity`, and `colors` only; full `prefers-reduced-motion` support in `src/index.css`.
- **Mobile (`375px`):** Zero horizontal overflow (`overflow-x: clip`), `>= 44px` primary button height (`h-11`/`h-12`), sticky PDP buy bar capped under `64px`, and Toast positioned above the sticky buy bar (`bottom-20 lg:bottom-5`).
- **Copy Register:** Plain, warm, grounded in craft and materials (solid C36000 brass, pit-loom mulberry silk, kiln-fired stoneware). Avoid empty hype ("revolutionary", "world-class", "elevate your lifestyle").
