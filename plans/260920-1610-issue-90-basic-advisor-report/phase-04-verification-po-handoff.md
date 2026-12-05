# Phase 4 — Verification and Product Owner handoff

Status: Complete

## Context

The artifact is the deliverable, so its own review gate has to be satisfied inside the file before
the issue is handed back.

## Requirements

- Reconciliation section proving every figure against its named source records and against the
  approved baseline fixture.
- Accessibility checklist covering contrast, focus order, heading order, text scaling, reduced
  motion and screen-reader alternatives.
- A Product Owner decision recorder: approve, request change or reject, per screen and per flow,
  with a copyable summary.
- Open questions for the Feature #26 contract listed explicitly rather than resolved unilaterally.
- Issue #90 updated with the deliverable path and the open questions.

## Files

- `docs/basic-advisor-rule-based-report-review.html`: extend.
- GitHub issue #90: comment.

## Steps

1. Recompute every share and total in the artifact and record them in the reconciliation table.
2. Complete the accessibility checklist and fix anything it exposes.
3. Build the decision recorder and the copyable summary.
4. Collect the open questions raised during phases 1 to 3.
5. Report the result and hand off on the issue.

## Validation

- Every reconciliation row recomputes correctly.
- The decision recorder produces a complete summary from an empty start.
- The file opens offline with no console error.

## Risk and rollback

Low. Documentation and one issue comment.
