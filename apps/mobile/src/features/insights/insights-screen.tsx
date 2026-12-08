import { useRouter } from 'expo-router';
import { StyleSheet, View } from 'react-native';
import { Text } from 'react-native-paper';

import { ActionButton } from '@/components/action';
import { CardShell } from '@/components/data';
import { EmptyState, PartialState, StateView, StatusIndicator } from '@/components/feedback';
import { ADVISOR_HREF } from '@/features/advisor';
import { formatDate } from '@/time';
import { useBreakpoint } from '@/ui/responsive';
import { spacing } from '@/ui/tokens';
import { useAppTheme } from '@/ui/theme';

import {
  ATTENTION_PRIORITY,
  attentionInsights,
  explainInsight,
  insightHref,
  unavailableFix,
} from './insight-catalog';
import {
  GroupTitle,
  InsightFrame,
  InsightsLoadError,
  InsightsLoading,
  InsightsRefreshFailure,
  InsightTile,
} from './insight-parts';
import { useSnapshotInsightsQuery } from './insight-queries';
import type { SnapshotInsight, SnapshotInsights } from './insight-schema';

/** `Nhận định`: the six rules grouped by status, each one traceable to its detail and source. */
export function InsightsScreen() {
  const router = useRouter();
  const theme = useAppTheme();
  const query = useSnapshotInsightsQuery();
  const data = query.data;

  let body: React.ReactNode;

  if (query.isPending) {
    body = <InsightsLoading testID="insights-loading" />;
  } else if (data === undefined) {
    body = (
      <InsightsLoadError
        error={query.error}
        onRetry={() => void query.refetch()}
        onSafeReturn={() => router.navigate('/')}
        testID="insights-error"
      />
    );
  } else if (hasNothingToJudge(data)) {
    body = (
      <EmptyState
        actionLabel="Thêm tài sản"
        detail="Chưa có tài sản hoặc công nợ. Thêm bản ghi đầu tiên để hệ thống có nguồn kiểm tra sáu quy tắc."
        message="Chưa đủ dữ liệu để tạo nhận định"
        onAction={() => router.push('/holdings/new-asset')}
        testID="insights-empty"
      />
    );
  } else {
    body = <InsightsReport data={data} />;
  }

  return (
    <InsightFrame eyebrow="Báo cáo theo quy tắc" testID="insights" title="Nhận định">
      {data === undefined ? null : (
        <View style={styles.summary}>
          <StatusIndicator
            label={`${data.insights.length} quy tắc đã xem`}
            testID="insights-count"
            tone="info"
          />
          <Text
            style={{ color: theme.colors.onSurfaceVariant }}
            testID="insights-as-of"
            variant="bodyMedium"
          >
            {data.asOfDate === null ? '' : `Ngày đánh giá ${formatDate(data.asOfDate)}. `}
            Mỗi ngưỡng là ngưỡng tham chiếu của hệ thống, không phải tiêu chuẩn tài chính phổ quát.
          </Text>
        </View>
      )}
      <CardShell
        accessibilityLabel="Báo cáo nhận định. Hành động có thể cân nhắc, mục cần chú ý và mục đang ổn từ tài sản, sức khỏe tài chính và mục tiêu. Mở"
        onPress={() => router.push(ADVISOR_HREF as never)}
        testID="insights-advisor-entry"
      >
        <View style={styles.entry}>
          <View style={styles.entryCopy}>
            <Text variant="titleMedium">Báo cáo nhận định</Text>
            <Text style={{ color: theme.colors.onSurfaceVariant }} variant="bodyMedium">
              Hành động có thể cân nhắc, mục cần chú ý và mục đang ổn từ tài sản, sức khỏe tài chính
              và mục tiêu, theo từng tháng.
            </Text>
          </View>
          <Text style={{ color: theme.colors.primary }} variant="labelLarge">
            Mở
          </Text>
        </View>
      </CardShell>
      <CardShell
        accessibilityLabel="Sức khỏe tài chính. Năm chỉ số dòng tiền của tháng và sáu quy tắc nhận định. Mở"
        onPress={() => router.push('/insights/health')}
        testID="insights-health-entry"
      >
        <View style={styles.entry}>
          <View style={styles.entryCopy}>
            <Text variant="titleMedium">Sức khỏe tài chính</Text>
            <Text style={{ color: theme.colors.onSurfaceVariant }} variant="bodyMedium">
              Năm chỉ số dòng tiền của tháng và sáu quy tắc nhận định, mỗi chỉ số có cách tính.
            </Text>
          </View>
          <Text style={{ color: theme.colors.primary }} variant="labelLarge">
            Mở
          </Text>
        </View>
      </CardShell>
      {query.isError && data !== undefined ? (
        <InsightsRefreshFailure
          error={query.error}
          onRetry={() => void query.refetch()}
          testID="insights-refresh-error"
        />
      ) : null}
      {body}
    </InsightFrame>
  );
}

