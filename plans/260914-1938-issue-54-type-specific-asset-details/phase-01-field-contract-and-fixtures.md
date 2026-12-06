---
phase: 1
title: "Freeze field contract and fixtures"
status: done
priority: P1
effort: "0.5d"
dependencies: []
---

# Phase 1: Freeze field contract and fixtures

## Goal

Turn issue #54 into a precise field-visibility and fixture contract before any HTML is composed.

## Context Links

- [`plan.md`](./plan.md)
- [`docs/design-guidelines.md`](../../docs/design-guidelines.md)
- [`RIKKAUS_WEALTH_OS_MVP_BACKBONE.md`](../../RIKKAUS_WEALTH_OS_MVP_BACKBONE.md)
- [`plans/260913-1515-issue-51-asset-catalog-common-crud/plan.md`](../260913-1515-issue-51-asset-catalog-common-crud/plan.md)
- [`docs/asset-catalog-common-crud-review.html`](../../docs/asset-catalog-common-crud-review.html)

## Requirements

- Preserve the #51 common required fields and flows. Issue #54 adds optional type-specific details only.
- Use the exact MVP optional type-specific field names: symbol or instrument code, quantity, cost per unit, current price per unit, and interest rate or expected yield.
- Keep omission valid. No type-specific field may be marked required in the primary happy path.
- State that all prices are manually entered. No market integration, live price lookup, or automatic current-value calculation is allowed.
- Define which categories reveal no type-specific section and why.
- Include fixtures for at least listed securities, bond, investment fund, term deposit, and one omitted-detail success case.

## Field Visibility Matrix

| Category | Symbol/code | Quantity | Cost per unit | Current price per unit | Interest/yield | Notes |
|---|---|---|---|---|---|---|
| Listed securities | Show | Show | Show | Show | Omit | Useful for manually entered ticker-like holdings. |
| Bond | Show | Show when useful | Show when useful | Show when useful | Show | Avoid calculating accrued interest or yield. |
| Investment fund | Show | Show | Show | Show | Optional note only | No performance or return calculation. |
| Term deposit | Omit | Omit | Omit | Omit | Show | Rate/yield is useful; instrument-price fields are not. |
| Cash | Omit | Omit | Omit | Omit | Omit | Common fields are enough. |
| Bank account | Omit | Omit | Omit | Omit | Omit | Common fields are enough for MVP 1A. |
| Real estate | Omit | Omit | Omit | Omit | Omit | Avoid false precision for illiquid estimates. |
| Private business equity | Omit | Omit | Omit | Omit | Omit | Avoid implying securities-like pricing. |
| Vehicle or valuable asset | Omit | Omit | Omit | Omit | Omit | Common fields are enough. |
| Collectible | Omit | Omit | Omit | Omit | Omit | Avoid market-price implication. |
| Other asset | Omit by default | Omit by default | Omit by default | Omit by default | Omit by default | Keep general case simple. |

## Tasks and Steps

1. Reconfirm source authority and record citations in the artifact notes.
2. Freeze the category-to-field matrix and Vietnamese field labels.
3. Define specimen assets and omitted-detail examples with current value still entered manually.
4. Define interaction states: collapsed, expanded, omitted success, partial type-specific entry, inline validation for malformed optional values, preserved request error, success, and detail display.
5. Define non-goal annotations for market API, automatic calculations, Phase 2, schema/API changes, valuation history, and production implementation.

## Verification

- Trace every field to `RIKKAUS_WEALTH_OS_MVP_BACKBONE.md:138-146`.
- Confirm every common required field still comes from #51 and remains outside this phase's ownership.
- Search the contract for required type-specific language; none may make optional fields mandatory.
- Recheck every category that omits fields against the "only when useful" principle.

## Success Criteria

- The matrix fully covers all 11 asset categories.
- Every displayed optional field has a category reason, an omitted state, and an out-of-scope calculation note.
- The implementation team can build the artifact without inventing scope.

## Risk Assessment

- **Ambiguous "quantity":** Quantity is both a common optional field and a type-specific instrument field. Mitigation: label common quantity generically and instrument quantity as units/shares only inside useful categories.
- **Term deposit overreach:** Showing current price or symbol for deposits would confuse users. Mitigation: reveal only interest/yield for term deposits.
- **False calculations:** Unit price fields may invite math. Mitigation: state that current value is entered separately and no derived value is calculated.

## Rollback

This phase changes plan files only. If the matrix conflicts with the Product Owner's intent, revise this phase before Phase 2 starts.
