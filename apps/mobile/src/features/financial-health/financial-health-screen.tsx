import { useRouter } from 'expo-router';
import { StyleSheet, View } from 'react-native';
import { Text } from 'react-native-paper';

import { ActionButton } from '@/components/action';
import { CardShell } from '@/components/data';
import { useScrollToTopOnMount } from '@/components/shell';
import { StatusIndicator } from '@/components/feedback';
import { UnavailableTarget } from '@/features/assets/asset-screen-parts';
import { GroupTitle, InsightFrame } from '@/features/insights/insight-parts';
import { useBreakpoint } from '@/ui/responsive';
import { spacing } from '@/ui/tokens';
import { useAppTheme } from '@/ui/theme';

import {
  HEALTH_HREF,
  asOfText,
  byPriority,
  dateRangeText,
  formatMonth,
  healthHref,
  indicatorForSlug,
  isMonth,
  periodNote,
  ruleFigure,
  ruleForSlug,
  ruleStatus,
  ruleTitle,
  type HealthView,
} from './financial-health-catalog';
import { useFinancialHealthQuery } from './financial-health-queries';
import type { FinancialHealth, HealthRule } from './financial-health-schema';
import { MetricDetail, RuleDetail } from './health-detail-views';
import {
  HealthLoadError,
  HealthLoading,
  HealthRefreshFailure,
  IndicatorCard,
} from './health-parts';

export interface FinancialHealthParams {
  month?: string | string[];
  view?: string | string[];
  metric?: string | string[];
  rule?: string | string[];
}

const single = (value: string | string[] | undefined) => (Array.isArray(value) ? undefined : value);

/**
 * The view a query asks for, or `null` when any part of it is unknown: an invalid month, slug or
 * view never falls back silently to something else the user did not ask for.
 */
function resolve(params: FinancialHealthParams): { month: string | null; view: HealthView } | null {
  const rawMonth = single(params.month);
  const metric = single(params.metric);
  const rule = single(params.rule);
  const view = single(params.view);

  if (rawMonth !== undefined && !isMonth(rawMonth)) return null;
  if ([params.month, params.metric, params.rule, params.view].some(Array.isArray)) return null;

  const month = rawMonth ?? null;
  const asked = [metric, rule, view].filter((part) => part !== undefined).length;

  if (asked > 1) return null;
  if (metric !== undefined) {
    const indicatorId = indicatorForSlug(metric);

    return indicatorId === null ? null : { month, view: { kind: 'metric', indicatorId } };
  }
  if (rule !== undefined) {
    const ruleId = ruleForSlug(rule);

    return ruleId === null ? null : { month, view: { kind: 'rule', ruleId } };
  }
  if (view !== undefined) return view === 'rules' ? { month, view: { kind: 'rules' } } : null;

  return { month, view: { kind: 'dashboard' } };
}

/**
 * Back to where the user came from, labelled plainly since that can be any view; after a deep link
 * there is no history, so it opens the given view and names it.
 */
function useBack(fallback: string, fallbackLabel: string) {
  const router = useRouter();
  const canGoBack = router.canGoBack();

  return {
    label: canGoBack ? 'Quay lại' : fallbackLabel,
    onPress: () => (router.canGoBack() ? router.back() : router.navigate(fallback as never)),
  };
}

/**
 * `Sức khỏe tài chính` (`/insights/health`): the five indicators of a month, their `Cách tính`, and
 * the six rules grouped per design guideline 7.5, each traceable to its metric and source records.
 */
export function FinancialHealthScreen({ params }: { params: FinancialHealthParams }) {
  const router = useRouter();
  const resolved = resolve(params);

  if (resolved === null) {
    return (
      <InsightFrame eyebrow="Nhận định" testID="health" title="Sức khỏe tài chính">
        <UnavailableTarget
          backLabel="Về Sức khỏe tài chính"
          onBack={() => router.navigate(HEALTH_HREF as never)}
          testID="health-target"
        />
      </InsightFrame>
    );
  }

  return <HealthViewScreen month={resolved.month} view={resolved.view} />;
}

const TITLES: Record<HealthView['kind'], string> = {
  dashboard: 'Sức khỏe tài chính',
  rules: 'Nhận định',
  metric: 'Cách tính',
  rule: 'Chi tiết nhận định',
};

