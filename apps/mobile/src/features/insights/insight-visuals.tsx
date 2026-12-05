import { StyleSheet, View } from 'react-native';
import { Icon, Text } from 'react-native-paper';
import Svg, { Circle } from 'react-native-svg';

import { StatusIndicator } from '@/components/feedback';
import { formatCompactVnd, formatRatio } from '@/features/dashboard/snapshot-model';
import { RatioGauge } from '@/features/dashboard/snapshot-charts';
import { fromApiValue, type DecimalString } from '@/money';
import { addDays, formatDate, type IsoDate } from '@/time';
import { radius, spacing } from '@/ui/tokens';
import { useAppTheme } from '@/ui/theme';

import {
  assetCategoryLabel,
  dueCountdown,
  evidenceAmount,
  nearestDue,
  thresholdFigure,
} from './insight-catalog';
import type { SnapshotInsight } from './insight-schema';

/**
 * The figure each insight leads with (design #66): a half-circle scale for the two maximum shares,
 * a ring toward the liquidity minimum, a reminder with calendar tiles for the two ages and a date
 * tile for the nearest due date. Every visual is decoration over text: the SVG carries a one
 * sentence summary and each value is printed beside it.
 */

type Size = 'sm' | 'lg';

function useToneColor(insight: SnapshotInsight): string {
  const theme = useAppTheme();

  return insight.status === 'ATTENTION' ? theme.colors.warning : theme.colors.success;
}

function KeyFigure({
  figure,
  caption,
  reference,
  color,
  testID,
}: {
  figure: string;
  caption: string;
  reference?: string;
  color: string;
  testID?: string;
}) {
  const theme = useAppTheme();

  return (
    <View style={styles.keyFigure} testID={testID}>
      <Text style={[styles.figure, { color }]} variant="headlineSmall">
        {figure}
      </Text>
      <Text style={{ color: theme.colors.onSurfaceVariant }} variant="bodyMedium">
        {caption}
      </Text>
      {reference === undefined ? null : (
        <Text style={{ color: theme.colors.onSurface }} variant="labelLarge">
          {reference}
        </Text>
      )}
    </View>
  );
}

/** Concentration and debt: the observed share against the maximum the response carries. */
function ShareScale({
  insight,
  size,
  testID,
}: {
  insight: SnapshotInsight;
  size: Size;
  testID: string;
}) {
  const theme = useAppTheme();
  const color = useToneColor(insight);
  const observed = insight.observed;

  if (observed === null) return null;
  const share = formatRatio(observed.value);
  const limit = thresholdFigure(insight.threshold);
  const attention = insight.status === 'ATTENTION';
  const concentration = insight.ruleId === 'CATEGORY_CONCENTRATION';
  const labels = concentration
    ? { within: 'Cân bằng', beyond: 'Tập trung cao' }
    : { within: 'An toàn', beyond: 'Cần chú ý' };
  const caption = concentration
    ? `tài sản đang nằm ở nhóm ${assetCategoryLabel(observed.subject).toLowerCase()}`
    : 'tài sản đang được tài trợ bằng nợ';
  const summary = `${share} ${caption}, ${
    attention ? `vượt ngưỡng tham chiếu ${limit} của hệ thống` : `trong vùng 0–${limit}`
  }.`;
  const gauge = (
    <RatioGauge
      fraction={Number(observed.value)}
      label={share}
      size={size}
      statusLabel={size === 'lg' ? (attention ? labels.beyond : labels.within) : undefined}
      summary={summary}
      testID={`${testID}-gauge`}
      threshold={Number(insight.threshold.value)}
      tone={attention ? 'beyond' : 'within'}
    />
  );
  const figure = (
    <KeyFigure
      caption={caption}
      color={color}
      figure={share}
      reference={`Tham chiếu: tối đa ${limit}`}
      testID={`${testID}-figure`}
    />
  );

  if (size === 'sm') {
    return (
      <View style={styles.side}>
        {figure}
        {gauge}
      </View>
    );
  }

  return (
    <View style={styles.large}>
      {gauge}
      {figure}
      <View style={styles.bands}>
        {[
          { label: labels.within, range: `0–${limit}`, on: !attention, tone: 'success' as const },
          { label: labels.beyond, range: `trên ${limit}`, on: attention, tone: 'warning' as const },
        ].map((band) => (
          <View
            accessibilityLabel={`${band.label} ${band.range}${band.on ? ', vùng hiện tại' : ''}`}
            accessible
            key={band.label}
            style={[
              styles.band,
              {
                borderColor: band.on ? theme.colors.brandNavy : theme.colors.outlineVariant,
              },
            ]}
          >
            <View
              style={[
                styles.bandSwatch,
                { backgroundColor: band.tone === 'success' ? theme.colors.success : color },
              ]}
            />
            <Text style={styles.flex} variant={band.on ? 'labelLarge' : 'bodyMedium'}>
              {band.label}
            </Text>
            <Text style={{ color: theme.colors.onSurfaceVariant }} variant="bodyMedium">
              {band.range}
            </Text>
          </View>
        ))}
      </View>
    </View>
  );
}

