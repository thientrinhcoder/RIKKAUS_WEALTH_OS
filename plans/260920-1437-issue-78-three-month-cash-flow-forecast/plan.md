---
title: "Issue #78 three-month cash-flow forecast design"
description: "Create a polished, self-contained clickable HTML artifact for Product Owner approval of the three-month forecast timeline, minimum-balance signal, assumptions surface, and source-trace interaction."
status: complete
priority: P1
effort: "2d"
issue: 78
branch: main
tags: [design, cash-flow, forecast, accessibility, frontend]
blockedBy: [16, 20]
blocks: []
created: 2026-09-20
---

# Issue #78 three-month cash-flow forecast design

## Outcome

Create `docs/three-month-cash-flow-forecast-review.html`: a high-fidelity, offline, clickable HTML
artifact that lets the Product Owner review how the next three months of cash flow are presented
(forecast timeline), how the lowest projected cash position is communicated (minimum-balance
signal), which inputs the projection rests on (assumptions), and how any projected amount is
traced back to the visible source record that produced it (source trace).

This is design evidence only. It is not production frontend and not the forecast service owned by
Backend issue #80.

## Constraints

- Follow `docs/design-guidelines.md`, especially Quiet Heritage, section 5 tokens, section 7.3
  Dòng tiền hierarchy, section 10 charts, section 11 state anatomy, section 12 accessibility, and
  the section 16 Product Owner clickable-mockup contract.
- Stay inside Feature #22: the forecast may consume only visible recurring cash-flow entries and
  visible scheduled liabilities; every projected amount must be traceable; the negative and
  minimum balance cases must be identified correctly.
- Reuse the approved sibling fixtures without renumbering them: the eleven recurring series from
  the issue #72 review and the six liabilities from the issue #60 review.
- The projection shown in the artifact is a deterministic design-side illustration and must be
  labeled as such. It does not define the production calculation, API schema, or timezone policy.
- Vietnamese product copy, realistic fictional data, inline CSS and JavaScript, no remote
  dependencies, no server requirement, readable with JavaScript disabled.
- Preserve the approved five-destination shell and the visual language of the sibling review
  artifacts in `docs/`, so the set reads as one system.

## Non-goals

- No real API, authentication, persistence, analytics, or production state management.
- No monthly reporting, composition charts, or financial-health indicator output; those belong to
  other MVP 1B features.
- No what-if scenario editing, no user-adjustable growth or inflation assumptions, no horizon
  longer than three months, no Phase 2 behavior.
- No recurrence rule editing; that surface is owned by issue #72 and is only linked to from here.
- No production application, schema, dependency, or evergreen guideline changes.

## Design Direction

Continue the Quiet Ledger foundation with a restrained Modern Heritage brand layer. The thesis for
this issue is a **single continuous balance line**: the forecast is presented as one running cash
position across three months rather than three independent month cards, because the question the
pilot user actually asks is "when am I lowest, and why". The minimum point is marked on that line,
named with an absolute date, and is always one tap from the records that produced it.

Every projected number is shown with its provenance one level away: month → source line →
occurrence → source record. No aggregate exists in the artifact without a visible path down to a
record the user entered.

Design dials: variance 3, motion 2, density 6. Motion stays at 150-250ms with a reduced-motion
alternative, and no financial value is animated.

## Deliverables

- `docs/three-month-cash-flow-forecast-review.html`: create.
- `plans/reports/design-260920-issue-78-po-review.md`: create during final verification.
- This plan directory and its phase files.

## Phases

