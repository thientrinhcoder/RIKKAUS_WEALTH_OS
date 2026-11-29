# Design review handoff — Issue #75 monthly cash-flow reports and composition

- Date: 2026-09-20
- Issue: [#75](https://github.com/thientrinhcoder/RIKKAUS_WEALTH_OS/issues/75) (Design, MVP 1B)
- Parent feature: [#21](https://github.com/thientrinhcoder/RIKKAUS_WEALTH_OS/issues/21)
- Artifact: `docs/monthly-cash-flow-reports-composition-review.html`
- Plan: `plans/260920-1436-issue-75-monthly-cash-flow-reports/`

## Outcome

A self-contained, offline clickable HTML artifact is ready for Product Owner review. It covers the
four deliverables the issue names: period controls, comparison and composition charts, drill-down,
and empty/partial states. It also covers passive income by linked asset, which the parent feature
requires.

The design thesis is a single visible reconciliation chain — entry, category, month total, net —
readable in both directions. Every total, share and count in the artifact is computed at runtime
from one entry array, so a displayed number cannot drift from the records behind it.

## Scope delivered

- Period control as a bottom sheet over seven months, with each month's net shown in the picker
  and an explicit "chưa ghi nhận" label for a month with no records.
- Monthly report leading with net cash flow, then income and expense, each KPI drilling down.
- Six-month comparison as a paired bar chart where each column is a button that selects that
  month, exposes exact values through its accessible label, and has a table equivalent.
- Income and expense composition as sorted, direct-labelled bars with a small-group toggle; the
  donut is offered only at five or fewer visible groups and otherwise disabled with the reason
  stated beside the control.
- Category drill-down to the source entries, and entry trace showing why the record belongs to the
  period, its share of the period and of its group, its currency conversion, its recurrence origin
  and its linked asset or liability.
- Passive income grouped by the asset that produced it, with share of total income and an active-
  income counterpart that reconciles to the month's income.
- A ten-state gallery, a state matrix, a responsive matrix, an accessibility checklist and
  per-screen and per-flow Product Owner decision controls.

## Verification evidence

Verified by loading the file from disk with no network, in the built-in browser.

- Runtime reconciliation check, printed in the artifact itself: 6/6 months match the plan fixture,
  net equals income minus expense in all six, and September passive income of 21,565,000 VND plus
  active income of 158,435,000 VND equals total income of 180,000,000 VND.
- September 2026 matches the approved issue #69 catalog exactly: 180,000,000 income, 92,000,000
  expense, 88,000,000 net, 16 entries, 7 income groups and 9 expense groups.
- Primary happy path completes: month, KPI, expense composition, largest group, one entry, trace,
  and back up the chain to the report.
- Secondary happy path completes: passive income, asset group, entry trace of the producing asset.
- Recovery paths verified: empty March 2026, negative April 2026, stale exchange rate, disabled
  donut with stated reason, unavailable target, request error, partial data and unassigned income.
- Donut segments sum exactly to the circle circumference, so the chart cannot misreport a share.
- Dialog focus returns to the control that opened it, for the period sheet, the calculation
  dialog and both chart table dialogs.
- No interactive element inside the prototype is below 44px in height at 360px or at 1024px.
- No horizontal page overflow at a 375px viewport, and no overflow inside the prototype frame at
  any of the five reviewed widths.
- No console errors on load or during the full interaction pass.

## Defects found and fixed during verification

- Comparison chart month and net labels wrapped onto three lines at 360px. Axis labels are now
  short forms with a compact million-đồng net value, stated in the chart note, with exact values
  still available in the accessible label, the table dialog and the KPI.
- The navigation rail rendered on the right at tablet and desktop widths instead of the left.
- The lead net KPI wrapped mid-value in a three-column desktop layout. The lead metric now takes
  its own full-width row, which also states the hierarchy more clearly.
- The entry trace reported the share of the group as the share of the period. It now computes
  against the group total.
- The reconciliation line stacked each figure on its own row instead of reading as a sentence.

## Open questions for Feature Contract #21

1. Which timezone defines the reporting period when a record is entered from another timezone?
2. Should the small-group threshold stay fixed at 5 percent or become a user choice?
3. Should passive income carry its own data-level flag, or continue to be derived from the asset
   link as this design proposes?
4. Should the comparison range stay fixed at six months or offer three, six and twelve?
5. When the exchange rate is missing, should the report fall back to the last stored rate or hold
   the unavailable state as this design proposes?

## Approval boundary

Approval authorizes UX/UI direction only: period selection, comparison and composition
presentation, passive-income grouping, the drill-down chain and the state set. It does not certify
production architecture, aggregation algorithms, API contracts, period or timezone boundaries,
security or implementation readiness. Those remain owned by Feature Contract #21, Frontend issue
#76 and Backend issue #77.

## Public contract impact

None. No application route, component API, schema, migration, environment variable or runtime
behaviour was changed. The only files added are the artifact, the plan directory and this report.
