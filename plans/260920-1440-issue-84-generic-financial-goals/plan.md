---
title: "Issue #84 generic financial goals & templates design"
description: "Create a polished, self-contained clickable HTML artifact for Product Owner approval of goal template selection, the one generic goal form, goal list/detail, projection explanation, and on-track/at-risk/behind status presentation."
status: complete
priority: P1
effort: "2d"
issue: 84
branch: main
tags: [design, goals, templates, projection, accessibility, frontend]
blockedBy: [7, 9, 10]
blocks: []
created: 2026-09-20
---

# Issue #84 generic financial goals & templates design

## Outcome

Create `docs/generic-financial-goals-templates-review.html`: a high-fidelity, offline, clickable
HTML artifact that lets the Product Owner review how a pilot user picks one of seven goal
templates, fills a single generic goal form, reads the goal list, opens a goal detail with
completion, remaining amount, remaining time and required monthly contribution, understands why a
goal is on track, at risk or behind, and sees the informational disclaimer attached to the
user-entered expected annual return. This is design evidence only, not production frontend and not
the Goal API owned by Backend issue #86.

## Constraints

- Follow `docs/design-guidelines.md`, especially Quiet Heritage, section 5 tokens, section 7.4
  Mục tiêu hierarchy, section 11 state anatomy, section 12 accessibility, and the section 16
  Product Owner clickable-mockup contract.
- Stay inside Feature #24 and backbone `RIKKAUS_WEALTH_OS_MVP_BACKBONE.md:302-329`: seven
  templates, one generic model, the seven listed goal fields, the five listed goal outputs, and an
  informational disclaimer on expected return.
- Reuse the approved baseline fixture so goal values reconcile with the rest of the review set:
  net worth 10,470,000,000 VND, monthly expenses 92,000,000 VND, net cash flow 88,000,000 VND,
  mortgage balance 1,500,000,000 VND, and the 10,000,000 VND monthly principal payment already
  shown in the issue #72 artifact.
- Status thresholds shown in the artifact are a labeled system reference threshold, not a
  universal financial standard, and the projection is a design-side illustration that does not
  define the production calculation or API schema.
- Vietnamese product copy, realistic fictional data, inline CSS and JavaScript, no remote
  dependencies, no server requirement, readable with JavaScript disabled.
- Preserve the approved five-destination shell and the visual language already used by the sibling
  review artifacts in `docs/`.

## Non-goals

- No real API, authentication, persistence, analytics, or production state management.
- No Basic Advisor output, no rule-based insight report, no contribution-linked cash-flow writes;
  those belong to other MVP 1C features.
- No goal-specific planners (no mortgage planner, no retirement planner), no multi-currency goal
  amounts, no goal sharing, no milestone or sub-goal model, no Phase 2 behavior.
- No new required fields and no behavior beyond Feature #24. A scope choice the Feature Contract
  does not yet own is surfaced as an explicit Product Owner decision rather than designed in.
- No production application, schema, dependency, or evergreen guideline changes.

## Design Direction

Continue the Quiet Ledger foundation with a restrained Modern Heritage brand layer so this
artifact reads as one system with its siblings. The thesis for this issue is a visible **gap
line**: every goal is presented as the distance between what the plan contributes and what the
goal requires, so completion, shortfall and status all resolve to the same single comparison the
Product Owner can check by eye.

Design dials: variance 3, motion 2, density 6. Motion stays at 150-250ms with a reduced-motion
alternative, and no financial value is animated.

## Deliverables

- `docs/generic-financial-goals-templates-review.html`: create.
- `plans/reports/design-260920-issue-84-po-review.md`: create during final verification.
- This plan directory and its phase files.

## Phases

| Phase | Name | Status | Dependency | Outcome |
|---|---|---|---|---|
| 1 | [Freeze the goal model, templates, projection rule and fixture](./phase-01-goal-model-templates-fixture.md) | Complete | Feature #24, backbone 302-329 | Lock the seven templates, the generic field set, the projection and status rule, and reconciled goal data. |
| 2 | [Build the clickable HTML artifact](./phase-02-clickable-html-artifact.md) | Complete | Phase 1 | Build the review surface, template picker, generic form, list, detail and projection explanation. |
| 3 | [Complete states, accessibility, and responsive behavior](./phase-03-states-accessibility-responsive.md) | Complete | Phase 2 | Complete recovery states, keyboard and focus handling, and five-width compositions. |
| 4 | [Verify and hand off to the Product Owner](./phase-04-verification-po-handoff.md) | Complete | Phases 1-3 | Record verification evidence and expose the PO decision surface. |

## Screen and Flow Contract

1. Issue boundary, UX map, token reference, and review instructions.
2. **Mục tiêu** list: goal cards with name, template, completion, remaining time, monthly
   contribution need and a text status, plus a summary of total planned contribution against net
   cash flow.
3. **Chọn mẫu mục tiêu**: seven templates as a selection surface, each stating what it prefills
   and what the user still decides.
4. **Tạo mục tiêu**: one generic form for every template, with progressive disclosure of the
   assumption block, inline validation, and an expected-return disclaimer.
5. **Chi tiết mục tiêu**: completion, remaining amount, remaining time, required monthly
   contribution, the gap line, status reasoning, and a "Cách tính" explanation panel.
6. State gallery, status threshold table, responsive annotations, accessibility checklist, and PO
   approval controls.

