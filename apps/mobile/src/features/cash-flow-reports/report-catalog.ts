import { decimal, formatDecimal, formatMoney, isZeroDecimal, type DecimalString } from '@/money';
import { addMonths, todayInProductZone, type IsoDate } from '@/time';

import type { CashFlowCategory, EntryType, ReportLine } from './report-schema';

/** Category copy as the approved entry catalog (#69) names it. */
export const CATEGORY_LABELS: Record<CashFlowCategory, string> = {
  SALARY: 'Lương',
  BUSINESS_INCOME: 'Thu nhập kinh doanh',
  RENTAL_INCOME: 'Thu nhập cho thuê',
  DIVIDEND: 'Cổ tức',
  DEPOSIT_INTEREST: 'Lãi tiền gửi',
  BOND_OR_FUND_INCOME: 'Thu nhập trái phiếu hoặc quỹ',
  OTHER_INCOME: 'Thu nhập khác',
  LIVING_COSTS: 'Chi phí sinh hoạt',
  HOUSING: 'Nhà ở',
  EDUCATION: 'Giáo dục',
  HEALTHCARE: 'Y tế',
  INSURANCE: 'Bảo hiểm',
  TAX_AND_FEES: 'Thuế và phí',
  DEBT_PRINCIPAL_PAYMENT: 'Thanh toán gốc công nợ',
  INTEREST_PAYMENT: 'Thanh toán lãi',
  OTHER_EXPENSE: 'Chi phí khác',
};

const INCOME_CATEGORIES: readonly CashFlowCategory[] = [
  'SALARY',
  'BUSINESS_INCOME',
  'RENTAL_INCOME',
  'DIVIDEND',
  'DEPOSIT_INTEREST',
  'BOND_OR_FUND_INCOME',
  'OTHER_INCOME',
];

/** The type a category belongs to, as the entry contract fixes it. */
export function typeOfCategory(category: CashFlowCategory): EntryType {
  return INCOME_CATEGORIES.includes(category) ? 'INCOME' : 'EXPENSE';
}

export const RECURRENCE_LABELS: Record<NonNullable<ReportLine['recurrence']>, string> = {
  MONTHLY: 'Hằng tháng',
  QUARTERLY: 'Hằng quý',
  YEARLY: 'Hằng năm',
};

export const TYPE_LABELS: Record<EntryType, { noun: string; composition: string }> = {
  INCOME: { noun: 'thu nhập', composition: 'Cơ cấu thu nhập' },
  EXPENSE: { noun: 'chi phí', composition: 'Cơ cấu chi phí' },
};

/** The donut is allowed only with this many visible groups or fewer (guideline section 10). */
export const DONUT_MAX_GROUPS = 5;

/** How many months the comparison chart shows, ending with the selected one. */
export const COMPARISON_MONTHS = 6;

const MONTH_PATTERN = /^(\d{4})-(0[1-9]|1[0-2])$/;

/** `YYYY-MM`, or `null` for anything else (`2026-13`, `09/2026`, an array of params). */
export function parseMonth(value: unknown): string | null {
  return typeof value === 'string' && MONTH_PATTERN.test(value) ? value : null;
}

export function currentMonth(today: IsoDate = todayInProductZone()): string {
  return today.slice(0, 7);
}

/** `2026-09` shifted by `count` calendar months. */
export function shiftMonth(month: string, count: number): string {
  return addMonths(`${month}-01` as IsoDate, count).slice(0, 7);
}

/** `Tháng 09/2026`. */
export function monthLabel(month: string): string {
  return `Tháng ${month.slice(5)}/${month.slice(0, 4)}`;
}

/** `tháng 09/2026`, for use inside a sentence. */
export function monthInSentence(month: string): string {
  return `tháng ${month.slice(5)}/${month.slice(0, 4)}`;
}

/** `T09`, the short column label of the comparison chart. */
export function monthShort(month: string): string {
  return `T${month.slice(5)}`;
}

/** The months of the comparison window, oldest first, ending with `month`. */
export function comparisonWindow(month: string): string[] {
  return Array.from({ length: COMPARISON_MONTHS }, (_, index) =>
    shiftMonth(month, index - (COMPARISON_MONTHS - 1)),
  );
}

/** The months the period picker offers: two ahead of today, back fifteen months. */
export function pickerMonths(today: IsoDate = todayInProductZone()): string[] {
  const now = currentMonth(today);

  return Array.from({ length: 18 }, (_, index) => shiftMonth(now, 2 - index));
}

/**
 * The comparison chart's under-column label, in millions of đồng: `88 tr`, `105,6 tr`, `-10 tr`.
 * A display rounding only; the exact figure is in the column's label, the table and the KPIs.
 */
export function formatMillions(amount: DecimalString): string {
  const value = Number(amount);
  const millions = (value / 1_000_000).toFixed(1);

  /** A net under 50.000 ₫ either way would round to `0 tr` and read as an exact zero. */
  if (value !== 0 && Number(millions) === 0) return `${value < 0 ? '-' : ''}<0,1 tr`;

  return `${formatDecimal(decimal(millions), { maxFractionDigits: 1, fractionStyle: 'trim' })} tr`;
}

/**
 * A figure whose every line is an unconverted USD line is `0` from the backend with a partial
 * flag: it is unknown, not zero, so it reads as unavailable (`undefined`).
 */
export function knownMoney(amount: DecimalString, partial: boolean): string | undefined {
  return partial && isZeroDecimal(amount) ? undefined : formatMoney(amount, 'VND');
}

/** The fixed routes the report drills down to; the entry screen belongs to the entry catalog. */
export function entryHref(entryId: string): string {
  return `/cash-flow/entries/${entryId}`;
}

export function assetHref(assetId: string): string {
  return `/holdings/${assetId}`;
}

export const RATE_SETTINGS_HREF = '/settings/exchange-rate';

/**
 * `Dòng tiền` on the given month. The hub reads `?month=YYYY-MM` and leaves it out of the URL for
 * the current month, so the link does the same.
 */
export function cashFlowHubHref(month: string): string {
  return month === currentMonth() ? '/cash-flow' : `/cash-flow?month=${month}`;
}

/** A line's title: its note, or the category when the entry has none. */
export function lineTitle(line: ReportLine): string {
  return line.notes === null || line.notes.trim() === ''
    ? CATEGORY_LABELS[line.category]
    : line.notes;
}
