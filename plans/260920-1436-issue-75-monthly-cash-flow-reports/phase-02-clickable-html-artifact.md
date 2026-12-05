# Phase 2 — Build the clickable HTML artifact

## Context

The Product Owner needs to experience period selection, comparison, composition, passive income
and drill-down as one coherent surface, inside the approved five-destination shell and the visual
language already used by the sibling review artifacts.

## Requirements

- Reuse the approved token block, shell, typography and component patterns from the sibling
  artifacts so the artifacts read as one system.
- Build the review sections: issue boundary and UX map, token and component reference, the
  clickable prototype, the reconciliation rules, the state and responsive matrix, and the PO
  decision surface.
- Build the prototype views: monthly report, composition, category detail, entry trace and passive
  income, connected without dead ends.
- Draw the six-month comparison, the composition bars and the optional donut as inline SVG with no
  remote dependency.
- Derive every displayed total, share and count from the single entry array.

## Files

- Write: `docs/monthly-cash-flow-reports-composition-review.html`.

## Steps

1. Port the shared token block, shell and component CSS, then add only the chart and report
   patterns this issue needs.
2. Encode the phase 1 fixture as one entry array plus category and asset lookup tables.
3. Build the aggregation helpers that produce month totals, category groups and passive-income
   groups from that array.
4. Build the five prototype views and the period control, wiring each chart segment and category
   row to its drill-down target.
5. Build the reconciliation tables from the same helpers so the written evidence cannot drift.

## Validation

Open the file from disk with no network. The primary happy path completes: select a month, read
the KPIs, open expense composition, open the largest group, open one entry, trace it, return.
Visible totals match the plan table for every month.

## Risk and rollback

Risk: chart code grows into production abstractions. Mitigation: keep one small render helper per
chart and repeat semantic markup instead of building a component layer. Rollback is deleting the
artifact.
