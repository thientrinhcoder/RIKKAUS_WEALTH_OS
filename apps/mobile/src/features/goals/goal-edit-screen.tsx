import { useRouter } from 'expo-router';
import { StyleSheet, View } from 'react-native';

import { LoadingState, useSnackbar } from '@/components/feedback';
import { ScreenHeading } from '@/components/shell/screen-heading';
import { AssetLoadFailure } from '@/features/assets/asset-screen-parts';
import { sizing, spacing } from '@/ui/tokens';

import { GoalForm } from './goal-form';
import { goalToFormValues, toGoalBody } from './goal-form-model';
import { goalListHref } from './goal-list-memory';
import { useGoalQuery, useUpdateGoalMutation } from './goal-queries';

/**
 * Edits a goal. `PUT` replaces every field, the type included, so the form starts from all
 * seven stored values and sends them all back. The stored target date may stay even once passed.
 */
export function GoalEditScreen({ goalId }: { goalId: string }) {
  const router = useRouter();
  const snackbar = useSnackbar();
  const query = useGoalQuery(goalId);
  const update = useUpdateGoalMutation(goalId);

  /** The edit was opened from the detail: return to it rather than stacking a second copy. */
  const toDetail = () => (router.canGoBack() ? router.back() : router.replace(`/goals/${goalId}`));

  if (query.isPending) {
    return (
      <LoadingState
        accessibilityLabel="Đang mở mục tiêu"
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
        onBackToList={() => router.replace(goalListHref() as never)}
        onRetry={() => void query.refetch()}
        testID="goal-edit"
      />
    );
  }

  return (
    <View style={styles.screen} testID="goal-edit">
      <ScreenHeading>Sửa mục tiêu</ScreenHeading>
      <GoalForm
        initialValues={goalToFormValues(query.data)}
        mode="edit"
        onLeave={toDetail}
        onSubmit={async (values) => {
          const goal = await update.mutateAsync(toGoalBody(values));

          snackbar.show({ message: `Đã lưu mục tiêu “${goal.name}”. Thay đổi đã được cập nhật.` });
          toDetail();
        }}
        storedTargetDate={query.data.targetDate}
        submitLabel="Lưu thay đổi"
        testID="goal-edit-form"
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
