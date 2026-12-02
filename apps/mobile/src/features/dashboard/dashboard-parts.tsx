import type { ReactNode } from 'react';
import { StyleSheet, View } from 'react-native';
import { Text } from 'react-native-paper';

import { classifyApiError } from '@/api';
import { ActionButton } from '@/components/action';
import { RecordRow } from '@/components/data';
import { ErrorState, LoadingState, StateView } from '@/components/feedback';
import { ScreenHeading } from '@/components/shell/screen-heading';
import { LIABILITY_CATEGORY_LABELS } from '@/features/liabilities/liability-catalog';
import { SCHEDULE_CUES } from '@/features/liabilities/liability-status';
import { formatMoney } from '@/money';
import { formatDate } from '@/time';
import { sizing, spacing } from '@/ui/tokens';
import { useAppTheme } from '@/ui/theme';

import type { SnapshotDue } from './snapshot-schema';

/** The overview route the drill-downs return to. */
export const OVERVIEW_HREF = '/';

/**
 * A drill-down screen of `Tổng quan`: a back control, the heading that receives focus on arrival
 * and a one-line description, then the content in the shell's single scrolling column.
 */
export function DrillFrame({
  title,
  description,
  onBack,
  children,
  testID,
}: {
  title: string;
  description?: string;
  onBack: () => void;
  children: ReactNode;
  testID: string;
}) {
  const theme = useAppTheme();

  return (
    <View style={styles.frame} testID={testID}>
      <View style={styles.header}>
        <ActionButton
          accessibilityLabel="Quay lại Tổng quan"
          icon="arrow-left"
          onPress={onBack}
          testID={`${testID}-back`}
          variant="text"
        />
        <View style={styles.headerCopy}>
          <ScreenHeading>{title}</ScreenHeading>
          {description === undefined ? null : (
            <Text style={{ color: theme.colors.onSurfaceVariant }} variant="bodyMedium">
              {description}
            </Text>
          )}
        </View>
      </View>
      {children}
    </View>
  );
}

export function SnapshotLoading({ testID }: { testID: string }) {
  return (
    <LoadingState
      accessibilityLabel="Đang tải ảnh chụp tài sản"
      lines={8}
      reservedHeight={480}
      statusLabel="Đang tải"
      testID={testID}
    />
  );
}

/** The snapshot could not be read and nothing was loaded before. */
export function SnapshotLoadError({
  error,
  onRetry,
  onSafeReturn,
  testID,
}: {
  error: unknown;
  onRetry: () => void;
  onSafeReturn?: () => void;
  testID: string;
}) {
  const failure = classifyApiError(error);

  return (
    <ErrorState
      message="Không thể tải ảnh chụp tài sản"
      onRetry={onRetry}
      onSafeReturn={onSafeReturn}
      preserved={[failure.message, 'Dữ liệu đã nhập được giữ nguyên.', failure.referenceLabel]
        .filter(Boolean)
        .join(' ')}
      retryLabel="Thử lại"
      safeReturnLabel={onSafeReturn === undefined ? undefined : 'Quay lại Tổng quan'}
      testID={testID}
      variant={failure.variant}
    />
  );
}

/**
 * A background refetch failed while a loaded snapshot is on screen. The figures stay, labelled as
 * possibly out of date rather than passed off as current.
 */
export function SnapshotRefreshFailure({
  error,
  onRetry,
  testID,
}: {
  error: unknown;
  onRetry: () => void;
  testID: string;
}) {
  const theme = useAppTheme();
  const failure = classifyApiError(error);

  return (
    <StateView
      action={
        <ActionButton onPress={onRetry} testID={`${testID}-retry`} variant="secondary">
          Thử lại
        </ActionButton>
      }
      detail={
        <Text style={{ color: theme.colors.onSurfaceVariant }} variant="bodyMedium">
          {[
            failure.message,
            'Số liệu bên dưới là ảnh chụp đã tải trước đó và có thể chưa phải mới nhất.',
            failure.referenceLabel,
          ]
            .filter(Boolean)
            .join(' ')}
        </Text>
      }
      icon="alert-circle-outline"
      live="assertive"
      message="Không thể cập nhật ảnh chụp tài sản"
      testID={testID}
      tone="error"
    />
  );
}

/** `Thanh toán tiếp theo · 20/12/2026` or `Đáo hạn · 20/09/2041`. */
export function dueDateLine(due: SnapshotDue): string {
  const kind = due.kind === 'PAYMENT' ? 'Thanh toán tiếp theo' : 'Đáo hạn';

  return due.dueDate === null ? kind : `${kind} · ${formatDate(due.dueDate)}`;
}

/** The cue the liability catalog uses for the same date, so both screens name it alike. */
export function dueCue(due: SnapshotDue) {
  if (due.kind === 'PAYMENT') {
    return due.overdue ? SCHEDULE_CUES.PAYMENT_OVERDUE : SCHEDULE_CUES.PAYMENT_APPROACHING;
  }

  return due.overdue ? SCHEDULE_CUES.MATURED : SCHEDULE_CUES.MATURITY_APPROACHING;
}

function dueValues(due: SnapshotDue): { primary?: string; secondary?: string } {
  if (due.amount === null) {
    return { secondary: 'Chưa nhập khoản thanh toán định kỳ' };
  }
  if (due.currency === 'VND') {
    return { primary: formatMoney(due.amount, 'VND') };
  }

  const original = `Giá trị gốc ${formatMoney(due.amount, 'USD')}`;

  return due.amountVnd === null
    ? { secondary: `${original} · Công nợ chưa có tỷ giá riêng` }
    : { primary: formatMoney(due.amountVnd, 'VND'), secondary: original };
}

export function DueRow({
  due,
  onPress,
  testID,
}: {
  due: SnapshotDue;
  onPress?: () => void;
  testID: string;
}) {
  const values = dueValues(due);

  return (
    <RecordRow
      category={LIABILITY_CATEGORY_LABELS[due.category]}
      date={dueDateLine(due)}
      onPress={onPress}
      primaryValue={values.primary}
      secondaryValue={values.secondary}
      status={dueCue(due)}
      testID={testID}
      title={due.name}
    />
  );
}

export function CardTitle({ children, caption }: { children: string; caption?: string }) {
  const theme = useAppTheme();

  return (
    <View style={styles.cardTitle}>
      <Text accessibilityRole="header" variant="titleMedium">
        {children}
      </Text>
      {caption === undefined ? null : (
        <Text style={{ color: theme.colors.onSurfaceVariant }} variant="bodyMedium">
          {caption}
        </Text>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  frame: {
    gap: spacing.lg,
    maxWidth: sizing.contentMaxWidth,
    paddingBottom: spacing.lg,
    width: '100%',
  },
  header: {
    alignItems: 'flex-start',
    flexDirection: 'row',
    gap: spacing.sm,
  },
  headerCopy: {
    flex: 1,
    gap: spacing.xs,
  },
  cardTitle: {
    gap: spacing.xs,
  },
});
