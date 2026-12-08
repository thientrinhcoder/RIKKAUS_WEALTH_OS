# Code review: FE liability catalog (GitHub #61)

Scope: uncommitted changes in worktree `fe-61-liabilities-08222b`
- New: `apps/mobile/src/features/liabilities/*` (14 files), `features/holdings/holdings-segment.tsx`,
  `app/(app)/holdings/new-liability.tsx`, `app/(app)/holdings/liabilities/**`
- Modified: `components/data/rows/record-row.tsx`, `features/assets/asset-list-screen.tsx`
- About 2,900 new lines. Read only; nothing was edited and nothing was run (format, lint, typecheck
  and tests were reported as passing).

Compared against: `docs/api-contract-conventions.md` (liability catalog, deletion impact, search
and filters, insights, validation hardening), `services/api/openapi/openapi.json`,
`UpdateLiabilityRequest.java`, `SnapshotInsightService.upcomingDue`,
`WealthSnapshotService.inVnd` / `Money` (HALF_UP to the VND scale), and the asset feature baseline.

## Verdict

No critical or important defects. The things the task asked me to check closely all hold up:

| Area | Result | Evidence |
|---|---|---|
| PUT round-trip | OK | `liabilityToFormValues` seeds all 13 editable fields; `commonBody` sends every one that has a value; category is left out of the PUT. Column-scale echoes (`8.5000`, `25100.000000`, `2400000000.00`) are trimmed before they reach the form (`liability-form-model.ts:105-109`). |
| No empty strings sent | OK | `optionalDate` and `optionalText` turn `''` into `undefined`, and `JSON.stringify` leaves those out. |
| N/A logic | OK | Only offered when `allowsNotApplicable`. Ticking a box clears and skips amount + frequency, or maturity. The edit form works the flag out from null fields. `nextPaymentDate` is still sent, which matches the contract (the server stores no flag). |
| USD/VND switch | OK | The rate pair is spread in only when `currency === 'USD'`, so switching to VND drops it (the server refuses it on VND). A legacy USD row with no rate must get one before saving, as the contract says. |
| Server rule parity | OK | Balance > 0, rate > 0 with 13/6 digits, interest ≥ 0 with 3/4 digits, maturity ≥ start, next payment inside the term, the amount/frequency pair, rate date not after today in Asia/Ho_Chi_Minh. |
| Status window | OK | `daysBetween(today, d) <= dueWindowDays` is inclusive, the same as the server's `daysUntil <= window` / `!isAfter(asOf + window)`. A past date is checked before the window, so a negative day count never shows as "approaching". UTC-day arithmetic on ISO dates has no DST or off-by-one risk. |
| Rounding | OK | `multiplyDecimal(balance, rate, 0)` rounds HALF_UP, the same as `Money.of(..., VND)`. Totals add each line after rounding, in bigint hundredths. Share is `round(part*1000/whole)` half-up in tenths of a percent. |
| Cache keys | OK | Writes set the detail entry and invalidate lists plus `['wealth-snapshot']`. That prefix covers `[...SNAPSHOT_INSIGHTS_QUERY_KEY, 'liability-due']`. Asset delete already invalidates `['liabilities']`. Liability delete also invalidates `['cash-flow-entries']`. |
| Routing | OK | The static `holdings/liabilities/` folder and `holdings/new-liability.tsx` rank above the dynamic `holdings/[assetId]`. Asset ids are UUIDs, so they can't collide. This also fixes `create-action.tsx:18` (`/holdings/new-liability`), which used to resolve to `[assetId]`. |
| Hooks | OK | Every component calls all its hooks before any early return. The one `exhaustive-deps` suppression is the copied debounce pattern. |
| Shared files | OK | `RecordRow.status` is optional and renders nothing when absent. Its accessibility label only gains a suffix when `status` is set. `AssetListScreen` only gains `<HoldingsSegment value="assets" />`. |

## Findings

### 1. The detail screen says "Đang tải tài sản…" forever when the asset list fails to load. Minor (closer to important).
- `apps/mobile/src/features/liabilities/collateral-picker.tsx:46-48`, used at
  `liability-detail-screen.tsx:116,310-312` and `liability-form.tsx:197,456-465`
- Scenario: `GET /api/v1/assets` returns 503, or the network drops. `owned.data` stays `undefined`,
  so `collateralName` keeps returning `Đang tải tài sản…`. The detail row **Tài sản bảo đảm** shows a
  loading label that never resolves, and offers no retry or error.
