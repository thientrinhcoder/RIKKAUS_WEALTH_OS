# Phase 1 — Spec design search & basic filters (#99)

Status: review-ready (chờ PO duyệt bằng mắt) · Worktree/branch riêng · PR đóng #99

## Context

- Contract ngữ nghĩa chung và quyết định PO: [plan.md](plan.md).
- Guideline: `docs/design-guidelines.md` (index), đọc part 1 và các part index map tới (08 forms/search, 11 states, 12 a11y/tone, 06 responsive, 14 checklist, 16 clickable-mockup contract).
- Review HTML có sẵn để đối chiếu: `docs/asset-catalog-common-crud-review.html`, `docs/liability-catalog-schedules-collateral-review.html`, `docs/cash-flow-entry-catalog-crud-review.html`, `docs/generic-financial-goals-templates-review.html`.
- Code thật đang chạy (chỉ đọc): `apps/mobile/src/features/{assets,liabilities,cash-flow}/*-list-screen.tsx`, `apps/mobile/src/components/data/filter-{bar,sheet}.tsx`.

## Requirements

1. Thêm vào `docs/design-guidelines/08-forms-data-entry.md` một mục "Search & basic filters across catalogs": ma trận 4 catalog (nhãn ô tìm, trường được tìm, bộ lọc, sort, mặc định), quy tắc reset/giữ, thứ tự ưu tiên kết quả, copy cho no-results/empty/error, hành vi phone/tablet/desktop, a11y (nhãn, đếm kết quả qua live region, focus sau khi xóa bộ lọc).
2. Tạo `docs/search-basic-filters-review.html`: clickable mockup tự chứa theo contract part 16, Quiet Heritage. Có 4 catalog, state matrix (default, đang gõ, có chip, no-results, empty catalog, loading, error, stale), toggle 360/768/1440. Dữ liệu tiếng Việt thực tế (ví dụ `Căn hộ Thảo Điền 6.100.000.000 ₫`, `Cổ phiếu FPT` mã `FPT`, `Quỹ dự phòng 6 tháng`).
3. Thêm link vào `docs/review-index.html`.
4. Không thêm behavior ngoài feature: không saved search, không query builder.

## Validation

Mở HTML trong trình duyệt ở 360, 768, 1440; chụp screenshot từng catalog và state; lưu vào `plans/reports/assets-gh-29-design/`. Theo `AGENTS.md`, đây là artifact design-only nên bỏ qua lint/test. Cổng hoàn thành là PO duyệt bằng mắt.

## Todo

- [x] Mục spec trong part 08 (mục 8.2)
- [x] Review HTML + link index
- [x] Screenshot 360/768/1440
- [x] Report `plans/reports/design-261210-1612-gh-99-search-filters.md`
