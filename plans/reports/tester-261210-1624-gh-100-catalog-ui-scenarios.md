# GH-100 catalog UI scenarios UI1-UI12 (web, local API)

**Outcome:** All 12 scenarios pass on the three catalog screens at 1440px and 360px, with no
defects that block the contract. Every expected string, URL, chip, count, sort or month check
matched the brief. Three points need a decision or a look from the product owner: browser Back
does not step through search changes (UI9), focus is lost after `Xóa từ khóa và bộ lọc` (UI5,
UI6), and the console shows one HTTP 400 on sign-in (not a catalog request). Details are below.

- Bundle: fresh. The asset search field shows `Tìm theo tên, mã, tổ chức hoặc ghi chú`.
- Environment: API `http://localhost:8113` (local profile), Expo web `http://localhost:8183`,
  Playwright 1.65.1 from the app's dependencies, Chromium from the shared cache. Both services were
  left running. The browser is closed.
- Accounts: `an.nguyen@example.com` (An) and `bich.tran@example.com` (Bích), both through the
  development sign-in.
- Totals for the final run: 66 passed, 0 failed, 7 N/A (73 rows). Each row is one scenario on one
  catalog at one width.
- Screenshots: `<worktree>/plans/reports/assets-gh-100-catalogs/`, named `<catalog>-<state>-<width>.png`.

Driver scripts and raw results stay in the scratchpad, not in the repository:
`/private/tmp/claude-501/s/220546256425/scratchpad/ui/run-scenarios.js`,
`/private/tmp/claude-501/s/220546256425/scratchpad/ui/results.json`.

## Results by scenario

Pass/Fail is shown for 1440 / 360. "N/A" means the row does not apply to that screen or width.
Observed values are from the final run. Text is quoted as the page renders it, with case
preserved (the buttons are displayed in uppercase by CSS).

| # | Scenario | Tài sản (1440 / 360) | Công nợ (1440 / 360) | Dòng tiền (1440 / 360) |
|---|---|---|---|---|
| UI1 | Search without diacritics | Pass / Pass. `thao dien` gives `/holdings?q=thao%20dien`, `1 bản ghi khớp`, one row `Căn hộ Thảo Điền` | Pass / Pass. `an tin` gives `/holdings/liabilities?q=an%20tin`, `1 bản ghi khớp`, one row `Thẻ tín dụng An Tín` | Pass / Pass. `hoc phi` gives `/cash-flow?q=hoc%20phi`, `1 bản ghi khớp`, one row `Học phí học kỳ 1 trường Quốc tế Á Châu` |
| UI2 | Symbol match, `fpt` then `hpg` | Pass / Pass. `fpt` gives one row `Cổ phiếu FPT`, `hpg` gives one row `Cổ phiếu Hòa Phát` | N/A | N/A |
| UI3 | Two filters, chips and count | Pass / Pass. `Danh mục: Bất động sản` gives 5 to 1 rows, then `Tiền tệ: VND` gives 2 chips, phone button `Bộ lọc (2)` | Pass / Pass. `Danh mục: Dư nợ thẻ tín dụng` gives 2 to 1 rows, then `Tiền tệ: VND`, phone button `Bộ lọc (2)` | Pass / Pass. `Danh mục: Giáo dục` gives 2 to 1 rows, then `Tiền tệ: VND`, phone button `Bộ lọc (2)` |
| UI4 | Remove one chip | Pass / Pass. URL `?currency=VND`, one chip left, rows 1 to 5, phone button `Bộ lọc (1)` | Pass / Pass. URL `?currency=VND`, rows 1 to 2 | Pass / Pass. URL `?currency=VND`, rows 1 to 2 |
| UI5 | Clear from no-results keeps sort or month | Pass / Pass. URL `?sort=name`, control `Tên A–Z`, search empty | Pass / Pass. URL `?sort=name`, control `Tên A–Z`, search empty | Pass / Pass. URL `?month=2026-11`, control `Tháng 11/2026`, search empty |
| UI6 | No results with `zzz khong co` | Pass / Pass. Title `Không tìm thấy tài sản`, description `Không có tài sản nào khớp với “zzz khong co”. Từ khóa đang được giữ.`, button `Xóa từ khóa và bộ lọc`. With a filter: `…và bộ lọc hiện tại. Từ khóa và bộ lọc đang được giữ.` | Pass / Pass. Title `Không tìm thấy công nợ`, same pattern as Tài sản | Pass / Pass. Title `Không tìm thấy bản ghi thu chi`, description `Không có bản ghi nào có ghi chú khớp với “zzz khong co”. Tháng và từ khóa đang được giữ.`. With a filter: `Tháng, từ khóa và bộ lọc đang được giữ.` |
| UI7 | Reload keeps URL state | Pass / Pass. Same URL, chip, one row and field text after reload | Pass / Pass. Same URL, chip, one row and field text after reload | Pass / Pass. Same URL, chip, one row and field text after reload |
| UI8 | Open record, then Back | Pass / Pass. Opened `/holdings/<id>`, Back restored URL, chip, row and field | Pass / Pass. Opened `/holdings/liabilities/<id>`, Back restored state | Pass / Pass. Opened `/cash-flow/entries/<id>`, Back restored state |
| UI9 | Back, then Forward follow the address | Pass / Pass. Field matches the query of the shown address at each step (see note A) | Pass / Pass. Same as Tài sản | Pass / Pass. Same as Tài sản |
| UI10 | Phone sheet: dismiss, then apply | N/A (desktop has no sheet) | N/A | N/A |
| UI10 | (360 only) | Pass. Sheet title `Bộ lọc và sắp xếp`. Dismiss changes nothing. Reopened category shows `Tất cả danh mục`. Apply gives chip and `Bộ lọc (1)` | Pass. Sheet title `Bộ lọc và sắp xếp`, same behavior | Pass. Sheet title `Bộ lọc cơ bản`, dismiss changes nothing, apply gives chip and `Bộ lọc (1)` |
| UI11 | Bích searches `fpt` | Pass (1440 only). One row `Cổ phiếu FPT`, row id differs from An's | N/A | N/A |
| UI12 | Layout per width | Pass / Pass. 360: sheet button, no inline filters, scrollWidth 360 equal to innerWidth 360. 1440: inline filters, no sheet, one pick applies at once | Pass / Pass. Same as Tài sản. Button text `Bộ lọc và sắp xếp` | Pass / Pass. Same, button text `Bộ lọc` (no sort on this screen) |

