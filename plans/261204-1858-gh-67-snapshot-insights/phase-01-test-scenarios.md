# #67 Explainable Wealth Snapshot insights — test scenarios

Written before the code. Verified by hand against the real API and the local Postgres (no new unit
tests, by Product Owner direction). Every scenario runs at 360px and 1440px.

## Outcome

- `Nhận định` (`/insights`) lists the six rules of `GET /api/v1/wealth-snapshot/insights` in three
  groups, `Đang ổn`, `Cần chú ý`, `Hành động có thể cân nhắc`, plus `Chưa đánh giá được` for
  `UNAVAILABLE` rules.
- Each card shows the metric, the rule and the source, and opens a detail
  (`/insights/<rule>`) with Quan sát → Ngưỡng tham chiếu của hệ thống → Dữ liệu liên quan → Nguồn →
  Hành động có thể cân nhắc → Lưu ý.
- The detail opens a source view (`/insights/<rule>/source`) whose rows open the real record
  (asset, liability, exchange-rate settings, or the dashboard metric) and a safe way back.
- `Tổng quan` shows up to three `ATTENTION` items (`Điều kiện cần xem`) with `Xem tất cả`.
- Every threshold is read from the response, called `ngưỡng tham chiếu của hệ thống`.

## Constraints and non-goals

- One insights request shared by the dashboard, the liability screens and the rate screen.
- No client-side judgement of a status; the client only formats the backend's values.
- `null` values render `Không khả dụng`, never `0 ₫` or `0%`.
- Not here: stored or historical insights, notifications, user thresholds, financial-health
  indicators (#83/#92), the advisor report.

## Scenarios

| # | Data | Steps | Expect |
|---|---|---|---|
| S1 | Design fixture account (5 assets incl. 20.000 USD, rate 25.100 dated 7 days ago, valuation of the apartment 48 days ago, mortgage due in ≤30 days, credit card) | Open `Tổng quan` | `Điều kiện cần xem` shows three cards in order: due, stale valuation, liquidity; `Xem tất cả` opens `/insights` |
| S2 | Same | Open `Nhận định` | Chip `6 quy tắc đã xem`; `Đang ổn` holds the debt ratio; `Cần chú ý` holds concentration, liquidity, due, valuation, rate; `Hành động có thể cân nhắc` names the first item and opens it |
| S3 | Same | Open the liquidity card | Title, `Cần chú ý`, `15,4%`, `1.850.000.000 ₫ / 12.002.000.000 ₫`, threshold `Dưới 20% tổng tài sản` read from `thresholds.minLiquidShare`; ring with `Còn thiếu`; evidence rows; action and note |
| S4 | Same | Detail → `Mở dữ liệu nguồn` → tap an asset row | Asset detail of that record opens; back returns to the source view; `Quay lại an toàn` returns to the detail |
| S5 | Same | Concentration, debt, due, valuation, rate details | Each shows observation with the API's figures and dates, its threshold text, records, source |
| S6 | Same | Rate source → `Tỷ giá USD/VND` row | Opens `/settings/exchange-rate` |
| S7 | All-OK account (VND only, fresh valuations, debt below 40%, liquid ≥ 20%, no category above 50%, a due date beyond 30 days) | `Nhận định` | No `Cần chú ý` group; neutral panel `Chưa có điều kiện nào cần hiển thị`; OK cards listed; rate rule under `Chưa đánh giá được` (no declared rate) |
| S8 | Same | `Tổng quan` | Strip says no rule is above its system reference threshold, link to `Nhận định` |
| S9 | USD asset without a rate | `Nhận định` | Partial notice; three shares and the rate rule `Chưa đánh giá được` with Vietnamese reasons (`Thiếu tỷ giá…`), no `0%`; due and valuation still judged |
| S10 | Fresh account | `Nhận định` | Empty state `Chưa đủ dữ liệu để tạo nhận định`, action `Thêm tài sản` |
| S11 | Overdue payment | Due card/detail | `Quá hạn N ngày`, overdue copy |
| S12 | Unknown rule `/insights/abc` and `/insights/abc/source` | Open | `Không thể mở mục này`, `Về Nhận định` |
| S13 | API stopped | Open `Nhận định`, then `Tổng quan` | Error state with `Thử lại` and `Về Tổng quan`; the dashboard keeps its snapshot and shows an inline insights error |
| S14 | Loading | Throttle | Skeleton with stable height, `Đang tải nhận định` |
| S15 | Rate saved | Settings → save rate → back to `Nhận định` | Rate insight refreshes (whole `['wealth-snapshot']` invalidated) |
| S16 | Liability screens and rate screen | Open a liability detail and the rate settings | Debt threshold and stale-rate warning still read from the shared insights query |
| S17 | Navigation | Any `/insights/...` route | `Nhận định` stays selected in bottom nav (360) and sidebar (1440); deep link reload works |
