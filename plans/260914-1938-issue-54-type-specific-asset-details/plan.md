---
title: "Issue #54 type-specific asset details design"
description: "Create a self-contained clickable HTML review artifact for optional type-specific asset fields in MVP 1A."
status: in-progress
priority: P1
effort: "2d"
issue: 54
parent: 14
blockedBy: [13]
branch: main
tags: [feature, design, frontend, accessibility]
created: 2026-09-14
---

# Issue #54 type-specific asset details design

## Outcome

Deliver one high-fidelity, clickable, offline HTML artifact at `docs/type-specific-asset-details-review.html` so the Product Owner can review how optional type-specific asset details appear only for useful categories, without modifying production code, schemas, APIs, calculations, or the existing issue #51 common CRUD artifact.

## Scope Challenge

- **Authority:** `AGENTS.md:14-24` says static/self-contained design HTML artifacts skip code, lint, type, build, and source-review gates and are accepted through visual Product Owner review. `docs/design-guidelines.md:10-20` owns UI direction and review criteria, while the MVP Backbone owns product scope.
- **Requested scope:** Show progressive disclosure for symbol/instrument code, quantity, cost per unit, current price per unit, and interest rate or expected yield where those details help securities, bonds, funds, term deposits, or similar instrument-like records.
- **Required boundary:** The artifact must keep these fields optional. Omitted details remain a valid saved state when current value, currency, valuation date, and liquidity are complete.
- **Rejected additions:** No market API, live price lookup, yield calculation, automatic current value calculation, Phase 2 behavior, production frontend code, backend schema/API contract, data persistence, valuation history mutation, active search/filter, or hardened delete/undo behavior.
- **Dependency:** The backlog makes issue #54 the Design task under feature #14, blocked by issue #13 asset catalog and common CRUD (`RIKKAUS_WEALTH_OS_MVP_DELIVERY_BACKLOG.md:176-179`). The #51 plan explicitly reserves type-specific fields for #54 (`plans/260913-1515-issue-51-asset-catalog-common-crud/plan.md:21-27`), and the #51 artifact labels the same boundary (`docs/asset-catalog-common-crud-review.html:21-22`, `docs/asset-catalog-common-crud-review.html:40`).

## Deliverables

- `docs/type-specific-asset-details-review.html`: self-contained, non-normative, offline clickable Product Owner review artifact.
- `plans/reports/design-260914-issue-54-po-review.md`: stateful PO decision and sibling-handoff record, created only after visual review.

## Data Flow

1. **Input:** The reviewer starts from the #51-style asset category and common form context, then chooses a category or specimen asset.
2. **Transform:** The artifact maps the category to a type-specific optional section:
   - Listed securities: symbol/instrument code, quantity, cost per unit, current price per unit.
   - Bond: instrument code, quantity or face-value units if shown as user-entered quantity, cost per unit, current price per unit, interest rate or expected yield.
   - Investment fund: symbol or fund code, quantity/units, cost per unit, current price per unit, expected yield only when explicitly useful as a user-entered note.
   - Term deposit: institution/common fields plus interest rate or expected yield; symbol/code and unit-price fields are omitted.
   - Cash, bank account, real estate, private business equity, vehicle/valuable asset, collectible, and other asset: type-specific instrument fields are omitted unless the artifact is explicitly demonstrating why they are not useful.
3. **Output:** The reviewer sees category-aware field visibility, optional omission states, validation/recovery states, and detail-display examples. The artifact never changes totals or derives current value from these fields.

## Phase Dependency Graph

| Phase | Name | Depends On | File Ownership | Outcome |
|---|---|---|---|---|
| 1 | [Freeze field contract and fixtures](./phase-01-field-contract-and-fixtures.md) | #13/#51 context | Plan directory only | Lock the category-to-field matrix, optional omission contract, specimen records, states, and exclusions. |
| 2 | [Build clickable review artifact](./phase-02-build-clickable-review-artifact.md) | Phase 1 | `docs/type-specific-asset-details-review.html` only | Produce the offline HTML review board with deterministic interactions and annotations. |
| 3 | [Visual PO verification and handoff](./phase-03-visual-po-verification-and-handoff.md) | Phases 1-2 | Report file only | Visually verify target viewports, record PO decision, and prepare bounded handoff to #55/#56. |

No two phases modify the same file. Production code remains out of scope for all phases.

## Acceptance Criteria

