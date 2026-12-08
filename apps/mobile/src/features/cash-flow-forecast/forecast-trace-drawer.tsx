import { useRouter } from 'expo-router';
import { ScrollView, StyleSheet, View, useWindowDimensions } from 'react-native';
import { Text } from 'react-native-paper';

import { ActionButton } from '@/components/action';
import { StatusIndicator } from '@/components/feedback';
import { BottomSheet } from '@/components/overlay';
import { formatMoney } from '@/money';
import { formatDate } from '@/time';
import { radius, spacing } from '@/ui/tokens';
import { useAppTheme } from '@/ui/theme';

import {
  cadenceLabel,
  categoryLabel,
  formatMonth,
  itemMoney,
  itemReason,
  sourceHref,
  sourceKindLabel,
  sourceName,
} from './forecast-catalog';
import type { CashFlowForecast, ForecastItem, SourceDirectory } from './forecast-schema';

/**
 * `Chi tiết kỳ` as a drawer (design #78, screen 04): why one projected amount is there, the day it
 * lands and the rule it follows, the trace path back through the forecast, and the one action that
 * opens the record that produced it. Every figure is the item the API returned.
 */
export function ForecastTraceDrawer({
  item,
  forecast,
  directory,
  onClose,
}: {
  item: ForecastItem | null;
  forecast: CashFlowForecast;
  directory: SourceDirectory;
  onClose: () => void;
}) {
  const router = useRouter();
  const theme = useAppTheme();
  const { height } = useWindowDimensions();

  if (item === null) return null;

  const name = sourceName(directory, item.sourceType, item.sourceId, item.category);
  const record = directory.get(item.sourceId);
  const href = sourceHref(item.sourceType, item.sourceId);
  const linked =
    record?.linkedLiabilityId == null
      ? null
      : (directory.get(record.linkedLiabilityId)?.name ?? 'Một công nợ');
  const rate = forecast.assumptions.exchangeRate;
  const income = item.direction === 'INCOME';

  const rows: [string, string][] = [
    ['Ngày dự kiến', formatDate(item.date)],
    ['Số tiền', formatMoney(item.amountVnd, 'VND')],
    ...(item.currency === 'USD'
      ? ([
          ['Số tiền gốc', formatMoney(item.amount, 'USD')],
          [
            'Tỷ giá đã dùng',
            rate === null
              ? 'Chưa khai'
              : `1 USD = ${formatMoney(rate.rate, 'VND')}, hiệu lực ${formatDate(rate.effectiveDate)}`,
          ],
        ] as [string, string][])
      : []),
    ['Loại nguồn', sourceKindLabel(item.sourceType)],
    ['Danh mục', categoryLabel(item.sourceType, item.category)],
    ['Chu kỳ', cadenceLabel(item.cadence)],
    ['Kỳ thứ', String(item.sequence)],
    ...(record?.effectiveDate
      ? ([['Bắt đầu', formatDate(record.effectiveDate)]] as [string, string][])
      : []),
    ...(item.sourceType === 'CASH_FLOW_ENTRY' && record !== undefined && item.cadence !== null
      ? ([['Kết thúc', record.endDate ? formatDate(record.endDate) : 'Chưa có']] as [
          string,
          string,
        ][])
      : []),
    ...(item.sourceType === 'CASH_FLOW_ENTRY' && record !== undefined
      ? ([['Liên kết', linked ?? 'Không liên kết công nợ']] as [string, string][])
      : []),
    ...(item.shiftedToMonthEnd
      ? ([['Ngày kỳ', 'Đã dời về cuối tháng']] as [string, string][])
      : []),
  ];

  const path = [
    'Dự báo ba tháng',
    `Tháng ${formatMonth(item.month)}`,
    `${name} ${formatDate(item.date)}`,
    `${item.sourceType === 'LIABILITY' ? 'Công nợ' : 'Bản ghi'} “${name}”`,
  ];

  return (
    <BottomSheet
      accessibilityLabel={`Chi tiết kỳ ${name} ngày ${formatDate(item.date)}`}
      dismissLabel="Đóng"
      onDismiss={onClose}
      testID="forecast-trace"
      visible
    >
      <ScrollView style={{ maxHeight: height * 0.7 }} testID="forecast-trace-scroll">
        <View style={styles.body}>
          <StatusIndicator
            label="Kỳ dự kiến, chưa phát sinh"
            testID="forecast-trace-kind"
            tone="info"
          />
          <Text
            accessibilityRole="header"
            style={[styles.amount, { color: income ? theme.colors.success : theme.colors.error }]}
            testID="forecast-trace-amount"
            variant="headlineSmall"
          >
            {itemMoney(item)}
          </Text>
          <Text testID="forecast-trace-name" variant="titleLarge">
            {name}
          </Text>

          <View
            style={[
              styles.why,
              {
                backgroundColor: theme.colors.surfaceVariant,
                borderLeftColor: theme.colors.brandNavy,
              },
            ]}
            testID="forecast-trace-why"
          >
            <Text variant="titleSmall">Vì sao có số này</Text>
            <Text variant="bodyMedium">{itemReason(item, name, directory)}</Text>
          </View>

          <View testID="forecast-trace-facts">
            {rows.map(([label, value]) => (
              <View
                key={label}
                style={[styles.fact, { borderBottomColor: theme.colors.outlineVariant }]}
              >
                <Text
                  style={[styles.factLabel, { color: theme.colors.onSurfaceVariant }]}
                  variant="bodyMedium"
                >
                  {label}
                </Text>
                <Text style={styles.factValue} variant="bodyMedium">
                  {value}
                </Text>
              </View>
            ))}
          </View>

          <View style={styles.trace}>
            <Text variant="titleSmall">Đường truy ngược</Text>
            <Text
              style={{ color: theme.colors.onSurfaceVariant }}
              testID="forecast-trace-path"
              variant="bodyMedium"
            >
              {path.join(' › ')}
            </Text>
            <ActionButton
              icon="open-in-new"
              onPress={() => {
                onClose();
                router.push(href as never);
              }}
              testID="forecast-trace-open"
              variant="secondary"
            >
              Mở bản ghi gốc
            </ActionButton>
          </View>
        </View>
      </ScrollView>
    </BottomSheet>
  );
}

const styles = StyleSheet.create({
  body: {
    gap: spacing.md,
  },
  amount: {
    fontVariant: ['tabular-nums'],
  },
  why: {
    borderLeftWidth: 3,
    borderRadius: radius.card,
    gap: spacing.xs,
    padding: spacing.md,
  },
  fact: {
    borderBottomWidth: 1,
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.sm,
    paddingVertical: spacing.xs,
  },
  factLabel: {
    flexBasis: 120,
  },
  factValue: {
    flex: 1,
    fontVariant: ['tabular-nums'],
    minWidth: 140,
  },
  trace: {
    alignItems: 'flex-start',
    gap: spacing.sm,
  },
});
