import { useRouter } from 'expo-router';
import { StyleSheet, View } from 'react-native';
import { Text } from 'react-native-paper';

import { classifyApiError } from '@/api';
import { ActionButton } from '@/components/action';
import { CardShell } from '@/components/data';
import { ErrorState, LoadingState, StatusIndicator } from '@/components/feedback';
import { ScreenHeading } from '@/components/shell/screen-heading';
import { MoneyText } from '@/components/value';
import { formatExchangeRate, formatMoney } from '@/money';
import { formatDate, formatTimestamp } from '@/time';
import { sizing, spacing } from '@/ui/tokens';
import { useAppTheme } from '@/ui/theme';

import { useAssetQuery, useAssetValuationsQuery } from './asset-queries';
import { AssetLoadFailure, DetailRow, SectionTitle, UnavailableTarget } from './asset-screen-parts';
import {
  RATE_NOT_RECORDED,
  newValuationHref,
  recordConversion,
  recordDate,
  valuationHistoryHref,
  valuationRecordHref,
  valuationStatus,
} from './valuation-history';

/**
 * `/holdings/[assetId]/valuations/[valuationId]`: one record exactly as it was recorded. It is read
 * from the history the detail already loads, so a record of another asset, or of another user's
 * asset, is simply not found and shows the same non-enumerating message.
 */
