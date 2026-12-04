import { useRouter } from 'expo-router';
import { Text } from 'react-native-paper';

import { classifyApiError } from '@/api';
import { ActionButton } from '@/components/action';
import { CardShell } from '@/components/data';
import { ErrorState, LoadingState } from '@/components/feedback';
import {
  DetailRow,
  UnavailableTarget,
  isUnavailableTarget,
} from '@/features/assets/asset-screen-parts';
import {
  FREQUENCY_LABELS,
  LIABILITY_CATEGORY_LABELS,
} from '@/features/liabilities/liability-catalog';
import { useLiabilityQuery } from '@/features/liabilities/liability-queries';
import {
  balanceInVnd,
  formatUsdConversion,
  type Liability,
} from '@/features/liabilities/liability-schema';
import { formatMoney } from '@/money';
import { formatDate, formatTimestamp } from '@/time';
import { useAppTheme } from '@/ui/theme';

import { CardTitle, DrillFrame, DueRow, OVERVIEW_HREF } from './dashboard-parts';
import { useWealthSnapshotQuery } from './snapshot-queries';
import type { WealthSnapshot } from './snapshot-schema';

/**
 * `Nghĩa vụ sắp tới` for one liability: its due rows from the snapshot and the trace behind them,
 * read from `GET /api/v1/liabilities/{id}` on arrival (the snapshot carries no collateral link).
 */
export function DueDetailScreen({ liabilityId }: { liabilityId: string }) {
  const router = useRouter();
  const back = () => router.navigate(OVERVIEW_HREF);
  const liability = useLiabilityQuery(liabilityId);
  const snapshot = useWealthSnapshotQuery();

  let body: React.ReactNode;

  if (liability.isPending) {
    body = (
      <LoadingState
        accessibilityLabel="Đang tải nghĩa vụ"
        lines={5}
        reservedHeight={320}
        statusLabel="Đang tải"
        testID="due-detail-loading"
      />
    );
  } else if (liability.isError && liability.data === undefined) {
    if (isUnavailableTarget(liability.error)) {
      body = <UnavailableTarget backLabel="Quay lại Tổng quan" onBack={back} testID="due-detail" />;
    } else {
      const failure = classifyApiError(liability.error);

      body = (
        <ErrorState
          message="Không thể tải nghĩa vụ"
          onRetry={() => void liability.refetch()}
          onSafeReturn={back}
          preserved={[failure.message, 'Dữ liệu đã nhập được giữ nguyên.', failure.referenceLabel]
            .filter(Boolean)
            .join(' ')}
          retryLabel="Thử lại"
          safeReturnLabel="Quay lại Tổng quan"
          testID="due-detail-error"
          variant={failure.variant}
        />
      );
    }
  } else {
    body = (
      <DueBody
        liability={liability.data}
        onOpen={() => router.push(`/holdings/liabilities/${liabilityId}`)}
        snapshot={snapshot.data}
        snapshotFailed={snapshot.isError}
      />
    );
  }

  return (
    <DrillFrame
      description="Khoản thanh toán nhập thủ công; không phải lịch khấu hao do hệ thống sinh."
      onBack={back}
      testID="due-detail"
      title="Nghĩa vụ sắp tới"
    >
      {body}
    </DrillFrame>
  );
}

function DueBody({
  liability,
  snapshot,
  snapshotFailed,
  onOpen,
}: {
  liability: Liability;
  snapshot: WealthSnapshot | undefined;
  snapshotFailed: boolean;
  onOpen: () => void;
}) {
  const theme = useAppTheme();
  const dues = snapshot?.dues.filter((due) => due.liabilityId === liability.id) ?? [];
  const balance = balanceInVnd(liability);
  const collateral =
    liability.collateralAssetId === null
      ? null
      : (snapshot?.assets.find((asset) => asset.id === liability.collateralAssetId)?.name ?? null);

  return (
    <>
      <CardShell testID="due-detail-dues">
        <CardTitle caption={`${liability.name} · ${LIABILITY_CATEGORY_LABELS[liability.category]}`}>
          Mốc đến hạn
        </CardTitle>
        {dues.length === 0 ? (
          <Text
            style={{ color: theme.colors.onSurfaceVariant }}
            testID="due-detail-no-dues"
            variant="bodyMedium"
          >
            {snapshot === undefined
              ? snapshotFailed
                ? 'Chưa tải được mốc đến hạn từ ảnh chụp. Quay lại Tổng quan để thử lại.'
                : 'Đang tải mốc đến hạn.'
              : `Không có mốc đến hạn trong ${snapshot.dueWindowDays} ngày tới.`}
          </Text>
        ) : (
          dues.map((due) => <DueRow due={due} key={due.kind} testID={`due-detail-${due.kind}`} />)
        )}
      </CardShell>

      <CardShell testID="due-detail-trace">
        <CardTitle>Dấu vết công nợ</CardTitle>
        <DetailRow label="Dư nợ" testID="due-detail-balance">
          {balance === null
            ? `${formatMoney(liability.outstandingBalance, liability.currency)} · Chưa có tỷ giá riêng`
            : formatMoney(balance, 'VND')}
        </DetailRow>
        {liability.currency === 'USD' && liability.rate !== null ? (
          <Text style={{ color: theme.colors.onSurfaceVariant }} variant="bodyMedium">
            {formatUsdConversion(liability.outstandingBalance, liability.rate.usdToVndRate)}
          </Text>
        ) : null}
        <DetailRow label="Khoản thanh toán định kỳ" testID="due-detail-recurring">
          {liability.recurringPaymentAmount === null
            ? 'Chưa nhập'
            : `${formatMoney(liability.recurringPaymentAmount, liability.currency)}${
                liability.recurringPaymentFrequency === null
                  ? ''
                  : ` · ${FREQUENCY_LABELS[liability.recurringPaymentFrequency]}`
              }`}
        </DetailRow>
        <DetailRow label="Thanh toán tiếp theo">
          {liability.nextPaymentDate === null ? 'Chưa nhập' : formatDate(liability.nextPaymentDate)}
        </DetailRow>
        <DetailRow label="Ngày đáo hạn">
          {liability.maturityDate === null ? 'Chưa nhập' : formatDate(liability.maturityDate)}
        </DetailRow>
        <DetailRow label="Tài sản bảo đảm" testID="due-detail-collateral">
          {liability.collateralAssetId === null
            ? 'Không có'
            : (collateral ?? (snapshot === undefined ? 'Đang tải tên tài sản' : 'Không khả dụng'))}
        </DetailRow>
        <DetailRow label="Ngày cập nhật" testID="due-detail-updated">
          {liability.updatedAt === null ? 'Không khả dụng' : formatTimestamp(liability.updatedAt)}
        </DetailRow>
        <ActionButton
          icon="open-in-new"
          onPress={onOpen}
          testID="due-detail-open"
          variant="secondary"
        >
          Mở chi tiết công nợ
        </ActionButton>
      </CardShell>
    </>
  );
}