function Ring({
  progress,
  size,
  color,
  center,
  sub,
}: {
  progress: number;
  size: number;
  color: string;
  center: string;
  sub?: string;
}) {
  const theme = useAppTheme();
  const stroke = size / 10;
  const r = (size - stroke) / 2;
  const circumference = 2 * Math.PI * r;
  const length = Math.max(0, Math.min(1, progress)) * circumference;

  return (
    <View style={[styles.ring, { height: size, width: size }]}>
      <Svg height={size} viewBox={`0 0 ${size} ${size}`} width={size}>
        <Circle
          cx={size / 2}
          cy={size / 2}
          fill="none"
          r={r}
          stroke={theme.colors.outlineVariant}
          strokeWidth={stroke}
        />
        {length > 0 ? (
          <Circle
            cx={size / 2}
            cy={size / 2}
            fill="none"
            r={r}
            stroke={color}
            strokeDasharray={`${length} ${circumference - length}`}
            strokeDashoffset={circumference / 4}
            strokeLinecap="round"
            strokeWidth={stroke}
          />
        ) : null}
      </Svg>
      <View pointerEvents="none" style={styles.ringCenter}>
        <Text
          style={[styles.figure, { color }]}
          variant={size > 100 ? 'headlineSmall' : 'labelLarge'}
        >
          {center}
        </Text>
        {sub === undefined ? null : (
          <Text style={{ color: theme.colors.onSurfaceVariant }} variant="labelSmall">
            {sub}
          </Text>
        )}
      </View>
    </View>
  );
}