Primary happy path: goal list -> choose a template -> fill the generic form -> read the live
projection -> save -> open the goal detail -> open "Cách tính" -> adjust the planned contribution
-> see the status change. Recovery paths cover loading, empty list, partial data, stale net-worth
input, validation, submitting, request failure, unsaved changes, disabled submit, unavailable
record, and safe goal deletion.

## Reconciled Fixture

Six goals created from six of the seven templates; the seventh template stays available and unused
so the picker's full inventory is reviewable.

| Goal | Template | Mục tiêu | Đã phân bổ | Ngày đích | Expected return | Planned monthly |
|---|---|---:|---:|---|---:|---:|
| Quỹ dự phòng khẩn cấp | Quỹ dự phòng | 552,000,000 | 350,000,000 | 31/12/2027 | 3.0% | 15,000,000 |
| Mua nhà cho con | Mua nhà | 3,000,000,000 | 1,200,000,000 | 30/06/2031 | 6.0% | 25,000,000 |
| Học phí đại học cho con | Giáo dục | 900,000,000 | 150,000,000 | 31/08/2032 | 5.0% | 8,000,000 |
| Hưu trí | Hưu trí | 15,000,000,000 | 2,150,000,000 | 31/12/2041 | 8.0% | 20,000,000 |
| Tất toán vay mua nhà | Giảm nợ | 1,500,000,000 | 90,000,000 | 31/12/2030 | 0.0% | 10,000,000 |
| Tăng trưởng tài sản ròng | Tăng trưởng tài sản ròng | 15,000,000,000 | 10,470,000,000 | 31/12/2030 | 7.0% | 10,000,000 |

Reconciliation anchors: the emergency-fund goal amount is six months of the approved 92,000,000 VND
monthly expense; the debt-reduction goal amount is the approved 1,500,000,000 VND mortgage balance
and its planned contribution equals the 10,000,000 VND monthly principal payment in the issue #72
recurring fixture; the net-worth goal's allocated amount is the approved 10,470,000,000 VND net
worth; and the six planned contributions sum to exactly 88,000,000 VND, the approved monthly net
cash flow. Reference date is 20/09/2026, so the first counted contribution month is 10/2026.

## Projection Rule Under Review

1. Completion percentage is allocated amount divided by goal amount, capped for display at 100%.
2. Remaining amount is goal amount minus allocated amount, never below zero.
3. Remaining time is the count of contribution months from the month after the reference date
   through the goal month inclusive.
4. Required monthly contribution solves the future value of the allocated amount plus a level
   monthly contribution at one twelfth of the user-entered expected annual return; with a zero
   expected return it reduces to remaining amount divided by remaining months.
5. Status compares the planned contribution to the required contribution against a labeled system
   reference threshold: at or above 100% is Đúng kế hoạch, from 80% up to 100% is Có rủi ro, and
   below 80% is Chậm kế hoạch.

## Observable Acceptance Criteria

- [x] All seven templates are present, each states its prefilled values and what the user still
      decides, and choosing any of them opens the same generic form.
- [x] One generic model covers every goal: name, type, goal amount, allocated amount, goal date,
      planned monthly contribution, and expected annual return, with no template-specific field.
- [x] Completion, remaining amount, remaining time, required monthly contribution and status are
      shown for every goal and match the frozen projection rule.
- [x] Status appears as text plus shape, never color alone, using Đúng kế hoạch, Có rủi ro and
      Chậm kế hoạch, and its threshold is named as a system reference threshold.
- [x] Expected return is clearly user-entered and carries an informational, non-guaranteeing
      disclaimer wherever a projection is shown.
- [x] Every projected number has a working "Cách tính" path that names its inputs, the reference
      date, the rule applied, and the affected goal.
- [x] Loading, empty, partial, stale, validation, submitting, request error, success, unsaved,
      disabled, unavailable, and safe-delete states preserve context and offer recovery.
- [x] Layouts work at 360, 375, 768, 1024, and 1440px without horizontal scrolling, clipped
      actions, or lost hierarchy.
- [x] Keyboard operation, visible focus, dialog focus return, reduced motion, large text,
      Vietnamese copy, 44px touch targets, and text-plus-shape status encoding are evident.
- [x] The artifact states its simulated-data and design-only scope and offers PO approve, request
      changes, or reject controls per screen and per flow.

## Public Contract Impact

None. Approval authorizes UX/UI direction only. The goal schema, the projection formula, status
threshold values, rounding policy, timezone handling, and ownership enforcement remain owned by
Feature Contract #24 and Backend issue #86. Open questions are annotated in the artifact for
sibling tasks rather than decided by this design.

## Validation Strategy

Follow the repository design-only artifact rule. Open the file from disk and inspect layout,
states, and interactions at 360, 375, 768, 1024, and 1440px. Verify pointer and keyboard paths,
focus return, reduced motion, large-text reflow, no-JavaScript readability, offline operation, and
fixture reconciliation against the baseline figures above. Product Owner visual acceptance is the
completion gate; source test, lint, and build gates do not apply to this artifact.

## Risks and Rollback

- A projection can read as a guaranteed forecast. Mitigation: label expected return as
  user-entered, attach the informational disclaimer to every projection surface, and avoid
  outcome language.
- A status chip can read as financial advice. Mitigation: name the threshold as a system reference
  threshold and show the comparison that produced the label.
- Seven templates can invite seven planners. Mitigation: prove in the artifact that every template
  opens the same generic form and differs only in prefilled values.
- Designing contribution-to-cash-flow linkage would exceed Feature #24. Mitigation: present it as
  a disabled option with a stated reason and a PO decision control.

Rollback is deletion of the artifact, this plan directory, and the PO review report. No production
rollback is required.
