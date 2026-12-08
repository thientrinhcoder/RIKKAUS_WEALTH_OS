# Manual verification — liability catalog, schedules and collateral (issue #61)

Date: 01/12/2026, Asia/Saigon. Plan:
[`plans/261201-2227-fe-61-liability-catalog/plan.md`](../261201-2227-fe-61-liability-catalog/plan.md).
Code review: [`code-review-261201-2227-fe-61-liability-catalog.md`](code-review-261201-2227-fe-61-liability-catalog.md).

## Result

All 25 scenarios passed against the real API. `npm run format:check`, `lint`, `typecheck`, the
existing suite (46 suites, 513 tests) and `build:web` are green. No unit tests were added, on
Product Owner direction. Two defects were found and fixed during the run: the shared `DateField`
could not clear an optional date (fixed in the kit), and nine minor review findings (see *Review
follow-up*).

## Setup

- API: `services/api` packaged with JDK 25 (`/opt/homebrew/opt/openjdk@25`, because
  `java_home -v 25` fails on this machine) and run with the `local` profile on **port 8617** against
  database `rikkaus_fe_61` in `rikkaus_wealth_os-postgres-1`. Port 8087 from the brief was already
  held by the #58 session's Expo server, so it was left alone.
- App: Expo web on port 8618 with `EXPO_PUBLIC_API_BASE_URL=http://localhost:8617` and
  `EXPO_PUBLIC_DEV_SIGN_IN=local`, in the in-app browser at 360×800 and 1440×900.
- Users: `An Nguyễn` (`an.nguyen@example.com`) for the fixture; `Bích Trần`
  (`bich.tran@example.com`) for the empty, cross-user and no-asset cases.
- Fixture (today 01/12/2026, due window 30 days): rate `1 USD = 25.100 VND` effective 12/09/2026;
  assets `Căn hộ Thảo Điền 6.100.000.000 ₫` and `Tiền gửi 12 tháng 1.200.000.000 ₫`; four
  liabilities through the API with the body the form sends (`Khoản vay mua căn hộ`,
  `Khoản vay sửa nhà`, `Dư nợ ký quỹ HOSE`, `Khoản phải trả đối tác`) and one recurring cash-flow
  entry `Trả góp vay mua căn hộ` linked to the bank loan. `Thẻ tín dụng An Tín`,
  `Bảo lãnh hợp đồng thiết bị` (USD) and Bích's `Vay mua xe Vietcombank` were created through the UI.
- Some fields were filled through a page script that sets the input value and fires the real
  `input` and `blur` events, so the form's own handlers ran. Dialog confirmations used real clicks.

Screenshots are in [`fe-61-screenshots/`](fe-61-screenshots/), named `lNN-…-360.jpg` or `…-1440.jpg`.

## Scenarios

