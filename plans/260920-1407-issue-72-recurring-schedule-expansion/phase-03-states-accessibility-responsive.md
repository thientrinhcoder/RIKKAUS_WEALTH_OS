# Phase 3 — Complete states, accessibility, and responsive behavior

## Context

Design-guidelines sections 11 and 12 require full state anatomy and an accessibility baseline
before a prototype can reach the Product Owner review gate.

## Requirements

- Provide loading, empty, partial, stale, validation, submitting, request error, success, unsaved,
  disabled, unavailable, and safe-delete states with recovery copy.
- Use the non-enumerating unavailable message and a safe return path.
- Keep 44px minimum touch targets, a 3px visible focus ring, and correct roles, names, and states.
- Return focus to the invoking control when a dialog or sheet closes.
- Announce schedule recalculation politely without stealing focus.
- Respect reduced motion and large text, and avoid horizontal scrolling at all five widths.

## Files

- Write: `docs/recurring-cash-flow-schedule-expansion-review.html`.

## Steps

1. Add the state gallery and wire each state to its designed panel.
2. Add validation for end before start and for an end date that precedes the first occurrence.
3. Add dialog focus management and escape handling.
4. Add the responsive annotation that updates with the selected width.
5. Add the reduced-motion media query and verify large-text reflow.

## Validation

Operate the artifact by keyboard only from the rule editor to the split confirmation. Check each
state panel names what happened, what was preserved, and the next action. Check all five widths.

## Risk and rollback

Risk: state copy drifting into contract claims. Mitigation: state copy describes the interface,
and calculation ownership stays annotated. Rollback: revert the artifact file.
