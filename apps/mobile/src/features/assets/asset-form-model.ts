import { isApiError, type ContractSchemas } from '@/api';
import type { FieldError } from '@/components/form';
import {
  fromFormValue,
  toFormValue,
  type DecimalString,
  type ExchangeRateSnapshot,
} from '@/money';
import { addMonths, type IsoDate } from '@/time';

import {
  DETAIL_FIELDS,
  visibleDetailFields,
  visibleOptionalFields,
  type AssetCategory,
  type DetailField,
  type Liquidity,
  type OptionalField,
} from './asset-catalog';
import type { Asset } from './asset-schema';

/**
 * The asset form's values, validation and request bodies. One model serves create and edit, so the
 * two can never disagree about what a valid name or purchase date is.
 *
 * Every value is held as the string its control produces: amounts in the form kit's normalized
 * shape (`6100000000`, `20000,5`), dates as ISO `YYYY-MM-DD`, choices as the API constant or `''`.
 */
export interface AssetFormValues {
  name: string;
  category: AssetCategory | '';
  currentValue: string;
  currency: 'VND' | 'USD' | '';
  valuationDate: string;
  liquidity: Liquidity | '';
  purchaseValue: string;
  purchaseDate: string;
  quantity: string;
  institution: string;
  notes: string;
  symbol: string;
  costPerUnit: string;
  currentPricePerUnit: string;
  interestRate: string;
  termMonths: string;
  maturityDate: string;
}

export type AssetFieldName = keyof AssetFormValues;

export type AssetFormMode = 'create' | 'edit';

export const FIELD_LABELS: Record<AssetFieldName, string> = {
  name: 'Tên tài sản',
  category: 'Danh mục',
  currentValue: 'Giá trị hiện tại',
  currency: 'Tiền tệ',
  valuationDate: 'Ngày định giá',
  liquidity: 'Thanh khoản',
  purchaseValue: 'Giá mua hoặc giá vốn',
  purchaseDate: 'Ngày mua',
  quantity: 'Số lượng',
  institution: 'Tổ chức hoặc nơi lưu giữ',
  notes: 'Ghi chú',
  symbol: 'Mã hoặc mã công cụ',
  costPerUnit: 'Giá vốn mỗi đơn vị',
  currentPricePerUnit: 'Giá hiện tại mỗi đơn vị',
  interestRate: 'Lãi suất hoặc lợi suất dự kiến (%)',
  termMonths: 'Kỳ hạn gửi',
  maturityDate: 'Ngày đáo hạn',
};

/** Detail labels on the read-only detail, where the value already carries its `%`. */
export const DETAIL_DISPLAY_LABELS: Record<DetailField, string> = {
  symbol: FIELD_LABELS.symbol,
  quantity: FIELD_LABELS.quantity,
  costPerUnit: FIELD_LABELS.costPerUnit,
  currentPricePerUnit: FIELD_LABELS.currentPricePerUnit,
  interestRate: 'Lãi suất hoặc lợi suất dự kiến',
  termMonths: FIELD_LABELS.termMonths,
  maturityDate: FIELD_LABELS.maturityDate,
};

/** Visual order, so the error summary and focus follow the form top to bottom. */
const FIELD_ORDER: readonly AssetFieldName[] = [
  'name',
  'category',
  'currentValue',
  'currency',
  'valuationDate',
  'liquidity',
  'symbol',
  'quantity',
  'costPerUnit',
  'currentPricePerUnit',
  'interestRate',
  'termMonths',
  'maturityDate',
  'purchaseValue',
  'purchaseDate',
  'institution',
  'notes',
];

/** Fields the edit form shows read-only: they change through the valuation history only. */
export const FROZEN_ON_EDIT: ReadonlySet<AssetFieldName> = new Set([
  'category',
  'currentValue',
  'currency',
  'valuationDate',
]);

export const LIMITS = { name: 120, institution: 160, notes: 2000, symbol: 32 } as const;

