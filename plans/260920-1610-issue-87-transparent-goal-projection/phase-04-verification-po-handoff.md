# Phase 4 — Verify and hand off to the Product Owner

**Status:** Complete
**Depends on:** Phases 1-3

## Context

The completion gate for a design-only artifact is Product Owner visual acceptance, not a test or
build run. This phase records the verification evidence and builds the surface on which the
Product Owner records a decision.

## Files

- `docs/transparent-goal-projection-status-review.html`: extend.
- `plans/reports/design-260920-issue-87-po-review.md`: create.

## Requirements

1. The artifact carries per-screen and per-flow approve / request-changes / reject controls and a
   note field, with a summary control reporting how many decisions have been recorded.
2. The artifact states plainly that approval authorizes UX/UI direction only and does not certify
   schema, formula, API behavior, security, or implementation readiness.
3. Open questions are listed in the artifact and addressed to their owner rather than decided by
   this design. At minimum: the contribution-timing convention, the rounding policy, the
   expired-goal lifecycle labels, whether a goal whose date has passed should auto-extend, and
   the decimal precision of the expected return.
4. The handoff report names the delivered surface, what the design asserts, the frozen method, the
   verification evidence, the open questions and their owners, and the decision being requested.

## Steps

1. Build the review section: accessibility checklist, open questions, per-screen decisions, per-
   flow decisions, the approval-scope statement, the note field and the summary control.
2. Re-verify the full acceptance list in `plan.md` against the built artifact.
3. Write the handoff report in `plans/reports/`.

## Validation

- Every acceptance criterion in `plan.md` is checked against the built artifact, not against the
  intent to build it.
- The reconciliation table rendered by the artifact matches the Phase 1 figures.
- The file opens from disk with no network, and the page still reads with JavaScript disabled.
- The report links resolve to the artifact and the plan.

## Risk and rollback

Risk: recording decisions in the artifact could be mistaken for a durable record; the prototype
does not persist. Mitigation: the note field and the summary both state that decisions are not
saved and must be copied to issue #87. Rollback is deleting the report and the review section.
