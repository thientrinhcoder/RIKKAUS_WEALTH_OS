# Kiểm thử thủ công — #100 tìm kiếm, lọc, sắp xếp Mục tiêu

Ngày chạy: 10/12/2026 (Asia/Saigon). Hướng dẫn: `docs/manual-test-guide-goals-search-filters.md` (G01–G22).

**Tổng kết sau lần chạy lại (commit `44b2260`): 22/22 PASS, 0 FAIL, 0 BLOCKED.** Lần chạy đầu (commit
`3ba0340`) có 20 PASS, 2 FAIL (G19, G22); cả hai đã đạt ở lần chạy lại. Còn hai lỗi accessibility nằm
trong primitive dùng chung `components/**`, ngoài phạm vi phase này (xem mục "Lỗi phát hiện").

## Môi trường

| Mục | Giá trị |
|---|---|
| Commit | Lần đầu `3ba0340`; lần chạy lại `44b2260` (branch `claude/gh-100-goals-search-filters-8988de`) |
| Postgres | container `rikkaus-pg-gh100-goals`, cổng `5412`, collation DB `en_US.utf8` (thứ tự code point — `'Học' < 'Hưu'` trả `false`) |
| API | JDK 25, profile `local`, `http://localhost:8112`, jar `/private/tmp/claude-501/s/391089770524/scratchpad/api.jar` |
| Expo web | `http://localhost:8182` |
| Trình duyệt | Browser pane tích hợp; viewport giả lập 1440×900 và 360×800; đã trả về preset `desktop` khi xong |

## Dữ liệu

- User A `an.nguyen@example.com`: 5 goal theo seed — `Quỹ dự phòng 6 tháng` (ON_TRACK, 30/06/2027, mục tiêu 552.000.000 ₫), `Trả hết vay tiêu dùng` (ON_TRACK, 31/12/2027), `Học phí đại học cho Minh` (BEHIND, 01/09/2030), `Mua căn hộ Thủ Đức` (AT_RISK, 31/12/2031), `Hưu trí an nhàn` (không trạng thái, 31/12/2045).
- User B `binh.tran@example.com`: `Quỹ dự phòng 6 tháng`, mục tiêu 90.000.000 ₫.
- G21: mời + chấp nhận `chi.le@example.com` qua admin bootstrap `qa.admin@example.com` (invite 201, accept 200, `GET /goals` = 0 phần tử).
- Không reseed. Thay đổi dữ liệu duy nhất: G15 bấm `Lưu thay đổi` trên `Trả hết vay tiêu dùng` không sửa trường nào (`PUT` 200, giá trị giữ nguyên). Dev sign-in qua API đặt displayName của A thành `Pilot` (avatar `PI`), dev sign-in trên web đặt displayName của `chi.le` thành `An Nguyễn` (mặc định của form) — không ảnh hưởng kịch bản.
- Cuối phiên (sau lần chạy lại): web đăng nhập bằng A tại `/goals?q=du%20phong`, viewport `desktop`; API chạy trên 8112 đúng lệnh được giao (PID 35024). Lần chạy lại chỉ dùng cổng 8112.

## Kết quả G01–G22 — lần chạy đầu (commit 3ba0340)

Screenshot của các case được chạy lại (G04, G16, G18, G19, G22) đã bị ghi đè bằng ảnh của lần chạy lại;
ảnh lỗi G19 cũ (`G19-1440-fail-no-stale-banner.png`) đã được thay bằng `G19-1440.png`. Screenshot nằm trong `plans/reports/assets-gh-100-goals/`. Mặc định 1440 px.

