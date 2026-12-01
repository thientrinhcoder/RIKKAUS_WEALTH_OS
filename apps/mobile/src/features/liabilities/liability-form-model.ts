import { isApiError } from '@/api';
import type { FieldError } from '@/components/form';
import { fromFormValue, toFormValue, type DecimalString } from '@/money';

import {
  allowsNotApplicable,
  type LiabilityCategory,
  type PaymentFrequency,
} from './liability-catalog';
import type { CreateLiabilityBody, UpdateLiabilityBody } from './liability-queries';
import type { Liability } from './liability-schema';

/**
 * The liability form's values, validation and request bodies. One model serves create and edit.
 *
 * Every value is held as the string its control produces: amounts in the form kit's normalized
 * shape (`920000000`, `8,2`), dates as ISO `YYYY-MM-DD`, choices as the API constant or `''`.
 * The two `Không áp dụng` flags are form state only; the API stores the fields empty.
 */
export interface LiabilityFormValues {
  name: string;
  category: LiabilityCategory | '';
  outstandingBalance: string;
  currency: 'VND' | 'USD' | '';
  usdToVndRate: string;
  rateEffectiveDate: string;
  interestRate: string;
  startDate: string;
  maturityDate: string;
  recurringPaymentAmount: string;
  recurringPaymentFrequency: PaymentFrequency | '';
  nextPaymentDate: string;
  collateralAssetId: string;
  notes: string;
  scheduleNotApplicable: boolean;
  maturityNotApplicable: boolean;
}

export type LiabilityFieldName = Exclude<
  keyof LiabilityFormValues,
  'scheduleNotApplicable' | 'maturityNotApplicable'
>;

export type LiabilityFormMode = 'create' | 'edit';

export const FIELD_LABELS: Record<LiabilityFieldName, string> = {
  name: 'Tên công nợ',
  category: 'Danh mục',
  outstandingBalance: 'Dư nợ hiện tại',
  currency: 'Tiền tệ',
  usdToVndRate: 'Tỷ giá USD/VND',
  rateEffectiveDate: 'Ngày tỷ giá',
  interestRate: 'Lãi suất danh nghĩa hằng năm',
  startDate: 'Ngày bắt đầu',
  maturityDate: 'Ngày đáo hạn',
  recurringPaymentAmount: 'Khoản thanh toán định kỳ',
  recurringPaymentFrequency: 'Tần suất',
  nextPaymentDate: 'Ngày thanh toán tiếp theo',
  collateralAssetId: 'Tài sản bảo đảm',
  notes: 'Ghi chú',
};

/** Visual order, so the error summary and focus follow the form top to bottom. */
const FIELD_ORDER: readonly LiabilityFieldName[] = [
  'name',
  'category',
  'outstandingBalance',
  'currency',
  'usdToVndRate',
  'rateEffectiveDate',
  'interestRate',
  'startDate',
  'maturityDate',
  'recurringPaymentAmount',
  'recurringPaymentFrequency',
  'nextPaymentDate',
  'collateralAssetId',
  'notes',
];

export const LIMITS = { name: 120, notes: 2000 } as const;

export function emptyLiabilityForm(category: LiabilityCategory | ''): LiabilityFormValues {
  return {
    name: '',
    category,
    outstandingBalance: '',
    currency: '',
    usdToVndRate: '',
    rateEffectiveDate: '',
    interestRate: '',
    startDate: '',
    maturityDate: '',
    recurringPaymentAmount: '',
    recurringPaymentFrequency: '',
    nextPaymentDate: '',
    collateralAssetId: '',
    notes: '',
    scheduleNotApplicable: false,
    maturityNotApplicable: false,
  };
}

/** `920000000.00` → `920000000`, `8.5000` → `8,5`: the API echoes column scale, the form does not. */
function amount(value: DecimalString | null): string {
  if (value === null) return '';

  return toFormValue((value.includes('.') ? value.replace(/\.?0+$/, '') : value) as DecimalString);
}

