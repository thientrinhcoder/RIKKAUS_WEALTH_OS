# Phase 1 — Freeze the goal model, templates, projection rule and fixture

Status: Complete

## Context

Feature #24 requires seven templates and one generic model. Before any screen is drawn, the
template inventory, the generic field set, the projection rule and the fixture must be fixed so
every number in the artifact reconciles and no template can quietly grow its own fields.

## Requirements

- Seven templates: Quỹ dự phòng, Mua nhà, Giáo dục, Hưu trí, Tăng trưởng tài sản ròng, Giảm nợ,
  Mục tiêu khác.
- One generic model with exactly the backbone fields: name, type, goal amount, allocated amount,
  goal date, planned monthly contribution, user-entered expected annual return.
- Five outputs: completion percentage, remaining amount, remaining time, required monthly
  contribution, status.
- A template may prefill values and supply helper copy only. It may not add, remove or rename a
  field.
- Every fixture figure reconciles with the approved baseline in `docs/design-guidelines.md`
  section 16.3 and with the issue #72 recurring fixture.

## Files

- `plans/260920-1440-issue-84-generic-financial-goals/plan.md`: fixture and rule tables.

## Steps

1. Write the template table: template, prefilled goal amount basis, prefilled expected return,
   prefilled horizon, and what the user still decides.
2. Write the generic field table with type, required or optional, unit, and validation boundary.
3. Freeze the projection rule, including the zero-expected-return reduction and the rounding rule
   used for display.
4. Freeze the status threshold as a named system reference threshold with its three bands.
5. Compute the six fixture goals and confirm the reconciliation anchors: 552,000,000 equals six
   months of 92,000,000; 1,500,000,000 equals the mortgage balance; 10,470,000,000 equals net
   worth; planned contributions sum to 88,000,000.

## Validation

- Recompute each goal's required monthly contribution and confirm the resulting status band.
- Confirm no template introduces a field outside the generic model.
- Confirm the reference date 20/09/2026 produces the stated remaining-month counts.

## Risk and rollback

Risk: a prefilled value reads as a system recommendation. Mitigation: every prefill states its
basis and remains editable. Rollback is editing the plan tables; nothing is built yet.
