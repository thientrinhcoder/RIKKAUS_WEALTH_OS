import type { ReactNode } from 'react';
import { useRouter } from 'expo-router';
import { View } from 'react-native';
import { Text } from 'react-native-paper';

import { CardShell } from '@/components/data';
import { EmptyState } from '@/components/feedback';
import { CATEGORY_LABELS as ASSET_CATEGORY_LABELS } from '@/features/assets/asset-catalog';
import { useAssetListQuery } from '@/features/assets/asset-queries';
import { formatMoney, formatPercent } from '@/money';
import { useAppTheme } from '@/ui/theme';

import { assetHref, monthInSentence, monthLabel } from './report-catalog';
import { LineRow, Note, ReportFrame, SectionTitle, ShareRow, reportStyles } from './report-parts';
import type { CashFlowCategory, MonthlyReport } from './report-schema';

/**
 * The categories the contract reports as unassigned when they carry no asset link
 * (`MonthlyCashFlowReportUnassigned`). Passive income itself is decided by the link alone.
 */
const PASSIVE_KIND: readonly CashFlowCategory[] = [
  'RENTAL_INCOME',
  'DIVIDEND',
  'DEPOSIT_INTEREST',
  'BOND_OR_FUND_INCOME',
];

const ALL_ASSETS = {
  q: '',
  category: '',
  currency: '',
  liquidity: '',
  sort: '-valuationDate',
} as const;

/** Income linked to an asset, grouped by that asset, plus the passive-kind income with no link. */
export function PassiveView({
  report,
  period,
  onBack,
  onOpenIncome,
}: {
  report: MonthlyReport;
  period: ReactNode;
  onBack: () => void;
  onOpenIncome: () => void;
}) {
  const router = useRouter();
  const theme = useAppTheme();
  const assets = useAssetListQuery(ALL_ASSETS);
  const passive = report.passiveIncome;
  const share = passive.sharePercentOfIncome;
  const unassignedLines = report.occurrences.filter(
    (line) =>
      line.entryType === 'INCOME' &&
      line.linkedAssetId === null &&
      PASSIVE_KIND.includes(line.category),
  );

  const assetName = (assetId: string) => {
    const asset = assets.data?.find((candidate) => candidate.id === assetId);

    if (asset !== undefined)
      return { name: asset.name, kind: ASSET_CATEGORY_LABELS[asset.category] };

    return {
      name: assets.isPending
        ? 'Đang tải tên tài sản…'
        : assets.isError
          ? 'Không tải được tên tài sản'
          : 'Tài sản không còn khả dụng',
      kind: undefined,
    };
  };

  return (
    <ReportFrame
      back={{ label: 'Quay lại báo cáo', onPress: onBack }}
      eyebrow={monthLabel(report.month)}
      period={period}
      testID="passive"
      title="Thu nhập thụ động theo tài sản"
    >
      <CardShell testID="passive-summary">
        {share === null ? (
          <>
            <Text variant="titleMedium">Không khả dụng</Text>
            <Note>{`${monthLabel(report.month)} chưa có thu nhập nào nên không tính được tỷ lệ thu nhập thụ động.`}</Note>
          </>
        ) : (
          <>
            <Text style={{ color: theme.colors.onSurfaceVariant }} variant="labelLarge">
              {`Thu nhập thụ động trong ${monthInSentence(report.month)}`}
            </Text>
            <Text testID="passive-total" variant="displaySmall">
              {formatMoney(passive.total, 'VND')}
            </Text>
            <Text testID="passive-share" variant="bodyLarge">
              {`${formatPercent(share)} trên tổng thu nhập ${formatMoney(
                report.totals.income,
                'VND',
              )}, đến từ ${passive.byAsset.length} tài sản.`}
            </Text>
            <Note>
              Một khoản thu được xếp là thụ động khi bản ghi có liên kết tới một tài sản bạn đã
              nhập. Hệ thống không tự suy đoán theo tên nhóm.
            </Note>
          </>
        )}
      </CardShell>

      <View style={reportStyles.section}>
        <SectionTitle caption="Chạm tài sản để mở tài sản; chạm bản ghi để mở bản ghi gốc.">
          Theo tài sản tạo ra dòng tiền
        </SectionTitle>
        {passive.byAsset.length === 0 ? (
          <EmptyState
            actionLabel="Xem cơ cấu thu nhập"
            detail="Kỳ này chưa có bản ghi thu nhập nào được liên kết tới tài sản, nên chưa xác định được thu nhập thụ động."
            message="Chưa có thu nhập gắn với tài sản nào"
            onAction={onOpenIncome}
            testID="passive-empty"
          />
        ) : (
          passive.byAsset.map((row) => {
            const { name, kind } = assetName(row.assetId);

            return (
              <View key={row.assetId} style={reportStyles.list}>
                <ShareRow
                  amount={row.amount}
                  countLabel={`${row.occurrenceCount} bản ghi`}
                  detail={kind}
                  name={name}
                  onPress={() => router.push(assetHref(row.assetId) as never)}
                  partial={row.partial}
                  share={row.sharePercentOfIncome}
                  shareSuffix=" tổng thu nhập"
                  testID={`passive-asset-${row.assetId}`}
                />
                {report.occurrences
                  .filter(
                    (line) => line.entryType === 'INCOME' && line.linkedAssetId === row.assetId,
                  )
                  .map((line) => (
                    <LineRow
                      key={`${line.sourceEntryId}-${line.occurrenceDate}`}
                      line={line}
                      rate={report.exchangeRate}
                      testID={`passive-line-${line.sourceEntryId}`}
                    />
                  ))}
              </View>
            );
          })
        )}
      </View>

      {passive.unassigned.occurrenceCount === 0 ? null : (
        <View style={reportStyles.section} testID="passive-unassigned">
          <SectionTitle
            caption={`${formatMoney(passive.unassigned.amount, 'VND')} · ${
              passive.unassigned.occurrenceCount
            } bản ghi thuộc nhóm cho thuê, cổ tức, lãi tiền gửi hoặc trái phiếu nhưng chưa liên kết tài sản, nên chưa tính vào thu nhập thụ động. Mở bản ghi để gán tài sản, hoặc giữ nguyên nếu đây là thu nhập chủ động.`}
          >
            Chưa gán tài sản
          </SectionTitle>
          <View style={reportStyles.list}>
            {unassignedLines.map((line) => (
              <LineRow
                key={`${line.sourceEntryId}-${line.occurrenceDate}`}
                line={line}
                rate={report.exchangeRate}
                testID={`passive-unassigned-${line.sourceEntryId}`}
              />
            ))}
          </View>
        </View>
      )}
    </ReportFrame>
  );
}
