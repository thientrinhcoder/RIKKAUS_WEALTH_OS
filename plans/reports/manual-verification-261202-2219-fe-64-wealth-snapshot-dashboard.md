# #64 Wealth snapshot dashboard — verification report

Date: 02/12/2026 (Asia/Saigon). Branch `claude/fe-64-dashboard-225f49`.

## Outcome

`Tổng quan` now renders the backend wealth snapshot: net worth hero with `kpis.lastDataUpdate`,
assets-versus-liabilities bar, debt-ratio scale against the system reference threshold, KPI cards,
allocation donut (top 4 + `Khác`), liquidity donut, five largest assets, upcoming dues, and three
drill-downs (`/overview/metric/<net|assets|liabilities|ratio|liquid>`, `/overview/freshness`,
`/overview/dues/<liabilityId>`). Every unavailable figure renders `Không khả dụng`, never `0 ₫`.

## Gates

| Gate | Result |
|---|---|
| `format:check` | pass |
| `lint` | pass |
| `typecheck` | pass |
| `test` | 46 suites, 513 tests pass (no new unit tests, per project rule) |
| `build:web` | pass (`expo export`) |
| Code review | reviewer agent; report `code-review-261202-2219-fe-64-wealth-snapshot-dashboard.md`; 0 critical, 6 important (all fixed), 14 minor (9 fixed, rest below) |
| Manual QA | 17 scenarios on the real API, 48 screenshots at 360px and 1440px in `fe-64-screenshots/` |

## Environment

- Postgres `rikkaus_wealth_os-postgres-1`, database `rikkaus_fe_64`.
- API jar on port 8640, `local` profile, `API_ALLOWED_ORIGINS=http://localhost:8641`. JDK:
  `/usr/libexec/java_home -v 25` does not resolve on this machine; the Homebrew JDK 25 at
  `/opt/homebrew/opt/openjdk@25/...` was used.
- Expo web on 8641 with `EXPO_PUBLIC_DEV_SIGN_IN=local`, restarted after every edit.
- Data: `services/api/fixtures/load-baseline.sh`, plus QA accounts created through the public API:
  `an.nguyen` gains a bond and a collectible (6 categories, so `Khác`), an overdue personal loan and a
  10.000 USD margin loan at its own rate 25.300; `empty.fe64` (no record); `partial.fe64` (USD asset,
  no settings rate); `debt.fe64` (one liability, no asset); `usd.fe64` (only USD assets, no rate).
- Screenshots: Playwright against the running dev server, viewport grown to the shell's scroll height
  so each image is the full screen.

## Scenarios

| # | Scenario | Result | Evidence |
|---|---|---|---|
| D1 | Loading | Pass: skeleton with `Đang tải`, no figure | `d01-loading-*` |
| D2 | Empty user | Pass: `Chưa có dữ liệu tài sản`, `Thêm tài sản`, `Thêm công nợ`; no hero, no chart frame | `d02-empty-*` |
| D3 | Full data | Pass: 10.547.000.000 ₫ = 12.532.000.000 − 1.985.000.000; ratio 15,8% `An toàn` under the 40% reference; date `02/12/2026` from `lastDataUpdate` | `d03-full-dashboard-*` |
| D4 | Allocation reconciles | Pass: 7,5 tỷ + 2,15 tỷ + 1,2 tỷ + 1,152 tỷ + `Khác` 530 triệu = 12,532 tỷ; table lists all 6 categories | `d03-*`, `d04-allocation-table-*` |
| D5 | Partial (USD asset, no rate) | Pass: net worth, total assets, ratio, liquid `Không khả dụng` with known amounts; `Thiết lập tỷ giá`; no share printed | `d05-partial-*`, `d05-partial-metric-*`, `d05-partial-freshness-*` |
| D5b | Only USD assets, no rate | Pass: guidance and `Thiết lập tỷ giá` instead of empty donuts; largest-assets explains why it is empty | `d05b-usd-only-no-rate-*` |
| D6 | USD liability without own rate | Not reproducible live: the API requires a rate on a USD liability. Covered by code: totals `Không khả dụng`, and the partial state's action opens that liability's edit form instead of settings | — |
| D7 | Only liabilities | Pass: net worth −80.000.000 ₫, ratio `Không khả dụng` (`Chưa có tài sản để tính`), asset sections replaced by `Chưa có tài sản` | `d07-debt-only-*` |
| D8 | Metric drill-down | Pass for all five; ratio shows `1.985.000.000 ÷ 12.532.000.000 × 100 = 15,8395% → 15,8%`; USD rows show original amount and rate; unknown metric shows `Không thể mở mục này` | `d08-metric-*` |
| D9 | Freshness | Pass: newest source date, settings rate with effective date, every `sourceDates` row with absolute date | `d09-freshness-*` |
| D10 | Due drill-down | Pass: mortgage trace shows `Căn hộ Thảo Điền` as collateral from `GET /liabilities/{id}`; USD margin loan shows the conversion | `d10-due-1..3-*` |
| D11 | Due drill-down, unknown id | Pass: `Không thể mở mục này`, `Quay lại Tổng quan` (API 404) | `d11-due-unavailable-*` |
| D12 | Overdue due | Pass: `Ngày thanh toán đã qua` with diamond marker and text | `d03-*`, `d10-due-1-*` |
| D13 | Largest asset opens its record | Pass: `/holdings/<assetId>` | `d13-largest-opens-asset-*` |
| D14 | Request error and refresh failure | Pass: error state with `Thử lại` (retry loads the dashboard); after a failed refetch the loaded figures stay under `Không thể cập nhật ảnh chụp tài sản` | `d14-request-error-*`, `d14-refresh-failed-*` |
| D15 | Fresh after writes | Pass, client-side navigation only: rate 25.600 → 25.700 moved net worth 10.557.000.000 → 10.559.000.000 ₫; valuation 7,5 → 7,8 tỷ moved it to 10.859.000.000 ₫ | `d15-after-rate-1440`, `d15-after-valuation-1440` |
| D16 | Responsive | Pass: 0px horizontal overflow on all 48 captures; sidebar keeps `Tổng quan` selected on `/overview/*` | all |
| D17 | Accessibility | Pass by inspection: charts are `image` with a summary sentence (partial summaries say only the converted part), legend rows carry name, amount and share, net worth uses the spoken money label (`âm …`), drill-downs focus their heading | code + `d08-*` |

