import { useEffect, useSyncExternalStore } from 'react';
import { StyleSheet, View } from 'react-native';
import { Text } from 'react-native-paper';

import { ActionButton } from '@/components/action';
import { CardShell } from '@/components/data';
import type { Goal } from '@/features/goals/goal-schema';
import { spacing } from '@/ui/tokens';
import { useAppTheme } from '@/ui/theme';

import {
  dateText,
  durationText,
  money,
  percent,
  projectionInputs,
  projectionMatchesGoal,
  projectionStatus,
  returnText,
} from './projection-catalog';
import type { GoalProjection } from './projection-schema';

export interface ProjectionChange {
  before: GoalProjection;
  after: GoalProjection;
}

/**
 * The last projection the detail showed for each goal, and the pending "what changed" pair, kept
 * outside React for the session: a return from the edit form may remount the detail, and the pair
 * must survive it until the user dismisses it.
 */
const lastShown = new Map<string, GoalProjection>();
const pending = new Map<string, ProjectionChange>();
const listeners = new Set<() => void>();

/** Keyed on the inputs as the user reads them, so a change the card cannot name is not a change. */
const inputsKey = (projection: GoalProjection) =>
  INPUTS.map((row) => row.text(projection)).join('|');

/** Forgets every remembered projection; the session clears it with the rest of its data. */
export function clearProjectionChanges() {
  lastShown.clear();
  pending.clear();
  emit();
}

function emit() {
  listeners.forEach((listener) => listener());
}

function subscribe(listener: () => void) {
  listeners.add(listener);

  return () => {
    listeners.delete(listener);
  };
}

function record(goalId: string, projection: GoalProjection) {
  const before = lastShown.get(goalId);
  lastShown.set(goalId, projection);

  if (before !== undefined && inputsKey(before) !== inputsKey(projection)) {
    pending.set(goalId, { before, after: projection });
    emit();
  }
}

/**
 * Records each projection the detail shows; when one arrives computed from different inputs than
 * the last, returns the pair until the user dismisses it. A projection that does not yet reflect
 * the stored goal (the re-read after a save is in flight) is never recorded.
 */
export function useProjectionChange(goal: Goal, projection: GoalProjection | undefined) {
  const change = useSyncExternalStore(subscribe, () => pending.get(goal.id) ?? null);

  useEffect(() => {
    if (projection !== undefined && projectionMatchesGoal(projection, goal)) {
      record(goal.id, projection);
    }
  }, [goal, projection]);

  return {
    change,
    dismiss: () => {
      pending.delete(goal.id);
      emit();
    },
  };
}

const OUTCOMES: { label: string; text: (p: GoalProjection) => string }[] = [
  { label: 'Phần trăm hoàn thành', text: (p) => percent(p.completionPercent) },
  { label: 'Số còn lại', text: (p) => money(p.remainingAmount) },
  { label: 'Thời gian còn lại', text: (p) => durationText(p.remainingMonths) },
  {
    label: 'Mức cần thiết mỗi tháng',
    text: (p) =>
      p.requiredMonthlyContribution === null
        ? 'Không khả dụng'
        : money(p.requiredMonthlyContribution),
  },
  {
    label: 'Dự phóng tại ngày đích',
    text: (p) =>
      p.projectedAtTargetDate === null ? 'Không khả dụng' : money(p.projectedAtTargetDate.total),
  },
  { label: 'Trạng thái', text: (p) => projectionStatus(p).label },
];

const INPUTS: { label: string; text: (p: GoalProjection) => string }[] = [
  { label: 'số tiền mục tiêu', text: (p) => amountOrUnset(projectionInputs(p).target) },
  { label: 'số đã phân bổ', text: (p) => amountOrUnset(projectionInputs(p).allocated) },
  { label: 'ngày đích', text: (p) => dateText(projectionInputs(p).targetDate) },
  { label: 'đóng góp hàng tháng', text: (p) => amountOrUnset(projectionInputs(p).planned) },
  { label: 'lợi suất kỳ vọng', text: (p) => returnText(projectionInputs(p).annualReturn) },
];

function amountOrUnset(value: ReturnType<typeof projectionInputs>['target']) {
  return value === null ? 'chưa nhập' : money(value);
}

/** One sentence naming the changed inputs and, when it moved, the status. */
export function changeSentence({ before, after }: ProjectionChange): string {
  const inputs = INPUTS.filter((row) => row.text(before) !== row.text(after)).map(
    (row) => `${row.label} từ ${row.text(before)} thành ${row.text(after)}`,
  );
  const from = projectionStatus(before).label;
  const to = projectionStatus(after).label;
  const status =
    from === to ? `Trạng thái vẫn là ${to}.` : `Trạng thái chuyển từ ${from} sang ${to}.`;

  return `Đã thay đổi: ${inputs.join('; ')}. ${status}`;
}

/**
 * "Điều gì đã thay đổi": before and after of the six outcomes, stacked label by label so it never
 * scrolls sideways at 360px. It states the arithmetic consequence only, never which value to pick.
 */
export function ProjectionChangeCard({
  change,
  onDismiss,
}: {
  change: ProjectionChange;
  onDismiss: () => void;
}) {
  const theme = useAppTheme();

  return (
    <CardShell testID="projection-change">
      <View style={styles.block}>
        <Text accessibilityRole="header" variant="titleMedium">
          Điều gì đã thay đổi
        </Text>
        <Text testID="projection-change-summary" variant="bodyMedium">
          {changeSentence(change)}
        </Text>
        {OUTCOMES.map((row) => {
          const before = row.text(change.before);
          const after = row.text(change.after);
          const changed = before !== after;

          return (
            <View
              key={row.label}
              style={[styles.row, { borderTopColor: theme.colors.outlineVariant }]}
              testID="projection-change-row"
            >
              <Text style={styles.label} variant="labelLarge">
                {row.label}
              </Text>
              <View style={styles.values}>
                <Text
                  style={[styles.figure, { color: theme.colors.onSurfaceVariant }]}
                  variant="bodyMedium"
                >
                  Trước: {before}
                </Text>
                <Text style={styles.figure} variant={changed ? 'titleSmall' : 'bodyMedium'}>
                  Sau: {after}
                  {changed ? '' : ' (không đổi)'}
                </Text>
              </View>
            </View>
          );
        })}
      </View>
      <View style={styles.actions}>
        <ActionButton onPress={onDismiss} testID="projection-change-dismiss" variant="text">
          Đã xem
        </ActionButton>
      </View>
    </CardShell>
  );
}

const styles = StyleSheet.create({
  block: {
    gap: spacing.sm,
  },
  row: {
    borderTopWidth: 1,
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.sm,
    paddingTop: spacing.sm,
  },
  label: {
    flexBasis: 180,
    flexGrow: 1,
  },
  values: {
    flexBasis: 220,
    flexGrow: 2,
    gap: 2,
  },
  figure: {
    fontVariant: ['tabular-nums'],
  },
  actions: {
    alignItems: 'flex-start',
  },
});
