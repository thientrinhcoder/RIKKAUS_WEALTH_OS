import { useRouter } from 'expo-router';
import { useState } from 'react';
import { StyleSheet, View } from 'react-native';
import { Text } from 'react-native-paper';

import { ActionButton } from '@/components/action';
import { CardShell } from '@/components/data';
import { StatusIndicator, useSnackbar } from '@/components/feedback';
import { ScreenHeading } from '@/components/shell/screen-heading';
import { sizing, spacing } from '@/ui/tokens';
import { useAppTheme } from '@/ui/theme';

import {
  LIABILITY_CATEGORIES,
  LIABILITY_CATEGORY_DESCRIPTIONS,
  LIABILITY_CATEGORY_LABELS,
  isLiabilityCategory,
  type LiabilityCategory,
} from './liability-catalog';
import { LiabilityForm } from './liability-form';
import { emptyLiabilityForm, toCreateBody } from './liability-form-model';
import { liabilityListHref } from './liability-list-memory';
import { useCreateLiabilityMutation } from './liability-queries';

/**
 * Step one of the create flow: choose one of the six categories. Nothing is preselected
 * (section 8) and `Tiếp tục` stays unavailable until a category is chosen; the category decides
 * whether `Không áp dụng` is offered for the schedule. Choosing opens the form as its own URL, so
 * back returns here.
 */
function CategoryPicker({
  initial,
  onContinue,
  onCancel,
}: {
  initial: LiabilityCategory | '';
  onContinue: (category: LiabilityCategory) => void;
  onCancel: () => void;
}) {
  const theme = useAppTheme();
  const [chosen, setChosen] = useState<LiabilityCategory | ''>(initial);

  return (
    <View style={styles.screen} testID="liability-category-picker">
      <View style={styles.back}>
        <ActionButton
          icon="arrow-left"
          onPress={onCancel}
          testID="liability-picker-cancel"
          variant="text"
        >
          Danh mục công nợ
        </ActionButton>
      </View>
      <ScreenHeading>Chọn danh mục công nợ</ScreenHeading>
      <Text style={{ color: theme.colors.onSurfaceVariant }} variant="bodyMedium">
        Không có lựa chọn mặc định. Danh mục quyết định khi nào có thể dùng “Không áp dụng” cho lịch
        thanh toán. 6 danh mục, bắt buộc chọn 1.
      </Text>

      <View style={styles.group}>
        {LIABILITY_CATEGORIES.map((category) => {
          const selected = chosen === category;

          return (
            <CardShell
              accessibilityLabel={`${LIABILITY_CATEGORY_LABELS[category]}. ${LIABILITY_CATEGORY_DESCRIPTIONS[category]}${
                selected ? ' Đang chọn.' : ''
              }`}
              key={category}
              onPress={() => setChosen(category)}
              testID={`liability-picker-${category}`}
            >
              <View style={styles.optionHead}>
                <Text variant="bodyLarge">{LIABILITY_CATEGORY_LABELS[category]}</Text>
                {selected ? (
                  <StatusIndicator
                    label="Đang chọn"
                    testID={`liability-picker-${category}-selected`}
                    tone="info"
                  />
                ) : null}
              </View>
              <Text style={{ color: theme.colors.onSurfaceVariant }} variant="bodyMedium">
                {LIABILITY_CATEGORY_DESCRIPTIONS[category]}
              </Text>
            </CardShell>
          );
        })}
      </View>

      <View style={styles.actions}>
        <ActionButton
          disabled={chosen === ''}
          onPress={() => {
            if (chosen !== '') onContinue(chosen);
          }}
          testID="liability-picker-continue"
          variant="primary"
        >
          Tiếp tục
        </ActionButton>
        <ActionButton onPress={onCancel} testID="liability-picker-cancel-bottom" variant="text">
          Hủy
        </ActionButton>
      </View>
      {chosen === '' ? (
        <Text style={{ color: theme.colors.onSurfaceVariant }} variant="bodyMedium">
          Chọn một danh mục để tiếp tục.
        </Text>
      ) : null}
    </View>
  );
}

export function LiabilityCreateScreen({ category }: { category: string | undefined }) {
  const router = useRouter();
  const snackbar = useSnackbar();
  const create = useCreateLiabilityMutation();

  const toList = () => router.replace(liabilityListHref() as never);

  if (!isLiabilityCategory(category)) {
    return (
      <CategoryPicker
        initial=""
        onCancel={toList}
        onContinue={(chosen) => router.push(`/holdings/new-liability?category=${chosen}`)}
      />
    );
  }

  return (
    <View style={styles.screen} testID="liability-create">
      <ScreenHeading>Tạo công nợ</ScreenHeading>
      <LiabilityForm
        initialValues={emptyLiabilityForm(category)}
        mode="create"
        onChangeCategory={() => router.replace('/holdings/new-liability')}
        onLeave={toList}
        onSubmit={async (values) => {
          const liability = await create.mutateAsync(toCreateBody(values));

          snackbar.show({
            message: `Đã lưu công nợ “${liability.name}”. Dư nợ, lịch và tài sản bảo đảm đã được ghi nhận.`,
          });
          router.replace(`/holdings/liabilities/${liability.id}`);
        }}
        submitLabel="Lưu công nợ"
        testID="liability-create-form"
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
  optionHead: {
    alignItems: 'center',
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.sm,
    justifyContent: 'space-between',
  },
  actions: {
    alignItems: 'center',
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.sm,
  },
});
