# Issue #84 generic financial goals &amp; templates: Product Owner review handoff

**Status:** Review-ready
**Artifact:** [`docs/generic-financial-goals-templates-review.html`](../../docs/generic-financial-goals-templates-review.html)
**Plan:** [`plans/260920-1440-issue-84-generic-financial-goals/plan.md`](../260920-1440-issue-84-generic-financial-goals/plan.md)
**Verified:** 20/09/2026
**Decision:** Pending Product Owner review

## Delivered review surface

A self-contained, offline, high-fidelity clickable HTML artifact in the approved Quiet Heritage
direction, organised into the six deliverable layers required by `docs/design-guidelines.md`
section 16.2: UX structure, design system, reusable components, screens, user flows, and mock
interactions.

Screens: goal list with a contribution summary and status filter, template picker with all seven
templates, the one generic goal form with a live projection preview, goal detail with the five
required outputs and a status explanation, a "Cách tính" dialog, and a ten-panel state gallery.

Primary path: **Danh sách → Chọn mẫu → Biểu mẫu chung → Dự phóng trực tiếp → Lưu → Chi tiết →
Cách tính → Điều chỉnh đóng góp**. Every step is reachable by pointer and by keyboard, and the
path back to the list is present on every screen.

## What the design asserts

1. **Seven templates, one form.** All seven templates are present and each one opens the identical
   seven-field form. A template only prefills values and states the basis for each prefill; it adds
   no field. The prototype reports seven form controls regardless of which template is chosen.
2. **One generic model.** Name, type, goal amount, allocated amount, goal date, planned monthly
   contribution, and user-entered expected annual return — nothing else.
3. **Five outputs, one comparison.** Completion, remaining amount, remaining time, required monthly
   contribution and status all resolve to a single visible comparison, the gap line: planned
   contribution against required contribution, with the 80% and 100% reference marks drawn on it.
4. **Status is text plus shape.** Đúng kế hoạch uses a circle, Có rủi ro a square, Chậm kế hoạch a
   rotated square, and a missing contribution yields "Không khả dụng" rather than a zero or a
   colour-only signal.
5. **Expected return is an assumption, not a forecast.** It is labelled as user-entered and carries
   a non-guaranteeing informational note in the form, in the detail, and in the calculation dialog.

## Projection rule under review

Completion is allocated ÷ goal amount. Remaining time counts contribution months from the month
after the reference date through the goal month inclusive, so 20/09/2026 makes 10/2026 the first
counted month. Required contribution solves the future value of the allocated amount plus a level
monthly contribution at one twelfth of the expected annual return, reducing to remaining ÷ months
when the return is zero, and is rounded up to the nearest thousand đồng. Status compares planned
to required against a named system reference threshold: from 100% Đúng kế hoạch, from 80% to below
100% Có rủi ro, below 80% Chậm kế hoạch.

## Fixture reconciliation

Six goals built from six of the seven templates; the seventh stays unused so the picker's full
inventory remains reviewable. Values recomputed in the running artifact:

| Goal | Số tiền | Đã phân bổ | Hoàn thành | Số tháng | Cần/tháng | Dự kiến/tháng | Trạng thái |
|---|---:|---:|---:|---:|---:|---:|---|
| Quỹ dự phòng khẩn cấp | 552.000.000 | 350.000.000 | 63,4% | 15 | 12.358.000 | 15.000.000 | Đúng kế hoạch |
| Mua nhà cho con | 3.000.000.000 | 1.200.000.000 | 40,0% | 57 | 21.371.000 | 25.000.000 | Đúng kế hoạch |
| Học phí đại học cho con | 900.000.000 | 150.000.000 | 16,7% | 71 | 8.475.000 | 8.000.000 | Có rủi ro |
| Hưu trí | 15.000.000.000 | 2.150.000.000 | 14,3% | 183 | 21.760.000 | 20.000.000 | Có rủi ro |
| Tất toán vay mua nhà | 1.500.000.000 | 90.000.000 | 6,0% | 51 | 27.648.000 | 10.000.000 | Chậm kế hoạch |
| Tăng trưởng tài sản ròng | 15.000.000.000 | 10.470.000.000 | 69,8% | 51 | 15.448.000 | 10.000.000 | Chậm kế hoạch |

Three anchors tie this fixture to the rest of the review set: the emergency fund is exactly six
months of the approved 92.000.000 VND monthly expense; the debt-reduction goal equals the approved
1.500.000.000 VND mortgage balance and its contribution equals the 10.000.000 VND monthly principal
payment already shown in the issue #72 artifact; and the net-worth goal's allocated amount equals
the approved 10.470.000.000 VND net worth. The six planned contributions sum to 88.000.000 VND,
the approved monthly net cash flow, and the artifact prints that total in the reconciliation table.

All three status bands are represented twice, so the Product Owner can compare how each one reads
without editing anything.

## Verification performed

Design-only artifact rule: no source test, lint or build gate applies. Verification was performed
by opening the file and operating it.

- **Offline and self-contained.** No network requests, no remote fonts or scripts, no server. Zero
  console errors on load.
- **Flows.** Template pick, prefill, live preview, validation failure, submitting state, success
  toast, detail, calculation dialog, contribution adjustment, unsaved-change warning, safe-delete
  confirmation, status filter, and destination switching were each exercised and behaved as
  designed.
- **Validation.** Submitting the empty form produced an error summary, inline errors, and focus on
  the first invalid field; entered values were preserved.
- **Focus return.** Closing the calculation dialog returned focus to the "Cách tính" button that
  opened it.
- **Numbers.** Every row of the reconciliation table was read out of the running artifact and
  matches the frozen rule; the planned-contribution total prints as 88.000.000 ₫.
- **Responsive.** Checked at 360px, 375px, 768px, 1024px and 1440px. Page-level horizontal overflow
  measured zero at 375px. Below 768px the prototype uses bottom navigation and one column; at 768px
  it switches to a navigation rail with a two-column goal list; at 1024px and above it uses a
  labelled sidebar and a two-column goal detail. Navigation names, order and active state are
  unchanged across widths.
- **Accessibility.** Skip link, keyboard operation, visible focus rings, dialog Escape and focus
  return, reduced-motion rule, 44px minimum targets, tabular figures, and a text alternative on the
  gap line (its `role="img"` label states the plan, the requirement, and the percentage reached).

## Open questions for the Feature Contract and siblings

1. The 80% boundary between Có rủi ro and Chậm kế hoạch is a presentation proposal; the value
   belongs to Feature Contract #24. Owner: Feature Integrator.
2. Rounding the required contribution up to the nearest thousand đồng is a display choice here.
   Production rounding policy belongs to Backend #86.
3. Linking a goal contribution to cash-flow records is shown as disabled with a stated reason,
   because Feature #24 does not own it. Owner: Product Owner.
4. For a debt-reduction goal, "đã phân bổ" is modelled as principal already repaid. The alternative
   reading is money set aside to settle the debt. Owner: Feature Integrator.
5. Behaviour when the goal date has passed and the goal is unmet is not described by the Feature,
   so it is not designed here. Owner: Feature Integrator.

## What approval authorises

UX/UI direction only: screen structure, the presentation of the seven templates, the shared field
set, the projection explanation, the status encoding, and the recovery-state contract. It does not
certify the goal schema, the production calculation, API behaviour, security, authentication, or
implementation readiness. Those remain with Feature Contract #24, Frontend #85 and Backend #86.
