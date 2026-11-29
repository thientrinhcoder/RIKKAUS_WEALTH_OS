# Phase 3 — Complete states, accessibility, and responsive behavior

Status: Complete

## Context

Design-guidelines section 11 requires the full state anatomy and section 12 the accessibility
baseline. For this issue the unavailable and partial states carry the Feature acceptance criterion
"Missing denominator không tạo false precision", so they are primary content, not an appendix.

## Steps

1. Unavailable state: the KPI card renders "Không khả dụng", names the missing input, and offers
   the completion route. No 0, no 0%, no bare dash standing in for a value.
2. Partial state: the card shows the available value, names what is missing and how the
   interpretation is affected, and carries a "Một phần" tag. The dependent insight is reported as
   "Chưa đánh giá được" rather than firing.
3. Loading: a skeleton with reserved space so the card does not reflow; no animated figures.
4. Error: the card states what failed, what is preserved, and the retry route.
5. Success: confirmation after a simulated source-record update, naming what changed.
6. Dialogs: the threshold-configuration sheet, the unsaved-change warning, and the non-enumerating
   "Không thể mở mục này" dialog for an unavailable linked record.
7. Accessibility: skip link, one focus move per route change to the new heading, visible focus
   ring, `aria-pressed` on switches, `aria-current` on navigation, polite live regions on the KPI
   grid and the rule report, status conveyed by icon shape and text as well as color, an
   accessible table equivalent for the band rail and the forecast, and a reduced-motion block.
8. Responsive: bottom navigation and a single column below 768px; navigation rail and two columns
   from 768px; sidebar and bounded content at 1024px and above. Verify 360px for overflow, thumb
   reach and text wrapping.

## Validation

Walk every state from the state gallery with the keyboard only. Confirm the 360px composition has
no horizontal scrolling and that every colour-coded status also carries text and a distinct shape.

## Risk and rollback

A partial indicator that still fires its rule would break the Feature acceptance criterion. It is
guarded by evaluating rules only from indicators whose availability flag is complete, and the rule
report states the reason when it does not evaluate.
