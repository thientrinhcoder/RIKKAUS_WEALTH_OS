/**
 * The Vietnamese vocabulary of the cash-flow catalog: entry types, the seven income and nine expense
 * categories, timing and recurrence. The API publishes constants only and leaves the copy to the
 * client, so this is the one place the labels live. The category names follow the accepted design
 * review (`docs/cash-flow-entry-catalog-crud-review.html`).
 */

export const ENTRY_TYPES = ['INCOME', 'EXPENSE'] as const;

export type EntryType = (typeof ENTRY_TYPES)[number];

export const ENTRY_TYPE_LABELS: Record<EntryType, string> = {
  INCOME: 'Thu nhập',
  EXPENSE: 'Chi phí',
};

export function isEntryType(value: unknown): value is EntryType {
  return value === 'INCOME' || value === 'EXPENSE';
}

export const INCOME_CATEGORIES = [
  'SALARY',
  'BUSINESS_INCOME',
  'RENTAL_INCOME',
  'DIVIDEND',
  'DEPOSIT_INTEREST',
  'BOND_OR_FUND_INCOME',
  'OTHER_INCOME',
] as const;

export const EXPENSE_CATEGORIES = [
  'LIVING_COSTS',
  'HOUSING',
  'EDUCATION',
  'HEALTHCARE',
  'INSURANCE',
  'TAX_AND_FEES',
  'DEBT_PRINCIPAL_PAYMENT',
  'INTEREST_PAYMENT',
  'OTHER_EXPENSE',
] as const;

export const CASH_FLOW_CATEGORIES = [...INCOME_CATEGORIES, ...EXPENSE_CATEGORIES] as const;

export type CashFlowCategory = (typeof CASH_FLOW_CATEGORIES)[number];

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

export function categoriesOf(entryType: EntryType): readonly CashFlowCategory[] {
  return entryType === 'INCOME' ? INCOME_CATEGORIES : EXPENSE_CATEGORIES;
}

export function isCashFlowCategory(value: unknown): value is CashFlowCategory {
  return typeof value === 'string' && (CASH_FLOW_CATEGORIES as readonly string[]).includes(value);
}

export function categoryBelongsTo(category: CashFlowCategory, entryType: EntryType): boolean {
  return (categoriesOf(entryType) as readonly string[]).includes(category);
}

export const TIMINGS = ['ONE_TIME', 'RECURRING'] as const;

export type Timing = (typeof TIMINGS)[number];

export const TIMING_LABELS: Record<Timing, string> = {
  ONE_TIME: 'Một lần',
  RECURRING: 'Định kỳ',
};

export function isTiming(value: unknown): value is Timing {
  return value === 'ONE_TIME' || value === 'RECURRING';
}

export const RECURRENCES = ['MONTHLY', 'QUARTERLY', 'YEARLY'] as const;

export type Recurrence = (typeof RECURRENCES)[number];

export const RECURRENCE_LABELS: Record<Recurrence, string> = {
  MONTHLY: 'Hằng tháng',
  QUARTERLY: 'Hằng quý',
  YEARLY: 'Hằng năm',
};

export const RECURRENCE_OPTIONS = RECURRENCES.map((value) => ({
  value,
  label: RECURRENCE_LABELS[value],
}));

/** Derived views a deleted entry stops counting in, as the deletion-impact preview names them. */
export const DERIVED_EFFECT_LABELS = {
  CASH_FLOW_OCCURRENCES: 'lịch phát sinh',
  MONTHLY_CASH_FLOW_REPORTS: 'báo cáo tháng',
  CASH_FLOW_FORECAST: 'dự báo dòng tiền',
} as const;

/** A calendar month as the API names it, `2026-12`. */
export type MonthKey = string & { readonly __month: true };

export function isMonthKey(value: unknown): value is MonthKey {
  if (typeof value !== 'string' || !/^\d{4}-\d{2}$/.test(value)) return false;
  const month = Number(value.slice(5));

  return month >= 1 && month <= 12;
}

export function monthOf(isoDate: string): MonthKey {
  return isoDate.slice(0, 7) as MonthKey;
}

export function shiftMonth(month: MonthKey, by: number): MonthKey {
  const year = Number(month.slice(0, 4));
  const index = year * 12 + Number(month.slice(5)) - 1 + by;
  const nextYear = Math.floor(index / 12);
  const nextMonth = (index % 12) + 1;

  return `${String(nextYear).padStart(4, '0')}-${String(nextMonth).padStart(2, '0')}` as MonthKey;
}

/** `Tháng 12/2026`. */
export function formatMonth(month: MonthKey): string {
  return `Tháng ${month.slice(5)}/${month.slice(0, 4)}`;
}

/** `12/2026`, for running text. */
export function formatMonthShort(month: MonthKey): string {
  return `${month.slice(5)}/${month.slice(0, 4)}`;
}
