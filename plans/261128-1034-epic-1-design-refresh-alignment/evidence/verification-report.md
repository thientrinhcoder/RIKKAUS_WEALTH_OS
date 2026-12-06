# Phase 6 evidence — Epic 1 design refresh alignment

Recorded 2026-11-28 on branch `design-refresh-alignment`. No unit tests were written (Product
Owner direction). The evidence is real-UI screenshots, plus the existing gates.

Screenshots were taken with Playwright against Expo web (`http://localhost:8081`). The API ran
under the `local` profile on port 8380 with the development sign-in. `evidence/before/` is the
baseline captured before any change, at 360 and 1440 px. `evidence/after/` is the final state, at
360, 768 and 1440 px (the catalog dialogs at 360 and 1440). Paths below are relative to this
`evidence/` folder, and file names end in the viewport width, for example
`after/sign-out-dialog-360.png`.

## Gates

| Check | Command (in `apps/mobile`) | Result |
|---|---|---|
| Typecheck | `npx tsc --noEmit` | Pass |
| Lint | `npm run lint` | Pass, 0 warnings |
| Unit and conformance suites | `npx jest` | 513 / 513 pass, contrast thresholds unchanged |
| Web export | `npm run build:web` | Pass |
| Browser smoke | `npm run test:e2e` | 4 / 4 pass |
| Vietnamese glyphs | fontTools cmap check of all six bundled `.ttf` files for `ạ ằ ẵ ữ ỵ Đ` and the full tone set | No missing glyph |

Existing tests that pinned the old palette, radii, fonts, labels or copy were updated to the new
contract. None of their thresholds were loosened.

## Contrast decisions (Product Owner, 2026-11-28)

- `controlBorder` is `#858992`, not the HTML's `#8C909A`. `#8C909A` measured 2.91:1 on canvas
  and 2.76:1 on surfaceSubtle. `#858992` gives 3.19 / 3.51 / 3.03:1.
- Bronze `heritageGold #8A6A3F` now clears 4.5:1 on canvas (4.53:1). The contrast test keeps
  only the large-text floor for it. The guideline still restricts it to decorative use.

## G1–G16

| # | Fix | Evidence |
|---|---|---|
| G1 | `CurrencyField` takes `allowDecimal` / `maxFractionDigits`; `currencyInputOptions('USD')` in `@/money` supplies them. Typing `1.250,50` shows `1.250,50 USD` and submits `1250.50`; VND `12002000000` shows `12.002.000.000 ₫` | `after/money-entry-typed-*.png` |
| G2 | Avatar `AN` (label `Mở xác nhận đăng xuất`) opens the sign-out dialog in one tap; `/profile` deleted. Cancel keeps the session, confirm returns to sign-in | `after/sign-out-dialog-*`, `sign-out-cancelled-session-kept-*`, `sign-out-confirmed-sign-in-*` |
| G3 | `ConfirmDialog confirmVariant="destructive"` on sign-out | `after/sign-out-dialog-*` |
| G4 | Read-denied: error tone, `role="alert"`, bordered `Về trang trước an toàn` | `after/read-denied-*` |
| G5 | Result-panel actions are secondary buttons; the brand header shows on the entry screen only; the orphaned callback action is secondary | `after/sign-in-failed-*`, `session-expired-*`, `session-revoked-*`, `sign-in-processing-*` |
| G6 | Warning and error panels are assertive alerts; processing shows a spinner; privacy points are chips; boundary note `Ranh giới nhà cung cấp:` | `after/sign-in-entry-*`, `sign-in-processing-*` |
| G7 | One rate line `Tỷ giá 25.100 VND/USD · hiệu lực 12/09/2026` (`formatRateLine`), also in the conversion trace and the states banner | `after/catalog-money-*`, `catalog-states-*` |
| G8 | Missing rate: `20.000 USD` leads, then the design reason and `Bổ sung tỷ giá` | `after/catalog-money-*` |
| G9 | The live panel's freshness badge has `Cập nhật tỷ giá` | Code only: the panel needs a dev token and a stored rate to render that badge |
| G10 | Source panel shows UTC, `Múi giờ: Asia/Ho_Chi_Minh`, `Chênh lệch giờ: GMT+7`; ratio `Không khả dụng` has no dash; provenance lines `Nhập trực tiếp bằng VND` and `Giá trị gốc: 20.000 USD` | `after/catalog-money-*` |
| G11 | Network copy `Không thể tải dữ liệu` / `Kiểm tra kết nối và thử lại.`; the states example preserves input with `Dữ liệu đã nhập được giữ nguyên.` | `after/catalog-states-*` |
| G12 | Visible `Đang tải` above square, bordered skeleton bars | `after/catalog-states-*` |
| G13 | `Giữ thay đổi chưa lưu?` / `Bỏ thay đổi` | `after/catalog-dialog-unsaved-*` |
| G14 | `Thêm` pinned bottom-right on phone, bottom-left on tablet and desktop | `after/shell-overview-*` |
| G15 | `Hủy` everywhere; sheet title `Thêm bản ghi` with a description and a `Hủy` button | `after/shell-create-sheet-*`, `catalog-dialog-*` |
| G16 | Rail 96, sidebar 240 | `after/shell-overview-768`, `shell-overview-1440` |

