# Phase 4 — Verify and hand off to the Product Owner

## Context

The artifact is the review evidence for issue #72, so the final phase records verification and
exposes an explicit decision surface.

## Requirements

- Confirm every observable acceptance criterion in `plan.md`.
- Expose approve, request changes, and reject controls per screen and per flow, held in the view
  session only.
- State that approval authorizes UX/UI direction only.
- List the open questions that Feature Contract #20 and Backend issue #74 must answer.
- Write the review report.

## Files

- Write: `docs/recurring-cash-flow-schedule-expansion-review.html`,
  `plans/reports/design-260920-issue-72-po-review.md`.

## Steps

1. Walk the acceptance criteria against the artifact and record the evidence.
2. Verify the boundary reconciliation counts against the rendered schedule.
3. Add the accessibility checklist and the PO decision controls.
4. Write the report and note the unresolved contract questions.

## Validation

Every acceptance criterion has recorded evidence, and the report names the remaining decisions
rather than assuming them.

## Risk and rollback

Risk: implying the design certifies calculations. Mitigation: explicit approval-scope statement.
Rollback: delete the report and the artifact.
