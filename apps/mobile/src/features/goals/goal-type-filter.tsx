import { StyleSheet, View } from 'react-native';
import { Icon, Text, TouchableRipple } from 'react-native-paper';

import { radius, sizing, spacing } from '@/ui/tokens';
import { useAppTheme } from '@/ui/theme';

import { GOAL_TYPES, GOAL_TYPE_LABELS, type GoalType } from './goal-catalog';

export interface GoalTypeFilterProps {
  value: readonly GoalType[];
  onChange: (next: GoalType[]) => void;
  testID: string;
}

/**
 * `Loại mục tiêu` takes several values at once (`Giáo dục` and `Mua nhà`), which the single-choice
 * select cannot express, so each type is a checkbox drawn as a chip. Paper's `Chip` reports
 * `selected` rather than `checked`, so the option is built the way the segmented control is, with
 * the checked state on the element itself. No chip selected means every type. The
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
            <TouchableRipple
              accessibilityLabel={GOAL_TYPE_LABELS[type]}
              accessibilityRole="checkbox"
              accessibilityState={{ checked }}
              aria-checked={checked}
              key={type}
              onPress={() => toggle(type)}
              style={[
                styles.option,
                {
                  backgroundColor: checked ? theme.colors.primaryContainer : theme.colors.surface,
                  borderColor: checked ? theme.colors.primary : theme.colors.outline,
                },
              ]}
              testID={`${testID}-${type}`}
            >
              <View style={styles.optionBody}>
                {checked ? (
                  <Icon color={theme.colors.onPrimaryContainer} size={16} source="check" />
                ) : null}
                <Text
                  style={{
                    color: checked ? theme.colors.onPrimaryContainer : theme.colors.onSurface,
                  }}
                  variant="labelLarge"
                >
                  {GOAL_TYPE_LABELS[type]}
                </Text>
              </View>
            </TouchableRipple>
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
  option: {
    borderRadius: radius.input,
    borderWidth: 1,
    justifyContent: 'center',
    minHeight: sizing.minTouchTarget.web,
    paddingHorizontal: spacing.sm,
  },
  optionBody: {
    alignItems: 'center',
    flexDirection: 'row',
    gap: spacing.xs,
  },
});
