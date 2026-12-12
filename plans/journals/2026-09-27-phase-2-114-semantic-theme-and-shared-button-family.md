---
title: "Phase 2 (#114) semantic theme and shared Button family"
date: 2026-09-27
summary: Shipped the Quiet Heritage token set as a typed Paper adapter plus the five-variant Button; a compile probe proved the planned type augmentation would have been silently dead
---

# Phase 2 (#114) semantic theme and shared Button family

## What happened

Ran phase 2 of the #37 plan on its own worktree, branched from the phase 1 branch so the tree
carries the contract it implements. Test-first throughout: six spec files written and confirmed red
before any implementation existed, then tokens, typography, elevation, the responsive scale, the
typed theme and the Button family.

Baseline was 4 suites and 17 tests; it now stands at 11 suites and 116 tests, with typecheck, lint
and the web compile all clean.

## Decisions

The plan asked for a `theme.d.ts` augmenting Paper's theme type. A compile-level probe proved that
would have been dead code: `MD3Colors` in Paper 5.15 is a type alias, not an interface, so
`declare module 'react-native-paper' { interface MD3Colors { ... } }` compiles cleanly while
creating a separate, unrelated declaration. `useTheme().colors.focus` still failed. Deleted the
file and met the actual requirement through Paper v5's supported generic route, `useAppTheme()`,
verified with a `@ts-expect-error` probe. Worth remembering: an augmentation that compiles is not
an augmentation that merged.

Wrote two scans that enforce the contract mechanically instead of by review — no quoted colour
literal outside the token modules, and no production file reading Paper's untyped `useTheme`. Then
verified the scan could actually fail by planting a raw hex and watching it go red. Its first real
run found `src/app/index.tsx` still on `useTheme`, which is the kind of hit that makes the test
worth having.

The rendered tree also showed Paper owns the `accessibilityState` of its own `role="button"`
element, so a `busy` flag passed to it is discarded. Rather than asserting a state that never
arrives, the spec walks the tree and asserts busy where it actually lands, with a negative control
so the assertion cannot pass vacuously.

## Notes

`getResponsiveLayout(1024)` now returns 32 instead of 24. The old value contradicted the approved
spacing scale, so the existing spec asserting it was wrong and was corrected, not preserved.

IBM Plex Sans is configured but not bundled — no `expo-font`, no binaries — so every platform falls
back to its system sans. The browser check confirmed Plex renders Vietnamese correctly at 400, 500
and 600 when loaded, and that the fallback also renders the diacritics correctly, so nothing is
broken today. But the product is not on its approved typeface yet, and fallback metrics differ, so
layouts reviewed now will shift when the binaries land. Raised as an open item rather than silently
expanding this phase's scope.

## Next steps

Phase 2 is complete at 25 of 25 tasks; the plan stands at 2 of 9 phases. Phases 3 through 7 are
unblocked and can run in parallel on separate worktrees. Nothing is pushed and no PR is open.

> Historical work record — not durable authority. Prefer docs/specs/ADRs for current decisions.
