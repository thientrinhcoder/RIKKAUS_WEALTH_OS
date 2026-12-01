import { useRouter } from 'expo-router';
import { StyleSheet, View } from 'react-native';

import { LoadingState, useSnackbar } from '@/components/feedback';
import { ScreenHeading } from '@/components/shell/screen-heading';
import { sizing, spacing } from '@/ui/tokens';

import { AssetForm } from './asset-form';
import { assetToFormValues, toUpdateBody } from './asset-form-model';
import { useAssetQuery, useUpdateAssetMutation } from './asset-queries';
import { AssetLoadFailure } from './asset-screen-parts';

/**
 * Edits the asset's metadata. `PUT` replaces the record, so the form starts from every stored
 * field and sends them all back; the value, currency, valuation date and category are shown
 * read-only because they change only through the valuation history.
 */
export function AssetEditScreen({ assetId }: { assetId: string }) {
  const router = useRouter();
  const snackbar = useSnackbar();
  const query = useAssetQuery(assetId);
  const update = useUpdateAssetMutation(assetId);

  /** The edit was opened from the detail: return to it rather than stacking a second copy. */
  const toDetail = () =>
    router.canGoBack() ? router.back() : router.replace(`/holdings/${assetId}`);

  if (query.isPending) {
    return (
      <LoadingState accessibilityLabel="Đang mở thông tin tài sản" reservedHeight={480} statusLabel="Đang tải" />
    );
  }

  /** A failed background refetch keeps the loaded form, so typed input is never thrown away. */
  if (query.data === undefined) {
    return (
      <AssetLoadFailure
        error={query.error}
        onBackToList={() => router.replace('/holdings')}
        onRetry={() => void query.refetch()}
        testID="asset-edit"
      />
    );
  }

  const asset = query.data;

  return (
    <View style={styles.screen} testID="asset-edit">
      <ScreenHeading>Sửa thông tin</ScreenHeading>
      <AssetForm
        initialValues={assetToFormValues(asset)}
        mode="edit"
        onLeave={toDetail}
        onSubmit={async (values) => {
          await update.mutateAsync(toUpdateBody(values, asset));

          snackbar.show({ message: 'Đã lưu thông tin chung. Giá trị hiện tại không thay đổi.' });
          toDetail();
        }}
        submitLabel="Lưu thông tin"
        testID="asset-edit-form"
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
