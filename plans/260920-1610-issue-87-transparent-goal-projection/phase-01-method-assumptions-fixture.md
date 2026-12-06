# Phase 1 — Freeze the projection method, assumption ledger and fixture

**Status:** Complete
**Depends on:** Feature #25, `RIKKAUS_WEALTH_OS_MVP_BACKBONE.md:319-329,434-443`, issue #84 fixture

## Context

Issue #84 already froze the goal model, the seven templates and the status thresholds. This phase
does not reopen any of that. It freezes only what issue #87 owns: how the projected value
decomposes into named parts, which assumptions produce it, and which fixture rows make the
unavailable and expired states reviewable.

## Requirements

1. The projected value at the goal date decomposes into exactly two named parts so the breakdown
   column has a stable reading: the future value of the already-allocated amount, and the future
   value of the level monthly contribution stream.
2. Every assumption behind the projection carries a source class. Three classes only: `Bạn nhập`
   for user-entered values, `Hệ thống` for reference conventions the product chose, and
   `Chưa xét` for factors the MVP explicitly does not model.
3. Uncomputable outputs resolve to "Không khả dụng" with the missing input named, per
   `docs/design-guidelines.md` section 9.
4. Expired goals report a lifecycle state rather than a plan-adequacy status, because no future
   contribution month exists to compare against.
5. The six forward goals are copied from issue #84 byte-for-byte in value, so the two artifacts
   reconcile and the planned contributions still total 88,000,000 VND.

## Frozen decomposition

With `n` remaining contribution months, `r` the monthly rate at one twelfth of the user-entered
annual return, and `g = (1 + r)^n`:

- Phần đã phân bổ: `allocated * g`
- Phần đóng góp thêm: `planned * (g - 1) / r`, reducing to `planned * n` when `r` is zero
- Dự phóng tại ngày đích: the sum of the two parts
- Chênh lệch tại ngày đích: dự phóng minus goal amount, signed and labelled thừa or thiếu
- Cần mỗi tháng: the level contribution that makes dự phóng equal the goal amount, rounded up to
  the nearest thousand đồng for display

## Frozen assumption ledger

| Giả định | Nguồn |
|---|---|
| Lợi suất kỳ vọng hằng năm | Bạn nhập |
| Số tiền mục tiêu, số đã phân bổ, ngày đích, đóng góp hàng tháng | Bạn nhập |
| Ghép lãi theo tháng, `r = lợi suất năm / 12` | Hệ thống |
| Đóng góp vào cuối mỗi tháng | Hệ thống |
| Ngày tham chiếu 20/09/2026, tháng đầu tiên được tính là 10/2026 | Hệ thống |
| Ngưỡng 100% và 80% để gán trạng thái | Hệ thống |
| Làm tròn mức cần thiết lên nghìn đồng | Hệ thống |
| Lạm phát | Chưa xét |
| Thuế và phí giao dịch | Chưa xét |
| Biến động thực tế của lợi suất theo năm | Chưa xét |
| Liên kết tự động giữa đóng góp và dòng tiền | Chưa xét |

## Frozen edge-case fixture

| Goal | Ngày đích | Mục tiêu | Đã phân bổ | Điều được minh họa |
|---|---|---:|---:|---|
| Đổi xe gia đình | 31/08/2026 | 800.000.000 | 620.000.000 | Quá hạn và chưa đạt; còn thiếu 180.000.000 ₫ |
| Du lịch châu Âu | 31/07/2026 | 250.000.000 | 250.000.000 | Quá hạn nhưng đã đạt |
| Quà kỷ niệm 20 năm | 30/09/2026 | 120.000.000 | 95.000.000 | Không còn tháng đóng góp nào nên mức cần thiết không khả dụng |

These three goals carry no forward monthly contribution, so the 88,000,000 VND reconciliation of
the six issue #84 goals is unaffected.

## Validation

Recompute the six forward goals and confirm the required contributions, ratios and statuses match
the table in `plan.md` exactly, and that the planned contributions still sum to 88,000,000 VND.
Confirm each edge-case goal produces the intended state under the frozen rule rather than under a
special case written for that row.

## Risk and rollback

Risk: the decomposition could be read as the production formula. Mitigation: the artifact labels
it a design-side illustration and names Backend issue #89 as the owner. Rollback is editing this
phase file; nothing outside the plan directory depends on it yet.
