# Manual verification — append-only asset valuation history (issue #58)

Date: 01/12/2026, Asia/Saigon. Plan:
[`plans/261201-2227-fe-58-asset-valuation-history/plan.md`](../261201-2227-fe-58-asset-valuation-history/plan.md).

## Result

All 18 scenarios passed against the real API. `format:check`, `lint`, `typecheck`, the existing
suite (46 suites, 513 tests) and `build:web` pass in `apps/mobile`. No unit tests were added, on
Product Owner direction, so the verification below is the coverage for this change.

## Setup

- API: `services/api` packaged with JDK 25 (`/opt/homebrew/opt/openjdk@25`; `java_home -v 25`
  finds nothing on this machine) and run with the `local` profile on port 8086 against database
  `rikkaus_fe_58` in container `rikkaus_wealth_os-postgres-1`.
- App: Expo web on port 8087 with `EXPO_PUBLIC_API_BASE_URL=http://localhost:8086` and
  `EXPO_PUBLIC_DEV_SIGN_IN=local`, in the in-app browser at 360×800 and 1440×900.
- Users: `An Nguyễn` (`an.nguyen@example.com`) owns the fixture. `Bích Trần`
  (`bich.tran@example.com`) owns one asset, used for the cross-user case.
- Rate: `1 USD = 25.100 VND`, effective 12/09/2026, declared through
  `PUT /api/v1/settings/exchange-rate`.
- Fixture, created through the API with the bodies the app sends:
  - `Tài khoản USD`: 31/03/2026 16.750 USD @ 24.880, 30/04/2026 17.500 USD @ 24.950,
    31/05/2026 18.000 USD @ 25.020, 12/09/2026 20.000 USD @ 25.100 (current, `502.000.000 ₫`).
    These are the design's (#57) figures.
  - `Tiền mặt dự phòng`: VND, 350.000.000 ₫ on 01/09/2026, purchase date 15/01/2026, initial
    record only.
  - `Trái phiếu USD chưa ghi tỷ giá`: USD 12.500 on 31/08/2026, created without a rate snapshot.

Screenshots are in [`fe-58-screenshots/`](fe-58-screenshots/), named `sNN-…-360.jpg` or
`sNN-…-1440.jpg`.

## Scenarios

