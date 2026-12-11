# Phase 2 — Goals search, filter, sort (#100-A)

Status: pending · Worktree/branch riêng · PR tham chiếu #100

## Context

- Contract chung: [plan.md](plan.md). API: `GET /api/v1/goals?q=&type=&sort=` (`docs/api-contract-conventions.md` mục search & filters). `q` tìm trong `name`; `type` nhiều giá trị; sort `targetDate` (mặc định), `-targetDate`, `name`, `-name`.
- Mẫu cần theo (đọc, không sửa): `apps/mobile/src/features/liabilities/liability-list-screen.tsx`, `liability-queries.ts`, `liability-list-memory.ts`.
- File chính: `apps/mobile/src/features/goals/goal-list-screen.tsx`, `goal-queries.ts`, `goal-catalog.ts`; projection: `apps/mobile/src/features/goal-projection/projection-queries.ts` (`useGoalProjectionsQuery`, chỉ đọc).
- Review goals đã có segment trạng thái: `docs/generic-financial-goals-templates-review.html` (khoảng dòng 600).

## Requirements

1. `useGoalListQuery(params)` nhận `{ q, type, sort }`, gửi tham số chỉ khi khác mặc định. Query key gồm params. Các cache invalidation hiện có (create/update/delete) vẫn làm mới mọi biến thể list.
2. Màn `Mục tiêu`: `FilterBar` với `searchLabel="Tìm theo tên mục tiêu"`. Bộ lọc `Loại mục tiêu` lấy từ `GOAL_TYPE_LABELS`, `Sắp xếp` với 4 sort. Segment trạng thái `Tất cả / Đúng kế hoạch / Có rủi ro / Chậm kế hoạch` lọc client theo projection. Mục tiêu chưa có projection hoặc projection lỗi chỉ hiện ở `Tất cả`.
3. Trạng thái trên URL (`q`, `type`, `sort`, `status`), có list-memory để quay lại từ chi tiết giữ bộ lọc, giống liabilities.
4. Đủ các state: loading, error (giữ từ khóa), no-results (`Không tìm thấy mục tiêu` + `Xóa từ khóa và bộ lọc`), empty catalog (giữ như hiện tại), stale-refetch.
5. Phone dùng `FilterSheet`; tablet/desktop inline. Không sửa `components/**`.

## Test scenarios (viết trước khi code)

Viết vào `docs/manual-test-guide-goals-search-filters.md`. Dữ liệu tối thiểu cho user A gồm `Quỹ dự phòng 6 tháng` (EMERGENCY_FUND), `Mua căn hộ Thủ Đức` (HOME_PURCHASE), `Học phí đại học cho Minh` (EDUCATION), `Trả hết vay tiêu dùng` (DEBT_REDUCTION), với ít nhất một goal mỗi trạng thái projection. User B có `Quỹ dự phòng 6 tháng` trùng tên. Các case tối thiểu:

- `du phong` không dấu ra goal của A, không lộ goal của B.
- Lọc `type` Giáo dục + Mua nhà.
- Sort `name` / `-targetDate`.
- Chip trạng thái kết hợp với `q`.
- No-results rồi xóa bộ lọc.
- Reload URL giữ trạng thái; quay lại từ chi tiết giữ trạng thái.
- 360px dùng sheet, 1440px inline.
- Lỗi mạng giữ từ khóa.

## Validation

`npm run typecheck && npm run lint && npm test` ở `apps/mobile`. Agent tester chạy mọi scenario trên app web với API local thật (theo `docs/local-fixtures-guide.md`). Screenshot 360px và 1440px lưu ở `plans/reports/assets-gh-100-goals/`. Report: `plans/reports/manual-verification-261210-1612-gh-100-goals-search-filters.md`. Nhớ restart Expo preview sau mỗi lần sửa (Metro trên volume ngoài không bắt được thay đổi).

## Todo

- [ ] Test scenarios
- [ ] Query params + key
- [ ] Màn hình + URL state + memory
- [ ] Gates + manual run + screenshots + report
