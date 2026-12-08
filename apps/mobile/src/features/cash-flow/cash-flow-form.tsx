import { useState } from 'react';
import { Platform, StyleSheet, View } from 'react-native';
import { Text } from 'react-native-paper';

import { classifyApiError } from '@/api';
import { ActionButton } from '@/components/action';
import { CardShell, SegmentedControl } from '@/components/data';
import { StateView, StatusIndicator } from '@/components/feedback';
import {
  CurrencyField,
  DateField,
  FormShell,
  SelectField,
  TextareaField,
  useUnsavedChanges,
} from '@/components/form';
import { UnsavedChangesDialog } from '@/components/overlay';
import { CURRENCY_OPTIONS } from '@/features/assets/asset-catalog';
import { useExchangeRateQuery } from '@/features/settings/exchange-rate-api';
import {
  currencyInputOptions,
  formatAmount,
  formatMoney,
  formatRateValue,
  fromFormValue,
} from '@/money';
import { formatDate } from '@/time';
import { spacing } from '@/ui/tokens';
import { useAppTheme } from '@/ui/theme';

import {
  CATEGORY_LABELS,
  ENTRY_TYPE_LABELS,
  RECURRENCE_OPTIONS,
  TIMING_LABELS,
  categoriesOf,
  type EntryType,
  type Timing,
} from './cash-flow-catalog';
import {
  fieldLabel,
  readServerErrors,
  validateCashFlowForm,
  validateField,
  type CashFlowFieldName,
  type CashFlowFormMode,
  type CashFlowFormValues,
} from './cash-flow-form-model';
import { entryConversion } from './cash-flow-schema';
import { LinkedRecordPicker, useLinkLookup } from './linked-record-picker';
import { RecurrenceEditScope } from './recurrence-edit-scope';
import { RecurrencePreview } from './recurrence-preview';

type DateFieldName = 'effectiveDate' | 'endDate';

const TYPE_ITEMS = (['INCOME', 'EXPENSE'] as const).map((value) => ({
  value,
  label: ENTRY_TYPE_LABELS[value],
}));
const TIMING_ITEMS = (['ONE_TIME', 'RECURRING'] as const).map((value) => ({
  value,
  label: TIMING_LABELS[value],
}));

/**
 * Focus-first-invalid for every control kind on this form: a text input, a select's anchor, or the
 * first segment of the type control. The kit's fields forward no ref, so on web the rendered
 * element is found by the `data-testid` react-native-web writes; native relies on the summary.
 */
function focusField(formTestID: string, name: string): void {
  if (Platform.OS !== 'web' || typeof document === 'undefined') return;

  const base = `${formTestID}-${name}`;
  const node = [`${base}-input`, `${base}-anchor`, `${base}-input-INCOME`]
    .map((id) => document.querySelector<HTMLElement>(`[data-testid="${id}"]`))
    .find((candidate) => candidate !== null);

  node?.focus();
}

export interface CashFlowFormProps {
  mode: CashFlowFormMode;
  initialValues: CashFlowFormValues;
  /** Saves the values. A thrown API error is shown on the form, with the input preserved. */
  onSubmit: (values: CashFlowFormValues) => Promise<void>;
  /** Leaves the form; called directly when clean, after the unsaved-changes dialog when dirty. */
  onLeave: () => void;
  submitLabel: string;
  testID?: string;
}

/**
 * The quick-entry form of the accepted design (#69): type and amount first, then category, timing,
 * and an optional link and note. Nothing financially meaningful is preselected (section 8). Amount
 * and date fields validate on blur and on submit, never while typing; selections validate on change.
 *
 * Recurrence is the three cadences the API accepts. A recurring entry shows its rule in plain
 * language and its first occurrences as the API expands them; editing one applies to the whole
 * series, which the edit form states before saving.
 */
