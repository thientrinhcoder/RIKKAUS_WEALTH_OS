import { useRouter } from 'expo-router';
import { useState } from 'react';
import { StyleSheet, View } from 'react-native';
import { Text } from 'react-native-paper';

import { classifyApiError } from '@/api';
import { useScrollToTopOnMount } from '@/components/shell';
import { ActionButton } from '@/components/action';
import {
  EmptyState,
  ErrorState,
  LoadingState,
  StateView,
  StatusIndicator,
} from '@/components/feedback';
import { currentMonth } from '@/features/cash-flow-reports/report-catalog';
import { PeriodBar } from '@/features/cash-flow-reports/report-parts';
import { InsightFrame, InsightsRefreshFailure } from '@/features/insights/insight-parts';
import { spacing } from '@/ui/tokens';
import { useAppTheme } from '@/ui/theme';

import {
  REPORT_DISCLAIMER,
  advisorHref,
  allFindings,
  asOfText,
  completionFor,
  findingSourceLink,
  findingStatus,
  findingTitle,
  formatMonth,
  hasNothingJudged,
  isCurrentMonth,
  isMonth,
  ruleName,
  suggestionFindings,
} from './advisor-catalog';
import {
  CardGrid,
  FindingCard,
  FindingEvidence,
  GroupHeading,
  SourceLine,
  SuggestionCard,
  UnevaluatedBlock,
  findingAction,
} from './advisor-parts';
import { useAdvisorReportQuery } from './advisor-queries';
import type { AdvisorFinding, AdvisorReport } from './advisor-schema';

export interface AdvisorParams {
  month?: string | string[];
  finding?: string | string[];
}

const INSIGHTS_HREF = '/insights';

/**
 * `Báo cáo nhận định` (`/insights/advisor`): the rule-based report of one month (design #90).
 * `?month=YYYY-MM` picks the month; `?finding=<findingId>` opens one item's detail, so every view
 * keeps one shareable URL. The report is a document, not a conversation: no chat, no avatar.
 */
export function AdvisorScreen({ params }: { params: AdvisorParams }) {
  const router = useRouter();
  const rawMonth = params.month;
  const rawFinding = params.finding;

  if (
    Array.isArray(rawMonth) ||
    Array.isArray(rawFinding) ||
    (rawMonth !== undefined && !isMonth(rawMonth))
  ) {
    return (
      <InsightFrame eyebrow="Nhận định" testID="advisor-invalid" title="Báo cáo nhận định">
        <Unavailable onBack={() => router.replace(advisorHref(null) as never)} />
      </InsightFrame>
    );
  }

  return <AdvisorView findingId={rawFinding ?? null} month={rawMonth ?? null} />;
}

function AdvisorView({ month, findingId }: { month: string | null; findingId: string | null }) {
  const router = useRouter();
  const query = useAdvisorReportQuery(month);
  const data = query.data;
  const [pickerOpen, setPickerOpen] = useState(false);
  const shownMonth = month ?? data?.month ?? currentMonth();
  const changeMonth = (next: string) => router.replace(advisorHref(next) as never);
  /** Back to the report this detail came from, keeping its scroll; a deep link lands on it. */
  const backToReport = () =>
    router.canGoBack() ? router.back() : router.navigate(advisorHref(month) as never);

  useScrollToTopOnMount();

  if (findingId !== null) {
    return (
      <InsightFrame
        back={{
          label: 'Quay lại báo cáo',
          onPress: backToReport,
        }}
        eyebrow={`Báo cáo nhận định · ${formatMonth(shownMonth)}`}
        testID="advisor-detail"
        title="Chi tiết nhận định"
      >
        <Disclaimer />
        {query.isPending ? (
          <AdvisorLoading />
        ) : data === undefined ? (
          <AdvisorLoadError error={query.error} onRetry={() => void query.refetch()} />
        ) : (
          <FindingDetail findingId={findingId} onBack={backToReport} report={data} />
        )}
      </InsightFrame>
    );
  }

  let body: React.ReactNode;

  if (query.isPending) {
    body = <AdvisorLoading />;
  } else if (data === undefined) {
    body = <AdvisorLoadError error={query.error} onRetry={() => void query.refetch()} />;
  } else if (hasNothingJudged(data)) {
    body = <NothingJudged month={month} report={data} />;
  } else {
    body = <Report month={month} report={data} />;
  }

  return (
    <InsightFrame
      back={{ label: 'Nhận định', onPress: () => router.navigate(INSIGHTS_HREF as never) }}
      eyebrow="Nhận định · báo cáo theo quy tắc"
      testID="advisor"
      title="Báo cáo nhận định"
    >
      <PeriodBar
        month={shownMonth}
        onChange={changeMonth}
        onOpenChange={setPickerOpen}
        open={pickerOpen}
        testID="advisor-period"
      />
      {data === undefined ? null : <PeriodFacts report={data} />}
      <Disclaimer />
      {query.isError && data !== undefined ? (
        <InsightsRefreshFailure
          error={query.error}
          onRetry={() => void query.refetch()}
          testID="advisor-refresh-error"
        />
      ) : null}
      {body}
    </InsightFrame>
  );
}

