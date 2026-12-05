---
phase: 1
title: "Freeze contract, flows, and reconciled fixture"
status: pending
priority: P1
effort: "0.5d"
dependencies: []
---

# Phase 1: Freeze contract, flows, and reconciled fixture

## Objective

Translate issue #69, parent feature #19, the MVP Backbone, and approved design guidelines into an
issue-local screen map, field matrix, state inventory, and reconciled simulated dataset before
building the artifact.

## Tasks

1. Map all seven income and nine expense categories to Vietnamese labels without changing their
   meaning.
2. Freeze common, conditional, optional, and read-only field behavior for one-time and recurring
   entries.
3. Freeze catalog, create, detail, edit, link-selection, delete, and recovery paths.
4. Record state ownership and explicitly exclude reporting, forecasts, health indicators, real
   ownership enforcement, and production calculations.
5. Reconcile every fixture row, USD conversion, income total, expense total, and net cash flow.
6. Define which fictional owned assets and liabilities may appear in the optional link picker.

## Verification

- Category counts are exactly 7 income and 9 expense.
- Every field resolves to the backbone or is an artifact-only review control clearly labeled as
  such.
- Fixture sums equal 180,000,000 VND income, 92,000,000 VND expense, and 88,000,000 VND net.
- The USD row uses 25,100 VND per USD dated 12/09/2026.
- No screen or state introduces Phase 2 behavior or defines a production contract.

## Rollback

Remove the issue-local plan directory. No runtime files are touched.

