import { useRouter } from 'expo-router';
import { StyleSheet, View } from 'react-native';
import { Text } from 'react-native-paper';

import { classifyApiError } from '@/api';
import { ActionButton } from '@/components/action';
import { CardShell } from '@/components/data';
import { LoadingState, StatusIndicator, type StatusTone } from '@/components/feedback';
import { ScreenHeading } from '@/components/shell/screen-heading';
import { MoneyText } from '@/components/value';
import { convertToReporting, formatExchangeRate, formatMoney, type Conversion } from '@/money';
import { formatDate } from '@/time';
import { sizing, spacing } from '@/ui/tokens';
import { useAppTheme } from '@/ui/theme';

import { useAssetQuery, useAssetValuationsQuery } from './asset-queries';
import type { ValuationRecord } from './asset-schema';
import { AssetLoadFailure } from './asset-screen-parts';

/** How many records the asset detail shows before `Xem tất cả`. */
export const RECENT_VALUATION_COUNT = 3;

export const RATE_NOT_RECORDED = 'Lần định giá này chưa ghi tỷ giá USD/VND đã dùng';

export const valuationHistoryHref = (assetId: string) => `/holdings/${assetId}/valuations`;
export const valuationRecordHref = (assetId: string, valuationId: string) =>
  `/holdings/${assetId}/valuations/${valuationId}`;
export const newValuationHref = (assetId: string, correctsValuationId?: string) =>
  correctsValuationId === undefined
    ? `/holdings/${assetId}/valuations/new`
    : `/holdings/${assetId}/valuations/new?corrects=${correctsValuationId}`;

/** A record converted at the rate it was recorded with, never today's settings rate. */
export function recordConversion(record: ValuationRecord): Conversion {
  return convertToReporting(record.value, record.currency, record.rate);
}

export function formatConversion(conversion: Conversion): string | null {
  return conversion.status === 'unavailable' ? null : formatMoney(conversion.amount, 'VND');
}

export const recordDate = (record: ValuationRecord) =>
  record.effectiveDate === null ? 'Chưa ghi ngày' : formatDate(record.effectiveDate);

export interface ValuationStatus {
  tone: StatusTone;
  label: string;
}

/**
 * What a record is to its history. `current` comes from the contract; the client never infers it
 * from the order of the list.
 */
export function valuationStatus(
  record: ValuationRecord,
  history: readonly ValuationRecord[],
): ValuationStatus {
  if (record.current) return { tone: 'success', label: 'Hiện tại' };
  if (record.correctsValuationId !== null) return { tone: 'warning', label: 'Bản ghi điều chỉnh' };
  if (history.some((other) => other.correctsValuationId === record.id)) {
    return { tone: 'info', label: 'Bản gốc vẫn giữ' };
  }
  return { tone: 'info', label: 'Lịch sử' };
}

/**
 * One record: date and status, the reporting value with the original amount beside it, then the
 * rate it was recorded at. A USD record without a rate shows why there is no VND value, never 0.
 */
