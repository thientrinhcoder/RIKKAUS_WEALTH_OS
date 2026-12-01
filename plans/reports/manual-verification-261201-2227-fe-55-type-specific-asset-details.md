# Manual verification — type-specific asset details (issue #55)

Date: 01/12/2026, Asia/Saigon. Plan:
[`plans/261201-2227-fe-55-type-specific-asset-details/plan.md`](../261201-2227-fe-55-type-specific-asset-details/plan.md).
Review: [`code-reviewer-261201-2227-fe-55-type-specific-asset-details.md`](code-reviewer-261201-2227-fe-55-type-specific-asset-details.md).

## Result

All 18 scenarios passed against the real API. Format, lint, typecheck, the existing suite (46 suites,
513 tests) and `build:web` are green on the final code. No unit tests were added, on Product Owner
direction; the gap is covered by the scenarios below.

## Setup

- API: `services/api` packaged with JDK 25 (`openjdk@25`) from `main` `262117a`, run with the `local`
  profile on port 8085 against database `rikkaus_fe_55` in `rikkaus_wealth_os-postgres-1`.
- App: Expo web on port 8095 with `EXPO_PUBLIC_API_BASE_URL=http://localhost:8085` and the local
  development sign-in, driven in the in-app browser at 360×800 and 1440×900.
- User `An Nguyễn` (`an.nguyen@example.com`). Rate `1 USD = 25.100 VND`, effective `12/09/2026`,
  declared through `PUT /api/v1/settings/exchange-rate`.
- Records created through the API because the UI cannot produce them: `Căn hộ Thảo Điền`
  (REAL_ESTATE with a stored quantity of 1, as #52 allowed), `Hợp đồng góp vốn khác` (OTHER_ASSET
  with `symbol KHAC-01` and `interestRate 12`), and `Quỹ ETF Mỹ VOO` (USD fund, 35,5 units at
  `480,25` / `563,380282 USD`). All other records were created in the UI.

Screenshots are in [`fe-55-screenshots/`](fe-55-screenshots/).

## Scenarios

