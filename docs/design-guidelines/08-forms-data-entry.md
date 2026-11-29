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
