import { useQueryClient } from '@tanstack/react-query';
import { useRouter } from 'expo-router';
import { useRef, useState } from 'react';
import { StyleSheet, View } from 'react-native';
import { Text } from 'react-native-paper';

import { classifyApiError } from '@/api';
import { focusFieldByTestId } from '@/features/settings/focus-field';
import { CardShell } from '@/components/data';
import { ErrorState, LoadingState, StateView, StatusIndicator, useSnackbar } from '@/components/feedback';
import {
  CurrencyField,
  DateField,
  FormShell,
  NumberField,
  TextField,
  TextareaField,
  useUnsavedChanges,
} from '@/components/form';
import { UnsavedChangesDialog } from '@/components/overlay';
import { ScreenHeading } from '@/components/shell/screen-heading';
import { MoneyText } from '@/components/value';
import { currencyInputOptions, formatExchangeRate, formatMoney, formatRateValue } from '@/money';
import { formatDate, todayInProductZone } from '@/time';
import { sizing, spacing } from '@/ui/tokens';
import { useAppTheme } from '@/ui/theme';

import {
  forgetDeletedAsset,
  useAssetQuery,
  useAssetValuationsQuery,
  useExchangeRateQuery,
  useRecordValuationMutation,
} from './asset-queries';
import type { Asset, ValuationRecord } from './asset-schema';
import { AssetLoadFailure, UnavailableTarget } from './asset-screen-parts';
import {
  correctionForm,
  emptyValuationForm,
  fieldLabel,
  previewConversion,
  readValuationServerErrors,
  toRecordValuationBody,
  validateValuationField,
  validateValuationForm,
  valuationContext,
  VALUATION_FIELD_ORDER,
  type ValuationFieldName,
  type ValuationFormValues,
} from './valuation-form-model';
import {
  RATE_NOT_RECORDED,
  formatConversion,
  recordConversion,
  recordDate,
  valuationHistoryHref,
} from './valuation-history';

type DateFieldName = 'effectiveDate' | 'rateEffectiveDate';

/**
 * `/holdings/[assetId]/valuations/new`, and with `?corrects=<id>` the correction of that record.
 * Both append a record: nothing already recorded is edited, which is why the currency is the
 * asset's and shown read-only, and why a correction keeps its original readable.
 */
export function ValuationFormScreen({
  assetId,
  correctsValuationId,
}: {
  assetId: string;
  correctsValuationId: string | null;
}) {
  const router = useRouter();
  const asset = useAssetQuery(assetId);
  const valuations = useAssetValuationsQuery(assetId, asset.data !== undefined);
  const settings = useExchangeRateQuery();

  const toList = () => router.replace('/holdings');
  const toDetail = () => router.navigate(`/holdings/${assetId}` as never);

  /** A failed background refetch keeps the loaded form, so typed input is never thrown away. */
  if (asset.data === undefined) {
    if (asset.isPending) return <FormLoading />;

    return (
      <AssetLoadFailure
        error={asset.error}
        onBackToList={toList}
        onRetry={() => void asset.refetch()}
        testID="valuation-form"
      />
    );
  }

  /**
   * The settings rate only prefills a USD form, so a VND form never waits on it, and a failed read
   * still opens the form with the rate fields empty for the user to fill.
   */
  const waitingForRate = asset.data.currency === 'USD' && settings.isPending;

  if (valuations.data === undefined) {
    if (valuations.isPending) return <FormLoading />;

    const failure = classifyApiError(valuations.error);

    return (
      <ErrorState
        message="Không tải được lịch sử định giá"
        onRetry={() => void valuations.refetch()}
        onSafeReturn={toDetail}
        preserved={[failure.message, 'Chưa có gì được lưu.', failure.referenceLabel]
          .filter(Boolean)
          .join(' ')}
        retryLabel="Thử lại"
        safeReturnLabel="Quay lại tài sản"
        testID="valuation-form-history-error"
        variant={failure.variant}
      />
    );
  }

  if (waitingForRate) return <FormLoading />;

  const original =
    correctsValuationId === null
      ? null
      : (valuations.data.find((record) => record.id === correctsValuationId) ?? null);

  if (correctsValuationId !== null && original === null) {
    return (
      <UnavailableTarget
        backLabel="Quay lại lịch sử định giá"
        onBack={() => router.navigate(valuationHistoryHref(assetId) as never)}
        testID="valuation-form"
      />
    );
  }

  return (
    <ValuationForm
      asset={asset.data}
      historyCount={valuations.data.length}
      key={correctsValuationId ?? 'new'}
      original={original}
      settingsRate={settings.data?.rate ?? null}
    />
  );
}

