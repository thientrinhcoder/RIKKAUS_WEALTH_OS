import type { ReactNode } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import { Text } from 'react-native-paper';

import { CardShell } from '@/components/data';
import { StatusIndicator } from '@/components/feedback';
import { formatDate, type IsoDate } from '@/time';
import { sizing, spacing } from '@/ui/tokens';
import { useAppTheme } from '@/ui/theme';

import {
  isFirstOccurrence,
  isLastOccurrence,
  occurrenceMeta,
  ruleNote,
  ruleSummary,
  type OccurrenceFacts,
  type RecurrenceRule,
} from './recurrence-format';

/**
 * The schedule spine of the design: a vertical line with one marker per occurrence. Every marker has
 * a shape and a text tag, never colour alone — a filled dot for the first occurrence, a hollow dot for
 * an ordinary one, a diamond for one moved to the month end, a filled square for the last.
 */
function Marker({
  occurrence,
  lastDate,
  recurring,
}: {
  occurrence: OccurrenceFacts;
  lastDate: IsoDate | null;
  recurring: boolean;
}) {
  const theme = useAppTheme();
  const first = recurring && isFirstOccurrence(occurrence);
  const last = isLastOccurrence(occurrence, lastDate);
  const shifted = occurrence.shiftedToMonthEnd;

  const style = shifted
    ? [styles.marker, styles.diamond, { backgroundColor: theme.colors.warning }]
    : last
      ? [styles.marker, styles.square, { backgroundColor: theme.colors.onSurface }]
      : first
        ? [styles.marker, styles.dot, { backgroundColor: theme.colors.primary }]
        : [
            styles.marker,
            styles.dot,
            {
              borderColor: theme.colors.primary,
              borderWidth: 2,
              backgroundColor: theme.colors.surface,
            },
          ];

  return <View accessibilityElementsHidden importantForAccessibility="no" style={style} />;
}

/** The text tags of an occurrence, shown beside its marker and read in its accessible name. */
function occurrenceTags(occurrence: OccurrenceFacts, lastDate: IsoDate | null, recurring: boolean) {
  const tags: { label: string; tone: 'info' | 'warning' }[] = [];

  if (recurring && isFirstOccurrence(occurrence)) tags.push({ label: 'Kỳ đầu tiên', tone: 'info' });
  if (occurrence.shiftedToMonthEnd) tags.push({ label: 'Đã dời về cuối tháng', tone: 'warning' });
  if (isLastOccurrence(occurrence, lastDate)) tags.push({ label: 'Kỳ cuối cùng', tone: 'info' });

  return tags;
}

export function OccurrenceTags({
  occurrence,
  lastDate,
  recurring = true,
  testID,
}: {
  occurrence: OccurrenceFacts;
  lastDate: IsoDate | null;
  recurring?: boolean;
  testID?: string;
}) {
  const tags = occurrenceTags(occurrence, lastDate, recurring);

  if (tags.length === 0) return null;

  return (
    <View style={styles.tags} testID={testID}>
      {tags.map((tag) => (
        <StatusIndicator key={tag.label} label={tag.label} tone={tag.tone} />
      ))}
    </View>
  );
}

export interface OccurrenceRowProps {
  occurrence: OccurrenceFacts;
  /** The series' last occurrence when the caller knows it from the API, else `null`. */
  lastDate: IsoDate | null;
  /** A one-time entry's single occurrence is not called the first of a series. */
  recurring?: boolean;
  /** `+ 24.000.000 ₫`; omitted while the form's amount is not valid yet. */
  amountLabel?: string;
  income?: boolean;
  /** Pressable rows open the occurrence's explanation. */
  onPress?: () => void;
  expanded?: boolean;
  /** Shown under the row when expanded. */
  children?: ReactNode;
  testID?: string;
}

