---
title: "Issue #51 asset catalog and common CRUD design"
description: "Create a polished, self-contained HTML review artifact for Product Owner approval of the MVP 1A asset catalog and common CRUD experience."
status: in-progress
priority: P1
effort: "3d"
issue: 51
branch: main
tags: [feature, design, frontend, accessibility]
blockedBy: [40, 43]
blocks: []
created: 2026-09-13
---

# Issue #51 asset catalog and common CRUD design

## Outcome

Deliver one high-fidelity, clickable, offline HTML artifact that lets the Product Owner review the asset catalog, all 11 categories, common create/detail/edit behavior, liquidity input, responsive layouts, and applicable recovery states without changing production code.

## Scope Challenge

- **Existing foundation:** Reuse the approved Quiet Heritage tokens, responsive shell, shared state anatomy, and review-board conventions from issue #36.
- **Requested scope:** Asset list, category picker, common form, asset detail, edit flow, liquidity input, annotations, and applicable states for issue #51.
- **Rejected additions:** Type-specific fields (#54), valuation mutation/history workflow (#57), active search/filter behavior (#99), and hardened delete/undo/linked-record consequences (#102). The artifact reserves the approved search/filter placement and shows a read-only valuation continuity boundary without implementing those later flows.
- **Complexity:** Three sequential phases and two final Design-owned artifacts; no new application modules or runtime dependencies.
- **Selected scope:** HOLD. The approved Design direction is a fixed project principle and is not a separate approval gate.

## Deliverables

- [`docs/asset-catalog-common-crud-review.html`](../../docs/asset-catalog-common-crud-review.html): self-contained, non-normative, design-only PO review artifact.
- [`plans/reports/design-260913-issue-51-po-review.md`](../reports/design-260913-issue-51-po-review.md): stateful PO decision and sibling-handoff record, created only after visual review.

## Phases

| Phase | Name | Status | Dependency | Outcome |
|---|---|---|---|---|
| 1 | [Freeze contract and reconciled fixture](./phase-01-contract-and-fixture-mapping.md) | Completed | None | Lock scope, screen map, field/category contract, states, and mock-data reconciliation. |
| 2 | [Build clickable review artifact](./phase-02-build-clickable-review-artifact.md) | Completed | Phase 1 | Produce the polished offline HTML with deterministic interactions and annotations. |
| 3 | [Verify visually and hand off to PO](./phase-03-visual-verification-and-po-handoff.md) | Pending | Phases 1-2 | Inspect target viewports, record evidence, and prepare PO decision capture. |

## Acceptance Criteria

- [x] The artifact covers all 11 canonical asset categories and the exact common required/optional fields from the MVP Backbone.
- [x] Current value is always paired with currency and valuation date; USD examples expose original amount, rate, converted VND value, and rate date.
- [x] Catalog, category selection, create, detail, metadata edit, and generic CRUD result states form complete issue-local clickable paths with safe back/close behavior.
- [x] Applicable default, loading, empty, partial, stale, request-error, validation, disabled/loading-submit, success, unsaved-change, unavailable, and generic destructive states are reviewable.
- [x] Mock records reconcile to 12,002,000,000 VND across the catalog, detail views, liquidity totals, and annotations.
- [ ] 360, 375, 768, 1024, and 1440px compositions preserve hierarchy, touch reach, safe areas, readable text, and zero horizontal page overflow.
- [ ] WCAG 2.2 AA expectations, keyboard operation, focus behavior, semantic structure, reduced motion, and large-text reflow are demonstrated or annotated.
- [x] The artifact clearly labels simulated behavior and does not modify `apps/mobile/**`, backend/API contracts, authentication, persistence, calculations, or later-feature behavior.
- [ ] PO can record approval, requested changes, or rejection by screen and flow.

## Dependencies and Authority

- Product scope: [`RIKKAUS_WEALTH_OS_MVP_BACKBONE.md`](../../RIKKAUS_WEALTH_OS_MVP_BACKBONE.md).
- Visual and interaction authority: [`docs/design-guidelines.md`](../../docs/design-guidelines.md).
- Approved shell evidence: [`docs/design-system-responsive-shell-review.html`](../../docs/design-system-responsive-shell-review.html).
- Issue #36 is approved. Before Phase 1 is frozen, confirm that the relevant identity/session decisions from #40 and money/currency/time decisions from #43 are stable enough to support the design fixture and unavailable-state copy.

## Red Team Review

### Session — 2026-09-13

- **Findings:** 20 raw findings, deduplicated to 9 material findings.
- **Disposition:** 9 accepted, 0 rejected. All accepted findings were backed by repository `file:line` evidence and did not reverse a user decision.
- **Applied:** Added #40/#43 preflight, reserved search/filter placement, separated metadata edit from append-only valuation continuity, made liquidity record-level traceable, clarified generic result feedback and unavailable copy, removed global-guideline edits, bounded sibling handoff, added state ownership, publication status, large-text, and landscape evidence.

### Whole-Plan Consistency Sweep

- Files reread: `plan.md` and all three phase files.
- Decision deltas checked: 9.
- Reconciled stale references: 12.
- Unresolved contradictions: 0.

## Validation Log

### Verification Results

- **Tier:** Standard, Fact Checker and Contract Verifier.
- **Claims checked:** 30.
- **Verified:** 30 | **Failed:** 0 | **Unverified:** 0.
- Verified file paths, issue ownership, category/field contract, responsive widths, accessibility requirements, design-only review rule, fixture arithmetic, and later-feature boundaries against repository sources.

<!-- slug: issue-51-asset-catalog-common-crud -->
