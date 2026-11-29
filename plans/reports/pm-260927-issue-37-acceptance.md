# Issue #37 integration gate — acceptance

## Decision status

- **Decision:** Pending Product Owner acceptance
- **Approver:** `thientrinhcoder` (Product Owner and repository owner)
- **Decision date:** _pending_
- **Verification date:** 2026-09-29
- **Plan:** `plans/260927-0728-issue-37-design-system-component-kit`
- **Integration branch:** `thientrinhcoder/feat/issue-114-semantic-theme-action-primitive`
- **Head commit at verification:** `0a452ea`

Every row below cites the artifact that proves it. A row without one would block closure.

## How this differed from the plan, and what that changes

The plan assumed seven parallel slice branches, each with its own PR. The Product Owner chose
instead to run phases 2 through 8 sequentially on one branch, one commit per phase, with no PRs.
That is a delivery-shape decision, not a scope change, and it affects exactly one thing: evidence
that would have come from seven merged PRs comes from nine commits on one branch instead.

Where the plan's verification depends on the PR shape, this report says so rather than pretending
otherwise.

| Phase | Issue | Commit |
|---|---|---|
| 1 audit | #121 | `7fe57a4`, merged to main via PR #123 |
| 2 theme and buttons | #114 | `fd60adf` |
| Font bundling | #124 | `37cf4f4` |
| 3 shell | #115 | `008c8be` |
| 4 forms | #116 | `8620aaf` |
| 5 data | #117 | `8f3e1a6` |
| 6 feedback | #118 | `ad37676` |
| Contract amendment | — | `1aa8062` |
| 8 catalog and seams | #120 | `c31dfd2` |
| 7 overlays | #119 | `856c774` |
| Acceptance fix | #119 | `0a452ea` |

## Verification matrix

| #37 criterion | Verdict | Evidence |
|---|---|---|
| Every delivery slice has its own sub-issue, disjoint file ownership, focused tests and acceptance evidence | **Met, with a documented deviation** | Sub-issues #114–#120 all exist and each has its own commit and spec suite. File ownership held except for four files noted below. |
| Semantic theme and shell conform to `docs/design-guidelines.md` sections 5–6 | Met | `__tests__/ui/tokens.test.ts`, `theme.test.ts`, `typography.test.ts`, `contrast.test.ts`, `fonts.test.ts`, `navigation-mode.test.ts`; `__tests__/shell/app-shell.test.tsx` |
| Reusable primitives conform to sections 8, 11, 12 and 16.2 | Met | The form, data, feedback and overlay suites, plus the four per-kit boundary scans; `docs/component-usage.md` |
| Phone, tablet and desktop navigation behave per the approved breakpoints | Met | `__tests__/ui/navigation-mode.test.ts` asserts the boundaries at 767/768 and 1023/1024; `__tests__/catalog/shell.test.tsx` sweeps 360, 375, 768, 1024 and 1440 |
| Keyboard, screen reader semantics, focus return, text scaling and reduced motion have evidence | **Met in part** | Covered by test: focus movement, announcement semantics, text scaling, no animation dependency, accessible names. Not covered: a native screen reader pass on iOS and Android. See deferrals. |
| Integration examples compose loading, empty, error, success, search/filter and safe actions without new components | Met | Five catalog screens; `__tests__/conformance/no-forks.test.ts`, verified to fail on a planted violation |
| Unit and component tests, typecheck, lint and the web compile step pass | Met | 45 suites, **504 tests**, all passing on the integration branch; typecheck, lint and `expo export --platform web` all clean at commit `0a452ea` |

## File ownership

Sixteen files were touched by more than one phase. Twelve are legitimate:

- `create-action.tsx`, `filter-sheet.tsx` and `discovery.test.tsx` are the two documented Phase 8
  seams, which the plan explicitly permits.
- `diagnostics.tsx`, `health-screen.test.tsx` and `app-providers.tsx` are the Phase 6 migration and
  snackbar mount, both named in Phase 6's own spec.
- `theme.ts`, `typography.ts`, `typography.test.ts`, `app.json`, `index.tsx`, `package.json` and
  `package-lock.json` were extended by the font task #124, a separate issue rather than a plan
  phase.

**Four files were modified outside their owning phase and outside the documented seams.** All four
are defect fixes found by a later phase, each recorded in the commit that made it:

| File | Owner | Changed by | Why |
|---|---|---|---|
| `src/providers/app-providers.tsx` | Phase 2 | Phase 3 | Paper resolved icons through a package the project never installed, so every icon rendered as an empty box |
| `src/components/action/action-button.tsx` | Phase 2 | Phase 7 | The button forwarded Paper's press event to callers whose declared type promised no argument |
| `src/components/form/fields/search-field.tsx` | Phase 4 | Phase 8 | The decorative magnifier rendered as a pressable with no accessible name |
| `src/components/form/form-shell.tsx` | Phase 4 | Phase 8 | The duplicate-submit guard was rebuilt on every render, defeating itself |

Strict ownership exists so parallel slices do not collide. These phases ran sequentially on one
branch, so no collision was possible, and fixing each defect where it was found was better than
carrying a known bug to satisfy a rule whose purpose did not apply. Recorded here rather than
passed over.

## The three Product Owner decisions, checked against the code

| Decision | Required in code | Verified |
|---|---|---|
| Button family ships as early as possible | The family lives in `src/components/action/` and no slice defines its own button | `src/components/action/action-button.tsx` exists and is the only `export function …Button` under `src/`. Checked by search, and by the form kit's boundary scan |
| Generic status indicator; the domain supplies the label | `status-indicator` takes its label from props and holds no goal vocabulary | `label: string` is a required prop; `__tests__/feedback/kit-boundaries.test.ts` fails if goal language appears anywhere under `src/components/feedback/` |
| Undo is optional and stores nothing | An optional `onUndo` exists, and no overlay retains deleted state | **This is the one thing acceptance found missing.** Nothing retained deleted state, but the slot itself had never been built. Added in `0a452ea` with four specs, including one asserting the callback receives nothing |

#114's issue body was updated during Phase 1, and its title now reads "Semantic theme foundation
and shared action primitive", so the issue, the board and the plan agree on the Button ownership.

## Contract integrity

`docs/design-guidelines.md` changed exactly twice during this plan:

- `7fe57a4`, the Phase 1 audit fills. Every edit traces to a matrix row in
  `plans/reports/design-260927-issue-121-gap-matrix.md`, and the six that introduced a new value
  were ratified individually as R1–R6 on 2026-09-27.
- `1aa8062`, the snackbar clause amended from "replaces" to "queues" on the Product Owner's
  decision of 2026-09-29, after the conflict between the clause and Phase 8's spec surfaced during
  implementation.

No contract change was made inside an implementation commit. No gap was silently resolved.

## What acceptance found

Two findings, both now closed.

**The undo slot was missing.** Recorded as a decision, never built. Found by checking the code
rather than the discussion, which is exactly what step 5 of this phase exists for.

**Four ownership deviations**, listed above. None is a duplicated primitive or a silent contract
change; all four are defect fixes.

## Deferrals

**A native screen reader pass has not been done.** VoiceOver on iOS and TalkBack on Android cannot
be exercised in Jest or in the web export. The contract's semantics are covered by test —
announcement politeness, live regions, accessible names, focus movement, modal inertness — and the
web target was verified in a browser. What remains unverified is how a real screen reader announces
these on a device.

This is the only acceptance criterion not fully met, and it needs a device pass before the kit is
used by a customer-facing slice. It is not a blocker for merging the kit.

**Android predictive back and iOS swipe-back** likewise cannot be asserted in Jest. The `app.json`
flag is set and the shell intercepts neither gesture, but the behaviour is unverified on device.

## Board and closure

Not done in this pass, because closing issues and moving board items is an outward-facing action
that needs the Product Owner's word. On acceptance:

- Close #114, #115, #116, #117, #118, #119, #120, #121 and #124.
- Close #37.
- Move all nine to Done on the MVP Pilot board.
- Leave the parent feature #7 as is: its remaining Design and Backend tasks are not complete.

**Separate board drift worth raising:** design tasks #87 and #90 still show Todo although their
review artifacts exist under `docs/` and their Product Owner review reports exist under
`plans/reports/`. Outside this plan's scope, but it is the same drift this phase's closing step
exists to prevent.

## Unresolved questions

1. Do you accept the four ownership deviations as recorded, or would you rather each defect had
   been raised against its owning issue and fixed separately?
2. When should the native screen reader pass happen: before this branch merges, or as its own task
   before the first customer-facing slice uses the kit?
3. Shall I close the nine issues and update the board once you accept?