| Mã | Kết quả | Bằng chứng | Ghi chú |
|---|---|---|---|
| G01 | PASS | `G01-1440.png`, `G01-360.png`; URL `/goals` | Đủ 5 goal đúng thứ tự gần ngày đích → xa; nhãn ô tìm `Tìm theo tên mục tiêu`; segment `Tất cả`; request `GET /api/v1/goals` không tham số. |
| G02 | PASS | URL `/goals?q=du%20phong`; request `GET /api/v1/goals?q=du+phong` → 200, đúng 1 phần tử id `bc29e50b-…` (targetAmount 552000000) | Có debounce: chỉ một request cho cả chuỗi gõ. Dòng `1 bản ghi khớp`. |
| G03 | PASS | curl `GET /api/v1/goals?q=du phong`: token B → 1 phần tử `2d826a96-…` (90.000.000); token A → 1 phần tử `bc29e50b-…` (552.000.000) | Không lẫn dữ liệu giữa hai user. |
| G04 | PASS | `G04-1440.png`, `G04-360.png`; URL `/goals?type=HOME_PURCHASE%2CEDUCATION` (bấm Giáo dục trước, Mua nhà sau) | Còn `Học phí…` và `Mua căn hộ…`; chip `Loại: Mua nhà`, `Loại: Giáo dục`, nhãn bỏ riêng `Bỏ bộ lọc Loại: …`. Request gửi `type` hai lần: `GET /api/v1/goals?type=HOME_PURCHASE&type=EDUCATION` → 200. Dạng phẩy `type=HOME_PURCHASE,EDUCATION` gọi thẳng API cũng 200. |
| G05 | PASS | URL `/goals?type=EDUCATION` | Chỉ còn `Học phí đại học cho Minh`. |
| G06 | PASS | URL `/goals?sort=name`; request `GET /api/v1/goals?sort=name` | Dòng đếm `5 mục tiêu đang theo dõi, xếp theo tên A–Z.` Thứ tự thực tế: `Hưu trí…`, `Học phí…`, `Mua căn hộ…`, `Quỹ dự phòng…`, `Trả hết…` — khác ví dụ trong guide (`Học phí…` trước) nhưng đúng collation code point của DB như contract ghi; guide tự chú "theo collation của DB". |
| G07 | PASS | URL `/goals?sort=-targetDate`, sau đó `/goals` | Thứ tự ngược G01, `Hưu trí an nhàn` trên cùng; chọn lại `Ngày đích gần nhất` thì `sort` biến mất. |
| G08 | PASS | `G08-1440.png`, `G08-360.png`; URL `/goals?status=ON_TRACK` | Chỉ `Quỹ dự phòng 6 tháng` và `Trả hết vay tiêu dùng`; không có `Hưu trí an nhàn`. Không phát sinh request `/goals` mới khi đổi segment (request cuối vẫn là `23380.121`). |
| G09 | PASS | URL `/goals?q=vay&status=ON_TRACK` | Chỉ `Trả hết vay tiêu dùng`, `1 bản ghi khớp`. |
| G10 | PASS | URL `status=AT_RISK`, `status=BEHIND`, `/goals` | `Có rủi ro` → `Mua căn hộ Thủ Đức`; `Chậm kế hoạch` → `Học phí đại học cho Minh`; `Tất cả` → đủ 5 goal. |
| G11 | PASS | `G11-1440.png`, `G11-360.png`; URL `/goals?q=khong%20ton%20tai&type=EDUCATION&status=AT_RISK` | Tiêu đề `Không tìm thấy mục tiêu`; mô tả `Không có mục tiêu nào khớp với “khong ton tai”, loại mục tiêu đã chọn và trạng thái Có rủi ro…`; nút `Xóa từ khóa và bộ lọc`. |
| G12 | PASS | URL trước `…&sort=name&status=AT_RISK` → sau `/goals?sort=name` | Ô tìm rỗng, chip mất, segment `Tất cả` (aria-checked=true), sort vẫn `Tên A–Z`. |
| G13 | PASS | URL `/goals?q=du&type=EMERGENCY_FUND,DEBT_REDUCTION&sort=-name&status=ON_TRACK`, reload | Trước và sau reload giống nhau: ô tìm `du`, chip `Loại: Quỹ dự phòng`, `Loại: Giảm nợ`, `Tên Z–A`, segment `Đúng kế hoạch`, danh sách `Trả hết vay tiêu dùng`, `Quỹ dự phòng 6 tháng`. |
| G14 | PASS | URL `/goals?type=FOO,EDUCATION&sort=price&status=DONE`; request `GET /api/v1/goals?type=EDUCATION` → 200 | Chỉ chip `Loại: Giáo dục`, sort `Ngày đích gần nhất`, segment `Tất cả`. Toàn bộ phiên không có request nào trả 400. Thanh địa chỉ vẫn giữ nguyên giá trị lạ (không chuẩn hóa) — chấp nhận được. |
| G15 | PASS | Chi tiết `/goals/c79019a2-…` → `Danh sách mục tiêu` → `/goals?q=du&type=EMERGENCY_FUND%2CDEBT_REDUCTION&sort=-name&status=ON_TRACK`; `Sửa mục tiêu` → `Lưu thay đổi` (PUT 200) → chi tiết → `Danh sách mục tiêu` → cùng URL | Bộ lọc, sort, segment giữ nguyên cả hai đường. |
| G16 | PASS | `G16-360.png` (sheet, đã chọn 2 loại nhưng tiêu đề vẫn `5 mục tiêu đang theo dõi`) | Sheet `Bộ lọc và sắp xếp` chứa loại + sắp xếp; chọn trong sheet không đổi URL/danh sách; `Áp dụng` → `type=HOME_PURCHASE%2CEDUCATION`, nút `Bộ lọc (2)`; mở lại, bỏ `Mua nhà`, bấm `Đóng` → vẫn 2 loại; mở lại thấy `Đã chọn 2 loại` (draft được reset). Segment và ô tìm nằm ngoài sheet. |
| G17 | PASS | `G01-1440.png`, `G04-1440.png` | Loại và sắp xếp hiển thị inline, áp dụng ngay (URL đổi ngay khi bấm); không có nút `Bộ lọc và sắp xếp`. |
| G18 | PASS (ghi chú) | `G18-1440-reload-api-down.png`, `G18-1440-goal-list-error.png` | Làm đúng bước guide (có `du phong`, dừng API, reload) thì app dừng ở cổng phiên: `Không thể tải dữ liệu — Chưa kiểm tra được phiên đăng nhập…`, không tới màn Mục tiêu; bật API, `Thử lại` → về `/goals?q=du%20phong`, ô tìm `du phong`, 1 kết quả. Để đạt error state của danh sách: tải `/` khi API chạy, dừng API, bấm tab `Mục tiêu`, gõ `du phong` → `Không thể tải danh sách mục tiêu` + `Kiểm tra kết nối và thử lại. Chưa có mục tiêu nào bị thay đổi. Từ khóa và bộ lọc hiện tại được giữ nguyên.`, ô tìm vẫn `du phong`; bật API, `Thử lại` → có lại `Quỹ dự phòng 6 tháng`. |
| G19 | FAIL | `G19-1440-fail-no-stale-banner.png`; URL `/goals?q=vay`; request `GET /api/v1/goals?q=vay` → `ERR_CONNECTION_REFUSED` (2 lần) | Danh sách `du phong` đang hiện, dừng API, đổi từ khóa thành `vay`. Mong đợi: banner `Không thể cập nhật danh sách mục tiêu`, dữ liệu cũ vẫn bên dưới. Thực tế: danh sách cũ biến mất, hiện error state toàn màn `Không thể tải danh sách mục tiêu` (từ khóa `vay` vẫn giữ). Kiểm tra bổ sung: đổi lại về từ khóa đã cache (`du phong`) khi API tắt → hiện dữ liệu cache, không refetch, cũng không có banner. Không cách nào trong phiên làm banner xuất hiện. |
| G20 | PASS | `G20-1440-status-error.png`; URL `/goals?status=ON_TRACK`; `GET /api/v1/goals` 200, `GET /api/v1/goal-projections` 503 (4 lần) | Phương pháp: dừng API 8112, chạy cùng jar trên 18112, đặt proxy Python trên 8112 chuyển tiếp mọi request trừ `/api/v1/goal-projections` (trả 503). Sau ~8 s retry: `Không thể tải trạng thái mục tiêu — Máy chủ đang tạm thời không phục vụ. Thử lại sau ít phút. Chưa lọc được theo trạng thái…`, nút `Thử lại` và `Xem tất cả trạng thái`; không hiện no-results giả. Proxy và API 18112 đã dừng, API 8112 chạy lại. |
| G21 | PASS | `G21-1440-empty-catalog.png`; profile `chi.le@example.com`, `GET /goals` = [] | `Chưa có mục tiêu nào` + `Chọn mẫu mục tiêu`. Bộ lọc/segment vẫn hiện phía trên empty state (giữ như trước). |
| G22 | FAIL | `G22-1440-focus-checkbox.png`, `G22-1440-focus-sort.png`; URL `/goals?type=EDUCATION` | Focus thấy được trên mọi điều khiển (viền vàng `outline auto rgb(229,151,0)`; ô tìm đổi viền đậm). Chip bỏ lọc có nhãn `Bỏ bộ lọc Loại: Giáo dục`. Lỗi: 7 ô loại có `role=checkbox` nhưng **không có `aria-checked`** trong DOM (kể cả `Giáo dục` đang chọn) → trình đọc màn hình không biết trạng thái chọn. Thêm: nút biểu tượng kính lúp trong ô tìm nhận focus nhưng không có tên truy cập; các mục trong menu `Sắp xếp` hiện là `button` không tên trong cây accessibility. |

