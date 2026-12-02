import type { ReactNode } from 'react';
import { StyleSheet, View } from 'react-native';
import { Text } from 'react-native-paper';

import { classifyApiError } from '@/api';
import { ActionButton } from '@/components/action';
import { ErrorState, StateView } from '@/components/feedback';
import { radius, sizing, spacing } from '@/ui/tokens';
import { useAppTheme } from '@/ui/theme';

/** Answers that must not reveal whether a record exists or whose it is (section 11.1). */
const UNAVAILABLE_PROBLEMS = new Set([
  'urn:rikkaus:problem:not-found',
  'urn:rikkaus:problem:forbidden',
  'urn:rikkaus:problem:validation-failed',
  'urn:rikkaus:problem:malformed-request',
]);

export function isUnavailableTarget(error: unknown): boolean {
  const failure = classifyApiError(error);

  return failure.problemType !== null && UNAVAILABLE_PROBLEMS.has(failure.problemType);
}

/**
 * The failure view for a screen that opens one asset. Another user's identifier, a deleted one and
 * one that never existed all show the same non-enumerating message.
 */
export function AssetLoadFailure({
  error,
  onRetry,
  onBackToList,
  testID,
}: {
  error: unknown;
  onRetry: () => void;
  onBackToList: () => void;
  testID: string;
}) {
  if (isUnavailableTarget(error)) {
    return <UnavailableTarget backLabel="Quay lại danh mục" onBack={onBackToList} testID={testID} />;
  }

  const failure = classifyApiError(error);

  return (
    <ErrorState
      message={failure.title}
      onRetry={onRetry}
      onSafeReturn={onBackToList}
      preserved={[failure.message, failure.referenceLabel].filter(Boolean).join(' ')}
      retryLabel="Thử lại"
      safeReturnLabel="Quay lại danh mục"
      testID={`${testID}-error`}
      variant={failure.variant}
    />
  );
}

/**
 * `Không thể mở mục này`, with one safe way back. It never says whether the record exists or
 * whose it is (section 11.1).
 */
export function UnavailableTarget({
  backLabel,
  onBack,
  testID,
}: {
  backLabel: string;
  onBack: () => void;
  testID: string;
}) {
  const theme = useAppTheme();

  return (
    <StateView
      action={
        <ActionButton onPress={onBack} testID={`${testID}-back`} variant="primary">
          {backLabel}
        </ActionButton>
      }
      detail={
        <Text style={{ color: theme.colors.onSurfaceVariant }} variant="bodyLarge">
          Nội dung không khả dụng. Không có thông tin nào về bản ghi hoặc chủ sở hữu được hiển thị.
        </Text>
      }
      icon="close-circle-outline"
      live="assertive"
      message="Không thể mở mục này"
      testID={`${testID}-unavailable`}
      tone="error"
    />
  );
}

/** A label and its value on one line, wrapping below on a narrow screen or at large text. */
export function DetailRow({
  label,
  children,
  testID,
}: {
  label: string;
  children: ReactNode;
  testID?: string;
}) {
  const theme = useAppTheme();

  return (
    <View style={styles.row} testID={testID}>
      <Text style={[styles.label, { color: theme.colors.onSurfaceVariant }]} variant="bodyMedium">
        {label}
      </Text>
      <View style={styles.value}>
        {typeof children === 'string' ? <Text variant="bodyLarge">{children}</Text> : children}
      </View>
    </View>
  );
}

/**
 * A short, persistent boundary note: a bold lead and one sentence, set on a muted rule. Used where
 * the design states what the product will not do with the data (no live price, no computed value).
 */
export function ManualNote({ title, children, testID }: { title: string; children: string; testID?: string }) {
  const theme = useAppTheme();

  return (
    <View
      style={[styles.note, { backgroundColor: theme.colors.surfaceVariant, borderLeftColor: theme.colors.outline }]}
      testID={testID}
    >
      <Text variant="labelLarge">{title}</Text>
      <Text style={{ color: theme.colors.onSurfaceVariant }} variant="bodyMedium">
        {children}
      </Text>
    </View>
  );
}

export function SectionTitle({ children }: { children: string }) {
  return (
    <Text accessibilityRole="header" variant="titleMedium">
      {children}
    </Text>
  );
}

const styles = StyleSheet.create({
  note: {
    borderLeftWidth: spacing.xs,
    borderRadius: radius.card,
    gap: spacing.xs,
    padding: spacing.md,
  },
  row: {
    columnGap: spacing.md,
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
    minHeight: sizing.minTouchTarget.web,
    paddingVertical: spacing.xs,
    rowGap: spacing.xs,
  },
  label: {
    flexBasis: 140,
    flexGrow: 1,
  },
  value: {
    alignItems: 'flex-end',
    flexGrow: 1,
    flexShrink: 1,
  },
});
