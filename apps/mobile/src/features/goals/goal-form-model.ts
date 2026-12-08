import { isApiError } from '@/api';
import type { FieldError } from '@/components/form';
import { fromFormValue, toFormValue, type DecimalString } from '@/money';
import { formatDate, type IsoDate } from '@/time';

import type { GoalType } from './goal-catalog';
import type { GoalBody } from './goal-queries';
import type { Goal } from './goal-schema';

/**
 * The one goal form's values, validation and request body. Every type uses the same seven
 * fields; a template only decides the starting values.
 *
 * Values are held as the strings their controls produce: amounts in the form kit's normalized
 * shape (`270000000`, `3,5`), the date as ISO `YYYY-MM-DD`, the type as the API constant or `''`.
 */
export interface GoalFormValues {
  name: string;
  type: GoalType | '';
  targetAmount: string;
  currentAllocatedAmount: string;
  targetDate: string;
  plannedMonthlyContribution: string;
  expectedAnnualReturnPercent: string;
}

export type GoalFieldName = keyof GoalFormValues;

export type GoalFormMode = 'create' | 'edit';

export const FIELD_LABELS: Record<GoalFieldName, string> = {
  name: 'Tên mục tiêu',
  type: 'Loại mục tiêu',
  targetAmount: 'Số tiền mục tiêu',
  currentAllocatedAmount: 'Đã phân bổ',
  targetDate: 'Ngày đích',
  plannedMonthlyContribution: 'Đóng góp dự kiến mỗi tháng',
  expectedAnnualReturnPercent: 'Lợi suất kỳ vọng mỗi năm',
};

/** Visual order, so the error summary and focus follow the form top to bottom. */
export const FIELD_ORDER: readonly GoalFieldName[] = [
  'name',
  'type',
  'targetAmount',
  'currentAllocatedAmount',
  'targetDate',
  'plannedMonthlyContribution',
  'expectedAnnualReturnPercent',
];

export const NAME_LIMIT = 120;
export const MAX_RETURN_PERCENT = 30;

export function emptyGoalForm(type: GoalType | ''): GoalFormValues {
  return {
    name: '',
    type,
    targetAmount: '',
    currentAllocatedAmount: '',
    targetDate: '',
    plannedMonthlyContribution: '',
    expectedAnnualReturnPercent: '',
  };
}

/** `270000000.00` → `270000000`, `3.50` → `3,5`: the API echoes column scale, the form does not. */
export function decimalToFormValue(value: DecimalString | null): string {
  if (value === null) return '';

  return toFormValue((value.includes('.') ? value.replace(/\.?0+$/, '') : value) as DecimalString);
}

export function goalToFormValues(goal: Goal): GoalFormValues {
  return {
    name: goal.name,
    type: goal.type,
    targetAmount: decimalToFormValue(goal.targetAmount),
    /** Nothing set aside is stored as `0.00`; the form shows it as the zero it is. */
    currentAllocatedAmount: decimalToFormValue(goal.currentAllocatedAmount),
    targetDate: goal.targetDate,
    plannedMonthlyContribution: decimalToFormValue(goal.plannedMonthlyContribution),
    expectedAnnualReturnPercent: decimalToFormValue(goal.expectedAnnualReturnPercent),
  };
}