Tổng lần chạy đầu: 20 PASS, 2 FAIL (G19, G22), 0 BLOCKED.

## Lần chạy lại (commit 44b2260)

Cùng stack (Postgres 5412, API 8112, Expo 8182 đã khởi động lại với `--clear`). Viewport 1440×900 và 360×800,
trả về `desktop` khi xong.

**Xác nhận bundle mới:** trên `/goals?type=EDUCATION`, ô loại là checkbox tự dựng (khung vuông, dấu ✓),
không còn Paper Chip; DOM có `aria-checked="true"` trên `goal-list-inline-type-EDUCATION` và
`aria-checked="false"` trên sáu ô còn lại.

| Mã | Kết quả | Bằng chứng | Ghi chú |
|---|---|---|---|
| G04 | PASS | `G04-1440.png`, `G04-360.png`; URL `/goals?type=HOME_PURCHASE%2CEDUCATION`; request `GET /api/v1/goals?type=HOME_PURCHASE&type=EDUCATION` → 200 | Còn `Học phí…`, `Mua căn hộ…`; chip `Loại: Mua nhà`, `Loại: Giáo dục`; `aria-checked=true` trên `Mua nhà`, `Giáo dục`. Ở 360 px ô loại nằm trong sheet (xem `G16-360.png`), ảnh `G04-360.png` cho thấy chip và `Bộ lọc (2)`. |
| G05 | PASS | URL `/goals?type=EDUCATION` | Bỏ chip `Loại: Mua nhà` → chỉ `Học phí đại học cho Minh`; `aria-checked=true` chỉ còn `Giáo dục`. |
| G08 | PASS | URL `/goals?status=ON_TRACK` | Chỉ `Quỹ dự phòng 6 tháng`, `Trả hết vay tiêu dùng`; không có request `/goals` mới khi đổi segment. |
| G11 | PASS | URL `/goals?sort=name&q=khong%20ton%20tai&type=EDUCATION&status=AT_RISK` | `Không tìm thấy mục tiêu`, mô tả nêu `“khong ton tai”`, loại và trạng thái `Có rủi ro`, nút `Xóa từ khóa và bộ lọc`. No-results vẫn hiện đúng (bản sửa G19 không giữ danh sách cũ khi request thành công nhưng rỗng). |
| G12 | PASS | URL sau khi bấm: `/goals?sort=name` | Ô tìm rỗng, không ô loại nào `aria-checked=true`, segment `Tất cả`, sort `Tên A–Z`. |
| G16 | PASS | `G16-360.png` | Trong sheet chọn `Giáo dục`, `Mua nhà`: URL vẫn `/goals`, tiêu đề vẫn `5 mục tiêu đang theo dõi`. `Áp dụng` → `type=HOME_PURCHASE%2CEDUCATION`, nút `Bộ lọc (2)`. Mở lại, bỏ `Mua nhà`, `Đóng` → vẫn 2 loại. |
| G17 | PASS | 1440 px, `/goals?sort=name` | Không có nút `Bộ lọc và sắp xếp`; loại và sắp xếp inline, áp dụng ngay. |
| G18 | PASS | `G18-1440-goal-list-error.png` | Theo bước mới: tải `/` khi API chạy, dừng API, bấm tab `Mục tiêu`, gõ `du phong` → `Không thể tải danh sách mục tiêu` + `…Từ khóa và bộ lọc hiện tại được giữ nguyên.`, ô tìm `du phong`, URL `/goals?q=du%20phong`. Bật API, `Thử lại` → `Quỹ dự phòng 6 tháng`, `1 bản ghi khớp`. |
| G19 | PASS | `G19-1440.png`; URL `/goals?q=vay` | Danh sách `du phong` đang hiện, dừng API, đổi từ khóa thành `vay` → banner `Không thể cập nhật danh sách mục tiêu` / `Kiểm tra kết nối và thử lại. Danh sách bên dưới là dữ liệu đã tải trước đó và có thể chưa phải mới nhất.` + `Thử lại`; bên dưới vẫn là `Quỹ dự phòng 6 tháng`; ô tìm giữ `vay`. |
| G22 | PASS | `G22-1440-focus-checkbox.png`, `G22-1440-focus-sort.png` | Thứ tự Tab: `Tạo mục tiêu` → 4 radio segment → ô tìm → nút kính lúp → `Bỏ bộ lọc Loại: Giáo dục` → `Xoá tất cả bộ lọc` → 7 checkbox loại → `Sắp xếp`. Mọi điều khiển có viền focus thấy được. Checkbox báo `aria-checked` đúng (`Giáo dục` = true, còn lại false). |

