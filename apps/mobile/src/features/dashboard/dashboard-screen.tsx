import { useRouter } from 'expo-router';
import { useState } from 'react';
import { StyleSheet, View } from 'react-native';
import { Text } from 'react-native-paper';

import { ActionButton } from '@/components/action';
import { CardShell, KpiCard, RecordRow } from '@/components/data';
import { EmptyState, PartialState } from '@/components/feedback';
import { ScreenHeading } from '@/components/shell/screen-heading';
import { CATEGORY_LABELS, LIQUIDITY_LABELS } from '@/features/assets/asset-catalog';
import { sharePercent } from '@/features/assets/asset-totals';
import { AttentionStrip } from '@/features/insights';
import { useLiabilityInsightsQuery } from '@/features/liabilities/liability-queries';
import { formatMoney, fromApiValue, moneyAccessibilityLabel, type DecimalString } from '@/money';
import { formatDate } from '@/time';
import { useBreakpoint } from '@/ui/responsive';
import { sizing, spacing } from '@/ui/tokens';
import { useAppTheme } from '@/ui/theme';

import {
  CardTitle,
  DueRow,
  SnapshotLoadError,
  SnapshotLoading,
  SnapshotRefreshFailure,
} from './dashboard-parts';
import { metricHref, type MetricKey } from './metric-catalog';
import { ChartLegend, CompositionBar, DonutChart, RatioGauge } from './snapshot-charts';
import {
  assetShare,
  categorySlices,
  chartWhole,
  formatCompactVnd,
  formatRatio,
  liquiditySlices,
  nothingConverted,
  ratioPerHundred,
  totalCaption,
  totalText,
  type ChartSlice,
} from './snapshot-model';
import { useWealthSnapshotQuery } from './snapshot-queries';
import { hasNoRecords, type WealthSnapshot } from './snapshot-schema';

export function DashboardScreen() {
  const router = useRouter();
  const theme = useAppTheme();
  const query = useWealthSnapshotQuery();
  const snapshot = query.data;
  const lastUpdate = snapshot?.lastDataUpdate ?? null;

  let body: React.ReactNode;

  if (query.isPending) {
    body = <SnapshotLoading testID="dashboard-loading" />;
  } else if (snapshot === undefined) {
    body = (
      <SnapshotLoadError
        error={query.error}
        onRetry={() => void query.refetch()}
        testID="dashboard-error"
      />
    );
  } else if (hasNoRecords(snapshot)) {
    body = (
      <View style={styles.body}>
        <EmptyState
          actionLabel="Thêm tài sản"
          detail="Thêm tài sản đầu tiên để bắt đầu ảnh chụp. Tài sản ròng, tỷ lệ nợ và biểu đồ xuất hiện khi có dữ liệu; không hiển thị 0 ₫ thay cho dữ liệu chưa có."
          message="Chưa có dữ liệu tài sản"
          onAction={() => router.push('/holdings/new-asset')}
          testID="dashboard-empty"
        />
        <ActionButton
          icon="plus"
          onPress={() => router.push('/holdings/new-liability')}
          testID="dashboard-empty-add-liability"
          variant="secondary"
        >
          Thêm công nợ
        </ActionButton>
      </View>
    );
  } else {
    body = <SnapshotBody snapshot={snapshot} />;
  }

  return (
    <View style={styles.screen} testID="dashboard">
      <View style={styles.heading}>
        <View style={styles.headingCopy}>
          <ScreenHeading>Tổng quan</ScreenHeading>
          {snapshot === undefined ? null : (
            <Text
              style={{ color: theme.colors.onSurfaceVariant }}
              testID="dashboard-last-update"
              variant="bodyMedium"
            >
              {lastUpdate === null
                ? 'Chưa có ngày dữ liệu'
                : `Ngày dữ liệu ${formatDate(lastUpdate)}`}
            </Text>
          )}
        </View>
        {snapshot !== undefined && !hasNoRecords(snapshot) ? (
          <ActionButton
            icon="calendar-check-outline"
            onPress={() => router.push('/overview/freshness')}
            testID="dashboard-freshness"
            variant="secondary"
          >
            Ngày dữ liệu
          </ActionButton>
        ) : null}
      </View>

      {query.isError && snapshot !== undefined ? (
        <SnapshotRefreshFailure
          error={query.error}
          onRetry={() => void query.refetch()}
          testID="dashboard-refresh-error"
        />
      ) : null}

      {body}
    </View>
  );
}