/** Liquidity: progress toward the minimum share, with what is held and what is missing. */
function LiquidityRing({
  insight,
  size,
  testID,
}: {
  insight: SnapshotInsight;
  size: Size;
  testID: string;
}) {
  const theme = useAppTheme();
  const color = useToneColor(insight);
  const observed = insight.observed;

  if (observed === null) return null;
  const share = formatRatio(observed.value);
  const minimum = thresholdFigure(insight.threshold);
  const target = Number(insight.threshold.value);
  const progress = target > 0 ? Number(observed.value) / target : 1;
  const total = observed.denominatorVnd;
  const held = observed.numeratorVnd;
  /** The minimum in VND is the response's own total at the response's own threshold. */
  const need = total === null ? null : Number(total) * target;
  const gap = need === null || held === null ? null : need - Number(held);
  const compact = (value: number) =>
    formatCompactVnd(fromApiValue(Math.round(value)) as DecimalString);
  /** The verdict is the backend's; the gap is only an illustration of an ATTENTION verdict. */
  const short = insight.status === 'ATTENTION';
  const shownGap = short && gap !== null && gap > 0 ? gap : null;
  const status = short
    ? shownGap === null
      ? `Dưới mức tối thiểu ${minimum}`
      : `Còn thiếu ≈ ${compact(shownGap)} để đạt mức tối thiểu`
    : `Đã đạt mức tối thiểu ${minimum}`;
  const summary = `Thanh khoản bằng ${share} tổng tài sản, mức tối thiểu ${minimum}. ${status}.`;

  if (size === 'sm') {
    return (
      <View style={styles.side}>
        <KeyFigure
          caption="tài sản có thể dùng ngay"
          color={color}
          figure={share}
          reference={status}
          testID={`${testID}-figure`}
        />
        <View accessibilityLabel={summary} accessibilityRole="image" accessible>
          <Ring center={share} color={color} progress={progress} size={68} sub={`/ ${minimum}`} />
        </View>
      </View>
    );
  }

  return (
    <View style={styles.large}>
      <Text variant="labelLarge">Mức thanh khoản tối thiểu · {minimum} tổng tài sản</Text>
      <View style={styles.ringRow}>
        <View
          accessibilityLabel={summary}
          accessibilityRole="image"
          accessible
          testID={`${testID}-ring`}
        >
          <Ring
            center={share}
            color={color}
            progress={progress}
            size={132}
            sub={`tối thiểu ${minimum}`}
          />
        </View>
        <View style={styles.facts}>
          {[
            {
              label: 'Hiện có',
              value: held === null ? 'Không khả dụng' : compact(Number(held)),
              note: `${share} tổng tài sản`,
            },
            {
              label: 'Mức tối thiểu',
              value: need === null ? 'Không khả dụng' : compact(need),
              note: `${minimum} tổng tài sản`,
            },
            short
              ? {
                  label: 'Còn thiếu',
                  value: shownGap === null ? 'Không khả dụng' : `≈ ${compact(shownGap)}`,
                  note: 'để đạt mức tối thiểu',
                }
              : { label: 'Trạng thái', value: 'Đã đạt', note: 'từ mức tối thiểu trở lên' },
          ].map((fact) => (
            <View accessible key={fact.label} style={styles.fact}>
              <Text style={{ color: theme.colors.onSurfaceVariant }} variant="labelMedium">
                {fact.label}
              </Text>
              <Text style={styles.figure} variant="titleMedium">
                {fact.value}
              </Text>
              <Text style={{ color: theme.colors.onSurfaceVariant }} variant="bodySmall">
                {fact.note}
              </Text>
            </View>
          ))}
        </View>
      </View>
      <Text style={{ color: theme.colors.onSurfaceVariant }} variant="bodyMedium">
        Vòng tròn đầy khi tỷ trọng thanh khoản đạt {minimum} tổng tài sản.
      </Text>
    </View>
  );
}

function CalendarTile({
  date,
  label,
  tone,
}: {
  date: IsoDate;
  label: string;
  tone: 'neutral' | 'warning' | 'success';
}) {
  const theme = useAppTheme();
  const [year, month, day] = date.split('-');
  const color =
    tone === 'warning'
      ? theme.colors.warning
      : tone === 'success'
        ? theme.colors.success
        : theme.colors.brandNavy;

  return (
    <View style={[styles.tile, { borderColor: theme.colors.outlineVariant }]}>
      <Text
        style={[styles.tileMonth, { backgroundColor: color, color: theme.colors.surface }]}
        variant="labelSmall"
      >
        THG {Number(month)}/{year}
      </Text>
      <Text style={[styles.figure, { color }]} variant="titleLarge">
        {day}
      </Text>
      <Text
        style={[styles.tileLabel, { color: theme.colors.onSurfaceVariant }]}
        variant="labelSmall"
      >
        {label}
      </Text>
    </View>
  );
}

