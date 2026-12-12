---
phase: 2
title: "Build the clickable HTML artifact"
status: pending
priority: P1
effort: "1.5d"
dependencies: [1]
---

# Phase 2: Build the clickable HTML artifact

## Objective

Build the self-contained Quiet Heritage review artifact with realistic catalog, form, detail,
link-selection, and edit interactions.

## Files

- Create: `docs/cash-flow-entry-catalog-crud-review.html`.
- Do not modify: `apps/mobile/**`, `services/api/**`, schemas, configuration, dependencies, or
  evergreen design guidelines.

## Tasks

1. Build the tokenized review shell, issue boundary, UX map, viewport controls, token reference,
   and persistent design-only notice.
2. Build the **Dòng tiền** catalog with period context, income/expense segmentation, search,
   basic filters, reconciled totals, and traceable rows.
3. Build the global **Thêm** sheet and issue-local entry points for **Thu nhập** and **Chi phí**.
4. Build a progressive quick-entry form with correct conditional recurrence fields, currency
   trace, optional link picker, validation, and reachable save action.
5. Build detail and edit views with schedule summary, linked-record context, notes, safe back
   behavior, and delete confirmation.
6. Wire deterministic happy paths, success feedback, and safe focus return with no remote assets
   or random outcomes.
7. Add fixture, contract, state, responsive, accessibility, and PO-decision sections that remain
   readable when JavaScript is unavailable.

## Verification

- Open directly from disk and complete both income and expense create/edit paths.
- Core scope, category, fixture, state, and PO review content remains visible without JavaScript.
- No required external request, local asset dependency, API call, storage, or telemetry exists.
- All displayed values use the one deterministic fixture and reconcile.

## Rollback

Delete the issue-scoped HTML file. No production rollback is required.

