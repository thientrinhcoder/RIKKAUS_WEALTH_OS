---
phase: 1
title: "Freeze evidence contract and reconciled fixture"
status: pending
priority: P1
effort: "0.5d"
dependencies: []
---

# Phase 1: Freeze evidence contract and reconciled fixture

## Goal

Translate issue #66, parent feature #18, the MVP Backbone, the approved design
guideline, and prior issue #57/#60 artifacts into a bounded design contract before
building the clickable interface.

## Context Links

- `docs/design-guidelines.md`
- `RIKKAUS_WEALTH_OS_MVP_BACKBONE.md`
- `RIKKAUS_WEALTH_OS_MVP_DELIVERY_BACKLOG.md`
- `docs/design-system-responsive-shell-review.html`
- `docs/asset-valuation-history-review.html`
- `docs/liability-catalog-schedules-collateral-review.html`

## Requirements

- Freeze the screen map, happy path, source-link paths, back paths, and safe-return
  behavior from `plan.md`.
- Freeze copy rules: no AI Advisor, no chat styling, no fiduciary tone, no universal
  standards, and use `ngưỡng tham chiếu của hệ thống` for thresholds.
- Freeze six insight contracts: category concentration, debt-to-asset, low liquidity,
  upcoming debt payment or maturity, stale valuation, and stale USD/VND rate.
- Define a per-insight evidence packet: rule id/name, observed metric, applied
  reference threshold, source records or metric, source date/rate where relevant,
  suggested action, note, and source link behavior.
- Reuse the baseline fixture from design guideline section 16.3 and prior review
  artifacts unless a local adjustment is recorded and reconciled.
- Define no-insight, empty, loading, request-error, partial, stale, resolved, and
  ownership-safe unavailable state ownership.

## Fixture Contract

| Item | Value |
|---|---:|
| Cash/bank | 650,000,000 VND |
| Term deposit | 1,200,000,000 VND |
| Listed securities | 2,150,000,000 VND |
| Real estate | 7,500,000,000 VND |
| USD deposit | 20,000 USD x 25,100 = 502,000,000 VND |
| Total assets | 12,002,000,000 VND |
| Mortgage | 1,500,000,000 VND |
| Credit-card balance | 32,000,000 VND |
| Total liabilities | 1,532,000,000 VND |
| Net worth | 10,470,000,000 VND |
| Monthly income / expenses / net | 180,000,000 / 92,000,000 / 88,000,000 VND |

## Insight Evidence Contract

| Rule | Required metric | Required source evidence | Required state specimen |
|---|---|---|---|
| Category concentration | Category value and category share of total assets | Asset-category source rows and total assets denominator | Attention and resolved |
| Debt-to-asset | Total liabilities / total assets | Liability total, asset total, ratio formula | Attention and unavailable denominator |
| Low liquidity | High/low liquidity values and share | Asset liquidity groups and total assets denominator | Attention and no-insight |
| Upcoming debt payment/maturity | Next payment or maturity date and days remaining | Liability schedule source row | Attention and ownership-safe unavailable source |
| Stale valuation | Latest valuation date and freshness age | Asset valuation source row | Stale and update path |
| Stale USD/VND rate | Rate date and age | UserSetting exchange-rate source | Stale and update path |

## Verification

- Recalculate net worth, USD conversion, and debt-to-asset ratio independently.
- Confirm each insight maps to the exact six initial MVP rules.
- Confirm each card/detail exposes metric, rule, and source.
- Confirm no-insight language does not imply guaranteed safety or a universal standard.
- Confirm no Phase 2, live integration, production route, or real calculation behavior is
  introduced.

## Todo

- [ ] Freeze screen/flow map and safe-return paths.
- [ ] Freeze insight copy rules and prohibited language.
- [ ] Reconcile the fixture and derived values.
- [ ] Assign state ownership and source-link behavior.
- [ ] Record all unresolved implementation contracts as out of scope for the design artifact.

## Risk and Rollback

High risk: fixture drift between insight cards and details. Mitigation: use one
fixture table and require repeated-value checks before Phase 2.

Rollback: revise this phase file only before any HTML artifact work begins.
