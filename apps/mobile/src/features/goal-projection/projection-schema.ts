import { z } from 'zod';

import { fromApiValue, type DecimalString } from '@/money';

/**
 * Runtime schema for `GET /api/v1/goal-projections` and `/goal-projections/{goalId}`. The
 * client formats what the Backend computed and never recalculates: every figure below is read from
 * the response, and `null` stays "could not be derived", never zero.
 */
const ASSUMPTION_KEYS = [
  'TARGET_AMOUNT',
  'CURRENT_ALLOCATED_AMOUNT',
  'TARGET_DATE',
  'PLANNED_MONTHLY_CONTRIBUTION',
  'EXPECTED_ANNUAL_RETURN_PERCENT',
  'AS_OF_DATE',
  'TIME_ZONE',
  'FIRST_CONTRIBUTION_MONTH',
  'COMPOUNDING',
  'CONTRIBUTION_TIMING',
  'REQUIRED_CONTRIBUTION_ROUNDING',
  'ON_TRACK_MIN_COVERAGE_PERCENT',
  'AT_RISK_MIN_COVERAGE_PERCENT',
  'INFLATION',
  'TAXES_AND_FEES',
  'RETURN_VARIABILITY',
  'CASH_FLOW_LINK',
] as const;

export type AssumptionKey = (typeof ASSUMPTION_KEYS)[number];

const UNAVAILABLE_REASONS = [
  'TARGET_DATE_PASSED',
  'NO_CONTRIBUTION_MONTH',
  'PLANNED_MONTHLY_CONTRIBUTION_MISSING',
  'EXPECTED_ANNUAL_RETURN_MISSING',
] as const;

export type UnavailableReason = (typeof UNAVAILABLE_REASONS)[number];

export const GoalProjectionResponseSchema = z.object({
  goalId: z.string(),
  goalName: z.string(),
  asOfDate: z.string(),
  timeline: z.enum(['ACTIVE', 'DUE_THIS_MONTH', 'EXPIRED']),
  targetReached: z.boolean(),
  completionPercent: z.number(),
  remainingAmount: z.number(),
  remainingMonths: z.number().int(),
  daysPastTargetDate: z.number().int().nullable(),
  requiredMonthlyContribution: z.number().nullable(),
  contributionCoveragePercent: z.number().nullable(),
  status: z.enum(['ON_TRACK', 'AT_RISK', 'BEHIND']).nullable(),
  projectedAtTargetDate: z
    .object({
      fromAllocated: z.number(),
      fromContributions: z.number(),
      total: z.number(),
      gapToTarget: z.number(),
    })
    .nullable(),
  calculation: z
    .object({
      monthlyRatePercent: z.number(),
      growthFactor: z.number(),
    })
    .nullable(),
  unavailableReasons: z.array(z.enum(UNAVAILABLE_REASONS)),
  assumptions: z.array(
    z.object({
      key: z.enum(ASSUMPTION_KEYS),
      source: z.enum(['USER_ENTERED', 'SYSTEM', 'NOT_MODELLED']),
      value: z.string().nullable(),
    }),
  ),
});

export const GoalProjectionListResponseSchema = z.array(GoalProjectionResponseSchema);

type GoalProjectionResponse = z.output<typeof GoalProjectionResponseSchema>;

const dec = (value: number) => fromApiValue(value) as DecimalString;
const optionalDec = (value: number | null) => (value === null ? null : dec(value));

/** Amounts and percentages as decimal strings, so formatting never goes through float arithmetic. */
export function toGoalProjection(response: GoalProjectionResponse) {
  const parts = response.projectedAtTargetDate;
  const calculation = response.calculation;

  return {
    ...response,
    completionPercent: dec(response.completionPercent),
    remainingAmount: dec(response.remainingAmount),
    requiredMonthlyContribution: optionalDec(response.requiredMonthlyContribution),
    contributionCoveragePercent: optionalDec(response.contributionCoveragePercent),
    projectedAtTargetDate:
      parts === null
        ? null
        : {
            fromAllocated: dec(parts.fromAllocated),
            fromContributions: dec(parts.fromContributions),
            total: dec(parts.total),
            gapToTarget: dec(parts.gapToTarget),
          },
    calculation:
      calculation === null
        ? null
        : {
            monthlyRatePercent: dec(calculation.monthlyRatePercent),
            growthFactor: dec(calculation.growthFactor),
          },
  };
}

export type GoalProjection = ReturnType<typeof toGoalProjection>;
export type GoalProjectionStatus = NonNullable<GoalProjection['status']>;
export type ProjectionAssumption = GoalProjection['assumptions'][number];

/** The canonical text of one assumption, `null` when unstated, not modelled or absent. */
export function assumptionValue(projection: GoalProjection, key: AssumptionKey): string | null {
  return projection.assumptions.find((row) => row.key === key)?.value ?? null;
}
