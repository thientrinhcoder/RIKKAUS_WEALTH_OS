import { z } from 'zod';

import { fromApiValue, type CurrencyCode, type DecimalString } from '@/money';
import { parseIsoDate, type IsoDate } from '@/time';

/**
 * `GET /api/v1/financial-health?month=YYYY-MM`: five indicators and six rules for one month,
 * always in the same order. The backend computes every value, band and status; the client only
 * formats them. Nullable members are read with an explicit `.nullable()`, so a missing member is a
 * contract mismatch while `null` means "not available" and is never shown as zero.
 */

export const INDICATOR_IDS = [
  'EMERGENCY_RESERVE_MONTHS',
  'DEBT_PAYMENT_BURDEN',
  'FORECAST_MINIMUM_CASH_BALANCE',
  'PASSIVE_INCOME_SHARE',
  'ESSENTIAL_EXPENSE_SHARE',
] as const;

export type IndicatorId = (typeof INDICATOR_IDS)[number];

export const HEALTH_RULE_IDS = [
  'SPENDING_EXCEEDS_INCOME',
  'FORECAST_CASH_NEGATIVE',
  'RESERVE_BELOW_REFERENCE',
  'HIGH_DEBT_PAYMENT_BURDEN',
  'LIQUIDITY_SHORT_FOR_UPCOMING_OBLIGATIONS',
  'INCOME_CONCENTRATION',
] as const;

export type HealthRuleId = (typeof HEALTH_RULE_IDS)[number];

const MISSING_REASONS = [
  'NO_LIQUID_ASSETS',
  'NO_RECURRING_ESSENTIAL_EXPENSES',
  'NO_INCOME',
  'NO_EXPENSES',
  'NO_CASH_ACCOUNTS',
  'NO_LIABILITIES',
  'NO_CASH_FLOW_IN_MONTH',
  'MISSING_EXCHANGE_RATE',
  'FORECAST_INCOMPLETE',
] as const;

export type MissingReason = (typeof MISSING_REASONS)[number];

const NOT_EVALUATED_REASONS = [
  'INDICATOR_PARTIAL',
  'INDICATOR_UNAVAILABLE',
  'NO_CASH_FLOW_IN_MONTH',
  'NO_INCOME',
  'NO_CASH_ACCOUNTS',
  'NO_LIABILITIES',
  'MISSING_EXCHANGE_RATE',
] as const;

export type NotEvaluatedReason = (typeof NOT_EVALUATED_REASONS)[number];

export const BANDS = ['OK', 'WATCH', 'ATTENTION', 'HIGH', 'MEDIUM', 'LOW'] as const;

export type Band = (typeof BANDS)[number];

export type HealthUnit = 'MONTHS' | 'FRACTION' | 'VND';

const unit = z.enum(['MONTHS', 'FRACTION', 'VND']);
const nullableNumber = z.number().nullable();

const SourceSchema = z.object({
  sourceType: z.enum(['CASH_FLOW_ENTRY', 'ASSET', 'LIABILITY']),
  sourceId: z.string().uuid(),
  category: z.string(),
  role: z.enum([
    'NUMERATOR',
    'DENOMINATOR',
    'SHARE_PART',
    'SHARE_REST',
    'OPENING_BALANCE',
    'PROJECTED_INCOME',
    'PROJECTED_EXPENSE',
    'INCOME',
    'EXPENSE',
    'CASH_ACCOUNT',
    'PAYMENT_DUE',
    'MATURITY_DUE',
  ]),
  date: z.string(),
  amount: z.number(),
  currency: z.enum(['VND', 'USD']),
  amountVnd: nullableNumber,
  cadence: z.string().nullable(),
  monthlyEquivalentVnd: nullableNumber,
});

const DateRangeSchema = z.object({ from: z.string(), to: z.string() });

