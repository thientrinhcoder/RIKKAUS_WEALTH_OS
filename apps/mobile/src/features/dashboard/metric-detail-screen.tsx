import { useRouter } from 'expo-router';
import { StyleSheet, View } from 'react-native';
import { Text } from 'react-native-paper';

import { CardShell, RecordRow } from '@/components/data';
import { UnavailableTarget } from '@/features/assets/asset-screen-parts';
import { CATEGORY_LABELS, LIQUIDITY_LABELS } from '@/features/assets/asset-catalog';
import { LIABILITY_CATEGORY_LABELS } from '@/features/liabilities/liability-catalog';
import { formatMoney, formatRateLine } from '@/money';
import { formatDate } from '@/time';
import { radius, spacing } from '@/ui/tokens';
import { useAppTheme } from '@/ui/theme';

import {
  CardTitle,
  DrillFrame,
  OVERVIEW_HREF,
  SnapshotLoadError,
  SnapshotLoading,
  SnapshotRefreshFailure,
} from './dashboard-parts';
import {
  METRIC_SOURCES,
  METRIC_TITLES,
  explainMetric,
  isMetricKey,
  type MetricKey,
} from './metric-catalog';
import { useWealthSnapshotQuery } from './snapshot-queries';
import type { SnapshotAsset, SnapshotLiability, WealthSnapshot } from './snapshot-schema';

/** `Chi tiết chỉ số`: the calculation behind one KPI and every record it is summed from. */
export function MetricDetailScreen({ metric }: { metric: string }) {
  const router = useRouter();
  const back = () => router.navigate(OVERVIEW_HREF);

  if (!isMetricKey(metric)) {
    return (
      <DrillFrame onBack={back} testID="metric-detail" title="Chi tiết chỉ số">
        <UnavailableTarget backLabel="Quay lại Tổng quan" onBack={back} testID="metric-detail" />
      </DrillFrame>
    );
  }

  return <MetricDetail metric={metric} onBack={back} />;
}

function MetricDetail({ metric, onBack }: { metric: MetricKey; onBack: () => void }) {
  const query = useWealthSnapshotQuery();

  return (
    <DrillFrame
      description="Giá trị báo cáo dùng VND. Không làm tròn dữ liệu nguồn; tỷ lệ hiển thị một chữ số thập phân."
      onBack={onBack}
      testID="metric-detail"
      title={`Cách tính: ${METRIC_TITLES[metric]}`}
    >
      {query.isError && query.data !== undefined ? (
        <SnapshotRefreshFailure
          error={query.error}
          onRetry={() => void query.refetch()}
          testID="metric-detail-refresh-error"
        />
      ) : null}
      {query.isPending ? (
        <SnapshotLoading testID="metric-detail-loading" />
      ) : query.data === undefined ? (
        <SnapshotLoadError
          error={query.error}
          onRetry={() => void query.refetch()}
          onSafeReturn={onBack}
          testID="metric-detail-error"
        />
      ) : (
        <MetricBody metric={metric} snapshot={query.data} />
      )}
    </DrillFrame>
  );
}