Tổng lần chạy lại: 10/10 PASS. Gộp với các case không đổi của lần chạy đầu: **22/22 PASS**.

Quan sát mới (không tính là FAIL):
- Khi focus vào ô loại, phím `Enter` bật/tắt được, phím `Space` thì không (URL và `aria-checked` không đổi).
  Mẫu checkbox của WAI-ARIA dùng `Space`; guide G22 không yêu cầu, nên ghi lại để cân nhắc.
- Ở G19, phụ đề `1 mục tiêu khớp tìm kiếm hoặc bộ lọc` và dòng `1 bản ghi khớp` vẫn đếm dữ liệu cũ của
  `du phong` trong khi ô tìm là `vay`; banner đã nói rõ là dữ liệu cũ.
- Nút `Xoá tất cả bộ lọc` cạnh chip chỉ xóa loại, giữ `status` (từ `?type=EDUCATION&status=ON_TRACK` về
  `?status=ON_TRACK`), khác nút `Xóa từ khóa và bộ lọc` của no-results (xóa cả từ khóa, loại, trạng thái).
  Chưa rõ đây có phải chủ ý không.

## Lỗi phát hiện

Đã sửa ở `44b2260`:

1. **G19 — mất dữ liệu cũ khi cập nhật lỗi** (đã sửa, xác nhận ở lần chạy lại). `useGoalListQuery` (`apps/mobile/src/features/goals/goal-queries.ts`) dùng `placeholderData: keepPreviousData`, nhưng khi query của key mới lỗi thì `list.data` là `undefined`, nên `goal-list-screen.tsx` đi vào nhánh error toàn màn (`list.isError && list.data === undefined`) thay vì `RefreshFailure` (`goal-list-refresh-error`). Banner `Không thể cập nhật danh sách mục tiêu` chỉ có thể xuất hiện khi refetch cùng key lỗi, điều không xảy ra trong luồng đổi từ khóa.
2. **G22 — ô loại không báo trạng thái chọn** (đã sửa: `goal-type-filter.tsx` bỏ Paper `Chip`, dùng checkbox tự dựng; DOM có `aria-checked` ở lần chạy lại). Ở `3ba0340`, `Chip` của Paper bỏ qua `aria-checked`/`accessibilityState`, DOM chỉ có `role=checkbox` và `aria-label`.

