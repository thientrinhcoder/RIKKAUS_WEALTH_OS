# Phase 3 — Complete states, accessibility, and responsive behavior

Status: Complete · Depends on: Phase 2 · Owns: `docs/three-month-cash-flow-forecast-review.html`

## Context

The fixture is healthy, so the happy path alone cannot demonstrate that the negative and thin
minimum-balance cases are identified correctly. Those variants belong in a designed state gallery
rather than in faked main-path data.

## Requirements

- The minimum-balance signal has four designed variants: adequate cover, thin cover below the
  reference threshold, negative with the date the balance crosses zero, and insufficient data.
- Recovery states cover loading with reserved space, no source records with the correct next
  action, partial liability schedule, stale exchange rate, stale opening balance, request failure
  with retry, and the non-enumerating unavailable-target message.
- Keyboard operation reaches every action, focus is visible, route changes move focus to the new
  heading, dialogs return focus to the invoking control, and the toast announces politely.
- Status is encoded with text and shape, never color alone, including on the balance line.
- Layouts are composed at 360, 375, 768, 1024, and 1440px with no horizontal page scroll, and the
  viewport switcher lets the reviewer see each one.
- Reduced motion is respected and no financial value is animated.

## Steps

1. Compose the state gallery with one selectable panel per state and a written anatomy for each.
2. Add the four minimum-balance variants as selectable examples with their interpretation copy.
3. Add focus management on view change and on dialog open and close.
4. Add the responsive rules and the viewport switcher, and annotate what changes at each width.
5. Add the accessibility checklist section describing the verified behavior.

## Validation

Tab through the whole prototype without a pointer. Switch each viewport and confirm no clipping.
Enable reduced motion and confirm the page stays comprehensible. Enlarge text and confirm rows
reflow rather than truncate.

## Risk and rollback

Risk is a state gallery that documents states the main path contradicts. Mitigation is that the
gallery reuses the same components and copy patterns as the live views. Rollback is deleting the
file.