| # | Scenario | Result | Evidence |
|---|---|---|---|
| L1 | Segment | Pass. `Tài sản | Công nợ` under the `Tài sản & Nợ` heading; `Công nợ` opens `/holdings/liabilities` with the nav item still selected. After the review fix, switching sides returns to each side's last URL (`?sort=name` kept). | `l01-segment-list-360` |
| L2 | Empty | Pass. Bích sees `Chưa có công nợ` with `Thêm công nợ`. | `l02-empty-360` |
| L3 | Loading | Pass. `Đang tải` skeleton with reserved space while the list request is delayed. | `l03-loading-360` |
| L4 | Request error | Pass. List request failing: `Không thể tải danh mục công nợ`, `Bối cảnh Công nợ, từ khóa và bộ lọc hiện tại được giữ nguyên.`, `Thử lại` and `Quay lại Tổng quan`; the filter chip stays. Retry recovers. | `l04-request-error-360` |
| L5 | Create by category | Pass. The picker lists the 6 categories with descriptions and no default; `Tiếp tục` is disabled until one is chosen. `Thêm → Công nợ` and `Thêm công nợ` both open it (the static route no longer falls into `[assetId]`). Credit card, USD guarantee and bank loan created through the UI → 201, detail, snackbar. | `l05-*` |
| L6 | Required fields | Pass. `Còn 3 trường cần sửa` with name, balance and currency; focus moves to `Tên công nợ`; no request sent. | `l06-required-summary-360` |
| L7 | Balance 0 | Pass. `Nhập dư nợ lớn hơn 0.` on blur. | `l07-balance-zero-360` |
| L8 | USD rate | Pass. Missing rate and date: `Nhập tỷ giá USD/VND lớn hơn 0.`, `Chọn ngày tỷ giá.` A rate date of 15/12/2026: `Ngày tỷ giá không được sau hôm nay.` The live trace reads `Quy đổi USD 10.000 × 25.100 = 251.000.000 ₫`. | `l08-*` |
| L9 | Field relations | Pass. Maturity 01/09/2025 before start 30/09/2025, next payment 01/01/2027 after it, and an amount without a frequency: three inline errors and a summary on submit, nothing sent. | `l09-date-relations-360` |
| L10 | `Không áp dụng` | Pass. Offered only on credit card and guarantee. Ticking the schedule toggle cleared a typed `5.000.000` and locked amount and frequency (`Không áp dụng.` beside each); the maturity toggle locks the date. Stored rows have those columns `NULL`. Reopening the edit form shows the toggle ticked. | `l10-l11-…-360` |
| L11 | Collateral | Pass. The sheet lists only the signed-in user's assets with value and category; choosing shows `Đã chọn tài sản thuộc sở hữu` and `Bỏ liên kết`; Bích's sheet shows `Chưa có tài sản thuộc sở hữu` with `Tiếp tục không liên kết`. | `l10-l11-…-360`, `l11-collateral-empty-1440` |
| L12 | Rows | Pass. Name, VND value, category with the USD original (`10.000 USD`), status chip, `Thanh toán tiếp theo … · Đáo hạn …` with absolute dates, `không áp dụng` on the credit card. | `l12-l13-rows-due-states-1440` |
| L13 | Due states | Pass. `Khoản phải trả đối tác` `Đã quá ngày đáo hạn`; `Thẻ tín dụng An Tín` `Ngày thanh toán đã qua`; `Khoản vay mua căn hộ` `Sắp đến kỳ thanh toán` (20/12); `Bảo lãnh` `Sắp đến ngày đáo hạn` (20/12); `Dư nợ ký quỹ HOSE` `Thiếu lịch thanh toán`; `Khoản vay sửa nhà` `Lịch đầy đủ`. Each chip has text and its own shape. | same |
| L14 | Total and composition | Pass. `1.517.000.000 ₫` (905 + 74 + 180 + 42 + 251 + 65 million), `Gồm 1 khoản USD quy đổi theo tỷ giá riêng của từng khoản`; `20,8%` `Trong ngưỡng tham chiếu` with `tối đa 40%`; six category rows with shares summing to the total. The ratio card is hidden while the list is searched or filtered. | `l14-*` |
| L15 | Detail | Pass. Credit card: next payment 10/11/2026 with `Không có khoản thanh toán định kỳ cố định`, not the balance; maturity `Không áp dụng`. USD guarantee: `251.000.000 ₫`, `Giá trị gốc: 10.000 USD`, `Mốc đến hạn` `Đáo hạn sau 19 ngày, ngày 20/12/2026.`, collateral `Tiền gửi 12 tháng`, trace `Quy đổi USD 10.000 × 25.100 = 251.000.000 ₫ · Tỷ giá ngày 12/09/2026`, and `Không có lịch khấu hao`. | `l15-*`, `l24-detail-1440` |
| L16 | Edit round-trip | Pass. Every stored field prefilled (`25.100`, `12/09/2026`, notes, collateral, the ticked toggle). Saving unchanged sent a `PUT`; the row's columns are identical before and after apart from `updated_at`. | DB diff |
| L17 | Edit balance, unlink | Pass. Bank loan balance 920 → 905 million and `Bỏ liên kết`: the row has `collateral_asset_id NULL`, with interest `8.2000`, dates, schedule and notes unchanged. Detail reads `Không liên kết`. | DB query |
| L18 | Unsaved changes | Pass. `Hủy` on the dirty edit opens `Giữ thay đổi chưa lưu?`; `Tiếp tục chỉnh sửa` keeps `905.000.000`. | `l18-unsaved-dialog-360` |
| L19 | Delete without links | Pass. Impact read, dialog says it cannot be undone and the collateral is untouched; `DELETE` without `confirm` → 204; back to `?sort=name`; `Đã xóa công nợ “Thẻ tín dụng An Tín”.`; total 1.475.000.000 ₫. | `l19-*` |
| L20 | Delete with a linked entry | Pass. The dialog names `Trả góp vay mua căn hộ`; `DELETE …?confirm=true` → 204; the entry is kept with `linked_liability_id NULL`. | `l20-delete-linked-dialog-360` |
| L21 | Unavailable | Pass. An unknown id, and An's guarantee opened as Bích, both show `Không thể mở mục này` with `Quay lại danh mục`. | `l21-unavailable-360` |
| L22 | Search, filter, sort | Pass. `an tin` (no diacritics) finds `Thẻ tín dụng An Tín`, `1 bản ghi khớp`; `an tin xyz` shows `Không tìm thấy công nợ` with `Xóa từ khóa và bộ lọc`. At 1440px the category filter and `Tên A–Z` apply inline (`?category=GUARANTEE_OBLIGATION`, `?sort=name`). At 360px the sheet discards a staged `USD` on `Hủy` and applies it on `Áp dụng` (`Bộ lọc (1)`). | `l22-*` |
| L23 | Server-only validation | Pass. With the edit form open, the pledged deposit was deleted through the API; saving answered `validation-failed` on `collateralAssetId`. The field shows `Không thể dùng tài sản này làm tài sản bảo đảm. Chọn lại từ danh sách tài sản của bạn.`, the form shows `Không thể lưu thay đổi` with the reference, and the edited notes are kept. Unlinking and saving succeeded. | `l23-server-collateral-error-360` |
| L24 | Responsive | Pass. 360px: bottom nav, one column, cards stacked. 1440px: sidebar, bounded column, payment and maturity cards side by side, inline filters. `scrollWidth` equals the viewport at both widths. | `*-1440` |
| L25 | Insights unavailable | Pass. With the insights request failing, `Đã quá ngày đáo hạn` still shows, upcoming rows read `Chưa kiểm tra được mốc sắp đến hạn` instead of a green chip, and the ratio card is hidden. | `l25-insights-unavailable-360` |

