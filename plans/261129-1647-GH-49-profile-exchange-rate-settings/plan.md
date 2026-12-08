# GH-49 Personal profile and exchange-rate settings (frontend)

Status: done (verified 29/11/2026, see plans/reports/manual-verification-261129-1718-GH-49-profile-exchange-rate-settings.md) · Issue #49 (parent Feature #12) · Design #48
(`docs/personal-profile-exchange-rate-settings-review.html`)

## Outcome

A signed-in user opens **Hồ sơ & cài đặt** from the top app bar avatar. They can edit their display
name (email read-only) and declare the USD/VND rate with its effective date. The rate is shown as the
canonical line `Tỷ giá 25.100 VND/USD · hiệu lực 12/09/2026`. Every screen covers the loading, empty,
error, success and stale states against the real API.

## Constraints

- Only VND/USD. `baseCurrency` is shown and never editable.
- The contract is `GET/PUT /api/v1/profile` and `GET/PUT /api/v1/settings/exchange-rate`. The rate
  fields are `null` until declared, and GET still answers 200.
- Precision: a rate is >0 and has at most 13 integer digits and 6 decimals. `25.100,5` must reach the
  API as `25100.5` and read back as `25.100,5`.
- The effective date is not in the future in `Asia/Ho_Chi_Minh`.
- No client-side N-day stale rule. Stale is the server's `STALE_EXCHANGE_RATE` insight
  (`GET /api/v1/wealth-snapshot/insights`, `ATTENTION`). That insight is the only stale rule the
  contract publishes.
- Hand-written Zod schemas with explicit `.nullable()`.
- Manual verification only, no unit tests (PO direction).

## Non-goals

Display preferences, in-product feedback, the design's illustrative "Ví dụ ảnh hưởng" card (it uses
fixture data, which would be fake data in production), and exchange-rate history.

## Files

- `src/features/profile/`: the schema, the query and mutation hooks, and the profile screen.
- `src/features/settings/`: the rate schema, the hooks (rate and staleness), the rate screen and the
  hub screen.
- `src/app/(app)/settings/index.tsx`, `settings/profile.tsx`, `settings/exchange-rate.tsx`: thin routes.
- Shell: `app-shell.tsx` takes a route title for non-destination routes. `top-app-bar.tsx` gets the
  avatar label. `(app)/_layout.tsx` wires the avatar to the hub and the initials to the profile.

## Test scenarios (verified manually, real API on :8083, DB `rikkaus_fe_49`)

| ID | Scenario | Expected |
|---|---|---|
| H1 | Tap the avatar | The **Hồ sơ & cài đặt** hub shows the profile row (name · Email chỉ đọc), the rate row (canonical line or `Chưa thiết lập tỷ giá`) and the **Đăng xuất** row |
| H2 | Tap **Đăng xuất** in the hub | The existing sign-out confirmation opens; cancel keeps the session |
| P1 | Open **Hồ sơ cá nhân** | Loading, then the display name in an editable field and the email read-only |
| P2 | Change the name to `Trần Thị Minh Anh` and save | The button shows loading, then a success notice. The avatar initials update and the name persists after a reload |
| P3 | Save a blank name | Inline `Nhập tên hiển thị để tiếp tục.`, focus on the field, no request |
| P4 | Enter 121 characters | Inline `Tên hiển thị tối đa 120 ký tự.`, no request |
| P5 | Edit, then press back | The unsaved-changes dialog appears; keep editing keeps the text, discard returns to the hub |
| P6 | Save with the API stopped | A request error states the input was kept, with a retry; the text is still in the field |
| P7 | Open the profile with the API stopped | Error state with retry and a safe return |
| R1 | New user (rate `null`) | Status `Chưa thiết lập`, an info notice and a **Thiết lập tỷ giá** action that opens the form |
| R2 | Save `25.100` with `12/09/2026` | Success notice; the summary shows `Tỷ giá 25.100 VND/USD · hiệu lực 12/09/2026`, the effective date and the server timestamp; the user stays on the rate screen |
| R3 | Save `25.100,5`, then `25.100,123456` | The PUT body carries `25100.5` and `25100.123456`; the display shows `25.100,5` and `25.100,123456` |
| R4 | Rate `0`, an empty rate, 7 decimals, a future date | Inline errors plus the summary, focus on the first invalid field, no request |
| R5 | Effective date older than the server threshold (`02/08/2026`) | A warning `Cần cập nhật` with the icon, `02/08/2026` and **Cập nhật tỷ giá** |
| R6 | Load with the API stopped; save with the API stopped | Error state with retry; on save, the input is kept and the error offers a retry |
| R7 | Server `validation-failed` on a field | The field is marked inline with Vietnamese copy (checked by sending a value that bypasses the client rule, if one is reachable) |
| X1 | 360px and 1440px | Single column with bottom nav at 360px; sidebar and bounded content at 1440px; no horizontal scroll |
| X2 | Checks | `npm run typecheck`, `npm run lint`, `npm test` are green |

## Risks

- `DateField` typed entry rewrites partial input. The picker is the primary route on web; typed entry
  is checked manually and reported.
- Changing what the avatar opens departs from the guideline section 6.1 PO decision (2026-11-28). This
  was raised with the coordinator. Design #48 and the section 16 inventory put sign-out under
  **Hồ sơ & cài đặt**.
