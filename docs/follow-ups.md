# Follow-ups

Known product or UX gaps that were deliberately deferred, each with the trigger that should
reopen it. Remove an entry once it ships, and link the change that closed it.

## Typed "." in USD amount fields

- **Recorded:** 2026-11-29, during the Epic 1 private-banking design refresh.
- **Trigger:** the first production form that takes a USD amount through `CurrencyField` with
  `currencyInputOptions('USD')`.
- **Triggered:** 2026-11-29 by the asset create form (issue #52), whose `Giá trị hiện tại` and
  `Giá mua hoặc giá vốn` take USD when the asset's currency is USD. The behavior below ships
  unchanged until the decision is made.
- **Current behavior** (`apps/mobile/src/components/form/fields/currency-field.tsx`):
  - Typing `1.250,50` shows `1.250,50 USD` and submits `1250.50`.
  - Pasting `1250.50` submits `1250.50`: a single change that adds several characters, has no
    comma and ends in "." plus at most two digits is read as a decimal mark.
  - Typing `12.5` key by key gives `125`, because a typed "." stays a Vietnamese grouping mark.
- **Why it matters:** the iPhone `decimal-pad` keyboard in a US region shows "." and no ",", so
  that user cannot enter cents at all.
- **Decision needed when triggered:** either show an inline error in the field (for example
  `Dùng dấu phẩy cho phần thập phân, ví dụ 12,50`) or accept a typed "." as the decimal mark for
  USD. Choose with the Product Owner, then update section 8 of the
  [design guideline](design-guidelines/08-forms-data-entry.md) and
  [`component-usage.md`](component-usage.md).

## Form kit gaps found by the asset catalog

- **Recorded:** 2026-11-29, during the asset catalog frontend (issue #52). None blocks the
  catalog; each belongs to the MVP 0 kit (#116 inputs, #117 rows, #119 overlays).
- **Trigger:** the next form or catalog screen that hits the same gap, or a kit revision.
- **`DateField` drops partially typed text.** Typing `12/0` and then causing any re-render of the
  parent (for example blur showing an error) clears the field, because the control renders
  `formatVietnameseDate(value)` and a partial date has no stored value. The parse error itself is
  shown correctly on blur.
- **`FormShell` cannot move focus to the first invalid field.** It calls `onFocusField(name)`, but
  no field exposes a ref, so a caller has nothing to focus. Section 8 requires the focus move; the
  error summary is shown.
- **`RecordRow` has no slot for the category icon** that the asset catalog design (#51) draws
  beside each row. The icon is decorative and hidden from assistive technology, so the rows ship
  without it rather than fork the row.
- **Leaving a dirty form through the navigation bar skips the unsaved-changes warning.** The form's
  own `Hủy` raises `UnsavedChangesDialog`; the bottom bar, rail and sidebar navigate directly.
  Section 8 asks for a warning before any dismissal.
