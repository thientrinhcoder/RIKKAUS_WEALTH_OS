import { useQueryClient } from '@tanstack/react-query';
import { useRouter } from 'expo-router';
import { useState } from 'react';
import { StyleSheet, View } from 'react-native';
import { Text } from 'react-native-paper';

import { classifyApiError, useApiClient } from '@/api';
import { ActionButton } from '@/components/action';
import { CardShell } from '@/components/data';
import { LoadingState, useSnackbar } from '@/components/feedback';
import { useConfirm } from '@/components/overlay';
import { ScreenHeading } from '@/components/shell/screen-heading';
import { ConvertedMoney, DateText, MoneyText, UnavailableValue } from '@/components/value';
import {
  convertToReporting,
  formatExchangeRate,
  formatMoney,
  type Conversion,
} from '@/money';
import { formatDate } from '@/time';
import { sizing, spacing } from '@/ui/tokens';
import { useAppTheme } from '@/ui/theme';

import {
  CATEGORY_LABELS,
  LIQUIDITY_LABELS,
  LINKED_RECORD_LABELS,
  groupOf,
  visibleOptionalFields,
  type OptionalField,
} from './asset-catalog';
import {
  assetKeys,
  fetchDeletionImpact,
  forgetDeletedAsset,
  isLinkedRecordsError,
  useAssetQuery,
  useAssetValuationsQuery,
  useDeleteAssetMutation,
} from './asset-queries';
import type { Asset, DeletionImpact, ValuationRecord } from './asset-schema';
import { listHref } from './asset-list-memory';
import { AssetTypeDetailsCard } from './asset-type-details-card';
import { RecentValuations, newValuationHref } from './valuation-history';
import {
  AssetLoadFailure,
  DetailRow,
  SectionTitle,
  isUnavailableTarget,
} from './asset-screen-parts';

/**
 * The consequence of a delete, in the user's words for their own records. Read from the
 * deletion-impact preview so the dialog names what will actually change, not a generic warning.
 */
export function describeDeletion(asset: Asset, impact: DeletionImpact): string {
  const lines = [`“${asset.name}” sẽ bị xóa khỏi danh mục tài sản. Không thể hoàn tác.`];

  for (const effect of impact.linkedEffects) {
    if (effect.recordType === 'ASSET_VALUATION' && effect.effect === 'DELETED') {
      lines.push(`${effect.count} ${LINKED_RECORD_LABELS.ASSET_VALUATION} của tài sản này cũng bị xóa.`);
    } else if (effect.recordType === 'LIABILITY') {
      const names = effect.records.map((record) => record.label ?? 'Khoản nợ không tên').join(', ');
      lines.push(`${effect.count} khoản nợ sẽ không còn tài sản đảm bảo này: ${names}.`);
    } else if (effect.recordType === 'CASH_FLOW_ENTRY') {
      const names = effect.records
        .map((record) => record.label ?? 'Khoản dòng tiền không có ghi chú')
        .join(', ');
      lines.push(`${effect.count} khoản dòng tiền sẽ bị gỡ liên kết với tài sản này: ${names}.`);
    }
  }

  if (impact.confirmationRequired) {
    lines.push('Các bản ghi liên kết vẫn được giữ, chỉ bỏ liên kết.');
  }

  return lines.join('\n');
}

function currentConversion(asset: Asset, current: ValuationRecord | undefined): Conversion {
  /**
   * The detail traces the value to the rate the user applied when recording it — the current
   * valuation record's snapshot — not to whatever the settings rate is today.
   */
  return convertToReporting(asset.currentValue, asset.currency, current?.rate ?? null);
}

