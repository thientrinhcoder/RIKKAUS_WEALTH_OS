import { useRouter } from 'expo-router';
import { type ReactNode } from 'react';
import { Pressable, ScrollView, StyleSheet, View, useWindowDimensions } from 'react-native';
import { Text, TouchableRipple } from 'react-native-paper';

import { classifyApiError } from '@/api';
import { ActionButton } from '@/components/action';
import { RecordRow } from '@/components/data';
import { ErrorState, LoadingState, StatusIndicator, type StatusTone } from '@/components/feedback';
import { BottomSheet, OverlayShell } from '@/components/overlay';
import { ScreenHeading } from '@/components/shell/screen-heading';
import {
  formatMoney,
  formatPercent,
  formatRatePerUnit,
  moneyAccessibilityLabel,
  type DecimalString,
} from '@/money';
import { formatDate } from '@/time';
import { useBreakpoint } from '@/ui/responsive';
import { sizing, spacing } from '@/ui/tokens';
import { useAppTheme } from '@/ui/theme';

import {
  CATEGORY_LABELS,
  RECURRENCE_LABELS,
  entryHref,
  knownMoney,
  lineTitle,
  monthLabel,
  pickerMonths,
  shiftMonth,
} from './report-catalog';
import type { MonthlyReport, ReportLine } from './report-schema';

/** Heading block of every report view: optional back control, eyebrow, focusable title. */
export function ReportFrame({
  eyebrow,
  title,
  back,
  period,
  children,
  testID,
}: {
  eyebrow: string;
  title: string;
  back?: { label: string; onPress: () => void };
  /** The period bar, placed right under the heading. */
  period?: ReactNode;
  children: ReactNode;
  testID: string;
}) {
  const theme = useAppTheme();

  return (
    <View style={styles.frame} testID={testID}>
      {back === undefined ? null : (
        <View style={styles.backRow}>
          <ActionButton
            icon="arrow-left"
            onPress={back.onPress}
            testID={`${testID}-back`}
            variant="text"
          >
            {back.label}
          </ActionButton>
        </View>
      )}
      <View style={styles.headingCopy}>
        <Text
          style={[styles.eyebrow, { color: theme.colors.onSurfaceVariant }]}
          testID={`${testID}-eyebrow`}
          variant="labelSmall"
        >
          {eyebrow}
        </Text>
        <ScreenHeading>{title}</ScreenHeading>
      </View>
      {period}
      {children}
    </View>
  );
}

/**
 * The report period: the month opens a sheet of calendar months, and two steppers move one month
 * at a time so any month, recorded or not, stays reachable.
 */
export function PeriodBar({
  month,
  onChange,
  open,
  onOpenChange,
  testID,
}: {
  month: string;
  onChange: (month: string) => void;
  /** The sheet is controlled so an empty state elsewhere can open it too. */
  open: boolean;
  onOpenChange: (open: boolean) => void;
  testID: string;
}) {
  const theme = useAppTheme();
  const { height } = useWindowDimensions();
  /** On a phone the steppers drop their words so the three controls stay on one line. */
  const compact = useBreakpoint() === 'phone';
  const setOpen = onOpenChange;

  return (
    <View style={styles.periodBar} testID={testID}>
      <ActionButton
        accessibilityLabel="Tháng trước"
        icon="chevron-left"
        onPress={() => onChange(shiftMonth(month, -1))}
        testID={`${testID}-previous`}
        variant="secondary"
      >
        {compact ? undefined : 'Trước'}
      </ActionButton>
      <ActionButton
        accessibilityLabel={`Kỳ báo cáo ${monthLabel(month)}. Chọn kỳ báo cáo`}
        icon="calendar-month-outline"
        onPress={() => setOpen(true)}
        testID={`${testID}-open`}
        variant="tonal"
      >
        {monthLabel(month)}
      </ActionButton>
      <ActionButton
        accessibilityLabel="Tháng sau"
        icon="chevron-right"
        onPress={() => onChange(shiftMonth(month, 1))}
        testID={`${testID}-next`}
        variant="secondary"
      >
        {compact ? undefined : 'Sau'}
      </ActionButton>

      <BottomSheet
        accessibilityLabel="Chọn kỳ báo cáo"
        dismissLabel="Đóng"
        onDismiss={() => setOpen(false)}
        testID={`${testID}-sheet`}
        visible={open}
      >
        <View style={styles.sheet}>
          <Text variant="titleMedium">Chọn kỳ báo cáo</Text>
          <Text style={{ color: theme.colors.onSurfaceVariant }} variant="bodyMedium">
            Kỳ báo cáo là tháng dương lịch. Tháng chưa có bản ghi vẫn mở được và hiển thị trạng thái
            rỗng.
          </Text>
          {/* Eighteen months do not fit a phone screen: the list scrolls inside the sheet. */}
          <ScrollView style={{ maxHeight: Math.round(height * 0.5) }}>
            <View style={styles.monthGrid}>
              {pickerMonths().map((option) => {
                const selected = option === month;

                return (
                  <TouchableRipple
                    accessibilityLabel={monthLabel(option)}
                    accessibilityRole="button"
                    accessibilityState={{ selected }}
                    key={option}
                    onPress={() => {
                      setOpen(false);
                      onChange(option);
                    }}
                    style={[
                      styles.monthOption,
                      {
                        borderColor: selected ? theme.colors.primary : theme.colors.outlineVariant,
                        backgroundColor: selected ? theme.colors.primaryContainer : 'transparent',
                      },
                    ]}
                    testID={`${testID}-option-${option}`}
                  >
                    <Text style={selected ? styles.strong : undefined} variant="bodyLarge">
                      {monthLabel(option)}
                    </Text>
                  </TouchableRipple>
                );
              })}
            </View>
          </ScrollView>
        </View>
      </BottomSheet>
    </View>
  );
}

