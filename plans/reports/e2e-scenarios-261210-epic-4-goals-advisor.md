# Kịch bản nghiệm thu E2E — Epic #4 Mục tiêu & Cố vấn cơ bản (Dev/Beta)

Áp dụng cho `main` từ `5c8a7fd` (gồm PR #241, #242, #243, #244), chạy trên `https://beta.rikkaus.capital`
bằng **một** tài khoản Google quản trị (gọi là `ADMIN`): vừa là thành viên có dữ liệu thật trong app,
vừa là quản trị viên ở `/admin`. Bản này chuyển từ kịch bản local cùng tên (worktree
`gracious-gould-5353c6`) sang Beta: không có đăng nhập phát triển, không có script fixture, không tắt
được API.

Mỗi bước ghi **Đạt/Không đạt**, chụp màn hình ở 360px và 1440px, và đối chiếu số trên màn hình với phản
hồi API tương ứng (DevTools → Network). Lỗi tìm thấy thì post bug vào ticket ghi ở cột "Ticket".

Thứ tự chạy khuyến nghị: Epic 2 → Epic 3 → Epic 4, vì dữ liệu của file này dựa trên hai bộ dữ liệu chuẩn
của hai file trước.

## Tổng quan Epic #4 — MVP 1C Goals & Basic Advisor

**Mục tiêu:** người dùng nối tình hình tài chính hiện tại với mục tiêu tương lai, và nhận gợi ý bước tiếp
theo dựa trên luật có thể giải thích.

**Trong phạm vi:**
- Một mô hình mục tiêu chung với 7 mẫu.
- Dự phóng minh bạch theo công thức giá trị tương lai, có trạng thái tiến độ.
- Báo cáo Cố vấn dựa trên luật, gom các phát hiện của Epic 2, Epic 3 và mục tiêu thành gợi ý có giải
  thích.

**Ngoài phạm vi:** chat AI hoặc gợi ý bằng LLM, planner chuyên biệt cho từng loại mục tiêu, khuyến nghị
mua bán sản phẩm đầu tư, upload tài liệu/OCR, Household/Family Office.

**Tiêu chí nghiệm thu cấp Epic:**
- Phép tính tiến độ và phần còn thiếu của mục tiêu tái lập được.
- Đổi ngày đích hoặc mức đóng góp thì dự phóng đổi theo.
- Mọi gợi ý liên kết với một chỉ số và một luật nhìn thấy được.
- Không gợi ý nào hứa hẹn kết quả chắc chắn.

| Feature | Làm gì (tóm tắt) | Mục kịch bản |
|---|---|---|
| #24 Mục tiêu & mẫu | Tạo/xem/sửa/xoá mục tiêu qua 7 mẫu | 1 |
| #25 Dự phóng & trạng thái | Tiến độ, còn thiếu, mức cần mỗi tháng, trạng thái | 2 |
| #26 Báo cáo Cố vấn | Báo cáo theo tháng: tình trạng tốt, cần chú ý, hành động gợi ý | 3 |

Mục 4 kiểm tra quyền sở hữu xuyên suốt các feature bằng chức năng quản trị (#200, thuộc MVP 1D), không
phải feature của Epic này.

## 0. Chuẩn bị

| # | Bước | Kỳ vọng |
|---|---|---|
| 0.1 | Mở `https://beta.rikkaus.capital`, đăng nhập Google bằng `ADMIN`. | Vào Tổng quan, không lỗi. |
| 0.2 | Kiểm tra đã nhập **"1. Bộ dữ liệu chuẩn A — tỷ giá, tài sản, nợ"** (file `e2e-scenarios-261210-epic-2-wealth-snapshot.md`) và **"1. Bộ dữ liệu chuẩn B — dòng tiền"** (file `e2e-scenarios-261210-epic-3-cash-flow-health.md`). | Tổng quan: tổng tài sản `12.002.000.000 ₫`, nợ `1.532.000.000 ₫`; báo cáo tháng `12/2026`: thu `180.000.000 ₫`, chi `92.000.000 ₫`. |
| 0.3 | Mở **Mục tiêu**. Nếu `ADMIN` còn mục tiêu từ lần chạy trước, xoá hết qua UI. | Danh sách trống trước khi bắt đầu mục 1. |
| 0.4 | Ở `/admin/members`, tìm một thành viên có đồng ý hỗ trợ truy cập `Đã đồng ý` (ưu tiên người có ít hoặc không có dữ liệu). Ghi lại tên. | Dùng cho mục 4. Nếu không có ai, mục 4 ghi "Không kiểm được". |
| 0.5 | Cách giả lập API lỗi trên Beta: DevTools → Network → chuột phải một request → **Block request URL**, sửa mẫu thành `*/api/v1/goals*`, `*/api/v1/goal-projections*` hoặc `*/api/v1/advisor-report*`. Không dùng **Offline**: tải lại khi offline thì chính trang web cũng không tải được. Xong thì bỏ chặn. | Dùng ở 1.12, 2.13, 3.10. |

## 1. Mục tiêu & mẫu (#24 / #85)

> **Feature này làm gì:** người dùng tạo và quản lý mục tiêu tài chính bằng một mô hình chung, không cần
> planner riêng cho từng loại.
>
> **Phạm vi:**
> - 7 mẫu: Quỹ dự phòng, Mua nhà, Giáo dục, Hưu trí, Tăng trưởng tài sản ròng, Giảm nợ, Mục tiêu khác.
>   Mẫu chỉ điền sẵn giá trị gợi ý; ví dụ Quỹ dự phòng gợi ý 6 tháng chi phí.
> - Trường: tên, loại, số tiền mục tiêu, số đã phân bổ, ngày đích, đóng góp hằng tháng, lợi suất kỳ vọng
>   do người dùng nhập, kèm lưu ý đó không phải cam kết.
> - Màn hình: `/goals`, `/goals/new`, `/goals/<id>`, `/goals/<id>/edit`.
>
> **Ngoài phạm vi:** planner chuyên sâu cho mua nhà hay hưu trí, kế hoạch thừa kế.

| # | Bước | Kỳ vọng | Ticket |
|---|---|---|---|
| 1.1 | Với danh sách đang trống (sau 0.3), mở **Mục tiêu**. | Trạng thái trống có lời mời tạo mục tiêu; không lỗi. | #85 |
| 1.2 | **Mục tiêu** → **Thêm mục tiêu**. | Bộ chọn mẫu có đủ 7 mẫu: Quỹ dự phòng, Mua nhà, Giáo dục, Hưu trí, Tăng trưởng tài sản ròng, Giảm nợ, Mục tiêu khác — khớp `GET /api/v1/goal-templates`. | #85 |
| 1.3 | Chọn **Quỹ dự phòng**. | Số tiền mục tiêu điền sẵn bằng 6 tháng chi phí tháng này: `552.000.000 ₫` (6 × `92.000.000 ₫`); có câu giải thích nguồn gợi ý. | #85 |
| 1.4 | Lần lượt mở form của 7 mẫu. | Cùng một form với cùng các trường (tên, số tiền mục tiêu, ngày đích, đã phân bổ, đóng góp hằng tháng, lợi suất kỳ vọng); mẫu chỉ điền sẵn giá trị. | #85 |
| 1.5 | Ở trường lợi suất kỳ vọng. | Có dòng "Lưu ý thông tin: lợi suất kỳ vọng là giả định do bạn nhập, không phải cam kết…". | #85 |
| 1.6 | Tạo **Mua nhà**: tên `Mua căn hộ Thủ Đức`, mục tiêu `3.500.000.000 ₫`, ngày đích `31/12/2031`, đã phân bổ `800.000.000 ₫`, đóng góp `25.000.000 ₫`/tháng, lợi suất `7%`. | Lưu thành công, về danh sách, mục tiêu mới xuất hiện ngay (không cần tải lại). | #85 |
| 1.7 | Gửi form trống, rồi nhập ngày đích trong quá khứ (`30/11/2026`). | Báo lỗi tiếng Việt tại trường; không tạo bản ghi. | #85 |
| 1.8 | Bấm lưu hai lần liên tiếp khi tạo `Quỹ hưu trí an nhàn` (mẫu Hưu trí, mục tiêu `6.000.000.000 ₫`, ngày đích `31/12/2045`, đã phân bổ `300.000.000 ₫`, đóng góp `15.000.000 ₫`, lợi suất `6%`). | Chỉ một mục tiêu được tạo. | #85 |
| 1.9 | Mở chi tiết `Quỹ hưu trí an nhàn` → **Sửa**, đổi loại sang **Mục tiêu khác**, lưu. | Danh sách và chi tiết cập nhật ngay. | #85 |
| 1.10 | Tạo thêm `Quỹ dự phòng 6 tháng` (mặc định gợi ý, đã phân bổ `150.000.000 ₫`, đóng góp `10.000.000 ₫`, lợi suất `0%`). Xoá nó. | Hộp xác nhận nói không thể hoàn tác và không ảnh hưởng tài sản, nợ, dòng tiền; xoá xong biến mất khỏi danh sách. | #85 |
| 1.11 | Mở `/goals/00000000-0000-4000-8000-000000000000`. | Màn `Không thể mở mục này`, không lộ dữ liệu; `GET /api/v1/goals/<id>` trả 404. (Kiểm quyền sở hữu thật ở mục 4.) | #85 |
| 1.12 | Chặn `*/api/v1/goals*` (0.5) rồi tải lại **Mục tiêu**. | Trạng thái lỗi có nút **Thử lại**; bỏ chặn, bấm **Thử lại** thì hiện danh sách. | #85 |
| 1.13 | Dán trực tiếp `https://beta.rikkaus.capital/goals/<id>` và `/goals/<id>/edit` của `Mua căn hộ Thủ Đức` vào tab mới. | Cả hai deep link mở đúng màn (Caddy rewrite), không ra trang 404. | #85 |

## 2. Dự phóng & trạng thái (#25 / #88, #244)

> **Feature này làm gì:** người dùng thấy mục tiêu đang tiến triển ra sao, theo cách tính tái lập được.
>
> **Phạm vi:**
> - Các số: % hoàn thành, số còn thiếu, thời gian còn lại, mức cần đóng góp mỗi tháng (làm tròn lên
>   1.000 ₫).
> - Trạng thái: Đúng kế hoạch, Có rủi ro, Chậm kế hoạch, cùng các trường hợp Đã đạt, Quá hạn và đến hạn
>   tháng này.
> - Phần **Cách tính** trình bày công thức giá trị tương lai, với các phần tính bằng đồng chẵn (#244).
> - Dự phóng tính lại sau khi lưu thay đổi. Thiếu đầu vào thì không dự phóng và nêu lý do.
>
> **Ngoài phạm vi:** mô phỏng ngẫu nhiên (Monte Carlo), tính lại khi đang gõ, hứa hẹn lợi suất.

| # | Bước | Kỳ vọng | Ticket |
|---|---|---|---|
| 2.1 | Ở danh sách, xem dòng `Mua căn hộ Thủ Đức`. | Có chip trạng thái (Đúng kế hoạch / Có rủi ro / Chậm kế hoạch), thanh tiến độ, % hoàn thành — khớp `GET /api/v1/goal-projections`. | #88 |
| 2.2 | Mở chi tiết. | Có trạng thái, ngày tham chiếu, phần đã phân bổ + phần đóng góp so với mục tiêu, số còn thiếu, thời gian còn lại, mức cần thiết mỗi tháng, dòng "Đây là dự phóng theo giả định, không phải cam kết". | #88 |
| 2.3 | Mở **Cách tính**. | Các bước đánh số dùng đúng số của mục tiêu này; không có câu hứa hẹn lợi suất. | #88 |
| 2.4 | So số ở bước "Dự phóng tại ngày đích" với `GET /api/v1/goal-projections/<id>` → `projectedAtTargetDate`. | `fromAllocated`, `fromContributions`, `total` đều là đồng chẵn (`.00`), và hai phần cộng lại **đúng bằng** tổng; tổng − mục tiêu = `gapToTarget`. | #244 |
| 2.5 | Xem bước "Mức cần thiết mỗi tháng". | Giá trị là bội số của 1.000 ₫, làm tròn lên. | #88 |
| 2.6 | Tải lại chi tiết hai lần, không đổi gì; so hai phản hồi `goal-projections/<id>` trong Network. | Hai phản hồi giống hệt nhau (tái lập được). | #25 |
| 2.7 | Sửa đóng góp từ `25.000.000 ₫` thành `40.000.000 ₫`, lưu. | Có thông báo đang tính lại, rồi thẻ "Điều gì đã thay đổi" trước/sau; trạng thái và mức đủ đổi theo. Khi đang gõ, số **không** đổi (quyết định PO). | #88 |
| 2.8 | Sửa ngày đích sang `31/12/2033`, lưu; rồi sửa lợi suất sang `4%`, lưu. | Mỗi lần lưu, dự phóng và trạng thái cập nhật. | #88 |
| 2.9 | Tạo `Quỹ học thạc sĩ` (Giáo dục, `900.000.000 ₫`, `30/06/2029`, đã phân bổ `120.000.000 ₫`) để trống đóng góp; và `Quỹ mua ô tô` (Mục tiêu khác, `1.200.000.000 ₫`, `31/12/2028`, đóng góp `20.000.000 ₫`) để trống lợi suất. | Không có dự phóng; hiện lý do và link sang form sửa. | #88 |
| 2.10 | Tạo `Học phí học kỳ 2` (Giáo dục, `45.000.000 ₫`, ngày đích `31/12/2026`, đã phân bổ `30.000.000 ₫`, đóng góp `5.000.000 ₫`, lợi suất `0%`). | Trạng thái "đến hạn tháng này" với giải thích. | #88 |
| 2.11 | Tạo `Quỹ sửa nhà` (Mục tiêu khác, `200.000.000 ₫`, `31/12/2027`, đã phân bổ `250.000.000 ₫`, đóng góp `0 ₫`, lợi suất `0%`). | Hiện `Đã đạt mục tiêu`. | #88 |
| 2.12 | Mục tiêu quá hạn: không tạo được qua UI (API từ chối ngày đích quá khứ). Nếu `ADMIN` còn mục tiêu cũ đã qua ngày đích thì dùng. | Không bị đóng tự động; nhãn `Quá hạn`. Có thể chung hình dạng/màu với `Chậm kế hoạch`, chỉ khác chữ. Nếu không có dữ liệu, ghi "Không kiểm được". | #88 |
| 2.13 | Đang ở chi tiết, chặn `*/api/v1/goal-projections*` (0.5) rồi tải lại. | Phần dự phóng báo lỗi có **Thử lại**; bỏ chặn, thử lại thì hiện số. | #88 |

## 3. Báo cáo Cố vấn (#26 / #91)

> **Feature này làm gì:** người dùng nhận một báo cáo theo tháng về những gì đang ổn, những gì cần chú ý và
> các hành động có thể cân nhắc. Báo cáo tổng hợp từ nhận định tài sản (#18), sức khỏe tài chính (#23) và
> dự phóng mục tiêu (#25).
>
> **Phạm vi:**
> - Báo cáo dựa trên luật và cho kết quả xác định.
> - Mỗi gợi ý có quan sát, ngưỡng tham chiếu, bản ghi liên quan, hành động đề xuất và lưu ý thông tin.
> - Có liên kết tới bản ghi.
> - Màn hình: `/insights/advisor?month=YYYY-MM`.
>
> **Ngoài phạm vi:** AI/LLM, ô chat, cam kết kết quả.

| # | Bước | Kỳ vọng | Ticket |
|---|---|---|---|
| 3.1 | Mở **Nhận định** → thẻ **Báo cáo nhận định**. | Mở `/insights/advisor?month=2026-12`. | #91 |
| 3.2 | Xem các nhóm. | Thứ tự: Chưa đủ dữ liệu → Hành động có thể cân nhắc → Cần chú ý → Đang ổn (thu gọn `Mở rộng · N mục`); số mục mỗi nhóm khớp `GET /api/v1/advisor-report?month=2026-12`. Với bộ dữ liệu chuẩn, nên có phát hiện về định giá cũ (`Căn hộ Thảo Điền`) và tập trung bất động sản (62,5 % tài sản). | #91 |
| 3.3 | Mở một gợi ý bất kỳ. | Đủ 5 dòng: Quan sát, Ngưỡng tham chiếu, Dữ liệu liên quan, Hành động đề xuất, Lưu ý. | #91 |
| 3.4 | Bấm từng link bản ghi liên quan (tài sản, nợ, dòng tiền, tỷ giá, mục tiêu). | Mở đúng màn của bản ghi; link mục tiêu mở chi tiết có dự phóng. | #91 |
| 3.5 | Mở chi tiết một phát hiện (`?finding=<id>`), bấm quay lại. | Mở ở đầu trang; quay lại đúng tháng đang xem. | #91 |
| 3.6 | Đổi sang `2026-11`, rồi nhập tay `?month=2026-13` trên URL. | Tháng cũ có ghi chú tháng quá khứ; tháng sai không gửi lên API và có thông báo. | #91 |
| 3.7 | Tải báo cáo `2026-12` hai lần. | Nội dung giống hệt (xác định, không dùng AI). Không có ô chat. | #26 |
| 3.8 | Rà toàn bộ chữ trên báo cáo. | Không có câu hứa hẹn kết quả ("chắc chắn", "đảm bảo lợi nhuận"…); dòng lưu ý luôn hiển thị. | #91 |
| 3.9 | Mở `/insights/advisor?month=2026-12&finding=khong-ton-tai`. | Hiện "Không thể mở mục này" kèm nút quay lại; bấm quay lại thì về báo cáo tháng `2026-12`. | #91 |
| 3.10 | Chặn `*/api/v1/advisor-report*` (0.5) rồi tải lại báo cáo. | Trạng thái lỗi có **Thử lại**; bỏ chặn, thử lại thì hiện báo cáo. | #91 |

## 4. Kiểm tra bằng quyền quản trị (quyền sở hữu, chỉ xem, trạng thái trống)

Token quản trị và phiên "Xem với tư cách" chỉ nằm trong bộ nhớ: **không tải lại trang** trong suốt mục
này (gõ URL vào thanh địa chỉ cũng là tải lại). Trước khi bắt đầu, ghi lại id của `Mua căn hộ Thủ Đức` và id một phát hiện
`/insights/advisor?month=2026-12&finding=<id>` của `ADMIN`.

| # | Bước | Kỳ vọng | Ticket |
|---|---|---|---|
| 4.1 | Mở `/admin`, xác thực lại bằng Google ở cổng **Đăng nhập quản trị**. | Vào `/admin/members`; phiên thành viên của `ADMIN` không bị ảnh hưởng. | — |
| 4.2 | Mở thành viên ở 0.4 → **Xem với tư cách** → nhập lý do `Kiểm tra màn Mục tiêu` → **Bắt đầu xem**. (Thử trước với lý do `abc`.) | Lý do `abc` báo `Nhập lý do từ 5 đến 500 ký tự.`, không gửi yêu cầu. Lý do hợp lệ: banner `Bạn đang xem với tư cách <tên> · còn 30 phút · Thoát` trên mọi màn. | — |
| 4.3 | Mở **Mục tiêu** và **Nhận định → Báo cáo nhận định**. | Chỉ thấy dữ liệu của thành viên, không có `Mua căn hộ Thủ Đức`. Nếu thành viên không có mục tiêu/dữ liệu: trạng thái trống của Mục tiêu (như 1.1) và báo cáo cố vấn trống với các mục chưa đánh giá kèm lý do, không lỗi. | #85, #91 |
| 4.4 | Trong phiên xem, DevTools → Network → chuột phải một request `GET /api/v1/goals…` vừa chạy → **Copy as fetch**; dán vào Console, đổi URL thành `/api/v1/goals/<id của ADMIN>` rồi chạy; làm lại với `/api/v1/goal-projections/<id của ADMIN>`. | Cả hai trả 404, thân phản hồi không có số liệu của `ADMIN`. | #85, #25 |
| 4.5 | Mở **Báo cáo nhận định** của thành viên, so danh sách phát hiện với id phát hiện đã ghi của `ADMIN`. | Phát hiện của `ADMIN` không có trong `GET /api/v1/advisor-report` của thành viên; chỉ thấy dữ liệu của thành viên. | #91 |
| 4.6 | Nếu thành viên có mục tiêu: mở **Sửa**, đổi đóng góp, lưu. Nếu không: **Thêm mục tiêu** và lưu bất kỳ. | Toast `Phiên hỗ trợ chỉ cho phép xem. Thay đổi chưa được lưu.`; không có gì được lưu. | — |
| 4.7 | Bấm **Thoát** trên banner. | Về `/admin/members/<thành viên>`. Mở `/goals` thì lại thấy mục tiêu của `ADMIN`. | — |
| 4.8 | Mở `/admin/audit`, lọc theo thành viên đó. | Có các sự kiện `Bắt đầu xem với tư cách`, `Yêu cầu trong phiên xem` và `Kết thúc phiên xem` của phiên vừa rồi. | — |

## 5. Tiêu chí cấp Epic (#4)

| # | Kiểm tra | Kỳ vọng |
|---|---|---|
| 5.1 | Tổng hợp 2.4–2.6 | Phép tính mục tiêu tái lập được và khớp giữa UI/API. |
| 5.2 | Tổng hợp 2.7–2.8 | Dự phóng phản ứng với thay đổi đầu vào (sau khi lưu). |
| 5.3 | Tổng hợp 3.3–3.4 | Mọi gợi ý liên kết tới metric/ngưỡng/bản ghi. |
| 5.4 | Tổng hợp 1.5, 2.2, 3.8 | Không nơi nào đảm bảo kết quả. |
| 5.5 | Tổng hợp 1.11, 4.3–4.6 | Không thấy hoặc sửa được dữ liệu của người khác; phiên hỗ trợ chỉ xem. |
| 5.6 | Rà điều hướng | Không có tính năng Phase 2 (Household, upload tài liệu/OCR, đồng bộ thời gian thực, chat AI). |
| 5.7 | Lặp 1.2, 2.2, 3.2 ở 360px | Không cuộn ngang; bố cục một cột; điều hướng giữ nguyên tên và thứ tự. |

## 6. Dọn dữ liệu

| # | Bước | Kỳ vọng |
|---|---|---|
| 6.1 | Xoá các mục tiêu đã tạo: `Mua căn hộ Thủ Đức`, `Quỹ hưu trí an nhàn`, `Quỹ học thạc sĩ`, `Quỹ mua ô tô`, `Học phí học kỳ 2`, `Quỹ sửa nhà`. | Danh sách Mục tiêu trống. Tài sản, nợ, dòng tiền không đổi. |
| 6.2 | Nếu không chạy lại Epic 2/3 ngay, dọn tiếp theo mục "Dọn dữ liệu" của hai file đó. | — |
