# Kịch bản nghiệm thu E2E — Epic #3 Dòng tiền & Sức khỏe tài chính

Áp dụng cho `main` từ `5c8a7fd`. Mỗi bước ghi **Đạt/Không đạt**, chụp màn hình ở 360px và 1440px, và
đối chiếu số trên màn hình với phản hồi API tương ứng (DevTools → Network). Lỗi tìm thấy thì post bug
vào ticket ghi ở cột "Ticket".

Số kỳ vọng dưới đây tính cho ngày chạy **10/12/2026** (giờ Việt Nam). Chạy ngày khác thì tháng hiện tại,
khoảng dự báo và cửa sổ nghĩa vụ dịch theo; khi đó lấy số của API làm chuẩn và kiểm tra UI khớp API.

## Tổng quan Epic #3 — MVP 1B Cash Flow & Financial Health

**Mục tiêu:** người dùng biết thu nhập và tài sản thanh khoản có đủ chi trả chi tiêu và các nghĩa vụ sắp
tới hay không.

**Trong phạm vi:**
- Ghi thu nhập và chi phí một lần hoặc định kỳ, bằng VND hoặc USD, có thể liên kết với tài sản hoặc công
  nợ.
- Hệ thống trải bản ghi định kỳ thành từng kỳ phát sinh.
- Báo cáo tháng với cơ cấu thu chi.
- Dự báo 3 tháng.
- 5 chỉ số sức khỏe tài chính và 6 luật nhận định.
- Mọi số liệu đều nhập tay và truy ngược được về bản ghi gốc.

**Ngoài phạm vi:** đồng bộ ngân hàng, nhập Excel/CSV, AI/LLM, upload tài liệu/OCR, Household/Family Office,
tư vấn thuế hoặc lịch thuế tự động.

**Tiêu chí nghiệm thu cấp Epic:**
- Ghi được thu chi một lần và định kỳ.
- Tổng tháng khớp với từng bản ghi.
- Dự báo chỉ dùng bản ghi định kỳ và lịch trả nợ đang hiển thị.
- Mọi số dự báo truy được về nguồn.
- Thu nhập thụ động có liên kết hiển thị dưới đúng tài sản.

| Feature | Làm gì (tóm tắt) | Mục kịch bản |
|---|---|---|
| #19 Danh mục dòng tiền & CRUD | Tạo/xem/sửa/xoá khoản thu, khoản chi | 1, 2 |
| #20 Lịch kỳ định kỳ | Trải bản ghi tháng/quý/năm thành các kỳ cụ thể | 3 |
| #21 Báo cáo tháng & cơ cấu | Thu, chi, ròng theo tháng; cơ cấu; thu nhập thụ động | 4 |
| #22 Dự báo ba tháng | Số dư 3 tháng tới từ bản ghi định kỳ và lịch trả nợ | 5 |
| #23 Sức khỏe tài chính | 5 chỉ số và các nhận định có ngưỡng, nguồn | 6 |

