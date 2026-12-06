# Phase 1 — Freeze indicator definitions, thresholds, and scenarios

Status: Complete

## Context

Feature #23 names five indicators and six insight rules but does not yet own their formulas,
denominators, reference bands, or the essential-expense mapping. The Design task must propose
them precisely enough to review, while marking every choice the Feature Contract does not own as a
Product Owner decision rather than designing it in silently.

## Canonical inputs

Source of truth is the section 16.3 baseline fixture plus the issue #69 sixteen-record cash-flow
catalog and the issue #66 asset and liability grouping.

| Input | Value | Source |
|---|---:|---|
| Tiền và ngân hàng | 650.000.000 ₫ | Tiền mặt dự phòng 148.000.000 + Tài khoản USD 20.000 USD × 25.100 = 502.000.000 |
| Tiền gửi có kỳ hạn | 1.200.000.000 ₫ | Danh mục tài sản |
| Nhóm tài sản thanh khoản | 1.850.000.000 ₫ | Tổng hai dòng trên, khớp 15,4% của 12.002.000.000 trong review #66 |
| Tổng tài sản | 12.002.000.000 ₫ | Section 16.3 |
| Tổng công nợ | 1.532.000.000 ₫ | Khoản vay mua căn hộ 1.500.000.000 + Thẻ tín dụng 32.000.000 |
| Thu nhập 09/2026 | 180.000.000 ₫ | 7 bản ghi thu nhập của review #69 |
| Chi phí 09/2026 | 92.000.000 ₫ | 9 bản ghi chi phí của review #69 |
| Chi phí thiết yếu định kỳ quy về tháng | 61.600.000 ₫ | 23.400.000 + 18.750.000 + 5.400.000/12 + 8.250.000/3 + 10.000.000 + 6.250.000 |
| Trả nợ định kỳ 09/2026 | 16.250.000 ₫ | Thanh toán gốc công nợ 10.000.000 + Thanh toán lãi 6.250.000 |
| Thu nhập thụ động 09/2026 | 21.565.000 ₫ | 4 bản ghi thu nhập có liên kết tài sản |

## Five indicator definitions

1. **Số tháng dự phòng** = nhóm tài sản thanh khoản ÷ chi phí thiết yếu định kỳ quy về tháng.
   The denominator is the recurring normalized figure, not one month's total, so a one-time
   expense cannot move the indicator.
2. **Gánh nặng trả nợ định kỳ** = trả nợ định kỳ trong kỳ ÷ tổng thu nhập trong kỳ.
3. **Số dư tiền thấp nhất theo dự báo** = giá trị nhỏ nhất của số dư tiền cuối tháng trong ba
   tháng dự báo, bắt đầu từ số dư tiền và ngân hàng cuối kỳ báo cáo.
4. **Tỷ trọng thu nhập thụ động** = thu nhập có liên kết tài sản ÷ tổng thu nhập trong kỳ.
5. **Tỷ trọng chi phí thiết yếu** = chi phí thuộc nhóm thiết yếu ÷ tổng chi phí trong kỳ.

## Essential-expense mapping proposed for approval

Thiết yếu: Chi phí sinh hoạt, Nhà ở, Y tế, Bảo hiểm, Thuế và phí, Thanh toán gốc công nợ,
Thanh toán lãi. Có thể điều chỉnh: Giáo dục, Chi phí khác.

09/2026 thiết yếu = 76.700.000 ₫; có thể điều chỉnh = 15.300.000 ₫; tổng = 92.000.000 ₫.

Giáo dục is the contested row and is raised as an explicit PO decision.

## Reference bands

| Chỉ số | Đang ổn | Theo dõi | Cần chú ý |
|---|---|---|---|
| Số tháng dự phòng | ≥ 6 | 3 – 6 | < 3 |
| Gánh nặng trả nợ định kỳ | ≤ 25% | 25 – 35% | > 35% |
| Số dư tiền thấp nhất | ≥ 61.600.000 ₫ | 0 – 61.600.000 ₫ | < 0 |
| Tỷ trọng thu nhập thụ động | thông tin: Cao ≥ 50%, Trung bình 20 – 50%, Thấp < 20% | | |
| Tỷ trọng chi phí thiết yếu | ≤ 70% | 70 – 80% | > 80% |

## Six rule thresholds

1. Chi vượt thu — tổng chi kỳ > tổng thu kỳ.
2. Dự báo dòng tiền chuyển âm — số dư tiền dự báo của bất kỳ tháng nào < 0.
3. Dự phòng dưới ngưỡng tham chiếu — số tháng dự phòng < 3.
4. Trả nợ định kỳ chiếm tỷ trọng cao — gánh nặng trả nợ > 35% thu nhập kỳ.
5. Thanh khoản có thể không đủ cho nghĩa vụ sắp tới — tiền và ngân hàng < tổng nghĩa vụ đến hạn
   trong 30 ngày.
6. Thu nhập phụ thuộc một nguồn — nguồn thu lớn nhất > 60% tổng thu nhập kỳ.

## Anti-double-count rule

Bản ghi "Nhà ở" 18.750.000 ₫ và cặp "Thanh toán gốc công nợ" 10.000.000 ₫ cộng "Thanh toán lãi"
6.250.000 ₫ cùng liên kết tới Khoản vay mua căn hộ. Chỉ hai danh mục thanh toán nợ được tính vào
gánh nặng trả nợ. Dự báo dùng bản ghi dòng tiền định kỳ; một kỳ thanh toán trong lịch công nợ chỉ
được cộng thêm khi chưa có bản ghi định kỳ liên kết cùng khoản nợ. Cả hai quy tắc được nêu rõ trên
màn hình vì fixture hiện chứa cả hai cách nhập.

## Four review scenarios

| Kịch bản | Kỳ | Mục đích |
|---|---|---|
| Cơ sở | 09/2026 | Fixture đã duyệt, một quy tắc kích hoạt |
| Áp lực | 10/2026 | Biến thể có kiểm soát, cả sáu quy tắc kích hoạt |
| Chưa có dữ liệu | 09/2026 | Toàn bộ chỉ số ở trạng thái Không khả dụng |
| Một phần | 09/2026 | Chưa có bản ghi thu nhập; mẫu số thiếu không tạo 0% |

## Validation

Every scenario total recomputes in the artifact from its own visible input rows. The baseline
scenario reconciles with review #69 (180.000.000 / 92.000.000 / 88.000.000) and review #66
(12.002.000.000 / 1.532.000.000 / 10.470.000.000).

## Risk and rollback

The essential-expense mapping and the two double-count rules are design proposals. If the Feature
Contract resolves them differently, only the mapping table and the two rule notes change; the
screens, states and anatomy stay valid. Rollback is deleting the artifact file.
