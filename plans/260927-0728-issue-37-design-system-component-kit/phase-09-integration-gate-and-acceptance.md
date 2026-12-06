---
phase: 9
title: "Integration gate and acceptance"
status: in-progress
priority: P1
effort: "4h"
issue: 37
dependencies: [8]
---

# Phase 9: Integration gate and acceptance

## Overview

Close #37 as the integration gate it was written to be: verify each of its seven acceptance
criteria against recorded evidence rather than against the assumption that the sub-issues covered
them, then close the sub-issues and update the project board.

#120 proves the components conform. This phase proves the *coordination* held: disjoint ownership,
no duplicated primitives, no contract gap silently resolved inside a PR, and a component kit a
feature team can actually adopt.

This phase writes no production code.

## Context links

- Issue: [#37](https://github.com/thientrinhcoder/RIKKAUS_WEALTH_OS/issues/37)
- Feature parent: [#7](https://github.com/thientrinhcoder/RIKKAUS_WEALTH_OS/issues/7)
- Project board: [Rikkaus Wealth OS — MVP Pilot](https://github.com/users/thientrinhcoder/projects/6)
- Precedent for the report format: `plans/reports/pm-260915-1724-issue-54-review-ready.md`

## Requirements

- [ ] Each of #37's seven acceptance criteria is verified against a named artifact, not asserted.
- [ ] Every sub-issue #114–#120 has its own PR, focused tests and acceptance evidence.
- [ ] No two slices own the same file.
- [ ] Each of the three Product Owner decisions of 2026-09-27 is reflected in the shipped code.
- [ ] The full gate passes on the integration branch, not only on individual slice branches.
- [ ] The board reflects reality when the phase closes.

## Verification matrix

Build this table with one row per #37 acceptance criterion, each citing the artifact that proves
it. A row without an artifact is not done.

| #37 criterion | Evidence source |
|---|---|
| Slices have sub-issues, file ownership, focused tests and evidence | Seven merged PRs; the file ownership map in `plan.md` |
| Theme and shell conform to sections 5–6 | Phase 2 and Phase 3 spec suites; the contrast and font evidence in their PRs |
| Primitives conform to sections 8, 11, 12, 16.2 | Phase 4–7 spec suites; `docs/component-usage.md` contract map |
| Phone, tablet and desktop navigation per approved breakpoints | `__tests__/shell/app-shell.test.tsx`; the Phase 8 responsive sweep at five widths |
| Keyboard, screen reader, focus return, text scaling, reduced motion | Phase 8 Tests After sweeps; recorded native screen reader evidence from Phases 3, 7 and 8 |
| Integration examples compose without new components | `__tests__/conformance/no-forks.test.ts`; the five catalog screens |
| Tests, typecheck, lint and web compile pass | The full gate run on the integration branch |

## Implementation steps

1. Create or update the integration branch and confirm all seven slice PRs are merged.
2. Run the full gate on the integration branch:

   ```bash
   npm --prefix apps/mobile test
   npm --prefix apps/mobile run typecheck
   npm --prefix apps/mobile run lint
   npm --prefix apps/mobile run build:web
   ```

3. Run the ownership check: confirm no file outside the Phase 8 seam list was modified by more
   than one slice PR. `git log --name-only` over the seven merges answers this mechanically.
4. Complete the verification matrix, citing a specific artifact per row.
5. Reconcile the three Product Owner decisions of 2026-09-27 against the shipped code, not
   against the discussion that produced them.

   | Decision | What must be true in the code |
   |---|---|
   | Button family ships as early as possible | The family lives in `src/components/action/` and was delivered by Phase 2. No slice defines its own button. |
   | Generic status indicator, domain supplies the label | `status-indicator` takes its label from props and contains no goal vocabulary. |
   | Undo hook is optional | Phase 7 exposes `onUndo` and no overlay retains deleted state or snapshots a record. |

   Also confirm #114's issue body was updated during Phase 1 to include the Button family, so the
   issue, the board and the plan agree.
6. Confirm the contract has not drifted: every change made to `docs/design-guidelines.md` during
   the plan traces to a Phase 1 matrix row approved by the Product Owner.
7. Write `plans/reports/pm-260927-issue-37-acceptance.md` with the matrix, the decisions, the
   evidence links and any deferrals.
8. Request Product Owner acceptance.
9. On acceptance, close #114–#120 and #121, close #37, and move all nine items to Done on the
   project board. Note that #37's parent feature #7 also still shows Todo; update it only if its
   remaining Design and Backend tasks are genuinely complete, otherwise leave it and say why.

## Todo

- [x] Confirm all seven slice PRs are merged.
- [x] Run the full gate on the integration branch.
- [x] Run the file ownership check across the seven merges.
- [x] Complete the verification matrix with named artifacts.
- [x] Reconcile the three Product Owner decisions against the shipped code.
- [x] Confirm every design-guidelines change traces to an approved audit row.
- [x] Write the acceptance report.
- [ ] Obtain Product Owner acceptance.
- [ ] Close the sub-issues, close #37, and update the project board.

## Success criteria

- All seven #37 acceptance criteria are verified with named evidence.
- The full gate passes on the integration branch.
- No file ownership violation occurred outside the two documented Phase 8 seams.
- The board state matches the repository state.

## Risk assessment

| Risk | Mitigation |
|---|---|
| Slices pass individually but the integration branch fails. | The gate is run on the integration branch specifically, and every phase already included the web compile rather than deferring it here. |
| Acceptance becomes a formality that ticks boxes without evidence. | Every matrix row requires a named artifact; a row without one blocks closure. |
| A decision was recorded in the plan but never reflected in code. | Step 5 reconciles each of the three decisions against the shipped code with a named check, not against the discussion. |
| The board drifts again. | Board updates are a closing step of this phase, and the parent feature #7 is handled explicitly rather than assumed. |

## Notes on current board hygiene

Worth surfacing during this phase: the board already shows design tasks #87 and #90 as Todo even
though their review artifacts exist in `docs/` and their PO review reports exist in
`plans/reports/`. That is out of this plan's scope, but it is the same drift this phase's closing
step is meant to prevent, and it is worth raising with the Product Owner.

## Next steps

With MVP 0's design system complete, the remaining MVP 0 Todo work is #38/#39 API contract and
typed client, #40–#42 identity and session, #44/#45 money primitives, and #46/#47 CI/CD. The
Epic 1A frontend tasks then compose this kit.
