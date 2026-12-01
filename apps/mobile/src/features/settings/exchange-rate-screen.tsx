import { useRouter } from 'expo-router';
import { useEffect, useRef, useState, type MutableRefObject } from 'react';

import type { StatusTone } from '@/components/feedback';
import { StyleSheet, View } from 'react-native';
import { Text } from 'react-native-paper';

import { classifyApiError } from '@/api';
import { ActionButton } from '@/components/action';
import { CardShell } from '@/components/data';
import {
  EmptyState,
  ErrorState,
  LoadingState,
  StaleState,
  StatusIndicator,
  SuccessState,
  useSnackbar,
} from '@/components/feedback';
import { DateField, FormShell, NumberField, type FieldError } from '@/components/form';
import { UnsavedChangesDialog } from '@/components/overlay';
import { DateText, ExchangeRateText, TimestampText } from '@/components/value';
import { formatRateLine, toFormValue, type ExchangeRateSnapshot } from '@/money';
import { formatDate } from '@/time';
import { spacing } from '@/ui/tokens';
import { useAppTheme } from '@/ui/theme';
import {
  DATE_FIELD_MESSAGES,
  RATE_FIELD_MESSAGES,
  useExchangeRateQuery,
  useRateStalenessQuery,
  useUpdateExchangeRateMutation,
  validateEffectiveDate,
  validateRate,
  type ExchangeRateView,
  type RateStaleness,
} from './exchange-rate-api';
import { focusFieldByTestId } from './focus-field';
import { RefreshFailedBanner } from './refresh-failed-banner';
import { SettingsScreenFrame } from './settings-screen-frame';
import { useWarnBeforeUnload } from './use-warn-before-unload';

const SETTINGS_ROUTE = '/settings';
const RATE_FIELD = 'usdToVndRate';
const DATE_FIELD = 'effectiveDate';
const RATE_TEST_ID = 'rate-value';
const DATE_TEST_ID = 'rate-effective-date';
const RATE_LABEL = 'Tỷ giá quy đổi (VND cho 1 USD)';
const DATE_LABEL = 'Ngày áp dụng';

/** A record that cannot be shown must not reveal whether it exists (section 11.1). */
const UNAVAILABLE_PROBLEMS = new Set([
  'urn:rikkaus:problem:not-found',
  'urn:rikkaus:problem:forbidden',
]);

/**
 * Tỷ giá USD/VND (design #48). VND is the fixed reporting currency and USD the only other one, so
 * there is no currency choice anywhere. The user declares a rate and the date it took effect;
 * the server's own storage time is shown separately. Saving keeps the user on this screen.
 */
export function ExchangeRateScreen() {
  const router = useRouter();
  const query = useExchangeRateQuery();
  const goBack = () => router.replace(SETTINGS_ROUTE as never);
  /** Set by an open form, so the back control asks before discarding its input. */
  const leaveGuardRef = useRef<(() => void) | null>(null);

  return (
    <SettingsScreenFrame
      backLabel="Quay lại Hồ sơ và cài đặt"
      description="Tỷ giá bạn tự nhập, dùng để trình bày giá trị USD bằng VND trong báo cáo."
      onBack={() => (leaveGuardRef.current === null ? goBack() : leaveGuardRef.current())}
      testID="rate-screen"
      title="Tỷ giá USD/VND"
    >
      {query.data !== undefined ? (
        <>
          {query.isError ? (
            <RefreshFailedBanner
              error={query.error}
              onRetry={() => void query.refetch()}
              subject="tỷ giá"
              testID="rate-refresh-failed"
            />
          ) : null}
          <RateContent onLeave={goBack} leaveGuardRef={leaveGuardRef} settings={query.data} />
        </>
      ) : query.isError ? (
        <RateLoadError error={query.error} onBack={goBack} onRetry={() => void query.refetch()} />
      ) : (
        <LoadingState
          accessibilityLabel="Đang tải tỷ giá USD/VND"
          lines={5}
          reservedHeight={300}
          statusLabel="Đang tải"
          testID="rate-loading"
        />
      )}
    </SettingsScreenFrame>
  );
}

