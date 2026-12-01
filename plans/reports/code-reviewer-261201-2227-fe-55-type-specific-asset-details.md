# Code review: #55 type-specific asset details (uncommitted worktree changes)

## Scope
- Files: `apps/mobile/src/features/assets/` asset-catalog.ts, asset-detail-screen.tsx, asset-edit-screen.tsx, asset-form-model.ts, asset-form.tsx, asset-schema.ts, asset-screen-parts.tsx, plus new asset-detail-fields.tsx and asset-type-details-card.tsx
- LOC: about +228/-57 tracked, plus about 215 new
- Focus: correctness against the decided matrix, PUT round-trip, contract limits, display, React state, how hard #58 will be to rebase
- Checks run: `tsc --noEmit` exit 0; `eslint src/features/assets` clean; `prettier --check` clean. No tests run because none are wanted.

## Overall assessment
The core is sound. The PUT body now sends back every stored member from form state: name, liquidity, purchase value and date, institution, notes, quantity and all four instrument fields. Every detail field holding a stored value is shown, so the edit form cannot drop one it does not render. On create, the detail fields start empty and only the matrix fields render, so a hidden field never sends a value the API refuses. Validation matches the contract: symbol ≤32; quantity >0 with 13+6 digits; unit prices ≥0 with 13+6 digits; rate 0–100 with ≤4 decimals. The `must not be set` server copy sits before the `negative` match, so the two cannot collide. The rate displays as `5,8%`, the same format the design reference uses.

There are no Critical or High findings. One Medium state bug contradicts its own code comment.

## Critical
None.

## High
None.

## Medium

### M1. Detail visibility follows the live `initialValues` prop, not the values the form opened with
- `apps/mobile/src/features/assets/asset-form.tsx:119-121` (`detailFields = detailFieldsFor(initialValues.category, initialValues)`), fed by `asset-edit-screen.tsx:52` (`initialValues={assetToFormValues(asset)}`, rebuilt on every render from `query.data`).
- The comment says the fields are "judged on the opening values". In fact `values` is frozen in `useState`, while `detailFields` is recomputed from whatever the query cache holds now. The two can drift apart.
- Failure scenario: a `OTHER_ASSET` "Vàng SJC" holds `symbol = "SJC"`. That field is off-matrix and visible only because it is stored. The user opens Sửa thông tin in tab A, and in tab B clears the symbol and saves. Back in tab A, TanStack's focus refetch replaces `query.data`, so `initialValues.symbol` becomes `''`. The symbol field then disappears and the omission note "Không hiển thị trường công cụ" takes its place, with no clear button. `values.symbol` is still `"SJC"`, and `toUpdateBody` sends it on the next save. A value the user cannot see or remove is written back. That breaks the stated invariant in `optionalMembers` ("sending every non-empty detail sends exactly what the user sees").
- Fix: freeze the set at mount, and never hide a field that still holds a value:
  ```ts
  const [openedWith] = useState(initialValues);
  const detailFields =
    openedWith.category === ''
      ? []
      : visibleDetailFields(openedWith.category, (f) => openedWith[f].trim() !== '' || values[f].trim() !== '');
  ```
  Keeping `values[f]` in the predicate is cheap insurance: whatever the body sends is always on screen. A field the user empties stays visible because `openedWith` still holds its value.

## Low

### L1. An untouched stored detail can now block saving an unrelated edit
- `asset-form-model.ts:245-255` (unit prices) and `asset-form-model.ts:232-240` (quantity), checked on submit by `validateAssetForm`.
- The API accepts 13+6 digits, up to 19 significant digits. The form refuses more than 15 (`tooPrecise`). Before this change, instrument fields bypassed form validation and were passed straight through from `asset.instrument`.
- Failure scenario: a stored `costPerUnit = 1234567890.123456` has 16 significant digits but is valid for the API. Renaming the asset fails with "Giá trị có quá nhiều chữ số…" on a price the user never touched. The same was already true of quantity.
- Values like this are unrealistic for unit prices in the VND/USD market, so the risk is low. If it matters, skip the precision gate for a field whose value equals the opened value, or document the limit. Leaving it as is avoids sending a silently rounded number, which is the safer failure.

### L2. The "Để trống toàn bộ chi tiết" button disappears as soon as it is used
- `asset-detail-fields.tsx:69,110-116`.
- The button renders only while a visible detail holds a value. Pressing it empties every field, the button unmounts, and keyboard or screen-reader focus is left on nothing.
- The design reference (`docs/type-specific-asset-details-review.html:431`) keeps it in a toolbar at all times.
- Fix: always render it while `fields.length > 0`, disabled when `!hasAny`. Otherwise, move focus to the first detail field after clearing.

### L3. A card that is not in the design appears for matrix categories with nothing provided
- `asset-type-details-card.tsx:48-60`.
- For LISTED_SECURITIES, BOND, INVESTMENT_FUND and TERM_DEPOSIT with no details, the detail screen still shows a "Chi tiết theo loại" card. It holds "Chưa có chi tiết tùy chọn. Có thể bổ sung bằng Sửa thông tin." and the manual note.
- The issue says the detail screen "shows only provided details", and the design reference defines no empty state for it.
- Product Owner question: should the card disappear (`if (provided.length === 0) return null;`), or is the hint wanted?