- The reverse happens in the form. While the list is still loading (`data === undefined`),
  `selected.asset === null`, so the selected-collateral card shows the warning
  `Không thể mở mục này` for a valid pledged asset until the list arrives.
- Fix: give `collateralName` the query state (`isPending` / `isError`) and return three outcomes:
  - loading: `Đang tải tài sản…` with an `info` tone
  - failed: `Không tải được tên tài sản` with a retry
  - missing: `Không thể mở mục này`

  In the form, show the warning tone only once the list has loaded (`owned.data !== undefined`) and
  the id is not in it.

### 2. While insights are loading or failed, a due row shows a green "Lịch đầy đủ". Minor.
- `apps/mobile/src/features/liabilities/liability-status.ts:70-86`; `liability-list-screen.tsx:484`;
  `liability-detail-screen.tsx:111`
- Scenario: insights request fails. `dueWindowDays === null`, so a loan with
  `nextPaymentDate` = tomorrow falls through to `COMPLETE` and shows a `success` chip labelled
  `Lịch đầy đủ`. The user sees a "fine" cue on the very record the design wants flagged. The
  contract only says approaching states are dropped when the window is unknown; it does not say to
  claim success.
- Fix: when `dueWindowDays === null` and either date is today or later, return a neutral state (for
  example `info`, `Chưa xác định mốc đến hạn`), or show no chip. Keep `COMPLETE` for when the window
  is known.

### 3. The debt ratio percent uses float rounding. Minor.
- `apps/mobile/src/features/liabilities/liability-list-screen.tsx:376-378`
- Scenario: the server returns `0.1275` (a six-decimal fraction, exact at that scale).
  `Math.round(0.1275 * 1000)` gives `Math.round(127.49999999999999)`, which is `127`, so the screen
  shows `12,7%`. Half-up says `12,8%`, which is what `liability-totals.ts` would print for the same
  numbers.
- Fix: run the value through the decimal helpers:
  `roundHalfUp(multiplyDecimal(fromApiValue(value)!, decimal('100'), 6), 1)`.
  Or make `formatPercent` accept a fraction, if one already exists in `@/money`.

### 4. Rate and interest rate are not checked against the 15-significant-digit limit. Minor.
- `apps/mobile/src/features/liabilities/liability-form-model.ts:218-236` and `287-291`
- Scenario: `usdToVndRate` allows 13 integer digits plus 6 decimals, which is 19 significant
  digits. A value such as `1234567890,123456` (16 digits) passes client validation. `Number()`
  then rounds it silently, and the server stores something other than what the user typed. The
  money fields refuse this through `tooPrecise`; the asset form does the same for its rate fields.
  Unrealistic for USD/VND, but the safeguard is applied inconsistently.
- Fix: add `if (tooPrecise(value)) return TOO_PRECISE;` to the `usdToVndRate` branch, and to the
  `interestRate` branch for symmetry.

### 5. After a currency switch, VND can keep USD decimals. Minor.
- `apps/mobile/src/features/liabilities/liability-form.tsx:162,318-330`
- Scenario: in edit, the user enters `1.250,50` as USD, then switches to VND. The input options
  become `maxFractionDigits: 0`, but the stored value `1250,50` is kept and passes validation
  (`moneyError` allows 2 decimals). The request sends `outstandingBalance: 1250.5` with `VND`. The
  same applies to `recurringPaymentAmount`. Neither amount is re-judged on the currency change,
  except the balance.
- Fix: on the currency change, re-judge `recurringPaymentAmount` too. Also either reject fractional
  đồng when `currency === 'VND'`, or show a hint that the amount kept its value. Check with the
  Product Owner whether fractional VND should be accepted at all; the server allows it.

### 6. The cue chip sits in the maturity card even when the cue is about the payment. Minor (accessibility and clarity).
- `apps/mobile/src/features/liabilities/liability-detail-screen.tsx:252-263`
- Scenario: `PAYMENT_OVERDUE` or `PAYMENT_APPROACHING` shows `Ngày thanh toán đã qua` or
  `Sắp đến kỳ thanh toán` under the heading **Ngày đáo hạn**. A screen reader reads it as a fact
  about the maturity.
- Fix: put the chip in the card that matches `cue.state`: the next-payment card for `PAYMENT_*`
  and `SCHEDULE_MISSING`, the maturity card for `MATURED` and `MATURITY_APPROACHING`. Or show it
  only in the callout card.

