# Code review: wealth snapshot dashboard (`Tổng quan`, GH #64)

Scope: uncommitted changes in `apps/mobile` (new `features/dashboard/**`, `app/(app)/index.tsx`,
`app/(app)/overview/**`, edits to `asset-totals.ts`, `liability-status.ts`, `exchange-rate-api.ts`,
`ui/tokens.ts`, `app/(app)/_layout.tsx`, `react-native-svg` dependency). ~2.5k LOC added.
Checked against `services/api/openapi/openapi.json` (`WealthSnapshot*`, `SnapshotInsight*`),
`docs/component-usage.md`, `docs/design-guidelines/09-money-dates-charts.md`.

No critical (data loss, auth, crash-on-happy-path) defects found. The zod schema matches the
contract field-for-field, nullable members are read as nullable, the query key sits under the
`['wealth-snapshot']` prefix that every asset/valuation/liability write already invalidates, the
rate-save change correctly widens invalidation to that prefix, and hook usage is rule-compliant
(the only early return, `MetricDetailScreen`, returns before rendering a child that owns the hooks).

## Critical

None.

## Important

### I1. `Thiết lập tỷ giá` is the wrong completion path when only a USD liability lacks its own rate
`features/dashboard/dashboard-screen.tsx:136-147`

`complete === false` also happens when the settings rate exists but a USD liability has no
`usdToVndRate` of its own (contract: "or a USD liability has no rate of its own"). The PartialState
always routes to `/settings/exchange-rate`, and the settings rate never converts liabilities, so the
user follows the completion path, saves a rate, and the dashboard stays partial. Section 11.1
requires a working completion path.

Fix: branch on where the exclusion is. `totalAssets.excluded > 0` → `/settings/exchange-rate`
(`Thiết lập tỷ giá`); otherwise route to the first `snapshot.liabilities` row with
`balanceVnd === null` (`/holdings/liabilities/{id}/edit`, label `Bổ sung tỷ giá công nợ`) or to
`/holdings/liabilities` when several. The missing text should also split the two counts
(`1 tài sản USD thiếu tỷ giá cài đặt · 1 công nợ USD thiếu tỷ giá riêng`).

### I2. A real zero is shown as `Không khả dụng` in one card and as `0 ₫` / `0%` in the next
`features/dashboard/snapshot-model.ts:127-130` (`totalText`), used at `dashboard-screen.tsx:156,162,179`;
contrasted with `dashboard-screen.tsx:290-293,307-312` and `metric-catalog.ts:73-91,116-125`

`totalText` returns `undefined` whenever `count === 0`. A user with assets and no liability sees:
KPI `Tổng công nợ: Không khả dụng · Chưa có bản ghi`, but the hero prints
`12.002.000.000 ₫ tài sản − 0 ₫ công nợ`, the composition legend prints `Công nợ 0% 0 ₫`, the KPI
`Nợ / tài sản` prints `0%`, and the metric drill-down for `liabilities` prints the value `0 ₫`.
Same for `Tài sản thanh khoản cao` when no asset is marked HIGH (KPI unavailable, but the backend's
`liquidAssets.amountVnd` is a real `0`), and the reverse when only liabilities exist (hero formula
`0 ₫ tài sản − …`). Section 9 forbids zero as a *fallback for missing* data; a backend-computed total
over zero records with `excludedRecordCount = 0` is not missing, and the screen contradicts itself.

Fix: pick one rule and apply it everywhere. Recommended: when the snapshot has any record, a total
with `amount !== null` is a figure and prints (`0 ₫`, caption `Chưa có công nợ`); `Không khả dụng`
only for `amount === null`. If the product wants "no record" to read differently from zero, apply
the same treatment to the hero formula, composition legend, ratio KPI and `explainMetric`.

### I3. Shares of a partial whole are labelled as shares of total assets
`dashboard-screen.tsx:513-546` (largest assets), `dashboard-screen.tsx:376-383,431,486` (chart summaries),
`snapshot-model.ts:44-47`

When `totalAssets.amount === null`, `chartWhole` falls back to `known`. `LargestAssetsCard` then
prints `26,5% tổng tài sản` for a share of the *converted subtotal*, which overstates every share
(the excluded USD assets are missing from the denominator). The donut centre is captioned
`đã quy đổi`, but the accessible summaries (`Phân bổ 9.000.000.000 ₫: …`) and the largest-asset
secondary value carry no such qualifier.

