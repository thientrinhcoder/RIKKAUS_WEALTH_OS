import { z } from 'zod';

import { fromApiValue, type CurrencyCode, type DecimalString } from '@/money';
import { parseIsoDate, type IsoDate } from '@/time';

/**
 * `GET /api/v1/cash-flow-reports/monthly?month=YYYY-MM`. The backend sums, nets, apportions shares
 * and groups passive income; the client only reads and formats what it returns. Nullable members
 * are read with an explicit `.nullable()`, so a missing member is a contract mismatch while `null`
 * means "not available" and is never shown as zero.
 */

export const CASH_FLOW_CATEGORIES = [
  'SALARY',
  'BUSINESS_INCOME',
  'RENTAL_INCOME',
  'DIVIDEND',
  'DEPOSIT_INTEREST',
  'BOND_OR_FUND_INCOME',
  'OTHER_INCOME',
  'LIVING_COSTS',
  'HOUSING',
  'EDUCATION',
  'HEALTHCARE',
  'INSURANCE',
  'TAX_AND_FEES',
  'DEBT_PRINCIPAL_PAYMENT',
  'INTEREST_PAYMENT',
  'OTHER_EXPENSE',
] as const;

export type CashFlowCategory = (typeof CASH_FLOW_CATEGORIES)[number];

export const ENTRY_TYPES = ['INCOME', 'EXPENSE'] as const;

export type EntryType = (typeof ENTRY_TYPES)[number];

const currency = z.enum(['VND', 'USD']);

const CategoryShareSchema = z.object({
  category: z.enum(CASH_FLOW_CATEGORIES),
  amount: z.number(),
  sharePercent: z.number().nullable(),
  occurrenceCount: z.number().int(),
  partial: z.boolean(),
});

const LineSchema = z.object({
  sourceEntryId: z.string(),
  occurrenceDate: z.string(),
  sequence: z.number().int(),
  shiftedToMonthEnd: z.boolean(),
  entryType: z.enum(ENTRY_TYPES),
  category: z.enum(CASH_FLOW_CATEGORIES),
  recurrence: z.enum(['MONTHLY', 'QUARTERLY', 'YEARLY']).nullable(),
  linkedAssetId: z.string().nullable(),
  notes: z.string().nullable(),
  originalAmount: z.number(),
  originalCurrency: currency,
  amount: z.number().nullable(),
});

export const MonthlyReportSchema = z.object({
  month: z.string(),
  from: z.string(),
  to: z.string(),
  currency,
  exchangeRate: z.object({ usdToVndRate: z.number(), effectiveDate: z.string() }).nullable(),
  complete: z.boolean(),
  totals: z.object({ income: z.number(), expense: z.number(), net: z.number() }),
  unconverted: z.object({
    occurrenceCount: z.number().int(),
    income: z.number(),
    expense: z.number(),
  }),
  incomeComposition: z.array(CategoryShareSchema),
  expenseComposition: z.array(CategoryShareSchema),
  passiveIncome: z.object({
    total: z.number(),
    sharePercentOfIncome: z.number().nullable(),
    byAsset: z.array(
      z.object({
        assetId: z.string(),
        amount: z.number(),
        sharePercentOfIncome: z.number(),
        occurrenceCount: z.number().int(),
        partial: z.boolean(),
      }),
    ),
    unassigned: z.object({
      amount: z.number(),
      occurrenceCount: z.number().int(),
      partial: z.boolean(),
    }),
  }),
  occurrences: z.array(LineSchema),
});

export type MonthlyReportPayload = z.output<typeof MonthlyReportSchema>;

export interface CategoryShare {
  category: CashFlowCategory;
  amount: DecimalString;
  /** `null` when the type's total is zero: shown as unavailable, never `0%`. */
  sharePercent: DecimalString | null;
  occurrenceCount: number;
  /** A USD line of this category could not be converted and is left out of `amount`. */
  partial: boolean;
}

