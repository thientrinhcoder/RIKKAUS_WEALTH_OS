---
title: "Issue #75 monthly cash-flow reports and composition design"
description: "Create a polished, self-contained clickable HTML artifact for Product Owner approval of period controls, income/expense comparison, composition charts, passive income by asset, drill-down to source records, and empty/partial states."
status: complete
priority: P1
effort: "2d"
issue: 75
branch: main
tags: [design, cash-flow, reporting, charts, accessibility]
blockedBy: [19, 20]
blocks: []
created: 2026-09-20
---

# Issue #75 monthly cash-flow reports and composition design

## Outcome

Create `docs/monthly-cash-flow-reports-composition-review.html`: a high-fidelity, offline,
clickable HTML artifact that lets the Product Owner review how a month is selected, how income,
expense and net cash flow are compared across months, how income and expense composition are
presented, how passive income is grouped under the correct asset, how any figure drills down to
its source entries, and how empty and partial months are handled. This is design evidence only.
It is not production frontend and not the monthly aggregation API owned by Backend issue #77.

## Constraints

- Follow `docs/design-guidelines.md`, especially Quiet Heritage, section 5 tokens, section 7.3
  Dong tien hierarchy, section 10 data visualization, section 11 state anatomy, section 12
  accessibility, and the section 16 Product Owner clickable-mockup contract.
- Stay inside Feature #21: monthly income, expense and net cash flow; income composition; expense
  composition; passive income by linked asset; drill-down to source records. No three-month
  forecast and no financial-health indicators.
- Reuse the approved MVP 1B fixture so September 2026 reconciles with the issue #69 catalog at
  180,000,000 VND income, 92,000,000 VND expense and 88,000,000 VND net.
- Every displayed total is derived in the artifact by summing the same entry array the drill-down
  shows, so totals cannot drift from entries.
- Composition follows section 10: a donut is offered only at five or fewer visible groups, and is
  otherwise disabled with a stated reason in favour of a sorted, direct-labelled bar.
- Vietnamese product copy, realistic fictional data, inline CSS and JavaScript, no remote
  dependencies, no server requirement, readable with JavaScript disabled.
- Preserve the approved five-destination shell and the visual language of the sibling review
  artifacts in `docs/`.

## Non-goals

- No real API, authentication, persistence, analytics or production state management.
- No three-month forecast, forecast-month source breakdown, financial-health indicators or
  rule-based insights; those belong to other MVP 1B features.
- No recurrence editing, no cash-flow CRUD; #69 and #72 own those surfaces and this artifact only
  links into them.
- No export, no budget, no category targets, no period comparison beyond the reviewed months, and
  no Phase 2 behaviour.
- No production application, schema, dependency or evergreen guideline changes.

## Design Direction

Continue the Quiet Ledger foundation with a restrained Modern Heritage brand layer so this
artifact reads as one system with the sibling cash-flow reviews. The thesis for this issue is a
visible **reconciliation chain**: entry, category, month total, net. The same chain is readable
downward from the KPI and upward from an individual entry, and every chart is a view of that one
chain rather than a separate decorative layer.

Design dials: variance 3, motion 2, density 6. Motion stays at 150-250ms with a reduced-motion
alternative, and no financial value is animated.

## Deliverables

- `docs/monthly-cash-flow-reports-composition-review.html`: create.
- `plans/reports/design-260920-issue-75-po-review.md`: create during final verification.
- This plan directory and its phase files.

## Phases

| Phase | Name | Status | Dependency | Outcome |
|---|---|---|---|---|
| 1 | [Freeze reporting rules and reconciled fixture](./phase-01-reporting-contract-fixture.md) | Complete | Feature #21, issue #69 fixture | Lock period semantics, composition rules, passive-income grouping and six months of reconciled entries. |
| 2 | [Build the clickable HTML artifact](./phase-02-clickable-html-artifact.md) | Complete | Phase 1 | Build the review surface, period control, comparison and composition charts, and the drill-down chain. |
| 3 | [Complete states, accessibility and responsive behaviour](./phase-03-states-accessibility-responsive.md) | Complete | Phase 2 | Complete recovery states, chart accessibility, keyboard and focus handling, and five-width compositions. |
| 4 | [Verify and hand off to the Product Owner](./phase-04-verification-po-handoff.md) | Complete | Phases 1-3 | Record verification evidence and expose the PO decision surface. |

## Screen and Flow Contract

1. Issue boundary, UX map, token reference and review instructions.
2. **Bao cao thang**: period control, income/expense/net KPIs, six-month comparison chart.
3. **Co cau**: income and expense composition with a small-group toggle and a chart-type control.
4. **Chi tiet nhom**: category drill-down listing the source entries that make up the group.
5. **Truy nguon**: a single entry with its currency trace, recurrence origin and linked record.
6. **Thu nhap thu dong**: passive income grouped by the asset that produced it, with share of
   total income and an unassigned group.