function SnapshotBody({ snapshot }: { snapshot: WealthSnapshot }) {
  const router = useRouter();
  const wide = useBreakpoint() !== 'phone';
  const openMetric = (metric: MetricKey) => router.push(metricHref(metric) as never);
  const ratio = snapshot.debtToAssetRatio;
  const noAssets = snapshot.totalAssets.count === 0;
  /**
   * The settings rate converts assets only; a USD liability is converted at its own rate. The
   * completion path goes where the missing rate is actually entered.
   */
  const liabilityWithoutRate = snapshot.liabilities.find(
    (liability) => liability.currency === 'USD' && liability.rate === null,
  );
  const rateFix =
    snapshot.totalAssets.excluded > 0 || liabilityWithoutRate === undefined
      ? { label: 'Thiết lập tỷ giá', href: '/settings/exchange-rate' }
      : {
          label: 'Bổ sung tỷ giá công nợ',
          href: `/holdings/liabilities/${liabilityWithoutRate.id}/edit`,
        };

  return (
    <View style={styles.body}>
      <NetWorthHero onExplain={() => openMetric('net')} snapshot={snapshot} />

      {snapshot.complete ? null : (
        <PartialState
          available={`Đã biết ${formatMoney(snapshot.totalAssets.known, 'VND')} tài sản và ${formatMoney(
            snapshot.totalLiabilities.known,
            'VND',
          )} công nợ đã quy đổi.`}
          completionLabel={rateFix.label}
          impact="Tài sản ròng và tỷ lệ nợ / tài sản: Không khả dụng. Biểu đồ chỉ dùng phần đã quy đổi."
          missing={`${snapshot.totalAssets.excluded + snapshot.totalLiabilities.excluded} bản ghi USD chưa có tỷ giá USD/VND nên bị loại khỏi tổng.`}
          onComplete={() => router.push(rateFix.href as never)}
          testID="dashboard-partial"
        />
      )}

      <AttentionStrip />

      <View style={[styles.kpis, wide && styles.kpisWide]}>
        {(
          [
            {
              key: 'assets',
              label: 'Tổng tài sản',
              value: totalText(snapshot.totalAssets),
              caption: totalCaption(snapshot.totalAssets),
            },
            {
              key: 'liabilities',
              label: 'Tổng công nợ',
              value: totalText(snapshot.totalLiabilities),
              caption: totalCaption(snapshot.totalLiabilities),
            },
            {
              key: 'ratio',
              label: 'Nợ / tài sản',
              value: ratio === null ? undefined : formatRatio(ratio),
              caption:
                ratio !== null
                  ? 'Tổng công nợ ÷ tổng tài sản'
                  : noAssets
                    ? 'Chưa có tài sản để tính'
                    : 'Thiếu tỷ giá để tính',
            },
            {
              key: 'liquid',
              label: 'Tài sản thanh khoản cao',
              value: totalText(snapshot.liquidAssets),
              caption: totalCaption(
                snapshot.liquidAssets,
                'Tài sản được phân loại thanh khoản Cao',
              ),
            },
          ] satisfies { key: MetricKey; label: string; value?: string; caption: string }[]
        ).map((kpi) => (
          <View key={kpi.key} style={wide ? styles.kpiWide : undefined}>
            <KpiCard
              caption={kpi.caption}
              label={kpi.label}
              onPress={() => openMetric(kpi.key)}
              testID={`dashboard-kpi-${kpi.key}`}
              value={kpi.value}
            />
          </View>
        ))}
      </View>

      <View style={styles.actions}>
        <ActionButton
          icon="plus"
          onPress={() => router.push('/holdings/new-asset')}
          testID="dashboard-action-asset"
          variant="primary"
        >
          Thêm tài sản
        </ActionButton>
        <ActionButton
          icon="plus"
          onPress={() => router.push('/holdings/new-liability')}
          testID="dashboard-action-liability"
          variant="secondary"
        >
          Thêm công nợ
        </ActionButton>
        <ActionButton
          icon="calendar-check-outline"
          onPress={() => router.push('/overview/freshness')}
          testID="dashboard-action-freshness"
          variant="secondary"
        >
          Kiểm tra độ mới
        </ActionButton>
      </View>

      {noAssets ? (
        <EmptyState
          actionLabel="Thêm tài sản"
          detail="Phân bổ, thanh khoản và năm tài sản lớn nhất xuất hiện khi có tài sản."
          message="Chưa có tài sản"
          onAction={() => router.push('/holdings/new-asset')}
          testID="dashboard-no-assets"
        />
      ) : (
        <>
          <AllocationCard snapshot={snapshot} />
          <LiquidityCard snapshot={snapshot} />
          <LargestAssetsCard snapshot={snapshot} />
        </>
      )}

      <DuesCard snapshot={snapshot} />
    </View>
  );
}