| Phase | Name | Status | Dependency | Outcome |
|---|---|---|---|---|
| 1 | [Freeze the forecast fixture and reconciliation rules](./phase-01-forecast-fixture-rules.md) | Complete | Issue #72 and #60 fixtures | Lock horizon, opening balance, inclusion/exclusion rules, de-duplication rule, and every projected number. |
| 2 | [Build the clickable HTML artifact](./phase-02-clickable-html-artifact.md) | Complete | Phase 1 | Build the review surface, balance line, month breakdown, occurrence explanation, source trace, and assumptions surface. |
| 3 | [Complete states, accessibility, and responsive behavior](./phase-03-states-accessibility-responsive.md) | Complete | Phase 2 | Complete the minimum-balance state family, recovery states, keyboard and focus handling, and five-width compositions. |
| 4 | [Verify and hand off to the Product Owner](./phase-04-verification-po-handoff.md) | Complete | Phases 1-3 | Record verification evidence and expose the PO decision surface. |

## Screen and Flow Contract

1. Issue boundary, UX map, token reference, and review instructions.
2. **Dự báo ba tháng**: the minimum-balance signal, the continuous balance line for 10/2026 to
   12/2026, per-month net and closing balance, and the count of contributing source records.
3. **Chi tiết tháng**: one month decomposed into its income lines and expense lines, each line
   naming the source record and the date the amount lands.
4. **Chi tiết kỳ**: one projected occurrence with its explanation, its facts, and an explicit trace
   button back to the recurring entry or the liability schedule that produced it.
5. **Giả định và nguồn**: the assumption list, the included-source inventory, and the excluded
   record table with the reason each record is absent.
6. State gallery, reconciliation tables, responsive annotations, accessibility checklist, and PO
   approval controls.

Primary happy path: open the forecast → read the minimum-balance signal → open the lowest month →
open an expense line → read why it is projected → trace to the source recurring entry → return to
the forecast. Recovery paths cover loading, no source records, partial liability schedule, stale
exchange rate, stale opening balance, unavailable target, and request failure with retry.

## Reconciled Fixture

Today is 20/09/2026. The horizon is the next three complete calendar months, 10/2026 to 12/2026.
The opening balance is the cash and cash-equivalent position of 650,000,000 VND valued 20/09/2026.
The exchange rate is 1 USD = 25,100 VND entered 12/09/2026.

### Included recurring entries (issue #72 fixture)

| Series | Type | Amount | Cadence | Day | Occurs in horizon |
|---|---|---:|---|---:|---|
| Lương | Income | 132,000,000 | Monthly | 01 | 10, 11, 12 |
| Thu nhập cho thuê | Income | 14,800,000 | Monthly | 03 | 10, 11, 12 |
| Cổ tức (150 USD) | Income | 3,765,000 | Quarterly | 15 | 12 |
| Lãi tiền gửi | Income | 1,500,000 | Monthly | 20 | 10 only, series ends 20/10/2026 |
| Thu nhập trái phiếu hoặc quỹ | Income | 1,500,000 | Quarterly | 22 | 12 |
| Chi phí sinh hoạt | Expense | 23,400,000 | Monthly | 01 | 10, 11, 12 |
| Nhà ở | Expense | 18,750,000 | Monthly | 20 | 10, 11, 12 |
| Thuế và phí | Expense | 8,250,000 | Quarterly | 15 | 12 |
| Thanh toán gốc công nợ | Expense | 10,000,000 | Monthly | 20 | 10, 11, 12 |
| Thanh toán lãi | Expense | 6,250,000 | Monthly | 20 | 10, 11, 12 |
| Bảo hiểm | Expense | 5,400,000 | Yearly | 12/09 | none, next is 12/09/2027 |

### Included liability schedules (issue #60 fixture)

| Liability | Payment | Day | In forecast |
|---|---:|---:|---|
| Khoản vay sửa nhà | 7,000,000 | 05 | Yes, 10, 11, 12 |
| Khoản vay mua căn hộ | 18,750,000 | 20 | No, de-duplicated against its linked recurring entries |

### Projected result

| Month | Income | Expense | Net | Closing balance |
|---|---:|---:|---:|---:|
| 10/2026 | 148,300,000 | 65,400,000 | +82,900,000 | 732,900,000 |
| 11/2026 | 146,800,000 | 65,400,000 | +81,400,000 | 814,300,000 |
| 12/2026 | 152,065,000 | 73,650,000 | +78,415,000 | 892,715,000 |

