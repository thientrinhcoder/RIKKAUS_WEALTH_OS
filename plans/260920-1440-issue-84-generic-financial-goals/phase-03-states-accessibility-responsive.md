# Phase 3 — Complete states, accessibility, and responsive behavior

Status: Complete

## Context

Section 11 state anatomy and section 12 accessibility are design acceptance criteria in this
repository, not polish. Phase 3 completes them so the Product Owner can review recovery behavior
and the frontend task inherits an unambiguous state contract.

## Requirements

- State coverage: loading skeleton, empty goal list, partial data, stale net-worth input,
  validation error with summary and first-invalid focus, submitting, request error with retry,
  success confirmation, unsaved changes, disabled submit with a stated reason, unavailable record
  using "Không thể mở mục này", and safe goal deletion.
- Status encoding uses text plus shape, never color alone.
- Keyboard operation throughout, visible focus, dialog focus return to the invoking control,
  Escape dismissal, and a skip link.
- Reduced-motion alternative, large-text reflow, 44px touch targets, and no horizontal page
  scrolling at 360, 375, 768, 1024 and 1440px.
- Responsive annotations state what changes at each breakpoint and why.

## Files

- `docs/generic-financial-goals-templates-review.html`: extend.

## Steps

1. Build the state gallery with one panel per required state and a short anatomy note on each.
2. Add the validation path: inline errors, an error summary, and focus to the first invalid field.
3. Add the destructive path: safe-delete confirmation naming the consequence with a cancel route.
4. Wire focus return for every dialog and sheet, and confirm Escape closes them.
5. Add the responsive annotation table and verify each width in the browser.
6. Add the accessibility checklist section with the checks a reviewer can perform directly.

## Validation

- Tab through every screen and confirm focus is visible and ordered as drawn.
- Open and close each dialog by keyboard and confirm focus returns.
- Resize to each of the five widths and confirm no overflow, clipping or lost hierarchy.
- Enable reduced motion and confirm no workflow depends on animation.

## Risk and rollback

Risk: a state panel becomes decorative rather than reviewable. Mitigation: each panel names what is
absent, what is preserved and the next action. Rollback is reverting the artifact file.
