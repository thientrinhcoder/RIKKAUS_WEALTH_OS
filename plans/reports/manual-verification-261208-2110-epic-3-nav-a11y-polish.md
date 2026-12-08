# Manual verification: Epic 3 navigation and accessibility polish

Date: 08/12/2026 (Asia/Saigon). Refs #3.

## Setup

- **API:** the jar built from `main` at 3232545 (no API change in this PR), JDK 25, `local` profile,
  port 8610, database `rikkaus_fe_polish` on `rikkaus_wealth_os-postgres-1`. Account
  `an.nguyen@example.com`, admitted as bootstrap admin, invitation accepted, then
  `services/api/fixtures/load-baseline.sh`.
- **App:** Expo web on port 8611, `EXPO_PUBLIC_API_BASE_URL=http://localhost:8610`,
  `EXPO_PUBLIC_DEV_SIGN_IN=local`, started with `--clear` after the last edit.
- **Viewports:** 360 × 800 and 1440 × 900.

## Scenarios

Written before the walk. Each result below records what the real UI did.

| # | Scenario | Expected |
|---|---|---|
| S1 | Open `/cash-flow/forecast` (overview) | A `Dòng tiền` back link with a left arrow sits above the heading, as on the monthly report. Pressing it opens `/cash-flow`. |
| S2 | Open a forecast sub-view (`?view=assumptions`) | The back link still reads `Quay lại dự báo` and returns to the forecast overview (unchanged). |
| S3 | Open the report for a past month (`/cash-flow/reports?month=<previous month>`) and press `Dòng tiền` | The hub opens at `/cash-flow?month=<previous month>` and its month header shows that month, not the current one. |
| S4 | Open the report for the current month and press `Dòng tiền` | The hub opens at `/cash-flow` (no query) on the current month. |
| S5 | In `Giả định và nguồn`, read the accessible names of the source buttons | Each button's visible text stays `Mở`; each accessible name names its record, e.g. `Mở Lương và thưởng hiệu suất hằng tháng`, `Mở Vay mua nhà Vietcombank`. No two buttons share a name. |
| S6 | Press one of those buttons | It still opens the record it named. |
| S7 | Open the detail of the expense linked to the mortgage | `Liên kết` shows `Công nợ: Vay mua nhà Vietcombank` as a link (link role, primary colour, underlined). Pressing it opens `/holdings/liabilities/<id>` for that liability. |
| S8 | Open the detail of an entry with no link | `Liên kết` still shows plain text `Chưa liên kết` (unchanged). |

## Results

All eight scenarios pass at 360px; S1, S3, S5 and S7 were repeated at 1440px and pass. Screenshots
are in [`epic-3-polish-screenshots/`](epic-3-polish-screenshots/).

| # | Result | Evidence |
|---|---|---|
| S1 | Pass. `← Dòng tiền` sits above `Dòng tiền · Dự báo / Ba tháng tới`; pressing it lands on `/cash-flow`, `Tháng 12/2026`. | `s1-forecast-back-link-360.jpg`, `s1-forecast-back-opens-hub-360.jpg`, `s1-forecast-back-link-1440.jpg` |
| S2 | Pass. `Giả định và nguồn` still shows `← Quay lại dự báo`. | `s2-assumptions-back-unchanged-360.jpg` |
| S3 | Pass. Report `Tháng 11/2026` → `/cash-flow?month=2026-11`, hub header `Tháng 11/2026` with `Tháng này` offered. At 1440px, `Tháng 10/2026` → `/cash-flow?month=2026-10`. | `s3-report-november-360.jpg`, `s3-hub-opens-on-november-360.jpg`, `s3-report-october-1440.jpg`, `s3-hub-opens-on-october-1440.jpg` |
| S4 | Pass. Report `Tháng 12/2026` → `/cash-flow`, hub `Tháng 12/2026`. | DOM check (path `/cash-flow`, heading `Tháng 12/2026`) |
| S5 | Pass. The accessibility tree lists six buttons, all with visible text `MỞ`: `Mở Tiền gửi USD`, `Mở Tài khoản thanh toán Vietcombank`, `Mở Lương và thưởng hiệu suất hằng tháng`, `Mở Chi tiêu sinh hoạt gia đình`, `Mở Học phí trường quốc tế của con`, `Mở Trả góp vay mua nhà Vietcombank`. | `s5-sources-open-buttons-360.jpg`, `s5-sources-open-buttons-1440.jpg` |
| S6 | Pass. `Mở Lương và thưởng hiệu suất hằng tháng` opens `/cash-flow/entries/256da857-…`. | DOM check |
| S7 | Pass. `Liên kết` renders `<a role="link" href="/holdings/liabilities/92834f4d-…">Công nợ: Vay mua nhà Vietcombank</a>`, navy `rgb(15, 46, 87)`, underlined; pressing it opens the liability detail `Vay mua nhà Vietcombank`, `1.500.000.000 ₫`. | `s7-entry-liability-link-360.jpg`, `s7-liability-detail-opened-360.jpg`, `s7-entry-liability-link-1440.jpg` |
| S8 | Pass. The salary entry shows plain `Không liên kết`, with no link. | DOM check |

The first S7 attempt failed in the browser: expo-router's `Link asChild` refuses an array style
(`You are passing an array of styles to a child of <Slot>`). The style is now flattened. Expo was
restarted with `--clear` and the screen was re-checked on the fresh bundle.

## Gates

| Gate | Result |
|---|---|
| `npm run lint` (apps/mobile) | Pass |
| `npm run typecheck` | Pass |
| `npm test` | Pass, 46 suites, 513 tests |
| `npm run build:web` | Pass |
| `npm run web:routes:check` | Not needed: no route was added or renamed. The hub already reads `?month=`. |

## Verification gap

No unit test covers the new links or labels. By Product Owner direction, this project proves
frontend behavior through the manual walk above instead. Native (iOS/Android) was not run; the
`Link` and `accessibilityLabel` are standard React Native and expo-router props.

## Observations, not fixed

1. At 360px, `Giả định và nguồn` scrolls horizontally: in `Bản ghi không đưa vào và lý do`, the
   `Bản ghi liên kết: Trả góp vay mua nhà Vietcombank` text button does not wrap and is 450px wide
   (`shell-scroll` 491px for a 360px viewport). This PR does not touch that code.
