import type { UseQueryResult } from '@tanstack/react-query';
import { useRouter } from 'expo-router';
import { useState } from 'react';
import { StyleSheet, View } from 'react-native';
import { Text } from 'react-native-paper';

import { ActionButton } from '@/components/action';
import { KpiCard } from '@/components/data';
import { EmptyState, PartialState, StateView } from '@/components/feedback';
import { OverlayShell } from '@/components/overlay';
import { FreshnessBadge } from '@/components/value';
import { useSnapshotInsightsQuery } from '@/features/insights/insight-queries';
import { formatMoney, formatPercent, formatRateLine } from '@/money';
import { useBreakpoint } from '@/ui/responsive';
import { spacing } from '@/ui/tokens';
import { useAppTheme } from '@/ui/theme';

import { ComparisonChart } from './comparison-chart';
import {
  CATEGORY_LABELS,
  RATE_SETTINGS_HREF,
  TYPE_LABELS,
  knownMoney,
  lineTitle,
  monthInSentence,
  monthLabel,
} from './report-catalog';
import { Note, PressableBlock, SectionTitle, ShareRow, reportStyles } from './report-parts';
import type { EntryType, MonthlyReport } from './report-schema';

export interface ReportNavigation {
  selectMonth: (month: string) => void;
  openComposition: (type: EntryType) => void;
  openCategory: (type: EntryType, category: string) => void;
  openPassive: () => void;
}

/** `-10.000.000 ₫` read with a true minus. */
const signed = (amount: MonthlyReport['totals']['net']) =>
  formatMoney(amount, 'VND').replace(/^-/, '−');

/** The month's report: lead KPIs, comparison, composition teasers, passive income. */
export function ReportOverview({
  report,
  comparison,
  nav,
}: {
  report: MonthlyReport;
  comparison: { months: readonly string[]; queries: readonly UseQueryResult<MonthlyReport>[] };
  nav: ReportNavigation;
}) {
  const router = useRouter();
  const wide = useBreakpoint() !== 'phone';
  const month = report.month;
  const empty = report.occurrences.length === 0;

  const chart = (
    <ComparisonChart
      months={comparison.months}
      onSelect={nav.selectMonth}
      queries={comparison.queries}
      selected={month}
      testID="report-compare"
    />
  );

  if (empty) {
    return (
      <View style={styles.body}>
        <EmptyState
          actionLabel="Thêm khoản thu"
          detail={`${monthLabel(month)} chưa có khoản thu hay khoản chi nào. Thêm bản ghi để tháng này có kết quả; các tháng khác vẫn xem được từ bộ chọn kỳ. Báo cáo không hiển thị 0 ₫ như một kết quả đã ghi nhận.`}
          message={`Chưa có bản ghi trong ${monthInSentence(month)}`}
          onAction={() => router.push('/cash-flow/new-income' as never)}
          testID="report-empty"
        />
        {chart}
      </View>
    );
  }

  return (
    <View style={styles.body}>
      <ReportNotices nav={nav} report={report} />
      <KpiRow nav={nav} report={report} />
      <Note testID="report-recon">
        {`Đối chiếu: ${formatMoney(report.totals.income, 'VND')} thu nhập trừ ${formatMoney(
          report.totals.expense,
          'VND',
        )} chi phí bằng ${signed(report.totals.net)} dòng tiền ròng, tổng hợp từ ${
          report.occurrences.length
        } bản ghi của ${monthInSentence(month)}. Mỗi con số mở được xuống bản ghi tạo ra nó.`}
      </Note>
      {chart}
      <View style={[styles.pair, wide && styles.pairWide]}>
        <MiniComposition nav={nav} report={report} type="EXPENSE" />
        <MiniComposition nav={nav} report={report} type="INCOME" />
      </View>
      <PassiveTeaser onOpen={nav.openPassive} report={report} />
    </View>
  );
}

