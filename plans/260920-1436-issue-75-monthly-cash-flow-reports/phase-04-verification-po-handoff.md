# Phase 4 — Verify and hand off to the Product Owner

## Context

Approval of this artifact authorizes UX/UI direction only. The handoff must make the reviewed
scope, the reconciliation evidence and the open contract questions explicit.

## Requirements

- Verify the artifact against the plan acceptance criteria at the five reviewed widths.
- Expose PO approve, request changes and reject controls per screen and per flow.
- State the simulated-data and design-only scope in the artifact.
- List the open questions that belong to Feature Contract #21 and Backend issue #77 rather than to
  this design.
- Record the verification evidence in the report path.

## Files

- Write: `plans/reports/design-260920-issue-75-po-review.md`.
- Read: `docs/monthly-cash-flow-reports-composition-review.html`.

## Steps

1. Walk the primary and secondary happy paths and each recovery path, recording the result.
2. Check every month's totals against the plan fixture table.
3. Inspect the five widths and the reduced-motion and no-JavaScript modes.
4. Write the report with scope, evidence, open questions and the approval boundary.

## Validation

All plan acceptance criteria are answered yes or recorded as an explicit open question. The report
states what approval does and does not certify.

## Risk and rollback

Risk: approval is read as certifying calculations or API behaviour. Mitigation: state the
authorization boundary in both the artifact and the report. Rollback is deleting the report.