export function emptyAssetForm(category: AssetCategory | ''): AssetFormValues {
  return {
    name: '',
    category,
    currentValue: '',
    currency: '',
    valuationDate: '',
    liquidity: '',
    purchaseValue: '',
    purchaseDate: '',
    quantity: '',
    institution: '',
    notes: '',
    symbol: '',
    costPerUnit: '',
    currentPricePerUnit: '',
    interestRate: '',
    termMonths: '',
    maturityDate: '',
  };
}

export function assetToFormValues(asset: Asset): AssetFormValues {
  const amount = (value: DecimalString | null) => (value === null ? '' : toFormValue(value));

  return {
    name: asset.name,
    category: asset.category,
    currentValue: amount(asset.currentValue),
    currency: asset.currency,
    valuationDate: asset.valuationDate ?? '',
    liquidity: asset.liquidity,
    purchaseValue: amount(asset.purchaseValue),
    purchaseDate: asset.purchaseDate ?? '',
    quantity: amount(asset.quantity),
    institution: asset.institution ?? '',
    notes: asset.notes ?? '',
    symbol: asset.instrument.symbol ?? '',
    costPerUnit: amount(asset.instrument.costPerUnit),
    currentPricePerUnit: amount(asset.instrument.currentPricePerUnit),
    interestRate: amount(asset.instrument.interestRate),
    termMonths: asset.instrument.termMonths ?? '',
    maturityDate: asset.instrument.maturityDate ?? '',
  };
}

/**
 * The detail fields a form shows: the category's matrix plus any field the record already held a
 * value for. Judged on the values the form opened with, so a field never disappears while the user
 * empties it.
 */
export function detailFieldsFor(
  category: AssetCategory,
  opening: AssetFormValues,
  current: AssetFormValues,
): DetailField[] {
  return visibleDetailFields(
    category,
    (field) => opening[field].trim() !== '' || current[field].trim() !== '',
  );
}

/**
 * The optional common fields a form shows, judged like `detailFieldsFor`: the category's matrix
 * plus any field the record opened with or now holds a value in.
 */
export function optionalFieldsFor(
  category: AssetCategory,
  opening: AssetFormValues,
  current: AssetFormValues,
): OptionalField[] {
  return visibleOptionalFields(
    category,
    (field) => opening[field].trim() !== '' || current[field].trim() !== '',
  );
}

/**
 * The maturity the form proposes for a term deposit: the purchase (deposit) date plus the term, or
 * `''` when either is missing or the term is not a valid month count. The user may overwrite it.
 */
export function proposedMaturity(values: Pick<AssetFormValues, 'purchaseDate' | 'termMonths'>): string {
  const months = Number(values.termMonths);

  if (values.purchaseDate === '' || !/^\d+$/.test(values.termMonths) || months < 1 || months > 600) {
    return '';
  }

  return addMonths(values.purchaseDate as IsoDate, months);
}

/** The values with every detail field emptied, for "Để trống toàn bộ chi tiết". */
export function withoutDetails(values: AssetFormValues): AssetFormValues {
  return { ...values, ...Object.fromEntries(DETAIL_FIELDS.map((field) => [field, ''])) };
}

export interface ValidationContext {
  mode: AssetFormMode;
  /** Today as a Vietnamese civil date, the zone the API judges dates in. */
  today: string;
}

function integerDigits(value: DecimalString): number {
  return value.replace('-', '').split('.')[0].replace(/^0+(?=\d)/, '').length;
}

function fractionDigits(value: DecimalString): number {
  return value.split('.')[1]?.length ?? 0;
}

/**
 * Amounts travel as JSON numbers, which hold about 15 significant digits exactly. A longer value
 * would be rounded on the way to the server, so it is refused here rather than silently changed.
 */
const SAFE_SIGNIFICANT_DIGITS = 15;

function tooPrecise(value: DecimalString): boolean {
  return value.replace(/[-.]/g, '').replace(/^0+/, '').length > SAFE_SIGNIFICANT_DIGITS;
}