function RateLoadError({
  error,
  onRetry,
  onBack,
}: {
  error: unknown;
  onRetry: () => void;
  onBack: () => void;
}) {
  const presentation = classifyApiError(error);

  if (presentation.problemType !== null && UNAVAILABLE_PROBLEMS.has(presentation.problemType)) {
    return (
      <ErrorState
        message="Không thể mở mục này"
        onRetry={onRetry}
        onSafeReturn={onBack}
        preserved="Quay lại Hồ sơ & cài đặt và thử lại sau."
        retryLabel="Thử lại"
        safeReturnLabel="Quay lại an toàn"
        testID="rate-unavailable"
        variant="request"
      />
    );
  }

  return (
    <ErrorState
      message={`Không tải được tỷ giá USD/VND. ${presentation.title}. ${presentation.message}`}
      onRetry={onRetry}
      onSafeReturn={onBack}
      preserved="Tỷ giá đã lưu không bị thay đổi."
      retryLabel="Thử lại"
      safeReturnLabel="Quay lại"
      testID="rate-load-error"
      variant={presentation.variant}
    />
  );
}

interface RateContentProps {
  settings: ExchangeRateView;
  onLeave: () => void;
  leaveGuardRef: MutableRefObject<(() => void) | null>;
}

function RateContent({ settings, onLeave, leaveGuardRef }: RateContentProps) {
  const staleness = useRateStalenessQuery(settings.rate !== null);
  const [editing, setEditing] = useState(false);
  const [saved, setSaved] = useState<ExchangeRateSnapshot | null>(null);
  /** When the last save landed; a judgement older than it is about the rate it replaced. */
  const [savedAt, setSavedAt] = useState(0);

  const startEditing = () => {
    setSaved(null);
    setEditing(true);
  };

  const judgement: RateStaleness | undefined =
    staleness.data !== undefined && staleness.dataUpdatedAt > savedAt ? staleness.data : undefined;
  const stale = judgement?.stale === true ? judgement : undefined;
  /**
   * Fresh only on a successful judgement. A failed or pending check is shown as such, never as
   * current, because this rate multiplies into every USD holding.
   */
  const freshness: RateFreshness =
    judgement !== undefined
      ? judgement.stale
        ? 'stale'
        : 'current'
      : staleness.isError
        ? 'unchecked'
        : 'checking';

  return (
    <View style={styles.stack}>
      {saved === null ? null : (
        <SuccessState
          message={`Đã lưu tỷ giá. Đang sử dụng: ${formatRateLine(saved)}.`}
          nextActionLabel="Quay lại Hồ sơ & cài đặt"
          onNextAction={onLeave}
          testID="rate-saved"
        />
      )}

      {editing ? (
        <RateForm
          leaveGuardRef={leaveGuardRef}
          onCancelled={() => setEditing(false)}
          onLeave={onLeave}
          onSaved={(rate) => {
            setSaved(rate);
            setSavedAt(Date.now());
            setEditing(false);
          }}
          settings={settings}
        />
      ) : settings.rate === null ? (
        <EmptyState
          actionLabel="Thiết lập tỷ giá"
          detail="Nhập tỷ giá để xem giá trị USD quy đổi sang VND. Giá trị USD gốc của tài sản vẫn được giữ."
          message="Chưa có tỷ giá USD/VND"
          onAction={startEditing}
          testID="rate-missing"
        />
      ) : (
        <>
          {stale === undefined || settings.rate === null ? null : (
            <StaleState
              affectedValue={`Tỷ giá cần được cập nhật. Ngày áp dụng đã quá ${stale.maxAgeDays} ngày theo ngưỡng tham chiếu của hệ thống, nên giá trị quy đổi từ USD có thể không còn phản ánh tỷ giá bạn muốn dùng.`}
              asOfDate={`Ngày áp dụng: ${formatDate(settings.rate.effectiveDate)}`}
              onUpdate={startEditing}
              statusLabel="Cần cập nhật"
              testID="rate-stale"
              updateLabel="Cập nhật tỷ giá"
            />
          )}
          <RateSummary
            freshness={freshness}
            onEdit={startEditing}
            rate={settings.rate}
            updatedAt={settings.updatedAt}
          />
        </>
      )}
    </View>
  );
}

type RateFreshness = 'current' | 'stale' | 'checking' | 'unchecked';

const FRESHNESS_STATUS: Record<RateFreshness, { label: string; tone: StatusTone }> = {
  current: { label: 'Đang sử dụng', tone: 'success' },
  stale: { label: 'Cần cập nhật', tone: 'stale' },
  checking: { label: 'Đang kiểm tra độ cập nhật', tone: 'info' },
  unchecked: { label: 'Chưa kiểm tra được độ cập nhật', tone: 'info' },
};

