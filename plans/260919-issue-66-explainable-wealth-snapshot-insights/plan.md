---
title: "Issue #66 explainable wealth snapshot insights design"
description: "Create a self-contained clickable HTML review artifact for Product Owner approval of explainable Wealth Snapshot insight cards, detail evidence, and no-insight states."
status: pending
priority: P1
effort: "2d"
issue: 66
branch: main
tags: [feature, design, frontend, accessibility]
blockedBy: [260914-issue-57-asset-valuation-history-design, 260914-issue-60-liability-catalog-design]
blocks: []
created: 2026-09-19
---

# Issue #66 explainable wealth snapshot insights design

## Outcome

Create `docs/explainable-wealth-snapshot-insights-review.html`: a polished,
self-contained, clickable HTML artifact for Product Owner approval of explainable
Wealth Snapshot insight cards, insight-detail evidence, source links, no-insight state,
and representative empty, loading, error, stale, resolved, and ownership-safe paths.

The artifact is design evidence only. It does not change production frontend code,
backend APIs, schemas, configuration, calculation authority, or runtime behavior.

## Evidence and Authority

- MVP scope is manual-entry wealth management for Vietnam, with VND reporting and USD
  as the only additional input currency (`RIKKAUS_WEALTH_OS_MVP_BACKBONE.md:18`,
  `RIKKAUS_WEALTH_OS_MVP_BACKBONE.md:41`).
- MVP insight output is deterministic and explainable, not AI Advisor
  (`RIKKAUS_WEALTH_OS_MVP_BACKBONE.md:56`, `RIKKAUS_WEALTH_OS_MVP_BACKBONE.md:57`).
- Initial Wealth Snapshot insight rules are exactly category concentration,
  debt-to-asset, low liquidity, upcoming debt payment or maturity, stale valuation,
  and stale USD/VND rate (`RIKKAUS_WEALTH_OS_MVP_BACKBONE.md:204`).
- Threshold wording must be system-reference language, not universal standards
  (`RIKKAUS_WEALTH_OS_MVP_BACKBONE.md:213`; `docs/design-guidelines.md:65`).
- Explainable results must expose inputs, dates, exchange rate, threshold, and
  affected records (`docs/design-guidelines.md:59`).
- The Nhận định screen groups results and each item follows observation, threshold,
  related data, suggested action, and note (`docs/design-guidelines.md:321`).
- The parent feature #18 depends on the Wealth Snapshot dashboard and API-contract
  foundation; issue #66 is the design task under that feature
  (`RIKKAUS_WEALTH_OS_MVP_DELIVERY_BACKLOG.md:192`,
  `RIKKAUS_WEALTH_OS_MVP_DELIVERY_BACKLOG.md:193`).

## Constraints and Non-Goals

- Use severity-neutral Vietnamese. The required threshold phrase is
  `ngưỡng tham chiếu của hệ thống`.
- Each insight card and detail must show the metric, rule, and source. Details must
  also show the applied threshold, source records or source metric, date/rate evidence
  when applicable, suggested action, and a non-advisory note.
- Cover exactly six insight rules: category concentration, debt-to-asset, low
  liquidity, upcoming debt payment or maturity, stale valuation, and stale USD/VND
  rate.
- Cover the no-insight state as an ordinary product state, not a celebratory outcome.
- Cover parent #18 state expectations: empty, loading, error, ownership-safe
  unavailable evidence, and source links.
- Use fictional, internally reconciled data. Do not add fake data merely to pass a
  check; every displayed aggregate, metric, insight, and source link must reconcile.
- No Phase 2 behavior, AI chat, fiduciary advice, universal financial standards,
  live market/rate integrations, backend calculations, API/schema/config changes,
  production routing, authentication, authorization, persistence, analytics, or
  telemetry.

## Deliverables

- `docs/explainable-wealth-snapshot-insights-review.html`: create during execution;
  inline CSS and JavaScript, usable directly from disk and readable without
  JavaScript.
- `plans/reports/design-260919-issue-66-po-review.md`: create during final visual
  verification with viewport, interaction, fixture, and PO-decision evidence.
- This plan directory only during planning. No production files are changed by this
  planning task.

## Phases

| Phase | Name | Status | Dependency | Outcome |
|---|---|---|---|---|
| 1 | [Freeze evidence contract and reconciled fixture](./phase-01-evidence-contract-and-fixture.md) | Pending | Issue #57/#60 artifacts and approved guidelines | Lock rule copy, fixture math, source-link model, ownership-safe states, and no-insight contract. |
| 2 | [Build clickable insight artifact](./phase-02-clickable-insight-artifact.md) | Pending | Phase 1 | Build the responsive Quiet Heritage review surface and deterministic insight flows. |
| 3 | [Complete states, accessibility, and responsive behavior](./phase-03-states-accessibility-responsive.md) | Pending | Phase 2 | Complete state gallery, keyboard/focus behavior, evidence links, and five-width layout. |
| 4 | [Visual verification and PO handoff](./phase-04-visual-verification-po-handoff.md) | Pending | Phases 1-3 | Record visual evidence and hand a decision-ready artifact to the Product Owner. |

## Exact Fixture and Reconciliation Contract

Use the repository baseline fixture unless Phase 1 records a narrowly justified
issue-specific adjustment:

| Value | Contract |
|---|---|
| Exchange rate | 1 USD = 25,100 VND, updated 12/09/2026. |
| Assets | 650,000,000 VND cash/bank; 1,200,000,000 VND term deposit; 2,150,000,000 VND listed securities; 7,500,000,000 VND real estate; 20,000 USD deposit converted to 502,000,000 VND. |
| Total assets | 12,002,000,000 VND. |
| Liabilities | 1,500,000,000 VND mortgage and 32,000,000 VND credit-card balance. |
| Total liabilities | 1,532,000,000 VND. |
| Net worth | 10,470,000,000 VND. |
| Cash flow context | 180,000,000 VND monthly income; 92,000,000 VND monthly expenses; 88,000,000 VND net cash flow. |

