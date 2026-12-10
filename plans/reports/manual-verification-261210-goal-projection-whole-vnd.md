# Xác minh thủ công — làm tròn phần dự phóng về đồng (cắt phần lẻ)

Quyết định của Product Owner ngày 10/12/2026: mỗi phần của số dự phóng tại ngày đích (`fromAllocated`,
`fromContributions`) được làm tròn về đồng bằng cách **giữ phần nguyên, bỏ phần lẻ** (`RoundingMode.DOWN`),
rồi mới cộng, nên hai phần cộng lại đúng bằng `total` và `gapToTarget = total − targetAmount`. Mức đóng góp
cần thiết giữ quy tắc cũ (làm tròn lên 1.000 ₫, `UP_TO_1000_VND`); phần trăm và ngưỡng trạng thái không đổi.

Không có unit test (theo chỉ đạo của dự án); bằng chứng là response HTTP thật trước và sau khi đổi.

## Test case (viết trước khi sửa code)

Ngày tham chiếu **10/12/2026** (`Asia/Ho_Chi_Minh`), tháng góp đầu tiên 01/2027. Tài khoản fixture
`rounding.be@example.com`. Kỳ vọng tính trước bằng `Decimal` 34 chữ số, cùng công thức với calculator.

| Mã | Goal | Đầu vào | n | Phần lẻ chính xác |
|---|---|---|---:|---|
| W1 | Mua nhà cho con | mục tiêu 3.000.000.000 ₫, đã phân bổ 1.200.000.000 ₫, góp 25.000.000 ₫/tháng, 6 %/năm, đích 30/09/2031 | 57 | `…665,1345…` và `…271,3940…` |
| W2 | Quỹ mua đất nền | mục tiêu 4.500.000.000 ₫, đã phân bổ 2.734.512.345,50 ₫, góp 1.318.637.849,50 ₫/tháng, 0 %/năm, đích 31/01/2027 | 1 | `,50` và `,50` (ví dụ của PO) |
| W3 | Mua căn hộ | mục tiêu 3.500.000.000 ₫, đã phân bổ 600.000.000 ₫, góp 25.000.000 ₫/tháng, 7 %/năm, đích 31/01/2031 | 49 | `…515,3038…` và `…252,1700…`; thiếu hụt (gap âm) |
| W4 | Quỹ sửa nhà | mục tiêu 300.000.000 ₫, đã phân bổ 150.000.000,99 ₫, góp 5.000.000,99 ₫/tháng, 0 %/năm, đích 31/12/2027 | 12 | `,99` và `,88`: phải cắt, không làm tròn lên |

Kỳ vọng `projectedAtTargetDate` (`fromAllocated` + `fromContributions` = `total`; `gapToTarget`):

| Mã | Trước (half up 2 số lẻ) | Sau (cắt về đồng) |
|---|---|---|
| W1 | 1594581665.13 + 1644090271.39 = 3238671936.52; gap 238671936.52 | 1594581665.00 + 1644090271.00 = 3238671936.00; gap 238671936.00 |
| W2 | 2734512345.50 + 1318637849.50 = 4053150195.00; gap −446849805.00 | 2734512345.00 + 1318637849.00 = 4053150194.00; gap −446849806.00 |
| W3 | 797859515.30 + 1413282252.17 = 2211141767.47; gap −1288858232.53 | 797859515.00 + 1413282252.00 = 2211141767.00; gap −1288858233.00 |
| W4 | 150000000.99 + 60000011.88 = 210000012.87; gap −89999987.13 | 150000000.00 + 60000011.00 = 210000011.00; gap −89999989.00 |

Điều kiện đạt cho mỗi case:

1. Sau khi đổi: các số tiền trên khớp bảng; `fromAllocated + fromContributions = total` và
   `total − targetAmount = gapToTarget` đúng tuyệt đối; mọi số tiền trên dây kết thúc bằng `.00`
   (trường vẫn là số 2 số lẻ, `0.00` được serialize như các bản ghi khác).
2. `requiredMonthlyContribution`, `contributionCoveragePercent`, `status`, `completionPercent`,
   `calculation` giống hệt trước và sau.
3. `method.rounding` sau khi đổi nêu quy tắc mới (giữ phần nguyên, bỏ phần lẻ).

## Kết quả: 4/4 case đạt

Chạy ngày **10/12/2026** giờ Việt Nam qua HTTP.

