import { useMemo, useState } from 'react';
import { Pressable, ScrollView, StyleSheet, View, type LayoutChangeEvent } from 'react-native';
import { Icon, Text } from 'react-native-paper';
import Svg, { Line, Path, Polygon, Rect, Text as SvgText } from 'react-native-svg';

import { ActionButton } from '@/components/action';
import { CardShell } from '@/components/data';
import { formatCompactVnd } from '@/features/dashboard/snapshot-model';
import type { DecimalString } from '@/money';
import { daysBetween, formatDate, type IsoDate } from '@/time';
import { SANS_FAMILY_BY_WEIGHT } from '@/ui/fonts';
import { radius, spacing } from '@/ui/tokens';
import { useAppTheme } from '@/ui/theme';

import { balanceMoney, formatMonth, isNegative, signedMoney } from './forecast-catalog';
import type { CashFlowForecast } from './forecast-schema';

/**
 * `Đường số dư dự kiến` (design #78, section 02): the balance after every day an amount lands,
 * starting from the opening balance. Every value plotted is a balance the API returned in
 * `months[].days[]`; the chart only places them. Month bands replace a dense grid, the lowest point
 * is marked with shape and the word `Thấp nhất`, the reference threshold and the zero line are
 * drawn only when they fall inside the shown range, and a table carries the same values for
 * assistive technology.
 */

interface Point {
  key: string;
  date: IsoDate;
  balance: DecimalString;
  /** The day's net change; `null` for the opening point. */
  net: DecimalString | null;
  /** How many projected amounts land that day. */
  count: number;
  lowest: boolean;
}

const HEIGHT = 240;
const TOP = 28;
const BOTTOM = 28;
/** Wide enough for the longest compact tick, such as `−127,6 triệu ₫`, at 11px. */
const LEFT = 92;
const RIGHT = 16;
const TOUCH = 44;
const LABEL_FONT = SANS_FAMILY_BY_WEIGHT['400'];
const STRONG_FONT = SANS_FAMILY_BY_WEIGHT['600'];
/**
 * On a phone, at least this many pixels per day of horizon so close points stay apart; the plot
 * then scrolls inside its own frame. From `WIDE_FRAME` up, the plot fits the card and never scrolls.
 */
const MIN_PX_PER_DAY = 6;
const WIDE_FRAME = 480;

function buildPoints(forecast: CashFlowForecast): Point[] {
  const minimum = forecast.minimum;
  const days = forecast.months.flatMap((month) =>
    month.days.map((day) => ({
      ...day,
      count: month.items.filter((item) => item.date === day.date).length,
    })),
  );
  const lowestDay = days.find(
    (day) => day.date === minimum.date && day.closingBalance === minimum.amount,
  );
  const opening: Point = {
    key: 'opening',
    date: forecast.opening.appliedOn,
    balance: forecast.opening.amount,
    net: null,
    count: 0,
    lowest: lowestDay === undefined,
  };

  return [
    opening,
    ...days.map((day) => ({
      key: day.date,
      date: day.date,
      balance: day.closingBalance,
      net: day.net,
      count: day.count,
      lowest: day === lowestDay,
    })),
  ];
}

