import { useRouter } from 'expo-router';
import { StyleSheet, View } from 'react-native';
import { Text } from 'react-native-paper';

import { ActionButton } from '@/components/action';
import { CardShell, RecordRow } from '@/components/data';
import { UnavailableTarget } from '@/features/assets/asset-screen-parts';
import type { IsoDate } from '@/time';
import { radius, spacing } from '@/ui/tokens';
import { useAppTheme } from '@/ui/theme';

import {
  INSIGHTS_HREF,
  evidenceLine,
  explainInsight,
  insightSourceHref,
  ruleIdForSlug,
  statusPresentation,
  unavailableFix,
  evidenceHref,
} from './insight-catalog';
import {
  InsightFrame,
  InsightsLoadError,
  InsightsLoading,
  InsightsRefreshFailure,
} from './insight-parts';
import { useSnapshotInsightsQuery } from './insight-queries';
import type { RuleId, SnapshotInsight } from './insight-schema';
import { InsightVisual } from './insight-visuals';

/** Back to where the user came from, or to `Nhận định` after a deep link. */
export function useInsightBack(fallback: string) {
  const router = useRouter();

  return () => (router.canGoBack() ? router.back() : router.navigate(fallback as never));
}

/**
 * `Chi tiết nhận định`: Quan sát → Ngưỡng tham chiếu → Dữ liệu liên quan → Nguồn → Hành động có
 * thể cân nhắc → Lưu ý (design guideline section 7.5). An unknown rule shows the non-enumerating
 * unavailable state.
 */
export function InsightDetailScreen({ slug }: { slug: string }) {
  const ruleId = ruleIdForSlug(slug);
  const back = useInsightBack(INSIGHTS_HREF);
  const router = useRouter();

  if (ruleId === null) {
    return (
      <InsightFrame eyebrow="Quy tắc" testID="insight-detail" title="Chi tiết nhận định">
        <UnavailableTarget
          backLabel="Về Nhận định"
          onBack={() => router.navigate(INSIGHTS_HREF as never)}
          testID="insight-detail"
        />
      </InsightFrame>
    );
  }

  return <InsightDetail onBack={back} ruleId={ruleId} />;
}

function InsightDetail({ ruleId, onBack }: { ruleId: RuleId; onBack: () => void }) {
  const query = useSnapshotInsightsQuery();
  const router = useRouter();
  const insight = query.data?.insights.find((item) => item.ruleId === ruleId);

  if (insight === undefined || query.data === undefined) {
    return (
      <InsightFrame
        back={{ label: 'Quay lại', onPress: onBack }}
        eyebrow="Quy tắc"
        testID="insight-detail"
        title="Chi tiết nhận định"
      >
        {query.isPending ? (
          <InsightsLoading testID="insight-detail-loading" />
        ) : (
          <InsightsLoadError
            error={query.error}
            onRetry={() => void query.refetch()}
            onSafeReturn={() => router.navigate(INSIGHTS_HREF as never)}
            safeReturnLabel="Về Nhận định"
            testID="insight-detail-error"
          />
        )}
      </InsightFrame>
    );
  }

  const copy = explainInsight(insight, query.data.asOfDate);

  return (
    <InsightFrame
      back={{ label: 'Quay lại', onPress: onBack }}
      eyebrow={`Quy tắc · ${copy.rule}`}
      status={statusPresentation(insight)}
      testID="insight-detail"
      title={copy.title}
    >
      {query.isError ? (
        <InsightsRefreshFailure
          error={query.error}
          onRetry={() => void query.refetch()}
          testID="insight-detail-refresh-error"
        />
      ) : null}
      <DetailBody asOfDate={query.data.asOfDate} insight={insight} />
    </InsightFrame>
  );
}

function Evidence({
  label,
  children,
  testID,
}: {
  label: string;
  children: React.ReactNode;
  testID: string;
}) {
  const theme = useAppTheme();

  return (
    <View
      style={[styles.evidenceRow, { borderBottomColor: theme.colors.outlineVariant }]}
      testID={testID}
    >
      <Text style={{ color: theme.colors.onSurfaceVariant }} variant="labelLarge">
        {label}
      </Text>
      {typeof children === 'string' ? (
        <Text style={styles.figure} variant="bodyLarge">
          {children}
        </Text>
      ) : (
        children
      )}
    </View>
  );
}

function DetailBody({ insight, asOfDate }: { insight: SnapshotInsight; asOfDate: IsoDate | null }) {
  const router = useRouter();
  const theme = useAppTheme();
  const copy = explainInsight(insight, asOfDate);
  const fix = insight.status === 'UNAVAILABLE' ? unavailableFix(insight) : null;

  return (
    <View style={styles.body}>
      {insight.status === 'UNAVAILABLE' ? null : (
        <CardShell testID="insight-detail-visual">
          <InsightVisual asOfDate={asOfDate} insight={insight} size="lg" testID="insight-detail" />
        </CardShell>
      )}

      <CardShell testID="insight-detail-evidence">
        <Evidence label="Quan sát" testID="insight-detail-observation">
          {copy.observation}
        </Evidence>
        <Evidence label="Ngưỡng tham chiếu của hệ thống" testID="insight-detail-threshold">
          {copy.threshold}
        </Evidence>
        <Evidence label="Dữ liệu liên quan" testID="insight-detail-records">
          {insight.evidence.length === 0 ? (
            <Text style={{ color: theme.colors.onSurfaceVariant }} variant="bodyLarge">
              Không có bản ghi liên quan.
            </Text>
          ) : (
            <View style={styles.records}>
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
                    testID={`insight-detail-record-${index}`}
                    title={line.title}
                  />
                );
              })}
            </View>
          )}
        </Evidence>
        <Evidence label="Nguồn" testID="insight-detail-source">
          {copy.source}
        </Evidence>
      </CardShell>

      <CardShell testID="insight-detail-action">
        <Text accessibilityRole="header" variant="titleMedium">
          Hành động có thể cân nhắc
        </Text>
        <Text variant="bodyLarge">{copy.action}</Text>
        {fix === null ? null : (
          <ActionButton
            onPress={() => router.push(fix.href as never)}
            testID="insight-detail-fix"
            variant="secondary"
          >
            {fix.label}
          </ActionButton>
        )}
      </CardShell>

      <View
        style={[
          styles.note,
          { backgroundColor: theme.colors.surfaceVariant, borderLeftColor: theme.colors.brandNavy },
        ]}
        testID="insight-detail-note"
      >
        <Text variant="labelLarge">Lưu ý</Text>
        <Text variant="bodyMedium">{copy.note}</Text>
      </View>

      <View style={styles.actions}>
        <ActionButton
          onPress={() => router.push(insightSourceHref(insight.ruleId) as never)}
          testID="insight-detail-open-source"
          variant="tonal"
        >
          Mở dữ liệu nguồn
        </ActionButton>
        <ActionButton
          onPress={() => router.navigate(INSIGHTS_HREF as never)}
          testID="insight-detail-report"
          variant="primary"
        >
          Về Nhận định
        </ActionButton>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  body: {
    gap: spacing.md,
  },
  figure: {
    fontVariant: ['tabular-nums'],
  },
  evidenceRow: {
    borderBottomWidth: 1,
    gap: spacing.xs,
    paddingBottom: spacing.sm,
  },
  records: {
    gap: spacing.xs,
  },
  note: {
    borderLeftWidth: 3,
    borderRadius: radius.card,
    gap: spacing.xs,
    padding: spacing.md,
  },
  actions: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.sm,
  },
});
