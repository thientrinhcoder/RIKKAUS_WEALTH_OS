---
phase: 2
title: "Semantic theme foundation and shared action primitive"
status: completed
priority: P1
effort: "9h"
issue: 114
dependencies: [1]
---

# Phase 2: Semantic theme foundation and shared action primitive

## Overview

Replace the placeholder theme with the approved Quiet Heritage semantic token set, exposed as a
typed React Native Paper adapter, and ship the shared Button family on top of it. Every later
slice consumes both from here, so this phase is the shared dependency for Phases 3–7.

Current state: `apps/mobile/src/ui/theme.ts` is `{ ...MD3LightTheme }` and nothing more.
`apps/mobile/src/ui/responsive.ts` knows one breakpoint and two padding values.

## Scope extension beyond #114's issue body

The Product Owner decided on 2026-09-27 that the shared Button family required by section 16.2
ships as early as possible. This phase is the earliest point at which a component can exist, so it
owns the family under `src/components/action/`, and Phases 3 through 7 all import it rather than
waiting on Phase 4 or forking their own.

#114's issue body describes only the theme adapter. Phase 1 updates the issue body; this phase's
PR must state the extension explicitly so the board, the issue and the plan agree.

## Context links

- Issue: [#114](https://github.com/thientrinhcoder/RIKKAUS_WEALTH_OS/issues/114)
- Contract: `docs/design-guidelines.md` sections 5.1–5.3, plus 5.4 and 5.5 for icon and motion rules
- MD3 handoff table: `docs/design-guidelines.md` section 5.1, "React Native Paper MD3 handoff"
- Buttons inventory: `docs/design-guidelines.md` section 16.2, Buttons row
- Sizing for buttons: section 5.3, primary button height 52–56pt, minimum touch target 44/48

## Requirements

### Functional

- [x] Seventeen semantic color roles from section 5.1 exist as named tokens.
- [x] The ten approved MD3 mappings are applied to the Paper theme.
- [x] The seven roles with no faithful MD3 equivalent (`brandNavy`, `primaryPressed`,
      `heritageGold`, `success`, `warning`, `info`, `focus`) ship as typed project-theme extensions.
- [x] Eight typography roles map to their approved Paper variants with correct size, line height
      and weight.
- [x] Amounts, percentages, dates, rates and chart labels use tabular figures.
- [x] Spacing, touch target, control height, radius and content-width constants from 5.3 exist.
- [x] Three elevation recipes exist: flat, raised card, modal.
- [x] `responsive.ts` returns the full 16 / 24 / 32pt horizontal padding scale.
- [x] The app is configured light-only.
- [x] Buttons: primary, secondary, tonal, text/icon and destructive variants, each covering
      default, pressed, focused, disabled and loading.
- [x] Destructive buttons are visually and structurally distinguishable from ordinary actions.
- [x] Icon-only buttons carry an accessible label and a full-size hit area.

### Non-functional

- [x] Required contrast pairs meet WCAG 2.2 AA: 4.5:1 normal text, 3:1 large text and meaningful
      UI graphics.
- [x] Vietnamese diacritics render correctly at every production weight.
- [x] Theme extension misuse is a typecheck failure, not a runtime surprise.

## Architecture

The project token set is the authority; the Paper theme is a generated adapter over it. Keeping
these as two layers means a Paper upgrade that renames an MD3 role changes one mapping file rather
than every component.

```text
src/ui/tokens.ts          raw semantic values (colors, spacing, radius, sizing)
src/ui/typography.ts      the eight roles and their Paper variant mapping
src/ui/elevation.ts       flat / raised / modal recipes
src/ui/responsive.ts      breakpoints and per-breakpoint padding (extended)
src/ui/theme.ts           assembles the typed Paper theme from the above
src/ui/theme.d.ts         module augmentation for the project extension
src/components/action/action-button.tsx   the five Button variants over Paper's Button
src/components/action/index.ts
```

Components import semantic roles through Paper's `useTheme()` with the augmented type, so the
extension roles are reachable without a second context.

The Button family sits in its own `src/components/action/` directory rather than inside
`src/ui/`, because it is a component and `src/ui/` holds tokens. Keeping the boundary means a
later slice importing a token cannot accidentally pull in a component tree.

## Related code files

- Create: `apps/mobile/src/ui/tokens.ts`
- Create: `apps/mobile/src/ui/typography.ts`
- Create: `apps/mobile/src/ui/elevation.ts`
- Create: `apps/mobile/src/ui/theme.d.ts`
- Modify: `apps/mobile/src/ui/theme.ts`
- Modify: `apps/mobile/src/ui/responsive.ts`
- Modify: `apps/mobile/app.json` (see Arbitration 1 in `plan.md`)
- Modify: `apps/mobile/test/test-utils.tsx` if the render helper needs the augmented theme type
- Create: `apps/mobile/__tests__/ui/tokens.test.ts`
- Create: `apps/mobile/__tests__/ui/theme.test.ts`
- Create: `apps/mobile/__tests__/ui/typography.test.ts`
- Create: `apps/mobile/__tests__/ui/contrast.test.ts`
- Modify: `apps/mobile/__tests__/responsive.test.ts`
- Create: `apps/mobile/src/components/action/action-button.tsx`
- Create: `apps/mobile/src/components/action/index.ts`
- Create: `apps/mobile/__tests__/action/action-button.test.tsx`

## Tests Before

Write these first and confirm they fail before any implementation.

| Spec file | Pins |
|---|---|
| `__tests__/ui/tokens.test.ts` | All seventeen section 5.1 roles exist with the exact baseline hex values. Spacing base is 4, preferred increments are 8. Touch target minimums are 44 (iOS/web) and 48 (Android). Control height ≥ 48, primary button height 52–56. Card radius 12–16, input radius 10–12, sheet/dialog radius 20–24. Content max width 640–720. |
| `__tests__/ui/theme.test.ts` | Each of the ten approved MD3 mappings resolves to the right token: `colors.background` is `canvas`, `colors.surface`, `colors.onPrimary` and `colors.onError` are `surface`, `colors.surfaceVariant` is `surfaceSubtle`, `colors.onBackground` and `colors.onSurface` are `ink`, `colors.onSurfaceVariant` is `inkSecondary`, `colors.primary` and `colors.onPrimaryContainer` are `primary`, `colors.primaryContainer` is `primaryContainer`, `colors.error` is `error`, `colors.outlineVariant` is `border`, `colors.outline` is `controlBorder`. All seven extension roles are reachable from the theme. `theme.dark` is false. |
| `__tests__/ui/typography.test.ts` | The eight roles map to `displaySmall`, `headlineSmall`, `titleLarge`, `titleMedium`, `bodyLarge`, `labelLarge`, `bodyMedium`, `labelSmall` with the section 5.2 size, line height and weight. Numeric roles request tabular figures. |
| `__tests__/ui/contrast.test.ts` | A contrast helper computes WCAG 2.2 ratios, and every required foreground/background pair clears its threshold. At minimum: ink on canvas, ink on surface, inkSecondary on surface, surface on primary, surface on error, primary on surface, primary on primaryContainer, controlBorder on surface at the 3:1 UI-graphics threshold. |
| `__tests__/responsive.test.ts` | Extend the existing two cases: 360 and 375 give 16, 768 and 1023 give 24, 1024 and 1440 give 32. Existing assertions for 375 and 1024 must be updated, because 1024 now returns 32 rather than the current 24. |
| `__tests__/action/action-button.test.tsx` | All five variants render with the correct accessible role and name. Disabled exposes disabled state and blocks activation. Loading exposes a busy state and blocks activation. Icon-only buttons have an accessible label and a hit area at or above the minimum touch target. Primary button height is 52–56 and every variant meets the 44pt minimum. Destructive is distinguishable from ordinary actions by more than color. |

Run and confirm red:

```bash
npm --prefix apps/mobile test -- __tests__/ui __tests__/action
```

Note the deliberate breaking change: the existing `responsive.test.ts` case asserting
`getResponsiveLayout(1024)` returns 24 is wrong against section 5.3 and must be corrected, not
preserved. That correction is the regression this phase's Tests Before section protects.

## Implementation

1. Write `tokens.ts` with the color, spacing, sizing and radius constants as `as const` objects so
   the values are literal types.
2. Write `typography.ts` mapping the eight roles onto Paper variants, including `fontVariant:
   ['tabular-nums']` on the roles that carry numbers.
3. Write `elevation.ts` with the three recipes, expressed per platform: Paper elevation level 0 / 1
   / 3, with the documented web shadow equivalents and the `rgba(23, 33, 43, 0.56)` modal scrim.
4. Extend `responsive.ts` with the full breakpoint table (`< 768`, `768–1023`, `>= 1024`) and the
   16 / 24 / 32 padding scale, keeping `CONTENT_MAX_WIDTH` and the existing exported function
   signature so current callers keep compiling.
5. Assemble `theme.ts` from the above, applying the ten MD3 mappings and attaching the seven
   extension roles.
6. Declare the extension in `theme.d.ts` by augmenting `react-native-paper`'s theme type, so
   `useTheme().colors.focus` typechecks and a misspelled role does not.
7. Set `userInterfaceStyle` to `"light"` and `predictiveBackGestureEnabled` to `true` in
   `app.json`, per Arbitration 1.
8. Build `action-button.tsx` with the five variants over Paper's `Button`, taking sizing from the
   tokens written in step 1 rather than from literals, so a sizing change is a one-place edit.

## Refactor

- Collapse any duplicated hex literals so each value is defined exactly once in `tokens.ts`.
- Point `test/test-utils.tsx` at the assembled theme rather than re-deriving one, so component
  tests in later phases inherit the real theme.
- Keep `src/app/index.tsx` compiling. It currently reads `colors.background` and
  `useResponsiveLayout()`, both of which survive this change; verify rather than assume.

## Tests After

Add once green.

- Font verification: assert the configured family list is IBM Plex Sans with a system sans
  fallback, and that the serif family is only reachable through the display and brand roles.
- A spec that fails if any production file under `src/` contains a raw hex color where a semantic
  role exists. Implement as a source scan over `src/**/*.{ts,tsx}` excluding `src/ui/tokens.ts`.
- Text scaling: render a representative text role at a large `fontScale` and assert it wraps
  rather than truncates.

## Vietnamese diacritic verification

The contract requires this before a font is approved for production, and it cannot be asserted
mechanically in Jest. Run the web target, render the full weight range with a Vietnamese pangram
covering the stacked diacritics (for example "Tự động hoá quản trị tài sản — Nợ phải trả"), and
capture evidence at each production weight. Record the result in the phase's PR description.

## Regression gate

All must pass before merge.

```bash
npm --prefix apps/mobile test
npm --prefix apps/mobile run typecheck
npm --prefix apps/mobile run lint
npm --prefix apps/mobile run build:web
```

## Todo

- [x] Write the six Tests Before spec files and confirm red.
- [x] Implement `tokens.ts`, `typography.ts`, `elevation.ts`.
- [x] Extend `responsive.ts` to the full padding scale.
- [x] Assemble the typed theme and its module augmentation.
- [x] Set light-only appearance and enable predictive back in `app.json`.
- [x] Implement the five-variant `action-button.tsx` from tokens.
- [x] Refactor `test-utils.tsx` onto the real theme.
- [x] Add the Tests After specs, including the raw-hex source scan.
- [x] Verify Vietnamese diacritics at every production weight and record evidence.
- [x] Pass the regression gate.

## Success criteria

- The theme maps every approved role in sections 5.1–5.3.
- No production component consumes a hard-coded page color where a semantic role exists, enforced
  by a test rather than by review.
- Required contrast pairs and Vietnamese font weights are verified with recorded evidence.
- Unit tests, typecheck, lint and the web compile pass.

## Risk assessment

| Risk | Mitigation |
|---|---|
| A baseline hex fails its contrast threshold once computed. | The contract permits tuning a value after contrast and cross-platform rendering are verified. Record the tuned value and the measured ratio in the PR; do not silently change the token. |
| Paper's theme type augmentation conflicts with `expo/tsconfig.base` strict settings. | Declare the augmentation in a dedicated `.d.ts` inside `src/ui/` so it is covered by the existing `**/*.ts` include without widening the tsconfig. |
| Changing 1024px padding from 24 to 32 shifts the existing home screen. | Intended. The current value contradicts section 5.3. The existing spec is corrected as part of Tests Before. |

## Security considerations

None. This phase introduces no data handling, network calls or credentials.

## Next steps

Unblocks Phases 3, 4, 5, 6 and 7, which may then proceed in parallel. All of them import the
Button family from `src/components/action/`; none may fork it.