export function ReportLoading({ testID }: { testID: string }) {
  return (
    <LoadingState
      accessibilityLabel="Đang tải báo cáo tháng"
      lines={8}
      reservedHeight={480}
      statusLabel="Đang tải báo cáo tháng"
      testID={testID}
    />
  );
}

/** The month could not be read. The chosen month stays selected; retry or go back safely. */
export function ReportLoadError({
  error,
  month,
  onRetry,
  safeReturn,
  testID,
}: {
  error: unknown;
  month: string;
  onRetry: () => void;
  safeReturn: { label: string; onPress: () => void };
  testID: string;
}) {
  const failure = classifyApiError(error);

  return (
    <ErrorState
      message={`Không thể tải báo cáo ${monthLabel(month).toLowerCase()}`}
      onRetry={onRetry}
      onSafeReturn={safeReturn.onPress}
      preserved={[
        failure.message,
        `Kỳ báo cáo ${monthLabel(month)} vẫn được giữ nguyên; bản ghi thu chi không bị ảnh hưởng.`,
        failure.referenceLabel,
      ]
        .filter(Boolean)
        .join(' ')}
      retryLabel="Thử lại"
      safeReturnLabel={safeReturn.label}
      testID={testID}
      variant={failure.variant}
    />
  );
}

/** A plain section title with an optional supporting line. */
export function SectionTitle({
  children,
  caption,
  action,
}: {
  children: string;
  caption?: string;
  action?: ReactNode;
}) {
  const theme = useAppTheme();

  return (
    <View style={styles.sectionTitle}>
      <View style={styles.sectionTitleRow}>
        <Text accessibilityRole="header" style={styles.flex} variant="titleMedium">
          {children}
        </Text>
        {action}
      </View>
      {caption === undefined ? null : (
        <Text style={{ color: theme.colors.onSurfaceVariant }} variant="bodyMedium">
          {caption}
        </Text>
      )}
    </View>
  );
}

/** Supporting copy in the secondary ink. */
export function Note({ children, testID }: { children: ReactNode; testID?: string }) {
  const theme = useAppTheme();

  return (
    <Text style={{ color: theme.colors.onSurfaceVariant }} testID={testID} variant="bodyMedium">
      {children}
    </Text>
  );
}

/**
 * One ranked row: name, amount, a proportional track drawn from the backend's share, the share
 * and the record count as text. The track is decoration; the numbers carry the meaning.
 */