export function liabilityToFormValues(liability: Liability): LiabilityFormValues {
  const notApplicable = allowsNotApplicable(liability.category);

  return {
    name: liability.name,
    category: liability.category,
    outstandingBalance: amount(liability.outstandingBalance),
    currency: liability.currency,
    usdToVndRate: amount(liability.rate?.usdToVndRate ?? null),
    rateEffectiveDate: liability.rate?.effectiveDate ?? '',
    interestRate: amount(liability.interestRate),
    startDate: liability.startDate ?? '',
    maturityDate: liability.maturityDate ?? '',
    recurringPaymentAmount: amount(liability.recurringPaymentAmount),
    recurringPaymentFrequency: liability.recurringPaymentFrequency ?? '',
    nextPaymentDate: liability.nextPaymentDate ?? '',
    collateralAssetId: liability.collateralAssetId ?? '',
    notes: liability.notes ?? '',
    /** On the two categories that offer it, an empty field is what `Không áp dụng` stored. */
    scheduleNotApplicable: notApplicable && liability.recurringPaymentAmount === null,
    maturityNotApplicable: notApplicable && liability.maturityDate === null,
  };
}

export interface ValidationContext {
  /** Today as a Vietnamese civil date, the zone the API judges the rate date in. */
  today: string;
}

function integerDigits(value: DecimalString): number {
  return value
    .replace('-', '')
    .split('.')[0]
    .replace(/^0+(?=\d)/, '').length;
}

function fractionDigits(value: DecimalString): number {
  return value.split('.')[1]?.length ?? 0;
}

/** JSON numbers hold about 15 significant digits exactly; a longer value would change in transit. */
function tooPrecise(value: DecimalString): boolean {
  return value.replace(/[-.]/g, '').replace(/^0+/, '').length > 15;
}

const TOO_PRECISE = 'Giá trị có quá nhiều chữ số để lưu chính xác, tối đa 15 chữ số.';

function isPositive(value: DecimalString): boolean {
  return !value.startsWith('-') && /[1-9]/.test(value);
}

/** The amount rules of `NUMERIC(19, 2)`: positive, 17 integer digits, 2 decimals. */
function moneyError(
  text: string,
  emptyMessage: string | undefined,
  positive: string,
  currency: LiabilityFormValues['currency'],
) {
  if (text === '') return emptyMessage;
  const value = fromFormValue(text);
  if (value === null || !isPositive(value)) return positive;
  if (integerDigits(value) > 17) return 'Số tiền tối đa 17 chữ số phần nguyên.';
  /** VND is entered in whole đồng; decimals carried over from a USD entry are named, not sent. */
  if (currency === 'VND' && /[1-9]/.test(value.split('.')[1] ?? '')) {
    return 'Số tiền VND nhập theo đồng, không có phần thập phân.';
  }
  if (fractionDigits(value) > 2) return 'Số tiền tối đa 2 chữ số thập phân.';
  if (tooPrecise(value)) return TOO_PRECISE;
  return undefined;
}

/** Whether the field takes part in this submission: hidden or not-applicable fields do not. */
export function isFieldActive(field: LiabilityFieldName, values: LiabilityFormValues): boolean {
  const notApplicable = allowsNotApplicable(values.category);

  switch (field) {
    case 'usdToVndRate':
    case 'rateEffectiveDate':
      return values.currency === 'USD';
    case 'recurringPaymentAmount':
    case 'recurringPaymentFrequency':
      return !(notApplicable && values.scheduleNotApplicable);
    case 'maturityDate':
      return !(notApplicable && values.maturityNotApplicable);
    default:
      return true;
  }
}

