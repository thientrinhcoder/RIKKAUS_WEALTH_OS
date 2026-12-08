import { z } from 'zod';

import {
  convertToReporting,
  fromApiValue,
  type Conversion,
  type DecimalString,
  type ExchangeRateSnapshot,
} from '@/money';
import { parseInstant, parseIsoDate, type IsoDate } from '@/time';

import {
  CASH_FLOW_CATEGORIES,
  ENTRY_TYPES,
  RECURRENCES,
  TIMINGS,
  type CashFlowCategory,
  type EntryType,
  type Recurrence,
  type Timing,
} from './cash-flow-catalog';

/**
 * Runtime schemas for the cash-flow routes, written by hand from `openapi.json`. The API sends
 * `null` for every unrecorded optional member; each is read with an explicit `.nullable()` and
 * handed on as `undefined`, so the schema output stays assignable to the generated type the API
 * client checks at compile time.
 */
const optional = <T extends z.ZodType>(schema: T) =>
  schema
    .nullable()
    .optional()
    .transform((value) => value ?? undefined);

export const CashFlowEntryResponseSchema = z.object({
  id: z.string(),
  entryType: z.enum(ENTRY_TYPES),
  category: z.enum(CASH_FLOW_CATEGORIES),
  amount: z.number(),
  currency: z.enum(['VND', 'USD']),
  timing: z.enum(TIMINGS),
  recurrence: optional(z.enum(RECURRENCES)),
  effectiveDate: z.string(),
  endDate: optional(z.string()),
  linkedAssetId: optional(z.string()),
  linkedLiabilityId: optional(z.string()),
  notes: optional(z.string()),
  createdAt: z.string(),
  updatedAt: z.string(),
});

export type CashFlowEntryResponse = z.output<typeof CashFlowEntryResponseSchema>;

export const CashFlowEntryListSchema = z.array(CashFlowEntryResponseSchema);

export interface CashFlowEntry {
  id: string;
  entryType: EntryType;
  category: CashFlowCategory;
  /** Always positive; the entry type decides the direction. */
  amount: DecimalString;
  currency: 'VND' | 'USD';
  timing: Timing;
  recurrence: Recurrence | null;
  effectiveDate: IsoDate;
  endDate: IsoDate | null;
  linkedAssetId: string | null;
  linkedLiabilityId: string | null;
  notes: string | null;
  updatedAt: Date | null;
}

export function toCashFlowEntry(response: CashFlowEntryResponse): CashFlowEntry {
  return {
    id: response.id,
    entryType: response.entryType,
    category: response.category,
    amount: fromApiValue(response.amount) as DecimalString,
    currency: response.currency,
    timing: response.timing,
    recurrence: response.recurrence ?? null,
    effectiveDate: parseIsoDate(response.effectiveDate) as IsoDate,
    endDate: parseIsoDate(response.endDate),
    linkedAssetId: response.linkedAssetId ?? null,
    linkedLiabilityId: response.linkedLiabilityId ?? null,
    notes: response.notes ?? null,
    updatedAt: parseInstant(response.updatedAt),
  };
}

/**
 * The part of `GET /cash-flow-reports/monthly` the catalog reads: the month's totals, whether a USD
 * line was left out, and which entries fall in the month. Composition and passive income belong to
 * the reports screen.
 */
export const MonthlyReportSchema = z.object({
  month: z.string(),
  complete: z.boolean(),
  exchangeRate: optional(z.object({ usdToVndRate: z.number(), effectiveDate: z.string() })),
  totals: z.object({ income: z.number(), expense: z.number(), net: z.number() }),
  unconverted: z.object({
    occurrenceCount: z.number(),
    income: z.number(),
    expense: z.number(),
  }),
  occurrences: z.array(z.object({ sourceEntryId: z.string() })),
});

export interface MonthlyTotals {
  month: string;
  complete: boolean;
  income: DecimalString;
  expense: DecimalString;
  net: DecimalString;
  unconvertedCount: number;
  /** Entries with at least one occurrence in the month. */
  entryIds: ReadonlySet<string>;
}

export function toMonthlyTotals(response: z.output<typeof MonthlyReportSchema>): MonthlyTotals {
  return {
    month: response.month,
    complete: response.complete,
    income: fromApiValue(response.totals.income) as DecimalString,
    expense: fromApiValue(response.totals.expense) as DecimalString,
    net: fromApiValue(response.totals.net) as DecimalString,
    unconvertedCount: response.unconverted.occurrenceCount,
    entryIds: new Set(response.occurrences.map((line) => line.sourceEntryId)),
  };
}

/**
 * A USD entry's reference value in VND at the rate the user declared in settings. The API stores
 * no conversion and the list states that converting is the client's; this is a display reference,
 * never summed (the month's totals come from the report).
 */
export function entryConversion(
  entry: Pick<CashFlowEntry, 'amount' | 'currency'>,
  rate: ExchangeRateSnapshot | null,
): Conversion {
  return convertToReporting(entry.amount, entry.currency, rate);
}
