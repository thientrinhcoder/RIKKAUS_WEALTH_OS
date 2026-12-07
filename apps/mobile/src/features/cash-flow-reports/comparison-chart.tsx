import type { UseQueryResult } from '@tanstack/react-query';
import { useState } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import { Text } from 'react-native-paper';

import { ActionButton } from '@/components/action';
import { formatMoney, moneyAccessibilityLabel } from '@/money';
import { spacing } from '@/ui/tokens';
import { useAppTheme } from '@/ui/theme';

import { formatMillions, monthInSentence, monthLabel, monthShort } from './report-catalog';
import { Note, SectionTitle, TableDialog } from './report-parts';
import type { MonthlyReport } from './report-schema';

const CHART_HEIGHT = 160;

type Column =
  | { month: string; state: 'recorded'; report: MonthlyReport }
  | { month: string; state: 'empty' | 'pending' | 'failed' };

function columnOf(month: string, query: UseQueryResult<MonthlyReport>): Column {
  if (query.data !== undefined) {
    return query.data.occurrences.length === 0
      ? { month, state: 'empty' }
      : { month, state: 'recorded', report: query.data };
  }

  return { month, state: query.isError ? 'failed' : 'pending' };
}

/** `-10.000.000 ₫` with a true minus sign for reading. */
function signedMoney(amount: MonthlyReport['totals']['net']): string {
  return formatMoney(amount, 'VND').replace(/^-/, '−');
}

/**
 * Income against expenses for the six months ending with the selected one, as paired columns
 * (section 10: a comparison is a bar). Each column is a button that opens its month. A month with
 * no record is a dashed gap labelled `Chưa ghi`, never a zero-height bar.
 */
