# Epic #1 Frontend vs latest design HTML — mismatch report

The completed Frontend tasks of Epic #1 are #37 (design system & shell), #38 (API client & error
states), #41 (identity & session) and #44 (money & time primitives). #46 is still open and has no
design. GitHub records no edits to the bodies of these tickets or of their Design siblings after
they closed. The only design change is commit `134b23f` (2026-11-27, "private-banking visual
refresh"). It restyles every review HTML in `docs/` and changes no production code.

**The most important finding is a status question, not a code bug.**
`docs/design-system-responsive-shell-review.html` labels 15 of its 17 colour tokens
`Đề xuất cập nhật §5.1` (proposed update). It also says "The guideline values remain
authoritative until Product Owner approval" (around line 449). `docs/design-guidelines.md` has not
changed since 2026-11-22 and still states the old palette, fonts, radii and shadows, which
`apps/mobile/src/ui/tokens.ts` matches exactly. So the code matches the approved guideline and
differs from an unapproved proposal. The fix plan depends on the Product Owner accepting or
rejecting that proposal.

The audit read source and HTML only. It did not run the app or take screenshots.

## 1. Visual-system proposal (#37), pending PO decision

These gaps disappear if the proposal is rejected. If it is accepted, they become the bulk of the
work and `docs/design-guidelines.md` §5.1-§5.3 must be updated first.

| Area | Proposal (HTML) | Code today (= guideline) | Files |
|---|---|---|---|
| Primary | navy `#0F2E57` | teal `#0F5C5A` | `ui/tokens.ts:19` |
| Brand navy, ink, canvas, error, focus, and 9 more tokens | e.g. `#0A2240`, `#121A26`, `#F6F4EF`, `#A6192E`, `#1F4E8C` | `#182B45`, `#17212B`, `#F7F5EF`, `#B42318`, `#147D79` | `ui/tokens.ts:11-27`, scrim in `ui/elevation.ts:29` |
| Sans font | Inter 400/500/600 | IBM Plex Sans | `ui/fonts.ts`, `ui/typography.ts`, `package.json` |
| Serif font | Source Serif 4 (Display 300) | Noto Serif Display 600 | `ui/fonts.ts:4`, `typography.ts:59-67` |
| Radii | card 2, input 2, dialog 4 | 12, 10, 20 | `ui/tokens.ts:79-82` |
| Shadows | two-layer navy | single layer | `ui/elevation.ts:24-28` |
| Card | 2px navy top rule, 24 padding | hairline, 16 padding | `components/data/cards/card-shell.tsx` |
| Top bar | navy bar, white serif "Rikkaus" wordmark, gold bottom rule | white Appbar, route title | `components/shell/top-app-bar.tsx` |
| Button label | 12px 600 uppercase, tracking .09em | 16/24 600 sentence case | `components/action/action-button.tsx:141` |
| Status chip | 11px uppercase, dot, tinted bordered pill | icon + plain text | `components/feedback/status-indicator.tsx` |

Some proposal values contradict the guideline's rules, not just its values. Desktop content width
is 720 in the HTML but 1120 in guideline §5.3. The bottom-nav label is `Tài sản & Nợ` in the HTML
but `TS & Nợ` in guideline §6.1. The active nav item is an inset line in the HTML but a filled pill
in guideline §6.3. Adopting the proposal means deciding these too. Inter and Source Serif 4 also
need a check that they render Vietnamese glyphs, and `controlBorder #8C909A` needs the contrast test
re-run (the HTML gives 3.20:1).

## 2. Gaps that hold whichever palette wins

| # | Ticket | Sev | Mismatch | Files |
|---|---|---|---|---|
| G1 | #44 | High | Money input drops the decimal comma. `CurrencyField` never passes `allowDecimal`, so typing `1.250,50` for USD stores `125050`. Latent: only VND entry exists today. Verified in `formatters.ts:44-58`. | `components/form/fields/currency-field.tsx`, `formatters.ts` |
| G2 | #41 | High | Sign-out entry. The design's avatar (`RT`, label `Mở xác nhận đăng xuất`) opens the confirm dialog in one tap. The code opens a `/profile` page, which has a `Đăng xuất` button and then the dialog. | `components/shell/top-app-bar.tsx:26-31`, `app/(app)/_layout.tsx:21`, `app/(app)/profile.tsx` |
| G3 | #41 | Medium | Sign-out confirm button is `primary`. The design makes it destructive. `ConfirmDialog` hard-codes the variant. | `components/overlay/confirm-dialog.tsx:57`, `profile.tsx:85` |
| G4 | #41 | Medium | Read-denied panel uses neutral tone and a text-button secondary. The design uses error tone, `role="alert"`, and a secondary button `Về trang trước an toàn`. | `app/(app)/holdings/[assetId].tsx:81-95` |
| G5 | #41 | Medium | Sign-in result panels use text buttons for `Hủy và quay lại`, `Quay lại` and `Về màn hình đầu`. The design uses secondary buttons. A `BrandHeader` sits above every result panel, but the design has none there. | `features/identity/sign-in-flow.tsx:244-326, 344, 393-415` |
| G6 | #41 | Low | Warning panels announce politely. The design uses `role="alert"`. Processing shows an icon, not a spinner. Privacy points are a checklist, not chips. | `sign-in-flow.tsx:256, 440-448, 497` |
| G7 | #44 | Medium | Rate line reads `1 USD = 25.100 VND` on two lines. The design reads `Tỷ giá 25.100 VND/USD · hiệu lực 12/09/2026` on one line. `docs/component-usage.md:98` documents the old form. | `money/exchange-rate.ts:58`, `components/value/exchange-rate-text.tsx:60-73` |
| G8 | #44 | Medium | When the rate is missing, `— Không khả dụng` leads. The design leads with the original `20.000 USD` and puts the reason underneath. The reason copy is also shorter than the design's `Chưa có tỷ giá hiệu lực nên chưa thể quy đổi sang VND. Giá trị gốc vẫn được giữ.` | `exchange-rate-text.tsx:102-118`, `money/exchange-rate.ts:37` |
| G9 | #44 | Medium | The stale freshness badge in the live money panel has no update action. The design requires icon, text, absolute date and an update action. | `catalog/live-money-panel.tsx:204-209` |
| G10 | #44 | Low | The source panel lacks the local-offset line (`GMT+7`). The ratio `Không khả dụng` has a leading dash the design omits. There are no provenance lines (`Nhập trực tiếp bằng VND`, `Giá trị gốc: 20.000 USD`). | `components/value/date-text.tsx:104`, `unavailable-value.tsx:35`, `exchange-rate-text.tsx` |
| G11 | #38 | Medium | Request-error copy. The design uses `Không thể tải dữ liệu` / `Dữ liệu đã nhập được giữ nguyên. Kiểm tra kết nối và thử lại.` The code uses `Không kết nối được máy chủ` / `Kiểm tra kết nối mạng rồi thử lại.` | `api/classify-api-error.ts:104-107` |
| G12 | #37 | Medium | Loading shows skeletons with no visible text. The design adds a visible `Đang tải` status. | `components/feedback/loading-state.tsx:64` |
| G13 | #37 | Medium | Unsaved-changes dialog copy. The design has `Giữ thay đổi chưa lưu?` / `Bỏ thay đổi`. The code has `Thay đổi chưa được lưu` / `Rời đi và bỏ thay đổi`. | `components/overlay/unsaved-changes-dialog.tsx:33-36` |
| G14 | #37 | Medium | `Thêm` sits right-aligned in-flow at every width. The design pins it bottom-right on phone and bottom-left on tablet and desktop. | `components/shell/app-shell.tsx:79-81` |
| G15 | #37 | Low | Cancel is spelled `Huỷ` in four components and `Hủy` elsewhere. The design uses `Hủy`. The create sheet title is `Thêm bản ghi mới`. The design has `Thêm bản ghi`, a description and a `Hủy` button. | `form/form-shell.tsx:50`, `overlay/confirm-dialog.tsx:30`, `overlay/destructive-dialog.tsx:36`, `data/filter-sheet.tsx:86`, `shell/create-action.tsx:63` |
| G16 | #37 | Low | Rail is 88px, but the design says 96. Sidebar is 248px, but the design says 240. | `shell/nav-rail.tsx:51`, `shell/sidebar.tsx:50` |

## 3. Code-only states the design does not cover

The code has states that the design lacks: restore-unreachable (`session-gate.tsx:40-55`),
sign-in offline (`sign-in-flow.tsx:263-276`), sign-out failure (`profile.tsx:60-69`) and the
profile page. They meet the ticket's error-state criteria, so the plan keeps them. Designer copy
for them is a design follow-up. Write-denied (`Không lưu được thay đổi`) is designed but has no
write surface yet. The HTML gives it the same heading as read-denied (`Không thể mở mục này`). The
ratio gauge with 40%/60% bands and the `≈ Ước tính` primitive have no owner and no thresholds in
the repo. Ledger tables, the debt gauge and KPI strip belong to the Overview screen, which is
still a placeholder (`app/(app)/index.tsx:8`). They are not Epic #1 work.

## 4. Verification gaps

`docs/manual-test-guide-auth.md` covers only the API and cookie lifecycle. It has no UI
walkthrough of the sign-out, expired, revoked or denial screens, and no screenshots at 360 or 1440
px.

## Decisions (Product Owner, 2026-11-28)

1. The private-banking proposal is adopted in full, guideline conflicts included (720 width,
   `Tài sản & Nợ`, inset nav indicator).
2. Sign-out is the one-tap avatar dialog, and the `/profile` page is removed.
3. The canonical rate string is `Tỷ giá 25.100 VND/USD · hiệu lực 12/09/2026`.

Fix plan: `plans/261128-1034-epic-1-design-refresh-alignment/plan.md`.

## Unresolved questions

1. Who owns the ratio gauge thresholds (40%/60%) and the `Ước tính` primitive?
2. What distinct heading should write-denied use?
