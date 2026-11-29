---
phase: 1
title: "Shared interaction contract gap audit"
status: completed
priority: P1
effort: "4h"
issue: 121
dependencies: []
---

# Phase 1: Shared interaction contract gap audit

## Overview

Audit the contract approved in #36 against the seven delivery slices of #37, so that every shared
flow, state, action and responsive pattern has a specification precise enough to implement without
inventing design during a Frontend PR.

This phase blocks Phases 2–9. #37's coordination rules state that contract gaps must be handled in
the MVP 0 Design audit before any new production variant is added, and #121 is scoped explicitly
as work that precedes #114–#120.

This is a design-only phase. Per `AGENTS.md`, when a design task changes only documentation and no
production code, the code-reviewer, tester, lint, typecheck and build gates are skipped, and
Product Owner acceptance is the completion gate.

## Context links

- Issue: [#121](https://github.com/thientrinhcoder/RIKKAUS_WEALTH_OS/issues/121)
- Parent: [#37](https://github.com/thientrinhcoder/RIKKAUS_WEALTH_OS/issues/37)
- Approved contract: `docs/design-guidelines.md`
- Prior approval record: `plans/reports/design-260913-issue-36-po-review.md`
- Approved artifact: `docs/design-system-responsive-shell-review.html`

## Gaps already found and already decided

Three gaps were found while writing this plan and were answered by the Product Owner on
2026-09-27. They are inputs to this audit, not questions for it. Record each against its contract
section; do not reopen them.

1. **Buttons had no owning slice.** Section 16.2 requires primary, secondary, tonal, text/icon and
   destructive buttons across default, pressed, focused, disabled and loading, and none of
   #114–#119 claimed the family. **Decision: ship it as early as possible, so Phase 2 (#114) owns
   it** under `src/components/action/`. This extends #114 past the theme adapter its issue body
   describes, so update the issue body during this phase.
2. **Status indicator semantics straddled a boundary.** Section 16.2 lists on-track, at-risk and
   behind alongside success, warning, error, info and stale. **Decision: the shared kit ships one
   generic indicator and the domain supplies the label.** MVP 1C passes goal vocabulary in; the kit
   never hard-codes it.
3. **The undo hook's status was unclear.** #119 calls it optional while section 11.1 says undo is
   used "when feasible". **Decision: optional.** Phase 7 exposes a callback and stores nothing.

A fourth finding needs confirmation rather than a decision: **`app.json` and `responsive.ts` are
each claimed by two sub-issues.** #114 and #115 both cite them. The plan arbitrates both to #114,
on the grounds that the breakpoint table and padding scale are section 5.3 foundation tokens.
Confirm this reading is consistent with the contract's ownership language.

## Requirements

- [x] Reconcile `docs/design-guidelines.md` against all seven slices of #37.
- [x] Produce a gap matrix mapping every slice requirement to an existing section or a named gap.
- [x] Add only the minimum specification needed to make each slice implementation-ready.
- [x] Keep the shared MVP 0 interaction contract distinct from domain-owned validation,
      consequence and undo policy.
- [x] Raise redesign requests as Product Owner questions instead of resolving them silently.

## Related code files

- Modify: `docs/design-guidelines.md` — minimum additions for approved gaps only.
- Create: `plans/reports/design-260927-issue-121-gap-matrix.md` — the gap matrix and PO questions.

No files under `apps/` are touched in this phase.

## Implementation steps

1. Build the gap matrix with one row per slice requirement across all seven slices. Columns:
   slice, requirement, contract section that specifies it, verdict (specified, partial, gap,
   redesign request), and owning phase.
2. Walk each slice against its cited sections. #114 against 5.1–5.3, #115 against 6.1–6.3, #116
   against 8, 9 and the 16.2 input inventory, #117 against the 16.2 card, list, tab and bottom-nav
   rows plus section 12, #118 against 5.5, 11 and 11.1, #119 against the 16.2 dialog and
   bottom-sheet rows plus section 12's modal rules, #120 against sections 12, 14 and 16.2 overall.
3. Classify each finding. A **gap** is a shared pattern the contract implies but does not
   specify — fill it. A **redesign request** changes an approved decision — do not fill it; write
   it as a PO question.
4. Record the three decided gaps above against their contract sections, and confirm the
   `app.json` / `responsive.ts` ownership arbitration.
5. Write the approved gap fills into `docs/design-guidelines.md`. Keep each addition minimal and
   placed in the section that already owns the topic; do not create a parallel specification.
6. Record every PO question in the matrix with its owner and the phase it blocks.
7. Request Product Owner review and record the decision, date and approver in the matrix, matching
   the format of `plans/reports/design-260913-issue-36-po-review.md`.

## Verification

Design-only, so the code gates do not apply. Verify instead that:

- Every one of the seven slices has at least one matrix row per acceptance criterion in its issue.
- No matrix row is left with an unresolved verdict when the phase closes, except PO questions that
  are explicitly recorded as blocking a named later phase.
- Every edit to `docs/design-guidelines.md` is traceable to a matrix row marked as an approved gap.
- The document still renders correctly and its internal section numbering is unbroken.

## Todo

- [x] Draft the gap matrix covering all seven slices.
- [x] Classify every row as specified, partial, gap or redesign request.
- [x] Record the three PO decisions of 2026-09-27 against their contract sections.
- [x] Update #114's issue body to include the shared Button family.
- [x] Confirm the `app.json` and `responsive.ts` ownership arbitration.
- [x] Apply approved gap fills to `docs/design-guidelines.md`.
- [x] Record PO questions with owner and blocked phase.
- [x] Obtain and record Product Owner acceptance.

## Success criteria

- Every slice #114–#120 has an identified design contract source.
- No shared flow, state, action or responsive requirement is deferred to MVP 1D for definition.
- Gaps are Product Owner reviewed before any new production variant is added in Phase 2 onward.
- Domain ownership and shared-system ownership do not overlap in the resulting document.

## Risk assessment

The main risk is scope creep into redesign. The audit's authority is to fill gaps, not to revisit
approved decisions, and #36 recorded zero unresolved design decisions. Any finding that would
change an approved decision is a PO question and defers only its own slice, never the whole plan.

A secondary risk is an over-large audit that delays all implementation. Mitigate by time-boxing to
the seven slices' explicit acceptance criteria; anything outside them belongs to a later MVP 1D
polish task.

## Next steps

Unblocks Phase 2, which now carries the shared Button family. Phase 4 no longer waits on a Button
ownership decision; it imports the primitive from Phase 2.
