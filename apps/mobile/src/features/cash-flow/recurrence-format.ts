import { addDays, addMonths, formatDate, type IsoDate } from '@/time';

import {
  RECURRENCE_LABELS,
  formatMonthShort,
  isMonthKey,
  monthOf,
  type MonthKey,
  type Recurrence,
} from './cash-flow-catalog';

/**
 * The plain-language copy of a recurring rule and of each occurrence, as the accepted design
 * (`docs/recurring-cash-flow-schedule-expansion-review.html`) words it. Nothing here expands a rule:
 * every date shown comes from the API. These functions only read the rule's own fields (the anchor
 * day is the effective date's day) and an occurrence's own fields (`sequence`, `shiftedToMonthEnd`).
 */

export interface RecurrenceRule {
  recurrence: Recurrence;
  effectiveDate: IsoDate;
  endDate: IsoDate | null;
}

/** The day of month a series repeats on: the effective date's day, `31` for `2026-01-31`. */
export function anchorDay(effectiveDate: IsoDate): number {
  return Number(effectiveDate.slice(8, 10));
}

/**
 * `Lặp hằng tháng vào ngày 31, bắt đầu từ 31/01/2026, chưa có ngày kết thúc.`
 * `Lặp hằng năm vào ngày 29 tháng 02, bắt đầu từ 29/02/2024, …`
 */
export function ruleSummary(rule: RecurrenceRule): string {
  const day = anchorDay(rule.effectiveDate);
  const head =
    rule.recurrence === 'YEARLY'
      ? `Lặp hằng năm vào ngày ${day} tháng ${rule.effectiveDate.slice(5, 7)}`
      : rule.recurrence === 'QUARTERLY'
        ? `Lặp hằng quý, 3 tháng một lần, vào ngày ${day}`
        : `Lặp hằng tháng vào ngày ${day}`;
  const tail =
    rule.endDate === null
      ? ', chưa có ngày kết thúc.'
      : `, kết thúc vào ${formatDate(rule.endDate)} và tính cả ngày này.`;

  return `${head}, bắt đầu từ ${formatDate(rule.effectiveDate)}${tail}`;
}

/** The second line of the summary: what happens in a month that lacks the anchor day. */
export function ruleNote(rule: RecurrenceRule): string {
  const day = anchorDay(rule.effectiveDate);

  if (day <= 28) return 'Ngày neo có ở mọi tháng nên không có kỳ nào bị dời.';

  if (rule.recurrence === 'YEARLY') {
    const month = rule.effectiveDate.slice(5, 7);

    return `Năm nào tháng ${month} không có ngày ${day} thì kỳ năm đó được dời về ngày cuối tháng ${month}, đánh dấu là đã dời và vẫn thuộc tháng đó. Kỳ sau quay lại ngày ${day}.`;
  }

  return `Tháng nào không có ngày ${day} thì kỳ của tháng đó được dời về ngày cuối tháng, đánh dấu là đã dời và vẫn thuộc tháng đó. Kỳ sau quay lại ngày ${day}.`;
}

export interface OccurrenceFacts {
  occurrenceDate: IsoDate;
  sequence: number;
  shiftedToMonthEnd: boolean;
}

export function isFirstOccurrence(occurrence: OccurrenceFacts): boolean {
  return occurrence.sequence === 1;
}

/**
 * Whether the occurrence is the series' last. The caller passes the last date only when the API
 * answer proves it: the preview says the series does not continue, or the window reaches the end
 * date, so the last occurrence listed is the last one there is.
 */
export function isLastOccurrence(occurrence: OccurrenceFacts, lastDate: IsoDate | null): boolean {
  return lastDate !== null && occurrence.occurrenceDate === lastDate;
}

/** `Kỳ 2 · kỳ báo cáo 02/2026`. */
export function occurrenceMeta(occurrence: OccurrenceFacts): string {
  return `Kỳ ${occurrence.sequence} · kỳ báo cáo ${formatMonthShort(monthOf(occurrence.occurrenceDate))}`;
}

