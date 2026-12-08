import { StyleSheet, View } from 'react-native';
import { Text } from 'react-native-paper';

import { classifyApiError } from '@/api';
import { ActionButton } from '@/components/action';
import { CardShell } from '@/components/data';
import { LoadingState } from '@/components/feedback';
import { fromFormValue, type DecimalString } from '@/money';
import { formatDate, parseIsoDate, type IsoDate } from '@/time';
import { spacing } from '@/ui/tokens';
import { useAppTheme } from '@/ui/theme';

import type { EntryType, Recurrence } from './cash-flow-catalog';
import { signedMoney } from './cash-flow-format';
import { PREVIEW_COUNT, useSchedulePreviewQuery, type PreviewRule } from './recurrence-queries';
import { OccurrenceRow, RecurrenceSummary, TimelineMark } from './recurrence-timeline';

export interface RecurrenceDraft {
  recurrence: Recurrence | '';
  effectiveDate: string;
  endDate: string;
  amount: string;
  amountValid: boolean;
  currency: 'VND' | 'USD' | '';
  entryType: EntryType | '';
}

/** The rule the API can preview, or why it cannot yet. */
function previewRule(draft: RecurrenceDraft): { rule: PreviewRule } | { reason: string } {
  const start = parseIsoDate(draft.effectiveDate);
  const end = draft.endDate === '' ? null : parseIsoDate(draft.endDate);

  if (draft.recurrence === '' || start === null) {
    return { reason: 'Chọn chu kỳ và ngày bắt đầu để xem lịch kỳ.' };
  }
  if (draft.endDate !== '' && end === null) {
    return { reason: 'Nhập ngày kết thúc hợp lệ để xem lịch kỳ.' };
  }
  if (end !== null && end < start) {
    return { reason: 'Ngày kết thúc không được trước ngày bắt đầu, nên chưa có lịch kỳ để xem.' };
  }

  return { rule: { recurrence: draft.recurrence, effectiveDate: start, endDate: end } };
}

/**
 * The form's recurrence aid: the rule in plain language, then its first six occurrences as the API
 * expands them. In edit it shows the schedule the save will produce. Shown only for a recurring
 * entry; it never blocks saving, since the entry is valid with or without a preview.
 */
export function RecurrencePreview({
  draft,
  mode,
  testID,
}: {
  draft: RecurrenceDraft;
  mode: 'create' | 'edit';
  testID: string;
}) {
  const theme = useAppTheme();
  const target = previewRule(draft);
  const query = useSchedulePreviewQuery('rule' in target ? target.rule : null);
  const title = mode === 'edit' ? 'Lịch kỳ sau khi lưu' : 'Xem trước lịch kỳ';

  if ('reason' in target) {
    return (
      <CardShell testID={`${testID}-idle`}>
        <Text accessibilityRole="header" variant="titleSmall">
          {title}
        </Text>
        <Text style={{ color: theme.colors.onSurfaceVariant }} variant="bodyMedium">
          {target.reason}
        </Text>
      </CardShell>
    );
  }

  const rule = target.rule;
  const amount = draft.amountValid ? (fromFormValue(draft.amount) as DecimalString | null) : null;
  const amountLabel =
    amount !== null && draft.currency !== '' && draft.entryType !== ''
      ? signedMoney(amount, draft.currency, draft.entryType)
      : undefined;

  return (
    <View style={styles.stack}>
      <RecurrenceSummary rule={rule} testID={`${testID}-summary`} />

      <CardShell testID={testID}>
        <Text accessibilityRole="header" variant="titleSmall">
          {title}
        </Text>
        <Text style={{ color: theme.colors.onSurfaceVariant }} variant="bodyMedium">
          {`${PREVIEW_COUNT} kỳ đầu tiên do hệ thống tính từ quy tắc trên. Mỗi kỳ thuộc đúng một kỳ báo cáo là tháng chứa ngày diễn ra.`}
        </Text>

        {query.isPending ? (
          <LoadingState
            accessibilityLabel="Đang dựng lịch kỳ"
            lines={4}
            reservedHeight={240}
            statusLabel="Đang dựng lịch kỳ"
            testID={`${testID}-loading`}
          />
        ) : query.data === undefined ? (
          <View accessibilityLiveRegion="assertive" style={styles.error} testID={`${testID}-error`}>
            <Text style={{ color: theme.colors.error }} variant="titleSmall">
              Không thể dựng lịch kỳ
            </Text>
            <Text variant="bodyMedium">
              {[
                classifyApiError(query.error).message,
                'Quy tắc vừa nhập được giữ nguyên và vẫn lưu được bản ghi.',
              ]
                .filter(Boolean)
                .join(' ')}
            </Text>
            <View style={styles.action}>
              <ActionButton
                onPress={() => void query.refetch()}
                testID={`${testID}-retry`}
                variant="secondary"
              >
                Thử lại
              </ActionButton>
            </View>
          </View>
        ) : (
          <View testID={`${testID}-list`}>
            <TimelineMark>{`Bắt đầu ${formatDate(rule.effectiveDate)} · tính cả ngày này`}</TimelineMark>
            {query.data.occurrences.map((occurrence) => (
              <OccurrenceRow
                amountLabel={amountLabel}
                lastDate={
                  query.data.continues
                    ? null
                    : (query.data.occurrences.at(-1)?.occurrenceDate ?? null)
                }
                income={draft.entryType === 'INCOME'}
                key={occurrence.occurrenceDate}
                occurrence={occurrence}
                testID={`${testID}-row-${occurrence.occurrenceDate}`}
              />
            ))}
            <TimelineMark testID={`${testID}-footer`}>
              {query.data.continues
                ? rule.endDate === null
                  ? 'Chuỗi tiếp tục · chưa có ngày kết thúc'
                  : `Còn các kỳ tiếp theo đến ${formatDate(rule.endDate as IsoDate)} · tính cả ngày này`
                : `Kết thúc ${formatDate(rule.endDate as IsoDate)} · tính cả ngày này`}
            </TimelineMark>
          </View>
        )}
      </CardShell>
    </View>
  );
}

const styles = StyleSheet.create({
  stack: {
    gap: spacing.md,
  },
  error: {
    gap: spacing.sm,
  },
  action: {
    alignItems: 'flex-start',
  },
});
