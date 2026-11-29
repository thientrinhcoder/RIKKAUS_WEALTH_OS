---
title: Epic 1 frontend aligned with private-banking refresh
date: 2026-11-28
summary: "Tokens, fonts, shell, identity and money primitives now match the refreshed review HTML; awaiting PO visual acceptance"
---

# Epic 1 frontend aligned with private-banking refresh

## What happened
Implemented plans/261128-1034-epic-1-design-refresh-alignment (phases 1-6) on branch
`design-refresh-alignment`, uncommitted. Guideline first, then tokens/fonts (Inter, Source Serif 4),
navy top bar with one-tap sign-out avatar (`/profile` removed), inset nav indicator, pinned `Thêm`,
status pills, loading status, copy fixes, USD decimal entry and the one-line rate string.
Gates: tsc, lint, 513 jest, web export, 4 Playwright smoke all pass. Screenshots before/after in
`plans/261128-1034-epic-1-design-refresh-alignment/evidence/`.

## Decisions
- `controlBorder #8C909A` failed 3:1 on canvas (2.91) and surfaceSubtle (2.76); PO chose `#858992`.
- Bronze now passes 4.5:1 on canvas; the contrast test keeps only the large-text floor (PO).
- Bottom-nav `Tài sản & Nợ` wraps to two lines at 360px instead of truncating (matches HTML).
- The form-kit boundary gate forbids currency rules, so `CurrencyField` got generic
  `allowDecimal`/`maxFractionDigits`, with `currencyInputOptions()` in `@/money`.
- A "." converts to the decimal mark only on paste. Treating a typed "." that way broke Vietnamese
  grouping as the user typed (`1.` became `1,`).

## Gotchas
- Metro on the external volume does not see file edits; restart the dev server before each
  screenshot round.
- Mocked API responses in Playwright need CORS headers, or the app reads them as network failure.

## Next steps
- PO visual acceptance of `evidence/after/`.
- iOS simulator check of the fonts and the light status bar.
- Typed "." in USD fields (e.g. a US-region keypad) is still read as a grouping mark.

> Historical work record — not durable authority. Prefer docs/specs/ADRs for current decisions.
