import { useState } from 'react';
import { StyleSheet, View } from 'react-native';
import { Checkbox, Text } from 'react-native-paper';

import { classifyApiError } from '@/api';
import { ActionButton } from '@/components/action';
import { CardShell } from '@/components/data';
import { StateView, StatusIndicator } from '@/components/feedback';
import {
  CurrencyField,
  DateField,
  FormShell,
  NumberField,
  SelectField,
  TextField,
  TextareaField,
  useUnsavedChanges,
} from '@/components/form';
import { UnsavedChangesDialog } from '@/components/overlay';
import { CURRENCY_OPTIONS } from '@/features/assets/asset-catalog';
import { focusFieldByTestId } from '@/features/settings/focus-field';
import { currencyInputOptions, fromFormValue } from '@/money';
import { todayInProductZone } from '@/time';
import { spacing } from '@/ui/tokens';
import { useAppTheme } from '@/ui/theme';

import { CollateralPicker, collateralName, useOwnedAssets } from './collateral-picker';
import {
  FREQUENCY_OPTIONS,
  LIABILITY_CATEGORY_LABELS,
  allowsNotApplicable,
} from './liability-catalog';
import {
  FIELD_LABELS,
  readServerErrors,
  validateField,
  validateLiabilityForm,
  type LiabilityFieldName,
  type LiabilityFormMode,
  type LiabilityFormValues,
} from './liability-form-model';
import { formatUsdConversion } from './liability-schema';

type DateFieldName = 'rateEffectiveDate' | 'startDate' | 'maturityDate' | 'nextPaymentDate';

/** Fields whose rules involve another field, re-judged when the other one changes. */
const RELATED: Partial<Record<LiabilityFieldName, readonly LiabilityFieldName[]>> = {
  startDate: ['maturityDate', 'nextPaymentDate'],
  maturityDate: ['nextPaymentDate'],
  recurringPaymentAmount: ['recurringPaymentFrequency'],
  recurringPaymentFrequency: ['recurringPaymentAmount'],
};

export interface LiabilityFormProps {
  mode: LiabilityFormMode;
  initialValues: LiabilityFormValues;
  /** Saves the values. A thrown API error is shown on the form, with the input preserved. */
  onSubmit: (values: LiabilityFormValues) => Promise<void>;
  /** Leaves the form; called directly when clean, after the unsaved-changes dialog when dirty. */
  onLeave: () => void;
  /** Create only: returns to the category picker. */
  onChangeCategory?: () => void;
  submitLabel: string;
  testID?: string;
}

/**
 * The liability form of the accepted design (#60): identity, balance, terms, schedule, collateral
 * and notes, with no financially meaningful default preselected (section 8). Amount and date
 * fields validate on blur and on submit, never while typing; selections validate on change.
 *
 * The category is fixed once chosen. `Không áp dụng` for the recurring schedule and the maturity
 * is offered only on a credit card balance and a guarantee obligation; ticking it empties and
 * disables those fields, and the record is saved without them.
 */