export function ComparisonChart({
  months,
  queries,
  selected,
  onSelect,
  testID,
}: {
  months: readonly string[];
  queries: readonly UseQueryResult<MonthlyReport>[];
  selected: string;
  onSelect: (month: string) => void;
  testID: string;
}) {
  const theme = useAppTheme();
  const [tableOpen, setTableOpen] = useState(false);
  const columns = months.map((month, index) => columnOf(month, queries[index]));
  const recorded = columns.filter(
    (column): column is Extract<Column, { state: 'recorded' }> => column.state === 'recorded',
  );
  /** The tallest backend total sets the scale; heights are drawing proportions only. */
  const scale = Math.max(
    1,
    ...recorded.flatMap((column) => [
      Number(column.report.totals.income),
      Number(column.report.totals.expense),
    ]),
  );
  const failed = columns.filter((column) => column.state === 'failed');

  let summary = 'Chưa có tháng nào trong dải này được ghi nhận.';

  if (recorded.length > 0) {
    const byNet = [...recorded].sort(
      (a, b) => Number(b.report.totals.net) - Number(a.report.totals.net),
    );
    const best = byNet[0];
    const worst = byNet[byNet.length - 1];

    summary =
      recorded.length === 1
        ? `Chỉ ${monthInSentence(best.month)} có bản ghi trong dải này, dòng tiền ròng ${signedMoney(best.report.totals.net)}.`
        : `Trong ${recorded.length} tháng đã ghi nhận, dòng tiền ròng cao nhất là ${signedMoney(
            best.report.totals.net,
          )} ở ${monthInSentence(best.month)} và thấp nhất là ${signedMoney(
            worst.report.totals.net,
          )} ở ${monthInSentence(worst.month)}.`;
  }

  return (
    <View style={styles.section} testID={testID}>
      <SectionTitle
        action={
          <ActionButton
            onPress={() => setTableOpen(true)}
            testID={`${testID}-table-open`}
            variant="text"
          >
            Xem dạng bảng
          </ActionButton>
        }
        caption={summary}
      >
        So sánh sáu tháng
      </SectionTitle>

      <View style={styles.legend}>
        <LegendKey color={theme.colors.primary} label="Thu nhập" />
        <LegendKey color={theme.colors.heritageGold} label="Chi phí" />
        <LegendKey color={theme.colors.onSurfaceVariant} dashed label="Tháng chưa ghi nhận" />
      </View>

      <View style={styles.chart}>
        {columns.map((column) => {
          if (column.state !== 'recorded') {
            const status =
              column.state === 'empty'
                ? 'Chưa ghi'
                : column.state === 'failed'
                  ? 'Lỗi tải'
                  : 'Đang tải';

            return (
              <View
                accessibilityLabel={`${monthLabel(column.month)}: ${
                  column.state === 'empty' ? 'chưa ghi nhận bản ghi nào' : status
                }`}
                accessible
                key={column.month}
                style={styles.column}
                testID={`${testID}-col-${column.month}`}
              >
                <View style={styles.bars}>
                  <View
                    style={[
                      styles.gap,
                      {
                        borderColor: theme.colors.onSurfaceVariant,
                        opacity: column.state === 'pending' ? 0.4 : 1,
                      },
                    ]}
                  />
                </View>
                <Text variant="labelMedium">{monthShort(column.month)}</Text>
                <Text style={{ color: theme.colors.onSurfaceVariant }} variant="labelSmall">
                  {status}
                </Text>
              </View>
            );
          }

          const { totals } = column.report;
          const isSelected = column.month === selected;
          const negative = Number(totals.net) < 0;
          const height = (value: string) => Math.max(2, (Number(value) / scale) * CHART_HEIGHT);

          return (
            <Pressable
              accessibilityLabel={`${monthLabel(column.month)}: thu nhập ${moneyAccessibilityLabel(
                totals.income,
                'VND',
              )}, chi phí ${moneyAccessibilityLabel(
                totals.expense,
                'VND',
              )}, dòng tiền ròng ${moneyAccessibilityLabel(totals.net, 'VND')}. Chọn để xem báo cáo tháng này.`}
              accessibilityRole="button"
              accessibilityState={{ selected: isSelected }}
              aria-pressed={isSelected}
              key={column.month}
              onPress={() => onSelect(column.month)}
              style={({ pressed }) => [
                styles.column,
                {
                  borderColor: isSelected ? theme.colors.primary : 'transparent',
                  backgroundColor: pressed
                    ? theme.colors.surfaceVariant
                    : isSelected
                      ? theme.colors.primaryContainer
                      : 'transparent',
                },
              ]}
              testID={`${testID}-col-${column.month}`}
            >
              <View style={styles.bars}>
                <View
                  style={[
                    styles.bar,
                    { height: height(totals.income), backgroundColor: theme.colors.primary },
                  ]}
                />
                <View
                  style={[
                    styles.bar,
                    { height: height(totals.expense), backgroundColor: theme.colors.heritageGold },
                  ]}
                />
              </View>
              <Text style={isSelected ? styles.strong : undefined} variant="labelMedium">
                {monthShort(column.month)}
              </Text>
              <Text
                style={{ color: negative ? theme.colors.error : theme.colors.onSurfaceVariant }}
                testID={`${testID}-net-${column.month}`}
                variant="labelSmall"
              >
                {negative ? '◆ ' : ''}
                {formatMillions(totals.net).replace(/^-/, '−')}
              </Text>
            </Pressable>
          );
        })}
      </View>

      <Note>
        Nhãn dưới mỗi cột là dòng tiền ròng rút gọn theo triệu đồng (tr). Số chính xác có ở nhãn trợ
        năng của từng cột, ở bảng số liệu và ở thẻ KPI.
      </Note>
      {failed.length === 0 ? null : (
        <View style={styles.retry}>
          <Note testID={`${testID}-failed`}>
            {`Chưa tải được ${failed.map((column) => monthInSentence(column.month)).join(', ')}.`}
          </Note>
          <ActionButton
            onPress={() => {
              columns.forEach((column, index) => {
                if (column.state === 'failed') void queries[index].refetch();
              });
            }}
            testID={`${testID}-retry`}
            variant="secondary"
          >
            Thử lại
          </ActionButton>
        </View>
      )}

      <TableDialog
        columns={[
          { label: 'Kỳ' },
          { label: 'Thu nhập', numeric: true },
          { label: 'Chi phí', numeric: true },
          { label: 'Ròng', numeric: true },
          { label: 'Bản ghi', numeric: true },
        ]}
        onDismiss={() => setTableOpen(false)}
        rows={columns.map((column) =>
          column.state === 'recorded'
            ? [
                monthLabel(column.month),
                formatMoney(column.report.totals.income, 'VND'),
                formatMoney(column.report.totals.expense, 'VND'),
                signedMoney(column.report.totals.net),
                String(column.report.occurrences.length),
              ]
            : [
                monthLabel(column.month),
                column.state === 'empty' ? 'Chưa ghi nhận bản ghi nào' : 'Không khả dụng',
                '',
                '',
                '',
              ],
        )}
        testID={`${testID}-table`}
        title="So sánh thu nhập, chi phí và dòng tiền ròng theo tháng"
        visible={tableOpen}
      />
    </View>
  );
}

function LegendKey({ color, label, dashed }: { color: string; label: string; dashed?: boolean }) {
  return (
    <View style={styles.legendItem}>
      <View
        style={[
          styles.legendSwatch,
          dashed
            ? { borderColor: color, borderStyle: 'dashed', borderWidth: 1 }
            : { backgroundColor: color },
        ]}
      />
      <Text variant="labelMedium">{label}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  section: {
    gap: spacing.md,
  },
  legend: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.md,
  },
  legendItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xs,
  },
  legendSwatch: {
    width: 12,
    height: 12,
  },
  chart: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    gap: spacing.xs,
  },
  column: {
    flex: 1,
    minHeight: 44,
    alignItems: 'center',
    gap: spacing.xs,
    paddingVertical: spacing.xs,
    borderWidth: 1,
    borderColor: 'transparent',
    borderRadius: 2,
  },
  bars: {
    height: CHART_HEIGHT,
    flexDirection: 'row',
    alignItems: 'flex-end',
    justifyContent: 'center',
    gap: 2,
  },
  bar: {
    width: 12,
  },
  gap: {
    width: 26,
    height: CHART_HEIGHT * 0.4,
    borderWidth: 1,
    borderStyle: 'dashed',
  },
  strong: {
    fontWeight: '700',
  },
  retry: {
    gap: spacing.sm,
    alignItems: 'flex-start',
  },
});
