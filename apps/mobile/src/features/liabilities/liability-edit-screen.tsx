import { useRouter } from 'expo-router';
import { StyleSheet, View } from 'react-native';

import { LoadingState, useSnackbar } from '@/components/feedback';
import { ScreenHeading } from '@/components/shell/screen-heading';
import { AssetLoadFailure } from '@/features/assets/asset-screen-parts';
import { sizing, spacing } from '@/ui/tokens';

import { LiabilityForm } from './liability-form';
import { liabilityToFormValues, toUpdateBody } from './liability-form-model';
import { useLiabilityQuery, useUpdateLiabilityMutation } from './liability-queries';

/**
 * Edits a liability. `PUT` replaces the record, so the form starts from every stored field —
 * the rate, the schedule, the collateral and the notes included — and sends them all back. Only
 * the category is fixed.
 */
export function LiabilityEditScreen({ liabilityId }: { liabilityId: string }) {
  const router = useRouter();
  const snackbar = useSnackbar();
  const query = useLiabilityQuery(liabilityId);
  const update = useUpdateLiabilityMutation(liabilityId);

  /** The edit was opened from the detail: return to it rather than stacking a second copy. */
  const toDetail = () =>
    router.canGoBack() ? router.back() : router.replace(`/holdings/liabilities/${liabilityId}`);

  if (query.isPending) {
    return (
      <LoadingState
        accessibilityLabel="Đang mở công nợ"
        reservedHeight={480}
        statusLabel="Đang tải"
      />
    );
  }

  /** A failed background refetch keeps the loaded form, so typed input is never thrown away. */
  if (query.data === undefined) {
    return (
      <AssetLoadFailure
        error={query.error}
        onBackToList={() => router.replace('/holdings/liabilities')}
        onRetry={() => void query.refetch()}
        testID="liability-edit"
      />
    );
  }

  return (
    <View style={styles.screen} testID="liability-edit">
      <ScreenHeading>Sửa công nợ</ScreenHeading>
      <LiabilityForm
        initialValues={liabilityToFormValues(query.data)}
        mode="edit"
        onLeave={toDetail}
        onSubmit={async (values) => {
          await update.mutateAsync(toUpdateBody(values));

          snackbar.show({
            message: 'Đã lưu thay đổi. Dư nợ, lịch và tài sản bảo đảm đã được cập nhật.',
          });
          toDetail();
        }}
        submitLabel="Lưu thay đổi"
        testID="liability-edit-form"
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