/** Valuation and rate age: when it was last updated, how often it should be, and how late it is. */
function AgeReminder({
  insight,
  size,
  asOfDate,
  testID,
}: {
  insight: SnapshotInsight;
  size: Size;
  asOfDate: IsoDate | null;
  testID: string;
}) {
  const theme = useAppTheme();
  const observed = insight.observed;

  if (observed === null) return null;
  const days = Number(observed.value);
  const limit = Number(insight.threshold.value);
  const over = days - limit;
  const late = insight.status === 'ATTENTION';
  const what = insight.ruleId === 'STALE_VALUATION' ? 'Định giá' : 'Tỷ giá';
  const start = observed.date;
  const deadline = start === null ? null : addDays(start, limit);
  const line = `${what} ngày ${start === null ? '—' : formatDate(start)} · nên cập nhật mỗi ${limit} ngày`;
  const chip = (
    <StatusIndicator
      label={late ? `Quá hạn ${over} ngày` : 'Còn mới'}
      testID={`${testID}-chip`}
      tone={late ? 'warning' : 'success'}
    />
  );
  const reminder = (
    <View style={styles.reminderBlock}>
      <View style={styles.reminderLine}>
        <Icon
          color={late ? theme.colors.warning : theme.colors.brandNavy}
          size={size === 'lg' ? 28 : 22}
          source={insight.ruleId === 'STALE_VALUATION' ? 'home-outline' : 'swap-horizontal'}
        />
        <View style={styles.flex}>
          <Text variant={size === 'lg' ? 'titleMedium' : 'labelLarge'}>
            {size === 'lg'
              ? late
                ? `Đã đến lúc cập nhật ${what.toLowerCase()}`
                : `${what} vẫn còn mới`
              : `Cập nhật lần cuối ${days} ngày trước`}
          </Text>
          <Text style={{ color: theme.colors.onSurfaceVariant }} variant="bodyMedium">
            {size === 'lg'
              ? `Cập nhật lần cuối ${days} ngày trước · nên cập nhật mỗi ${limit} ngày`
              : line}
          </Text>
        </View>
      </View>
      {chip}
    </View>
  );

  if (size === 'sm' || start === null || deadline === null || asOfDate === null) {
    return <View testID={`${testID}-age`}>{reminder}</View>;
  }

  return (
    <View style={styles.large} testID={`${testID}-age`}>
      {reminder}
      <View
        accessibilityLabel={`${what} ngày ${formatDate(start)}, hạn nên cập nhật ${formatDate(
          deadline,
        )}, hôm nay ${formatDate(asOfDate)}`}
        accessibilityRole="image"
        accessible
        style={styles.tiles}
      >
        <CalendarTile date={start} label="Lần cập nhật" tone="neutral" />
        <Text style={{ color: theme.colors.onSurfaceVariant }}>›</Text>
        <CalendarTile
          date={deadline}
          label="Hạn nên cập nhật"
          tone={late ? 'warning' : 'neutral'}
        />
        <Text style={{ color: theme.colors.onSurfaceVariant }}>›</Text>
        <CalendarTile date={asOfDate} label="Hôm nay" tone={late ? 'warning' : 'success'} />
      </View>
    </View>
  );
}

/** The nearest due date as a calendar tile with its amount and countdown. */
function DueTile({
  insight,
  size,
  asOfDate,
  testID,
}: {
  insight: SnapshotInsight;
  size: Size;
  asOfDate: IsoDate | null;
  testID: string;
}) {
  const theme = useAppTheme();
  const due = nearestDue(insight);

  if (due === null || due.date === null) return null;
  const amount = evidenceAmount(due);
  const countdown = dueCountdown(due.daysUntilDue ?? 0);
  const overdue = due.overdue;
  const window = Number(insight.threshold.value);

  return (
    <View style={styles.large} testID={`${testID}-due`}>
      <View style={styles.reminder}>
        <CalendarTile
          date={due.date}
          label={due.dateKind === 'MATURITY_DATE' ? 'Đáo hạn' : 'Thanh toán'}
          tone={insight.status === 'ATTENTION' ? 'warning' : 'neutral'}
        />
        <View style={styles.flex}>
          <Text style={styles.figure} variant="titleMedium">
            {amount ?? 'Chưa nhập khoản thanh toán định kỳ'}
          </Text>
          <Text style={{ color: theme.colors.onSurfaceVariant }} variant="bodyMedium">
            {due.name ?? 'Công nợ'}
          </Text>
          <Text
            style={{
              color: overdue
                ? theme.colors.error
                : insight.status === 'ATTENTION'
                  ? theme.colors.warning
                  : theme.colors.onSurfaceVariant,
            }}
            testID={`${testID}-countdown`}
            variant="labelLarge"
          >
            {countdown}
          </Text>
        </View>
      </View>
      {size === 'lg' && asOfDate !== null ? (
        <Text style={{ color: theme.colors.onSurfaceVariant }} variant="bodyMedium">
          {insight.status === 'ATTENTION'
            ? `Nằm trong cửa sổ ${window} ngày tới tính từ ngày ${formatDate(asOfDate)}${
                overdue ? ', kể cả mốc đã qua' : ''
              }.`
            : `Ngoài cửa sổ ${window} ngày tới tính từ ngày ${formatDate(asOfDate)}.`}
        </Text>
      ) : null}
    </View>
  );
}

