# Follow-ups

Known product or UX gaps that were deliberately deferred, each with the trigger that should
reopen it. Remove an entry once it ships, and link the change that closed it.

## Typed "." in USD amount fields

- **Recorded:** 2026-11-29, during the Epic 1 private-banking design refresh.
- **Trigger:** the first production form that takes a USD amount through `CurrencyField` with
  `currencyInputOptions('USD')`. Today every production money form is VND, where whole đồng is
  entered and "." is only ever a grouping mark, so nothing is affected yet.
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
