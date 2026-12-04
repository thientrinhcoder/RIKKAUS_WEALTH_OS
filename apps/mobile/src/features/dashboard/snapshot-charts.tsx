import type { ReactNode } from 'react';
import { StyleSheet, View } from 'react-native';
import { Text } from 'react-native-paper';
import Svg, { Circle, Path } from 'react-native-svg';

import { formatMoney } from '@/money';
import { chartSeries, chartZones, spacing } from '@/ui/tokens';
import { useAppTheme } from '@/ui/theme';

import type { ChartSlice } from './snapshot-model';

/**
 * Project-owned SVG charts (architecture decision: `react-native-svg`). Each chart is decoration
 * over a text alternative: the SVG is hidden from assistive technology, the container carries a
 * one-sentence summary, and every value is printed beside it as a direct label (section 10).
 */

const DONUT_SIZE = 200;
const DONUT_STROKE = 32;

export function seriesColor(index: number): string {
  return chartSeries[Math.min(index, chartSeries.length - 1)];
}

export function DonutChart({
  slices,
  summary,
  center,
  testID,
}: {
  slices: readonly ChartSlice[];
  /** The chart's accessible summary, naming its primary reading. */
  summary: string;
  center: ReactNode;
  testID?: string;
}) {
  const theme = useAppTheme();
  const radius = (DONUT_SIZE - DONUT_STROKE) / 2;
  const circumference = 2 * Math.PI * radius;
  /** Each arc starts where the previous ones end, from 12 o'clock (a quarter turn back). */
  const arcs = slices.map((slice, index) => ({
    slice,
    index,
    length: slice.fraction * circumference,
    start: slices
      .slice(0, index)
      .reduce((sum, previous) => sum + previous.fraction * circumference, 0),
  }));

  return (
    <View
      accessibilityLabel={summary}
      accessibilityRole="image"
      accessible
      style={styles.donut}
      testID={testID}
    >
      <Svg height={DONUT_SIZE} viewBox={`0 0 ${DONUT_SIZE} ${DONUT_SIZE}`} width={DONUT_SIZE}>
        <Circle
          cx={DONUT_SIZE / 2}
          cy={DONUT_SIZE / 2}
          fill="none"
          r={radius}
          stroke={theme.colors.outlineVariant}
          strokeWidth={DONUT_STROKE}
        />
        {arcs.map(({ slice, index, length, start }) =>
          length <= 0 ? null : (
            <Circle
              cx={DONUT_SIZE / 2}
              cy={DONUT_SIZE / 2}
              fill="none"
              key={slice.key}
              r={radius}
              stroke={seriesColor(index)}
              strokeDasharray={`${length} ${circumference - length}`}
              strokeDashoffset={circumference / 4 - start}
              strokeWidth={DONUT_STROKE}
            />
          ),
        )}
      </Svg>
      <View pointerEvents="none" style={styles.donutCenter}>
        {center}
      </View>
    </View>
  );
}

/** The legend under a donut: swatch, name, share, exact amount and a proportional rule. */
export function ChartLegend({
  slices,
  testID,
}: {
  slices: readonly ChartSlice[];
  testID?: string;
}) {
  const theme = useAppTheme();

  return (
    <View style={[styles.legend, { borderTopColor: theme.colors.rule }]} testID={testID}>
      {slices.map((slice, index) => (
        <View
          accessibilityLabel={`${slice.label}: ${
            slice.excluded > 0
              ? `Không khả dụng, đã biết ${formatMoney(slice.amount, 'VND')}`
              : formatMoney(slice.amount, 'VND')
          }${
            slice.share === null ? '' : `, ${slice.share}`
          }${slice.excluded > 0 ? `, chưa gồm ${slice.excluded} bản ghi thiếu tỷ giá` : ''}`}
          accessible
          key={slice.key}
          style={[styles.legendRow, { borderBottomColor: theme.colors.outlineVariant }]}
          testID={testID === undefined ? undefined : `${testID}-${slice.key}`}
        >
          <View style={styles.legendHead}>
            <View style={[styles.swatch, { backgroundColor: seriesColor(index) }]} />
            <Text
              style={[styles.legendName, { color: theme.colors.brandNavy }]}
              variant="labelLarge"
            >
              {slice.label}
            </Text>
            {slice.share === null ? null : (
              <Text
                style={[
                  styles.sharePill,
                  {
                    backgroundColor: theme.colors.primaryContainer,
                    borderColor: theme.colors.outlineVariant,
                    color: theme.colors.brandNavy,
                  },
                ]}
                variant="labelSmall"
              >
                {slice.share}
              </Text>
            )}
          </View>
          <Text
            style={[
              styles.figure,
              slice.excluded > 0 ? { color: theme.colors.onSurfaceVariant } : undefined,
            ]}
            variant="bodyLarge"
          >
            {slice.excluded > 0 ? 'Không khả dụng' : formatMoney(slice.amount, 'VND')}
          </Text>
          {slice.excluded > 0 ? (
            <Text style={{ color: theme.colors.onSurfaceVariant }} variant="bodyMedium">
              Đã biết {formatMoney(slice.amount, 'VND')} · chưa gồm {slice.excluded} bản ghi USD
              thiếu tỷ giá
            </Text>
          ) : null}
          <View
            style={[
              styles.legendBar,
              {
                backgroundColor: seriesColor(index),
                width: `${Math.round(slice.fraction * 1000) / 10}%`,
              },
            ]}
          />
        </View>
      ))}
    </View>
  );
}