function MetricBody({ metric, snapshot }: { metric: MetricKey; snapshot: WealthSnapshot }) {
  const theme = useAppTheme();
  const router = useRouter();
  const explanation = explainMetric(metric, snapshot);
  const sources = METRIC_SOURCES[metric];
  const assets =
    sources.assets === 'none'
      ? []
      : sources.assets === 'liquid'
        ? snapshot.assets.filter((asset) => asset.liquidity === 'HIGH')
        : snapshot.assets;
  const liabilities = sources.liabilities ? snapshot.liabilities : [];

  return (
    <>
      <CardShell testID="metric-detail-formula">
        <Text style={{ color: theme.colors.onSurfaceVariant }} variant="labelLarge">
          {METRIC_TITLES[metric]}
        </Text>
        <Text
          style={[
            styles.figure,
            {
              color:
                explanation.value === undefined
                  ? theme.colors.onSurfaceVariant
                  : theme.colors.brandNavy,
            },
          ]}
          testID="metric-detail-value"
          variant="displaySmall"
        >
          {explanation.value ?? 'Không khả dụng'}
        </Text>
        <View
          style={[
            styles.formula,
            {
              backgroundColor: theme.colors.surfaceVariant,
              borderLeftColor: theme.colors.brandNavy,
            },
          ]}
        >
          <Text style={styles.figure} testID="metric-detail-calculation" variant="bodyLarge">
            {explanation.formula}
          </Text>
        </View>
        {explanation.unavailableReason === undefined ? null : (
          <Text
            style={{ color: theme.colors.onSurfaceVariant }}
            testID="metric-detail-reason"
            variant="bodyMedium"
          >
            {explanation.unavailableReason}
          </Text>
        )}
        {snapshot.rate === null || sources.assets === 'none' ? null : (
          <Text style={{ color: theme.colors.onSurfaceVariant }} variant="bodyMedium">
            Tài sản USD: {formatRateLine(snapshot.rate)}. Công nợ USD dùng tỷ giá riêng ghi ở từng
            dòng.
          </Text>
        )}
      </CardShell>

      <CardShell testID="metric-detail-sources">
        <CardTitle
          caption={`${assets.length + liabilities.length} bản ghi. Chọn một dòng để mở bản ghi nguồn.`}
        >
          Dữ liệu nguồn
        </CardTitle>
        {assets.length + liabilities.length === 0 ? (
          <Text
            style={{ color: theme.colors.onSurfaceVariant }}
            testID="metric-detail-no-sources"
            variant="bodyMedium"
          >
            Chưa có bản ghi nào đóng góp vào chỉ số này.
          </Text>
        ) : null}
        {assets.map((asset) => (
          <AssetSourceRow
            asset={asset}
            key={asset.id}
            onPress={() => router.push(`/holdings/${asset.id}`)}
            rate={snapshot.rate === null ? null : formatRateLine(snapshot.rate)}
          />
        ))}
        {liabilities.map((liability) => (
          <LiabilitySourceRow
            key={liability.id}
            liability={liability}
            onPress={() => router.push(`/holdings/liabilities/${liability.id}`)}
          />
        ))}
      </CardShell>
    </>
  );
}

function AssetSourceRow({
  asset,
  rate,
  onPress,
}: {
  asset: SnapshotAsset;
  rate: string | null;
  onPress: () => void;
}) {
  const original =
    asset.currency === 'USD' ? `Giá trị gốc ${formatMoney(asset.value, 'USD')}` : undefined;

  return (
    <RecordRow
      category={`Tài sản · ${CATEGORY_LABELS[asset.category]} · Thanh khoản ${LIQUIDITY_LABELS[asset.liquidity]}`}
      date={
        asset.valuationDate === null ? undefined : `Định giá ${formatDate(asset.valuationDate)}`
      }
      onPress={onPress}
      primaryValue={asset.valueVnd === null ? undefined : formatMoney(asset.valueVnd, 'VND')}
      secondaryValue={
        original === undefined
          ? undefined
          : asset.valueVnd === null
            ? `${original} · Chưa có tỷ giá USD/VND để quy đổi`
            : `${original} · ${rate ?? ''}`
      }
      testID={`metric-source-asset-${asset.id}`}
      title={asset.name}
    />
  );
}

function LiabilitySourceRow({
  liability,
  onPress,
}: {
  liability: SnapshotLiability;
  onPress: () => void;
}) {
  const original =
    liability.currency === 'USD'
      ? `Giá trị gốc ${formatMoney(liability.balance, 'USD')}`
      : undefined;

  return (
    <RecordRow
      category={`Công nợ · ${LIABILITY_CATEGORY_LABELS[liability.category]}`}
      date={
        liability.updatedOn === null ? undefined : `Cập nhật ${formatDate(liability.updatedOn)}`
      }
      onPress={onPress}
      primaryValue={
        liability.balanceVnd === null ? undefined : formatMoney(liability.balanceVnd, 'VND')
      }
      secondaryValue={
        original === undefined
          ? undefined
          : liability.rate === null
            ? `${original} · Công nợ chưa có tỷ giá riêng`
            : `${original} · ${formatRateLine(liability.rate)}`
      }
      testID={`metric-source-liability-${liability.id}`}
      title={liability.name}
    />
  );
}

const styles = StyleSheet.create({
  figure: {
    fontVariant: ['tabular-nums'],
  },
  formula: {
    borderLeftWidth: 3,
    borderRadius: radius.card,
    padding: spacing.md,
  },
});
