---
phase: 1
title: "Freeze flows and reconciled fixture"
status: done
priority: P1
effort: "0.5d"
dependencies: []
---

# Phase 1: Freeze flows and reconciled fixture

## Goal

Translate issue #60, its parent feature, the MVP Backbone, and the approved design guideline into
an explicit design contract before composing the interface.

## Requirements

- Freeze the seven-screen review map and all happy/recovery paths from `plan.md`.
- Define category-appropriate field visibility without inventing amortization behavior.
- Define state ownership and safe-return behavior for catalog, form, picker, and detail.
- Reuse the approved asset fixture for owned-collateral choices.
- Create a six-record liability fixture totaling exactly 1,532,000,000 VND, including one USD
  conversion, one upcoming payment, one approaching maturity, and one partial schedule.
- Keep every record fictional, realistic for the Vietnamese market, and internally consistent.

## Fixture Contract

| Category | Example | Original balance | Reporting value | Schedule cue | Collateral |
|---|---|---:|---:|---|---|
| Vay ngân hàng | Vay mua căn hộ Thảo Điền | 920,000,000 VND | 920,000,000 VND | 22,000,000 VND monthly; next 25/09/2026; maturity 30/06/2029 | Căn hộ Thảo Điền |
| Vay cá nhân | Vay người thân bổ sung vốn | 74,000,000 VND | 74,000,000 VND | 8,000,000 VND monthly; next 28/09/2026; maturity 28/06/2027 | None |
| Vay ký quỹ | Dư nợ margin danh mục HOSE | 180,000,000 VND | 180,000,000 VND | 3,600,000 VND monthly; next 18/09/2026; no fixed maturity | Danh mục cổ phiếu HOSE |
| Dư nợ thẻ tín dụng | Thẻ tín dụng chi tiêu gia đình | 42,000,000 VND | 42,000,000 VND | 15,000,000 VND monthly; next 20/09/2026; maturity not applicable | None |
| Nghĩa vụ bảo lãnh | Bảo lãnh khoản vay Công ty Mộc Việt | 10,000 USD | 251,000,000 VND | recurring payment not applicable; maturity 30/06/2027 | Tiền gửi 12 tháng |
| Công nợ khác | Khoản thanh toán thiết bị | 65,000,000 VND | 65,000,000 VND | 32,500,000 VND quarterly; next 15/12/2026; maturity 15/03/2027 | None |

Conversion: 10,000 USD × 25,100 VND/USD = 251,000,000 VND, rate effective
12/09/2026. Reconciliation: 920,000,000 + 74,000,000 + 180,000,000 +
42,000,000 + 251,000,000 + 65,000,000 = 1,532,000,000 VND.

## State Ownership

- Catalog owns loading, empty, request error/retry, and rows with ordinary, approaching-payment,
  approaching-maturity, overdue/matured, and partial-schedule cues.
- Form owns pristine, blur validation, submit summary, loading, request error, success, and
  unsaved-change protection while preserving valid input.
- Collateral picker owns loading, owned-assets available, selected, cleared, none owned, and the
  non-enumerating unavailable state.
- Detail owns complete, partial schedule, linked collateral, unavailable collateral, and
  inaccessible liability states with safe return.

## Verification

- Recalculate converted liability values and total liabilities independently.
- Trace every field and category to the MVP Backbone or the accepted contract decision.
- Confirm no Phase 2, live-rate, amortization, cross-user enumeration, or production behavior.

## Todo

- [x] Freeze the screen and flow map.
- [x] Freeze field semantics and category exceptions.
- [x] Reconcile the six-record fixture to 1,532,000,000 VND.
- [x] Assign every material state and safe-return path.
