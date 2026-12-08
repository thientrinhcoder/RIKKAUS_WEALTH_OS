import { useRouter } from 'expo-router';
import { useState, type ReactNode } from 'react';
import { StyleSheet, View } from 'react-native';
import { Text, TouchableRipple } from 'react-native-paper';

import { ActionButton } from '@/components/action';
import { CardShell } from '@/components/data';
import { StatusIndicator } from '@/components/feedback';
import { useBreakpoint } from '@/ui/responsive';
import { radius, sizing, spacing } from '@/ui/tokens';
import { useAppTheme } from '@/ui/theme';

import {
  NOTE_TEXT,
  OK_ACTION,
  SOURCE_LABELS,
  actionText,
  completionFor,
  findingStatus,
  findingTitle,
  hasRecordName,
  observationText,
  reasonText,
  recordHref,
  recordKind,
  recordLabel,
  ruleName,
  thresholdText,
  tierLabel,
  FAMILY_TITLES,
} from './advisor-catalog';
import type {
  AdvisorFinding,
  AdvisorRecord,
  AdvisorSourceId,
  AdvisorSuggestion,
  NoteId,
} from './advisor-schema';

/** Records shown before the list folds; a merged action can carry ten or more. */
const VISIBLE_RECORDS = 5;

/** The source badge and the rule name: where a finding is computed, for traceability (#90 §02). */
export function SourceLine({ source, rule }: { source: AdvisorSourceId; rule: string }) {
  const theme = useAppTheme();
  const accent = source === 'GOAL_PROJECTION' ? theme.colors.heritageGold : theme.colors.info;

  return (
    <View style={styles.sourceLine}>
      <View style={[styles.badge, { borderColor: accent }]}>
        <Text style={{ color: theme.colors.onSurface }} variant="labelSmall">
          {SOURCE_LABELS[source]}
        </Text>
      </View>
      <Text style={[styles.flex, { color: theme.colors.onSurfaceVariant }]} variant="bodySmall">
        Quy tắc: {rule}
      </Text>
    </View>
  );
}

/** One labelled line of the five-line evidence block. */
function EvidenceLine({
  label,
  children,
  testID,
}: {
  label: string;
  children: ReactNode;
  testID: string;
}) {
  const theme = useAppTheme();

  return (
    <View style={styles.evidenceLine} testID={testID}>
      <Text style={[styles.evidenceLabel, { color: theme.colors.primary }]} variant="labelMedium">
        {label}
      </Text>
      {typeof children === 'string' ? <Text variant="bodyMedium">{children}</Text> : children}
    </View>
  );
}

/**
 * `Dữ liệu liên quan`: each affected record opens its own screen. A long union folds after five,
 * with the count in the toggle so nothing is hidden silently.
 */
export function RecordLinks({
  records,
  testID,
}: {
  records: readonly AdvisorRecord[];
  testID: string;
}) {
  const router = useRouter();
  const theme = useAppTheme();
  const [expanded, setExpanded] = useState(false);
  const shown = expanded ? records : records.slice(0, VISIBLE_RECORDS);
  const hidden = records.length - shown.length;

  if (records.length === 0) {
    return (
      <Text style={{ color: theme.colors.onSurfaceVariant }} variant="bodyMedium">
        Không có bản ghi riêng; mục này đọc chỉ số tổng hợp.
      </Text>
    );
  }

  return (
    <View style={styles.records} testID={testID}>
      {shown.map((record, index) => {
        const href = recordHref(record);
        const named = hasRecordName(record);
        const ordinal = named
          ? undefined
          : records
              .slice(0, index + 1)
              .filter((row) => row.sourceType === record.sourceType && !hasRecordName(row)).length;
        const label = recordLabel(record, ordinal);
        const kind = named ? ` · ${recordKind(record)}` : '';

        return href === null ? (
          <Text key={`${record.sourceType}-${index}`} variant="bodyMedium">
            {label}
            {kind}
          </Text>
        ) : (
          <TouchableRipple
            accessibilityHint="Mở bản ghi"
            accessibilityLabel={`${label}${kind.replace(' · ', ', ')}`}
            accessibilityRole="link"
            key={`${record.sourceType}-${record.sourceId ?? index}`}
            onPress={() => router.push(href as never)}
            style={styles.recordLink}
            testID={`${testID}-${index}`}
          >
            <Text variant="bodyMedium">
              <Text style={[styles.link, { color: theme.colors.primary }]}>{label}</Text>
              <Text style={{ color: theme.colors.onSurfaceVariant }}>{kind}</Text>
            </Text>
          </TouchableRipple>
        );
      })}
      {records.length <= VISIBLE_RECORDS ? null : (
        <ActionButton
          icon={expanded ? 'chevron-up' : 'chevron-down'}
          onPress={() => setExpanded((value) => !value)}
          testID={`${testID}-toggle`}
          variant="text"
        >
          {expanded ? 'Thu gọn danh sách bản ghi' : `Xem thêm ${hidden} bản ghi`}
        </ActionButton>
      )}
    </View>
  );
}