| | |
|---|---|
| Trước | jar đóng từ `origin/main` `9d20d1b` (chưa sửa) |
| Sau | jar đóng từ working tree có thay đổi, sau `./mvnw verify` xanh |
| Database | container dùng một lần `rikkaus-pg-whole-vnd`, `postgres:18.6-alpine3.24`, `127.0.0.1:5490`; cùng một database cho cả hai lần nên `goalId` giống nhau; đã xóa sau khi chạy |
| API | `--spring.profiles.active=local --server.port=8389`, JDK 25; log có `Started RikkausWealthApplication`; đã dừng sau khi chạy |
| Tài khoản | `rounding.be@example.com`, chèn thẳng vào `wealth.users` với `invitation_accepted_at` (thiếu cột này API trả `403 invitation-not-accepted`); token mint bằng secret phát triển của profile `local`, không ghi vào tài liệu |
| Cách gửi | script Python: `POST /api/v1/goals` cho W1–W4 (đều `201`), rồi `GET /api/v1/goal-projections/{goalId}`; `projectedAtTargetDate` dưới đây là chữ trên dây, `reconciles` kiểm `fromAllocated + fromContributions = total` và `total − targetAmount = gapToTarget` bằng `Decimal` |

### Trước (quy tắc cũ)

```text
W1 200 "projectedAtTargetDate":{"fromAllocated":1594581665.13,"fromContributions":1644090271.39,"total":3238671936.52,"gapToTarget":238671936.52} reconciles=True
   unchanged-fields {"requiredMonthlyContribution": "21371000.00", "contributionCoveragePercent": "116.98", "status": "ON_TRACK", "completionPercent": "40.00", "calculation": {"monthlyRatePercent": "0.500000", "growthFactor": "1.3288180543"}}
   rounding: Intermediate values carry 34 significant digits. Each part of the projected amount is rounded half up to 2 decimals before they are added, so the parts add up to the total. Percentages are rounded down to 2 decimals.
W2 200 "projectedAtTargetDate":{"fromAllocated":2734512345.50,"fromContributions":1318637849.50,"total":4053150195.00,"gapToTarget":-446849805.00} reconciles=True
   unchanged-fields {"requiredMonthlyContribution": "1765488000.00", "contributionCoveragePercent": "74.68", "status": "BEHIND", "completionPercent": "60.76", "calculation": {"monthlyRatePercent": "0.000000", "growthFactor": "1.0000000000"}}
   rounding: Intermediate values carry 34 significant digits. Each part of the projected amount is rounded half up to 2 decimals before they are added, so the parts add up to the total. Percentages are rounded down to 2 decimals.
W3 200 "projectedAtTargetDate":{"fromAllocated":797859515.30,"fromContributions":1413282252.17,"total":2211141767.47,"gapToTarget":-1288858232.53} reconciles=True
   unchanged-fields {"requiredMonthlyContribution": "47800000.00", "contributionCoveragePercent": "52.30", "status": "BEHIND", "completionPercent": "17.14", "calculation": {"monthlyRatePercent": "0.583333", "growthFactor": "1.3297658588"}}
   rounding: Intermediate values carry 34 significant digits. Each part of the projected amount is rounded half up to 2 decimals before they are added, so the parts add up to the total. Percentages are rounded down to 2 decimals.
W4 200 "projectedAtTargetDate":{"fromAllocated":150000000.99,"fromContributions":60000011.88,"total":210000012.87,"gapToTarget":-89999987.13} reconciles=True
   unchanged-fields {"requiredMonthlyContribution": "12500000.00", "contributionCoveragePercent": "40.00", "status": "BEHIND", "completionPercent": "50.00", "calculation": {"monthlyRatePercent": "0.000000", "growthFactor": "1.0000000000"}}
   rounding: Intermediate values carry 34 significant digits. Each part of the projected amount is rounded half up to 2 decimals before they are added, so the parts add up to the total. Percentages are rounded down to 2 decimals.
```

### Sau (cắt về đồng)