Section 1 of the report (palette, fonts, radii, shadows, card, top bar, button label, status
chip) is visible across every `after/` screenshot. Compare `before/shell-overview-360.png` with
`after/shell-overview-360.png`.

## Deviations from the plan text

1. **Bottom-nav label wraps.** `Tài sản & Nợ` truncated to "Tài sản & …" at 360 px on one line.
   It now wraps to at most two lines, as the review HTML does, and the row keeps every item the
   same height. The guideline §6.1 says this.
2. **`CurrencyField` API.** The plan named a `currency` prop. The form-kit boundary gate forbids
   currency rules inside the kit, so the field takes generic `allowDecimal` / `maxFractionDigits`
   and `@/money` owns the VND/USD mapping. The gate was not changed.
3. **Sign-out dialog title** is `Đăng xuất khỏi Rikkaus?`, which is what the identity HTML shows.
   The plan's acceptance criterion abbreviated it as `Đăng xuất?`.
4. **Network copy is global.** `classifyApiError` now says `Không thể tải dữ liệu` for every
   network failure, including a failed save.
5. **Tablet two-column grid** was not added. It was optional, and every destination is still a
   placeholder, so there is no content to arrange in two columns.

## Independent review fixes

A code-reviewer pass found no critical defects. These four findings were fixed:

1. On native, the navy top bar would have shown dark status-bar icons. `TopAppBar` now mounts
   `<StatusBar style="light" />`. This was not checked on a device.
2. A pasted `1250.50` used to lose its decimal point and submit `125050`. A paste now reads a
   trailing "." with at most two digits after it as the decimal mark, so it submits `1250.50`.
   Typed Vietnamese input is unchanged: typing `1.250,50` submits `1250.50`.
3. Sign-out ignores the avatar and a second confirm while one sign-out is in flight.
4. The avatar keeps its 40pt circle inside a 44pt (iOS and web) or 48dp (Android) touch target.

## Not verified

- iOS simulator rendering of the new fonts. Only the web target was exercised. Glyph coverage
  was checked in the font files, not on a device.
- The `cancelled` and `denied` sign-in states. Both need a Google OAuth client, which this
  machine does not have. Their buttons share the code path checked in `sign-in-failed`.
- Typing a "." with the keyboard in a USD field still reads it as a thousands separator, so typing
  `12.5` gives `125`. While a user is typing, `1.2` could just as well be the start of `1.250`.
  Only a paste is converted. A US-region iPhone keypad has no comma key, so cents cannot be typed
  there. This is latent: no production form uses USD entry yet.
- `docs/design-guidelines.md` is 952 lines, over the 800-line docs guide. It was 911 lines before
  this change, and it was not split.