export function InsightVisual({
  insight,
  size,
  asOfDate,
  testID,
}: {
  insight: SnapshotInsight;
  size: Size;
  asOfDate: IsoDate | null;
  testID: string;
}) {
  if (insight.status === 'UNAVAILABLE') return null;

  switch (insight.ruleId) {
    case 'CATEGORY_CONCENTRATION':
    case 'DEBT_TO_ASSET_RATIO':
      return <ShareScale insight={insight} size={size} testID={testID} />;
    case 'LOW_LIQUIDITY_SHARE':
      return <LiquidityRing insight={insight} size={size} testID={testID} />;
    case 'STALE_VALUATION':
    case 'STALE_EXCHANGE_RATE':
      return <AgeReminder asOfDate={asOfDate} insight={insight} size={size} testID={testID} />;
    case 'UPCOMING_LIABILITY_DUE':
      return <DueTile asOfDate={asOfDate} insight={insight} size={size} testID={testID} />;
  }
}

const styles = StyleSheet.create({
  figure: {
    fontVariant: ['tabular-nums'],
  },
  flex: {
    flex: 1,
  },
  keyFigure: {
    flexBasis: 160,
    flexGrow: 1,
    flexShrink: 1,
    gap: 2,
  },
  side: {
    alignItems: 'center',
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.md,
    justifyContent: 'space-between',
  },
  large: {
    gap: spacing.md,
  },
  bands: {
    gap: spacing.xs,
  },
  band: {
    alignItems: 'center',
    borderRadius: radius.card,
    borderWidth: 1,
    flexDirection: 'row',
    gap: spacing.sm,
    paddingHorizontal: spacing.sm,
    paddingVertical: spacing.xs,
  },
  bandSwatch: {
    height: 10,
    width: 10,
  },
  ring: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  ringCenter: {
    alignItems: 'center',
    position: 'absolute',
  },
  ringRow: {
    alignItems: 'center',
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.lg,
  },
  facts: {
    flexBasis: 180,
    flexGrow: 1,
    gap: spacing.sm,
  },
  fact: {
    gap: 2,
  },
  reminderBlock: {
    gap: spacing.sm,
  },
  reminderLine: {
    alignItems: 'flex-start',
    flexDirection: 'row',
    gap: spacing.sm,
  },
  reminder: {
    alignItems: 'center',
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.sm,
  },
  tiles: {
    alignItems: 'center',
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.sm,
  },
  tile: {
    alignItems: 'center',
    borderRadius: radius.card,
    borderWidth: 1,
    minWidth: 76,
    overflow: 'hidden',
    paddingBottom: spacing.xs,
  },
  tileMonth: {
    alignSelf: 'stretch',
    letterSpacing: 0.6,
    paddingVertical: 2,
    textAlign: 'center',
  },
  tileLabel: {
    paddingHorizontal: spacing.xs,
    textAlign: 'center',
  },
});