const TOO_PRECISE = 'Giá trị có quá nhiều chữ số để lưu chính xác, tối đa 15 chữ số.';

function isPositive(value: DecimalString): boolean {
  return !value.startsWith('-') && /[1-9]/.test(value);
}

/**
 * A valuation amount: greater than 0, within the contract's digits, and exact as a JSON number.
 * Shared by the asset form and the valuation form, so both refuse the same values.
 */
export function validateAmount(formValue: string): string | undefined {
  const value = fromFormValue(formValue);
  if (value === null || !isPositive(value)) return 'Nhập giá trị lớn hơn 0.';
  if (integerDigits(value) > 17) return 'Giá trị tối đa 17 chữ số phần nguyên.';
  if (fractionDigits(value) > 2) return 'Giá trị tối đa 2 chữ số thập phân.';
  if (tooPrecise(value)) return TOO_PRECISE;
  return undefined;
}

/**
 * One field's problem, or `undefined`. The copy names the correction, per section 11.1. A field
 * frozen in edit mode is never judged there: the user cannot change it.
 */
export function validateField(
  field: AssetFieldName,
  values: AssetFormValues,
  context: ValidationContext,
): string | undefined {
  if (context.mode === 'edit' && FROZEN_ON_EDIT.has(field)) return undefined;

  switch (field) {
    case 'name': {
      const name = values.name.trim();
      if (name === '') return 'Nhập tên tài sản để tiếp tục.';
      if ([...name].length > LIMITS.name) return 'Tên tài sản tối đa 120 ký tự.';
      return undefined;
    }
    case 'category':
      return values.category === '' ? 'Chọn danh mục tài sản.' : undefined;
    case 'currentValue':
      return validateAmount(values.currentValue);
    case 'currency':
      return values.currency === '' ? 'Chọn VND hoặc USD.' : undefined;
    case 'valuationDate':
      if (values.valuationDate === '') return 'Chọn ngày định giá.';
      if (values.valuationDate > context.today) return 'Ngày định giá không được sau hôm nay.';
      return undefined;
    case 'liquidity':
      return values.liquidity === '' ? 'Chọn mức thanh khoản phù hợp.' : undefined;
    case 'purchaseValue': {
      if (values.purchaseValue === '') return undefined;
      const value = fromFormValue(values.purchaseValue);
      if (value === null) return 'Nhập giá mua bằng số, ví dụ 5.800.000.000.';
      if (integerDigits(value) > 17) return 'Giá mua tối đa 17 chữ số phần nguyên.';
      if (tooPrecise(value)) return TOO_PRECISE;
      return undefined;
    }
    case 'purchaseDate':
      if (values.purchaseDate === '') return undefined;
      if (values.purchaseDate > context.today) return 'Ngày mua không được sau hôm nay.';
      if (values.valuationDate !== '' && values.purchaseDate > values.valuationDate) {
        return 'Ngày mua không được sau ngày định giá.';
      }
      return undefined;
    case 'quantity': {
      if (values.quantity === '') return undefined;
      const value = fromFormValue(values.quantity);
      if (value === null || !isPositive(value)) return 'Số lượng phải lớn hơn 0.';
      if (fractionDigits(value) > 6) return 'Số lượng tối đa 6 chữ số thập phân.';
      if (integerDigits(value) > 13) return 'Số lượng tối đa 13 chữ số phần nguyên.';
      if (tooPrecise(value)) return TOO_PRECISE;
      return undefined;
    }
    case 'symbol':
      return [...values.symbol.trim()].length > LIMITS.symbol
        ? 'Mã tối đa 32 ký tự.'
        : undefined;
    case 'costPerUnit':
    case 'currentPricePerUnit': {
      if (values[field] === '') return undefined;
      const value = fromFormValue(values[field]);
      if (value === null) return 'Nhập đơn giá bằng số, ví dụ 24.150,5.';
      if (value.startsWith('-')) return 'Đơn giá không được âm.';
      if (fractionDigits(value) > 6) return 'Đơn giá tối đa 6 chữ số thập phân.';
      if (integerDigits(value) > 13) return 'Đơn giá tối đa 13 chữ số phần nguyên.';
      if (tooPrecise(value)) return TOO_PRECISE;
      return undefined;
    }
    case 'interestRate': {
      if (values.interestRate === '') return undefined;
      const value = fromFormValue(values.interestRate);
      if (value === null) return 'Nhập lãi suất bằng số, ví dụ 6,25.';
      if (value.startsWith('-')) return 'Lãi suất không được âm.';
      if (integerDigits(value) > 3 || Number(value) > 100) return 'Lãi suất tối đa 100%.';
      if (fractionDigits(value) > 4) return 'Lãi suất tối đa 4 chữ số thập phân.';
      return undefined;
    }
    case 'termMonths': {
      if (values.termMonths === '') return undefined;
      const months = Number(values.termMonths);
      if (!/^\d+$/.test(values.termMonths) || months < 1 || months > 600) {
        return 'Kỳ hạn gửi là số tháng nguyên, từ 1 đến 600.';
      }
      return undefined;
    }
    case 'maturityDate':
      if (values.maturityDate === '') return undefined;
      if (values.purchaseDate !== '' && values.maturityDate < values.purchaseDate) {
        return 'Ngày đáo hạn không được trước ngày mua (ngày gửi).';
      }
      return undefined;
    case 'institution':
      return [...values.institution.trim()].length > LIMITS.institution
        ? 'Tổ chức hoặc nơi lưu giữ tối đa 160 ký tự.'
        : undefined;
    case 'notes':
      return [...values.notes.trim()].length > LIMITS.notes
        ? 'Ghi chú tối đa 2.000 ký tự.'
        : undefined;
  }
}

