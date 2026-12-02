# Liability catalog, schedules and collateral — frontend (issue #61)

Status: verified, 25 of 25 scenarios (see plans/reports/manual-verification-261201-2227-fe-61-liability-catalog.md) · Parent feature #16 · Design `docs/liability-catalog-schedules-collateral-review.html` (#60)

## Outcome

A signed-in user can list, search, filter, open, create, edit and safely delete liabilities of all
six categories in `apps/mobile`, against the real `/api/v1/liabilities` contract, from the
`Công nợ` segment of `Tài sản & Nợ`, with the recurring payment, next payment date and maturity
stored, an optional owned asset as collateral, and the upcoming states (approaching, overdue,
matured, missing schedule) shown in text, shape and colour.

## Constraints

- Compose the MVP 0 kit and reuse the asset feature's patterns (`features/assets`). Do not edit
  `features/assets/*` beyond inserting the shared segment into the asset list header.
- Hand-written Zod schemas; every optional response member is read with `.nullable()`.
- `outstandingBalance > 0`. A USD liability requires its own `usdToVndRate` and
  `rateEffectiveDate` (not in the future); a VND one sends neither.
- `PUT` replaces the record: the edit form round-trips every stored field (collateral, notes,
  schedule, terms, rate). The category is fixed after create.
- Upcoming states are derived on the client in `Asia/Ho_Chi_Minh` with
  `thresholds.dueWindowDays` from `GET /api/v1/wealth-snapshot/insights`.
- Collateral is read from `GET /liabilities/{id}` and named from the owned asset list.
- `Không áp dụng` for the recurring schedule and the maturity is offered only on
  `CREDIT_CARD_BALANCE` and `GUARANTEE_OBLIGATION`. The API stores no flag, so N/A means the field
  is sent empty; on those two categories an empty field reads `Không áp dụng`, elsewhere
  `Chưa nhập`.
- No new unit tests (Product Owner direction). Verification is manual, against the real API.

## Non-goals

- Amortisation tables, principal/interest split, interest accrual (design boundary).
- Undo after delete (the API has no restore).
- Phase 2 behaviour.

## Routes and files

| Area | Path |
|---|---|
| Segment shared by both lists | `src/features/holdings/holdings-segment.tsx` |
| Category copy, frequency copy, sorts | `src/features/liabilities/liability-catalog.ts` |
| Schemas and mapping | `src/features/liabilities/liability-schema.ts` |
| Queries, mutations, keys, insights thresholds | `src/features/liabilities/liability-queries.ts` |
| Due-state derivation and totals | `src/features/liabilities/liability-status.ts`, `liability-totals.ts` |
| Form model and form | `liability-form-model.ts`, `liability-form.tsx`, `collateral-picker.tsx` |
| Screens | `liability-list-screen.tsx`, `liability-create-screen.tsx`, `liability-detail-screen.tsx`, `liability-edit-screen.tsx` |
| Routes | `src/app/(app)/holdings/liabilities.tsx`, `holdings/new-liability.tsx`, `holdings/liabilities/[liabilityId]/index.tsx`, `…/edit.tsx` |

## Test scenarios (written before implementation; proved manually)

Data, today `01/12/2026`, window 30 days: assets `Căn hộ Thảo Điền 6.100.000.000 ₫`,
`Tiền gửi 12 tháng 1.200.000.000 ₫`; liabilities

| Name | Category | Balance | Schedule | Next payment | Maturity |
|---|---|---|---|---|---|
| Khoản vay mua căn hộ | Vay ngân hàng | 920.000.000 ₫ | 18.750.000 ₫ hằng tháng | 20/12/2026 | 20/06/2038 |
| Khoản vay sửa nhà | Vay cá nhân | 74.000.000 ₫ | 7.000.000 ₫ hằng tháng | 05/02/2027 | 05/08/2027 |
| Dư nợ ký quỹ HOSE | Vay ký quỹ | 180.000.000 ₫ | — | — | 30/06/2027 |
| Thẻ tín dụng An Tín | Dư nợ thẻ tín dụng | 42.000.000 ₫ | Không áp dụng | 10/11/2026 | Không áp dụng |
| Bảo lãnh hợp đồng thiết bị | Nghĩa vụ bảo lãnh | 10.000 USD at 25.100, 12/09/2026 | Không áp dụng | — | 20/12/2026 |
| Khoản phải trả đối tác | Công nợ khác | 65.000.000 ₫ | 65.000.000 ₫ hằng năm | 01/09/2026 | 01/11/2026 |

