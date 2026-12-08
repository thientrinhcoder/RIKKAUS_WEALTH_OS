import { useState } from 'react';
import { StyleSheet, View } from 'react-native';
import { Text } from 'react-native-paper';

import { classifyApiError } from '@/api';
import { CardShell } from '@/components/data';
import { StateView } from '@/components/feedback';
import {
  CurrencyField,
  DateField,
  FormShell,
  NumberField,
  SelectField,
  TextField,
  useUnsavedChanges,
} from '@/components/form';
import { UnsavedChangesDialog } from '@/components/overlay';
import { focusFieldByTestId } from '@/features/settings/focus-field';
import { currencyInputOptions } from '@/money';
import { formatDate, todayInProductZone, type IsoDate } from '@/time';
import { spacing } from '@/ui/tokens';
import { useAppTheme } from '@/ui/theme';

import { GOAL_TYPE_OPTIONS } from './goal-catalog';
import {
  FIELD_LABELS,
  FIELD_ORDER,
  readServerErrors,
  validateField,
  validateGoalForm,
  type GoalFieldName,
  type GoalFormMode,
  type GoalFormValues,
} from './goal-form-model';

/** Fields whose rule involves another field, re-judged when the other one changes. */
const RELATED: Partial<Record<GoalFieldName, readonly GoalFieldName[]>> = {
  targetAmount: ['currentAllocatedAmount'],
};

export interface GoalFormProps {
  mode: GoalFormMode;
  initialValues: GoalFormValues;
  /** Edit only: the stored target date, which may stay even once it has passed. */
  storedTargetDate?: IsoDate;
  /** Create only: where the template's starting values came from. */
  basis?: string;
  /** Saves the values. A thrown API error is shown on the form, with the input preserved. */
  onSubmit: (values: GoalFormValues) => Promise<void>;
  /** Leaves the form; called directly when clean, after the unsaved-changes dialog when dirty. */
  onLeave: () => void;
  submitLabel: string;
  testID?: string;
}

/**
 * The one goal form of the accepted design (#84). Every type has the same seven fields; the type
 * stays editable because no field depends on it. Amounts and the date validate on blur and on
 * submit, never while typing; the type validates on change.
 */