- [ ] One self-contained offline clickable HTML artifact exists at `docs/type-specific-asset-details-review.html`.
- [ ] Symbol/instrument code, quantity, cost per unit, current price per unit, and interest rate or expected yield appear only for useful categories, matching the MVP Backbone optional security/fund/bond field list (`RIKKAUS_WEALTH_OS_MVP_BACKBONE.md:138-146`).
- [ ] Optional omission is visibly valid: a user can save/review an asset without the type-specific section when the common required fields remain complete (`RIKKAUS_WEALTH_OS_MVP_BACKBONE.md:121-128`).
- [ ] The artifact states that all prices are manually entered and no market-price integration is allowed (`RIKKAUS_WEALTH_OS_MVP_BACKBONE.md:146`).
- [ ] No automatic valuation, yield, gain/loss, portfolio performance, or market freshness calculation is presented as behavior.
- [ ] Progressive disclosure follows the product principle to start with a short common form and show type-specific fields only when useful (`RIKKAUS_WEALTH_OS_MVP_BACKBONE.md:63-68`; `docs/design-guidelines.md:43-49`).
- [ ] Responsive review covers 360, 375, 768, 1024, and 1440px, with mobile-first navigation and touch behavior (`docs/design-guidelines.md:237-250`, `docs/design-guidelines.md:268-269`).
- [ ] Accessibility states include keyboard operation, visible focus, inline/multi-error recovery, dialog or sheet focus return, text-scaling behavior, and reduced-motion handling (`docs/design-guidelines.md:193-209`, `docs/design-guidelines.md:398-426`).
- [ ] The artifact is clearly labeled as a simulated design-review artifact and lets the PO record approval, requested changes, or rejection by screen and flow (`docs/design-guidelines.md:500-519`, `docs/design-guidelines.md:706-719`).
- [ ] The artifact does not alter `apps/mobile/**`, `services/api/**`, backend/API contracts, schema/migration files, configuration, dependencies, #51 files, or docs/design-guidelines.md.

## Risks and Mitigations

| Risk | Likelihood | Impact | Mitigation |
|---|---:|---:|---|
| Type-specific details imply automatic valuation or market pricing. | Medium | High | Put "manual entry only" beside price fields and never calculate current value from units or prices. |
| Fields leak into categories where they are noisy or confusing. | Medium | Medium | Freeze a category-to-field matrix in Phase 1 and include "not shown because not useful" examples. |
| Optional fields accidentally become required through validation copy. | Medium | High | Include a dedicated omitted-detail success path and inspect validation states for required indicators. |
| Approval is mistaken for backend/frontend implementation approval. | Low | High | Use design-only notices, PO report wording, and handoff boundaries tied to #55/#56. |
| The artifact drifts from #51 shell conventions. | Medium | Medium | Reuse #51 review-board anatomy and visible dependency notes without editing #51. |

## Plan Review

- **Assumption review:** The main assumption is that #13/#51 provides enough common CRUD context for #54. Verified through backlog dependency and #51 boundary citations.
- **Failure-mode review:** The highest-risk failure is false calculation or market-data implication. Mitigation is repeated in Phase 1 contract, Phase 2 artifact copy, Phase 3 verification, and acceptance criteria.
- **Scope review:** Production implementation, schema/API design, Phase 2 behavior, #57 valuation history, #99 search/filter, and #102 delete/undo are explicitly excluded.
- **Security/privacy review:** No live user data, persistence, authentication, permissions, or external service calls are in scope. The artifact uses simulated data only.
- **Verification review:** The repository design-only rule controls verification; visual PO acceptance is the completion gate.

## Backwards Compatibility

This plan adds only a new design artifact and a local PO report. Existing users, data, APIs, schemas, production frontend code, and the #51 common CRUD artifact are unchanged. If production implementation later proceeds in #55/#56, this artifact is advisory UX evidence only; backend behavior remains governed by its own API, validation, persistence, ownership, money/time, and security contracts.

## Test Matrix

| Layer | Checks |
|---|---|
| Unit/source tests | Skipped by repository rule because this is a static design-only HTML artifact (`AGENTS.md:14-24`). |
| Visual/responsive | Open the HTML and inspect 360, 375, 768, 1024, 1440, plus one phone landscape if layout changes materially. |
| Interaction | Category switches, progressive reveal, optional omission, validation, disabled/loading submit, request error, success, unsaved warning, detail display, and safe back paths. |
| Accessibility | Keyboard traversal, skip link, focus order, dialog/sheet focus return, live-region feedback, visible focus, labels, fieldsets, large text/200 percent zoom, reduced motion. |
| Scope | Search the artifact for API, market, automatic calculation, production, Phase 2, and schema claims; all must be absent or explicitly out of scope. |

## Rollback

Remove `docs/type-specific-asset-details-review.html` and any local report created for issue #54. No production migration, schema rollback, dependency rollback, or #51 rollback is required.

## Validation Log

- Verified `AGENTS.md` design-only gate at `AGENTS.md:14-24`.
- Verified design authority and progressive disclosure/accessibility requirements at `docs/design-guidelines.md:10-20`, `docs/design-guidelines.md:43-49`, `docs/design-guidelines.md:398-426`, and `docs/design-guidelines.md:706-719`.
- Verified MVP asset categories, common required fields, optional common fields, type-specific optional fields, and no-market-api boundary at `RIKKAUS_WEALTH_OS_MVP_BACKBONE.md:105-146`.
- Verified frontend architecture boundary at `ARCHITECTURE_TECHNOLOGY_DECISIONS.md:61-91`.
- Verified issue ownership and dependency at `RIKKAUS_WEALTH_OS_MVP_DELIVERY_BACKLOG.md:176-179`.
- Verified #51 reserves type-specific fields for #54 at `plans/260913-1515-issue-51-asset-catalog-common-crud/plan.md:21-27` and `docs/asset-catalog-common-crud-review.html:21-22`.

<!-- slug: issue-54-type-specific-asset-details -->
