# Asset catalog and common CRUD — frontend (issue #52)

Status: verified, including S25 after rebasing onto the merged backend PR #184 · Parent feature #13 · Design `docs/asset-catalog-common-crud-review.html` (#51)

## Outcome

A signed-in user can list, search, filter, open, create, edit and safely delete assets of all 11
categories in `apps/mobile`, against the real `/api/v1/assets` contract, on phone (360px) and
desktop (1440px), with loading, empty, error and success states.

## Constraints

- Compose the MVP 0 kit only (`docs/component-usage.md`). No new shared variant.
- Hand-written Zod schemas; every optional response member is read with an explicit `.nullable()`
  because the API sends `null` while the generated types still say `field?: T`.
- `currentValue` must be greater than 0 (`Nhập giá trị lớn hơn 0.`). The server refusal of `0`
  ships in the pending backend PR #184; until it merges, the API still accepts `0`.
- `PUT` replaces the whole record: the edit form sends every stored editable field, including
  `liquidity` and the four instrument fields it does not yet show.
- The detail rate trace (`Tỷ giá`, `Ngày tỷ giá`) comes from the `current: true` valuation record.
  The list total converts USD at the settings rate.
- The five category groups are a client-side presentation over the 11 stored categories.
- No unit tests (Product Owner direction). Verification is manual, against the real API.

## Non-goals

- Type-specific fields (`symbol`, `costPerUnit`, `currentPricePerUnit`, `interestRate`): #55. The
  form keeps a slot per category so #55 adds a section without rewriting it.
- Valuation history and `Cập nhật định giá`: #58. Liabilities and the `Tài sản | Công nợ` segment: #61.
- Undo after delete: the API has no restore, so the confirmation says the delete is final.

## Files

| Area | Path |
|---|---|
| Category, group and liquidity copy | `src/features/assets/asset-catalog.ts` |
| Zod schemas and domain mapping | `src/features/assets/asset-schema.ts` |
| Queries, mutations, keys | `src/features/assets/asset-queries.ts` |
| Form values, validation, request bodies, server-error mapping | `src/features/assets/asset-form-model.ts` |
| Shared create/edit form | `src/features/assets/asset-form.tsx` |
| Screens | `src/features/assets/asset-list-screen.tsx`, `asset-category-picker.tsx`, `asset-create-screen.tsx`, `asset-detail-screen.tsx`, `asset-edit-screen.tsx` |
| Totals in VND | `src/features/assets/asset-totals.ts` |
| Last list URL for the detail back control | `src/features/assets/asset-list-memory.ts` |
| Routes | `src/app/(app)/holdings.tsx`, `holdings/new-asset.tsx`, `holdings/[assetId]/index.tsx`, `holdings/[assetId]/edit.tsx` |

## Test scenarios (written before implementation; proved manually)

Data: user `An Nguyễn`, rate `1 USD = 25.100 VND` effective `12/09/2026`, the 11 design records
(`Tiền mặt dự phòng 148.000.000 ₫` … `Khoản đặt cọc mặt bằng 222.000.000 ₫`, `Tài khoản USD 20.000 USD`).

| # | Scenario | Expected |
|---|---|---|
| S1 | Open `Tài sản & Nợ` with no asset | Empty state `Chưa có tài sản` with `Thêm tài sản` |
| S2 | List loading | `Đang tải` skeleton with reserved space |
| S3 | List request error (API stopped) | Error state names the failure, `Thử lại` and safe return; retry recovers |
| S4 | Create one asset per category (11) via picker → form | 201 each; picker shows 5 groups covering 11 categories, no default; each lands on its detail |
| S5 | Required fields empty on submit | Error summary plus inline copy for name, value, currency, date, liquidity; nothing sent |
| S6 | Blur validation | Name/value/date validate on blur, not while typing |
| S7 | `currentValue` 0 | `Nhập giá trị lớn hơn 0.` client-side; nothing sent |
| S8 | Future valuation date; purchase date after valuation date | Inline date errors |
| S9 | Server-only validation: on edit, a purchase date after the earliest back-dated valuation | Field marked from `errors[].field` in Vietnamese, form-level message with the reference, input preserved |
| S10 | USD asset create | Sends the settings rate snapshot; detail shows `Giá trị gốc 20.000 USD`, `Tỷ giá 1 USD = 25.100 VND`, `Ngày tỷ giá 12/09/2026`, `Giá trị báo cáo 502.000.000 ₫` |
| S11 | List grouping and total | 5 groups with subtotal and share; total `12.002.000.000 ₫`; liquidity split Cao 3.180.000.000 / Trung bình 1.842.000.000 / Thấp 6.980.000.000 |
| S12 | Search `thao dien` | Debounced, shows `Căn hộ Thảo Điền`, match count, clear control restores list |
| S13 | Search with no match | Empty state names the query and offers clearing it, not create |
| S14 | Filters at 360px | Bottom sheet stages changes; dismiss discards; apply shows chips; each chip removable; clear all |
| S15 | Filters at 1440px | Inline, applied immediately |
| S16 | Sort by name | Order changes per `sort=name` |
| S17 | Edit round-trip | All optional fields and liquidity prefilled; value/currency/date/category read-only; save keeps every other field (instrument fields survive) |
| S18 | Unsaved changes | Cancel on a dirty form opens `UnsavedChangesDialog`; keep editing or discard |
| S19 | Delete without links | Deletion impact read; consequence names valuation count; confirm → 204 → list without it, snackbar |
| S20 | Delete with links (liability collateral, cash-flow entry) | Consequence lists linked records; DELETE sent with `confirm=true`; 204 |
| S21 | Open another user's / unknown asset id | `Không thể mở mục này`, no existence leak, safe return |
| S22 | Query invalidation | After create/edit/delete the list and detail reflect the change without reload |
| S23 | USD asset without a settings rate | List total unavailable with reason and `Thiết lập tỷ giá`; no 0 fallback |
| S24 | Responsive | 360px single column bottom nav, 1440px sidebar, bounded 720px, no horizontal scroll |
| S25 | `currentValue` 0 sent straight to the API | Pending #184: current main accepts it (201); record as pending |

## Validation

`npm run typecheck`, `npm run lint`, `npm test` in `apps/mobile`; then the scenarios above in the
Expo web build at 360px and 1440px against `services/api` on port 8084 with database
`rikkaus_fe_52`. Report: `plans/reports/manual-verification-261129-1647-fe-52-asset-catalog-common-crud.md`.

## Risk and rollback

Routes replace two placeholders only; rollback is reverting the commit. Shared shell files are not
expected to change; any that do are listed in the PR.
