import { useRef, useState } from 'react';
import { StyleSheet, View } from 'react-native';
import { Text } from 'react-native-paper';

import { classifyApiError } from '@/api';
import { ActionButton } from '@/components/action';
import { StateView } from '@/components/feedback';
import {
  CurrencyField,
  DateField,
  FormShell,
  SelectField,
  TextField,
  TextareaField,
  useUnsavedChanges,
} from '@/components/form';
import { UnsavedChangesDialog } from '@/components/overlay';
import { currencyInputOptions, formatRateLine, type ExchangeRateSnapshot } from '@/money';
import { todayInProductZone } from '@/time';
import { spacing } from '@/ui/tokens';
import { useAppTheme } from '@/ui/theme';

import { CATEGORY_LABELS, CURRENCY_OPTIONS, DETAIL_FIELDS, LIQUIDITY_OPTIONS } from './asset-catalog';
import { AssetDetailFields } from './asset-detail-fields';
import {
  FIELD_LABELS,
  detailFieldsFor,
  optionalFieldsFor,
  proposedMaturity,
  withoutDetails,
  readServerErrors,
  validateAssetForm,
  validateField,
  type AssetFieldName,
  type AssetFormMode,
  type AssetFormValues,
} from './asset-form-model';

export interface AssetFormProps {
  mode: AssetFormMode;
  initialValues: AssetFormValues;
  /** Saves the values. A thrown API error is shown on the form, with the input preserved. */
  onSubmit: (values: AssetFormValues) => Promise<void>;
  /** Leaves the form; called directly when clean, after the unsaved-changes dialog when dirty. */
  onLeave: () => void;
  /** Create only: returns to the category picker. */
  onChangeCategory?: () => void;
  /** The declared settings rate, used to explain how a USD value will be reported. */
  rate?: ExchangeRateSnapshot | null;
  submitLabel: string;
  testID?: string;
}

/**
 * The common asset form of the accepted design (#51): required fields first, then the optional
 * ones, with no financially meaningful default preselected (section 8).
 *
 * Amount and date fields validate on blur and on submit, never while typing; selections validate
 * on change. In edit mode the value, currency, valuation date and category are read-only, because
 * a value changes only by adding a valuation record.
 */
