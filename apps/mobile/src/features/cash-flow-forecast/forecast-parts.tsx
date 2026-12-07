import type { ReactNode } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import { Icon, Text } from 'react-native-paper';

import { classifyApiError } from '@/api';
import { ActionButton } from '@/components/action';
import { CardShell } from '@/components/data';
import { ErrorState, LoadingState, StatusIndicator } from '@/components/feedback';
import { ScreenHeading } from '@/components/shell/screen-heading';
import { formatMoney } from '@/money';
import { formatDate } from '@/time';
import { sizing, spacing } from '@/ui/tokens';
import { useAppTheme } from '@/ui/theme';

import {
  balanceMoney,
  cadenceLabel,
  formatMonth,
  isNegative,
  itemMoney,
  minimumExplanation,
  minimumStatusCopy,
  signedMoney,
  sourceKindLabel,
  sourceName,
} from './forecast-catalog';
import type {
  CashFlowForecast,
  ForecastItem,
  ForecastMonth,
  SourceDirectory,
} from './forecast-schema';

/** The frame of every forecast view: back control, eyebrow, the focused heading, then content. */
export function ForecastFrame({
  eyebrow,
  title,
  back,
  action,
  children,
  testID,
}: {
  eyebrow: string;
  title: string;
  back?: { label: string; onPress: () => void };
  action?: ReactNode;
  children: ReactNode;
  testID: string;
}) {
  const theme = useAppTheme();

  return (
    <View style={styles.frame} testID={testID}>
      {back === undefined ? null : (
        <View style={styles.topRow}>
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
      <View style={styles.headingRow}>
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
        {action}
      </View>
      {children}
    </View>
  );
}

export function ForecastLoading() {
  return (
    <LoadingState
      accessibilityLabel="Đang tải dự báo"
      lines={9}
      reservedHeight={720}
      statusLabel="Đang tải dự báo"
      testID="forecast-loading"
    />
  );
}

export function ForecastLoadError({
  error,
  onRetry,
  onSafeReturn,
}: {
  error: unknown;
  onRetry: () => void;
  onSafeReturn: () => void;
}) {
  const failure = classifyApiError(error);

  return (
    <ErrorState
      message="Không thể tải dự báo"
      onRetry={onRetry}
      onSafeReturn={onSafeReturn}
      preserved={[
        failure.message,
        'Bản ghi thu chi, công nợ và tài sản đã nhập không bị ảnh hưởng.',
        failure.referenceLabel,
      ]
        .filter(Boolean)
        .join(' ')}
      retryLabel="Thử lại"
      safeReturnLabel="Về Dòng tiền"
      testID="forecast-error"
      variant={failure.variant}
    />
  );
}

/** A money figure that reads below zero with a word and an icon, never by colour alone. */
export function BalanceFigure({
  value,
  variant = 'bodyLarge',
  testID,
}: {
  value: ForecastMonth['closingBalance'];
  variant?: 'headlineMedium' | 'titleMedium' | 'bodyLarge' | 'bodyMedium';
  testID?: string;
}) {
  const theme = useAppTheme();
  const negative = isNegative(value);

  return (
    <View style={styles.figureRow} testID={testID}>
      {negative ? (
        <Icon color={theme.colors.error} size={18} source="alert-octagon-outline" />
      ) : null}
      <Text
        style={[styles.figure, negative ? { color: theme.colors.error } : null]}
        variant={variant}
      >
        {balanceMoney(value)}
      </Text>
      {negative ? (
        <Text style={{ color: theme.colors.error }} variant="labelMedium">
          Âm
        </Text>
      ) : null}
    </View>
  );
}

/** `Số dư thấp nhất trong ba tháng`: the backend's lowest position and how it reads. */
export function MinimumSignal({
  forecast,
  directory,
  onOpenMonth,
  onOpenItem,
  onAddCash,
}: {
  forecast: CashFlowForecast;
  directory: SourceDirectory;
  onOpenMonth: (month: string) => void;
  onOpenItem: (item: ForecastItem) => void;
  onAddCash: () => void;
}) {
  const theme = useAppTheme();
  const { minimum } = forecast;
  const status = minimumStatusCopy(minimum.status);
  const threshold = formatMoney(minimum.threshold, 'VND');
  const insufficient = minimum.status === 'INSUFFICIENT_DATA';
  const culprits =
    minimum.status === 'NEGATIVE'
      ? (forecast.months
          .find((month) => month.month === minimum.month)
          ?.items.filter((item) => item.date === minimum.date) ?? [])
      : [];

  return (
    <CardShell testID="forecast-signal">
      <View style={styles.signalTop}>
        <Text accessibilityRole="header" style={styles.flex} variant="titleMedium">
          {insufficient ? 'Chưa có số dư đầu kỳ' : 'Số dư thấp nhất trong ba tháng'}
        </Text>
        <StatusIndicator label={status.label} testID="forecast-signal-status" tone={status.tone} />
      </View>

      {insufficient ? null : (
        <BalanceFigure
          testID="forecast-signal-amount"
          value={minimum.amount}
          variant="headlineMedium"
        />
      )}
      <Text testID="forecast-signal-explanation" variant="bodyLarge">
        {minimumExplanation(minimum.status, minimum.date, threshold)}
      </Text>
      {insufficient ? null : (
        <View style={[styles.meta, { borderTopColor: theme.colors.outlineVariant }]}>
          <MetaRow label="Ngày thấp nhất" value={formatDate(minimum.date)} />
          <MetaRow label="Ngưỡng tham chiếu" value={threshold} />
          <Text style={{ color: theme.colors.onSurfaceVariant }} variant="bodyMedium">
            Ngưỡng tham chiếu của hệ thống bằng một tháng chi phí dự báo trung bình. Đây là phép
            chiếu từ bản ghi đang hiển thị, không phải cam kết.
          </Text>
        </View>
      )}

      {culprits.length === 0 ? null : (
        <View style={styles.culprits} testID="forecast-signal-culprits">
          <Text variant="titleSmall">Các kỳ rơi vào {formatDate(minimum.date)}</Text>
          {culprits.map((item) => (
            <ItemRow
              directory={directory}
              item={item}
              key={item.key}
              onPress={() => onOpenItem(item)}
            />
          ))}
        </View>
      )}

      <View style={styles.actions}>
        {insufficient ? (
          <ActionButton onPress={onAddCash} testID="forecast-signal-add-cash" variant="primary">
            Thêm tài khoản tiền
          </ActionButton>
        ) : (
          <ActionButton
            onPress={() => onOpenMonth(minimum.month)}
            testID="forecast-signal-open-month"
            variant="secondary"
          >
            Mở tháng thấp nhất
          </ActionButton>
        )}
      </View>
    </CardShell>
  );
}

export function MetaRow({ label, value }: { label: string; value: string }) {
  const theme = useAppTheme();

  return (
    <View style={styles.metaRow}>
      <Text
        style={[styles.metaLabel, { color: theme.colors.onSurfaceVariant }]}
        variant="bodyMedium"
      >
        {label}
      </Text>
      <Text style={[styles.figure, styles.metaValue]} variant="bodyLarge">
        {value}
      </Text>
    </View>
  );
}

/** One month of the horizon as a card that opens its detail. */
export function MonthCard({
  month,
  lowest,
  showBalances,
  onPress,
}: {
  month: ForecastMonth;
  lowest: boolean;
  showBalances: boolean;
  onPress: () => void;
}) {
  const theme = useAppTheme();
  const net = signedMoney(month.net);
  const negativeNet = isNegative(month.net);

  return (
    <CardShell
      accessibilityLabel={`Tháng ${formatMonth(month.month)}. Thu ${formatMoney(
        month.income,
        'VND',
      )}, chi ${formatMoney(month.expense, 'VND')}, ròng ${net}${
        showBalances ? `, số dư cuối ${balanceMoney(month.closingBalance)}` : ''
      }${
        showBalances && isNegative(month.lowestBalance)
          ? `, thấp nhất ${balanceMoney(month.lowestBalance)} ngày ${formatDate(month.lowestBalanceDate)}, dưới 0`
          : ''
      }. ${month.items.length} kỳ dự kiến.${lowest ? ' Chứa điểm thấp nhất.' : ''}${
        month.partial ? ' Dữ liệu một phần.' : ''
      } Mở chi tiết tháng.`}
      onPress={onPress}
      testID={`forecast-month-${month.month}`}
    >
      <View style={styles.monthRow}>
        <View style={styles.monthCopy}>
          <Text variant="titleMedium">Tháng {formatMonth(month.month)}</Text>
          <Text style={{ color: theme.colors.onSurfaceVariant }} variant="bodyMedium">
            Thu {formatMoney(month.income, 'VND')} · Chi {formatMoney(month.expense, 'VND')}
          </Text>
          <View style={styles.tags}>
            <Tag label={`${month.items.length} kỳ dự kiến`} />
            {lowest ? <Tag label="Chứa điểm thấp nhất" tone="gold" /> : null}
            {month.partial ? <Tag label="Dữ liệu một phần" tone="warning" /> : null}
          </View>
        </View>
        <View style={styles.monthFigures}>
          <Text
            style={[
              styles.figure,
              { color: negativeNet ? theme.colors.error : theme.colors.success },
            ]}
            variant="titleMedium"
          >
            {net}
          </Text>
          {showBalances ? (
            <>
              <Text style={{ color: theme.colors.onSurfaceVariant }} variant="bodySmall">
                Số dư cuối
              </Text>
              <BalanceFigure value={month.closingBalance} variant="bodyMedium" />
              {isNegative(month.lowestBalance) ? (
                <>
                  <Text style={{ color: theme.colors.error }} variant="bodySmall">
                    Thấp nhất ngày {formatDate(month.lowestBalanceDate)}
                  </Text>
                  <BalanceFigure
                    testID={`forecast-month-${month.month}-lowest`}
                    value={month.lowestBalance}
                    variant="bodyMedium"
                  />
                </>
              ) : null}
            </>
          ) : null}
        </View>
      </View>
    </CardShell>
  );
}

export function Tag({ label, tone }: { label: string; tone?: 'gold' | 'warning' }) {
  const theme = useAppTheme();
  const color =
    tone === 'gold'
      ? theme.colors.heritageGold
      : tone === 'warning'
        ? theme.colors.warning
        : theme.colors.outline;

  return (
    <View style={[styles.tag, { borderColor: color }]}>
      <Text
        style={{ color: tone === undefined ? theme.colors.onSurfaceVariant : color }}
        variant="labelSmall"
      >
        {label}
      </Text>
    </View>
  );
}

/** One projected amount: the record's name, the day, the rule, the signed amount. */
export function ItemRow({
  item,
  directory,
  onPress,
}: {
  item: ForecastItem;
  directory: SourceDirectory;
  onPress: () => void;
}) {
  const theme = useAppTheme();
  const name = sourceName(directory, item.sourceType, item.sourceId, item.category);
  const income = item.direction === 'INCOME';
  const meta = [
    formatDate(item.date),
    cadenceLabel(item.cadence),
    sourceKindLabel(item.sourceType),
    ...(item.shiftedToMonthEnd ? ['Đã dời ngày'] : []),
  ].join(' · ');

  return (
    <Pressable
      accessibilityHint="Mở chi tiết kỳ và bản ghi gốc"
      accessibilityLabel={`${name}, ${meta}, ${itemMoney(item)}`}
      accessibilityRole="button"
      onPress={onPress}
      style={({ pressed }) => [
        styles.itemRow,
        {
          borderBottomColor: theme.colors.outlineVariant,
          backgroundColor: pressed ? theme.colors.surfaceVariant : 'transparent',
        },
      ]}
      testID={`forecast-item-${item.key}`}
    >
      <View style={styles.flex}>
        <Text variant="titleSmall">{name}</Text>
        <Text style={{ color: theme.colors.onSurfaceVariant }} variant="bodySmall">
          {meta}
        </Text>
      </View>
      <Text
        style={[styles.figure, { color: income ? theme.colors.success : theme.colors.error }]}
        variant="bodyLarge"
      >
        {itemMoney(item)}
      </Text>
      <Icon color={theme.colors.onSurfaceVariant} size={20} source="chevron-right" />
    </Pressable>
  );
}

export function SectionTitle({ children, trailing }: { children: string; trailing?: string }) {
  const theme = useAppTheme();

  return (
    <View style={[styles.sectionTitle, { borderBottomColor: theme.colors.outline }]}>
      <Text accessibilityRole="header" style={styles.flex} variant="titleMedium">
        {children}
      </Text>
      {trailing === undefined ? null : (
        <Text style={styles.figure} variant="titleMedium">
          {trailing}
        </Text>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  frame: {
    gap: spacing.lg,
    maxWidth: sizing.contentMaxWidth,
    paddingBottom: spacing.lg,
    width: '100%',
  },
  topRow: {
    alignItems: 'flex-start',
  },
  headingRow: {
    alignItems: 'flex-end',
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.sm,
    justifyContent: 'space-between',
  },
  headingCopy: {
    flexGrow: 1,
    gap: spacing.xs,
  },
  eyebrow: {
    letterSpacing: 1.5,
    textTransform: 'uppercase',
  },
  flex: {
    flex: 1,
  },
  figure: {
    fontVariant: ['tabular-nums'],
  },
  figureRow: {
    alignItems: 'center',
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.xs,
  },
  signalTop: {
    alignItems: 'flex-start',
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.sm,
  },
  meta: {
    borderTopWidth: 1,
    gap: spacing.xs,
    paddingTop: spacing.sm,
  },
  metaRow: {
    alignItems: 'flex-start',
    flexDirection: 'row',
    gap: spacing.sm,
    justifyContent: 'space-between',
  },
  metaLabel: {
    flex: 1,
    minWidth: 96,
  },
  metaValue: {
    alignItems: 'flex-end',
    flexShrink: 0,
  },
  culprits: {
    gap: spacing.xs,
  },
  actions: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.sm,
  },
  monthRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.md,
    justifyContent: 'space-between',
  },
  monthCopy: {
    flexBasis: 180,
    flexGrow: 1,
    gap: spacing.xs,
  },
  monthFigures: {
    alignItems: 'flex-end',
    gap: 2,
  },
  tags: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.xs,
  },
  tag: {
    borderWidth: 1,
    paddingHorizontal: spacing.xs,
    paddingVertical: 2,
  },
  itemRow: {
    alignItems: 'center',
    borderBottomWidth: 1,
    flexDirection: 'row',
    gap: spacing.sm,
    minHeight: 56,
    paddingHorizontal: spacing.xs,
    paddingVertical: spacing.sm,
  },
  sectionTitle: {
    alignItems: 'center',
    borderBottomWidth: 1,
    flexDirection: 'row',
    gap: spacing.sm,
    paddingBottom: spacing.xs,
  },
});
