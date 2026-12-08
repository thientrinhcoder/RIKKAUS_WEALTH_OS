# #64 Wealth snapshot dashboard — test scenarios

Written before implementation. Each scenario is run manually against the real API
(`GET /api/v1/wealth-snapshot`, `GET /api/v1/wealth-snapshot/insights`,
`GET /api/v1/liabilities/{id}`) on database `rikkaus_fe_64`, at 360px and 1440px.
No new unit tests (project rule); the existing suite must stay green.

## Outcome

`Tổng quan` answers "what am I worth now" from the backend snapshot, then lets the user trace every
figure to its source records, dates and rates. No client-side business calculation beyond display
shares; nothing unavailable shows as `0 ₫`.

## Scenarios

| # | Scenario | Setup | Expected |
|---|---|---|---|
| D1 | Loading | Throttle / first load | Skeleton with `Đang tải`, reserved space, no figures |
| D2 | Empty user | No asset, no liability | `Chưa có dữ liệu tài sản` empty state, `Thêm tài sản` and `Thêm công nợ`; no `0 ₫` net worth, no empty chart frame |
| D3 | Full data | VND + USD assets with a settings rate, VND + USD liabilities with own rates | Hero net worth, `Ngày dữ liệu` = `kpis.lastDataUpdate`; composition bar; ratio with the system reference zone from insights; KPI grid (tổng tài sản, tổng công nợ, nợ/tài sản, tài sản thanh khoản cao); allocation donut top 4 + `Khác`; liquidity donut; five largest; upcoming dues |
| D4 | Allocation reconciles | More than 5 categories | 4 largest categories + `Khác` = total assets; legend amounts and shares sum to the total; table alternative lists every category |
| D5 | Partial: USD asset, no settings rate | Delete the settings rate is impossible, so use a fresh user with a USD asset and no rate | `complete=false`: net worth and ratio `Không khả dụng`, partial state names known amount and excluded count, `Thiết lập tỷ giá` opens settings; charts use known amounts and say what is excluded |
| D6 | Partial: USD liability without own rate | Not creatable through the API (rate required); covered by D5's code path | Total liabilities `Không khả dụng` with known amount |
| D7 | Only liabilities | Liability, no asset | Ratio `Không khả dụng` (assets zero), net worth negative and shown as negative |
| D8 | Metric drill-down | Tap each KPI / `Cách tính và dữ liệu nguồn` | `/overview/metric/<net|assets|liabilities|ratio|liquid>`: formula from API totals, source table from `assets[]`/`liabilities[]` with original value, VND value, rate for USD, date |
| D9 | Freshness | `Kiểm tra độ mới` | `/overview/freshness`: newest date, rate line with effective date, every `sourceDates` row with absolute date, rows link to the record |
| D10 | Due drill-down | Tap an upcoming due | `/overview/dues/<id>`: due rows from the snapshot, trace from `GET /liabilities/{id}`: dư nợ, tài sản bảo đảm (name), lần cập nhật, `Mở chi tiết công nợ` |
| D11 | Due drill-down unavailable | Unknown id in URL | `Không thể mở mục này` + `Quay lại Tổng quan` |
| D12 | Overdue due | nextPaymentDate in the past | Row shows `Quá hạn` status with text, not colour only |
| D13 | Top asset drill-down | Tap a largest asset | Opens `/holdings/<assetId>` |
| D14 | Request error | Stop the API | Error state with `Thử lại` and what is preserved; when data was loaded before, a refresh-failed notice above the stale data |
| D15 | Fresh after writes | Add a valuation, an asset, a liability, change the rate | Returning to `Tổng quan` shows new figures without reload (`['wealth-snapshot']` invalidated) |
| D16 | Responsive | 360px and 1440px | No horizontal page scroll; one column; amounts wrap, not clipped; sidebar keeps `Tổng quan` selected on drill-down routes |
| D17 | Accessibility | Screen reader names | Each chart has a summary label and a table alternative; KPI cards and rows have names; drill-down routes focus their heading |

## Design follow-ups to report (not built)

- Real-estate fixture differs between designs (6,1 tỷ vs 7,5 tỷ); the dashboard shows API data.
- The 60% marker on the safe-zone scale has no API threshold; only the system reference
  `maxDebtToAssetRatio` from insights is drawn.
- `Cần kiểm tra` attention items (stale valuation and similar) need insight thresholds; they belong
  to #67 (snapshot insights). The dashboard shows overdue and upcoming dues from the snapshot.