export const FinancialHealthSchema = z.object({
  assumptions: z.object({
    asOfDate: z.string(),
    timeZone: z.string(),
    month: z.string(),
    forecastHorizon: DateRangeSchema,
    obligationWindow: DateRangeSchema,
    exchangeRate: z.object({ usdToVndRate: z.number(), effectiveDate: z.string() }).nullable(),
  }),
  thresholds: z.object({
    reserveOkMinMonths: z.number(),
    minReserveMonths: z.number(),
    debtBurdenOkMax: z.number(),
    maxDebtPaymentBurden: z.number(),
    passiveIncomeHighMin: z.number(),
    passiveIncomeMediumMin: z.number(),
    essentialShareOkMax: z.number(),
    essentialShareWatchMax: z.number(),
    dueWindowDays: z.number(),
    maxIncomeSourceShare: z.number(),
  }),
  indicators: z.array(
    z.object({
      indicatorId: z.enum(INDICATOR_IDS),
      availability: z.enum(['COMPLETE', 'PARTIAL', 'UNAVAILABLE']),
      value: nullableNumber,
      unit,
      band: z.enum(BANDS).nullable(),
      bandNotDeterminedReason: z
        .enum(['INDICATOR_UNAVAILABLE', 'PARTIAL_INPUTS', 'NO_RECURRING_ESSENTIAL_EXPENSES'])
        .nullable(),
      unavailableReason: z.enum(MISSING_REASONS).nullable(),
      partialReason: z.enum(MISSING_REASONS).nullable(),
      calculation: z.object({
        formula: z.enum([
          'LIQUID_ASSETS_OVER_MONTHLY_RECURRING_ESSENTIAL_EXPENSE',
          'DEBT_PAYMENTS_OVER_INCOME',
          'LOWEST_PROJECTED_CASH_BALANCE',
          'ASSET_LINKED_INCOME_OVER_INCOME',
          'ESSENTIAL_EXPENSE_OVER_EXPENSE',
        ]),
        numeratorVnd: nullableNumber,
        denominatorVnd: nullableNumber,
        referenceVnd: nullableNumber,
        observedOn: z.string().nullable(),
        sources: z.array(SourceSchema),
      }),
    }),
  ),
  rules: z.array(
    z.object({
      ruleId: z.enum(HEALTH_RULE_IDS),
      status: z.enum(['ATTENTION', 'OK', 'NOT_EVALUATED']),
      dependsOn: z.enum(INDICATOR_IDS).nullable(),
      observed: z
        .object({
          value: z.number(),
          unit,
          subject: z.string().nullable(),
          date: z.string().nullable(),
        })
        .nullable(),
      threshold: z.object({
        comparison: z.enum(['LESS_THAN', 'GREATER_THAN']),
        value: nullableNumber,
        unit,
        property: z.string().nullable(),
      }),
      evidence: z.array(SourceSchema),
      notEvaluatedReason: z.enum(NOT_EVALUATED_REASONS).nullable(),
    }),
  ),
});

export type FinancialHealthPayload = z.output<typeof FinancialHealthSchema>;

export type SourceRole = z.output<typeof SourceSchema>['role'];

export interface HealthSource {
  sourceType: 'CASH_FLOW_ENTRY' | 'ASSET' | 'LIABILITY';
  sourceId: string;
  category: string;
  role: SourceRole;
  date: IsoDate | null;
  amount: DecimalString | null;
  currency: CurrencyCode;
  /** `null` for a USD record when no USD/VND rate is declared. */
  amountVnd: DecimalString | null;
  cadence: string | null;
  monthlyEquivalentVnd: DecimalString | null;
}

export interface HealthIndicator {
  indicatorId: IndicatorId;
  availability: 'COMPLETE' | 'PARTIAL' | 'UNAVAILABLE';
  /** `null` exactly when unavailable: never a zero in place of a missing denominator. */
  value: DecimalString | null;
  unit: HealthUnit;
  band: Band | null;
  bandNotDeterminedReason: FinancialHealthPayload['indicators'][number]['bandNotDeterminedReason'];
  unavailableReason: MissingReason | null;
  partialReason: MissingReason | null;
  numeratorVnd: DecimalString | null;
  denominatorVnd: DecimalString | null;
  referenceVnd: DecimalString | null;
  observedOn: IsoDate | null;
  sources: HealthSource[];
}

export interface HealthRule {
  ruleId: HealthRuleId;
  status: 'ATTENTION' | 'OK' | 'NOT_EVALUATED';
  dependsOn: IndicatorId | null;
  observed: {
    value: DecimalString;
    unit: HealthUnit;
    subject: string | null;
    date: IsoDate | null;
  } | null;
  threshold: {
    comparison: 'LESS_THAN' | 'GREATER_THAN';
    value: DecimalString | null;
    unit: HealthUnit;
  };
  evidence: HealthSource[];
  notEvaluatedReason: NotEvaluatedReason | null;
}

