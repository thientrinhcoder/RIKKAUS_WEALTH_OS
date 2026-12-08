import { useQueryClient } from '@tanstack/react-query';
import { Link, useRouter } from 'expo-router';
import { useState } from 'react';
import { StyleSheet, View } from 'react-native';
import { Text } from 'react-native-paper';

import { classifyApiError, useApiClient } from '@/api';
import { ActionButton } from '@/components/action';
import { CardShell } from '@/components/data';
import { LoadingState, StatusIndicator, useSnackbar } from '@/components/feedback';
import { useConfirm } from '@/components/overlay';
import { ScreenHeading } from '@/components/shell/screen-heading';
import { UnavailableValue } from '@/components/value';
import {
  AssetLoadFailure,
  DetailRow,
  SectionTitle,
  isUnavailableTarget,
} from '@/features/assets/asset-screen-parts';
import type { DeletionImpact } from '@/features/assets/asset-schema';
import { useExchangeRateQuery } from '@/features/settings/exchange-rate-api';
import { formatMoney, formatRateValue } from '@/money';
import { formatDate, formatTimestamp } from '@/time';
import { sizing, spacing } from '@/ui/tokens';
import { useAppTheme } from '@/ui/theme';

import {
  CATEGORY_LABELS,
  DERIVED_EFFECT_LABELS,
  ENTRY_TYPE_LABELS,
  TIMING_LABELS,
} from './cash-flow-catalog';
import { cadenceLine, signedMoney } from './cash-flow-format';
import { cashFlowListHref } from './cash-flow-list-memory';
import {
  cashFlowKeys,
  fetchCashFlowDeletionImpact,
  forgetDeletedEntry,
  useCashFlowEntryQuery,
  useDeleteCashFlowEntryMutation,
} from './cash-flow-queries';
import { entryConversion, type CashFlowEntry } from './cash-flow-schema';
import { linkOf, useLinkLookup } from './linked-record-picker';
import { RecurrenceSummary } from './recurrence-timeline';

/** The consequence of a delete, read from the deletion-impact preview. */
export function describeEntryDeletion(entry: CashFlowEntry, impact: DeletionImpact): string {
  const name = `${ENTRY_TYPE_LABELS[entry.entryType]} “${CATEGORY_LABELS[entry.category]}” ${formatMoney(
    entry.amount,
    entry.currency,
  )}`;
  const lines = [`${name} sẽ bị xóa khỏi danh mục dòng tiền. Không thể hoàn tác.`];
  const views = impact.derivedEffects.map((effect) => DERIVED_EFFECT_LABELS[effect]);

  if (views.length > 0) lines.push(`Bản ghi sẽ không còn được tính trong ${views.join(', ')}.`);
  lines.push('Tài sản hoặc công nợ liên kết, nếu có, không bị ảnh hưởng.');

  return lines.join('\n');
}

