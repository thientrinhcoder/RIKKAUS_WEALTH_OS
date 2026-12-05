---
title: "Issue #60 liability catalog, schedules and collateral design"
description: "Create a self-contained, high-fidelity clickable HTML review artifact for Product Owner approval of liability catalog, detail, form, payment schedule, maturity cues, and owned-collateral selection."
status: completed
priority: P1
effort: "3d"
issue: 60
branch: main
tags: [feature, design, frontend, accessibility]
blockedBy: [260913-1515-issue-51-asset-catalog-common-crud]
blocks: []
created: 2026-09-14
---

# Issue #60 liability catalog, schedules and collateral design

## Outcome

Create `docs/liability-catalog-schedules-collateral-review.html`: a polished, high-fidelity,
static, self-contained clickable HTML artifact for Product Owner approval of the liability
catalog, six-category picker, progressive form, detail view, payment and maturity cues, and
optional owned-collateral selection. This is design evidence only, not production frontend.

## Constraints and Non-Goals

- Cover exactly six categories: bank loan, personal loan, margin loan, credit-card balance,
  guarantee obligation, and other liability.
- Required core fields are liability name, category, outstanding balance, and VND/USD currency.
  Interest and schedule fields follow the accepted category-appropriate optionality.
- Interest is represented as a nominal annual percentage rate. Payment frequencies are monthly,
  quarterly, every six months, and annually. Recurring payment means total amount due per period.
- Credit-card and guarantee obligations may mark inapplicable schedule fields as “Không áp dụng.”
- Do not generate an amortization schedule or infer principal/interest allocation.
- Collateral is optional and may reference only an asset owned by the current user. The design
  never enumerates inaccessible or cross-user records.
- VND is reporting currency and USD is the only additional input currency. USD examples expose
  original amount, rate, rate date, and VND result.
- No real API, persistence, authentication, authorization, calculations, external assets,
  production state management, Phase 2 behavior, or production implementation.

## Deliverables

- `docs/liability-catalog-schedules-collateral-review.html`: create; inline CSS and JavaScript,
  readable without JavaScript and usable without a server.
- `plans/reports/design-260914-issue-60-po-review.md`: create during final visual verification.
- No production app, API, schema, configuration, or evergreen design-guideline changes.

## Phases

| Phase | Name | Status | Dependency | Outcome |
|---|---|---|---|---|
| 1 | [Freeze flows and reconciled fixture](./phase-01-contract-and-fixture.md) | Completed | Issue #51 artifact and approved guidelines | Lock screen map, field rules, state ownership, fixture math, and scope boundaries. |
| 2 | [Build clickable HTML artifact](./phase-02-clickable-artifact.md) | Completed | Phase 1 | Build the responsive Quiet Heritage review surface and primary interactions. |
| 3 | [Complete states, accessibility, and responsive polish](./phase-03-states-accessibility-responsive.md) | Completed | Phase 2 | Complete recovery states, keyboard behavior, and five-width presentation. |
| 4 | [Visual verification and PO handoff](./phase-04-visual-verification-po-handoff.md) | Completed | Phases 1–3 | Record visual evidence and hand the artifact to Product Owner. |

## Screen and Flow Contract

1. Scope map and issue boundary.
2. Liability catalog under **Tài sản & Nợ → Công nợ**.
3. Six-category picker with no default selection.
4. Progressive create/edit form grouped into identity, balance, terms, schedule, collateral,
   and notes.
5. Owned-collateral bottom sheet with selected, clear, empty, loading, and unavailable states.
6. Liability detail led by current outstanding balance, then next payment, maturity, terms,
   collateral, notes, and currency trace.
7. State gallery, responsive notes, accessibility annotations, contract matrix, and PO checklist.

Primary happy path: catalog → Thêm → Công nợ → category → form → optional collateral → loading →
success → detail → catalog. Recovery paths cover validation, request failure, unsaved changes,
catalog retry, missing collateral inventory, and non-enumerating inaccessible targets.

## Acceptance Criteria

- [x] All six canonical liability categories are visible and selectable without a preselected
      financially meaningful answer.
- [x] Catalog, category picker, create/edit form, detail, payment schedule, maturity cues, and
      optional collateral selection are reviewable and connected without dead ends.
- [x] Required fields and accepted schedule semantics are explicit; the prototype does not
      generate amortization or introduce unsupported financial behavior.
- [x] Recurring payment, frequency, next payment date, and maturity date are visibly distinct,
      with “Không áp dụng” available only where category context permits it.
- [x] Collateral picker shows owned assets only and includes selected, clear, empty, loading,
      unavailable, and safe-return behavior.
- [x] Fixture totals reconcile to 1,532,000,000 VND and USD records display their conversion
      trace using the approved 25,100 VND rate dated 12/09/2026.
- [x] Catalog and detail cover loading, empty, partial, stale/approaching, overdue/matured,
      request error, success, unsaved, and inaccessible states with recovery paths.
- [x] Responsive layouts work at 360, 375, 768, 1024, and 1440px without horizontal page
      scrolling, clipped actions, hidden navigation, or broken information hierarchy.
- [x] Keyboard operation, visible focus, semantic controls, dialog focus return, reduced motion,
      large text, Vietnamese copy, touch targets, and color-plus-text state encoding are evident.
- [x] Artifact clearly states simulated-data/design-only scope and includes PO controls for
      approve, request changes, or reject by screen/flow.

## Public Contract Impact

None. Approval authorizes UX/UI direction only and does not alter application routes, component
APIs, OpenAPI schemas, database models, calculation authority, environment variables, or runtime
behavior.

## Validation Strategy

Follow the repository design-only artifact rule: open the HTML successfully and visually inspect
the requested layouts, states, interactions, and design direction at 360, 375, 768, 1024, and
1440px. Check keyboard focus, dialog return, reduced motion, readable no-JavaScript content, and
fixture reconciliation. Product Owner visual acceptance is the completion gate.

## Risks and Rollback

- Schedule controls could imply amortization behavior. Mitigation: label each field and explicitly
  exclude generated schedules and principal/interest allocation.
- Urgency cues could become alarmist. Mitigation: use absolute dates, restrained status styling,
  and no invented threshold language.
- Collateral selection could imply cross-user discovery. Mitigation: show owned fictional assets
  only and use the approved non-enumerating unavailable copy.
- Single-file complexity could reduce reviewability. Mitigation: one deterministic view controller,
  repeated semantic patterns, and no production-style abstraction layer.

Rollback is deletion of the issue-scoped HTML artifact, this plan directory, and the PO review
report. No production rollback is required.
