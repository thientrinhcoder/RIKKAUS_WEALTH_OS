import { useRouter } from 'expo-router';
import { StyleSheet, View } from 'react-native';
import { Text } from 'react-native-paper';

import { classifyApiError } from '@/api';
import { ActionButton } from '@/components/action';
import { CardShell } from '@/components/data';
import { EmptyState, ErrorState, LoadingState, StateView } from '@/components/feedback';
import { ScreenHeading } from '@/components/shell/screen-heading';
import { useGoalProjectionSummary } from '@/features/goal-projection';
import { formatMoney } from '@/money';
import { formatDate } from '@/time';
import { useBreakpoint } from '@/ui/responsive';
import { sizing, spacing } from '@/ui/tokens';
import { useAppTheme } from '@/ui/theme';

import { GOAL_TYPE_LABELS } from './goal-catalog';
import { GoalProjectionSlot } from './goal-projection-slot';
import { useGoalListQuery } from './goal-queries';
import type { Goal } from './goal-schema';

export const GOAL_LIST_ROUTE = '/goals';
export const GOAL_CREATE_ROUTE = '/goals/new';

/** `15.000.000 ₫/tháng`, or the plain statement that no contribution was entered. */
export function contributionText(goal: Goal): string {
  return goal.plannedMonthlyContribution === null
    ? 'Chưa nhập đóng góp dự kiến'
    : `Dự kiến góp ${formatMoney(goal.plannedMonthlyContribution, 'VND')}/tháng`;
}

/**
 * `Mục tiêu`: the viewer's goals in the API's order, nearest target date first. A card shows the
 * goal's own inputs; the projection (#88) arrives in the slot each card already mounts.
 */
export function GoalListScreen() {
  const router = useRouter();
  const theme = useAppTheme();
  const wide = useBreakpoint() !== 'phone';
  const list = useGoalListQuery();

  const goCreate = () => router.push(GOAL_CREATE_ROUTE);

  let body: React.ReactNode;

  if (list.isPending) {
    body = (
      <LoadingState
        accessibilityLabel="Đang tải danh sách mục tiêu"
        lines={6}
        reservedHeight={360}
        statusLabel="Đang tải"
        testID="goal-list-loading"
      />
    );
  } else if (list.isError && list.data === undefined) {
    const failure = classifyApiError(list.error);

    body = (
      <ErrorState
        message="Không thể tải danh sách mục tiêu"
        onRetry={() => void list.refetch()}
        onSafeReturn={() => router.replace('/')}
        preserved={[failure.message, 'Chưa có mục tiêu nào bị thay đổi.', failure.referenceLabel]
          .filter(Boolean)
          .join(' ')}
        retryLabel="Thử lại"
        safeReturnLabel="Quay lại Tổng quan"
        testID="goal-list-error"
        variant={failure.variant}
      />
    );
  } else if (list.data.length === 0) {
    body = (
      <EmptyState
        actionLabel="Chọn mẫu mục tiêu"
        detail="Tạo mục tiêu đầu tiên từ một trong bảy mẫu, hoặc bắt đầu bằng Mục tiêu khác."
        message="Chưa có mục tiêu nào"
        onAction={goCreate}
        testID="goal-list-empty"
      />
    );
  } else {
    body = (
      <View style={[styles.grid, wide ? styles.gridWide : null]} testID="goal-list-records">
        {list.data.map((goal) => (
          <View key={goal.id} style={wide ? styles.cellWide : undefined}>
            <GoalRow goal={goal} onPress={() => router.push(`/goals/${goal.id}`)} />
          </View>
        ))}
      </View>
    );
  }

  return (
    <View style={styles.screen} testID="goal-list">
      <ScreenHeading>Mục tiêu</ScreenHeading>
      <View style={styles.titleRow}>
        <Text
          style={[styles.titleText, { color: theme.colors.onSurfaceVariant }]}
          testID="goal-list-count"
          variant="bodyMedium"
        >
          {list.data === undefined || list.data.length === 0
            ? 'Mỗi mục tiêu dùng cùng một bộ trường, dù tạo từ mẫu nào.'
            : `${list.data.length} mục tiêu đang theo dõi, gần ngày đích nhất ở trên.`}
        </Text>
        <ActionButton icon="plus" onPress={goCreate} testID="goal-list-create" variant="secondary">
          Tạo mục tiêu
        </ActionButton>
      </View>

      {list.isError && list.data !== undefined ? (
        <RefreshFailure error={list.error} onRetry={() => void list.refetch()} />
      ) : null}

      {body}
    </View>
  );
}

