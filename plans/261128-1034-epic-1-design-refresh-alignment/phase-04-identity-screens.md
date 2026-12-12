# Phase 4 — Identity screens

All paths are under `apps/mobile/src/`. Design reference:
`docs/identity-session-ownership-review.html`.

## Steps

- [x] One-tap sign-out (G2). The avatar in `components/shell/top-app-bar.tsx` shows the user's
      initials. Its accessibility label is `Mở xác nhận đăng xuất`, and it opens the sign-out
      `ConfirmDialog` directly. Move the sign-out mutation and its failure snackbar
      (`Chưa đăng xuất được. …`, now in `app/(app)/profile.tsx:60-69`) into the shell or a
      `features/identity` hook.
- [x] Delete `app/(app)/profile.tsx` and its route in `app/(app)/_layout.tsx:21`. Grep for
      `/profile` and point every reference at the new flow.
- [x] `components/overlay/confirm-dialog.tsx:57`: add a `confirmVariant` prop (default
      `primary`). Sign-out passes `destructive` (G3).
- [x] `app/(app)/holdings/[assetId].tsx:81-95`: read-denied uses error tone with
      `role="alert"`, primary `Quay lại Tổng quan`, and secondary-button
      `Về trang trước an toàn` (G4).
- [x] `features/identity/sign-in-flow.tsx`: `Hủy và quay lại`, `Quay lại` and
      `Về màn hình đầu` use the secondary variant. In `app/auth/callback.tsx:42-45`, the orphan
      action becomes secondary. Remove `BrandHeader` from the result panels and keep it on the
      entry screen only (G5).
- [x] Entry boundary note: add the label `Ranh giới nhà cung cấp:`, followed by
      `bước chọn tài khoản và xác thực diễn ra trên Google.` Leave out the review-only
      "Prototype…" sentence.
- [x] Warning panels use `accessibilityLiveRegion="assertive"` / `role="alert"`. Processing
      shows an `ActivityIndicator`. The privacy points render as chips (G6).

## Validation

Using dev sign-in, screenshot at 360 and 1440 px: the entry, processing, first-time,
returning, cancelled, denied, expired and revoked states, the sign-out dialog, and read-denied.
Confirm that cancelling the dialog keeps the session, and that confirming it clears the session
and returns to sign-in.
