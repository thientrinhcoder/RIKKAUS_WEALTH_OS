# Phase 1 — Freeze reporting rules and reconciled fixture

## Context

Feature #21 requires monthly totals that reconcile with entries, a net cash flow equal to income
minus expense, and passive income displayed under the correct asset. Issue #69 already fixed the
September 2026 catalog and issue #72 fixed the recurrence semantics, so this phase reuses both
instead of inventing new numbers.

## Requirements

- Lock the period-membership rule that assigns each entry to exactly one calendar month.
- Lock the net cash-flow definition and forbid any other adjustment.
- Lock the category-composition rule, the small-group threshold, and the donut eligibility limit
  from design guideline section 10.
- Lock the passive-income grouping rule and the treatment of income with no asset link.
- Lock the missing-exchange-rate rule so a partial month is never understated to zero.
- Author six consecutive months of entries, April to September 2026, and confirm September matches
  the issue #69 catalog exactly.

## Files

- Read: `RIKKAUS_WEALTH_OS_MVP_BACKBONE.md`, `docs/design-guidelines.md`,
  `docs/cash-flow-entry-catalog-crud-review.html`,
  `docs/recurring-cash-flow-schedule-expansion-review.html`.
- Write: `plans/260920-1436-issue-75-monthly-cash-flow-reports/plan.md`.

## Steps

1. Extract the sixteen September 2026 rows from the issue #69 fixture with category, amount,
   currency, recurrence and linked record.
2. Extend backwards through August, July, June, May and April with realistic variation, keeping
   the recurring series consistent with issue #72 cadence.
3. Make April negative so the negative-net presentation is reviewable, and keep June a quarter
   month so quarterly passive income appears more than once.
4. Record the six reporting rules and the passive-income share that the artifact must display.

## Validation

September 2026 totals derived from the entry array equal 180,000,000 income, 92,000,000 expense
and 88,000,000 net. Every other month's income minus expense equals the net recorded in the plan.

## Risk and rollback

Risk: fixture drift from the sibling artifacts. Mitigation: derive September from the issue #69
rows and compute every displayed total from the same entry array at runtime. Rollback is editing
the plan; no production impact.
