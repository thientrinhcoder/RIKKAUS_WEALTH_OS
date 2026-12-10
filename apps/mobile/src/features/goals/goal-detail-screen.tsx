import { useQueryClient } from '@tanstack/react-query';
import { useRouter } from 'expo-router';
import { useState } from 'react';
import { StyleSheet, View } from 'react-native';
import { Text } from 'react-native-paper';

import { classifyApiError, useApiClient } from '@/api';
import { ActionButton } from '@/components/action';
import { CardShell } from '@/components/data';
import { LoadingState, useSnackbar } from '@/components/feedback';
import { useConfirm } from '@/components/overlay';
import { ScreenHeading } from '@/components/shell/screen-heading';
import {
  AssetLoadFailure,
  DetailRow,
  SectionTitle,
  isUnavailableTarget,
} from '@/features/assets/asset-screen-parts';
import type { DeletionImpact } from '@/features/assets/asset-schema';
import { formatDecimal, formatMoney, type DecimalString } from '@/money';
import { formatDate, formatTimestamp, todayInProductZone } from '@/time';
import { sizing, spacing } from '@/ui/tokens';
import { useAppTheme } from '@/ui/theme';

import { GOAL_TYPE_LABELS } from './goal-catalog';
import { goalListHref } from './goal-list-memory';
import { GoalProjectionSlot } from './goal-projection-slot';
import {
  fetchGoalDeletionImpact,
  forgetDeletedGoal,
  goalKeys,
  useDeleteGoalMutation,
  useGoalQuery,
} from './goal-queries';
import type { Goal } from './goal-schema';

/**
 * The consequence of a delete, read from the deletion-impact preview. No record refers to a goal
 * today, so the preview lists nothing; anything it does list is still said out loud.
 */
export function describeGoalDeletion(goal: Goal, impact: DeletionImpact): string {
  const lines = [`“${goal.name}” sẽ bị xóa khỏi danh sách mục tiêu. Không thể hoàn tác.`];

  for (const effect of impact.linkedEffects) {
    lines.push(
      `${effect.count} bản ghi liên kết sẽ ${effect.effect === 'DELETED' ? 'bị xóa' : 'bị gỡ liên kết'}.`,
    );
  }

  if (impact.linkedEffects.length === 0) {
    lines.push('Các bản ghi tài sản, công nợ và dòng tiền không thay đổi.');
  }

  return lines.join('\n');
}

const percent = (value: DecimalString) =>
  `${formatDecimal(value, { maxFractionDigits: 2, fractionStyle: 'trim' })}%/năm`;