/** The month read, the cut-off date, and which findings follow the month. */
function PeriodFacts({ report }: { report: AdvisorReport }) {
  const theme = useAppTheme();
  const muted = { color: theme.colors.onSurfaceVariant };

  return (
    <View style={styles.facts} testID="advisor-facts">
      <Text style={muted} variant="bodyMedium">
        Kỳ báo cáo <Text style={styles.strong}>{formatMonth(report.month)}</Text> · Ngày chốt{' '}
        <Text style={styles.strong} testID="advisor-as-of">
          {asOfText(report)}
        </Text>
      </Text>
      <Text style={muted} testID="advisor-period-note" variant="bodySmall">
        {isCurrentMonth(report)
          ? 'Thu, chi và các quy tắc Sức khỏe tài chính đọc theo kỳ này; Wealth Snapshot và Mục tiêu tính tới ngày chốt.'
          : `Chỉ các quy tắc Sức khỏe tài chính đọc theo kỳ ${formatMonth(report.month)}. Wealth Snapshot, Mục tiêu, dự báo và nghĩa vụ sắp đến hạn luôn tính tới ngày chốt.`}
      </Text>
    </View>
  );
}

/** The report-level note: in the reading flow, always shown, no close control. */
function Disclaimer() {
  const theme = useAppTheme();

  return (
    <View
      accessible
      accessibilityLabel={`Lưu ý thông tin. ${REPORT_DISCLAIMER}`}
      style={[
        styles.disclaimer,
        { borderLeftColor: theme.colors.heritageGold, backgroundColor: theme.colors.surface },
      ]}
      testID="advisor-disclaimer"
    >
      <Text variant="bodyMedium">
        <Text style={styles.strong}>Lưu ý thông tin. </Text>
        {REPORT_DISCLAIMER}
      </Text>
    </View>
  );
}

function AdvisorLoading() {
  return (
    <LoadingState
      accessibilityLabel="Đang tải báo cáo nhận định"
      lines={8}
      reservedHeight={480}
      statusLabel="Đang tải báo cáo nhận định"
      testID="advisor-loading"
    />
  );
}

function AdvisorLoadError({ error, onRetry }: { error: unknown; onRetry: () => void }) {
  const router = useRouter();
  const failure = classifyApiError(error);

  return (
    <ErrorState
      message="Không thể tải báo cáo nhận định"
      onRetry={onRetry}
      onSafeReturn={() => router.navigate(INSIGHTS_HREF as never)}
      preserved={[
        failure.message,
        'Dữ liệu bạn đã nhập không bị ảnh hưởng.',
        failure.referenceLabel,
      ]
        .filter(Boolean)
        .join(' ')}
      retryLabel="Thử lại"
      safeReturnLabel="Về Nhận định"
      testID="advisor-error"
      variant={failure.variant}
    />
  );
}

/** `Không thể mở mục này`: never confirms whether the item exists. */
function Unavailable({ onBack }: { onBack: () => void }) {
  const theme = useAppTheme();

  return (
    <StateView
      action={
        <ActionButton onPress={onBack} testID="advisor-unavailable-back" variant="secondary">
          Quay lại báo cáo
        </ActionButton>
      }
      detail={
        <Text style={{ color: theme.colors.onSurfaceVariant }} variant="bodyMedium">
          Bạn có thể quay lại báo cáo nhận định và thử lại sau.
        </Text>
      }
      icon="alert-circle-outline"
      message="Không thể mở mục này"
      testID="advisor-unavailable"
      tone="neutral"
    />
  );
}

