<!-- Part of the design guideline. Index and loading rules: ../design-guidelines.md -->

## 9. Money, dates, and financial data

- VND is the primary reporting value. Use locale-aware grouping and the `₫` or `VND` unit
  consistently; never mix conventions within one view.
- USD inputs display the original USD amount and the VND conversion where decisions are made.
- Do not show unnecessary decimal places. Preserve calculation precision without implying visual
  precision that the manual valuation cannot support.
- Use en dashes or an explicit “Không khả dụng” state when a ratio cannot be calculated; never
  display zero as a fallback for missing/invalid data.
- Timestamps and valuation dates must be distinguishable. Use absolute dates for audit-relevant
  data; relative time may supplement but not replace them.
- Masking financial values may be offered as a display preference, but the hidden state must be
  clear and reversible.

## 10. Charts and data visualization

- Trend over time: line chart.
- Assets versus liabilities: comparison bar.
- Category or liquidity composition: donut only when there are five or fewer visible groups;
  otherwise use a sorted bar chart or group small categories as “Khác.”
- Direct-label small datasets to reduce eye travel.
- Use shape, label, or pattern in addition to color for meaningful distinctions.
- Interactive points and segments receive a 44pt-equivalent touch target or expand on touch.
- Provide exact values on tap/focus and a text/table alternative for assistive technology.
- Every chart has a short accessible summary describing its primary insight.
- Empty and failed charts show guidance or retry action, never an empty axis frame.
- Keep grid lines and decoration subordinate to the data.