function FormLoading() {
  return (
    <LoadingState
      accessibilityLabel="Đang mở biểu mẫu định giá"
      lines={6}
      reservedHeight={520}
      statusLabel="Đang tải"
      testID="valuation-form-loading"
    />
  );
}

function ValuationForm({
  asset,
  original,
  historyCount,
  settingsRate,
}: {
  asset: Asset;
  original: ValuationRecord | null;
  historyCount: number;
  settingsRate: Parameters<typeof emptyValuationForm>[0];
}) {
  const router = useRouter();
  const theme = useAppTheme();
  const snackbar = useSnackbar();
  const queryClient = useQueryClient();
  const unsaved = useUnsavedChanges();
  const record = useRecordValuationMutation(asset.id);
  const correcting = original !== null;
  const testID = correcting ? 'valuation-correction-form' : 'valuation-add-form';

  const [values, setValues] = useState<ValuationFormValues>(() =>
    original === null ? emptyValuationForm(settingsRate) : correctionForm(original, settingsRate),
  );
  const [errors, setErrors] = useState<Partial<Record<ValuationFieldName, string>>>({});
  const [requestError, setRequestError] = useState<{ title: string; detail: string } | null>(null);
  const [leaving, setLeaving] = useState(false);
  /** A date typed only partway (`12/0`) is not yet wrong; its error waits for blur (section 8). */
  const typedDateError = useRef<Partial<Record<DateFieldName, string>>>({});
  const [unavailable, setUnavailable] = useState(false);

  const context = valuationContext(asset, todayInProductZone(), correcting);
  const usd = asset.currency === 'USD';
  const preview = previewConversion(values, context);

  /** Leave to where the form was opened from: the detail, the history or the record. */
  const leave = () =>
    router.canGoBack() ? router.back() : router.replace(`/holdings/${asset.id}` as never);

  const set = <K extends ValuationFieldName>(field: K, value: ValuationFormValues[K]) => {
    setValues((current) => ({ ...current, [field]: value }));
    unsaved.markChanged();
  };

  const judge = (field: ValuationFieldName, next: ValuationFormValues = values) =>
    setErrors((current) => ({ ...current, [field]: validateValuationField(field, next, context) }));

  /** Typing never shows an error; it only clears one the user is correcting. */
  const change = <K extends ValuationFieldName>(field: K, value: ValuationFormValues[K]) => {
    set(field, value);
    if (errors[field] !== undefined) setErrors((current) => ({ ...current, [field]: undefined }));
  };

  /** A picked or fully typed date is a complete value, so it is judged at once. */
  const chooseDate = (field: DateFieldName, next: string) => {
    set(field, next);
    judge(field, { ...values, [field]: next });
  };

  const fieldProps = (field: ValuationFieldName) => ({
    label: fieldLabel(field, context),
    errorText: errors[field],
    testID: `${testID}-${field}`,
  });

  if (unavailable) {
    return (
      <UnavailableTarget backLabel="Quay lại danh mục" onBack={() => router.replace('/holdings')} testID={testID} />
    );
  }

  const submit = async () => {
    setRequestError(null);

    try {
      const saved = await record.mutateAsync(
        toRecordValuationBody(values, context, original?.id ?? null),
      );
      const reported = formatConversion(recordConversion(saved)) ?? formatMoney(saved.value, saved.currency);

      unsaved.markSaved();

      if (correcting) {
        /** A correction dated before the current record is kept as history and changes nothing. */
        snackbar.show({
          message: saved.current
            ? `Đã thêm bản ghi điều chỉnh ${reported}; giá trị hiện tại đã cập nhật. Bản gốc ngày ${recordDate(original)} vẫn đọc được.`
            : `Đã lưu bản ghi điều chỉnh ${reported} vào lịch sử. Giá trị hiện tại không đổi vì bản ghi hiện tại có ngày mới hơn.`,
        });
        router.replace(valuationHistoryHref(asset.id) as never);
        return;
      }

      /** The detail it lands on lists the history right below, so the message carries no action. */
      snackbar.show({
        message: saved.current
          ? `Đã thêm định giá ${recordDate(saved)}: ${reported}. ${historyCount} bản ghi trước vẫn được giữ.`
          : `Đã lưu định giá ${recordDate(saved)} vào lịch sử. Giá trị hiện tại không đổi vì có định giá mới hơn.`,
      });
      router.replace(`/holdings/${asset.id}` as never);
    } catch (error) {
      const failure = classifyApiError(error);

      /** The asset was deleted elsewhere: say so without confirming anything about it. */
      if (
        failure.problemType === 'urn:rikkaus:problem:not-found' ||
        failure.problemType === 'urn:rikkaus:problem:forbidden'
      ) {
        unsaved.reset();
        forgetDeletedAsset(queryClient, asset.id);
        setUnavailable(true);
        return;
      }

      const server = readValuationServerErrors(error, context);
      /**
       * Only a 4xx refusal proves nothing was written. After a lost response, a 5xx or an
       * unreadable body the record may exist, and the history is append-only, so a blind retry
       * could add a permanent duplicate.
       */
      const refused = failure.kind === 'problem' && failure.status !== null && failure.status < 500;
      const firstFlagged = VALUATION_FIELD_ORDER.find((field) => server.fields[field] !== undefined);

      setErrors((current) => ({ ...current, ...server.fields }));
      if (firstFlagged !== undefined) focusFieldByTestId(`${testID}-${firstFlagged}-input`);
      setRequestError({
        title: correcting ? 'Không thể lưu bản ghi điều chỉnh' : 'Không thể lưu định giá',
        detail: [
          Object.keys(server.fields).length > 0 ? 'Kiểm tra các trường được đánh dấu.' : failure.message,
          ...server.other,
          refused
            ? 'Nội dung đã nhập được giữ nguyên. Lịch sử định giá chưa thay đổi.'
            : 'Nội dung đã nhập được giữ nguyên. Chưa xác định được định giá đã được lưu hay chưa; mở lịch sử định giá để kiểm tra trước khi lưu lại.',
          failure.referenceLabel,
        ]
          .filter(Boolean)
          .join(' '),
      });
    }
  };

  return (
    <View style={styles.screen} testID={testID}>
      <StatusIndicator
        label={correcting ? 'Không sửa bản gốc' : 'Tạo bản ghi mới'}
        tone={correcting ? 'warning' : 'info'}
      />
      <Text style={{ color: theme.colors.onSurfaceVariant }} variant="bodyMedium">
        {correcting ? `${asset.name} · Bản ghi ngày ${recordDate(original)}` : asset.name}
      </Text>
      <ScreenHeading>{correcting ? 'Ghi nhận điều chỉnh' : 'Thêm định giá'}</ScreenHeading>

      {original === null ? (
        <Text style={{ color: theme.colors.onSurfaceVariant }} variant="bodyMedium">
          Giá trị mới được thêm vào lịch sử định giá. Các bản ghi trước vẫn được giữ và không bị ghi đè.
        </Text>
      ) : (
        <CardShell testID={`${testID}-original`}>
          <Text variant="titleSmall">Bản gốc vẫn còn</Text>
          <Text style={{ color: theme.colors.onSurfaceVariant }} variant="bodyMedium">
            {[
              formatMoney(original.value, original.currency),
              formatConversion(recordConversion(original)) ??
                (original.currency === 'USD' ? RATE_NOT_RECORDED : null),
              original.rate === null ? null : `tỷ giá ${formatRateValue(original.rate.usdToVndRate)} VND`,
              recordDate(original),
            ]
              .filter(Boolean)
              .join(' · ')}
          </Text>
        </CardShell>
      )}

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
        onCancel={() => (unsaved.isDirty ? setLeaving(true) : leave())}
        onFocusField={(name) => focusFieldByTestId(`${testID}-${name}-input`)}
        onSubmit={submit}
        submitLabel={correcting ? 'Lưu bản ghi mới' : 'Lưu định giá'}
        testID={testID}
        validate={() => {
          /** A date typed only partway never reached `values`; its own error still blocks submit. */
          const pending = typedDateError.current;
          const found = validateValuationForm(values, context).filter(
            (entry) => pending[entry.name as DateFieldName] === undefined,
          );

          for (const field of ['effectiveDate', 'rateEffectiveDate'] as const) {
            const message = pending[field];
            if (message !== undefined) found.push({ name: field, label: fieldLabel(field, context), message });
          }
          found.sort(
            (a, b) =>
              VALUATION_FIELD_ORDER.indexOf(a.name as ValuationFieldName) -
              VALUATION_FIELD_ORDER.indexOf(b.name as ValuationFieldName),
          );

          setErrors(Object.fromEntries(found.map((entry) => [entry.name, entry.message])));

          return found;
        }}
      >
        <CurrencyField
          {...fieldProps('value')}
          {...currencyInputOptions(asset.currency)}
          helperText="Nhập giá trị gốc theo tiền tệ của tài sản, không nhập giá trị quy đổi."
          label={correcting ? 'Giá trị đúng' : fieldProps('value').label}
          onBlur={() => judge('value')}
          onChangeValue={(next) => change('value', next)}
          required
          value={values.value}
        />

        <TextField
          helperText="Chỉ đọc. Tiền tệ của định giá luôn là tiền tệ của tài sản."
          label="Tiền tệ"
          readOnly
          required
          testID={`${testID}-currency`}
          value={asset.currency}
        />

        <DateField
          {...fieldProps('effectiveDate')}
          onBlur={() => {
            const typed = typedDateError.current.effectiveDate;
            if (typed === undefined) judge('effectiveDate');
            else setErrors((current) => ({ ...current, effectiveDate: typed }));
          }}
          onChangeValue={(next) => {
            typedDateError.current.effectiveDate = undefined;
            chooseDate('effectiveDate', next);
          }}
          onInvalid={(message) => {
            typedDateError.current.effectiveDate = message;
          }}
          helperText={
            asset.purchaseDate === null
              ? 'Ngày giá trị này đúng, không sau hôm nay.'
              : `Ngày giá trị này đúng, không sau hôm nay và không trước ngày mua ${formatDate(asset.purchaseDate)}.`
          }
          pickerAccessibilityLabel="Mở bộ chọn ngày định giá"
          required
          value={values.effectiveDate}
        />

        {usd ? (
          <>
            <NumberField
              {...fieldProps('usdToVndRate')}
              allowDecimal
              helperText={
                original?.rate
                  ? 'Bản chụp lưu cùng bản ghi mới. Điền sẵn từ bản gốc; sửa nếu tỷ giá gốc sai.'
                  : settingsRate === null
                    ? 'Số VND cho 1 USD đã dùng cho lần định giá này. Được lưu cùng bản ghi.'
                    : `Bản chụp lưu cùng bản ghi. Điền sẵn từ tỷ giá đã khai báo (${formatExchangeRate(settingsRate)}); sửa nếu bạn dùng tỷ giá khác.`
              }
              onBlur={() => judge('usdToVndRate')}
              onChangeValue={(next) => change('usdToVndRate', next)}
              required
              unit="VND"
              value={values.usdToVndRate}
            />
            <DateField
              {...fieldProps('rateEffectiveDate')}
              onBlur={() => {
            const typed = typedDateError.current.rateEffectiveDate;
            if (typed === undefined) judge('rateEffectiveDate');
            else setErrors((current) => ({ ...current, rateEffectiveDate: typed }));
          }}
          onChangeValue={(next) => {
            typedDateError.current.rateEffectiveDate = undefined;
            chooseDate('rateEffectiveDate', next);
          }}
          onInvalid={(message) => {
            typedDateError.current.rateEffectiveDate = message;
          }}
              helperText="Ngày tỷ giá này có hiệu lực, không sau hôm nay."
              pickerAccessibilityLabel="Mở bộ chọn ngày tỷ giá"
              required
              value={values.rateEffectiveDate}
            />
          </>
        ) : null}

        <TextareaField
          {...fieldProps('note')}
          helperText={
            correcting
              ? 'Bắt buộc. Lý do xuất hiện cùng bản ghi mới.'
              : 'Không bắt buộc. Ví dụ: Cập nhật số dư sau khi đối chiếu sao kê.'
          }
          onBlur={() => judge('note')}
          onChangeValue={(next) => change('note', next)}
          required={correcting}
          value={values.note}
        />

        <CardShell testID={`${testID}-preview`}>
          <Text style={{ color: theme.colors.onSurfaceVariant }} variant="bodyMedium">
            Giá trị báo cáo
          </Text>
          {preview === null ? (
            <Text testID={`${testID}-preview-pending`} variant="bodyLarge">
              Chưa đủ dữ liệu
            </Text>
          ) : (
            <>
              <MoneyText
                amount={preview.status === 'unavailable' ? null : preview.amount}
                currency="VND"
                testID={`${testID}-preview-amount`}
                unavailableReason={RATE_NOT_RECORDED}
                variant="titleLarge"
              />
              {preview.status === 'converted' ? (
                <Text style={{ color: theme.colors.onSurfaceVariant }} variant="bodyMedium">
                  {`${formatMoney(preview.original.amount, 'USD')} × ${formatRateValue(preview.rate.usdToVndRate)} VND`}
                </Text>
              ) : null}
            </>
          )}
        </CardShell>
      </FormShell>

      <UnsavedChangesDialog
        consequence={
          correcting
            ? 'Bản ghi điều chỉnh chưa được lưu. Nếu rời đi, nội dung vừa nhập sẽ mất; bản gốc không thay đổi.'
            : 'Định giá chưa được lưu. Nếu rời đi, nội dung vừa nhập sẽ mất; giá trị hiện tại không thay đổi.'
        }
        discardLabel="Bỏ thay đổi"
        isDirty={unsaved.isDirty}
        keepEditingLabel="Tiếp tục sửa"
        onDiscard={() => {
          setLeaving(false);
          unsaved.reset();
          leave();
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
  screen: {
    gap: spacing.md,
    maxWidth: sizing.contentMaxWidth,
    width: '100%',
  },
});