Còn mở, nằm trong primitive dùng chung `components/**` mà phase này không được sửa:

3. **Nút kính lúp trong ô tìm không có tên truy cập.** `apps/mobile/src/components/form/fields/search-field.tsx` render icon `magnify` thành `button` nhận focus bằng Tab (`tabindex=0`) nhưng không có `aria-label`; trình đọc màn hình chỉ đọc "button". Nút `close` cùng file thì có nhãn (`Xoá từ khoá tìm kiếm`). Hướng sửa: gán nhãn, hoặc đưa icon ra khỏi thứ tự Tab nếu chỉ để trang trí.
4. **Các mục trong menu `Sắp xếp` không có tên truy cập.** `apps/mobile/src/components/form/fields/select-field.tsx` render mỗi option bằng `TouchableRipple accessibilityRole="button"`, không có `accessibilityLabel`; cây accessibility của trình duyệt hiện 4 `button` không tên (`Ngày đích gần nhất`, `Ngày đích xa nhất`, `Tên A–Z`, `Tên Z–A` chỉ là chữ con). Ảnh hưởng mọi màn dùng `SelectField`.

Quan sát nhỏ, không tính là FAIL:
- Khi no-results/error, phụ đề dưới `Mục tiêu` đổi thành `Mỗi mục tiêu dùng cùng một bộ trường, dù tạo từ mẫu nào.` — lạc ngữ cảnh.
- Chính tả không thống nhất: `Xoá tất cả bộ lọc` / `Xoá từ khoá tìm kiếm` (oá) và `Xóa từ khóa và bộ lọc` (óa).
- Mỗi lần đổi bộ lọc có 2–4 request `GET /goal-projections` trùng lặp.
- Ở 360 px, segment bị xuống dòng (`Chậm / kế / hoạch` ba dòng).
- Sheet 360 px có cả `Hủy` và `Đóng` cùng chức năng.

