---
phase: 3
title: "Complete states, accessibility, and responsive behavior"
status: pending
priority: P1
effort: "0.5d"
dependencies: [phase-02-clickable-insight-artifact]
---

# Phase 3: Complete states, accessibility, and responsive behavior

## Goal

Make the artifact reviewable across state, accessibility, and responsive expectations
without expanding into production implementation.

## Tasks

- [ ] Complete empty, no-insight, loading, request-error, partial, stale, resolved,
      ownership-safe unavailable, and no-JavaScript specimens.
- [ ] Ensure request-error states say what failed, what was preserved, and how to
      retry or safely return.
- [ ] Ensure ownership-safe unavailable paths use `Không thể mở mục này` and do not
      confirm record existence, account identity, or permissions.
- [ ] Verify semantic buttons/links, `aria-current` or selected state, `aria-live`
      where state changes, visible focus, Escape/cancel paths, and focus return.
- [ ] Verify source links and detail panels are operable by keyboard and pointer.
- [ ] Polish responsive behavior at 360, 375, 768, 1024, and 1440px.
- [ ] Reflow evidence tables on phones into readable rows/cards without horizontal
      page scrolling.
- [ ] Preserve the approved navigation hierarchy: bottom navigation on phones, rail
      at tablet width, sidebar at desktop width when represented.
- [ ] Confirm state/status styling always uses text or icon/shape in addition to
      color.

## Responsive Verification Matrix

| Width | Expected result |
|---:|---|
| 360px | Single column, bottom navigation, no clipped source links, no horizontal scroll. |
| 375px | Same as 360px with safe-area spacing and long Vietnamese labels wrapping cleanly. |
| 768px | Navigation rail specimen and one or two columns only where comparison improves. |
| 1024px | Stable left sidebar specimen and bounded content with readable evidence tables. |
| 1440px | Centered content, no over-wide paragraphs, no scattered insight evidence. |

## Verification

- Complete the primary path with keyboard only.
- Inspect focus visibility and focus return after detail panels, source specimens, and
  any dialog or sheet.
- Check large text or 200% zoom for clipped metrics, buttons, table labels, and source
  links.
- Check reduced-motion behavior and confirm no animated financial values delay reading.
- Confirm Vietnamese diacritics render correctly and figures use tabular styling where
  implemented.

## Risk and Rollback

High risk: evidence density can break mobile usability. Mitigation: treat 360px and
375px as the first acceptance widths, then adapt upward.

Rollback: revert the affected responsive/state section of the HTML artifact and repeat
only the impacted visual checks.
