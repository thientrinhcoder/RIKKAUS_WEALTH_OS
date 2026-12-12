---
title: "Issue #72 recurring cash-flow schedule expansion design"
description: "Create a polished, self-contained clickable HTML artifact for Product Owner approval of recurrence summary, start/end dates, generated occurrence explanation, and edit-series behavior."
status: complete
priority: P1
effort: "2d"
issue: 72
branch: main
tags: [design, cash-flow, recurrence, accessibility, frontend]
blockedBy: [19, 20]
blocks: []
created: 2026-09-20
---

# Issue #72 recurring cash-flow schedule expansion design

## Outcome

Create `docs/recurring-cash-flow-schedule-expansion-review.html`: a high-fidelity, offline,
clickable HTML artifact that lets the Product Owner review how a recurring cash-flow entry is
described (recurrence summary), bounded (start and optional end date), expanded into generated
occurrences with a per-occurrence explanation, traced from an occurrence back to its source entry,
and edited as a series. This is design evidence only, not production frontend and not the
deterministic expansion service owned by Backend issue #74.

## Constraints

- Follow `docs/design-guidelines.md`, especially Quiet Heritage, section 5 tokens, section 11
  state anatomy, section 12 accessibility, and the section 16 Product Owner clickable-mockup
  contract.
- Stay inside Feature #20: monthly, quarterly, and yearly cadence only; start/effective date;
  optional end date; occurrence-to-source traceability; no boundary double counting.
- Reuse the approved MVP 1B fixture so every recurring series reconciles with the issue #69
  catalog totals of 180,000,000 VND income, 92,000,000 VND expense, and 88,000,000 VND net.
- Expansion shown in the artifact is a deterministic design-side illustration and must be labeled
  as such; it does not define the production calculation, API schema, or timezone policy.
- Vietnamese product copy, realistic fictional data, inline CSS and JavaScript, no remote
  dependencies, no server requirement, readable with JavaScript disabled.
- Preserve the approved five-destination shell and the visual language already used by the sibling
  review artifacts in `docs/`.

## Non-goals

- No real API, authentication, persistence, analytics, or production state management.
- No monthly reporting, composition charts, three-month forecast, or financial-health output;
  those belong to other MVP 1B features.
- No custom recurrence rules (weekly, day-of-week, interval > 1), no split transactions, no
  attachments, no Phase 2 behavior.
- No new required fields and no behavior beyond Feature #20. A scope choice the Feature Contract
  does not yet own is surfaced as an explicit Product Owner decision rather than designed in.
- No production application, schema, dependency, or evergreen guideline changes.

## Design Direction

Continue the Quiet Ledger foundation with a restrained Modern Heritage brand layer, matching the
sibling cash-flow artifact so the two read as one system. The thesis for this issue is a visible
**schedule spine**: a single vertical rhythm that carries the rule at the top, the generated
occurrences below it, and the boundary markers (start, series split, end) drawn on the same line,
so the Product Owner can see that each period is produced exactly once.

Design dials: variance 3, motion 2, density 6. Motion stays at 150-250ms with a reduced-motion
alternative, and no financial value is animated.

## Deliverables

- `docs/recurring-cash-flow-schedule-expansion-review.html`: create.
- `plans/reports/design-260920-issue-72-po-review.md`: create during final verification.
- This plan directory and its phase files.

## Phases

| Phase | Name | Status | Dependency | Outcome |
|---|---|---|---|---|
| 1 | [Freeze recurrence rules, boundary contract, and fixture](./phase-01-recurrence-contract-fixture.md) | Complete | Feature #20, issue #69 fixture | Lock cadence semantics, clamping, boundary rules, edit-series scopes, and reconciled series data. |
| 2 | [Build the clickable HTML artifact](./phase-02-clickable-html-artifact.md) | Complete | Phase 1 | Build the review surface, schedule spine, occurrence explanation, and source trace. |
| 3 | [Complete states, accessibility, and responsive behavior](./phase-03-states-accessibility-responsive.md) | Complete | Phase 2 | Complete recovery states, keyboard and focus handling, and five-width compositions. |
| 4 | [Verify and hand off to the Product Owner](./phase-04-verification-po-handoff.md) | Complete | Phases 1-3 | Record verification evidence and expose the PO decision surface. |

## Screen and Flow Contract

1. Issue boundary, UX map, token reference, and review instructions.
2. **Quy tắc lặp** editor: cadence, anchor day, start date, optional end date, live recurrence
   summary sentence, and inline validation.
3. **Lịch kỳ sinh ra**: horizon-selectable occurrence list on the schedule spine, with start,
   split, and end boundary markers and a clamped-date marker.
4. **Chi tiết kỳ**: one occurrence with its explanation and an explicit trace back to the source
   recurring entry.
5. **Sửa chuỗi**: scope chooser, impact preview, split-boundary explanation, end-series and
   delete-series routes.
