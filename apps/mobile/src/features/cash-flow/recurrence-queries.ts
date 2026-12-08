import { useQuery } from '@tanstack/react-query';
import { z } from 'zod';

import { useApiClient } from '@/api';
import { fromApiValue, type DecimalString } from '@/money';
import { parseIsoDate, type IsoDate } from '@/time';

import {
  CASH_FLOW_CATEGORIES,
  ENTRY_TYPES,
  RECURRENCES,
  type Recurrence,
} from './cash-flow-catalog';
import type { OccurrenceWindow } from './recurrence-format';

/**
 * The two reads of a series' schedule. Both expand on the server: the saved entry's occurrences come
 * from `GET /cash-flow-occurrences` filtered by `sourceEntryId`, and a rule still being typed comes
 * from `GET /cash-flow-occurrences/preview`. The client never adds months to a date.
 */

const OccurrenceSchema = z.object({
  sourceEntryId: z.string(),
  occurrenceDate: z.string(),
  sequence: z.number(),
  shiftedToMonthEnd: z.boolean(),
  entryType: z.enum(ENTRY_TYPES),
  category: z.enum(CASH_FLOW_CATEGORIES),
  amount: z.number(),
  currency: z.enum(['VND', 'USD']),
  recurrence: z
    .enum(RECURRENCES)
    .nullable()
    .optional()
    .transform((value) => value ?? undefined),
});

const OccurrenceListSchema = z.array(OccurrenceSchema);

export interface EntryOccurrence {
  sourceEntryId: string;
  occurrenceDate: IsoDate;
  sequence: number;
  shiftedToMonthEnd: boolean;
  amount: DecimalString;
  currency: 'VND' | 'USD';
}

/** Every key starts with `cash-flow-`, so an entry write refreshes the schedule too. */
export const recurrenceKeys = {
  window: (from: IsoDate, to: IsoDate) => ['cash-flow-occurrences', from, to] as const,
  preview: (rule: PreviewRule) =>
    [
      'cash-flow-occurrences',
      'preview',
      rule.recurrence,
      rule.effectiveDate,
      rule.endDate,
    ] as const,
};

/** One entry's occurrences in a window, earliest first, exactly as the API lists them. */
export function useEntryOccurrencesQuery(
  entryId: string,
  window: OccurrenceWindow,
  enabled: boolean,
) {
  const client = useApiClient();

  return useQuery({
    queryKey: recurrenceKeys.window(window.from, window.to),
    enabled,
    queryFn: async ({ signal }) => {
      const { data } = await client.request('get', '/api/v1/cash-flow-occurrences', {
        query: { from: window.from, to: window.to },
        schema: OccurrenceListSchema,
        signal,
      });

      return data;
    },
    select: (data): EntryOccurrence[] =>
      data
        .filter((occurrence) => occurrence.sourceEntryId === entryId)
        .flatMap((occurrence) => {
          const occurrenceDate = parseIsoDate(occurrence.occurrenceDate);

          return occurrenceDate === null ? [] : [{ ...occurrence, occurrenceDate }];
        })
        .map((occurrence) => ({
          sourceEntryId: occurrence.sourceEntryId,
          occurrenceDate: occurrence.occurrenceDate,
          sequence: occurrence.sequence,
          shiftedToMonthEnd: occurrence.shiftedToMonthEnd,
          amount: fromApiValue(occurrence.amount) as DecimalString,
          currency: occurrence.currency,
        })),
  });
}

const PreviewSchema = z.object({
  occurrences: z.array(
    z.object({
      occurrenceDate: z.string(),
      sequence: z.number(),
      shiftedToMonthEnd: z.boolean(),
    }),
  ),
  continues: z.boolean(),
});

export interface PreviewRule {
  recurrence: Recurrence;
  effectiveDate: IsoDate;
  endDate: IsoDate | null;
}

export interface SchedulePreview {
  occurrences: { occurrenceDate: IsoDate; sequence: number; shiftedToMonthEnd: boolean }[];
  continues: boolean;
}

/** The form previews this many occurrences: the design's shortest horizon. */
export const PREVIEW_COUNT = 6;

/** The first occurrences of a rule that is not saved yet; `null` keeps the query idle. */
export function useSchedulePreviewQuery(rule: PreviewRule | null) {
  const client = useApiClient();

  return useQuery({
    queryKey:
      rule === null
        ? (['cash-flow-occurrences', 'preview', 'idle'] as const)
        : recurrenceKeys.preview(rule),
    enabled: rule !== null,
    queryFn: async ({ signal }): Promise<SchedulePreview> => {
      if (rule === null) throw new Error('No rule to preview');

      const { data } = await client.request('get', '/api/v1/cash-flow-occurrences/preview', {
        query: {
          recurrence: rule.recurrence,
          effectiveDate: rule.effectiveDate,
          endDate: rule.endDate ?? undefined,
          count: PREVIEW_COUNT,
        },
        schema: PreviewSchema,
        signal,
      });

      return {
        continues: data.continues,
        /** A date the client cannot read (past year 9999) is dropped rather than rendered. */
        occurrences: data.occurrences.flatMap((occurrence) => {
          const occurrenceDate = parseIsoDate(occurrence.occurrenceDate);

          return occurrenceDate === null
            ? []
            : [
                {
                  occurrenceDate,
                  sequence: occurrence.sequence,
                  shiftedToMonthEnd: occurrence.shiftedToMonthEnd,
                },
              ];
        }),
      };
    },
    /** A rule's schedule never changes on the server; only a new rule asks again. */
    staleTime: Infinity,
  });
}
