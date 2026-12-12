---
title: "Issue #121 shared interaction contract gap audit"
date: 2026-09-27
summary: "Audited the approved design contract against the seven MVP 0 slices, found thirteen specification gaps including a structural one affecting six slices, and filled all of them"
---

# Issue #121 shared interaction contract gap audit

## What happened

Ran phase 1 of `plans/260927-0728-issue-37-design-system-component-kit` on an isolated worktree at
`.claude/worktrees/thientrinhcoder+feat+issue-121-design-contract-gap-audit`, branch
`thientrinhcoder/feat/issue-121-design-contract-gap-audit`, so other agents could keep working on
`main` and on the issue-39 worktree.

The audit compared `docs/design-guidelines.md` against the acceptance criteria of #114 through #120
and found thirteen findings, all specification gaps rather than redesign requests.

The one that mattered most was structural. Six of the seven slices cite section 16.2 as the
inventory their production components must cover, but 16.2 is a subsection of "16. Product Owner
clickable mockup contract" and its closing paragraph disclaimed production-grade APIs. Read
literally, six issues cited a clause that disclaimed the thing they were being asked to build, and
the contract had no production component inventory anywhere else. Filling it required only a
statement of dual applicability plus a family-to-sub-issue ownership table, which also closed the
unowned-Buttons and goal-vocabulary findings against a named owner.

The second most useful finding was that #114's acceptance criterion "required contrast pairs are
verified" was not checkable, because no section enumerated the pairs. Computed all fifteen pair
groups from the approved hex values rather than asserting them. Every pair passes. Three results
needed a note so they would not read as defects and invite a token change that breaks the approved
visual direction: heritage gold passes 3:1 but not 4.5:1 and is large-text-only; the decorative
border token sits at 1.38:1 and is exempt because it is not a meaningful UI graphic; and
`controlBorder` on `surfaceSubtle` passes at 3.01:1, so both tokens are now documented as frozen.

## Decision

Filled all thirteen gaps rather than deferring any, since the phase's authority is to fill gaps and
nothing found reversed a #36 decision. Six fills introduce a number or constraint that existed
nowhere in the approved material — the 1120px shell content width, a web skip link, blur-only
validation for partially typed amounts, a 250–300ms search debounce, a 5-second snackbar minimum
with no toast-only failures, and a backdrop tap that cannot dismiss a destructive overlay. Listed
those six separately for explicit Product Owner ratification instead of burying them in a 176-line
diff, each with what happens if rejected.

Did not edit #114's issue body. It is an outbound GitHub write and a repository bookkeeping choice,
so it is recorded as the single open Product Owner question and blocks nothing.

Confirmed the plan's arbitration of `app.json` and `responsive.ts` to #114 against the contract's
own ownership language. It holds, with one nuance worth keeping: predictive back is genuinely a
section 6.3 requirement owned by #115, and only its configuration expression shares #114's file.

## Notes

`ak plan phase update --status` correctly refuses to set phase status, because status is
file-owned and rebuilt on reindex. Editing the phase file and running `ak plan reindex` is the
route. Worth remembering rather than re-discovering.

`plans/**/*` is gitignored except a few allowlisted directories, so the gap matrix report is not a
branch artifact. It went to the configured reports path in the main checkout, where every other
report lives, so it survives removal of this worktree.

## Next steps

Phase 1 stands at 11 of 13 tasks. The two remaining both need the Product Owner: accept the report
and answer R1 through R6, and decide Q1 on #114's issue body. Phase 2 is unblocked once the report
is accepted. Nothing is pushed and no issue was touched.

> Historical work record — not durable authority. Prefer docs/specs/ADRs for current decisions.

## Closed out, same day

The Product Owner ratified R1 through R6 as proposed, so no contract value changed and the edits
already committed stand as written. Q1 was answered "rewrite the issue so it matches", so #114 was
edited: title aligned with the phase, Buttons family and the responsive token file added to scope, a
new acceptance criterion requiring the family to be usable by #115–#119 on merge, the contrast
criterion repointed at the enumerated pairs table, #121 named as a blocker, and a scope-extension
section recording the Button ownership and the file arbitration.

Phase 1 is complete at 13 of 13 tasks. Phase 2 is unblocked.