/**
 * A fresh account: nothing was observed, no record was read, and the due rule says there is no
 * liability at all. A user with liabilities but no assets still gets the report.
 */
function hasNothingToJudge(data: SnapshotInsights): boolean {
  const noLiabilities = data.insights.some(
    (insight) =>
      insight.ruleId === 'UPCOMING_LIABILITY_DUE' && insight.unavailableReason === 'NO_LIABILITIES',
  );

  return (
    noLiabilities &&
    data.insights.every(
      (insight) => insight.status === 'UNAVAILABLE' && insight.evidence.length === 0,
    )
  );
}

const RATE_SETTINGS_FIX = { label: 'Thiết lập tỷ giá', href: '/settings/exchange-rate' };

/** `xem “A”, sau đó “B”, “C”.` */
function priorityText(titles: readonly string[]): string {
  const [first, ...rest] = titles;

  return `xem “${first}”${rest.length === 0 ? '' : `, sau đó ${rest.map((title) => `“${title}”`).join(', ')}`}.`;
}

function byPriority(insights: readonly SnapshotInsight[]): SnapshotInsight[] {
  return [...insights].sort(
    (a, b) => ATTENTION_PRIORITY.indexOf(a.ruleId) - ATTENTION_PRIORITY.indexOf(b.ruleId),
  );
}

function TileGrid({
  insights,
  data,
  group,
}: {
  insights: readonly SnapshotInsight[];
  data: SnapshotInsights;
  group: string;
}) {
  const wide = useBreakpoint() === 'desktop';

  return (
    <View style={[styles.grid, wide && styles.gridWide]}>
      {insights.map((insight) => (
        <View key={insight.ruleId} style={wide ? styles.gridItem : undefined}>
          <InsightTile
            asOfDate={data.asOfDate}
            insight={insight}
            testID={`insights-${group}-${insight.ruleId}`}
          />
        </View>
      ))}
    </View>
  );
}