export function ForecastBalanceChart({ forecast }: { forecast: CashFlowForecast }) {
  const theme = useAppTheme();
  const [containerWidth, setContainerWidth] = useState(0);
  const [selected, setSelected] = useState<string | null>(null);
  const [showTable, setShowTable] = useState(false);
  const points = useMemo(() => buildPoints(forecast), [forecast]);
  const lowest = points.find((point) => point.lowest) ?? points[0];
  const last = points[points.length - 1];

  const spanDays = Math.max(1, daysBetween(forecast.horizon.from, forecast.horizon.to));
  const width =
    containerWidth >= WIDE_FRAME
      ? containerWidth
      : Math.max(containerWidth, LEFT + RIGHT + spanDays * MIN_PX_PER_DAY);
  const plotWidth = width - LEFT - RIGHT;
  const plotHeight = HEIGHT - TOP - BOTTOM;

  const values = points.map((point) => Number(point.balance));
  const threshold = Number(forecast.minimum.threshold);
  const showZero = values.some((value) => value <= 0);
  let low = Math.min(...values, ...(showZero ? [0] : []));
  let high = Math.max(...values);
  if (high === low) {
    high += Math.max(1, Math.abs(high) * 0.1);
    low -= Math.max(1, Math.abs(low) * 0.1);
  }
  const pad = (high - low) * 0.08;
  low -= pad;
  high += pad;
  const showThreshold =
    forecast.minimum.status !== 'INSUFFICIENT_DATA' && threshold > low && threshold < high;

  const x = (date: IsoDate) =>
    LEFT + (daysBetween(forecast.horizon.from, date) / spanDays) * plotWidth;
  const y = (value: number) => TOP + ((high - value) / (high - low)) * plotHeight;

  const path = points
    .map((point, index) => `${index === 0 ? 'M' : 'L'}${x(point.date)},${y(Number(point.balance))}`)
    .join(' ');
  const bands = forecast.months.map((month, index) => {
    const start = x(`${month.month}-01` as IsoDate);
    const next = forecast.months[index + 1];
    const end = next === undefined ? LEFT + plotWidth : x(`${next.month}-01` as IsoDate);
    return { month: month.month, start, end, shaded: index % 2 === 1 };
  });
  const active = points.find((point) => point.key === selected) ?? null;

  const summary = `Số dư dự kiến đi từ ${balanceMoney(points[0].balance)} ngày ${formatDate(
    points[0].date,
  )} tới ${balanceMoney(last.balance)} ngày ${formatDate(last.date)}, qua ${
    points.length - 1
  } ngày có phát sinh. Điểm thấp nhất là ${balanceMoney(lowest.balance)} ngày ${formatDate(
    lowest.date,
  )}.`;

  return (
    <CardShell testID="forecast-chart">
      <View style={styles.header}>
        <Text accessibilityRole="header" style={styles.flex} variant="titleMedium">
          Đường số dư dự kiến
        </Text>
        <ActionButton
          onPress={() => setShowTable((value) => !value)}
          testID="forecast-chart-table-toggle"
          variant="text"
        >
          {showTable ? 'Xem dạng biểu đồ' : 'Xem dạng bảng'}
        </ActionButton>
      </View>
      <Text
        style={{ color: theme.colors.onSurfaceVariant }}
        testID="forecast-chart-summary"
        variant="bodyMedium"
      >
        {summary}
      </Text>

      {showTable ? (
        <BalanceTable points={points} />
      ) : (
        <>
          <View
            onLayout={(event: LayoutChangeEvent) =>
              setContainerWidth(Math.floor(event.nativeEvent.layout.width))
            }
            style={styles.frame}
          >
            <ScrollView horizontal showsHorizontalScrollIndicator testID="forecast-chart-scroll">
              <View
                accessibilityElementsHidden={false}
                style={{ height: HEIGHT, width }}
                testID="forecast-chart-plot"
              >
                <Svg accessibilityLabel={summary} height={HEIGHT} width={width} aria-hidden>
                  {bands.map((band) => (
                    <Rect
                      fill={band.shaded ? theme.colors.surfaceVariant : 'transparent'}
                      height={plotHeight}
                      key={`band-${band.month}`}
                      width={Math.max(0, band.end - band.start)}
                      x={band.start}
                      y={TOP}
                    />
                  ))}
                  {bands.map((band) => (
                    <SvgText
                      fill={theme.colors.onSurfaceVariant}
                      fontSize={12}
                      fontFamily={STRONG_FONT}
                      key={`label-${band.month}`}
                      textAnchor="middle"
                      x={(band.start + band.end) / 2}
                      y={TOP - 10}
                    >
                      {formatMonth(band.month)}
                    </SvgText>
                  ))}
                  {[high - pad, (high + low) / 2, low + pad].map((value, index) => (
                    <SvgText
                      fontFamily={LABEL_FONT}
                      fill={theme.colors.onSurfaceVariant}
                      fontSize={11}
                      key={`tick-${index}`}
                      textAnchor="end"
                      x={LEFT - 8}
                      y={y(value) + 4}
                    >
                      {compactTick(value)}
                    </SvgText>
                  ))}
                  {showZero ? (
                    <>
                      <Line
                        stroke={theme.colors.error}
                        strokeDasharray="6 4"
                        strokeWidth={1.5}
                        x1={LEFT}
                        x2={LEFT + plotWidth}
                        y1={y(0)}
                        y2={y(0)}
                      />
                      <SvgText
                        fill={theme.colors.error}
                        fontSize={11}
                        fontFamily={STRONG_FONT}
                        textAnchor="end"
                        x={LEFT + plotWidth - 4}
                        y={y(0) + 14}
                      >
                        Mốc 0
                      </SvgText>
                    </>
                  ) : null}
                  {showThreshold ? (
                    <>
                      <Line
                        stroke={theme.colors.warning}
                        strokeDasharray="2 4"
                        strokeWidth={1.5}
                        x1={LEFT}
                        x2={LEFT + plotWidth}
                        y1={y(threshold)}
                        y2={y(threshold)}
                      />
                      <SvgText
                        fontFamily={LABEL_FONT}
                        fill={theme.colors.warning}
                        fontSize={11}
                        textAnchor="end"
                        x={LEFT + plotWidth - 4}
                        y={y(threshold) - 4}
                      >
                        Ngưỡng tham chiếu
                      </SvgText>
                    </>
                  ) : null}
                  <Path d={path} fill="none" stroke={theme.colors.brandNavy} strokeWidth={2.5} />
                  {points.map((point) => {
                    const cx = x(point.date);
                    const cy = y(Number(point.balance));
                    if (point.lowest) {
                      return (
                        <Polygon
                          fill={theme.colors.heritageGold}
                          key={`dot-${point.key}`}
                          points={`${cx},${cy - 8} ${cx - 7},${cy + 5} ${cx + 7},${cy + 5}`}
                          stroke={theme.colors.surface}
                          strokeWidth={1.5}
                        />
                      );
                    }
                    const negative = isNegative(point.balance);
                    return (
                      <Rect
                        fill={negative ? theme.colors.error : theme.colors.surface}
                        height={9}
                        key={`dot-${point.key}`}
                        rx={negative ? 0 : 4.5}
                        stroke={negative ? theme.colors.error : theme.colors.brandNavy}
                        strokeWidth={2}
                        width={9}
                        x={cx - 4.5}
                        y={cy - 4.5}
                      />
                    );
                  })}
                  <SvgText
                    fill={theme.colors.heritageGold}
                    fontSize={12}
                    fontFamily={STRONG_FONT}
                    textAnchor={x(lowest.date) > LEFT + plotWidth - 80 ? 'end' : 'start'}
                    x={x(lowest.date) + (x(lowest.date) > LEFT + plotWidth - 80 ? -10 : 10)}
                    y={y(Number(lowest.balance)) - 10}
                  >
                    ▲ Thấp nhất
                  </SvgText>
                  {[points[0], last].map((point) => (
                    <SvgText
                      fontFamily={LABEL_FONT}
                      fill={theme.colors.onSurfaceVariant}
                      fontSize={11}
                      key={`x-${point.key}`}
                      textAnchor={point === last ? 'end' : 'start'}
                      x={x(point.date)}
                      y={HEIGHT - 8}
                    >
                      {formatDate(point.date).slice(0, 5)}
                    </SvgText>
                  ))}
                </Svg>
                {points.map((point, index) => {
                  // Each target owns the strip halfway to its neighbours, capped at the 44px
                  // touch size, so close days never overlap and a tap reaches the nearest point.
                  const at = x(point.date);
                  const prev = index === 0 ? null : x(points[index - 1].date);
                  const next = index === points.length - 1 ? null : x(points[index + 1].date);
                  const left = prev === null ? TOUCH / 2 : Math.min(TOUCH / 2, (at - prev) / 2);
                  const right = next === null ? TOUCH / 2 : Math.min(TOUCH / 2, (next - at) / 2);
                  return (
                    <Pressable
                      accessibilityLabel={pointLabel(point)}
                      accessibilityRole="button"
                      accessibilityState={{ selected: point.key === selected }}
                      key={`hit-${point.key}`}
                      onFocus={() => setSelected(point.key)}
                      onHoverIn={() => setSelected(point.key)}
                      onPress={() => setSelected(point.key)}
                      style={[
                        styles.hit,
                        {
                          left: at - left,
                          top: y(Number(point.balance)) - TOUCH / 2,
                          width: left + right,
                          borderColor: point.key === selected ? theme.colors.focus : 'transparent',
                        },
                      ]}
                      testID={`forecast-chart-point-${point.key}`}
                    />
                  );
                })}
              </View>
            </ScrollView>
          </View>
          <View
            accessibilityLiveRegion="polite"
            style={[
              styles.readout,
              {
                backgroundColor: theme.colors.surfaceVariant,
                borderLeftColor: theme.colors.brandNavy,
              },
            ]}
            testID="forecast-chart-readout"
          >
            <Text variant="bodyMedium">
              {active === null
                ? 'Chạm hoặc dùng phím Tab tới một điểm để đọc số dư chính xác của ngày đó.'
                : pointLabel(active)}
            </Text>
          </View>
        </>
      )}
    </CardShell>
  );
}