export function ShareRow({
  name,
  amount,
  share,
  shareSuffix = '',
  countLabel,
  partial,
  tone = 'income',
  detail,
  onPress,
  testID,
}: {
  name: string;
  amount: DecimalString;
  /** A backend percentage, `null` when it could not be computed. */
  share: DecimalString | null;
  shareSuffix?: string;
  countLabel: string;
  partial?: boolean;
  tone?: 'income' | 'expense' | 'neutral';
  detail?: string;
  onPress?: () => void;
  testID: string;
}) {
  const theme = useAppTheme();
  const shareText = share === null ? 'Không khả dụng' : `${formatPercent(share)}${shareSuffix}`;
  const width = share === null ? 0 : Math.min(100, Math.max(1, Number(share)));
  const fill =
    tone === 'expense'
      ? theme.colors.heritageGold
      : tone === 'income'
        ? theme.colors.primary
        : theme.colors.onSurfaceVariant;
  const label = [
    name,
    moneyAccessibilityLabel(amount, 'VND'),
    share === null ? 'tỷ lệ không khả dụng' : `chiếm ${formatPercent(share)}${shareSuffix}`,
    countLabel,
    partial ? 'dữ liệu một phần' : '',
  ]
    .filter(Boolean)
    .join(', ');

  const content = (
    <View style={styles.shareContent}>
      <View style={styles.shareTop}>
        <Text style={[styles.flex, styles.strong]} variant="bodyLarge">
          {name}
        </Text>
        <Text testID={`${testID}-amount`} variant="bodyLarge">
          {knownMoney(amount, partial === true) ?? 'Không khả dụng'}
        </Text>
      </View>
      {detail === undefined ? null : <Note>{detail}</Note>}
      <View style={[styles.track, { backgroundColor: theme.colors.surfaceVariant }]}>
        <View style={[styles.trackFill, { width: `${width}%`, backgroundColor: fill }]} />
      </View>
      <View style={styles.shareMeta}>
        <Note testID={`${testID}-share`}>{shareText}</Note>
        <Note>{countLabel}</Note>
      </View>
      {partial ? (
        <View style={styles.statusRow}>
          <StatusIndicator label="Một phần · có bản ghi USD chưa quy đổi" tone="warning" />
        </View>
      ) : null}
    </View>
  );

  if (onPress === undefined) {
    return (
      <View style={[styles.shareRow, { borderColor: theme.colors.outlineVariant }]} testID={testID}>
        {content}
      </View>
    );
  }

  return (
    <TouchableRipple
      accessibilityLabel={label}
      accessibilityRole="button"
      onPress={onPress}
      style={[styles.shareRow, { borderColor: theme.colors.outlineVariant }]}
      testID={testID}
    >
      {content}
    </TouchableRipple>
  );
}

/** A signed amount: `+180.000.000 ₫` for income, `−92.000.000 ₫` for an expense. */
function signedLineAmount(line: ReportLine): string | undefined {
  if (line.amount === null) return undefined;

  return `${line.entryType === 'INCOME' ? '+' : '−'}${formatMoney(line.amount, 'VND')}`;
}

/** One occurrence of the month, opening its source entry. */
export function LineRow({
  line,
  rate,
  testID,
}: {
  line: ReportLine;
  rate: MonthlyReport['exchangeRate'];
  testID: string;
}) {
  const router = useRouter();
  const usd = line.originalCurrency === 'USD';
  const kind = [
    CATEGORY_LABELS[line.category],
    line.recurrence === null ? 'Một lần' : RECURRENCE_LABELS[line.recurrence],
  ].join(' · ');
  let secondary: string | undefined;

  if (usd && line.amount !== null && rate !== null) {
    secondary = `Nguyên tệ ${formatMoney(line.originalAmount, 'USD')} · ${formatRatePerUnit(rate)}`;
  } else if (usd) {
    secondary = `Nguyên tệ ${formatMoney(line.originalAmount, 'USD')} · chưa có tỷ giá USD/VND`;
  }

  return (
    <RecordRow
      category={kind}
      date={formatDate(line.occurrenceDate)}
      onPress={() => router.push(entryHref(line.sourceEntryId) as never)}
      primaryValue={signedLineAmount(line)}
      secondaryValue={secondary}
      status={
        line.amount === null ? { tone: 'warning', label: 'Chưa quy đổi sang VND' } : undefined
      }
      testID={testID}
      title={lineTitle(line)}
    />
  );
}

export interface TableColumn {
  label: string;
  /** Right-aligned figures. */
  numeric?: boolean;
}