export function AssetForm({
  mode,
  initialValues,
  onSubmit,
  onLeave,
  onChangeCategory,
  rate,
  submitLabel,
  testID = 'asset-form',
}: AssetFormProps) {
  const theme = useAppTheme();
  const unsaved = useUnsavedChanges();
  const [values, setValues] = useState(initialValues);
  /**
   * The values the form opened with, frozen: a background refetch rebuilds `initialValues`, and a
   * detail field must not vanish while its typed value would still be saved.
   */
  const [opening] = useState(initialValues);
  const [errors, setErrors] = useState<Partial<Record<AssetFieldName, string>>>({});
  const [requestError, setRequestError] = useState<{ title: string; detail: string } | null>(null);
  /** Where the user asked to go while the form was dirty; null when no dialog is open. */
  const [leaving, setLeaving] = useState<null | (() => void)>(null);
  /**
   * A date typed only partway (`12/0`) is not yet a wrong date. Its parse error is held here and
   * shown on blur, never while the user is still typing (section 8).
   */
  const typedDateError = useRef<
    Partial<Record<'valuationDate' | 'purchaseDate' | 'maturityDate', string>>
  >({});

  const context = { mode, today: todayInProductZone() };

  /**
   * The maturity a term deposit shows after a change of its deposit date or term. While the field is
   * empty or still holds what the previous date and term gave, it is refilled from the new ones; once
   * the user has entered a different date, theirs wins and is never overwritten.
   */
  const withProposedMaturity = (current: AssetFormValues, next: AssetFormValues): AssetFormValues =>
    current.maturityDate === '' || current.maturityDate === proposedMaturity(current)
      ? { ...next, maturityDate: proposedMaturity(next) }
      : next;

  const set = <K extends AssetFieldName>(field: K, value: AssetFormValues[K]) => {
    setValues((current) => {
      const next = { ...current, [field]: value };

      return field === 'termMonths' || field === 'purchaseDate'
        ? withProposedMaturity(current, next)
        : next;
    });
    unsaved.markChanged();
  };

  /** Re-judges one field against the latest values, so a fixed error clears. */
  const judge = (field: AssetFieldName, next: AssetFormValues = values) =>
    setErrors((current) => ({ ...current, [field]: validateField(field, next, context) }));

  /** Typing never shows an error; it only clears one the user is correcting. */
  const change = <K extends AssetFieldName>(field: K, value: AssetFormValues[K]) => {
    set(field, value);
    if (errors[field] !== undefined) {
      setErrors((current) => ({ ...current, [field]: undefined }));
    }
  };

  /** Selections and picked dates are complete values, so they validate on change. */
  const choose = <K extends AssetFieldName>(field: K, value: AssetFormValues[K]) => {
    const next = { ...values, [field]: value };

    set(field, value);
    judge(field, next);
    if (field === 'valuationDate' && next.purchaseDate !== '') judge('purchaseDate', next);
    if (field === 'purchaseDate' && values.maturityDate !== '') {
      judge('maturityDate', withProposedMaturity(values, next));
    }
    if (field === 'currency' && next.currentValue !== '') judge('currentValue', next);
  };

  const fieldProps = (field: AssetFieldName) => ({
    label: FIELD_LABELS[field],
    errorText: errors[field],
    testID: `${testID}-${field}`,
  });

  const frozen = mode === 'edit';
  /** A stored detail stays on screen while it is emptied, and anything holding a value shows. */
  const detailFields =
    values.category === '' ? [] : detailFieldsFor(values.category, opening, values);
  /** The same rule for the optional common fields: the category's own, plus any holding a value. */
  const optionalFields = new Set(
    values.category === '' ? [] : optionalFieldsFor(values.category, opening, values),
  );

  const clearDetails = () => {
    setValues((current) => withoutDetails(current));
    setErrors((current) => ({
      ...current,
      ...Object.fromEntries(DETAIL_FIELDS.map((field) => [field, undefined])),
    }));
    unsaved.markChanged();
  };
  const amountOptions = currencyInputOptions(values.currency === '' ? 'VND' : values.currency);

  /** Every way out of a dirty form asks first: Hủy and Đổi danh mục alike (section 8). */
  const leaveTo = (destination: () => void) =>
    unsaved.isDirty ? setLeaving(() => destination) : destination();
  const leave = () => leaveTo(onLeave);

  return (
    <View style={styles.form}>
      {requestError === null ? null : (
        <StateView
          detail={
            <Text style={{ color: theme.colors.onSurfaceVariant }} variant="bodyMedium">
              {requestError.detail}
            </Text>
          }
          icon="alert-circle-outline"
          live="assertive"
          message={requestError.title}
          testID={`${testID}-request-error`}
          tone="error"
        />
      )}

      <FormShell
        cancelLabel="Hủy"
        onCancel={leave}
        onSubmit={async () => {
          setRequestError(null);

          try {
            await onSubmit(values);
            unsaved.markSaved();
          } catch (error) {
            const server = readServerErrors(error);
            const failure = classifyApiError(error);

            setErrors((current) => ({ ...current, ...server.fields }));
            setRequestError({
              title: mode === 'create' ? 'Không thể lưu tài sản' : 'Không thể lưu thông tin',
              detail: [
                Object.keys(server.fields).length > 0
                  ? 'Kiểm tra các trường được đánh dấu.'
                  : failure.message,
                ...server.other,
                'Nội dung đã nhập được giữ nguyên.',
                failure.referenceLabel,
              ]
                .filter(Boolean)
                .join(' '),
            });
          }
        }}
        submitLabel={submitLabel}
        testID={testID}
        validate={() => {
          const found = validateAssetForm(values, context);

          setErrors(Object.fromEntries(found.map((entry) => [entry.name, entry.message])));

          return found;
        }}
      >
        <Text accessibilityRole="header" variant="titleMedium">
          Thông tin chung
        </Text>

        <TextField
          {...fieldProps('name')}
          onBlur={() => judge('name')}
          onChangeValue={(next) => change('name', next)}
          required
          value={values.name}
        />

        <View style={styles.inline}>
          <TextField
            {...fieldProps('category')}
            helperText={
              frozen ? 'Chỉ đọc. Danh mục được giữ cố định sau khi tạo.' : 'Được chọn ở bước trước.'
            }
            readOnly
            required
            value={values.category === '' ? '' : CATEGORY_LABELS[values.category]}
          />
          {onChangeCategory === undefined ? null : (
            <ActionButton onPress={() => leaveTo(onChangeCategory)} testID={`${testID}-change-category`} variant="text">
              Đổi danh mục
            </ActionButton>
          )}
        </View>

        <CurrencyField
          {...fieldProps('currentValue')}
          {...amountOptions}
          helperText={
            frozen
              ? 'Chỉ đọc. Giá trị mới được ghi bằng một lần định giá mới, không sửa ở đây.'
              : values.currency === 'USD'
                ? rate
                  ? `Giá trị báo cáo sẽ quy đổi theo ${formatRateLine(rate)}.`
                  : 'Chưa có tỷ giá USD/VND. Giá trị gốc vẫn được lưu; giá trị VND hiển thị khi có tỷ giá.'
                : 'Nhập giá trị bạn đánh giá tại ngày định giá.'
          }
          onBlur={() => judge('currentValue')}
          onChangeValue={(next) => change('currentValue', next)}
          readOnly={frozen}
          required
          value={values.currentValue}
        />

        {frozen ? (
          <TextField
            {...fieldProps('currency')}
            helperText="Chỉ đọc. Tiền tệ là thuộc tính cố định của tài sản."
            readOnly
            required
            value={values.currency}
          />
        ) : (
          <SelectField
            {...fieldProps('currency')}
            emptyLabel="Chọn tiền tệ"
            helperText="VND hoặc USD. Không có lựa chọn mặc định."
            onChangeValue={(next) => choose('currency', next as AssetFormValues['currency'])}
            options={CURRENCY_OPTIONS}
            required
            value={values.currency}
          />
        )}

        <DateField
          {...fieldProps('valuationDate')}
          helperText={frozen ? 'Chỉ đọc. Ngày của lần định giá hiện tại.' : 'Ngày giá trị này đúng.'}
          onBlur={() => {
            const typed = typedDateError.current.valuationDate;
            if (typed === undefined) judge('valuationDate');
            else setErrors((current) => ({ ...current, valuationDate: typed }));
          }}
          onChangeValue={(next) => {
            typedDateError.current.valuationDate = undefined;
            choose('valuationDate', next);
          }}
          onInvalid={(message) => {
            typedDateError.current.valuationDate = message;
          }}
          pickerAccessibilityLabel="Mở bộ chọn ngày định giá"
          readOnly={frozen}
          required
          value={values.valuationDate}
        />

        <SelectField
          {...fieldProps('liquidity')}
          emptyLabel="Chọn mức thanh khoản"
          helperText="Đánh giá định tính theo khả năng chuyển đổi thành tiền. Không có lựa chọn mặc định."
          onChangeValue={(next) => choose('liquidity', next as AssetFormValues['liquidity'])}
          options={LIQUIDITY_OPTIONS}
          required
          value={values.liquidity}
        />

        {values.category === '' ? null : (
          <AssetDetailFields
            category={values.category}
            currency={values.currency}
            errors={errors}
            fields={detailFields}
            onBlur={(field) => {
              const typed = field === 'maturityDate' ? typedDateError.current.maturityDate : undefined;
              if (typed === undefined) judge(field);
              else setErrors((current) => ({ ...current, maturityDate: typed }));
            }}
            onChange={(field, next) => change(field, next)}
            onChooseDate={(field, next) => {
              typedDateError.current.maturityDate = undefined;
              choose(field, next);
            }}
            onInvalidDate={(_field, message) => {
              typedDateError.current.maturityDate = message;
            }}
            onClearAll={clearDetails}
            testID={testID}
            values={values}
          />
        )}

        {optionalFields.size === 0 ? null : (
          <Text accessibilityRole="header" style={styles.section} variant="titleMedium">
            Thông tin tùy chọn
          </Text>
        )}

        {optionalFields.has('purchaseValue') ? (
          <CurrencyField
            {...fieldProps('purchaseValue')}
            {...amountOptions}
            helperText="Cùng tiền tệ với giá trị hiện tại."
            onBlur={() => judge('purchaseValue')}
            onChangeValue={(next) => change('purchaseValue', next)}
            value={values.purchaseValue}
          />
        ) : null}

        {optionalFields.has('purchaseDate') ? (
          <DateField
            {...fieldProps('purchaseDate')}
            helperText="Không sau ngày định giá."
            onBlur={() => {
              const typed = typedDateError.current.purchaseDate;
              if (typed === undefined) judge('purchaseDate');
              else setErrors((current) => ({ ...current, purchaseDate: typed }));
            }}
            onChangeValue={(next) => {
              typedDateError.current.purchaseDate = undefined;
              choose('purchaseDate', next);
            }}
            onInvalid={(message) => {
              typedDateError.current.purchaseDate = message;
            }}
            pickerAccessibilityLabel="Mở bộ chọn ngày mua"
            value={values.purchaseDate}
          />
        ) : null}

        {optionalFields.has('institution') ? (
          <TextField
            {...fieldProps('institution')}
            onBlur={() => judge('institution')}
            onChangeValue={(next) => change('institution', next)}
            value={values.institution}
          />
        ) : null}

        {optionalFields.has('notes') ? (
          <TextareaField
            {...fieldProps('notes')}
            onBlur={() => judge('notes')}
            onChangeValue={(next) => change('notes', next)}
            value={values.notes}
          />
        ) : null}
      </FormShell>

      <UnsavedChangesDialog
        consequence={
          mode === 'create'
            ? 'Tài sản chưa được lưu. Nếu rời đi, nội dung vừa nhập sẽ mất.'
            : 'Các thay đổi chưa được lưu. Nếu rời đi, thông tin sẽ giữ như trước khi sửa.'
        }
        discardLabel="Bỏ thay đổi"
        isDirty={unsaved.isDirty}
        keepEditingLabel="Tiếp tục chỉnh sửa"
        onDiscard={() => {
          const destination = leaving ?? onLeave;
          setLeaving(null);
          unsaved.reset();
          destination();
        }}
        onKeepEditing={() => setLeaving(null)}
        testID={`${testID}-unsaved`}
        title="Giữ thay đổi chưa lưu?"
        visible={leaving !== null}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  form: {
    gap: spacing.md,
  },
  inline: {
    gap: spacing.xs,
  },
  section: {
    marginTop: spacing.sm,
  },
});
