import { isApiError, type ContractSchemas } from '@/api';
import type { FieldError } from '@/components/form';
import { validateRate } from '@/features/settings/exchange-rate-api';
import {
  convertToReporting,
  fromFormValue,
  toFormValue,
  type Conversion,
  type CurrencyCode,
  type DecimalString,
  type ExchangeRateSnapshot,
} from '@/money';
import type { IsoDate } from '@/time';

import { validateAmount } from './asset-form-model';
import type { Asset, ValuationRecord } from './asset-schema';

/**
 * The valuation form's values, validation and request body. One model serves a new valuation and a
 * correction, which differ only in where the values start and in the reason being required.
 *
 * Values are held as the strings their controls produce: amounts in the form kit's normalized shape
 * (`21250`, `25100,5`) and dates as ISO `YYYY-MM-DD`. The currency is not a form value: it is the
 * asset's, fixed by the contract.
 */
export interface ValuationFormValues {
  value: string;
  effectiveDate: string;
  usdToVndRate: string;
  rateEffectiveDate: string;
  note: string;
}

export type ValuationFieldName = keyof ValuationFormValues;

export interface ValuationFormContext {
  currency: CurrencyCode;
  /** Today as a Vietnamese civil date, the zone the API judges dates in. */
  today: string;
  /** The asset's purchase date; a valuation cannot be dated before it. */
  purchaseDate: IsoDate | null;
  /** A correction must say why it exists. */
  correcting: boolean;
}

export const VALUATION_FIELD_LABELS: Record<ValuationFieldName, string> = {
  value: 'Giá trị',
  effectiveDate: 'Ngày định giá',
  usdToVndRate: 'Tỷ giá USD/VND đã dùng',
  rateEffectiveDate: 'Ngày tỷ giá',
  note: 'Ghi chú',
};

/** The reason field's label when the form records a correction. */
export const CORRECTION_REASON_LABEL = 'Lý do điều chỉnh';

export function fieldLabel(field: ValuationFieldName, context: ValuationFormContext): string {
  return field === 'note' && context.correcting
    ? CORRECTION_REASON_LABEL
    : VALUATION_FIELD_LABELS[field];
}

export const VALUATION_FIELD_ORDER: readonly ValuationFieldName[] = [
  'value',
  'effectiveDate',
  'usdToVndRate',
  'rateEffectiveDate',
  'note',
];

export const NOTE_LIMIT = 2000;

/**
 * A new valuation starts empty except for the rate: a USD value is recorded at the rate the user
 * declared in settings, which they may change for this record. It is the user's own declaration,
 * not a guessed answer.
 */
export function emptyValuationForm(rate: ExchangeRateSnapshot | null): ValuationFormValues {
  return {
    value: '',
    effectiveDate: '',
    usdToVndRate: rate === null ? '' : toFormValue(rate.usdToVndRate),
    rateEffectiveDate: rate?.effectiveDate ?? '',
    note: '',
  };
}

/**
 * A correction starts from the record it corrects, so the user changes only what was wrong. The
 * reason starts empty: the original's note explains the original, not the correction.
 */
export function correctionForm(
  original: ValuationRecord,
  fallbackRate: ExchangeRateSnapshot | null,
): ValuationFormValues {
  const rate = original.rate ?? fallbackRate;

  return {
    value: toFormValue(original.value),
    effectiveDate: original.effectiveDate ?? '',
    usdToVndRate: rate === null ? '' : toFormValue(rate.usdToVndRate),
    rateEffectiveDate: rate?.effectiveDate ?? '',
    note: '',
  };
}

export function validateValuationField(
  field: ValuationFieldName,
  values: ValuationFormValues,
  context: ValuationFormContext,
): string | undefined {
  const usd = context.currency === 'USD';

  switch (field) {
    case 'value':
      return validateAmount(values.value);
    case 'effectiveDate':
      if (values.effectiveDate === '') return 'Chọn ngày định giá.';
      if (values.effectiveDate > context.today) return 'Ngày định giá không được sau hôm nay.';
      if (context.purchaseDate !== null && values.effectiveDate < context.purchaseDate) {
        return 'Ngày định giá không được trước ngày mua tài sản.';
      }
      return undefined;
    case 'usdToVndRate':
      return usd ? validateRate(values.usdToVndRate).error : undefined;
    case 'rateEffectiveDate':
      if (!usd) return undefined;
      if (values.rateEffectiveDate === '') return 'Chọn ngày tỷ giá.';
      if (values.rateEffectiveDate > context.today) return 'Ngày tỷ giá không được sau hôm nay.';
      return undefined;
    case 'note': {
      const note = values.note.trim();
      if (context.correcting && note === '') return 'Nhập lý do trước khi lưu.';
      /** UTF-16 units, as the server's length check counts them. */
      if (note.length > NOTE_LIMIT) return `${fieldLabel('note', context)} tối đa 2.000 ký tự.`;
      return undefined;
    }
  }
}

