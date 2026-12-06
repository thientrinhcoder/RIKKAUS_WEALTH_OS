# Phase 2 (#114) — semantic theme foundation and shared action primitive

## Outcome

Delivered. The placeholder Paper theme is replaced with the approved Quiet Heritage token set,
exposed as a typed adapter, and the shared Button family ships on top of it. All four regression
gates pass. Phases 3 through 7 are unblocked and may proceed in parallel.

- **Branch:** `thientrinhcoder/feat/issue-114-semantic-theme-action-primitive`, commit `fd60adf`
- **Worktree:** `.claude/worktrees/thientrinhcoder+feat+issue-114-semantic-theme-action-primitive`
- **Stacked on:** `thientrinhcoder/feat/issue-121-design-contract-gap-audit` (phase 1), so the tree
  contains the contract this phase implements. Once phase 1 merges, this branch's PR shows only
  its own commit.
- **Not pushed.**

## Regression gate

| Gate | Result |
|---|---|
| `npm --prefix apps/mobile test` | 11 suites, 116 tests, all pass (baseline was 4 suites, 17 tests) |
| `npm --prefix apps/mobile run typecheck` | Clean |
| `npm --prefix apps/mobile run lint` | Clean |
| `npm --prefix apps/mobile run build:web` | Exported; 1100 modules, 3 static routes |

## What was built

18 files, 1254 insertions. The project tokens are the design authority and the Paper theme is an
adapter over them, so a Paper upgrade that renames an MD3 role changes one file rather than every
component.

| File | Role |
|---|---|
| `src/ui/tokens.ts` | The 17 colour roles, spacing rhythm, sizing and radius scales |
| `src/ui/typography.ts` | The 8 roles, their Paper variants, font stacks, tabular figures |
| `src/ui/elevation.ts` | Flat, raised card and modal recipes with the web shadows and modal scrim |
| `src/ui/responsive.ts` | Full breakpoint table and the 16/24/32pt padding scale |
| `src/ui/theme.ts` | The assembled theme, `AppTheme` type, and `useAppTheme()` |
| `src/components/action/action-button.tsx` | The five Button variants plus two pure helpers |
| `test/contrast.ts` | WCAG 2.2 ratio helper, test-only |

## Verification that was empirical rather than assumed

**Contrast.** Every required pair is computed in `__tests__/ui/contrast.test.ts` rather than
asserted. All pass. The suite also pins the two documented exceptions, so darkening the decorative
border or tuning the control border breaks a test instead of silently dropping a pair below AA.

**Token discipline.** `__tests__/ui/token-discipline.test.ts` scans the source tree and fails if a
quoted colour literal appears outside the token and elevation modules, or if a file reads Paper's
untyped `useTheme`. The scan was verified to have teeth: adding `'#FF0000'` to a component turned
it red, and removing it turned it green again. Its first run found a real hit, `src/app/index.tsx`
still using Paper's `useTheme`, which is now on `useAppTheme`.

**Busy state.** The rendered tree showed that Paper owns the `accessibilityState` of its own
`role="button"` element, so a `busy` flag passed to it is dropped. The spec now walks the rendered
tree and asserts busy where it actually lands, with a negative control asserting an idle button
does not claim to be busy, and a positive control asserting an active button still fires `onPress`.

**Vietnamese diacritics.** Rendered the stacked-diacritic pangram "Tự động hoá quản trị tài sản —
Nợ phải trả, mục tiêu đã duyệt, kỳ hạn giữa quý." at every production weight (400, 500, 600) and at
all eight role sizes, in the browser. Diacritics render correctly with no clipping at any weight,
including the tightest case, uppercase "CHẬM TIẾN ĐỘ" at Label 12/16. Tabular figures align:
`1.111.111.111 ₫`, `8.000.000.000 ₫` and `12.002.000.000 ₫` line up digit for digit.

## Deliberate breaking change

`getResponsiveLayout(1024)` now returns 32, not 24. The previous value contradicted the approved
spacing scale in section 5.3, so the existing spec asserting 24 was wrong and was corrected rather
than preserved. The home screen's desktop padding shifts accordingly, which is intended.

## Deviations from the phase plan

**1. `src/ui/theme.d.ts` was not created.** The plan called for augmenting Paper's theme type so
plain `useTheme().colors.focus` typechecks. A compile-level probe proved the augmentation does
nothing: `MD3Colors` in Paper 5.15 is a type alias, not an interface, so `declare module
'react-native-paper' { interface MD3Colors { ... } }` compiles cleanly while creating a separate,
unrelated declaration. Writing it would have produced exactly the runtime surprise the phase's
non-functional requirement exists to prevent.

The requirement itself, "theme extension misuse is a typecheck failure", is met through Paper v5's
supported route: `useAppTheme()` returns the precise theme type, so `colors.focus` and
`colors.heritageGold` compile and a misspelled role fails. This was verified with a
`@ts-expect-error` probe rather than assumed. The token-discipline scan keeps later slices on
`useAppTheme`, so the guarantee cannot quietly erode.

**2. The `flat` elevation recipe carries no shadow.** Section 5.3 says borders are preferred over
shadows for ordinary grouping and defines flat as "level 0, no shadow", so `webShadow` is `null`
rather than a value.

## Open item for the Product Owner

**IBM Plex Sans is not bundled, so the app does not currently use it.** The font stack is
configured correctly as `'IBM Plex Sans', system-ui, sans-serif`, but `expo-font` is not a
dependency and no font binaries are in the repository, so every platform falls back to its system
sans. The browser check confirmed both halves of this: IBM Plex Sans renders Vietnamese correctly
at 400, 500 and 600 when it is loaded, and the system fallback also renders the diacritics
correctly, so nothing is broken today.

This is not a gap in the phase as written. #114's scope says "platform font verification", not font
bundling, and the phase's file list contains no font assets or `expo-font` entry. But the approved
contract names IBM Plex Sans as the primary family, and until the binaries are bundled the product
is not actually on its approved typeface. This needs its own task, and it is worth deciding before
the visual slices land, because the fallback metrics differ from Plex and will shift line lengths.

## Unresolved questions

1. Should bundling IBM Plex Sans and Noto Serif Display become a task now, or wait until after the
   component slices land? The longer it waits, the more layouts get reviewed against fallback
   metrics that will change.
2. Should this PR be opened against `main` or against the phase 1 branch? Against `main` it will
   show phase 1's commit as well until that merges.
