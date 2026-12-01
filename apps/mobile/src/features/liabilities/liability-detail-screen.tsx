import { useQueryClient } from '@tanstack/react-query';
import { useRouter } from 'expo-router';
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
import { formatDecimal, formatExchangeRate, formatMoney } from '@/money';
import { formatDate, todayInProductZone } from '@/time';
import { sizing, spacing } from '@/ui/tokens';
import { useAppTheme } from '@/ui/theme';

import { collateralName, useOwnedAssets } from './collateral-picker';
import {
  FREQUENCY_LABELS,
  LIABILITY_CATEGORY_LABELS,
  LINKED_ENTRY_LABEL,
  allowsNotApplicable,
} from './liability-catalog';
import { liabilityListHref } from './liability-list-memory';
import {
  fetchLiabilityDeletionImpact,
  forgetDeletedLiability,
  isLinkedRecordsError,
  liabilityKeys,
  useDeleteLiabilityMutation,
  useLiabilityInsightsQuery,
  useLiabilityQuery,
} from './liability-queries';
import { balanceInVnd, formatUsdConversion, type Liability } from './liability-schema';
import { cueExplanation, scheduleCue } from './liability-status';

/** The consequence of a delete, read from the deletion-impact preview. */
export function describeLiabilityDeletion(liability: Liability, impact: DeletionImpact): string {
  const lines = [`“${liability.name}” sẽ bị xóa khỏi danh mục công nợ. Không thể hoàn tác.`];

  for (const effect of impact.linkedEffects) {
    if (effect.recordType === 'CASH_FLOW_ENTRY') {
      const names = effect.records
        .map((record) => record.label ?? 'Khoản dòng tiền không có ghi chú')
        .join(', ');
      lines.push(
        `${effect.count} ${LINKED_ENTRY_LABEL} sẽ bị gỡ liên kết với công nợ này: ${names}.`,
      );
    }
  }

  lines.push('Tài sản bảo đảm, nếu có, không bị ảnh hưởng.');
  if (impact.confirmationRequired)
    lines.push('Các bản ghi liên kết vẫn được giữ, chỉ bỏ liên kết.');

  return lines.join('\n');
}

