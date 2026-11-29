---
title: "Issue #87 transparent goal projection & status design"
description: "Create a polished, self-contained clickable HTML artifact for Product Owner approval of the goal projection breakdown, assumption disclosure, what-changed feedback on input changes, and unavailable/expired projection states."
status: complete
priority: P1
effort: "2d"
issue: 87
branch: main
tags: [design, goals, projection, assumptions, states, accessibility]
blockedBy: [21, 24]
blocks: []
created: 2026-09-20
---

# Issue #87 transparent goal projection & status design

## Outcome

Create `docs/transparent-goal-projection-status-review.html`: a high-fidelity, offline, clickable
HTML artifact that lets the Product Owner review how a pilot user reads a goal projection as a
breakdown rather than a single opaque number, sees exactly which assumptions produced it and who
supplied each one, watches the projection and status change when a goal date, contribution or
expected return is edited, and reaches a safe, honest state when a projection cannot be computed
or the goal date has already passed.

This is design evidence only. It is not production frontend, not the projection API owned by
Backend issue #89, and not the projection UI implementation owned by Frontend issue #88.

## Constraints

- Follow `docs/design-guidelines.md`, especially Quiet Heritage, section 5 tokens, section 7.4
  Mục tiêu hierarchy, section 9 money and missing-data rules, section 11 state anatomy, section 12
  accessibility, and the section 16 Product Owner clickable-mockup contract.
- Stay inside Feature #25 and backbone `RIKKAUS_WEALTH_OS_MVP_BACKBONE.md:319-329,434-443`: a
  transparent future-value method, required contribution, status rules, and no implication that
  the expected return is guaranteed.
- Reuse the issue #84 goal fixture unchanged so the two artifacts reconcile: the same six forward
  goals, the same reference date 20/09/2026, and the same 88,000,000 VND total planned monthly
  contribution equal to the approved net cash flow.
- Do not redesign what issue #84 already delivered. Template selection, the generic goal form and
  the goal list appear only as entry context for a projection; this issue owns the breakdown, the
  assumption ledger, the what-changed feedback and the unavailable/expired states.
- Missing or uncomputable outputs render as "Không khả dụng", never as zero.
- Vietnamese product copy, realistic fictional data, inline CSS and JavaScript, no remote
  dependencies, no server requirement, readable with JavaScript disabled.

## Non-goals

- No real API, authentication, persistence, analytics, or production state management.
- No Basic Advisor or rule-based insight report; that is a separate MVP 1C feature.
- No goal creation flow, no template picker, no multi-currency goals, no milestones, no inflation
  model, no tax or fee model, no Monte Carlo or scenario ranges, no Phase 2 behavior.
- No production application, schema, dependency, or evergreen guideline changes.

## Design Direction

Continue the Quiet Ledger foundation with a restrained Modern Heritage brand layer so this
artifact reads as one system with its siblings. The thesis for this issue is the **breakdown
column**: the projected value at the goal date is never shown as a single number, it is always
shown as two stacked contributions — what the already-allocated amount grows into, and what the
future monthly contributions accumulate into — measured against the goal amount drawn across the
column as a threshold line. Every other surface in the artifact reads off that same column, so a
reviewer learns one device and can then audit the assumption ledger, the what-changed diff and
the expired states against it.

Design dials: variance 3, motion 2, density 6. Motion stays at 150-250ms with a reduced-motion
alternative, and no financial value is animated.

## Deliverables

- `docs/transparent-goal-projection-status-review.html`: create.
- `plans/reports/design-260920-issue-87-po-review.md`: create during final verification.
- This plan directory and its phase files.

## Phases

| Phase | Name | Status | Dependency | Outcome |
|---|---|---|---|---|
| 1 | [Freeze the projection method, assumption ledger and fixture](./phase-01-method-assumptions-fixture.md) | Complete | Feature #25, backbone 319-329 | Lock the future-value decomposition, the assumption inventory with sources, the status rule, and the edge-case goals. |
| 2 | [Build the breakdown and what-changed prototype](./phase-02-breakdown-whatchanged-prototype.md) | Complete | Phase 1 | Build the review surface, the breakdown column, the assumption ledger, the live recompute diff, and the calculation dialog. |
| 3 | [Complete unavailable, expired, and recovery states](./phase-03-unavailable-expired-states.md) | Complete | Phase 2 | Complete the expired and uncomputable states, accessibility, and the five-width compositions. |
| 4 | [Verify and hand off to the Product Owner](./phase-04-verification-po-handoff.md) | Complete | Phases 1-3 | Record verification evidence and expose the PO decision surface. |