/** An axis tick in millions or billions; the sign is written, never implied by position. */
function compactTick(value: number): string {
  const rounded = Math.round(Math.abs(value));
  const text = formatCompactVnd(String(rounded) as DecimalString);
  return value < 0 && rounded > 0 ? `−${text}` : text;
}

function pointLabel(point: Point): string {
  const head =
    point.net === null
      ? `${formatDate(point.date)}, số dư đầu kỳ ${balanceMoney(point.balance)}`
      : `${formatDate(point.date)}, ${point.count} kỳ, thay đổi ${signedMoney(point.net)}, số dư sau đó ${balanceMoney(point.balance)}`;
  const negative = isNegative(point.balance) ? ', dưới 0' : '';
  return `${head}${negative}${point.lowest ? ', thấp nhất trong ba tháng' : ''}.`;
}

function BalanceTable({ points }: { points: Point[] }) {
  const theme = useAppTheme();

  return (
    <View
      accessibilityLabel="Số dư dự kiến sau từng ngày có phát sinh"
      style={styles.table}
      testID="forecast-chart-table"
    >
      <View style={[styles.tableRow, { borderBottomColor: theme.colors.outline }]}>
        {['Ngày', 'Phát sinh', 'Thay đổi', 'Số dư sau đó'].map((head, index) => (
          <Text
            key={head}
            style={[
              styles.cell,
              index > 0 && styles.numeric,
              { color: theme.colors.onSurfaceVariant },
            ]}
            variant="labelMedium"
          >
            {head}
          </Text>
        ))}
      </View>
      {points.map((point) => {
        const negative = isNegative(point.balance);
        return (
          <View
            key={point.key}
            style={[styles.tableRow, { borderBottomColor: theme.colors.outlineVariant }]}
            testID={`forecast-chart-row-${point.key}`}
          >
            <Text style={styles.cell} variant="bodyMedium">
              {formatDate(point.date)}
              {point.lowest ? ' · Thấp nhất' : ''}
            </Text>
            <Text style={[styles.cell, styles.numeric]} variant="bodyMedium">
              {point.net === null ? 'Đầu kỳ' : `${point.count} kỳ`}
            </Text>
            <Text style={[styles.cell, styles.numeric]} variant="bodyMedium">
              {point.net === null ? '–' : signedMoney(point.net)}
            </Text>
            <View style={[styles.cell, styles.balanceCell]}>
              {negative ? (
                <Icon color={theme.colors.error} size={16} source="alert-octagon-outline" />
              ) : null}
              <Text
                style={[styles.numeric, negative ? { color: theme.colors.error } : null]}
                variant="bodyMedium"
              >
                {balanceMoney(point.balance)}
              </Text>
            </View>
          </View>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  header: {
    alignItems: 'center',
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.sm,
  },
  flex: {
    flex: 1,
  },
  frame: {
    width: '100%',
  },
  hit: {
    borderRadius: radius.card,
    borderWidth: 2,
    height: TOUCH,
    position: 'absolute',
  },
  readout: {
    borderLeftWidth: 3,
    borderRadius: radius.card,
    padding: spacing.md,
  },
  table: {
    width: '100%',
  },
  tableRow: {
    borderBottomWidth: 1,
    flexDirection: 'row',
    gap: spacing.xs,
    paddingVertical: spacing.xs,
  },
  cell: {
    flex: 1,
    fontVariant: ['tabular-nums'],
  },
  numeric: {
    fontVariant: ['tabular-nums'],
    textAlign: 'right',
  },
  balanceCell: {
    alignItems: 'center',
    flexDirection: 'row',
    gap: spacing.xs,
    justifyContent: 'flex-end',
  },
});
