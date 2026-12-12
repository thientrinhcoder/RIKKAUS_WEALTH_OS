---
phase: 6
title: "Async states and user feedback"
status: completed
priority: P1
effort: "10h"
issue: 118
dependencies: [2]
---

# Phase 6: Async states and user feedback

## Overview

Deliver the shared async, data-quality and feedback surfaces so every feature screen speaks one
recovery language: skeleton and progress, empty, partial, stale, request and offline error, retry,
success confirmation, banner and snackbar.

Section 11.1 is unusually precise about what each state must contain. Those clauses are the test
cases for this phase, almost one-to-one.

## Context links

- Issue: [#118](https://github.com/thientrinhcoder/RIKKAUS_WEALTH_OS/issues/118)
- Contract: `docs/design-guidelines.md` sections 5.5, 11 and 11.1, plus the Feedback and Status
  indicator rows of 16.2
- Existing precedent: `src/app/index.tsx` already implements ad-hoc loading, empty, error and
  success states for the health check. Those become the first consumer to migrate.

## Requirements

### Functional, one per section 11.1 clause

- [x] **Empty** identifies what is absent and provides the relevant next action.
- [x] **Loading** reserves stable space and does not animate financial values.
- [x] **Partial** identifies available information, missing inputs, the affected interpretation,
      and a completion path.
- [x] **Stale** combines text with an icon or shape, includes an absolute date, identifies the
      affected value, and provides an update path.
- [x] **Request and offline errors** state what failed, what was preserved, and the retry or
      safe-return path.
- [x] **Success** identifies what changed and the logical next action.
- [x] **Disabled** uses native semantics and shows the reason nearby when not self-evident.
- [x] One generic status indicator covers success, warning, error, info and stale with icon
      and text, taking its label from the caller.
- [x] Banner and snackbar surfaces exist; snackbars do not steal focus and are announced politely.

### Non-functional

- [x] Loading longer than 300ms uses a stable skeleton or progress indicator with reserved space.
- [x] No workflow depends on animation for comprehension, and reduced motion is respected.
- [x] Examples use no fake runtime business data.

## Product Owner decision on status indicators, 2026-09-27

**Ship a generic indicator; the domain supplies the label.** Section 16.2 lists on-track, at-risk
and behind alongside success, warning, error, info and stale, but the first three are goal
vocabulary owned by MVP 1C.

So this phase delivers one `status-indicator` primitive with the five generic tones and a
caller-supplied label. MVP 1C passes its own goal language in; the shared kit never hard-codes
"Đúng tiến độ", "Có rủi ro" or "Chậm tiến độ", and never maps a goal state to a tone on the
domain's behalf. A spec asserts that no goal vocabulary appears anywhere under
`src/components/feedback/`.

## Architecture

```text
src/components/feedback/state-view.tsx       one container: icon/shape, message, detail, action slot
src/components/feedback/empty-state.tsx
src/components/feedback/loading-state.tsx    skeleton and progress, reserved space
src/components/feedback/partial-state.tsx
src/components/feedback/stale-state.tsx
src/components/feedback/error-state.tsx      request and offline variants
src/components/feedback/success-state.tsx
src/components/feedback/status-indicator.tsx
src/components/feedback/banner.tsx
src/components/feedback/snackbar-provider.tsx
src/components/feedback/index.ts
```

One `state-view` container with six configured variants keeps the anatomy consistent by
construction. Section 11.1 describes a shared anatomy, so the implementation should share one too.

`snackbar-provider.tsx` is a context provider so any screen can raise a snackbar without prop
drilling. It mounts inside `AppProviders`, which Phase 2 owns; coordinate that single line rather
than editing the provider file from this phase. State it in the PR.

## Related code files

- Create: the files listed under Architecture, plus `apps/mobile/src/components/feedback/index.ts`
- Create: `apps/mobile/__tests__/feedback/*.test.tsx` mirroring each component
- Coordinate: one line in `apps/mobile/src/providers/app-providers.tsx` to mount the snackbar
  provider. Phase 2 owns that file.

## Tests Before

| Spec file | Pins |
|---|---|
| `state-view.test.tsx` | Renders message, optional detail and an optional action. Exposes an accessible status role. Conveys state by icon or shape plus text, never color alone. |
| `empty-state.test.tsx` | Names what is absent. Renders exactly one next action. |
| `loading-state.test.tsx` | Reserves a stable height so layout does not jump when content arrives; assert the placeholder height equals the loaded height for the same content shape. Exposes a busy state. Renders no financial value. |
| `partial-state.test.tsx` | Renders all four required elements: what is available, what is missing, how interpretation is affected, and the completion path. Each is separately addressable so a missing one fails. |
| `stale-state.test.tsx` | Carries an icon or shape in addition to text. Renders an absolute date, not only relative time. Names the affected value. Offers an update action. |
| `error-state.test.tsx` | Both variants state what failed, what was preserved, and offer retry or safe return. The offline variant is distinguishable from the request variant. Uses an assertive announcement. |
| `success-state.test.tsx` | States what changed and offers the logical next action. Announced politely. |
| `status-indicator.test.tsx` | Success, warning, error, info and stale each render an icon and text. No variant is distinguishable by color alone. The label comes from props; the component supplies no default label text. |
| `banner.test.tsx` | Persistent until dismissed. Dismissal has an accessible name. |
| `snackbar-provider.test.tsx` | Raising a snackbar does not move focus. It is announced politely. Consecutive snackbars queue rather than overwrite. Auto-dismiss does not remove an action before it can be reached. |

Run and confirm red:

```bash
npm --prefix apps/mobile test -- __tests__/feedback
```

The `loading-state` reserved-space assertion is the one that catches real layout jump, so write it
as a measured comparison rather than a snapshot.

## Implementation

1. Build `state-view.tsx` as the shared anatomy container.
2. Build the six state variants on top of it, each enforcing its own required elements through its
   props type so omitting one is a typecheck failure, not only a test failure.
3. Build `status-indicator.tsx` with icon-plus-text for all five variants.
4. Build `banner.tsx` and `snackbar-provider.tsx`, with the snackbar using a polite live region
   and a queue.
5. Mount the snackbar provider in `AppProviders` in coordination with Phase 2's owner.

## Refactor

- Migrate the ad-hoc states in `src/app/index.tsx` onto these primitives. That screen currently
  hand-rolls loading, empty, error and success, and it is the proof that the kit is sufficient.
  Its existing specs in `__tests__/health-screen.test.tsx` must keep passing, possibly with
  updated accessible names; update the specs deliberately and state why in the PR.
- Ensure every variant reads color, spacing and motion duration from Phase 2's tokens.

## Tests After

- Reduced motion: with the reduced-motion preference set, skeletons and transitions still convey
  state and no information is lost.
- A spec that fails if any file under `src/components/feedback/` imports from `src/features/`.
- A spec asserting no feedback component renders a hard-coded currency amount, pinning the
  "no fake runtime business data" clause.
- A spec asserting no goal vocabulary appears under `src/components/feedback/`, pinning the
  generic-indicator decision.
- Text scaling at a large `fontScale` across all six state variants.

## Regression gate

```bash
npm --prefix apps/mobile test
npm --prefix apps/mobile run typecheck
npm --prefix apps/mobile run lint
npm --prefix apps/mobile run build:web
```

## Todo

- [x] Write all Tests Before spec files and confirm red.
- [x] Implement `state-view.tsx` and the six variants.
- [x] Implement the generic status indicator with icon-plus-text for all five tones.
- [x] Implement banner and the snackbar provider with queueing.
- [x] Coordinate mounting the snackbar provider in `AppProviders`.
- [x] Migrate `src/app/index.tsx` onto the primitives and update its specs deliberately.
- [x] Add the Tests After specs.
- [x] Pass the regression gate.

## Success criteria

- Implements sections 5.5, 11 and 11.1.
- Each state exposes accessible status semantics and a recovery or next action where applicable.
- Examples cover loading, empty, partial, stale, error and success without fake business data.
- Component tests, typecheck, lint and the web compile pass.

## Risk assessment

| Risk | Mitigation |
|---|---|
| Partial and stale states ship as thin messages missing required elements. | Their required elements are encoded in the props type and asserted individually, so an incomplete state cannot compile. |
| Migrating `src/app/index.tsx` breaks four existing passing specs. | The migration is explicitly in scope with deliberate spec updates, not an incidental change. |
| The snackbar provider creates a cross-phase file conflict. | It is a single coordinated line in a Phase 2 file, called out here and in the PR rather than edited silently. |
| Layout jump survives because the skeleton was eyeballed. | The reserved-space spec is a measured comparison. |

## Security considerations

Error states must state what failed without enumerating records, accounts or permissions. Section
11.1's non-enumerating "Không thể mở mục này" message and safe return path apply to an unavailable
target; identity issue #40 owns the access semantics, but the generic error surface must not leak
existence information by varying its message.

## Next steps

Feeds Phase 8.
