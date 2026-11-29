# Phase 3 — Action language, disclaimer and state coverage

Status: Complete

## Context

The Feature acceptance criteria turn on language as much as on structure: every suggestion must be
traceable and none may claim an outcome. Phase 3 makes that reviewable instead of implicit.

## Requirements

- Publish the action-language contract as a table the Product Owner can read: allowed verb frames,
  banned constructions, and a rewritten example for each banned construction.
- Banned constructions cover guaranteed outcomes, prediction of returns, named financial products
  or institutions, urgency theatre, exclamation marks, imperative commands and advisory-relationship
  wording.
- Every action in the fixture is drawn from the allowed frames, and the artifact states that
  constraint next to the table.
- Two disclaimer levels: a standing, non-dismissible report-level disclaimer and an item-level
  `Lưu ý` naming that item's own data limitation.
- Designed states: default, all-clear, empty, partial, loading skeleton, request error, resolved
  after a simulated record update, and the non-enumerating `Không thể mở mục này` target.
- A state matrix and a responsive matrix covering 360px, 768px, 1024px and 1440px.

## Files

- `docs/basic-advisor-rule-based-report-review.html`: extend.

## Steps

1. Write the allowed and banned lexicon and verify every fixture action against it.
2. Place the report-level disclaimer where it survives scrolling to any group.
3. Attach an item-level note to every finding, naming the manual-entry limitation that applies.
4. Build the state gallery and wire it to the same components the report uses.
5. Write the state matrix and the responsive matrix.

## Validation

- Grep the fixture for banned constructions and confirm no match.
- Each of the eight designed states is reachable from the prototype.
- No status anywhere is communicated by colour alone.

## Risk and rollback

Low. Content and state additions to one file.