/** A fresh account: what to enter for a first report, and what could not be judged. */
function NothingJudged({ report, month }: { report: AdvisorReport; month: string | null }) {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const openFinding = (finding: AdvisorFinding) =>
    router.push(advisorHref(month, finding.findingId) as never);

  return (
    <View style={styles.body}>
      <EmptyState
        actionLabel="Thêm tài sản"
        detail="Chưa quy tắc nào so được với ngưỡng tham chiếu của hệ thống. Thêm tài sản, công nợ hoặc bản ghi thu chi của tháng để có nhận định đầu tiên."
        message="Chưa đủ dữ liệu để tạo báo cáo nhận định"
        onAction={() => router.push('/holdings/new-asset' as never)}
        testID="advisor-empty"
      />
      <View style={styles.actions}>
        <ActionButton
          onPress={() => router.push('/cash-flow/new-income' as never)}
          testID="advisor-empty-income"
          variant="secondary"
        >
          Thêm bản ghi thu nhập
        </ActionButton>
        {report.unevaluated.count === 0 ? null : (
          <ActionButton
            icon={open ? 'chevron-up' : 'chevron-down'}
            onPress={() => setOpen((value) => !value)}
            testID="advisor-empty-toggle"
            variant="text"
          >
            {open
              ? 'Ẩn các quy tắc chưa đánh giá được'
              : `Xem ${report.unevaluated.count} quy tắc chưa đánh giá được`}
          </ActionButton>
        )}
      </View>
      {open ? (
        <UnevaluatedBlock
          findings={report.unevaluated.findings}
          month={report.month}
          onOpenFinding={openFinding}
          testID="advisor-unevaluated"
        />
      ) : null}
    </View>
  );
}

/**
 * The report in the design's reading order: Chưa đủ dữ liệu, Hành động có thể cân nhắc, Cần chú ý,
 * Đang ổn. Every list keeps the response's order.
 */
function Report({ report, month }: { report: AdvisorReport; month: string | null }) {
  const router = useRouter();
  const theme = useAppTheme();
  const [showPositive, setShowPositive] = useState(true);
  const priorityCount = report.suggestions.filter((suggestion) => suggestion.priority).length;
  const openFinding = (finding: AdvisorFinding) =>
    router.push(advisorHref(month, finding.findingId) as never);

  return (
    <View style={styles.body}>
      {report.unevaluated.count === 0 ? null : (
        <View style={styles.group} testID="advisor-group-unevaluated">
          <GroupHeading
            caption="Thiếu đầu vào bắt buộc nên chưa so được với ngưỡng tham chiếu. Các mục này không tạo hành động và không hiển thị số giả."
            count={report.unevaluated.count}
            testID="advisor-unevaluated-heading"
            title="Chưa đủ dữ liệu"
          />
          <UnevaluatedBlock
            findings={report.unevaluated.findings}
            month={report.month}
            onOpenFinding={openFinding}
            testID="advisor-unevaluated"
          />
        </View>
      )}

      <View style={styles.group} testID="advisor-group-actions">
        <GroupHeading
          caption={
            report.suggestions.length === 0
              ? undefined
              : priorityCount === 0
                ? 'Sắp theo thứ tự ưu tiên của báo cáo.'
                : `Sắp theo thứ tự ưu tiên của báo cáo. ${priorityCount} hành động mang dấu Ưu tiên.`
          }
          count={report.suggestions.length}
          testID="advisor-actions-heading"
          title="Hành động có thể cân nhắc"
        />
        {report.suggestions.length === 0 ? (
          <StateView
            detail={
              <Text style={{ color: theme.colors.onSurfaceVariant }} variant="bodyMedium">
                Chưa cần hành động. Với dữ liệu hiện tại, không có quy tắc nào vượt ngưỡng tham
                chiếu của hệ thống. Có thể xem lại khi kỳ báo cáo đóng hoặc khi bản ghi thay đổi.
                Kết quả này không bảo đảm sức khỏe tài chính.
              </Text>
            }
            icon="check-circle-outline"
            message="Không có mục cần chú ý"
            testID="advisor-no-actions"
            tone="success"
          />
        ) : (
          <View style={styles.list}>
            {report.suggestions.map((suggestion) => (
              <SuggestionCard
                findings={suggestionFindings(report, suggestion)}
                key={suggestion.suggestionId}
                month={report.month}
                onOpenFinding={openFinding}
                suggestion={suggestion}
                testID={`advisor-suggestion-${suggestion.rank}`}
              />
            ))}
          </View>
        )}
      </View>

      {report.attention.length === 0 ? null : (
        <View style={styles.group} testID="advisor-group-attention">
          <GroupHeading
            caption="Quy tắc đã kích hoạt hoặc dữ liệu đã cũ. Gộp hành động không làm mất nhận định nào ở đây."
            count={report.attention.length}
            testID="advisor-attention-heading"
            title="Cần chú ý"
          />
          <CardGrid>
            {report.attention.map((finding, index) => (
              <FindingCard
                finding={finding}
                key={finding.findingId}
                month={report.month}
                onPress={() => openFinding(finding)}
                testID={`advisor-attention-${index}`}
              />
            ))}
          </CardGrid>
        </View>
      )}

      {report.positive.length === 0 ? null : (
        <View style={styles.group} testID="advisor-group-positive">
          <View style={styles.headingRow}>
            <View style={styles.flex}>
              <GroupHeading
                caption="Quy tắc đã đánh giá và không vượt ngưỡng tham chiếu của hệ thống."
                count={report.positive.length}
                testID="advisor-positive-heading"
                title="Đang ổn"
              />
            </View>
            <ActionButton
              accessibilityLabel={showPositive ? 'Thu gọn nhóm Đang ổn' : 'Hiện nhóm Đang ổn'}
              icon={showPositive ? 'chevron-up' : 'chevron-down'}
              onPress={() => setShowPositive((value) => !value)}
              testID="advisor-positive-toggle"
              variant="text"
            >
              {showPositive ? 'Thu gọn' : `Mở rộng · ${report.positive.length} mục`}
            </ActionButton>
          </View>
          {showPositive ? (
            <CardGrid>
              {report.positive.map((finding, index) => (
                <FindingCard
                  finding={finding}
                  key={finding.findingId}
                  month={report.month}
                  onPress={() => openFinding(finding)}
                  testID={`advisor-positive-${index}`}
                />
              ))}
            </CardGrid>
          ) : null}
        </View>
      )}
    </View>
  );
}

