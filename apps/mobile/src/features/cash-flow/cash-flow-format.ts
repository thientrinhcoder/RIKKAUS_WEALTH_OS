import { formatMoney, type DecimalString } from '@/money';
import { formatDate } from '@/time';

import { RECURRENCE_LABELS, type EntryType } from './cash-flow-catalog';
import type { CashFlowEntry } from './cash-flow-schema';

/**
 * `+ 180.000.000 ₫` or `− 92.000.000 ₫`. The sign is text, so income and expense never rely on
 * colour alone (section 12).
 */
export function signedMoney(
  amount: DecimalString,
  currency: 'VND' | 'USD',
  entryType: EntryType,
): string {
  return `${entryType === 'INCOME' ? '+' : '−'} ${formatMoney(amount, currency)}`;
}

/** A total that may be negative, shown with an explicit sign: `+ 88.000.000 ₫`, `− 4.500.000 ₫`. */
export function signedTotal(amount: DecimalString): string {
  const negative = amount.startsWith('-');
  const magnitude = (negative ? amount.slice(1) : amount) as DecimalString;
  const zero = !/[1-9]/.test(magnitude);

  return `${zero ? '' : negative ? '− ' : '+ '}${formatMoney(magnitude, 'VND')}`;
}

/**
 * The cadence line of the design: `Định kỳ hằng tháng từ 01/12/2026`,
 * `Định kỳ hằng quý từ 05/12/2026 đến 30/06/2029`, `Một lần ngày 15/12/2026`.
 */
export function cadenceLine(
  entry: Pick<CashFlowEntry, 'timing' | 'recurrence' | 'effectiveDate' | 'endDate'>,
): string {
  if (entry.timing === 'ONE_TIME' || entry.recurrence === null) {
    return `Một lần ngày ${formatDate(entry.effectiveDate)}`;
  }

  const base = `Định kỳ ${RECURRENCE_LABELS[entry.recurrence].toLowerCase()} từ ${formatDate(
    entry.effectiveDate,
  )}`;

  return entry.endDate === null ? base : `${base} đến ${formatDate(entry.endDate)}`;
}

/** The short cadence of a list row: `Hằng tháng · 01/12/2026` or `Một lần · 15/12/2026`. */
export function rowCadence(
  entry: Pick<CashFlowEntry, 'timing' | 'recurrence' | 'effectiveDate'>,
): string {
  const cadence =
    entry.timing === 'ONE_TIME' || entry.recurrence === null
      ? 'Một lần'
      : RECURRENCE_LABELS[entry.recurrence];

  return `${cadence} · ${formatDate(entry.effectiveDate)}`;
}