function HealthViewScreen({ month, view }: { month: string | null; view: HealthView }) {
  const router = useRouter();
  const query = useFinancialHealthQuery(month);
  const data = query.data;
  const back = useBack(
    view.kind === 'rule' ? healthHref(month, { kind: 'rules' }) : healthHref(month),
    view.kind === 'rule' ? 'Về báo cáo nhận định' : 'Về Sức khỏe tài chính',
  );
  const isRoot = view.kind === 'dashboard';

  /** Every view shares one pathname, so the shell keeps its scroll offset unless told otherwise. */
  useScrollToTopOnMount();

  const frame = (title: string, children: React.ReactNode) => (
    <InsightFrame
      back={isRoot ? undefined : back}
      eyebrow={isRoot ? 'Nhận định' : 'Sức khỏe tài chính'}
      testID="health"
      title={title}
    >
      {children}
    </InsightFrame>
  );

  if (data === undefined) {
    return frame(
      TITLES[view.kind],
      query.isPending ? (
        <HealthLoading testID="health-loading" />
      ) : (
        <HealthLoadError
          error={query.error}
          onRetry={() => void query.refetch()}
          onSafeReturn={() => router.navigate('/insights' as never)}
          safeReturnLabel="Về Nhận định"
          testID="health-error"
        />
      ),
    );
  }

  const refreshFailure = query.isError ? (
    <HealthRefreshFailure
      error={query.error}
      onRetry={() => void query.refetch()}
      testID="health-refresh-error"
    />
  ) : null;

  switch (view.kind) {
    case 'dashboard':
      return frame(
        TITLES.dashboard,
        <>
          {refreshFailure}
          <Dashboard data={data} month={month} />
        </>,
      );
    case 'rules':
      return frame(
        TITLES.rules,
        <>
          {refreshFailure}
          <RulesReport data={data} month={month} />
        </>,
      );
    case 'metric':
      if (!data.indicators.some((item) => item.indicatorId === view.indicatorId)) {
        return frame(
          TITLES.metric,
          <UnavailableTarget
            backLabel="Về Sức khỏe tài chính"
            onBack={() => router.navigate(healthHref(month) as never)}
            testID="health-target"
          />,
        );
      }

      return frame(
        TITLES.metric,
        <>
          {refreshFailure}
          <MetricDetail data={data} indicatorId={view.indicatorId} month={month} />
        </>,
      );
    case 'rule': {
      const rule = data.rules.find((item) => item.ruleId === view.ruleId);

      if (rule === undefined) {
        return frame(
          TITLES.rule,
          <UnavailableTarget
            backLabel="Về báo cáo nhận định"
            onBack={() => router.navigate(healthHref(month, { kind: 'rules' }) as never)}
            testID="health-target"
          />,
        );
      }

      return frame(
        ruleTitle(rule),
        <>
          {refreshFailure}
          <RuleDetail data={data} month={month} rule={rule} />
        </>,
      );
    }
  }
}

/**
 * The asked month, plus the two windows that never follow it: the forecast and the upcoming
 * obligations both count from today, whatever month is open.
 */
function PeriodBar({ data }: { data: FinancialHealth }) {
  const theme = useAppTheme();
  const muted = { color: theme.colors.onSurfaceVariant };
  const forecast = dateRangeText(data.forecastFrom, data.forecastTo);
  const obligations = dateRangeText(data.obligationFrom, data.obligationTo);
  const note = periodNote(data);

  return (
    <View
      style={[styles.periodBlock, { borderBottomColor: theme.colors.outlineVariant }]}
      testID="health-period"
    >
      <View style={styles.period}>
        <View>
          <Text style={muted} variant="bodyMedium">
            Kỳ báo cáo
          </Text>
          <Text style={styles.strong} testID="health-period-month" variant="titleMedium">
            {formatMonth(data.month)}
          </Text>
        </View>
        <Text style={[styles.tabular, muted]} testID="health-as-of" variant="bodyMedium">
          {asOfText(data.asOfDate)}
        </Text>
      </View>
      {forecast === null && obligations === null ? null : (
        <Text style={[styles.tabular, muted]} testID="health-windows" variant="bodySmall">
          {[
            forecast === null ? null : `Dự báo ${forecast}`,
            obligations === null ? null : `Nghĩa vụ sắp đến hạn ${obligations}`,
          ]
            .filter((part) => part !== null)
            .join(' · ')}
        </Text>
      )}
      {note === null ? null : (
        <Text style={muted} testID="health-period-note" variant="bodyMedium">
          {note}
        </Text>
      )}
    </View>
  );
}

