# Manual verification — catalog search alignment and asset symbol search (issue #100)

Date: 10/12/2026, Asia/Saigon. Plan:
[`phase-03-catalog-alignment-symbol.md`](../261210-1612-GH-29-cross-domain-search-filter/phase-03-catalog-alignment-symbol.md).
Scenarios (written before the code):
[`docs/manual-test-guide-search-filters.md`](../../docs/manual-test-guide-search-filters.md), sections
"Asset search by symbol" and "Trên app". Tester run:
[`tester-261210-1624-gh-100-catalog-ui-scenarios.md`](tester-261210-1624-gh-100-catalog-ui-scenarios.md).

## Result

The asset list `q` now also matches `symbol`. All nine API symbol and ownership cases (SY1–SY9) pass
over HTTP against PostgreSQL. All twelve app scenarios (UI1–UI12) pass on Tài sản, Công nợ and Dòng
tiền at 360px and 1440px: 66 rows passed, 0 failed, 7 not applicable. No unit or integration test was
added, on Product Owner direction.

| Gate | Result |
|---|---|
| `services/api` `clean verify` (JDK 25), including the `openapi.json` drift check | Green: 81 unit tests, 123 integration tests |
| `npm run api:generate` / `api:check` | Regenerated; the only change is the `q` description in `src/api/generated/openapi.ts` |
| `npm run typecheck`, `lint`, `format:check` | Green |
| `npm test` (existing suite) | 46 suites, 513 tests passed |

## Setup

- PostgreSQL `postgres:18.6-alpine3.24` in container `rikkaus-pg-gh100-catalogs` on port 5413; Flyway at
  v18, no new migration.
- API: the branch jar, `local` profile, port 8113, `API_ALLOWED_ORIGINS=http://localhost:8183`,
  `RIKKAUS_BOOTSTRAP_ADMIN_EMAILS=admin.local@example.com` (needed to invite the two test users,
  because sign-in is invitation-only).
- App: Expo web on port 8183 started with `--clear` after the last code edit,
  `EXPO_PUBLIC_DEV_SIGN_IN=local`. The tester confirmed the fresh bundle by the new asset search label.
- Users: `An Nguyễn` and `Bích Trần`, invited on the paid plan and accepted. Data as in the guide.
- Browser: Playwright with Chromium at 360×800 and 1440×900.

## API cases (as An unless stated)

| # | Request | Result |
|---|---|---|
| SY1 | `q=fpt` | Pass. `200`, only An's `Cổ phiếu FPT` (`FPT`) |
| SY2 | `q=e1vf` | Pass. `200`, only `Chứng chỉ quỹ E1VFVN30` |
| SY3 | `q=hpg` | Pass. `200`, only `Cổ phiếu Hòa Phát`, whose name holds no `hpg`: the symbol matched |
| SY4 | `q=HPG`, `q= hpg ` | Pass. Same record |
| SY5 | `q=hpg&category=BANK_ACCOUNT` | Pass. `200 []` |
| SY6 | `q=thao dien` | Pass. `Căn hộ Thảo Điền`, which has no symbol |
| SY7 | As Bích, `q=fpt` | Pass. Only Bích's `Cổ phiếu FPT`, id `c27a6968…` |
| SY8 | As An, `q=fpt` | Pass. Only An's, id `dacc97dc…`; never Bích's |
| SY9 | `q=fpt&sort=name` and no `sort` | Pass. Same single record |

The parameterless list still returns the five assets in the documented default order.

## App scenarios

Full table, observed text and URLs are in the tester report. Highlights:

- UI1–UI2: `thao dien`, `an tin` and `hoc phi` find their record without diacritics; `fpt` and `hpg`
  find the securities on Tài sản, and Bích sees only her own `Cổ phiếu FPT` (UI11).
- UI5: `Xóa từ khóa và bộ lọc` keeps `sort=name` (`Tên A–Z`) on Tài sản and Công nợ and keeps
  `month=2026-11` on Dòng tiền.
- UI6: titles `Không tìm thấy tài sản`, `Không tìm thấy công nợ`, `Không tìm thấy bản ghi thu chi`; each
  description quotes the query and ends with what is kept.
- UI7–UI9: reload, open-and-back, and browser back/forward keep the field in step with the address.
- UI10, UI12: the phone sheet stages and applies; no horizontal scroll at 360px.

Screenshots: [`assets-gh-100-catalogs/`](assets-gh-100-catalogs/) — for each catalog `results`, `chips`
and `no-results` at 360 and 1440, `sheet` at 360, plus `assets-symbol-fpt-*` and
`assets-bich-fpt-1440`. The three `*-no-results-360` shots were retaken scrolled to the empty state,
because the first ones stopped above it.

## Deviations fixed

| Where | Before | After |
|---|---|---|
| Tài sản search label | `Tìm theo tên, tổ chức hoặc ghi chú` | `Tìm theo tên, mã, tổ chức hoặc ghi chú` |
| Dòng tiền no-results title | `Không có kết quả phù hợp` | `Không tìm thấy bản ghi thu chi` |
| No-results description, all three | Tài sản and Công nợ never said what was kept; Dòng tiền said it only with no query, and always named the keyword even when there was none | Every description ends with exactly what is kept: `Từ khóa…`, `Bộ lọc…`, `Từ khóa và bộ lọc đang được giữ.`; Dòng tiền always leads with `Tháng` |
| Tài sản and Công nợ search field | Did not follow the address on browser back/forward (Dòng tiền already did) | Same pattern as Dòng tiền: an address change from outside the field updates it |
| Công nợ total caption | `N công nợ khớp tìm kiếm hoặc bộ lọc` whatever was active | Names the active narrowing, like Tài sản: `khớp tìm kiếm`, `khớp bộ lọc`, `khớp tìm kiếm và bộ lọc` |
| API contract | `q` of assets read name, institution, notes | Also `symbol`; OpenAPI, generated client and `docs/api-contract-conventions.md` updated |

## Kept on purpose

- Dòng tiền has no sort control and its sheet is titled `Bộ lọc cơ bản`, with the phone button `Bộ lọc`;
  Tài sản and Công nợ use `Bộ lọc và sắp xếp`. The cash-flow list has a single fixed order.
- Dòng tiền's `Loại` segment is a filter but not a chip: it is always visible, and
  `Xóa từ khóa và bộ lọc` resets it to `Tất cả`; `Xoá tất cả bộ lọc` on the chip row clears only the chips.
- Dòng tiền searches notes only (PO decision of 10/12/2026); categories are reached through the filter.
- Search writes replace the history entry instead of pushing one (all three screens, via
  `router.setParams`), so Back leaves the catalog rather than undoing each keystroke.

## Findings outside this change

- **Focus after clearing (primitive).** Pressing `Xóa từ khóa và bộ lọc` removes the empty state with the
  button, so focus falls to `document.body` on all three screens. Fixing it needs `FilterBar` or
  `SearchField` in `components/**` to expose focus; not changed here.
- **Spelling in the primitive.** `FilterBar` labels its clear control `Xoá tất cả bộ lọc` (`Xoá`) while
  the screens use `Xóa`. Owned by `components/**`.
- **Sign-in console 400.** One `POST /api/v1/auth/refresh` → 400 per new browser context, during sign-in
  before any session exists. Not a catalog request and unrelated to this change; not investigated.

## Clean-up

The API, Expo web server and the `rikkaus-pg-gh100-catalogs` container were stopped and removed after
the run.

## Unresolved questions

- Should Back step through search changes (push instead of replace)? It would change all four catalogs.
- Where should focus land after `Xóa từ khóa và bộ lọc` — the search field? Needs a primitive change.
