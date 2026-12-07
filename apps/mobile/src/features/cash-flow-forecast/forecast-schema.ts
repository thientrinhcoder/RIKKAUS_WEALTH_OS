import { z } from 'zod';

import { fromApiValue, type CurrencyCode, type DecimalString } from '@/money';
import { parseIsoDate, type IsoDate } from '@/time';

/**
 * `GET /api/v1/cash-flow-forecast`: the three-month projection, computed by the backend on every
 * read. The client formats what the response carries and never adds, nets or compares amounts to
 * produce a balance, a total or a lowest point. Nullable members are read with an explicit
 * `.nullable()`, so a missing member is a contract mismatch while `null` means "none".
 */

const SOURCE_TYPES = ['CASH_FLOW_ENTRY', 'LIABILITY', 'ASSET'] as const;
const currency = z.enum(['VND', 'USD']);
const month = z.string().regex(/^\d{4}-\d{2}$/);

export const EXCLUSION_REASONS = [
  'NO_OCCURRENCE_IN_HORIZON',
  'NO_PAYMENT_SCHEDULE',
  'NO_NEXT_PAYMENT_DATE',
  'NO_PAYMENT_IN_HORIZON',
  'COVERED_BY_LINKED_ENTRIES',
  'EXCHANGE_RATE_MISSING',
] as const;

export const MINIMUM_STATUSES = ['ADEQUATE', 'THIN', 'NEGATIVE', 'INSUFFICIENT_DATA'] as const;

const ItemSchema = z.object({
  date: z.string(),
  direction: z.enum(['INCOME', 'EXPENSE']),
  sourceType: z.enum(SOURCE_TYPES),
  sourceId: z.string(),
  category: z.string(),
  amount: z.number(),
  currency,
  amountVnd: z.number(),
  cadence: z.string().nullable(),
  sequence: z.number(),
  shiftedToMonthEnd: z.boolean(),
});

const DaySchema = z.object({
  date: z.string(),
  net: z.number(),
  closingBalance: z.number(),
});

export const CashFlowForecastSchema = z.object({
  horizon: z.object({ from: z.string(), to: z.string(), months: z.array(month) }),
  openingBalance: z.object({
    amount: z.number(),
    appliedOn: z.string(),
    sources: z.array(
      z.object({
        sourceType: z.enum(SOURCE_TYPES),
        sourceId: z.string(),
        category: z.string(),
        valuationDate: z.string(),
        amount: z.number(),
        currency,
        amountVnd: z.number(),
      }),
    ),
  }),
  months: z.array(
    z.object({
      month,
      income: z.number(),
      expense: z.number(),
      net: z.number(),
      openingBalance: z.number(),
      closingBalance: z.number(),
      lowestBalance: z.number(),
      lowestBalanceDate: z.string(),
      partial: z.boolean(),
      items: z.array(ItemSchema),
      days: z.array(DaySchema),
    }),
  ),
  minimumBalance: z.object({
    date: z.string(),
    month,
    amount: z.number(),
    negative: z.boolean(),
    referenceThreshold: z.number(),
    status: z.enum(MINIMUM_STATUSES),
  }),
  excludedSources: z.array(
    z.object({
      sourceType: z.enum(SOURCE_TYPES),
      sourceId: z.string(),
      reason: z.enum(EXCLUSION_REASONS),
      affectedMonths: z.array(month),
      linkedEntryIds: z.array(z.string()),
    }),
  ),
  partial: z.boolean(),
  assumptions: z.object({
    asOfDate: z.string(),
    timeZone: z.string(),
    currency,
    exchangeRate: z.object({ usdToVndRate: z.number(), effectiveDate: z.string() }).nullable(),
    openingBalanceCategories: z.array(z.string()),
    notProjected: z.object({ from: z.string(), to: z.string() }).nullable(),
  }),
});

export type CashFlowForecastResponse = z.output<typeof CashFlowForecastSchema>;

export type SourceType = (typeof SOURCE_TYPES)[number];
export type ExclusionReason = (typeof EXCLUSION_REASONS)[number];
export type MinimumStatus = (typeof MINIMUM_STATUSES)[number];

/** One projected amount, in the shape the screens read. */
export interface ForecastItem {
  /** Stable within one response: month, then position in that month's ordered items. */
  key: string;
  date: IsoDate;
  month: string;
  direction: 'INCOME' | 'EXPENSE';
  sourceType: SourceType;
  sourceId: string;
  category: string;
  amount: DecimalString;
  currency: CurrencyCode;
  amountVnd: DecimalString;
  cadence: string | null;
  sequence: number;
  shiftedToMonthEnd: boolean;
}

export interface ForecastDay {
  date: IsoDate;
  net: DecimalString;
  closingBalance: DecimalString;
}

export interface ForecastMonth {
  month: string;
  income: DecimalString;
  expense: DecimalString;
  net: DecimalString;
  openingBalance: DecimalString;
  closingBalance: DecimalString;
  lowestBalance: DecimalString;
  lowestBalanceDate: IsoDate;
  partial: boolean;
  items: ForecastItem[];
  days: ForecastDay[];
}

export interface OpeningSource {
  sourceId: string;
  category: string;
  valuationDate: IsoDate;
  amount: DecimalString;
  currency: CurrencyCode;
  amountVnd: DecimalString;
}

