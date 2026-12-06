---
phase: 4
title: "Forms and validation primitives"
status: completed
priority: P1
effort: "13h"
issue: 116
dependencies: [2]
---

# Phase 4: Forms and validation primitives

## Overview

Deliver the reusable, accessible form controls and validation behaviour that every financial
workflow in Epics 1A–1D will compose: the seven input types from section 16.2, persistent labels,
inline error recovery, an error summary, focus-first-invalid, safe submission and an
unsaved-change hook.

This is the largest component slice, though it no longer carries the Button family: the Product
Owner moved that to Phase 2 on 2026-09-27 so it would land as early as possible. This phase
imports the button primitive and does not fork it.

## Context links

- Issue: [#116](https://github.com/thientrinhcoder/RIKKAUS_WEALTH_OS/issues/116)
- Contract: `docs/design-guidelines.md` sections 8 and 9, plus the Inputs row of 16.2
- Accessibility: section 12
- Dependencies in place already: `react-hook-form` 7.88, `@hookform/resolvers` 5.9, `zod` 4.6

## Nothing blocks this phase

The Button ownership question that previously gated it is answered. Phase 2 owns the family under
`src/components/action/`, and this phase imports it for submit and cancel actions.

## Requirements

### Functional

- [x] Seven input controls: text, currency, number, date, select, search, textarea.
- [x] Each supports label, helper text, error, disabled and read-only.
- [x] Labels are permanently visible. A placeholder never substitutes for a label.
- [x] Units and currency sit adjacent to the value, not only in the placeholder.
- [x] Validation runs on blur for most fields and again on submit.
- [x] Errors state cause and correction directly below the field.
- [x] Required fields are explicitly marked.
- [x] On a multi-error submit, an accessible error summary appears and focus moves to the first
      invalid field.
- [x] The submitting action shows loading, is disabled while in flight, and cannot double-submit.
- [x] An unsaved-change hook reports dirty state for the Phase 7 warning dialog to consume.
- [x] No financially meaningful answer is preselected.
- [x] Dates display in a Vietnamese-friendly format while storing an unambiguous value.
- [x] Negative values are rejected unless a caller explicitly permits them.
- [x] Submit and cancel actions use Phase 2's button primitive; no local button is defined here.

### Non-functional

- [x] React Hook Form and Zod adapters carry no domain rules. Callers supply the schema.
- [x] Keyboard type, accessible name and accessible state are correct for every control.
- [x] Controls remain usable at large text sizes.

## Architecture

Two layers, deliberately separated so domain features cannot leak business rules into the kit.

```text
src/components/form/fields/*        presentational controls; label, helper, error, states
src/components/form/adapters/*      react-hook-form Controller bindings over those controls
src/components/form/form-shell.tsx  submit orchestration, error summary, focus-first-invalid
src/components/form/use-unsaved-changes.ts
src/components/form/index.ts
```

Buttons are imported from `src/components/action/` (Phase 2), not defined here.

Presentational controls are pure and testable without a form context. Adapters are thin. The
schema always arrives from the caller, so the kit never encodes what a valid asset valuation is.

Currency and number controls format for display and report a normalized numeric value. Section 9
requires that precision is preserved in calculation while not implying more visual precision than
a manual valuation supports, so the control keeps the raw entered value as the source of truth and
formats only for display.

## Related code files

- Create: `apps/mobile/src/components/form/fields/text-field.tsx`
- Create: `apps/mobile/src/components/form/fields/currency-field.tsx`
- Create: `apps/mobile/src/components/form/fields/number-field.tsx`
- Create: `apps/mobile/src/components/form/fields/date-field.tsx`
- Create: `apps/mobile/src/components/form/fields/select-field.tsx`
- Create: `apps/mobile/src/components/form/fields/search-field.tsx`
- Create: `apps/mobile/src/components/form/fields/textarea-field.tsx`
- Create: `apps/mobile/src/components/form/fields/field-shell.tsx` — shared label, helper, error, required marker
- Create: `apps/mobile/src/components/form/adapters/controlled-field.tsx`
- Create: `apps/mobile/src/components/form/form-shell.tsx`
- Create: `apps/mobile/src/components/form/error-summary.tsx`
- Create: `apps/mobile/src/components/form/use-unsaved-changes.ts`
- Create: `apps/mobile/src/components/form/index.ts`
- Create: `apps/mobile/__tests__/form/*.test.tsx` mirroring the above
- Import only: `apps/mobile/src/components/action/action-button.tsx` (Phase 2, not modified)

`search-field` also appears in #117's scope. It lives here as the input primitive; Phase 5 owns
the surrounding discovery behaviour (filters, filter sheet, result state) and imports this field
rather than forking it. Note this in the PR so Phase 5 does not duplicate it.

## Tests Before

| Spec file | Pins |
|---|---|
| `field-shell.test.tsx` | Label is rendered and remains present when a value exists. Helper text is associated with the control. Error text replaces or accompanies helper text and is announced. Required fields expose a required state, not only a visual asterisk. Disabled uses native disabled semantics. Read-only is distinct from disabled. |
| `text-field.test.tsx` | Accessible name comes from the label. Value changes are reported. Large text scaling does not clip the label. |
| `currency-field.test.tsx` | The unit is adjacent to the value, not placeholder-only. Locale grouping is applied for display. The reported value is normalized and unrounded. Negative input is rejected unless explicitly allowed. The keyboard type is numeric. |
| `number-field.test.tsx` | Numeric keyboard, no unnecessary decimal places in display, precision preserved in the reported value. |
| `date-field.test.tsx` | Display uses the Vietnamese-friendly format while the reported value is unambiguous. An invalid date reports a cause, not a silent fallback. |
| `select-field.test.tsx` | No financially meaningful option is preselected. The selected option is exposed as accessible value. Options are reachable by keyboard on web. |
| `search-field.test.tsx` | Exposes a search role or an accessible name identifying it as search. Controlled value and change callback. A clear control, when present, has an accessible name. |
| `textarea-field.test.tsx` | Multiline input grows or scrolls without clipping, and keeps its label visible. |
| `form-shell.test.tsx` | Validation fires on blur. Submitting with several invalid fields renders the error summary and moves focus to the first invalid field in visual order. The submit action shows loading and is disabled while in flight. Two rapid activations produce exactly one submission. A successful submit surfaces a success confirmation. |
| `use-unsaved-changes.test.ts` | Clean initially; dirty after a change; clean again after reset or successful submit. |

Run and confirm red:

```bash
npm --prefix apps/mobile test -- __tests__/form
```

## Implementation

1. Build `field-shell.tsx` first. Every control composes it, so label, helper, error, required and
   disabled semantics are implemented once.
2. Build the seven controls on top of it, each adding only its input behaviour and keyboard type.
3. Build `controlled-field.tsx` as the react-hook-form binding. It accepts a control and a name,
   and forwards the field state to the presentational control. It contains no validation logic.
4. Build `error-summary.tsx` with a list of field errors, each activating focus on its field.
5. Build `form-shell.tsx`: run the caller's resolver, orchestrate blur and submit validation,
   render the summary, move focus to the first invalid field, and manage the submit lifecycle
   including duplicate-submission prevention.
6. Build `use-unsaved-changes.ts` over the form's dirty state, exposing a boolean and a reset. It
   does not render a dialog; Phase 7 owns that.

## Refactor

- If two controls converge on identical formatting logic, extract a single formatter module rather
  than duplicating it.
- Ensure every control reads color, spacing, radius and control height from Phase 2's tokens.
- Confirm no control imports anything from `src/features/`.

## Tests After

- A spec that fails if any file under `src/components/form/` imports from `src/features/`, pinning
  the no-domain-rules constraint structurally.
- Text scaling at a large `fontScale` across all seven controls: labels and errors wrap, nothing
  is clipped, and touch targets stay at or above minimum.
- Accessible state coverage: for each control, assert role, name, value, state and, where the
  contract requires one, hint.
- Error recovery: fixing an invalid field clears its error and removes its summary entry.

## Regression gate

```bash
npm --prefix apps/mobile test
npm --prefix apps/mobile run typecheck
npm --prefix apps/mobile run lint
npm --prefix apps/mobile run build:web
```

## Todo

- [x] Write all Tests Before spec files and confirm red.
- [x] Implement `field-shell.tsx`.
- [x] Implement the seven controls.
- [x] Implement the react-hook-form adapter layer.
- [x] Implement the error summary and focus-first-invalid behaviour.
- [x] Implement submit lifecycle with duplicate-submission prevention.
- [x] Implement the unsaved-change hook.
- [x] Add the Tests After specs including the no-domain-imports scan.
- [x] Pass the regression gate.

## Success criteria

- Components implement sections 8 and 9 and the 16.2 input inventory.
- React Hook Form and Zod adapters encode no domain rules.
- Keyboard type, accessible name and state, and text scaling are tested.
- Typecheck, lint, component tests and the web compile pass.

## Risk assessment

| Risk | Mitigation |
|---|---|
| The kit accretes domain rules under delivery pressure. | The import-boundary spec fails the build rather than relying on review. |
| Currency formatting loses precision. | The control keeps the raw entered value as source of truth and formats only for display; a spec asserts the reported value is unrounded. |
| Date picker behaviour differs between web and native. | Keep the field's contract at display format plus unambiguous value, and let the picker implementation vary; assert the contract, not the picker. |
| `search-field` is duplicated by Phase 5. | Ownership is stated here and in `plan.md`; Phase 5's file ownership excludes it. |

## Security considerations

Form controls must not log entered values. Financial amounts are user data; no control may write
values to console output or telemetry. This is an MVP 0 constraint that privacy-safe observability
in MVP 1D will build on.

## Next steps

Feeds Phase 7, which consumes the dirty-state hook, and Phase 8. Phase 7 takes its destructive
button directly from Phase 2, not from here.