export function CashFlowForm({
  mode,
  initialValues,
  onSubmit,
  onLeave,
  submitLabel,
  testID = 'cash-flow-form',
}: CashFlowFormProps) {
  const theme = useAppTheme();
  const unsaved = useUnsavedChanges();
  const rate = useExchangeRateQuery();
  const [values, setValues] = useState(initialValues);
  const [errors, setErrors] = useState<Partial<Record<CashFlowFieldName, string>>>({});
  const [requestError, setRequestError] = useState<{ title: string; detail: string } | null>(null);
  const [leaving, setLeaving] = useState(false);
  const [pickerOpen, setPickerOpen] = useState(false);
  /** A date typed only partway is not yet wrong; its parse error waits for blur (section 8). */
  const [typedDateErrors, setTypedDateErrors] = useState<Partial<Record<DateFieldName, string>>>(
    {},
  );
  const link = useLinkLookup(values.link);

  const recurring = values.timing === 'RECURRING';
  const usd = values.currency === 'USD';

  const update = (patch: Partial<CashFlowFormValues>) => {
    setValues((current) => ({ ...current, ...patch }));
    unsaved.markChanged();
  };

  /** Re-judges fields against the given values, so a fixed error clears. */
  const judge = (fields: readonly CashFlowFieldName[], next: CashFlowFormValues = values) =>
    setErrors((current) => ({
      ...current,
      ...Object.fromEntries(fields.map((field) => [field, validateField(field, next)])),
    }));

  /** Typing never shows an error; it only clears one the user is correcting. */
  const change = (field: 'amount' | 'notes', value: string) => {
    update({ [field]: value });
    if (errors[field] !== undefined) setErrors((current) => ({ ...current, [field]: undefined }));
  };

  const fieldProps = (field: CashFlowFieldName) => ({
    label: fieldLabel(field, values.timing),
    errorText: errors[field],
    testID: `${testID}-${field}`,
  });

  const dateProps = (field: DateFieldName, pickerLabel: string) => ({
    ...fieldProps(field),
    onBlur: () => {
      const typed = typedDateErrors[field];
      if (typed === undefined)
        judge(field === 'effectiveDate' && values.endDate !== '' ? [field, 'endDate'] : [field]);
      else setErrors((current) => ({ ...current, [field]: typed }));
    },
    onChangeValue: (next: string) => {
      setTypedDateErrors((current) => ({ ...current, [field]: undefined }));
      const nextValues = { ...values, [field]: next };
      update({ [field]: next });
      judge(
        field === 'effectiveDate' && values.endDate !== '' ? [field, 'endDate'] : [field],
        nextValues,
      );
    },
    onInvalid: (message: string) => {
      setTypedDateErrors((current) => ({ ...current, [field]: message }));
    },
    pickerAccessibilityLabel: pickerLabel,
    value: values[field],
  });

  /** A type change empties a category that no longer belongs to it, so it is never sent wrong. */
  const chooseType = (entryType: EntryType) => {
    const keep =
      values.category !== '' && categoriesOf(entryType).includes(values.category as never);
    const next = { ...values, entryType, category: keep ? values.category : ('' as const) };

    update({ entryType, category: next.category });
    setErrors((current) => ({ ...current, entryType: undefined, category: undefined }));
  };

  const chooseTiming = (timing: Timing) => {
    update({ timing });
    setErrors((current) => ({
      ...current,
      recurrence: undefined,
      endDate: undefined,
      effectiveDate: undefined,
    }));
  };

  /** The reference conversion beside a USD amount, at the rate declared in settings. */
  const conversion = (() => {
    const amount = fromFormValue(values.amount);
    if (!usd || amount === null || validateField('amount', values) !== undefined) return null;

    return entryConversion({ amount, currency: 'USD' }, rate.data?.rate ?? null);
  })();

  const categoryOptions =
    values.entryType === ''
      ? []
      : categoriesOf(values.entryType).map((value) => ({ value, label: CATEGORY_LABELS[value] }));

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
        onCancel={() => (unsaved.isDirty ? setLeaving(true) : onLeave())}
        onFocusField={(name) => focusField(testID, name)}
        onSubmit={async () => {
          setRequestError(null);

          try {
            await onSubmit(values);
            unsaved.markSaved();
          } catch (error) {
            const server = readServerErrors(error, values.timing);
            const failure = classifyApiError(error);

            setErrors((current) => ({ ...current, ...server.fields }));
            setRequestError({
              title: mode === 'create' ? 'Không thể lưu bản ghi' : 'Không thể lưu thay đổi',
              detail: [
                Object.keys(server.fields).length > 0
                  ? 'Kiểm tra các trường được đánh dấu.'
                  : failure.message,
                ...new Set(server.other),
                'Toàn bộ nội dung đã nhập và liên kết đã chọn được giữ nguyên.',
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
          const found = validateCashFlowForm(values);

          setErrors(Object.fromEntries(found.map((entry) => [entry.name, entry.message])));

          return found;
        }}
      >
        <Text accessibilityRole="header" variant="titleMedium">
          Loại và số tiền
        </Text>

        <View style={styles.field}>
          <Text variant="labelLarge">Loại bản ghi *</Text>
          <SegmentedControl
            accessibilityLabel="Loại bản ghi"
            items={TYPE_ITEMS}
            onChange={(next) => chooseType(next as EntryType)}
            testID={`${testID}-entryType-input`}
            value={values.entryType}
          />
          {errors.entryType === undefined ? null : (
            <Text
              accessibilityLiveRegion="polite"
              style={{ color: theme.colors.error }}
              testID={`${testID}-entryType-error`}
              variant="bodyMedium"
            >
              {errors.entryType}
            </Text>
          )}
        </View>

        <View style={styles.pair}>
          <View style={styles.pairItem}>
            <CurrencyField
              {...fieldProps('amount')}
              {...currencyInputOptions(usd ? 'USD' : 'VND')}
              helperText="Nhập số dương; hướng tiền theo loại bản ghi."
              onBlur={() => judge(['amount'])}
              onChangeValue={(next) => change('amount', next)}
              required
              value={values.amount}
            />
          </View>
          <View style={styles.pairItem}>
            <SelectField
              {...fieldProps('currency')}
              emptyLabel="Chọn tiền tệ"
              onChangeValue={(next) => {
                const currency = next as CashFlowFormValues['currency'];
                const nextValues = { ...values, currency };
                update({ currency });
                judge(values.amount === '' ? ['currency'] : ['currency', 'amount'], nextValues);
              }}
              options={CURRENCY_OPTIONS}
              required
              value={values.currency}
            />
          </View>
        </View>

        {conversion === null ? null : (
          <CardShell testID={`${testID}-conversion`}>
            <Text variant="labelLarge">Quy đổi tham khảo</Text>
            {conversion.status === 'converted' ? (
              <>
                <Text style={styles.figure} variant="bodyLarge">
                  {formatAmount(conversion.original.amount, 'USD')} USD ×{' '}
                  {formatRateValue(conversion.rate.usdToVndRate)} ={' '}
                  {formatMoney(conversion.amount, 'VND')}
                </Text>
                <Text style={{ color: theme.colors.onSurfaceVariant }} variant="bodyMedium">
                  Tỷ giá người dùng khai báo, hiệu lực {formatDate(conversion.rate.effectiveDate)}.
                  Bản ghi lưu số USD; báo cáo quy đổi theo tỷ giá này.
                </Text>
              </>
            ) : (
              <Text style={{ color: theme.colors.onSurfaceVariant }} variant="bodyMedium">
                Chưa có tỷ giá USD/VND. Bản ghi vẫn lưu được bằng USD; báo cáo tháng sẽ chưa tính
                khoản này cho đến khi bạn khai báo tỷ giá trong Cài đặt.
              </Text>
            )}
          </CardShell>
        )}

        <Text accessibilityRole="header" style={styles.section} variant="titleMedium">
          Phân loại
        </Text>

        <SelectField
          {...fieldProps('category')}
          disabled={values.entryType === ''}
          emptyLabel="Chọn danh mục"
          helperText={
            values.entryType === ''
              ? 'Chọn loại bản ghi trước để thấy danh mục phù hợp.'
              : `Chọn 1 trong ${categoryOptions.length} danh mục ${ENTRY_TYPE_LABELS[
                  values.entryType
                ].toLowerCase()}. Không có lựa chọn mặc định.`
          }
          onChangeValue={(next) => {
            const nextValues = { ...values, category: next as CashFlowFormValues['category'] };
            update({ category: nextValues.category });
            judge(['category'], nextValues);
          }}
          options={categoryOptions}
          required
          value={values.category}
        />

        <Text accessibilityRole="header" style={styles.section} variant="titleMedium">
          Thời điểm
        </Text>

        <SegmentedControl
          accessibilityLabel="Thời điểm"
          items={TIMING_ITEMS}
          onChange={(next) => chooseTiming(next as Timing)}
          testID={`${testID}-timing`}
          value={values.timing}
        />

        {recurring ? (
          <SelectField
            {...fieldProps('recurrence')}
            emptyLabel="Chọn chu kỳ"
            onChangeValue={(next) => {
              const nextValues = {
                ...values,
                recurrence: next as CashFlowFormValues['recurrence'],
              };
              update({ recurrence: nextValues.recurrence });
              judge(['recurrence'], nextValues);
            }}
            options={RECURRENCE_OPTIONS}
            required
            value={values.recurrence}
          />
        ) : null}

        <View style={styles.pair}>
          <View style={styles.pairItem}>
            <DateField
              {...dateProps(
                'effectiveDate',
                recurring ? 'Mở bộ chọn ngày bắt đầu' : 'Mở bộ chọn ngày hiệu lực',
              )}
              helperText={
                recurring
                  ? 'Ngày phát sinh đầu tiên. Có thể ở tương lai.'
                  : 'Ngày khoản này phát sinh. Có thể ở tương lai.'
              }
              required
            />
          </View>
          {recurring ? (
            <View style={styles.pairItem}>
              <DateField
                {...dateProps('endDate', 'Mở bộ chọn ngày kết thúc')}
                helperText="Để trống nếu chưa xác định."
              />
            </View>
          ) : null}
        </View>

        {recurring ? (
          <>
            <RecurrencePreview
              draft={{
                recurrence: values.recurrence,
                effectiveDate: values.effectiveDate,
                endDate: values.endDate,
                amount: values.amount,
                amountValid: values.amount !== '' && validateField('amount', values) === undefined,
                currency: values.currency,
                entryType: values.entryType,
              }}
              mode={mode}
              testID={`${testID}-schedule`}
            />
            {mode === 'edit' ? <RecurrenceEditScope testID={`${testID}-scope`} /> : null}
          </>
        ) : null}

        <Text accessibilityRole="header" style={styles.section} variant="titleMedium">
          Liên kết và ghi chú, không bắt buộc
        </Text>

        {values.link === null ? (
          <Text style={{ color: theme.colors.onSurfaceVariant }} variant="bodyMedium">
            Chưa liên kết. Đây là trường tùy chọn.
          </Text>
        ) : (
          <CardShell testID={`${testID}-link-selected`}>
            <Text variant="bodyLarge">{link.name}</Text>
            {link.state === 'loading' ? null : (
              <StatusIndicator
                label={
                  link.state === 'found'
                    ? `${link.kindLabel} thuộc sở hữu`
                    : link.state === 'failed'
                      ? 'Chưa tải được danh sách sở hữu'
                      : 'Không thể mở mục này'
                }
                testID={`${testID}-link-status`}
                tone={link.state === 'found' ? 'info' : 'warning'}
              />
            )}
            <View style={styles.inlineActions}>
              <ActionButton
                onPress={() => {
                  update({ link: null });
                  setErrors((current) => ({ ...current, link: undefined }));
                }}
                testID={`${testID}-link-clear`}
                variant="text"
              >
                Bỏ liên kết
              </ActionButton>
            </View>
          </CardShell>
        )}
        {errors.link === undefined ? null : (
          <Text
            accessibilityLiveRegion="polite"
            style={{ color: theme.colors.error }}
            testID={`${testID}-link-error`}
            variant="bodyMedium"
          >
            {errors.link}
          </Text>
        )}
        <View style={styles.inlineActions}>
          <ActionButton
            icon="link-variant"
            onPress={() => setPickerOpen(true)}
            testID={`${testID}-link-input`}
            variant="secondary"
          >
            {values.link === null ? 'Chọn tài sản hoặc công nợ' : 'Đổi liên kết'}
          </ActionButton>
        </View>

        <TextareaField
          {...fieldProps('notes')}
          helperText="Tối đa 2.000 ký tự. Ô tìm kiếm của danh mục tìm theo ghi chú."
          onBlur={() => judge(['notes'])}
          onChangeValue={(next) => change('notes', next)}
          value={values.notes}
        />
      </FormShell>

      <LinkedRecordPicker
        onClear={() => {
          update({ link: null });
          setErrors((current) => ({ ...current, link: undefined }));
          setPickerOpen(false);
        }}
        onDismiss={() => setPickerOpen(false)}
        onSelect={(next) => {
          update({ link: next });
          setErrors((current) => ({ ...current, link: undefined }));
          setPickerOpen(false);
        }}
        selected={values.link}
        testID={`${testID}-link-picker`}
        visible={pickerOpen}
      />

      <UnsavedChangesDialog
        consequence={
          mode === 'create'
            ? 'Bản ghi chưa được lưu. Nếu rời đi, nội dung vừa nhập và liên kết đã chọn sẽ mất.'
            : 'Các thay đổi chưa được lưu. Nếu rời đi, bản ghi giữ nguyên như trước khi sửa.'
        }
        discardLabel="Bỏ thay đổi"
        isDirty={unsaved.isDirty}
        keepEditingLabel="Tiếp tục chỉnh sửa"
        onDiscard={() => {
          setLeaving(false);
          unsaved.reset();
          onLeave();
        }}
        onKeepEditing={() => setLeaving(false)}
        testID={`${testID}-unsaved`}
        title="Giữ thay đổi chưa lưu?"
        visible={leaving}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  form: {
    gap: spacing.md,
  },
  field: {
    gap: spacing.xs,
  },
  /** Related fields side by side when there is room, stacked on a phone or at large text. */
  pair: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.md,
  },
  pairItem: {
    flexBasis: 240,
    flexGrow: 1,
  },
  inlineActions: {
    alignItems: 'flex-start',
  },
  section: {
    marginTop: spacing.sm,
  },
  figure: {
    fontVariant: ['tabular-nums'],
  },
});
