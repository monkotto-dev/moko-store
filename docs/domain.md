# Domain Docs

How engineering skills consume Moko Store's domain documentation before editing code.

## Before exploring, read these
- **`docs/GLOSSARY.md`** — canonical domain vocabulary.
- **`DESIGN.md`** — visual direction, palette, typography, and mobile/accessibility constraints.
- **`docs/adr/`** — architecture decision records touching the area you are changing.

## Vocabulary discipline
Use exact terms from `docs/GLOSSARY.md` in component names, tests, issues, and commits (e.g. **Department**, **Bag**, **Thongju Pickup**, **Repository Seam**). Do not drift to avoided synonyms.

## Flag ADR conflicts
If a proposed change contradicts an existing ADR (for example, adding a live payment gateway or changing from Supabase), surface it explicitly before coding:

> _Contradicts ADR-0001 — worth reopening because…_
