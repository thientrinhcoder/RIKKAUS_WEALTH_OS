import { StyleSheet, View } from 'react-native';
import { Text } from 'react-native-paper';

import { classifyApiError } from '@/api';
import { ActionButton } from '@/components/action';
import { RecordRow } from '@/components/data';
import { EmptyState, ErrorState, LoadingState } from '@/components/feedback';
import { BottomSheet } from '@/components/overlay';
import { formatMoney } from '@/money';
import { CATEGORY_LABELS as ASSET_CATEGORY_LABELS } from '@/features/assets/asset-catalog';
import { useOwnedAssets } from '@/features/liabilities/collateral-picker';
import { LIABILITY_CATEGORY_LABELS } from '@/features/liabilities/liability-catalog';
import {
  DEFAULT_LIABILITY_SORT,
  useLiabilityListQuery,
  type LiabilityListParams,
} from '@/features/liabilities/liability-queries';
import { spacing } from '@/ui/tokens';
import { useAppTheme } from '@/ui/theme';

/** The liability catalog's own default query, so the picker shares its cache entry. */
const OWNED_LIABILITIES_PARAMS: LiabilityListParams = {
  q: '',
  category: '',
  currency: '',
  sort: DEFAULT_LIABILITY_SORT,
};

export function useOwnedLiabilities() {
  return useLiabilityListQuery(OWNED_LIABILITIES_PARAMS);
}

/** An entry refers to at most one record: an asset or a liability, never both (API rule). */
export type LinkedRecord = { kind: 'asset'; id: string } | { kind: 'liability'; id: string } | null;

export function linkOf(entry: {
  linkedAssetId: string | null;
  linkedLiabilityId: string | null;
}): LinkedRecord {
  if (entry.linkedAssetId !== null) return { kind: 'asset', id: entry.linkedAssetId };
  if (entry.linkedLiabilityId !== null) return { kind: 'liability', id: entry.linkedLiabilityId };
  return null;
}

/** The linked record's name, or why it cannot be named yet. */
export type LinkLookup =
  | { state: 'none'; name: string }
  | { state: 'found'; name: string; kindLabel: string; href: string }
  | { state: 'loading'; name: string }
  | { state: 'failed'; name: string }
  | { state: 'unavailable'; name: string };

/**
 * Names the linked record from the owner's own lists. A list still loading or failed is not the
 * same as a record that is gone, so only the last reads `Không thể mở mục này`.
 */
export function useLinkLookup(link: LinkedRecord): LinkLookup {
  const assets = useOwnedAssets();
  const liabilities = useOwnedLiabilities();

  if (link === null) return { state: 'none', name: 'Không liên kết' };

  const source = link.kind === 'asset' ? assets : liabilities;
  const found =
    link.kind === 'asset'
      ? assets.data?.find((asset) => asset.id === link.id)
      : liabilities.data?.find((liability) => liability.id === link.id);

  if (found !== undefined) {
    return {
      state: 'found',
      name: found.name,
      kindLabel: link.kind === 'asset' ? 'Tài sản' : 'Công nợ',
      href: link.kind === 'asset' ? `/holdings/${found.id}` : `/holdings/liabilities/${found.id}`,
    };
  }
  if (source.data === undefined) {
    return source.isError
      ? { state: 'failed', name: 'Không tải được tên bản ghi liên kết' }
      : { state: 'loading', name: 'Đang tải bản ghi liên kết…' };
  }

  return { state: 'unavailable', name: 'Không thể mở mục này' };
}

/**
 * Chooses one owned asset or liability the entry refers to. Only the signed-in user's records are
 * listed and the server re-checks ownership on every save. Dismissing loses nothing, so every
 * dismissal route is accepted and the entry draft stays as it was.
 */
