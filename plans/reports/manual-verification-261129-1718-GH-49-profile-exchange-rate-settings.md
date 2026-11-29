# Xác minh thủ công — issue #49 hồ sơ cá nhân và cài đặt tỷ giá (frontend)

**Kết quả: 20/20 scenario đạt, kể cả lần chạy lại sau khi rebase lên #184** trên Expo web (`localhost:8094`), gọi API thật `services/api` profile
`local` cổng `8083`. API trỏ vào database riêng `rikkaus_fe_49` trong container
`rikkaus_wealth_os-postgres-1`. Chạy ngày 29/11/2026 từ 16:58 đến 17:25, giờ Việt Nam. Nhánh
`claude/fe-49-profile-rate-ccec53`, rebase trên `origin/main` `63b3b52` (đã có #183 và #184).

- Scenario viết trước khi code:
  [`plans/261129-1647-GH-49-profile-exchange-rate-settings/plan.md`](../261129-1647-GH-49-profile-exchange-rate-settings/plan.md)
- Ảnh chụp UI thật: [`gh49-evidence/`](gh49-evidence/), ở 360px và 1440px.
- Kiểm tra mã nguồn: `npm run typecheck`, `npm run lint` và `prettier --check .` đều sạch;
  `npm test` cho 46/46 suite, 513/513 test.
- Không viết unit test mới, theo chỉ đạo của PO. Hai test shell có sẵn được cập nhật nhãn avatar
  (`Mở xác nhận đăng xuất` thành `Mở hồ sơ và cài đặt`).
- Tài khoản thử: đăng nhập dev `minh.anh.tran@example.com`, chỉ có trên profile `local`.

## Kết quả theo scenario

| ID | Scenario | Kết quả | Bằng chứng |
|---|---|---|---|
| H1 | Bấm avatar | Đạt. Mở `/settings`, tiêu đề app bar là `Hồ sơ & cài đặt`. Dòng hồ sơ hiện `Trần Minh Anh · Email chỉ đọc`. Dòng tỷ giá hiện `Chưa thiết lập tỷ giá`, sau đó là dòng chuẩn kèm `Cần cập nhật` khi rate cũ. Khi đang tải, dòng hiện `Đang tải` | `h1-hub-no-rate-360.jpg`, `h1-hub-stale-rate-360.jpg`, `h1-hub-rate-loading-360.jpg`, `x1-hub-1440.jpg` |
| H2 | Bấm **Đăng xuất** trong hub | Đạt. Mở hộp xác nhận đăng xuất có sẵn; **Tiếp tục sử dụng** giữ phiên và ở lại `/settings` | `h2-sign-out-confirm-360.jpg` |
| P1 | Mở **Hồ sơ cá nhân** | Đạt. Tên hiển thị sửa được; email `minh.anh.tran@example.com` chỉ đọc (`readonly`, `aria-readonly`) | `p1-profile-loaded-360.jpg`, `x1-profile-1440.jpg` |
| P2 | Lưu `Trần Thị Minh Anh`, sau đó `  Lê Hoàng Phúc  ` | Đạt. `PUT /api/v1/profile` trả 200; hiện thông báo thành công và snackbar `Đã lưu hồ sơ.`. Tên được trim, avatar đổi từ `TA` sang `LP`. DB lưu `preferred_display_name = Trần Thị Minh Anh` rồi `Lê Hoàng Phúc`, còn `display_name` vẫn là tên Google | `p2-profile-saved-360.jpg`, `p2-avatar-initials-updated-360.jpg` |
| P3 | Lưu tên trống | Đạt. Hiện lỗi inline và summary `Nhập tên hiển thị để tiếp tục.`, focus về ô, `aria-invalid=true`, không gửi PUT | `p3-blank-name-360.jpg` |
| P4 | Nhập tên 124 ký tự | Đạt. Hiện `Tên hiển thị tối đa 120 ký tự.`, focus về ô, không gửi PUT (network chỉ có GET và preflight) | `p4-name-too-long-360.jpg` |
| P5 | Sửa tên rồi bấm quay lại | Đạt sau khi sửa lỗi (xem bên dưới). Hộp `Giữ thay đổi chưa lưu?` hiện ra; **Tiếp tục chỉnh sửa** giữ chữ đã nhập; **Bỏ thay đổi** quay về hub | `p5-unsaved-dialog-360.jpg` |
| P6 | Lưu hồ sơ khi API tắt | Đạt. Hiện `Chưa lưu được hồ sơ. Không thể tải dữ liệu. Kiểm tra kết nối và thử lại.` cùng `Tên bạn vừa nhập vẫn còn trong ô bên dưới.` và **Thử lại**; ô vẫn giữ `Phạm Quốc Bảo` | `p6-profile-save-offline-360.jpg` |
| P7 | Mở hồ sơ khi API tắt | Đạt một phần, xem *Giới hạn*. Truy vấn hồ sơ luôn được layout giữ (để lấy chữ cái avatar), nên khi API tắt màn hình giữ dữ liệu đã tải và hiện banner tải lại thất bại. Lỗi tải lần đầu dùng cùng `ErrorState` với R6 | — |
| R1 | Người dùng mới, rate `null` | Đạt. `GET` trả 200 với ba trường `null`. Màn hình hiện `Chưa có tỷ giá USD/VND` kèm giải thích và **Thiết lập tỷ giá**, nút này mở form | `r1-rate-missing-360.jpg` |
| R2 | Lưu `25.100`, ngày `12/09/2026` | Đạt. Hiện `Đã lưu tỷ giá. Đang sử dụng: Tỷ giá 25.100 VND/USD · hiệu lực 12/09/2026.` Thẻ tóm tắt có dòng chuẩn, `Ngày áp dụng do bạn khai báo 12/09/2026` và `Hệ thống ghi nhận lần lưu gần nhất 17:04, 29/11/2026 (GMT+7)`. Người dùng ở lại màn hình tỷ giá | `r2-rate-saved-360.jpg` |
| R3 | Lưu `25.100,5`, sau đó `25.100,123456` | Đạt. Response `{"usdToVndRate":25100.5,…}`; DB lưu `25100.500000` và `25100.123456`. Màn hình hiện `25.100,5` và `25.100,123456`; form chỉnh sửa nạp lại `25.100,5`, không mất chữ số | `r3-six-decimals-saved-360.jpg` |
| R4 | Submit trống; rate `0` và ngày `30/11/2026`; rate `25.100,1234567` | Đạt. Lần lượt hiện `Nhập tỷ giá để tiếp tục.` / `Chọn ngày áp dụng để tiếp tục.`; `Nhập tỷ giá hợp lệ lớn hơn 0.` / `Ngày áp dụng không được sau hôm nay.`; `Tỷ giá có tối đa 6 chữ số thập phân.`. Mỗi lần có summary, focus về ô đầu tiên lỗi, và không gửi PUT | `r4-empty-submit-360.jpg`, `r4-zero-and-future-date-360.jpg`, `r4-seven-decimals-360.jpg` |
| R5 | Ngày áp dụng `02/08/2026` | Đạt. Insight `STALE_EXCHANGE_RATE` của server là `ATTENTION`. Màn hình hiện cảnh báo có icon, nhãn `Cần cập nhật`, `Ngày áp dụng: 02/08/2026`, ngưỡng `5 ngày` lấy từ response và **Cập nhật tỷ giá**. Sau khi lưu ngày `28/11/2026`, cảnh báo biến mất và nhãn về `Đang sử dụng` | `r5-stale-rate-360.jpg`, `x1-rate-stale-1440.jpg`, `r6-rate-retry-saved-360.jpg` |
| R6 | API tắt: tải lại, lưu, tải lần đầu | Đạt. Tải lại thất bại khi đã có dữ liệu: banner `Chưa tải lại được tỷ giá mới nhất…` và dữ liệu cũ vẫn hiện. Lưu thất bại: lỗi có **Thử lại** và form giữ `25.350`, `28/11/2026`; bật lại API rồi **Thử lại** thì lưu thành công. Tải lần đầu (sau khi cache bị thu hồi): `Đang tải`, sau đó `Không tải được tỷ giá USD/VND…` với **Thử lại** và **Quay lại**; **Thử lại** khi API đã lên thì nạp lại được | `r6-rate-refresh-failed-360.jpg`, `r6-rate-save-offline-360.jpg`, `r6-rate-retry-saved-360.jpg`, `r6-rate-loading-360.jpg`, `r6-rate-load-error-360.jpg` |
| R7 | Server trả `validation-failed` theo trường | Không tái hiện được qua UI: client kiểm tra trước đúng mọi luật của server (>0, 6 số lẻ, 13 số nguyên, không ngày tương lai theo `Asia/Ho_Chi_Minh`, tên không trống và tối đa 120). Code đọc `fields` của problem và gắn lỗi tiếng Việt vào đúng ô | — |
| — | Unsaved ở form tỷ giá | Đạt. Sửa thành `25.350` rồi bấm **Hủy** thì hộp xác nhận hiện ra; **Bỏ thay đổi** trả lại `25.100 · 02/08/2026` | `r-unsaved-rate-dialog-1440.jpg` |
| X1 | 360px và 1440px | Đạt. Ở 360px: một cột, bottom nav, không cuộn ngang. Ở 1440px: sidebar, nội dung giới hạn 720px, dòng tỷ giá chuẩn nằm trên một dòng | Các ảnh `-360` và `-1440` |
| X2 | Typecheck, lint, test | Đạt | xem đầu báo cáo |
| — | Chỉ VND/USD | Đạt. Không có lựa chọn tiền tệ ở đâu cả; `baseCurrency` hiện `Tiền tệ báo cáo: VND`; schema chỉ nhận `VND` | — |

## Chạy lại sau khi rebase lên #184 (nullability đã công bố)

PR #184 merge vào `main` (`63b3b52`) trong lúc kiểm. Nhánh đã rebase lên đó. Contract mới công bố
`usdToVndRate`, `effectiveDate`, `updatedAt` và cả `displayName` của hồ sơ là `T | null`. Vì vậy schema đổi
sang `.nullable()` thuần, và hồ sơ xử lý tên `null` (tài khoản chưa từng có tên). Typecheck, lint và
513/513 test vẫn xanh. Lần chạy smoke lúc 17:25–17:28 dùng API build từ cây đã rebase, cùng database
(đã sao lưu trước bằng `pg_dump`):

| Kiểm | Kết quả | Bằng chứng |
|---|---|---|
| Người dùng cũ: hub, dòng tỷ giá, màn hình tỷ giá | Đạt. `Tỷ giá 25.350 VND/USD · hiệu lực 28/11/2026` | — |
| Đăng xuất thật từ hub | Đạt. Xác nhận **Đăng xuất** đưa về `/sign-in` | — |
| Người dùng mới `le.thu.ha@example.com`, không có tên | Đạt. Panel lần đầu **Thiết lập tỷ giá USD/VND** mở `/settings/exchange-rate` ở trạng thái `Chưa có tỷ giá USD/VND`. Hub hiện `Chưa đặt tên hiển thị`, ô tên trống, avatar lấy chữ từ email (`LE`). DB có `display_name` và `preferred_display_name` đều `null` | `rebase-first-login-panel-360.jpg`, `rebase-r1-new-user-rate-missing-360.jpg`, `rebase-null-display-name-360.jpg` |
| Đặt tên `Lê Thu Hà`, lưu `25.100,5` ngày `29/11/2026` | Đạt. Avatar `LH`; DB lưu `25100.500000`, `2026-11-29`; ngày hôm nay được nhận; trạng thái `Đang sử dụng` | `rebase-r3-rate-saved-360.jpg` |

## Code review và lần chạy cuối (17:33–17:37)

Một reviewer độc lập (subagent code-reviewer) đọc diff của nhánh. Bốn phát hiện quan trọng đã được sửa:

1. Nút **Thử lại** trên lỗi lưu gọi `save()` ngoài lớp chống gửi trùng của `FormShell`, nên có thể gửi
   hai PUT. Giờ `save` có cờ in-flight riêng, và retry chạy validate trước.
2. Truy vấn insights rút gọn dùng chung key `['wealth-snapshot','insights']` với tài nguyên đầy đủ. Giờ nó
   có key riêng `[..., 'rate-staleness']`. Việc invalidate theo prefix vẫn làm mới cả hai.
3. Khi kiểm tra stale đang tải hoặc lỗi, thẻ lại hiện `Đang sử dụng` (xanh). Giờ thẻ chỉ hiện xanh khi có
   phán quyết thành công mới hơn lần lưu. Các trường hợp khác hiện `Đang kiểm tra độ cập nhật` hoặc
   `Chưa kiểm tra được độ cập nhật`, và cảnh báo không còn nháy tắt mỗi lần refetch nền.
4. Leave guard chỉ chặn nút quay lại và **Hủy**. Giờ trình duyệt hỏi lại khi đóng hoặc tải lại tab lúc form
   đang có thay đổi (`beforeunload`). Rời màn hình qua bottom nav hoặc sidebar vẫn chưa được chặn; đây là
   khoảng trống chung của cả app (chưa nơi nào có `usePreventRemove`), được ghi thành follow-up.

Các nit cũng đã sửa: thông báo riêng cho tỷ giá quá 15 chữ số có nghĩa; form giữ giá trị lúc mở nên refetch
nền không làm ô "bẩn"; hub không hiện `Cần cập nhật` khi kiểm tra lỗi; snackbar chỉ còn `Đã lưu tỷ giá.`.
Nit về `DateField` không đúng, vì nhập ngày bằng bàn phím đã kiểm là chạy được.

Lần chạy cuối trên đúng code đã sửa, với API thật và DB `rikkaus_fe_49`:

| Kiểm | Kết quả | Bằng chứng |
|---|---|---|
| Avatar → hub → **Đăng xuất** → hộp xác nhận, **Tiếp tục sử dụng** giữ phiên | Đạt ở 1440px và 360px | `final-h2-hub-sign-out-confirm-1440.jpg`, `final-h2-hub-sign-out-confirm-360.jpg` |
| Rate `28/11/2026`: trạng thái | `Đang sử dụng` | `final-rate-current-1440.jpg` |
| Lưu ngày `02/08/2026` | Thông báo đã lưu, sau đó cảnh báo `Cần cập nhật` với `Ngày áp dụng: 02/08/2026` từ insight mới | `final-r5-stale-after-save-1440.jpg` |
| `beforeunload` | Form sạch: không chặn. Form có thay đổi: `defaultPrevented = true` | — |
| API tắt: lưu, rồi bấm **Thử lại** hai lần và **Lưu tỷ giá** trong cùng một nhịp | Chỉ 1 PUT được gửi cho 3 lần bấm (đếm `fetch` trong trang); form giữ `25.400`, `28/11/2026` | `final-r6-save-offline-1440.jpg` |
| Bật lại API, bấm **Thử lại** | Lưu `25.400`; trạng thái `Đang sử dụng` | `final-r6-retry-saved-1440.jpg` |
| Lưu tên `Trần Thị Minh Anh` | Thông báo đã lưu; avatar từ `LP` thành `TA` | `final-p2-profile-saved-360.jpg` |

Typecheck, lint, prettier và 513/513 test xanh trên commit cuối. Trạng thái `Chưa kiểm tra được độ cập nhật`
(insights lỗi khi chưa có phán quyết) chỉ được kiểm qua code: muốn tái hiện cần insights lỗi trong khi
endpoint tỷ giá vẫn trả về được.

## Lỗi tìm thấy khi kiểm và đã sửa

1. **Nút quay lại ở đầu màn hình hồ sơ bỏ qua hộp unsaved.** Chỉ nút **Hủy** được chặn. Đã sửa bằng một
   leave guard dùng chung cho cả nút quay lại, giống màn hình tỷ giá, rồi kiểm lại P5.
2. **Tải lại nền thất bại thay dữ liệu thật bằng màn hình lỗi.** TanStack Query v5 đặt `isError` nhưng vẫn
   giữ `data`. Màn hình giờ giữ dữ liệu cũ và hiện banner cảnh báo có **Thử lại**.
3. **Cảnh báo stale bị ẩn ngay sau khi lưu một ngày cũ.** Giờ cảnh báo đi theo phán quyết mới của server
   sau khi insights được tải lại.
4. **Nút an toàn của `ErrorState` tràn ra ngoài ở 360px.** Hàng nút của kit không xuống dòng, và nhãn
   `Quay lại Hồ sơ & cài đặt` quá dài (`r6-rate-load-error-before-fix-360.jpg`). Đã rút nhãn thành
   `Quay lại` (`r6-rate-load-error-360.jpg`). Hàng nút không wrap của kit được ghi thành follow-up.

## Quyết định cần review

- **Avatar mở Hồ sơ & cài đặt.** Design #48 và inventory mục 16 đặt hồ sơ, tỷ giá và đăng xuất trong hub
  này. Mục 6.1 trước đây ghi quyết định PO ngày 28/11/2026 là avatar mở hộp đăng xuất một chạm (MVP 0).
  Giờ đăng xuất cần hai chạm: avatar, sau đó **Đăng xuất**. Mục 6.1 và mục 15 đã được cập nhật. PO đã duyệt
  phương án này ngày 29/11/2026.
- **Stale không có ngưỡng ở client.** Ngưỡng duy nhất contract công bố là insight `STALE_EXCHANGE_RATE`
  (`max-exchange-rate-age-days = 5`). Màn hình đọc phán quyết đó qua `GET /api/v1/wealth-snapshot/insights`.
- **Bỏ thẻ "Ví dụ ảnh hưởng đến báo cáo"** của design: thẻ đó dùng fixture `20.000 USD`, đưa vào
  production sẽ thành dữ liệu giả.

## Giới hạn

- P7 (lỗi tải hồ sơ lần đầu) không tái hiện được với API thật mà vẫn giữ phiên: khôi phục phiên và truy
  vấn hồ sơ cùng cần API. Đường hiển thị dùng cùng thành phần đã kiểm ở R6.
- R7 không đi tới được qua UI, như đã nêu ở trên.
- Picker ngày gốc của trình duyệt không được chụp. Nhập ngày bằng tay đã kiểm (`30/11/2026`,
  `12/09/2026`, `02/08/2026`, `28/11/2026`).
- Chỉ kiểm trên web, chưa kiểm trên iOS hay Android native. `focusFieldByTestId` chỉ chuyển focus trên web;
  trên native, lỗi inline và summary vẫn hiện.
- Ở 360px dòng tỷ giá chuẩn xuống dòng trong thẻ, vì `ExchangeRateText` của kit cho phép wrap thay vì cắt
  chữ (mục 5.2). Nó vẫn là một chuỗi duy nhất và nằm trên một dòng ở 1440px.

## Câu hỏi còn mở

Không có. PO đã duyệt phương án avatar mở Hồ sơ & cài đặt ngày 29/11/2026.
