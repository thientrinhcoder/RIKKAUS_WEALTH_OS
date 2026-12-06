# Phase 3 — Complete states, accessibility and responsive behaviour

## Context

Design guideline sections 10, 11 and 12 make chart accessibility, state coverage and responsive
behaviour part of design acceptance rather than a final polish step.

## Requirements

- Design loading, empty month, partial month with a missing exchange rate, stale rate, negative
  net, request error, disabled donut, and unavailable target states with recovery.
- Give every chart an accessible summary, a focusable value path and a text or table alternative.
- Encode every status with text and shape in addition to colour.
- Keep keyboard operation, visible focus, dialog focus return and reduced motion working.
- Compose the experience at 360, 375, 768, 1024 and 1440px without horizontal page scrolling.

## Files

- Write: `docs/monthly-cash-flow-reports-composition-review.html`.

## Steps

1. Build the state gallery so each state is inspectable without breaking the happy path.
2. Add the chart data-table dialog and the per-chart accessible summary.
3. Add the partial-month banner that names the affected entry and offers the exchange-rate path.
4. Add the responsive annotation table and verify each width in the device frame control.
5. Verify tab order, focus return from every dialog, and the reduced-motion fallback.

## Validation

Every state is reachable from the state gallery, every chart exposes exact values by keyboard, and
no layout scrolls horizontally at 360px. With JavaScript disabled the document still reads as a
structured design specification.

## Risk and rollback

Risk: the state gallery duplicates the happy path and drifts from it. Mitigation: render gallery
states from the same helpers and fixture. Rollback is deleting the artifact.