/**
 * `Vì sao có kỳ này`: why the occurrence exists, which day it moved from and which report month owns
 * it. A one-time entry has exactly one occurrence, on its date.
 */
export function explainOccurrence(
  occurrence: OccurrenceFacts,
  rule: { recurrence: Recurrence | null; effectiveDate: IsoDate; endDate: IsoDate | null },
  lastDate: IsoDate | null,
): string[] {
  const month = formatMonthShort(monthOf(occurrence.occurrenceDate));
  const lines: string[] = [];

  if (rule.recurrence === null) {
    lines.push(
      `Bản ghi một lần nên chỉ có một kỳ, đúng ngày ${formatDate(occurrence.occurrenceDate)}.`,
    );
  } else if (isFirstOccurrence(occurrence)) {
    lines.push(
      `Đây là kỳ đầu tiên và trùng ngày bắt đầu ${formatDate(rule.effectiveDate)}. Ngày bắt đầu được tính vào chuỗi.`,
    );
  } else {
    lines.push(
      `Đây là kỳ thứ ${occurrence.sequence} của chuỗi ${RECURRENCE_LABELS[rule.recurrence].toLowerCase()}, tính từ ngày bắt đầu ${formatDate(rule.effectiveDate)}.`,
    );
  }

  if (occurrence.shiftedToMonthEnd) {
    lines.push(
      `Ngày neo ${anchorDay(rule.effectiveDate)} không có trong tháng ${month} nên kỳ được dời về ${formatDate(
        occurrence.occurrenceDate,
      )} và vẫn nằm trong tháng đó.`,
    );
  }

  if (rule.recurrence !== null && rule.endDate !== null && isLastOccurrence(occurrence, lastDate)) {
    lines.push(
      occurrence.occurrenceDate === rule.endDate
        ? `Đây là kỳ cuối cùng vì trùng ngày kết thúc ${formatDate(
            rule.endDate,
          )}, và ngày kết thúc được tính vào chuỗi.`
        : `Đây là kỳ cuối cùng vì kỳ kế tiếp sẽ rơi sau ngày kết thúc ${formatDate(rule.endDate)}.`,
    );
  }

  lines.push(`Kỳ này thuộc kỳ báo cáo tháng ${month} và chỉ được tính một lần trong kỳ đó.`);

  return lines;
}

/** The window lengths the occurrence screen offers, in whole months. The API caps below 24 months. */
export const WINDOW_MONTHS = [6, 12, 24] as const;

export type WindowMonths = (typeof WINDOW_MONTHS)[number];

export function isWindowMonths(value: unknown): value is WindowMonths {
  return WINDOW_MONTHS.some((months) => String(months) === value || months === value);
}

export interface OccurrenceWindow {
  month: MonthKey;
  months: WindowMonths;
  /** The first day, included. */
  from: IsoDate;
  /** The last day, included: the day before the first day of the month after the window. */
  to: IsoDate;
}

/**
 * Whole months from the first of `month`. Two windows that meet share no day, which is the closed
 * window the API answers: `2026-01-01..2026-06-30` then `2026-07-01..2026-12-31`.
 */
export function occurrenceWindow(month: MonthKey, months: WindowMonths): OccurrenceWindow {
  const from = `${month}-01` as IsoDate;

  return { month, months, from, to: addDays(addMonths(from, months), -1) };
}

export function readWindowParams(
  params: { from?: string | string[]; months?: string | string[] },
  currentMonth: MonthKey,
): OccurrenceWindow {
  const month =
    typeof params.from === 'string' && isMonthKey(params.from) ? params.from : currentMonth;
  const months =
    typeof params.months === 'string' && isWindowMonths(params.months) ? Number(params.months) : 6;

  return occurrenceWindow(month, months as WindowMonths);
}
