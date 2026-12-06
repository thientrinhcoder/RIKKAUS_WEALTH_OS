---
title: "Issue #69 cash-flow entry catalog and CRUD design"
description: "Create a polished, self-contained clickable HTML artifact for Product Owner approval of income and expense catalog, entry forms, recurrence, links, and recovery states."
status: pending
priority: P1
effort: "3d"
issue: 69
branch: main
tags: [feature, design, frontend, accessibility, cash-flow]
blockedBy: [9, 10, 7]
blocks: []
created: 2026-09-19
---

# Issue #69 cash-flow entry catalog and CRUD design

## Outcome

Create `docs/cash-flow-entry-catalog-crud-review.html`: a high-fidelity, offline, clickable HTML
artifact that lets the Product Owner review the MVP 1B income and expense catalog, quick-entry
create/edit flow, canonical categories, one-time and recurring schedules, optional owned-record
links, currency trace, and applicable recovery states. This is design evidence only, not
production frontend.

## Constraints

- Follow `docs/design-guidelines.md`, especially Quiet Heritage, mobile-first navigation, form
  behavior, state anatomy, accessibility, and the Product Owner clickable-mockup contract.
- Cover exactly seven income categories and nine expense categories from the MVP Backbone.
- Support VND and USD only. VND is reporting currency; USD examples expose original amount,
  exchange rate, rate date, and converted VND result.
- Support one-time entries and recurring entries with monthly, quarterly, or yearly cadence,
  effective/start date, and optional end date.
- Optional links may target only fictional assets or liabilities owned by the current simulated
  user. Unavailable targets use the non-enumerating safe-return pattern.
- Use Vietnamese product copy, realistic fictional data, deterministic interactions, inline CSS
  and JavaScript, no remote dependencies, and no server requirement.
- Preserve the approved five-destination shell and global **Thêm** action.
- Preserve the user's existing untracked artifacts and unrelated workspace changes.

## Non-goals

- No real API, authentication, authorization, persistence, analytics, production state
  management, shared component package, or backend calculation logic.
- No monthly reporting dashboard, composition charts, three-month forecast, financial-health
  indicators, or forecast-source drill-down; those belong to later MVP 1B tasks.
- No currencies other than VND and USD, no custom recurrence rules, no split transactions, no
  attachments, no auto-categorization, and no Phase 2 behavior.
- No production application, schema, configuration, dependency, or evergreen guideline changes.

## Design Direction

Reading this as a product UI for financially experienced Vietnamese users, with a Quiet Ledger
language and a neo-grotesque product composition constrained by the approved Quiet Heritage
system. The visual thesis is restrained teal and heritage navy on warm paper, functional IBM Plex
Sans-style typography, a dense-on-demand ledger layout, and one memorable **cash-flow rhythm**
that visually connects entry type, recurrence, date, and linked source without ornamental finance
cliches.

Design dials: variance 3, motion 2, density 6. The UI remains familiar and trustworthy; only
layout density is emphasized. Motion communicates state in 150-250ms and has a reduced-motion
alternative.

## Deliverables

- `docs/cash-flow-entry-catalog-crud-review.html`: create; self-contained, readable without
  JavaScript, and usable directly from disk.
- `plans/reports/design-260919-issue-69-po-review.md`: create during final visual verification.
- This plan directory and its phase files.

## Phases

| Phase | Name | Status | Dependency | Outcome |
|---|---|---|---|---|
| 1 | [Freeze contract, flows, and reconciled fixture](./phase-01-contract-flow-fixture.md) | Pending | Approved backbone and design guideline | Lock categories, fields, screen map, state ownership, and reconciled simulated data. |
| 2 | [Build the clickable HTML artifact](./phase-02-clickable-html-artifact.md) | Pending | Phase 1 | Build the polished offline review surface and deterministic happy paths. |
| 3 | [Complete states, accessibility, and responsive behavior](./phase-03-states-accessibility-responsive.md) | Pending | Phase 2 | Complete recovery behavior, keyboard/focus handling, and five-width compositions. |
| 4 | [Visually verify and hand off to PO](./phase-04-visual-verification-po-handoff.md) | Pending | Phases 1-3 | Record visual evidence and prepare the explicit PO decision surface. |

## Screen and Flow Contract

1. Issue boundary, UX map, design token reference, fixture reconciliation, and review instructions.
2. **Dòng tiền** catalog with current-month context, income/expense segmentation, search, basic
   filters, totals, and traceable entry rows.
3. Global **Thêm** sheet with **Thu nhập** and **Chi phí** entering the issue-local form.
4. Progressive quick-entry create form: type, amount/currency, category, timing, recurrence,
   optional owned-record link, and notes.
5. Entry detail with currency trace, schedule summary, linked record, notes, and edit/delete
   actions.