export interface ReportLine {
  sourceEntryId: string;
  occurrenceDate: IsoDate;
  sequence: number;
  shiftedToMonthEnd: boolean;
  entryType: EntryType;
  category: CashFlowCategory;
  recurrence: 'MONTHLY' | 'QUARTERLY' | 'YEARLY' | null;
  linkedAssetId: string | null;
  notes: string | null;
  originalAmount: DecimalString;
  originalCurrency: CurrencyCode;
  /** The VND amount; `null` for a USD line when no rate is declared. */
  amount: DecimalString | null;
}

export interface AssetIncome {
  assetId: string;
  amount: DecimalString;
  sharePercentOfIncome: DecimalString;
  occurrenceCount: number;
  partial: boolean;
}

export interface MonthlyReport {
  /** `YYYY-MM`. */
  month: string;
  exchangeRate: { usdToVndRate: DecimalString; effectiveDate: IsoDate } | null;
  complete: boolean;
  totals: { income: DecimalString; expense: DecimalString; net: DecimalString };
  unconverted: { occurrenceCount: number; income: DecimalString; expense: DecimalString };
  incomeComposition: CategoryShare[];
  expenseComposition: CategoryShare[];
  passiveIncome: {
    total: DecimalString;
    sharePercentOfIncome: DecimalString | null;
    byAsset: AssetIncome[];
    unassigned: { amount: DecimalString; occurrenceCount: number; partial: boolean };
  };
  occurrences: ReportLine[];
}

const dec = (value: number) => fromApiValue(value) as DecimalString;
const decOrNull = (value: number | null) => (value === null ? null : dec(value));
const date = (value: string) => parseIsoDate(value) as IsoDate;

function toShare(row: MonthlyReportPayload['incomeComposition'][number]): CategoryShare {
  return {
    category: row.category,
    amount: dec(row.amount),
    sharePercent: decOrNull(row.sharePercent),
    occurrenceCount: row.occurrenceCount,
    partial: row.partial,
  };
}

export function toMonthlyReport(payload: MonthlyReportPayload): MonthlyReport {
  return {
    month: payload.month,
    exchangeRate:
      payload.exchangeRate === null
        ? null
        : {
            usdToVndRate: dec(payload.exchangeRate.usdToVndRate),
            effectiveDate: date(payload.exchangeRate.effectiveDate),
          },
    complete: payload.complete,
    totals: {
      income: dec(payload.totals.income),
      expense: dec(payload.totals.expense),
      net: dec(payload.totals.net),
    },
    unconverted: {
      occurrenceCount: payload.unconverted.occurrenceCount,
      income: dec(payload.unconverted.income),
      expense: dec(payload.unconverted.expense),
    },
    incomeComposition: payload.incomeComposition.map(toShare),
    expenseComposition: payload.expenseComposition.map(toShare),
    passiveIncome: {
      total: dec(payload.passiveIncome.total),
      sharePercentOfIncome: decOrNull(payload.passiveIncome.sharePercentOfIncome),
      byAsset: payload.passiveIncome.byAsset.map((row) => ({
        assetId: row.assetId,
        amount: dec(row.amount),
        sharePercentOfIncome: dec(row.sharePercentOfIncome),
        occurrenceCount: row.occurrenceCount,
        partial: row.partial,
      })),
      unassigned: {
        amount: dec(payload.passiveIncome.unassigned.amount),
        occurrenceCount: payload.passiveIncome.unassigned.occurrenceCount,
        partial: payload.passiveIncome.unassigned.partial,
      },
    },
    occurrences: payload.occurrences.map((line) => ({
      sourceEntryId: line.sourceEntryId,
      occurrenceDate: date(line.occurrenceDate),
      sequence: line.sequence,
      shiftedToMonthEnd: line.shiftedToMonthEnd,
      entryType: line.entryType,
      category: line.category,
      recurrence: line.recurrence,
      linkedAssetId: line.linkedAssetId,
      notes: line.notes,
      originalAmount: dec(line.originalAmount),
      originalCurrency: line.originalCurrency,
      amount: decOrNull(line.amount),
    })),
  };
}