6. State gallery, boundary reconciliation table, responsive annotations, accessibility checklist,
   and PO approval controls.

Primary happy path: rule editor -> read the recurrence summary -> expand the schedule -> open an
occurrence -> trace to the source entry -> edit the series from that occurrence -> confirm the
split -> success. Recovery paths cover loading, empty horizon, partial exchange-rate data, stale
rate, validation, request failure, unsaved changes, disabled submit, unavailable target, and safe
series deletion.

## Reconciled Fixture

Six recurring series drawn from the approved September 2026 catalog:

| Series | Type | Amount | Cadence | Anchor | Start | End |
|---|---|---:|---|---|---|---|
| Lương | Income | 132,000,000 VND | Monthly | day 05 | 05/01/2026 | open |
| Cho thuê căn hộ | Income | 14,800,000 VND | Monthly | day 10 | 10/03/2026 | 10/02/2027 |
| Cổ tức quỹ | Income | 150 USD | Quarterly | day 31 | 31/03/2026 | open |
| Trả gốc vay mua nhà | Expense | 10,000,000 VND | Monthly | day 31 | 31/01/2026 | 31/12/2030 |
| Lãi vay mua nhà | Expense | 6,250,000 VND | Monthly | day 31 | 31/01/2026 | 31/12/2030 |
| Phí bảo hiểm nhân thọ | Expense | 5,400,000 VND | Yearly | 29/02 | 29/02/2024 | open |

The exchange rate is 1 USD = 25,100 VND updated 12/09/2026, so the quarterly dividend shows as
3,765,000 VND. Anchor day 31 and anchor 29/02 exist to make month-end and leap-day clamping
reviewable. Every September 2026 occurrence reconciles with the issue #69 catalog rows.

## Boundary Rules Under Review

1. The start date is inclusive; the first occurrence is the start date itself.
2. The end date is inclusive; an occurrence landing exactly on the end date is still generated.
3. An anchor day that does not exist in a target month is clamped to that month's last day and is
   labeled as clamped; clamping never moves an occurrence into an adjacent month.
4. Each occurrence belongs to exactly one reporting period, the period containing its date.
5. Editing from an occurrence forward ends the original series on the day before the new start, so
   the two series never both produce the boundary period.

## Observable Acceptance Criteria

- [ ] The recurrence summary sentence updates from cadence, anchor, start, and end, and states an
      open-ended series explicitly rather than implying an end.
- [ ] Monthly, quarterly, and yearly cadence each expand correctly, and the clamped month-end and
      leap-day cases are visible and labeled.
- [ ] Every generated occurrence carries an explanation and a working trace back to its source
      recurring entry.
- [ ] The optional end date is respected: a bounded series stops, the final occurrence on the end
      date is retained, and the horizon beyond it shows a designed empty state.
- [ ] No period is produced twice across a series split, and the boundary reconciliation table
      shows the counts that prove it.
- [ ] Edit-series scopes present their impact before confirmation; a scope the Feature Contract
      does not own is shown as an explicit PO decision, not as designed behavior.
- [ ] Loading, empty, partial, stale, validation, submitting, request error, success, unsaved,
      disabled, unavailable, and safe-delete states preserve context and offer recovery.
- [ ] Layouts work at 360, 375, 768, 1024, and 1440px without horizontal scrolling, clipped
      actions, or lost hierarchy.
- [ ] Keyboard operation, visible focus, dialog focus return, reduced motion, large text,
      Vietnamese copy, 44px touch targets, and text-plus-shape status encoding are evident.
- [ ] The artifact states its simulated-data and design-only scope and offers PO approve, request
      changes, or reject controls per screen and per flow.

## Public Contract Impact

None. Approval authorizes UX/UI direction only. Cadence semantics, clamping policy, timezone
handling, occurrence identity, and edit-series persistence remain owned by Feature Contract #20
and Backend issue #74. Open questions are annotated in the artifact for sibling tasks rather than
decided by this design.

## Validation Strategy

Follow the repository design-only artifact rule. Open the file from disk and inspect layout,
states, and interactions at 360, 375, 768, 1024, and 1440px. Verify pointer and keyboard paths,
focus return, reduced motion, large-text reflow, no-JavaScript readability, offline operation, and
fixture reconciliation. Product Owner visual acceptance is the completion gate; source test, lint,
and build gates do not apply to this artifact.

## Risks and Rollback

- A schedule preview can read as a production forecast. Mitigation: label the expansion as a
  design-side illustration and keep forecast metrics out of the artifact.
- Clamping can look like a data error. Mitigation: mark clamped occurrences with text and shape and
  explain the rule beside the schedule.
- A series split can imply history rewriting. Mitigation: show the retained past occurrences and
  the exclusive boundary in the impact preview before confirmation.
- Designing an occurrence-level override would exceed Feature #20. Mitigation: present it as a
  disabled option with a stated reason and a PO decision control.

Rollback is deletion of the artifact, this plan directory, and the PO review report. No production
rollback is required.
