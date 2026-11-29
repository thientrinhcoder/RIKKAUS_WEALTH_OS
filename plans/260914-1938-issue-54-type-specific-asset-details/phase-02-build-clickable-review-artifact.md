---
phase: 2
title: "Build clickable review artifact"
status: done
priority: P1
effort: "1d"
dependencies: [1]
---

# Phase 2: Build clickable review artifact

## Goal

Create the self-contained offline HTML artifact that demonstrates type-specific asset details in the approved Quiet Heritage review-board style.

## Context Links

- [`plan.md`](./plan.md)
- [`phase-01-field-contract-and-fixtures.md`](./phase-01-field-contract-and-fixtures.md)
- [`docs/design-guidelines.md`](../../docs/design-guidelines.md)
- [`docs/asset-catalog-common-crud-review.html`](../../docs/asset-catalog-common-crud-review.html)

## Files to Create or Modify

- Create: `docs/type-specific-asset-details-review.html`.
- Do not modify: `docs/asset-catalog-common-crud-review.html`, `apps/mobile/**`, `services/api/**`, migrations, schemas, configuration, dependencies, or design-system source files.

## Requirements

- Use inline CSS and JavaScript only; the file must open offline with no server and no external network or asset dependencies.
- Reuse #51's review-board anatomy: design-only notice, scope map, responsive viewport selector, clickable prototype, fixture notes, state/accessibility matrix, and PO checklist.
- Use Quiet Heritage roles, warm light canvas, white data surfaces, deep ink, restrained borders, deep teal actions, tabular numerals, and visible focus.
- Show type-specific sections through progressive disclosure after the category is known.
- Demonstrate that omission is valid with a save/success/detail path where the section is collapsed or left blank.
- Keep current value, currency, valuation date, and liquidity as the common contract. Type-specific details add context; they do not drive calculations.

## Interaction Architecture

1. Reviewer selects a target viewport: 360, 375, 768, 1024, or 1440.
2. Reviewer selects a specimen category or asset.
3. The common #51 form section appears first.
4. A category-aware optional section appears only when useful:
   - Securities/funds/bonds: instrument-oriented fields.
   - Term deposit: rate/yield only.
   - Non-instrument categories: no type-specific section, with a short rationale.
5. Optional fields accept blank values. If populated with invalid text or negative values, errors are local to that optional field and do not invalidate blank omission.
6. Detail view displays only entered type-specific values and labels missing optional details as not provided, not erroneous.
7. State controls let the PO inspect partial entry, omitted success, malformed optional value, preserved request error, disabled/loading submit, success, unavailable target, and out-of-scope calculation warnings.

## Layout and State Composition

- 360/375px: bottom navigation, single column, sticky action above safe area, progressive details as collapsible sections, no horizontal page overflow.
- 768px: navigation rail and side-by-side comparison where it helps compare "shown" vs "omitted".
- 1024/1440px: sidebar shell, bounded form width, table/detail comparison without stretching inputs.
- Accessibility: semantic fieldsets, persistent labels, inline errors, multi-error summary only when useful, focus on route/screen change, focus return for sheets/dialogs, polite live-region feedback, and reduced-motion support.

## Tasks and Steps

1. Build the document shell, tokenized CSS, skip link, viewport controls, and design-only notices.
2. Build the category matrix and specimen selector with clear #51/#54/#57/#99/#102 boundaries.
3. Build the common form context and category-aware optional sections.
4. Wire deterministic interactions for expand/collapse, category switching, omitted success, invalid optional values, request error, success, and detail review.
5. Add "manual entry only" and "not calculated" annotations beside price/rate fields and detail summaries.
6. Add responsive, accessibility, scope, and PO-decision sections.
7. Run a source-level sanity check for external requests and forbidden claims before visual review.

## Verification

- Open the HTML directly in a browser and complete the listed flows.
- Disable JavaScript and confirm scope, matrix, fixtures, and PO checklist remain readable.
- Inspect the source for `http`, `fetch`, external fonts/assets, market/API claims, automatic-calculation claims, and required type-specific fields.
- Confirm all interactive targets are at least 44px, focus is visible, and long Vietnamese labels wrap instead of clipping.

## Success Criteria

- Every useful category reveals the right optional fields.
- Every non-useful category omits the fields with clear rationale.
- Blank optional type-specific fields are accepted and shown as intentionally omitted.
- The artifact is clearly design-only and cannot be mistaken for production implementation.

## Risk Assessment

- **Large single file:** The artifact can become unwieldy. Mitigation: use small deterministic state handlers and keep explanatory matrices compact.
- **Optional validation confusion:** Users may think blank optional fields failed validation. Mitigation: validation only fires for malformed entered values, not blanks.
- **Responsive clipping:** Financial labels and Vietnamese copy may overflow. Mitigation: verify 360/375 first and prefer wrapping over truncation.

## Rollback

Delete `docs/type-specific-asset-details-review.html`. No production files or shared contracts need rollback.