/** One item: status, source, the five lines and the path to its source. */
function FindingDetail({
  report,
  findingId,
  onBack,
}: {
  report: AdvisorReport;
  findingId: string;
  onBack: () => void;
}) {
  const router = useRouter();
  const finding = allFindings(report).find((item) => item.findingId === findingId);

  if (finding === undefined) {
    return <Unavailable onBack={onBack} />;
  }

  const status = findingStatus(finding);
  const source = findingSourceLink(finding, report.month);
  const fix = finding.status === 'NOT_EVALUATED' ? completionFor(finding, report.month) : null;
  const action = findingAction(finding, report.suggestions);

  return (
    <View style={styles.body} testID="advisor-finding">
      <View style={styles.detailHead}>
        <View style={styles.headingRow}>
          <Text style={styles.flex} testID="advisor-finding-title" variant="headlineSmall">
            {findingTitle(finding)}
          </Text>
          <StatusIndicator
            label={status.label}
            testID="advisor-finding-status"
            tone={status.tone}
          />
        </View>
        <SourceLine rule={ruleName(finding)} source={finding.source} />
      </View>
      <FindingEvidence
        action={action}
        finding={finding}
        month={report.month}
        testID="advisor-finding"
      />
      <View style={styles.actions}>
        {fix === null ? null : (
          <ActionButton
            onPress={() => router.push(fix.href as never)}
            testID="advisor-finding-fix"
            variant="primary"
          >
            {fix.label}
          </ActionButton>
        )}
        {source === null || source.href === fix?.href ? null : (
          <ActionButton
            onPress={() => router.push(source.href as never)}
            testID="advisor-finding-source"
            variant="secondary"
          >
            {source.label}
          </ActionButton>
        )}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  facts: {
    gap: spacing.xs,
  },
  strong: {
    fontWeight: '600',
  },
  disclaimer: {
    borderLeftWidth: 3,
    padding: spacing.md,
  },
  body: {
    gap: spacing.xl,
  },
  group: {
    gap: spacing.md,
  },
  list: {
    gap: spacing.md,
  },
  actions: {
    alignItems: 'center',
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.sm,
  },
  headingRow: {
    alignItems: 'flex-start',
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.sm,
  },
  flex: {
    flex: 1,
    flexShrink: 1,
  },
  detailHead: {
    gap: spacing.sm,
  },
});
