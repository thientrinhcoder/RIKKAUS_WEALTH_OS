---
title: "Design system, responsive shell and reusable component kit (#37)"
description: "Productionize the approved #36 design contract into a semantic theme, responsive application shell and reusable component kit across seven independently shippable Frontend slices, gated by a Design contract audit."
status: pending
priority: P1
effort: 88h
issue: 37
branch: thientrinhcoder/feat/issue-37-design-system-component-kit
tags: [frontend, design-system, accessibility, mvp-0, tdd]
blockedBy: []
blocks: []
created: 2026-09-27
---

# Design system, responsive shell and reusable component kit (#37)

## Overview

Issue [#37](https://github.com/thientrinhcoder/RIKKAUS_WEALTH_OS/issues/37) is an integration gate,
not an implementation ticket. The Product Owner approved the design contract in
[#36](https://github.com/thientrinhcoder/RIKKAUS_WEALTH_OS/issues/36) on 2026-09-13, and that
contract is recorded durably in `docs/design-guidelines.md`. This plan turns that contract into
production React Native Paper code across the seven sub-issues
[#114](https://github.com/thientrinhcoder/RIKKAUS_WEALTH_OS/issues/114)–[#120](https://github.com/thientrinhcoder/RIKKAUS_WEALTH_OS/issues/120),
preceded by the Design gap audit in
[#121](https://github.com/thientrinhcoder/RIKKAUS_WEALTH_OS/issues/121).

The starting point is close to empty. `apps/mobile/src/ui/theme.ts` is a bare `MD3LightTheme`
spread, `apps/mobile/src/ui/responsive.ts` exposes a single 768px padding rule,
`apps/mobile/src/components/ui/` is an empty directory, and there is no navigation shell. Test
infrastructure, by contrast, is already usable: jest-expo, `@testing-library/react-native` and a
`renderWithProviders` helper wired to Paper, SafeArea and React Query.

This plan is written test-first. Every implementation phase specifies the failing specs to write
before the component exists, the behaviour they must pin, and a mechanical regression gate.

## Outcome

MVP 0 ships one semantic theme, one responsive application shell and one reusable component kit.
Epics 1A–1D compose these primitives instead of inventing per-screen patterns.

## Non-goals

- Domain screens, financial calculations, APIs and authentication.
- Redesigning any decision the Product Owner approved in #36.
- Dark mode. The MVP baseline is light-only by approved contract.
- Phase 2 capabilities and the MVP 1D polish backlog.

## Acceptance criteria

These mirror #37 and are verified in Phase 9, not assumed.

- [ ] Every delivery slice has its own sub-issue, disjoint file ownership, focused tests and acceptance evidence.
- [ ] Semantic theme and shell conform to `docs/design-guidelines.md` sections 5–6.
- [ ] Reusable primitives conform to sections 8, 11, 12 and 16.2.
- [ ] Phone, tablet and desktop navigation behave per the approved breakpoints.
- [ ] Keyboard, screen reader semantics, focus return, text scaling and reduced motion have evidence.
- [ ] Integration examples compose loading, empty, error, success, search/filter and safe actions without new components.
- [ ] Unit and component tests, typecheck, lint and the web compile step pass.

## Phases

| # | Phase | Issue | Status |
|---|-------|-------|--------|
| 1 | [Shared interaction contract gap audit](./phase-01-shared-interaction-contract-gap-audit.md) | #121 | Completed |
| 2 | [Semantic theme foundation and shared action primitive](./phase-02-semantic-theme-foundation.md) | #114 | Completed |
| 3 | [Responsive navigation shell](./phase-03-responsive-navigation-shell.md) | #115 | Completed |
| 4 | [Forms and validation primitives](./phase-04-forms-and-validation-primitives.md) | #116 | Completed |
| 5 | [Data display and discovery primitives](./phase-05-data-display-and-discovery-primitives.md) | #117 | Completed |
| 6 | [Async states and user feedback](./phase-06-async-states-and-user-feedback.md) | #118 | Completed |
| 7 | [Safe overlays and destructive actions](./phase-07-safe-overlays-and-destructive-actions.md) | #119 | Completed |
| 8 | [Component conformance examples and verification](./phase-08-component-conformance-examples-and-verification.md) | #120 | Completed |
| 9 | [Integration gate and acceptance](./phase-09-integration-gate-and-acceptance.md) | #37 | In progress |

## Dependency graph

Phase 1 blocks everything: #37's own coordination rules require contract gaps to be resolved in
the Design audit before any new production variant is added. Phase 2 is the shared dependency for
all component slices. Phases 4–7 are mutually independent once Phase 2 lands and can be built in
parallel by different people on separate PRs, because their file ownership is disjoint.

```text
Phase 1 (#121 audit, blocking)
   └── Phase 2 (#114 theme)
         ├── Phase 3 (#115 shell)
         ├── Phase 4 (#116 forms)       ─┐
         ├── Phase 5 (#117 data display) │ parallel-safe
         ├── Phase 6 (#118 async states) │
         └── Phase 7 (#119 overlays)    ─┘
                    └── Phase 8 (#120 conformance catalog, needs 3–7)
                              └── Phase 9 (#37 acceptance gate)
```

## File ownership map

Ownership is disjoint by directory so slices merge without conflict. Two overlaps in the issue
text were arbitrated during planning and are recorded here as the authority.

| Phase | Owns |
|---|---|
| 1 | `docs/design-guidelines.md`, `plans/reports/design-260927-issue-121-gap-matrix.md` |
| 2 | `apps/mobile/src/ui/**`, `apps/mobile/src/components/action/**`, `apps/mobile/app.json`, `apps/mobile/src/providers/app-providers.tsx`, `apps/mobile/test/test-utils.tsx` |
| 3 | `apps/mobile/src/components/shell/**`, `apps/mobile/src/app/_layout.tsx`, `apps/mobile/src/app/(app)/**` |
| 4 | `apps/mobile/src/components/form/**` |
| 5 | `apps/mobile/src/components/data/**` |
| 6 | `apps/mobile/src/components/feedback/**` |
| 7 | `apps/mobile/src/components/overlay/**` |
| 8 | `apps/mobile/src/app/(catalog)/**`, `docs/component-usage.md` |
| 9 | `plans/reports/pm-260927-issue-37-acceptance.md` (no production code) |

**Arbitration 1 — `apps/mobile/app.json`.** Both #114 (light-only appearance) and #115
(light-only configuration, predictive back) claim this file. Phase 2 owns it outright and makes
both edits, `userInterfaceStyle: "light"` and `predictiveBackGestureEnabled: true`, because Phase 2
lands first and both are one-line configuration changes. Phase 3 tests the resulting back
behaviour but does not edit the file.

**Arbitration 2 — `apps/mobile/src/ui/responsive.ts`.** #115's evidence cites this file, but the
breakpoint table and per-breakpoint padding are section 5.3 foundation tokens, which belong to
#114. Phase 2 owns `responsive.ts` and extends it to the full 16/24/32pt padding scale. Phase 3
adds a separate `navigation-mode.ts` that maps width to bottom-nav, rail or sidebar and consumes
Phase 2's breakpoints.

## Product Owner decisions, 2026-09-27

Three questions were raised during planning and answered by the Product Owner before the plan was
finalized. They are decisions now, not open items, and the phases below implement them.

**1. The shared Button family ships as early as possible.** Section 16.2 requires primary,
secondary, tonal, text/icon and destructive buttons across default, pressed, focused, disabled and
loading, and no sub-issue claimed the family. The Product Owner directed that it land at the
earliest possible point, so **Phase 2 owns it** under `src/components/action/` rather than Phase 4.
Phase 2 is the first phase that can produce a component, and placing the family there makes it
available to Phases 3 through 7 at the same moment instead of forcing Phase 3's **Thêm** action and
Phase 7's destructive dialog to wait on Phase 4 or fork their own.

This extends #114 beyond the theme adapter its issue body describes. Update #114's scope on GitHub
during Phase 1 so the issue and the plan agree, and note the extension in Phase 2's PR.

**2. Status indicators ship generic; the domain supplies the label.** Phase 6 delivers one
indicator primitive covering success, warning, error, info and stale, taking its label from the
caller. On-track, at-risk and behind are goal vocabulary that MVP 1C passes in. The shared kit
never hard-codes goal language.

**3. The undo hook is optional.** Phase 7 exposes an optional undo callback and stores nothing
itself. Naming the consequence with a safe cancel route is the MVP 0 requirement; real undo policy
belongs to whichever domain later needs it.

Phase 1 still runs as the blocking audit. Its job is now the rest of the gap matrix, plus
recording these three decisions against the affected contract sections.

## Verification commands

All commands run from the repository root. `apps/mobile` has no root package.json above it, so the
`--prefix` form is required. Each was executed against the current workspace during planning.

| Gate | Command |
|---|---|
| Focused test | `npm --prefix apps/mobile test -- <test-path>` |
| Full test suite | `npm --prefix apps/mobile test` |
| Typecheck | `npm --prefix apps/mobile run typecheck` |
| Lint | `npm --prefix apps/mobile run lint` |
| Web compile | `npm --prefix apps/mobile run build:web` |

Every implementation phase must pass all five before its PR merges.

## Test strategy

Test-first is mandatory for this plan. Each implementation phase follows the same loop.

1. **Tests Before** — write the specs that pin the contract clause while the component does not
   exist or still fails. Run the focused command and confirm red.
2. **Implementation** — write the smallest code that turns the focused specs green.
3. **Refactor** — remove duplication behind the now-protected behaviour.
4. **Tests After** — add the accessibility, responsive and state-coverage specs that the green
   implementation makes expressible.
5. **Regression gate** — full suite, typecheck, lint and web compile.

Tests live under `apps/mobile/__tests__/` mirroring the source path, consistent with the existing
four test files. Assertions target accessible names, roles and states rather than style internals,
so the contract survives refactoring. Style assertions are used only where the guideline states a
numeric value, such as minimum touch target or content max width.

## Risks

| Risk | Mitigation |
|---|---|
| The audit finds gaps large enough to need PO redesign, stalling all seven slices. | Phase 1 separates "specification gap" from "redesign request". Only gaps are filled; redesigns are raised as PO questions and the affected slice is deferred, not the whole plan. |
| Paper's MD3 surface does not express an approved role faithfully. | The contract already anticipates this: seven roles ship as typed project-theme extensions rather than forced MD3 mappings. Phase 2 makes the extension typed so misuse is a typecheck failure. |
| Slices drift and produce near-duplicate components. | Phase 8's catalog composes production primitives only, and its specs fail if an example imports a page-specific fork. |
| The web compile breaks late because slices only ran focused tests. | Every phase's regression gate includes `build:web`, not just Phase 8. |
| Vietnamese diacritics render wrong at some weight, invalidating the typography contract. | Phase 2 has an explicit font verification step with recorded evidence before typography roles are considered done. |

## Open questions

None blocking. The three planning questions were answered by the Product Owner on 2026-09-27 and
are recorded above as decisions.

Both items Phase 1 carried are now resolved, on 2026-09-27:

1. #114's GitHub issue body was rewritten to include the Button family, on the Product Owner's
   instruction. Its title now matches Phase 2's, and it records the file arbitration as well.
2. The audit found ten further gaps beyond the three decided during planning, including one
   structural gap affecting six of the seven slices: section 16.2 was written for the review
   prototype and disclaimed production-grade APIs, yet six sub-issues cited it as their production
   inventory. All thirteen were filled and approved. Six fills introduced a value that existed
   nowhere in the approved material and were ratified individually as R1–R6 in
   `plans/reports/design-260927-issue-121-gap-matrix.md`.

<!-- slug: issue-37-design-system-component-kit -->