function ReportNotices({ report, nav }: { report: MonthlyReport; nav: ReportNavigation }) {
  const router = useRouter();
  const theme = useAppTheme();
  const threshold = useSnapshotInsightsQuery((data) => data.thresholds.maxExchangeRateAgeDays);
  const unconverted = report.occurrences.filter((line) => line.amount === null);
  const hasUsd = report.occurrences.some((line) => line.originalCurrency === 'USD');
  const negative = Number(report.totals.net) < 0;
  const largestExpense = report.expenseComposition[0];

  return (
    <>
      {report.complete ? null : (
        <PartialState
          available="Thu nhập, chi phí và dòng tiền ròng bên dưới chỉ gồm các bản ghi đã quy đổi được sang VND."
          completionLabel="Thiết lập tỷ giá"
          impact={`Phần chưa tính: ${formatMoney(report.unconverted.income, 'USD')} thu nhập và ${formatMoney(
            report.unconverted.expense,
            'USD',
          )} chi phí. Nhóm chứa bản ghi này được đánh dấu Một phần; số tiền quy đổi ghi Không khả dụng, không quy về 0 ₫.`}
          missing={`Chưa có tỷ giá USD/VND nên ${unconverted.length} bản ghi USD chưa được quy đổi: ${unconverted
            .map((line) => `${lineTitle(line)} (${formatMoney(line.originalAmount, 'USD')})`)
            .join(', ')}.`}
          onComplete={() => router.push(RATE_SETTINGS_HREF as never)}
          testID="report-partial"
        />
      )}

      {report.exchangeRate !== null && hasUsd ? (
        <View style={styles.rate} testID="report-rate">
          <Note>{`Tỷ giá đã dùng cho bản ghi USD: ${formatRateLine(report.exchangeRate)}.`}</Note>
          {threshold.data === undefined ? null : (
            <FreshnessBadge
              asOf={report.exchangeRate.effectiveDate}
              datePrefix="hiệu lực"
              maxAgeDays={threshold.data}
              onUpdate={() => router.push(RATE_SETTINGS_HREF as never)}
              testID="report-rate-freshness"
              updateLabel="Cập nhật tỷ giá"
            />
          )}
        </View>
      ) : null}

      {negative ? (
        <StateView
          action={
            largestExpense === undefined ? undefined : (
              <ActionButton
                onPress={() => nav.openCategory('EXPENSE', largestExpense.category)}
                testID="report-negative-open"
                variant="secondary"
              >
                {`Mở nhóm ${CATEGORY_LABELS[largestExpense.category]}`}
              </ActionButton>
            )
          }
          detail={
            <Text style={{ color: theme.colors.onSurfaceVariant }} variant="bodyMedium">
              {`Chi phí ${formatMoney(report.totals.expense, 'VND')} vượt thu nhập ${formatMoney(
                report.totals.income,
                'VND',
              )} trong ${monthInSentence(report.month)}, dòng tiền ròng ${signed(
                report.totals.net,
              )}.${
                largestExpense === undefined
                  ? ''
                  : ` Nhóm chi lớn nhất là ${CATEGORY_LABELS[largestExpense.category]} với ${formatMoney(
                      largestExpense.amount,
                      'VND',
                    )}.`
              }`}
            </Text>
          }
          icon="alert-circle-outline"
          message="Dòng tiền ròng âm"
          testID="report-negative"
          tone="error"
        />
      ) : null}
    </>
  );
}

function KpiRow({ report, nav }: { report: MonthlyReport; nav: ReportNavigation }) {
  const wide = useBreakpoint() !== 'phone';
  const [explainOpen, setExplainOpen] = useState(false);
  const negative = Number(report.totals.net) < 0;
  const count = (type: EntryType) =>
    report.occurrences.filter((line) => line.entryType === type).length;

  return (
    <View style={styles.kpis}>
      <View>
        <KpiCard
          caption={`${negative ? '◆ Âm' : 'Dương'} · Thu nhập trừ chi phí · chạm để xem cách tính`}
          label={`Dòng tiền ròng ${monthInSentence(report.month)}`}
          onPress={() => setExplainOpen(true)}
          testID="report-kpi-net"
          value={signed(report.totals.net)}
        />
      </View>
      {/* The net leads on its own row; income and expenses share the next one when wide. */}
      <View style={[styles.kpis, wide && styles.kpisWide]}>
        <View style={wide ? styles.kpiItem : undefined}>
          <KpiCard
            caption={`${report.incomeComposition.length} nhóm · ${count('INCOME')} bản ghi`}
            label="Thu nhập"
            onPress={() => nav.openComposition('INCOME')}
            testID="report-kpi-income"
            value={knownMoney(report.totals.income, Number(report.unconverted.income) > 0)}
          />
        </View>
        <View style={wide ? styles.kpiItem : undefined}>
          <KpiCard
            caption={`${report.expenseComposition.length} nhóm · ${count('EXPENSE')} bản ghi`}
            label="Chi phí"
            onPress={() => nav.openComposition('EXPENSE')}
            testID="report-kpi-expense"
            value={knownMoney(report.totals.expense, Number(report.unconverted.expense) > 0)}
          />
        </View>
      </View>
      <NetExplanation
        onDismiss={() => setExplainOpen(false)}
        report={report}
        visible={explainOpen}
      />
    </View>
  );
}

function NetExplanation({
  report,
  visible,
  onDismiss,
}: {
  report: MonthlyReport;
  visible: boolean;
  onDismiss: () => void;
}) {
  return (
    <OverlayShell
      accessibilityLabel="Dòng tiền ròng được tính thế nào"
      onDismiss={onDismiss}
      testID="report-net-explain"
      visible={visible}
    >
      <View style={styles.dialog}>
        <Text accessibilityRole="header" variant="titleLarge">
          Dòng tiền ròng được tính thế nào
        </Text>
        <Text variant="bodyLarge">
          {`Dòng tiền ròng bằng tổng thu nhập trừ tổng chi phí của đúng ${monthInSentence(
            report.month,
          )}. Không cộng thêm khoản điều chỉnh nào, không san đều, không loại trừ khoản bất thường.`}
        </Text>
        <Text testID="report-net-explain-figures" variant="bodyLarge">
          {`${formatMoney(report.totals.income, 'VND')} − ${formatMoney(
            report.totals.expense,
            'VND',
          )} = ${signed(report.totals.net)}`}
        </Text>
        <Note>
          Một bản ghi thuộc đúng tháng dương lịch chứa ngày của nó; bản ghi định kỳ được tính một
          lần cho mỗi kỳ phát sinh trong tháng. Bản ghi USD được quy đổi theo tỷ giá bạn đã khai.
        </Note>
        <View style={styles.dialogActions}>
          <ActionButton onPress={onDismiss} testID="report-net-explain-close" variant="primary">
            Đã hiểu
          </ActionButton>
        </View>
      </View>
    </OverlayShell>
  );
}

