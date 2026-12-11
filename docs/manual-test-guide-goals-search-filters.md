# Manual test guide — tìm kiếm, lọc và sắp xếp Mục tiêu

Màn `Mục tiêu` (`apps/mobile/src/features/goals/goal-list-screen.tsx`, issue #100) có ô tìm theo tên,
bộ lọc `Loại mục tiêu` (nhiều giá trị), `Sắp xếp` và segment trạng thái
`Tất cả / Đúng kế hoạch / Có rủi ro / Chậm kế hoạch`. Từ khóa, loại và sắp xếp gửi lên
`GET /api/v1/goals?q=&type=&sort=` ([contract](api-contract-conventions.md#search--basic-filters--implemented));
trạng thái lọc phía client từ `GET /api/v1/goal-projections`, vì trạng thái là kết quả projection và
không được lưu. Theo chỉ đạo Product Owner, phần này không có unit test mới: chạy lại hướng dẫn này là
cách bắt regression.

## Chuẩn bị

Shell ở gốc repo, Docker, JDK 25 (`java` mặc định thường là 21 và lỗi `release 25`), `jq`, Node theo
`apps/mobile`. Cổng cố định để không đụng session khác: Postgres `5412`, API `8112`, Expo web `8182`.

```bash
docker run -d --name rikkaus-pg-gh100-goals -p 127.0.0.1:5412:5432 -e POSTGRES_DB=rikkaus -e POSTGRES_USER=rikkaus -e POSTGRES_PASSWORD=rikkaus-local-only postgres:18.6-alpine3.24
```

```bash
JAVA_HOME=/opt/homebrew/opt/openjdk@25/libexec/openjdk.jdk/Contents/Home ./services/api/mvnw -f services/api/pom.xml package -DskipTests
```

Chép jar ra thư mục tạm rồi chạy với profile `local`, cho phép origin của Expo web:

```bash
DB_URL=jdbc:postgresql://localhost:5412/rikkaus API_ALLOWED_ORIGINS=http://localhost:8182 /opt/homebrew/opt/openjdk@25/libexec/openjdk.jdk/Contents/Home/bin/java -jar "$WORK/api.jar" --spring.profiles.active=local --server.port=8112
```

```bash
cd apps/mobile && EXPO_PUBLIC_API_BASE_URL=http://localhost:8112 EXPO_PUBLIC_DEV_SIGN_IN=local npx expo start --web --port 8182
```

Metro trên volume ngoài không bắt được thay đổi file: sau mỗi lần sửa code, tắt và bật lại Expo, rồi
xác nhận bundle mới (ví dụ chuỗi vừa đổi có trong giao diện).

### Dữ liệu

Tạo qua API công khai bằng development sign-in (như `services/api/fixtures/*.sh`), không in token.
Bắt đầu bằng `reset.sh` cho cả hai tài khoản.

**User A — `an.nguyen@example.com`** (tài khoản mặc định của **Đăng nhập phát triển**):

| Tên | `type` | Trạng thái projection cần có |
|---|---|---|
| `Quỹ dự phòng 6 tháng` | `EMERGENCY_FUND` | `ON_TRACK` (đóng góp ≈ 130 % mức cần) |
| `Mua căn hộ Thủ Đức` | `HOME_PURCHASE` | `AT_RISK` (≈ 90 %) |
| `Học phí đại học cho Minh` | `EDUCATION` | `BEHIND` (≈ 50 %) |
| `Trả hết vay tiêu dùng` | `DEBT_REDUCTION` | `ON_TRACK` (≈ 120 %) |
| `Hưu trí an nhàn` | `RETIREMENT` | không có trạng thái (không nhập đóng góp dự kiến) |

Cách đặt trạng thái: tạo goal với `plannedMonthlyContribution` tạm, đọc
`GET /api/v1/goal-projections/{id}` lấy `requiredMonthlyContribution`, rồi `PUT` lại goal với đóng góp
bằng tỷ lệ ở bảng (làm tròn lên nghìn đồng). Ngày đích khác nhau để thấy rõ thứ tự, ví dụ
`Quỹ dự phòng 6 tháng` 30/06/2027, `Trả hết vay tiêu dùng` 31/12/2027, `Học phí đại học cho Minh`
01/09/2030, `Mua căn hộ Thủ Đức` 31/12/2031, `Hưu trí an nhàn` 31/12/2045.

**User B — `binh.tran@example.com`**: một goal `Quỹ dự phòng 6 tháng` (`EMERGENCY_FUND`) trùng tên với A,
số tiền khác (ví dụ mục tiêu `90.000.000 ₫`) để phân biệt.

Đăng nhập app bằng **Đăng nhập phát triển** với email của A. Screenshot lưu ở
`plans/reports/assets-gh-100-goals/`, tên file bắt đầu bằng mã case và độ rộng (`G01-360.png`).

## Kịch bản

Mặc định chạy ở 1440 px; case nào cần 360 px thì ghi rõ. "Danh sách" là các thẻ trong
`goal-list-records`; "URL" là thanh địa chỉ.

| Mã | Bước | Kết quả mong đợi |
|---|---|---|
| G01 | Mở `/goals` không tham số | Cả năm goal của A, gần ngày đích nhất ở trên: `Quỹ dự phòng 6 tháng`, `Trả hết vay tiêu dùng`, `Học phí đại học cho Minh`, `Mua căn hộ Thủ Đức`, `Hưu trí an nhàn`. Ô tìm nhãn `Tìm theo tên mục tiêu`. Segment ở `Tất cả`. URL không có tham số. |
| G02 | Gõ `du phong` (không dấu) | Sau ~300 ms chỉ còn `Quỹ dự phòng 6 tháng` của A (số tiền của A, không phải `90.000.000 ₫` của B). Dòng `1 bản ghi khớp`. URL `?q=du+phong` (hoặc `du%20phong`). Request `GET /api/v1/goals?q=du+phong` trả đúng một phần tử có id của A. |
| G03 | Gọi thẳng API với token B: `GET /api/v1/goals?q=du phong` | Chỉ goal của B; không goal nào của A. Gọi với token A thì ngược lại. |
| G04 | Xóa ô tìm. Chọn `Loại mục tiêu` = `Giáo dục` và `Mua nhà` | Còn `Học phí đại học cho Minh` và `Mua căn hộ Thủ Đức`. Hai chip `Loại: Giáo dục`, `Loại: Mua nhà`, mỗi chip bỏ được riêng. URL có `type=HOME_PURCHASE,EDUCATION` (dấu phẩy có thể hiện là `%2C`; thứ tự theo danh mục loại, không theo thứ tự bấm). Request gửi `type` hai giá trị. |
| G05 | Bỏ chip `Loại: Mua nhà` | Chỉ còn `Học phí đại học cho Minh`; URL `type=EDUCATION`. |
| G06 | Bỏ hết bộ lọc. `Sắp xếp` = `Tên A–Z` | Thứ tự theo tên giống hệt `GET /api/v1/goals?sort=name`, tức collation của DB. Với Postgres local (so theo code point) là `Hưu trí…`, `Học phí…`, `Mua căn hộ…`, `Quỹ dự phòng…`, `Trả hết…`: `ư` đứng trước `ọ`. Dòng đếm nói `xếp theo tên A–Z`. URL `sort=name`. |
| G07 | `Sắp xếp` = `Ngày đích xa nhất` | Thứ tự ngược G01 (`Hưu trí an nhàn` trên cùng). URL `sort=-targetDate`. Chọn lại `Ngày đích gần nhất` thì `sort` biến mất khỏi URL. |
| G08 | Segment `Đúng kế hoạch` | Chỉ `Quỹ dự phòng 6 tháng` và `Trả hết vay tiêu dùng`; `Hưu trí an nhàn` (không trạng thái) không có mặt. URL `status=ON_TRACK`. Không có request `/goals` mới (lọc client). |
| G09 | Giữ `Đúng kế hoạch`, gõ `vay` | Chỉ `Trả hết vay tiêu dùng`. `1 bản ghi khớp`. |
| G10 | Segment `Có rủi ro`, `Chậm kế hoạch` lần lượt (không từ khóa) | `Có rủi ro` → chỉ `Mua căn hộ Thủ Đức`; `Chậm kế hoạch` → chỉ `Học phí đại học cho Minh`. `Tất cả` → đủ năm goal, có `Hưu trí an nhàn`. |
| G11 | Gõ `khong ton tai`, segment `Có rủi ro`, loại `Giáo dục` | No-results: tiêu đề `Không tìm thấy mục tiêu`, mô tả nêu `“khong ton tai”` và bộ lọc đang giữ, nút `Xóa từ khóa và bộ lọc`; không có nút tạo mục tiêu là lối ra duy nhất. |
| G12 | Bấm `Xóa từ khóa và bộ lọc` khi đang `sort=name` | Ô tìm trống, chip loại mất, segment về `Tất cả`, **sort vẫn là `Tên A–Z`**. URL chỉ còn `sort=name`. |
| G13 | Đặt `q=du`, `type=EMERGENCY_FUND,DEBT_REDUCTION`, `sort=-name`, `status=ON_TRACK`, rồi reload trang | Sau reload, ô tìm, chip, sort và segment giữ nguyên, danh sách giống trước reload. |
| G14 | Mở URL có giá trị lạ: `/goals?type=FOO,EDUCATION&sort=price&status=DONE` | Không lỗi. `type` chỉ giữ `EDUCATION`, sort về mặc định, segment `Tất cả`. Không có request nào bị API trả `400`. |
| G15 | Với trạng thái G13, mở một goal, rồi bấm quay lại danh sách trong chi tiết (và thử `Sửa` → lưu → về danh sách) | Quay về đúng `/goals?q=du&type=…&sort=-name&status=ON_TRACK`, bộ lọc giữ nguyên. |
| G16 | 360 px: bấm `Bộ lọc và sắp xếp` | Bộ lọc loại và sắp xếp nằm trong bottom sheet; chọn trong sheet chưa đổi danh sách; bấm áp dụng mới đổi; đóng sheet không áp dụng thì bộ lọc cũ giữ nguyên. Segment trạng thái và ô tìm nằm ngoài sheet. Nút ghi `Bộ lọc (n)` khi có loại được chọn. |
| G17 | 1440 px | Bộ lọc loại và sắp xếp hiển thị inline, áp dụng ngay; không có nút mở sheet. |
| G18 | Tải app khi API còn chạy. Dừng API, bấm tab `Mục tiêu` rồi gõ `du phong`. (Nếu dừng API rồi mới reload, app dừng ở màn kiểm tra phiên đăng nhập và không tới danh sách.) | Error state `Không thể tải danh sách mục tiêu`, mô tả nói từ khóa và bộ lọc được giữ; ô tìm vẫn là `du phong`. Bật API, bấm `Thử lại` → có lại kết quả. |
| G19 | Danh sách đang hiện, dừng API rồi đổi từ khóa | Banner `Không thể cập nhật danh sách mục tiêu` báo dữ liệu bên dưới là dữ liệu cũ; từ khóa không bị xóa. |
| G20 | Segment `Đúng kế hoạch` khi `GET /goal-projections` lỗi (dừng API sau khi danh sách đã tải, hoặc chặn request) | Thông báo không thể tải trạng thái mục tiêu, có `Thử lại`; không hiện danh sách trống giả là no-results. |
| G21 | Đăng nhập email mới chưa có goal | Empty catalog giữ như cũ: `Chưa có mục tiêu nào` + `Chọn mẫu mục tiêu`. |
| G22 | Bàn phím (1440 px): Tab qua ô tìm, bộ lọc loại, sắp xếp, segment | Mỗi điều khiển nhận focus thấy được; ô loại báo trạng thái chọn (checkbox) cho trình đọc màn hình; chip bỏ lọc có nhãn `Bỏ bộ lọc Loại: …`. |

Screenshot tối thiểu, mỗi cái ở 360 px và 1440 px: G01 (có kết quả), G04 (đang lọc, có chip), G11
(no-results), G16 (sheet, chỉ 360 px), G08 (segment trạng thái).

## Dọn dẹp

Dừng Expo và API, rồi:

```bash
docker rm -f rikkaus-pg-gh100-goals
```
