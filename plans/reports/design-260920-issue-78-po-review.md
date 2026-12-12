# Issue #78 — Three-month cash-flow forecast design, verification and PO handoff

Date: 2026-09-20 · Branch: main · Artifact:
[`docs/three-month-cash-flow-forecast-review.html`](../../docs/three-month-cash-flow-forecast-review.html)
· Plan: [`plans/260920-1437-issue-78-three-month-cash-flow-forecast/`](../260920-1437-issue-78-three-month-cash-flow-forecast/plan.md)

## Outcome

The design artifact is complete and ready for Product Owner review. It covers the four
deliverables the issue names: the forecast timeline, the minimum-balance signal, the assumptions
surface, and the source-trace interaction. It is a design-only artifact using simulated data; it
does not touch the application, and it does not define the production calculation.

## What was inspected

The file was opened from disk with no network and no server. Every figure it displays is computed
at load time from the fixture, so the narrative and the tables cannot diverge. The following was
read back from the rendered DOM rather than assumed.

### Fixture reconciliation

| Month | Income | Expense | Net | Closing balance | Occurrences |
|---|---:|---:|---:|---:|---:|
| 10/2026 | 148,300,000 ₫ | 65,400,000 ₫ | +82,900,000 ₫ | 732,900,000 ₫ | 8 |
| 11/2026 | 146,800,000 ₫ | 65,400,000 ₫ | +81,400,000 ₫ | 814,300,000 ₫ | 7 |
| 12/2026 | 152,065,000 ₫ | 73,650,000 ₫ | +78,415,000 ₫ | 892,715,000 ₫ | 10 |
| Total | 447,165,000 ₫ | 204,450,000 ₫ | +242,715,000 ₫ | 892,715,000 ₫ | 25 |

Eleven visible records produce those 25 occurrences: ten recurring entries from the issue #72
review and one liability payment schedule from the issue #60 review. Every amount, cadence, anchor
day, start date, and end date was carried over unchanged from those artifacts.

The lowest projected position is 650,000,000 ₫ on 01/10/2026, the opening balance before the
October salary lands. It matches no month-end balance, which is the point: a month-end report would
hide it. The reference threshold is 68,150,000 ₫, one month of average projected expense, giving
9.5 months of cover.

### Traceability

The path from an aggregate to a source record was walked end to end for both source kinds. From
the forecast, opening October reaches eight occurrence lines; opening the Khoản vay sửa nhà line
reaches an occurrence detail that states why the amount is projected, lists the schedule day,
maturity, interest rate, and collateral, and opens a dialog naming the liability record itself. The
same path was walked for the quarterly USD dividend, which displays the original 150 USD, the rate
of 25,100 ₫/USD, and the rate date of 12/09/2026.

### De-duplication

The Khoản vay mua căn hộ schedule of 18,750,000 ₫ per month is suppressed because the liability
already has two linked recurring entries totalling 16,250,000 ₫. The suppressed schedule stays
visible with its reason, and the 2,500,000 ₫ per month residual is stated rather than hidden. It is
raised as question 4 for the Feature Contract instead of being resolved by this design.

### Exclusions

Six records are absent from the forecast and all six are listed with a reason and a next action:
the de-duplicated mortgage schedule; Dư nợ ký quỹ HOSE, which matures inside the horizon but has no
payment schedule and therefore raises a partial-data signal on November rather than an invented
amount; Thẻ tín dụng An Tín and Bảo lãnh hợp đồng thiết bị, which have no applicable schedule;
Khoản phải trả đối tác, due before the horizon; and the yearly Bảo hiểm entry, whose next
occurrence is 12/09/2027.

### States

All eleven designed states render: adequate cover, thin cover, negative balance, insufficient data,
loading, no sources, partial liability schedule, stale exchange rate, stale opening balance, load
failure, and unavailable target. The negative and thin variants live in the state gallery rather
than in the main path, because the approved fixture is a healthy profile and faking a negative
balance in the live data would break reconciliation with the sibling artifacts.

### Responsive and accessibility

Checked at 375px and 768px with the document scroll width measured against the viewport: no
horizontal page scroll at either width. The UX map and the balance chart scroll inside their own
containers by design. The viewport switcher composes 360, 375, 768, 1024, and 1440px and annotates
what changes at each.

All fifteen chart points are keyboard focusable, each carries an accessible label naming its date
and balance, the lowest point says so in its label, and focusing a point updates a polite live
region with the exact figure and an itemised list of that day's movements. A table equivalent of
the whole chart is available behind a labelled toggle. Status is encoded with text and shape
throughout, never colour alone. The trace dialog returns focus to the control that opened it.
Switching prototype views moves focus to the new section. With scripting disabled, sections 01,
02, 04, 05, and 06 remain readable and the frozen reconciliation figures are present in a
`noscript` block.

## Defects found and fixed during verification

Three were found by reading the rendered output and all three are fixed:

1. The opening chart point announced itself as "Đầu kỳ" with no date; it now announces the absolute
   date and states that the figure is the opening balance.
2. The chart readout concatenated a day's movements into one run-on string with a single trailing
   currency symbol; it now renders an itemised list with the unit on each amount.
3. The chart legend claimed the reference-threshold line is always drawn. It is drawn only when the
   threshold falls inside the plotted value range, which is not the case for this fixture; the
   legend now says so and points to the gauge in the signal card, which always carries it.

## Open questions for Feature Contract #22

These are surfaced in the artifact rather than decided by it.

1. Is the horizon the next three complete calendar months, or a rolling ninety days from today?
2. Does the opening balance come from cash and cash equivalents only, or does it include term
   deposits?
3. A liability maturing inside the horizon with no payment schedule currently raises a warning. Should
   it instead be treated as an obligation falling due in full?
4. Should the difference between a loan's payment schedule and the sum of its linked recurring
   entries be reconciled at data-entry time, or only reported in the forecast?
5. Should the minimum-balance reference threshold stay at one month of projected expense, or become
   a value the user sets?

## Verification gaps

No test, lint, typecheck, or build gate applies to a design-only HTML artifact, and none was run.
Product Owner visual acceptance is the completion gate. Screen-reader announcement order was
reasoned from the accessibility tree and the live-region wiring rather than confirmed with an
actual screen reader; a pilot pass with VoiceOver or NVDA is worth doing before frontend issue #79
implements the balance chart.