export function CashFlowDetailScreen({ entryId }: { entryId: string }) {
  const router = useRouter();
  const theme = useAppTheme();
  const client = useApiClient();
  const queryClient = useQueryClient();
  const snackbar = useSnackbar();
  const { confirm, dialog } = useConfirm();
  const query = useCashFlowEntryQuery(entryId);
  const rate = useExchangeRateQuery();
  const remove = useDeleteCashFlowEntryMutation(entryId);
  const link = useLinkLookup(query.data === undefined ? null : linkOf(query.data));
  const [deleting, setDeleting] = useState(false);
  const [deleteError, setDeleteError] = useState<string | null>(null);

  const back = () => router.navigate(cashFlowListHref() as never);

  if (query.isPending) {
    return (
      <LoadingState
        accessibilityLabel="Đang mở bản ghi dòng tiền"
        lines={5}
        reservedHeight={320}
        statusLabel="Đang tải"
        testID="cash-flow-detail-loading"
      />
    );
  }

  /** A failed background refetch keeps the loaded detail on screen. */
  if (query.data === undefined) {
    return (
      <AssetLoadFailure
        error={query.error}
        onBackToList={() => router.replace(cashFlowListHref() as never)}
        onRetry={() => void query.refetch()}
        testID="cash-flow-detail"
      />
    );
  }

  const entry = query.data;
  const income = entry.entryType === 'INCOME';
  const conversion = entryConversion(entry, rate.data?.rate ?? null);
  const openEdit = () => router.push(`/cash-flow/entries/${entry.id}/edit`);

  const leaveDeleted = (message: string) => {
    router.replace(cashFlowListHref() as never);
    queryClient.removeQueries({ queryKey: cashFlowKeys.detail(entry.id) });
    snackbar.show({ message });
  };

  const startDelete = async () => {
    setDeleteError(null);
    setDeleting(true);

    try {
      const impact = await fetchCashFlowDeletionImpact(client, entry.id);
      const confirmed = await confirm({
        title: 'Xóa bản ghi dòng tiền?',
        consequence: describeEntryDeletion(entry, impact),
        confirmLabel: 'Xóa bản ghi',
        cancelLabel: 'Hủy',
      });

      if (!confirmed) return;

      await remove.mutateAsync();
      leaveDeleted(
        `Đã xóa ${ENTRY_TYPE_LABELS[entry.entryType].toLowerCase()} “${CATEGORY_LABELS[entry.category]}”.`,
      );
    } catch (error) {
      /** Already gone, deleted elsewhere: leave rather than claim it is still there. */
      if (isUnavailableTarget(error)) {
        forgetDeletedEntry(queryClient, entry.id);
        leaveDeleted('Bản ghi không còn trong danh mục dòng tiền.');
        return;
      }

      const failure = classifyApiError(error);

      setDeleteError(
        [
          'Không thể xóa bản ghi.',
          failure.message,
          'Bản ghi vẫn còn nguyên.',
          failure.referenceLabel,
        ]
          .filter(Boolean)
          .join(' '),
      );
    } finally {
      setDeleting(false);
    }
  };

  return (
    <View style={styles.screen} testID="cash-flow-detail">
      <View style={styles.start}>
        <ActionButton
          icon="arrow-left"
          onPress={back}
          testID="cash-flow-detail-back"
          variant="text"
        >
          Danh mục dòng tiền
        </ActionButton>
      </View>

      <View style={styles.start}>
        <StatusIndicator
          label={ENTRY_TYPE_LABELS[entry.entryType]}
          testID="cash-flow-detail-type"
          tone={income ? 'success' : 'info'}
        />
      </View>
      <ScreenHeading>{CATEGORY_LABELS[entry.category]}</ScreenHeading>

      <CardShell testID="cash-flow-detail-amount">
        <Text style={{ color: theme.colors.onSurfaceVariant }} variant="bodyMedium">
          Số tiền mỗi lần phát sinh
        </Text>
        <Text
          style={[styles.figure, { color: income ? theme.colors.success : theme.colors.error }]}
          testID="cash-flow-detail-amount-value"
          variant="headlineSmall"
        >
          {signedMoney(entry.amount, entry.currency, entry.entryType)}
        </Text>
        <Text testID="cash-flow-detail-cadence" variant="bodyLarge">
          {cadenceLine(entry)}
        </Text>
      </CardShell>

      {entry.recurrence === null ? null : (
        <RecurrenceSummary
          action={
            <ActionButton
              icon="calendar-month-outline"
              onPress={() => router.push(`/cash-flow/entries/${entry.id}/occurrences` as never)}
              testID="cash-flow-detail-occurrences"
              variant="tonal"
            >
              Xem lịch kỳ
            </ActionButton>
          }
          rule={{
            recurrence: entry.recurrence,
            effectiveDate: entry.effectiveDate,
            endDate: entry.endDate,
          }}
          testID="cash-flow-detail-recurrence"
          title="Lịch kỳ"
        />
      )}

      {entry.currency === 'USD' ? (
        <CardShell testID="cash-flow-detail-conversion">
          <SectionTitle>Nguồn và quy đổi</SectionTitle>
          <DetailRow label="Giá trị gốc">{formatMoney(entry.amount, 'USD')}</DetailRow>
          {conversion.status === 'converted' ? (
            <>
              <DetailRow label="Tỷ giá" testID="cash-flow-detail-rate">
                {`${formatRateValue(conversion.rate.usdToVndRate)} VND/USD, hiệu lực ${formatDate(
                  conversion.rate.effectiveDate,
                )}`}
              </DetailRow>
              <DetailRow label="Quy đổi tham khảo" testID="cash-flow-detail-converted">
                {`≈ ${formatMoney(conversion.amount, 'VND')}`}
              </DetailRow>
            </>
          ) : (
            <DetailRow label="Tỷ giá" testID="cash-flow-detail-rate-missing">
              <UnavailableValue reason="Chưa có tỷ giá USD/VND; báo cáo tháng chưa tính khoản này" />
            </DetailRow>
          )}
          <Text style={{ color: theme.colors.onSurfaceVariant }} variant="bodyMedium">
            Bản ghi lưu số USD. Báo cáo tháng quy đổi theo tỷ giá bạn khai báo, giá trị báo cáo bằng
            VND.
          </Text>
        </CardShell>
      ) : null}

      <CardShell testID="cash-flow-detail-fields">
        <SectionTitle>Thông tin bản ghi</SectionTitle>
        <DetailRow label="Loại">{ENTRY_TYPE_LABELS[entry.entryType]}</DetailRow>
        <DetailRow label="Danh mục">{CATEGORY_LABELS[entry.category]}</DetailRow>
        <DetailRow label="Thời điểm">{TIMING_LABELS[entry.timing]}</DetailRow>
        {entry.timing === 'RECURRING' ? (
          <DetailRow label="Ngày kết thúc" testID="cash-flow-detail-end">
            {entry.endDate === null ? 'Chưa có ngày kết thúc' : formatDate(entry.endDate)}
          </DetailRow>
        ) : null}
        <DetailRow label="Liên kết" testID="cash-flow-detail-link">
          {link.state === 'found' ? (
            <Link asChild href={link.href as never}>
              <Text
                accessibilityRole="link"
                style={StyleSheet.flatten([styles.recordLink, { color: theme.colors.primary }])}
                testID="cash-flow-detail-link-target"
                variant="bodyLarge"
              >
                {`${link.kindLabel}: ${link.name}`}
              </Text>
            </Link>
          ) : (
            link.name
          )}
        </DetailRow>
        <DetailRow label="Ghi chú" testID="cash-flow-detail-notes">
          {entry.notes ?? 'Chưa ghi nhận'}
        </DetailRow>
        <DetailRow label="Nguồn">Dữ liệu nhập thủ công</DetailRow>
        {entry.updatedAt === null ? null : (
          <DetailRow label="Cập nhật lần cuối" testID="cash-flow-detail-updated">
            {formatTimestamp(entry.updatedAt)}
          </DetailRow>
        )}
      </CardShell>

      <View style={styles.actions}>
        <ActionButton
          icon="pencil-outline"
          onPress={openEdit}
          testID="cash-flow-detail-edit"
          variant="secondary"
        >
          Sửa bản ghi
        </ActionButton>
        {link.state === 'found' ? (
          <ActionButton
            icon="open-in-new"
            onPress={() => router.push(link.href as never)}
            testID="cash-flow-detail-open-link"
            variant="tonal"
          >
            Mở bản ghi liên kết
          </ActionButton>
        ) : null}
      </View>

      {/* Section 12: the destructive action is separated spatially from ordinary actions. */}
      <View style={[styles.danger, { borderTopColor: theme.colors.outlineVariant }]}>
        {deleteError === null ? null : (
          <Text
            accessibilityLiveRegion="assertive"
            style={{ color: theme.colors.error }}
            testID="cash-flow-detail-delete-error"
            variant="bodyMedium"
          >
            {deleteError}
          </Text>
        )}
        <ActionButton
          loading={deleting}
          onPress={() => void startDelete()}
          testID="cash-flow-detail-delete"
          variant="destructive"
        >
          Xóa bản ghi
        </ActionButton>
      </View>

      {dialog}
    </View>
  );
}

const styles = StyleSheet.create({
  recordLink: {
    textDecorationLine: 'underline',
  },
  screen: {
    gap: spacing.md,
    maxWidth: sizing.contentMaxWidth,
    width: '100%',
  },
  start: {
    alignItems: 'flex-start',
  },
  figure: {
    fontVariant: ['tabular-nums'],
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