/** One field's problem, or `undefined`. The copy names the correction, per section 11.1. */
export function validateField(
  field: LiabilityFieldName,
  values: LiabilityFormValues,
  context: ValidationContext,
): string | undefined {
  if (!isFieldActive(field, values)) return undefined;

  const maturity = isFieldActive('maturityDate', values) ? values.maturityDate : '';

  switch (field) {
    case 'name': {
      const name = values.name.trim();
      if (name === '') return 'Nhập tên công nợ để tiếp tục.';
      if ([...name].length > LIMITS.name) return 'Tên công nợ tối đa 120 ký tự.';
      return undefined;
    }
    case 'category':
      return values.category === '' ? 'Quay lại và chọn 1 trong 6 danh mục.' : undefined;
    case 'outstandingBalance':
      return moneyError(
        values.outstandingBalance,
        'Nhập dư nợ lớn hơn 0.',
        'Nhập dư nợ lớn hơn 0.',
        values.currency,
      );
    case 'currency':
      return values.currency === '' ? 'Chọn VND hoặc USD.' : undefined;
    case 'usdToVndRate': {
      const value = fromFormValue(values.usdToVndRate);
      if (value === null || !isPositive(value)) return 'Nhập tỷ giá USD/VND lớn hơn 0.';
      if (integerDigits(value) > 13) return 'Tỷ giá tối đa 13 chữ số phần nguyên.';
      if (fractionDigits(value) > 6) return 'Tỷ giá tối đa 6 chữ số thập phân.';
      if (tooPrecise(value)) return TOO_PRECISE;
      return undefined;
    }
    case 'rateEffectiveDate':
      if (values.rateEffectiveDate === '') return 'Chọn ngày tỷ giá.';
      if (values.rateEffectiveDate > context.today) return 'Ngày tỷ giá không được sau hôm nay.';
      return undefined;
    case 'interestRate': {
      if (values.interestRate === '') return undefined;
      const value = fromFormValue(values.interestRate);
      if (value === null || value.startsWith('-')) return 'Nhập lãi suất từ 0 trở lên, ví dụ 8,2.';
      if (integerDigits(value) > 3) return 'Lãi suất tối đa 3 chữ số phần nguyên.';
      if (fractionDigits(value) > 4) return 'Lãi suất tối đa 4 chữ số thập phân.';
      return undefined;
    }
    case 'startDate':
      return undefined;
    case 'maturityDate':
      if (maturity !== '' && values.startDate !== '' && maturity < values.startDate) {
        return 'Ngày đáo hạn không được trước ngày bắt đầu.';
      }
      return undefined;
    case 'recurringPaymentAmount':
      if (values.recurringPaymentAmount === '' && values.recurringPaymentFrequency !== '') {
        return 'Nhập khoản thanh toán định kỳ đi cùng tần suất.';
      }
      return moneyError(
        values.recurringPaymentAmount,
        undefined,
        'Nhập khoản thanh toán lớn hơn 0.',
        values.currency,
      );
    case 'recurringPaymentFrequency':
      return values.recurringPaymentFrequency === '' && values.recurringPaymentAmount !== ''
        ? 'Chọn tần suất cho khoản thanh toán định kỳ.'
        : undefined;
    case 'nextPaymentDate':
      if (values.nextPaymentDate === '') return undefined;
      if (values.startDate !== '' && values.nextPaymentDate < values.startDate) {
        return 'Ngày thanh toán tiếp theo không được trước ngày bắt đầu.';
      }
      if (maturity !== '' && values.nextPaymentDate > maturity) {
        return 'Ngày thanh toán tiếp theo không được sau ngày đáo hạn.';
      }
      return undefined;
    case 'collateralAssetId':
      return undefined;
    case 'notes':
      return [...values.notes.trim()].length > LIMITS.notes
        ? 'Ghi chú tối đa 2.000 ký tự.'
        : undefined;
  }
}

export function validateLiabilityForm(
  values: LiabilityFormValues,
  context: ValidationContext,
): FieldError[] {
  return FIELD_ORDER.flatMap((field) => {
    const message = validateField(field, values, context);

    return message === undefined ? [] : [{ name: field, label: FIELD_LABELS[field], message }];
  });
}

/** JSON numbers from exact decimal strings; realistic figures are far below 2^53. */
const toNumber = (value: string) => {
  const parsed = fromFormValue(value);

  return parsed === null ? undefined : Number(parsed);
};

const optionalText = (value: string) => (value.trim() === '' ? undefined : value.trim());
const optionalDate = (value: string) => (value === '' ? undefined : value);

/**
 * Every member but the category. `PUT` replaces the record, so an omitted optional member is
 * cleared: the collateral, the schedule and the notes are always sent when they hold a value.
 */
