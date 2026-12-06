# Phase 4 — Verify and hand off to the Product Owner

Status: Complete

## Context

Approval is the completion gate for a design-only deliverable. Phase 4 records the verification
evidence, exposes the decision surface inside the artifact, and states plainly what approval does
and does not authorize.

## Requirements

- Per-screen and per-flow approve, request changes, or reject controls inside the artifact.
- A visible statement that the data and behavior are simulated and the scope is design only.
- An open-questions list addressed to the Feature Contract and to sibling issues #85 and #86,
  rather than decisions taken by this design.
- A verification report at `plans/reports/design-260920-issue-84-po-review.md`.

## Files

- `docs/generic-financial-goals-templates-review.html`: extend.
- `plans/reports/design-260920-issue-84-po-review.md`: create.

## Steps

1. Add the PO decision section with per-screen and per-flow controls and a free-text note field.
2. Add the scope statement: approval authorizes UX/UI direction only, not schema, calculation,
   API, security or implementation readiness.
3. List the open questions, each naming its owner.
4. Re-verify the fixture reconciliation and the acceptance criteria in `plan.md`.
5. Write the verification report with what was checked, at which widths, and what remains open.
6. Update plan and phase statuses.

## Validation

- Every acceptance criterion in `plan.md` is checked against the built artifact.
- The artifact opens offline and every documented flow completes from its start state.
- The report states the verification method and the unresolved questions.

## Risk and rollback

Risk: approval is read as certifying the calculation. Mitigation: the scope statement appears both
in the artifact and in the report. Rollback is deleting the report and the artifact.