### L4. Legacy off-matrix quantity shows copy written for securities
- `asset-detail-fields.tsx:16,92-94`.
- A REAL_ESTATE asset whose quantity was entered in the old common form now opens a "Chi tiết theo loại" section containing only Số lượng. It carries the helper "Số cổ phần, đơn vị hoặc chứng chỉ…" and the note "Giá trị hiện tại không được tính từ số lượng hoặc đơn giá."
- The data is handled correctly; only the copy is slightly wrong. Optional: show the manual note only when a unit-price field is visible.

### L5. `CATEGORY_DETAIL_OMISSION` uses `''` as a sentinel, so its fallback never runs
- `asset-catalog.ts:174-186`, `asset-detail-fields.tsx:62`.
- The `''` entries belong to categories that always show at least one field, so the `|| 'Thông tin chung đã đủ…'` fallback can never be reached.
- Fix: type the map as `Partial<Record<AssetCategory, string>>` and drop the empty entries, or drop the fallback.

### L6. Symbol length is counted differently on the client and the server
- `asset-form-model.ts:241-244`.
- The client counts code points (`[...s]`); Java `@Size` counts UTF-16 units. A symbol containing emoji or other astral characters can pass the client and then fail with the generic "vượt quá giới hạn cho phép".
- This is negligible for tickers. Fix only if it is trivial: use `.length`.

## Rebase impact on #58 (valuation history)
I inspected the live `fe-58-valuation-history-e1c925` worktree read-only. It has not touched `asset-detail-screen.tsx` yet. It does edit three files #55 also edits:
- `asset-form-model.ts`: #58 adds `validateAmount` after `isPositive` and rewrites the `currentValue` case. #55's hunks are in the interface, labels, field order, limits, empty form, `assetToFormValues`, the new `symbol`/price/rate cases after `quantity`, and the body builders. The hunks do not overlap, so a clean auto-merge is likely.
- `asset-schema.ts`: #58 changes `ValuationRecord`/`toValuation`; #55 changes `InstrumentFields`/`toAsset`. Separate regions.
- `asset-screen-parts.tsx`: #58 extracts `UnavailableTarget` above `DetailRow`. #55 adds `radius` to the tokens import, adds `ManualNote` below `DetailRow`, and adds a `note` style. These should merge cleanly. Each side adds an export, so whichever branch lands second keeps both.
- `asset-detail-screen.tsx`: #55's footprint is small. It drops `formatDecimal` from the `@/money` import, adds one import line, deletes the quantity row and inserts `<AssetTypeDetailsCard asset={asset} />` directly above `<CardShell testID="asset-detail-continuity">`. If #58 replaces or extends the continuity card, that one-line insertion is the only likely conflict, and it is trivial. If #58 needs `formatDecimal` here, it must re-add the import.

## Verified correct (for risk calibration)
- PUT round-trip: `toUpdateBody(values)` (`asset-form-model.ts:350-356`) covers every optional member in `UpdateAssetMetadataRequest`. The edit form seeds all of them in `assetToFormValues`. The `0` cost and price values survive the round trip as `'0'` → `0`.
- A hidden field never carries a value, as long as `initialValues` stays stable (see M1): create starts empty, and on edit every stored non-empty field is visible.
- The client matrix is a subset of the API matrix (`AssetService.java:317-327`). INVESTMENT_FUND correctly has no rate, and TERM_DEPOSIT has only the rate.
- `fromApiValue` reads the instrument numbers as decimals. Display uses `formatDecimal` with 6 decimals, trailing zeros trimmed, plus the currency unit, and `formatPercent(v, 4)`, for example `5,8%`.
- `FIELD_ORDER` now follows the visual order (details before "Thông tin tùy chọn").
- `readServerErrors` maps the new field names, because they are in `FIELD_LABELS`.
- The removed `renderCategoryFields` prop and the old `toUpdateBody(values, asset)` signature have no remaining callers. The `asset-meta-quantity` testID has no references in e2e tests or `__tests__`.

## Recommended actions
1. Fix M1: freeze the detail-field set at mount and include any non-empty current value.
2. Fix L2: keep the clear button rendered, or manage focus after clearing.
3. Ask the Product Owner about L3.
4. L1, L4, L5 and L6 are optional.

## Metrics
- Type check: pass (tsc exit 0)
- Lint: 0 issues in `src/features/assets`
- Prettier: clean
- Tests: none added, per the instruction; this is a manual-verification gap

## Unresolved questions
- L3: should the detail screen hide the "Chi tiết theo loại" card entirely when a matrix category has no details?

Status: DONE_WITH_CONCERNS
Summary: The PUT round-trip, matrix gating and contract validation are correct. One Medium state bug: detail visibility tracks the live query data instead of the values the form opened with, so after a refetch a field can be hidden while its value is still sent.
