import { useLocalSearchParams, useRouter } from 'expo-router';
import { StyleSheet, View } from 'react-native';
import { Text } from 'react-native-paper';

import { classifyApiError } from '@/api';
import { ActionButton } from '@/components/action';
import { CardShell, SegmentedControl } from '@/components/data';
import { ErrorState, LoadingState, StatusIndicator } from '@/components/feedback';
import { ScreenHeading } from '@/components/shell/screen-heading';
import { AssetLoadFailure } from '@/features/assets/asset-screen-parts';
import { formatDate, todayInProductZone } from '@/time';
import { sizing, spacing } from '@/ui/tokens';
import { useAppTheme } from '@/ui/theme';

import {
  CATEGORY_LABELS,
  ENTRY_TYPE_LABELS,
  formatMonth,
  monthOf,
  shiftMonth,
  type MonthKey,
} from './cash-flow-catalog';
import { cadenceLine, signedMoney } from './cash-flow-format';
import { cashFlowListHref } from './cash-flow-list-memory';
import { useCashFlowEntryQuery } from './cash-flow-queries';
import type { CashFlowEntry } from './cash-flow-schema';
import {
  WINDOW_MONTHS,
  explainOccurrence,
  readWindowParams,
  type OccurrenceWindow,
  type WindowMonths,
} from './recurrence-format';
import { useEntryOccurrencesQuery, type EntryOccurrence } from './recurrence-queries';
import { OccurrenceRow, RecurrenceSummary, TimelineMark } from './recurrence-timeline';

const WINDOW_ITEMS = WINDOW_MONTHS.map((months) => ({
  value: String(months),
  label: `${months} tháng`,
}));

/** Occurrences grouped by the report month that owns them, in date order. */
function byMonth(occurrences: readonly EntryOccurrence[]) {
  const groups: { month: MonthKey; items: EntryOccurrence[] }[] = [];

  for (const occurrence of occurrences) {
    const month = monthOf(occurrence.occurrenceDate);
    const last = groups.at(-1);

    if (last?.month === month) last.items.push(occurrence);
    else groups.push({ month, items: [occurrence] });
  }

  return groups;
}

/**
 * One entry's schedule: the occurrences the API lists for it in a window of whole months, grouped
 * by report month, each with `Vì sao có kỳ này` and a way back to the entry it comes from. The
 * window, its length and the opened occurrence live in the URL (`?from=2026-12&months=6&date=…`).
 */
export function RecurrenceOccurrencesScreen({ entryId }: { entryId: string }) {
  const router = useRouter();
  const params = useLocalSearchParams<{ from?: string; months?: string; date?: string }>();
  const currentMonth = monthOf(todayInProductZone());
  const window = readWindowParams(params, currentMonth);
  const entryQuery = useCashFlowEntryQuery(entryId);
  const occurrences = useEntryOccurrencesQuery(entryId, window, entryQuery.data !== undefined);

  const setWindow = (next: Partial<Pick<OccurrenceWindow, 'month' | 'months'>>) =>
    router.setParams({
      from: next.month ?? window.month,
      months: String(next.months ?? window.months),
      date: undefined,
    } as never);

  if (entryQuery.isPending) {
    return (
      <LoadingState
        accessibilityLabel="Đang tải lịch kỳ"
        lines={6}
        reservedHeight={480}
        statusLabel="Đang tải lịch kỳ"
        testID="recurrence-occurrences-loading"
      />
    );
  }

  if (entryQuery.data === undefined) {
    return (
      <AssetLoadFailure
        error={entryQuery.error}
        onBackToList={() => router.replace(cashFlowListHref() as never)}
        onRetry={() => void entryQuery.refetch()}
        testID="recurrence-occurrences"
      />
    );
  }

  const entry = entryQuery.data;
  const opened = typeof params.date === 'string' ? params.date : null;

  return (
    <View style={styles.screen} testID="recurrence-occurrences">
      <View style={styles.start}>
        <ActionButton
          icon="arrow-left"
          onPress={() => router.navigate(`/cash-flow/entries/${entry.id}` as never)}
          testID="recurrence-occurrences-back"
          variant="text"
        >
          Bản ghi gốc
        </ActionButton>
      </View>

      <View style={styles.start}>
        <StatusIndicator
          label={`${ENTRY_TYPE_LABELS[entry.entryType]} · ${
            entry.recurrence === null ? 'Bản ghi một lần' : 'Bản ghi định kỳ'
          }`}
          tone={entry.entryType === 'INCOME' ? 'success' : 'info'}
        />
      </View>
      <ScreenHeading>{`Lịch kỳ · ${CATEGORY_LABELS[entry.category]}`}</ScreenHeading>

      {entry.recurrence === null ? (
        <CardShell testID="recurrence-occurrences-rule">
          <Text variant="bodyLarge">{cadenceLine(entry)}</Text>
        </CardShell>
      ) : (
        <RecurrenceSummary
          rule={{
            recurrence: entry.recurrence,
            effectiveDate: entry.effectiveDate,
            endDate: entry.endDate,
          }}
          testID="recurrence-occurrences-rule"
          title={`${signedMoney(entry.amount, entry.currency, entry.entryType)} mỗi kỳ`}
        />
      )}

      <WindowControls onChange={setWindow} window={window} />

      <OccurrenceList
        entry={entry}
        onOpen={(date) => router.setParams({ date: date === opened ? undefined : date } as never)}
        onShowFromStart={() => setWindow({ month: monthOf(entry.effectiveDate) })}
        opened={opened}
        query={occurrences}
        window={window}
      />

      <Text style={styles.note} variant="bodyMedium">
        Kỳ là kết quả hiển thị của bản ghi gốc, không phải một bản ghi nhập tay riêng, và không được
        đếm thêm lần nữa trong kỳ báo cáo. Sửa bản ghi gốc thì lịch kỳ đổi theo ngay.
      </Text>
    </View>
  );
}