## Screen and Flow Contract

1. Issue boundary, UX map, token reference, and review instructions.
2. **Dự phóng mục tiêu**: the breakdown column, the five outputs, the status line, and the single
   sentence that interprets the gap at the goal date.
3. **Giả định đang dùng**: every assumption behind the number, each labeled with its source — user
   entered, system reference, or explicitly not modelled.
4. **Điều chỉnh & so sánh**: edit goal date, monthly contribution and expected return, then read
   a before/after diff of all five outputs with the input that caused the change named explicitly.
5. **Cách tính**: the numeric derivation step by step, using the goal's own values.
6. **Không khả dụng & quá hạn**: overdue-unreached, overdue-reached, no remaining contribution
   month, missing goal date, stale input, and the non-enumerating unavailable-record state.
7. State gallery, status threshold table, responsive annotations, accessibility checklist, and PO
   approval controls.

Primary happy path: goal list -> open a projection -> read the breakdown column -> open the
assumption ledger -> change the monthly contribution -> read the what-changed diff -> open
"Cách tính" -> undo the change. Recovery paths cover loading, partial data, stale net-worth
input, validation, uncomputable projection, expired goal, unavailable record, and undo.

## Reconciled Fixture

The six forward goals are carried over unchanged from issue #84 and still sum to the approved
88,000,000 VND monthly net cash flow. Reference date is 20/09/2026, so the first counted
contribution month is 10/2026.

| Goal | Số tháng còn lại | Cần mỗi tháng | Kế hoạch | Tỷ lệ | Trạng thái |
|---|---:|---:|---:|---:|---|
| Quỹ dự phòng khẩn cấp | 15 | 12.358.000 | 15.000.000 | 121,4% | Đúng kế hoạch |
| Mua nhà cho con | 57 | 21.371.000 | 25.000.000 | 117,0% | Đúng kế hoạch |
| Học phí đại học cho con | 71 | 8.475.000 | 8.000.000 | 94,4% | Có rủi ro |
| Hưu trí | 183 | 21.760.000 | 20.000.000 | 91,9% | Có rủi ro |
| Tất toán vay mua nhà | 51 | 27.648.000 | 10.000.000 | 36,2% | Chậm kế hoạch |
| Tăng trưởng tài sản ròng | 51 | 15.448.000 | 10.000.000 | 64,7% | Chậm kế hoạch |

Three edge-case goals exist only to make the unavailable and expired states reviewable. They carry
no forward monthly contribution, so the 88,000,000 VND reconciliation above is unaffected.

| Goal | Ngày đích | Mục tiêu | Đã phân bổ | Trạng thái minh họa |
|---|---|---:|---:|---|
| Đổi xe gia đình | 31/08/2026 | 800.000.000 | 620.000.000 | Quá hạn, chưa đạt |
| Du lịch châu Âu | 31/07/2026 | 250.000.000 | 250.000.000 | Quá hạn, đã đạt |
| Quà kỷ niệm 20 năm | 30/09/2026 | 120.000.000 | 95.000.000 | Không còn tháng đóng góp nào |

Focus goal for the breakdown walkthrough is **Mua nhà cho con**: 57 contribution months at a
user-entered 6,0%/năm compounded monthly. The already-allocated 1.200.000.000 ₫ grows to
1.594.581.665 ₫, the 25.000.000 ₫ monthly contributions accumulate to 1.644.090.271 ₫, the
projected total is 3.238.671.937 ₫ against a 3.000.000.000 ₫ goal, a surplus of 238.671.937 ₫.

## Projection Rule Under Review

