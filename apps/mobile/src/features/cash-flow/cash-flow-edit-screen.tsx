import { useRouter } from 'expo-router';
import { StyleSheet, View } from 'react-native';

import { LoadingState, useSnackbar } from '@/components/feedback';
import { ScreenHeading } from '@/components/shell/screen-heading';
import { AssetLoadFailure } from '@/features/assets/asset-screen-parts';
import { sizing, spacing } from '@/ui/tokens';

import { CashFlowForm } from './cash-flow-form';
import { entryToFormValues, toEntryBody } from './cash-flow-form-model';
import { cashFlowListHref } from './cash-flow-list-memory';
import { useCashFlowEntryQuery, useUpdateCashFlowEntryMutation } from './cash-flow-queries';

/**
 * Edits an entry. `PUT` replaces the record, so the form starts from every stored field — the
 * recurrence, the end date, the link and the notes included — and sends them all back.
 */
export function CashFlowEditScreen({ entryId }: { entryId: string }) {
  const router = useRouter();
  const snackbar = useSnackbar();
  const query = useCashFlowEntryQuery(entryId);
  const update = useUpdateCashFlowEntryMutation(entryId);

  /** The edit was opened from the detail: return to it rather than stacking a second copy. */
  const toDetail = () =>
    router.canGoBack() ? router.back() : router.replace(`/cash-flow/entries/${entryId}`);

  if (query.isPending) {
    return (
      <LoadingState
        accessibilityLabel="Đang mở bản ghi dòng tiền"
        reservedHeight={480}
        statusLabel="Đang tải"
        testID="cash-flow-edit-loading"
      />
    );
  }

  /** A failed background refetch keeps the loaded form, so typed input is never thrown away. */
  if (query.data === undefined) {
    return (
      <AssetLoadFailure
        error={query.error}
        onBackToList={() => router.replace(cashFlowListHref() as never)}
        onRetry={() => void query.refetch()}
        testID="cash-flow-edit"
      />
    );
  }

  return (
    <View style={styles.screen} testID="cash-flow-edit">
      <ScreenHeading>Sửa bản ghi dòng tiền</ScreenHeading>
      <CashFlowForm
        initialValues={entryToFormValues(query.data)}
        mode="edit"
        onLeave={toDetail}
        onSubmit={async (values) => {
          await update.mutateAsync(toEntryBody(values));

          snackbar.show({
            message: 'Đã lưu thay đổi. Báo cáo tháng được cập nhật theo bản ghi này.',
          });
          toDetail();
        }}
        submitLabel="Lưu thay đổi"
        testID="cash-flow-edit-form"
      />
    </View>
  );
}

const styles = StyleSheet.create({
  screen: {
    gap: spacing.md,
    maxWidth: sizing.contentMaxWidth,
    width: '100%',
  },
});