export function ValuationRow({
  record,
  history,
  onPress,
  testID,
}: {
  record: ValuationRecord;
  history: readonly ValuationRecord[];
  onPress: () => void;
  testID: string;
}) {
  const theme = useAppTheme();
  const status = valuationStatus(record, history);
  const conversion = recordConversion(record);
  const reported = formatConversion(conversion);
  const original = formatMoney(record.value, record.currency);
  const date = recordDate(record);
  const rateLine =
    record.currency === 'VND'
      ? 'Nhập trực tiếp bằng VND'
      : record.rate === null
        ? 'Chưa ghi tỷ giá'
        : `Tỷ giá ${formatExchangeRate(record.rate)} · ngày ${formatDate(record.rate.effectiveDate)}`;

  return (
    <CardShell
      accessibilityLabel={[
        `Định giá ngày ${date}`,
        status.label,
        reported ?? 'Giá trị báo cáo không khả dụng',
        record.currency === 'VND' ? null : `giá trị gốc ${original}`,
        rateLine,
        record.note === null
          ? null
          : `${record.correctsValuationId === null ? 'Ghi chú' : 'Lý do điều chỉnh'}: ${record.note}`,
      ]
        .filter(Boolean)
        .join(', ')}
      onPress={onPress}
      testID={testID}
    >
      <View style={styles.rowTop}>
        <Text variant="titleSmall">{date}</Text>
        <StatusIndicator label={status.label} testID={`${testID}-status`} tone={status.tone} />
      </View>
      <View style={styles.rowValue}>
        {/* Shrinks so the unavailable reason wraps inside the card at 360px. */}
        <View style={styles.figureCell}>
          <MoneyText
            amount={conversion.status === 'unavailable' ? null : conversion.amount}
            currency="VND"
            testID={`${testID}-reported`}
            unavailableReason={RATE_NOT_RECORDED}
            variant="bodyLarge"
          />
        </View>
        {record.currency === 'VND' ? null : (
          <MoneyText amount={record.value} currency={record.currency} tone="secondary" variant="bodyMedium" />
        )}
      </View>
      <Text style={{ color: theme.colors.onSurfaceVariant }} testID={`${testID}-rate`} variant="bodyMedium">
        {rateLine}
      </Text>
      {record.note === null ? null : (
        <Text numberOfLines={2} style={{ color: theme.colors.onSurfaceVariant }} variant="bodyMedium">
          {record.note}
        </Text>
      )}
    </CardShell>
  );
}

/** The history failed to load: say what failed, that nothing changed, and offer a retry. */
function HistoryLoadError({ error, onRetry, testID }: { error: unknown; onRetry: () => void; testID: string }) {
  const theme = useAppTheme();
  const failure = classifyApiError(error);

  return (
    <View accessibilityLiveRegion="assertive" style={styles.inlineError} testID={testID}>
      <Text style={{ color: theme.colors.error }} variant="bodyMedium">
        {['Không tải được lịch sử định giá.', failure.message, 'Không có bản ghi nào bị thay đổi.', failure.referenceLabel]
          .filter(Boolean)
          .join(' ')}
      </Text>
      <ActionButton onPress={onRetry} testID={`${testID}-retry`} variant="secondary">
        Thử lại
      </ActionButton>
    </View>
  );
}

/**
 * The asset detail's `Lịch sử gần đây`: the newest records and the way to the full history. An
 * asset always has at least its first record, so a single record is the initial state, not empty.
 */
export function RecentValuations({ assetId }: { assetId: string }) {
  const router = useRouter();
  const theme = useAppTheme();
  const valuations = useAssetValuationsQuery(assetId);

  const header = (
    <View style={styles.sectionHead}>
      <Text accessibilityRole="header" variant="titleMedium">
        Lịch sử gần đây
      </Text>
      {valuations.data === undefined ? null : (
        <ActionButton
          onPress={() => router.push(valuationHistoryHref(assetId) as never)}
          testID="valuation-recent-all"
          variant="text"
        >
          {`Xem tất cả (${valuations.data.length})`}
        </ActionButton>
      )}
    </View>
  );

  if (valuations.isPending) {
    return (
      <View style={styles.section} testID="valuation-recent">
        {header}
        <LoadingState
          accessibilityLabel="Đang tải lịch sử định giá"
          lines={3}
          reservedHeight={240}
          testID="valuation-recent-loading"
        />
      </View>
    );
  }

  if (valuations.data === undefined) {
    return (
      <View style={styles.section} testID="valuation-recent">
        {header}
        <HistoryLoadError
          error={valuations.error}
          onRetry={() => void valuations.refetch()}
          testID="valuation-recent-error"
        />
      </View>
    );
  }

  const history = valuations.data;

  return (
    <View style={styles.section} testID="valuation-recent">
      {header}
      {history.length === 1 ? (
        <Text style={{ color: theme.colors.onSurfaceVariant }} testID="valuation-recent-initial" variant="bodyMedium">
          Đây là định giá ban đầu. Khi giá trị thay đổi, thêm định giá mới; bản ghi này vẫn được giữ.
        </Text>
      ) : (
        <Text style={{ color: theme.colors.onSurfaceVariant }} variant="bodyMedium">
          Giá trị mới được thêm vào lịch sử, không ghi đè bản ghi cũ.
        </Text>
      )}
      {history.slice(0, RECENT_VALUATION_COUNT).map((record) => (
        <ValuationRow
          history={history}
          key={record.id}
          onPress={() => router.push(valuationRecordHref(assetId, record.id) as never)}
          record={record}
          testID={`valuation-recent-${record.id}`}
        />
      ))}
    </View>
  );
}