export function GoalDetailScreen({ goalId }: { goalId: string }) {
  const router = useRouter();
  const theme = useAppTheme();
  const client = useApiClient();
  const queryClient = useQueryClient();
  const snackbar = useSnackbar();
  const { confirm, dialog } = useConfirm();
  const query = useGoalQuery(goalId);
  const remove = useDeleteGoalMutation(goalId);
  const [deleting, setDeleting] = useState(false);
  const [deleteError, setDeleteError] = useState<string | null>(null);

  const backToList = () => router.navigate(goalListHref() as never);

  if (query.isPending) {
    return (
      <LoadingState
        accessibilityLabel="Đang mở mục tiêu"
        lines={5}
        reservedHeight={320}
        statusLabel="Đang tải"
        testID="goal-detail-loading"
      />
    );
  }

  /** A failed background refetch keeps the loaded detail on screen. */
  if (query.data === undefined) {
    return (
      <AssetLoadFailure
        error={query.error}
        onBackToList={() => router.replace(goalListHref() as never)}
        onRetry={() => void query.refetch()}
        testID="goal-detail"
      />
    );
  }

  const goal = query.data;
  const overdue = goal.targetDate < todayInProductZone();
  const openEdit = () => router.push(`/goals/${goal.id}/edit`);

  const leaveAfterDelete = (message: string) => {
    router.replace(goalListHref() as never);
    queryClient.removeQueries({ queryKey: goalKeys.detail(goal.id) });
    snackbar.show({ message });
  };

  const startDelete = async () => {
    setDeleteError(null);
    setDeleting(true);

    try {
      const impact = await fetchGoalDeletionImpact(client, goal.id);
      const confirmed = await confirm({
        title: 'Xóa mục tiêu?',
        consequence: describeGoalDeletion(goal, impact),
        confirmLabel: 'Xóa mục tiêu',
        cancelLabel: 'Hủy',
      });

      if (!confirmed) return;

      await remove.mutateAsync();
      leaveAfterDelete(`Đã xóa mục tiêu “${goal.name}”.`);
    } catch (error) {
      /** Already gone, deleted elsewhere: leave rather than claim it is still there. */
      if (isUnavailableTarget(error)) {
        forgetDeletedGoal(queryClient, goal.id);
        leaveAfterDelete(`Mục tiêu “${goal.name}” không còn trong danh sách.`);
        return;
      }

      const failure = classifyApiError(error);

      setDeleteError(
        [
          'Không thể xóa mục tiêu.',
          failure.message,
          'Mục tiêu vẫn còn nguyên.',
          failure.referenceLabel,
        ]
          .filter(Boolean)
          .join(' '),
      );
    } finally {
      setDeleting(false);
    }
  };

  return (
    <View style={styles.screen} testID="goal-detail">
      <View style={styles.back}>
        <ActionButton
          icon="arrow-left"
          onPress={backToList}
          testID="goal-detail-back"
          variant="text"
        >
          Danh sách mục tiêu
        </ActionButton>
      </View>

      <Text
        style={{ color: theme.colors.onSurfaceVariant }}
        testID="goal-detail-type"
        variant="bodyMedium"
      >
        Mẫu: {GOAL_TYPE_LABELS[goal.type]}
      </Text>
      <ScreenHeading>{goal.name}</ScreenHeading>

      <CardShell testID="goal-detail-progress">
        <Text style={{ color: theme.colors.onSurfaceVariant }} variant="bodyMedium">
          Đã phân bổ
        </Text>
        <Text style={styles.figure} testID="goal-detail-allocated" variant="titleLarge">
          {formatMoney(goal.currentAllocatedAmount, 'VND')}
        </Text>
        <Text style={{ color: theme.colors.onSurfaceVariant }} variant="bodyMedium">
          trên mục tiêu {formatMoney(goal.targetAmount, 'VND')}
        </Text>
      </CardShell>

      <GoalProjectionSlot goal={goal} variant="detail" />

      <CardShell testID="goal-detail-inputs">
        <SectionTitle>Thông tin bạn đã nhập</SectionTitle>
        <DetailRow label="Số tiền mục tiêu" testID="goal-detail-target">
          {formatMoney(goal.targetAmount, 'VND')}
        </DetailRow>
        <DetailRow label="Đã phân bổ" testID="goal-detail-allocated-row">
          {formatMoney(goal.currentAllocatedAmount, 'VND')}
        </DetailRow>
        <DetailRow label="Ngày đích" testID="goal-detail-date">
          {overdue ? `${formatDate(goal.targetDate)} · đã qua` : formatDate(goal.targetDate)}
        </DetailRow>
        <DetailRow label="Đóng góp dự kiến mỗi tháng" testID="goal-detail-contribution">
          {goal.plannedMonthlyContribution === null
            ? 'Chưa nhập'
            : `${formatMoney(goal.plannedMonthlyContribution, 'VND')}/tháng`}
        </DetailRow>
        <DetailRow label="Lợi suất kỳ vọng" testID="goal-detail-return">
          {goal.expectedAnnualReturnPercent === null
            ? 'Chưa nhập'
            : percent(goal.expectedAnnualReturnPercent)}
        </DetailRow>
        <DetailRow label="Nguồn">Người dùng nhập thủ công</DetailRow>
        {goal.updatedAt === null ? null : (
          <DetailRow label="Cập nhật lần cuối" testID="goal-detail-updated">
            {formatTimestamp(goal.updatedAt)}
          </DetailRow>
        )}
        <Text
          style={{ color: theme.colors.onSurfaceVariant }}
          testID="goal-detail-return-note"
          variant="bodyMedium"
        >
          Lưu ý thông tin: lợi suất kỳ vọng là giả định do bạn nhập, không phải cam kết và không
          phải dự báo của hệ thống. Đây không phải tư vấn đầu tư.
        </Text>
      </CardShell>

      <View style={styles.actions}>
        <ActionButton
          icon="pencil-outline"
          onPress={openEdit}
          testID="goal-detail-edit"
          variant="secondary"
        >
          Sửa mục tiêu
        </ActionButton>
      </View>

      {/* Section 12: the destructive action is separated spatially from ordinary actions. */}
      <View style={[styles.danger, { borderTopColor: theme.colors.outlineVariant }]}>
        {deleteError === null ? null : (
          <Text
            accessibilityLiveRegion="assertive"
            style={{ color: theme.colors.error }}
            testID="goal-detail-delete-error"
            variant="bodyMedium"
          >
            {deleteError}
          </Text>
        )}
        <ActionButton
          loading={deleting}
          onPress={() => void startDelete()}
          testID="goal-detail-delete"
          variant="destructive"
        >
          Xóa mục tiêu
        </ActionButton>
      </View>

      {dialog}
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
  figure: {
    fontVariant: ['tabular-nums'],
  },
  actions: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.sm,
  },
  danger: {
    alignItems: 'flex-start',
    borderTopWidth: 1,
    gap: spacing.sm,
    marginTop: spacing.lg,
    paddingTop: spacing.lg,
  },
});
