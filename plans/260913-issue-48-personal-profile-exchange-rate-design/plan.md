---
title: "Issue #48 personal profile and exchange-rate settings design"
description: "Create a self-contained, high-fidelity clickable HTML review artifact for Personal profile and USD/VND exchange-rate settings, ready for Product Owner visual approval without production implementation."
status: pending
priority: P1
effort: "2d"
issue: 48
branch: main
tags: [feature, design, frontend, accessibility]
blockedBy: [260913-0421-issue-36-design-system-responsive-shell]
blocks: []
created: 2026-09-13
---

# Issue #48 personal profile and exchange-rate settings design

## Outcome

Create `docs/personal-profile-exchange-rate-settings-review.html`: a beautiful, high-fidelity, static, self-contained clickable HTML artifact for Product Owner approval of the avatar-to-settings journey, Personal profile screen, and USD/VND exchange-rate settings screen. This is design-only evidence; it does not implement production Expo UI, backend APIs, authentication, persistence, calculations, or Phase 2 capabilities.

## Constraints and Non-Goals

- Scope is limited to Hồ sơ & cài đặt: avatar entry, settings hub, Personal profile, and Exchange rate/update date.
- VND remains the fixed reporting currency; USD is the only additional input currency. No extra currency preferences are designed.
- Display name is the only editable profile field. Email, if shown, is read-only.
- Exchange rate is user-declared. Its effective/update date is separate from the saved timestamp.
- After saving an exchange-rate change, the prototype remains on the exchange-rate screen and shows what changed.
- No preferences, avatar upload, history screen, live rate fetch, automatic rate retrieval, auth/session behavior, roles, or household behavior.
- No stale N-day threshold is introduced. Stale is shown as a designed state with clear date/source language, not as a new product rule.
- Static artifact may simulate loading, validation, saved, error, offline, missing, stale, and inaccessible states deterministically.

## Traceability

| Requirement | Source Evidence | Plan Response |
|---|---|---|
| Manual MVP data, VND reporting, USD only | `docs/design-guidelines.md:24-26`, `RIKKAUS_WEALTH_OS_MVP_BACKBONE.md:51-52`, `RIKKAUS_WEALTH_OS_MVP_BACKBONE.md:587-589` | Keep screens limited to VND/USD, manual rate entry, and visible dates. |
| Profile/settings open from avatar | `docs/design-guidelines.md:249-250`, `docs/design-system-responsive-shell-review.html:394`, `docs/design-system-responsive-shell-review.html:447-449` | Avatar opens the settings hub; back/close returns focus to avatar. |
| Personal profile and exchange-rate setup are in MVP screen inventory | `docs/design-guidelines.md:587-588`, `docs/design-guidelines.md:644-647`, `RIKKAUS_WEALTH_OS_MVP_BACKBONE.md:94-102` | Implement reviewable profile and exchange-rate screens as this issue's first settings increment. |
| Forms must validate, preserve drafts, show loading and success | `docs/design-guidelines.md:330-344`, `docs/design-guidelines.md:390-405` | Include dirty, validation, loading, saved, request-error, offline, missing, stale, inaccessible, and unsaved-change states. |
| Money/date traceability | `docs/design-guidelines.md:348-356`, `RIKKAUS_WEALTH_OS_MVP_BACKBONE.md:398-405` | Show original rate, declared date, saved timestamp, and downstream VND implication as review copy only. |
| Responsive review widths | `docs/design-guidelines.md:266-278`, `docs/design-system-responsive-shell-review.html:381-388`, `docs/design-system-responsive-shell-review.html:424-428` | Verify 360, 375, 768, 1024, and 1440 layouts. |
| Clickable mockup boundary | `docs/design-guidelines.md:500-531`, `docs/design-system-responsive-shell-review.html:248` | Label artifact as simulated design review with no API, persistence, auth, or production readiness. |
| PO approval gate | `docs/design-guidelines.md:706-723`, `docs/design-system-responsive-shell-review.html:549-577` | Add explicit PO approval controls in HTML and record decision in `plans/reports/design-260913-issue-48-po-review.md`. |

## Deliverables

- `docs/personal-profile-exchange-rate-settings-review.html`: create; self-contained clickable PO-review artifact with inline CSS and JavaScript only.
- `plans/reports/design-260913-issue-48-po-review.md`: create during execution; stateful visual review evidence, viewport notes, and PO decision.
- Existing production files, API contracts, auth code, app configuration, tests, and documentation remain unchanged unless the Product Owner later requests evergreen guideline updates.

## Phases