/** `/holdings/[assetId]/valuations`: every record, newest first, as the contract orders them. */
export function ValuationHistoryScreen({ assetId }: { assetId: string }) {
  const router = useRouter();
  const theme = useAppTheme();
  const asset = useAssetQuery(assetId);
  const valuations = useAssetValuationsQuery(assetId, asset.data !== undefined);

  const toDetail = () => router.navigate(`/holdings/${assetId}` as never);
  const toList = () => router.replace('/holdings');

  if (asset.isPending) {
    return (
      <LoadingState
        accessibilityLabel="Đang mở lịch sử định giá"
        lines={5}
        reservedHeight={480}
        statusLabel="Đang tải"
        testID="valuation-history-loading"
      />
    );
  }

  if (asset.data === undefined) {
    return (
      <AssetLoadFailure
        error={asset.error}
        onBackToList={toList}
        onRetry={() => void asset.refetch()}
        testID="valuation-history"
      />
    );
  }

  const history = valuations.data;

  return (
    <View style={styles.screen} testID="valuation-history">
      <View style={styles.screenHead}>
        <ActionButton icon="arrow-left" onPress={toDetail} testID="valuation-history-back" variant="text">
          Quay lại tài sản
        </ActionButton>
        <ActionButton
          icon="plus"
          onPress={() => router.push(newValuationHref(assetId) as never)}
          testID="valuation-history-add"
          variant="tonal"
        >
          Thêm định giá
        </ActionButton>
      </View>

      <Text style={{ color: theme.colors.onSurfaceVariant }} variant="bodyMedium">
        {asset.data.name}
      </Text>
      <ScreenHeading>Lịch sử định giá</ScreenHeading>
      <Text style={{ color: theme.colors.onSurfaceVariant }} variant="bodyMedium">
        Mỗi lần định giá được giữ lại và không thể sửa hay xóa. Bản ghi “Hiện tại” là nguồn của giá trị
        tài sản; điều chỉnh tạo thêm một bản ghi mới.
      </Text>

      {valuations.isPending ? (
        <LoadingState
          accessibilityLabel="Đang tải lịch sử định giá"
          lines={5}
          reservedHeight={480}
          statusLabel="Đang tải"
          testID="valuation-history-list-loading"
        />
      ) : history === undefined ? (
        <HistoryLoadError
          error={valuations.error}
          onRetry={() => void valuations.refetch()}
          testID="valuation-history-error"
        />
      ) : (
        <>
          <Text testID="valuation-history-count" variant="labelLarge">
            {`${history.length} bản ghi`}
          </Text>
          {history.map((record) => (
            <ValuationRow
              history={history}
              key={record.id}
              onPress={() => router.push(valuationRecordHref(assetId, record.id) as never)}
              record={record}
              testID={`valuation-row-${record.id}`}
            />
          ))}
        </>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  screen: {
    gap: spacing.md,
    maxWidth: sizing.contentMaxWidth,
    width: '100%',
  },
  screenHead: {
    alignItems: 'center',
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.sm,
    justifyContent: 'space-between',
  },
  section: {
    gap: spacing.sm,
  },
  sectionHead: {
    alignItems: 'center',
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.sm,
    justifyContent: 'space-between',
  },
  rowTop: {
    alignItems: 'center',
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.sm,
    justifyContent: 'space-between',
  },
  rowValue: {
    alignItems: 'baseline',
    columnGap: spacing.sm,
    flexDirection: 'row',
    flexWrap: 'wrap',
    marginTop: spacing.xs,
  },
  figureCell: {
    flexShrink: 1,
    minWidth: 0,
  },
  inlineError: {
    alignItems: 'flex-start',
    gap: spacing.sm,
  },
});
