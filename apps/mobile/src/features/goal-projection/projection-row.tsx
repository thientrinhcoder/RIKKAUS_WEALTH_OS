import { StyleSheet, View } from 'react-native';
import { ProgressBar, Text } from 'react-native-paper';

import { StatusIndicator } from '@/components/feedback';
import type { Goal } from '@/features/goals/goal-schema';
import { spacing } from '@/ui/tokens';
import { useAppTheme } from '@/ui/theme';

import {
  percent,
  projectionMatchesGoal,
  projectionStatus,
  rowLine,
  rowSummary,
} from './projection-catalog';
import { useGoalProjectionsQuery } from './projection-queries';
import type { GoalProjection } from './projection-schema';

/**
 * The list reads every projection with one request; each row picks its own. A projection that
 * does not yet reflect the goal as stored (a save that has not been re-read) is not shown.
 */
function useRowProjection(goal: Goal) {
  const query = useGoalProjectionsQuery();
  const projection = query.data?.find((item) => item.goalId === goal.id);
  const matches = projection !== undefined && projectionMatchesGoal(projection, goal);
  /**
   * Once no read is in flight, the latest projection is shown whatever it reflects, unless the
   * re-read failed: an unmarked out-of-date status would read as current.
   */
  const current = matches || (projection !== undefined && !query.isFetching && !query.isError);

  return { query, projection: current ? projection : undefined };
}

/** What a list card's accessible name adds for its projection, or nothing until it is known. */
export function useGoalProjectionSummary(goal: Goal): string | null {
  const { projection } = useRowProjection(goal);

  return projection === undefined ? null : rowSummary(projection);
}

export function ProjectionRow({ goal }: { goal: Goal }) {
  const theme = useAppTheme();
  const { query, projection } = useRowProjection(goal);
  const testID = `goal-row-${goal.id}-projection`;

  if (projection !== undefined) {
    return <RowFigures projection={projection} testID={testID} />;
  }

  /** Settled without this goal's projection: a failed read, or one that did not include it. */
  if (!query.isPending && !query.isFetching) {
    return (
      <Text
        style={{ color: theme.colors.onSurfaceVariant }}
        testID={`${testID}-error`}
        variant="bodyMedium"
      >
        Chưa tải được dự phóng. Mở mục tiêu để xem lại hoặc thử lại.
      </Text>
    );
  }

  /** Reserved, value-free placeholder: the figures never animate in. */
  return (
    <View
      aria-hidden
      importantForAccessibility="no-hide-descendants"
      style={styles.placeholder}
      testID={`${testID}-loading`}
    >
      <View style={[styles.bar, styles.short, { backgroundColor: theme.colors.surfaceVariant }]} />
      <View style={[styles.bar, { backgroundColor: theme.colors.surfaceVariant }]} />
      <View style={[styles.bar, { backgroundColor: theme.colors.surfaceVariant }]} />
    </View>
  );
}

function RowFigures({ projection, testID }: { projection: GoalProjection; testID: string }) {
  const theme = useAppTheme();
  const status = projectionStatus(projection);
  const completion = Number(projection.completionPercent);
  const shown = percent(projection.completionPercent);

  return (
    <View style={styles.block} testID={testID}>
      <StatusIndicator label={status.label} testID={`${testID}-status`} tone={status.tone} />
      <View
        accessibilityRole="progressbar"
        accessibilityValue={{ min: 0, max: 100, now: Math.floor(completion), text: shown }}
        aria-valuemax={100}
        aria-valuemin={0}
        aria-valuenow={Math.floor(completion)}
        style={styles.progress}
      >
        {/* Paper's bar sizes itself to 100% of its parent; a fixed track keeps the text below it. */}
        <View style={styles.track}>
          <ProgressBar color={theme.colors.primary} progress={Math.min(1, completion / 100)} />
        </View>
        <Text
          style={{ color: theme.colors.onSurfaceVariant }}
          testID={`${testID}-completion`}
          variant="bodyMedium"
        >
          Hoàn thành {shown}
        </Text>
      </View>
      <Text testID={`${testID}-line`} variant="bodyMedium">
        {rowLine(projection)}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  block: {
    gap: spacing.sm,
  },
  progress: {
    gap: spacing.xs,
  },
  track: {
    height: 4,
  },
  placeholder: {
    gap: spacing.sm,
    minHeight: 88,
    paddingVertical: spacing.xs,
  },
  bar: {
    borderRadius: 2,
    height: 14,
    width: '100%',
  },
  short: {
    width: 120,
  },
});