export function ValuationRecordScreen({ assetId, valuationId }: { assetId: string; valuationId: string }) {
  const router = useRouter();
  const theme = useAppTheme();
  const asset = useAssetQuery(assetId);
  const valuations = useAssetValuationsQuery(assetId, asset.data !== undefined);

  const toList = () => router.replace('/holdings');
  const toHistory = () => router.navigate(valuationHistoryHref(assetId) as never);

  if (asset.isPending || (asset.data !== undefined && valuations.isPending)) {
    return (
      <LoadingState
        accessibilityLabel="Đang mở bản ghi định giá"
        lines={5}
        reservedHeight={420}
        statusLabel="Đang tải"
        testID="valuation-record-loading"
      />
    );
  }

  if (asset.data === undefined) {
    return (
      <AssetLoadFailure
        error={asset.error}
        onBackToList={toList}
        onRetry={() => void asset.refetch()}
        testID="valuation-record"
      />
    );
  }

  if (valuations.data === undefined) {
    const failure = classifyApiError(valuations.error);

    return (
      <ErrorState
        message="Không tải được bản ghi định giá"
        onRetry={() => void valuations.refetch()}
        onSafeReturn={() => router.navigate(`/holdings/${assetId}` as never)}
        preserved={[failure.message, 'Không có bản ghi nào bị thay đổi.', failure.referenceLabel]
          .filter(Boolean)
          .join(' ')}
        retryLabel="Thử lại"
        safeReturnLabel="Quay lại tài sản"
        testID="valuation-record-error"
        variant={failure.variant}
      />
    );
  }

  const history = valuations.data;
  const record = history.find((entry) => entry.id === valuationId);

  if (record === undefined) {
    return (
      <UnavailableTarget backLabel="Quay lại lịch sử định giá" onBack={toHistory} testID="valuation-record" />
    );
  }

  const status = valuationStatus(record, history);
  const conversion = recordConversion(record);
  const original = history.find((entry) => entry.id === record.correctsValuationId);
  const corrections = history.filter((entry) => entry.correctsValuationId === record.id);
  const date = recordDate(record);

  return (
    <View style={styles.screen} testID="valuation-record">
      <View style={styles.screenHead}>
        <ActionButton icon="arrow-left" onPress={toHistory} testID="valuation-record-back" variant="text">
          Lịch sử định giá
        </ActionButton>
        <StatusIndicator label={status.label} testID="valuation-record-status" tone={status.tone} />
      </View>

      <Text style={{ color: theme.colors.onSurfaceVariant }} variant="bodyMedium">
        {asset.data.name} · Chi tiết bản ghi
      </Text>
      <ScreenHeading>{`Định giá ngày ${date}`}</ScreenHeading>

      <CardShell testID="valuation-record-trace">
        <Text style={{ color: theme.colors.onSurfaceVariant }} variant="bodyMedium">
          Giá trị báo cáo
        </Text>
        <MoneyText
          amount={conversion.status === 'unavailable' ? null : conversion.amount}
          currency="VND"
          testID="valuation-record-reported"
          unavailableReason={RATE_NOT_RECORDED}
          variant="titleLarge"
        />
        <DetailRow label="Giá trị gốc" testID="valuation-record-original">
          {formatMoney(record.value, record.currency)}
        </DetailRow>
        <DetailRow label="Ngày hiệu lực" testID="valuation-record-date">
          {date}
        </DetailRow>
        {record.currency === 'VND' ? (
          <DetailRow label="Tỷ giá" testID="valuation-record-rate-vnd">
            Nhập trực tiếp bằng VND
          </DetailRow>
        ) : (
          <>
            <DetailRow label="Tỷ giá đã dùng" testID="valuation-record-rate">
              {record.rate === null ? 'Chưa ghi nhận' : formatExchangeRate(record.rate)}
            </DetailRow>
            <DetailRow label="Ngày tỷ giá" testID="valuation-record-rate-date">
              {record.rate === null ? 'Chưa ghi nhận' : formatDate(record.rate.effectiveDate)}
            </DetailRow>
          </>
        )}
        <DetailRow
          label={record.correctsValuationId === null ? 'Ghi chú' : 'Lý do điều chỉnh'}
          testID="valuation-record-note"
        >
          {record.note ?? 'Không có ghi chú'}
        </DetailRow>
        <DetailRow label="Thời điểm ghi nhận" testID="valuation-record-recorded-at">
          {record.recordedAt === null ? 'Chưa ghi nhận' : formatTimestamp(record.recordedAt)}
        </DetailRow>
      </CardShell>

      {original === undefined && corrections.length === 0 ? null : (
        <CardShell testID="valuation-record-links">
          <SectionTitle>Liên kết điều chỉnh</SectionTitle>
          {original === undefined ? null : (
            <View style={styles.link}>
              <Text variant="bodyMedium">Bản ghi này điều chỉnh bản ghi gốc. Bản gốc vẫn đọc được.</Text>
              <ActionButton
                onPress={() => router.push(valuationRecordHref(assetId, original.id) as never)}
                testID="valuation-record-original-link"
                variant="text"
              >
                {`Xem bản gốc ngày ${recordDate(original)}`}
              </ActionButton>
            </View>
          )}
          {corrections.map((correction) => (
            <View key={correction.id} style={styles.link}>
              <Text variant="bodyMedium">Bản ghi này đã được điều chỉnh. Nội dung trên được giữ nguyên.</Text>
              <ActionButton
                onPress={() => router.push(valuationRecordHref(assetId, correction.id) as never)}
                testID={`valuation-record-correction-${correction.id}`}
                variant="text"
              >
                {`Xem bản điều chỉnh ghi lúc ${
                  correction.recordedAt === null ? recordDate(correction) : formatTimestamp(correction.recordedAt)
                }`}
              </ActionButton>
            </View>
          ))}
        </CardShell>
      )}

      <CardShell testID="valuation-record-correct">
        <StatusIndicator label="Điều chỉnh sẽ tạo bản ghi mới" tone="warning" />
        <Text style={{ color: theme.colors.onSurfaceVariant }} variant="bodyMedium">
          Bản ghi đã lưu không thể sửa hay xóa. Nếu giá trị, ngày hoặc tỷ giá ở đây sai, ghi nhận một bản
          điều chỉnh kèm lý do; bản ghi này vẫn đọc được.
        </Text>
        <View style={styles.actions}>
          <ActionButton
            onPress={() => router.push(newValuationHref(assetId, record.id) as never)}
            testID="valuation-record-correct-action"
            variant="tonal"
          >
            Ghi nhận điều chỉnh
          </ActionButton>
        </View>
      </CardShell>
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
  link: {
    alignItems: 'flex-start',
    gap: spacing.xs,
  },
  actions: {
    alignItems: 'flex-start',
    marginTop: spacing.sm,
  },
});