Required derived evidence:

- Net worth: 12,002,000,000 - 1,532,000,000 = 10,470,000,000 VND.
- Debt-to-asset ratio: 1,532,000,000 / 12,002,000,000 = 12.8%, displayed with
  rounded visual precision and source values.
- USD deposit conversion: 20,000 USD x 25,100 = 502,000,000 VND, with rate date.
- Each insight’s evidence table must repeat only reconciled values from the fixture
  or clearly named derived metrics.

## Screen and Flow Contract

1. Scope map and design-only boundary.
2. Wealth Snapshot insight strip: up to three highest-priority conditions on Tổng quan.
3. Nhận định grouped report: **Đang ổn**, **Cần chú ý**, and
   **Hành động có thể cân nhắc**.
4. Insight card component: title, neutral status, observed metric, rule label,
   source link, and `Vì sao?` or equivalent detail entry.
5. Insight detail: observation, `ngưỡng tham chiếu của hệ thống`, source data,
   suggested action, non-advisory note, source links, and affected-record path.
6. Source drill-down specimens: metric source, asset source, liability source,
   valuation source, and exchange-rate source, each with a safe return.
7. No-insight state: explains no current rule was triggered, keeps source review
   available, and avoids celebration or guarantees.
8. State gallery and ownership/evidence matrix: empty, loading, error, partial,
   stale, resolved, ownership-safe unavailable, and no-JavaScript readable states.
9. Responsive notes, accessibility annotations, reconciliation table, and PO checklist.

Primary happy path: Tổng quan insight card -> insight detail -> source metric or record ->
safe return -> Nhận định grouped report -> no-insight/resolved specimen -> PO checklist.

Recovery paths cover empty insight feed, loading skeleton, request error with preserved
dashboard values, stale valuation, stale exchange rate, missing source, ownership-safe
unavailable target, and no JavaScript fallback.

## State Matrix Ownership

| State | Artifact responsibility | Production owner after approval |
|---|---|---|
| Empty / no insights | Show explanation, source review path, and next data-entry action. | Issue #67 frontend and #68 backend. |
| Loading | Reserve stable insight-card space without animating financial values. | Issue #67 frontend. |
| Request error | State what failed, preserve visible snapshot values, provide retry and safe return. | Issue #67 frontend plus API Problem Details from #8/#68. |
| Partial evidence | Identify missing source input, affected interpretation, and completion path. | Issue #67 frontend plus #68 data contract. |
| Stale valuation/rate | Use text plus icon/shape, absolute date, affected value, and update path. | Issue #57/#58 for valuations; #12/#49/#50 for rate setting; #67 integration. |
| Resolved | Show that the simulated condition no longer triggers without implying permanence. | Issue #67 frontend and #68 backend. |
| Ownership-safe unavailable | Use `Không thể mở mục này`, no record/account enumeration, and safe return. | Identity issue #40/#41/#42 plus issue #67 UI. |

## Acceptance Criteria

- [ ] All six insight rules are visible and reviewable with severity-neutral copy.
- [ ] Every insight card shows metric, rule, and source.
- [ ] Every detail shows observation, `ngưỡng tham chiếu của hệ thống`, source data,
      suggested action, note, and source link or safe unavailable behavior.
- [ ] The no-insight state is reviewable and does not imply guaranteed financial
      health or a universal standard.
- [ ] Fixture values reconcile across snapshot KPIs, insight cards, detail evidence,
      source drill-downs, and the reconciliation table.
- [ ] Empty, loading, error, partial, stale, resolved, and ownership-safe states are
      visible with recovery paths and state ownership labels.
- [ ] Responsive layouts work at 360, 375, 768, 1024, and 1440px without horizontal
      page scrolling, clipped controls, hidden navigation, or broken evidence tables.
- [ ] Keyboard operation, visible focus, dialog/sheet focus return, reduced motion,
      readable no-JavaScript content, touch targets, Vietnamese diacritics, and
      color-plus-text state encoding are evident.
- [ ] Product Owner can approve, request changes, or reject by screen/flow.

## Public Contract Impact

None. Approval authorizes UX/UI direction only. It does not alter application routes,
component APIs, OpenAPI schemas, database models, insight-rule configuration,
threshold values, ownership/security behavior, environment variables, or runtime
calculations.

## Validation Strategy

Follow the repository design-only HTML artifact rule in `AGENTS.md`: skip
code-reviewer, tester, lint, typecheck, build, and source-code verification gates.
Open the HTML successfully and visually inspect the requested layouts, states,
interactions, design direction, and evidence reconciliation at 360, 375, 768, 1024,
and 1440px. Product Owner visual acceptance remains the completion gate.

## Risk and Rollback

- Insight language could sound like advice or severity grading. Mitigation: use
  neutral labels, the required system-reference wording, and no AI/chat/advisor framing.
- Evidence can drift across cards, details, and source tables. Mitigation: freeze the
  fixture first and put reconciliation checks in every phase.
- Source links could imply inaccessible-record enumeration. Mitigation: include a
  dedicated ownership-safe unavailable specimen with non-enumerating copy.
- Static interaction could over-imply production calculation behavior. Mitigation:
  label all simulations and avoid production-style business logic.
- Dense evidence tables can break mobile layouts. Mitigation: phone-first table/card
  reflow checks at 360 and 375 before desktop polish.

Rollback is deletion of the issue-scoped HTML artifact, this plan directory, and the
PO review report. No production rollback is required.
