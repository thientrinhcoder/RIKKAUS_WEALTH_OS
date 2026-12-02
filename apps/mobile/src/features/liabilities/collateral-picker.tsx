import { StyleSheet, View } from 'react-native';
import { Text } from 'react-native-paper';

import { classifyApiError } from '@/api';
import { ActionButton } from '@/components/action';
import { RecordRow } from '@/components/data';
import { EmptyState, ErrorState, LoadingState } from '@/components/feedback';
import { BottomSheet } from '@/components/overlay';
import { CATEGORY_LABELS } from '@/features/assets/asset-catalog';
import { useAssetListQuery, type AssetListParams } from '@/features/assets/asset-queries';
import type { Asset } from '@/features/assets/asset-schema';
import { formatMoney } from '@/money';
import { spacing } from '@/ui/tokens';
import { useAppTheme } from '@/ui/theme';

/**
 * The asset catalog's own default query: the picker shares its cache entry, so an asset created
 * or deleted in the catalog is already reflected here, and opening the picker after the catalog
 * costs no request.
 */
export const OWNED_ASSETS_PARAMS: AssetListParams = {
  q: '',
  category: '',
  currency: '',
  liquidity: '',
  sort: '-valuationDate',
};

export function useOwnedAssets() {
  return useAssetListQuery(OWNED_ASSETS_PARAMS);
}

/** The pledged asset's name, or the reason it cannot be named. */
export type CollateralLookup =
  | { state: 'none'; name: string }
  | { state: 'found'; name: string; asset: Asset }
  | { state: 'loading'; name: string }
  | { state: 'failed'; name: string }
  | { state: 'unavailable'; name: string };

/**
 * The pledged asset's name, or why it cannot be named yet. A list still loading or a list that
 * failed is not the same as an asset that is gone, so only the last reads `Không thể mở mục này`.
 */
export function collateralName(
  collateralAssetId: string | null,
  owned: { data: readonly Asset[] | undefined; isError: boolean },
): CollateralLookup {
  if (collateralAssetId === null || collateralAssetId === '') {
    return { state: 'none', name: 'Không liên kết' };
  }

  const asset = owned.data?.find((candidate) => candidate.id === collateralAssetId);

  if (asset !== undefined) return { state: 'found', name: asset.name, asset };
  if (owned.data === undefined) {
    return owned.isError
      ? { state: 'failed', name: 'Không tải được tên tài sản' }
      : { state: 'loading', name: 'Đang tải tài sản…' };
  }

  return { state: 'unavailable', name: 'Không thể mở mục này' };
}

/**
 * Chooses one owned asset as collateral. Only the signed-in user's assets are listed: the list is
 * the user's own catalog, and the server re-checks ownership on every save. Dismissing the sheet
 * loses nothing, so every dismissal route is accepted and the liability draft stays as it was.
 */
export function CollateralPicker({
  visible,
  selectedId,
  onSelect,
  onClear,
  onDismiss,
  testID = 'collateral-picker',
}: {
  visible: boolean;
  selectedId: string;
  onSelect: (asset: Asset) => void;
  onClear: () => void;
  onDismiss: () => void;
  testID?: string;
}) {
  const theme = useAppTheme();
  const assets = useOwnedAssets();

  let body: React.ReactNode;

  if (assets.isPending) {
    body = (
      <LoadingState
        accessibilityLabel="Đang tải tài sản"
        lines={3}
        reservedHeight={180}
        statusLabel="Đang tải tài sản…"
        testID={`${testID}-loading`}
      />
    );
  } else if (assets.isError && assets.data === undefined) {
    const failure = classifyApiError(assets.error);

    body = (
      <ErrorState
        message="Không tải được danh sách tài sản"
        onRetry={() => void assets.refetch()}
        onSafeReturn={onDismiss}
        preserved={[failure.message, 'Bản nháp công nợ vẫn được giữ.', failure.referenceLabel]
          .filter(Boolean)
          .join(' ')}
        retryLabel="Thử lại"
        safeReturnLabel="Quay lại biểu mẫu"
        testID={`${testID}-error`}
        variant={failure.variant}
      />
    );
  } else if (assets.data.length === 0) {
    body = (
      <EmptyState
        actionLabel="Tiếp tục không liên kết"
        detail="Bạn có thể lưu công nợ mà không chọn tài sản bảo đảm."
        message="Chưa có tài sản thuộc sở hữu"
        onAction={onDismiss}
        testID={`${testID}-empty`}
      />
    );
  } else {
    body = (
      <View style={styles.list}>
        {assets.data.map((asset) => (
          <RecordRow
            category={`${CATEGORY_LABELS[asset.category]} · ${
              asset.id === selectedId ? 'Đang chọn' : 'Thuộc sở hữu hiện tại'
            }`}
            key={asset.id}
            onPress={() => onSelect(asset)}
            primaryValue={formatMoney(asset.currentValue, asset.currency)}
            testID={`${testID}-asset-${asset.id}`}
            title={asset.name}
          />
        ))}
        {selectedId === '' ? null : (
          <View style={styles.clear}>
            <ActionButton onPress={onClear} testID={`${testID}-clear`} variant="text">
              Không dùng tài sản bảo đảm
            </ActionButton>
          </View>
        )}
      </View>
    );
  }

  return (
    <BottomSheet
      accessibilityLabel="Chọn tài sản bảo đảm"
      dismissLabel="Đóng"
      onDismiss={onDismiss}
      testID={testID}
      visible={visible}
    >
      <View style={styles.sheet}>
        <Text accessibilityRole="header" variant="titleLarge">
          Chọn tài sản bảo đảm
        </Text>
        <Text style={{ color: theme.colors.onSurfaceVariant }} variant="bodyMedium">
          Chỉ hiển thị tài sản thuộc tài khoản hiện tại.
        </Text>
        {body}
      </View>
    </BottomSheet>
  );
}

const styles = StyleSheet.create({
  sheet: {
    gap: spacing.md,
  },
  list: {
    gap: spacing.xs,
  },
  clear: {
    alignItems: 'flex-start',
    marginTop: spacing.sm,
  },
});