function WindowControls({
  window,
  onChange,
}: {
  window: OccurrenceWindow;
  onChange: (next: Partial<Pick<OccurrenceWindow, 'month' | 'months'>>) => void;
}) {
  const theme = useAppTheme();

  return (
    <CardShell testID="recurrence-occurrences-window">
      <Text accessibilityRole="header" variant="titleSmall">
        Khoảng xem
      </Text>
      <SegmentedControl
        accessibilityLabel="Độ dài khoảng xem"
        items={WINDOW_ITEMS}
        onChange={(value) => onChange({ months: Number(value) as WindowMonths })}
        testID="recurrence-occurrences-months"
        value={String(window.months)}
      />
      <Text testID="recurrence-occurrences-range" variant="bodyLarge">
        {`${formatDate(window.from)} – ${formatDate(window.to)} · tính cả hai ngày`}
      </Text>
      <Text style={{ color: theme.colors.onSurfaceVariant }} variant="bodyMedium">
        Khoảng trước kết thúc ngay trước ngày đầu của khoảng sau, nên không kỳ nào bị đếm hai lần
        khi chuyển khoảng.
      </Text>
      <View style={styles.windowNav}>
        <ActionButton
          icon="chevron-left"
          onPress={() => onChange({ month: shiftMonth(window.month, -window.months) })}
          testID="recurrence-occurrences-previous"
          variant="secondary"
        >
          Khoảng trước
        </ActionButton>
        <ActionButton
          icon="chevron-right"
          onPress={() => onChange({ month: shiftMonth(window.month, window.months) })}
          testID="recurrence-occurrences-next"
          variant="secondary"
        >
          Khoảng sau
        </ActionButton>
        <ActionButton
          onPress={() => onChange({ month: monthOf(todayInProductZone()) })}
          testID="recurrence-occurrences-today"
          variant="text"
        >
          Từ tháng này
        </ActionButton>
      </View>
    </CardShell>
  );
}

