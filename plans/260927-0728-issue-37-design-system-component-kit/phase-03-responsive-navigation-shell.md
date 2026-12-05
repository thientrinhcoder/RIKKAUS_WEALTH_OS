---
phase: 3
title: "Responsive navigation shell"
status: completed
priority: P1
effort: "12h"
issue: 115
dependencies: [2]
---

# Phase 3: Responsive navigation shell

## Overview

Implement the approved phone, tablet and desktop application shell as a reusable Expo Router
boundary: bottom navigation below 768px, a navigation rail from 768 to 1023px, and a stable left
sidebar from 1024px, with five fixed destinations and a global create action anchored in the lower
thumb zone.

Current state: `src/app/_layout.tsx` renders a bare headerless `Stack` with no navigation at all.

## Context links

- Issue: [#115](https://github.com/thientrinhcoder/RIKKAUS_WEALTH_OS/issues/115)
- Contract: `docs/design-guidelines.md` sections 6.1, 6.2, 6.3, plus section 12 for focus rules
- Approved viewport evidence: `plans/reports/design-260913-issue-36-po-review.md`

## Requirements

### Functional

- [x] Exactly five destinations in the approved order: Tổng quan, Tài sản & Nợ, Dòng tiền,
      Mục tiêu, Nhận định.
- [x] Profile and settings open from the top app bar avatar, not from primary navigation.
- [x] No hamburger menu for primary destinations, and no drawer mixed with bottom navigation at
      the same hierarchy level.
- [x] A labeled **Thêm** action stays reachable in the lower thumb zone and opens a short action
      sheet listing Tài sản, Công nợ, Thu nhập, Chi phí, Mục tiêu.
- [x] The action sheet only selects a record type; the form opens as a navigable screen.
- [x] Navigation mode follows width: bottom nav below 768, rail 768–1023, sidebar 1024 and above.
- [x] Names, order, selected state and hierarchy stay identical across all three modes.
- [x] Content is bounded and centered at desktop widths.
- [x] Fixed bars reserve safe-area insets and never cover content or primary actions.
- [x] System back, iOS swipe-back and Android predictive back are not intercepted.

### Non-functional

- [x] Route changes move focus to the new screen's main heading.
- [x] No nested scroll areas and no horizontal page scrolling at any tested width.
- [x] No domain screen logic lives in the shell.

## Architecture

The shell is a layout boundary, not a screen. Expo Router's group routing gives one `(app)` group
whose layout renders the correct navigation chrome for the current width while the slot renders
whichever destination is active.

```text
src/ui/navigation-mode.ts          width -> 'bottom' | 'rail' | 'sidebar' (consumes Phase 2 breakpoints)
src/components/shell/destinations.ts   the five destinations: key, label, icon, route
src/components/shell/app-shell.tsx     picks the chrome, renders the slot, owns safe areas
src/components/shell/bottom-nav.tsx
src/components/shell/nav-rail.tsx
src/components/shell/sidebar.tsx
src/components/shell/top-app-bar.tsx   title and avatar entry to profile/settings
src/components/shell/create-action.tsx the Thêm control and its action sheet trigger
src/app/(app)/_layout.tsx              mounts AppShell
src/app/(app)/<five destination routes>
```

Destinations are declared once in `destinations.ts` and consumed by all three chrome components,
so name and order consistency across breakpoints is structural rather than a review checklist item.

The create action's sheet presentation is a Phase 7 overlay primitive. To keep Phases 3 and 7
independent, this phase renders the trigger and emits an `onRequestCreate` callback with a
temporary inline sheet; Phase 8 replaces the inline sheet with the Phase 7 bottom sheet. Record
this as a deliberate seam, not an oversight.

## Related code files

- Create: `apps/mobile/src/ui/navigation-mode.ts`
- Create: `apps/mobile/src/components/shell/destinations.ts`
- Create: `apps/mobile/src/components/shell/app-shell.tsx`
- Create: `apps/mobile/src/components/shell/bottom-nav.tsx`
- Create: `apps/mobile/src/components/shell/nav-rail.tsx`
- Create: `apps/mobile/src/components/shell/sidebar.tsx`
- Create: `apps/mobile/src/components/shell/top-app-bar.tsx`
- Create: `apps/mobile/src/components/shell/create-action.tsx`
- Create: `apps/mobile/src/components/shell/index.ts`
- Create: `apps/mobile/src/app/(app)/_layout.tsx` and the five destination route files
- Modify: `apps/mobile/src/app/_layout.tsx` to mount the group
- Create: `apps/mobile/__tests__/ui/navigation-mode.test.ts`
- Create: `apps/mobile/__tests__/shell/app-shell.test.tsx`
- Create: `apps/mobile/__tests__/shell/destinations.test.ts`
- Create: `apps/mobile/__tests__/shell/create-action.test.tsx`

`src/app/index.tsx` currently holds the health-check screen. Move it under the `(app)` group or
keep it as a non-shell diagnostic route; decide during implementation and state which in the PR.

## Tests Before

| Spec file | Pins |
|---|---|
| `__tests__/ui/navigation-mode.test.ts` | 360 and 375 give `bottom`; 767 gives `bottom`; 768 and 1023 give `rail`; 1024 and 1440 give `sidebar`. Boundary values are asserted explicitly, not interpolated. |
| `__tests__/shell/destinations.test.ts` | Exactly five destinations, in the approved order, with the exact Vietnamese labels. Every destination has an icon and a route. No destination is named Hồ sơ or Cài đặt. |
| `__tests__/shell/app-shell.test.tsx` | At 375 the bottom navigation renders and the rail and sidebar do not; at 768 the rail renders alone; at 1440 the sidebar renders alone. In all three the same five accessible names appear in the same order. The active destination exposes a selected state. The top app bar exposes an avatar control with an accessible name that routes to profile/settings. Content is bounded at 1440. Every navigation control meets the 44pt minimum touch target. |
| `__tests__/shell/create-action.test.tsx` | The **Thêm** control has a visible text label and an accessible name. Activating it presents exactly the five record types. Choosing one emits the navigation intent and does not render a form inside the sheet. |

Run and confirm red:

```bash
npm --prefix apps/mobile test -- __tests__/shell __tests__/ui/navigation-mode.test.ts
```

Width is driven in tests by mocking `useWindowDimensions`, following the existing
`jest.mock('@/ui/responsive')` pattern in `__tests__/health-screen.test.tsx`.

## Implementation

1. Write `navigation-mode.ts` on top of Phase 2's breakpoints. It returns a mode only; it does not
   know about components.
2. Write `destinations.ts` as a frozen tuple typed to exactly five entries, so adding a sixth is a
   typecheck failure.
3. Build the three chrome components against the same destination list. Each renders labels
   alongside icons, per section 5.4's rule that navigation icons always include text labels.
4. Build `top-app-bar.tsx` with the avatar entry point.
5. Build `create-action.tsx` with the labeled trigger positioned in the lower thumb zone and
   contained inside the shell border. The #36 review recorded a defect where **Thêm** escaped the
   shell border on mobile and required correction; assert containment rather than trusting layout.
6. Assemble `app-shell.tsx`: pick chrome by mode, apply safe-area insets to fixed bars, bound and
   center content at desktop widths, and render the router slot.
7. Create the `(app)` group layout and the five destination routes as thin placeholders that
   render only a heading. No domain logic.
8. On route change, move focus to the new screen's main heading.

## Refactor

- Extract the shared "destination row" rendering if bottom nav, rail and sidebar converge, but
  only if it removes real duplication; three thin components are acceptable if their layouts
  genuinely differ.
- Ensure the shell reads spacing, radius and elevation from Phase 2 rather than redefining them.

## Tests After

- Focus return: after navigating, focus lands on the destination's main heading.
- Keyboard: on web, all five destinations and the avatar and **Thêm** controls are reachable by
  Tab in visual order, and each shows a visible focus indicator.
- Safe area: with non-zero insets supplied through `SafeAreaProvider`'s `initialMetrics`, fixed
  bars reserve space and the create action remains fully inside the shell.
- Text scaling: at a large `fontScale`, destination labels wrap and no label is clipped.
- Reduced motion: no navigation transition is required for comprehension.
- No horizontal overflow at 360, 375, 768, 1024 and 1440.

## Regression gate

```bash
npm --prefix apps/mobile test
npm --prefix apps/mobile run typecheck
npm --prefix apps/mobile run lint
npm --prefix apps/mobile run build:web
```

Android predictive back and iOS swipe-back cannot be asserted in Jest. Verify manually on each
platform target and record the result in the PR description, together with the `app.json` flag
that Phase 2 set.

## Todo

- [x] Write the four Tests Before spec files and confirm red.
- [x] Implement `navigation-mode.ts` and `destinations.ts`.
- [x] Implement bottom nav, rail and sidebar chrome.
- [x] Implement the top app bar and the contained **Thêm** action.
- [x] Assemble `app-shell.tsx` with safe areas and bounded desktop content.
- [x] Create the `(app)` group and five placeholder destination routes.
- [x] Implement focus-to-heading on route change.
- [x] Add the Tests After specs.
- [x] Verify platform back behaviour manually and record evidence.
- [x] Pass the regression gate.

## Success criteria

- The shell matches section 6 at 360, 375, 768, 1024 and 1440px.
- Keyboard, focus return, safe area and platform back behaviour have tests or recorded evidence.
- No domain screen logic is embedded in the shell.
- Typecheck, lint, component tests and the web compile pass.

## Risk assessment

| Risk | Mitigation |
|---|---|
| The **Thêm** action escapes the shell border again on small phones. | A containment assertion in `create-action.test.tsx`, because this exact defect was found and corrected during the #36 review. |
| Expo Router group routing conflicts with the existing root `index.tsx`. | Decide the health screen's placement explicitly in step 7 and state it in the PR rather than leaving two competing roots. |
| Overlay dependency on Phase 7 blocks this phase. | The documented seam: an inline sheet now, replaced in Phase 8. Phases 3 and 7 stay independently mergeable. |
| Custom gestures silently swallow system back. | No custom gesture handlers are added in this phase, and predictive back is enabled in config by Phase 2. |

## Security considerations

None directly. The shell must not enumerate destinations based on unverified state; access
behaviour belongs to identity issue #40, and the non-enumerating "Không thể mở mục này" message
is a later concern, not this phase's.

## Next steps

Feeds Phase 8, which composes the shell with the component kit.