export interface ValidationContext {
  /** Today as a Vietnamese civil date, the zone the API judges the target date in. */
  today: IsoDate;
  /** Edit only: the stored target date, which may stay even once it has passed. */
  storedTargetDate?: IsoDate;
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

const isNegative = (value: DecimalString) => value.startsWith('-') && /[1-9]/.test(value);
const isPositive = (value: DecimalString) => !value.startsWith('-') && /[1-9]/.test(value);

/** The amount rules of `NUMERIC(19, 2)` in whole đồng: the form enters VND without decimals. */
function amountShapeError(value: DecimalString): string | undefined {
  if (integerDigits(value) > 17) return 'Số tiền tối đa 17 chữ số phần nguyên.';
  if (/[1-9]/.test(value.split('.')[1] ?? ''))
    return 'Số tiền VND nhập theo đồng, không có phần thập phân.';
  if (tooPrecise(value)) return 'Giá trị có quá nhiều chữ số để lưu chính xác, tối đa 15 chữ số.';
  return undefined;
}

/**
 * A name blank once every space separator and invisible mark the API strips is removed (zero
 * width space, word joiner, byte-order mark) is blank, as the API judges it.
 */
function isBlankName(name: string): boolean {
  return /^[\s\p{Z}\u200B\u2060\uFEFF]*$/u.test(name);
}

/** One field's problem, or `undefined`. The copy names the correction, per section 11.1. */
export function validateField(
  field: GoalFieldName,
  values: GoalFormValues,
  context: ValidationContext,
): string | undefined {
  switch (field) {
    case 'name': {
      if (isBlankName(values.name)) return 'Nhập tên mục tiêu để tiếp tục.';
      /** The API's `@Size` counts UTF-16 units, so an emoji counts as two, as it does here. */
      if (values.name.trim().length > NAME_LIMIT) return 'Tên mục tiêu tối đa 120 ký tự.';
      if (values.name.includes('\u0000'))
        return 'Có ký tự không hợp lệ. Xóa ký tự đặc biệt rồi thử lại.';
      return undefined;
    }
    case 'type':
      return values.type === '' ? 'Chọn một trong bảy loại mục tiêu.' : undefined;
    case 'targetAmount': {
      const value = fromFormValue(values.targetAmount);
      if (value === null || !isPositive(value)) return 'Số tiền mục tiêu phải lớn hơn 0.';
      return amountShapeError(value);
    }
    case 'currentAllocatedAmount': {
      if (values.currentAllocatedAmount === '') return undefined;
      const value = fromFormValue(values.currentAllocatedAmount);
      if (value === null || isNegative(value)) return 'Đã phân bổ không được âm.';
      const shape = amountShapeError(value);
      if (shape !== undefined) return shape;
      const target = fromFormValue(values.targetAmount);
      if (target !== null && isPositive(target) && Number(value) > Number(target)) {
        return 'Đã phân bổ không được vượt số tiền mục tiêu.';
      }
      return undefined;
    }
    case 'targetDate': {
      if (values.targetDate === '') return 'Chọn ngày đích.';
      /** A stored date may stay as it is, so an overdue goal can still be corrected. */
      if (values.targetDate === context.storedTargetDate) return undefined;
      if (values.targetDate <= context.today) {
        return `Ngày đích phải sau ${formatDate(context.today)}.`;
      }
      return undefined;
    }
    case 'plannedMonthlyContribution': {
      if (values.plannedMonthlyContribution === '') return undefined;
      const value = fromFormValue(values.plannedMonthlyContribution);
      if (value === null || isNegative(value)) return 'Đóng góp hàng tháng không được âm.';
      return amountShapeError(value);
    }
    case 'expectedAnnualReturnPercent': {
      if (values.expectedAnnualReturnPercent === '') return undefined;
      const value = fromFormValue(values.expectedAnnualReturnPercent);
      if (value === null || isNegative(value) || Number(value) > MAX_RETURN_PERCENT) {
        return 'Lợi suất kỳ vọng nằm trong khoảng 0% đến 30%.';
      }
      if (fractionDigits(value) > 2) return 'Lợi suất kỳ vọng tối đa 2 chữ số thập phân.';
      return undefined;
    }
  }
}

export function validateGoalForm(values: GoalFormValues, context: ValidationContext): FieldError[] {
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

/**
 * `PUT` replaces the goal, so an empty optional field is omitted and therefore cleared: the
 * allocated amount to `0.00`, the contribution and the return to "not stated".
 */
export function toGoalBody(values: GoalFormValues): GoalBody {
  return {
    name: values.name.trim(),
    type: values.type as GoalType,
    targetAmount: toNumber(values.targetAmount) as number,
    currentAllocatedAmount: toNumber(values.currentAllocatedAmount),
    targetDate: values.targetDate,
    plannedMonthlyContribution: toNumber(values.plannedMonthlyContribution),
    expectedAnnualReturnPercent: toNumber(values.expectedAnnualReturnPercent),
  };
}

/**
 * Vietnamese copy for a field the server refused. The English `errors[].message` is matched as a
 * key and never shown, as the API contract requires.
 */
function serverMessage(field: GoalFieldName, message: string): string {
  const text = message.toLowerCase();
  const label = FIELD_LABELS[field];

  if (text.includes('blank')) return `Nhập ${label.toLowerCase()} để tiếp tục.`;
  if (text.includes('null character'))
    return 'Có ký tự không hợp lệ. Xóa ký tự đặc biệt rồi thử lại.';
  if (text.includes('after today')) return `${label} phải sau hôm nay.`;
  if (text.includes('exceed the target')) return 'Đã phân bổ không được vượt số tiền mục tiêu.';
  if (text.includes('greater than zero')) return `${label} phải lớn hơn 0.`;
  if (text.includes('negative')) return `${label} không được âm.`;
  if (text.includes('between 0 and 30')) return 'Lợi suất kỳ vọng nằm trong khoảng 0% đến 30%.';
  if (text.includes('must not be null')) return `Nhập ${label.toLowerCase()}.`;
  if (field === 'name' && text.includes('at most')) return 'Tên mục tiêu tối đa 120 ký tự.';
  if (text.includes('at most') || text.includes('digits')) {
    return `${label} vượt quá giới hạn cho phép.`;
  }

  return `${label} chưa hợp lệ. Kiểm tra lại.`;
}

export interface ServerFormErrors {
  fields: Partial<Record<GoalFieldName, string>>;
  /** Refusals that name no field on this form. */
  other: string[];
}

export function readServerErrors(error: unknown): ServerFormErrors {
  const result: ServerFormErrors = { fields: {}, other: [] };

  if (!isApiError(error) || error.failure.kind !== 'problem') return result;
  if (error.failure.problem.type !== 'urn:rikkaus:problem:validation-failed') return result;

  for (const entry of error.failure.problem.errors ?? []) {
    const field = entry.field as GoalFieldName | undefined;

    if (field !== undefined && field in FIELD_LABELS) {
      result.fields[field] = serverMessage(field, entry.message ?? '');
    } else {
      result.other.push('Một số thông tin chưa hợp lệ. Kiểm tra lại rồi gửi lại.');
    }
  }

  return result;
}