export function LinkedRecordPicker({
  visible,
  selected,
  onSelect,
  onClear,
  onDismiss,
  testID = 'linked-record-picker',
}: {
  visible: boolean;
  selected: LinkedRecord;
  onSelect: (link: NonNullable<LinkedRecord>) => void;
  onClear: () => void;
  onDismiss: () => void;
  testID?: string;
}) {
  const theme = useAppTheme();
  const assets = useOwnedAssets();
  const liabilities = useOwnedLiabilities();

  const isSelected = (kind: 'asset' | 'liability', id: string) =>
    selected !== null && selected.kind === kind && selected.id === id;

  let body: React.ReactNode;

  if (assets.isPending || liabilities.isPending) {
    body = (
      <LoadingState
        accessibilityLabel="Đang tải danh sách sở hữu"
        lines={3}
        reservedHeight={180}
        statusLabel="Đang tải danh sách sở hữu"
        testID={`${testID}-loading`}
      />
    );
  } else if (
    (assets.isError && assets.data === undefined) ||
    (liabilities.isError && liabilities.data === undefined)
  ) {
    const failure = classifyApiError(assets.error ?? liabilities.error);

    body = (
      <ErrorState
        message="Không tải được danh sách tài sản và công nợ"
        onRetry={() => {
          void assets.refetch();
          void liabilities.refetch();
        }}
        onSafeReturn={onDismiss}
        preserved={[failure.message, 'Bản nháp vẫn được giữ.', failure.referenceLabel]
          .filter(Boolean)
          .join(' ')}
        retryLabel="Thử lại"
        safeReturnLabel="Quay lại biểu mẫu"
        testID={`${testID}-error`}
        variant={failure.variant}
      />
    );
  } else if (assets.data.length === 0 && liabilities.data.length === 0) {
    body = (
      <EmptyState
        actionLabel="Tiếp tục không liên kết"
        detail="Có thể tiếp tục lưu mà không cần liên kết."
        message="Chưa có bản ghi để liên kết"
        onAction={onDismiss}
        testID={`${testID}-empty`}
      />
    );
  } else {
    body = (
      <View style={styles.list}>
        {assets.data.length === 0 ? null : (
          <Text accessibilityRole="header" variant="titleMedium">
            Tài sản
          </Text>
        )}
        {assets.data.map((asset) => (
          <RecordRow
            category={`${ASSET_CATEGORY_LABELS[asset.category]} · ${
              isSelected('asset', asset.id) ? 'Đang chọn' : 'Thuộc sở hữu hiện tại'
            }`}
            key={asset.id}
            onPress={() => onSelect({ kind: 'asset', id: asset.id })}
            primaryValue={formatMoney(asset.currentValue, asset.currency)}
            testID={`${testID}-asset-${asset.id}`}
            title={asset.name}
          />
        ))}
        {liabilities.data.length === 0 ? null : (
          <Text accessibilityRole="header" style={styles.group} variant="titleMedium">
            Công nợ
          </Text>
        )}
        {liabilities.data.map((liability) => (
          <RecordRow
            category={`${LIABILITY_CATEGORY_LABELS[liability.category]} · ${
              isSelected('liability', liability.id) ? 'Đang chọn' : 'Thuộc sở hữu hiện tại'
            }`}
            key={liability.id}
            onPress={() => onSelect({ kind: 'liability', id: liability.id })}
            primaryValue={`Dư nợ ${formatMoney(liability.outstandingBalance, liability.currency)}`}
            testID={`${testID}-liability-${liability.id}`}
            title={liability.name}
          />
        ))}
        {selected === null ? null : (
          <View style={styles.clear}>
            <ActionButton onPress={onClear} testID={`${testID}-clear`} variant="text">
              Bỏ liên kết
            </ActionButton>
          </View>
        )}
      </View>
    );
  }

  return (
    <BottomSheet
      accessibilityLabel="Liên kết bản ghi"
      dismissLabel="Đóng"
      onDismiss={onDismiss}
      testID={testID}
      visible={visible}
    >
      <View style={styles.sheet}>
        <Text accessibilityRole="header" variant="titleLarge">
          Liên kết bản ghi
        </Text>
        <Text style={{ color: theme.colors.onSurfaceVariant }} variant="bodyMedium">
          Tùy chọn. Chỉ hiển thị tài sản và công nợ thuộc tài khoản hiện tại. Liên kết chỉ là tham
          chiếu, không tự sinh lịch hoặc tính dự báo.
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
  group: {
    marginTop: spacing.sm,
  },
  clear: {
    alignItems: 'flex-start',
    marginTop: spacing.sm,
  },
});