7. State gallery, reconciliation tables, responsive annotations, accessibility checklist and PO
   approval controls.

Primary happy path: select a month, read income, expense and net, open expense composition, open
the largest group, open one entry, trace it to its source record, return to the month. Secondary
happy path: open passive income, open one asset group, trace to the producing asset. Recovery
paths cover loading, an empty month, a partial month with a missing exchange rate, a stale rate,
a negative net month, request failure, a disabled donut, and an unavailable target.

## Reconciled Fixture

Six consecutive months of entries, April to September 2026, with September matching the approved
issue #69 catalog exactly. Every category total and every month total in the artifact is computed
from these entries at runtime.

| Month | Income | Expense | Net |
|---|---:|---:|---:|
| 04/2026 | 148,300,000 | 149,650,000 | -1,350,000 |
| 05/2026 | 157,500,000 | 70,800,000 | 86,700,000 |
| 06/2026 | 169,465,000 | 81,050,000 | 88,415,000 |
| 07/2026 | 174,900,000 | 73,900,000 | 101,000,000 |
| 08/2026 | 166,700,000 | 63,650,000 | 103,050,000 |
| 09/2026 | 180,000,000 | 92,000,000 | 88,000,000 |

April is intentionally negative so the negative-net presentation is reviewable. The exchange rate
is 1 USD = 25,100 VND updated 12/09/2026, so the quarterly dividend of 150 USD shows as
3,765,000 VND in March, June, September and December anchors.

September passive income totals 21,565,000 VND, which is 12.0 percent of total income:
apartment rental 14,800,000, ETF dividend 3,765,000, term-deposit interest 1,500,000 and
corporate-bond income 1,500,000.

## Reporting Rules Under Review

1. A month contains an entry when the entry date falls inside that calendar month; no entry is
   counted in two months.
2. Net cash flow is income minus expense for the selected month, with no other adjustment.
3. Category totals sum the entries in that category for the month, and the visible category totals
   sum back to the month total.
4. Passive income is income linked to an asset. Income with no asset link is never silently
   dropped; it appears as an explicitly unassigned group.
5. A USD entry without a usable exchange rate shows the original amount and a stated unavailable
   conversion; it never falls back to zero and the affected totals are marked partial.
6. A month with no entries is an empty state with a create path, not a hidden destination.

## Observable Acceptance Criteria

- [x] The period control selects a month, states the selected period in text, and never leaves the
      selected month ambiguous across KPIs, charts and drill-down.
- [x] Income, expense and net KPIs reconcile with the listed entries, and net equals income minus
      expense in every reviewed month.
- [x] The six-month comparison shows income, expense and net together, exposes exact values on
      tap or focus, and offers a text alternative.
- [x] Income and expense composition are sorted and direct-labelled, the small-group toggle
      produces a stated Khac group, and the donut is available only at five or fewer groups.
- [x] Every category, chart segment and KPI drills down to the source entries, and every entry
      traces back to its record, its currency conversion and its recurrence origin.
- [x] Passive income appears under the correct asset, shows its share of total income, and exposes
      an unassigned group rather than hiding unlinked income.
- [x] Loading, empty, partial, stale, negative net, request error, disabled and unavailable states
      preserve context and offer recovery.
- [x] Layouts work at 360, 375, 768, 1024 and 1440px without horizontal scrolling, clipped actions
      or lost hierarchy.
- [x] Keyboard operation, visible focus, dialog focus return, reduced motion, large text,
      Vietnamese copy, 44px touch targets and text-plus-shape status encoding are evident.
- [x] The artifact states its simulated-data and design-only scope and offers PO approve, request
      changes or reject controls per screen and per flow.

## Public Contract Impact

None. Approval authorizes UX/UI direction only. Aggregation semantics, period boundaries, timezone
handling, passive-income classification and API shape remain owned by Feature Contract #21 and
Backend issue #77. Open questions are annotated in the artifact for sibling tasks rather than
decided by this design.

## Validation Strategy

Follow the repository design-only artifact rule. Open the file from disk and inspect layout,
states, charts and interactions at 360, 375, 768, 1024 and 1440px. Verify pointer and keyboard
paths, focus return, reduced motion, large-text reflow, no-JavaScript readability, offline
operation and fixture reconciliation. Product Owner visual acceptance is the completion gate;
source test, lint and build gates do not apply to this artifact.

## Risks and Rollback

- A composition chart can imply precision the manual data cannot support. Mitigation: pair every
  share with its absolute amount and the entry count behind it.
- A comparison chart can read as a forecast. Mitigation: label the range as recorded months only
  and keep forecast surfaces out of the artifact.
- Passive income can imply an automatic classification rule. Mitigation: state that the grouping
  follows the asset link the user entered, and show the unassigned group.
- A missing exchange rate can silently understate a total. Mitigation: mark the total partial,
  name the affected entry, and offer the update path.

Rollback is deletion of the artifact, this plan directory and the PO review report. No production
rollback is required.
