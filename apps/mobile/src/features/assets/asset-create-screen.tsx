import { useRouter } from 'expo-router';
import { StyleSheet, View } from 'react-native';
import { Text } from 'react-native-paper';

import { ActionButton } from '@/components/action';
import { CardShell } from '@/components/data';
import { classifyApiError } from '@/api';
import { ErrorState, LoadingState, useSnackbar } from '@/components/feedback';
import { ScreenHeading } from '@/components/shell/screen-heading';
import { sizing, spacing } from '@/ui/tokens';
import { useAppTheme } from '@/ui/theme';

import {
  ASSET_GROUPS,
  CATEGORY_EXAMPLES,
  CATEGORY_LABELS,
  isAssetCategory,
  type AssetCategory,
} from './asset-catalog';
import { AssetForm } from './asset-form';
import { emptyAssetForm, toCreateBody } from './asset-form-model';
import { useCreateAssetMutation, useExchangeRateQuery } from './asset-queries';

/**
 * Step one of the create flow: choose one of the eleven categories, shown in the five display
 * groups. Nothing is preselected (section 8); choosing opens the common form as its own URL, so
 * back returns here and the choice can be linked to.
 */
function CategoryPicker({ onChoose, onCancel }: { onChoose: (category: AssetCategory) => void; onCancel: () => void }) {
  const theme = useAppTheme();

  return (
    <View style={styles.screen} testID="asset-category-picker">
      <View style={styles.back}>
        <ActionButton icon="arrow-left" onPress={onCancel} testID="asset-picker-cancel" variant="text">
          Danh mục tài sản
        </ActionButton>
      </View>
      <ScreenHeading>Chọn danh mục tài sản</ScreenHeading>
      <Text style={{ color: theme.colors.onSurfaceVariant }} variant="bodyMedium">
        Không có lựa chọn mặc định. Chọn loại trước khi tiếp tục. 11 danh mục trong 5 nhóm.
      </Text>

      {ASSET_GROUPS.map((group) => (
        <View key={group.key} style={styles.group} testID={`asset-picker-group-${group.key}`}>
          <View style={styles.groupHead}>
            <Text accessibilityRole="header" variant="titleMedium">
              {group.label}
            </Text>
            <Text style={{ color: theme.colors.onSurfaceVariant }} variant="bodyMedium">
              {group.categories.length} danh mục
            </Text>
          </View>
          {group.categories.map((category) => (
            <CardShell
              accessibilityLabel={`${CATEGORY_LABELS[category]}. ${CATEGORY_EXAMPLES[category]}`}
              key={category}
              onPress={() => onChoose(category)}
              testID={`asset-picker-${category}`}
            >
              <Text variant="bodyLarge">{CATEGORY_LABELS[category]}</Text>
              <Text style={{ color: theme.colors.onSurfaceVariant }} variant="bodyMedium">
                {CATEGORY_EXAMPLES[category]}
              </Text>
            </CardShell>
          ))}
        </View>
      ))}

      <View style={styles.back}>
        <ActionButton onPress={onCancel} testID="asset-picker-cancel-bottom" variant="text">
          Hủy
        </ActionButton>
      </View>
    </View>
  );
}

export function AssetCreateScreen({ category }: { category: string | undefined }) {
  const router = useRouter();
  const snackbar = useSnackbar();
  const create = useCreateAssetMutation();
  const settings = useExchangeRateQuery();

  const toList = () => router.replace('/holdings');

  if (!isAssetCategory(category)) {
    return (
      <CategoryPicker
        onCancel={toList}
        onChoose={(chosen) => router.push(`/holdings/new-asset?category=${chosen}`)}
      />
    );
  }

  if (settings.isPending) {
    return (
      <LoadingState accessibilityLabel="Đang mở biểu mẫu tài sản" reservedHeight={480} statusLabel="Đang tải" />
    );
  }

  /**
   * A failed rate read is not "no rate declared": saving a USD asset then would store its first
   * valuation without the rate the user did declare. Retry before showing the form.
   */
  if (settings.isError && settings.data === undefined) {
    const failure = classifyApiError(settings.error);

    return (
      <ErrorState
        message="Không tải được tỷ giá USD/VND"
        onRetry={() => void settings.refetch()}
        onSafeReturn={toList}
        preserved={[
          failure.message,
          'Tỷ giá cần cho giá trị báo cáo của tài sản USD. Chưa có gì được lưu.',
          failure.referenceLabel,
        ]
          .filter(Boolean)
          .join(' ')}
        retryLabel="Thử lại"
        safeReturnLabel="Quay lại danh mục"
        testID="asset-create-rate-error"
        variant={failure.variant}
      />
    );
  }

  const rate = settings.data?.rate ?? null;

  return (
    <View style={styles.screen} testID="asset-create">
      <ScreenHeading>Tạo tài sản</ScreenHeading>
      <AssetForm
        initialValues={emptyAssetForm(category)}
        mode="create"
        onChangeCategory={() => router.replace('/holdings/new-asset')}
        onLeave={toList}
        onSubmit={async (values) => {
          const asset = await create.mutateAsync(toCreateBody(values, rate));

          snackbar.show({ message: `Đã lưu tài sản “${asset.name}”. Giá trị báo cáo đã được ghi nhận.` });
          router.replace(`/holdings/${asset.id}`);
        }}
        rate={rate}
        submitLabel="Lưu tài sản"
        testID="asset-create-form"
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
  back: {
    alignItems: 'flex-start',
  },
  group: {
    gap: spacing.sm,
  },
  groupHead: {
    alignItems: 'baseline',
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.sm,
    justifyContent: 'space-between',
    marginTop: spacing.sm,
  },
});