/**
 * Debt over assets on a half-circle scale. Only the system reference threshold the backend returns
 * is drawn; no other band is invented. The scale caps at 100% while the label keeps the true ratio.
 */
export function RatioGauge({
  fraction,
  threshold,
  label,
  statusLabel,
  tone,
  summary,
  size = 'lg',
  testID,
}: {
  /** 0..n, the backend's ratio as a number for the marker position only. */
  fraction: number;
  /** The system reference threshold as a fraction, or `null` when it could not be read. */
  threshold: number | null;
  label: string;
  statusLabel?: string;
  tone: 'within' | 'beyond' | 'neutral';
  summary: string;
  /** `sm` sits beside a card's key figure. */
  size?: 'sm' | 'lg';
  testID?: string;
}) {
  const theme = useAppTheme();
  const small = size === 'sm';
  const width = small ? 132 : 220;
  const radius = small ? 50 : 84;
  const stroke = small ? 11 : 18;
  const cx = width / 2;
  const cy = radius + stroke;
  const point = (value: number) => {
    const angle = Math.PI * (1 - Math.min(Math.max(value, 0), 1));

    return { x: cx + radius * Math.cos(angle), y: cy - radius * Math.sin(angle) };
  };
  const arc = (from: number, to: number) => {
    const start = point(from);
    const end = point(to);

    return `M ${start.x} ${start.y} A ${radius} ${radius} 0 0 1 ${end.x} ${end.y}`;
  };
  const marker = point(fraction);
  const toneColor =
    tone === 'within'
      ? theme.colors.success
      : tone === 'beyond'
        ? theme.colors.warning
        : theme.colors.brandNavy;

  return (
    <View
      accessibilityLabel={summary}
      accessibilityRole="image"
      accessible
      style={styles.gauge}
      testID={testID}
    >
      <Svg height={cy + stroke / 2} viewBox={`0 0 ${width} ${cy + stroke / 2}`} width={width}>
        {threshold === null ? (
          <Path
            d={arc(0, 1)}
            fill="none"
            stroke={theme.colors.outlineVariant}
            strokeWidth={stroke}
          />
        ) : (
          <>
            <Path
              d={arc(0, threshold)}
              fill="none"
              stroke={chartZones.within}
              strokeWidth={stroke}
            />
            <Path
              d={arc(threshold, 1)}
              fill="none"
              stroke={chartZones.beyond}
              strokeWidth={stroke}
            />
          </>
        )}
        <Circle
          cx={marker.x}
          cy={marker.y}
          fill={theme.colors.surface}
          r={stroke / 2 + 2}
          stroke={toneColor}
          strokeWidth={small ? 3 : 4}
        />
      </Svg>
      <View style={[styles.gaugeCenter, small && styles.gaugeCenterSmall]}>
        <Text
          style={[styles.figure, { color: toneColor }]}
          variant={small ? 'titleMedium' : 'headlineSmall'}
        >
          {label}
        </Text>
        {statusLabel === undefined ? null : (
          <Text style={[styles.gaugeStatus, { color: toneColor }]} variant="labelSmall">
            {statusLabel}
          </Text>
        )}
      </View>
    </View>
  );
}

/**
 * Assets against liabilities as one stacked bar: the liability share and the net-worth share of
 * total assets. When debt exceeds the assets the bar is all debt and says so in text.
 */
export function CompositionBar({
  debtFraction,
  testID,
}: {
  debtFraction: number;
  testID?: string;
}) {
  const theme = useAppTheme();
  const debt = Math.min(Math.max(debtFraction, 0), 1);

  return (
    <View
      accessibilityElementsHidden
      importantForAccessibility="no-hide-descendants"
      style={styles.bar}
      testID={testID}
    >
      {debt > 0 ? (
        <View style={{ backgroundColor: theme.colors.error, flexGrow: debt, flexBasis: 0 }} />
      ) : null}
      {debt < 1 ? (
        <View
          style={{ backgroundColor: theme.colors.brandNavy, flexGrow: 1 - debt, flexBasis: 0 }}
        />
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  donut: {
    alignItems: 'center',
    alignSelf: 'center',
    height: DONUT_SIZE,
    justifyContent: 'center',
    width: DONUT_SIZE,
  },
  donutCenter: {
    alignItems: 'center',
    justifyContent: 'center',
    maxWidth: DONUT_SIZE - DONUT_STROKE * 2 - spacing.sm,
    position: 'absolute',
  },
  legend: {
    borderTopWidth: 1,
  },
  legendRow: {
    borderBottomWidth: 1,
    gap: spacing.xs,
    paddingHorizontal: spacing.xs,
    paddingVertical: spacing.sm,
  },
  legendHead: {
    alignItems: 'center',
    flexDirection: 'row',
    gap: spacing.sm,
  },
  legendName: {
    flex: 1,
  },
  swatch: {
    height: 12,
    width: 12,
  },
  sharePill: {
    borderWidth: 1,
    paddingHorizontal: spacing.xs,
  },
  legendBar: {
    height: 4,
  },
  figure: {
    fontVariant: ['tabular-nums'],
  },
  gauge: {
    alignItems: 'center',
    alignSelf: 'center',
  },
  gaugeCenter: {
    alignItems: 'center',
    marginTop: -spacing.xl - spacing.sm,
  },
  gaugeCenterSmall: {
    marginTop: -spacing.lg - spacing.xs,
  },
  gaugeStatus: {
    letterSpacing: 1.2,
    textTransform: 'uppercase',
  },
  bar: {
    flexDirection: 'row',
    gap: 2,
    height: 14,
  },
});