The lowest projected cash position is the opening balance of 650,000,000 VND on 01/10/2026, before
the October salary lands. The reference threshold is one month of projected recurring expense,
68,150,000 VND, so the signal reads as adequate cover with an explicit multiple of 9.5 months.
The minimum is deliberately not a month-end value, because month-end reporting would hide it.

## Inclusion and Reconciliation Rules Under Review

1. Only records the user can currently see contribute. A record that is not in the catalog, or has
   no schedule, cannot enter the forecast even when an obligation is known to exist.
2. A liability payment schedule is not added when the same liability already has linked recurring
   cash-flow entries, so the obligation is counted exactly once.
3. The de-duplicated schedule stays visible with its reason and with the difference it would have
   introduced, rather than disappearing silently.
4. The minimum balance is evaluated on every date an amount lands, not on month-end balances.
5. A liability inside the horizon with no payment schedule produces a partial-data signal on the
   affected month instead of an invented amount.
6. USD-denominated sources display the original amount, the rate used, and the rate date.
7. Occurrence dates inherit the issue #72 clamping rule: an anchor day absent from a month moves to
   that month's last day and is labeled as moved.

## Observable Acceptance Criteria

- [ ] The forecast covers exactly three complete months and states its horizon and its as-of date.
- [ ] Every projected amount reaches its source record in at most three taps, and the trace names
      the record, its type, its date, and its cadence or schedule.
- [ ] The minimum-balance signal names an absolute date, the amount, the reference threshold, and
      the interpretation, and it uses text plus shape rather than color alone.
- [ ] The negative, thin, adequate, and insufficient-data variants of the signal are all designed.
- [ ] The assumptions surface lists every input the projection rests on, each with its source and
      its date, and states plainly that the projection is not a guaranteed outcome.
- [ ] Excluded records are visible with the reason for exclusion; no obligation disappears without
      explanation.
- [ ] The de-duplication rule is demonstrated with both sides of the overlap visible and the
      residual difference stated rather than hidden.
- [ ] Loading, empty, partial, stale, error, success, disabled, and unavailable-target states
      preserve context and offer recovery.
- [ ] Layouts work at 360, 375, 768, 1024, and 1440px without horizontal scrolling, clipped
      actions, or lost hierarchy.
- [ ] Keyboard operation, visible focus, dialog focus return, reduced motion, large text,
      Vietnamese copy, 44px touch targets, and a text alternative for the balance line are evident.
- [ ] The artifact states its simulated-data and design-only scope and offers PO approve, request
      changes, or reject controls per screen and per flow.

## Public Contract Impact

None. Approval authorizes UX/UI direction only. Horizon definition, opening-balance source,
de-duplication policy, minimum-balance threshold, occurrence identity, and timezone handling
remain owned by Feature Contract #22 and Backend issue #80. Open questions are annotated in the
artifact for sibling tasks rather than decided by this design.

## Validation Strategy

Follow the repository design-only artifact rule. Open the file from disk and inspect layout,
states, and interactions at 360, 375, 768, 1024, and 1440px. Verify pointer and keyboard paths,
focus return, reduced motion, large-text reflow, no-JavaScript readability, offline operation, and
fixture reconciliation against the issue #72 and #60 artifacts. Product Owner visual acceptance is
the completion gate; source test, lint, and build gates do not apply to this artifact.

## Risks and Rollback

- A forecast can be read as a promise. Mitigation: label it a projection from visible records,
  state the assumptions inline, and avoid growth language and celebratory motion.
- A healthy fixture can hide the negative case. Mitigation: design the full minimum-balance state
  family in the state gallery rather than faking a negative balance in the main path.
- De-duplication can look like a missing payment. Mitigation: keep the suppressed schedule visible
  with its reason and its residual difference.
- A missing liability schedule can look like a zero obligation. Mitigation: raise a partial-data
  signal on the affected month and name the record that needs a schedule.

Rollback is deletion of the artifact, this plan directory, and the PO review report. No production
rollback is required.