function OccurrenceList({
  entry,
  window,
  query,
  opened,
  onOpen,
  onShowFromStart,
}: {
  entry: CashFlowEntry;
  window: OccurrenceWindow;
  query: ReturnType<typeof useEntryOccurrencesQuery>;
  opened: string | null;
  onOpen: (date: string) => void;
  onShowFromStart: () => void;
}) {
  const theme = useAppTheme();
  const router = useRouter();
  const recurring = entry.recurrence !== null;

  if (query.isPending) {
    return (
      <LoadingState
        accessibilityLabel="Đang tải lịch kỳ"
        lines={6}
        reservedHeight={360}
        statusLabel="Đang tải lịch kỳ"
        testID="recurrence-occurrences-list-loading"
      />
    );
  }

  if (query.data === undefined) {
    const failure = classifyApiError(query.error);

    return (
      <ErrorState
        message="Không thể tải lịch kỳ"
        onRetry={() => void query.refetch()}
        preserved={[
          failure.message,
          'Quy tắc của bản ghi vẫn hiển thị ở trên; chưa có gì thay đổi.',
          failure.referenceLabel,
        ]
          .filter(Boolean)
          .join(' ')}
        retryLabel="Thử lại"
        testID="recurrence-occurrences-error"
        variant={failure.variant}
      />
    );
  }

  const items = query.data;
  const startsInWindow = entry.effectiveDate >= window.from && entry.effectiveDate <= window.to;
  const endsInWindow =
    entry.endDate !== null && entry.endDate >= window.from && entry.endDate <= window.to;
  /** The window reaches the end date, so the last occurrence listed is the series' last. */
  const lastDate =
    recurring && entry.endDate !== null && entry.endDate <= window.to
      ? (items.at(-1)?.occurrenceDate ?? null)
      : null;

  if (items.length === 0) {
    const ended = entry.endDate !== null && entry.endDate < window.from;
    const notStarted = entry.effectiveDate > window.to;

    return (
      <CardShell testID="recurrence-occurrences-empty">
        <StatusIndicator
          label={
            ended
              ? 'Chuỗi đã kết thúc'
              : notStarted
                ? 'Chưa bắt đầu'
                : 'Không có kỳ trong khoảng này'
          }
          tone={ended ? 'warning' : 'info'}
        />
        <Text variant="bodyLarge">
          {ended
            ? `Chuỗi đã kết thúc vào ${formatDate(entry.endDate!)} nên không có kỳ nào trong khoảng đang xem.`
            : notStarted
              ? `${recurring ? 'Chuỗi' : 'Bản ghi'} bắt đầu từ ${formatDate(entry.effectiveDate)}, sau khoảng đang xem.`
              : 'Chuỗi vẫn tiếp tục nhưng không có kỳ nào rơi vào khoảng đang xem.'}
        </Text>
        <Text style={{ color: theme.colors.onSurfaceVariant }} variant="bodyMedium">
          Các kỳ khác vẫn được giữ. Chọn khoảng khác để xem tiếp.
        </Text>
        <View style={styles.start}>
          <ActionButton
            onPress={onShowFromStart}
            testID="recurrence-occurrences-from-start"
            variant="secondary"
          >
            Xem từ ngày bắt đầu
          </ActionButton>
        </View>
      </CardShell>
    );
  }

  return (
    <CardShell testID="recurrence-occurrences-list">
      <Text
        accessibilityLiveRegion="polite"
        testID="recurrence-occurrences-count"
        variant="titleSmall"
      >
        {`${items.length} kỳ trong khoảng đang xem · mỗi kỳ thuộc đúng một tháng báo cáo`}
      </Text>

      {startsInWindow && recurring ? (
        <TimelineMark testID="recurrence-occurrences-start-mark">
          {`Bắt đầu ${formatDate(entry.effectiveDate)} · tính cả ngày này`}
        </TimelineMark>
      ) : null}

      {byMonth(items).map((group) => (
        <View key={group.month} style={styles.group} testID={`recurrence-month-${group.month}`}>
          <Text
            accessibilityRole="header"
            style={[styles.monthHeading, { borderBottomColor: theme.colors.outlineVariant }]}
            variant="labelLarge"
          >
            {`${formatMonth(group.month)} · ${group.items.length} kỳ`}
          </Text>
          {group.items.map((occurrence) => (
            <OccurrenceRow
              amountLabel={signedMoney(occurrence.amount, occurrence.currency, entry.entryType)}
              lastDate={lastDate}
              expanded={opened === occurrence.occurrenceDate}
              income={entry.entryType === 'INCOME'}
              key={occurrence.occurrenceDate}
              occurrence={occurrence}
              onPress={() => onOpen(occurrence.occurrenceDate)}
              recurring={recurring}
              testID={`recurrence-occurrence-${occurrence.occurrenceDate}`}
            >
              <Text accessibilityRole="header" variant="titleSmall">
                Vì sao có kỳ này
              </Text>
              <View testID={`recurrence-occurrence-${occurrence.occurrenceDate}-why`}>
                {explainOccurrence(occurrence, entry, lastDate).map((line) => (
                  <Text key={line} variant="bodyMedium">
                    {line}
                  </Text>
                ))}
              </View>
              <Text style={{ color: theme.colors.onSurfaceVariant }} variant="bodyMedium">
                {`Nguồn của kỳ: ${recurring ? 'bản ghi định kỳ' : 'bản ghi một lần'} ${
                  CATEGORY_LABELS[entry.category]
                }, ${signedMoney(entry.amount, entry.currency, entry.entryType)}.`}
              </Text>
              <View style={styles.start}>
                <ActionButton
                  icon="open-in-new"
                  onPress={() =>
                    router.push(`/cash-flow/entries/${occurrence.sourceEntryId}` as never)
                  }
                  testID={`recurrence-occurrence-${occurrence.occurrenceDate}-source`}
                  variant="tonal"
                >
                  {recurring ? 'Mở bản ghi định kỳ gốc' : 'Mở bản ghi gốc'}
                </ActionButton>
              </View>
            </OccurrenceRow>
          ))}
        </View>
      ))}

      {recurring ? (
        <TimelineMark testID="recurrence-occurrences-end-mark">
          {entry.endDate === null
            ? 'Chuỗi tiếp tục · chưa có ngày kết thúc'
            : endsInWindow
              ? `Kết thúc ${formatDate(entry.endDate)} · tính cả ngày này`
              : `Chuỗi tiếp tục sau khoảng này, đến ${formatDate(entry.endDate)}`}
        </TimelineMark>
      ) : null}
    </CardShell>
  );
}

const styles = StyleSheet.create({
  screen: {
    gap: spacing.md,
    maxWidth: sizing.contentMaxWidth,
    width: '100%',
  },
  start: {
    alignItems: 'flex-start',
  },
  windowNav: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.sm,
  },
  group: {
    gap: spacing.xs,
  },
  monthHeading: {
    borderBottomWidth: 1,
    marginTop: spacing.sm,
    paddingBottom: spacing.xs,
  },
  note: {
    opacity: 0.85,
  },
});
