import { civilDateOf, formatDate, formatTimestamp, parseInstant } from '@/time';

/** `2026-11-15T02:30:00Z` → `15/11/2026`, the Vietnamese civil date. */
export function formatDay(value: string | null | undefined): string | null {
  const instant = parseInstant(value);

  return instant ? formatDate(civilDateOf(instant)) : null;
}

/** `2026-12-02T14:14:00Z` → `21:14, 02/12/2026 (GMT+7)`. */
export function formatMoment(value: string | null | undefined): string | null {
  const instant = parseInstant(value);

  return instant ? formatTimestamp(instant) : null;
}

export function nameOf(
  person: { displayName?: string | null; email?: string } | null | undefined,
): string {
  return person?.displayName ?? person?.email ?? '—';
}