export function validateAssetForm(
  values: AssetFormValues,
  context: ValidationContext,
): FieldError[] {
  return FIELD_ORDER.flatMap((field) => {
    const message = validateField(field, values, context);

    return message === undefined ? [] : [{ name: field, label: FIELD_LABELS[field], message }];
  });
}

export type CreateAssetBody = ContractSchemas['CreateAssetRequest'];
export type UpdateAssetBody = ContractSchemas['UpdateAssetMetadataRequest'];

/** JSON numbers from exact decimal strings; realistic portfolio figures are far below 2^53. */
const toNumber = (value: string) => {
  const decimal = fromFormValue(value);

  return decimal === null ? undefined : Number(decimal);
};

const optionalText = (value: string) => (value.trim() === '' ? undefined : value.trim());

const optionalDate = (value: string) => (value === '' ? undefined : value);

const optionalNumber = (value: string) => (value === '' ? undefined : toNumber(value));

/**
 * The optional members both bodies carry. A detail field the category does not show is always
 * empty here (create starts empty; edit shows every field that holds a stored value), so sending
 * every non-empty detail sends exactly what the user sees.
 */
function optionalMembers(values: AssetFormValues) {
  return {
    purchaseValue: optionalNumber(values.purchaseValue),
    purchaseDate: optionalDate(values.purchaseDate),
    institution: optionalText(values.institution),
    notes: optionalText(values.notes),
    quantity: optionalNumber(values.quantity),
    symbol: optionalText(values.symbol),
    costPerUnit: optionalNumber(values.costPerUnit),
    currentPricePerUnit: optionalNumber(values.currentPricePerUnit),
    interestRate: optionalNumber(values.interestRate),
    termMonths: values.termMonths === '' ? undefined : Number(values.termMonths),
    maturityDate: optionalDate(values.maturityDate),
  };
}

/**
 * The create body. A USD asset carries the declared settings rate as the rate snapshot of its
 * first valuation record, so its detail can show the rate the value was entered at. Without a
 * declared rate the record is created without one: the design's partial state, not an error.
 */