Mục 7 và 8 kiểm tra lỗi API, deep link và quyền sở hữu xuyên suốt các feature. Mục 8 dùng chức năng
quản trị (#200, thuộc MVP 1D), không phải feature của Epic này.

## 0. Chuẩn bị

| # | Bước | Kỳ vọng |
|---|---|---|
| 0.1 | Mở `https://beta.rikkaus.capital`, đăng nhập Google bằng tài khoản quản trị (gọi là `ADMIN`). Beta không có dev sign-in và không có script fixture: mọi dữ liệu nhập tay. | Vào app thành viên; menu có `Tổng quan`, `Tài sản & Nợ`, `Dòng tiền`, `Mục tiêu`, `Nhận định`; `/admin` mở được cổng quản trị. |
| 0.2 | Xác nhận đã nhập xong mục **"1. Bộ dữ liệu chuẩn A — tỷ giá, tài sản, nợ"** của `e2e-scenarios-261210-epic-2-wealth-snapshot.md`. | Tỷ giá `1 USD = 25.100 VND`; tổng tài sản `12.002.000.000 ₫`, trong đó `Tài khoản thanh toán Vietcombank` `650.000.000 ₫` và `Tiền gửi USD` `20.000 USD` (≈ `502.000.000 ₫`) là tài khoản ngân hàng, `Tiền gửi kỳ hạn 12 tháng` `1.200.000.000 ₫`; công nợ `Vay mua nhà Vietcombank` `1.500.000.000 ₫`, trả `18.750.000 ₫` hằng tháng; một thẻ tín dụng không có số tiền trả định kỳ. |
| 0.3 | Mở DevTools (F12) → tab Network, bật **Preserve log**. Chuẩn bị chế độ thiết bị 360px và cửa sổ 1440px. | Thấy được các request `/api/v1/...` để đối chiếu. |
| 0.4 | Dữ liệu trên Beta được giữ lại giữa các lần chạy. Mục **Dọn dữ liệu** ở cuối xoá những gì file này tạo. | — |

## 1. Bộ dữ liệu chuẩn B — dòng tiền

Bốn bản ghi định kỳ hằng tháng, không ngày kết thúc, đúng như `services/api/fixtures/load-baseline.sh`.
Mở **Dòng tiền** → **Thêm thu nhập** hoặc **Thêm chi phí** (hoặc nút **Thêm** toàn cục → `Thu nhập` /
`Chi phí`), điền từng trường, bấm **Lưu bản ghi**.

| Trường trên form | B1 | B2 | B3 | B4 |
|---|---|---|---|---|
| Loại bản ghi | Thu nhập | Chi phí | Chi phí | Chi phí |
| Số tiền | `180.000.000` | `52.250.000` | `21.000.000` | `18.750.000` |
| Tiền tệ | VND | VND | VND | VND |
| Danh mục | Lương | Chi phí sinh hoạt | Giáo dục | Thanh toán gốc công nợ |
| Thời điểm | Định kỳ | Định kỳ | Định kỳ | Định kỳ |
| Chu kỳ | Hằng tháng | Hằng tháng | Hằng tháng | Hằng tháng |
| Ngày bắt đầu | `05/01/2026` | `10/01/2026` | `15/01/2026` | `20/01/2026` |
| Ngày kết thúc | để trống | để trống | để trống | để trống |
| Liên kết (`Chọn tài sản hoặc công nợ`) | không | không | không | Công nợ → `Vay mua nhà Vietcombank` |
| Ghi chú | `Lương và thưởng hiệu suất hằng tháng` | `Chi tiêu sinh hoạt gia đình` | `Học phí trường quốc tế của con` | `Trả góp vay mua nhà Vietcombank` |

| # | Bước | Kỳ vọng | Ticket |
|---|---|---|---|
| 1.1 | **Trước khi nhập**, mở **Dòng tiền** (`/cash-flow`) khi `ADMIN` chưa có bản ghi thu chi nào. | Trạng thái trống `Chưa có dòng tiền` với câu "Danh mục vẫn hiện hữu. Dùng Thêm thu nhập hoặc Thêm chi phí để ghi nhận bản ghi đầu tiên; số tiền và lịch là do bạn nhập."; không lỗi. Nếu tài khoản đã có bản ghi từ lần chạy trước thì xoá hết hoặc ghi "Không kiểm được". | #70 |
| 1.2 | Nhập B1. | Sau khi lưu chuyển sang `/cash-flow/entries/<id>`; snackbar `Đã lưu thu nhập “Lương” 180.000.000 ₫. Báo cáo tháng được cập nhật theo bản ghi này.` `POST /api/v1/cash-flow-entries` trả `201`. | #70 |
| 1.3 | Nhập B2, B3. B4: ở mục **Liên kết và ghi chú, không bắt buộc** bấm `Chọn tài sản hoặc công nợ` → nhóm `Công nợ` → `Vay mua nhà Vietcombank` (dòng phụ `Dư nợ 1.500.000.000 ₫`). | Form hiện thẻ `Vay mua nhà Vietcombank` · `Công nợ thuộc sở hữu`; lưu xong body có `linkedLiabilityId` của khoản vay, `linkedAssetId: null`. | #70 |
| 1.4 | Về **Dòng tiền** (tháng hiện tại `Tháng 12/2026`). | Dòng phụ `4 bản ghi · Dữ liệu nhập thủ công`; nhóm `Phát sinh trong tháng 12/2026 (4)`. Ba thẻ `Thu nhập` `180.000.000 ₫`, `Chi phí` `92.000.000 ₫` (52.250.000 + 21.000.000 + 18.750.000), `Dòng tiền ròng` `88.000.000 ₫`; khớp `totals` của `GET /api/v1/cash-flow-reports/monthly?month=2026-12` (`180000000.00`, `92000000.00`, `88000000.00`). | #70, #77 |

## 2. Danh mục dòng tiền & CRUD (#19 / #70, #71)

> **Feature này làm gì:** người dùng ghi nhận các khoản thu nhập và chi phí, có thể liên kết với tài sản
> hoặc công nợ của chính mình.
>
> **Phạm vi:**
> - 7 nhóm thu: lương, kinh doanh, cho thuê, cổ tức, lãi tiền gửi, thu từ trái phiếu/quỹ, thu khác.
> - 9 nhóm chi: sinh hoạt, nhà ở, giáo dục, y tế, bảo hiểm, thuế và phí, trả gốc nợ, trả lãi, chi khác.
> - Mỗi bản ghi có số tiền, tiền tệ VND/USD, một lần hoặc định kỳ (hằng tháng/quý/năm), ngày bắt đầu,
>   ngày kết thúc tuỳ chọn, liên kết tuỳ chọn và ghi chú.
> - Bản ghi liên kết phải thuộc cùng người dùng. Có tìm kiếm/bộ lọc (#101) và xoá an toàn (#104).
> - Màn hình: `/cash-flow`, `/cash-flow/new-income`, `/cash-flow/new-expense`, `/cash-flow/entries/<id>`,
>   `/cash-flow/entries/<id>/edit`.
>
> **Ngoài phạm vi:** đồng bộ ngân hàng, nhập sao kê Excel/CSV.

| # | Bước | Kỳ vọng | Ticket |
|---|---|---|---|
| 2.1 | **Thêm chi phí**, bấm **Lưu bản ghi** khi form trống. | Không gửi request; tóm tắt lỗi và lỗi tại trường: `Nhập số tiền lớn hơn 0.`, `Chọn VND hoặc USD.`, `Chọn danh mục phù hợp với loại bản ghi.`, `Chọn ngày hiệu lực.`; tiêu điểm nhảy tới trường lỗi đầu tiên. | #70 |
| 2.2 | Trên form, đổi `Loại bản ghi` giữa Thu nhập / Chi phí rồi mở `Danh mục`. | Danh mục chỉ liệt kê 7 nhóm thu (Lương, Thu nhập kinh doanh, Thu nhập cho thuê, Cổ tức, Lãi tiền gửi, Thu nhập trái phiếu hoặc quỹ, Thu nhập khác) hoặc 9 nhóm chi (Chi phí sinh hoạt, Nhà ở, Giáo dục, Y tế, Bảo hiểm, Thuế và phí, Thanh toán gốc công nợ, Thanh toán lãi, Chi phí khác). Đổi loại thì danh mục không hợp lệ bị bỏ chọn. | #70 |
| 2.3 | Số tiền: nhập `0`; rồi `-1.000.000`; rồi VND `4.650.000,5`. | `Nhập số tiền lớn hơn 0.` cho hai lần đầu; lần ba `Số tiền VND nhập theo đồng, không có phần thập phân.` | #70 |
| 2.4 | Chọn `Định kỳ` → `Hằng tháng`, Ngày bắt đầu `10/01/2026`, Ngày kết thúc `09/01/2026`. | `Ngày kết thúc không được trước ngày bắt đầu.`; khối xem trước báo "Ngày kết thúc không được trước ngày bắt đầu, nên chưa có lịch kỳ để xem." | #70, #73 |
| 2.5 | Dán 2.001 ký tự vào `Ghi chú`. | `Ghi chú tối đa 2.000 ký tự.`; không tạo bản ghi. | #70 |
| 2.6 | Bấm `Hủy` (hoặc rời trang) khi form đang có dữ liệu. | Hộp `Giữ thay đổi chưa lưu?` với `Tiếp tục chỉnh sửa` / `Bỏ thay đổi`; `Tiếp tục chỉnh sửa` giữ nguyên mọi trường. Chọn `Bỏ thay đổi` để thoát. | #70 |
| 2.7 | Tạo **T2**: Chi phí, `4.650.000` VND, `Y tế`, `Một lần`, Ngày hiệu lực `22/12/2026`, ghi chú `Khám sức khỏe định kỳ`. Bấm **Lưu bản ghi** hai lần thật nhanh. | Nút chuyển trạng thái đang lưu, chỉ **một** `POST` `201`; chỉ một bản ghi `Khám sức khỏe định kỳ` trong danh sách. | #70 |
| 2.8 | Xem chi tiết T2. | Tiêu đề `Y tế`, nhãn `Chi phí`, `Số tiền mỗi lần phát sinh` `− 4.650.000 ₫`, dòng `Một lần ngày 22/12/2026`; `Thông tin bản ghi`: Loại, Danh mục, Thời điểm `Một lần`, Liên kết, Ghi chú, `Nguồn` `Dữ liệu nhập thủ công`. Không có nút `Xem lịch kỳ` (bản ghi một lần). | #70 |
| 2.9 | Bấm `Danh mục dòng tiền` quay lại. | Không cần tải lại: `5 bản ghi`, `Phát sinh trong tháng 12/2026 (5)`; `Chi phí` `96.650.000 ₫`, `Dòng tiền ròng` `83.350.000 ₫` — khớp `GET .../cash-flow-reports/monthly?month=2026-12`. | #70, #77 |
| 2.10 | Mở T2 → `Sửa bản ghi`, đổi Ngày hiệu lực thành `05/01/2027`, bấm **Lưu thay đổi**. | Snackbar `Đã lưu thay đổi. Báo cáo tháng được cập nhật theo bản ghi này.`; `PUT` `200`. Về danh sách: T2 nằm ở `Không phát sinh trong tháng này (1)`; tổng tháng 12/2026 trở lại `92.000.000 ₫` / `88.000.000 ₫`. | #70 |
| 2.11 | Mở T2 → **Xóa bản ghi**. Đọc hộp xác nhận, bấm `Hủy`. | Gọi `GET /api/v1/cash-flow-entries/<id>/deletion-impact` trước. Hộp `Xóa bản ghi dòng tiền?`: "Chi phí “Y tế” 4.650.000 ₫ sẽ bị xóa khỏi danh mục dòng tiền. Không thể hoàn tác.", "Bản ghi sẽ không còn được tính trong lịch phát sinh, báo cáo tháng, dự báo dòng tiền.", "Tài sản hoặc công nợ liên kết, nếu có, không bị ảnh hưởng." `Hủy` không gửi `DELETE`. | #70, #104 |
| 2.12 | Xóa lại, bấm `Xóa bản ghi`. | `DELETE` `204`; về danh sách với snackbar `Đã xóa chi phí “Y tế”.`; danh sách còn 4 bản ghi ngay, không cần tải lại. | #70 |
| 2.13 | Tạo **T1** (giữ đến mục 4): Thu nhập, `150` USD, `Cổ tức`, `Một lần`, Ngày hiệu lực `18/12/2026`, Liên kết → `Tài sản` → `Danh mục cổ phiếu HOSE`, ghi chú `Cổ tức tiền mặt VNM`. | Trên form khi chọn USD có khối `Quy đổi tham khảo` `≈ 3.765.000 ₫` (150 × 25.100). Chi tiết có thẻ `Nguồn và quy đổi`: `Giá trị gốc` 150 USD, `Tỷ giá` `25.100 VND/USD, hiệu lực …`, `Quy đổi tham khảo` `≈ 3.765.000 ₫`. API lưu `amount` `150.00`, `currency` `USD` (không có số VND). | #70, #71 |
| 2.14 | Về danh sách tháng 12/2026. | `Thu nhập` `183.765.000 ₫`, `Chi phí` `92.000.000 ₫`, `Dòng tiền ròng` `91.765.000 ₫`; "Tổng tháng đã gồm mọi khoản VND và khoản USD quy đổi được." | #70, #77 |
| 2.15 | Mở B4 (`Thanh toán gốc công nợ`). | Dòng `Liên kết` là link `Công nợ: Vay mua nhà Vietcombank`; nút `Mở bản ghi liên kết` mở `/holdings/liabilities/<id>` đúng khoản vay. | #70 |
| 2.16 | Ở chi tiết `Vay mua nhà Vietcombank`, bấm xoá công nợ, đọc hộp rồi bấm **`Hủy`** (không xoá thật). | Hộp `Xóa công nợ này?` có "“Vay mua nhà Vietcombank” sẽ bị xóa khỏi danh mục công nợ. Không thể hoàn tác.", "1 khoản dòng tiền sẽ bị gỡ liên kết với công nợ này: Trả góp vay mua nhà Vietcombank.", "Các bản ghi liên kết vẫn được giữ, chỉ bỏ liên kết." Sau `Hủy`, khoản vay và liên kết của B4 còn nguyên. | #104 |
| 2.17 | Mở B2 → `Sửa bản ghi`, xem khối `Phạm vi áp dụng`. | Chỉ `Toàn bộ chuỗi` chọn được, kèm "Áp dụng cho mọi kỳ, kể cả các kỳ đã qua…"; `Chỉ kỳ này` và `Từ kỳ này trở đi` có `· không khả dụng` và lý do "Chưa hỗ trợ…". | #73 |
| 2.18 | Ở B2 đổi số tiền `52.250.000` → `55.000.000`, lưu; xem `Báo cáo tháng` 11/2026 và 12/2026. Rồi sửa lại `52.250.000`, lưu. | Cả hai tháng đều đổi `Chi phí` thành `94.750.000 ₫` (sửa áp cho toàn chuỗi); sau khi sửa lại, trở về `92.000.000 ₫`. | #70, #77 |
| 2.19 | Ô `Tìm theo ghi chú`: gõ `hoc phi` (không dấu). | Sau khoảng nghỉ gõ, `GET /api/v1/cash-flow-entries?q=hoc phi…`; còn đúng `Học phí trường quốc tế của con`; dòng `1 bản ghi khớp`; URL có `?q=hoc%20phi`. | #101 |
| 2.20 | Xoá từ khoá. Bấm segment `Chi phí`; rồi `Bộ lọc` → `Thời điểm: Một lần` → áp dụng. | `Chi phí`: 3 bản ghi B2–B4. Thêm `Một lần`: `Không có kết quả phù hợp` "Không có bản ghi nào khớp với bộ lọc hiện tại. Tháng, từ khóa và bộ lọc đang được giữ."; chip `Thời điểm: Một lần`, nút `Bộ lọc (1)` (360px). | #101 |
| 2.21 | Bấm `Xóa từ khóa và bộ lọc`; rồi segment `Tất cả` + `Bộ lọc` → `Tiền tệ: USD`. | Danh sách đủ 5; lọc USD còn `Cổ tức tiền mặt VNM`. Tải lại trang: bộ lọc vẫn giữ theo URL. Xoá bộ lọc. | #101 |
| 2.22 | Ở đầu danh sách bấm `Tháng trước` hai lần, rồi `Tháng này`. | `Tháng 11/2026`, `Tháng 10/2026`: tổng `180.000.000 ₫` / `92.000.000 ₫` / `88.000.000 ₫` (T1 chỉ thuộc 12/2026); URL `?month=2026-10`; `Tháng này` đưa về `Tháng 12/2026` và bỏ `month` khỏi URL. | #70 |

## 3. Lịch kỳ định kỳ (#20 / #73, #74)

> **Feature này làm gì:** hệ thống trải các bản ghi định kỳ hằng tháng, hằng quý, hằng năm thành từng kỳ
> phát sinh cụ thể, dùng cho báo cáo và dự báo.
>
> **Phạm vi:**
> - Không đếm trùng ở ngày biên. Ngày cuối tháng (ví dụ ngày 31) được xử lý đúng.
> - Ngày kết thúc tuỳ chọn được tôn trọng.
> - Mỗi kỳ truy về đúng bản ghi gốc.
> - Màn hình: `/cash-flow/entries/<id>/occurrences`.
>
> **Ngoài phạm vi:** đồng bộ giao dịch thực tế để đối chiếu từng kỳ.

| # | Bước | Kỳ vọng | Ticket |
|---|---|---|---|
| 3.1 | Mở B1 → khối `Lịch kỳ` → **Xem lịch kỳ**. | Mở `/cash-flow/entries/<id>/occurrences`; tiêu đề `Lịch kỳ · Lương`; diễn giải `Lặp hằng tháng vào ngày 5, bắt đầu từ 05/01/2026, chưa có ngày kết thúc.` Khoảng mặc định `6 tháng` từ 12/2026: `01/12/2026 – 31/05/2027 · tính cả hai ngày`. | #73 |
| 3.2 | Đọc danh sách kỳ. | 6 kỳ, mỗi tháng một nhóm `Tháng 12/2026 · 1 kỳ`…; kỳ đầu `05/12/2026` là `Kỳ 12 · kỳ báo cáo 12/2026`; khớp `GET /api/v1/cash-flow-occurrences?from=2026-12-01&to=2027-05-31` lọc theo `sourceEntryId` (cùng `occurrenceDate`, `sequence`). | #73, #74 |
| 3.3 | Mở `Vì sao có kỳ này` ở kỳ `05/12/2026`. | "Đây là kỳ thứ 12 của chuỗi hằng tháng, tính từ ngày bắt đầu 05/01/2026." và "Kỳ này thuộc kỳ báo cáo tháng 12/2026 và chỉ được tính một lần trong kỳ đó." | #73 |
| 3.4 | Đổi `Độ dài khoảng xem` sang `12 tháng`, rồi `Khoảng sau`, `Khoảng trước`, `Từ tháng này`. | URL có `?from=…&months=12`; các khoảng nối tiếp nhau không trùng kỳ nào; `Từ tháng này` về 12/2026. | #73 |
| 3.5 | **Thêm chi phí** (không lưu ngay): `1.200.000` VND, `Chi phí sinh hoạt`, `Định kỳ`, `Hằng tháng`, Ngày bắt đầu `31/01/2026`, Ngày kết thúc `30/06/2026`, ghi chú `Phí gửi xe chung cư`. Xem khối `Xem trước lịch kỳ`. | Gọi `GET /api/v1/cash-flow-occurrences/preview…`; 6 kỳ: `31/01`, `28/02` (`Đã dời về cuối tháng`), `31/03`, `30/04` (dời), `31/05`, `30/06/2026` (dời); dòng `Kết thúc 30/06/2026 · tính cả ngày này`. | #73 |
| 3.6 | Trên cùng form đổi `Hằng năm`, Ngày bắt đầu `29/02/2028`, xoá ngày kết thúc. | Xem trước: `29/02/2028`, `28/02/2029` (dời), `28/02/2030` (dời), `28/02/2031` (dời), `29/02/2032`, `28/02/2033` (dời); `Chuỗi tiếp tục · chưa có ngày kết thúc`. | #73, #74 |
| 3.7 | Đổi `Hằng quý`, Ngày bắt đầu `30/11/2026`, Ngày kết thúc `30/08/2027`. | 4 kỳ: `30/11/2026`, `28/02/2027` (dời), `30/05/2027`, `30/08/2027` (trùng ngày kết thúc, vẫn có mặt). | #74 |
| 3.8 | Trả form về như 3.5 (Hằng tháng, `31/01/2026`–`30/06/2026`) và **Lưu bản ghi** (gọi là **T3**). Mở lịch kỳ với `?from=2026-01&months=6`. | 6 kỳ khớp 3.5, cùng `sequence` 1–6 và `shiftedToMonthEnd` như API `cash-flow-occurrences`; ba kỳ có nhãn `Đã dời về cuối tháng` nhưng vẫn thuộc đúng tháng của nó. | #73, #74 |
| 3.9 | Ở lịch kỳ T3 bấm `Từ tháng này` (12/2026). | Không có kỳ: `Chuỗi đã kết thúc vào 30/06/2026 nên không có kỳ nào trong khoảng đang xem.` | #73 |
| 3.10 | Mở báo cáo tháng `2026-02` và `2026-12`. | 02/2026: `Chi phí` `93.200.000 ₫` (có T3 ngày 28/02); 12/2026: không đổi `92.000.000 ₫`. Xoá T3 (bước xoá như 2.12); 02/2026 trở về `92.000.000 ₫`. | #74, #77 |

## 4. Báo cáo tháng & cơ cấu (#21 / #76, #77)

> **Feature này làm gì:** người dùng xem tổng thu, tổng chi và dòng tiền ròng của từng tháng, cùng cơ cấu
> thu nhập và chi phí theo danh mục.
>
> **Phạm vi:**
> - Dòng tiền ròng bằng thu trừ chi. Số USD quy đổi theo tỷ giá đã khai báo.
> - Thu nhập thụ động hiển thị dưới đúng tài sản được liên kết.
> - Chọn tháng qua URL `?month=YYYY-MM`.
> - Màn hình: `/cash-flow`, `/cash-flow/reports`.
>
> **Ngoài phạm vi:** xuất file báo cáo (thuộc MVP 1D).

T1 (`Cổ tức tiền mặt VNM`, 150 USD) vẫn còn từ bước 2.13.

| # | Bước | Kỳ vọng | Ticket |
|---|---|---|---|
| 4.1 | Từ **Dòng tiền** bấm **Báo cáo tháng**. | Mở `/cash-flow/reports?month=2026-12`; gọi `GET /api/v1/cash-flow-reports/monthly?month=2026-12`. | #76 |
| 4.2 | Đọc ba số chính. | `Thu nhập` `183.765.000 ₫`, `Chi phí` `92.000.000 ₫`, `Dòng tiền ròng` `91.765.000 ₫` (`Dương`); khớp `totals`; có dòng `Tỷ giá đã dùng cho bản ghi USD: …` với 25.100. | #76, #77 |
| 4.3 | Chạm `Dòng tiền ròng`. | Hộp `Dòng tiền ròng được tính thế nào`: `183.765.000 ₫ − 92.000.000 ₫ = + 91.765.000 ₫`; câu "Không cộng thêm khoản điều chỉnh nào…". | #76 |
| 4.4 | Mở `Cơ cấu chi phí`. | 3 nhóm: `Chi phí sinh hoạt` `52.250.000 ₫` 56,8%, `Giáo dục` `21.000.000 ₫` 22,8%, `Thanh toán gốc công nợ` `18.750.000 ₫` 20,4% — cộng đúng 100%; khớp `expenseComposition[].sharePercent` (`56.8`, `22.8`, `20.4`). `Biểu đồ vòng` bật được ("…đang có 3 nhóm hiển thị"). | #76, #77 |
| 4.5 | Mở `Cơ cấu thu nhập`. | `Lương` `180.000.000 ₫` 98,0%, `Cổ tức` `3.765.000 ₫` 2,0%; khớp `incomeComposition`. | #77 |
| 4.6 | Chạm nhóm `Chi phí sinh hoạt`. | URL `?month=2026-12&view=category&type=EXPENSE&category=LIVING_COSTS`; `Bản ghi trong nhóm (1)`; chạm bản ghi mở đúng B2. `Quay lại cơ cấu` hoạt động. | #76 |
| 4.7 | Mở thu nhập thụ động (`view=passive`). | `Thu nhập thụ động theo tài sản`: `Danh mục cổ phiếu HOSE` `3.765.000 ₫`, 2,0% tổng thu nhập; khớp `passiveIncome.total` `3765000.00` và `byAsset`. Dòng bản ghi T1 có `Nguyên tệ 150 USD · …`. | #76, #77 |
| 4.8 | Bấm `Tháng trước` → 11/2026; dùng `Chọn kỳ báo cáo` chọn 12/2025. | 11/2026: `180.000.000 ₫` / `92.000.000 ₫` / `88.000.000 ₫`, không có thu nhập thụ động ("Chưa có thu nhập gắn với tài sản nào"). 12/2025: trạng thái `Chưa có bản ghi trong tháng 12/2025` "…Báo cáo không hiển thị 0 ₫ như một kết quả đã ghi nhận."; API vẫn `200` với `0.00`. | #76, #77 |
| 4.9 | Xem biểu đồ `So sánh thu nhập, chi phí và dòng tiền ròng theo tháng`. | Mỗi tháng một cột lấy từ báo cáo của tháng đó; tháng chưa có bản ghi ghi `Chưa ghi`, không vẽ 0. | #76 |
| 4.10 | Gõ tay URL `/cash-flow/reports?month=2026-13`, rồi `?month=2026-12&view=category&type=EXPENSE&category=CRYPTO`. | Tháng sai: báo "Tháng trong đường dẫn không hợp lệ. Đang hiển thị tháng 12/2026." và không gửi `month=2026-13` lên API. Nhóm sai: `Không thể mở mục này`. | #76 |
| 4.11 | Gọi lại báo cáo 12/2026 hai lần (tải lại trang). | Hai phản hồi giống hệt (bỏ qua header). `occurrences[]` có đúng 5 dòng; tổng `amount` từng loại bằng `totals`. | #77 |
| 4.12 | Xoá T1 (`Cổ tức tiền mặt VNM`) từ chi tiết bản ghi. Mở lại báo cáo 12/2026. | `Thu nhập` `180.000.000 ₫`, `Chi phí` `92.000.000 ₫`, `Dòng tiền ròng` `88.000.000 ₫`; thu nhập thụ động không còn; `Cơ cấu thu nhập` chỉ `Lương` 100,0%. | #76, #77 |

## 5. Dự báo ba tháng (#22 / #79, #80)

> **Feature này làm gì:** người dùng thấy dòng tiền và số dư của ba tháng tới, chỉ dựa trên các bản ghi
> định kỳ và lịch trả nợ đang hiển thị.
>
> **Phạm vi:**
> - Số dư đầu kỳ, số dư cuối mỗi tháng, số dư thấp nhất và cảnh báo khi số dư âm.
> - Mỗi khoản dự báo truy được về bản ghi nguồn.
> - Khoản trả nợ đã được liên kết với một khoản chi thì không bị tính hai lần.
> - Màn hình: `/cash-flow/forecast`.
>
> **Ngoài phạm vi:** phân tích kịch bản, stress test, dự báo dài hơn 3 tháng.

Kỳ vọng dựa trên bộ A + B: số dư đầu kỳ = tài khoản ngân hàng `650.000.000 ₫` + `20.000 USD × 25.100`
= `1.152.000.000 ₫` (tiền gửi kỳ hạn và cổ phiếu không vào số dư đầu kỳ). Nếu bộ A khác, lấy
`openingBalance.amount` của API làm chuẩn.

| # | Bước | Kỳ vọng | Ticket |
|---|---|---|---|
| 5.1 | Từ **Dòng tiền** bấm **Dự báo 3 tháng**. | Mở `/cash-flow/forecast`; gọi `GET /api/v1/cash-flow-forecast` (không `from`). Khoảng `01/2027–03/2027`; `assumptions.asOfDate` `2026-12-10`; `notProjected` `11/12/2026–31/12/2026` được nêu, không gộp vào số dư. | #79, #80 |
| 5.2 | Đọc số dư đầu kỳ và ba tháng. | Số dư đầu kỳ `1.152.000.000 ₫` (nguồn: hai tài khoản ngân hàng, có `định giá …`). Mỗi tháng `Thu nhập` `180.000.000 ₫`, `Chi phí` `92.000.000 ₫`, ròng `88.000.000 ₫`; số dư cuối `1.240.000.000 ₫` (01/2027), `1.328.000.000 ₫` (02/2027), `1.416.000.000 ₫` (03/2027); mỗi tháng `4 kỳ dự kiến`. Khớp `months[]`. | #79, #80 |
| 5.3 | Xem `Số dư thấp nhất trong ba tháng`. | `1.152.000.000 ₫`, trạng thái `Đủ đệm so với ngưỡng tham chiếu`; ngưỡng `92.000.000 ₫, bằng một tháng chi phí dự báo trung bình. Đây là ngưỡng tham chiếu của hệ thống…`; khớp `minimumBalance` (`status` `ADEQUATE`, `referenceThreshold` `92000000.00`). | #79, #80 |
| 5.4 | Biểu đồ `Đường số dư dự kiến` → `Xem dạng bảng`. | Bảng `Ngày / Phát sinh / Thay đổi / Số dư sau đó` gồm `Đầu kỳ` rồi các ngày 05, 10, 15, 20 mỗi tháng; số dư ngày cuối mỗi tháng bằng số dư cuối tháng; khớp `months[].days[]`. | #79, #80 |
| 5.5 | Mở chi tiết tháng 01/2027 (`?month=2027-01`), chạm kỳ `Lương` ngày `05/01/2027`. | Ngăn `Chi tiết kỳ`: bản ghi định kỳ lặp hằng tháng, bắt đầu từ 05/01/2026, "Kỳ thứ 13 rơi vào 05/01/2027, trong tháng 01/2027"; `Mở bản ghi` mở đúng B1. Mọi kỳ có nguồn mở được. | #79 |
| 5.6 | Mở `Giả định và nguồn` (`?view=assumptions`). | Có `Không ước lượng thêm` ("Không lạm phát, không tăng lương…"), `Chống trùng nghĩa vụ`: `Vay mua nhà Vietcombank` "Đã được tính qua bản ghi định kỳ liên kết, nên lịch trả nợ không cộng thêm…" kèm `Bản ghi liên kết: …`; thẻ tín dụng "Chưa có lịch thanh toán định kỳ…". Khớp `excludedSources` (`COVERED_BY_LINKED_ENTRIES` với `linkedEntryIds` = B4; `NO_PAYMENT_SCHEDULE`). | #79, #80 |
| 5.7 | Mở B4 → `Sửa bản ghi` → `Bỏ liên kết`, lưu. Mở lại dự báo. | Lịch trả nợ của khoản vay quay lại: mỗi tháng thêm một kỳ `Lịch trả nợ · Công nợ` `18.750.000 ₫` vào ngày theo `nextPaymentDate`; `Chi phí` mỗi tháng `110.750.000 ₫`, ròng `69.250.000 ₫`, số dư cuối `1.221.250.000 ₫` / `1.290.500.000 ₫` / `1.359.750.000 ₫`; khớp API (`items[].sourceType` `LIABILITY`). Chạm kỳ đó: "Công nợ “Vay mua nhà Vietcombank” có lịch thanh toán hằng tháng…". | #79, #80 |
| 5.8 | Liên kết lại B4 với `Vay mua nhà Vietcombank`, lưu. Mở lại dự báo. | Trở về số của 5.2; khoản vay lại ở `COVERED_BY_LINKED_ENTRIES`. | #80 |
| 5.9 | URL `/cash-flow/forecast?from=2027-02`. | Khoảng `02/2027–04/2027`; `notProjected` tới `31/01/2027`. | #79, #80 |
| 5.10 | URL `?from=2026-12`, `?from=2028-01`, `?from=2027-13`. | Cả ba: `Tháng bắt đầu không hợp lệ` "Dự báo chỉ bắt đầu từ tháng sau tháng hiện tại và tối đa 12 tháng tới…", nút `Xem ba tháng tới`; API (nếu gọi) `400` nêu `from`. | #79, #80 |
| 5.11 | URL `/cash-flow/forecast?month=2027-06`. | `Tháng này không thuộc dự báo` "Dự báo hiện gồm 01/2027, 02/2027 và 03/2027…", nút `Về dự báo`. | #79 |
| 5.12 | Tải lại dự báo hai lần. | Hai phản hồi giống hệt (xác định). | #80 |

## 6. Sức khỏe tài chính (#23 / #82, #83)

> **Feature này làm gì:** người dùng hiểu mức an toàn tài chính qua 5 chỉ số và các nhận định cần chú ý.
>
> **Phạm vi:**
> - 5 chỉ số: số tháng dự phòng, gánh nặng trả nợ định kỳ trên thu nhập, số dư dự báo thấp nhất, tỷ trọng
>   thu nhập thụ động, tỷ trọng chi phí thiết yếu.
> - 6 luật nhận định: chi vượt thu, dự báo âm, dự phòng dưới ngưỡng, trả nợ chiếm tỷ trọng cao, tài sản
>   thanh khoản có thể không đủ cho nghĩa vụ sắp tới, thu nhập phụ thuộc một nguồn.
> - Mỗi chỉ số và nhận định có giá trị, ngưỡng tham chiếu hệ thống và nguồn. Thiếu mẫu số thì hiện "chưa
>   đủ dữ liệu", không đưa ra số giả.
> - Màn hình: `/insights/health`.
>
> **Ngoài phạm vi:** tư vấn thuế tự động, cố vấn AI.

Chạy khi T1, T2, T3 đã xoá và B4 đã liên kết lại. Mức "thiết yếu" theo hệ thống: Chi phí sinh hoạt,
Nhà ở, Y tế, Bảo hiểm, Thuế và phí, Thanh toán gốc công nợ, Thanh toán lãi (Giáo dục không thuộc nhóm).

| # | Bước | Kỳ vọng | Ticket |
|---|---|---|---|
| 6.1 | **Nhận định** → thẻ **Sức khỏe tài chính**. | Mở `/insights/health`; gọi `GET /api/v1/financial-health` (không `month`). Thanh kỳ: `Kỳ báo cáo` `12/2026`, `Dữ liệu tới 10/12/2026`, `Dự báo 01/01/2027 – 31/03/2027 · Nghĩa vụ sắp đến hạn …` khớp `assumptions`. | #82, #83 |
| 6.2 | Thẻ `Số tháng dự phòng` → `Cách tính` (`?metric=reserve`). | `33,1 tháng`, `Đang ổn`; phép tính `2.352.000.000 ₫ ÷ 71.000.000 ₫ = 33,1 tháng` (650.000.000 + 502.000.000 + 1.200.000.000 chia 52.250.000 + 18.750.000); dải `Dưới 3 tháng` / `3 – dưới 6 tháng` / `Từ 6 tháng · dải đang áp dụng`; bảng nguồn liệt kê ba tài sản (`Tử số`) và B2, B4 (`Mẫu số`, `Quy về tháng …`), không có B3. Khớp `numeratorVnd` `2352000000.00`, `denominatorVnd` `71000000.00`. | #82, #83 |
| 6.3 | `Gánh nặng trả nợ định kỳ`. | `10,4%`, `Đang ổn` (dải `Đến 25%`); `18.750.000 ₫ ÷ 180.000.000 ₫`; công thức nêu "Bản ghi Nhà ở cùng liên kết khoản vay không được cộng để tránh đếm hai lần."; API `value` `0.104167`. | #82, #83 |
| 6.4 | `Số dư tiền thấp nhất theo dự báo`. | `1.152.000.000 ₫`, `Đang ổn` (dải `Từ 71.000.000 ₫`); "Mốc so sánh: một tháng chi phí thiết yếu định kỳ 71.000.000 ₫."; `Mở dự báo ba tháng` mở `/cash-flow/forecast`. Khớp `referenceVnd` và số dư thấp nhất của mục 5.3. | #82, #83 |
| 6.5 | `Tỷ trọng thu nhập thụ động`. | `0,0%` — số 0 thật vì có thu nhập nhưng không bản ghi nào liên kết tài sản; nhãn `Thấp` (dải `Dưới 20%`), mang tính thông tin. API `value` `0.000000`, không phải `null`. | #82, #83 |
| 6.6 | `Tỷ trọng chi phí thiết yếu`. | `77,2%`, `Theo dõi` (dải `Trên 70% – 80%`); `71.000.000 ₫ ÷ 92.000.000 ₫`; API `0.771739`. | #82, #83 |
| 6.7 | Đọc thẻ `Nhận định theo quy tắc`, bấm `Mở báo cáo nhận định` (`?view=rules`). | `5 quy tắc đang ổn · 1 cần chú ý · 0 chưa đánh giá được.` Nhóm `Cần chú ý`: `Thu nhập phụ thuộc một nguồn` (Lương `100,0%` thu nhập kỳ, ngưỡng 60%). Nhóm `Đang ổn`: Chi vượt thu, Dự báo dòng tiền chuyển âm, Dự phòng dưới ngưỡng tham chiếu, Trả nợ định kỳ chiếm tỷ trọng cao, Thanh khoản có thể không đủ cho nghĩa vụ sắp tới. Khớp `rules[].status`. | #82, #83 |
| 6.8 | Mở chi tiết `Thu nhập phụ thuộc một nguồn` (`?rule=income-concentration`). | Có `Quan sát`, `Ngưỡng tham chiếu` (kèm "Đây là ngưỡng tham chiếu của hệ thống, không phải tiêu chuẩn phổ quát."), `Dữ liệu liên quan` mở được B1, `Hành động đề xuất`; nút quay lại `Về báo cáo nhận định` khi mở bằng deep link. | #82 |
| 6.9 | Rà toàn bộ chữ ở 6.1–6.8. | Không có câu hứa hẹn kết quả ("chắc chắn", "đảm bảo", "cam kết lợi nhuận"); mọi ngưỡng gọi là ngưỡng tham chiếu của hệ thống. | #82 |
| 6.10 | URL `/insights/health?month=2025-12` (tháng chưa có bản ghi). | `Tỷ trọng thu nhập thụ động`, `Gánh nặng trả nợ định kỳ`: thiếu dữ liệu "Chưa có bản ghi thu nhập nào trong kỳ 12/2025. Mẫu số chưa tồn tại nên không hiển thị 0%." kèm `Thêm bản ghi thu nhập`; `Tỷ trọng chi phí thiết yếu`: "Chưa có bản ghi chi phí nào trong kỳ 12/2025…"; `Số tháng dự phòng`: "Chưa có chi phí thiết yếu định kỳ nào, nên chưa có mẫu số. Hệ thống không thay mẫu số còn thiếu bằng 0." kèm `Thêm chi phí định kỳ`; số dư thấp nhất vẫn `1.152.000.000 ₫` nhưng `Chưa xếp dải`. Các quy tắc dựa trên chỉ số thiếu dữ liệu ở `Chưa đánh giá được`, không quy tắc nào `Đang ổn` trên dữ liệu thiếu; số đếm khớp API (`UNAVAILABLE`, `NOT_EVALUATED`). Không chỗ nào hiện `0` thay cho dữ liệu thiếu. | #82, #83 |
| 6.11 | URL `?month=2026-13`, `?metric=abc`, `?metric=reserve&rule=spending`. | Mỗi URL: `Không thể mở mục này` với `Về Sức khỏe tài chính`; không gọi API với tháng sai. | #82 |
| 6.12 | Gọi `GET /api/v1/financial-health` và `?month=2026-12` (mở hai lần). | Hai phản hồi giống hệt nhau. | #83 |

## 7. Lỗi API và deep link (web export)

Trên Beta không tắt được API: dùng DevTools → Network → chuột phải request → **Block request URL**
(hoặc ngăn Network request blocking) với mẫu `*/api/v1/<path>*`, rồi tải lại trang. Không dùng Offline khi
tải lại, vì khi đó chính trang web cũng không tải được.

| # | Bước | Kỳ vọng | Ticket |
|---|---|---|---|
| 7.1 | Chặn `*/api/v1/cash-flow-entries*`, tải lại `/cash-flow`. | `Không thể tải danh mục dòng tiền` với **Thử lại**; thẻ tổng tháng vẫn hiện (API báo cáo không bị chặn). Bỏ chặn, bấm **Thử lại** → danh sách hiện. | #70 |
| 7.2 | Chặn `*/api/v1/cash-flow-reports*`, tải lại `/cash-flow/reports?month=2026-12`. | `Không thể tải báo cáo tháng 12/2026` với **Thử lại**; "Kỳ báo cáo Tháng 12/2026 vẫn được giữ nguyên…". Bỏ chặn, **Thử lại** khôi phục. | #76 |
| 7.3 | Chặn `*/api/v1/cash-flow-forecast*`, tải lại `/cash-flow/forecast`. | `Không thể tải dự báo` với **Thử lại**, "Bản ghi thu chi, công nợ và tài sản đã nhập không bị ảnh hưởng."; bỏ chặn rồi thử lại khôi phục. | #79 |
| 7.4 | Chặn `*/api/v1/cash-flow-occurrences*`, tải lại trang lịch kỳ của B1. | `Không thể tải lịch kỳ` với **Thử lại**; quy tắc của bản ghi vẫn hiện. Khôi phục sau khi bỏ chặn. | #73 |
| 7.5 | Chặn `*/api/v1/financial-health*`, tải lại `/insights/health`. | `Không thể tải sức khỏe tài chính` với **Thử lại** và `Về Nhận định`; khôi phục sau khi bỏ chặn. | #82 |
| 7.6 | Dán trực tiếp vào thanh địa chỉ (tab mới): `/cash-flow/entries/<id B1>`, `/cash-flow/entries/<id B1>/edit`, `/cash-flow/entries/<id B1>/occurrences?from=2026-12&months=12`, `/cash-flow/reports?month=2026-11&view=composition&type=EXPENSE`, `/cash-flow/forecast?month=2027-02`, `/insights/health?metric=essential-share`. | Mỗi deep link mở đúng màn, không 404 của Caddy, không màn trắng. | #70, #73, #76, #79, #82 |
| 7.7 | Mở `/cash-flow/entries/00000000-0000-4000-8000-000000000000`, rồi `/.../00000000-0000-4000-8000-000000000000/occurrences`. | `Không thể mở mục này` với `Quay lại danh mục`; không lộ thông tin; `GET` trả `404`. | #70, #71 |

## 8. Kiểm tra bằng quyền quản trị

> Không phải feature của Epic #3. Mục này dùng cổng quản trị (#200, MVP 1D) để kiểm lại quyền sở hữu dữ
> liệu của #19–#23 bằng chính tài khoản `ADMIN`.

Chỉ dùng tài khoản `ADMIN`. Token quản trị chỉ nằm trong bộ nhớ: **không tải lại trang, không gõ URL vào
thanh địa chỉ** trong suốt mục này (tải lại sẽ kết thúc phiên hỗ trợ). Trước khi bắt đầu, ghi lại id
của B1 (`<id B1>`) từ mục 7.6.

| # | Bước | Kỳ vọng | Ticket |
|---|---|---|---|
| 8.1 | Mở `/admin/members`, chọn một thành viên có trạng thái đồng ý hỗ trợ. Nếu Beta không có thành viên nào đã đồng ý, ghi **"Không kiểm được"** cho cả mục 8. | Trang chi tiết thành viên có nút `Xem với tư cách`. Thành viên `Chưa đồng ý` thì nút bị khoá với `Thành viên chưa đồng ý cho hỗ trợ truy cập dữ liệu.` | #71 |
| 8.2 | Bấm `Xem với tư cách`, nhập lý do `Kiểm tra báo cáo dòng tiền tháng 12/2026`, bấm `Bắt đầu xem`. | Banner `Bạn đang xem với tư cách <tên thành viên> · còn 30 phút · Thoát` trên mọi màn thành viên. | #71 |
| 8.3 | Bấm menu **Dòng tiền**, rồi `Báo cáo tháng`, `Dự báo 3 tháng`, và **Nhận định** → `Sức khỏe tài chính`. | Chỉ thấy dữ liệu của thành viên (hoặc trạng thái trống của họ); không có bản ghi nào của B1–B4, không thấy số `180.000.000 ₫` / `92.000.000 ₫` của `ADMIN` (trừ khi thành viên tình cờ có đúng số đó — đối chiếu id trong Network). | #71, #77, #80, #83 |
| 8.4 | Trong DevTools → Network, chuột phải một request `GET /api/v1/cash-flow-entries` → **Copy as fetch**, dán vào Console, sửa URL thành `/api/v1/cash-flow-entries/<id B1>`, chạy. | Trả `404` (không phải `403`, không lộ dữ liệu của `ADMIN`). | #71 |
| 8.5 | Bấm **Thêm chi phí**, điền `1.500.000` VND, `Y tế`, `Một lần`, `15/12/2026`, bấm **Lưu bản ghi**. | Toast `Phiên hỗ trợ chỉ cho phép xem. Thay đổi chưa được lưu.`; không có bản ghi mới ở thành viên. | #71 |
| 8.6 | Bấm `Thoát` trên banner. | Về `/admin/members/<id thành viên>`. Mở lại app thành viên: dữ liệu của `ADMIN` (B1–B4) hiện đúng như trước. | #71 |

## 9. Tiêu chí cấp Epic (#3)

| # | Kiểm tra | Kỳ vọng |
|---|---|---|
| 9.1 | Tổng hợp 1.2–1.3, 2.7, 2.13, 3.8 | Ghi được thu nhập và chi phí một lần lẫn định kỳ (hằng tháng / quý / năm), VND và USD, có ngày bắt đầu, ngày kết thúc tùy chọn, liên kết tài sản hoặc công nợ, ghi chú. |
| 9.2 | Tổng hợp 1.4, 2.9, 4.2–4.5, 4.11 | Tổng tháng khớp từng bản ghi: tổng các dòng `occurrences` bằng `totals`; tỷ lệ cơ cấu cộng đúng 100%; UI khớp API. |
| 9.3 | Tổng hợp 5.2, 5.6–5.8 | Dự báo chỉ dùng bản ghi định kỳ và lịch công nợ đang hiển thị; không đếm khoản vay hai lần. |
| 9.4 | Tổng hợp 5.5, 5.7 | Mọi số dự báo truy được tới bản ghi hoặc công nợ nguồn. |
| 9.5 | Tổng hợp 4.7 | Thu nhập thụ động có liên kết hiển thị dưới đúng tài sản (`Danh mục cổ phiếu HOSE`). |
| 9.6 | Tổng hợp 6.2–6.10 | Năm chỉ số và sáu quy tắc có giá trị, ngưỡng, cách tính, nguồn; thiếu dữ liệu thì nói rõ, không hiện 0; không lời hứa hẹn. |
| 9.7 | Lặp 1.4, 2.8, 3.2, 4.4, 5.2, 6.2 ở 360px | Không cuộn ngang; bố cục một cột; bộ lọc mở bằng `Bộ lọc` (bottom sheet); điều hướng giữ nguyên tên và thứ tự. |
| 9.8 | Rà điều hướng và các màn trên | Không có tính năng Phase 2: không nhập/xuất Excel/CSV, không tự lấy tỷ giá, không đồng bộ ngân hàng, không upload tài liệu/OCR, không Household, không chat AI, không phân tích kịch bản. |

## Dọn dữ liệu

| # | Bước | Kỳ vọng |
|---|---|---|
| D.1 | Kiểm tra T1 `Cổ tức tiền mặt VNM`, T2 `Khám sức khỏe định kỳ`, T3 `Phí gửi xe chung cư` đã bị xoá ở 2.12, 3.10, 4.12; xoá nốt nếu còn. | Danh mục chỉ còn B1–B4. |
| D.2 | Nếu còn chạy `e2e-scenarios-261210-epic-4-goals-advisor.md`: **giữ** B1–B4 (file đó dùng mục "1. Bộ dữ liệu chuẩn B — dòng tiền"). Nếu không: xoá lần lượt B1–B4 từ chi tiết bản ghi → `Xóa bản ghi`. | Màn **Dòng tiền** về `Chưa có dòng tiền`; khoản vay `Vay mua nhà Vietcombank` vẫn còn (xoá bản ghi dòng tiền không ảnh hưởng công nợ). |
| D.3 | Bộ dữ liệu chuẩn A thuộc file Epic 2: dọn theo mục dọn dữ liệu của file đó, không xoá ở đây. | — |