/** The three largest groups of one type, opening the full composition. */
function MiniComposition({
  report,
  type,
  nav,
}: {
  report: MonthlyReport;
  type: EntryType;
  nav: ReportNavigation;
}) {
  const rows = type === 'INCOME' ? report.incomeComposition : report.expenseComposition;
  const total = type === 'INCOME' ? report.totals.income : report.totals.expense;
  const top = rows[0];
  const testID = `report-mini-${type.toLowerCase()}`;

  return (
    <View style={[reportStyles.section, styles.pairItem]} testID={testID}>
      <SectionTitle
        action={
          <ActionButton
            onPress={() => nav.openComposition(type)}
            testID={`${testID}-all`}
            variant="text"
          >
            Xem đầy đủ
          </ActionButton>
        }
        caption={
          top === undefined
            ? `Không có bản ghi ${TYPE_LABELS[type].noun} trong kỳ này.`
            : `Nhóm lớn nhất là ${CATEGORY_LABELS[top.category]}${
                top.sharePercent === null ? '' : `, ${formatPercent(top.sharePercent)}`
              } của ${formatMoney(total, 'VND')}.`
        }
      >
        {TYPE_LABELS[type].composition}
      </SectionTitle>
      <View style={reportStyles.list}>
        {rows.slice(0, 3).map((row) => (
          <ShareRow
            amount={row.amount}
            countLabel={`${row.occurrenceCount} bản ghi`}
            key={row.category}
            name={CATEGORY_LABELS[row.category]}
            onPress={() => nav.openCategory(type, row.category)}
            partial={row.partial}
            share={row.sharePercent}
            testID={`${testID}-${row.category}`}
            tone={type === 'INCOME' ? 'income' : 'expense'}
          />
        ))}
      </View>
    </View>
  );
}

function PassiveTeaser({ report, onOpen }: { report: MonthlyReport; onOpen: () => void }) {
  const theme = useAppTheme();
  const passive = report.passiveIncome;
  const share = passive.sharePercentOfIncome;

  return (
    <PressableBlock
      accessibilityLabel={`Thu nhập thụ động theo tài sản: ${formatMoney(passive.total, 'VND')}, ${
        share === null ? 'tỷ lệ không khả dụng' : `${formatPercent(share)} tổng thu nhập`
      }, ${passive.byAsset.length} tài sản. Xem chi tiết.`}
      onPress={onOpen}
      testID="report-passive"
    >
      <View style={styles.passiveTop}>
        <Text style={[styles.flex, styles.strong]} variant="titleMedium">
          Thu nhập thụ động theo tài sản
        </Text>
        <Text variant="titleMedium">{formatMoney(passive.total, 'VND')}</Text>
      </View>
      <Note>
        {share === null
          ? 'Tỷ lệ không khả dụng: kỳ này chưa có thu nhập nào để so sánh.'
          : `${formatPercent(share)} tổng thu nhập · ${passive.byAsset.length} tài sản · xem chi tiết`}
      </Note>
      {passive.unassigned.occurrenceCount > 0 ? (
        <Text style={{ color: theme.colors.onSurfaceVariant }} variant="bodyMedium">
          {`Chưa gán tài sản: ${formatMoney(passive.unassigned.amount, 'VND')} · ${
            passive.unassigned.occurrenceCount
          } bản ghi, không tính vào thu nhập thụ động.`}
        </Text>
      ) : null}
    </PressableBlock>
  );
}

const styles = StyleSheet.create({
  body: {
    gap: spacing.xl,
  },
  rate: {
    gap: spacing.sm,
  },
  kpis: {
    gap: spacing.md,
  },
  kpisWide: {
    flexDirection: 'row',
  },
  kpiItem: {
    flex: 1,
  },
  pair: {
    gap: spacing.xl,
  },
  pairWide: {
    flexDirection: 'row',
    alignItems: 'flex-start',
  },
  pairItem: {
    flex: 1,
  },
  dialog: {
    gap: spacing.md,
  },
  dialogActions: {
    flexDirection: 'row',
    justifyContent: 'flex-end',
  },
  passiveTop: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.sm,
  },
  flex: {
    flex: 1,
  },
  strong: {
    fontWeight: '600',
  },
});
