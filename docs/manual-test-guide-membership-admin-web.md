# Manual test guide — membership states, hidden admin portal and impersonation (web)

Issue #203 (feature #200, MVP 1D) ships without unit tests, by Product Owner direction. This guide
is the replacement: scenarios F1–F20 are run by hand against the real local API and recorded with
real-UI screenshots at 360 px and 1440 px. The binding contract is the feature contract of plan
`261203-2309-GH-200-membership-admin-portal` (sections 2–4 and 7–9); the Vietnamese copy below is
copied from its section 8.

## 1. Setup

1. Start Postgres and the API under the `local` profile on port 8380 exactly as in
   [`manual-test-guide-auth.md`](manual-test-guide-auth.md) section 1. The local profile must list
   `admin@example.com` as bootstrap admin (`application-local.yml`), and seed or create the
   section 9 fixtures:

   | Who | Email | Role / status / plan | Consent |
   |---|---|---|---|
   | Trịnh Thiện | `admin@example.com` | ADMIN / ACTIVE / PAID | yes |
   | Nguyễn Minh Anh | `minh.anh@example.com` | MEMBER / ACTIVE / FREE | yes |
   | Lê Hoàng Phúc | `hoang.phuc@example.com` | MEMBER / SUSPENDED / PAID | no |
   | Phạm Gia Bảo | `gia.bao@example.com` | MEMBER / ACTIVE / PAID | no |
   | Invitation | `tran.thu.ha@example.com` | PENDING, `Trả phí` | — |

   An invitation is created by the admin (F10) before the invited account first signs in.

2. Start Expo web from the repository root with the preview configuration `mobile-web`
   (`.claude/launch.json`), which sets `EXPO_PUBLIC_API_BASE_URL=http://localhost:8380` and
   `EXPO_PUBLIC_DEV_SIGN_IN=local`. On this external volume Metro misses edits: restart the
   preview after every edit and confirm the bundle is fresh.

3. Viewports: 360 × 800 (mobile) and 1440 × 900 (desktop). Screenshots go to the plan's
   `reports/frontend-screenshots/` as `F<n>-<state>-<width>.png`.

Admin and impersonation tokens live in memory only. A page reload drops them by design, so
scenarios that need a live admin session must not reload unless the step says so.

## 2. Scenarios

