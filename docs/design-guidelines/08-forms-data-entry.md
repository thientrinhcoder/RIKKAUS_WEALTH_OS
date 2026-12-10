<!-- Part of the design guideline. Index and loading rules: ../design-guidelines.md -->

## 8. Forms and data entry

- Use a short common form first; type-specific details are collapsed until relevant.
- Keep labels permanently visible. Place units and currency adjacent to values, not only in
  placeholders.
- Validate on blur and again on submit. Show cause and recovery directly below the field. Do not
  validate while the user is still typing in an amount, number, or date field, because a partially
  entered value is not yet a wrong value; these fields validate on blur only. Fields whose format is
  fixed and short, such as a selection, may validate on change.
- Focus the first invalid field after submission and provide an accessible error summary when
  several fields fail.
- Mark required fields explicitly; group related fields semantically and visually.
- Show loading on the submitting action, prevent duplicate submission, and confirm success.
- Warn before dismissing a form with unsaved changes.
- Never preselect a financially meaningful answer merely to shorten the form.
- Dates use a Vietnamese-friendly display while preserving an unambiguous stored value.
- Negative values are accepted only where the product contract explicitly permits them.
- Read-only and disabled are different states and must not share an appearance. Read-only presents a
  real value the user may read, select, and copy but not change in this context; it keeps ordinary
  text contrast and is exposed as read-only to assistive technology. Disabled presents a control
  that is not currently usable, uses native disabled semantics, and shows the reason nearby when it
  is not self-evident.

Each control kind declares the keyboard and picker it opens, so a number is never typed on a prose
keyboard:

| Control | Keyboard or picker | Notes |
|---|---|---|
| Text | Default text | Sentence capitalisation; autocorrect off for codes and identifiers |
| Currency | Numeric, digits and grouping separator only | No minus key unless the field permits negatives; unit is adjacent to the field, not in the placeholder |
| Number | Decimal numeric | Decimal separator follows the Vietnamese locale |
| Date | Platform date picker with typed entry as an alternative | Vietnamese-friendly display, unambiguous stored value |
| Select | Platform picker or sheet, never a free-text field | Current selection is announced as the control's value |
| Search | Text with a search return key | Clear affordance inside the field; see the discovery controls below |
| Textarea | Multi-line text | Grows with content; never a fixed single-line height |

### 8.1 Search, filter, and discovery controls

Search and filter are shared discovery controls, not per-screen features. Every catalog that
searches or filters uses the same behaviour so the interaction is learned once.

- Search filters the list already on screen and never navigates to a separate results screen.
- Search applies as the user types, debounced at roughly 250–300ms, with no minimum query length
  and no explicit submit required. The return key only dismisses the keyboard.
- A search field with content shows a clear control that restores the unfiltered list, is part of
  the field's accessible name, and meets the minimum touch target.
- While a query is applied, the view states how many records match and keeps the query visible.
  A search that matches nothing uses the empty state anatomy in section 11.1: it names the query,
  explains that no record matches it, and offers clearing the query as the next action. It never
  shows the create-record action as the only way out of a search with no match.
- Filters are additive and always visible as applied filters with a count, each individually
  removable, plus one control that clears all of them at once.
- Below 768px, filters open in a bottom sheet. The sheet stages changes and applies them on an
  explicit apply action, so a filter is never applied while the sheet still covers the result.
  Dismissing the sheet discards staged changes and leaves the applied filters untouched.
- At 768px and above, filters may sit inline beside or above the list and apply immediately,
  because the result stays visible while the control changes.
- Search and filter state is held by the caller and passed in. The shared controls own no query
  or filter state of their own, and they encode no field names, categories, or domain vocabulary.

Tabs and segmented controls look similar and are not interchangeable:

- Use tabs to switch between sibling sections of a screen that each have their own content and
  their own scroll position, such as a record's detail and its history.
- Use a segmented control to change how one single set of content is presented or narrowed, such
  as the period of a cash-flow view. A segmented control is a filter, so it follows the filter
  rules above.
- Neither is used for primary navigation; section 6.1 owns that.

### 8.2 Search and basic filters across catalogs