```text
W1 200 "projectedAtTargetDate":{"fromAllocated":1594581665.00,"fromContributions":1644090271.00,"total":3238671936.00,"gapToTarget":238671936.00} reconciles=True
   unchanged-fields {"requiredMonthlyContribution": "21371000.00", "contributionCoveragePercent": "116.98", "status": "ON_TRACK", "completionPercent": "40.00", "calculation": {"monthlyRatePercent": "0.500000", "growthFactor": "1.3288180543"}}
   rounding: Intermediate values carry 34 significant digits. Each part of the projected amount is rounded to whole VND by keeping its integer part and dropping the fraction before they are added, so the parts add up to the total. Percentages are rounded down to 2 decimals.
W2 200 "projectedAtTargetDate":{"fromAllocated":2734512345.00,"fromContributions":1318637849.00,"total":4053150194.00,"gapToTarget":-446849806.00} reconciles=True
   unchanged-fields {"requiredMonthlyContribution": "1765488000.00", "contributionCoveragePercent": "74.68", "status": "BEHIND", "completionPercent": "60.76", "calculation": {"monthlyRatePercent": "0.000000", "growthFactor": "1.0000000000"}}
   rounding: Intermediate values carry 34 significant digits. Each part of the projected amount is rounded to whole VND by keeping its integer part and dropping the fraction before they are added, so the parts add up to the total. Percentages are rounded down to 2 decimals.
W3 200 "projectedAtTargetDate":{"fromAllocated":797859515.00,"fromContributions":1413282252.00,"total":2211141767.00,"gapToTarget":-1288858233.00} reconciles=True
   unchanged-fields {"requiredMonthlyContribution": "47800000.00", "contributionCoveragePercent": "52.30", "status": "BEHIND", "completionPercent": "17.14", "calculation": {"monthlyRatePercent": "0.583333", "growthFactor": "1.3297658588"}}
   rounding: Intermediate values carry 34 significant digits. Each part of the projected amount is rounded to whole VND by keeping its integer part and dropping the fraction before they are added, so the parts add up to the total. Percentages are rounded down to 2 decimals.
W4 200 "projectedAtTargetDate":{"fromAllocated":150000000.00,"fromContributions":60000011.00,"total":210000011.00,"gapToTarget":-89999989.00} reconciles=True
   unchanged-fields {"requiredMonthlyContribution": "12500000.00", "contributionCoveragePercent": "40.00", "status": "BEHIND", "completionPercent": "50.00", "calculation": {"monthlyRatePercent": "0.000000", "growthFactor": "1.0000000000"}}
   rounding: Intermediate values carry 34 significant digits. Each part of the projected amount is rounded to whole VND by keeping its integer part and dropping the fraction before they are added, so the parts add up to the total. Percentages are rounded down to 2 decimals.
```

Đối chiếu điều kiện đạt:

1. Mọi số tiền sau khi đổi khớp bảng kỳ vọng, kết thúc bằng `.00`, và `reconciles=True` ở cả bốn case. W2
   tái hiện đúng ví dụ của PO: 2.734.512.345 ₫ + 1.318.637.849 ₫ = 4.053.150.194 ₫ (trước đó là
   4.053.150.195,00 ₫). W4 cho thấy phần lẻ `,99` và `,88` bị bỏ, không làm tròn lên.
2. `requiredMonthlyContribution`, `contributionCoveragePercent`, `status`, `completionPercent`, `calculation`
   giống hệt giữa trước và sau (so `diff` hai dòng `unchanged-fields`, không khác biệt).
3. `method.rounding` sau khi đổi nêu quy tắc mới.

## Kiểm tra khác

- `./mvnw -B verify -Dopenapi.update=true` (JDK 25): BUILD SUCCESS, 123 integration test, 0 fail; spotless
  `check` chạy ở `validate`. `openapi.json` đổi đúng ba chuỗi `rounding`, hai mô tả và bốn ví dụ của breakdown.
- `npm run api:generate` rồi `npm run api:check` trong `apps/mobile`: client sinh lại khớp contract.
- `projection-method-dialog.tsx` bước 3–5 chỉ đặt các trường của response vào công thức và không nêu quy tắc
  làm tròn, nên không sửa copy; với quy tắc mới, bước 5 "Dự phóng tại ngày đích" hiển thị hai phần cộng lại
  đúng bằng tổng.

## Khoảng trống xác minh

Không có unit test cho calculator (theo chỉ đạo của dự án). Không có test tự động nào khẳng định giá trị của
breakdown; `OpenApiContractIT` chỉ khóa ví dụ và mô tả trong contract. Hồi quy chỉ được phát hiện bằng cách
chạy lại bốn case trên.
