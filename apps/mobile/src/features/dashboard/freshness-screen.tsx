import { useRouter } from 'expo-router';
import { Text } from 'react-native-paper';

import { ActionButton } from '@/components/action';
import { CardShell, RecordRow } from '@/components/data';
import { formatExchangeRate, formatRateEffective } from '@/money';
import { formatDate } from '@/time';
import { useAppTheme } from '@/ui/theme';

import {
  CardTitle,
  DrillFrame,
  OVERVIEW_HREF,
  SnapshotLoadError,
  SnapshotLoading,
  SnapshotRefreshFailure,
} from './dashboard-parts';
import { useWealthSnapshotQuery } from './snapshot-queries';
import type { SnapshotSourceDate, WealthSnapshot } from './snapshot-schema';

const SOURCE_LABELS: Record<SnapshotSourceDate['type'], { kind: string; date: string }> = {
  ASSET: { kind: 'Tài sản', date: 'Định giá' },
  LIABILITY: { kind: 'Công nợ', date: 'Cập nhật' },
  EXCHANGE_RATE: { kind: 'Tỷ giá USD/VND', date: 'Hiệu lực' },
};

/**
 * `Độ mới dữ liệu`: the dashboard's date is the newest contributing source; every source keeps its
 * own absolute date. The client makes no stale judgement here: that is the insights' rule (#67).
 */
export function FreshnessScreen() {
  const router = useRouter();
  const query = useWealthSnapshotQuery();
  const back = () => router.navigate(OVERVIEW_HREF);

  return (
    <DrillFrame
      description="Mỗi nguồn giữ ngày tuyệt đối riêng của nó."
      onBack={back}
      testID="freshness"
      title="Độ mới dữ liệu"
    >
      {query.isError && query.data !== undefined ? (
        <SnapshotRefreshFailure
          error={query.error}
          onRetry={() => void query.refetch()}
          testID="freshness-refresh-error"
        />
      ) : null}
      {query.isPending ? (
        <SnapshotLoading testID="freshness-loading" />
      ) : query.data === undefined ? (
        <SnapshotLoadError
          error={query.error}
          onRetry={() => void query.refetch()}
          onSafeReturn={back}
          testID="freshness-error"
        />
      ) : (
        <FreshnessBody snapshot={query.data} />
      )}
    </DrillFrame>
  );
}

function FreshnessBody({ snapshot }: { snapshot: WealthSnapshot }) {
  const theme = useAppTheme();
  const router = useRouter();
  const usdAssets = snapshot.assets.filter((asset) => asset.currency === 'USD').length;

  const open = (source: SnapshotSourceDate) => {
    if (source.type === 'ASSET' && source.id !== null) router.push(`/holdings/${source.id}`);
    else if (source.type === 'LIABILITY' && source.id !== null)
      router.push(`/holdings/liabilities/${source.id}`);
    else router.push('/settings/exchange-rate');
  };

  return (
    <>
      <CardShell testID="freshness-summary">
        <CardTitle>Ngày của dashboard</CardTitle>
        <Text testID="freshness-last-update" variant="bodyLarge">
          {snapshot.lastDataUpdate === null
            ? 'Chưa có nguồn dữ liệu nào.'
            : `Ngày của dashboard là ngày nguồn đóng góp mới nhất: ${formatDate(snapshot.lastDataUpdate)}.`}
        </Text>
      </CardShell>

      <CardShell testID="freshness-rate">
        <CardTitle>Tỷ giá do người dùng nhập</CardTitle>
        {snapshot.rate === null ? (
          <Text
            style={{ color: theme.colors.onSurfaceVariant }}
            testID="freshness-rate-missing"
            variant="bodyMedium"
          >
            Chưa khai báo tỷ giá USD/VND.
            {usdAssets > 0 ? ` ${usdAssets} tài sản USD chưa quy đổi được.` : ''}
          </Text>
        ) : (
          <>
            <Text testID="freshness-rate-value" variant="bodyLarge">
              {formatExchangeRate(snapshot.rate)}
            </Text>
            <Text style={{ color: theme.colors.onSurfaceVariant }} variant="bodyMedium">
              {formatRateEffective(snapshot.rate)} · áp dụng cho {usdAssets} tài sản USD. Công nợ
              USD dùng tỷ giá riêng.
            </Text>
          </>
        )}
        <ActionButton
          onPress={() => router.push('/settings/exchange-rate')}
          testID="freshness-open-rate"
          variant="secondary"
        >
          Mở cài đặt tỷ giá
        </ActionButton>
      </CardShell>

      <CardShell testID="freshness-sources">
        <CardTitle caption="Mới nhất trước. Chọn một dòng để mở nguồn và thêm định giá hoặc cập nhật.">
          Ngày của từng nguồn
        </CardTitle>
        {snapshot.sourceDates.map((source, index) => {
          const labels = SOURCE_LABELS[source.type];

          return (
            <RecordRow
              category={labels.kind}
              date={source.date === null ? undefined : `${labels.date} ${formatDate(source.date)}`}
              key={`${source.type}-${source.id ?? 'rate'}-${index}`}
              onPress={() => open(source)}
              primaryValue={source.date === null ? undefined : formatDate(source.date)}
              testID={`freshness-source-${source.type}-${source.id ?? 'rate'}`}
              title={source.name ?? labels.kind}
            />
          );
        })}
      </CardShell>
    </>
  );
}
