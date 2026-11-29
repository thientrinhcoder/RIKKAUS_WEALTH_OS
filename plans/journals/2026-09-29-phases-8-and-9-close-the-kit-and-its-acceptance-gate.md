---
title: Phases 8 and 9 close the kit and its acceptance gate
date: 2026-09-29
summary: "Closed the three deferred seams, built the catalog and conformance gates, and found two things the acceptance pass existed to find: a missing undo slot and an audit that could not fail"
---

# Phases 8 and 9 close the kit and its acceptance gate

## What happened

Amended the snackbar clause to match the implementation on the Product Owner's decision, then ran
phases 8 and 9 on the same worktree. The suite went from 500 to 504 tests, with typecheck, lint
and the web compile clean throughout.

Phase 8 closed the three seams that let phases 3, 5 and 7 merge independently. The create action
and filter sheet now use the shared bottom sheet, and the filter sheet's container interface gained
the accessible name the sheet needs, so the two fit without a cast that would have hidden the
mismatch.

## What the catalog found

Building real examples out of the kit exposed three defects the per-slice tests could not.

The submit guard was rebuilt on every render. A form is normally given inline callbacks, so the
guard meant to block a duplicate submission was handed out fresh each render and the second
activation met a guard that had never seen the first. The unit tests passed because they tested
the guard module directly.

The search field's magnifier rendered as a pressable with no accessible name. A screen reader
would announce an unlabelled button that does nothing.

Worse, the accessible-name audit written to catch exactly that had passed while it was on screen.
Icon fonts render their glyphs as Private Use Area characters, and the audit was counting one as a
name. Planting an unnamed button proved the audit could not fail, which is how the magnifier was
found at all. An audit that cannot fail is worse than no audit.

Expo Router also published the fixture as a screen that renders nothing, and the transparent route
group put /forms and /data at the product root, ready to collide with a real screen later. The
fixture moved out of the route tree; the catalog moved under /catalog.

## What acceptance found

The undo slot had never been built. It was decided on 2026-09-27, recorded in the plan, and
implemented nowhere. The second half of the decision was satisfied, since no overlay retained
deleted state, so a check against the discussion would have passed. Checking the code is what
caught it.

Also recorded four files modified outside their owning phase, all defect fixes found by a later
phase. Strict ownership exists so parallel slices do not collide; these ran sequentially on one
branch, so fixing each defect where it was found beat carrying a known bug to satisfy a rule whose
purpose did not apply. Worth recording rather than passing over.

## Notes

Verified every scan by planting a violation before trusting it. The no-forks scan and the
accessible-name audit both needed it, and the second one was genuinely broken.

The contract changed exactly twice across the whole plan, both traceable to an approved decision,
with no contract edit buried inside an implementation commit.

## Next steps

Phase 9 stands at 7 of 15 tasks. The rest need the Product Owner: accept the report, then close the
nine issues and update the board. One acceptance criterion is only partly met — a native screen
reader pass on iOS and Android cannot be done in Jest or in the web export, and is recorded as a
deferral rather than claimed.

> Historical work record — not durable authority. Prefer docs/specs/ADRs for current decisions.
