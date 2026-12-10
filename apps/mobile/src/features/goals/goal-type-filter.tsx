import { StyleSheet, View } from 'react-native';
import { Chip, Text } from 'react-native-paper';

import { spacing } from '@/ui/tokens';
import { useAppTheme } from '@/ui/theme';

import { GOAL_TYPES, GOAL_TYPE_LABELS, type GoalType } from './goal-catalog';

export interface GoalTypeFilterProps {
  value: readonly GoalType[];
  onChange: (next: GoalType[]) => void;
  testID: string;
}

/**
 * `Loại mục tiêu` takes several values at once (`Giáo dục` and `Mua nhà`), which the single-choice
 * select cannot express, so each type is a checkable chip. No chip selected means every type. The
 * caller holds the value, as section 8.1 requires of a filter control.
 */
export function GoalTypeFilter({ value, onChange, testID }: GoalTypeFilterProps) {
  const theme = useAppTheme();

  const toggle = (type: GoalType) => {
    const next = value.includes(type) ? value.filter((item) => item !== type) : [...value, type];

    /** Kept in catalog order, so the URL and the applied chips read the same whatever the click order. */
    onChange(GOAL_TYPES.filter((item) => next.includes(item)));
  };

  return (
    <View style={styles.field} testID={testID}>
      <Text nativeID={`${testID}-label`} variant="labelLarge">
        Loại mục tiêu
      </Text>
      <Text style={{ color: theme.colors.onSurfaceVariant }} variant="bodySmall">
        {value.length === 0 ? 'Tất cả loại' : `Đã chọn ${value.length} loại`}
      </Text>
      <View accessibilityLabel="Loại mục tiêu" style={styles.options}>
        {GOAL_TYPES.map((type) => {
          const checked = value.includes(type);

          return (
            <Chip
              accessibilityLabel={GOAL_TYPE_LABELS[type]}
              accessibilityRole="checkbox"
              accessibilityState={{ checked }}
              aria-checked={checked}
              key={type}
              mode="outlined"
              onPress={() => toggle(type)}
              selected={checked}
              showSelectedCheck
              testID={`${testID}-${type}`}
            >
              {GOAL_TYPE_LABELS[type]}
            </Chip>
          );
        })}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  field: {
    gap: spacing.xs,
  },
  options: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.xs,
  },
});
