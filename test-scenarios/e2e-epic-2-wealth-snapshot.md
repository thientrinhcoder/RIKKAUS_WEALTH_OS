# Kịch bản nghiệm thu E2E — Epic #2 MVP 1A Wealth Snapshot

Áp dụng cho `main` từ `5c8a7fd`. Mỗi bước ghi **Đạt/Không đạt**, chụp màn hình ở 360px và 1440px,
và đối chiếu số trên màn hình với phản hồi API tương ứng (DevTools → Network). Lỗi tìm thấy thì post
bug vào ticket ghi ở cột "Ticket" (ticket Frontend cho lỗi giao diện, ticket Backend khi phản hồi API
sai).

Phạm vi: #12 Hồ sơ & tỷ giá, #13 Danh mục tài sản, #14 Chi tiết theo loại tài sản, #15 Lịch sử định giá,
#16 Công nợ, #17 Wealth Snapshot, #18 Nhận định; kèm tìm kiếm/bộ lọc (#100/#101) và xoá an toàn
(#103/#104) ở các màn này. Onboarding (#94) chưa có giao diện trên `main` nên không nằm trong file này.

## Tổng quan Epic #2 — MVP 1A Wealth Snapshot

**Mục tiêu:** người dùng nhập tài sản và công nợ của mình, rồi hiểu ngay tài sản ròng và cơ cấu tài sản
hiện tại, tất cả quy về VND.

**Trong phạm vi:**
- Hồ sơ cá nhân cơ bản và một tỷ giá USD/VND do người dùng tự nhập. Tiền báo cáo là VND, chỉ nhận VND và
  USD.
- Danh mục tài sản 11 loại, với trường chi tiết riêng cho từng loại và lịch sử định giá chỉ thêm, không
  sửa hay xoá.
- Danh mục công nợ 6 loại, gồm lịch trả và tài sản bảo đảm.
- Màn Tổng quan với KPI và biểu đồ, cùng 6 luật nhận định có giải thích.
- Mọi giá và giá trị đều nhập tay. Mỗi tài khoản chỉ thấy dữ liệu của chính mình.

**Ngoài phạm vi:** giá thị trường hay đồng bộ ngân hàng tự động, AI/LLM, upload tài liệu/OCR,
Household/Family Office, chia sẻ dữ liệu giữa thành viên, tiền tệ khác ngoài VND/USD.

**Tiêu chí nghiệm thu cấp Epic:**
- Người dùng mới tự hoàn thành snapshot đầu tiên.
- Tài sản USD và VND hợp nhất đúng về VND.
- Tài sản ròng bằng tài sản quy đổi trừ công nợ quy đổi.
- Biểu đồ khớp với bản ghi gốc.
- Sửa giá trị tài sản thêm lịch sử mà không mất giá trị cũ.
- Không truy cập được dữ liệu người khác.
- Hiểu được vì sao mỗi nhận định xuất hiện.

| Feature | Làm gì (tóm tắt) | Mục kịch bản |
|---|---|---|
| #12 Hồ sơ & tỷ giá | Hồ sơ cơ bản, tỷ giá USD/VND kèm ngày áp dụng | 2 |
| #13 Danh mục tài sản & CRUD | Tạo/xem/sửa/xoá tài sản qua form chung | 1, 3 |
| #14 Chi tiết theo loại tài sản | Trường riêng cho tiền gửi, chứng khoán, quỹ, trái phiếu… | 4 |
| #15 Lịch sử định giá chỉ-thêm | Mỗi lần đổi giá trị tạo một bản ghi định giá mới | 5 |
| #16 Công nợ, lịch trả & tài sản bảo đảm | Quản lý khoản nợ, lịch trả, liên kết tài sản bảo đảm | 1, 6 |
| #17 Wealth Snapshot dashboard | KPI và biểu đồ tổng hợp trên Tổng quan | 7 |
| #18 Nhận định giải thích được | 6 luật cảnh báo kèm chỉ số, ngưỡng, nguồn | 8 |

Mục 9 và 10 kiểm tra quyền sở hữu xuyên suốt các feature. Mục 10 dùng chức năng quản trị (#200, thuộc
MVP 1D), không phải feature của Epic này.

## 0. Chuẩn bị

| # | Bước | Kỳ vọng |
|---|---|---|
| 0.1 | Mở Chrome, vào `https://beta.rikkaus.capital`. Mở DevTools, tab Network bật **Preserve log**; dùng Device toolbar để chuyển 360px ↔ 1440px. | Trang đăng nhập hiện. Web build và API cùng origin: mọi request đi tới `https://beta.rikkaus.capital/api/v1/...`. |
| 0.2 | Đăng nhập bằng Google với tài khoản quản trị (gọi là `ADMIN`). | Vào được ứng dụng thành viên. Nếu `ADMIN` chưa khai báo tỷ giá, panel đăng nhập có nút **Thiết lập tỷ giá USD/VND**; nếu đã có thì nút **Mở Tổng quan**. |
| 0.3 | Ghi nhớ: Beta **không** có đăng nhập phát triển và **không** có script fixture (`load-baseline.sh`). Mọi dữ liệu nhập tay qua giao diện và **được lưu lại trên Beta**. | — |
| 0.4 | Kiểm tra dữ liệu sẵn có của `ADMIN` ở **Tài sản & Nợ** (cả hai tab). Nếu còn bản ghi từ lần chạy trước, xoá theo mục 12. Nếu là dữ liệu thật cần giữ, dừng lại và báo PO (tổng ở mục 1 sẽ không khớp). | Tab Tài sản và tab Công nợ trống trước khi nhập mục 1. Tỷ giá không xoá được (API không có route xoá), sẽ được ghi đè ở 1.1. |
| 0.5 | Quy ước ngày: D = ngày chạy, mặc định **10/12/2026** (giờ Asia/Saigon). Mọi ngày dưới đây tính từ D; **chạy ngày khác thì tính lại theo ngày chạy**. | D−1 = 09/12/2026, D−2 = 08/12/2026, D−3 = 07/12/2026, D−5 = 05/12/2026, D−6 = 04/12/2026, D−40 = 31/10/2026, D−75 = 26/09/2026, D+12 = 22/12/2026, D+30 = 09/01/2027, D+31 = 10/01/2027, D+40 = 19/01/2027. |
| 0.6 | Quy ước tên: bản ghi tạm thời có hậu tố ` (E2E)` và được xoá ngay trong mục tạo ra nó. Bộ dữ liệu A (mục 1) giữ nguyên đến mục 12. | Sau mỗi mục, tổng trên **Tổng quan** quay lại số chuẩn của mục 1. |
| 0.7 | Cách giả lập lỗi API (không tắt được API trên Beta): DevTools → Network → chuột phải một request → **Block request URL**, sửa mẫu thành `*/api/v1/<đường dẫn>*`, rồi tải lại trang. Bỏ chặn rồi bấm **Thử lại**. Chế độ **Offline** chỉ dùng khi không tải lại trang (tải lại lúc Offline thì trình duyệt không lấy được cả HTML). | Không chặn `*/api/v1/*` toàn bộ: request làm mới phiên cũng bị chặn và app sẽ về màn đăng nhập. |
| 0.8 | Cách gọi API có token khi cần: Network → chuột phải một request `api/v1` → **Copy → Copy as fetch**, dán vào Console, sửa URL/method rồi chạy, đọc `status`. | Dùng ở 5.6, 10.6. |

## 1. Bộ dữ liệu chuẩn A — tỷ giá, tài sản, nợ

Tái tạo bằng tay phần tỷ giá, tài sản và công nợ của `services/api/fixtures/load-baseline.sh` (tên,
số tiền, ngày, thanh khoản lấy đúng từ script). Phần dòng tiền và mục tiêu của script thuộc file Epic 3
và Epic 4. Ngày tính lại theo ngày chạy (bảng 0.5).

| # | Bước | Kỳ vọng | Ticket |
|---|---|---|---|
| 1.1 | Bấm avatar trên thanh trên → **Hồ sơ & cài đặt** → **Tỷ giá USD/VND** → **Thiết lập tỷ giá** (hoặc **Chỉnh sửa tỷ giá**). Nhập `Tỷ giá quy đổi (VND cho 1 USD)` = `25.100`, `Ngày áp dụng` = `12/09/2026`, bấm **Lưu tỷ giá**. | Toast `Đã lưu tỷ giá.` và khối `Đã lưu tỷ giá. Đang sử dụng: Tỷ giá 25.100 VND/USD · hiệu lực 12/09/2026.` `PUT /api/v1/settings/exchange-rate` 200 với `usdToVndRate` 25100, `effectiveDate` `2026-09-12`. Trạng thái `Cần cập nhật` (ngày áp dụng đã quá 5 ngày). | #49 / #50 |
| 1.2 | **Thêm** → **Tài sản** → **Tài khoản ngân hàng**. `Tên tài sản` `Tài khoản thanh toán Vietcombank`, `Giá trị hiện tại` `650.000.000`, `Tiền tệ` VND, `Ngày định giá` 08/12/2026 (D−2), `Thanh khoản` Cao, `Tổ chức hoặc nơi lưu giữ` `Vietcombank`. Bấm **Lưu tài sản**. | Toast `Đã lưu tài sản “Tài khoản thanh toán Vietcombank”. Giá trị báo cáo đã được ghi nhận.` `POST /api/v1/assets` 201, `category` `BANK_ACCOUNT`, `liquidity` `HIGH`. | #52 / #53 |
| 1.3 | **Tiền gửi có kỳ hạn**: `Tiền gửi kỳ hạn 12 tháng`, `1.200.000.000`, VND, 04/12/2026 (D−6), Thanh khoản Trung bình, `Lãi suất hoặc lợi suất dự kiến (%)` `5,2`, Tổ chức `Techcombank`, Ghi chú `Đáo hạn tự động, lãi nhập gốc.` (để trống Kỳ hạn gửi, Ngày đáo hạn). | 201, `TERM_DEPOSIT`, `MEDIUM`, `interestRate` 5.2. | #55 / #56 |
| 1.4 | **Chứng khoán niêm yết**: `Danh mục cổ phiếu HOSE`, `2.150.000.000`, VND, 09/12/2026 (D−1), Thanh khoản Cao, Tổ chức `Chứng khoán SSI`. | 201, `LISTED_SECURITIES`, `HIGH`. | #52 |
| 1.5 | **Bất động sản**: `Căn hộ Thảo Điền`, `7.500.000.000`, VND, `Ngày định giá` **26/09/2026 (D−75)**, Thanh khoản Thấp, `Giá mua hoặc giá vốn` `5.200.000.000`, `Ngày mua` 20/09/2021, Ghi chú `Định giá theo môi giới, cần cập nhật.` | 201, `REAL_ESTATE`, `LOW`. Form nhận ngày định giá trong quá khứ (chỉ chặn ngày sau hôm nay), nên trường hợp **định giá cũ** tạo được qua UI. Form Bất động sản không có trường Tổ chức nên `Thành phố Thủ Đức` của script không nhập; không ảnh hưởng số liệu. | #52 / #55 |
| 1.6 | **Tài khoản ngân hàng**: `Tiền gửi USD`, `Tiền tệ` USD, `Giá trị hiện tại` `20.000`, 07/12/2026 (D−3), Thanh khoản Cao, Tổ chức `HSBC Việt Nam`. | Helper dưới giá trị: `Giá trị báo cáo sẽ quy đổi theo Tỷ giá 25.100 VND/USD · hiệu lực 12/09/2026.` Body POST có `currentValue` 20000, `currency` `USD`, `usdToVndRate` 25100, `rateEffectiveDate` `2026-09-12`; phản hồi giữ nguyên `20000.00` USD (API không quy đổi). | #52 / #53 |
| 1.7 | **Thêm** → **Công nợ** → **Vay ngân hàng** → **Tiếp tục**. `Tên công nợ` `Vay mua nhà Vietcombank`, `Dư nợ hiện tại` `1.500.000.000`, VND, `Lãi suất danh nghĩa hằng năm` `8,5`, `Ngày bắt đầu` 20/09/2021, `Ngày đáo hạn` 20/09/2041, `Khoản thanh toán định kỳ` `18.750.000`, `Tần suất` Hằng tháng, `Ngày thanh toán tiếp theo` **22/12/2026 (D+12)**, **Chọn tài sản bảo đảm** → `Căn hộ Thảo Điền`. Bấm **Lưu công nợ**. | Toast `Đã lưu công nợ “Vay mua nhà Vietcombank”. Dư nợ, lịch và tài sản bảo đảm đã được ghi nhận.`, mở chi tiết công nợ. `POST /api/v1/liabilities` 201, `collateralAssetId` = id căn hộ. | #61 / #62 |
| 1.8 | **Dư nợ thẻ tín dụng** → Tiếp tục: `Thẻ tín dụng Techcombank Visa`, `32.000.000`, VND, tick `Ngày đáo hạn không áp dụng` và `Lịch định kỳ không áp dụng`, `Ngày thanh toán tiếp theo` **19/01/2027 (D+40)**. | 201, `CREDIT_CARD_BALANCE`, không có khoản định kỳ, không có ngày đáo hạn. | #61 |
| 1.9 | Mở **Tổng quan**, đối chiếu với `GET /api/v1/wealth-snapshot`. | Tổng tài sản **12.002.000.000 ₫**, Tổng công nợ **1.532.000.000 ₫**, Tài sản ròng **10.470.000.000 ₫**. API: `kpis.totalAssets.amountVnd` `12002000000.00`, `kpis.totalLiabilities.amountVnd` `1532000000.00`, `kpis.netWorth` `10470000000.00`, `kpis.debtToAssetRatio` `0.127645`, `kpis.liquidAssets.amountVnd` `3302000000.00`, `complete` true. 20.000 USD × 25.100 = 502.000.000 ₫. | #64 / #65 |
| 1.10 | Mở **Nhận định**, đối chiếu `GET /api/v1/wealth-snapshot/insights`. | Định giá cũ: căn hộ 75 ngày (> 30). Khoản trả sắp tới: vay mua nhà sau 12 ngày (≤ 30); thẻ Visa (40 ngày) không tính. Tỷ giá cũ: 89 ngày (> 5). Tập trung: bất động sản 62,5% (> 50%). Bộ dữ liệu A sẵn sàng; các file Epic 3/4 dùng lại mục này. | #67 / #68 |

## 2. Hồ sơ & tỷ giá (#12 / #49)

> **Feature này làm gì:** người dùng xem và sửa hồ sơ cơ bản, rồi khai báo một tỷ giá USD/VND kèm ngày
> áp dụng. Mọi số USD trên báo cáo được quy về VND bằng tỷ giá này, và ngày cập nhật tỷ giá luôn hiển thị.
>
> **Phạm vi:** chỉ VND (tiền báo cáo) và USD. Tỷ giá do người dùng nhập. Người dùng không đọc hay sửa được
> cài đặt của người khác. Màn hình: `/settings`, `/settings/profile`, `/settings/exchange-rate`.
>
> **Ngoài phạm vi:** lấy tỷ giá tự động, thêm đồng tiền khác.

| # | Bước | Kỳ vọng | Ticket |
|---|---|---|---|
| 2.1 | Bấm avatar → **Hồ sơ & cài đặt** (`/settings`). | Mô tả `Thông tin dùng để cá nhân hóa và quy đổi báo cáo.` Các dòng: **Hồ sơ cá nhân** (tên hiển thị, `Email chỉ đọc`), **Tỷ giá USD/VND** (`Tỷ giá 25.100 VND/USD · hiệu lực 12/09/2026`, `Cần cập nhật · VND là tiền tệ báo cáo`), **Truy cập hỗ trợ**; mục Phiên đăng nhập có nút **Đăng xuất**. | #49 |
| 2.2 | Mở **Hồ sơ cá nhân**. Ghi lại tên hiện tại. | `Tên hiển thị` sửa được; `Email tài khoản` chỉ đọc, đúng email Google của `ADMIN`, helper nói không chỉnh sửa tại đây. Khớp `GET /api/v1/profile`. | #49 / #50 |
| 2.3 | Xoá trống tên, bấm **Lưu hồ sơ**; rồi nhập 121 ký tự. | Lỗi tại trường: `Nhập tên hiển thị để tiếp tục.` / `Tên hiển thị tối đa 120 ký tự.` Không có `PUT /api/v1/profile`. | #49 |
| 2.4 | Đổi tên thành `Nhà đầu tư kiểm thử`, lưu. Sau đó đổi lại tên ban đầu, lưu. | Toast `Đã lưu hồ sơ.`; dòng Hồ sơ cá nhân ở hub cập nhật ngay, không cần tải lại. `PUT /api/v1/profile` 200. | #49 / #50 |
| 2.5 | Gõ tên mới rồi bấm quay lại mà chưa lưu. | Hộp `Giữ thay đổi chưa lưu?` với **Tiếp tục chỉnh sửa** và **Bỏ thay đổi**; Bỏ thay đổi thì tên giữ như cũ. | #49 |
| 2.6 | Mở **Tỷ giá USD/VND** (`/settings/exchange-rate`). | Thẻ `Tỷ giá đang sử dụng`, `Tiền tệ báo cáo: VND`, `Ngày áp dụng do bạn khai báo` 12/09/2026, `Hệ thống ghi nhận lần lưu gần nhất` (thời điểm lưu ở 1.1), trạng thái `Cần cập nhật` và khối `Tỷ giá cần được cập nhật. Ngày áp dụng đã quá 5 ngày theo ngưỡng tham chiếu của hệ thống…`. Không có ô chọn tiền tệ ở đâu cả. | #49 / #50 |
| 2.7 | **Chỉnh sửa tỷ giá**, thử lần lượt: tỷ giá trống; `0`; `25.100,1234567`; ngày áp dụng trống; ngày 11/12/2026 (D+1). | `Nhập tỷ giá để tiếp tục.` / `Nhập tỷ giá hợp lệ lớn hơn 0.` / `Tỷ giá có tối đa 6 chữ số thập phân.` / `Chọn ngày áp dụng để tiếp tục.` / `Ngày áp dụng không được sau hôm nay.` Không gửi `PUT`. | #49 |
| 2.8 | Nhập `25.400`, ngày 10/12/2026 (D), bấm **Lưu tỷ giá** hai lần liên tiếp thật nhanh. | Chỉ một `PUT /api/v1/settings/exchange-rate`. Trạng thái `Đang sử dụng`, khối Cần cập nhật biến mất. | #49 |
| 2.9 | Mở **Tổng quan** và **Tài sản & Nợ**. | Tiền gửi USD hiện **508.000.000 ₫** (20.000 × 25.400), Tổng tài sản **12.008.000.000 ₫**, Tài sản ròng **10.476.000.000 ₫**; Tổng công nợ vẫn 1.532.000.000 ₫. Nhận định `Tỷ giá USD/VND vẫn còn mới` chuyển sang Đang ổn. Chi tiết `Tiền gửi USD` vẫn hiện 502.000.000 ₫ vì chi tiết tài sản quy đổi theo tỷ giá đã lưu cùng lần định giá, còn danh sách và Tổng quan dùng tỷ giá cài đặt (theo thiết kế). | #49 / #64 |
| 2.10 | Đặt lại `25.100`, ngày 12/09/2026, lưu. | Mọi số quay về mục 1.9; trạng thái `Cần cập nhật`. | #49 |
| 2.11 | Chặn `*/api/v1/settings/exchange-rate*`, tải lại `/settings/exchange-rate`. Bỏ chặn, bấm **Thử lại**. | Trạng thái lỗi `Không tải được tỷ giá USD/VND. …`, dòng `Tỷ giá đã lưu không bị thay đổi.`, nút **Thử lại** và **Quay lại**. Thử lại hiện tỷ giá. | #49 |
| 2.12 | Mở form chỉnh sửa (giữ 25.100 / 12/09/2026), chặn lại URL trên, bấm **Lưu tỷ giá**. Bỏ chặn, bấm **Thử lại** trong khối lỗi. | `Chưa lưu được tỷ giá. …` và `Tỷ giá và ngày áp dụng bạn vừa nhập vẫn được giữ trong biểu mẫu.`; Thử lại lưu thành công. | #49 |

## 3. Danh mục tài sản & CRUD (#13 / #52)

> **Feature này làm gì:** người dùng tạo, xem, sửa và xoá tài sản qua một form chung ngắn, phần nâng cao
> mở dần khi cần.
>
> **Phạm vi:**
> - Đủ 11 loại: tiền mặt, tài khoản ngân hàng, tiền gửi có kỳ hạn, chứng khoán niêm yết, trái phiếu, quỹ
>   đầu tư, bất động sản, vốn góp doanh nghiệp tư nhân, phương tiện hoặc tài sản giá trị, đồ sưu tầm, tài
>   sản khác.
> - Trường bắt buộc: tên, loại, giá trị hiện tại, tiền tệ, ngày định giá, thanh khoản (cao/trung
>   bình/thấp). Trường tuỳ chọn: giá vốn, ngày mua, số lượng, tổ chức hoặc nơi lưu giữ, ghi chú.
> - Có tìm kiếm/bộ lọc (#101) và xoá an toàn khi tài sản có bản ghi liên kết (#104).
> - Màn hình: `/holdings`, `/holdings/new-asset`, `/holdings/<id>`, `/holdings/<id>/edit`.
>
> **Ngoài phạm vi:** đồng bộ ngân hàng/công ty chứng khoán, giá thị trường tự động, nhập Excel/CSV, tài sản nhiều chủ sở hữu.

| # | Bước | Kỳ vọng | Ticket |
|---|---|---|---|
| 3.1 | Mở **Tài sản & Nợ** → tab **Tài sản** (`/holdings`). Đối chiếu `GET /api/v1/assets`. | `Tổng giá trị báo cáo` 12.002.000.000 ₫, `5 tài sản`. Nhóm có tổng phụ và tỷ trọng: Tiền và tương đương tiền 2.352.000.000 ₫ (19,6%), Đầu tư tài chính 2.150.000.000 ₫ (17,9%), Bất động sản 7.500.000.000 ₫ (62,5%). Dòng Tiền gửi USD: 502.000.000 ₫ kèm `Giá trị gốc 20.000 USD`. API trả 5 bản ghi, USD giữ `20000.00`. | #52 / #53 |
| 3.2 | **Thêm** → **Tài sản**. | Màn `Chọn danh mục tài sản`, `Không có lựa chọn mặc định. Chọn loại trước khi tiếp tục. 11 danh mục trong 5 nhóm.` Mỗi thẻ có ví dụ (vd. `Ví dụ: danh mục cổ phiếu HOSE`). | #52 |
| 3.3 | Chọn **Tiền mặt**, bấm **Lưu tài sản** khi form trống. | Lỗi tại trường: `Nhập tên tài sản để tiếp tục.`, `Nhập giá trị lớn hơn 0.`, `Chọn VND hoặc USD.`, `Chọn ngày định giá.`, `Chọn mức thanh khoản phù hợp.` Không có `POST`. | #52 |
| 3.4 | Nhập tên 121 ký tự; giá trị `0`; ngày định giá 11/12/2026 (D+1). | `Tên tài sản tối đa 120 ký tự.` / `Nhập giá trị lớn hơn 0.` / `Ngày định giá không được sau hôm nay.` | #52 |
| 3.5 | Nhập hợp lệ `Tiền mặt dự phòng (E2E)`, `148.000.000`, VND, D, Thanh khoản Cao. Bấm **Lưu tài sản** hai lần thật nhanh. | Chỉ một `POST /api/v1/assets` 201; về danh sách, bản ghi hiện ngay: `6 tài sản`, tổng 12.150.000.000 ₫. **Tổng quan** cũng hiện 12.150.000.000 ₫ ngay, không cần tải lại. | #52 / #64 |
| 3.6 | Mở bản ghi → **Sửa thông tin**. | Danh mục, Tiền tệ, Giá trị hiện tại, Ngày định giá chỉ đọc (`Chỉ đọc. Giá trị mới được ghi bằng một lần định giá mới, không sửa ở đây.`). | #52 / #58 |
| 3.7 | Đổi tên `Tiền mặt dự phòng tại nhà (E2E)`, thanh khoản Trung bình, **Lưu thông tin**. | Toast `Đã lưu thông tin chung. Giá trị hiện tại không thay đổi.`; danh sách và chi tiết cập nhật ngay; giá trị vẫn 148.000.000 ₫. `PUT /api/v1/assets/<id>` 200. | #52 / #53 |
| 3.8 | Vào Sửa thông tin, đổi tên rồi bấm **Hủy**. | `Giữ thay đổi chưa lưu?` / `Các thay đổi chưa được lưu. Nếu rời đi, thông tin sẽ giữ như trước khi sửa.` | #52 |
| 3.9 | Ô tìm kiếm `Tìm theo tên, tổ chức hoặc ghi chú`: gõ `thao dien`; rồi `VIETCOMBANK`; rồi `khong co tai san nay`. | `thao dien` → chỉ `Căn hộ Thảo Điền`, `1 tài sản khớp tìm kiếm` (bỏ dấu, không phân biệt hoa thường). `VIETCOMBANK` → Tài khoản thanh toán Vietcombank. Không khớp → `Không tìm thấy tài sản` với nút **Xóa từ khóa và bộ lọc**. URL có `?q=`; `GET /api/v1/assets?q=...`. | #100 / #101 |
| 3.10 | **Bộ lọc và sắp xếp**: Tiền tệ USD; rồi thêm Thanh khoản Cao; Sắp xếp `Tên A–Z`. | Chip `Tiền tệ: USD` → 1 tài sản. Bỏ USD, chọn Thanh khoản Cao → 3 tài sản (Vietcombank, HOSE, Tiền gửi USD). Nút hiện `Bộ lọc (n)`. Mở thẳng `/holdings?currency=USD` giữ đúng bộ lọc. | #100 / #101 |
| 3.11 | Mở `Căn hộ Thảo Điền` → **Xóa tài sản**, đọc hộp xác nhận rồi bấm **Hủy**. | Tiêu đề `Xóa tài sản này?`; nội dung: `“Căn hộ Thảo Điền” sẽ bị xóa khỏi danh mục tài sản. Không thể hoàn tác.`, `1 bản ghi định giá của tài sản này cũng bị xóa.`, `1 khoản nợ sẽ không còn tài sản đảm bảo này: Vay mua nhà Vietcombank.`, `Các bản ghi liên kết vẫn được giữ, chỉ bỏ liên kết.` `GET /api/v1/assets/<id>/deletion-impact` 200, `confirmationRequired` true. Hủy: không có `DELETE`, căn hộ còn nguyên. | #103 / #104 |
| 3.12 | Mở `Tiền mặt dự phòng tại nhà (E2E)` ở tab A. Ở tab B xoá chính nó (**Xóa tài sản** → **Xóa tài sản**). Quay lại tab A bấm **Xóa tài sản**. | Tab B: hộp xác nhận chỉ có câu `Không thể hoàn tác` và `1 bản ghi định giá…`; `DELETE` 204; toast `Đã xóa tài sản “Tiền mặt dự phòng tại nhà (E2E)”.`, danh sách bỏ dòng ngay. Tab A: toast `Tài sản “Tiền mặt dự phòng tại nhà (E2E)” không còn trong danh mục.` và về danh sách. Tổng về 12.002.000.000 ₫. | #103 |
| 3.13 | Chặn `*/api/v1/assets*`, tải lại `/holdings?q=thao`. Bỏ chặn, **Thử lại**. | `Không thể tải danh mục tài sản`, dòng `Từ khóa và bộ lọc hiện tại được giữ nguyên.`, **Thử lại** và **Quay lại Tổng quan**; ô tìm kiếm vẫn là `thao`. Thử lại hiện danh sách. | #52 |

## 4. Chi tiết theo loại tài sản (#14 / #55)

> **Feature này làm gì:** người dùng bổ sung thông tin riêng của từng loại tài sản mà form chung không trở
> nên nặng nề.
>
> **Phạm vi:**
> - Trường chi tiết chỉ hiện với loại phù hợp. Ví dụ: tiền gửi có kỳ hạn có lãi suất và kỳ hạn; chứng
>   khoán, quỹ, trái phiếu có mã, số lượng, giá vốn và giá hiện tại mỗi đơn vị, lãi suất hoặc lợi suất dự
>   kiến.
> - Mọi trường chi tiết đều tuỳ chọn. Bỏ trống vẫn hợp lệ.
> - Sửa các trường này không làm đổi giá trị hiện tại; giá trị chỉ đổi qua lịch sử định giá (#15).
>
> **Ngoài phạm vi:** lấy giá thị trường, tự tính lãi/lỗ.

| # | Bước | Kỳ vọng | Ticket |
|---|---|---|---|
| 4.1 | **Thêm → Tài sản**, lần lượt mở form từng danh mục rồi **Hủy**: Tiền mặt, Tài khoản ngân hàng, Tiền gửi có kỳ hạn, Chứng khoán niêm yết, Trái phiếu, Quỹ đầu tư, Bất động sản. | Tiền mặt: không có trường chi tiết, tuỳ chọn chỉ Ghi chú. Tài khoản ngân hàng: Tổ chức, Ghi chú. Tiền gửi có kỳ hạn: `Lãi suất hoặc lợi suất dự kiến (%)`, `Kỳ hạn gửi`, `Ngày đáo hạn`. Chứng khoán niêm yết và Quỹ đầu tư: `Mã hoặc mã công cụ`, `Số lượng`, `Giá vốn mỗi đơn vị`, `Giá hiện tại mỗi đơn vị`, **không** có lãi suất. Trái phiếu: 4 trường trên + lãi suất. Bất động sản: Giá mua, Ngày mua, Ghi chú; không có Tổ chức. | #55 |
| 4.2 | Ở form Tiền gửi có kỳ hạn: lãi suất `100,01`; `-1`; `6,25001`; Kỳ hạn gửi `0`; Ngày mua 10/12/2026 và Ngày đáo hạn 01/12/2026. | `Lãi suất tối đa 100%.` / `Lãi suất không được âm.` / `Lãi suất tối đa 4 chữ số thập phân.` / `Kỳ hạn gửi là số tháng nguyên, từ 1 đến 600.` / `Ngày đáo hạn không được trước ngày mua (ngày gửi).` | #55 |
| 4.3 | Ở form Chứng khoán niêm yết: mã 33 ký tự; Số lượng `0`. | `Mã tối đa 32 ký tự.` / `Số lượng phải lớn hơn 0.` | #55 |
| 4.4 | Tạo **Chứng khoán niêm yết** `Cổ phiếu FPT (E2E)`: Giá trị `120.000.000`, VND, D, Cao, Mã `FPT`, Số lượng `1.000`, Giá vốn mỗi đơn vị `98.000`, Giá hiện tại mỗi đơn vị `120.500`, Tổ chức `Chứng khoán SSI`. | 201 với `symbol` `FPT`, `quantity` 1000, `costPerUnit` 98000, `currentPricePerUnit` 120500. Giá trị lưu **120.000.000 ₫**, không tự tính 1.000 × 120.500 = 120.500.000 ₫ (hệ thống không suy ra giá trị, không lấy giá thị trường). | #55 / #56 |
| 4.5 | Mở chi tiết tài sản này. | Thẻ thông tin hiện các dòng Mã, Số lượng, Giá vốn mỗi đơn vị, Giá hiện tại mỗi đơn vị đúng số đã nhập; không có dòng lãi suất, không có lãi/lỗ tính sẵn. | #55 |
| 4.6 | **Sửa thông tin**, đổi Giá hiện tại mỗi đơn vị thành `125.000`, lưu. Mở **Xem tất cả** lịch sử định giá. | Toast `Đã lưu thông tin chung. Giá trị hiện tại không thay đổi.`; giá trị vẫn 120.000.000 ₫; lịch sử vẫn `1 bản ghi`. | #55 / #59 |
| 4.7 | Xoá `Cổ phiếu FPT (E2E)`. | Hộp xác nhận `Không thể hoàn tác`, `1 bản ghi định giá…`; xoá xong biến mất khỏi danh sách; Tổng quan về 12.002.000.000 ₫. | #52 |

## 5. Lịch sử định giá chỉ-thêm (#15 / #58)

> **Feature này làm gì:** mỗi lần giá trị hiện tại của tài sản thay đổi, hệ thống tạo một bản ghi định giá
> mới. Nhờ vậy có lịch sử để kiểm tra và dùng cho xu hướng sau này.
>
> **Phạm vi:**
> - Mỗi bản ghi giữ giá trị, tiền tệ, ngày hiệu lực, tỷ giá đã dùng (với USD) và ghi chú.
> - Lịch sử không sửa, không xoá được. Bản ghi mới nhất quyết định số trên Tổng quan.
> - Màn hình: `/holdings/<id>/valuations`, `/holdings/<id>/valuations/new`,
>   `/holdings/<id>/valuations/<valuationId>`.
>
> **Ngoài phạm vi:** định giá tự động cho bất động sản, doanh nghiệp tư nhân hay đồ sưu tầm; nhập Excel/CSV.

| # | Bước | Kỳ vọng | Ticket |
|---|---|---|---|
| 5.1 | Tạo **Quỹ đầu tư** `Quỹ mở VinaCapital VEOF (E2E)`: `250.000.000`, VND, `Ngày định giá` 31/10/2026 (D−40), Trung bình, Ngày mua 15/03/2025. Mở **Nhận định**. | Tổng tài sản 12.252.000.000 ₫. Quy tắc định giá cũ đổi thành `2 định giá cần được cập nhật` (căn hộ và quỹ). | #58 / #67 |
| 5.2 | Mở chi tiết quỹ → **Thêm định giá**. | Màn `Thêm định giá`, nhãn `Tạo bản ghi mới`; Tiền tệ chỉ đọc (`Chỉ đọc. Tiền tệ của định giá luôn là tiền tệ của tài sản.`). | #58 |
| 5.3 | Thử: giá trị `0`; ngày 11/12/2026 (D+1); ngày 01/03/2025 (trước ngày mua). | `Nhập giá trị lớn hơn 0.` / `Ngày định giá không được sau hôm nay.` / `Ngày định giá không được trước ngày mua tài sản.` | #58 |
| 5.4 | `Giá trị` `268.400.000`, `Ngày định giá` D, Ghi chú `Cập nhật theo NAV ngày 10/12/2026`, bấm **Lưu định giá** hai lần thật nhanh. | Một `POST /api/v1/assets/<id>/valuations` 201. Toast `Đã thêm định giá 10/12/2026: 268.400.000 ₫. 1 bản ghi trước vẫn được giữ.` Chi tiết, danh sách và Tổng quan cập nhật ngay: tổng 12.270.400.000 ₫. Nhận định định giá cũ trở lại chỉ còn căn hộ. | #58 / #59 |
| 5.5 | Thêm định giá cũ hơn: `255.000.000`, ngày 15/11/2026. | Toast `Đã lưu định giá 15/11/2026 vào lịch sử. Giá trị hiện tại không đổi vì có định giá mới hơn.` Giá trị hiện tại vẫn 268.400.000 ₫. | #58 / #59 |
| 5.6 | Mở **Xem tất cả** (`/holdings/<id>/valuations`), mở từng bản ghi. Dùng cách 0.8 gửi `DELETE` và `PUT` tới `/api/v1/assets/<id>/valuations/<valuationId>`. | `Lịch sử định giá`, `3 bản ghi`: 10/12/2026 `Hiện tại`, 15/11/2026 và 31/10/2026 `Lịch sử`. Màn bản ghi không có nút sửa hay xoá; có khối `Điều chỉnh sẽ tạo bản ghi mới` và câu `Bản ghi đã lưu không thể sửa hay xóa…`. API trả `405` cho cả hai method. | #58 / #59 |
| 5.7 | Ở bản ghi 10/12/2026 bấm **Ghi nhận điều chỉnh**; để trống lý do, bấm **Lưu bản ghi mới**. | URL `/holdings/<id>/valuations/new?corrects=<valuationId>`, tiêu đề `Ghi nhận điều chỉnh`, khối `Bản gốc vẫn còn`. Lỗi `Nhập lý do trước khi lưu.` | #58 |
| 5.8 | `Giá trị đúng` `262.800.000`, ngày D, `Lý do điều chỉnh` `Nhập nhầm NAV, đối chiếu lại sao kê quỹ`, lưu. | Toast `Đã thêm bản ghi điều chỉnh 262.800.000 ₫; giá trị hiện tại đã cập nhật. Bản gốc ngày 10/12/2026 vẫn đọc được.` Lịch sử 4 bản ghi; bản 268.400.000 ₫ gắn `Bản gốc vẫn giữ`, vẫn mở được; mục `Liên kết điều chỉnh` có `Xem bản gốc ngày 10/12/2026`. Tổng quan 12.264.800.000 ₫. | #58 / #59 |
| 5.9 | Mở lại Thêm định giá, gõ giá trị rồi bấm quay lại. | `Giữ thay đổi chưa lưu?` / `Định giá chưa được lưu. Nếu rời đi, nội dung vừa nhập sẽ mất; giá trị hiện tại không thay đổi.` với **Tiếp tục sửa** và **Bỏ thay đổi**. | #58 |
| 5.10 | Xoá quỹ (E2E). | Hộp xác nhận: `… Không thể hoàn tác.` và `4 bản ghi định giá của tài sản này cũng bị xóa.`; không có dòng liên kết; `DELETE` 204 không cần `?confirm=true`. Tổng về 12.002.000.000 ₫. | #103 / #104 |
| 5.11 | Tạo **Tài khoản ngân hàng** `Tài khoản USD Vietcombank (E2E)`: USD, `5.000`, D, Cao. → **Thêm định giá**. | Trường `Tỷ giá USD/VND đã dùng` điền sẵn 25.100 kèm helper `Bản chụp lưu cùng bản ghi. Điền sẵn từ tỷ giá đã khai báo (1 USD = 25.100 VND); sửa nếu bạn dùng tỷ giá khác.`; `Ngày tỷ giá` điền sẵn. | #58 |
| 5.12 | Nhập giá trị `5.200`, đổi tỷ giá thành `25.350`, ngày tỷ giá D, lưu. Mở bản ghi mới. | Xem trước `5.200 USD × 25.350 VND`. Bản ghi: `Tỷ giá đã dùng` `1 USD = 25.350 VND`, `Ngày tỷ giá` 10/12/2026. Chi tiết tài sản: 131.820.000 ₫ (theo tỷ giá của lần định giá); danh sách và Tổng quan: 130.520.000 ₫ (5.200 × 25.100 tỷ giá cài đặt). | #58 / #59 |
| 5.13 | Xoá `Tài khoản USD Vietcombank (E2E)`. | `2 bản ghi định giá…`; tổng về 12.002.000.000 ₫. | #52 |

## 6. Công nợ, lịch trả & tài sản bảo đảm (#16 / #61)

> **Feature này làm gì:** người dùng quản lý các khoản nợ và có thể liên kết mỗi khoản với một tài sản bảo
> đảm thuộc chính mình.
>
> **Phạm vi:**
> - Đủ 6 loại: vay ngân hàng, vay cá nhân, vay ký quỹ, dư nợ thẻ tín dụng, nghĩa vụ bảo lãnh, công nợ
>   khác.
> - Trường: dư nợ hiện tại, tiền tệ, lãi suất, ngày bắt đầu, ngày đáo hạn, số tiền trả định kỳ và tần
>   suất, ngày trả tiếp theo, tài sản bảo đảm, ghi chú.
> - Không liên kết được tài sản của người khác. Có xoá an toàn khi khoản nợ có bản ghi liên kết.
> - Màn hình: `/holdings/liabilities`, `/holdings/new-liability`, `/holdings/liabilities/<id>`,
>   `/holdings/liabilities/<id>/edit`.
>
> **Ngoài phạm vi:** lịch khấu hao chi tiết, đồng bộ với ngân hàng.

| # | Bước | Kỳ vọng | Ticket |
|---|---|---|---|
| 6.1 | **Tài sản & Nợ** → tab **Công nợ** (`/holdings/liabilities`). Đối chiếu `GET /api/v1/liabilities`. | `Tổng công nợ quy đổi` 1.532.000.000 ₫, `2 công nợ`, chip `Trong ngưỡng tham chiếu`. Vay mua nhà: `Thanh toán tiếp theo 22/12/2026`, `Đáo hạn 20/09/2041`; Thẻ Visa: `Thanh toán tiếp theo 19/01/2027`, `Đáo hạn không áp dụng`. | #61 / #62 |
| 6.2 | Mở `Vay mua nhà Vietcombank`. | Mốc đến hạn `Sắp đến kỳ thanh toán`: `Đến kỳ thanh toán sau 12 ngày, ngày 22/12/2026.` Khoản định kỳ `18.750.000 ₫, hằng tháng`. Điều khoản: Lãi suất `8,5%/năm`, Ngày bắt đầu 20/09/2021, Tài sản bảo đảm `Căn hộ Thảo Điền`, Nguồn `Người dùng nhập thủ công`; nhãn `Không có lịch khấu hao`. | #61 |
| 6.3 | Mở `Thẻ tín dụng Techcombank Visa`. | Khoản định kỳ `Không có khoản thanh toán định kỳ cố định`; Ngày đáo hạn `Không áp dụng`. | #61 |
| 6.4 | **Thêm → Công nợ**: bấm Tiếp tục khi chưa chọn; chọn Vay ngân hàng → Tiếp tục → **Lưu công nợ** khi form trống. | `Chọn danh mục công nợ`, 6 danh mục có mô tả; Tiếp tục bị khoá, dòng `Chọn một danh mục để tiếp tục.` Form trống: `Nhập tên công nợ để tiếp tục.`, `Nhập dư nợ lớn hơn 0.`, `Chọn VND hoặc USD.` | #61 |
| 6.5 | Thử: Ngày bắt đầu 01/06/2026 + Ngày đáo hạn 01/01/2026; khoản định kỳ `12.000.000` không chọn tần suất; tần suất Hằng quý không nhập khoản; Ngày đáo hạn 01/06/2027 + Ngày thanh toán tiếp theo 01/07/2027. | `Ngày đáo hạn không được trước ngày bắt đầu.` / `Chọn tần suất cho khoản thanh toán định kỳ.` / `Nhập khoản thanh toán định kỳ đi cùng tần suất.` / `Ngày thanh toán tiếp theo không được sau ngày đáo hạn.` | #61 |
| 6.6 | Làm mới form Vay ngân hàng: `Vay USD HSBC (E2E)`, Tiền tệ USD, Dư nợ `5.000`, để trống tỷ giá, lưu. Rồi nhập `Tỷ giá USD/VND` `25.300`, `Ngày tỷ giá` 20/11/2026, lãi suất `6,2`, khoản định kỳ `1.250` Hằng quý, Ngày thanh toán tiếp theo **05/12/2026 (D−5)**. Bấm **Lưu công nợ** hai lần thật nhanh. | Trống tỷ giá: `Nhập tỷ giá USD/VND lớn hơn 0.`, `Chọn ngày tỷ giá.` Xem trước `5.000 USD × 25.300 = 126.500.000 ₫`. Một `POST` 201 (`usdToVndRate` 25300). Chi tiết: `Dấu vết quy đổi` (Giá trị gốc, Tỷ giá, Ngày tỷ giá 20/11/2026, Giá trị báo cáo 126.500.000 ₫); Mốc đến hạn `Ngày thanh toán đã qua`: `Ngày thanh toán 05/12/2026 đã qua 5 ngày. Nếu đã thanh toán, hãy cập nhật ngày thanh toán tiếp theo.` | #61 / #62 |
| 6.7 | Xem tab Công nợ, **Tổng quan** và **Nhận định**. | `3 công nợ`, `Gồm 1 khoản USD quy đổi theo tỷ giá riêng của từng khoản`, tổng 1.658.500.000 ₫. Tổng quan: Tổng công nợ 1.658.500.000 ₫, Tài sản ròng 10.343.500.000 ₫; Nghĩa vụ sắp tới có khoản 05/12/2026 (mốc đã qua) trước vay mua nhà. Quy tắc khoản trả: nhãn `Quá hạn`, tiêu đề `Một khoản thanh toán đã quá hạn`. Tỷ giá cài đặt 25.100 không được dùng cho công nợ này. | #61 / #64 / #67 |
| 6.8 | **Sửa công nợ**: Ngày thanh toán tiếp theo 09/01/2027 (D+30), **Lưu thay đổi**. Rồi đổi sang 10/01/2027 (D+31). | Toast `Đã lưu thay đổi. Dư nợ, lịch và tài sản bảo đảm đã được cập nhật.` D+30: vẫn trong Nghĩa vụ sắp tới (`upcomingLiabilityDues.windowEnd` `2027-01-09`). D+31: biến mất khỏi Nghĩa vụ sắp tới. | #61 / #65 |
| 6.9 | Tạo tài sản **Phương tiện hoặc tài sản có giá trị** `Vàng miếng SJC 5 lượng (E2E)`, `425.000.000`, VND, D, Trung bình. Mở **Sửa công nợ** của `Vay USD HSBC (E2E)` → **Chọn tài sản bảo đảm**, rồi đóng không chọn. | Bảng chọn chỉ liệt kê tài sản của `ADMIN` (nhãn `Thuộc sở hữu hiện tại`), có `Vàng miếng SJC 5 lượng (E2E)`. | #61 |
| 6.10 | Xoá an toàn khi liên kết thay đổi: tab A mở `Vàng miếng SJC 5 lượng (E2E)` → **Xóa tài sản** (để hộp xác nhận mở). Tab B: sửa `Vay USD HSBC (E2E)`, chọn tài sản bảo đảm là vàng, lưu. Tab A: bấm **Xóa tài sản**. | Hộp ban đầu không có dòng khoản nợ. Sau khi bấm: `DELETE /api/v1/assets/<id>` trả **409** `urn:rikkaus:problem:linked-records`; hộp mới `Liên kết đã thay đổi` có `1 khoản nợ sẽ không còn tài sản đảm bảo này: Vay USD HSBC (E2E).` và nút **Vẫn xóa tài sản**. Bấm → `DELETE …?confirm=true` 204. Tải lại tab B: công nợ còn, Tài sản bảo đảm trống. | #103 / #104 |
| 6.11 | Tìm `visa`; lọc Tiền tệ USD; bấm **Xóa từ khóa và bộ lọc**. | `visa` → `Thẻ tín dụng Techcombank Visa`; USD → chỉ `Vay USD HSBC (E2E)`, chip `Tiền tệ: USD`; xoá bộ lọc → đủ 3. | #100 / #101 |
| 6.12 | Xoá `Vay USD HSBC (E2E)`. | `Xóa công nợ này?`: `“Vay USD HSBC (E2E)” sẽ bị xóa khỏi danh mục công nợ. Không thể hoàn tác.` và `Tài sản bảo đảm, nếu có, không bị ảnh hưởng.` → **Xóa công nợ** → toast `Đã xóa công nợ “Vay USD HSBC (E2E)”.`, danh sách 2 công nợ ngay; Tổng quan về 1.532.000.000 ₫. | #61 / #103 |
| 6.13 | Chặn `*/api/v1/liabilities*`, tải lại `/holdings/liabilities`. Bỏ chặn, **Thử lại**. | `Không thể tải danh mục công nợ`, `Bối cảnh Công nợ, từ khóa và bộ lọc hiện tại được giữ nguyên.`, **Thử lại**; thử lại hiện danh sách. | #61 |

## 7. Wealth Snapshot dashboard (#17 / #64)

> **Feature này làm gì:** màn Tổng quan cho người dùng thấy bức tranh tài sản quy về VND, khớp với từng bản
> ghi gốc.
>
> **Phạm vi:**
> - KPI: tổng tài sản, tổng công nợ, tài sản ròng, tỷ lệ nợ/tài sản (không khả dụng khi tài sản bằng 0),
>   tài sản thanh khoản, thời điểm cập nhật dữ liệu.
> - Biểu đồ: donut theo loại tài sản, thanh so sánh tài sản và công nợ, donut theo mức thanh khoản, 5 tài
>   sản lớn nhất, các khoản trả nợ sắp đến hạn.
> - Hiển thị rõ dữ liệu cũ (định giá, tỷ giá).
> - Màn hình: `/`, `/overview/metric/<metric>`, `/overview/freshness`, `/overview/dues/<id>`.
>
> **Ngoài phạm vi:** giá thị trường thời gian thực.

Đối chiếu mọi số với `GET /api/v1/wealth-snapshot` của lần tải trang.

| # | Bước | Kỳ vọng | Ticket |
|---|---|---|---|
| 7.1 | Mở **Tổng quan** (`/`). | Tiêu đề `Tổng quan`, dòng `Ngày dữ liệu dd/mm/yyyy` bằng `kpis.lastDataUpdate` (ngày nguồn mới nhất, thường là D vì công nợ vừa nhập hôm nay). | #64 / #65 |
| 7.2 | Đọc khối tài sản ròng. | `Tài sản ròng hiện tại` 10.470.000.000 ₫; dòng `12.002.000.000 ₫ tài sản − 1.532.000.000 ₫ công nợ`; thanh cơ cấu: Công nợ 12,8% (1.532.000.000 ₫), phần còn lại 87,2%. | #64 |
| 7.3 | Đọc đồng hồ nợ trên tài sản. | Nhãn `An toàn`; câu `Mức an toàn công nợ: cứ 100 đồng tài sản có khoảng 13 đồng là nợ, nằm trong vùng an toàn 0–40% theo ngưỡng tham chiếu của hệ thống.` | #64 |
| 7.4 | Đọc 4 thẻ KPI. | `Tổng tài sản` 12.002.000.000 ₫; `Tổng công nợ` 1.532.000.000 ₫; `Nợ / tài sản` 12,8%; `Tài sản thanh khoản cao` 3.302.000.000 ₫. Khớp `kpis.*`. | #64 / #65 |
| 7.5 | **Phân bổ tài sản**, bấm **Xem bảng dữ liệu phân bổ**. | Bốn nhóm, không có `Khác`: Bất động sản 7.500.000.000 ₫ (62,5%), Chứng khoán niêm yết 2.150.000.000 ₫ (17,9%), Tiền gửi có kỳ hạn 1.200.000.000 ₫ (10%), Tài khoản ngân hàng 1.152.000.000 ₫ (9,6%). Cộng lại 12.002.000.000 ₫; khớp `assetsByCategory`. | #64 / #65 |
| 7.6 | **Thanh khoản**. | `Thanh khoản cao` 3.302.000.000 ₫ (27,5%) và `Phần còn lại` 8.700.000.000 ₫ (72,5%); khớp `assetsByLiquidity` (HIGH 3.302.000.000, MEDIUM 1.200.000.000, LOW 7.500.000.000). | #64 |
| 7.7 | **Năm tài sản lớn nhất**, bấm một dòng. | Thứ tự: Căn hộ Thảo Điền 62,5%, Danh mục cổ phiếu HOSE 17,9%, Tiền gửi kỳ hạn 12 tháng 10%, Tài khoản thanh toán Vietcombank 5,4%, Tiền gửi USD 4,2%; mỗi dòng có `Định giá dd/mm/yyyy`. Bấm mở đúng `/holdings/<id>`. | #64 |
| 7.8 | **Nghĩa vụ sắp tới**, bấm dòng vay mua nhà. | Chú thích `Kỳ thanh toán và ngày đáo hạn trong 30 ngày tới, kể cả mốc đã qua.` Chỉ một dòng `Vay mua nhà Vietcombank` · `Thanh toán tiếp theo · 22/12/2026` · 18.750.000 ₫; thẻ Visa (19/01/2027) không có. Mở `/overview/dues/<id>` màn `Nghĩa vụ sắp tới`: Dư nợ 1.500.000.000 ₫, Khoản thanh toán định kỳ, Thanh toán tiếp theo 22/12/2026, Ngày đáo hạn 20/09/2041, Tài sản bảo đảm Căn hộ Thảo Điền. | #64 / #65 |
| 7.9 | Khối **Điều kiện cần xem**, bấm **Xem tất cả**. | Tối đa 3 mục, theo thứ tự: khoản trả sắp tới, định giá căn hộ cũ, tỷ trọng bất động sản. Xem tất cả mở `/insights`. | #67 |
| 7.10 | Bấm lần lượt 4 thẻ KPI và khối tài sản ròng; mở thêm `/overview/metric/net`. | `Cách tính: Tài sản ròng` 10.470.000.000 ₫ với `12.002.000.000 − 1.532.000.000 = 10.470.000.000 ₫`; `Cách tính: Tổng tài sản`: `Tổng 5 định giá mới nhất đã quy đổi sang VND = 12.002.000.000 ₫`; `Cách tính: Tổng công nợ`: `Tổng 2 dư nợ hiện tại, USD quy đổi theo tỷ giá riêng của từng công nợ = 1.532.000.000 ₫`; `Cách tính: Nợ trên tài sản`: `1.532.000.000 ÷ 12.002.000.000 × 100 = 12,7645% → 12,8%`; `Cách tính: Tài sản thanh khoản cao` 3.302.000.000 ₫ (3 bản ghi). Mỗi dòng nguồn mở đúng bản ghi. | #64 |
| 7.11 | Bấm **Ngày dữ liệu** (`/overview/freshness`). | `Độ mới dữ liệu`; `Ngày của dashboard là ngày nguồn đóng góp mới nhất: …`; thẻ tỷ giá `1 USD = 25.100 VND`, `hiệu lực 12/09/2026 · áp dụng cho 1 tài sản USD. Công nợ USD dùng tỷ giá riêng.`, nút **Mở cài đặt tỷ giá**; `Ngày của từng nguồn` mới nhất trước, Căn hộ Thảo Điền `Định giá 26/09/2026`; bấm dòng mở nguồn. | #64 |
| 7.12 | Chặn `*/api/v1/wealth-snapshot*`, tải lại `/`. Bỏ chặn, **Thử lại**. | `Không thể tải ảnh chụp tài sản`, `Dữ liệu đã nhập được giữ nguyên.`, **Thử lại**; không hiện `0 ₫` thay cho số thật. Thử lại hiện đủ số. | #64 |
| 7.13 | Chỉ chặn `*/wealth-snapshot/insights*`, tải lại `/`. | Các số Tổng quan vẫn hiện; khối Điều kiện cần xem báo `Không thể tải điều kiện cần xem` kèm `Số liệu Tổng quan bên dưới vẫn được giữ.` | #67 |
| 7.14 | Trạng thái thiếu tỷ giá (tài sản USD không có tỷ giá cài đặt). | **Không kiểm được trên Beta**: không xoá được tỷ giá của `ADMIN` qua UI/API. Ghi "Không kiểm được"; trường hợp này có ở `docs/manual-test-guide-wealth-snapshot.md`. | #64 |

## 8. Nhận định giải thích được (#18 / #67)

> **Feature này làm gì:** người dùng nhận các cảnh báo về tài sản và công nợ, kèm lý do mỗi cảnh báo xuất
> hiện.
>
> **Phạm vi:**
> - 6 luật: một loại tài sản vượt ngưỡng tập trung, tỷ lệ nợ/tài sản vượt ngưỡng, tài sản thanh khoản thấp
>   chiếm tỷ trọng cao, khoản nợ sắp đến hạn trả hoặc đáo hạn, định giá tài sản đã cũ, tỷ giá đã cũ.
> - Mỗi nhận định có chỉ số, ngưỡng và bản ghi nguồn. Ngưỡng được gọi là "ngưỡng tham chiếu hệ thống",
>   cấu hình tập trung phía server; người dùng không chỉnh được.
> - Màn hình: `/insights`, `/insights/<ruleId>`, `/insights/<ruleId>/source`.
>
> **Ngoài phạm vi:** cố vấn AI, ngưỡng do người dùng tự chỉnh.

Đối chiếu với `GET /api/v1/wealth-snapshot/insights`.

| # | Bước | Kỳ vọng | Ticket |
|---|---|---|---|
| 8.1 | Mở **Nhận định** (`/insights`). | Tiêu đề `Nhận định`, chip `6 quy tắc đã xem`, `Ngày đánh giá 10/12/2026.` | #67 / #68 |
| 8.2 | Nhóm **Cần chú ý** và **Đang ổn**. | Cần chú ý (4, theo thứ tự): `Một khoản thanh toán sắp đến ngày` (Cần chú ý), `Định giá Căn hộ Thảo Điền cần được cập nhật` (Dữ liệu cũ), `Tỷ trọng bất động sản cần được xem lại` (Cần chú ý), `Tỷ giá USD/VND cần được kiểm tra` (Dữ liệu cũ); chú thích `Sắp theo thời điểm: khoản đến hạn trước, rồi dữ liệu đã cũ, rồi tỷ trọng.` Đang ổn (2): `Tỷ lệ công nợ đang dưới ngưỡng tham chiếu`, `Tỷ trọng tài sản thanh khoản đạt mức tối thiểu`. `status` trong API khớp từng thẻ. | #67 / #68 |
| 8.3 | Khối **Hành động có thể cân nhắc**. | `Ưu tiên theo thời điểm: xem “Một khoản thanh toán sắp đến ngày”, sau đó “Định giá Căn hộ Thảo Điền cần được cập nhật”, “Tỷ trọng bất động sản cần được xem lại”, “Tỷ giá USD/VND cần được kiểm tra”.` và `Đây là gợi ý dựa trên quy tắc, không phải tư vấn tài chính.` **Mở mục cần xem trước** mở `/insights/upcoming-due`. | #67 |
| 8.4 | Mở `/insights/concentration`. | Các phần Quan sát → Ngưỡng tham chiếu của hệ thống → Dữ liệu liên quan → Nguồn → hành động → Lưu ý. Quan sát `Nhóm lớn nhất, Bất động sản, có giá trị 7.500.000.000 ₫ trên tổng tài sản 12.002.000.000 ₫, tương đương 62,5%.`; ngưỡng `Trên 50% tổng tài sản`; Lưu ý `Nhận định dựa trên dữ liệu nhập thủ công và ngưỡng tham chiếu của hệ thống. Đây không phải tư vấn đầu tư.` API: `observed.value` `0.624896`, ngưỡng `0.500000` `GREATER_THAN`. Link `Tổng tài sản` mở `/overview/metric/assets`. | #67 / #68 |
| 8.5 | Mở `/insights/upcoming-due`. | Quan sát `Vay mua nhà Vietcombank có kỳ thanh toán 18.750.000 ₫ vào 22/12/2026, còn 12 ngày so với ngày đánh giá 10/12/2026.`; ngưỡng `Trong 30 ngày tới, kể cả mốc đã qua`; Lưu ý `Ngày và số tiền do người dùng nhập thủ công. Hệ thống không xác nhận giao dịch đã được thực hiện.` | #67 |
| 8.6 | Mở `/insights/stale-valuation` và `/insights/stale-rate`. | Định giá: ngưỡng `Quá 30 ngày`, dòng dữ liệu `Căn hộ Thảo Điền` `Định giá 26/09/2026 · 75 ngày trước`; Lưu ý `Giá trị cũ vẫn được hiển thị kèm ngày. Cập nhật tạo bản ghi mới, không ghi đè lịch sử.` Tỷ giá: ngưỡng `Quá 5 ngày`, dòng `1 USD = 25.100 VND`, `Áp dụng từ 12/09/2026 · 89 ngày trước`; Lưu ý `Tỷ giá là dữ liệu người dùng nhập, không phải dữ liệu thị trường trực tiếp.` | #67 / #68 |
| 8.7 | Mở `/insights/liquidity` và `/insights/debt-ratio`. | Thanh khoản: `Đang ổn`, `Tài sản thanh khoản cao có giá trị 3.302.000.000 ₫ trên tổng tài sản 12.002.000.000 ₫, tương đương 27,5%.`, ngưỡng `Dưới 20% tổng tài sản`. Công nợ: `Tổng công nợ 1.532.000.000 ₫ chia cho tổng tài sản 12.002.000.000 ₫ bằng 12,8%.`, ngưỡng `Trên 40% tổng tài sản`. | #67 / #68 |
| 8.8 | Từ một chi tiết mở **Dữ liệu nguồn** (`/insights/<quy tắc>/source`), bấm từng dòng. | Eyebrow `Dấu vết bằng chứng`, `N bản ghi. Chọn một dòng để mở bản ghi nguồn.` Dòng tài sản mở `/holdings/<id>`, công nợ mở `/holdings/liabilities/<id>`, tỷ giá mở `/settings/exchange-rate`. **Quay lại nhận định** về đúng chi tiết. | #67 |
| 8.9 | Đọc toàn bộ chữ ở `/insights`, 6 chi tiết và Tổng quan. | Ngưỡng luôn gọi là `ngưỡng tham chiếu của hệ thống`; không có câu hứa hẹn kết quả hay khuyến nghị mua/bán ("chắc chắn", "đảm bảo lợi nhuận", "nên mua"…). | #67 |
| 8.10 | Tải lại `/insights` hai lần không đổi dữ liệu, so hai phản hồi API. | Giống hệt nhau (quy tắc xác định, không dùng AI). | #68 |
| 8.11 | Chặn `*/wealth-snapshot/insights*`, tải lại `/insights`. Bỏ chặn, **Thử lại**. | `Không thể tải nhận định`, `Ảnh chụp tài sản và dữ liệu đã nhập không bị ảnh hưởng.`, **Thử lại**; thử lại hiện đủ 6 quy tắc. | #67 |

## 9. Quyền sở hữu & deep link (#13 / #16 / #17)

| # | Bước | Kỳ vọng | Ticket |
|---|---|---|---|
| 9.1 | Gõ vào thanh địa chỉ `https://beta.rikkaus.capital/holdings/00000000-0000-4000-8000-000000000000`. | `Không thể mở mục này`, `Nội dung không khả dụng. Không có thông tin nào về bản ghi hoặc chủ sở hữu được hiển thị.`, nút **Quay lại danh mục**. `GET /api/v1/assets/00000000-…` 404, `type` `urn:rikkaus:problem:not-found`. | #52 / #53 |
| 9.2 | Lặp với UUID đó ở: `/holdings/<uuid>/edit`, `/holdings/<uuid>/valuations`, `/holdings/<uuid>/valuations/new`, `/holdings/<id căn hộ>/valuations/<uuid>`, `/holdings/liabilities/<uuid>`, `/holdings/liabilities/<uuid>/edit`, `/overview/dues/<uuid>`; và `/overview/metric/khong-co`, `/insights/khong-co`. | Mỗi URL hiện trạng thái `Không thể mở mục này` (không phải trang 404 của máy chủ, không lộ dữ liệu). | #52 / #58 / #61 / #64 / #67 |
| 9.3 | Mở trực tiếp (tab mới, gõ URL) với id thật: `/holdings/<id căn hộ>`, `/holdings/<id>/edit`, `/holdings/<id>/valuations`, `/holdings/<id>/valuations/new`, `/holdings/<id>/valuations/<valuationId>`, `/holdings/liabilities`, `/holdings/liabilities/<id vay>`, `/holdings/liabilities/<id vay>/edit`, `/holdings/new-asset?category=REAL_ESTATE`, `/overview/metric/ratio`, `/overview/dues/<id vay>`, `/overview/freshness`, `/insights/concentration/source`, `/settings/exchange-rate`. Thử thêm một URL có dấu `/` cuối. | Mỗi deep link mở đúng màn (Caddy rewrite); `/holdings/liabilities` và `.../valuations/new` không bị đọc thành id; `new-asset?category=REAL_ESTATE` mở thẳng form Bất động sản; dấu `/` cuối được bỏ. | #52 / #61 / #64 |
| 9.4 | **Đăng xuất**, mở `/holdings/<id căn hộ>`. Đăng nhập lại. | Về màn đăng nhập, không lộ dữ liệu; đăng nhập lại thấy dữ liệu của `ADMIN`. | #52 |

## 10. Kiểm tra bằng quyền quản trị (#200 / #203)

> Không phải feature của Epic #2. Mục này dùng cổng quản trị (#200, MVP 1D) để kiểm lại quyền sở hữu dữ
> liệu của #12–#18 bằng chính tài khoản `ADMIN`.

Token quản trị và phiên xem chỉ lưu trong bộ nhớ: **không tải lại trang và không gõ URL vào thanh địa chỉ**
từ 10.4 đến 10.9 (sẽ mất phiên). Nếu Beta không có thành viên nào `Đã đồng ý`, ghi cả mục là
"Không kiểm được".

| # | Bước | Kỳ vọng | Ticket |
|---|---|---|---|
| 10.1 | Ghi lại id của `Căn hộ Thảo Điền` (của `ADMIN`). Gõ `https://beta.rikkaus.capital/admin`, **Tiếp tục với Google** bằng `ADMIN`. | Cổng `Đăng nhập quản trị`; xong vào `/admin/members`. | #203 |
| 10.2 | Tìm và mở một thành viên khác `ADMIN` có đồng ý `Đã đồng ý`. | Thẻ hỗ trợ: `Phiên chỉ xem, tối đa 30 phút, mọi yêu cầu được ghi vào nhật ký kiểm tra.`, nút **Xem với tư cách** bật. | #203 |
| 10.3 | **Xem với tư cách** → `Lý do truy cập` = `abc` → **Bắt đầu xem**. | Lỗi `Nhập lý do từ 5 đến 500 ký tự.`; không có `POST /api/v1/admin/members/<id>/impersonation`. | #203 |
| 10.4 | Lý do `Kiểm tra số dư USD hiển thị sai`, **Bắt đầu xem**. | Vào app thành viên; banner `Bạn đang xem với tư cách <tên thành viên> · còn 30 phút` và nút **Thoát** trên mọi màn. | #203 |
| 10.5 | Mở **Tổng quan**, **Tài sản & Nợ**, **Nhận định** qua thanh điều hướng. | Dữ liệu là của thành viên, không phải của `ADMIN`: tổng khác 12.002.000.000 ₫, hoặc nếu thành viên cũng nhập bộ dữ liệu A thì id trong `GET /api/v1/assets` khác id đã ghi ở 10.1. Không có bản ghi `(E2E)` nào của `ADMIN`. | #203 / #53 |
| 10.6 | Không gõ URL. Dùng cách 0.8 với một request `GET /api/v1/assets` của phiên đang xem, đổi URL thành `/api/v1/assets/<id căn hộ của ADMIN>`. | `404` `urn:rikkaus:problem:not-found`, thân lỗi giống hệt UUID ngẫu nhiên (trừ `instance`, `correlationId`): bản ghi của `ADMIN` không mở được trong phiên của thành viên. | #53 / #203 |
| 10.7 | Avatar → Hồ sơ & cài đặt → Tỷ giá USD/VND → **Chỉnh sửa tỷ giá** → **Lưu tỷ giá**. Rồi **Thêm → Tài sản → Tiền mặt**, nhập `Tiền mặt thử quyền (E2E)` `1.000.000` VND hôm nay Cao, **Lưu tài sản**. | Cả hai lần: toast `Phiên hỗ trợ chỉ cho phép xem. Thay đổi chưa được lưu.`; tỷ giá của thành viên không đổi, danh sách tài sản của thành viên không có bản ghi mới. | #203 |
| 10.8 | Ở Hồ sơ & cài đặt khi đang xem. | Không có mục Phiên đăng nhập / nút **Đăng xuất**. | #203 |
| 10.9 | Bấm **Thoát** trên banner. | Về `/admin/members/<thành viên>`; banner biến mất. | #203 |
| 10.10 | Gõ `https://beta.rikkaus.capital/`. | Tổng quan của chính `ADMIN`: 12.002.000.000 ₫ / 1.532.000.000 ₫ / 10.470.000.000 ₫, không có banner. | #203 |

## 11. Tiêu chí cấp Epic (#2)

| # | Kiểm tra | Kỳ vọng |
|---|---|---|
| 11.1 | Tổng hợp mục 1 | Người dùng tự hoàn tất ảnh chụp tài chính đầu tiên (tỷ giá, 5 tài sản, 2 công nợ) chỉ bằng UI, không cần trợ giúp. |
| 11.2 | Tổng hợp 1.6, 1.9, 2.9–2.10, 5.12, 6.6–6.7 | Tài sản và công nợ VND, USD hợp nhất đúng sang VND: tài sản theo tỷ giá cài đặt, công nợ USD theo tỷ giá riêng. |
| 11.3 | Tổng hợp 1.9, 7.2, 7.10 | Tài sản ròng = tổng tài sản quy đổi − tổng công nợ quy đổi (12.002.000.000 − 1.532.000.000 = 10.470.000.000 ₫), giống nhau giữa UI và API. |
| 11.4 | Tổng hợp 3.1, 7.5–7.8, 7.10 | Biểu đồ và danh sách khớp bản ghi gốc: cộng các phần bằng KPI, mọi dòng mở được bản ghi nguồn. |
| 11.5 | Tổng hợp 4.6, 5.4–5.8 | Đổi giá trị luôn thêm bản ghi định giá; không bản ghi cũ nào bị sửa hay xoá. |
| 11.6 | Tổng hợp 9.1–9.2, 9.4, 10.5–10.7 | Không truy cập được bản ghi của người khác; phiên hỗ trợ chỉ xem. |
| 11.7 | Tổng hợp 8.2–8.9 | Mỗi nhận định có quan sát, ngưỡng tham chiếu của hệ thống, dữ liệu nguồn và lưu ý; không hứa hẹn kết quả. |
| 11.8 | Tổng hợp 4.4, 6.2, 6.6 | Mọi giá, lãi suất, lịch trả do người dùng nhập; không lấy giá thị trường, không sinh lịch khấu hao. |
| 11.9 | Lặp 1.9, 3.1, 6.1, 7.2–7.8, 8.2 ở 360px | Không cuộn ngang; bố cục một cột; thanh điều hướng giữ tên và thứ tự Tổng quan, Tài sản & Nợ, Dòng tiền, Mục tiêu, Nhận định. |
| 11.10 | Rà điều hướng, nút **Thêm** và Hồ sơ & cài đặt | Không có tính năng Phase 2: nhập Excel/CSV, kết nối API bên ngoài hay giá thời gian thực, Household/Family Office, tải lên tài liệu/OCR, chat AI. |

## 12. Dọn dữ liệu

Chỉ chạy sau khi các file Epic 3 và Epic 4 dùng bộ dữ liệu A đã chạy xong (dòng tiền và mục tiêu do các
file đó tự dọn).

| # | Bước | Kỳ vọng | Ticket |
|---|---|---|---|
| 12.1 | Tìm `E2E` ở tab Tài sản và tab Công nợ. | Không còn bản ghi `(E2E)`; còn sót thì xoá. | #52 / #61 |
| 12.2 | Xoá `Vay mua nhà Vietcombank` rồi `Thẻ tín dụng Techcombank Visa`. | Nếu vay còn liên kết khoản dòng tiền (Epic 3), hộp xác nhận liệt kê khoản đó và câu `Các bản ghi liên kết vẫn được giữ, chỉ bỏ liên kết.` Xoá xong tab Công nợ trống. | #61 / #103 |
| 12.3 | Xoá 5 tài sản của bộ dữ liệu A. | Mỗi hộp xác nhận ghi số bản ghi định giá bị xoá kèm; tab Tài sản trống. | #52 / #103 |
| 12.4 | Mở Tổng quan, Tài sản & Nợ (hai tab), Nhận định. | Tổng quan `Chưa có dữ liệu tài sản` với **Thêm tài sản** / **Thêm công nợ**, không hiện `0 ₫`; tab Tài sản `Chưa có tài sản`; tab Công nợ `Chưa có công nợ`; Nhận định `Chưa đủ dữ liệu để tạo nhận định`. | #52 / #61 / #64 / #67 |
| 12.5 | Tỷ giá và tên hiển thị. | Tỷ giá không xoá được (API không có route xoá tỷ giá, cũng không có route xoá tiến độ onboarding): để lại 25.100 / 12/09/2026 và ghi chú trong báo cáo. Tên hiển thị đã trả về tên ban đầu ở 2.4. | #49 |