function RateSummary({
  rate,
  updatedAt,
  freshness,
  onEdit,
}: {
  rate: ExchangeRateSnapshot;
  updatedAt: Date | null;
  freshness: RateFreshness;
  onEdit: () => void;
}) {
  const theme = useAppTheme();

  return (
    <CardShell testID="rate-summary">
      <View style={styles.summaryHead}>
        <View style={styles.summaryTitle}>
          <Text variant="titleMedium">Tỷ giá đang sử dụng</Text>
          <Text style={{ color: theme.colors.onSurfaceVariant }} variant="bodyMedium">
            Tiền tệ báo cáo: VND
          </Text>
        </View>
        <StatusIndicator
          label={FRESHNESS_STATUS[freshness].label}
          testID="rate-status"
          tone={FRESHNESS_STATUS[freshness].tone}
        />
      </View>

      <ExchangeRateText rate={rate} testID="rate-line" />

      <View style={styles.meta}>
        <DateText
          date={rate.effectiveDate}
          prefix="Ngày áp dụng do bạn khai báo"
          testID="rate-effective"
        />
        <TimestampText
          instant={updatedAt}
          prefix="Hệ thống ghi nhận lần lưu gần nhất"
          testID="rate-updated-at"
        />
      </View>

      <Text style={{ color: theme.colors.onSurfaceVariant }} variant="bodyMedium">
        Cách dùng tỷ giá này: hệ thống dùng tỷ giá bạn nhập để trình bày giá trị USD sang đồng tiền
        báo cáo VND. Ngày áp dụng là ngày bạn xác nhận tỷ giá có hiệu lực, không phải thời điểm hệ
        thống lưu.
      </Text>

      <View style={styles.actions}>
        <ActionButton onPress={onEdit} testID="rate-edit" variant="primary">
          Chỉnh sửa tỷ giá
        </ActionButton>
      </View>
    </CardShell>
  );
}

interface RateFormProps {
  settings: ExchangeRateView;
  onSaved: (rate: ExchangeRateSnapshot) => void;
  onCancelled: () => void;
  onLeave: () => void;
  leaveGuardRef: MutableRefObject<(() => void) | null>;
}

