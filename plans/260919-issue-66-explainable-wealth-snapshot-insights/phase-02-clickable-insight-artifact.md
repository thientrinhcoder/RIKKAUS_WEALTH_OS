---
phase: 2
title: "Build clickable insight artifact"
status: pending
priority: P1
effort: "0.75d"
dependencies: [phase-01-evidence-contract-and-fixture]
---

# Phase 2: Build clickable insight artifact

## Goal

Create the self-contained Quiet Heritage HTML review artifact with realistic insight
cards, grouped report, detail evidence, source links, and deterministic interactions.

## Files

- Create: `docs/explainable-wealth-snapshot-insights-review.html`.
- Do not modify: production application code, API code, schemas, shared config,
  dependencies, or prior review artifacts.

## Tasks

- [ ] Build a tokenized review shell with issue scope, design-only boundary, fixture
      summary, and PO navigation.
- [ ] Build the Wealth Snapshot insight strip with up to three highest-priority
      conditions under the Tổng quan hierarchy.
- [ ] Build the Nhận định grouped report with **Đang ổn**, **Cần chú ý**, and
      **Hành động có thể cân nhắc**.
- [ ] Build reusable insight-card specimens showing title, neutral status, metric,
      rule, source, and detail entry.
- [ ] Build detail views for all six rules, each with observation, reference
      threshold, source data, suggested action, note, and source link.
- [ ] Build source drill-down specimens for metric, asset, liability, valuation,
      and exchange-rate evidence.
- [ ] Build the no-insight state with source review and next-data action, without
      celebratory or guaranteed-outcome language.
- [ ] Add a reconciliation table and state/ownership matrix that remain readable
      without JavaScript.

## Data Flow

1. Fictional fixture values enter the artifact as static constants or static markup.
2. The artifact derives display-only metrics for cards and details from the frozen
   Phase 1 fixture.
3. User clicks change only the visible review panel, selected state, or simulated
   state specimen.
4. No data leaves the page. No values are persisted. No network request is made.

## Verification

- Open the file directly without a server and complete the primary happy path.
- Disable JavaScript and confirm scope, fixture, reconciliation, and PO checklist are
  still readable.
- Confirm there are no external requests, remote fonts, local asset dependencies, or
  production imports.
- Confirm every repeated amount, date, rate, metric, and threshold phrase matches the
  Phase 1 contract.

## Risk and Rollback

Medium risk: a static page can accidentally mimic production logic. Mitigation:
keep interactions deterministic, label calculations as fixture reconciliation, and
avoid reusable production-like business abstractions.

Rollback: remove `docs/explainable-wealth-snapshot-insights-review.html` and rebuild
from the Phase 1 contract.
