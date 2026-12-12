---
title: "Issue #87 transparent goal projection design artifact"
date: 2026-09-20
summary: "Built the PO-review HTML for goal projection breakdown, assumption disclosure, what-changed feedback and expired/unavailable states."
---

# Issue #87 transparent goal projection design artifact

## What happened

Delivered the Design deliverable for issue #87 under Feature #25: a self-contained clickable HTML
review artifact at `docs/transparent-goal-projection-status-review.html`, with a plan directory at
`plans/260920-1610-issue-87-transparent-goal-projection/` and a handoff report at
`plans/reports/design-260920-issue-87-po-review.md`.

The scoping problem worth recording: issue #84 had already delivered goal templates, the generic
goal form, the goal list and the three plan-adequacy statuses. Issue #87 names four things the
Feature actually wants — projection breakdown, assumption disclosure, what-changed feedback, and
unavailable/expired states — so the artifact deliberately treats the list and form as entry context
only and spends its whole surface on those four.

## Decision

The design thesis is the **breakdown column**: a projected value is never shown as a bare number,
only as two stacked named parts (allocated amount grown, contributions accumulated) against the
goal amount drawn as a threshold line. Every other surface reads off that one device.

Three sub-decisions:

- The assumption ledger carries a third source class, `Chưa xét`, naming inflation, tax/fees,
  return variation and cash-flow linkage as explicitly not modelled. Without it a disclosure panel
  implies the system models more than it does.
- Expired goals report a lifecycle state (`Quá hạn` / `Đã đạt mục tiêu`) instead of a plan-adequacy
  status, because with no future contribution month there is nothing to compare against. These two
  labels are not in Feature Contract #25, so they were raised as an explicit PO question rather
  than designed in silently.
- One shared `project()` function drives the prototype, the state gallery and the reconciliation
  table, so the prose cannot drift from what a reviewer sees when clicking.

## Evidence

Fixture reconciles with issue #84: the six funded goals produce identical required contributions
and statuses and still total 88.000.000 ₫ monthly net cash flow. Three edge-case goals plus one
partial-data goal carry no forward contribution, so they do not disturb that total. Breakdown
verified: 1.594.581.665 + 1.644.090.271 = 3.238.671.937 ₫.

Two real defects were found and fixed during browser verification at 375px: the projected amount
wrapped mid-number because the global `overflow-wrap:anywhere` applied to it, and the breakdown
column stretched to the legend's height because `.break-wrap` used `align-items:stretch`.

Audit came back clean: zero unnamed interactive elements, zero remote dependencies, all seven
views focusable and labelled, all tables captioned, no colour-only status, no horizontal overflow
at 375px.

## Next steps

Product Owner review is the completion gate. Seven open questions are annotated in section 06 and
addressed to their owners: contribution timing and rounding to Backend #89, expired lifecycle
labels and adjust-overwrite semantics to the PO, expiry behaviour to the Feature Integrator.

> Historical work record — not durable authority. Prefer docs/specs/ADRs for current decisions.