function Grid({ children }: { children: React.ReactNode[] }) {
  const wide = useBreakpoint() === 'desktop';

  return (
    <View style={[styles.grid, wide && styles.gridWide]}>
      {children.map((child, index) => (
        <View key={index} style={wide ? styles.gridItem : undefined}>
          {child}
        </View>
      ))}
    </View>
  );
}

function ruleCounts(data: FinancialHealth) {
  const count = (status: HealthRule['status']) =>
    data.rules.filter((rule) => rule.status === status).length;

  return { ok: count('OK'), attention: count('ATTENTION'), unknown: count('NOT_EVALUATED') };
}

function Dashboard({ data, month }: { data: FinancialHealth; month: string | null }) {
  const router = useRouter();
  const theme = useAppTheme();
  const counts = ruleCounts(data);

  return (
    <View style={styles.body}>
      <PeriodBar data={data} />
      <Grid>
        {data.indicators.map((indicator) => (
          <IndicatorCard
            data={data}
            indicator={indicator}
            key={indicator.indicatorId}
            onOpen={() =>
              router.push(
                healthHref(month, { kind: 'metric', indicatorId: indicator.indicatorId }) as never,
              )
            }
            testID={`health-card-${indicator.indicatorId}`}
          />
        ))}
      </Grid>
      <CardShell testID="health-rules-summary">
        <Text accessibilityRole="header" variant="titleMedium">
          Nhận định theo quy tắc
        </Text>
        <Text
          style={{ color: theme.colors.onSurfaceVariant }}
          testID="health-rules-count"
          variant="bodyMedium"
        >
          {`${counts.ok} quy tắc đang ổn · ${counts.attention} cần chú ý · ${counts.unknown} chưa đánh giá được.`}
        </Text>
        <ActionButton
          onPress={() => router.push(healthHref(month, { kind: 'rules' }) as never)}
          testID="health-open-rules"
          variant="tonal"
        >
          Mở báo cáo nhận định
        </ActionButton>
      </CardShell>
      <Text style={{ color: theme.colors.onSurfaceVariant }} variant="bodyMedium">
        Mọi ngưỡng ở đây là ngưỡng tham chiếu của hệ thống, không phải tiêu chuẩn phổ quát. Chỉ số
        dựa trên dữ liệu người dùng nhập thủ công.
      </Text>
    </View>
  );
}

function RuleTile({
  rule,
  month,
  testID,
}: {
  rule: HealthRule;
  month: string | null;
  testID: string;
}) {
  const router = useRouter();
  const theme = useAppTheme();
  const status = ruleStatus(rule);
  const title = ruleTitle(rule);
  const figure = ruleFigure(rule);

  return (
    <CardShell
      accessibilityLabel={`${title}. ${figure}. ${status.label}. Vì sao?`}
      onPress={() => router.push(healthHref(month, { kind: 'rule', ruleId: rule.ruleId }) as never)}
      testID={testID}
    >
      <Text testID={`${testID}-title`} variant="titleMedium">
        {title}
      </Text>
      <Text
        style={[styles.tabular, { color: theme.colors.onSurfaceVariant }]}
        testID={`${testID}-figure`}
        variant="bodyMedium"
      >
        {figure}
      </Text>
      <View style={styles.tileFoot}>
        <StatusIndicator label={status.label} testID={`${testID}-status`} tone={status.tone} />
        <Text style={{ color: theme.colors.primary }} variant="labelLarge">
          Vì sao?
        </Text>
      </View>
    </CardShell>
  );
}

function EmptyGroup({ text, testID }: { text: string; testID: string }) {
  const theme = useAppTheme();

  return (
    <View
      style={[styles.emptyGroup, { backgroundColor: theme.colors.surfaceVariant }]}
      testID={testID}
    >
      <Text style={{ color: theme.colors.onSurfaceVariant }} variant="bodyMedium">
        {text}
      </Text>
    </View>
  );
}