export function LiabilityDetailScreen({ liabilityId }: { liabilityId: string }) {
  const router = useRouter();
  const theme = useAppTheme();
  const client = useApiClient();
  const queryClient = useQueryClient();
  const snackbar = useSnackbar();
  const { confirm, dialog } = useConfirm();
  const query = useLiabilityQuery(liabilityId);
  const insights = useLiabilityInsightsQuery();
  const owned = useOwnedAssets();
  const remove = useDeleteLiabilityMutation(liabilityId);
  const [deleting, setDeleting] = useState(false);
  const [deleteError, setDeleteError] = useState<string | null>(null);

  const back = () => router.navigate(liabilityListHref() as never);
  const backToList = () => router.replace('/holdings/liabilities');

  if (query.isPending) {
    return (
      <LoadingState
        accessibilityLabel="Đang mở công nợ"
        lines={5}
        reservedHeight={320}
        statusLabel="Đang tải"
        testID="liability-detail-loading"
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
        testID="liability-detail"
      />
    );
  }

  const liability = query.data;
  const today = todayInProductZone();
  const cue = scheduleCue(liability, today, insights.data?.dueWindowDays ?? null);
  const explanation = cueExplanation(cue, today);
  const notApplicable = allowsNotApplicable(liability.category);
  const vnd = balanceInVnd(liability);
  const usd = liability.currency === 'USD';
  const collateral = collateralName(liability.collateralAssetId, owned);
  const openEdit = () => router.push(`/holdings/liabilities/${liability.id}/edit`);

  const startDelete = async () => {
    setDeleteError(null);
    setDeleting(true);

    try {
      let impact = await fetchLiabilityDeletionImpact(client, liability.id);
      let confirmed = await confirm({
        title: 'Xóa công nợ này?',
        consequence: describeLiabilityDeletion(liability, impact),
        confirmLabel: 'Xóa công nợ',
        cancelLabel: 'Hủy',
      });

      while (confirmed) {
        try {
          await remove.mutateAsync({ confirm: impact.confirmationRequired });
          break;
        } catch (error) {
          /** The links changed after the preview: show the current consequence and ask again. */
          if (!isLinkedRecordsError(error)) throw error;
          impact = await fetchLiabilityDeletionImpact(client, liability.id);
          confirmed = await confirm({
            title: 'Liên kết đã thay đổi',
            consequence: describeLiabilityDeletion(liability, impact),
            confirmLabel: 'Vẫn xóa công nợ',
            cancelLabel: 'Hủy',
          });
        }
      }

      if (!confirmed) return;

      router.replace(liabilityListHref() as never);
      queryClient.removeQueries({ queryKey: liabilityKeys.detail(liability.id) });
      snackbar.show({ message: `Đã xóa công nợ “${liability.name}”.` });
    } catch (error) {
      /** Already gone, deleted elsewhere: leave rather than claim it is still there. */
      if (isUnavailableTarget(error)) {
        forgetDeletedLiability(queryClient, liability.id);
        router.replace(liabilityListHref() as never);
        queryClient.removeQueries({ queryKey: liabilityKeys.detail(liability.id) });
        snackbar.show({ message: `Công nợ “${liability.name}” không còn trong danh mục.` });
        return;
      }

      const failure = classifyApiError(error);

      setDeleteError(
        [
          'Không thể xóa công nợ.',
          failure.message,
          'Công nợ vẫn còn nguyên.',
          failure.referenceLabel,
        ]
          .filter(Boolean)
          .join(' '),
      );
    } finally {
      setDeleting(false);
    }
  };

  const recurring =
    liability.recurringPaymentAmount === null
      ? notApplicable
        ? 'Không có khoản thanh toán định kỳ cố định'
        : 'Chưa có khoản thanh toán định kỳ'
      : `${formatMoney(liability.recurringPaymentAmount, liability.currency)}${
          liability.recurringPaymentFrequency === null
            ? ''
            : `, ${FREQUENCY_LABELS[liability.recurringPaymentFrequency].toLowerCase()}`
        }`;

  return (
    <View style={styles.screen} testID="liability-detail">
      <View style={styles.back}>
        <ActionButton
          icon="arrow-left"
          onPress={back}
          testID="liability-detail-back"
          variant="text"
        >
          Danh mục công nợ
        </ActionButton>
      </View>

      <Text style={{ color: theme.colors.onSurfaceVariant }} variant="bodyMedium">
        {LIABILITY_CATEGORY_LABELS[liability.category]}
      </Text>
      <ScreenHeading>{liability.name}</ScreenHeading>

      <CardShell testID="liability-detail-balance">
        <Text style={{ color: theme.colors.onSurfaceVariant }} variant="bodyMedium">
          Dư nợ hiện tại
        </Text>
        {vnd === null ? (
          <UnavailableValue reason="Chưa có tỷ giá riêng để quy đổi" />
        ) : (
          <Text style={styles.figure} testID="liability-detail-balance-value" variant="titleLarge">
            {formatMoney(vnd, 'VND')}
          </Text>
        )}
        {usd ? (
          <Text style={{ color: theme.colors.onSurfaceVariant }} variant="bodyMedium">
            Giá trị gốc: {formatMoney(liability.outstandingBalance, 'USD')}
          </Text>
        ) : null}
      </CardShell>

      <View style={styles.pair}>
        <View style={styles.pairItem}>
          <CardShell testID="liability-detail-next-payment">
            <SectionTitle>Thanh toán tiếp theo</SectionTitle>
            <Text style={styles.figure} variant="titleMedium">
              {liability.nextPaymentDate === null
                ? 'Chưa nhập'
                : formatDate(liability.nextPaymentDate)}
            </Text>
            <Text
              style={{
                color:
                  liability.recurringPaymentAmount === null
                    ? theme.colors.onSurfaceVariant
                    : theme.colors.onSurface,
              }}
              testID="liability-detail-recurring"
              variant="bodyMedium"
            >
              {recurring}
            </Text>
          </CardShell>
        </View>
        <View style={styles.pairItem}>
          <CardShell testID="liability-detail-maturity">
            <SectionTitle>Ngày đáo hạn</SectionTitle>
            <Text style={styles.figure} variant="titleMedium">
              {liability.maturityDate === null
                ? notApplicable
                  ? 'Không áp dụng'
                  : 'Chưa nhập'
                : formatDate(liability.maturityDate)}
            </Text>
          </CardShell>
        </View>
      </View>

      {
        <CardShell testID="liability-detail-cue-card">
          <SectionTitle>Mốc đến hạn</SectionTitle>
          <View style={styles.status}>
            <StatusIndicator
              label={cue.label}
              testID="liability-detail-cue-callout"
              tone={cue.tone}
            />
          </View>
          {explanation === null ? null : (
            <Text
              accessibilityLiveRegion="polite"
              testID="liability-detail-cue-explanation"
              variant="bodyMedium"
            >
              {explanation}
            </Text>
          )}
          {cue.state === 'SCHEDULE_MISSING' ||
          cue.state === 'PAYMENT_OVERDUE' ||
          cue.state === 'MATURED' ? (
            <View style={styles.back}>
              <ActionButton
                onPress={openEdit}
                testID="liability-detail-fix-schedule"
                variant="tonal"
              >
                {cue.state === 'SCHEDULE_MISSING' ? 'Bổ sung lịch' : 'Cập nhật lịch'}
              </ActionButton>
            </View>
          ) : null}
        </CardShell>
      }

      <CardShell testID="liability-detail-terms">
        <SectionTitle>Điều khoản</SectionTitle>
        <DetailRow label="Lãi suất" testID="liability-terms-interest">
          {liability.interestRate === null
            ? 'Chưa nhập'
            : `${formatDecimal(liability.interestRate, { maxFractionDigits: 4, fractionStyle: 'trim' })}%/năm`}
        </DetailRow>
        <DetailRow label="Ngày bắt đầu" testID="liability-terms-start">
          {liability.startDate === null ? 'Chưa nhập' : formatDate(liability.startDate)}
        </DetailRow>
        <DetailRow label="Tài sản bảo đảm" testID="liability-terms-collateral">
          {collateral.name}
        </DetailRow>
        <DetailRow label="Ghi chú" testID="liability-terms-notes">
          {liability.notes ?? 'Chưa ghi nhận'}
        </DetailRow>
        <DetailRow label="Nguồn">Người dùng nhập thủ công</DetailRow>
      </CardShell>

      {usd ? (
        <CardShell testID="liability-detail-trace">
          <SectionTitle>Dấu vết quy đổi</SectionTitle>
          <DetailRow label="Giá trị gốc" testID="liability-trace-original">
            {formatMoney(liability.outstandingBalance, 'USD')}
          </DetailRow>
          {liability.rate === null ? (
            <>
              <DetailRow label="Tỷ giá" testID="liability-trace-rate-missing">
                <UnavailableValue reason="Khoản này chưa có tỷ giá USD/VND riêng" />
              </DetailRow>
              <View style={styles.back}>
                <ActionButton onPress={openEdit} testID="liability-trace-add-rate" variant="tonal">
                  Bổ sung tỷ giá
                </ActionButton>
              </View>
            </>
          ) : (
            <>
              <DetailRow label="Tỷ giá" testID="liability-trace-rate">
                {formatExchangeRate(liability.rate)}
              </DetailRow>
              <DetailRow label="Ngày tỷ giá" testID="liability-trace-rate-date">
                {formatDate(liability.rate.effectiveDate)}
              </DetailRow>
              <DetailRow label="Giá trị báo cáo" testID="liability-trace-reported">
                {vnd === null ? 'Không khả dụng' : formatMoney(vnd, 'VND')}
              </DetailRow>
              <Text
                style={{ color: theme.colors.onSurfaceVariant }}
                testID="liability-trace-line"
                variant="bodyMedium"
              >
                {formatUsdConversion(liability.outstandingBalance, liability.rate.usdToVndRate)} ·
                Tỷ giá ngày {formatDate(liability.rate.effectiveDate)}
              </Text>
            </>
          )}
        </CardShell>
      ) : null}

      <CardShell testID="liability-detail-no-amortisation">
        <View style={styles.status}>
          <StatusIndicator label="Không có lịch khấu hao" tone="info" />
        </View>
        <Text style={{ color: theme.colors.onSurfaceVariant }} variant="bodyMedium">
          Chi tiết chỉ trình bày trường đã nhập và mốc ngày. Không suy ra số dư tương lai, gốc hoặc
          lãi.
        </Text>
      </CardShell>

      <View style={styles.actions}>
        <ActionButton
          icon="pencil-outline"
          onPress={openEdit}
          testID="liability-detail-edit"
          variant="secondary"
        >
          Sửa công nợ
        </ActionButton>
      </View>

      {/* Section 12: the destructive action is separated spatially from ordinary actions. */}
      <View style={[styles.danger, { borderTopColor: theme.colors.outlineVariant }]}>
        {deleteError === null ? null : (
          <Text
            accessibilityLiveRegion="assertive"
            style={{ color: theme.colors.error }}
            testID="liability-detail-delete-error"
            variant="bodyMedium"
          >
            {deleteError}
          </Text>
        )}
        <ActionButton
          loading={deleting}
          onPress={() => void startDelete()}
          testID="liability-detail-delete"
          variant="destructive"
        >
          Xóa công nợ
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
  figure: {
    fontVariant: ['tabular-nums'],
  },
  /** Two cards side by side when there is room, stacked on a phone or at large text. */
  pair: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.md,
  },
  pairItem: {
    flexBasis: 260,
    flexGrow: 1,
  },
  status: {
    alignItems: 'flex-start',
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