export function LiabilityForm({
  mode,
  initialValues,
  onSubmit,
  onLeave,
  onChangeCategory,
  submitLabel,
  testID = 'liability-form',
}: LiabilityFormProps) {
  const theme = useAppTheme();
  const unsaved = useUnsavedChanges();
  const owned = useOwnedAssets();
  const [values, setValues] = useState(initialValues);
  const [errors, setErrors] = useState<Partial<Record<LiabilityFieldName, string>>>({});
  const [requestError, setRequestError] = useState<{ title: string; detail: string } | null>(null);
  const [leaving, setLeaving] = useState<null | (() => void)>(null);
  const [pickerOpen, setPickerOpen] = useState(false);
  /** A date typed only partway is not yet wrong; its parse error waits for blur (section 8). */
  const [typedDateErrors, setTypedDateErrors] = useState<Partial<Record<DateFieldName, string>>>(
    {},
  );

  const context = { today: todayInProductZone() };
  const notApplicable = allowsNotApplicable(values.category);
  const usd = values.currency === 'USD';

  const update = (patch: Partial<LiabilityFormValues>) => {
    setValues((current) => ({ ...current, ...patch }));
    unsaved.markChanged();
  };

  /** Re-judges fields against the given values, so a fixed error clears. */
  const judge = (fields: readonly LiabilityFieldName[], next: LiabilityFormValues = values) =>
    setErrors((current) => ({
      ...current,
      ...Object.fromEntries(fields.map((field) => [field, validateField(field, next, context)])),
    }));

  /** Re-judges a field and those whose rule involves it, the latter only when already filled. */
  const judgeWithRelated = (field: LiabilityFieldName, next: LiabilityFormValues) =>
    judge(
      [
        field,
        ...(RELATED[field] ?? []).filter((related) => next[related] !== '' || errors[related]),
      ],
      next,
    );

  /** Typing never shows an error; it only clears one the user is correcting. */
  const change = (field: LiabilityFieldName, value: string) => {
    update({ [field]: value });
    if (errors[field] !== undefined) setErrors((current) => ({ ...current, [field]: undefined }));
  };

  /** Selections and picked dates are complete values, so they validate on change. */
  const choose = (field: LiabilityFieldName, value: string) => {
    const next = { ...values, [field]: value };

    update({ [field]: value });
    judgeWithRelated(field, next);
  };

  const fieldProps = (field: LiabilityFieldName) => ({
    label: FIELD_LABELS[field],
    errorText: errors[field],
    testID: `${testID}-${field}`,
  });

  const dateProps = (field: DateFieldName, pickerLabel: string) => ({
    ...fieldProps(field),
    onBlur: () => {
      const typed = typedDateErrors[field];
      if (typed === undefined) judgeWithRelated(field, values);
      else setErrors((current) => ({ ...current, [field]: typed }));
    },
    onChangeValue: (next: string) => {
      setTypedDateErrors((current) => ({ ...current, [field]: undefined }));
      choose(field, next);
    },
    onInvalid: (message: string) => {
      setTypedDateErrors((current) => ({ ...current, [field]: message }));
    },
    pickerAccessibilityLabel: pickerLabel,
    value: values[field],
  });

  const amountOptions = currencyInputOptions(usd ? 'USD' : 'VND');

  /** Every way out of a dirty form asks first: Hủy and Đổi danh mục alike (section 8). */
  const leaveTo = (destination: () => void) =>
    unsaved.isDirty ? setLeaving(() => destination) : destination();

  const setScheduleNotApplicable = (checked: boolean) => {
    const patch = checked
      ? {
          scheduleNotApplicable: true,
          recurringPaymentAmount: '',
          recurringPaymentFrequency: '' as const,
        }
      : { scheduleNotApplicable: false };
    update(patch);
    setErrors((current) => ({
      ...current,
      recurringPaymentAmount: undefined,
      recurringPaymentFrequency: undefined,
    }));
  };

  const setMaturityNotApplicable = (checked: boolean) => {
    const next = checked
      ? { ...values, maturityNotApplicable: true, maturityDate: '' }
      : { ...values, maturityNotApplicable: false };
    update(
      checked
        ? { maturityNotApplicable: true, maturityDate: '' }
        : { maturityNotApplicable: false },
    );
    setErrors((current) => ({ ...current, maturityDate: undefined }));
    if (next.nextPaymentDate !== '') judge(['nextPaymentDate'], next);
  };

  const selected = collateralName(values.collateralAssetId, owned);
  const scheduleDisabled = notApplicable && values.scheduleNotApplicable;
  const maturityDisabled = notApplicable && values.maturityNotApplicable;

  /** `10.000 USD × 25.100 = 251.000.000 ₫`, shown as soon as both numbers are readable. */
  const rateTrace = (() => {
    const balance = fromFormValue(values.outstandingBalance);
    const rate = fromFormValue(values.usdToVndRate);
    if (!usd || balance === null || rate === null) return null;
    if (validateField('outstandingBalance', values, context) !== undefined) return null;
    if (validateField('usdToVndRate', values, context) !== undefined) return null;

    return { balance, rate };
  })();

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
        onCancel={() => leaveTo(onLeave)}
        onFocusField={(name) => focusFieldByTestId(`${testID}-${name}-input`)}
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
              title: mode === 'create' ? 'Không thể lưu công nợ' : 'Không thể lưu thay đổi',
              detail: [
                Object.keys(server.fields).length > 0
                  ? 'Kiểm tra các trường được đánh dấu.'
                  : failure.message,
                ...new Set(server.other),
                'Toàn bộ nội dung đã nhập và tài sản đã chọn được giữ nguyên.',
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
          const found = validateLiabilityForm(values, context);

          setErrors(Object.fromEntries(found.map((entry) => [entry.name, entry.message])));

          return found;
        }}
      >
        <Text accessibilityRole="header" variant="titleMedium">
          Nhận diện
        </Text>

        <TextField
          {...fieldProps('name')}
          onBlur={() => judge(['name'])}
          onChangeValue={(next) => change('name', next)}
          required
          value={values.name}
        />

        <View style={styles.inline}>
          <TextField
            {...fieldProps('category')}
            helperText={
              mode === 'edit'
                ? 'Chỉ đọc. Danh mục được giữ cố định sau khi tạo.'
                : 'Được chọn ở bước trước.'
            }
            readOnly
            required
            value={values.category === '' ? '' : LIABILITY_CATEGORY_LABELS[values.category]}
          />
          {onChangeCategory === undefined ? null : (
            <ActionButton
              onPress={() => leaveTo(onChangeCategory)}
              testID={`${testID}-change-category`}
              variant="text"
            >
              Đổi danh mục
            </ActionButton>
          )}
        </View>

        <Text accessibilityRole="header" style={styles.section} variant="titleMedium">
          Dư nợ
        </Text>

        <CurrencyField
          {...fieldProps('outstandingBalance')}
          {...amountOptions}
          helperText="Số tiền còn phải trả tại thời điểm bạn nhập."
          onBlur={() => judge(['outstandingBalance'])}
          onChangeValue={(next) => change('outstandingBalance', next)}
          required
          value={values.outstandingBalance}
        />

        <SelectField
          {...fieldProps('currency')}
          emptyLabel="Chọn tiền tệ"
          helperText="VND là tiền tệ báo cáo. USD dùng tỷ giá và ngày tỷ giá do bạn nhập cho khoản này."
          onChangeValue={(next) => {
            const currency = next as LiabilityFormValues['currency'];
            const nextValues = { ...values, currency };
            update({ currency });
            judge(
              [
                'currency',
                ...(values.outstandingBalance === '' ? [] : (['outstandingBalance'] as const)),
                ...(values.recurringPaymentAmount === ''
                  ? []
                  : (['recurringPaymentAmount'] as const)),
              ],
              nextValues,
            );
          }}
          options={CURRENCY_OPTIONS}
          required
          value={values.currency}
        />

        {usd ? (
          <>
            <NumberField
              {...fieldProps('usdToVndRate')}
              allowDecimal
              helperText="VND cho 1 USD, áp dụng riêng cho khoản công nợ này."
              onBlur={() => judge(['usdToVndRate'])}
              onChangeValue={(next) => change('usdToVndRate', next)}
              required
              unit="VND/USD"
              value={values.usdToVndRate}
            />
            <DateField
              {...dateProps('rateEffectiveDate', 'Mở bộ chọn ngày tỷ giá')}
              helperText="Ngày tỷ giá có hiệu lực, không sau hôm nay."
              required
            />
            {rateTrace === null ? null : (
              <Text
                style={{ color: theme.colors.onSurfaceVariant }}
                testID={`${testID}-rate-trace`}
                variant="bodyMedium"
              >
                {formatUsdConversion(rateTrace.balance, rateTrace.rate)}
              </Text>
            )}
          </>
        ) : null}

        <Text accessibilityRole="header" style={styles.section} variant="titleMedium">
          Điều khoản
        </Text>

        <NumberField
          {...fieldProps('interestRate')}
          allowDecimal
          helperText="Chỉ ghi nhận tỷ lệ bạn nhập. Không dùng để sinh lịch khấu hao."
          onBlur={() => judge(['interestRate'])}
          onChangeValue={(next) => change('interestRate', next)}
          unit="%/năm"
          value={values.interestRate}
        />

        <DateField {...dateProps('startDate', 'Mở bộ chọn ngày bắt đầu')} />

        {notApplicable ? (
          <Checkbox.Item
            accessibilityLabel="Ngày đáo hạn không áp dụng"
            label="Ngày đáo hạn không áp dụng"
            mode="android"
            onPress={() => setMaturityNotApplicable(!values.maturityNotApplicable)}
            position="leading"
            status={values.maturityNotApplicable ? 'checked' : 'unchecked'}
            labelStyle={styles.checkboxLabel}
            style={styles.checkbox}
            testID={`${testID}-maturity-na`}
          />
        ) : null}

        <DateField
          {...dateProps('maturityDate', 'Mở bộ chọn ngày đáo hạn')}
          disabled={maturityDisabled}
          helperText={
            maturityDisabled
              ? 'Không áp dụng. Lưu mà không có ngày đáo hạn.'
              : 'Không trước ngày bắt đầu.'
          }
        />

        <Text accessibilityRole="header" style={styles.section} variant="titleMedium">
          Lịch thanh toán
        </Text>
        <Text style={{ color: theme.colors.onSurfaceVariant }} variant="bodyMedium">
          Khoản thanh toán định kỳ là tổng số tiền đến hạn mỗi kỳ. Không phân bổ gốc và lãi.
        </Text>

        {notApplicable ? (
          <Checkbox.Item
            accessibilityLabel="Lịch định kỳ không áp dụng"
            label="Lịch định kỳ không áp dụng"
            mode="android"
            onPress={() => setScheduleNotApplicable(!values.scheduleNotApplicable)}
            position="leading"
            status={values.scheduleNotApplicable ? 'checked' : 'unchecked'}
            labelStyle={styles.checkboxLabel}
            style={styles.checkbox}
            testID={`${testID}-schedule-na`}
          />
        ) : null}

        <CurrencyField
          {...fieldProps('recurringPaymentAmount')}
          {...amountOptions}
          disabled={scheduleDisabled}
          helperText={
            scheduleDisabled
              ? 'Không áp dụng. Lưu mà không có khoản thanh toán định kỳ.'
              : 'Cùng tiền tệ với dư nợ. Đi cùng tần suất.'
          }
          onBlur={() => judgeWithRelated('recurringPaymentAmount', values)}
          onChangeValue={(next) => change('recurringPaymentAmount', next)}
          value={values.recurringPaymentAmount}
        />

        <SelectField
          {...fieldProps('recurringPaymentFrequency')}
          disabled={scheduleDisabled}
          emptyLabel="Chọn tần suất"
          helperText={scheduleDisabled ? 'Không áp dụng.' : undefined}
          onChangeValue={(next) => choose('recurringPaymentFrequency', next)}
          options={FREQUENCY_OPTIONS}
          value={values.recurringPaymentFrequency}
        />

        <DateField
          {...dateProps('nextPaymentDate', 'Mở bộ chọn ngày thanh toán tiếp theo')}
          helperText="Có thể là ngày đã qua. Nằm trong thời hạn khi có ngày bắt đầu hoặc đáo hạn."
        />

        <Text accessibilityRole="header" style={styles.section} variant="titleMedium">
          Tài sản bảo đảm, không bắt buộc
        </Text>

        {values.collateralAssetId === '' ? null : (
          <CardShell testID={`${testID}-collateral-selected`}>
            <Text variant="bodyLarge">{selected.name}</Text>
            {selected.state === 'loading' ? null : (
              <StatusIndicator
                label={
                  selected.state === 'found'
                    ? 'Đã chọn tài sản thuộc sở hữu'
                    : selected.state === 'failed'
                      ? 'Chưa tải được danh sách tài sản'
                      : 'Không thể mở mục này'
                }
                tone={selected.state === 'found' ? 'info' : 'warning'}
                testID={`${testID}-collateral-status`}
              />
            )}
            <View style={styles.inlineActions}>
              <ActionButton
                onPress={() => update({ collateralAssetId: '' })}
                testID={`${testID}-collateral-clear`}
                variant="text"
              >
                Bỏ liên kết
              </ActionButton>
            </View>
          </CardShell>
        )}
        {errors.collateralAssetId === undefined ? null : (
          <Text
            accessibilityLiveRegion="polite"
            style={{ color: theme.colors.error }}
            testID={`${testID}-collateralAssetId-error`}
            variant="bodyMedium"
          >
            {errors.collateralAssetId}
          </Text>
        )}
        <View style={styles.inlineActions}>
          <ActionButton
            icon="link-variant"
            onPress={() => setPickerOpen(true)}
            testID={`${testID}-collateral-open`}
            variant="secondary"
          >
            {values.collateralAssetId === '' ? 'Chọn tài sản bảo đảm' : 'Đổi tài sản bảo đảm'}
          </ActionButton>
        </View>

        <TextareaField
          {...fieldProps('notes')}
          onBlur={() => judge(['notes'])}
          onChangeValue={(next) => change('notes', next)}
          value={values.notes}
        />

        <Text style={{ color: theme.colors.onSurfaceVariant }} variant="bodyMedium">
          Chỉ ghi nhận điều khoản và mốc ngày. Không sinh bảng trả nợ, không dự báo lãi và không
          chia khoản trả thành gốc hoặc lãi.
        </Text>
      </FormShell>

      <CollateralPicker
        onClear={() => {
          update({ collateralAssetId: '' });
          setErrors((current) => ({ ...current, collateralAssetId: undefined }));
          setPickerOpen(false);
        }}
        onDismiss={() => setPickerOpen(false)}
        onSelect={(asset) => {
          update({ collateralAssetId: asset.id });
          setErrors((current) => ({ ...current, collateralAssetId: undefined }));
          setPickerOpen(false);
        }}
        selectedId={values.collateralAssetId}
        testID={`${testID}-collateral-picker`}
        visible={pickerOpen}
      />

      <UnsavedChangesDialog
        consequence={
          mode === 'create'
            ? 'Công nợ chưa được lưu. Nếu rời đi, nội dung vừa nhập và tài sản bảo đảm đã chọn sẽ mất.'
            : 'Các thay đổi chưa được lưu. Nếu rời đi, công nợ giữ nguyên như trước khi sửa.'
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
  inlineActions: {
    alignItems: 'flex-start',
  },
  section: {
    marginTop: spacing.sm,
  },
  checkbox: {
    paddingHorizontal: 0,
  },
  checkboxLabel: {
    textAlign: 'left',
  },
});