/** Design guideline 7.5: `Đang ổn`, `Cần chú ý`, `Chưa đánh giá được`, `Hành động có thể cân nhắc`. */
function RulesReport({ data, month }: { data: FinancialHealth; month: string | null }) {
  const router = useRouter();
  const theme = useAppTheme();
  const counts = ruleCounts(data);
  const period = formatMonth(data.month);
  const groups: { key: HealthRule['status']; title: string; caption?: string }[] = [
    { key: 'OK', title: 'Đang ổn', caption: 'Không vượt ngưỡng tham chiếu của hệ thống.' },
    { key: 'ATTENTION', title: 'Cần chú ý', caption: 'Sắp theo mức ảnh hưởng tới tiền mặt.' },
    {
      key: 'NOT_EVALUATED',
      title: 'Chưa đánh giá được',
      caption: 'Thiếu dữ liệu đầu vào nên chưa so được với ngưỡng tham chiếu.',
    },
  ];
  const attention = byPriority(data.rules.filter((rule) => rule.status === 'ATTENTION'));
  const first = attention[0];

  return (
    <View style={styles.body}>
      <Text
        style={{ color: theme.colors.onSurfaceVariant }}
        testID="health-rules-intro"
        variant="bodyMedium"
      >
        {[
          `Sáu quy tắc của kỳ ${period}. ${counts.ok} đang ổn, ${counts.attention} cần chú ý, ${counts.unknown} chưa đánh giá được.`,
          data.asOfDate === null ? null : `${asOfText(data.asOfDate)}.`,
          periodNote(data),
        ]
          .filter((part) => part !== null)
          .join(' ')}
      </Text>
      {groups.map((group) => {
        const rules = byPriority(data.rules.filter((rule) => rule.status === group.key));

        return (
          <View key={group.key} style={styles.group} testID={`health-group-${group.key}`}>
            <GroupTitle caption={rules.length === 0 ? undefined : group.caption}>
              {group.title}
            </GroupTitle>
            {rules.length === 0 ? (
              <EmptyGroup
                testID={`health-group-${group.key}-empty`}
                text={`Không có mục nào trong nhóm này ở kỳ ${period}.`}
              />
            ) : (
              <Grid>
                {rules.map((rule) => (
                  <RuleTile
                    key={rule.ruleId}
                    month={month}
                    rule={rule}
                    testID={`health-rule-${rule.ruleId}`}
                  />
                ))}
              </Grid>
            )}
          </View>
        );
      })}
      <View style={styles.group} testID="health-group-actions">
        <GroupTitle>Hành động có thể cân nhắc</GroupTitle>
        {first === undefined ? (
          <EmptyGroup
            testID="health-actions-none"
            text={`Chưa có mục nào cần hành động ở kỳ ${period}. Có thể xem lại khi kỳ báo cáo đóng hoặc khi bản ghi thay đổi.`}
          />
        ) : (
          <CardShell testID="health-actions">
            <Text variant="bodyLarge">
              <Text style={styles.strong}>Ưu tiên theo mức ảnh hưởng tới tiền mặt: </Text>
              {`${attention.map((rule) => ruleTitle(rule).toLowerCase()).join('; ')}.`}
            </Text>
            <Text style={{ color: theme.colors.onSurfaceVariant }} variant="bodyMedium">
              Đây là gợi ý dựa trên quy tắc, không phải tư vấn tài chính.
            </Text>
            <ActionButton
              onPress={() =>
                router.push(healthHref(month, { kind: 'rule', ruleId: first.ruleId }) as never)
              }
              testID="health-actions-open"
              variant="tonal"
            >
              Mở mục cần xem trước
            </ActionButton>
          </CardShell>
        )}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  body: {
    gap: spacing.xl,
  },
  periodBlock: {
    borderBottomWidth: 1,
    gap: spacing.xs,
    paddingBottom: spacing.sm,
  },
  period: {
    alignItems: 'flex-end',
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.sm,
    justifyContent: 'space-between',
  },
  strong: {
    fontWeight: '600',
  },
  tabular: {
    fontVariant: ['tabular-nums'],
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
  group: {
    gap: spacing.md,
  },
  tileFoot: {
    alignItems: 'center',
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.sm,
    justifyContent: 'space-between',
  },
  emptyGroup: {
    borderRadius: 2,
    padding: spacing.md,
  },
});