function Notes({ noteIds }: { noteIds: readonly NoteId[] }) {
  return <Text variant="bodyMedium">{noteIds.map((id) => NOTE_TEXT[id]).join(' ')}</Text>;
}

/**
 * The five-line block of one finding (design #90 §02): Quan sát, Ngưỡng tham chiếu, Dữ liệu liên
 * quan, Hành động đề xuất, Lưu ý. The same component serves every item and every source.
 */
export function FindingEvidence({
  finding,
  month,
  action,
  testID,
}: {
  finding: AdvisorFinding;
  month: string;
  /** The suggestion's action, or the `Đang ổn` frame; `null` for an unevaluated finding. */
  action: string | null;
  testID: string;
}) {
  return (
    <View style={styles.evidence}>
      <EvidenceLine label="Quan sát" testID={`${testID}-observed`}>
        {observationText(finding, month)}
      </EvidenceLine>
      <EvidenceLine label="Ngưỡng tham chiếu" testID={`${testID}-threshold`}>
        {thresholdText(finding)}
      </EvidenceLine>
      <EvidenceLine label="Dữ liệu liên quan" testID={`${testID}-records-line`}>
        <RecordLinks records={finding.affectedRecords} testID={`${testID}-records`} />
      </EvidenceLine>
      {action === null ? null : (
        <EvidenceLine label="Hành động đề xuất" testID={`${testID}-action`}>
          {action}
        </EvidenceLine>
      )}
      <EvidenceLine label="Lưu ý" testID={`${testID}-note`}>
        <Notes noteIds={[finding.noteId]} />
      </EvidenceLine>
    </View>
  );
}

/**
 * One action to consider. A merged action lists every finding it came from, each with its own
 * observation and threshold, then the union of records, one action and the notes.
 */