Fix: in `LargestAssetsCard` show no share (or `… phần đã quy đổi`) when
`snapshot.totalAssets.amount === null`; prefix `sliceSummary` with `đã quy đổi` in the same case.

### I4. Unconverted groups and the all-USD-without-rate case render `0 ₫` and an empty ring
`snapshot-model.ts:59-66`, `snapshot-charts.tsx:136-138`, `dashboard-screen.tsx:385-404`

Every slice prints `row.known`. A category whose assets are all USD without a rate has
`amountVnd = null, knownAmountVnd = 0`, so the legend shows `Tiền gửi ngân hàng 0 ₫ · Chưa gồm 1 bản
ghi USD thiếu tỷ giá` and share `0%`. If every asset is USD and no rate is declared, `whole = 0`:
both donuts render the grey background ring only with centre `0 triệu ₫ / đã quy đổi`, and the
largest-assets card is an empty list. That is the "never `0 ₫` for unavailable" rule and section 10
"empty and failed charts show guidance … never an empty axis frame".

Fix: in `categorySlices`/`liquiditySlices` carry `amount: DecimalString | null` (`null` when
`row.amount === null && isZeroDecimal(row.known)`) and print `Không khả dụng`; when
`chartWhole` is zero, replace the donuts with a `PartialState`/guidance block
(`Chưa quy đổi được tài sản nào sang VND` + `Thiết lập tỷ giá`).

### I5. Negative net worth is announced without its sign; MoneyText/PercentText bypassed
`dashboard-screen.tsx:272-282` (also 307-329)

`accessibilityLabel={`Tài sản ròng: ${formatMoney(netWorth, 'VND')}`}` produces
`Tài sản ròng: -1.245.000.000 ₫`; screen readers often skip the leading hyphen, which is exactly
why `moneyAccessibilityLabel` (`âm 1.245.000.000 đồng`) exists and why `component-usage.md` routes
every amount through `MoneyText` and every backend percent through `PercentText`. The hero, legends,
tables and drill-down values all hand-format with `formatMoney`/`formatRatio`.

Fix: use `moneyAccessibilityLabel(netWorth, 'VND')` in the hero label (and the composition item),
and prefer `MoneyText`/`PercentText` for standalone figures (hero value, metric-detail value).

### I6. Debt-ratio judgement re-derived on the client instead of read from the backend
`dashboard-screen.tsx:257-259`

`within = Number(ratio) <= threshold` re-implements the `DEBT_TO_ASSET_RATIO` rule (GREATER_THAN →
ATTENTION). `useLiabilityInsightsQuery` already returns `debtToAssetRatio.attention`, the backend's
verdict. The rule says no client business calculation beyond display shares; the copy also implies
the client knows the comparison operator. It is equivalent today, but drifts silently if the rule's
comparison changes (the thresholds are "configured centrally").

Fix: `const within = insights.data?.debtToAssetRatio == null ? null : !insights.data.debtToAssetRatio.attention;`
keep `maxDebtToAssetRatio` only for drawing the zone and the label.

## Minor

- M1. `due-detail-screen.tsx:106-111,161-163` reimplements collateral lookup over
  `snapshot.assets` and collapses "snapshot still loading" and "snapshot failed" into
  `Không khả dụng`. `features/liabilities/collateral-picker.tsx:45` (`collateralName`) already
  distinguishes loading / failed / gone. Reuse it (or mirror its states) so a loading snapshot reads
  `Đang tải tài sản…`, not unavailable.
- M2. `due-detail-screen.tsx:119-128`: while the snapshot query is pending the dues card says
  `Chưa tải được mốc đến hạn từ ảnh chụp.` (reads as a failure) and a real snapshot failure offers no
  retry. Show a loading line while `snapshot.isPending`, and a retry when `snapshot.isError`.
- M3. `dashboard-screen.tsx:95-97`: while the first load is pending (and on load error) the header
  says `Chưa có ngày dữ liệu`, which asserts there is no data. Render nothing (or `Đang tải`) until
  `snapshot` exists.
- M4. `dashboard-screen.tsx:360-361`: `Chưa tải được ngưỡng tham chiếu của hệ thống.` is shown while
  the insights query is merely loading. Distinguish `insights.isPending` from `insights.isError`.