1. Remaining time is the count of contribution months from the month after the reference date
   through the goal month inclusive. Zero or fewer months means no projection is computed.
2. Projected value at the goal date is the future value of the allocated amount plus the future
   value of a level monthly contribution, both at one twelfth of the user-entered expected annual
   return, with contributions treated as arriving at the end of each month.
3. Required monthly contribution is the level contribution that makes the projected value equal
   the goal amount; with a zero expected return it reduces to remaining amount divided by
   remaining months.
4. Status compares the planned contribution to the required contribution against a labeled system
   reference threshold: at or above 100% is Đúng kế hoạch, from 80% up to 100% is Có rủi ro, and
   below 80% is Chậm kế hoạch.
5. When any required input is missing, or no contribution month remains, the affected output is
   "Không khả dụng" with the missing input named, never zero and never a status label.
6. When the goal date has already passed, the goal reports a lifecycle state — Quá hạn or Đã đạt
   mục tiêu — instead of a plan-adequacy status, because no future contribution month exists.

## Observable Acceptance Criteria

- [x] Every projected number appears as a breakdown of named inputs, never as a bare figure, and
      the breakdown column reconciles to the projected total shown beside it.
- [x] The assumption ledger lists every assumption behind the projection and labels each one as
      user-entered, a system reference, or explicitly not modelled.
- [x] Changing goal date, monthly contribution, or expected return updates all five outputs
      immediately and produces a before/after diff naming the input that caused the change.
- [x] The diff is reversible from a visible undo control that restores the saved values.
- [x] Expected return is clearly user-entered and carries an informational, non-guaranteeing
      disclaimer on every surface that shows a projection.
- [x] Uncomputable outputs render as "Không khả dụng" with the missing input named; no output
      falls back to zero.
- [x] Overdue-unreached, overdue-reached, and no-remaining-month goals each have a designed state
      with a stated consequence and a safe next action.
- [x] An unavailable record uses the non-enumerating message "Không thể mở mục này" and a safe
      return path.
- [x] Status appears as text plus shape, never colour alone, and its threshold is named as a
      system reference threshold.
- [x] Layouts work at 360, 375, 768, 1024, and 1440px without horizontal scrolling, clipped
      actions, or lost hierarchy.
- [x] Keyboard operation, visible focus, dialog focus return, reduced motion, large text,
      Vietnamese copy, 44px touch targets, and a text equivalent for the breakdown column are
      evident.
- [x] The artifact states its simulated-data and design-only scope and offers PO approve, request
      changes, or reject controls per screen and per flow.

## Public Contract Impact

None. Approval authorizes UX/UI direction only. The projection formula, contribution timing
convention, rounding policy, threshold values, decimal precision, timezone handling, expired-goal
lifecycle, and ownership enforcement remain owned by Feature Contract #25, Frontend issue #88 and
Backend issue #89. Open questions are annotated in the artifact for sibling tasks rather than
decided by this design.

## Validation Strategy

Follow the repository design-only artifact rule. Open the file from disk and inspect layout,
states, and interactions at 360, 375, 768, 1024, and 1440px. Verify pointer and keyboard paths,
focus return, reduced motion, large-text reflow, no-JavaScript readability, offline operation, and
fixture reconciliation against the figures above. Product Owner visual acceptance is the
completion gate; source test, lint, and build gates do not apply to this artifact.

## Risks and Rollback

- A breakdown can read as a guaranteed forecast. Mitigation: label the expected return as
  user-entered on every projection surface, keep the disclaimer adjacent to the breakdown column,
  and describe outputs as dự phóng rather than as a result.
- A what-changed diff can read as advice to make the change. Mitigation: the diff reports the
  arithmetic consequence only, offers undo, and never recommends a value.
- An assumption ledger can imply the system models more than it does. Mitigation: the ledger
  includes a "Chưa xét" class that names lạm phát, thuế and phí as explicitly not modelled.
- Expired-goal labels are not yet in the Feature Contract. Mitigation: present them as a design
  proposal and raise them as an explicit Product Owner decision rather than designing them in
  silently.

Rollback is deletion of the artifact, this plan directory, and the PO review report. No production
rollback is required.
