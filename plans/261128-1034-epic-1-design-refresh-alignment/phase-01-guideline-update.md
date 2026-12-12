# Phase 1 — Guideline update

Make `docs/design-guidelines.md` the authority for the private-banking refresh before any code
changes.

## Steps

- [x] §5.1 colour: replace every token marked `Đề xuất cập nhật §5.1` in
      `docs/design-guidelines.md` with the value from
      `docs/design-system-responsive-shell-review.html` (lines ~402-418). Also add
      `rule #121A26`, `goldLight #C9A66B` and the scrim `rgba(10,34,64,.62)`.
- [x] §5.2 typography: switch the sans font to Inter 400/500/600 and the serif to Source Serif 4.
      Display becomes Source Serif 4 300, 32/40. Button labels become 12px 600 uppercase with
      tracking .09em. Status text becomes 11px uppercase with tracking .12em. Keep the size scale
      at 24/32, 20/28, 18/24, 16/24, 14/20 and 12.
- [x] §5.3 shape and elevation: set card and input radius to 2, dialog and sheet radius to 4, the
      two-layer raised shadow, the modal shadow, and desktop content width to 720.
- [x] §6.1 / §6.3 navigation: change the bottom-nav label to `Tài sản & Nợ`. The active indicator
      becomes a 2px inset top line on phone, and a 2px inset left line plus `primaryContainer`
      fill on rail and sidebar. Rail width becomes 96 and sidebar width 240. `Thêm` sits
      bottom-right on phone and bottom-left on tablet and desktop.
- [x] Record the card style (2px navy top rule, 24 padding), the dialog chrome (3px navy top
      border), the top bar (navy, white serif wordmark `Rikkaus`, 2px gold rule) and the button
      variants (destructive: white fill, red text and border; tonal: transparent with a primary
      border).
- [x] Update the "Approved design baseline" date and note the PO decision of 2026-11-28.
- [x] `docs/component-usage.md:98`: change the documented rate form to
      `Tỷ giá 25.100 VND/USD · hiệu lực 12/09/2026`.
- [x] Change the token status cells in `docs/design-system-responsive-shell-review.html` from
      `Đề xuất cập nhật §5.1` to `Guideline §5.1`, so the board no longer reads as pending.

## Validation

The values in the guideline equal the values in the HTML. Check this with a grep of each hex
value. The guideline stays under the 800-line docs limit, or is split at an existing section.