6. Edit flow with preserved values, unsaved-change handling, submitting, request-error recovery,
   and success confirmation.
7. Link-selection sheet for eligible owned assets/liabilities with selected, clear, empty,
   loading, and unavailable states.
8. State gallery, responsive annotations, accessibility checklist, contract matrix, and PO
   approval controls.

Primary happy path: catalog -> **Thêm** -> income or expense -> complete form -> submit -> success
-> detail -> edit -> catalog. Secondary happy path: open an existing recurring entry -> inspect
schedule and linked record -> edit -> save. Recovery paths cover empty catalog, loading, partial
conversion/link data, validation, request failure, unsaved changes, disabled submit, unavailable
target, and safe delete confirmation.

## Reconciled Fixture

The September 2026 catalog reconciles to the approved baseline:

- Seven income records total **180,000,000 VND**: salary 132,000,000; business income
  26,200,000; rental income 14,800,000; dividend 150 USD converted to 3,765,000 VND at 25,100;
  deposit interest 1,500,000; bond/fund income 1,500,000; other income 235,000.
- Nine expense records total **92,000,000 VND**: living costs 23,400,000; housing 18,750,000;
  education 12,800,000; healthcare 4,650,000; insurance 5,400,000; tax and fees 8,250,000;
  debt principal 10,000,000; interest 6,250,000; other expense 2,500,000.
- Net cash flow is **88,000,000 VND**.
- Exchange rate is **1 USD = 25,100 VND**, updated **12/09/2026**.
- Fixtures demonstrate one-time, monthly, quarterly, and yearly records; open-ended and bounded
  recurrence; asset-linked passive income; liability-linked principal/interest expense; and an
  unlinked record.

## Observable Acceptance Criteria

- [ ] All seven canonical income categories and nine canonical expense categories are visible,
      selectable, and represented in the reconciled review fixture.
- [ ] Catalog, global create sheet, create form, detail, edit, link selection, delete confirmation,
      and recovery states are connected without dead ends.
- [ ] One-time and recurring entries expose correct fields; monthly, quarterly, and yearly cadence
      are available only for recurring entries, with clear start/effective and optional end dates.
- [ ] Amount, currency, entry type, category, timing, optional owned-record link, and notes match
      the MVP contract without invented required fields or Phase 2 behavior.
- [ ] VND/USD display is traceable and all catalog totals reconcile to 180,000,000 income,
      92,000,000 expense, and 88,000,000 net cash flow.
- [ ] Loading, empty, partial, validation, submitting, request error, success, unsaved, disabled,
      delete, link-selection, and inaccessible states preserve valid context and provide recovery.
- [ ] Responsive layouts work at 360, 375, 768, 1024, and 1440px without horizontal page
      scrolling, clipped actions, hidden navigation, or broken information hierarchy.
- [ ] Keyboard operation, visible focus, semantic controls, dialog focus return, reduced motion,
      large text, Vietnamese copy, touch targets, and color-plus-text status encoding are evident.
- [ ] The artifact clearly states simulated-data/design-only scope and includes PO controls for
      approve, request changes, or reject by screen and flow.

## Public Contract Impact

None. Approval authorizes UX/UI direction only. It does not alter application routes, component
APIs, OpenAPI schemas, database models, calculation authority, environment variables, or runtime
behavior. Any unresolved API example or ownership rule is annotated for sibling teams rather than
defined by this design artifact.

## Validation Strategy

Follow the repository design-only artifact rule. Open the HTML successfully and visually inspect
the requested layouts, states, interactions, and design direction at 360, 375, 768, 1024, and
1440px. Verify pointer and keyboard paths, focus return, reduced motion, large-text reflow,
no-JavaScript readability, offline operation, and fixture reconciliation. Product Owner visual
acceptance is the final completion gate; source-code test, lint, build, tester, and code-reviewer
gates are intentionally skipped for this design-only HTML artifact.

## Risks and Rollback

- A quick-entry form could hide recurrence semantics. Mitigation: progressive disclosure keeps
  common fields first but makes timing and recurrence reviewable before save.
- Expense links could imply automatic liability scheduling or double counting. Mitigation: label
  links as references only and leave reporting/forecast reconciliation to owning contracts.
- Optional links could leak ownership information. Mitigation: list fictional owned records only
  and use the approved non-enumerating unavailable copy.
- Catalog totals could drift from row fixtures. Mitigation: keep one visible reconciliation table
  and derive displayed totals from the same deterministic data array in the artifact.
- Single-file complexity could reduce reviewability. Mitigation: use one small view/state
  controller and repeated semantic patterns without production abstractions.

Rollback is deletion of the issue-scoped HTML artifact, this plan directory, and its PO review
report. No production rollback is required.