function NetWorthHero({
  snapshot,
  onExplain,
}: {
  snapshot: WealthSnapshot;
  onExplain: () => void;
}) {
  const theme = useAppTheme();
  const insights = useLiabilityInsightsQuery();
  const { netWorth, debtToAssetRatio: ratio, totalAssets, totalLiabilities } = snapshot;
  const threshold = insights.data?.maxDebtToAssetRatio ?? null;
  const ratioNumber = ratio === null ? null : Number(ratio);
  /** The backend's verdict on its own threshold; the client does not judge the ratio itself. */
  const verdict = insights.data?.debtToAssetRatio ?? null;
  const within = ratio === null || verdict === null ? null : !verdict.attention;
  /** Both figures are the backend's; a negative net worth has no share to print. */
  const netShare =
    netWorth === null || totalAssets.amount === null || netWorth.startsWith('-')
      ? null
      : sharePercent(netWorth, totalAssets.amount);
  const thresholdValue = fromApiValue(threshold);
  const thresholdText = thresholdValue === null ? null : formatRatio(thresholdValue);
  const per = ratio === null ? null : ratioPerHundred(ratio);

  return (
    <CardShell testID="dashboard-hero">
      <Text style={[styles.eyebrow, { color: theme.colors.onSurfaceVariant }]} variant="labelSmall">
        Tài sản ròng hiện tại
      </Text>
      <Text
        accessibilityLabel={`Tài sản ròng: ${
          netWorth === null ? 'Không khả dụng' : moneyAccessibilityLabel(netWorth, 'VND')
        }`}
        style={[
          styles.figure,
          { color: netWorth === null ? theme.colors.onSurfaceVariant : theme.colors.brandNavy },
        ]}
        testID="dashboard-net-worth"
        variant="displaySmall"
      >
        {netWorth === null ? 'Không khả dụng' : formatMoney(netWorth, 'VND')}
      </Text>
      <Text
        style={{ color: theme.colors.onSurfaceVariant }}
        testID="dashboard-net-worth-formula"
        variant="bodyMedium"
      >
        {netWorth === null
          ? 'Thiếu tỷ giá cho ít nhất một bản ghi USD, nên tài sản ròng chưa tính được.'
          : `${
              totalAssets.count === 0
                ? 'Chưa có tài sản'
                : `${formatMoney(totalAssets.amount as DecimalString, 'VND')} tài sản`
            } − ${
              totalLiabilities.count === 0
                ? 'chưa có công nợ'
                : `${formatMoney(totalLiabilities.amount as DecimalString, 'VND')} công nợ`
            }`}
      </Text>

      {ratio === null ? null : (
        <View style={styles.heroBlock}>
          <CompositionBar debtFraction={Number(ratio)} testID="dashboard-composition" />
          <View style={styles.compositionLegend}>
            <View accessible style={styles.compositionItem} testID="dashboard-composition-debt">
              <View style={styles.swatchLine}>
                <View style={[styles.swatch, { backgroundColor: theme.colors.error }]} />
                <Text style={{ color: theme.colors.onSurfaceVariant }} variant="labelSmall">
                  Công nợ
                </Text>
              </View>
              <Text style={[styles.figure, { color: theme.colors.error }]} variant="titleMedium">
                {formatRatio(ratio)}
              </Text>
              <Text style={styles.figure} variant="bodyMedium">
                {formatMoney(totalLiabilities.amount as DecimalString, 'VND')}
              </Text>
            </View>
            <View accessible style={styles.compositionItem} testID="dashboard-composition-net">
              <View style={styles.swatchLine}>
                <View style={[styles.swatch, { backgroundColor: theme.colors.brandNavy }]} />
                <Text style={{ color: theme.colors.onSurfaceVariant }} variant="labelSmall">
                  Tài sản ròng
                </Text>
              </View>
              <Text
                style={[styles.figure, { color: theme.colors.brandNavy }]}
                variant="titleMedium"
              >
                {netShare ?? 'Âm'}
              </Text>
              <Text style={styles.figure} variant="bodyMedium">
                {formatMoney(netWorth as DecimalString, 'VND')}
              </Text>
            </View>
          </View>
        </View>
      )}

      {ratio === null || ratioNumber === null ? null : (
        <View
          style={[
            styles.heroBlock,
            styles.gaugeBlock,
            { borderTopColor: theme.colors.outlineVariant },
          ]}
        >
          <RatioGauge
            fraction={ratioNumber}
            label={formatRatio(ratio)}
            statusLabel={within === null ? undefined : within ? 'An toàn' : 'Cần chú ý'}
            summary={`Nợ trên tài sản ${formatRatio(ratio)}${
              thresholdText === null || within === null
                ? ''
                : within
                  ? `, trong vùng an toàn 0–${thresholdText} theo ngưỡng tham chiếu của hệ thống`
                  : `, vượt ngưỡng tham chiếu ${thresholdText} của hệ thống`
            }.`}
            testID="dashboard-ratio-gauge"
            threshold={threshold}
            tone={within === null ? 'neutral' : within ? 'within' : 'beyond'}
          />
          <Text style={styles.centerText} testID="dashboard-ratio-reading" variant="bodyMedium">
            {`Mức an toàn công nợ: cứ 100 đồng tài sản có ${
              per === 'chưa tới 1' ? per : `khoảng ${per}`
            } đồng là nợ`}
            {thresholdText === null || within === null
              ? insights.isPending
                ? '.'
                : '. Chưa tải được ngưỡng tham chiếu của hệ thống.'
              : within
                ? `, nằm trong vùng an toàn 0–${thresholdText} theo ngưỡng tham chiếu của hệ thống.`
                : `, vượt ngưỡng tham chiếu ${thresholdText} của hệ thống.`}
          </Text>
        </View>
      )}

      <ActionButton onPress={onExplain} testID="dashboard-explain" variant="text">
        Cách tính và dữ liệu nguồn
      </ActionButton>
    </CardShell>
  );
}

