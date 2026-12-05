# Issue #60 liability catalog design: Product Owner review handoff

**Status:** Review-ready  
**Artifact:** [`docs/liability-catalog-schedules-collateral-review.html`](../../docs/liability-catalog-schedules-collateral-review.html)  
**Verified:** 20/09/2026  
**Decision:** Pending Product Owner review

## Delivered review surface

- A self-contained, offline, high-fidelity clickable HTML artifact using the approved Quiet
  Heritage direction.
- Catalog, six-category picker, progressive create/edit form, liability detail, payment and
  maturity cues, owned-collateral selector, state gallery, contract tables, and PO checklist.
- Main path: **Danh mục → Thêm → Công nợ → Chọn loại → Biểu mẫu → Chọn tài sản bảo đảm →
  Lưu → Chi tiết**.
- Recovery paths for inline and summary validation, request failure, unsaved changes, empty
  catalog, partial schedule, approaching/overdue obligations, inaccessible records, and
  collateral loading/empty/unavailable states.

## Fixture reconciliation

| Category | Reporting value |
|---|---:|
| Vay ngân hàng | 920.000.000 VND |
| Vay cá nhân | 74.000.000 VND |
| Vay ký quỹ | 180.000.000 VND |
| Dư nợ thẻ tín dụng | 42.000.000 VND |
| Nghĩa vụ bảo lãnh | 10.000 USD × 25.100 = 251.000.000 VND |
| Công nợ khác | 65.000.000 VND |
| **Tổng** | **1.532.000.000 VND** |

The USD/VND rate date is 12/09/2026. Values, categories, schedules, and collateral records are
fictional review data and do not execute production calculations.

## Verification evidence

| Check | Result |
|---|---|
| HTML/JavaScript | Inline script compiled successfully; no external URLs or asset dependencies. |
| 360px | Visually checked; single-column content and bottom navigation; no horizontal page overflow. |
| 375px | Visually checked; long labels and financial metadata wrap safely; no horizontal page overflow. |
| 768px | Visually checked; review page and prototype remain readable; no horizontal page overflow. |
| 1024px | Visually checked; bounded content and stable hierarchy; no horizontal page overflow. |
| 1440px | Visually checked; centered layout does not stretch data surfaces; no horizontal page overflow. |
| Clickable path | Category selection, form, collateral selection, validation, simulated save, detail, and safe return exercised successfully. |
| State coverage | Loading, empty, partial, approaching, overdue, request error, success, and unavailable states exercised. |
| Accessibility | Semantic labels and controls, visible focus contract, error summary plus `aria-invalid`, Escape dismissal/focus return, color-plus-text states, and reduced-motion preference verified. |
| Scope boundary | No API, persistence, auth, live rate, amortization, principal/interest allocation, or Phase 2 behavior. |

Measured document widths were smaller than their corresponding 360, 375, 768, 1024, and
1440px browser viewports, so no horizontal page overflow was present at any target width.

## Product Owner decision checklist

- [ ] Approve or request changes to the six-category catalog and row hierarchy.
- [ ] Approve or request changes to field grouping and category-specific “Không áp dụng.”
- [ ] Approve or request changes to the owned-collateral selection flow.
- [ ] Approve or request changes to payment, maturity, partial, and overdue cues.
- [ ] Approve or request changes to the primary path and recovery states.
- [ ] Confirm that approval covers UX/UI direction only, not production implementation.

## Known boundary

Official Product Owner approval remains pending. The controls inside the HTML are local review
aids and do not persist or publish a decision.

