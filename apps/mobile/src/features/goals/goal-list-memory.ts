/**
 * The goal list URL the user last looked at, search, filters and status included, so the detail's
 * back control returns to the same narrowed list even when reached through a create or an edit.
 */
let lastListHref = '/goals';

export function rememberGoalListHref(href: string): void {
  lastListHref = href;
}

export function goalListHref(): string {
  return lastListHref;
}