Console: the only errors were the expected 404 (D11), aborted requests in D14, and a pre-existing
400 from `POST /auth/refresh` without a cookie on the sign-in page.

## Review findings and disposition

Fixed: partial-state action goes to the liability missing its rate when only liabilities lack one;
shares are printed only against a known total; groups with excluded records read `Không khả dụng`
with the known part; no empty donut when nothing is converted; negative net worth spoken with
`moneyAccessibilityLabel`; the debt-ratio verdict comes from the insights `ATTENTION` status, not a
client comparison; `ratioPerHundred` reads `chưa tới 1` for a ratio under 0,5%; `sharePercent`
refuses a negative part; threshold read with `fromApiValue`; settings-rate line hidden on the
liabilities metric; due drill-down loading copy; header date hidden until the snapshot loads.

Decision on zeros: only `null` is unavailable (contract). A total over no record is the backend's
true `0 ₫`, captioned `Chưa có bản ghi`; the hero formula says `Chưa có tài sản` /
`chưa có công nợ` for those sides.

Not changed (minor): two entry points to the freshness screen (`Ngày dữ liệu` and
`Kiểm tra độ mới`) both exist in the design; screens format with `formatMoney` and kit rows rather than
`MoneyText`, matching the merged asset and liability screens; `react-native-svg` is pinned exactly
by `npx expo install` (Expo's chosen version for SDK 57).

## Other changes

- `features/settings/exchange-rate-api.ts`: saving a rate now invalidates the whole
  `['wealth-snapshot']` prefix (it refreshed only insights, so USD assets on the dashboard stayed at
  the old rate). Asset, valuation and liability writes already invalidated the prefix.
- `features/assets/asset-totals.ts` exports `sharePercent` and `sumAmounts`;
  `features/liabilities/liability-status.ts` exports `SCHEDULE_CUES` so due rows use the catalog's
  wording; `ui/tokens.ts` adds the design's chart series and scale zones.
- New dependency `react-native-svg` (named by the architecture decision for charts).

## Design follow-ups

- The real-estate fixture differs between designs (6,1 tỷ in this review, 7,5 tỷ in the baseline);
  the dashboard shows API data.
- The design's 60% marker on the safe-zone scale has no API threshold; only `maxDebtToAssetRatio`
  (40%) is drawn, as `An toàn` / `Cần chú ý`.
- `Cần kiểm tra` attention items (stale valuation and similar) need insight thresholds and belong to
  #67; the dashboard shows overdue and upcoming dues from the snapshot.
- Overdue and matured due copy reuses the liability catalog's cues, which have no accepted design yet.

## Unresolved

- D6 could not be exercised against the live API; it would need a legacy USD liability without a rate.
