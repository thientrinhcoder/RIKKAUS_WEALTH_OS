# Issue #72 recurring cash-flow schedule expansion: Product Owner review handoff

**Status:** Review-ready
**Artifact:** [`docs/recurring-cash-flow-schedule-expansion-review.html`](../../docs/recurring-cash-flow-schedule-expansion-review.html)
**Plan:** [`plans/260920-1407-issue-72-recurring-schedule-expansion/plan.md`](../260920-1407-issue-72-recurring-schedule-expansion/plan.md)
**Verified:** 20/09/2026 (re-verified after the edit-screen fix below)
**Decision:** Pending Product Owner review

## Delivered review surface

A self-contained, offline, high-fidelity clickable HTML artifact in the approved Quiet Heritage
direction, organised into the six deliverable layers required by `docs/design-guidelines.md`
section 16.2: UX structure, design system, reusable components, screens, user flows, and mock
interactions.

Screens: recurrence rule editor with a live summary sentence, generated schedule on a vertical
schedule spine, occurrence detail with its explanation, source trace back to the recurring entry,
edit-series screen with scope selection and impact preview, and a state gallery.

Primary path: **Quy tắc → Lịch kỳ → Chi tiết kỳ → Mở bản ghi gốc → Sửa chuỗi → Xác nhận tách →
Lịch kỳ mới**. The split is navigable in both directions, so the Product Owner can move between
the ended original series and the new one.

## The five boundary rules under review

1. The start date is inclusive; the first occurrence falls on it.
2. The end date is inclusive; an occurrence on the end date is still generated.
3. An anchor day absent from a target month is clamped to that month's last day, labelled as
   clamped, and never moved into an adjacent month.
4. Each occurrence belongs to exactly one reporting period, the month containing its date.
5. Editing from an occurrence forward ends the original series on the day before, so the two
   series never both produce the boundary period.

## Fixture reconciliation

Eleven recurring series were taken from the approved issue #69 catalog rather than newly authored,
so cadences and September dates do not contradict the sibling artifact. The artifact computes the
September 2026 column from the same data it renders.

| Group | September 2026 |
|---|---:|
| Recurring income (5 series) | 153.565.000 VND |
| One-time income | 26.435.000 VND |
| **Total income** | **180.000.000 VND** |
| Recurring expense (6 series) | 72.050.000 VND |
| One-time expense | 19.950.000 VND |
| **Total expense** | **92.000.000 VND** |
| **Net cash flow** | **88.000.000 VND** |

Dividend income is entered as 150 USD and displayed as 3.765.000 VND at the user-entered rate of
25.100 dated 12/09/2026.

## Verification evidence

| Check | Result |
|---|---|
| Inline JavaScript | Parses cleanly; no external URL, font, or asset dependency; opens from disk. |
| Monthly expansion | Lương from 01/01/2026 produced 01/09, 01/10, 01/11, 01/12/2026, 01/01, 01/02/2027. |
| Quarterly expansion | Cổ tức from 15/03/2026 produced 15/09, 15/12/2026, 15/03, 15/06, 15/09, 15/12/2027. |
| Yearly expansion | Bảo hiểm from 12/09/2024 produced 12/09 for 2026 through 2031. |
| Month-end clamping | Anchor 31 produced 30/09/2026, 31/10/2026, 30/11/2026, 31/12/2026, 31/01/2027, 28/02/2027, with only the short months flagged as clamped. |
| Inclusive end date | Lãi tiền gửi ending 20/10/2026 retained the 20/10/2026 occurrence and marked it as the final one. |
| No double counting | Boundary table for 09/2026 through 02/2027 totals 1 occurrence per month both before and after the split at 01/11/2026. |
| Occurrence trace | Opening 01/11/2026 and choosing the trace control returned to the source entry with a banner stating the occurrence is not a separate record. |
| Edit-series scopes | Whole-series and from-this-occurrence are enabled with distinct impact previews; single-occurrence is disabled with a stated reason. |
| States | Loading with skeleton, empty horizon, missing rate, stale rate, validation, request error, success, and unavailable all render with cause, preserved data, and recovery. |
| Validation | An end date before the start date disables the primary action, shows an inline field error, and shows a summary. |
| Edit-series with an invalid range | A rule that yields no occurrence opens the screen in a designed blocked state naming the cause and the recovery path, with the confirm action and the split scope disabled, instead of failing to open. |
| Dialogs | Confirm, unsaved-change, destructive, and end-series dialogs close by control and by Escape, and focus returns to the invoking control. |
| Responsive | 360, 375, 768, 1024, 1440 checked; document scroll width never exceeded the viewport. |
| Touch targets | No rendered button below 44px in height. |
| Motion and no-JS | Reduced-motion media query present; the rule screen and all static review sections remain readable with JavaScript disabled, with a `noscript` note. |

## Scope boundary

The expansion in the artifact is a deterministic design-side illustration. It does not define the
production calculation service, occurrence identity, persistence on split, or timezone policy;
those remain owned by Feature Contract #20 and Backend issue #74. Frontend issue #73 owns the
production inputs and preview. Approval authorises UX/UI direction only.

## Open questions for Feature Contract #20

1. Is editing a single occurrence without splitting the series in scope? The design currently
   shows this option disabled with its reason stated.
2. When the whole series is edited, is the display history of past occurrences recalculated or
   preserved at its previous values?
3. Does deleting a series remove past occurrences from reporting, or only end the series at the
   current date?
4. Do occurrences carry a stable identifier that reporting and insights can reference after a
   series has been split?
5. Which timezone is authoritative for the anchor day and the month boundary?
