# Manual verification — asset catalog and common CRUD (issue #52)

Date: 29/11/2026, Asia/Saigon. Plan: [`plans/261129-1647-fe-52-asset-catalog-common-crud/plan.md`](../261129-1647-fe-52-asset-catalog-common-crud/plan.md).

## Result

All 25 scenarios passed against the real API. S1–S24 ran on the branch cut from `3b65408`. Backend
PRs #183 and #184 merged during the run, so the branch was rebased onto `origin/main` (`63b3b52`)
and re-verified (see *After the rebase*). S25, the server-side refusal of `currentValue: 0`, now
passes on the rebased API. After #187 (#49, settings hub, profile and rate) merged, the branch was
rebased onto `340ca61` and the shell, settings and rate paths were re-verified, with a new scenario
S26 (see *After #187*).
`npm run typecheck`, `npm run lint`, Prettier and the existing suite (46 suites, 513 tests) are
green. No unit tests were added, on Product Owner direction.

## Setup

- API: `services/api` packaged with JDK 25 and run with the `local` profile on port 8084, against
  database `rikkaus_fe_52` in container `rikkaus_wealth_os-postgres-1`.
- App: Expo web on port 8085, with `EXPO_PUBLIC_API_BASE_URL=http://localhost:8084` and
  `EXPO_PUBLIC_DEV_SIGN_IN=local`, driven in the in-app browser at 360×800 and 1440×900.
- Users: `An Nguyễn` (`an.nguyen@example.com`) for the main fixture. `Bích Trần`
  (`bich.tran@example.com`) has no declared rate and was used for the cross-user and missing-rate
  cases. Both signed in through the local development sign-in.
- Rate: `1 USD = 25.100 VND`, effective `12/09/2026`. It was declared through
  `PUT /api/v1/settings/exchange-rate`, because the settings screen is issue #49's.
- Fixture: the 11 design records, one per category, totalling `12.002.000.000 ₫`.
  `Tiền mặt dự phòng` and `Tài khoản USD` (USD, with every optional field) were created through
  the UI. The other 9 were created through the API with the same request body the form sends.
  `Danh mục cổ phiếu HOSE` carries instrument fields (`symbol VNM`, `costPerUnit 61500`,
  `currentPricePerUnit 64300`) to prove the edit round-trip.

Screenshots are in [`fe-52-screenshots/`](fe-52-screenshots/), named `sNN-…-360.jpg` or
`sNN-…-1440.jpg`.

## Scenarios

| # | Scenario | Result | Evidence |
|---|---|---|---|
| S1 | Empty catalog | Pass. `Chưa có tài sản` with `Thêm tài sản`. | `s01-empty-list-360` |
| S2 | Loading | Pass. A `Đang tải` skeleton with reserved space, on the list and on a deep-linked detail. | `s02-loading-360`, `s02-detail-loading-360` |
| S3 | Request error | Pass. API stopped: `Không thể tải danh mục tài sản`, an offline icon, `Từ khóa và bộ lọc hiện tại được giữ nguyên`, `Thử lại` and `Quay lại Tổng quan`. After a restart, retry recovered. A background refetch that fails over a loaded list shows a banner and keeps the list labelled as possibly out of date. | `s03-*` |
| S4 | All 11 categories | Pass. The picker shows 5 groups covering all 11 categories (checked in the DOM), with no default. The global `Thêm → Tài sản` action and `Thêm tài sản` both open it. A UI create lands on the new detail with `Đã lưu tài sản “…”`. | `s04-*` |
| S5 | Required fields | Pass. Submitting empty shows `Còn 5 trường cần sửa` plus inline copy for name, value, currency, date and liquidity. Nothing was sent. | `s05-required-summary-360` |
| S6 | Blur-only validation | Pass. Name and value show no error while typing. A partly typed date (`12/0`) shows nothing until blur, then `Nhập ngày theo dạng ngày/tháng/năm, ví dụ 12/09/2026.` | `s06-date-error-on-blur-360`, `s07-value-zero-blur-360` |
| S7 | Value 0 | Pass. `Nhập giá trị lớn hơn 0.` on blur. | `s07-value-zero-blur-360` |
| S8 | Dates | Pass. `Ngày định giá không được sau hôm nay.` for 15/12/2026, and `Ngày mua không được sau ngày định giá.` for 01/10/2026 against 12/09/2026. | `s08-*` |
| S9 | Server validation | Pass. Bích's VND account had a back-dated valuation (10/01/2026). A purchase date of 01/03/2026 passes the client check, and the server answers `purchaseDate` / `must not be later than the valuation date`. The form shows `Ngày mua không được sau ngày định giá đầu tiên trong lịch sử định giá.` on the field, plus `Không thể lưu thông tin … Mã tham chiếu: 895e22ef-…`, and keeps the input. | `s09-server-validation-360` |
| S10 | USD create and rate trace | Pass. The form says the value will convert at `Tỷ giá 25.100 VND/USD · hiệu lực 12/09/2026`. The stored valuation has `usdToVndRate 25100` and `rateEffectiveDate 2026-09-12`. The detail shows `502.000.000 ₫`, `Giá trị gốc 20.000 USD`, `1 USD = 25.100 VND`, `Ngày tỷ giá 12/09/2026`, and the optional fields. | `s10-*` |
| S11 | Groups and totals | Pass. Total `12.002.000.000 ₫`. Liquidity: Cao `26,5%` `3.180.000.000 ₫`, Trung bình `15,3%` `1.842.000.000 ₫`, Thấp `58,2%` `6.980.000.000 ₫`. Groups: 1.850 + 2.950 + 6.100 + 350 + 752 million = 12.002 million. | `s11-*`, `s24-list-groups-1440` |
| S12 | Search | Pass. `thao dien` finds `Căn hộ Thảo Điền` with one debounced `GET /assets?q=thao+dien` and `1 bản ghi khớp`. `an tin` matches the institution `Ngân hàng An Tín`. The clear control restores the list. | `s12-search-thao-dien-360` |
| S13 | No match | Pass. `Không tìm thấy tài sản`, `Không có tài sản nào khớp với “thao dien xyz”.`, and `Xóa từ khóa và bộ lọc`, with no create action. | `s13-search-no-match-360` |
| S14 | Filter sheet at 360px | Pass. Staged `Thấp` then `Hủy`: nothing applied. `Thấp` + `VND` then `Áp dụng`: chips `Tiền tệ: VND` and `Thanh khoản: Thấp`, `4 bản ghi khớp`, `6.980.000.000 ₫`. One chip removed, then `Xoá tất cả bộ lọc`. | `s14-*` |
| S15 | Inline filters at 1440px | Pass. `Bất động sản` applied immediately. The inline controls were widened to a 2×2 grid after the 4-column version squeezed the option list. | `s15-*` |
| S16 | Sort | Pass. `Tên A–Z` sends `sort=name` and reorders rows within each group. | network log |
| S17 | Edit round-trip | Pass. Every stored field is prefilled; value, currency, date and category are read-only. After changing name, notes and purchase value, `GET` shows those three changed, with `symbol`, `costPerUnit`, `currentPricePerUnit`, `quantity`, `institution` and `liquidity` intact. | `s17-*` |
| S18 | Unsaved changes | Pass. `Hủy` on a dirty form opens `Giữ thay đổi chưa lưu?`; `Tiếp tục chỉnh sửa` keeps the input. | `s18-unsaved-dialog-1440` |
| S19 | Delete without links | Pass. The dialog says the asset is removed for good and `1 bản ghi định giá … cũng bị xóa`. `Hủy` keeps it. Confirm sends `DELETE` without `confirm` and gets 204; the list follows with `Đã xóa tài sản “Vàng miếng SJC 1 lượng”.` | `s19-*` |
| S20 | Delete with links | Pass. The dialog names `Vay mua căn hộ Quận 7 BIDV` and both cash-flow entries. The request is `DELETE …?confirm=true` → 204. PostgreSQL shows the loan's collateral and both links set to NULL with the records kept. In the race case, a link added after the dialog opened produces 409, a fresh impact and a `Liên kết đã thay đổi` re-confirmation, then 204. | `s20-*` |
| S21 | Unavailable asset | Pass. An unknown id and An's asset opened as Bích show the same `Không thể mở mục này` with `Quay lại danh mục`. | `s21-*` |
| S22 | Query invalidation | Pass. After create, edit and delete, the list and detail reflect the change without a reload. | `s04-list-after-first-create-360`, `s17-edit-saved-1440`, `s19-deleted-snackbar-360` |
| S23 | USD without a rate | Pass. Total `Không khả dụng`, `Chưa đủ tỷ giá để tính`, and a partial state with `Thiết lập tỷ giá`. The USD row shows `Giá trị gốc 12.500 USD · Chưa có tỷ giá USD/VND để quy đổi`. The detail shows the original amount and the reason. No 0 fallback anywhere. | `s23-*`, `s15-s23-inline-filters-no-rate-1440` |
| S24 | Responsive | Pass. 360px: bottom navigation, one column, no horizontal scroll. 1440px: sidebar with the content bounded at 720px. `Tài sản & Nợ` stays selected and titled on nested routes. | `s24-*` and all `-360` shots |
| S25 | `currentValue` 0 sent to the API | Pass after the rebase. Before #184 the API answered 201 (probe record deleted). On `63b3b52` it answers 400 `validation-failed`, `currentValue` / `must be greater than zero`, which the form maps to `Nhập giá trị lớn hơn 0.` | curl output |

## After the rebase

The API was rebuilt from the rebased tree and started on the same database, which Flyway migrated
to `v16` after a `pg_dump` backup. The regenerated `openapi.ts` now types the optional asset
members as `T | null`. The hand-written schemas already read them with `.nullable()`, and
`npm run typecheck` passed unchanged. Re-checked in the UI at 360px:

- The list parses and totals `12.002.000.000 ₫` across the 11 records (`rebase-list-360`).
- The `Tài khoản USD` detail shows the same rate trace: `502.000.000 ₫`, `1 USD = 25.100 VND`,
  `12/09/2026`.
- Editing the notes through `PUT` kept purchase value, purchase date, quantity, institution and
  liquidity (`rebase-edit-saved-360`).
- A UI create of `Tiền mặt trong két 35.500.000 ₫` followed by a delete returned to the list with
  the snackbar (`rebase-delete-360`).

## After the code review

The fixes are listed in
[`code-reviewer-261129-1729-fe-52-asset-catalog.md`](code-reviewer-261129-1729-fe-52-asset-catalog.md).
On the final code, the API was started again on `63b3b52` and every scenario was re-run in the UI:

- **360px:** S1 (fresh user `cuong.le@example.com`), S3 (offline and retry), S5, S7 and S8, S9,
  S11 (totals and group collapse), S13, S14, S16 (`sort=-name`), S17 and S18, S19 (through L1 and
  L3), S21 (unknown id on the edit route, and cross-user), S23.
- **1440px:** S10 (USD create: `8.500 USD × 25.100 = 213.350.000 ₫`, rate from the stored
  valuation), S15 and M1 (inline filter kept during the debounce), S20 (delete with a linked loan
  and entry; `?confirm=true`; both links NULL in PostgreSQL).
- **S25:** `currentValue: 0` → 400 `validation-failed` on `currentValue`.
- **Review fixes:** H1, H2, M2, L1–L4 were each checked in the UI, with screenshots named
  `final-…`.

## After #187

Rebased onto `origin/main` `340ca61` on 01/12/2026. `(app)/_layout.tsx` conflicted and keeps both
behaviours: the avatar opens the `/settings` hub with `routeTitle` titles, and `/holdings/<id>`
keeps `Tài sản & Nợ` selected and titled. Two integration fixes followed in `5d39be8`:

- `SettingsScreenFrame` drops its own `ScrollView` and becomes a plain `View`. It was written for
  a shell that did not scroll; with this branch the shell content is the scroll view, so the
  settings screens would otherwise nest two.
- `features/assets` reads the rate through #49's `useExchangeRateQuery`, replacing its own reader
  under `['settings', 'exchange-rate', 'asset-catalog']`. A saved declaration lands in the shared
  cache, so the catalog no longer waits up to 30 s of `staleTime` for the new rate.

Gates on `5d39be8`: Prettier, `npm run typecheck`, `npm run lint`, `npm test` (46 suites, 513
tests) and `npm run build:web` pass. The API ran on the unchanged `63b3b52` service code (#187 is
frontend only) against `rikkaus_fe_52`. Re-run in the UI, screenshots prefixed `after187-`:

- **360px, #49 settings:** the avatar opens `Hồ sơ & cài đặt`; the hub, `Hồ sơ cá nhân` and
  `Tỷ giá USD/VND` (form opened and scrolled) each have `shell-scroll` as the only scrolling element
  and no document scroll; the sign-out confirmation opens in view over the scrolled hub and signs
  out.
- **360px, assets:** list total `12.002.000.000 ₫` at `25.100 VND/USD · hiệu lực 12/09/2026`; the
  `Tài khoản USD` detail keeps the `Tài sản & Nợ` tab selected and titled and opens at the top.
- **S26 — lưu tỷ giá mới → tổng tài sản cập nhật ngay, không chờ 30s:** with the list loaded at
  `25.100`, the rate was saved as `25.400`, `hiệu lực 01/12/2026`, and `Tài sản & Nợ` opened from the
  nav. 5.5 s after the save the total read `12.008.000.000 ₫` (+ `20.000 USD × 300`) and
  `Tài khoản USD` read `508.000.000 ₫`. The network log shows the `PUT` and no later rate `GET`:
  the list read the value the save wrote to the shared cache.
- **1440px:** list and inline filters; `Hồ sơ & cài đặt`, `Hồ sơ cá nhân` and `Tỷ giá USD/VND` in the
  sidebar layout; USD create `Quỹ ETF Vanguard S&P 500`, whose form states the new rate and whose
  stored snapshot is `12.500,75 USD × 25.400 = 317.519.050 ₫`; the detail opens at the top; delete
  confirms in view over the scrolled detail, returns to the list with `Đã xóa tài sản “Quỹ ETF
  Vanguard S&P 500”.` and the list back to 11 assets.

Not re-run after #187: the validation, filter-sheet, edit round-trip, linked-delete and
unavailable-target scenarios (S2–S9, S12–S24 apart from those listed). None of their code changed in
the rebase; they last passed on `38219b8`.

## Defects found and fixed during the run

- **The shell content did not scroll.** On a long screen the whole document scrolled, so the bottom
  navigation scrolled away and every portal overlay (select lists, dialogs) opened at document-top
  coordinates. `app-shell.tsx` now wraps the content in a `ScrollView`, with `shell-content`
  unchanged inside it (`shell-select-before-…` / `shell-select-after-scroll-fix-360`).
- **Nested routes did not select the destination.** `(app)/_layout.tsx` resolves `/holdings/<id>`
  to `Tài sản & Nợ`.
- **Back navigation lost the filters.** The detail's `Danh mục tài sản` control returns to the
  last list URL, search and filters included, and edit save or cancel goes back instead of
  stacking another detail entry.

## Shared files touched

`apps/mobile/src/components/shell/app-shell.tsx`, `apps/mobile/src/app/(app)/_layout.tsx`,
`apps/mobile/src/features/settings/settings-screen-frame.tsx` (one scroll view, after #187),
`.gitignore` (an exception so `apps/mobile/src/features/assets/` is not swallowed by the
repository-wide `assets/` rule), and `docs/follow-ups.md`.

## Not covered or deferred

- Native iOS and Android were not run; the verification is the Expo web build.
- 375px, 768px and 1024px were not captured separately. 360px and 1440px are the task's targets.
- Category icons, focus-first-invalid, the typed-date wart and the navigation-bar unsaved bypass
  are kit gaps, recorded in `docs/follow-ups.md`.
- The `Tài sản | Công nợ` segment is not shown; liabilities arrive with #61.

## Unresolved questions

- The USD create form triggers the existing `Typed "." in USD amount fields` follow-up. The current
  behavior ships until the Product Owner chooses between an inline error and accepting `.`.