| # | Scenario | Result | Evidence |
|---|---|---|---|
| S1 | Detail recent history | Pass. `Lịch sử gần đây` shows the 3 newest records with `Xem tất cả (4)`; the 12/09/2026 record carries `Hiện tại` from the contract. `Thêm định giá` is the primary action in the value card. Values check: 18.000 × 25.020 = `450.360.000 ₫`, 17.500 × 24.950 = `436.625.000 ₫`. | `s01-*` |
| S2 | Initial state | Pass. `Tiền mặt dự phòng` shows its single record and `Đây là định giá ban đầu. Khi giá trị thay đổi, thêm định giá mới; bản ghi này vẫn được giữ.` | `s02-initial-state-360` |
| S3 | Loading and request error | Pass. A delayed history request shows `Đang tải` with reserved space. A failed one shows `Không tải được lịch sử định giá. Kiểm tra kết nối và thử lại. Không có bản ghi nào bị thay đổi.` with `Thử lại`, and retry recovers. Only the `/valuations` request was delayed or failed, by wrapping the page's `fetch`, so the asset itself stayed loaded. | `s03-*` |
| S4 | Full history | Pass. All records newest first, each with date, VND value, original USD, rate and rate date, and note. No edit or delete control on any record. | `s04-full-history-360`, `s16-full-history-1440` |
| S5 | Record detail | Pass. `Định giá ngày 31/05/2026`: `450.360.000 ₫`, `18.000 USD`, `1 USD = 25.020 VND`, `30/05/2026`, the note, and `Thời điểm ghi nhận 22:35, 01/12/2026 (GMT+7)`. The correction links to its original (`Xem bản gốc ngày 31/05/2026`) and the original links to its correction. | `s05-*`, `s16-correction-record-1440` |
| S6 | Add USD valuation | Pass. Currency `USD` read-only; rate prefilled `25.100` / `12/09/2026` from settings. Preview `533.375.000 ₫`, `21.250 USD × 25.100 VND`. After saving, the detail shows `533.375.000 ₫` dated 14/09/2026 with the new rate trace, and the history keeps every earlier record. | `s06-*` |
| S7 | Add VND valuation | Pass. No rate fields; preview equals the value. 365.000.000 ₫ on 30/11/2026 became the current value. | `s07-*` |
| S8 | Validation | Pass. Typing `0` shows nothing until blur, then `Nhập giá trị lớn hơn 0.`. `15/12/2026` → `Ngày định giá không được sau hôm nay.`. `10/01/2026` on an asset bought 15/01/2026 → `Ngày định giá không được trước ngày mua tài sản.`. An empty rate → `Nhập tỷ giá để tiếp tục.`. Submit shows `Còn N trường cần sửa` and moves focus to the first invalid field. No request is sent. | `s08-*`, `s07-s08-*` |
| S9 | Back-dated valuation | Pass. 19.500 USD on 31/08/2026 was saved as history; the current value stayed `533.375.000 ₫` and the message says `Giá trị hiện tại không đổi vì có định giá mới hơn.` | `s09-backdated-current-unchanged-360` |
| S10 | Correction | Pass. `Ghi nhận điều chỉnh` on 31/05/2026 opens prefilled from the original, with `Bản gốc vẫn còn` and `Không sửa bản gốc`. Without a reason: `Lý do điều chỉnh: Nhập lý do trước khi lưu.` and focus on the reason. With 18.500 USD and a reason, the history has a `Bản ghi điều chỉnh` (`462.870.000 ₫`) and the original as `Bản gốc vẫn giữ` (`450.360.000 ₫`). | `s10-*` |
| S11 | Request failure on save | Pass. With the API stopped, save shows `Không thể lưu định giá` with every field kept. After a restart, one save returned 201 (`321.280.000 ₫`). After the review fix, a network failure says `Chưa xác định được định giá đã được lưu hay chưa; mở lịch sử định giá để kiểm tra trước khi lưu lại.` instead of claiming nothing changed. | `s11-*`, `review-h1-unknown-outcome-360`, network log |
| S12 | Unsaved changes | Pass. `Hủy` on a dirty form opens `Giữ thay đổi chưa lưu?`; `Tiếp tục sửa` keeps `16.900`; `Bỏ thay đổi` leaves to the detail. | `s12-*` |
| S13 | Append-only API | Pass. `PUT` and `DELETE` on a record and `DELETE` on the list answer 405 `method-not-allowed`; the 7 records are unchanged. | API output |
| S14 | Unavailable | Pass. An unknown valuation id and Bích's asset opened as An both show `Không thể mở mục này` with a safe return. The API answers 404 for the cross-user history. | `s14-*` |
| S15 | Invalidation | Pass. With the catalog list cached at `1.197.125.000 ₫`, appending 365.000.000 ₫ to the cash asset and going back showed `1.212.125.000 ₫` and the new row value without a reload. | page text |
| S16 | Responsive | Pass. 360px: bottom navigation, one column; the unavailable reason wraps inside its card. 1440px: sidebar, content bounded, no horizontal overflow (`scrollWidth ≤ innerWidth`). | all `-360`, `s16-*-1440` |
| S17 | USD record without a rate | Pass. The row and record show `— Không khả dụng` with `Lần định giá này chưa ghi tỷ giá USD/VND đã dùng`, never 0. | `s17-usd-without-rate-360` |
| S18 | Duplicate submit | Pass. Two clicks in the same tick sent one `POST` (201). | network log |

## After the rebase onto #55 and #61

