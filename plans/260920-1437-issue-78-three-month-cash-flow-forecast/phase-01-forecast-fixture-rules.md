# Phase 1 — Freeze the forecast fixture and reconciliation rules

Status: Complete · Depends on: issue #72 and #60 fixtures · Owns: no files, decisions only

## Context

The forecast has no data of its own. It reads recurring cash-flow entries owned by issue #72 and
liability payment schedules owned by issue #60. Before any pixel is drawn, the horizon, the
opening balance, the inclusion rules, and every projected number must be fixed, or the artifact
will show aggregates the Product Owner cannot reconcile against the sibling reviews.

## Requirements

- Horizon is the next three complete calendar months from the as-of date 20/09/2026, so 10/2026
  through 12/2026. The current partial month is not part of the forecast and this is stated.
- Opening balance is the cash and cash-equivalent position of 650,000,000 VND valued 20/09/2026,
  carried from the approved baseline fixture.
- Every recurring series and every liability keeps the identity, amount, cadence, anchor day,
  start date, and end date it already has in the sibling artifacts. No renumbering, no new series.
- A liability payment schedule is excluded when the same liability already has linked recurring
  entries, so an obligation is never counted twice.
- The minimum balance is evaluated on every date an amount lands, never on month-end balances.
- A liability whose maturity falls inside the horizon but has no payment schedule raises a
  partial-data signal instead of contributing an invented amount.

## Steps

1. Expand each recurring series across the horizon using the issue #72 cadence and clamping rules.
2. Expand each liability schedule across the horizon and apply the de-duplication rule.
3. Compute per-date movements, per-month income, expense, net, and closing balance.
4. Compute the running balance on every movement date and identify the lowest point and its date.
5. Compute the reference threshold as one month of projected recurring expense and derive the
   interpretation multiple.
6. Record every excluded record with the reason for exclusion.

## Frozen result

Monthly income is 148,300,000, 146,800,000, and 152,065,000 VND. Monthly expense is 65,400,000,
65,400,000, and 73,650,000 VND. Net is +82,900,000, +81,400,000, and +78,415,000 VND. Closing
balances are 732,900,000, 814,300,000, and 892,715,000 VND.

The lowest projected position is the opening balance of 650,000,000 VND on 01/10/2026, before the
October salary lands. The reference threshold is 68,150,000 VND, one month of projected recurring
expense, giving 9.5 months of cover.

Excluded: the Khoản vay mua căn hộ schedule of 18,750,000 VND per month, de-duplicated against its
linked recurring entries which total 16,250,000 VND, leaving a stated residual of 2,500,000 VND per
month for the Feature Contract to resolve; Dư nợ ký quỹ HOSE, maturity 30/11/2026 with no payment
schedule entered; Thẻ tín dụng An Tín and Bảo lãnh hợp đồng thiết bị, no applicable schedule;
Khoản phải trả đối tác, due 01/09/2026 and outside the horizon; Bảo hiểm, next occurrence
12/09/2027 and outside the horizon.

## Validation

Every figure above is recomputed inside the artifact from the fixture at load time rather than
hard-coded, and the reconciliation tables in the artifact render from the same computation, so a
divergence between narrative and table is not possible.

## Risk and rollback

Risk is a silent drift from the sibling fixtures. Mitigation is that the artifact prints the source
record behind every line. Rollback is discarding this phase's decisions; nothing is written yet.