export interface Exclusion {
  sourceType: SourceType;
  sourceId: string;
  reason: ExclusionReason;
  affectedMonths: string[];
  linkedEntryIds: string[];
}

export interface CashFlowForecast {
  horizon: { from: IsoDate; to: IsoDate; months: string[] };
  opening: { amount: DecimalString; appliedOn: IsoDate; sources: OpeningSource[] };
  months: ForecastMonth[];
  minimum: {
    date: IsoDate;
    month: string;
    amount: DecimalString;
    negative: boolean;
    threshold: DecimalString;
    status: MinimumStatus;
  };
  exclusions: Exclusion[];
  partial: boolean;
  assumptions: {
    asOfDate: IsoDate;
    timeZone: string;
    openingBalanceCategories: string[];
    exchangeRate: { rate: DecimalString; effectiveDate: IsoDate } | null;
    notProjected: { from: IsoDate; to: IsoDate } | null;
  };
}

/** An API number as a decimal string; the contract always sends one, so absence is a mismatch. */
function money(value: number): DecimalString {
  const parsed = fromApiValue(value);
  if (parsed === null) throw new Error('Forecast amount is not a finite number');
  return parsed;
}

function date(value: string): IsoDate {
  const parsed = parseIsoDate(value);
  if (parsed === null) throw new Error(`Forecast date ${value} is not an ISO date`);
  return parsed;
}

export function toForecast(response: CashFlowForecastResponse): CashFlowForecast {
  return {
    horizon: {
      from: date(response.horizon.from),
      to: date(response.horizon.to),
      months: response.horizon.months,
    },
    opening: {
      amount: money(response.openingBalance.amount),
      appliedOn: date(response.openingBalance.appliedOn),
      sources: response.openingBalance.sources.map((source) => ({
        sourceId: source.sourceId,
        category: source.category,
        valuationDate: date(source.valuationDate),
        amount: money(source.amount),
        currency: source.currency,
        amountVnd: money(source.amountVnd),
      })),
    },
    months: response.months.map((m) => ({
      month: m.month,
      income: money(m.income),
      expense: money(m.expense),
      net: money(m.net),
      openingBalance: money(m.openingBalance),
      closingBalance: money(m.closingBalance),
      lowestBalance: money(m.lowestBalance),
      lowestBalanceDate: date(m.lowestBalanceDate),
      partial: m.partial,
      items: m.items.map((item, index) => ({
        key: `${m.month}-${index}`,
        date: date(item.date),
        month: m.month,
        direction: item.direction,
        sourceType: item.sourceType,
        sourceId: item.sourceId,
        category: item.category,
        amount: money(item.amount),
        currency: item.currency,
        amountVnd: money(item.amountVnd),
        cadence: item.cadence,
        sequence: item.sequence,
        shiftedToMonthEnd: item.shiftedToMonthEnd,
      })),
      days: m.days.map((day) => ({
        date: date(day.date),
        net: money(day.net),
        closingBalance: money(day.closingBalance),
      })),
    })),
    minimum: {
      date: date(response.minimumBalance.date),
      month: response.minimumBalance.month,
      amount: money(response.minimumBalance.amount),
      negative: response.minimumBalance.negative,
      threshold: money(response.minimumBalance.referenceThreshold),
      status: response.minimumBalance.status,
    },
    exclusions: response.excludedSources,
    partial: response.partial,
    assumptions: {
      asOfDate: date(response.assumptions.asOfDate),
      timeZone: response.assumptions.timeZone,
      openingBalanceCategories: response.assumptions.openingBalanceCategories,
      exchangeRate:
        response.assumptions.exchangeRate === null
          ? null
          : {
              rate: money(response.assumptions.exchangeRate.usdToVndRate),
              effectiveDate: date(response.assumptions.exchangeRate.effectiveDate),
            },
      notProjected:
        response.assumptions.notProjected === null
          ? null
          : {
              from: date(response.assumptions.notProjected.from),
              to: date(response.assumptions.notProjected.to),
            },
    },
  };
}

/**
 * `GET /api/v1/cash-flow-entries`, read only to name the entries a forecast amount comes from. The
 * entry catalog itself belongs to the cash-flow feature; this is the full contract shape so the
 * typed client accepts it.
 */
export const CashFlowEntrySchema = z.object({
  id: z.string(),
  entryType: z.enum(['INCOME', 'EXPENSE']),
  category: z.enum([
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
  ]),
  amount: z.number(),
  currency,
  timing: z.enum(['ONE_TIME', 'RECURRING']),
  recurrence: z.enum(['MONTHLY', 'QUARTERLY', 'YEARLY']).nullable(),
  effectiveDate: z.string(),
  endDate: z.string().nullable(),
  linkedAssetId: z.string().nullable(),
  linkedLiabilityId: z.string().nullable(),
  notes: z.string().nullable(),
  createdAt: z.string(),
  updatedAt: z.string(),
});

export const CashFlowEntryListSchema = z.array(CashFlowEntrySchema);

/** What the forecast screens know about a source record beyond the forecast response. */
export interface SourceRecord {
  name: string;
  /** Entries only: the first date and the last date of the series. */
  effectiveDate?: IsoDate | null;
  endDate?: IsoDate | null;
  linkedLiabilityId?: string | null;
}

export type SourceDirectory = Map<string, SourceRecord>;
