/**
 * The liability list URL the user last looked at, search and filters included, so the detail's
 * back control returns to the same narrowed list even when reached through a create or an edit.
 */
let lastListHref = '/holdings/liabilities';

export function rememberLiabilityListHref(href: string): void {
  lastListHref = href;
}

export function liabilityListHref(): string {
  return lastListHref;
}