function commonBody(values: LiabilityFormValues): UpdateLiabilityBody {
  const usd = values.currency === 'USD';
  const schedule = isFieldActive('recurringPaymentAmount', values);

  return {
    name: values.name.trim(),
    outstandingBalance: toNumber(values.outstandingBalance) as number,
    currency: values.currency as 'VND' | 'USD',
    ...(usd
      ? {
          usdToVndRate: toNumber(values.usdToVndRate),
          rateEffectiveDate: optionalDate(values.rateEffectiveDate),
        }
      : {}),
    interestRate: values.interestRate === '' ? undefined : toNumber(values.interestRate),
    startDate: optionalDate(values.startDate),
    maturityDate: isFieldActive('maturityDate', values)
      ? optionalDate(values.maturityDate)
      : undefined,
    recurringPaymentAmount:
      schedule && values.recurringPaymentAmount !== ''
        ? toNumber(values.recurringPaymentAmount)
        : undefined,
    recurringPaymentFrequency:
      schedule && values.recurringPaymentFrequency !== ''
        ? values.recurringPaymentFrequency
        : undefined,
    nextPaymentDate: optionalDate(values.nextPaymentDate),
    collateralAssetId: optionalText(values.collateralAssetId),
    notes: optionalText(values.notes),
  };
}

export function toCreateBody(values: LiabilityFormValues): CreateLiabilityBody {
  return { ...commonBody(values), category: values.category as LiabilityCategory };
}

export function toUpdateBody(values: LiabilityFormValues): UpdateLiabilityBody {
  return commonBody(values);
}

/**
 * Vietnamese copy for a field the server refused. The English `errors[].message` is matched as a
 * key and never shown, as the API contract requires.
 */
function serverMessage(field: LiabilityFieldName, message: string): string {
  const text = message.toLowerCase();
  const label = FIELD_LABELS[field];

  if (field === 'collateralAssetId') {
    return 'Không thể dùng tài sản này làm tài sản bảo đảm. Chọn lại từ danh sách tài sản của bạn.';
  }
  if (text.includes('blank')) return `Nhập ${label.toLowerCase()} để tiếp tục.`;
  if (text.includes('before the start date')) return `${label} không được trước ngày bắt đầu.`;
  if (text.includes('after the maturity date')) return `${label} không được sau ngày đáo hạn.`;
  if (text.includes('future')) return `${label} không được sau hôm nay.`;
  if (text.includes('must be present') || text.includes('given together')) {
    return `Nhập ${label.toLowerCase()}.`;
  }
  if (text.includes('must be absent')) return `${label} chỉ dùng cho công nợ USD.`;
  if (text.includes('greater than zero') || text.includes('positive')) {
    return `${label} phải lớn hơn 0.`;
  }
  if (text.includes('negative') || text.includes('greater than or equal')) {
    return `${label} không được âm.`;
  }
  if (text.includes('null character'))
    return 'Có ký tự không hợp lệ. Xóa ký tự đặc biệt rồi thử lại.';
  if (text.includes('at most') || text.includes('digits') || text.includes('size')) {
    return `${label} vượt quá giới hạn cho phép.`;
  }

  return `${label} chưa hợp lệ. Kiểm tra lại.`;
}

export interface ServerFormErrors {
  fields: Partial<Record<LiabilityFieldName, string>>;
  /** Refusals that name no field on this form. */
  other: string[];
}

export function readServerErrors(error: unknown): ServerFormErrors {
  const result: ServerFormErrors = { fields: {}, other: [] };

  if (!isApiError(error) || error.failure.kind !== 'problem') return result;
  if (error.failure.problem.type !== 'urn:rikkaus:problem:validation-failed') return result;

  for (const entry of error.failure.problem.errors ?? []) {
    const field = entry.field as LiabilityFieldName | undefined;

    if (field !== undefined && field in FIELD_LABELS) {
      result.fields[field] = serverMessage(field, entry.message ?? '');
    } else {
      result.other.push('Một số thông tin chưa hợp lệ. Kiểm tra lại rồi gửi lại.');
    }
  }

  return result;
}
