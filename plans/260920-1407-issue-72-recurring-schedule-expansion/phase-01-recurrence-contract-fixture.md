# Phase 1 — Freeze recurrence rules, boundary contract, and fixture

## Context

Feature #20 requires transparent expansion of monthly, quarterly, and yearly records with no
boundary double counting, occurrence-to-source traceability, and a respected optional end date.
Issue #69 already fixed the September 2026 catalog, so this phase reuses it instead of inventing
new numbers.

## Requirements

- Lock cadence semantics for monthly, quarterly, and yearly, each anchored on the start date.
- Lock the clamping rule for an anchor day that a target month does not contain.
- Lock inclusive start and inclusive end semantics.
- Lock the period-ownership rule that makes each occurrence count once.
- Lock the series-split rule used by edit-from-this-occurrence.
- Lock the six-series fixture and confirm it reconciles with the issue #69 totals.

## Files

- Read: `RIKKAUS_WEALTH_OS_MVP_BACKBONE.md`, `docs/design-guidelines.md`,
  `docs/cash-flow-entry-catalog-crud-review.html`.
- Write: `plans/260920-1407-issue-72-recurring-schedule-expansion/plan.md`.

## Steps

1. Extract the recurring rows from the issue #69 fixture and record amount, cadence, anchor, start,
   and end for each.
2. Add anchor day 31 and anchor 29/02 cases so clamping is reviewable.
3. Write the five boundary rules and the counts that demonstrate no double counting.
4. Record the edit-series scopes and mark the one Feature #20 does not own.

## Validation

September 2026 occurrences of the six series match the issue #69 catalog rows, and the income,
expense, and net totals still reconcile to 180,000,000, 92,000,000, and 88,000,000 VND.

## Risk and rollback

Risk: fixture drift from the sibling artifact. Mitigation: derive the series from the issue #69
rows rather than authoring new ones. Rollback: revert this plan directory.