function sliceSummary(
  title: string,
  snapshot: WealthSnapshot,
  slices: readonly ChartSlice[],
): string {
  const whole = chartWhole(snapshot.totalAssets);
  const lead =
    snapshot.totalAssets.amount === null
      ? `${title}, chỉ phần đã quy đổi ${formatMoney(whole, 'VND')}, chưa gồm ${snapshot.totalAssets.excluded} tài sản USD thiếu tỷ giá`
      : `${title} ${formatMoney(whole, 'VND')}`;

  return `${lead}: ${slices
    .map(
      (slice) =>
        `${slice.label} ${formatMoney(slice.amount, 'VND')}${slice.share === null ? '' : `, ${slice.share}`}`,
    )
    .join('; ')}.`;
}

/** No asset could be converted: guidance instead of an empty ring (section 10). */
function NoConvertedAssets({ testID }: { testID: string }) {
  const router = useRouter();
  const theme = useAppTheme();

  return (
    <View style={styles.body} testID={testID}>
      <Text style={{ color: theme.colors.onSurfaceVariant }} variant="bodyMedium">
        Chưa quy đổi được tài sản nào sang VND: các tài sản USD cần tỷ giá USD/VND. Biểu đồ hiển thị
        khi có tỷ giá.
      </Text>
      <ActionButton onPress={() => router.push('/settings/exchange-rate')} variant="secondary">
        Thiết lập tỷ giá
      </ActionButton>
    </View>
  );
}

function ChartCenter({ amount, caption }: { amount: DecimalString; caption: string }) {
  const theme = useAppTheme();

  return (
    <>
      <Text
        style={[styles.figure, styles.centerText, { color: theme.colors.brandNavy }]}
        variant="titleMedium"
      >
        {formatCompactVnd(amount)}
      </Text>
      <Text
        style={[styles.centerText, { color: theme.colors.onSurfaceVariant }]}
        variant="labelSmall"
      >
        {caption}
      </Text>
    </>
  );
}