export function AssetDetailScreen({ assetId }: { assetId: string }) {
  const router = useRouter();
  const theme = useAppTheme();
  const client = useApiClient();
  const queryClient = useQueryClient();
  const snackbar = useSnackbar();
  const { confirm, dialog } = useConfirm();
  const query = useAssetQuery(assetId);
  const valuations = useAssetValuationsQuery(assetId, query.isSuccess);
  const remove = useDeleteAssetMutation(assetId);
  const [deleting, setDeleting] = useState(false);
  const [deleteError, setDeleteError] = useState<string | null>(null);

  const backToList = () => router.replace('/holdings');
  /** Back to the list the user last looked at, with its search and filters. */
  const back = () => router.navigate(listHref() as never);

  if (query.isPending) {
    return (
      <LoadingState
        accessibilityLabel="Đang mở tài sản"
        lines={5}
        reservedHeight={320}
        statusLabel="Đang tải"
        testID="asset-detail-loading"
      />
    );
  }

  /** A failed background refetch keeps the loaded detail on screen. */
  if (query.data === undefined) {
    return (
      <AssetLoadFailure
        error={query.error}
        onBackToList={backToList}
        onRetry={() => void query.refetch()}
        testID="asset-detail"
      />
    );
  }

  const asset = query.data;
  const current = valuations.data?.find((record) => record.current);
  const conversion = currentConversion(asset, current);
  const group = groupOf(asset.category);

  const startDelete = async () => {
    setDeleteError(null);
    setDeleting(true);

    try {
      let impact = await fetchDeletionImpact(client, asset.id);
      let confirmed = await confirm({
        title: 'Xóa tài sản này?',
        consequence: describeDeletion(asset, impact),
        confirmLabel: 'Xóa tài sản',
        cancelLabel: 'Hủy',
      });

      while (confirmed) {
        try {
          await remove.mutateAsync({ confirm: impact.confirmationRequired });
          break;
        } catch (error) {
          /** The links changed after the preview: show the current consequence and ask again. */
          if (!isLinkedRecordsError(error)) throw error;
          impact = await fetchDeletionImpact(client, asset.id);
          confirmed = await confirm({
            title: 'Liên kết đã thay đổi',
            consequence: describeDeletion(asset, impact),
            confirmLabel: 'Vẫn xóa tài sản',
            cancelLabel: 'Hủy',
          });
        }
      }

      if (!confirmed) return;

      router.replace(listHref() as never);
      queryClient.removeQueries({ queryKey: assetKeys.detail(asset.id) });
      snackbar.show({ message: `Đã xóa tài sản “${asset.name}”.` });
    } catch (error) {
      /** Already gone, deleted elsewhere: leave rather than claim it is still there. */
      if (isUnavailableTarget(error)) {
        forgetDeletedAsset(queryClient, asset.id);
        router.replace(listHref() as never);
        queryClient.removeQueries({ queryKey: assetKeys.detail(asset.id) });
        snackbar.show({ message: `Tài sản “${asset.name}” không còn trong danh mục.` });
        return;
      }

      const failure = classifyApiError(error);

      setDeleteError(
        [
          'Không thể xóa tài sản.',
          failure.message,
          'Tài sản vẫn còn nguyên.',
          failure.referenceLabel,
        ]
          .filter(Boolean)
          .join(' '),
      );
    } finally {
      setDeleting(false);
    }
  };

  const optional = (value: string | null) => value ?? 'Chưa ghi nhận';
  /**
   * The optional common fields this category offers, as the form shows them, plus any holding a
   * stored value: an unrecorded purchase price is not listed for cash.
   */
  const stored: Record<OptionalField, string | null> = {
    purchaseValue: asset.purchaseValue,
    purchaseDate: asset.purchaseDate,
    institution: asset.institution,
    notes: asset.notes,
  };
  const shown = new Set(visibleOptionalFields(asset.category, (field) => stored[field] !== null));

  return (
    <View style={styles.screen} testID="asset-detail">
      <View style={styles.back}>
        <ActionButton icon="arrow-left" onPress={back} testID="asset-detail-back" variant="text">
          Danh mục tài sản
        </ActionButton>
      </View>

      <Text style={{ color: theme.colors.onSurfaceVariant }} variant="bodyMedium">
        {group.label} · {CATEGORY_LABELS[asset.category]}
      </Text>
      <ScreenHeading>{asset.name}</ScreenHeading>

      <CardShell testID="asset-detail-value">
        <Text style={{ color: theme.colors.onSurfaceVariant }} variant="bodyMedium">
          Giá trị báo cáo
        </Text>
        <ConvertedMoney conversion={conversion} testID="asset-detail-converted" variant="titleLarge" />
        <DateText date={asset.valuationDate} prefix="Ngày định giá" />
        <View style={styles.primaryAction}>
          <ActionButton
            icon="plus"
            onPress={() => router.push(newValuationHref(asset.id) as never)}
            testID="asset-detail-add-valuation"
            variant="primary"
          >
            Thêm định giá
          </ActionButton>
        </View>
      </CardShell>

      <CardShell testID="asset-detail-trace">
        <SectionTitle>Dấu vết định giá</SectionTitle>
        <DetailRow label="Giá trị gốc" testID="asset-trace-original">
          <MoneyText amount={asset.currentValue} currency={asset.currency} variant="bodyLarge" />
        </DetailRow>

        {asset.currency === 'USD' ? (
          valuations.isPending ? (
            <LoadingState
              accessibilityLabel="Đang tải tỷ giá của lần định giá"
              lines={2}
              reservedHeight={88}
            />
          ) : valuations.isError ? (
            <View style={styles.inlineError}>
              <Text style={{ color: theme.colors.error }} variant="bodyMedium">
                Không tải được tỷ giá của lần định giá hiện tại.
              </Text>
              <ActionButton
                onPress={() => void valuations.refetch()}
                testID="asset-trace-retry"
                variant="secondary"
              >
                Thử lại
              </ActionButton>
            </View>
          ) : current?.rate ? (
            <>
              <DetailRow label="Tỷ giá" testID="asset-trace-rate">
                {formatExchangeRate(current.rate)}
              </DetailRow>
              <DetailRow label="Ngày tỷ giá" testID="asset-trace-rate-date">
                {formatDate(current.rate.effectiveDate)}
              </DetailRow>
            </>
          ) : (
            <DetailRow label="Tỷ giá" testID="asset-trace-rate-missing">
              <UnavailableValue reason="Lần định giá này chưa ghi tỷ giá USD/VND đã dùng" />
            </DetailRow>
          )
        ) : (
          <DetailRow label="Tỷ giá" testID="asset-trace-rate-vnd">
            Nhập trực tiếp bằng VND
          </DetailRow>
        )}

        <DetailRow label="Giá trị báo cáo" testID="asset-trace-reported">
          {conversion.status === 'unavailable' ? (
            <UnavailableValue reason="Chưa có tỷ giá để quy đổi" />
          ) : (
            formatMoney(conversion.amount, 'VND')
          )}
        </DetailRow>
        <DetailRow label="Ngày định giá" testID="asset-trace-valuation-date">
          {asset.valuationDate === null ? 'Chưa ghi nhận' : formatDate(asset.valuationDate)}
        </DetailRow>
        <DetailRow label="Thanh khoản" testID="asset-trace-liquidity">
          {LIQUIDITY_LABELS[asset.liquidity]}
        </DetailRow>
        <DetailRow label="Nguồn">Người dùng nhập thủ công</DetailRow>
      </CardShell>

      <CardShell testID="asset-detail-metadata">
        <SectionTitle>Thông tin chung</SectionTitle>
        {shown.has('institution') ? (
          <DetailRow label="Tổ chức hoặc nơi lưu giữ" testID="asset-meta-institution">
            {optional(asset.institution)}
          </DetailRow>
        ) : null}
        {shown.has('purchaseValue') ? (
          <DetailRow label="Giá mua hoặc giá vốn" testID="asset-meta-purchase-value">
            {asset.purchaseValue === null
              ? 'Chưa ghi nhận'
              : formatMoney(asset.purchaseValue, asset.currency)}
          </DetailRow>
        ) : null}
        {shown.has('purchaseDate') ? (
          <DetailRow label="Ngày mua" testID="asset-meta-purchase-date">
            {asset.purchaseDate === null ? 'Chưa ghi nhận' : formatDate(asset.purchaseDate)}
          </DetailRow>
        ) : null}
        {shown.has('notes') ? (
          <DetailRow label="Ghi chú" testID="asset-meta-notes">
            {optional(asset.notes)}
          </DetailRow>
        ) : null}
      </CardShell>

      <AssetTypeDetailsCard asset={asset} />

      <RecentValuations assetId={asset.id} />

      <View style={styles.actions}>
        <ActionButton
          icon="pencil-outline"
          onPress={() => router.push(`/holdings/${asset.id}/edit`)}
          testID="asset-detail-edit"
          variant="secondary"
        >
          Sửa thông tin
        </ActionButton>
      </View>

      {/* Section 12: the destructive action is separated spatially from ordinary actions. */}
      <View style={[styles.danger, { borderTopColor: theme.colors.outlineVariant }]}>
        {deleteError === null ? null : (
          <Text
            accessibilityLiveRegion="assertive"
            style={{ color: theme.colors.error }}
            testID="asset-detail-delete-error"
            variant="bodyMedium"
          >
            {deleteError}
          </Text>
        )}
        <ActionButton
          loading={deleting}
          onPress={() => void startDelete()}
          testID="asset-detail-delete"
          variant="destructive"
        >
          Xóa tài sản
        </ActionButton>
      </View>

      {dialog}
    </View>
  );
}

const styles = StyleSheet.create({
  screen: {
    gap: spacing.md,
    maxWidth: sizing.contentMaxWidth,
    width: '100%',
  },
  back: {
    alignItems: 'flex-start',
  },
  primaryAction: {
    alignItems: 'flex-start',
    marginTop: spacing.sm,
  },
  inlineError: {
    alignItems: 'flex-start',
    gap: spacing.sm,
  },
  actions: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.sm,
  },
  danger: {
    alignItems: 'flex-start',
    borderTopWidth: 1,
    gap: spacing.sm,
    marginTop: spacing.lg,
    paddingTop: spacing.lg,
  },
});