export function toCreateBody(
  values: AssetFormValues,
  rate: ExchangeRateSnapshot | null,
): CreateAssetBody {
  const usd = values.currency === 'USD' && rate !== null;

  return {
    name: values.name.trim(),
    category: values.category as AssetCategory,
    currentValue: toNumber(values.currentValue) as number,
    currency: values.currency as 'VND' | 'USD',
    valuationDate: values.valuationDate,
    liquidity: values.liquidity as Liquidity,
    ...optionalMembers(values),
    ...(usd ? { usdToVndRate: Number(rate.usdToVndRate), rateEffectiveDate: rate.effectiveDate } : {}),
  };
}

/**
 * The edit body. `PUT` replaces the record and an omitted member is cleared, so every stored
 * editable member is sent back from the form, which starts from the stored record and shows every
 * detail that holds a value. Only a field the user emptied is left out.
 */
export function toUpdateBody(values: AssetFormValues): UpdateAssetBody {
  return {
    name: values.name.trim(),
    liquidity: values.liquidity as Liquidity,
    ...optionalMembers(values),
  };
}

/**
 * Vietnamese copy for a field the server refused. The English `errors[].message` is matched as a
 * key and never shown, as the API contract requires.
 */
function serverMessage(field: AssetFieldName, message: string): string {
  const text = message.toLowerCase();

  if (text.includes('blank')) {
    return (
      validateField(field, emptyAssetForm(''), CREATE_CONTEXT) ??
      `${FIELD_LABELS[field]} chưa hợp lệ. Kiểm tra lại.`
    );
  }
  if (text.includes('later than the valuation date')) {
    return 'Ngày mua không được sau ngày định giá đầu tiên trong lịch sử định giá.';
  }
  if (text.includes('earlier than the purchase date')) {
    return 'Ngày đáo hạn không được trước ngày mua (ngày gửi).';
  }
  if (text.includes('future')) return `${FIELD_LABELS[field]} không được sau hôm nay.`;
  if (text.includes('greater than zero') || text.includes('positive')) {
    return field === 'currentValue' ? 'Nhập giá trị lớn hơn 0.' : `${FIELD_LABELS[field]} phải lớn hơn 0.`;
  }
  if (text.includes('must not be set')) {
    return `${FIELD_LABELS[field]} không áp dụng cho danh mục này. Xóa giá trị rồi lưu lại.`;
  }
  if (text.includes('negative')) return `${FIELD_LABELS[field]} không được âm.`;
  if (text.includes('null character')) {
    return 'Có ký tự không hợp lệ. Xóa ký tự đặc biệt rồi thử lại.';
  }
  if (text.includes('at most')) return `${FIELD_LABELS[field]} vượt quá giới hạn cho phép.`;

  return `${FIELD_LABELS[field]} chưa hợp lệ. Kiểm tra lại.`;
}

const CREATE_CONTEXT: ValidationContext = { mode: 'create', today: '9999-12-31' };

export interface ServerFormErrors {
  fields: Partial<Record<AssetFieldName, string>>;
  /** Refusals that name no field on this form, such as the rate snapshot. */
  other: string[];
}

export function readServerErrors(error: unknown): ServerFormErrors {
  const result: ServerFormErrors = { fields: {}, other: [] };

  if (!isApiError(error) || error.failure.kind !== 'problem') return result;
  if (error.failure.problem.type !== 'urn:rikkaus:problem:validation-failed') return result;

  for (const entry of error.failure.problem.errors ?? []) {
    const field = entry.field as AssetFieldName | undefined;

    if (field !== undefined && field in FIELD_LABELS) {
      result.fields[field] = serverMessage(field, entry.message ?? '');
    } else {
      result.other.push(
        entry.field === 'usdToVndRate' || entry.field === 'rateEffectiveDate'
          ? 'Tỷ giá USD/VND đang khai báo chưa hợp lệ. Kiểm tra lại tỷ giá trong phần cài đặt.'
          : 'Một số thông tin chưa hợp lệ. Kiểm tra lại rồi gửi lại.',
      );
    }
  }

  return result;
}
