# Phase 5 — Money and time primitives

All paths are under `apps/mobile/src/`. Design reference:
`docs/money-currency-time-primitives-review.html`.

## Steps

- [x] USD decimal input (G1). `components/form/fields/currency-field.tsx` takes a `currency`
      prop (`VND` default, or `USD`). USD passes `allowDecimal` to `parseNumericInput`
      (`form/formatters.ts:44-58`), shows the `USD` affix, and limits input to 2 decimals. VND
      stays integer.
- [x] Rate line (G7). `money/exchange-rate.ts:58` and `components/value/exchange-rate-text.tsx:60-73`
      render one line: `Tỷ giá 25.100 VND/USD · hiệu lực 12/09/2026`. Reuse the existing
      ConvertedMoney formatter (`exchange-rate-text.tsx:145`) so there is one source.
- [x] Missing-rate hierarchy (G8). In the ConvertedMoney unavailable branch, the original
      `20.000 USD` is the large money figure, followed by the reason
      `Chưa có tỷ giá hiệu lực nên chưa thể quy đổi sang VND. Giá trị gốc vẫn được giữ.` and the
      action `Bổ sung tỷ giá`. Rename the catalog's `Thiết lập tỷ giá` to match.
- [x] Stale action (G9). `catalog/live-money-panel.tsx:204-209` passes `updateLabel` and
      `onUpdate` to the freshness badge.
- [x] Source panel (G10). `components/value/date-text.tsx:104` shows three lines: UTC, time zone
      `Asia/Ho_Chi_Minh` and local offset `GMT+7`. Keep the Vietnamese labels (`Múi giờ`,
      `Chênh lệch giờ`).
- [x] The ratio `Không khả dụng` has no leading dash. Money keeps the `—`. Add a `dash` prop to
      `unavailable-value.tsx:35`. In `app/catalog/money.tsx:143`, use the full reason
      `Tổng tài sản bằng 0 nên không thể tính tỷ lệ. Hệ thống không hiển thị 0%, vô cực hoặc ô trống.`
- [x] Provenance lines: `Nhập trực tiếp bằng VND` and `Giá trị gốc: 20.000 USD` under the
      converted figure.

## Validation

In the money catalog, typing `1.250,50` USD shows `1.250,50 USD`, and the submitted value is
`1250.50`. VND `12002000000` shows `12.002.000.000 ₫`. Screenshot the money catalog and
live panel at 360 and 1440 px, including the ready, stale and missing-rate states.