/** The configured system reference values, as decimals for display. */
export type HealthThresholds = {
  [K in keyof FinancialHealthPayload['thresholds']]: K extends 'dueWindowDays'
    ? number
    : DecimalString;
};

export interface FinancialHealth {
  asOfDate: IsoDate | null;
  /** `YYYY-MM`, the month the cash-flow indicators read. */
  month: string;
  forecastFrom: IsoDate | null;
  forecastTo: IsoDate | null;
  /** `asOfDate` to `asOfDate` + `dueWindowDays`: where the liquidity rule looks for obligations. */
  obligationFrom: IsoDate | null;
  obligationTo: IsoDate | null;
  exchangeRate: { usdToVndRate: DecimalString; effectiveDate: IsoDate | null } | null;
  thresholds: HealthThresholds;
  indicators: HealthIndicator[];
  rules: HealthRule[];
}

const dec = (value: number) => fromApiValue(value) as DecimalString;

function toSource(row: z.output<typeof SourceSchema>): HealthSource {
  return {
    sourceType: row.sourceType,
    sourceId: row.sourceId,
    category: row.category,
    role: row.role,
    date: parseIsoDate(row.date),
    amount: fromApiValue(row.amount),
    currency: row.currency,
    amountVnd: fromApiValue(row.amountVnd),
    cadence: row.cadence,
    monthlyEquivalentVnd: fromApiValue(row.monthlyEquivalentVnd),
  };
}

export function toFinancialHealth(payload: FinancialHealthPayload): FinancialHealth {
  const { thresholds, assumptions } = payload;

  return {
    asOfDate: parseIsoDate(assumptions.asOfDate),
    month: assumptions.month,
    forecastFrom: parseIsoDate(assumptions.forecastHorizon.from),
    forecastTo: parseIsoDate(assumptions.forecastHorizon.to),
    obligationFrom: parseIsoDate(assumptions.obligationWindow.from),
    obligationTo: parseIsoDate(assumptions.obligationWindow.to),
    exchangeRate:
      assumptions.exchangeRate === null
        ? null
        : {
            usdToVndRate: dec(assumptions.exchangeRate.usdToVndRate),
            effectiveDate: parseIsoDate(assumptions.exchangeRate.effectiveDate),
          },
    thresholds: {
      reserveOkMinMonths: dec(thresholds.reserveOkMinMonths),
      minReserveMonths: dec(thresholds.minReserveMonths),
      debtBurdenOkMax: dec(thresholds.debtBurdenOkMax),
      maxDebtPaymentBurden: dec(thresholds.maxDebtPaymentBurden),
      passiveIncomeHighMin: dec(thresholds.passiveIncomeHighMin),
      passiveIncomeMediumMin: dec(thresholds.passiveIncomeMediumMin),
      essentialShareOkMax: dec(thresholds.essentialShareOkMax),
      essentialShareWatchMax: dec(thresholds.essentialShareWatchMax),
      dueWindowDays: thresholds.dueWindowDays,
      maxIncomeSourceShare: dec(thresholds.maxIncomeSourceShare),
    },
    indicators: payload.indicators.map((indicator) => ({
      indicatorId: indicator.indicatorId,
      availability: indicator.availability,
      value: fromApiValue(indicator.value),
      unit: indicator.unit,
      band: indicator.band,
      bandNotDeterminedReason: indicator.bandNotDeterminedReason,
      unavailableReason: indicator.unavailableReason,
      partialReason: indicator.partialReason,
      numeratorVnd: fromApiValue(indicator.calculation.numeratorVnd),
      denominatorVnd: fromApiValue(indicator.calculation.denominatorVnd),
      referenceVnd: fromApiValue(indicator.calculation.referenceVnd),
      observedOn: parseIsoDate(indicator.calculation.observedOn),
      sources: indicator.calculation.sources.map(toSource),
    })),
    rules: payload.rules.map((rule) => ({
      ruleId: rule.ruleId,
      status: rule.status,
      dependsOn: rule.dependsOn,
      observed:
        rule.observed === null
          ? null
          : {
              value: dec(rule.observed.value),
              unit: rule.observed.unit,
              subject: rule.observed.subject,
              date: parseIsoDate(rule.observed.date),
            },
      threshold: {
        comparison: rule.threshold.comparison,
        value: fromApiValue(rule.threshold.value),
        unit: rule.threshold.unit,
      },
      evidence: rule.evidence.map(toSource),
      notEvaluatedReason: rule.notEvaluatedReason,
    })),
  };
}
