import { DateField, NumberField, TextField } from '@/components/form';
import { currencyUnit, type CurrencyCode } from '@/money';

import { CATEGORY_DETAIL_FIELDS, type AssetCategory, type DetailField } from './asset-catalog';
import { FIELD_LABELS, type AssetFormValues } from './asset-form-model';

const HELPERS: Record<DetailField, string> = {
  symbol: 'Mã do người dùng nhập, không tra cứu.',
  quantity: 'Số cổ phần, đơn vị hoặc chứng chỉ do người dùng nhập.',
  costPerUnit: 'Đơn giá thủ công. Không dùng để tính lãi lỗ.',
  currentPricePerUnit: 'Đơn giá thủ công. Không dùng để tính giá trị hiện tại.',
  interestRate: 'Giả định do người dùng nhập, từ 0 đến 100. Không tính lãi hoặc lợi suất.',
  termMonths: 'Số tháng gửi, ví dụ 12. Ngày đáo hạn được điền theo ngày mua (ngày gửi) cộng kỳ hạn.',
  maturityDate: 'Tự điền theo kỳ hạn; sửa lại nếu sổ tiết kiệm ghi ngày khác. Ngày bạn nhập được ưu tiên.',
};

export interface AssetDetailFieldsProps {
  category: AssetCategory;
  /** The fields to show, from `detailFieldsFor`. */
  fields: readonly DetailField[];
  values: AssetFormValues;
  errors: Partial<Record<DetailField, string>>;
  /** The asset's currency, for the unit beside the per-unit prices; `''` before it is chosen. */
  currency: CurrencyCode | '';
  onChange: (field: DetailField, value: string) => void;
  onBlur: (field: DetailField) => void;
  /** A picked or completely typed maturity date; it validates on change like the form's other dates. */
  onChooseDate: (field: 'maturityDate', value: string) => void;
  /** A maturity date typed only partway: its parse error, shown on blur. */
  onInvalidDate: (field: 'maturityDate', message: string) => void;
  testID: string;
}

/**
 * The optional instrument details a category offers (#54), as plain fields in the form's flow. A
 * category that offers none renders nothing. Every field is optional and entered by hand; none feeds
 * the current value. Amount fields validate on blur, as the rest of the form does (section 8).
 */
export function AssetDetailFields({
  category,
  fields,
  values,
  errors,
  currency,
  onChange,
  onBlur,
  onChooseDate,
  onInvalidDate,
  testID,
}: AssetDetailFieldsProps) {
  if (fields.length === 0) return null;

  const unit = currency === '' ? undefined : currencyUnit(currency);

  const props = (field: DetailField) => ({
    label: FIELD_LABELS[field],
    helperText:
      field === 'quantity' && !CATEGORY_DETAIL_FIELDS[category].includes('quantity')
        ? 'Số đơn vị đang nắm giữ, nếu có ý nghĩa.'
        : HELPERS[field],
    errorText: errors[field],
    onBlur: () => onBlur(field),
    onChangeValue: (next: string) => onChange(field, next),
    testID: `${testID}-${field}`,
    value: values[field],
  });

  return (
    <>
    {fields.map((field) => {
      switch (field) {
        case 'symbol':
          return <TextField key={field} {...props(field)} autoCapitalize="none" />;
        case 'quantity':
          return <NumberField key={field} {...props(field)} allowDecimal />;
        case 'costPerUnit':
        case 'currentPricePerUnit':
          return <NumberField key={field} {...props(field)} allowDecimal unit={unit} />;
        case 'interestRate':
          return <NumberField key={field} {...props(field)} allowDecimal unit="%" />;
        case 'termMonths':
          return <NumberField key={field} {...props(field)} unit="tháng" />;
        case 'maturityDate':
          return (
            <DateField
              key={field}
              {...props(field)}
              onChangeValue={(next) => onChooseDate(field, next)}
              onInvalid={(message) => onInvalidDate(field, message)}
              pickerAccessibilityLabel="Mở bộ chọn ngày đáo hạn"
            />
          );
      }
    })}
    </>
  );
}