On 02/12/2026 the branch was rebased onto `origin/main` `ca6d4ed`, after #191 (#55,
type-specific asset details) and #192 (#61, liabilities). The only conflict was
`asset-detail-screen.tsx`: it now renders #55's `AssetTypeDetailsCard` followed by
`RecentValuations`, and keeps the `Thêm định giá` action in the value card. #61's
`HoldingsSegment` and the `record-row.tsx` `status` prop merged without conflict.

The backend is unchanged since the first run, so the same API build and database were used.
`format:check`, `lint`, `typecheck`, the suite (46 suites, 513 tests) and `build:web` pass.
Re-checked in the UI:

- `Tài khoản USD` at 360px: value card with `Thêm định giá`, rate trace and recent history as
  before (`rebase-usd-detail-360`).
- A new `Danh mục cổ phiếu HOSE` (VNM, 20.000 units, cost 61.500 ₫, price 64.300 ₫) shows
  `Chi tiết theo loại` above `Lịch sử gần đây` at 360px and 1440px
  (`rebase-type-details-and-history-*`). Appending 1.320.000.000 ₫ on 01/12/2026 through the form
  made it current and kept every instrument field (`rebase-append-on-stock-360`).
- The catalog at 1440px shows #61's `Tài sản / Công nợ` segment and the total
  `2.539.655.000 ₫` (533.375.000 + 365.000.000 + 321.280.000 + 1.320.000.000), with no
  horizontal overflow (`rebase-list-segment-1440`).

## Fixed during verification

- Submitting an invalid form did not move focus to the first invalid field. The form now passes
  `onFocusField` to the kit, as the settings form does.
- The unavailable reason overflowed the history card at 360px. The figure cell now shrinks and
  wraps.
- The correction form said its rate came from settings when it came from the original record. The
  helper now names the source.
- The success snackbar's `Xem lịch sử` action was navy text on the navy snackbar and hard to read.
  The action was dropped, since the detail it lands on lists the history directly below.

## Code review

A `code-reviewer` agent reviewed the full change (status `DONE_WITH_CONCERNS`). Fixed and
re-verified where visible:

- High: after a network failure, a 5xx or an unreadable response the form claimed the history had
  not changed, inviting a retry that could append a permanent duplicate. The copy now says the
  outcome is unknown unless the server refused with a 4xx, and the mutation invalidates the asset
  caches on every outcome, not only on success (`review-h1-unknown-outcome-360`).
- Medium: a correction dated before the current record is kept as history; its message now says
  the current value did not change (`review-m1-backdated-correction-360`).
- Medium: a POST answering 404 now also drops the deleted asset from the cached lists.
- Medium: a history row's accessible name now includes its note or correction reason.
- Low: server field errors move focus to the first flagged field; a half-typed date blocks submit;
  the history query no longer waits on a successful asset refetch; the note limit counts UTF-16
  units as the server does; a repeated `corrects` parameter resolves to the unavailable state; the
  history screen's back button reads `Quay lại tài sản` instead of repeating the asset name.

Not changed: after a save the detail briefly renders cached values until the refetch lands
(cosmetic). The rate prefill question is listed below.

## Deviations from the design reference

- Success is confirmed with a snackbar on the destination screen, the app's established pattern,
  rather than the reference's modal dialog.
- No freshness chip (`Mới cập nhật`): the product has not fixed a freshness threshold for
  valuations, so none is invented.
- The correction action is offered on every record, since the contract allows correcting any
  record of the asset; the reference showed it on one specimen record.

## Follow-ups outside this change

- The shared snackbar renders a text-variant action in navy on its navy surface, so `Hoàn tác` and
  any other snackbar action has very low contrast.
- The catalog list converts a USD asset with no recorded rate at today's settings rate, while its
  detail shows the value as unavailable. That is #52's list behaviour; the two views disagree for
  such an asset.

## Open question

- A new USD valuation's rate is prefilled from the declared settings rate, as the asset create flow
  does. For a back-dated record (for example 15/01/2025) that prefill is a rate dated 12/09/2026,
  which the user may not notice. Product Owner to confirm whether the prefill stays, starts empty,
  or warns when the valuation date and the rate date differ.
