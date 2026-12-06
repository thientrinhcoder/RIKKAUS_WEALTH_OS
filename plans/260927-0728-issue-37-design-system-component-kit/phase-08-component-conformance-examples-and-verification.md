---
phase: 8
title: "Component conformance examples and verification"
status: completed
priority: P1
effort: "12h"
issue: 120
dependencies: [3, 4, 5, 6, 7]
---

# Phase 8: Component conformance examples and verification

## Overview

Provide an executable component catalog and the final conformance evidence for the delivery
slices, and close the three seams that Phases 3, 5 and 7 deliberately left open so those phases
could merge independently.

This phase is where the claim "features can compose these primitives without creating new
components" stops being an assertion and becomes something a test can fail on.

## Context links

- Issue: [#120](https://github.com/thientrinhcoder/RIKKAUS_WEALTH_OS/issues/120)
- Contract: `docs/design-guidelines.md` sections 12, 14 and 16.2
- Screen inventory for realistic composition: section 16.2 part 4
- Mock data baseline: section 16.3

## Seams to close

Three integration points were deferred so Phases 3–7 stayed parallel-safe. Closing them is part of
this phase, not a later cleanup.

1. Replace Phase 3's inline create sheet with Phase 7's `bottom-sheet`.
2. Inject Phase 7's `bottom-sheet` as the container for Phase 5's `filter-sheet`.
3. Confirm Phase 6's snackbar provider is mounted in `AppProviders` and reachable from a screen.

## Requirements

### Functional

- [x] A catalog route rendering integration examples for forms, lists, async states, search and
      filter, overlays and the shell.
- [x] A contract map linking each feature concern to its owning primitive and the extension rule
      that governs it.
- [x] Usage guidance a feature team can follow without reading this plan.
- [x] Regression tests that fail if an example forks a primitive.

### Non-functional

- [x] Examples compose production primitives only. No page-specific forks, no fake business logic.
- [x] Coverage at 360, 375, 768, 1024 and 1440px.
- [x] Keyboard, screen reader semantics, text scaling and reduced motion verified.

## Architecture

```text
src/app/(catalog)/_layout.tsx       catalog index, excluded from production navigation
src/app/(catalog)/forms.tsx
src/app/(catalog)/data.tsx
src/app/(catalog)/states.tsx
src/app/(catalog)/overlays.tsx
src/app/(catalog)/shell.tsx
src/app/(catalog)/fixture.ts        section 16.3 baseline data, clearly marked as fixture
docs/component-usage.md             the contract map and extension rules
```

The catalog is a route group rather than a separate app, so examples run against the real theme,
the real shell and the real providers. A separate harness would prove less.

`fixture.ts` uses the section 16.3 baseline: 1 USD = 25,100 VND updated 12/09/2026, total assets
12,002,000,000 VND, total liabilities 1,532,000,000 VND, net worth 10,470,000,000 VND, monthly net
cash flow 88,000,000 VND, with at least one stale valuation and one upcoming payment. Values must
reconcile across every example, because a catalog that does not reconcile teaches the wrong habit.
This is display fixture data, not business logic.

The catalog must not ship in the production navigation. Exclude it from the five destinations and
confirm that with a spec.

## Related code files

- Create: the files listed under Architecture
- Create: `docs/component-usage.md`
- Create: `apps/mobile/__tests__/catalog/*.test.tsx`
- Create: `apps/mobile/__tests__/conformance/*.test.ts`
- Modify (seam 1): `apps/mobile/src/components/shell/create-action.tsx`
- Modify (seam 2): `apps/mobile/src/components/data/filter-sheet.tsx` call sites
- Verify (seam 3): `apps/mobile/src/providers/app-providers.tsx`

This is the only phase permitted to modify files owned by Phases 3 and 5, and only for the two
named seams. Any other change belongs to the owning phase.

## Tests Before

| Spec file | Pins |
|---|---|
| `__tests__/conformance/no-forks.test.ts` | No file under `src/app/(catalog)/` defines a styled component, `TextInput`, `Pressable` wrapper or dialog of its own. Every visual element comes from `src/components/`. This is the spec that makes the composability claim falsifiable. |
| `__tests__/conformance/no-domain-logic.test.ts` | No file under `src/components/` imports from `src/features/`. Consolidates the per-phase boundary scans into one gate. |
| `__tests__/conformance/catalog-excluded.test.ts` | The catalog group appears in none of the five production destinations. |
| `__tests__/catalog/forms.test.tsx` | The forms example submits, shows validation errors with a summary, focuses the first invalid field, shows loading, prevents double submit, and confirms success, using only Phase 4 primitives. |
| `__tests__/catalog/data.test.tsx` | The data example renders a populated list, an empty list with a next action, and search plus filter changing the visible rows. |
| `__tests__/catalog/states.test.tsx` | All six states render: loading, empty, partial, stale, error, success. Each satisfies its section 11.1 required elements. |
| `__tests__/catalog/overlays.test.tsx` | Confirmation, destructive confirmation and unsaved-change flows each open, cancel safely, confirm, and return focus. The create sheet uses the Phase 7 bottom sheet, closing seam 1. |
| `__tests__/catalog/shell.test.tsx` | All three navigation modes render the catalog content correctly at 375, 768 and 1440, with no horizontal overflow. |
| `__tests__/catalog/fixture.test.ts` | The fixture reconciles: assets minus liabilities equals net worth, and income minus expenses equals net cash flow, against the section 16.3 figures. |

Run and confirm red:

```bash
npm --prefix apps/mobile test -- __tests__/catalog __tests__/conformance
```

## Implementation

1. Write `fixture.ts` from the section 16.3 baseline and get its reconciliation spec green first.
   A catalog built on numbers that do not add up is worse than no catalog.
2. Close seam 1: replace the inline create sheet with Phase 7's bottom sheet.
3. Close seam 2: inject the bottom sheet as the filter sheet's container.
4. Verify seam 3: the snackbar provider is mounted and a catalog example can raise one.
5. Build the five catalog screens, each composing production primitives only.
6. Write `docs/component-usage.md`: for each feature concern a team will hit, name the owning
   primitive, the props that configure it, and the extension rule from section 15 that governs
   when a new variant is permitted.

## Refactor

- If building an example requires a primitive that does not exist, that is a finding, not a
  licence to build it here. Raise it against the owning phase's issue and record it in the PR.
- If two examples need the same arrangement, that may indicate a missing primitive; evaluate
  rather than copy.

## Tests After

- Responsive sweep at all five widths for every catalog screen, asserting no horizontal overflow.
- Keyboard sweep on web: every interactive element in each example is reachable in visual order
  with a visible focus indicator.
- Text scaling at the largest practical setting: no critical value or action is lost.
- Reduced motion: every example remains comprehensible.
- Accessible name audit: a spec asserting zero unnamed interactive elements across the catalog.
  This mirrors the audit used in the design-phase artifacts and catches the most common regression.

## Regression gate

```bash
npm --prefix apps/mobile test
npm --prefix apps/mobile run typecheck
npm --prefix apps/mobile run lint
npm --prefix apps/mobile run build:web
```

Native screen reader verification on one representative example per family, recorded in the PR.

## Todo

- [x] Write the Tests Before specs and confirm red.
- [x] Implement and reconcile `fixture.ts`.
- [x] Close seam 1: create action uses the Phase 7 bottom sheet.
- [x] Close seam 2: filter sheet uses the Phase 7 bottom sheet.
- [x] Verify seam 3: snackbar provider mounted and reachable.
- [x] Build the five catalog screens from production primitives only.
- [x] Write `docs/component-usage.md` with the contract map and extension rules.
- [x] Add the Tests After responsive, keyboard, scaling, motion and naming sweeps.
- [x] Verify native screen reader behaviour and record evidence.
- [x] Pass the regression gate.

## Success criteria

- Examples compose production primitives without page-specific forks or fake business logic.
- Coverage includes 360, 375, 768, 1024 and 1440px, keyboard, screen reader semantics, text
  scaling and reduced motion.
- Usage guidance links each feature concern to its owning primitive and extension rule.
- All focused tests, typecheck, lint and the web compile pass.

## Risk assessment

| Risk | Mitigation |
|---|---|
| Missing primitives are quietly built here, defeating ownership. | The no-forks spec fails, and the refactor rule routes the finding to the owning issue instead. |
| The catalog ships to users. | An explicit exclusion spec, not a naming convention. |
| Fixture data drifts from section 16.3 and teaches wrong numbers. | A reconciliation spec, written and green before any screen is built. |
| Seam closure creates merge conflicts with Phases 3 and 5. | This phase runs after both merge, and its permission to touch their files is limited to the two named seams. |

## Security considerations

Fixture data must remain fictional and non-sensitive, per section 16.3. No real personal or
financial data enters the catalog.

## Next steps

Feeds Phase 9, the acceptance gate.
