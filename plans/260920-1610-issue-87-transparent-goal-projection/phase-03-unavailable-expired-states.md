# Phase 3 — Complete unavailable, expired, and recovery states

**Status:** Complete
**Depends on:** Phase 2

## Context

The issue names unavailable and expired states as a first-class deliverable, not as an afterthought
behind the happy path. This phase completes them, then completes the accessibility and responsive
behavior for the whole artifact.

## Files

- `docs/transparent-goal-projection-status-review.html`: extend.

## Requirements

1. Expired goals report a lifecycle state instead of a plan-adequacy status:
   - **Quá hạn** when the goal date has passed and the goal amount was not reached. The state
     names the shortfall, the days elapsed since the goal date, and offers moving the goal date or
     closing the goal.
   - **Đã đạt mục tiêu** when the goal date has passed and the amount was reached. The state
     confirms what was achieved and offers closing the goal or starting a new one.
   Neither state shows a required monthly contribution, because no contribution month remains.
2. Uncomputable outputs render as **Không khả dụng** with the missing input named and a path to
   supply it. No output falls back to zero, and no status label is assigned to a goal whose status
   cannot be derived. Covered cases: no remaining contribution month, missing goal date, missing
   goal amount, and a missing planned contribution.
3. A stale input state covers the net-worth-linked goal: text plus a non-circular shape, an
   absolute valuation date, the affected value named, and an update path.
4. An unavailable record uses the exact non-enumerating message **"Không thể mở mục này"** with a
   safe return to the goal list. It does not confirm whether the record exists, who owns it, or
   why access failed.
5. The remaining required states from `docs/design-guidelines.md` section 11 are present in the
   state gallery: loading skeleton with reserved space, partial data, validation error with an
   error summary and inline causes, submitting with duplicate-submission prevention, request error
   naming what was preserved, success naming what changed, unsaved changes, and a disabled control
   whose reason sits beside it.
6. Accessibility: visible focus everywhere, focus moves to the screen heading on view change,
   dialogs return focus to the invoking control, the breakdown column carries a text equivalent,
   status is text plus shape, touch areas are at least 44px with at least 8px between them, and a
   reduced-motion media query neutralises transitions.
7. Responsive: bottom navigation below 768px, a navigation rail from 768px, a labelled sidebar
   from 1024px, explanatory content bounded to a reading width, and no horizontal page scrolling
   at 360px.

## Steps

1. Add the expired and uncomputable branches to the shared projection function so the states are
   produced by the frozen rule rather than hand-authored.
2. Add the three edge-case goals to the list and confirm they do not disturb the reconciliation.
3. Build the state gallery panels and the unavailable-record screen.
4. Add the state matrix table as the handoff contract for Frontend issue #88.
5. Complete the responsive annotations and the accessibility checklist.

## Validation

Inspect at 360, 375, 768, 1024 and 1440px for horizontal overflow, clipped actions, thumb reach
and hierarchy. Tab through the whole artifact and confirm focus order matches visual order and
that each dialog returns focus. Force a greyscale view and confirm every status is still
distinguishable. Enable reduced motion and confirm no flow depends on animation. Confirm no
output anywhere renders zero in place of missing data.

## Risk and rollback

Risk: introducing the expired lifecycle labels could be read as a Feature Contract change.
Mitigation: the labels are presented as a design proposal and raised as an explicit Product Owner
decision in the open-questions list. Rollback is removing the expired branch and the three
edge-case goals.
