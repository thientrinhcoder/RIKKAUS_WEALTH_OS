import { useRouter } from 'expo-router';
import { StyleSheet, View } from 'react-native';
import { Text } from 'react-native-paper';

import { classifyApiError } from '@/api';
import { ActionButton } from '@/components/action';
import { CardShell } from '@/components/data';
import { LoadingState, StateView } from '@/components/feedback';
import { spacing } from '@/ui/tokens';
import { useAppTheme } from '@/ui/theme';

import { INSIGHTS_HREF, attentionInsights } from './insight-catalog';
import { InsightTile } from './insight-parts';
import { useSnapshotInsightsQuery } from './insight-queries';

/** Section 7.1: at most three conditions on `Tổng quan`, the rest one tap away in `Nhận định`. */
const STRIP_LIMIT = 3;

/**
 * `Điều kiện cần xem` on the overview: the highest-priority `ATTENTION` insights. A failed read
 * stays inside this section, so the snapshot above and below it is never hidden.
 */
export function AttentionStrip() {
  const router = useRouter();
  const theme = useAppTheme();
  const query = useSnapshotInsightsQuery();
  const data = query.data;
  const openReport = () => router.push(INSIGHTS_HREF as never);
  const attention = data === undefined ? [] : attentionInsights(data);
  const shown = attention.slice(0, STRIP_LIMIT);
  const unjudged =
    data === undefined ? 0 : data.insights.filter((item) => item.status === 'UNAVAILABLE').length;

  let content: React.ReactNode;

  if (query.isPending) {
    content = (
      <LoadingState
        accessibilityLabel="Đang tải điều kiện cần xem"
        lines={3}
        reservedHeight={160}
        testID="attention-loading"
      />
    );
  } else if (data === undefined) {
    const failure = classifyApiError(query.error);

    content = (
      <StateView
        action={
          <ActionButton
            onPress={() => void query.refetch()}
            testID="attention-error-retry"
            variant="secondary"
          >
            Thử lại
          </ActionButton>
        }
        detail={
          <Text style={{ color: theme.colors.onSurfaceVariant }} variant="bodyMedium">
            {[failure.message, 'Số liệu Tổng quan bên dưới vẫn được giữ.', failure.referenceLabel]
              .filter(Boolean)
              .join(' ')}
          </Text>
        }
        icon="alert-circle-outline"
        live="assertive"
        message="Không thể tải điều kiện cần xem"
        testID="attention-error"
        tone="error"
      />
    );
  } else if (shown.length === 0) {
    content = (
      <CardShell testID="attention-none">
        <Text variant="bodyLarge">
          Không có quy tắc nào vượt ngưỡng tham chiếu của hệ thống với dữ liệu hiện tại.
        </Text>
        {unjudged === 0 ? null : (
          <Text
            style={{ color: theme.colors.onSurfaceVariant }}
            testID="attention-none-unavailable"
            variant="bodyMedium"
          >
            {unjudged} quy tắc chưa đánh giá được vì thiếu dữ liệu. Xem trong Nhận định.
          </Text>
        )}
      </CardShell>
    );
  } else {
    content = (
      <View style={styles.list}>
        {shown.map((insight) => (
          <InsightTile
            asOfDate={data.asOfDate}
            insight={insight}
            key={insight.ruleId}
            testID={`attention-${insight.ruleId}`}
          />
        ))}
        {attention.length > STRIP_LIMIT ? (
          <Text
            style={{ color: theme.colors.onSurfaceVariant }}
            testID="attention-more"
            variant="bodyMedium"
          >
            Còn {attention.length - STRIP_LIMIT} điều kiện khác trong Nhận định.
          </Text>
        ) : null}
      </View>
    );
  }

  return (
    <View style={styles.strip} testID="attention">
      <View style={styles.head}>
        <Text accessibilityRole="header" style={styles.title} variant="titleMedium">
          Điều kiện cần xem
        </Text>
        <ActionButton onPress={openReport} testID="attention-all" variant="text">
          Xem tất cả
        </ActionButton>
      </View>
      {content}
    </View>
  );
}

const styles = StyleSheet.create({
  strip: {
    gap: spacing.sm,
  },
  head: {
    alignItems: 'center',
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
  },
  title: {
    flexShrink: 1,
  },
  list: {
    gap: spacing.md,
  },
});
