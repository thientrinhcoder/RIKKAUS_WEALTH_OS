/**
 * The Vietnamese vocabulary of the liability catalog: the six stored categories, the payment
 * frequencies and the list orders. The API publishes constants only and leaves the copy to the
 * client (docs/api-contract-conventions.md, "The six categories"), so this is the one place the
 * labels live.
 */

export const LIABILITY_CATEGORIES = [
  'BANK_LOAN',
  'PERSONAL_LOAN',
  'MARGIN_LOAN',
  'CREDIT_CARD_BALANCE',
  'GUARANTEE_OBLIGATION',
  'OTHER_LIABILITY',
] as const;

export type LiabilityCategory = (typeof LIABILITY_CATEGORIES)[number];

export const LIABILITY_CATEGORY_LABELS: Record<LiabilityCategory, string> = {
  BANK_LOAN: 'Vay ngân hàng',
  PERSONAL_LOAN: 'Vay cá nhân',
  MARGIN_LOAN: 'Vay ký quỹ',
  CREDIT_CARD_BALANCE: 'Dư nợ thẻ tín dụng',
  GUARANTEE_OBLIGATION: 'Nghĩa vụ bảo lãnh',
  OTHER_LIABILITY: 'Công nợ khác',
};

/** One line per category, shown under the choice in the category picker. */
export const LIABILITY_CATEGORY_DESCRIPTIONS: Record<LiabilityCategory, string> = {
  BANK_LOAN: 'Khoản vay từ ngân hàng hoặc tổ chức tín dụng.',
  PERSONAL_LOAN: 'Khoản vay giữa cá nhân theo điều khoản đã thống nhất.',
  MARGIN_LOAN: 'Dư nợ gắn với hoạt động ký quỹ chứng khoán.',
  CREDIT_CARD_BALANCE: 'Dư nợ hiện tại; lịch định kỳ có thể không áp dụng.',
  GUARANTEE_OBLIGATION: 'Giá trị nghĩa vụ; lịch định kỳ có thể không áp dụng.',
  OTHER_LIABILITY: 'Nghĩa vụ không thuộc năm nhóm trên.',
};

export function isLiabilityCategory(value: unknown): value is LiabilityCategory {
  return typeof value === 'string' && (LIABILITY_CATEGORIES as readonly string[]).includes(value);
}

/**
 * The accepted design offers `Không áp dụng` for the recurring schedule and the maturity only on
 * these two categories. It is a rule about what the form shows; the server stores no flag, so a
 * field marked not applicable is simply sent empty.
 */
const NOT_APPLICABLE_CATEGORIES: ReadonlySet<LiabilityCategory> = new Set([
  'CREDIT_CARD_BALANCE',
  'GUARANTEE_OBLIGATION',
]);

export function allowsNotApplicable(category: LiabilityCategory | ''): boolean {
  return category !== '' && NOT_APPLICABLE_CATEGORIES.has(category);
}

export const PAYMENT_FREQUENCIES = ['MONTHLY', 'QUARTERLY', 'SEMIANNUAL', 'YEARLY'] as const;

export type PaymentFrequency = (typeof PAYMENT_FREQUENCIES)[number];

export const FREQUENCY_LABELS: Record<PaymentFrequency, string> = {
  MONTHLY: 'Hằng tháng',
  QUARTERLY: 'Hằng quý',
  SEMIANNUAL: 'Mỗi 6 tháng',
  YEARLY: 'Hằng năm',
};

export const FREQUENCY_OPTIONS = PAYMENT_FREQUENCIES.map((value) => ({
  value,
  label: FREQUENCY_LABELS[value],
}));

export const LIABILITY_SORTS = ['nextPaymentDate', '-nextPaymentDate', 'name', '-name'] as const;

export type LiabilitySort = (typeof LIABILITY_SORTS)[number];

export const LIABILITY_SORT_LABELS: Record<LiabilitySort, string> = {
  nextPaymentDate: 'Thanh toán tiếp theo sớm nhất',
  '-nextPaymentDate': 'Thanh toán tiếp theo muộn nhất',
  name: 'Tên A–Z',
  '-name': 'Tên Z–A',
};

/** Labels for the record kinds a liability deletion can touch, as the impact body names them. */
export const LINKED_ENTRY_LABEL = 'khoản dòng tiền';