### 7. The holdings segment resets the other side's filters, despite what its comment says. Minor.
- `apps/mobile/src/features/holdings/holdings-segment.tsx:7-10,30`
- Scenario: on `/holdings?category=STOCK&q=vcb`, the user switches to **Công nợ** and back.
  `ROUTES.assets` is the bare `/holdings`, and `replace` dropped the earlier history entry, so the
  asset search and filter are lost. The docblock says "each keeps its own search and filters".
- Fix: send each side to its remembered list. `assets` should use `listHref()` from
  `features/assets/asset-list-memory.ts`, and `liabilities` should use `liabilityListHref()`.

### 8. Duplicate generic sentence in server-error detail. Minor.
- `apps/mobile/src/features/liabilities/liability-form-model.ts:392-393`
- Scenario: a 400 with two entries that don't map to a field, for example `category` and an
  unknown field. `other` gets the same sentence twice, and the request-error card repeats
  `Một số thông tin chưa hợp lệ…`.
- Fix: push it once (`if (!result.other.length) …`), or remove duplicates when building the
  detail at `liability-form.tsx:250`.

### 9. Category picker uses `radiogroup` but its options are buttons. Minor (accessibility).
- `apps/mobile/src/features/liabilities/liability-create-screen.tsx:61-91`
- Scenario: `CardShell` renders `accessibilityRole="button"` with no `accessibilityState`. A screen
  reader announces a radio group full of buttons, and the selection is only spoken through the
  label suffix ` Đang chọn.`. The shared `SegmentedControl` uses the radiogroup pattern correctly.
- Fix: either drop `accessibilityRole="radiogroup"` and keep the buttons with
  `accessibilityState={{ selected }}`, or let `CardShell` accept `accessibilityRole="radio"` and
  `accessibilityState={{ checked: selected }}`. The second changes a shared component, so treat it
  as a follow-up.

### 10. The row's accessibility label leaves out the date line and the USD original. Minor (mostly pre-existing).
- `apps/mobile/src/components/data/rows/record-row.tsx:99-101`
- Scenario: the `TouchableRipple` label replaces what the children would read. A screen-reader
  user hears `Vay mua nhà Vietcombank: 2.376.500.000 ₫. Sắp đến kỳ thanh toán` but not
  `Thanh toán tiếp theo 05/01/2027`. For a USD row with no rate, they hear `Không khả dụng` without
  the reason `Chưa có tỷ giá riêng để quy đổi`. Leaving out category and date predates this change.
  The new status suffix makes the missing date more noticeable.
- Fix: add `date` and `secondaryValue` to the label when they are present. This is backward
  compatible, since both are optional.

### 11. Remembered list URL outlives sign-out. Minor (copied from the asset baseline).
- `apps/mobile/src/features/liabilities/liability-list-memory.ts:5`
- Scenario: user A searches `Vietcombank` and signs out; user B signs in on the same tab. B's
  detail back-link and create-cancel go to `/holdings/liabilities?q=Vietcombank`. That leaks A's
  search term, but no data. `asset-list-memory.ts` has the same pattern.
- Fix: reset both memories when the session ends. This can be a follow-up shared with the asset
  feature.

## Edge cases checked, no defect

- **Legacy `outstandingBalance: 0.00`.** The form seeds `0` and blocks with `Nhập dư nợ lớn hơn 0.`,
  as the contract requires.
- **Legacy USD row with null rate.**
  - The total, the category amount and the share show as unavailable, never as 0.
  - `PartialState` deep-links to edit.
  - The detail shows `Bổ sung tỷ giá`.
- **Links change between preview and delete.** The loop catches `409 linked-records`, fetches the
  impact again and asks again, this time with `confirm=true`. A 404 during delete goes to
  `forgetDeletedLiability`.
- **Both dates fall in the window on the same day.** The payment is named first. Maturity before
  today wins over an overdue payment.
- **`dueWindowDays = 0`.** Only today counts as approaching.
- **The `RELATED` re-judge map.** It covers start→maturity/next, maturity→next, and the
  amount/frequency pair. Ticking maturity N/A re-judges `nextPaymentDate` against the cleared term.

## Unresolved questions

1. Should a VND liability accept fractional đồng (finding 5)? The server accepts it; the VND input
   control cannot type it.
2. Should a credit card or guarantee with every date and amount null show `Lịch đầy đủ` (success)?
   That is what happens today, because a null amount is read as `Không áp dụng`.

Status: DONE
