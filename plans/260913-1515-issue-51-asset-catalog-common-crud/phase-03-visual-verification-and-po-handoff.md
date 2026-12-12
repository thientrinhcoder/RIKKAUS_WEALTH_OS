---
phase: 3
title: "Verify visually and hand off to PO"
status: pending
priority: P1
effort: "0.5d"
dependencies: [1, 2]
---

# Phase 3: Verify visually and hand off to PO

## Goal

Verify the rendered artifact at every target viewport, capture durable evidence, and prepare a precise Product Owner decision and sibling-team handoff.

## Context Links

- [`plan.md`](./plan.md)
- [`phase-02-build-clickable-review-artifact.md`](./phase-02-build-clickable-review-artifact.md)
- [`docs/design-guidelines.md`](../../docs/design-guidelines.md)
- [`plans/reports/design-260913-issue-36-po-review.md`](../reports/design-260913-issue-36-po-review.md)

## Files to Create or Modify

- Inspect: `docs/asset-catalog-common-crud-review.html`.
- Create after visual review: `plans/reports/design-260913-issue-51-po-review.md`.
- Do not modify production files.

## Repository Verification Rule

This is a design-only HTML artifact. Per `AGENTS.md`, skip code-reviewer, tester, lint, typecheck, build, and source-code gates. Verify by opening the HTML and visually checking requested layouts, states, interactions, and design direction. Product Owner visual acceptance is the completion gate.

## Tasks and Steps

1. Open the local HTML artifact and verify catalog, picker, create, detail, edit, and generic feedback paths.
2. Inspect 360px and 375px for horizontal overflow, safe-area spacing, bottom-nav containment, thumb reach, long Vietnamese labels, sticky action visibility, and simulated keyboard overlap.
3. Inspect 768px, 1024px, and 1440px for rail/sidebar changes, bounded reading width, list-detail composition, hierarchy, and absence of stretched forms; also inspect one phone landscape composition.
4. Exercise keyboard traversal, skip link, visible focus, dialog/sheet open-close-confirm-cancel, focus return, first-error focus, non-hover alternatives, and 200% browser zoom or equivalent large-text reflow.
5. Review loading, empty, partial, stale, request-error, validation, disabled, success, unsaved, unavailable, and generic destructive specimens.
6. Reconcile every displayed aggregate, VND/USD conversion, date, liquidity group, and repeated record value.
7. Record viewport and flow evidence, known limitations, artifact checksum, and PO decision in the report.
8. If approved, prepare a concise handoff for frontend #52 and a non-authoritative vocabulary/fixture note for backend #53. Backend behavior remains governed by its API, identity, money/time, persistence, and ownership contracts.
9. Prepare redacted GitHub issue/status text and request explicit authorization before posting. Until publication is authorized, record the decision as local-only and do not claim externally recorded **Design Approved** status.

## Todo

- [ ] Complete visual review at 360, 375, 768, 1024, and 1440px.
- [ ] Complete one phone-landscape and 200%-zoom/large-text review.
- [ ] Complete keyboard, focus, state, dialog, sheet, and recovery-path review.
- [ ] Verify fixture and conversion reconciliation.
- [ ] Record PO approval, requested changes, or rejection by screen and flow.
- [ ] Prepare sibling handoff without performing an unauthorized external write.

## Verification Evidence

The report must contain:

- Artifact path and SHA-256 checksum.
- Viewport-by-viewport result with reviewer and date.
- Screen inventory status and flow completion status.
- State/accessibility review notes.
- Fixture reconciliation result.
- Approved areas, requested changes, rejected areas, unresolved decisions, and known limitations.
- Explicit statement that approval covers UX/UI direction only, not production implementation, API behavior, calculations, security, or authentication.

## Success Criteria

- The Product Owner can complete and evaluate the intended flows without a dead end.
- Every target viewport and applicable state has recorded visual evidence.
- Scope annotations prevent issue #51 approval from approving #54, #57, #99, or #102 by implication.
- The report contains a clear PO decision and an actionable frontend handoff; any backend note is explicitly limited to UX vocabulary and example fixtures.

## Risk Assessment

- **Visual-only blind spot:** Static inspection may miss production-platform differences. Mitigation: state that approval is design-only and carry platform behavior to frontend #52.
- **Approval ambiguity:** General feedback may be mistaken for sign-off. Mitigation: require explicit status per screen/flow and an overall decision.
- **Unauthorized publication:** GitHub comments are external writes. Mitigation: prepare draft text only until the user explicitly authorizes posting.

## Rollback

If review fails, keep the report status as requested changes or rejected, revise only the HTML artifact, and repeat the affected viewport/flow checks. Any proposed global design-principle change becomes a separate governed task requiring explicit Product Design approval.
