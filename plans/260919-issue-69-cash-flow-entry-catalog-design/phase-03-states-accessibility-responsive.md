---
phase: 3
title: "Complete states, accessibility, and responsive behavior"
status: pending
priority: P1
effort: "0.5d"
dependencies: [2]
---

# Phase 3: Complete states, accessibility, and responsive behavior

## Objective

Complete the issue-relevant state matrix and make the artifact reviewable with keyboard, larger
text, reduced motion, and the five target viewport widths.

## Tasks

1. Cover catalog loading, empty, partial, request error, and retry behavior.
2. Cover form pristine, blur validation, multi-error summary, disabled/loading submit, preserved
   request error, success, and unsaved-change behavior.
3. Cover link-picker owned, selected, clear, empty, loading, and non-enumerating unavailable
   states.
4. Cover detail complete, partial conversion/link data, safe-delete confirmation, and inaccessible
   target behavior.
5. Verify 360/375 bottom navigation, 768 rail, and 1024/1440 sidebar compositions with stable
   labels, order, content priority, and bounded forms.
6. Verify visible focus, keyboard paths, dialog Escape/close/focus return, 44px touch targets,
   16px inputs, semantic status text, live feedback, zoom, large-text reflow, and reduced motion.
7. Run the frontend-design self-review: token traceability, spacing scale, banned patterns/copy,
   interaction states, depth/radius/theme consistency, contrast, and 375px overflow.

## Verification

- No horizontal page scrolling, clipped action, hidden navigation, or obscured sticky action at
  360, 375, 768, 1024, or 1440px.
- Every applicable state identifies what happened, what data was preserved, and the recovery or
  safe-return action.
- Every interactive control is keyboard reachable and shows a visible focus indicator.
- Status never relies on color alone and motion is not required for comprehension.

## Rollback

Revert only the issue-scoped artifact changes from this phase.

