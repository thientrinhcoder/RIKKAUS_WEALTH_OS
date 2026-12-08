/**
 * The catalog URL the user last looked at — month, search and filters included — so the detail's
 * back control returns to the same narrowed list even when reached through a create or an edit.
 */
let lastListHref = '/cash-flow';

export function rememberCashFlowListHref(href: string): void {
  lastListHref = href;
}

export function cashFlowListHref(): string {
  return lastListHref;
}
