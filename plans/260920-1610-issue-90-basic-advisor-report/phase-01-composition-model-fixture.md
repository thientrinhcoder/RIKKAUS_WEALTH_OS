# Phase 1 — Composition model and reconciled fixture

Status: Complete

## Context

Issue #90 owns the composition layer, not the calculations. The three upstream design reviews
already publish evaluated findings: `docs/explainable-wealth-snapshot-insights-review.html` (six
snapshot insights), `docs/financial-health-indicators-insights-review.html` (five indicators and
six rules) and `docs/generic-financial-goals-templates-review.html` (six goals and their status).
Phase 1 turns those outputs into one declarative report fixture and fixes the grouping,
deduplication and priority rules before any pixel is drawn.

## Requirements

- Eighteen findings per scenario, each declared with source, rule code, rule label, observed
  metric, reference threshold, observation sentence, affected records, action, note and state.
- Four scenarios: `Cơ sở · 09/2026` as-of 19/09/2026, `Áp lực · 10/2026` as-of 19/10/2026,
  `Một phần · 09/2026`, and `Chưa có dữ liệu`.
- The stress scenario is a controlled variant of the approved baseline that preserves total assets
  at 12,002,000,000 VND through a recorded asset swap, so net worth stays 10,470,000,000 VND and
  the variant remains reconcilable against the baseline.
- Grouping, deduplication and priority behave as declared in `plan.md` and produce the same order
  on every render; nothing is random.
- No metric or threshold is invented. A gap in the upstream contract becomes an open question.

## Files

- `plans/260920-1610-issue-90-basic-advisor-report/plan.md`: reference.
- `docs/basic-advisor-rule-based-report-review.html`: create, fixture and composition functions.

## Steps

1. Transcribe the six snapshot insights, six rules and six goal statuses with their published
   values for the base scenario.
2. Define the stress variant as an explicit asset swap on 05/10/2026 plus the salary series ending
   30/09/2026, then recompute each affected share and status.
3. Define the partial scenario by removing the period's income records, and the empty scenario by
   removing all records.
4. Implement `group()`, `merge()` and `rank()` so the three groups, the merged suggestions and the
   `Ưu tiên` markers derive from the fixture rather than being written by hand.
5. Record the forecast opening-balance convention used by the stress scenario as a contract note.

## Validation

- Base scenario yields eight `Đang ổn` findings, ten `Cần chú ý` findings and ten suggestions.
- Stress scenario triggers all six health rules and demonstrates exactly one merged suggestion.
- Partial scenario leaves the income-dependent rules unevaluated and renders the completion block.
- Every displayed share recomputes from the records the same card names.

## Risk and rollback

Low. The artifact is additive documentation. Revert by deleting the new file.
