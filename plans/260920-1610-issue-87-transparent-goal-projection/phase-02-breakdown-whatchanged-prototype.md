# Phase 2 — Build the breakdown and what-changed prototype

**Status:** Complete
**Depends on:** Phase 1

## Context

The reviewable surface is a single self-contained HTML file organised into the six deliverable
layers required by `docs/design-guidelines.md` section 16.2. This phase builds the layers that
carry the issue's thesis: the breakdown column, the assumption ledger, the live recompute diff and
the calculation dialog.

## Files

- `docs/transparent-goal-projection-status-review.html`: create.

## Requirements

1. Reuse the approved shell already used by the sibling review artifacts: warm canvas, white data
   surfaces, deep teal primary, gold reserved for editorial rules, IBM Plex Sans for data and Noto
   Serif Display for the page title only, tabular figures on every amount.
2. Reuse the five approved destinations with **Mục tiêu** active. Do not add a destination or a
   secondary menu.
3. Build the breakdown column as the single visual device for every projection: two stacked
   segments labelled `Phần đã phân bổ` and `Phần đóng góp thêm`, the goal amount drawn across the
   column as a labelled threshold line, and a text equivalent exposed to assistive technology.
4. Build the projection screen with the five required outputs — phần trăm hoàn thành, số còn lại,
   thời gian còn lại, mức đóng góp cần thiết, trạng thái — each traceable to the breakdown.
5. Build the assumption ledger as a list of rows, each carrying its source class tag from Phase 1
   and a plain sentence explaining what the assumption does to the number.
6. Build the adjustment surface with three controls — ngày đích, đóng góp hàng tháng, lợi suất kỳ
   vọng — each recomputing all five outputs immediately.
7. Build the what-changed panel: a before/after table across the five outputs with a signed delta,
   a sentence naming which input the user changed, and an undo control restoring the saved values.
   The panel names the arithmetic consequence only and never recommends a value.
8. Build the "Cách tính" dialog showing the derivation step by step using the open goal's own
   numbers, with the inputs, the reference date, the rule applied and the affected goal named.
9. Keep the expected-return disclaimer adjacent to every surface that shows a projection.
10. Inline CSS and JavaScript only, no remote fonts, scripts, styles or images, and a `noscript`
    block confirming the prose, tables and matrices still read without JavaScript.

## Steps

1. Establish the token block, base type scale, layout primitives and component styles from the
   approved guidelines; introduce no page-specific colour values.
2. Write sections 01 and 02: issue boundary, scope in and out, reading order, the primary flow
   strip, the screen inventory, the token reference and the component inventory.
3. Build the device stage with the four width switches and the five-destination shell.
4. Build the projection screen, the breakdown column and the five outputs.
5. Build the assumption ledger and the adjustment controls with live recompute.
6. Build the what-changed panel and the undo path.
7. Build the "Cách tính" dialog with focus return to the invoking control.
8. Write section 04 explaining the frozen method and the reconciliation table.

## Validation

Open the file from disk with no network available. Walk the primary path by pointer and by
keyboard: goal list, projection, assumption ledger, change the contribution, read the diff, open
"Cách tính", undo. Confirm the breakdown column segments sum to the projected total shown beside
it for every goal, and that the reconciliation table matches the Phase 1 figures.

## Risk and rollback

Risk: the adjustment controls could drift from the frozen rule and produce numbers the prose
contradicts. Mitigation: one shared projection function computes every surface, including the
reconciliation table and the state gallery. Rollback is deleting the artifact file.
