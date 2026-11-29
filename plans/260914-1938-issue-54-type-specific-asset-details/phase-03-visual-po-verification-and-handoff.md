---
phase: 3
title: "Visual PO verification and handoff"
status: pending
priority: P1
effort: "0.5d"
dependencies: [1, 2]
---

# Phase 3: Visual PO verification and handoff

## Goal

Verify the rendered HTML artifact at the requested viewport sizes, record PO review evidence, and prepare a bounded handoff to frontend #55 and backend #56.

## Context Links

- [`plan.md`](./plan.md)
- [`phase-02-build-clickable-review-artifact.md`](./phase-02-build-clickable-review-artifact.md)
- [`docs/design-guidelines.md`](../../docs/design-guidelines.md)
- [`docs/type-specific-asset-details-review.html`](../../docs/type-specific-asset-details-review.html)

## Files to Create or Modify

- Inspect: `docs/type-specific-asset-details-review.html`.
- Create after visual review: `plans/reports/design-260914-issue-54-po-review.md`.
- Do not modify production files or the issue #51 artifact.

## Repository Verification Rule

This is a design-only HTML artifact. Per `AGENTS.md:14-24`, skip code-reviewer, tester, lint, typecheck, build, and other source-code gates. Verify by opening the HTML and visually checking requested layouts, states, interactions, and design direction. Product Owner visual acceptance is the completion gate.

## Tasks and Steps

1. Open the HTML locally and verify the design-only notice, scope map, category matrix, prototype, states, accessibility notes, and PO checklist.
2. Inspect 360px and 375px first for thumb reach, keyboard/safe-area clearance, collapsed/expanded optional sections, long labels, sticky actions, and no horizontal overflow.
3. Inspect 768px, 1024px, and 1440px for rail/sidebar behavior, bounded form width, comparison layout, readable hierarchy, and non-stretched controls.
4. Complete the happy paths for listed securities, bond, investment fund, term deposit, and a non-instrument category with no type-specific section.
5. Complete omitted-detail success and malformed optional-value recovery.
6. Exercise keyboard traversal, skip link, focus order, focus return, inline error copy, live-region feedback, reduced motion, and 200 percent zoom or large-text reflow.
7. Reconfirm that current value is never calculated from quantity or unit price and no market API is implied.
8. Record artifact SHA-256 checksum, viewport evidence, approved areas, requested changes, rejected areas, unresolved decisions, and known limitations in the report.
9. Prepare sibling handoff notes:
   - Frontend #55 may use UX flow, labels, visibility matrix, and state expectations.
   - Backend #56 may use field vocabulary and optionality intent, but API/schema/validation behavior remains separately governed.
10. Prepare any GitHub/status text as a draft only. Do not post externally without explicit authorization.

## Verification Evidence

The report must contain:

- Artifact path and SHA-256 checksum.
- Viewport-by-viewport result for 360, 375, 768, 1024, and 1440.
- Screen and flow completion inventory.
- Category-to-field matrix approval status.
- Optional omission approval status.
- Accessibility and responsive notes.
- Explicit statement that approval covers UX/UI direction only, not production implementation, API behavior, calculations, market data, security, authentication, or persistence.

## Success Criteria

- The Product Owner can evaluate every intended category-specific field behavior without a dead end.
- Every target viewport and important state has visual evidence.
- Optional omission remains visibly valid.
- Scope annotations prevent issue #54 approval from approving #55, #56, #57, #99, #102, market APIs, or calculations by implication.

## Risk Assessment

- **Visual-only blind spot:** Static HTML may not reveal React Native Web or native differences. Mitigation: report approval as design-only and hand off platform behavior to #55.
- **Approval ambiguity:** General positive feedback may be mistaken for full sign-off. Mitigation: record approval/requested changes/rejection by screen and flow.
- **External write risk:** GitHub comments are external writes. Mitigation: draft status text locally until the user authorizes posting.

## Rollback

If review fails, mark the report as requested changes or rejected, revise only `docs/type-specific-asset-details-review.html`, and repeat the affected viewport and flow checks. No production rollback is required.
