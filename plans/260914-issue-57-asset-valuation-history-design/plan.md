---
title: "Issue #57 append-only asset valuation history design"
status: in-progress
priority: P1
created: 2026-09-14
tracking: "GitHub issue #57"
---

# Issue #57: Append-only asset valuation history design

## Outcome

Deliver a polished, self-contained, clickable HTML design artifact for Product Owner review of the append-only asset valuation flow. The artifact must make updating, tracing, and correcting a valuation understandable without implying that historical records can be overwritten or deleted.

## Constraints

- Design-only deliverable. Do not modify production frontend, backend, schemas, configuration, or dependencies.
- Follow `docs/design-guidelines.md`, the MVP backbone, and the existing issue #43/#51 review artifacts.
- Mobile-first at 360px and 375px, with representative 768px, 1024px, and 1440px behavior.
- VND is the reporting currency; USD is the only additional input currency.
- Use realistic, fictional, internally reconciled data and deterministic simulated behavior.
- Preserve existing uncommitted workspace files and create a new standalone artifact.

## Non-goals

- No real API, authentication, persistence, calculations, market-price feed, or analytics.
- No Phase 2 behavior, additional currencies, valuation deletion, or production-ready component architecture.
- Do not define unresolved API schema or server ordering rules in the design artifact.

## Observable acceptance criteria

- The PO can complete asset detail -> add valuation -> save -> updated current value -> retained history without a dead end.
- A correction is represented as a new valuation with a visible reason and reference context; the original remains visible.
- Every valuation exposes original value, currency, effective date, VND reporting value, and applied FX rate/date when relevant.
- Freshness includes text, icon/shape, an absolute date, the affected value, and an update path.
- Ready, initial, loading, partial, stale, validation, submitting, request error, success, unsaved, offline, and ownership-safe unavailable states are reviewable.
- Phone history reflows as a readable valuation spine without horizontal page scrolling; larger layouts use rail/sidebar and bounded comparison-friendly content.
- Keyboard focus, error recovery, dialog focus return, touch targets, reduced motion, zoom/text scaling, and semantic status cues are represented.
- The artifact works directly from a local file and clearly limits PO approval to UX/UI direction.

## Delivery

| Phase | Status | Deliverable |
|---|---|---|
| 1. Contract and fixture | Pending | Scope, state ownership, reconciled data, unresolved-contract annotations |
| 2. Clickable HTML artifact | Pending | `docs/asset-valuation-history-review.html` |
| 3. Visual verification and PO handoff | Pending | Viewport/interaction evidence and `plans/reports/design-260914-issue-57-po-review.md` |

## Dependencies and boundaries

- Parent feature: issue #15.
- Continuity source: issue #51 asset catalog artifact.
- Money/time display source: issue #10 and issue #43 artifact.
- Shared responsive/state anatomy: issues #36 and #37.
- Identity-safe unavailable behavior: issue #40.

## Risks and rollback

- Ambiguous latest-record ordering and correction linkage remain shared-contract decisions. The artifact labels these as pending and demonstrates no server algorithm.
- Single-file complexity is contained by a small deterministic view/state controller and semantic HTML.
- Rollback is removal of the new artifact, plan directory, and report only; no runtime rollback is required.