function InsightsReport({ data }: { data: SnapshotInsights }) {
  const router = useRouter();
  const theme = useAppTheme();
  const attention = attentionInsights(data);
  const ok = byPriority(data.insights.filter((insight) => insight.status === 'OK'));
  const unavailable = byPriority(
    data.insights.filter((insight) => insight.status === 'UNAVAILABLE'),
  );
  const rateGap = data.insights.find(
    (insight) =>
      insight.unavailableReason === 'MISSING_EXCHANGE_RATE' && insight.evidence.length > 0,
  );
  /** Any incomplete snapshot gets the banner; a rule with rate evidence picks the precise fix. */
  const fix = rateGap === undefined ? RATE_SETTINGS_FIX : unavailableFix(rateGap);
  const first = attention[0];

  return (
    <View style={styles.body}>
      {data.complete ? null : (
        <PartialState
          available="Các quy tắc không cần quy đổi USD vẫn được đánh giá bên dưới."
          completionLabel={fix.label}
          impact="Quy tắc nào cần giá trị USD hiển thị Chưa đánh giá được, không hiển thị 0 ₫ hay 0%."
          missing="Có bản ghi USD chưa có tỷ giá USD/VND nên chưa quy đổi được sang VND."
          onComplete={() => router.push(fix.href as never)}
          testID="insights-partial"
        />
      )}

      {ok.length === 0 ? null : (
        <View style={styles.group} testID="insights-group-ok">
          <GroupTitle caption="Không vượt ngưỡng tham chiếu của hệ thống.">Đang ổn</GroupTitle>
          <TileGrid data={data} group="ok" insights={ok} />
        </View>
      )}

      <View style={styles.group} testID="insights-group-attention">
        <GroupTitle
          caption={
            attention.length === 0
              ? undefined
              : 'Sắp theo thời điểm: khoản đến hạn trước, rồi dữ liệu đã cũ, rồi tỷ trọng.'
          }
        >
          Cần chú ý
        </GroupTitle>
        {attention.length === 0 ? (
          <StateView
            action={
              <View style={styles.actions}>
                <ActionButton
                  onPress={() => router.push('/overview/metric/net')}
                  testID="insights-none-source"
                  variant="secondary"
                >
                  Xem nguồn Wealth Snapshot
                </ActionButton>
                <ActionButton
                  onPress={() => router.push('/holdings/new-asset')}
                  testID="insights-none-add"
                  variant="primary"
                >
                  Bổ sung dữ liệu
                </ActionButton>
              </View>
            }
            detail={
              <Text style={{ color: theme.colors.onSurfaceVariant }} variant="bodyMedium">
                Với dữ liệu hiện tại, không có quy tắc nào vượt ngưỡng tham chiếu của hệ thống. Kết
                quả này không bảo đảm sức khỏe tài chính và không thay thế việc xem dữ liệu nguồn.
              </Text>
            }
            icon="check-circle-outline"
            message="Chưa có điều kiện nào cần hiển thị"
            testID="insights-none"
            tone="success"
          />
        ) : (
          <TileGrid data={data} group="attention" insights={attention} />
        )}
      </View>

      {first === undefined ? null : (
        <View style={styles.group} testID="insights-group-actions">
          <GroupTitle>Hành động có thể cân nhắc</GroupTitle>
          <CardShell testID="insights-next">
            <Text variant="bodyLarge">
              <Text style={styles.strong}>Ưu tiên theo thời điểm: </Text>
              {priorityText(
                attention.map((insight) => explainInsight(insight, data.asOfDate).title),
              )}
            </Text>
            <Text style={{ color: theme.colors.onSurfaceVariant }} variant="bodyMedium">
              Đây là gợi ý dựa trên quy tắc, không phải tư vấn tài chính.
            </Text>
            <ActionButton
              onPress={() => router.push(insightHref(first.ruleId) as never)}
              testID="insights-next-open"
              variant="tonal"
            >
              Mở mục cần xem trước
            </ActionButton>
          </CardShell>
        </View>
      )}

      {unavailable.length === 0 ? null : (
        <View style={styles.group} testID="insights-group-unavailable">
          <GroupTitle caption="Thiếu dữ liệu đầu vào nên chưa so được với ngưỡng tham chiếu.">
            Chưa đánh giá được
          </GroupTitle>
          <TileGrid data={data} group="unavailable" insights={unavailable} />
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  summary: {
    gap: spacing.sm,
  },
  entry: {
    alignItems: 'center',
    flexDirection: 'row',
    gap: spacing.md,
  },
  entryCopy: {
    flex: 1,
    gap: spacing.xs,
  },
  body: {
    gap: spacing.xl,
  },
  group: {
    gap: spacing.md,
  },
  grid: {
    gap: spacing.md,
  },
  gridWide: {
    flexDirection: 'row',
    flexWrap: 'wrap',
  },
  gridItem: {
    flexBasis: 320,
    flexGrow: 1,
  },
  actions: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.sm,
  },
  strong: {
    fontWeight: '600',
  },
});
