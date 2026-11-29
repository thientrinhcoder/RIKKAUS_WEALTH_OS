---
phase: 2
title: "Build clickable review artifact"
status: completed
priority: P1
effort: "2d"
dependencies: [1]
---

# Phase 2: Build clickable review artifact

## Goal

Create a polished, self-contained HTML prototype that lets the Product Owner experience and inspect every issue #51 screen, state, and responsive behavior.

## Context Links

- [`plan.md`](./plan.md)
- [`phase-01-contract-and-fixture-mapping.md`](./phase-01-contract-and-fixture-mapping.md)
- [`docs/design-guidelines.md`](../../docs/design-guidelines.md)
- [`docs/design-system-responsive-shell-review.html`](../../docs/design-system-responsive-shell-review.html)

## Files to Create or Modify

- Create: `docs/asset-catalog-common-crud-review.html`.
- Do not modify: `apps/mobile/**`, `services/api/**`, configuration, schemas, or runtime dependencies.

## Requirements

- Use inline CSS and JavaScript only; the file must work offline with no missing assets or services.
- Consume the approved Quiet Heritage roles, typography, spacing, radii, focus, elevation, and responsive shell behavior.
- Keep functional UI in IBM Plex Sans fallback stacks; restrict Noto Serif Display to the review title or approved heritage moment.
- Use one consistent inline SVG icon family and 1.8–2px stroke weight; no emoji or decorative wealth clichés.
- Present a visible design-review notice, simulated-data notice, issue coverage map, state matrix, responsive matrix, and PO checklist.
- Keep current financial values immediately readable; use tabular numerals and absolute dates.
- Use deterministic state switches, not random delays or hidden gestures.

## Interaction Architecture

1. The review index selects a viewport, screen, specimen state, and annotated flow.
2. The approved shell keeps **Tài sản & Nợ** selected, preserves five primary destination labels/order, and reserves visible search/filter placement with a clear #99 ownership annotation rather than active behavior.
3. **Thêm** opens the shared action sheet; choosing **Tài sản** opens the category picker.
4. Selecting a category opens the common form with no liquidity answer preselected.
5. Form blur and submit demonstrate inline validation, multi-error summary, first-invalid focus, loading submit, preserved request-error input, and success.
6. Catalog rows open detail; detail exposes current value, original USD/rate/date where relevant, valuation freshness, common metadata, metadata edit, and a read-only continuity preview.
7. Metadata edit reuses applicable common fields but keeps current value read-only. A distinct **Cập nhật định giá** continuity action explains that changes append a valuation record and that the complete flow belongs to #57.
8. Overflow delete opens only a generic destructive confirmation specimen and is annotated as incomplete until #102.

## Layout and State Composition

- 360/375px: bottom navigation, one-column rows, full-screen forms, stacked liquidity options, and sticky save above safe area/keyboard.
- 768–1023px: navigation rail and optional two-column comparison.
- 1024px+: left sidebar, bounded content, optional list-plus-detail composition, and forms capped at 640–720px.
- Catalog states: default, loading, empty, partial conversion, stale, request error.
- Form states: pristine, blur error, multi-error, disabled/loading submit, preserved request error, success, unsaved change.
- Detail states: normal, USD conversion trace, stale, partial, and the exact non-enumerating unavailable target “Không thể mở mục này” with a safe return.
- Generic destructive states: confirm, cancel/focus return, loading, success.

## Tasks and Steps

1. Build the tokenized document shell, skip link, review navigation, and responsive preview frame.
2. Build the reconciled catalog and 11-category picker with semantic buttons/radios and visible focus states.
3. Build progressive common create and metadata-edit forms using persistent labels, fieldsets, helpers, and error associations; never present current-value overwrite as an edit operation.
4. Build detail and traceability views around a single audit spine: value, currency, exchange rate, valuation date, liquidity, and source note.
5. Add deterministic dialogs/sheets, safe focus return, state controls, live-region feedback, and reduced-motion handling.
6. Add scope, Section 16 coverage/exclusion, component/state ownership, viewport, accessibility, fixture-reconciliation, and PO-decision sections.
7. Run the frontend-design self-review checks: banned copy, no visible em dash, interaction states, touch targets, contrast, tokens, spacing scale, layout, and 375px overflow.

## Todo

- [x] Build the review/document shell and responsive navigation specimen.
- [x] Build catalog, category picker, common form, detail, and edit views.
- [x] Wire happy paths, recovery paths, dialogs, sheets, and deterministic state controls.
- [x] Add annotations, matrices, reconciliation evidence, and PO checklist.
- [x] Complete the mandatory frontend-design self-review gate.

## Verification

- Open the HTML without a server and complete each documented path using pointer and keyboard input.
- Disable JavaScript and confirm core content, scope, fixtures, and matrices remain readable.
- Confirm there are no external network requests or local asset dependencies.
- Mechanically inspect visible copy for banned terms and em dashes; inspect CSS for raw black/white, `transition: all`, off-scale spacing, and un-tokenized values.

## Success Criteria

- Every planned screen and state is reachable without dead ends.
- All 11 category records, totals, conversion traces, and liquidity totals reconcile.
- The artifact remains clearly design-only and cannot be mistaken for production frontend implementation.

## Risk Assessment

- **Single-file complexity:** Large inline content may become hard to review. Mitigation: use one small view/state controller and repeated semantic patterns without creating a production component framework.
- **False interactivity:** Controls might imply unowned behavior. Mitigation: label simulated transitions and later-feature boundaries beside the relevant specimen.
- **Accessibility regression:** Dialog focus or sticky actions may obscure content. Mitigation: native dialog semantics, focus restoration, safe-area padding, keyboard viewport checks, and reduced motion.

## Rollback

Remove the new HTML file. No production application, contract, schema, or configuration rollback is required.
