---
phase: 1
title: "Freeze contract and reconciled fixture"
status: completed
priority: P1
effort: "0.5d"
dependencies: []
---

# Phase 1: Freeze contract and reconciled fixture

## Goal

Turn issue #51 and its owning documents into an explicit, internally consistent design contract before composing the review interface.

## Context Links

- [`plan.md`](./plan.md)
- [`docs/design-guidelines.md`](../../docs/design-guidelines.md)
- [`RIKKAUS_WEALTH_OS_MVP_BACKBONE.md`](../../RIKKAUS_WEALTH_OS_MVP_BACKBONE.md)
- [`RIKKAUS_WEALTH_OS_MVP_DELIVERY_BACKLOG.md`](../../RIKKAUS_WEALTH_OS_MVP_DELIVERY_BACKLOG.md)
- [`docs/design-system-responsive-shell-review.html`](../../docs/design-system-responsive-shell-review.html)

## Requirements

- Cover exactly the 11 asset categories in the backbone.
- Required common fields: asset name, category, current value, VND/USD currency, valuation date, and high/medium/low liquidity.
- Optional common fields: purchase value/cost basis, purchase date, quantity, institution/storage location, and notes.
- Liquidity is required, has no preselected answer, and uses qualitative guidance without invented time thresholds.
- The fixture totals 12,002,000,000 VND and uses 1 USD = 25,100 VND dated 12/09/2026.
- At least one USD-converted record, one stale record, and one partial/unavailable conversion state are traceable.
- Active search/filter behavior, instrument-specific fields, valuation mutation, and hardened deletion semantics remain explicitly out of scope. The approved catalog layout still reserves annotated search/filter placement for #99.
- Metadata edit is distinct from value update. Current value is read-only in the #51 edit specimen; its update affordance is a visibly deferred continuity path to #57 so the design never implies overwriting valuation history.
- The unavailable target uses “Không thể mở mục này” plus a safe return and does not disclose record existence, account identity, ownership, or permission state.

## Files to Create or Modify

- Create during Phase 2: `docs/asset-catalog-common-crud-review.html`.
- Do not modify production files, API schemas, application configuration, or the approved design guideline.

## Tasks and Steps

1. Define the screen map: review map, catalog, category picker, create form, detail, common edit, and CRUD feedback specimen.
2. Define start, action, decision, completion, and safe-return behavior for add, inspect, edit, validation recovery, request recovery, unsaved change, and generic delete confirmation.
3. Create a state-ownership matrix with columns for screen/component, state, owner issue, entry trigger, preserved data, recovery action, safe return, and out-of-scope boundary.
4. Freeze the 11-record Vietnamese fixture so category values total 12,002,000,000 VND and liquidity totals reconcile exactly.
5. Separate current issue behavior from continuity annotations for #54, #57, #99, and #102.

## Fixture Contract

| Category | Example | Liquidity | Reporting value |
|---|---|---|---:|
| Tiền mặt | Tiền mặt dự phòng | High | 148,000,000 VND |
| Tài khoản ngân hàng | Tài khoản USD, 20,000 USD × 25,100 | High | 502,000,000 VND |
| Tiền gửi có kỳ hạn | Tiền gửi 12 tháng | Medium | 1,200,000,000 VND |
| Chứng khoán niêm yết | Danh mục cổ phiếu HOSE | High | 2,150,000,000 VND |
| Trái phiếu | Trái phiếu Chính phủ Việt Nam | Low | 420,000,000 VND |
| Quỹ đầu tư | Quỹ mở cổ phiếu Việt | High | 380,000,000 VND |
| Bất động sản | Căn hộ Thảo Điền | Low | 6,100,000,000 VND |
| Vốn góp doanh nghiệp tư nhân | Vốn góp Công ty Mộc Việt | Low | 350,000,000 VND |
| Phương tiện hoặc tài sản có giá trị | Xe Volvo XC60 | Medium | 420,000,000 VND |
| Đồ sưu tầm | Đồng hồ cơ sưu tầm | Low | 110,000,000 VND |
| Tài sản khác | Khoản đặt cọc mặt bằng | Medium | 222,000,000 VND |

Liquidity reconciliation: High 3,180,000,000 VND; Medium 1,842,000,000 VND; Low 6,980,000,000 VND. Total: 12,002,000,000 VND.

## Todo

- [x] Confirm the canonical category and field mapping.
- [x] Confirm the screen/flow map and state applicability matrix.
- [x] Verify asset and liquidity totals mechanically.
- [x] Confirm every later-feature boundary is visible in annotations.

## Verification

- Recalculate the 11 asset values and three liquidity groups independently.
- Trace every required and optional field to the MVP Backbone.
- Search the proposed artifact content for instrument-code/yield inputs, active search/filter, valuation mutation, and undo/linked-delete behavior; none may be presented as issue #51 behavior.

## Success Criteria

- The contract contains no unresolved field, category, scope, ownership, or reconciliation decision.
- Every planned state has an owner, entry trigger, recovery action, and safe return.

## Risk Assessment

- **Scope collision:** Section 16 of the design guideline describes a wider MVP prototype. Mitigation: keep a visible issue #51 coverage/exclusion table.
- **False precision:** Manual values could look market-sourced. Mitigation: label them as user-entered examples with absolute valuation dates.
- **Later-feature leakage:** Detail and CRUD can imply #57/#102 semantics. Mitigation: use read-only continuity and generic shared-state specimens with explicit ownership notes.

## Rollback

This phase changes plan files only. If the contract conflicts with owning sources, revise the mapping before creating the HTML artifact.
