import { isApiError } from '@/api';
import type { FieldError } from '@/components/form';
import { fromFormValue, toFormValue, type DecimalString } from '@/money';

import {
  categoryBelongsTo,
  type CashFlowCategory,
  type EntryType,
  type Recurrence,
  type Timing,
} from './cash-flow-catalog';
import type { CashFlowEntryBody } from './cash-flow-queries';
import type { CashFlowEntry } from './cash-flow-schema';
import type { LinkedRecord } from './linked-record-picker';

/**
 * The entry form's values, validation and request body. One model serves create and edit.
 *
 * Every value is held as the string its control produces: the amount in the form kit's normalized
 * shape (`180000000`, `150,5`), dates as ISO `YYYY-MM-DD`, choices as the API constant or `''`.
 * The link is one record at most, an asset or a liability.
 */
export interface CashFlowFormValues {
  entryType: EntryType | '';
  category: CashFlowCategory | '';
  amount: string;
  currency: 'VND' | 'USD' | '';
  timing: Timing;
  recurrence: Recurrence | '';
  effectiveDate: string;
  endDate: string;
  link: LinkedRecord;
  notes: string;
}

export type CashFlowFieldName = Exclude<keyof CashFlowFormValues, 'timing' | 'link'> | 'link';

export type CashFlowFormMode = 'create' | 'edit';

export function fieldLabel(field: CashFlowFieldName, timing: Timing): string {
  switch (field) {
    case 'entryType':
      return 'Loại bản ghi';
    case 'category':
      return 'Danh mục';
    case 'amount':
      return 'Số tiền';
    case 'currency':
      return 'Tiền tệ';
    case 'recurrence':
      return 'Chu kỳ';
    case 'effectiveDate':
      return timing === 'RECURRING' ? 'Ngày bắt đầu' : 'Ngày hiệu lực';
    case 'endDate':
      return 'Ngày kết thúc';
    case 'link':
      return 'Liên kết';
    case 'notes':
      return 'Ghi chú';
  }
}

/** Visual order, so the error summary and focus follow the form top to bottom. */
const FIELD_ORDER: readonly CashFlowFieldName[] = [
  'entryType',
  'amount',
  'currency',
  'category',
  'recurrence',
  'effectiveDate',
  'endDate',
  'link',
  'notes',
];

export const NOTES_LIMIT = 2000;

/**
 * The type comes from the route the user chose (`Thêm → Thu nhập`), which is the user's own answer,
 * not a default. Timing starts at `Một lần` as the accepted design shows; everything financially
 * meaningful — amount, currency, category, dates — starts empty (section 8).
 */
export function emptyCashFlowForm(entryType: EntryType | ''): CashFlowFormValues {
  return {
    entryType,
    category: '',
    amount: '',
    currency: '',
    timing: 'ONE_TIME',
    recurrence: '',
    effectiveDate: '',
    endDate: '',
    link: null,
    notes: '',
  };
}

/** `180000000.00` → `180000000`, `150.50` → `150,5`: the API echoes column scale, the form does not. */
function amountText(value: DecimalString): string {
  return toFormValue((value.includes('.') ? value.replace(/\.?0+$/, '') : value) as DecimalString);
}

