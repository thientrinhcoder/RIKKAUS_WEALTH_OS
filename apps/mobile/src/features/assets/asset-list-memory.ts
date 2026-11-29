/**
 * The catalog URL the user last looked at, search and filters included, so the detail's
 * `Danh mục tài sản` control returns to the same narrowed list (section 14: back navigation
 * preserves filters) even when the detail was reached through a create or an edit.
 */
let lastListHref = '/holdings';

export function rememberListHref(href: string): void {
  lastListHref = href;
}

export function listHref(): string {
  return lastListHref;
}
