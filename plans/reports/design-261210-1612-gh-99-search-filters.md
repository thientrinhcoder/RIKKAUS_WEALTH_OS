# Design #99 — Tìm kiếm & bộ lọc cơ bản trên bốn danh mục

Ngày 10/12/2026 · Feature #29 · Phase 1 của `plans/261210-1612-GH-29-cross-domain-search-filter/`

## Kết quả

- Thêm mục **8.2 Search and basic filters across catalogs** vào
  `docs/design-guidelines/08-forms-data-entry.md`. Mục này gồm ma trận bốn danh mục, thứ tự kết quả,
  quy tắc giữ và xóa trạng thái, bảng copy cho từng state, hành vi theo breakpoint, a11y và phạm vi
  loại trừ.
- Tạo `docs/search-basic-filters-review.html`, một clickable mockup tự chứa theo contract part 16.
  Trang có đủ sáu lớp: cấu trúc UX, design system, component, màn hình, luồng và tương tác mô phỏng,
  kèm bảng để PO ghi kết luận theo từng màn và từng luồng.
- Thêm nhóm "Nhóm 5 · Tìm kiếm & bộ lọc" vào `docs/review-index.html` (giờ có 20 bản review).
- Không sửa code trong `apps/` hay `services/`.

## Quyết định thiết kế mới (ngoài các quyết định PO đã chốt ngày 10/12/2026)

1. **Hai nút xóa có phạm vi khác nhau.** `Xóa tất cả bộ lọc` ở hàng chip (đã có trong primitive
   `FilterBar`) chỉ bỏ chip, còn giữ từ khóa, segment và sắp xếp. `Xóa từ khóa và bộ lọc` ở trạng
   thái không có kết quả xóa từ khóa, mọi bộ lọc và segment, chỉ giữ sắp xếp và tháng của Dòng tiền.
2. **Segment không thành chip.** `Thu nhập / Chi phí` và trạng thái mục tiêu luôn hiện trên màn, nằm
   trên thanh tìm (đúng thứ tự trong `cash-flow-list-screen.tsx`) và không nằm trong sheet.
3. **Thứ tự kết quả chỉ theo sắp xếp, không xếp hạng theo độ khớp.** Tài sản giữ nhóm, ẩn nhóm rỗng
   và áp sắp xếp trong từng nhóm. Đây cũng là hành vi hiện tại của code và API.
4. **Nhãn sắp xếp của Mục tiêu:** `Ngày đích gần nhất` (mặc định), `Ngày đích xa nhất`, `Tên A–Z`,
   `Tên Z–A`.
5. **Copy thống nhất.** No-results của Dòng tiền đổi thành `Không tìm thấy bản ghi dòng tiền` và thêm
   câu `Ô tìm chỉ đọc ghi chú; để lọc theo danh mục, dùng Bộ lọc.` Tiêu đề sheet trùng chữ trên nút mở
   nó, nên sheet Dòng tiền là `Bộ lọc` thay cho `Bộ lọc cơ bản`. Câu đếm theo mẫu của Tài sản:
   `{n} {danh từ} khớp tìm kiếm | khớp bộ lọc | khớp tìm kiếm và bộ lọc`.
6. **Focus sau khi xóa:** bỏ chip thì focus sang chip kế tiếp, hết chip thì về nút bộ lọc (inline:
   select đầu tiên). Cả hai nút xóa đưa focus về ô tìm. Đóng sheet trả focus về nút mở.

Các điểm trên đã được ghi vào note chung cho hai session frontend
(`side-session-notes/.../design-gh-99-copy-contract.md`) để phase 2 và 3 dùng cùng copy.

## Lệch giữa spec và code hiện tại (để phase 2/3 xử lý)

| Chỗ | Code hiện tại | Spec |
|---|---|---|
| Nhãn ô tìm Tài sản | `Tìm theo tên, tổ chức hoặc ghi chú` | `Tìm theo tên, mã, tổ chức hoặc ghi chú` (phase 3) |
| Tiêu đề no-results Dòng tiền | `Không có kết quả phù hợp` | `Không tìm thấy bản ghi dòng tiền` |
| Tiêu đề sheet Dòng tiền | `Bộ lọc cơ bản` | `Bộ lọc` |
| Câu đếm Công nợ, Dòng tiền | `… khớp tìm kiếm hoặc bộ lọc`, `… bản ghi khớp` | mẫu ba nhánh như Tài sản |
| Mục tiêu | Chưa có tìm/lọc | Toàn bộ hàng Mục tiêu trong ma trận (phase 2) |
| Primitive #117 | `Xoá tất cả bộ lọc`, `Xoá từ khoá tìm kiếm` | `Xóa …` (xem câu hỏi 1) |