function RateForm({ settings, onSaved, onCancelled, onLeave, leaveGuardRef }: RateFormProps) {
  const snackbar = useSnackbar();
  const mutation = useUpdateExchangeRateMutation();
  /**
   * Seeded once: a background refetch while the form is open must not turn untouched fields dirty
   * or change what the user is editing.
   */
  const [initialRate] = useState(() =>
    settings.rate === null ? '' : toFormValue(settings.rate.usdToVndRate),
  );
  const [initialDate] = useState<string>(() => settings.rate?.effectiveDate ?? '');
  /** One save at a time, whether it starts from the submit button or from the error's retry. */
  const inFlightRef = useRef(false);
  const [rateDraft, setRateDraft] = useState(initialRate);
  const [dateDraft, setDateDraft] = useState<string>(initialDate);
  const [rateError, setRateError] = useState<string | undefined>();
  const [dateError, setDateError] = useState<string | undefined>();
  const [saveError, setSaveError] = useState<unknown>(null);
  /** Where to go once the user confirms discarding: back to the summary, or out to the hub. */
  const [pendingLeave, setPendingLeave] = useState<(() => void) | null>(null);

  const isDirty = rateDraft !== initialRate || dateDraft !== initialDate;

  useWarnBeforeUnload(isDirty);

  const guard = (destination: () => void) => {
    if (isDirty) setPendingLeave(() => destination);
    else destination();
  };

  /** Refreshed after every render so the back control sees the current dirty state. */
  useEffect(() => {
    leaveGuardRef.current = () => guard(onLeave);
  });
  useEffect(
    () => () => {
      leaveGuardRef.current = null;
    },
    [leaveGuardRef],
  );

  const validate = (): FieldError[] => {
    const rate = validateRate(rateDraft);
    const date = validateEffectiveDate(dateDraft);
    const errors: FieldError[] = [];

    setRateError(rate.error);
    setDateError(date);

    if (rate.error !== undefined) {
      errors.push({ name: RATE_FIELD, label: RATE_LABEL, message: rate.error });
    }
    if (date !== undefined) {
      errors.push({ name: DATE_FIELD, label: DATE_LABEL, message: date });
    }

    return errors;
  };

  const save = async () => {
    const rate = validateRate(rateDraft);

    if (rate.value === undefined || validateEffectiveDate(dateDraft) !== undefined) return;
    if (inFlightRef.current) return;

    inFlightRef.current = true;
    setSaveError(null);

    try {
      const view = await mutation.mutateAsync({
        usdToVndRate: rate.value,
        effectiveDate: dateDraft as ExchangeRateSnapshot['effectiveDate'],
      });

      if (view.rate !== null) {
        snackbar.show({ message: 'Đã lưu tỷ giá.' });
        onSaved(view.rate);
      }
    } catch (error) {
      const presentation = classifyApiError(error);
      const rateRejected = presentation.fields.includes(RATE_FIELD);
      const dateRejected = presentation.fields.includes(DATE_FIELD);

      if (rateRejected || dateRejected) {
        if (rateRejected) setRateError(RATE_FIELD_MESSAGES.server);
        if (dateRejected) setDateError(DATE_FIELD_MESSAGES.server);
        focusFieldByTestId(`${rateRejected ? RATE_TEST_ID : DATE_TEST_ID}-input`);
        return;
      }

      setSaveError(error);
    } finally {
      inFlightRef.current = false;
    }
  };

  /** A retry is a submit: it validates first and shares the single-save guard. */
  const retry = () => {
    if (validate().length === 0) void save();
  };

  const savePresentation = saveError === null ? null : classifyApiError(saveError);

  return (
    <>
      {savePresentation === null ? null : (
        <ErrorState
          message={`Chưa lưu được tỷ giá. ${savePresentation.title}. ${savePresentation.message}`}
          onRetry={retry}
          preserved="Tỷ giá và ngày áp dụng bạn vừa nhập vẫn được giữ trong biểu mẫu."
          retryLabel="Thử lại"
          testID="rate-save-error"
          variant={savePresentation.variant}
        />
      )}

      <CardShell testID="rate-form-card">
        <Text variant="titleMedium">
          {settings.rate === null ? 'Thiết lập tỷ giá' : 'Chỉnh sửa tỷ giá'}
        </Text>
        <FormShell
          onCancel={() => guard(onCancelled)}
          onFocusField={(name) =>
            focusFieldByTestId(`${name === RATE_FIELD ? RATE_TEST_ID : DATE_TEST_ID}-input`)
          }
          onSubmit={save}
          submitLabel="Lưu tỷ giá"
          testID="rate-form"
          validate={validate}
        >
          <NumberField
            allowDecimal
            errorText={rateError}
            helperText="Số VND cho 1 USD, lớn hơn 0, tối đa 6 chữ số thập phân. Ví dụ: 25.100 hoặc 25.100,5."
            label={RATE_LABEL}
            onBlur={() =>
              setRateError(rateDraft === '' ? undefined : validateRate(rateDraft).error)
            }
            onChangeValue={(next) => {
              setRateDraft(next);
              if (rateError !== undefined) setRateError(undefined);
            }}
            required
            testID={RATE_TEST_ID}
            unit="VND"
            value={rateDraft}
          />

          <DateField
            errorText={dateError}
            helperText="Ngày bạn xác nhận tỷ giá này có hiệu lực, không phải thời điểm hệ thống lưu. Không chọn ngày sau hôm nay."
            label={DATE_LABEL}
            onBlur={() =>
              setDateError(dateDraft === '' ? undefined : validateEffectiveDate(dateDraft))
            }
            onChangeValue={(next) => {
              setDateDraft(next);
              setDateError(validateEffectiveDate(next));
            }}
            pickerAccessibilityLabel="Mở bộ chọn ngày áp dụng"
            required
            testID={DATE_TEST_ID}
            value={dateDraft}
          />
        </FormShell>
      </CardShell>

      <UnsavedChangesDialog
        consequence="Tỷ giá hoặc ngày áp dụng bạn vừa nhập chưa được lưu. Bạn có thể tiếp tục chỉnh sửa hoặc bỏ thay đổi."
        discardLabel="Bỏ thay đổi"
        isDirty={isDirty}
        keepEditingLabel="Tiếp tục chỉnh sửa"
        onDiscard={() => {
          const destination = pendingLeave;

          setPendingLeave(null);
          destination?.();
        }}
        onKeepEditing={() => {
          setPendingLeave(null);
          focusFieldByTestId(`${RATE_TEST_ID}-input`);
        }}
        testID="rate-unsaved"
        title="Giữ thay đổi chưa lưu?"
        visible={pendingLeave !== null}
      />
    </>
  );
}

const styles = StyleSheet.create({
  stack: {
    gap: spacing.md,
  },
  summaryHead: {
    alignItems: 'flex-start',
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.sm,
    justifyContent: 'space-between',
  },
  summaryTitle: {
    flexShrink: 1,
    gap: spacing.xs,
  },
  meta: {
    gap: spacing.sm,
  },
  actions: {
    flexDirection: 'row',
    justifyContent: 'flex-end',
  },
});