| # | Scenario | Result | Evidence |
|---|---|---|---|
| S1 | Create LISTED_SECURITIES | Pass. The section shows `Chỉ nhập thủ công`, then Mã, Số lượng, Giá vốn mỗi đơn vị and Giá hiện tại mỗi đơn vị, with no rate. `Danh mục cổ phiếu HOSE` saved with `VNM`, `18.500`, `61.500 ₫`, `64.300,5 ₫`; the API stores exactly those. | `s01-listed-form-section-360`, `s01-listed-detail-360` |
| S2 | Create BOND with all five details | Pass. `Trái phiếu An Tín 2029`: `ATB2029`, `200`, `1.000.000 ₫`, `1.012.500 ₫`, `8,5%`; API `interestRate 8.5`. | API GET |
| S3 | INVESTMENT_FUND form | Pass. Four detail fields and no rate field (the API refuses a rate on a fund). | DOM input list |
| S4 | Create TERM_DEPOSIT with 6,25 | Pass. Only the rate field shows; the detail reads `Lãi suất hoặc lợi suất dự kiến 6,25%`. | DOM text |
| S5 | The six categories without details | Pass. CASH, BANK_ACCOUNT, REAL_ESTATE, PRIVATE_BUSINESS_EQUITY, VEHICLE_OR_VALUABLE_ASSET and COLLECTIBLE each show `Không hiển thị trường công cụ` with the design's reason, and no Số lượng anywhere. | `s05-cash-no-detail-fields-360` |
| S6 | OTHER_ASSET | Pass. The create form shows no detail fields (`Loại chung mặc định giữ biểu mẫu ngắn gọn.`). The API-seeded record still shows its stored `KHAC-01` and `12%` on the detail and in the edit form. | DOM text |
| S7 | Listed asset with every detail empty | Pass. `Cổ phiếu FPT tài khoản phụ` saved; the detail has no `Chi tiết theo loại` card and no empty rows. | DOM text |
| S8 | Invalid details | Pass. On blur: `Mã tối đa 32 ký tự.` (34 characters), `Số lượng phải lớn hơn 0.`, `Đơn giá tối đa 6 chữ số thập phân.`, `Lãi suất tối đa 100%.` (100,01). Submit lists `Còn 9 trường cần sửa` in visual order and sends nothing. | `s08-detail-errors-on-blur-360`, `s08-error-summary-360` |
| S9 | `Để trống toàn bộ chi tiết` | Pass. All five detail values and their field errors clear; the button stays in place, disabled, when nothing is left. | `s09-details-cleared-360` |
| S10 | Edit BOND price | Pass. Every stored detail is prefilled. After changing the price to `1.015.000`, the API holds the new price with name, liquidity, quantity, cost, rate and institution unchanged. | `s10-bond-detail-after-edit-360` |
| S11 | Edit BOND, clear the symbol | Pass. The `PUT` omits the symbol, the API stores `null`, and the detail drops the row. | `s11-bond-edit-symbol-cleared-360` |
| S12 | Edit REAL_ESTATE with a stored quantity | Pass. Số lượng shows in the edit form with the generic helper `Số đơn vị đang nắm giữ, nếu có ý nghĩa.` and on the detail. After a notes edit the API still holds quantity 1, purchase value, purchase date, institution and liquidity. | `s12-real-estate-stored-quantity-edit-360` |
| S13 | Edit USD fund | Pass. Prices prefill at full precision (`563,380282`) with the `USD` unit. After a notes edit, every detail, the purchase data and the liquidity are unchanged in the API. | `s18-usd-fund-edit-1440` |
| S14 | USD rate trace | Pass. `Giá trị gốc 20.000 USD`, `Tỷ giá 1 USD = 25.100 VND`, `Ngày tỷ giá 12/09/2026`, `Giá trị báo cáo 502.000.000 ₫`, from the `current` valuation. | DOM text |
| S15 | Server refusal on a detail field | Pass. A symbol of 17 emoji passes the client (17 characters) and the server refuses it (34 UTF-16 units): the field shows `Mã hoặc mã công cụ vượt quá giới hạn cho phép.`, the banner keeps the input and a reference code, and the stored symbol stays `KHAC-01`. | `s15-server-refusal-symbol-360` |
| S16 | Dirty form, `Hủy` | Pass. `Giữ thay đổi chưa lưu?` with `Tiếp tục chỉnh sửa` and `Bỏ thay đổi`; continuing keeps the input. | `s16-unsaved-dialog-360` |
| S17 | Unknown asset id | Pass. `Không thể mở mục này` with `Quay lại danh mục`, unchanged from #52. | DOM text |
| S18 | 360px and 1440px | Pass. `scrollWidth` equals the viewport at both sizes; one column at 360px, sidebar and bounded content at 1440px. | `s18-bond-detail-1440`, `s18-usd-fund-edit-1440` |

## Review outcome

The reviewer found one Medium issue and six Low ones. Fixed: the form now freezes its opening values,
so a background refetch can no longer hide a detail whose value would still be saved (M1); the
clear action stays rendered and is disabled when empty (L2); an asset with no details shows no card
(L3, matching the issue's "only provided fields" rule and the design); a stored quantity on a
non-instrument category gets a generic helper (L4); the omission copy no longer uses empty
placeholders (L5). Not changed: L1, because a stored unit value beyond 15 significant digits cannot
round-trip through a JSON number, and refusing it is the rule #52 already applies to amounts; L6,
the emoji length difference, which S15 shows the server catches with a clear message.

## Notes

- The local web session expired twice during the run and needed a new development sign-in. This
  is the auth setup, not this change.
- The kit's error summary stays until the next submit after its fields are corrected (existing #52
  behaviour).