| Phase | Name | Status | Dependency | File Ownership | Outcome |
|---|---|---|---|---|---|
| 1 | [Lock scope, flows, and fixture](./phase-01-scope-flows-fixture.md) | Pending | Issue #36 design shell | `docs/personal-profile-exchange-rate-settings-review.html` content outline only | Define screen inventory, user flows, fixture math, copy, and state matrix before UI construction. |
| 2 | [Build clickable review artifact](./phase-02-clickable-review-artifact.md) | Pending | Phase 1 | `docs/personal-profile-exchange-rate-settings-review.html` | Implement the static high-fidelity HTML artifact and interactions. |
| 3 | [Design states, accessibility, and responsive polish](./phase-03-states-accessibility-responsive.md) | Pending | Phase 2 | `docs/personal-profile-exchange-rate-settings-review.html` | Complete state coverage, keyboard/focus behavior, and five-width responsive polish. |
| 4 | [Visual verification and PO approval handoff](./phase-04-visual-verification-po-handoff.md) | Pending | Phases 1-3 | `plans/reports/design-260913-issue-48-po-review.md` only | Record viewport evidence, accessibility observations, scope inventory, and PO approval controls/outcome. |

## Acceptance Criteria

- [ ] Avatar opens the settings hub, and reviewers can navigate to Personal profile and USD/VND exchange-rate settings, then safely return.
- [ ] Profile form shows editable display name, read-only email if shown, dirty state, validation error, loading submission, saved confirmation, request error, offline state, and unsaved-change dialog.
- [ ] Exchange-rate screen shows VND fixed reporting, editable USD/VND rate, user-declared effective date, separate saved timestamp, missing/rate-needed state, stale state without adding an N-day threshold, validation, loading, saved, request error, offline, and inaccessible states.
- [ ] Save on the exchange-rate screen keeps the reviewer on that screen and shows what changed, including rate/date implications for VND reporting.
- [ ] Fixture uses fictional Vietnamese-market data and reconciles 20,000 USD at 25,100 VND to 502,000,000 VND, total assets 12,002,000,000 VND, liabilities 1,532,000,000 VND, and net worth 10,470,000,000 VND where referenced.
- [ ] Responsive layouts are visually reviewed at 360, 375, 768, 1024, and 1440px with no horizontal scrolling, clipped controls, hidden primary actions, or broken focus order.
- [ ] Accessibility review covers keyboard operation, visible focus, semantic controls, dialog focus return, reduced motion, color-plus-text state labels, readable Vietnamese copy, and touch target sizing.
- [ ] Artifact includes explicit scope/inventory, simulated-data label, no-production-behavior notice, and Product Owner controls for approve, request changes, or reject by screen/flow.

## Data Flow

```mermaid
flowchart LR
    A[Reviewer opens static HTML] --> B[Inline fictional fixture]
    B --> C[Render settings hub, profile, exchange-rate screens]
    C --> D[Reviewer clicks avatar, tabs, forms, state controls]
    D --> E[Inline JavaScript mutates local visual state only]
    E --> F[Visible saved/error/offline/stale/review outcomes]
    F --> G[PO decision recorded separately in design report]
```

No data leaves the browser, no state persists across reloads, and no API is called.

## Dependency Graph

- Issue #36 design system and shell must remain the visual baseline before Phase 1 starts.
- Phase 1 must complete before any HTML construction so fixture totals, state labels, and scope inventory do not drift.
- Phase 2 must complete before Phase 3 can verify accessibility and responsive behavior.
- Phase 4 depends on the final artifact from Phase 3 and is the only phase that owns the PO-review report.

## Public Contract Impact

None. This plan creates a design-review artifact and review report only. It intentionally does not alter production application routes, component APIs, backend contracts, database schema, authentication, session handling, persistence, or calculation authority. Approval of the artifact authorizes UX/UI direction only.

## Validation Strategy

Because this is a static design-only HTML review artifact, follow the repository rule: skip code-reviewer, tester, lint, typecheck, build, and source-code verification gates. Validate by opening the HTML successfully and visually checking the requested layouts, states, interactions, accessibility behavior, and design direction at 360, 375, 768, 1024, and 1440px. Product Owner acceptance is the final gate.

## Risk Register

| Risk | Likelihood | Impact | Mitigation |
|---|---:|---:|---|
| Artifact expands into production design for unsupported preferences, avatar upload, live rates, or history | Medium | High | Keep visible scope inventory and exclusions in Phase 1 and artifact header. |
| Stale state implies a new hidden N-day threshold | Medium | High | Use absolute dates and explanatory copy only; do not display a threshold rule. |
| User-declared effective date is confused with saved timestamp | Medium | High | Place both fields side by side with distinct labels and helper copy. |
| Fixture values fail to reconcile across screens | Medium | Medium | Phase 1 defines fixture totals; Phase 4 rechecks every displayed aggregate. |
| Mobile form actions are hidden by viewport constraints | Medium | Medium | Verify 360/375 first, reserve safe area, keep primary actions reachable. |
| PO approval checkboxes are mistaken for persisted approval | Low | Medium | State that controls are local review aids and record official decision in the report. |

## Rollback Plan

The implementation can be reverted by deleting the issue-scoped design artifact `docs/personal-profile-exchange-rate-settings-review.html` and the stateful report `plans/reports/design-260913-issue-48-po-review.md`. No production behavior, data, schema, or API rollback is required.

## Open Questions

None for planning. The executor should preserve the approved scope exactly; any Product Owner request for preferences, avatar upload, history, live exchange rates, additional currencies, auth behavior, or production code must become a separate scope decision.

<!-- slug: issue-48-personal-profile-exchange-rate-design -->
