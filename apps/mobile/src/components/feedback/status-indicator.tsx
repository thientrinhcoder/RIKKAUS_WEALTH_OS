import { StyleSheet, View } from 'react-native';
import { Text } from 'react-native-paper';

import { radius, statusTints, spacing } from '@/ui/tokens';
import { labelRoles } from '@/ui/typography';

/**
 * One generic indicator for the five shared tones, per the Product Owner decision of
 * 2026-09-27.
 *
 * On-track, at-risk and behind are goal vocabulary owned by the goals feature, which passes its
 * own label in. The shared kit never hard-codes goal language and never maps a goal state to a
 * tone on the domain's behalf.
 */
export const STATUS_TONES = ['success', 'warning', 'error', 'info', 'stale'] as const;

export type StatusTone = (typeof STATUS_TONES)[number];

/**
 * Section 12 requires a distinction to survive without colour, so each tone's 8pt dot has its own
 * shape and the label always carries the meaning in words.
 */
const DOT_SIZE = spacing.sm;
const ROUND = DOT_SIZE / 2;
const SQUARE = radius.input / 2;

const TONE_DOT: Record<StatusTone, { corner: number; rotate?: string }> = {
  success: { corner: ROUND },
  info: { corner: ROUND },
  warning: { corner: SQUARE },
  stale: { corner: SQUARE },
  error: { corner: SQUARE, rotate: '45deg' },
};

const TONE_TINT: Record<StatusTone, (typeof statusTints)[keyof typeof statusTints]> = {
  success: statusTints.success,
  warning: statusTints.warning,
  error: statusTints.error,
  info: statusTints.info,
  stale: statusTints.warning,
};

export interface StatusIndicatorProps {
  tone: StatusTone;
  /** Supplied by the caller. This component ships no default label text. */
  label: string;
  testID?: string;
}

export function StatusIndicator({ tone, label, testID = 'status' }: StatusIndicatorProps) {
  const tint = TONE_TINT[tone];
  const dot = TONE_DOT[tone];

  return (
    <View
      accessibilityLabel={label}
      accessibilityRole="text"
      style={[styles.indicator, { backgroundColor: tint.fill, borderColor: tint.border }]}
      testID={testID}
    >
      <View
        style={[
          styles.dot,
          { backgroundColor: tint.text, borderRadius: dot.corner },
          dot.rotate !== undefined && { transform: [{ rotate: dot.rotate }] },
        ]}
        testID={`${testID}-icon`}
      />
      <Text style={[labelRoles.statusLabel, { color: tint.text }]} testID={`${testID}-label`}>
        {label}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  indicator: {
    alignItems: 'center',
    alignSelf: 'flex-start',
    borderRadius: radius.input,
    borderWidth: 1,
    flexDirection: 'row',
    gap: spacing.sm,
    paddingHorizontal: spacing.sm,
    paddingVertical: spacing.base / 2,
  },
  dot: {
    height: DOT_SIZE,
    width: DOT_SIZE,
  },
});
