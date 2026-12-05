import { useRouter } from 'expo-router';
import type { ReactNode } from 'react';
import { StyleSheet, View } from 'react-native';
import { Text } from 'react-native-paper';

import { classifyApiError } from '@/api';
import { ActionButton } from '@/components/action';
import { CardShell } from '@/components/data';
import {
  ErrorState,
  LoadingState,
  StateView,
  StatusIndicator,
  type StatusTone,
} from '@/components/feedback';
import { ScreenHeading } from '@/components/shell/screen-heading';
import type { IsoDate } from '@/time';
import { sizing, spacing } from '@/ui/tokens';
import { useAppTheme } from '@/ui/theme';

import {
  explainInsight,
  insightHref,
  statusPresentation,
  unavailableText,
} from './insight-catalog';
import type { SnapshotInsight } from './insight-schema';
import { InsightVisual } from './insight-visuals';

/**
 * The frame of the insight screens: an optional back control and status chip, an eyebrow, the
 * heading that receives focus on arrival, then the content in the shell's single column.
 */
export function InsightFrame({
  eyebrow,
  title,
  back,
  status,
  children,
  testID,
}: {
  eyebrow: string;
  title: string;
  back?: { label: string; onPress: () => void };
  status?: { label: string; tone: StatusTone };
  children: ReactNode;
  testID: string;
}) {
  const theme = useAppTheme();

  return (
    <View style={styles.frame} testID={testID}>
      {back === undefined && status === undefined ? null : (
        <View style={styles.topRow}>
          {back === undefined ? (
            <View />
          ) : (
            <ActionButton
              icon="arrow-left"
              onPress={back.onPress}
              testID={`${testID}-back`}
              variant="text"
            >
              {back.label}
            </ActionButton>
          )}
          {status === undefined ? null : (
            <StatusIndicator label={status.label} testID={`${testID}-status`} tone={status.tone} />
          )}
        </View>
      )}
      <View style={styles.headingCopy}>
        <Text
          style={[styles.eyebrow, { color: theme.colors.onSurfaceVariant }]}
          testID={`${testID}-eyebrow`}
          variant="labelSmall"
        >
          {eyebrow}
        </Text>
        <ScreenHeading>{title}</ScreenHeading>
      </View>
      {children}
    </View>
  );
}

export function InsightsLoading({ testID }: { testID: string }) {
  return (
    <LoadingState
      accessibilityLabel="Đang tải nhận định"
      lines={6}
      reservedHeight={360}
      statusLabel="Đang tải nhận định"
      testID={testID}
    />
  );
}

/** The insights could not be read and nothing was loaded before. */
export function InsightsLoadError({
  error,
  onRetry,
  onSafeReturn,
  safeReturnLabel = 'Về Tổng quan',
  testID,
}: {
  error: unknown;
  onRetry: () => void;
  onSafeReturn?: () => void;
  safeReturnLabel?: string;
  testID: string;
}) {
  const failure = classifyApiError(error);

  return (
    <ErrorState
      message="Không thể tải nhận định"
      onRetry={onRetry}
      onSafeReturn={onSafeReturn}
      preserved={[
        failure.message,
        'Ảnh chụp tài sản và dữ liệu đã nhập không bị ảnh hưởng.',
        failure.referenceLabel,
      ]
        .filter(Boolean)
        .join(' ')}
      retryLabel="Thử lại"
      safeReturnLabel={onSafeReturn === undefined ? undefined : safeReturnLabel}
      testID={testID}
      variant={failure.variant}
    />
  );
}

/** A background refetch failed while loaded insights are on screen: they stay, labelled. */
export function InsightsRefreshFailure({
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
            'Nhận định bên dưới là kết quả đã tải trước đó và có thể chưa phản ánh dữ liệu mới nhất.',
            failure.referenceLabel,
          ]
            .filter(Boolean)
            .join(' ')}
        </Text>
      }
      icon="alert-circle-outline"
      live="assertive"
      message="Không thể cập nhật nhận định"
      testID={testID}
      tone="error"
    />
  );
}

/**
 * One rule as a card: title and status, the leading figure, the rule and the source, and the
 * `Vì sao?` path to its detail (design #66).
 */
export function InsightTile({
  insight,
  asOfDate,
  testID,
}: {
  insight: SnapshotInsight;
  asOfDate: IsoDate | null;
  testID: string;
}) {
  const router = useRouter();
  const theme = useAppTheme();
  const copy = explainInsight(insight, asOfDate);
  const status = statusPresentation(insight);

  return (
    <CardShell
      accessibilityLabel={`${copy.title}. ${status.label}. ${copy.observation} Quy tắc: ${copy.rule}. Nguồn: ${copy.source}. Vì sao?`}
      onPress={() => router.push(insightHref(insight.ruleId) as never)}
      testID={testID}
    >
      <View style={styles.tileTop}>
        <Text style={styles.tileTitle} testID={`${testID}-title`} variant="titleMedium">
          {copy.title}
        </Text>
        <StatusIndicator label={status.label} testID={`${testID}-status`} tone={status.tone} />
      </View>
      {insight.status === 'UNAVAILABLE' ? (
        <View style={styles.unavailable}>
          <Text style={{ color: theme.colors.onSurfaceVariant }} variant="titleMedium">
            Không khả dụng
          </Text>
          <Text
            style={{ color: theme.colors.onSurfaceVariant }}
            testID={`${testID}-reason`}
            variant="bodyMedium"
          >
            {unavailableText(insight)}
          </Text>
        </View>
      ) : (
        <InsightVisual asOfDate={asOfDate} insight={insight} size="sm" testID={testID} />
      )}
      <View style={[styles.meta, { borderTopColor: theme.colors.outlineVariant }]}>
        <Text style={{ color: theme.colors.onSurfaceVariant }} variant="bodyMedium">
          Quy tắc: {copy.rule} · {copy.threshold}
        </Text>
        <View style={styles.sourceLine}>
          <Text
            style={[styles.flex, { color: theme.colors.onSurfaceVariant }]}
            variant="bodyMedium"
          >
            Nguồn: {copy.source}
          </Text>
          <Text style={{ color: theme.colors.primary }} variant="labelLarge">
            Vì sao?
          </Text>
        </View>
      </View>
    </CardShell>
  );
}

export function GroupTitle({ children, caption }: { children: string; caption?: string }) {
  const theme = useAppTheme();

  return (
    <View style={styles.groupTitle}>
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
  topRow: {
    alignItems: 'center',
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.sm,
    justifyContent: 'space-between',
  },
  headingCopy: {
    gap: spacing.xs,
  },
  eyebrow: {
    letterSpacing: 1.5,
    textTransform: 'uppercase',
  },
  flex: {
    flex: 1,
  },
  tileTop: {
    alignItems: 'flex-start',
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.sm,
  },
  tileTitle: {
    flexBasis: 200,
    flexGrow: 1,
    flexShrink: 1,
  },
  unavailable: {
    gap: spacing.xs,
  },
  meta: {
    borderTopWidth: 1,
    gap: spacing.xs,
    paddingTop: spacing.sm,
  },
  sourceLine: {
    alignItems: 'flex-end',
    flexDirection: 'row',
    gap: spacing.sm,
  },
  groupTitle: {
    gap: spacing.xs,
  },
});
