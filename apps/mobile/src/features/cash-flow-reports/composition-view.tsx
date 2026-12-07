import { useState, type ReactNode } from 'react';
import { StyleSheet, View } from 'react-native';
import Svg, { Circle } from 'react-native-svg';

import { ActionButton } from '@/components/action';
import { SegmentedControl } from '@/components/data';
import { EmptyState } from '@/components/feedback';
import { formatMoney, formatPercent } from '@/money';
import { useBreakpoint } from '@/ui/responsive';
import { chartSeries, spacing } from '@/ui/tokens';

import {
  CATEGORY_LABELS,
  DONUT_MAX_GROUPS,
  TYPE_LABELS,
  monthInSentence,
  monthLabel,
} from './report-catalog';
import {
  Note,
  ReportFrame,
  SectionTitle,
  ShareRow,
  TableDialog,
  reportStyles,
} from './report-parts';
import type { CategoryShare, EntryType, MonthlyReport } from './report-schema';

type ChartKind = 'bar' | 'donut';

/** The full ranked composition of one type, with the donut when five groups or fewer remain. */
export function CompositionView({
  report,
  type,
  onType,
  onCategory,
  onBack,
  onChangePeriod,
  period,
}: {
  report: MonthlyReport;
  type: EntryType;
  period: ReactNode;
  onType: (type: EntryType) => void;
  onCategory: (category: string) => void;
  onBack: () => void;
  onChangePeriod: () => void;
}) {
  const [chart, setChart] = useState<ChartKind>('bar');
  const [tableOpen, setTableOpen] = useState(false);
  const rows = type === 'INCOME' ? report.incomeComposition : report.expenseComposition;
  const total = type === 'INCOME' ? report.totals.income : report.totals.expense;
  const donutAllowed = rows.length > 0 && rows.length <= DONUT_MAX_GROUPS;
  const shown: ChartKind = donutAllowed ? chart : 'bar';
  const noun = TYPE_LABELS[type].noun;
  const lines = report.occurrences.filter((line) => line.entryType === type).length;
  const top = rows[0];
  /** The backend returns no share when the type's converted total is zero. */
  const sharesKnown = rows.every((row) => row.sharePercent !== null);

  return (
    <ReportFrame
      back={{ label: 'Quay lại báo cáo', onPress: onBack }}
      eyebrow={`${monthLabel(report.month)} · tổng ${formatMoney(total, 'VND')}`}
      testID="composition"
      period={period}
      title={TYPE_LABELS[type].composition}
    >
      <SegmentedControl
        accessibilityLabel="Loại cơ cấu"
        items={[
          { value: 'EXPENSE', label: 'Chi phí' },
          { value: 'INCOME', label: 'Thu nhập' },
        ]}
        onChange={(value) => onType(value as EntryType)}
        testID="composition-type"
        value={type}
      />

      {rows.length === 0 ? (
        <EmptyState
          actionLabel="Đổi kỳ báo cáo"
          detail="Nhóm vẫn tồn tại trong hệ thống nhưng chưa có bản ghi nào thuộc kỳ này, nên báo cáo không hiển thị 0 như một kết quả."
          message={`Không có bản ghi ${noun} trong ${monthInSentence(report.month)}`}
          onAction={onChangePeriod}
          testID="composition-empty"
        />
      ) : (
        <View style={reportStyles.section}>
          <SectionTitle
            action={
              <ActionButton
                onPress={() => setTableOpen(true)}
                testID="composition-table-open"
                variant="text"
              >
                Xem dạng bảng
              </ActionButton>
            }
            caption={
              top === undefined
                ? undefined
                : `Nhóm lớn nhất là ${CATEGORY_LABELS[top.category]} với ${formatMoney(
                    top.amount,
                    'VND',
                  )}${
                    top.sharePercent === null ? '' : `, chiếm ${formatPercent(top.sharePercent)}`
                  } của ${formatMoney(total, 'VND')}. Tổng ${rows.length} nhóm, ${lines} bản ghi.`
            }
          >
            Nhóm đã xếp hạng
          </SectionTitle>

          <SegmentedControl
            accessibilityLabel="Cách hiển thị cơ cấu"
            items={[
              { value: 'bar', label: 'Thanh xếp hạng' },
              { value: 'donut', label: 'Biểu đồ vòng', disabled: !donutAllowed },
            ]}
            onChange={(value) => setChart(value as ChartKind)}
            testID="composition-chart"
            value={shown}
          />
          <Note testID="composition-donut-reason">
            {donutAllowed
              ? `Biểu đồ vòng khả dụng vì cơ cấu đang có ${rows.length} nhóm hiển thị.`
              : `Biểu đồ vòng chỉ dùng khi có tối đa ${DONUT_MAX_GROUPS} nhóm. Cơ cấu này có ${rows.length} nhóm, nên thanh xếp hạng là cách đọc chính xác hơn.`}
          </Note>

          {shown === 'donut' ? <Donut rows={rows} type={type} /> : null}

          <View style={reportStyles.list}>
            {rows.map((row, index) => (
              <ShareRow
                amount={row.amount}
                countLabel={`${row.occurrenceCount} bản ghi`}
                key={row.category}
                name={
                  shown === 'donut'
                    ? `${index + 1}. ${CATEGORY_LABELS[row.category]}`
                    : CATEGORY_LABELS[row.category]
                }
                onPress={() => onCategory(row.category)}
                partial={row.partial}
                share={row.sharePercent}
                testID={`composition-row-${row.category}`}
                tone={type === 'INCOME' ? 'income' : 'expense'}
              />
            ))}
          </View>

          <Note testID="composition-recon">
            {`Đối chiếu: các nhóm trên cộng lại đúng bằng tổng ${noun} ${formatMoney(
              total,
              'VND',
            )} của kỳ${
              sharesKnown ? ', và tỷ lệ của chúng cộng đúng 100%' : ''
            }. Mỗi nhóm mở được xuống các bản ghi tạo nên nó.`}
          </Note>

          <TableDialog
            columns={[
              { label: 'Nhóm' },
              { label: 'Số tiền', numeric: true },
              { label: 'Tỷ lệ', numeric: true },
              { label: 'Bản ghi', numeric: true },
            ]}
            onDismiss={() => setTableOpen(false)}
            rows={[
              ...rows.map((row) => [
                CATEGORY_LABELS[row.category],
                formatMoney(row.amount, 'VND'),
                row.sharePercent === null ? 'Không khả dụng' : formatPercent(row.sharePercent),
                String(row.occurrenceCount),
              ]),
              [
                `Tổng ${noun}`,
                formatMoney(total, 'VND'),
                sharesKnown ? '100%' : 'Không khả dụng',
                String(lines),
              ],
            ]}
            testID="composition-table"
            title={`${TYPE_LABELS[type].composition} ${monthInSentence(report.month)}`}
            visible={tableOpen}
          />
        </View>
      )}
    </ReportFrame>
  );
}