## Review follow-up

The reviewer found no critical or important defects. Fixed in this branch: the collateral name
distinguishes loading, failed and unavailable; no success chip while the due window is unknown; the
debt ratio is rounded exactly (`0.1275` → `12,8%`); the rate gets the 15-digit check; VND amounts
refuse decimals carried over from USD and both amounts are re-checked on a currency switch; the
status chip moved out of the maturity card into its own `Mốc đến hạn` card; the segment returns to
each side's last URL; the server error sentence is not repeated; the picker no longer claims a
radio group. Left as before: the row label omits the dates (pre-existing in `RecordRow`), and the
remembered list URL survives sign-out (the asset feature has the same pattern).

## Shared files touched

- `components/data/rows/record-row.tsx`: optional `status` prop, rendered as a `StatusIndicator` and
  appended to the row's accessible name. Existing callers are unchanged.
- `components/form/fields/date-field.tsx`: emptied text now reports `''` instead of an
  `invalid-format` error, so an optional date can be cleared. Required dates are still enforced by
  each form's validation. This also lets the asset form clear `purchaseDate`.
- `features/assets/asset-list-screen.tsx`: one line inserts `<HoldingsSegment value="assets" />`
  under the heading.

## Design follow-ups

- Overdue and matured copy has no accepted design. Used: chips `Ngày thanh toán đã qua` and
  `Đã quá ngày đáo hạn`; detail `Ngày thanh toán 10/11/2026 đã qua 21 ngày. Nếu đã thanh toán,
  hãy cập nhật ngày thanh toán tiếp theo.` and `Ngày đáo hạn 01/11/2026 đã qua 30 ngày. Nếu khoản
  này đã tất toán, hãy xóa hoặc cập nhật dư nợ và ngày đáo hạn.`, with `Cập nhật lịch`.
- Also not in the design: `Chưa kiểm tra được mốc sắp đến hạn` (insights unavailable) and the
  `Mốc đến hạn` card.
- `SelectField` has no disabled look: a locked frequency is not greyed, only unopenable. The reason
  is written beside it. Kit follow-up.

## Known environment limits

- A full page reload sometimes drops the local session (the refresh cookie between ports 8617 and
  8618); navigation inside the app was used instead. Not specific to this feature.
- A collateral asset deleted outside the app keeps its name in the form until the asset list
  refetches; the server re-checks ownership on every save (L23).

## Unresolved questions

- Should a VND liability accept fractional đồng? The API allows it; the VND input does not.
- Should a credit card or guarantee with no amount and no dates read `Lịch đầy đủ`? It does now.
