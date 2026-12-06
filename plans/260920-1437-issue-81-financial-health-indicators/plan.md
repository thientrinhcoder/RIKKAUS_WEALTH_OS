---
title: "Issue #81 financial-health indicators and insights design"
description: "Create a polished, self-contained clickable HTML artifact for Product Owner approval of five health KPI cards, unavailable/partial states, reference thresholds, explanation and recommended-action content."
status: complete
priority: P1
effort: "2d"
issue: 81
branch: main
tags: [design, financial-health, insights, thresholds, accessibility]
blockedBy: [17, 18, 21, 22]
blocks: []
created: 2026-09-20
---

# Issue #81 financial-health indicators and insights design

## Outcome

Create `docs/financial-health-indicators-insights-review.html`: a high-fidelity, offline,
clickable HTML artifact that lets the Product Owner review the five financial-health indicators,
their reference-threshold bands, their unavailable and partial states, the six rule-based insights
with the approved Nhận định anatomy, and the recommended-action content. This is design evidence
only, not the production dashboard owned by Frontend issue #82 and not the indicator or rule
service owned by Backend issue #83.

## Constraints

- Follow `docs/design-guidelines.md`, especially Quiet Heritage, section 5 tokens, section 7.5
  Nhận định anatomy, section 9 money rules, section 11 state anatomy, section 12 accessibility,
  and the section 16 Product Owner clickable-mockup contract.
- Stay inside Feature #23: five indicators and six insight rules only, from canonical inputs.
- Reuse the approved section 16.3 baseline fixture and the issue #69 sixteen-record cash-flow
  catalog so every displayed aggregate reconciles: monthly income 180,000,000 VND, monthly
  expenses 92,000,000 VND, net 88,000,000 VND, total assets 12,002,000,000 VND, total liabilities
  1,532,000,000 VND, net worth 10,470,000,000 VND.
- A missing denominator renders "Không khả dụng" with a completion path. Never render 0, 0%, or a
  dash that reads as a real value. An indicator in a partial state does not trigger an insight.
- Every threshold is described as "ngưỡng tham chiếu của hệ thống", never a universal standard.
- Vietnamese product copy, realistic fictional data, inline CSS and JavaScript, no remote
  dependencies, no server requirement, readable with JavaScript disabled.
- Preserve the approved five-destination shell and the visual language of the sibling review
  artifacts in `docs/`.

## Non-goals

- No real API, authentication, persistence, analytics, or production state management.
- No monthly report, composition chart, or three-month forecast screen; the forecast appears only
  as the input to the minimum-cash-balance indicator and is labeled as such.
- No goal projection, no Phase 2 behavior, no advisor or chat styling.
- No new required fields and no behavior beyond Feature #23. A scope choice the Feature Contract
  does not yet own is surfaced as an explicit Product Owner decision rather than designed in.
- No production application, schema, dependency, or evergreen guideline changes.

## Design Direction

Continue the Quiet Ledger foundation with a restrained Modern Heritage brand layer. The thesis for
this issue is the **band rail**: every indicator card carries one horizontal rail showing the
system reference bands and one marker for the observed value, so the Product Owner reads the
number, the band it falls in, and the distance to the next band in a single glance. The same rail
renders as an explicit "Không khả dụng" track when the denominator is missing, which makes the
false-precision guardrail visible rather than implied.

Design dials: variance 3, motion 2, density 6. Motion stays at 150-250ms with a reduced-motion
alternative, and no financial value is animated.

## Deliverables

- `docs/financial-health-indicators-insights-review.html`: create.
- `plans/reports/design-260920-issue-81-po-review.md`: create during final verification.
- This plan directory and its phase files.

## Phases

| Phase | Name | Status | Dependency | Outcome |
|---|---|---|---|---|
| 1 | [Freeze indicator definitions, thresholds, and scenarios](./phase-01-indicator-contract-fixtures.md) | Complete | Feature #23, issues #66 and #69 fixtures | Lock the five formulas, the essential-expense mapping, the six rule thresholds, the anti-double-count rule, and four reconciling review scenarios. |
| 2 | [Build the clickable HTML artifact](./phase-02-clickable-html-artifact.md) | Complete | Phase 1 | Build the review surface, KPI band rail, indicator explanation, rule report, and insight detail with linked-record trace. |
| 3 | [Complete states, accessibility, and responsive behavior](./phase-03-states-accessibility-responsive.md) | Complete | Phase 2 | Complete unavailable, partial, loading, error and success states, keyboard and focus handling, and four-width compositions. |
| 4 | [Verify and hand off to the Product Owner](./phase-04-verification-po-handoff.md) | Complete | Phases 1-3 | Record verification evidence and expose the PO decision surface with the open contract questions. |

## Screen and Flow Contract

1. Issue boundary, UX map, token reference, and review instructions.
2. **Sức khỏe tài chính**: five KPI cards on the band rail, with the reporting period, the source
   freshness line, and the scenario switcher.
3. **Cách tính chỉ số**: one indicator with its formula, canonical inputs, the exact numbers used,
   the reference bands, and the trace back to the source records.
4. **Nhận định**: the six rules grouped into Đang ổn, Cần chú ý, and Hành động có thể cân nhắc.
5. **Chi tiết nhận định**: Quan sát, Ngưỡng tham chiếu, Dữ liệu liên quan, Hành động đề xuất,
   Lưu ý, with a link to the affected record and a safe return.
6. State gallery, definition and reconciliation tables, responsive annotations, accessibility
   checklist, and the Product Owner decision form.

## Acceptance Criteria

- Every indicator value on screen recomputes in the artifact from the visible canonical inputs;
  no number is hard-coded independently of its inputs.
- The four scenarios each reconcile internally and are labeled as controlled variants of the
  baseline fixture.
- A missing denominator renders "Không khả dụng" with a reason and a completion path in every
  scenario, and never renders 0 or 0%.
- An indicator in the partial state does not trigger its dependent insight, and the report says so.
- Each of the six rules shows all five anatomy parts and its reference threshold.
- The 360px layout has no horizontal overflow; tablet and desktop widths are demonstrated.
- The artifact opens offline with no console error and stays readable with JavaScript disabled.
- The Product Owner can record approval, requested changes, or rejection per screen.