## Câu hỏi mở

Hai câu hỏi của lần chạy đầu đã được trả lời trong `44b2260`:

1. G18 — **Đã trả lời:** guide đổi bước thành "Tải app khi API còn chạy. Dừng API, bấm tab `Mục tiêu` rồi gõ `du phong`", có ghi chú rằng reload khi API tắt sẽ dừng ở màn kiểm tra phiên. Lần chạy lại theo bước mới: PASS.
2. G06 — **Đã trả lời:** guide ghi thứ tự theo collation DB (`Hưu trí…`, `Học phí…`, `Mua căn hộ…`, `Quỹ dự phòng…`, `Trả hết…`), khớp kết quả thực tế của lần chạy đầu.

Còn lại: nút `Xoá tất cả bộ lọc` cạnh chip có nên xóa cả trạng thái không (hiện chỉ xóa loại)?

## Ghi chú môi trường

- Lần đầu dựng proxy G20 tôi chọn upstream 8113 mà không biết cổng đó là API của một session khác (`/private/tmp/claude-501/s/220546256425/…/api-branch.jar`). Proxy chạy chưa tới một phút và đã dừng; trong lúc đó chỉ có 2 lệnh curl không token của tôi đi qua (một trả 401). Không có request nào của trình duyệt đi qua (danh sách request trong browser xác nhận). Không dừng hay sửa process đó. Sau đó dùng cổng trống 18112.

Verification gap: không thêm unit test mới, theo chỉ đạo của Product Owner; hướng dẫn kiểm thử thủ công này là lớp bắt regression.