Note on UI12 at 360: the scenario run reported the sheet title as null for all three catalogs. That was
a harness timing error: the title was read after the sheet had closed. A focused probe read the title
while the sheet was open, and it matched the contract for all three screens (`Bộ lọc và sắp xếp`,
`Bộ lọc và sắp xếp`, `Bộ lọc cơ bản`). UI12 is therefore counted as a pass.

### Screenshots

Each catalog has results, chips, no-results at 360 and 1440, plus the sheet at 360.

- Tài sản: `assets-results-1440.png`, `assets-results-360.png`, `assets-chips-1440.png`,
  `assets-chips-360.png`, `assets-no-results-1440.png`, `assets-no-results-360.png`,
  `assets-sheet-360.png`, `assets-symbol-fpt-1440.png`, `assets-symbol-fpt-360.png`,
  `assets-bich-fpt-1440.png`
- Công nợ: `liabilities-results-1440.png`, `liabilities-results-360.png`,
  `liabilities-chips-1440.png`, `liabilities-chips-360.png`, `liabilities-no-results-1440.png`,
  `liabilities-no-results-360.png`, `liabilities-sheet-360.png`
- Dòng tiền: `cash-flow-results-1440.png`, `cash-flow-results-360.png`,
  `cash-flow-chips-1440.png`, `cash-flow-chips-360.png`, `cash-flow-no-results-1440.png`,
  `cash-flow-no-results-360.png`, `cash-flow-sheet-360.png`

I opened `assets-sheet-360.png` and `assets-no-results-360.png` to confirm they show the states they
are named for. They do.

## Observations and defects

No scenario failed against the contract. The items below are for review.

- **A. Browser Back does not undo search changes (UI9).** Typing a query or changing a filter replaces
  the current history entry. In a run where I typed `fpt` then `hpg`, one Back did not return to
  `q=fpt`. It returned to the URL from before the catalog was opened. The field still matched the
  address each time, so the scenario's stated expectation holds. Whether Back should step through
  query changes is a product decision. Reproduce: open `/holdings`, type `fpt`, type `hpg`, press Back.
- **B. Focus is lost after `Xóa từ khóa và bộ lọc` (UI5, UI6).** In all six cases (3 catalogs × 2
  widths), `document.activeElement` is `document.body` right after the press. The button leaves the
  DOM when results return, so keyboard focus has no target. I did not change any source. Note only.
- **C. One HTTP 400 on sign-in.** The console shows `Failed to load resource: 400` three times, once
  per browser context. The failing request is `POST http://localhost:8113/api/v1/auth/refresh`. It
  happens during sign-in and first load, not on any catalog request. I did not check whether this
  response is expected for a signed-out boot.
- **D. Seed data differs from the guide.** The guide says "the four securities above" but names three
  (`Cổ phiếu FPT`, `Chứng chỉ quỹ E1VFVN30`, `Cổ phiếu Hòa Phát`). An has 5 assets in total, with the
  condo and the bank account. The counts in this report come from the live data.
- **E. Zero-state button label differs by screen.** Tài sản and Công nợ show `Bộ lọc và sắp xếp` with
  no filters, and Dòng tiền shows `Bộ lọc`. This matches the code, since Dòng tiền has no sort. The
  brief does not specify a zero-state label.

## Harness notes

Three earlier runs had harness bugs of mine: uppercase CSS labels and icon glyphs did not match the
expected strings, some combinations produced no rows to click, and reads taken too early returned
stale list counts. I fixed those, and the final run reflects the fixed harness. No source file was
edited, and no unit or integration tests were written.

## Unresolved questions

1. Should browser Back step through search and filter changes (observation A), or is replacing the
   history entry intended?
2. Where should focus go after `Xóa từ khóa và bộ lọc` (observation B)?
3. Is the `POST /api/v1/auth/refresh` 400 on sign-in expected (observation C)?
4. Should the guide's seed description be corrected to the actual asset list (observation D)?
5. Does Dòng tiền's search match the entry name, the note, or both? The label says "Tìm theo ghi chú".
   The run matched `hoc phi` against `Học phí học kỳ 1…`, but I did not check which field matched.
