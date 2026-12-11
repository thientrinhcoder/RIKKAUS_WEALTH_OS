---
title: "Feature #29 cross-domain search & filter — phần còn lại (#99, #100)"
description: "Hoàn tất search/filter cho bốn catalog: spec design #99, goals search/filter (#100-A), đồng bộ ba catalog đã có và tìm asset theo symbol (#100-B)."
status: in-progress
priority: P1
effort: "2d"
issue: 29
tags: [frontend, design, backend, search, filters, mvp-1d]
blockedBy: []
blocks: []
created: 2026-12-10
---

# Feature #29 — cross-domain search & filter (phần còn lại)

## Trạng thái đầu vào

| Task | Trạng thái | Ghi chú |
|---|---|---|
| #101 Backend | Đã đóng (PR #161) | Contract ở `docs/api-contract-conventions.md` mục search & filters; plan `plans/261122-1538-GH-101-search-basic-filters/` |
| #99 Design | Mở | Phase 1 |
| #100 Frontend | Mở | Phase 2 (goals) và phase 3 (ba catalog đã có + symbol) |

Blocker cấp feature #13, #16, #19, #24 và primitive #117 đã đóng. Assets, liabilities và cash-flow
đã có search/filter server-side, trạng thái lưu trên URL (từ #52, #61, #70). Goals (`goal-list-screen.tsx`)
chưa có.

## Outcome

Người dùng pilot tìm, lọc, sắp xếp và xóa bộ lọc ở cả bốn catalog với cùng một ngữ nghĩa và cùng
primitive #117 (`SearchField`, `FilterBar`, `FilterSheet`). Gõ `fpt` ở Tài sản ra `Cổ phiếu FPT` theo mã.
Ở Mục tiêu, gõ `du phong` ra `Quỹ dự phòng 6 tháng`, chọn `Chậm kế hoạch` chỉ còn các mục tiêu chậm.
Kết quả không bao giờ lộ record ngoài ownership.

## Quyết định PO (chốt 10/12/2026)

1. Giữ tìm không dấu (`thao dien` khớp `Thảo Điền`).
2. **Thêm `symbol` vào `q` của assets.** Nhãn ô tìm: `Tìm theo tên, mã, tổ chức hoặc ghi chú`.
3. **Thu chi giữ `Tìm theo ghi chú`.** Danh mục lọc bằng bộ lọc, không tìm theo nhãn.
4. Chip trạng thái mục tiêu (`Tất cả / Đúng kế hoạch / Có rủi ro / Chậm kế hoạch`) lọc **phía client**
   từ `useGoalProjectionsQuery`. Server không lọc theo trạng thái (trạng thái là kết quả projection).
5. Không thêm alias `type` cho `entryType`.

## Contract ngữ nghĩa chung (nguồn cho cả ba phase)

| Catalog | Ô tìm (`searchLabel`) | `q` server tìm trong | Bộ lọc FE | Sort FE (mặc định in đậm) |
|---|---|---|---|---|
| Tài sản | `Tìm theo tên, mã, tổ chức hoặc ghi chú` | name, symbol, institution, notes | Danh mục, Tiền tệ, Thanh khoản | **`-valuationDate`**, `valuationDate`, `name`, `-name` |
| Công nợ | `Tìm theo tên hoặc ghi chú` | name, notes | Danh mục, Tiền tệ | **`nextPaymentDate`**, `-nextPaymentDate`, `name`, `-name` |
| Thu chi | `Tìm theo ghi chú` | notes | Loại (segment), Thời điểm, Danh mục, Tiền tệ, Tháng | **`-effectiveDate`** (không có điều khiển sort) |
| Mục tiêu | `Tìm theo tên mục tiêu` | name | Loại mục tiêu (`type`), Trạng thái (client) | **`targetDate`**, `-targetDate`, `name`, `-name` |

Quy tắc chung mọi catalog:

- Trạng thái search/filter/sort nằm trên URL (giá trị mặc định bị bỏ khỏi URL). Quay lại từ chi tiết thì giữ nguyên, giá trị lạ bị bỏ qua.
- `q` debounce, strip; chuỗi rỗng = không lọc.
- Chip "đang áp dụng" bỏ được từng cái. `Xóa từ khóa và bộ lọc` xóa `q` và mọi filter, **giữ sort** (và giữ tháng ở Thu chi).
- No-results: tiêu đề `Không tìm thấy <đối tượng>`, action `Xóa từ khóa và bộ lọc`, mô tả nói rõ từ khóa/bộ lọc đang được giữ. Empty-catalog (chưa có record) là state khác, có action `Thêm …`.
- Lỗi tải giữ nguyên từ khóa và bộ lọc. Dữ liệu cũ khi refetch lỗi được báo rõ.
- Phone: bộ lọc trong `FilterSheet`. Tablet/desktop: bộ lọc inline.

## Phases (chạy song song, mỗi phase một worktree và một PR)

| # | Phase | File | Task | Sở hữu file | Status |
|---|---|---|---|---|---|
| 1 | Spec design và review HTML | [phase-01-design-spec.md](phase-01-design-spec.md) | #99 | `docs/design-guidelines/08-forms-data-entry.md`, `docs/search-basic-filters-review.html`, `docs/review-index.html` | pending |
| 2 | Goals search/filter/sort | [phase-02-goals-search-filter.md](phase-02-goals-search-filter.md) | #100 | `apps/mobile/src/features/goals/*`, `apps/mobile/src/app/(app)/goals/**` (chỉ khi cần), `docs/manual-test-guide-goals-search-filters.md` | pending |
| 3 | Đồng bộ ba catalog + asset symbol | [phase-03-catalog-alignment-symbol.md](phase-03-catalog-alignment-symbol.md) | #100 (+ BE) | `apps/mobile/src/features/{assets,liabilities,cash-flow}/*`, `services/api/.../assets/domain/AssetSearchImpl.java`, `services/api` OpenAPI, `docs/api-contract-conventions.md`, `docs/manual-test-guide-search-filters.md` | pending |

Không phase nào được sửa `apps/mobile/src/components/**` (primitive #117). Nếu phát hiện lỗi primitive,
ghi vào report và báo controller, không tự sửa. File sinh từ OpenAPI phía mobile (nếu đổi) thuộc phase 3.

## Acceptance criteria (feature)

- [ ] Bảng contract trên đúng với UI của cả bốn catalog và với API (phase 2, 3).
- [ ] Clear/reset, no-results, active-filter dùng primitive #117; không có primitive riêng theo trang.
- [ ] User B không thấy record của A với cùng `q` (chạy qua API thật).
- [ ] Screenshot 360px và 1440px cho mỗi catalog: có kết quả, đang lọc (chip), no-results, sheet bộ lọc (phone).
- [ ] Review HTML #99 mở được, đúng Quiet Heritage. PO duyệt bằng mắt.
- [ ] Mỗi phase có kịch bản test viết trước khi code, chạy bởi agent tester; evidence ở `plans/reports/`.
- [ ] `npm run typecheck`, `lint`, `test` (test có sẵn) xanh ở `apps/mobile`. Ở phase 3, `clean verify` và drift check `openapi.json` xanh ở `services/api`.

## Verification gap

Không viết unit test mới (chỉ đạo PO). Regression được bắt bằng việc chạy lại các manual test guide.