| # | Scenario | Expected |
|---|---|---|
| L1 | `Tài sản & Nợ` shows the `Tài sản | Công nợ` segment; choosing `Công nợ` | `/holdings/liabilities`, heading stays, `Tài sản & Nợ` selected in nav; `Tài sản` returns to assets |
| L2 | No liability | Empty state `Chưa có công nợ` with `Thêm công nợ` |
| L3 | List loading | Skeleton with reserved space |
| L4 | List request error (API stopped) | Error state names the failure, `Thử lại`, safe return; retry recovers |
| L5 | Create one liability per category (6) via picker → form | Picker lists 6 with description, no default, `Tiếp tục` only after choosing; 201; lands on detail; snackbar |
| L6 | Required fields empty on submit | Summary plus inline copy for name, balance, currency; focus first invalid; nothing sent |
| L7 | Balance `0` | `Nhập dư nợ lớn hơn 0.`; nothing sent |
| L8 | USD without rate/date; rate date in the future | Inline `Nhập tỷ giá USD/VND lớn hơn 0.` / `Chọn ngày tỷ giá.` / `Ngày tỷ giá không được sau hôm nay.` |
| L9 | Maturity before start; next payment outside the term; amount without frequency | Inline relation errors, client-side; server errors also map to the field |
| L10 | Credit card and guarantee: `Không áp dụng` toggles | Shown only for those two; toggling clears and disables amount + frequency or maturity; other categories have no toggle |
| L11 | Collateral picker | Sheet lists owned assets with value; select shows chip `Căn hộ Thảo Điền` and `Bỏ liên kết`; empty assets state; loading; error with retry; close keeps draft |
| L12 | Catalog rows | Name, VND value, category, USD original, status cue, `Thanh toán tiếp theo` and `Đáo hạn` absolute dates |
| L13 | Due states | Vay mua căn hộ `Sắp đến kỳ thanh toán`; Bảo lãnh `Sắp đến ngày đáo hạn`; Thẻ An Tín `Ngày thanh toán đã qua`; Khoản phải trả `Đã quá ngày đáo hạn`; Ký quỹ `Thiếu lịch thanh toán`; Vay sửa nhà `Lịch đầy đủ` |
| L14 | Total and composition | `Tổng công nợ quy đổi 1.532.000.000 ₫`, caption names the USD rate trace; per-category share; debt-to-asset line from insights with the system reference threshold |
| L15 | Detail | Balance, next payment card with recurring amount (or `Chưa có khoản thanh toán định kỳ` when null, never the balance), maturity card with status, terms, collateral name, notes, USD trace `Quy đổi USD 10.000 × 25.100 = 251.000.000 ₫ · Tỷ giá ngày 12/09/2026`, `Không có lịch khấu hao` callout |
| L16 | Edit round-trip | Every stored field prefilled; save unchanged → same record; collateral and notes survive; category read-only |
| L17 | Edit: unlink collateral, change balance | `PUT` omits `collateralAssetId`; detail shows `Không liên kết` |
| L18 | Unsaved changes | Cancel/back on a dirty form opens the dialog; keep editing or discard |
| L19 | Delete without links | Impact read; consequence names the record; confirm → 204 → list without it; snackbar |
| L20 | Delete with linked cash-flow entry | Consequence lists the entry; DELETE with `confirm=true`; 204 |
| L21 | Unknown / other user's id | `Không thể mở mục này`, safe return |
| L22 | Search `an tin`, filter category, currency, sort | Debounced search, chips, sheet at 360px, inline at 1440px, no-match state |
| L23 | Server-only validation (collateral id of a deleted asset) | Field-level Vietnamese message, input preserved |
| L24 | Responsive | 360px bottom nav one column; 1440px sidebar, bounded width; no horizontal scroll |
| L25 | Insights unavailable | Overdue and matured still shown; approaching omitted; no crash |

## Validation

Format, lint, typecheck, test and `build:web` in `apps/mobile`; code review; manual QA against
`rikkaus_fe_61` on API port 8087; screenshots at 360px and 1440px; evidence report under
`plans/reports/`.
