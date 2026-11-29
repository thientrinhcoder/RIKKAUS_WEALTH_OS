# Issue #87 transparent goal projection &amp; status: Product Owner review handoff

**Status:** Review-ready
**Artifact:** [`docs/transparent-goal-projection-status-review.html`](../../docs/transparent-goal-projection-status-review.html)
**Plan:** [`plans/260920-1610-issue-87-transparent-goal-projection/plan.md`](../260920-1610-issue-87-transparent-goal-projection/plan.md)
**Verified:** 20/09/2026
**Decision:** Pending Product Owner review

## Delivered review surface

A self-contained, offline, high-fidelity clickable HTML artifact in the approved Quiet Heritage
direction, organised into the six deliverable layers required by `docs/design-guidelines.md`
section 16.2: UX structure, design system, reusable components, screens, user flows, and mock
interactions.

Screens: the goal list as entry context, the projection screen carrying the breakdown column and
the five required outputs, the assumption ledger, the adjustment screen with its before/after
comparison, a step-by-step "Cách tính" dialog, four distinct unavailable and expired screens, a
seven-panel state gallery, and the non-enumerating unavailable-record screen.

Primary path: **Danh sách → Dự phóng → Giả định → Điều chỉnh → Điều gì đã thay đổi → Cách tính →
Hoàn tác**. Every step is reachable by pointer and by keyboard, and the path back to the list is
present on every screen.

## What the design asserts

1. **A projection is never a bare number.** Every projected value is drawn as a breakdown column of
   exactly two named parts — what the already-allocated amount grows into, and what the future
   monthly contributions accumulate into — with the goal amount drawn across the column as a
   labelled threshold. The two parts always sum to the projected total printed beside them.
2. **Every assumption is disclosed with its source.** A fourteen-row ledger labels each assumption
   `Bạn nhập` (5 rows), `Hệ thống` (5 rows) or `Chưa xét` (4 rows). The `Chưa xét` class names
   inflation, tax and fees, year-to-year return variation, and cash-flow linkage as things the MVP
   does not model at all, rather than leaving the reader to assume they are handled.
3. **Every input change reports its own consequence.** Editing the goal date, the monthly
   contribution or the expected return recomputes all six outputs immediately and renders a
   before/after table that highlights only the rows that moved, names the input the user changed,
   and states the arithmetic reason. It never recommends a value, and it is reversible from a
   visible undo control.
4. **Missing data is admitted, not zeroed.** Four distinct uncomputable situations each have their
   own screen, each naming which outputs are still available and which are not, and why.
5. **An expired goal reports a lifecycle state, not a plan grade.** Once the goal date has passed
   there is no future contribution month to compare against, so the goal reports `Quá hạn` or
   `Đã đạt mục tiêu` and shows no required monthly contribution.
6. **Six states, six shapes.** Đúng kế hoạch is a filled circle, Có rủi ro a square, Chậm kế hoạch
   a rotated square, Đã đạt mục tiêu a ring, Quá hạn a triangle, Không khả dụng a horizontal bar.
   Each always carries its text label; none depends on colour.

## Projection rule under review

Remaining time counts contribution months from the month after the reference date through the goal
month inclusive, so a reference date of 20/09/2026 makes 10/2026 the first counted month. The
projected value is the future value of the allocated amount plus the future value of a level
monthly contribution, both at one twelfth of the user-entered annual return, with contributions
treated as arriving at month end. The required contribution is the level contribution that makes
the projection equal the goal amount, reducing to remaining ÷ months at a zero return, and is
rounded up to the nearest thousand đồng for display. Status compares planned to required against a
labelled system reference threshold at 100% and 80%.

## Verification evidence

- **Fixture reconciles.** The six funded goals carried over from issue #84 produce the same
  required contributions, ratios and statuses as that artifact, and their planned contributions
  still total exactly 88.000.000 ₫, the approved monthly net cash flow. The reconciliation table in
  the artifact is rendered by the same projection function that drives the prototype, so it cannot
  drift from what the reviewer sees.
- **Breakdown reconciles.** For the walkthrough goal, 1.594.581.665 ₫ plus 1.644.090.271 ₫ equals
  the 3.238.671.937 ₫ printed beside the column, and the column segments measure 49,24% and 50,76%
  of its height with the goal line at 92,63%.
- **What-changed verified.** Reducing the monthly contribution from 25.000.000 ₫ to 18.000.000 ₫
  moves the projection to 2.778.326.661 ₫ and the status from Đúng kế hoạch to Có rủi ro at a ratio
  of 84,2%; exactly the two affected rows are highlighted and undo restores all three saved values.
- **Edge states verified.** All four uncomputable and expired screens were opened and produce the
  intended copy from the frozen rule rather than from hand-authored special cases. The zero-return
  goal derives 600.000.000 ₫ as 90.000.000 ₫ plus 10.000.000 ₫ over 51 months.
- **Unsaved-changes guard verified** on both the in-screen back control and the bottom navigation;
  discarding restores the saved contribution.
- **Validation verified.** An out-of-range expected return raises the error summary, the inline
  cause, and `aria-invalid`, and blocks saving while preserving what was typed.
- **Responsive verified.** At 375px there is no horizontal page overflow and no element exceeds the
  viewport outside an intentional scroll container. The in-artifact width switches resolve to 384,
  768, 1024 and 1216px, and the shell moves from bottom navigation to a rail to a labelled sidebar,
  with the goal list at one, two and three columns and the projection splitting into two columns
  from 1024px.
- **Accessibility verified.** Zero interactive elements lack an accessible name, all seven views are
  focusable and labelled, every checkbox and radio sits inside a label with a hit area of at least
  44px, every table has a caption, no status is colour-only, and the breakdown column carries a
  generated text description of its own values.
- **Offline verified.** The document references no external script, stylesheet, font or image, and
  opens from disk with no console errors.

Source test, lint and build gates do not apply: this artifact is design evidence and touches no
application code, schema or dependency.

## Open questions for the Product Owner and siblings

1. **Contribution timing.** The design assumes contributions arrive at month end. Month-start
   contributions produce a higher projection. Owner: Backend #89.
2. **Expired lifecycle labels.** `Quá hạn` and `Đã đạt mục tiêu` are proposed by this design and are
   not yet in Feature Contract #25. They need Product Owner confirmation.
3. **Behaviour on expiry.** Whether the system should hold a goal in an expired state, auto-extend
   the goal date, or prompt the user to close it. Owner: Feature Integrator.
4. **Rounding.** The artifact rounds the required contribution up to the nearest thousand đồng.
   Production rounding policy belongs to Backend #89.
5. **Expected-return precision.** The artifact accepts one decimal place. The stored and displayed
   precision needs confirmation.
6. **Adjust semantics.** The adjustment screen currently overwrites the goal's saved values. A
   scenario mode that explores changes without overwriting is a viable alternative and needs a
   Product Owner decision.
7. **Cash-flow linkage.** Shown as a disabled control with its reason stated. It needs a Product
   Owner decision on whether it enters MVP 1C.

## Decision requested

Approve, request changes, or reject the UX/UI direction, by screen and by flow, using the controls
in section 06 of the artifact. Approval authorizes UX/UI direction only. It does not certify the
goal schema, the production projection formula, threshold values, rounding policy, timezone
handling, API behavior, security, or implementation readiness; those remain owned by Feature
Contract #25, Frontend #88 and Backend #89.

Decisions recorded in the artifact are not persisted. Copy the summary into issue #87 after the
review.