- M5. `snapshot-model.ts:121-124` / `dashboard-screen.tsx:359`: `ratioPerHundred` rounds to whole
  dong, so a 0,4% ratio reads `cứ 100 đồng tài sản có khoảng 0 đồng là nợ` while debt exists. Use one
  decimal below 1 (`khoảng 0,4 đồng`) or omit the sentence when it rounds to 0 with non-zero debt.
- M6. `asset-totals.ts:73-78,88-93`: `sharePercent` is now exported but `percentOfHundredths` is only
  correct for non-negative inputs (`-49n % 10n` → `"-4.-9"`, which `decimal()` rejects). Callers
  guard today (assets/balances are non-negative by DB constraint; net worth is checked with
  `startsWith('-')`), but the exported contract should return `null` for a negative part.
- M7. `dashboard-screen.tsx:265`: `decimal(String(threshold))` throws for a number JS stringifies in
  exponent form (`1e-7`). Use `fromApiValue(threshold)` like the rest of the module.
- M8. `dashboard-screen.tsx:290-293,311,328`: `as DecimalString` casts on `totalAssets.amount` /
  `totalLiabilities.amount` / `netWorth` rely on the contract invariant; `explainMetric` checks the
  same invariant explicitly. Narrow once (`const totals = netWorth !== null && a !== null && l !== null`)
  instead of casting, so a contract drift degrades to unavailable rather than a `formatMoney(null)` crash.
- M9. `dashboard-parts.tsx:96`, `due-detail-screen.tsx:64`: error copy `Dữ liệu đã nhập được giữ
  nguyên.` on read-only screens where the user entered nothing; use e.g. `Không có dữ liệu nào bị thay
  đổi.`
- M10. `dashboard-screen.tsx:100-109` and `216-223`: two buttons (`Ngày dữ liệu`, `Kiểm tra độ mới`)
  open the same `/overview/freshness`; the actions row also repeats `Thêm tài sản`/`Thêm công nợ`
  that the shell's create action offers. Keep one freshness entry.
- M11. `freshness-screen.tsx:130-133`: each source row prints the same date twice (`date` meta and
  `primaryValue`).
- M12. `metric-detail-screen.tsx:137-142`: the settings-rate line `Tài sản USD: …` is shown on the
  `liabilities` metric, where it does not apply.
- M13. `_layout.tsx:35`: `/overview` itself maps to `Tổng quan` but there is no `overview/index`
  route, so it is an unmatched route with the tab selected. Harmless; either add a redirect to `/` or
  match only `/overview/`.
- M14. `package.json`: `react-native-svg` is pinned exactly (`15.15.4`) while siblings use `~`.
  Confirm it is the version `npx expo install react-native-svg` selects for SDK 57 (could not read
  `bundledNativeModules.json` here).

## Verified, no finding

- Schema vs `WealthSnapshotResponse`: every member and nullability matches; enums for categories,
  liquidities, `dueKind`, `sourceType`, `currency` match. Money read via `fromApiValue` (no float
  arithmetic on displayed figures; `Number()` only for SVG geometry, the composition bar and gauge).
- `Khác` grouping: 4 + `Khác` only when >5 categories, 5 named slices otherwise (still ≤5 groups,
  section 10 satisfied); `Khác` sums `known` exactly via `sumAmounts`; caption condition matches.
- Rounding of shares: half-up tenths from exact bigints; matches the catalog.
- Donut arc math (dash offset from 12 o'clock, cumulative starts) is correct; zero-length slices skipped.
- Due rows: keys `${liabilityId}-${kind}` are unique per contract; `dueCue` mirrors `SCHEDULE_CUES`.
- Routing: `/overview/metric/[metric]` and `/overview/dues/[liabilityId]` keyed by param so state
  resets; unknown metric shows the non-enumerating unavailable state; foreign liability id → 404 →
  `UnavailableTarget`.
- Invalidation: dashboard key `['wealth-snapshot','summary']` refreshed by asset, valuation, liability
  and now exchange-rate writes; session sign-out clears the cache.

## Unresolved questions

1. I2: does the product want "no liability recorded" to read as `0 ₫` or as `Chưa có công nợ`
   without a figure? Either is fine; the current mix is not.
2. I1: is there an accepted design for the liability-rate completion path, or should it reuse the
   liabilities list?
