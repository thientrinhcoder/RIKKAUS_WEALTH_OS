---
phase: 1
title: "Contract and fixture mapping"
status: pending
priority: P1
dependencies: []
---

# Phase 1: Contract and fixture mapping

## Goal

Translate issue #57 and its authoritative dependencies into a bounded design contract before building the artifact.

## Files

- Read: `docs/design-guidelines.md`, `RIKKAUS_WEALTH_OS_MVP_BACKBONE.md`, `ARCHITECTURE_TECHNOLOGY_DECISIONS.md`.
- Read: `docs/asset-catalog-common-crud-review.html`, `docs/money-currency-time-primitives-review.html`.
- Modify: this plan directory only.

## Tasks

- [ ] Record the happy path, correction path, back paths, and modal boundaries.
- [ ] Define the field, state, responsive, accessibility, and ownership matrices.
- [ ] Reconcile one VND and one USD valuation sequence across detail, form, history, and success.
- [ ] Mark latest-ordering, correction linkage, and historical FX selection as pending shared-contract decisions rather than inventing behavior.
- [ ] Confirm the artifact is design-only and isolated from production code.

## Verification

- Every requirement maps to issue #57, parent #15, or an approved repository design/product contract.
- Fixture arithmetic is exact and every repeated value/date/rate agrees.