## Kiểm tra

Theo `AGENTS.md`, đây là artifact design-only nên bỏ qua lint, test và code review.

- Mở HTML qua server tĩnh port 8191 trong built-in browser; không có lỗi console. Ở 360px trang
  review không cuộn ngang (`scrollWidth` = 360).
- Chạy tay sáu luồng A–F trong browser:
  - Gõ `fpt` ra `Cổ phiếu FPT`, mở chi tiết rồi quay lại vẫn giữ `q=fpt`.
  - Trong sheet, `Hủy` không đổi gì; `Áp dụng` tạo chip, nút thành `Bộ lọc (1)` và focus về nút.
    Bỏ chip cuối thì focus về nút bộ lọc.
  - `Xóa từ khóa và bộ lọc` để lại `/assets?sort=name` và focus vào ô tìm.
  - Mục tiêu: `quy` ra 2 kết quả, thêm `Có rủi ro` còn `Quỹ hưu trí 55 tuổi`.
  - Dòng tiền: `Chi phí` cộng `hoc phi` ra 1 bản ghi và URL giữ `month=2026-12`.
  - Lỗi tải giữ từ khóa `thao dien`.
- Review index mở được bản mới ở mục 20.
- Chụp screenshot bằng Chromium headless (`chrome-headless-shell`, đúng kích thước cửa sổ) qua chế
  độ `capture=1` của trang. Ma trận đủ 4 danh mục × 8 trạng thái × 360/768/1440px, thêm sheet bộ
  lọc ở 360px: 100 ảnh trong [`assets-gh-29-design/`](assets-gh-29-design/), đặt tên theo
  `{chiều rộng}-{danh mục}-{trạng thái}.png`.
- Lỗi tìm thấy khi soát ảnh và đã sửa trước lượt chụp cuối:
  - Ở 360px ô tìm bị bóp hẹp. Nút bộ lọc đã chuyển xuống hàng riêng, giống thứ tự trong code.
  - Segment trạng thái Mục tiêu bị cuộn ngang ở 360px. Giờ nó xếp 2×2, và quy tắc này đã ghi vào spec.
  - Ký hiệu `₫` rơi xuống dòng riêng.
  - Select sắp xếp bị cắt chữ ở 1440px.
  - Tiêu đề lỗi Mục tiêu lặp chữ thành "danh mục mục tiêu". Giờ dùng `danh sách mục tiêu` như code, và spec đã ghi rõ.
- Server tĩnh port 8191 đã tắt sau khi chụp.
- CodeQL trên PR báo 18 alert trong JS của mockup: `js/remote-property-injection` và
  `js/prototype-polluting-assignment`. Nguyên nhân là state được ghi bằng key lấy từ `data-*` và
  hash URL. Bản sửa giữ state theo danh mục và bộ lọc trong `Map`, và kiểm tra key danh mục, trạng
  thái và bộ lọc bằng allowlist. Chạy lại luồng A–F cho kết quả giống hệt trước. Deep link
  `cat=__proto__&state=constructor` rơi về mặc định và không có lỗi console. UI không đổi nên không
  chụp lại.

Cổng hoàn thành là PO duyệt bằng mắt trên trang review.

## Câu hỏi chờ PO

1. Primitive #117 viết `Xoá tất cả bộ lọc` và `Xoá từ khoá tìm kiếm` (bỏ dấu kiểu cũ), còn các màn
   viết `Xóa từ khóa và bộ lọc`. Spec chọn kiểu `Xóa`. Có mở ticket nhỏ cho #117 để đổi chữ trong
   primitive không? Phase 2/3 không được sửa `components/**`.
2. Duyệt nhãn sắp xếp Mục tiêu `Ngày đích gần nhất / Ngày đích xa nhất / Tên A–Z / Tên Z–A`.
3. Duyệt việc đổi tiêu đề sheet Dòng tiền từ `Bộ lọc cơ bản` thành `Bộ lọc`.
