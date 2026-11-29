---
phase: 7
title: "Safe overlays and destructive actions"
status: completed
priority: P1
effort: "10h"
issue: 119
dependencies: [2]
---

# Phase 7: Safe overlays and destructive actions

## Overview

Deliver the overlays and safety interactions for consequential actions: confirmation and
destructive dialogs, the unsaved-change warning, bottom sheets, and the focus-trap and
focus-return behaviour that makes them accessible. The kit names the consequence; the domain
supplies what the consequence is.

## Context links

- Issue: [#119](https://github.com/thientrinhcoder/RIKKAUS_WEALTH_OS/issues/119)
- Contract: `docs/design-guidelines.md` section 16.2 Dialogs and Bottom sheets rows
- Also: section 11.1 on destructive and unsaved-change states, and section 12 on modal focus rules
- Sizing: section 5.3 sheet and dialog radius 20–24, modal elevation over the documented scrim

## Product Owner decision on undo, 2026-09-27

**The undo hook is optional.** This phase exposes an optional `onUndo` callback and stores
nothing itself. Naming the consequence with a safe cancel route is the MVP 0 requirement; real
undo policy, including what is restorable and for how long, belongs to whichever domain later
needs it.

Concretely: a caller that passes `onUndo` gets an undo affordance on the success surface, and a
caller that does not still gets a compliant destructive flow. No overlay in this phase may
retain deleted state, snapshot a record, or schedule a deferred commit.

## Requirements

### Functional

- [x] Confirmation dialog, destructive confirmation dialog, unsaved-change dialog and blocking
      error dialog.
- [x] Bottom sheets for the global create menu, filters, lightweight selection and contextual
      details, each with a clear dismiss route.
- [x] Every overlay has a safe cancel route that makes no change.
- [x] Destructive dialogs carry a consequence copy slot the caller must fill.
- [x] Destructive actions are separated spatially and visually from ordinary actions.
- [x] Escape on web, system and hardware back, and scrim tap all resolve to the dismiss route.
- [x] Focus is trapped while open and returns to the invoking element on close.
- [x] An optional `onUndo` callback that stores no state of its own.

### Non-functional

- [x] No overlay encodes a domain-specific consequence. The caller supplies the copy.
- [x] Native accessibility semantics: overlays announce as modal, and background content is
      inert to assistive technology.

## Architecture

```text
src/components/overlay/overlay-shell.tsx      focus trap, focus return, scrim, dismiss routing
src/components/overlay/confirm-dialog.tsx
src/components/overlay/destructive-dialog.tsx
src/components/overlay/unsaved-changes-dialog.tsx
src/components/overlay/blocking-error-dialog.tsx
src/components/overlay/bottom-sheet.tsx       the generic container Phases 3 and 5 inject
src/components/overlay/use-confirm.ts         imperative confirm() for call sites
src/components/overlay/index.ts
```

`overlay-shell.tsx` owns every accessibility guarantee once. If focus trap and focus return are
reimplemented per dialog they will diverge, and this is exactly the class of bug that only shows
up with a screen reader.

`bottom-sheet.tsx` is the container that Phase 3's create action and Phase 5's filter sheet were
built to receive. Phase 8 performs that wiring, which is why Phases 3, 5 and 7 stay independently
mergeable.

`use-confirm.ts` gives call sites an imperative await rather than forcing every caller to manage
open state. It consumes Phase 4's dirty-state hook for the unsaved-change case.

## Related code files

- Create: the files listed under Architecture, plus `apps/mobile/src/components/overlay/index.ts`
- Create: `apps/mobile/__tests__/overlay/*.test.tsx` mirroring each component
- Import only: `apps/mobile/src/components/action/action-button.tsx` (Phase 2, not modified)
- Import only: `apps/mobile/src/components/form/use-unsaved-changes.ts` (Phase 4, not modified)

## Tests Before

| Spec file | Pins |
|---|---|
| `overlay-shell.test.tsx` | While open, focus is inside the overlay and Tab cycles within it. On close, focus returns to the element that opened it. Escape on web closes via the dismiss route. Scrim tap closes via the dismiss route. Background content is marked inert or hidden from assistive technology. The overlay announces as modal. |
| `confirm-dialog.test.tsx` | Renders title, body and two actions. Cancel resolves to the no-change route. Confirm resolves with the confirmed result. Cancel is reachable by keyboard first. |
| `destructive-dialog.test.tsx` | The consequence slot is required and rendered; an empty consequence fails. The destructive action uses the destructive button variant. Destructive and cancel actions are not adjacent in the tab order in a way that makes mis-activation easy; assert their separation. Cancel is the safe default. |
| `unsaved-changes-dialog.test.tsx` | Opens only when dirty state is true. Offers discard and keep-editing. Keep-editing returns focus to the form. Discard reports the discard intent and does not itself mutate anything. |
| `blocking-error-dialog.test.tsx` | States what failed and offers exactly one safe return path. Cannot be dismissed into an ambiguous state. |
| `bottom-sheet.test.tsx` | Renders arbitrary content. Has a dismiss control with an accessible name. Dismiss, back and scrim tap all close. Focus returns to the invoker. Radius is within 20–24. |
| `use-confirm.test.tsx` | `confirm()` resolves true on confirm and false on cancel. Two concurrent calls do not open two overlays. |

Run and confirm red:

```bash
npm --prefix apps/mobile test -- __tests__/overlay
```

## Implementation

1. Build `overlay-shell.tsx` first and get its focus behaviour green before anything composes it.
2. Build the four dialog variants on top of it. Make the destructive dialog's consequence prop
   required in its type so an unnamed consequence cannot compile.
3. Build `bottom-sheet.tsx` as the generic container.
4. Build `use-confirm.ts` with a single-overlay guard.
5. Wire the optional `onUndo` callback through to the success surface, storing nothing itself.

## Refactor

- Ensure no dialog reimplements focus handling; all of it belongs to `overlay-shell.tsx`.
- Ensure the destructive variant comes from Phase 2's button family rather than a local fork.
- Ensure radius, elevation and the scrim color come from Phase 2's tokens.

## Tests After

- Focus return under nesting: a sheet that opens a confirmation returns focus correctly through
  both levels.
- A spec that fails if any file under `src/components/overlay/` imports from `src/features/`.
- A spec that fails if any file under `src/components/overlay/` contains hard-coded consequence
  copy such as a record type name, pinning the domain-neutrality clause.
- Text scaling at a large `fontScale`: dialog actions remain reachable and are not pushed off
  screen.
- Reduced motion: overlays still open and close comprehensibly with animation disabled.

## Regression gate

```bash
npm --prefix apps/mobile test
npm --prefix apps/mobile run typecheck
npm --prefix apps/mobile run lint
npm --prefix apps/mobile run build:web
```

Screen reader behaviour on native cannot be asserted in Jest. Verify VoiceOver on iOS and
TalkBack on Android for one dialog and one sheet, and record the result in the PR.

## Todo

- [x] Write all Tests Before spec files and confirm red.
- [x] Add a spec asserting no overlay retains deleted state or snapshots a record.
- [x] Implement `overlay-shell.tsx` and get focus behaviour green.
- [x] Implement the four dialog variants with a required consequence slot on the destructive one.
- [x] Implement the generic bottom sheet.
- [x] Implement `use-confirm.ts` with a single-overlay guard.
- [x] Add the Tests After specs including both boundary scans.
- [x] Verify screen reader behaviour on iOS and Android and record evidence.
- [x] Pass the regression gate.

## Success criteria

- Implements the dialog and bottom-sheet inventory in section 16.2.
- Safe cancel route, consequence copy slot and native accessibility semantics are required, not
  optional.
- Escape, back, dismiss and focus restoration are tested on web and supported platforms.
- Component tests, typecheck, lint and the web compile pass.

## Risk assessment

| Risk | Mitigation |
|---|---|
| Focus return works on web and silently fails on native. | Focus logic lives in one component, and native behaviour is manually verified with a real screen reader before the phase closes. |
| A domain consequence gets baked into the destructive dialog. | The consequence prop is required, and a spec fails on hard-coded record-type copy. |
| Two overlays open at once and trap focus in the wrong one. | `use-confirm` has a single-overlay guard with its own spec. |
| The undo hook grows into an undo implementation. | Scope is an optional callback with no storage; anything more is a domain decision deferred to the owning feature. |

## Security considerations

A blocking error dialog must not reveal whether a record exists or whether the user lacks
permission. Use the non-enumerating message and a safe return path. Identity issue #40 owns the
underlying access semantics.

## Next steps

Feeds Phase 8, which replaces Phase 3's inline create sheet and injects the container into Phase
5's filter sheet.
