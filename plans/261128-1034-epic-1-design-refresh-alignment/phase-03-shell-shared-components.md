# Phase 3 — Shell and shared components

All paths are under `apps/mobile/src/`. Design reference:
`docs/design-system-responsive-shell-review.html`.

## Shell

- [x] `components/shell/top-app-bar.tsx`: navy 64px bar with the white Source Serif wordmark
      `Rikkaus` (tracking .22em), a 2px `goldLight` bottom rule, the route title, and a 40px
      avatar circle with initials. Phase 4 wires the avatar's action.
- [x] `components/shell/destinations.ts:39`: change the label to `Tài sản & Nợ`. Check that it
      does not truncate at 360 px or in the 96px rail.
- [x] `components/shell/destination-item.tsx:75-114`: replace the filled pill with the inset
      line indicator (top on phone; left plus `primaryContainer` fill on rail and sidebar).
- [x] `nav-rail.tsx:51` → 96; `sidebar.tsx:50` → 240 (G16).
- [x] `app-shell.tsx:67, 79-81`: use the 720 content width. Pin `Thêm` bottom-right above the
      bottom nav on phone and bottom-left on tablet and desktop (G14). Add the optional two-column
      grid on tablet.
- [x] `shell/create-action.tsx:63`: title `Thêm bản ghi`, add the description paragraph and a
      `Hủy` button (G15).

## Shared components

- [x] `components/action/action-button.tsx`: label uses `buttonLabel` (12px 600 uppercase,
      tracking .09em). Destructive is a white fill with red text and border, and keeps the alert
      icon. Tonal is transparent with a primary border. Heights stay 52/48/44.
- [x] `components/data/cards/card-shell.tsx`, `kpi-card.tsx`: 2px navy top rule, 24 padding,
      radius 2.
- [x] `components/overlay/overlay-shell.tsx`: 3px navy top border, 32 top padding, radius 4.
- [x] `components/feedback/status-indicator.tsx`: an 8px dot plus `statusLabel` text inside a
      tinted bordered pill per tone (e.g. warning bg `#FBEFD9`, border `#E8C98A`).
- [x] `components/feedback/loading-state.tsx:64`: visible `Đang tải` status above the skeleton;
      skeleton bars with a 1px border and radius 0 (G12).
- [x] `components/overlay/unsaved-changes-dialog.tsx:33-36`: `Giữ thay đổi chưa lưu?`, the
      design body, and `Bỏ thay đổi` (G13). Take the body from the HTML (around line 745). Drop
      the review-only phrase about simulated data.
- [x] `api/classify-api-error.ts:104-107`: network error becomes `Không thể tải dữ liệu` /
      `Kiểm tra kết nối và thử lại.`. Call sites that preserve input append
      `Dữ liệu đã nhập được giữ nguyên.` through the existing `preserved` prop (G11).
- [x] Change `Huỷ` to `Hủy` in `form/form-shell.tsx:50`, `overlay/confirm-dialog.tsx:30`,
      `overlay/destructive-dialog.tsx:36` and `data/filter-sheet.tsx:86` (G15). Grep for any
      others.
- [x] `app/catalog/states.tsx:39`: use the design empty copy `Chưa có tài sản để hiển thị. Dùng
      Thêm để chọn loại bản ghi.` with the action `Mở hướng dẫn Thêm`.

## Validation

Screenshot the catalog (buttons, cards, dialogs, states) and the shell at 360, 768 and 1440 px,
and compare each side by side with the HTML. Typecheck and lint pass.