/** The text alternative of a chart: the same figures as a table, in a dialog. */
export function TableDialog({
  title,
  columns,
  rows,
  visible,
  onDismiss,
  testID,
}: {
  title: string;
  columns: readonly TableColumn[];
  rows: readonly (readonly string[])[];
  visible: boolean;
  onDismiss: () => void;
  testID: string;
}) {
  const theme = useAppTheme();

  return (
    <OverlayShell
      accessibilityLabel={title}
      onDismiss={onDismiss}
      testID={testID}
      visible={visible}
    >
      <View style={styles.dialog}>
        <Text accessibilityRole="header" variant="titleLarge">
          {title}
        </Text>
        <View role="table" style={styles.table}>
          <View style={[styles.tableRow, { borderBottomColor: theme.colors.onSurface }]} role="row">
            {columns.map((column) => (
              <Text
                key={column.label}
                style={[styles.cell, column.numeric && styles.numeric, styles.strong]}
                variant="labelLarge"
              >
                {column.label}
              </Text>
            ))}
          </View>
          {rows.map((row, rowIndex) => (
            <View
              role="row"
              key={row[0] ?? rowIndex}
              style={[styles.tableRow, { borderBottomColor: theme.colors.outlineVariant }]}
              testID={`${testID}-row-${rowIndex}`}
            >
              {row.map((cell, index) => (
                <Text
                  key={`${columns[index]?.label ?? index}`}
                  style={[styles.cell, columns[index]?.numeric && styles.numeric]}
                  variant="bodyMedium"
                >
                  {cell}
                </Text>
              ))}
            </View>
          ))}
        </View>
        <View style={styles.dialogActions}>
          <ActionButton onPress={onDismiss} testID={`${testID}-close`} variant="primary">
            Đóng
          </ActionButton>
        </View>
      </View>
    </OverlayShell>
  );
}

/** A status chip line: text and shape, never colour alone. */
export function StatusLine({
  label,
  tone,
  testID,
}: {
  label: string;
  tone: StatusTone;
  testID?: string;
}) {
  return (
    <View style={styles.statusRow}>
      <StatusIndicator label={label} testID={testID} tone={tone} />
    </View>
  );
}

/** A pressable card-like block, used where a whole summary opens a deeper view. */
export function PressableBlock({
  children,
  onPress,
  accessibilityLabel,
  testID,
}: {
  children: ReactNode;
  onPress: () => void;
  accessibilityLabel: string;
  testID: string;
}) {
  const theme = useAppTheme();

  return (
    <Pressable
      accessibilityLabel={accessibilityLabel}
      accessibilityRole="button"
      onPress={onPress}
      style={({ pressed }) => [
        styles.block,
        {
          borderColor: theme.colors.outlineVariant,
          borderTopColor: theme.colors.brandNavy,
          backgroundColor: pressed ? theme.colors.surfaceVariant : theme.colors.surface,
        },
      ]}
      testID={testID}
    >
      {children}
    </Pressable>
  );
}

export const reportStyles = StyleSheet.create({
  section: {
    gap: spacing.md,
  },
  list: {
    gap: spacing.sm,
  },
  row: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.sm,
  },
  strong: {
    fontWeight: '600',
  },
});

const styles = StyleSheet.create({
  frame: {
    gap: spacing.lg,
  },
  backRow: {
    flexDirection: 'row',
  },
  headingCopy: {
    gap: spacing.xs,
  },
  eyebrow: {
    letterSpacing: 0.8,
    textTransform: 'uppercase',
  },
  periodBar: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    alignItems: 'center',
    gap: spacing.sm,
  },
  sheet: {
    gap: spacing.md,
  },
  monthGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.sm,
  },
  monthOption: {
    minHeight: sizing.minControlHeight,
    flexBasis: '45%',
    flexGrow: 1,
    justifyContent: 'center',
    paddingHorizontal: spacing.md,
    borderWidth: 1,
    borderRadius: 2,
  },
  sectionTitle: {
    gap: spacing.xs,
  },
  sectionTitleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    flexWrap: 'wrap',
    gap: spacing.sm,
  },
  flex: {
    flex: 1,
  },
  strong: {
    fontWeight: '600',
  },
  shareRow: {
    minHeight: sizing.minControlHeight,
    borderWidth: 1,
    borderRadius: 2,
    padding: spacing.md,
  },
  shareContent: {
    gap: spacing.xs,
  },
  shareTop: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.sm,
  },
  shareMeta: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    flexWrap: 'wrap',
    gap: spacing.sm,
  },
  track: {
    height: spacing.sm,
    borderRadius: 1,
    overflow: 'hidden',
  },
  trackFill: {
    height: '100%',
  },
  statusRow: {
    flexDirection: 'row',
  },
  dialog: {
    gap: spacing.md,
  },
  table: {
    gap: 0,
  },
  tableRow: {
    flexDirection: 'row',
    borderBottomWidth: 1,
    paddingVertical: spacing.sm,
    gap: spacing.sm,
  },
  cell: {
    flex: 1,
  },
  numeric: {
    textAlign: 'right',
  },
  dialogActions: {
    flexDirection: 'row',
    justifyContent: 'flex-end',
  },
  block: {
    borderWidth: 1,
    borderTopWidth: 2,
    borderRadius: 2,
    padding: spacing.md,
    gap: spacing.sm,
    minHeight: sizing.minControlHeight,
  },
});