Added for MVP 1D (design #99, feature #29). Section 8.1 sets the behaviour of the shared controls;
this section fixes what each of the four catalogs searches, filters and sorts, and the copy and
focus rules they share. The review board is
[`search-basic-filters-review.html`](../search-basic-filters-review.html). The API side is the
"Search & basic filters" section of [`api-contract-conventions.md`](../api-contract-conventions.md).
Product Owner decisions of 2026-12-10: search stays accent-insensitive, the asset search also reads
the security code (`symbol`), cash-flow search reads notes only, and the goal status filter runs on
the client.

#### Catalog matrix

| Catalog | Search field label | `q` reads | Filters | Sort (default first) |
|---|---|---|---|---|
| `Tài sản` | `Tìm theo tên, mã, tổ chức hoặc ghi chú` | name, symbol, institution, notes | `Danh mục`, `Tiền tệ`, `Thanh khoản` | `Ngày định giá mới nhất`, `Ngày định giá cũ nhất`, `Tên A–Z`, `Tên Z–A` |
| `Công nợ` | `Tìm theo tên hoặc ghi chú` | name, notes | `Danh mục`, `Tiền tệ` | `Thanh toán tiếp theo sớm nhất`, `Thanh toán tiếp theo muộn nhất`, `Tên A–Z`, `Tên Z–A` |
| `Dòng tiền` | `Tìm theo ghi chú` | notes | `Thu nhập / Chi phí` segment, `Thời điểm`, `Danh mục`, `Tiền tệ`; the month stays in the period control | None: newest effective date first |
| `Mục tiêu` | `Tìm theo tên mục tiêu` | name | `Loại mục tiêu`; status segment `Tất cả / Đúng kế hoạch / Có rủi ro / Chậm kế hoạch` | `Ngày đích gần nhất`, `Ngày đích xa nhất`, `Tên A–Z`, `Tên Z–A` |

- The label names every field the search reads, so a user never wonders why a word they can see on
  a row does not match. A cash-flow row's title is its category, which the search does not read;
  categories are narrowed with the `Danh mục` filter.
- Search ignores case and Vietnamese diacritics: `thao dien` finds `Căn hộ Thảo Điền`, `fpt` finds
  `Cổ phiếu FPT` by its code. Leading and trailing spaces are ignored, and an empty field is no
  search. The field accepts at most 120 characters, the API limit.
- The goal status segment filters the projections already loaded on the screen; the server does not
  filter by status. A goal without a projection, or whose projection failed, appears only under
  `Tất cả`.
- Values of different filters must all match; one filter holds one value in the MVP.

#### Result order

Results follow the selected sort and nothing else. There is no relevance ranking: a record that
matches by name is not lifted above one that matches by notes, so the order the user chose stays
predictable while they type. The asset catalog keeps its category groups and subtotals, shows only
groups that still have a match, and applies the sort inside each group. The cash-flow catalog keeps
its split between entries that occur in the viewed month and those that do not.

#### State, reset and what is kept

- Search, filters, status and sort live in the URL; a default value is left out of it. Returning
  from a record's detail, reloading or opening a shared link restores the same view. An unknown
  value in the URL is ignored, not reported.
- Each applied filter is a removable chip named `{Bộ lọc}: {giá trị}`, for example
  `Danh mục: Chứng khoán niêm yết`. Segments (`Thu nhập / Chi phí`, goal status) stay visible in
  place and are not repeated as chips. Sort is a view setting, never a chip.
- The chip row's `Xóa tất cả bộ lọc` removes every filter chip and keeps the search text, segments
  and sort.
- `Xóa từ khóa và bộ lọc`, the action of a search with no match, clears the search text, every
  filter and every segment, and keeps the sort and, in `Dòng tiền`, the viewed month.
- On phones the filter button reads `Bộ lọc và sắp xếp` when the sheet also holds sort, `Bộ lọc`
  otherwise, and `Bộ lọc ({n})` while n filters are applied. The sheet takes the same title as the
  button that opens it.

#### Copy

| State | Title | Body | Action |
|---|---|---|---|
| Match count | — | `{n} {danh từ} khớp tìm kiếm`, `… khớp bộ lọc` or `… khớp tìm kiếm và bộ lọc`; without a query or filter, `{n} {danh từ}` | — |
| No match | `Không tìm thấy tài sản`, `Không tìm thấy công nợ`, `Không tìm thấy bản ghi dòng tiền`, `Không tìm thấy mục tiêu` | `Không có {danh từ} nào khớp với “{từ khóa}” và bộ lọc hiện tại.` Name only what is applied. In `Dòng tiền`, add `Ô tìm chỉ đọc ghi chú; để lọc theo danh mục, dùng Bộ lọc.` | `Xóa từ khóa và bộ lọc` |
| Empty catalog | The catalog's existing empty title, such as `Chưa có tài sản` | The catalog's existing body | The create action, such as `Thêm tài sản`; the search bar is hidden because there is nothing to search |
| Loading | — | Skeleton under `Đang tải`, with the search field and chips still showing what was asked | — |
| Request error | `Không thể tải danh mục {tên}` | Names what is preserved: `Từ khóa và bộ lọc hiện tại được giữ nguyên.` | `Thử lại`, `Quay lại Tổng quan` |
| Refetch failed, old list shown | `Không thể cập nhật danh mục {tên}` | `Danh sách bên dưới là dữ liệu đã tải trước đó và có thể chưa phải mới nhất.` | `Thử lại` |

`{tên}` is `tài sản`, `công nợ` or `dòng tiền`; the goal screen keeps its existing
`Không thể tải danh sách mục tiêu` and `Không thể cập nhật danh sách mục tiêu`.

The no-match state never offers the create action as its only way out (section 8.1); the empty
catalog never offers clearing, since nothing is applied.

#### Phone, tablet and desktop

- Below 768px the search field and the filter button sit above the list; chips wrap under them.
  Filters and sort open in the bottom sheet, staged until `Áp dụng`; `Hủy`, the backdrop, Escape
  and back discard the staged change. Segments stay on the screen, not in the sheet.
  A four-option segment such as the goal status wraps to two rows of two at 360px rather than
  scroll sideways or shorten its labels.
- From 768px the filters and sort sit inline under the search field as selects and apply at once.
  The chip row still shows what is applied, so a filtered view reads the same at every width.
- At 1024px and above the bar keeps the 720px content width of section 5.3; the selects wrap to a
  second row rather than shrink below a readable label.

#### Accessibility

- The search field's accessible name is its visible label. Its clear control is named
  `Xóa từ khóa tìm kiếm` and is at least 44×44pt.
- The match count is a polite live region, announced once after the debounce settles, not on every
  keystroke. While a new result is on its way the list region is marked busy and the old result
  stays readable.
- Each chip's remove control is named `Bỏ bộ lọc {nhãn chip}`.
- Focus after a reset never falls to the page body: removing a chip moves focus to the next chip,
  or to the filter button (inline: the first select) when it was the last; `Xóa tất cả bộ lọc` and
  `Xóa từ khóa và bộ lọc` move focus to the search field. Closing the sheet returns focus to the
  filter button.
- Segments are a group of toggle buttons with the selected one marked as pressed; the status
  segment uses text labels, never colour alone.

Out of scope: saved searches, a query builder, search across catalogs, multi-value filter controls
and amount sorting (amounts mix VND and USD).