const RADIUS = 15.9155;
const CIRCUMFERENCE = 2 * Math.PI * RADIUS;

/**
 * Segments drawn from the backend's shares, which sum to exactly 100.0. Colour follows the
 * numbered rows below, which carry the labels, so colour is never the only key.
 */
function Donut({ rows, type }: { rows: readonly CategoryShare[]; type: EntryType }) {
  const wide = useBreakpoint() !== 'phone';
  const size = wide ? 200 : 168;
  /** Each segment starts where the previous one ended. */
  const segments = rows.reduce<{ category: string; length: number; offset: number }[]>(
    (drawn, row) => {
      const previous = drawn[drawn.length - 1];
      const offset = previous === undefined ? 0 : previous.offset + previous.length;
      const share = row.sharePercent === null ? 0 : Number(row.sharePercent);

      return [...drawn, { category: row.category, length: (share / 100) * CIRCUMFERENCE, offset }];
    },
    [],
  );

  return (
    <View
      accessibilityLabel={`Biểu đồ vòng cơ cấu ${TYPE_LABELS[type].noun}, ${rows.length} nhóm: ${rows
        .map(
          (row) =>
            `${CATEGORY_LABELS[row.category]} ${
              row.sharePercent === null ? 'không khả dụng' : formatPercent(row.sharePercent)
            }`,
        )
        .join(', ')}.`}
      accessibilityRole="image"
      style={styles.donut}
      testID="composition-donut"
    >
      <Svg height={size} viewBox="0 0 42 42" width={size}>
        {segments.map((segment, index) => (
          <Circle
            cx={21}
            cy={21}
            fill="none"
            key={segment.category}
            r={RADIUS}
            stroke={chartSeries[index % chartSeries.length]}
            strokeDasharray={`${segment.length} ${CIRCUMFERENCE - segment.length}`}
            strokeDashoffset={-segment.offset}
            strokeWidth={6}
            transform="rotate(-90 21 21)"
          />
        ))}
      </Svg>
      <View style={styles.donutKey}>
        {rows.map((row, index) => (
          <View key={row.category} style={styles.keyRow}>
            <View
              style={[styles.swatch, { backgroundColor: chartSeries[index % chartSeries.length] }]}
            />
            <Note>{`${index + 1}. ${CATEGORY_LABELS[row.category]}`}</Note>
          </View>
        ))}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  donut: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    alignItems: 'center',
    gap: spacing.lg,
  },
  donutKey: {
    gap: spacing.xs,
  },
  keyRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
  },
  swatch: {
    width: 12,
    height: 12,
  },
});