export function SuggestionCard({
  suggestion,
  findings,
  month,
  onOpenFinding,
  testID,
}: {
  suggestion: AdvisorSuggestion;
  findings: readonly AdvisorFinding[];
  month: string;
  onOpenFinding: (finding: AdvisorFinding) => void;
  testID: string;
}) {
  const theme = useAppTheme();
  const title = FAMILY_TITLES[suggestion.actionFamily];
  const action = actionText(suggestion);

  return (
    <CardShell testID={testID}>
      <View style={styles.cardTop}>
        <Text
          style={[styles.rank, { color: theme.colors.onSurfaceVariant }]}
          testID={`${testID}-rank`}
          variant="labelLarge"
        >
          {suggestion.rank}.
        </Text>
        <Text accessibilityRole="header" style={styles.flex} variant="titleMedium">
          {title}
        </Text>
        {suggestion.priority ? (
          <View
            accessible
            accessibilityLabel="Ưu tiên"
            style={[styles.priority, { borderColor: theme.colors.primary }]}
            testID={`${testID}-priority`}
          >
            <Text style={{ color: theme.colors.primary }} variant="labelMedium">
              Ưu tiên
            </Text>
          </View>
        ) : null}
      </View>
      <Text
        style={{ color: theme.colors.onSurfaceVariant }}
        testID={`${testID}-tier`}
        variant="bodySmall"
      >
        Bậc {suggestion.tier} · {tierLabel(suggestion.tier)}
        {findings.length > 1 ? ` · gộp ${findings.length} nhận định cùng bản ghi` : ''}
      </Text>

      <View style={styles.evidence}>
        {findings.map((finding, index) => (
          <View
            key={finding.findingId}
            style={[styles.findingPart, { borderColor: theme.colors.outlineVariant }]}
            testID={`${testID}-finding-${index}`}
          >
            {finding.source === 'GOAL_PROJECTION' ? (
              <Text variant="titleSmall">{findingTitle(finding)}</Text>
            ) : null}
            <SourceLine rule={ruleName(finding)} source={finding.source} />
            <EvidenceLine label="Quan sát" testID={`${testID}-finding-${index}-observed`}>
              {observationText(finding, month)}
            </EvidenceLine>
            <EvidenceLine label="Ngưỡng tham chiếu" testID={`${testID}-finding-${index}-threshold`}>
              {thresholdText(finding)}
            </EvidenceLine>
            <ActionButton
              accessibilityLabel={`Xem chi tiết ${findingTitle(finding)}`}
              onPress={() => onOpenFinding(finding)}
              testID={`${testID}-finding-${index}-open`}
              variant="text"
            >
              Xem chi tiết
            </ActionButton>
          </View>
        ))}
        <EvidenceLine label="Dữ liệu liên quan" testID={`${testID}-records-line`}>
          <RecordLinks records={suggestion.affectedRecords} testID={`${testID}-records`} />
        </EvidenceLine>
        <EvidenceLine label="Hành động đề xuất" testID={`${testID}-action`}>
          {action}
        </EvidenceLine>
        <EvidenceLine label="Lưu ý" testID={`${testID}-note`}>
          <Notes noteIds={suggestion.noteIds} />
        </EvidenceLine>
      </View>
    </CardShell>
  );
}

/**
 * A finding of `Cần chú ý` or `Đang ổn` as a card: status in text and shape, the observation, the
 * threshold, and the path to its detail.
 */
export function FindingCard({
  finding,
  month,
  onPress,
  testID,
}: {
  finding: AdvisorFinding;
  month: string;
  onPress: () => void;
  testID: string;
}) {
  const theme = useAppTheme();
  const status = findingStatus(finding);
  const title = findingTitle(finding);
  const observation = observationText(finding, month);

  return (
    <CardShell
      accessibilityLabel={`${title}. ${status.label}. ${observation} Xem chi tiết`}
      onPress={onPress}
      testID={testID}
    >
      <View style={styles.cardTop}>
        <Text style={styles.flex} testID={`${testID}-title`} variant="titleMedium">
          {title}
        </Text>
        <StatusIndicator label={status.label} testID={`${testID}-status`} tone={status.tone} />
      </View>
      <SourceLine rule={ruleName(finding)} source={finding.source} />
      <Text testID={`${testID}-observed`} variant="bodyMedium">
        {observation}
      </Text>
      <Text style={{ color: theme.colors.onSurfaceVariant }} variant="bodySmall">
        {thresholdText(finding)}
      </Text>
      <Text style={[styles.more, { color: theme.colors.primary }]} variant="labelLarge">
        Xem chi tiết
      </Text>
    </CardShell>
  );
}

/** The action line of a finding on its detail view, from the response's suggestions. */
export function findingAction(
  finding: AdvisorFinding,
  suggestions: readonly AdvisorSuggestion[],
): string | null {
  if (finding.status === 'OK') return OK_ACTION;
  if (finding.status === 'NOT_EVALUATED') return null;

  const suggestion = suggestions.find((item) => item.findingIds.includes(finding.findingId));

  return suggestion === undefined ? null : actionText(suggestion);
}

/**
 * `Chưa đủ dữ liệu`: findings that could not be judged, above the groups. Each says why, in words,
 * with the path to complete it; the dashed outline and hollow status dot set it apart from a judged
 * item without relying on colour.
 */
