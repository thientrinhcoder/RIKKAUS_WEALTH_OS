import { StyleSheet, View } from 'react-native';
import { Text } from 'react-native-paper';

import { ActionButton } from '@/components/action';
import { DateField, NumberField, TextField } from '@/components/form';
import { currencyUnit, type CurrencyCode } from '@/money';
import { spacing } from '@/ui/tokens';
import { useAppTheme } from '@/ui/theme';

import {
  CATEGORY_DETAIL_FIELDS,
  CATEGORY_DETAIL_OMISSION,
  type AssetCategory,
  type DetailField,
} from './asset-catalog';
import { FIELD_LABELS, type AssetFormValues } from './asset-form-model';
import { ManualNote } from './asset-screen-parts';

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
  onClearAll: () => void;
  testID: string;
}

/**
 * "Chi tiết theo loại" of the accepted design (#54): the optional instrument details a category
 * offers, or the reason it offers none. Every field is optional and entered by hand; none feeds the
 * current value. Amount fields validate on blur, as the rest of the form does (section 8).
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
  onClearAll,
  testID,
}: AssetDetailFieldsProps) {
  const theme = useAppTheme();
  const section = `${testID}-details`;

  if (fields.length === 0) {
    return (
      <View style={styles.section} testID={section}>
        <Text accessibilityRole="header" variant="titleMedium">
          Chi tiết theo loại
        </Text>
        <ManualNote testID={`${section}-omitted`} title="Không hiển thị trường công cụ">
          {CATEGORY_DETAIL_OMISSION[category] ?? 'Thông tin chung đã đủ cho loại tài sản này.'}
        </ManualNote>
      </View>
    );
  }

  const unit = currency === '' ? undefined : currencyUnit(currency);
  const hasAny = fields.some((field) => values[field] !== '');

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
    <View style={styles.section} testID={section}>
      <View style={styles.head}>
        <Text accessibilityRole="header" variant="titleMedium">
          Chi tiết theo loại
        </Text>
        <Text style={{ color: theme.colors.onSurfaceVariant }} variant="bodyMedium">
          Hữu ích cho vị thế công cụ, nhưng mọi trường đều tùy chọn.
        </Text>
      </View>

      <ManualNote testID={`${section}-manual`} title="Chỉ nhập thủ công">
        Không có nguồn giá trực tiếp. Giá trị hiện tại không được tính từ số lượng hoặc đơn giá.
      </ManualNote>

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

      {/* Kept in place when there is nothing to clear, so focus never lands on a removed control. */}
      <View style={styles.clear}>
        <ActionButton
          disabled={!hasAny}
          onPress={onClearAll}
          testID={`${section}-clear`}
          variant="text"
        >
          Để trống toàn bộ chi tiết
        </ActionButton>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  section: {
    gap: spacing.md,
    marginTop: spacing.sm,
  },
  head: {
    gap: spacing.xs,
  },
  clear: {
    alignItems: 'flex-start',
  },
});
