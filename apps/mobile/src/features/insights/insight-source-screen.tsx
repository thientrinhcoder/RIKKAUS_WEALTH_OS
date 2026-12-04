import { useRouter } from 'expo-router';
import { StyleSheet, View } from 'react-native';
import { Text } from 'react-native-paper';

import { ActionButton } from '@/components/action';
import { CardShell, RecordRow } from '@/components/data';
import { UnavailableTarget } from '@/features/assets/asset-screen-parts';
import { formatRatio } from '@/features/dashboard/snapshot-model';
import { spacing } from '@/ui/tokens';
import { useAppTheme } from '@/ui/theme';

import {
  INSIGHTS_HREF,
  evidenceHref,
  evidenceLine,
  explainInsight,
  insightHref,
  metricSources,
  ruleIdForSlug,
  vnd,
  type MetricSource,
} from './insight-catalog';
import { useInsightBack } from './insight-detail-screen';
import { GroupTitle, InsightFrame, InsightsLoadError, InsightsLoading } from './insight-parts';
import { useSnapshotInsightsQuery } from './insight-queries';
import type { RuleId, SnapshotInsight } from './insight-schema';

/**
 * `Dữ liệu nguồn` of one insight: every record the rule read, each opening the record itself, and
 * for the share rules the dashboard KPIs they divide. A safe way back to the detail is always there.
 */
export function InsightSourceScreen({ slug }: { slug: string }) {
  const ruleId = ruleIdForSlug(slug);
  const router = useRouter();

  if (ruleId === null) {
    return (
      <InsightFrame eyebrow="Dấu vết bằng chứng" testID="insight-source" title="Dữ liệu nguồn">
        <UnavailableTarget
          backLabel="Về Nhận định"
          onBack={() => router.navigate(INSIGHTS_HREF as never)}
          testID="insight-source"
        />
      </InsightFrame>
    );
  }

  return <InsightSource ruleId={ruleId} />;
}

function InsightSource({ ruleId }: { ruleId: RuleId }) {
  const router = useRouter();
  const query = useSnapshotInsightsQuery();
  const back = useInsightBack(insightHref(ruleId));
  const insight = query.data?.insights.find((item) => item.ruleId === ruleId);

  if (insight === undefined || query.data === undefined) {
    return (
      <InsightFrame
        back={{ label: 'Quay lại nhận định', onPress: back }}
        eyebrow="Dấu vết bằng chứng"
        testID="insight-source"
        title="Dữ liệu nguồn"
      >
        {query.isPending ? (
          <InsightsLoading testID="insight-source-loading" />
        ) : (
          <InsightsLoadError
            error={query.error}
            onRetry={() => void query.refetch()}
            onSafeReturn={() => router.navigate(INSIGHTS_HREF as never)}
            safeReturnLabel="Về Nhận định"
            testID="insight-source-error"
          />
        )}
      </InsightFrame>
    );
  }

  const copy = explainInsight(insight, query.data.asOfDate);

  return (
    <InsightFrame
      back={{ label: 'Quay lại nhận định', onPress: back }}
      eyebrow="Dấu vết bằng chứng"
      status={{ label: copy.sourceKind, tone: 'info' }}
      testID="insight-source"
      title={copy.source}
    >
      <SourceBody insight={insight} title={copy.title} rule={copy.rule} />
      <View style={styles.actions}>
        <ActionButton
          onPress={() => router.navigate(insightHref(ruleId) as never)}
          testID="insight-source-safe-return"
          variant="primary"
        >
          Quay lại an toàn
        </ActionButton>
      </View>
    </InsightFrame>
  );
}

function metricValue(insight: SnapshotInsight, source: MetricSource): string | undefined {
  const observed = insight.observed;

  if (observed === null) return undefined;
  if (source.part === 'value') return formatRatio(observed.value);
  const amount = source.part === 'numerator' ? observed.numeratorVnd : observed.denominatorVnd;

  return amount === null ? undefined : vnd(amount);
}

function SourceBody({
  insight,
  title,
  rule,
}: {
  insight: SnapshotInsight;
  title: string;
  rule: string;
}) {
  const router = useRouter();
  const theme = useAppTheme();
  const metrics = metricSources(insight.ruleId);

  return (
    <View style={styles.body}>
      {metrics.length === 0 ? null : (
        <CardShell testID="insight-source-metrics">
          <GroupTitle caption="Chọn một chỉ số để xem cách tính và các bản ghi cộng vào.">
            Chỉ số Wealth Snapshot
          </GroupTitle>
          {metrics.map((metric) => (
            <RecordRow
              key={metric.href}
              onPress={() => router.push(metric.href as never)}
              primaryValue={metricValue(insight, metric)}
              testID={`insight-source-metric-${metric.href.split('/').pop()}`}
              title={metric.label}
            />
          ))}
        </CardShell>
      )}

      <CardShell testID="insight-source-records">
        <GroupTitle
          caption={
            insight.evidence.length === 0
              ? undefined
              : `${insight.evidence.length} bản ghi. Chọn một dòng để mở bản ghi nguồn.`
          }
        >
          Bản ghi nguồn
        </GroupTitle>
        {insight.evidence.length === 0 ? (
          <Text
            style={{ color: theme.colors.onSurfaceVariant }}
            testID="insight-source-none"
            variant="bodyMedium"
          >
            Quy tắc này chưa đọc bản ghi nào.
          </Text>
        ) : null}
        {insight.evidence.map((row, index) => {
          const line = evidenceLine(row);
          const href = evidenceHref(row);

          return (
            <RecordRow
              category={line.category}
              date={line.date}
              key={`${row.sourceType}-${row.sourceId ?? 'rate'}-${row.dateKind}-${index}`}
              onPress={href === null ? undefined : () => router.push(href as never)}
              primaryValue={line.value}
              testID={`insight-source-row-${index}`}
              title={line.title}
            />
          );
        })}
      </CardShell>

      <View
        style={[styles.callout, { backgroundColor: theme.colors.surfaceVariant }]}
        testID="insight-source-usage"
      >
        <Text variant="bodyMedium">
          <Text style={styles.strong}>Nguồn dùng cho: </Text>
          {title}
        </Text>
        <Text variant="bodyMedium">
          <Text style={styles.strong}>Quy tắc: </Text>
          {rule}
        </Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  body: {
    gap: spacing.md,
  },
  callout: {
    gap: spacing.xs,
    padding: spacing.md,
  },
  strong: {
    fontWeight: '600',
  },
  actions: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.sm,
  },
});
