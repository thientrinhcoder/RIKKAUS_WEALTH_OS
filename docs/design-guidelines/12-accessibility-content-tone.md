<!-- Part of the design guideline. Index and loading rules: ../design-guidelines.md -->

## 12. Accessibility baseline

- Meet WCAG 2.2 AA contrast: 4.5:1 for normal text and 3:1 for large text and meaningful UI
  graphics.
- Screen reader order follows visual order. Route changes move focus to the new main heading.
- All interactive elements expose the correct role, name, value, state, and hint when needed.
- Focus indicators remain visible and are never removed without an accessible replacement.
- Support keyboard operation on web and platform accessibility actions on native targets.
- Do not disable browser zoom.
- Test Dynamic Type/font scaling at the largest practical setting without losing critical data or
  actions.
- Modals and sheets have a clear close/cancel route; focus returns to the invoking element. Focus is
  trapped inside the overlay while it is open, and the content behind it is not reachable by
  keyboard or screen reader.
- Which dismissal routes an overlay accepts depends on what dismissing it costs:
  - An overlay that loses nothing when dismissed, such as the create-action sheet, a filter sheet,
    or a selection sheet, accepts all of Escape, the platform back gesture, a backdrop tap, and its
    own close control.
  - An overlay that would discard entered data, or that confirms a destructive action, accepts only
    an explicit choice: its own cancel control, Escape, or the platform back gesture, each of which
    resolves to cancel. A backdrop tap must not dismiss it, because an accidental tap outside would
    silently choose for the user.
  - A blocking error dialog offers exactly one safe way forward and is not dismissed by a backdrop
    tap.
- Cancel never carries out the consequence. The destructive choice is never the default focused
  control, and the two are separated spatially as required below.
- Toasts do not steal focus and are announced politely.
- Destructive actions are separated spatially and visually from ordinary actions.

## 13. Content and tone

- Vietnamese is the primary product language for the pilot. Prefer direct, professional,
  non-promotional sentences.
- Assume financial fluency, but explain application-specific calculations and rule triggers.
- Use “bạn” sparingly and naturally. Avoid childish coaching, exclamation marks, and gamification.
- Distinguish facts, estimates, forecasts, reference thresholds, and user-entered assumptions.
- Recommendations are informational and conditional. Never promise outcomes or imply fiduciary
  advice.
- Error messages state what happened, what was preserved, and what the user can do next.
