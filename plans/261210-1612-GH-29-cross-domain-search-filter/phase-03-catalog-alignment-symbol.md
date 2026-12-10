# Phase 3 — Đồng bộ ba catalog đã có + tìm tài sản theo mã (#100-B, backend nhỏ)

Status: pending · Worktree/branch riêng · PR tham chiếu #100

## Context

- Contract chung: [plan.md](plan.md). Ba màn đã có search/filter: `apps/mobile/src/features/assets/asset-list-screen.tsx`, `liabilities/liability-list-screen.tsx`, `cash-flow/cash-flow-list-screen.tsx`.
- Backend: `services/api/src/main/java/com/rikkaus/wealth/assets/domain/AssetSearchImpl.java` (dòng ~44 liệt kê `name`, `institution`, `notes`). Contract: `docs/api-contract-conventions.md`. Guide: `docs/manual-test-guide-search-filters.md`. Plan #101: `plans/261122-1538-GH-101-search-basic-filters/`.
- Build BE cần JDK 25 qua `JAVA_HOME` (java mặc định là 21).

## Requirements

### Backend (dùng skill backend-development)

1. Thêm `symbol` vào predicate `q` của assets, cùng cách bỏ dấu và escape. Thứ tự sort không đổi.
2. Cập nhật mô tả tham số `q` trong OpenAPI, regenerate `openapi.json`. Nếu mô tả đổi file contract sinh ở mobile thì chạy `npm run api:generate`. Cập nhật `docs/api-contract-conventions.md` và `docs/manual-test-guide-search-filters.md` (case mới: `fpt` → `Cổ phiếu FPT`, `e1vf` → `Chứng chỉ quỹ E1VFVN30`, user B có cùng mã thì không lộ).
3. Không migration, không unit test mới. `clean verify` + drift check xanh.

### Frontend

1. Asset `searchLabel` → `Tìm theo tên, mã, tổ chức hoặc ghi chú`.
2. Rà ba màn theo bảng contract và quy tắc chung trong plan.md, sửa chỗ lệch. Đã thấy: tiêu đề no-results Thu chi là `Không có kết quả phù hợp` trong khi hai màn kia là `Không tìm thấy <đối tượng>`. Kiểm thêm: reset có giữ sort/tháng không, đếm kết quả/live region, chip, focus sau khi xóa, nhãn sheet.
3. Ghi lại mọi chỗ lệch đã sửa và chỗ cố ý giữ (ví dụ Thu chi không có sort, sheet tên `Bộ lọc cơ bản`) trong report.
4. Không sửa `components/**`, `features/goals/**`.

## Test scenarios (viết trước khi code)

Viết vào `docs/manual-test-guide-search-filters.md`, thêm một phần "Trên app". Với mỗi catalog:

- Gõ không dấu.
- Một filter, rồi hai filter.
- Bỏ một chip.
- `Xóa từ khóa và bộ lọc` giữ sort (và giữ tháng ở Thu chi).
- No-results.
- Reload giữ URL.
- Quay lại từ chi tiết giữ trạng thái.
- Hai viewport.

Thêm các case API symbol và ownership ở trên.

## Validation

- BE: `clean verify`, chạy các case symbol qua HTTP vào PostgreSQL Docker.
- FE: `npm run typecheck && npm run lint && npm test`, rồi agent tester chạy scenario trên app web với API local đã có symbol.
- Screenshot 360px và 1440px cho ba catalog (có kết quả, chip, no-results, sheet) ở `plans/reports/assets-gh-100-catalogs/`.
- Report: `plans/reports/manual-verification-261210-1612-gh-100-catalog-alignment.md`.
- Restart Expo preview sau mỗi lần sửa.

## Todo

- [ ] Test scenarios
- [ ] BE symbol + OpenAPI + docs
- [ ] FE đồng bộ ba màn
- [ ] Gates + manual run + screenshots + report