export function validateValuationForm(
  values: ValuationFormValues,
  context: ValuationFormContext,
): FieldError[] {
  return VALUATION_FIELD_ORDER.flatMap((field) => {
    const message = validateValuationField(field, values, context);

    return message === undefined
      ? []
      : [{ name: field, label: fieldLabel(field, context), message }];
  });
}

/**
 * The reporting value the record will carry, for the form's preview: the VND amount itself, the
 * USD amount at the rate typed into the form, or nothing while either is not yet a valid number.
 */
export function previewConversion(
  values: ValuationFormValues,
  context: ValuationFormContext,
): Conversion | null {
  const value = fromFormValue(values.value);

  if (value === null || validateAmount(values.value) !== undefined) return null;
  if (context.currency !== 'USD') return convertToReporting(value, context.currency, null);

  const rate = validateRate(values.usdToVndRate);

  if (rate.error !== undefined || values.rateEffectiveDate === '') return null;

  return convertToReporting(value, 'USD', {
    usdToVndRate: rate.value,
    effectiveDate: values.rateEffectiveDate as IsoDate,
  });
}

export type RecordValuationBody = ContractSchemas['RecordValuationRequest'];

/** Valid form values only; `validateValuationForm` has already passed. */
export function toRecordValuationBody(
  values: ValuationFormValues,
  context: ValuationFormContext,
  correctsValuationId: string | null,
): RecordValuationBody {
  const note = values.note.trim();
  const usd = context.currency === 'USD';

  return {
    value: Number(fromFormValue(values.value) as DecimalString),
    currency: context.currency,
    effectiveDate: values.effectiveDate,
    ...(usd
      ? {
          usdToVndRate: Number(validateRate(values.usdToVndRate).value),
          rateEffectiveDate: values.rateEffectiveDate,
        }
      : {}),
    ...(note === '' ? {} : { note }),
    ...(correctsValuationId === null ? {} : { correctsValuationId }),
  };
}

/**
 * Vietnamese copy for a field the server refused. The English `errors[].message` is matched as a
 * key and never shown, as the API contract requires.
 */
function serverMessage(field: ValuationFieldName, message: string, context: ValuationFormContext): string {
  const text = message.toLowerCase();
  const label = fieldLabel(field, context);

  if (text.includes('earlier than the purchase date')) {
    return 'Ngày định giá không được trước ngày mua tài sản.';
  }
  if (text.includes('future')) return `${label} không được sau hôm nay.`;
  if (text.includes('greater than zero') || text.includes('negative')) {
    return field === 'value' ? 'Nhập giá trị lớn hơn 0.' : `${label} phải lớn hơn 0.`;
  }
  if (text.includes('together with')) return 'Nhập cả tỷ giá và ngày tỷ giá.';
  if (text.includes('when correcting')) return 'Nhập lý do trước khi lưu.';
  if (text.includes('at most')) return `${label} vượt quá giới hạn cho phép.`;
  if (text.includes('must not be null')) return `Nhập ${label.toLowerCase()} để tiếp tục.`;

  return `${label} chưa hợp lệ. Kiểm tra lại.`;
}

export interface ServerValuationErrors {
  fields: Partial<Record<ValuationFieldName, string>>;
  /** Refusals that name no field on this form, such as the currency or the corrected record. */
  other: string[];
}

export function readValuationServerErrors(
  error: unknown,
  context: ValuationFormContext,
): ServerValuationErrors {
  const result: ServerValuationErrors = { fields: {}, other: [] };

  if (!isApiError(error) || error.failure.kind !== 'problem') return result;
  if (error.failure.problem.type !== 'urn:rikkaus:problem:validation-failed') return result;

  for (const entry of error.failure.problem.errors ?? []) {
    const field = entry.field as ValuationFieldName | undefined;

    if (field !== undefined && Object.hasOwn(VALUATION_FIELD_LABELS, field)) {
      result.fields[field] = serverMessage(field, entry.message ?? '', context);
    } else if (entry.field === 'currency') {
      result.other.push('Tiền tệ phải trùng với tiền tệ của tài sản. Mở lại tài sản rồi thử lại.');
    } else if (entry.field === 'correctsValuationId') {
      result.other.push('Bản ghi cần điều chỉnh không còn thuộc tài sản này. Mở lại lịch sử rồi thử lại.');
    } else {
      result.other.push('Một số thông tin chưa hợp lệ. Kiểm tra lại rồi gửi lại.');
    }
  }

  return result;
}

export function valuationContext(asset: Asset, today: string, correcting: boolean): ValuationFormContext {
  return { currency: asset.currency, today, purchaseDate: asset.purchaseDate, correcting };
}
