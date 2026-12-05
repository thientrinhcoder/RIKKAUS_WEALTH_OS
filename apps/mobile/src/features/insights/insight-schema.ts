import { z } from 'zod';

import { LIQUIDITIES, type Liquidity } from '@/features/assets/asset-catalog';
import { fromApiValue, type CurrencyCode, type DecimalString } from '@/money';
import { parseIsoDate, type IsoDate } from '@/time';

/**
 * `GET /api/v1/wealth-snapshot/insights`: six rules judged by the backend, always in the same order.
 * The client formats what the backend measured and never judges a status itself. Nullable members
 * are read with an explicit `.nullable()`, so a missing member is still a contract mismatch while
 * `null` means "not available" and is never shown as zero.
 */

export const RULE_IDS = [
  'CATEGORY_CONCENTRATION',
  'DEBT_TO_ASSET_RATIO',
  'LOW_LIQUIDITY_SHARE',
  'UPCOMING_LIABILITY_DUE',
  'STALE_VALUATION',
  'STALE_EXCHANGE_RATE',
] as const;

export type RuleId = (typeof RULE_IDS)[number];

export const INSIGHT_STATUSES = ['ATTENTION', 'OK', 'UNAVAILABLE'] as const;

export type InsightStatus = (typeof INSIGHT_STATUSES)[number];

export const UNAVAILABLE_REASONS = [
  'NO_ASSETS',
  'NO_LIABILITIES',
  'NO_DUE_DATES',
  'MISSING_EXCHANGE_RATE',
  'ZERO_TOTAL_ASSETS',
] as const;

export type UnavailableReason = (typeof UNAVAILABLE_REASONS)[number];

const unit = z.enum(['FRACTION', 'DAYS']);
const nullableNumber = z.number().nullable();

const EvidenceSchema = z.object({
  sourceType: z.enum(['ASSET', 'LIABILITY', 'EXCHANGE_RATE']),
  sourceId: z.string().nullable(),
  name: z.string().nullable(),
  category: z.string().nullable(),
  liquidity: z.enum(LIQUIDITIES).nullable(),
  dateKind: z.enum([
    'VALUATION_DATE',
    'UPDATED_ON',
    'NEXT_PAYMENT_DATE',
    'MATURITY_DATE',
    'RATE_EFFECTIVE_DATE',
  ]),
  date: z.string(),
  ageDays: nullableNumber,
  daysUntilDue: nullableNumber,
  overdue: z.boolean().nullable(),
  amount: nullableNumber,
  currency: z.enum(['VND', 'USD']).nullable(),
  amountVnd: nullableNumber,
  usdToVndRate: nullableNumber,
});

const ThresholdsSchema = z.object({
  maxCategoryShare: z.number(),
  maxDebtToAssetRatio: z.number(),
  minLiquidShare: z.number(),
  dueWindowDays: z.number(),
  maxValuationAgeDays: z.number(),
  maxExchangeRateAgeDays: z.number(),
});

export const SnapshotInsightsSchema = z.object({
  asOfDate: z.string(),
  timeZone: z.string(),
  complete: z.boolean(),
  thresholds: ThresholdsSchema,
  insights: z.array(
    z.object({
      ruleId: z.enum(RULE_IDS),
      status: z.enum(INSIGHT_STATUSES),
      observed: z
        .object({
          value: z.number(),
          unit,
          subject: z.string().nullable(),
          numeratorVnd: nullableNumber,
          denominatorVnd: nullableNumber,
          date: z.string().nullable(),
        })
        .nullable(),
      threshold: z.object({
        comparison: z.enum(['GREATER_THAN', 'LESS_THAN', 'AT_MOST']),
        value: z.number(),
        unit,
      }),
      evidence: z.array(EvidenceSchema),
      unavailableReason: z.enum(UNAVAILABLE_REASONS).nullable(),
    }),
  ),
});

export type SnapshotInsightsPayload = z.output<typeof SnapshotInsightsSchema>;

export type EvidenceDateKind = z.output<typeof EvidenceSchema>['dateKind'];

export interface InsightEvidence {
  sourceType: 'ASSET' | 'LIABILITY' | 'EXCHANGE_RATE';
  /** What `/holdings/{id}` or `/holdings/liabilities/{id}` opens; `null` for the rate. */
  sourceId: string | null;
  name: string | null;
  /** The asset or liability category code, `null` for the rate. */
  category: string | null;
  liquidity: Liquidity | null;
  dateKind: EvidenceDateKind;
  date: IsoDate | null;
  ageDays: number | null;
  daysUntilDue: number | null;
  overdue: boolean;
  amount: DecimalString | null;
  currency: CurrencyCode | null;
  amountVnd: DecimalString | null;
  usdToVndRate: DecimalString | null;
}

export interface InsightObserved {
  /** A six-decimal fraction (`0.154141`) or whole days, negative for an overdue due date. */
  value: DecimalString;
  unit: 'FRACTION' | 'DAYS';
  subject: string | null;
  numeratorVnd: DecimalString | null;
  denominatorVnd: DecimalString | null;
  date: IsoDate | null;
}

export interface InsightThreshold {
  comparison: 'GREATER_THAN' | 'LESS_THAN' | 'AT_MOST';
  value: DecimalString;
  unit: 'FRACTION' | 'DAYS';
}

export interface SnapshotInsight {
  ruleId: RuleId;
  status: InsightStatus;
  observed: InsightObserved | null;
  threshold: InsightThreshold;
  evidence: InsightEvidence[];
  unavailableReason: UnavailableReason | null;
}

export interface SnapshotInsights {
  asOfDate: IsoDate | null;
  complete: boolean;
  thresholds: SnapshotInsightsPayload['thresholds'];
  insights: SnapshotInsight[];
}

const dec = (value: number) => fromApiValue(value) as DecimalString;

export function toInsights(payload: SnapshotInsightsPayload): SnapshotInsights {
  return {
    asOfDate: parseIsoDate(payload.asOfDate),
    complete: payload.complete,
    thresholds: payload.thresholds,
    insights: payload.insights.map((insight) => ({
      ruleId: insight.ruleId,
      status: insight.status,
      observed:
        insight.observed === null
          ? null
          : {
              value: dec(insight.observed.value),
              unit: insight.observed.unit,
              subject: insight.observed.subject,
              numeratorVnd: fromApiValue(insight.observed.numeratorVnd),
              denominatorVnd: fromApiValue(insight.observed.denominatorVnd),
              date: parseIsoDate(insight.observed.date),
            },
      threshold: {
        comparison: insight.threshold.comparison,
        value: dec(insight.threshold.value),
        unit: insight.threshold.unit,
      },
      evidence: insight.evidence.map((row) => ({
        sourceType: row.sourceType,
        sourceId: row.sourceId,
        name: row.name,
        category: row.category,
        liquidity: row.liquidity,
        dateKind: row.dateKind,
        date: parseIsoDate(row.date),
        ageDays: row.ageDays,
        daysUntilDue: row.daysUntilDue,
        overdue: row.overdue === true,
        amount: fromApiValue(row.amount),
        currency: row.currency,
        amountVnd: fromApiValue(row.amountVnd),
        usdToVndRate: fromApiValue(row.usdToVndRate),
      })),
      unavailableReason: insight.unavailableReason,
    })),
  };
}