export function OccurrenceRow({
  occurrence,
  lastDate,
  recurring = true,
  amountLabel,
  income,
  onPress,
  expanded = false,
  children,
  testID,
}: OccurrenceRowProps) {
  const theme = useAppTheme();
  const body = (
    <View style={styles.row}>
      <Marker lastDate={lastDate} occurrence={occurrence} recurring={recurring} />
      <View style={styles.rowMain}>
        <Text style={styles.figure} variant="titleSmall">
          {formatDate(occurrence.occurrenceDate)}
        </Text>
        <Text style={{ color: theme.colors.onSurfaceVariant }} variant="bodyMedium">
          {occurrenceMeta(occurrence)}
        </Text>
        <OccurrenceTags lastDate={lastDate} occurrence={occurrence} recurring={recurring} />
      </View>
      {amountLabel === undefined ? null : (
        <Text
          style={[
            styles.figure,
            styles.amount,
            { color: income ? theme.colors.success : theme.colors.error },
          ]}
          variant="bodyLarge"
        >
          {amountLabel}
        </Text>
      )}
    </View>
  );

  if (onPress === undefined) {
    return (
      <View style={styles.item} testID={testID}>
        {body}
      </View>
    );
  }

  return (
    <View
      style={[
        styles.item,
        expanded ? { backgroundColor: theme.colors.primaryContainer, borderRadius: 2 } : null,
      ]}
    >
      <Pressable
        accessibilityHint={expanded ? 'Thu gọn giải thích' : 'Mở giải thích vì sao có kỳ này'}
        accessibilityLabel={[
          formatDate(occurrence.occurrenceDate),
          occurrenceMeta(occurrence),
          ...occurrenceTags(occurrence, lastDate, recurring).map((tag) => tag.label.toLowerCase()),
          amountLabel,
        ]
          .filter(Boolean)
          .join(', ')}
        accessibilityRole="button"
        accessibilityState={{ expanded }}
        onPress={onPress}
        style={({ pressed }) => [styles.pressable, pressed ? { opacity: 0.85 } : null]}
        testID={testID}
      >
        {body}
      </Pressable>
      {expanded ? <View style={styles.expanded}>{children}</View> : null}
    </View>
  );
}

/** `Bắt đầu 31/01/2026 · tính cả ngày này`, a line on the spine between occurrences. */
export function TimelineMark({ children, testID }: { children: string; testID?: string }) {
  const theme = useAppTheme();

  return (
    <View style={styles.mark} testID={testID}>
      <View
        accessibilityElementsHidden
        importantForAccessibility="no"
        style={[styles.markRule, { backgroundColor: theme.colors.outline }]}
      />
      <Text style={{ color: theme.colors.onSurfaceVariant }} variant="labelLarge">
        {children}
      </Text>
    </View>
  );
}

/** `Diễn giải quy tắc`: the rule in one sentence, then what a short month does to it. */
export function RecurrenceSummary({
  rule,
  action,
  title = 'Diễn giải quy tắc',
  testID,
}: {
  rule: RecurrenceRule;
  action?: ReactNode;
  title?: string;
  testID?: string;
}) {
  const theme = useAppTheme();

  return (
    <CardShell testID={testID}>
      <Text accessibilityRole="header" variant="titleSmall">
        {title}
      </Text>
      <Text testID={testID === undefined ? undefined : `${testID}-sentence`} variant="bodyLarge">
        {ruleSummary(rule)}
      </Text>
      <Text style={{ color: theme.colors.onSurfaceVariant }} variant="bodyMedium">
        {ruleNote(rule)}
      </Text>
      {action === undefined ? null : <View style={styles.action}>{action}</View>}
    </CardShell>
  );
}

const styles = StyleSheet.create({
  item: {
    paddingHorizontal: spacing.xs,
  },
  pressable: {
    minHeight: sizing.minTouchTarget.android,
  },
  row: {
    alignItems: 'flex-start',
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.sm,
    paddingVertical: spacing.sm,
  },
  rowMain: {
    flexBasis: 180,
    flexGrow: 1,
    flexShrink: 1,
    gap: spacing.xs,
  },
  amount: {
    marginLeft: 'auto',
    textAlign: 'right',
  },
  figure: {
    fontVariant: ['tabular-nums'],
  },
  marker: {
    height: 12,
    marginTop: 4,
    width: 12,
  },
  dot: {
    borderRadius: 6,
  },
  square: {
    borderRadius: 1,
  },
  diamond: {
    borderRadius: 1,
    transform: [{ rotate: '45deg' }],
  },
  tags: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.xs,
  },
  expanded: {
    gap: spacing.sm,
    paddingBottom: spacing.md,
    paddingLeft: spacing.lg,
  },
  mark: {
    alignItems: 'center',
    flexDirection: 'row',
    gap: spacing.sm,
    paddingVertical: spacing.xs,
  },
  markRule: {
    height: 1,
    width: 12,
  },
  action: {
    alignItems: 'flex-start',
  },
});