export function UnevaluatedBlock({
  findings,
  month,
  onOpenFinding,
  testID,
}: {
  findings: readonly AdvisorFinding[];
  month: string;
  onOpenFinding: (finding: AdvisorFinding) => void;
  testID: string;
}) {
  const router = useRouter();
  const theme = useAppTheme();

  return (
    <View style={[styles.unevaluated, { borderColor: theme.colors.outline }]} testID={testID}>
      {findings.map((finding, index) => {
        const fix = completionFor(finding, month);

        return (
          <View
            key={finding.findingId}
            style={[
              styles.unevaluatedRow,
              index > 0 && { borderTopColor: theme.colors.outlineVariant, borderTopWidth: 1 },
            ]}
            testID={`${testID}-${index}`}
          >
            <View style={styles.cardTop}>
              <Text style={styles.flex} variant="titleSmall">
                {findingTitle(finding)}
              </Text>
              <StatusIndicator label="Chưa đánh giá được" tone="info" />
            </View>
            <SourceLine rule={ruleName(finding)} source={finding.source} />
            <Text testID={`${testID}-${index}-reason`} variant="bodyMedium">
              {reasonText(finding)}
            </Text>
            <View style={styles.actions}>
              {fix === null ? null : (
                <ActionButton
                  onPress={() => router.push(fix.href as never)}
                  testID={`${testID}-${index}-fix`}
                  variant="secondary"
                >
                  {fix.label}
                </ActionButton>
              )}
              <ActionButton
                accessibilityLabel={`Xem chi tiết ${findingTitle(finding)}`}
                onPress={() => onOpenFinding(finding)}
                testID={`${testID}-${index}-open`}
                variant="text"
              >
                Xem chi tiết
              </ActionButton>
            </View>
          </View>
        );
      })}
    </View>
  );
}

/** A group heading whose count is part of the heading, so a screen reader reads it at once. */
export function GroupHeading({
  title,
  count,
  caption,
  testID,
}: {
  title: string;
  count: number;
  caption?: string;
  testID: string;
}) {
  const theme = useAppTheme();

  return (
    <View style={styles.groupHeading}>
      <Text accessibilityRole="header" testID={testID} variant="titleLarge">
        {title} ({count})
      </Text>
      {caption === undefined ? null : (
        <Text style={{ color: theme.colors.onSurfaceVariant }} variant="bodyMedium">
          {caption}
        </Text>
      )}
    </View>
  );
}

/** One column on a phone, two from the tablet width up (design #90 §05). */
export function CardGrid({ children }: { children: ReactNode[] }) {
  const wide = useBreakpoint() !== 'phone';

  return (
    <View style={[styles.grid, wide && styles.gridWide]}>
      {children.map((child, index) => (
        <View key={index} style={wide ? styles.gridItem : undefined}>
          {child}
        </View>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  flex: {
    flex: 1,
    flexShrink: 1,
  },
  sourceLine: {
    alignItems: 'center',
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.sm,
  },
  badge: {
    borderRadius: radius.input,
    borderWidth: 1,
    paddingHorizontal: spacing.sm,
    paddingVertical: 2,
  },
  evidence: {
    gap: spacing.md,
  },
  evidenceLine: {
    gap: spacing.xs,
  },
  evidenceLabel: {
    letterSpacing: 0.5,
  },
  records: {
    gap: spacing.xs,
  },
  recordLink: {
    justifyContent: 'center',
    minHeight: sizing.minControlHeight,
  },
  link: {
    textDecorationLine: 'underline',
  },
  cardTop: {
    alignItems: 'flex-start',
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.sm,
  },
  rank: {
    fontVariant: ['tabular-nums'],
  },
  priority: {
    borderRadius: radius.input,
    borderWidth: 1,
    paddingHorizontal: spacing.sm,
    paddingVertical: 2,
  },
  findingPart: {
    borderLeftWidth: 2,
    gap: spacing.sm,
    paddingLeft: spacing.md,
  },
  more: {
    alignSelf: 'flex-end',
  },
  unevaluated: {
    borderRadius: radius.input,
    borderStyle: 'dashed',
    borderWidth: 1,
    padding: spacing.md,
  },
  unevaluatedRow: {
    gap: spacing.sm,
    paddingVertical: spacing.sm,
  },
  actions: {
    alignItems: 'center',
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.sm,
  },
  groupHeading: {
    gap: spacing.xs,
  },
  grid: {
    gap: spacing.md,
  },
  gridWide: {
    flexDirection: 'row',
    flexWrap: 'wrap',
  },
  gridItem: {
    flexBasis: 300,
    flexGrow: 1,
  },
});
