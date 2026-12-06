---
phase: 1
title: "Contract and fixture mapping"
status: completed
priority: P1
effort: "1h"
dependencies: []
---

# Phase 1: Contract and fixture mapping

## Goal

Lock the review-only scope, reconciled fixture, dashboard hierarchy, and traceability contract before styling the artifact.

## Context links

- `docs/design-guidelines.md`
- `RIKKAUS_WEALTH_OS_MVP_BACKBONE.md:185`
- `docs/asset-catalog-common-crud-review.html`
- `docs/asset-valuation-history-review.html`
- `docs/liability-catalog-schedules-collateral-review.html`

## Requirements

- Use total assets `12.002.000.000`, liabilities `1.532.000.000`, net worth `10.470.000.000`, debt/assets `12,8%`, and high liquidity `3.180.000.000`.
- Keep original USD amounts, rate `25.100 VND/USD`, rate date `12/09/2026`, valuation dates, and manual-entry provenance visible in traceability.
- Define chart partitions that sum exactly to their KPI totals.
- Map factual stale/upcoming cues, five largest assets, and upcoming liabilities to existing sibling records without mixing divergent fixtures.

## Files to create or modify

- Create through Phase 2: `docs/wealth-snapshot-dashboard-review.html`.
- Modify: this plan directory only for phase status.

## Steps

1. Declare a single fixture object inside the artifact and derive displayed totals from it for review consistency.
2. Document formula, rounding, grouping, tie-break, missing-data, freshness, and ownership-safe rules.
3. Define the screen inventory, interaction map, chart contract, state matrix, responsive matrix, and PO decisions.
4. Verify each visible total manually against the source rows before visual work.

## Verification

- Asset partitions sum to `12.002.000.000 VND`.
- Liability rows sum to `1.532.000.000 VND`.
- Net worth equals assets minus liabilities.
- Debt ratio displays one decimal while the trace shows its unrounded inputs.
- No missing or invalid amount is converted to zero.

## Risks and rollback

- Risk: sibling fixtures share totals but diverge on labels/dates. Mitigation: select one explicit source set and keep it internally consistent.
- Rollback: delete the new design artifact; no runtime contract or production code is touched.

## Todo

- [x] Freeze fixture and formulas.
- [x] Freeze interaction and state contracts.
- [x] Confirm scope exclusions.

## Success criteria

The artifact can be implemented without inventing business behavior or unresolved numeric assumptions.
