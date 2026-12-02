# Issue #55 — Type-specific asset details (frontend)

Status: done · Branch `claude/fe-55-asset-details-1e63b7` · Base `main` 262117a

## Outcome

The asset create and edit forms show an optional "Chi tiết theo loại" section whose fields follow
the category matrix of the accepted design (#54) and the API contract. The asset detail screen
shows only the details the user provided. Leaving every detail empty still saves.

## Constraints

- Category gating lives with `AssetCategory` in `features/assets/asset-catalog.ts`.
- The UI matrix (design #54 and the API's accepted cells):

  | Category | Mã | Số lượng | Giá vốn/đv | Giá hiện tại/đv | Lãi suất |
  |---|---|---|---|---|---|
  | LISTED_SECURITIES | ✓ | ✓ | ✓ | ✓ | — |
  | BOND | ✓ | ✓ | ✓ | ✓ | ✓ |
  | INVESTMENT_FUND | ✓ | ✓ | ✓ | ✓ | — (API refuses; the design puts it in notes) |
  | TERM_DEPOSIT | — | — | — | — | ✓ |
  | Others, OTHER_ASSET included | — | — | — | — | — (design: hidden by default) |

- A field outside the matrix still shows in the edit form when the record already holds a value,
  so the user can see and clear it. `PUT` replaces the record, so the edit body sends every stored
  field.
- Limits follow the contract: symbol ≤ 32 characters; quantity > 0, ≤ 13 integer digits and 6
  decimals; unit prices ≥ 0 (a unit worth nothing is a real state), ≤ 13 integer and 6 decimals;
  interest rate 0–100 %, ≤ 4 decimals.
- Nothing computes value, yield, interest or gains from these fields.

## Non-goals

Valuation history (#58), new contract fields, live prices, unit tests beyond keeping the suite green.

## Test scenarios (manual QA, real API on :8085, DB `rikkaus_fe_55`)

| # | Scenario | Expected |
|---|---|---|
| S1 | Create LISTED_SECURITIES | Section shows Mã, Số lượng, Giá vốn mỗi đơn vị, Giá hiện tại mỗi đơn vị; no Lãi suất; manual-entry note visible |
| S2 | Create BOND with all five details | Saves; detail lists the five provided rows, rate as `8,5%` |
| S3 | Create INVESTMENT_FUND | Four fields, no Lãi suất |
| S4 | Create TERM_DEPOSIT with rate 6,25 | Only Lãi suất shows; detail shows `6,25%` |
| S5 | Create CASH (and each of the 6 no-field categories) | "Không hiển thị trường công cụ" with the category reason; no Số lượng |
| S6 | Create OTHER_ASSET | No instrument fields (hidden by default) |
| S7 | Create LISTED_SECURITIES with every detail empty | Saves; the detail shows no "Chi tiết theo loại" card and no empty rows |
| S8 | Invalid details: rate 100,01; rate 6,25001; quantity 0; symbol 33 chars | Field errors on blur and in the submit summary, focus to the first |
| S9 | "Để trống toàn bộ chi tiết" | Clears the section's fields; save still succeeds |
| S10 | Edit BOND: change price, keep the rest | PUT round-trips name, liquidity, purchase, quantity, symbol, cost, price, rate; detail updated |
| S11 | Edit BOND: clear the symbol | Symbol removed from detail; other details stay |
| S12 | Edit a REAL_ESTATE asset holding a quantity created before #55 | Số lượng shows in edit (stored) and detail; edit keeps it |
| S13 | Edit a USD fund | Unit prices show the USD unit; liquidity, purchase data preserved |
| S14 | Detail of a USD asset | `Tỷ giá` and `Ngày tỷ giá` come from the current valuation |
| S15 | Server refusal on a detail field | Vietnamese message on the field, input kept |
| S16 | Dirty form → Hủy | Unsaved-changes dialog |
| S17 | Loading / unavailable asset id | Existing loading and non-enumerating failure states |
| S18 | 360px and 1440px | No horizontal scroll, one column at 360 |

## Gates

format, lint, typecheck, test, build:web; code review; manual QA with screenshots at 360 and 1440;
evidence report in `plans/reports/`.