function AllocationCard({ snapshot }: { snapshot: WealthSnapshot }) {
  const theme = useAppTheme();
  const [showTable, setShowTable] = useState(false);
  const slices = categorySlices(snapshot);
  const whole = chartWhole(snapshot.totalAssets);

  return (
    <CardShell testID="dashboard-allocation">
      <CardTitle
        caption={
          snapshot.byCategory.length > 5
            ? 'Bốn nhóm lớn nhất và Khác. Giá trị và tỷ trọng ghi trực tiếp bên dưới.'
            : 'Theo danh mục tài sản. Giá trị và tỷ trọng ghi trực tiếp bên dưới.'
        }
      >
        Phân bổ tài sản
      </CardTitle>
      {nothingConverted(snapshot) ? (
        <NoConvertedAssets testID="dashboard-allocation-unavailable" />
      ) : (
        <>
          <DonutChart
            center={
              <ChartCenter
                amount={whole}
                caption={snapshot.totalAssets.amount === null ? 'đã quy đổi' : 'tổng tài sản'}
              />
            }
            slices={slices}
            summary={sliceSummary('Phân bổ', snapshot, slices)}
            testID="dashboard-allocation-chart"
          />
          <ChartLegend slices={slices} testID="dashboard-allocation-legend" />
        </>
      )}
      <ActionButton
        icon={showTable ? 'chevron-up' : 'table'}
        onPress={() => setShowTable((value) => !value)}
        testID="dashboard-allocation-table-toggle"
        variant="text"
      >
        {showTable ? 'Ẩn bảng dữ liệu phân bổ' : 'Xem bảng dữ liệu phân bổ'}
      </ActionButton>
      {showTable ? (
        <View testID="dashboard-allocation-table">
          {snapshot.byCategory.map((row) => (
            <View
              accessible
              key={row.key}
              style={[styles.tableRow, { borderBottomColor: theme.colors.outlineVariant }]}
              testID={`dashboard-allocation-row-${row.key}`}
            >
              <Text style={styles.tableName} variant="bodyMedium">
                {CATEGORY_LABELS[row.key]} · {row.count} bản ghi
              </Text>
              <Text style={styles.figure} variant="labelLarge">
                {row.amount === null
                  ? `Không khả dụng · đã biết ${formatMoney(row.known, 'VND')}`
                  : `${formatMoney(row.amount, 'VND')} · ${assetShare(row.amount, snapshot) ?? '—'}`}
              </Text>
            </View>
          ))}
        </View>
      ) : null}
    </CardShell>
  );
}

function LiquidityCard({ snapshot }: { snapshot: WealthSnapshot }) {
  const theme = useAppTheme();
  const slices = liquiditySlices(snapshot);
  const whole = chartWhole(snapshot.totalAssets);

  return (
    <CardShell testID="dashboard-liquidity">
      <CardTitle caption="Tài sản được phân loại “Thanh khoản cao” so với phần còn lại.">
        Thanh khoản
      </CardTitle>
      {nothingConverted(snapshot) ? (
        <NoConvertedAssets testID="dashboard-liquidity-unavailable" />
      ) : (
        <>
          <DonutChart
            center={
              <ChartCenter
                amount={whole}
                caption={snapshot.totalAssets.amount === null ? 'đã quy đổi' : 'tổng tài sản'}
              />
            }
            slices={slices}
            summary={sliceSummary('Thanh khoản của tổng tài sản', snapshot, slices)}
            testID="dashboard-liquidity-chart"
          />
          <ChartLegend slices={slices} testID="dashboard-liquidity-legend" />
        </>
      )}
      <View testID="dashboard-liquidity-levels">
        {snapshot.byLiquidity.map((row) => (
          <View
            accessible
            key={row.key}
            style={[styles.tableRow, { borderBottomColor: theme.colors.outlineVariant }]}
            testID={`dashboard-liquidity-row-${row.key}`}
          >
            <Text style={styles.tableName} variant="bodyMedium">
              Thanh khoản {LIQUIDITY_LABELS[row.key]} · {row.count} bản ghi
            </Text>
            <Text style={styles.figure} variant="labelLarge">
              {row.amount === null
                ? `Không khả dụng · đã biết ${formatMoney(row.known, 'VND')}`
                : formatMoney(row.amount, 'VND')}
            </Text>
          </View>
        ))}
      </View>
    </CardShell>
  );
}