export function entryToFormValues(entry: CashFlowEntry): CashFlowFormValues {
  return {
    entryType: entry.entryType,
    category: entry.category,
    amount: amountText(entry.amount),
    currency: entry.currency,
    timing: entry.timing,
    recurrence: entry.recurrence ?? '',
    effectiveDate: entry.effectiveDate,
    endDate: entry.endDate ?? '',
    link:
      entry.linkedAssetId !== null
        ? { kind: 'asset', id: entry.linkedAssetId }
        : entry.linkedLiabilityId !== null
          ? { kind: 'liability', id: entry.linkedLiabilityId }
          : null,
    notes: entry.notes ?? '',
  };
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

function isPositive(value: DecimalString): boolean {
  return !value.startsWith('-') && /[1-9]/.test(value);
}

/** Whether the field takes part in this submission: recurring-only fields do not on a one-time entry. */
export function isFieldActive(field: CashFlowFieldName, values: CashFlowFormValues): boolean {
  if (field === 'recurrence' || field === 'endDate') return values.timing === 'RECURRING';
  return true;
}

/** One field's problem, or `undefined`. The copy names the correction, per section 11.1. */
export function validateField(
  field: CashFlowFieldName,
  values: CashFlowFormValues,
): string | undefined {
  if (!isFieldActive(field, values)) return undefined;

  switch (field) {
    case 'entryType':
      return values.entryType === '' ? 'Chọn Thu nhập hoặc Chi phí.' : undefined;
    case 'amount': {
      if (values.amount === '') return 'Nhập số tiền lớn hơn 0.';
      const value = fromFormValue(values.amount);
      if (value === null || !isPositive(value)) return 'Nhập số tiền lớn hơn 0.';
      if (integerDigits(value) > 17) return 'Số tiền tối đa 17 chữ số phần nguyên.';
      if (values.currency === 'VND' && /[1-9]/.test(value.split('.')[1] ?? '')) {
        return 'Số tiền VND nhập theo đồng, không có phần thập phân.';
      }
      if (fractionDigits(value) > 2) return 'Số tiền tối đa 2 chữ số thập phân.';
      if (tooPrecise(value))
        return 'Số tiền có quá nhiều chữ số để lưu chính xác, tối đa 15 chữ số.';
      return undefined;
    }
    case 'currency':
      return values.currency === '' ? 'Chọn VND hoặc USD.' : undefined;
    case 'category':
      if (values.category === '') {
        return values.entryType === ''
          ? 'Chọn loại bản ghi trước, rồi chọn danh mục.'
          : 'Chọn danh mục phù hợp với loại bản ghi.';
      }
      if (values.entryType !== '' && !categoryBelongsTo(values.category, values.entryType)) {
        return 'Danh mục không thuộc loại bản ghi đã chọn. Chọn lại danh mục.';
      }
      return undefined;
    case 'recurrence':
      return values.recurrence === ''
        ? 'Chọn chu kỳ hằng tháng, hằng quý hoặc hằng năm.'
        : undefined;
    case 'effectiveDate':
      if (values.effectiveDate !== '') return undefined;
      return values.timing === 'RECURRING' ? 'Chọn ngày bắt đầu.' : 'Chọn ngày hiệu lực.';
    case 'endDate':
      if (
        values.endDate !== '' &&
        values.effectiveDate !== '' &&
        values.endDate < values.effectiveDate
      ) {
        return 'Ngày kết thúc không được trước ngày bắt đầu.';
      }
      return undefined;
    case 'link':
      return undefined;
    case 'notes':
      return [...values.notes.trim()].length > NOTES_LIMIT
        ? 'Ghi chú tối đa 2.000 ký tự.'
        : undefined;
  }
}

export function validateCashFlowForm(values: CashFlowFormValues): FieldError[] {
  return FIELD_ORDER.flatMap((field) => {
    const message = validateField(field, values);

    return message === undefined
      ? []
      : [{ name: field, label: fieldLabel(field, values.timing), message }];
  });
}

/**
 * The full body. `PUT` replaces the record, so every member that holds a value is sent: an omitted
 * optional member is cleared on the server (end date, link, notes).
 */
export function toEntryBody(values: CashFlowFormValues): CashFlowEntryBody {
  const recurring = values.timing === 'RECURRING';
  const notes = values.notes.trim();

  return {
    entryType: values.entryType as EntryType,
    category: values.category as CashFlowCategory,
    amount: Number(fromFormValue(values.amount)),
    currency: values.currency as 'VND' | 'USD',
    timing: values.timing,
    recurrence: recurring ? (values.recurrence as Recurrence) : undefined,
    effectiveDate: values.effectiveDate,
    endDate: recurring && values.endDate !== '' ? values.endDate : undefined,
    linkedAssetId: values.link?.kind === 'asset' ? values.link.id : undefined,
    linkedLiabilityId: values.link?.kind === 'liability' ? values.link.id : undefined,
    notes: notes === '' ? undefined : notes,
  };
}

/** The request member a server error names, mapped to the form field that owns it. */
const SERVER_FIELDS: Record<string, CashFlowFieldName> = {
  entryType: 'entryType',
  category: 'category',
  amount: 'amount',
  currency: 'currency',
  recurrence: 'recurrence',
  effectiveDate: 'effectiveDate',
  endDate: 'endDate',
  linkedAssetId: 'link',
  linkedLiabilityId: 'link',
  notes: 'notes',
};

/**
 * Vietnamese copy for a field the server refused. The English `errors[].message` is matched as a
 * key and never shown, as the API contract requires.
 */
function serverMessage(field: CashFlowFieldName, message: string, timing: Timing): string {
  const text = message.toLowerCase();
  const label = fieldLabel(field, timing);

  if (field === 'link') {
    return 'Không thể dùng bản ghi này để liên kết. Chọn lại từ danh sách tài sản và công nợ của bạn.';
  }
  if (text.includes('belong to the entry type')) {
    return 'Danh mục không thuộc loại bản ghi đã chọn. Chọn lại danh mục.';
  }
  if (text.includes('before the effective date'))
    return 'Ngày kết thúc không được trước ngày bắt đầu.';
  if (text.includes('must be present')) return `Chọn ${label.toLowerCase()}.`;
  if (text.includes('must be omitted')) return `${label} chỉ dùng cho bản ghi định kỳ.`;
  if (text.includes('greater than zero')) return `${label} phải lớn hơn 0.`;
  if (text.includes('null character'))
    return 'Có ký tự không hợp lệ. Xóa ký tự đặc biệt rồi thử lại.';
  if (text.includes('must not be null')) return `Nhập ${label.toLowerCase()} để tiếp tục.`;
  if (text.includes('at most') || text.includes('digits')) {
    return `${label} vượt quá giới hạn cho phép.`;
  }

  return `${label} chưa hợp lệ. Kiểm tra lại.`;
}

export interface ServerFormErrors {
  fields: Partial<Record<CashFlowFieldName, string>>;
  /** Refusals that name no field on this form. */
  other: string[];
}

export function readServerErrors(error: unknown, timing: Timing): ServerFormErrors {
  const result: ServerFormErrors = { fields: {}, other: [] };

  if (!isApiError(error) || error.failure.kind !== 'problem') return result;
  if (error.failure.problem.type !== 'urn:rikkaus:problem:validation-failed') return result;

  for (const entry of error.failure.problem.errors ?? []) {
    const field = entry.field === undefined ? undefined : SERVER_FIELDS[entry.field];

    if (field !== undefined) {
      result.fields[field] = serverMessage(field, entry.message ?? '', timing);
    } else {
      result.other.push('Một số thông tin chưa hợp lệ. Kiểm tra lại rồi gửi lại.');
    }
  }

  return result;
}
