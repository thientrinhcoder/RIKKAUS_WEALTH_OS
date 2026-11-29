import type { ReactNode } from 'react';
import { StyleSheet } from 'react-native';
import { Surface, TouchableRipple } from 'react-native-paper';

import { elevation, surfaceElevation } from '@/ui/elevation';
import { radius, rules, sizing, spacing } from '@/ui/tokens';
import { useAppTheme } from '@/ui/theme';

/**
 * The shared surface every card variant composes: padding, radius, elevation and press
 * semantics from docs/design-guidelines.md section 5.3.
 *
 * A card that does nothing when pressed exposes no button role, so a screen reader never offers
 * an action that does not exist.
 */
export interface CardShellProps {
  children: ReactNode;
  /** Supplying this makes the card tappable and requires an accessible name. */
  onPress?: () => void;
  accessibilityLabel?: string;
  testID?: string;
}

export function CardShell({ children, onPress, accessibilityLabel, testID }: CardShellProps) {
  const theme = useAppTheme();
  const lift = surfaceElevation(onPress === undefined ? elevation.flat : elevation.raisedCard);

  /** Section 5.3.1: a hairline border, a 2pt navy top rule, 24pt padding, 2pt radius. */
  const surface = (
    <Surface
      elevation={lift.level}
      style={[
        styles.card,
        {
          backgroundColor: theme.colors.surface,
          borderColor: theme.colors.outlineVariant,
          borderTopColor: theme.colors.brandNavy,
        },
        lift.style,
      ]}
      testID={onPress === undefined ? testID : undefined}
    >
      {children}
    </Surface>
  );

  if (onPress === undefined) {
    return surface;
  }

  return (
    <TouchableRipple
      accessibilityLabel={accessibilityLabel}
      accessibilityRole="button"
      borderless
      onPress={onPress}
      style={styles.pressable}
      testID={testID}
    >
      {surface}
    </TouchableRipple>
  );
}

const styles = StyleSheet.create({
  card: {
    borderRadius: radius.card,
    borderTopWidth: rules.cardTop,
    borderWidth: 1,
    gap: spacing.sm,
    padding: spacing.lg,
  },
  pressable: {
    borderRadius: radius.card,
    minHeight: sizing.minTouchTarget.android,
  },
});
