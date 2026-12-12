---
title: Plan issue 37 design system component kit
date: 2026-09-27
summary: "Nine-phase TDD plan for #37 and sub-issues #114-#120, gated by the #121 design contract audit."
---

# Plan issue 37 design system component kit

## What happened

Planned issue #37, the MVP 0 integration gate that turns the design contract approved in #36 into
production React Native Paper code. #37 has seven sub-issues, #114 through #120, and they are the
only decomposed item on the 121-item project board.

Scouting established the starting point rather than assuming it. `apps/mobile/src/ui/theme.ts` is
a bare `MD3LightTheme` spread, `src/ui/responsive.ts` knows one 768px breakpoint and two padding
values, `src/components/ui/` is an empty directory, and no navigation shell exists. Test
infrastructure was already usable for a test-first plan: jest-expo, `@testing-library/react-native`
and a `renderWithProviders` helper wired to Paper, SafeArea and React Query.

Three problems surfaced while planning that would otherwise have been discovered mid-PR.

- The Buttons family required by design-guidelines section 16.2 is claimed by none of #114–#119.
- `apps/mobile/app.json` and `src/ui/responsive.ts` are each claimed by two sub-issues.
- On-track, at-risk and behind status indicators sit in the shared inventory while being goal
  domain vocabulary owned by MVP 1C.

The existing `responsive.test.ts` also asserts that 1024px yields 24pt padding, which contradicts
section 5.3's 32pt desktop rule. That assertion is wrong and the plan corrects it rather than
preserving it.

## Decision

The audit in #121 became a blocking Phase 1 rather than an assumption. #37's own coordination
rules require contract gaps to be resolved in the Design audit before any new production variant
is added, and #121 is scoped explicitly as work preceding #114–#120. Skipping it would have moved
design decisions into implementation PRs.

File ownership is disjoint by directory so Phases 4 through 7 can run in parallel on separate PRs.
Two overlaps were arbitrated in the plan and recorded as authority: `app.json` and `responsive.ts`
both go to Phase 2, because the breakpoint table and padding scale are section 5.3 foundation
tokens, and because Phase 2 lands first.

Three integration seams were left deliberately open so Phases 3, 5 and 7 stay independently
mergeable: Phase 3 ships an inline create sheet, Phase 5 takes its filter-sheet container as a
prop, and Phase 6's snackbar provider needs one coordinated line in a Phase 2 file. Phase 8 closes
all three, and that is stated as scope rather than left as cleanup.

The composability claim is made falsifiable. Phase 8 carries a `no-forks` spec that fails if any
catalog example defines its own styled component, input, pressable or dialog, and a
`no-domain-logic` spec that fails if anything under `src/components/` imports from `src/features/`.

## Evidence

Verification commands were executed against the real workspace before being written into the plan.
`apps/mobile` has no root package.json above it, so the `--prefix` form is required;
`npm --prefix apps/mobile test -- __tests__/responsive.test.ts` ran green as the focused-test form.

`ak plan validate` passes. All nine phase links resolve, no phase file is orphaned, and the phase
efforts sum to the 88h recorded in the plan frontmatter. The plan store registers 9 phases and 175
tracked checkbox items.

Board hygiene finding, out of scope but worth raising: #87 and #90 still show Todo while their
review artifacts exist in `docs/` and their PO review reports exist in `plans/reports/`.

## Decisions taken later the same session

The Product Owner answered all three open questions before the session ended, and the plan was
updated to match rather than left carrying them as blockers.

- **Button family ships as early as possible.** Ownership moved from Phase 4 to Phase 2, which is
  the earliest phase that can produce a component. The family lands at
  `apps/mobile/src/components/action/action-button.tsx`, so Phase 3's **Thêm** action and Phase 7's
  destructive dialog both consume it immediately instead of forking a temporary button. Phase 2
  grew 6h to 9h, Phase 4 shrank 16h to 13h, and the 88h total is unchanged. This extends #114 past
  its issue body, so Phase 1 now updates the issue on GitHub and Phase 9 verifies it happened.
- **Status indicators ship generic.** Phase 6 delivers one indicator with five tones and a
  caller-supplied label. MVP 1C passes goal vocabulary in; a spec fails if `Đúng tiến độ`,
  `Có rủi ro` or `Chậm tiến độ` appear under `src/components/feedback/`.
- **Undo is optional.** Phase 7 exposes an `onUndo` callback and stores nothing, with a spec
  asserting no overlay retains deleted state or snapshots a record.

Phase 9 gained a reconciliation table that checks each decision against shipped code rather than
against the discussion that produced it.

## Process change

The user asked that every `AskUserQuestion` carry a real, detailed example, in Vietnamese for
user-facing content. The Button question was the trigger: "Plan assumes Phase 4 (#116)" gave no way
to see what changed downstream. Encoded in `~/.claude/rules/user-question-style.md` globally and in
this repository's `AGENTS.md` under "Decisions and questions".

## Next steps

Nothing blocks Phase 1. It runs as the contract audit, recording the three decisions against their
contract sections and working the rest of the gap matrix. Phase 4 is no longer gated.

> Historical work record — not durable authority. Prefer docs/specs/ADRs for current decisions.