| # | Story | Steps | Expected |
|---|---|---|---|
| F1 | US-2 | `/sign-in` → Đăng nhập phát triển with `chua.moi@example.com` (never invited). | The result panel reads **Email này chưa được mời tham gia Rikkaus** / "Rikkaus đang trong giai đoạn thử nghiệm và chỉ mở cho người được mời. …" with the action `Dùng tài khoản Google khác`. No session is created. |
| F2 | US-2 | Dev sign-in with `hoang.phuc@example.com` (suspended). | **Tài khoản đang tạm khoá** / "Bạn chưa thể đăng nhập lúc này. Dữ liệu của bạn vẫn được giữ nguyên. …" with `Dùng tài khoản Google khác`. |
| F3 | US-3 | After F10 invited `tran.thu.ha@example.com`, dev sign-in with it. Repeat with a second invited email and tick the consent. | Lands on `/welcome`: **Chào mừng bạn đến với Rikkaus**, "Bạn đã được mời dùng thử với gói **Trả phí** — …" (the plan the invitation carried), the `Điều khoản dùng thử` block, the consent checkbox under `Tuỳ chọn` unticked, and `Đăng xuất` as the escape for a wrong account. `Bắt đầu` without consent and with consent both land on `/`. Visiting `/welcome` afterwards redirects to `/`. A member endpoint answering 403 `invitation-not-accepted` sends the user back to `/welcome`. |
| F4 | US-4 | Signed in as Minh Anh, type `/admin`, `/admin/members`, `/admin/xyz` in the address bar. | Silent `replace('/')` to Tổng quan. No admin UI flashes, no message, no toast. Signed out, `/admin/xyz` serves the SPA (never a server 404) and lands on the gate. |
| F5 | US-4 | Sign out, open `/admin`. | Admin gate: **Đăng nhập quản trị** / "Vui lòng xác thực lại bằng tài khoản Google." / `Tiếp tục với Google`. Neutral: no Rikkaus member navigation. |
| F6 | US-4 | On the gate, dev sign-in as `gia.bao@example.com` (non-admin). | `POST /auth/admin/dev-sign-in` → 404. No admin session; silent redirect to `/`. |
| F7 | US-4 | Sign in as `admin@example.com` in the member app, then open `/admin` and complete the gate with the admin dev sign-in. | `/admin/members`. The member session is untouched: opening `/` in the same tab still shows the admin's own Tổng quan. |
| F8 | US-4 | Admin session live; wait for expiry (or answer one admin request with 401) and, separately, reload the page. | Expiry: back on the gate with the toast `Phiên quản trị đã hết hạn. Vui lòng đăng nhập lại.` Reload: back on the gate (token was memory-only). |
| F9 | US-5 | `/admin/members`: search `minh`, filter status/plan/role, open Phạm Gia Bảo, suspend then reactivate, change plan and role. Then try to suspend yourself, and to demote yourself while the only admin. | Flat list, newest `Tham gia` first; table at 1440, labelled cards at 360. Applied-filter chips with `Xoá tất cả bộ lọc`. Toast `Đã lưu thay đổi cho Phạm Gia Bảo.` Lists refresh after each change. Self change: `Bạn không thể thay đổi chính tài khoản của mình.` Last admin: `Cần ít nhất một quản trị viên đang hoạt động.` |
| F10 | US-5 | `/admin/invitations`: invite `tran.thu.ha@example.com` with `Trả phí`; invite it again; invite `minh.anh@example.com`; revoke the pending row. | Toast `Đã tạo lời mời cho tran.thu.ha@example.com, gói Trả phí.`, new row in tab `Đang chờ`. Duplicate: `Email này đã có lời mời đang chờ.` Existing member: `Email này đã là thành viên.` Revoke confirm **Thu hồi lời mời gửi tran.thu.ha@example.com?**; the row moves to tab `Đã thu hồi`. |
| F11 | US-5 | `/admin/audit`: filter by type and member, a filter with no rows, slow load, stop the API and press `Thử lại`. | Columns Thời điểm / Sự kiện (label + code) / Người thực hiện / Đối tượng / Chi tiết (method, path template, status); footer `{n} sự kiện` with `Trang x/y`. Empty state **Không có sự kiện nào trong khoảng này**, loading state, request error with `Thử lại` that recovers once the API is back. |
| F12 | US-6 | `/admin/settings`: turn `beta_all_access` off → confirm **Tắt mở khoá toàn bộ cho gói Miễn phí?** → `Tắt`. Re-sign-in through the gate and reopen. Turn it back on. | Toast `Đã tắt mở khoá toàn bộ cho gói Miễn phí.`; the `Bật`/`Tắt` label follows the switch, which persists after the reload and re-sign-in. `Huỷ` leaves it unchanged. |
| F13 | US-7 | Open Phạm Gia Bảo (consent `Chưa đồng ý`); open Minh Anh and press `Xem với tư cách` then `Bắt đầu xem` with an empty or 3-character reason. | Gia Bảo: start button disabled with `Thành viên chưa đồng ý cho hỗ trợ truy cập dữ liệu.` Minh Anh: reason field error, no request sent. |
| F14 | US-7 | Start impersonation of Minh Anh with reason `Kiểm tra số dư USD hiển thị sai`. Walk Tổng quan, Tài sản & Nợ, Cài đặt. | Banner `Bạn đang xem với tư cách Nguyễn Minh Anh · còn 30 phút · Thoát` on every member screen, counting down. Minh Anh's data is visible (total assets `12.002.000.000 ₫` when her fixture data is loaded). At 360 the banner wraps to two lines with `Thoát` on the right; it has no close control. |
| F15 | US-7 | While impersonating, try to save an edit (exchange rate, a new asset). | Toast `Phiên hỗ trợ chỉ cho phép xem. Thay đổi chưa được lưu.`; nothing is saved. |
| F16 | US-7 | Press `Thoát`. Start again and let it expire (or end it from another tab as the member by withdrawing consent). | `Thoát`: back to `/admin/members/<Minh Anh>`. Expiry / 401: **Phiên xem đã kết thúc** / "Quay lại hồ sơ thành viên." / `Về cổng quản trị`. |
| F17 | US-8 | As Minh Anh (member), Cài đặt → row `Truy cập hỗ trợ` → page **Lịch sử truy cập hỗ trợ**; once before any impersonation, once after F14–F16. | Empty: **Chưa có lần truy cập hỗ trợ nào**. Section `Các lần truy cập`; with entries: admin `Trịnh Thiện`, reason, `{start} – {end} · {n} yêu cầu · chỉ xem`, end cause `Đã thoát`. During a live session the entry shows `Đang diễn ra`. |
| F18 | US-8 | Turn the consent toggle off → confirm `Rút lại đồng ý? …` → `Rút lại`. As admin, reopen Minh Anh. | Toggle off with toast `Đã rút lại đồng ý hỗ trợ truy cập.`, then the card reads `Chưa đồng ý · cập nhật …` (the same neutral line a member who declined at `/welcome` sees); `Giữ nguyên` leaves it on. Admin detail shows consent `Chưa đồng ý` and the start button disabled. |
| F19 | all | Walk every member screen in the UI, and grep the member-app source (`src/app/(app)` and `src/features` except `admin`) for `/admin`. | No link, button, error or text in the member app points to `/admin`. The web bundle is not a criterion: hiding rests on the server's 404 and the client redirect. |
| F20 | native | iOS simulator: open `rikkaus-wealth-os:///admin` and `…/admin/members`. | No admin route exists on native; the app lands on `/`. |

## 3. Recording

Record each run in the plan's `reports/frontend-261203-manual-verification.md` with: the date,
the API branch or commit, the result per scenario (pass / fail / blocked and why), and the
screenshot file names. A scenario that could not run against the real API is recorded as blocked,
never as passed against fixtures.
