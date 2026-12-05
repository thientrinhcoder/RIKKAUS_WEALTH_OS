# Phase 4 — Verify and hand off to the Product Owner

Status: Complete · Depends on: Phases 1-3 · Owns: `plans/reports/design-260920-issue-78-po-review.md`

## Context

A design-only artifact has no test, lint, or compile gate. Its completion gate is Product Owner
visual acceptance, so the handoff must make approval, requested changes, and rejection recordable
and must name the questions this design cannot answer on its own.

## Requirements

- The artifact exposes approve, request changes, and reject controls per screen and per flow.
- Open questions for Feature Contract #22 are stated in the artifact, not decided by this design.
- A verification report records what was inspected, at which widths, and what remains open.
- The artifact states plainly that it uses simulated data and that approval authorizes UX and UI
  direction only.

## Steps

1. Add the Product Owner decision surface with per-screen and per-flow controls and a summary.
2. State the open questions: whether the horizon counts complete months or a rolling ninety days,
   whether the opening balance is cash only or cash plus term deposits, whether a liability
   maturity without a schedule should raise an obligation or stay excluded, whether the residual
   difference between a loan schedule and its linked entries should be reconciled at entry time,
   and which reference threshold the minimum-balance signal should use.
3. Perform the inspection pass at 360, 375, 768, 1024, and 1440px, keyboard-only, reduced motion,
   large text, and with JavaScript disabled.
4. Write the verification report to the reports path.

## Validation

The report is written only after the inspection pass and records observed behavior rather than
intended behavior. Any item that could not be verified is listed as open rather than claimed.

## Risk and rollback

Risk is reporting completion before inspection. Mitigation is that the report is the last artifact
written. Rollback is deleting the report and the artifact.