export function GoalForm({
  mode,
  initialValues,
  storedTargetDate,
  basis,
  onSubmit,
  onLeave,
  submitLabel,
  testID = 'goal-form',
}: GoalFormProps) {
  const theme = useAppTheme();
  const unsaved = useUnsavedChanges();
  const [values, setValues] = useState(initialValues);
  const [errors, setErrors] = useState<Partial<Record<GoalFieldName, string>>>({});
  const [requestError, setRequestError] = useState<{ title: string; detail: string } | null>(null);
  const [leaving, setLeaving] = useState(false);
  /** A date typed only partway is not yet wrong; its parse error waits for blur (section 8). */
  const [typedDateError, setTypedDateError] = useState<string | undefined>(undefined);

  const today = todayInProductZone();
  const context = { today, storedTargetDate };
  const amountOptions = currencyInputOptions('VND');

  const update = (patch: Partial<GoalFormValues>) => {
    setValues((current) => ({ ...current, ...patch }));
    unsaved.markChanged();
  };

  /** Re-judges fields against the given values, so a fixed error clears. */
  const judge = (fields: readonly GoalFieldName[], next: GoalFormValues = values) =>
    setErrors((current) => ({
      ...current,
      ...Object.fromEntries(fields.map((field) => [field, validateField(field, next, context)])),
    }));

  const judgeWithRelated = (field: GoalFieldName, next: GoalFormValues = values) =>
    judge(
      [
        field,
        ...(RELATED[field] ?? []).filter((related) => next[related] !== '' || errors[related]),
      ],
      next,
    );

  /** Typing never shows an error; it only clears one the user is correcting. */
  const change = (field: GoalFieldName, value: string) => {
    update({ [field]: value });
    if (errors[field] !== undefined) setErrors((current) => ({ ...current, [field]: undefined }));
  };

  const fieldProps = (field: GoalFieldName) => ({
    label: FIELD_LABELS[field],
    errorText: errors[field],
    testID: `${testID}-${field}`,
  });

  const leave = () => (unsaved.isDirty ? setLeaving(true) : onLeave());

  const dateHelper =
    storedTargetDate !== undefined && storedTargetDate <= today
      ? `${storedTargetDate < today ? 'Ngày đích đã qua.' : 'Ngày đích là hôm nay.'} Có thể giữ ${formatDate(storedTargetDate)} hoặc chọn ngày sau ${formatDate(today)}.`
      : `Định dạng dd/mm/yyyy. Phải sau ngày tham chiếu ${formatDate(today)}.`;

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
              title: mode === 'create' ? 'Không lưu được mục tiêu' : 'Không lưu được thay đổi',
              detail: [
                Object.keys(server.fields).length > 0
                  ? 'Kiểm tra các trường được đánh dấu.'
                  : failure.message,
                ...new Set(server.other),
                'Nội dung bạn nhập vẫn được giữ trong biểu mẫu.',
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
          /** A date typed but not parsed never reached `values`; its own error still blocks submit. */
          const found = validateGoalForm(values, context).filter(
            (entry) => typedDateError === undefined || entry.name !== 'targetDate',
          );

          if (typedDateError !== undefined) {
            found.push({
              name: 'targetDate',
              label: FIELD_LABELS.targetDate,
              message: typedDateError,
            });
            found.sort(
              (a, b) =>
                FIELD_ORDER.indexOf(a.name as GoalFieldName) -
                FIELD_ORDER.indexOf(b.name as GoalFieldName),
            );
          }

          setErrors(Object.fromEntries(found.map((entry) => [entry.name, entry.message])));

          return found;
        }}
      >
        {basis === undefined ? null : (
          <CardShell testID={`${testID}-basis`}>
            <Text variant="bodyMedium">{basis}</Text>
            <Text style={{ color: theme.colors.onSurfaceVariant }} variant="bodyMedium">
              Mọi mẫu dùng cùng một bộ trường. Mẫu chỉ điền sẵn giá trị gợi ý.
            </Text>
          </CardShell>
        )}

        <Text accessibilityRole="header" variant="titleMedium">
          Thông tin chung
        </Text>

        <TextField
          {...fieldProps('name')}
          helperText="Tên hiển thị trong danh sách và trong nhận định."
          onBlur={() => judge(['name'])}
          onChangeValue={(next) => change('name', next)}
          required
          value={values.name}
        />

        <SelectField
          {...fieldProps('type')}
          emptyLabel="Chọn loại mục tiêu"
          helperText="Đổi loại không thêm hay bớt trường nào."
          onChangeValue={(next) => {
            const nextValues = { ...values, type: next as GoalFormValues['type'] };
            update({ type: nextValues.type });
            judge(['type'], nextValues);
          }}
          options={GOAL_TYPE_OPTIONS}
          required
          value={values.type}
        />

        <Text accessibilityRole="header" style={styles.section} variant="titleMedium">
          Số tiền và thời hạn
        </Text>

        <CurrencyField
          {...fieldProps('targetAmount')}
          {...amountOptions}
          helperText="Nhập số tiền cần đạt, theo VND."
          onBlur={() => judgeWithRelated('targetAmount')}
          onChangeValue={(next) => change('targetAmount', next)}
          required
          value={values.targetAmount}
        />

        <CurrencyField
          {...fieldProps('currentAllocatedAmount')}
          {...amountOptions}
          helperText={`Số tiền bạn đã dành cho mục tiêu này tính đến ${formatDate(today)}. Để trống nếu chưa có.`}
          onBlur={() => judge(['currentAllocatedAmount'])}
          onChangeValue={(next) => change('currentAllocatedAmount', next)}
          value={values.currentAllocatedAmount}
        />

        <DateField
          {...fieldProps('targetDate')}
          helperText={dateHelper}
          onBlur={() => {
            if (typedDateError === undefined) judge(['targetDate']);
            else setErrors((current) => ({ ...current, targetDate: typedDateError }));
          }}
          onChangeValue={(next) => {
            setTypedDateError(undefined);
            const nextValues = { ...values, targetDate: next };
            update({ targetDate: next });
            judge(['targetDate'], nextValues);
          }}
          onInvalid={setTypedDateError}
          pickerAccessibilityLabel="Mở bộ chọn ngày đích"
          required
          value={values.targetDate}
        />

        <Text accessibilityRole="header" style={styles.section} variant="titleMedium">
          Kế hoạch đóng góp
        </Text>

        <CurrencyField
          {...fieldProps('plannedMonthlyContribution')}
          {...amountOptions}
          helperText="Số tiền bạn dự định dành ra hàng tháng. Hệ thống không tự động trừ vào dòng tiền. Để trống nếu chưa xác định."
          onBlur={() => judge(['plannedMonthlyContribution'])}
          onChangeValue={(next) => change('plannedMonthlyContribution', next)}
          value={values.plannedMonthlyContribution}
        />

        <Text accessibilityRole="header" style={styles.section} variant="titleMedium">
          Giả định lợi suất (tùy chọn)
        </Text>

        <NumberField
          {...fieldProps('expectedAnnualReturnPercent')}
          allowDecimal
          helperText="Giá trị do bạn tự nhập, từ 0% đến 30%. Để trống nếu không muốn giả định lợi suất."
          onBlur={() => judge(['expectedAnnualReturnPercent'])}
          onChangeValue={(next) => change('expectedAnnualReturnPercent', next)}
          unit="%/năm"
          value={values.expectedAnnualReturnPercent}
        />

        <Text
          style={{ color: theme.colors.onSurfaceVariant }}
          testID={`${testID}-return-note`}
          variant="bodyMedium"
        >
          Lưu ý thông tin: lợi suất kỳ vọng là giả định do bạn nhập, không phải cam kết và không
          phải dự báo của hệ thống. Kết quả thực tế có thể khác. Đây không phải tư vấn đầu tư.
        </Text>
      </FormShell>

      <UnsavedChangesDialog
        consequence={
          mode === 'create'
            ? 'Bạn đã nhập nội dung trong biểu mẫu mục tiêu. Rời khỏi đây sẽ bỏ toàn bộ nội dung đó.'
            : 'Các thay đổi chưa được lưu. Nếu rời đi, mục tiêu giữ nguyên như trước khi sửa.'
        }
        discardLabel="Rời và bỏ thay đổi"
        isDirty={unsaved.isDirty}
        keepEditingLabel="Ở lại và tiếp tục nhập"
        onDiscard={() => {
          setLeaving(false);
          unsaved.reset();
          onLeave();
        }}
        onKeepEditing={() => setLeaving(false)}
        testID={`${testID}-unsaved`}
        title="Bỏ thay đổi chưa lưu?"
        visible={leaving}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  form: {
    gap: spacing.md,
  },
  section: {
    marginTop: spacing.sm,
  },
});