function LargestAssetsCard({ snapshot }: { snapshot: WealthSnapshot }) {
  const router = useRouter();
  const theme = useAppTheme();

  return (
    <CardShell testID="dashboard-largest">
      <CardTitle
        caption={
          snapshot.largestExcluded > 0
            ? `${snapshot.largestExcluded} tài sản USD chưa xếp hạng vì thiếu tỷ giá.`
            : undefined
        }
      >
        Năm tài sản lớn nhất
      </CardTitle>
      {snapshot.largest.length === 0 ? (
        <Text
          style={{ color: theme.colors.onSurfaceVariant }}
          testID="dashboard-largest-empty"
          variant="bodyMedium"
        >
          Chưa xếp hạng được tài sản nào: các tài sản USD cần tỷ giá USD/VND để quy đổi.
        </Text>
      ) : null}
      {snapshot.largest.map((asset) => {
        const share = assetShare(asset.valueVnd, snapshot);

        return (
          <RecordRow
            category={CATEGORY_LABELS[asset.category]}
            date={
              asset.valuationDate === null
                ? undefined
                : `Định giá ${formatDate(asset.valuationDate)}`
            }
            key={asset.assetId}
            onPress={() => router.push(`/holdings/${asset.assetId}`)}
            primaryValue={formatMoney(asset.valueVnd, 'VND')}
            secondaryValue={share === null ? undefined : `${share} tổng tài sản`}
            testID={`dashboard-largest-${asset.assetId}`}
            title={asset.name}
          />
        );
      })}
    </CardShell>
  );
}

function DuesCard({ snapshot }: { snapshot: WealthSnapshot }) {
  const router = useRouter();
  const theme = useAppTheme();

  return (
    <CardShell testID="dashboard-dues">
      <CardTitle
        caption={`Kỳ thanh toán và ngày đáo hạn trong ${snapshot.dueWindowDays} ngày tới, kể cả mốc đã qua.`}
      >
        Nghĩa vụ sắp tới
      </CardTitle>
      {snapshot.dues.length === 0 ? (
        <Text
          style={{ color: theme.colors.onSurfaceVariant }}
          testID="dashboard-dues-empty"
          variant="bodyMedium"
        >
          {snapshot.totalLiabilities.count === 0
            ? 'Chưa có công nợ.'
            : `Không có kỳ thanh toán hoặc ngày đáo hạn nào trong ${snapshot.dueWindowDays} ngày tới.`}
        </Text>
      ) : (
        snapshot.dues.map((due) => (
          <DueRow
            due={due}
            key={`${due.liabilityId}-${due.kind}`}
            onPress={() => router.push(`/overview/dues/${due.liabilityId}`)}
            testID={`dashboard-due-${due.liabilityId}-${due.kind}`}
          />
        ))
      )}
    </CardShell>
  );
}

const styles = StyleSheet.create({
  screen: {
    gap: spacing.md,
    maxWidth: sizing.contentMaxWidth,
    paddingBottom: spacing.lg,
    width: '100%',
  },
  heading: {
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
  body: {
    gap: spacing.md,
  },
  eyebrow: {
    letterSpacing: 1.5,
    textTransform: 'uppercase',
  },
  figure: {
    fontVariant: ['tabular-nums'],
  },
  heroBlock: {
    gap: spacing.sm,
  },
  gaugeBlock: {
    borderTopWidth: 1,
    paddingTop: spacing.md,
  },
  compositionLegend: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.sm,
  },
  compositionItem: {
    flexBasis: 140,
    flexGrow: 1,
    gap: 2,
  },
  swatchLine: {
    alignItems: 'center',
    flexDirection: 'row',
    gap: spacing.xs,
  },
  swatch: {
    height: 10,
    width: 10,
  },
  centerText: {
    textAlign: 'center',
  },
  kpis: {
    gap: spacing.md,
  },
  kpisWide: {
    flexDirection: 'row',
    flexWrap: 'wrap',
  },
  kpiWide: {
    flexBasis: 300,
    flexGrow: 1,
  },
  actions: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.sm,
  },
  tableRow: {
    borderBottomWidth: 1,
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.sm,
    justifyContent: 'space-between',
    paddingVertical: spacing.sm,
  },
  tableName: {
    flexBasis: 160,
    flexGrow: 1,
  },
});