function GoalRow({ goal, onPress }: { goal: Goal; onPress: () => void }) {
  const theme = useAppTheme();
  const allocated = formatMoney(goal.currentAllocatedAmount, 'VND');
  const target = formatMoney(goal.targetAmount, 'VND');
  const date = formatDate(goal.targetDate);
  /** The card's accessible name replaces its children for a screen reader, so it carries the projection too. */
  const projection = useGoalProjectionSummary(goal);

  return (
    <CardShell
      accessibilityLabel={`${goal.name}. ${GOAL_TYPE_LABELS[goal.type]}. Đã phân bổ ${allocated} trên mục tiêu ${target}. Ngày đích ${date}. ${contributionText(goal)}.${projection === null ? '' : ` ${projection}`}`}
      onPress={onPress}
      testID={`goal-row-${goal.id}`}
    >
      <View style={styles.rowHead}>
        <Text style={styles.rowName} variant="titleMedium">
          {goal.name}
        </Text>
        <Text
          style={[styles.tag, { borderColor: theme.colors.outlineVariant }]}
          testID={`goal-row-${goal.id}-type`}
          variant="labelMedium"
        >
          {GOAL_TYPE_LABELS[goal.type]}
        </Text>
      </View>

      <Text style={styles.figure} variant="titleMedium">
        {allocated}
      </Text>
      <Text style={{ color: theme.colors.onSurfaceVariant }} variant="bodyMedium">
        đã phân bổ trên mục tiêu {target}
      </Text>

      <GoalProjectionSlot goal={goal} variant="row" />

      <View style={[styles.meta, { borderTopColor: theme.colors.outlineVariant }]}>
        <Text variant="bodyMedium">Đến {date}</Text>
        <Text
          style={{
            color:
              goal.plannedMonthlyContribution === null
                ? theme.colors.onSurfaceVariant
                : theme.colors.onSurface,
          }}
          variant="bodyMedium"
        >
          {contributionText(goal)}
        </Text>
      </View>
    </CardShell>
  );
}

/** A background refetch failed while the loaded list is still on screen. */
function RefreshFailure({ error, onRetry }: { error: unknown; onRetry: () => void }) {
  const theme = useAppTheme();
  const failure = classifyApiError(error);

  return (
    <StateView
      action={
        <ActionButton onPress={onRetry} testID="goal-list-refresh-retry" variant="secondary">
          Thử lại
        </ActionButton>
      }
      detail={
        <Text style={{ color: theme.colors.onSurfaceVariant }} variant="bodyMedium">
          {[
            failure.message,
            'Danh sách bên dưới là dữ liệu đã tải trước đó và có thể chưa phải mới nhất.',
            failure.referenceLabel,
          ]
            .filter(Boolean)
            .join(' ')}
        </Text>
      }
      icon="alert-circle-outline"
      live="assertive"
      message="Không thể cập nhật danh sách mục tiêu"
      testID="goal-list-refresh-error"
      tone="error"
    />
  );
}

const styles = StyleSheet.create({
  screen: {
    gap: spacing.md,
    maxWidth: sizing.contentMaxWidth,
    width: '100%',
  },
  titleRow: {
    alignItems: 'center',
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.sm,
    justifyContent: 'space-between',
  },
  titleText: {
    flexBasis: 240,
    flexGrow: 1,
    flexShrink: 1,
  },
  grid: {
    gap: spacing.md,
  },
  /** Section 7.4 and the design: two columns from 768px so goals can be compared. */
  gridWide: {
    flexDirection: 'row',
    flexWrap: 'wrap',
  },
  cellWide: {
    flexBasis: 320,
    flexGrow: 1,
    maxWidth: '100%',
    minWidth: 0,
    width: '48%',
  },
  rowHead: {
    alignItems: 'flex-start',
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.sm,
    justifyContent: 'space-between',
  },
  rowName: {
    flexShrink: 1,
  },
  tag: {
    borderRadius: 2,
    borderWidth: 1,
    paddingHorizontal: spacing.sm,
    paddingVertical: 2,
  },
  figure: {
    fontVariant: ['tabular-nums'],
  },
  meta: {
    borderTopWidth: 1,
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.sm,
    justifyContent: 'space-between',
    paddingTop: spacing.sm,
  },
});
