import type { ReactNode } from 'react';
import { StyleSheet, View } from 'react-native';
import { Text } from 'react-native-paper';

import { CardShell } from '@/components/data';
import { EmptyState } from '@/components/feedback';
import { formatMoney, formatPercent } from '@/money';
import { spacing } from '@/ui/tokens';
import { useAppTheme } from '@/ui/theme';

import { CATEGORY_LABELS, TYPE_LABELS, knownMoney, monthLabel } from './report-catalog';
import { LineRow, Note, ReportFrame, SectionTitle, StatusLine, reportStyles } from './report-parts';
import type { CategoryShare, EntryType, MonthlyReport } from './report-schema';

/**
 * One group of the composition and the occurrences that make it up. The figures are the
 * composition row the backend returned; the list is the month's lines of that category.
 */
export function CategoryView({
  report,
  type,
  category,
  onBack,
  onChangePeriod,
  period,
}: {
  report: MonthlyReport;
  type: EntryType;
  period: ReactNode;
  category: CategoryShare['category'];
  onBack: () => void;
  onChangePeriod: () => void;
}) {
  const theme = useAppTheme();
  const rows = type === 'INCOME' ? report.incomeComposition : report.expenseComposition;
  const share = rows.find((row) => row.category === category);
  const total = type === 'INCOME' ? report.totals.income : report.totals.expense;
  const lines = report.occurrences.filter(
    (line) => line.entryType === type && line.category === category,
  );
  const name = CATEGORY_LABELS[category];

  return (
    <ReportFrame
      back={{ label: 'Quay lại cơ cấu', onPress: onBack }}
      eyebrow={`${monthLabel(report.month)} · nhóm ${TYPE_LABELS[type].noun}`}
      period={period}
      testID="category"
      title={name}
    >
      {share === undefined ? (
        <EmptyState
          actionLabel="Đổi kỳ báo cáo"
          detail={`Nhóm ${name} vẫn hợp lệ nhưng không có bản ghi nào thuộc ${monthLabel(
            report.month,
          ).toLowerCase()}, nên báo cáo không hiển thị 0 như một kết quả.`}
          message="Nhóm này chưa có bản ghi trong kỳ"
          onAction={onChangePeriod}
          testID="category-empty"
        />
      ) : (
        <>
          <CardShell testID="category-summary">
            <Text style={{ color: theme.colors.onSurfaceVariant }} variant="labelLarge">
              Tổng nhóm trong kỳ
            </Text>
            <Text testID="category-amount" variant="displaySmall">
              {knownMoney(share.amount, share.partial) ?? 'Không khả dụng'}
            </Text>
            <View style={styles.facts}>
              <Fact
                label="Tỷ lệ trong kỳ"
                value={`${
                  share.sharePercent === null ? 'Không khả dụng' : formatPercent(share.sharePercent)
                } của ${formatMoney(total, 'VND')}`}
              />
              <Fact label="Số bản ghi" value={String(share.occurrenceCount)} />
              <Fact label="Kỳ báo cáo" value={monthLabel(report.month)} />
            </View>
            {share.partial ? (
              <StatusLine
                label="Một phần · có bản ghi USD chưa quy đổi, không cộng vào tổng nhóm"
                testID="category-partial"
                tone="warning"
              />
            ) : null}
          </CardShell>

          <View style={reportStyles.section}>
            <SectionTitle caption="Chạm một bản ghi để mở bản ghi gốc trong danh mục.">
              {`Bản ghi trong nhóm (${lines.length})`}
            </SectionTitle>
            <View style={reportStyles.list}>
              {lines.map((line) => (
                <LineRow
                  key={`${line.sourceEntryId}-${line.occurrenceDate}`}
                  line={line}
                  rate={report.exchangeRate}
                  testID={`category-line-${line.sourceEntryId}`}
                />
              ))}
            </View>
            <Note testID="category-recon">
              {`Đối chiếu: ${lines.length} bản ghi này tạo nên con số ${formatMoney(
                share.amount,
                'VND',
              )} của nhóm ${name} trên biểu đồ cơ cấu${
                share.partial ? ', trừ bản ghi USD chưa quy đổi' : ''
              }.`}
            </Note>
          </View>
        </>
      )}
    </ReportFrame>
  );
}

function Fact({ label, value }: { label: string; value: string }) {
  const theme = useAppTheme();

  return (
    <View style={styles.fact}>
      <Text style={{ color: theme.colors.onSurfaceVariant }} variant="bodyMedium">
        {label}
      </Text>
      <Text variant="bodyLarge">{value}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  facts: {
    gap: spacing.sm,
  },
  fact: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
    gap: spacing.sm,
  },
});
