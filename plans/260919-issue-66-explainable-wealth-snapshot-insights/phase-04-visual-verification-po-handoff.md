---
phase: 4
title: "Visual verification and PO handoff"
status: pending
priority: P1
effort: "0.25d"
dependencies: [phase-01-evidence-contract-and-fixture, phase-02-clickable-insight-artifact, phase-03-states-accessibility-responsive]
---

# Phase 4: Visual verification and PO handoff

## Goal

Record visual evidence and hand a decision-ready artifact to the Product Owner.

## Repository Rule

This is a design-only self-contained HTML artifact. Skip code-reviewer, tester,
lint, typecheck, build, and source-code verification gates. Verify by opening the
HTML and visually checking layouts, states, interactions, and design direction.
Product Owner visual acceptance remains the completion gate.

## Files

- Inspect: `docs/explainable-wealth-snapshot-insights-review.html`.
- Create: `plans/reports/design-260919-issue-66-po-review.md`.

## Tasks

- [ ] Record screen/flow coverage and confirm there are no dead-end paths.
- [ ] Record fixture reconciliation: assets, liabilities, net worth, debt-to-asset,
      USD conversion, and per-insight metric/source consistency.
- [ ] Record all six insight-rule details and the no-insight state.
- [ ] Record empty, loading, error, partial, stale, resolved, and ownership-safe
      unavailable evidence.
- [ ] Record visual checks at 360, 375, 768, 1024, and 1440px.
- [ ] Record keyboard, focus return, reduced motion, large text, source-link, and
      no-JavaScript observations.
- [ ] Add a Product Owner decision checklist with approve, request changes, and
      reject outcomes by screen and flow.

## Success Criteria

- The artifact opens locally and the intended flows have no dead ends.
- Every insight is traceable from card to detail to source evidence.
- The no-insight state is clear, neutral, and non-advisory.
- State and ownership boundaries are visible and do not imply inaccessible-record
  enumeration.
- Approval scope is explicitly UX/UI only and does not certify API, calculation,
  security, ownership, or production readiness.

## Risk and Rollback

Medium risk: PO approval could be interpreted as backend rule approval. Mitigation:
the handoff report must repeat public contract impact as none and name threshold
values/configuration as future implementation authority.

Rollback: if visual review fails, keep the report as requested changes, revise only
the HTML artifact, and repeat the affected checks.
