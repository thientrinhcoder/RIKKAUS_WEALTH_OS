# Append-only asset valuation history (issue #58)

Status: implemented and verified; waiting for #55 to merge before rebase and merge. Branch `claude/fe-58-valuation-history-e1c925`. Merges after #55.

## Outcome

The asset detail shows the latest valuations and a path to add one. The user can read the full
history, open one record, record a new valuation, and record a correction of an earlier one. Nothing
already recorded is edited or deleted; the asset's current value, the catalog list and its totals
follow the new current record.

## Constraints

- Contract: `GET/POST /api/v1/assets/{assetId}/valuations`. PUT and DELETE answer 405.
- The valuation currency is the asset's currency and is shown read-only.
- A USD valuation requires the rate pair `usdToVndRate` + `rateEffectiveDate` (marked `*`). A VND
  valuation sends neither.
- Value greater than 0; dates not in the future; effective date not before the purchase date.
- The `current: true` record drives the detail rate trace. The client never infers "current" from
  list order.
- After an append, the asset list, the detail and the history refresh.
- Design reference: `docs/asset-valuation-history-review.html` (#57).

## Non-goals

- No freshness threshold: the product has not fixed one, so no stale badge is invented.
- No edit or delete of a valuation record.
- No new unit tests (Product Owner direction); verification is manual against the real API.

## Routes and files

| Route | Screen |
|---|---|
| `/holdings/[assetId]` | Detail: `Thêm định giá` action and `Lịch sử gần đây` (3 newest) with `Xem tất cả` |
| `/holdings/[assetId]/valuations` | Full history, newest first |
| `/holdings/[assetId]/valuations/[valuationId]` | One record and `Ghi nhận điều chỉnh` |
| `/holdings/[assetId]/valuations/new` | Add a valuation; `?corrects=<id>` records a correction |

New code lives in `apps/mobile/src/features/assets/valuation-*.ts(x)`. The detail screen gets
two small insertions only, because #55 edits the same screen.

## Test scenarios (written before implementation)

Fixture: `Tài khoản USD`, USD, history 31/03/2026 16.750 USD @ 24.880, 30/04/2026 17.500 USD @
24.950, 31/05/2026 18.000 USD @ 25.020, 12/09/2026 20.000 USD @ 25.100 (current,
`502.000.000 ₫`). Settings rate `1 USD = 25.100 VND`, effective 12/09/2026. Plus a VND asset
`Tiền mặt dự phòng` with only its initial record, and a USD asset created without a rate.

| # | Scenario | Expected |
|---|---|---|
| S1 | Detail recent history | `Lịch sử gần đây` shows the 3 newest records, the current one marked `Hiện tại`, and `Xem tất cả`. `Thêm định giá` is the primary action. |
| S2 | Initial state | An asset with only its first record shows that record and says it is the initial valuation, with `Thêm định giá` as the next action. |
| S3 | Loading and request error | History shows a reserved skeleton while loading. With the API stopped: what failed, that nothing changed, `Thử lại`; retry recovers after restart. |
| S4 | Full history | Every record newest first, each with date, VND value, original amount, rate and rate date. Chips: `Hiện tại`, `Bản ghi điều chỉnh`, `Bản gốc vẫn giữ`, `Lịch sử`. No edit or delete control anywhere. |
| S5 | Record detail | Value in VND, original amount, effective date, rate used, rate date, note, recorded-at timestamp, and for a correction the link to the original. |
| S6 | Add USD valuation | Currency `USD` read-only; rate prefilled `25.100` / `12/09/2026` from settings, editable; preview `21.250 USD × 25.100 = 533.375.000 ₫`. Save → detail shows `533.375.000 ₫` dated 14/09/2026, history has 5 records, the old 20.000 USD record is kept. |
| S7 | Add VND valuation | No rate fields; preview equals the value. Save updates the current value. |
| S8 | Validation | Value `0` → `Nhập giá trị lớn hơn 0.` on blur; future date; date before the purchase date; USD with no rate or rate `0`; rate date missing or in the future. Submit shows the summary and keeps input. No request sent. |
| S9 | Back-dated valuation | A record dated before the current one is saved as history; the current value does not change and the confirmation says so. |
| S10 | Correction | From an older record, `Ghi nhận điều chỉnh` opens a form prefilled from it, with the original shown and a required reason. Save adds a `Bản ghi điều chỉnh`; the original stays readable as `Bản gốc vẫn giữ`. Missing reason is refused. |
| S11 | Request failure on save | API stopped on submit: an error naming what failed, input preserved; after restart, saving succeeds once. |
| S12 | Unsaved changes | Leaving a dirty form asks `Giữ thay đổi chưa lưu?`; keep editing keeps input, discard leaves. |
| S13 | Append-only API | `PUT` and `DELETE` on a valuation answer 405; the history is unchanged. |
| S14 | Unavailable | An unknown valuation id, or another user's asset, shows `Không thể mở mục này` with a safe return. |
| S15 | Invalidation | After an append, the catalog list value and totals show the new value without reload. |
| S16 | Responsive | 360px: one column, bottom nav, no horizontal scroll. 1440px: sidebar, bounded content. |
| S17 | USD record without a rate | The row and record detail say the rate was not recorded; the VND value is `Không khả dụng`, never 0. |
| S18 | Duplicate submit | A double press sends one POST. |

## Verification gates

1. `format:check`, `lint`, `typecheck`, `test`, `build:web` in `apps/mobile`.
2. Code review by a reviewer agent.
3. Manual QA of S1–S18 against the API on port 8086 and database `rikkaus_fe_58`, screenshots at
   360px and 1440px.
4. Evidence report in `plans/reports/`.
