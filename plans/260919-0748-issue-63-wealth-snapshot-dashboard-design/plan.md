---
title: "Issue #63 Wealth snapshot dashboard design"
description: "Create a reconciled, clickable dashboard review artifact for Product Owner approval."
status: in-progress
priority: P1
effort: 5h
issue: 63
branch: main
tags: [feature, frontend, design]
blockedBy: []
blocks: []
created: 2026-09-19
---

# Issue #63 Wealth snapshot dashboard design

## Overview

Deliver one self-contained, mobile-first HTML artifact that lets the Product Owner review the MVP 1A wealth snapshot dashboard, its traceability paths, critical data states, and responsive behavior without changing production code.

## Outcome contract

- **Outcome:** a polished, clickable Quiet Heritage review surface for issue #63 and parent feature #17.
- **Constraints:** design-only; simulated fictional data; VND reporting with USD traceability; canonical formulas and exact fixture reconciliation; mobile-first; accessible keyboard and chart alternatives.
- **Non-goals:** no API integration, production business logic, authentication, persistence, Phase 2 behavior, live prices, extra currencies, or threshold-based advice.
- **Acceptance:** all required KPIs, charts, lists, drill-downs, states, matrices, responsive views, and PO decision controls are reviewable in one offline HTML file.

## Accepted design decisions

- Liquid asset value means assets classified as **Thanh khoản cao**: `3.180.000.000 VND`.
- Partial state may show a labeled known subtotal and excluded-record count; an affected aggregate is shown as `Không khả dụng`, never zero.
- Dashboard attention cues are factual stale/upcoming conditions only; threshold-based interpretations remain outside #63.
- Asset allocation uses four leading categories plus `Khác` so the donut has no more than five visible groups.
- Equal-value rows use a stable Vietnamese-name sort for the fifth-largest position.
- The dashboard date is the newest contributing source date and links to a freshness screen that exposes every source date.

## Phases

| # | Phase | Status |
|---|---|---|
| 1 | [Contract and fixture mapping](./phase-01-contract-and-fixture.md) | Completed |
| 2 | [Clickable HTML artifact](./phase-02-clickable-html-artifact.md) | Completed |
| 3 | [Visual verification and PO handoff](./phase-03-visual-verification-po-handoff.md) | Pending — browser policy blocked `file://` rendering |

## Files

- Create `docs/wealth-snapshot-dashboard-review.html`.
- Update only this plan directory for execution status and reports.
- Do not modify production files under `apps/` or `services/`.

## Success criteria

- [x] KPI values and every chart/list reconcile to the approved fixture.
- [x] Dashboard hierarchy follows `docs/design-guidelines.md` section 7.1.
- [x] Ready, loading, empty, partial, stale, request-error, offline, and ownership-safe unavailable states are implemented.
- [x] KPI/chart/list interactions reach source detail and return without dead ends in the artifact contract.
- [ ] 360, 375, 768, 1024, and 1440 layouts are visually checked with no page-level horizontal overflow.
- [x] Charts have direct values, keyboard/focus behavior, accessible summaries, and table alternatives.
- [x] Artifact clearly limits approval to UX/UI direction and offers PO approve/request-changes/reject controls.

## Validation log

- Research approval: confirmed by user on 2026-09-19.
- Contract defaults: confirmed by user with instruction to plan and cook continuously.
- Claims verified against the MVP Backbone, Architecture decisions, Design Guidelines, and sibling design artifacts for issues #43, #48, #51, #57, and #60.
- Plan-store indexing warning is non-blocking; canonical plan files exist in this directory.
- Static verification passed: inline JavaScript compiles and fixture arithmetic reconciles. Visual verification remains pending because the browser security policy rejected the local `file://` URL.

<!-- slug: issue-63-wealth-snapshot-dashboard-design -->
