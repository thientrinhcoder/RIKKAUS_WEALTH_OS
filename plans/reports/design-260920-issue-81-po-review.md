# Design review evidence — Issue #81 financial-health indicators and insights

Date: 2026-09-20
Issue: [#81](https://github.com/thientrinhcoder/RIKKAUS_WEALTH_OS/issues/81)
Parent feature: [#23](https://github.com/thientrinhcoder/RIKKAUS_WEALTH_OS/issues/23)
Deliverable: [`docs/financial-health-indicators-insights-review.html`](../../docs/financial-health-indicators-insights-review.html)

## Outcome

The clickable review artifact is complete and ready for Product Owner approval. It covers the five
financial-health indicators, their reference-threshold bands, the six rule-based insights with the
approved Nhận định anatomy, the recommended-action content, and the unavailable and partial states
that the Feature acceptance criteria depend on. It is a single 104 KB file with no remote
dependency, no network request, and no server requirement.

## What the artifact contains

Six labelled layers per design-guidelines section 16.2: UX structure and screen map; the design
system and token reference; the reusable KPI card, band rail, insight card and state components;
six screens (Sức khỏe tài chính, Cách tính chỉ số, Nhận định, Chi tiết nhận định, Bản ghi nguồn,
Mẫu trạng thái); the review flows; and the mock interactions including the threshold sheet, the
non-enumerating unavailable-record dialog and the Product Owner decision form.

The design thesis is the **band rail**: one horizontal track per indicator carrying the three
system reference bands with the observed value marked, so the number, its band, and the distance
to the next band read in a single glance. When a denominator is missing the same rail renders as a
hatched, unmarked track, which makes the false-precision guardrail visible rather than implied.

## Indicator definitions adopted

| Chỉ số | Công thức | Kịch bản cơ sở 09/2026 |
|---|---|---:|
| Số tháng dự phòng | Nhóm tài sản thanh khoản ÷ chi phí thiết yếu định kỳ quy về tháng | 30,0 tháng |
| Gánh nặng trả nợ định kỳ | Trả nợ định kỳ trong kỳ ÷ tổng thu nhập trong kỳ | 9,0% |
| Số dư tiền thấp nhất theo dự báo | Nhỏ nhất của số dư cuối tháng trong ba tháng dự báo | 739.900.000 ₫ · 10/2026 |
| Tỷ trọng thu nhập thụ động | Thu nhập có liên kết tài sản ÷ tổng thu nhập trong kỳ | 12,0% |
| Tỷ trọng chi phí thiết yếu | Chi phí thuộc nhóm thiết yếu ÷ tổng chi phí trong kỳ | 83,4% |

The reserve denominator is the recurring essential expense normalized to a month
(61.600.000 ₫), not one month's total, so a single large one-time expense cannot swing the
indicator. Two anti-double-count rules are stated on screen because the approved fixture contains
both a `Nhà ở` entry and a `Thanh toán gốc/lãi` pair linked to the same mortgage.

## Verification performed

Every figure was recomputed independently and then confirmed in the running page.

- **Reconciliation.** Income 180.000.000 ₫, expenses 92.000.000 ₫ and net 88.000.000 ₫ match the
  sixteen-record catalog of review #69. Assets 12.002.000.000 ₫ minus liabilities 1.532.000.000 ₫
  equals net worth 10.470.000.000 ₫, matching review #66 and the section 16.3 baseline. The liquid
  group of 1.850.000.000 ₫ matches the 15,4% figure in review #66.
- **No hard-coded outputs.** Every displayed ratio, total and forecast balance is computed in the
  page from the visible input rows, so a change to an input necessarily moves the indicator.
- **Scenario coverage.** Cơ sở fires one rule (income concentration at 73,3%). Áp lực fires all
  six. Một phần fires none and marks four as "Chưa đánh giá được". Chưa có dữ liệu marks all five
  indicators "Không khả dụng" and all six rules unevaluated.
- **Acceptance criterion "missing denominator does not create false precision".** Confirmed in the
  running page: in both the partial and empty scenarios every affected card renders
  "Không khả dụng" with the missing input named and a completion path. No card renders 0, 0% or a
  bare dash.
- **Partial does not fire a rule.** In the partial scenario the minimum-balance indicator shows
  466.550.000 ₫ tagged "Một phần", and the forecast-negative rule reports "Chưa đánh giá được"
  rather than evaluating. This was verified by reading the rendered rule table, not by inspection
  of the source.
- **Navigation and focus.** Route changes move focus to the new screen heading (verified
  `document.activeElement`). The insight-to-record trace opens the source records; the record
  marked as no longer existing opens the non-enumerating "Không thể mở mục này" dialog instead.
- **Responsive.** No horizontal overflow in any of the twelve scenario-by-screen combinations at
  360px, and none at the page level. The device stage uses container queries so the composition
  follows the simulated device width rather than the reviewer's browser width: one column with
  bottom navigation at 360px, two columns with a navigation rail from 768px, three columns with a
  labelled sidebar and a 45rem bounded reading column at 1024px and above.
- **Offline and console.** No `http`, `src`, `<link>` or `@import` reference anywhere in the file.
  No console errors on load or during the full scenario and state walk.
- **JavaScript disabled.** The `noscript` block carries the five formulas, the baseline values, the
  reconciliation and the six rule thresholds.

Two defects were found during verification and fixed: the KPI grid was taking its column count
from the reviewer's browser width instead of the simulated device width, and the navigation rail
was auto-placing into the wrong grid column at tablet and desktop widths.

## Boundary respected

No API, schema, authentication, persistence or production state management. No monthly report,
composition chart or standalone forecast screen; the forecast appears only as the input to the
minimum-balance indicator and is labelled as such. Frontend #82 and Backend #83 deliverables are
untouched. No evergreen guideline or application file was changed.

## Open questions for Feature Contract #23

These change product meaning rather than presentation, so Design has surfaced them on the artifact
rather than deciding them.

1. Is the essential-expense mapping a fixed system default or user-configurable, and does
   **Giáo dục** belong to Thiết yếu or Có thể điều chỉnh? The proposed mapping puts it in Có thể
   điều chỉnh, which is the contested row.
2. Are the six rule thresholds configurable per user, per deployment, or fixed for the pilot? The
   configuration sheet in the prototype is deliberately disabled pending this answer.
3. Does an income entry count as passive only when linked to an asset, or also by category? The
   fixture contains **Thu nhập kinh doanh** 26.200.000 ₫ with no asset link, currently excluded.
4. When a liability schedule payment and a recurring cash-flow entry describe the same payment,
   which record wins in the forecast and in the debt burden?
5. The issue #63 dashboard fixture records Bất động sản at 6.100.000.000 ₫ while the section 16.3
   baseline and review #66 record 7.500.000.000 ₫. Which is canonical for MVP 1B? This artifact
   follows the section 16.3 baseline and review #66.
