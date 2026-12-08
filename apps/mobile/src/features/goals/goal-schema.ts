import { z } from 'zod';

import { fromApiValue, type DecimalString } from '@/money';
import { parseInstant, parseIsoDate, type IsoDate } from '@/time';

import { AMOUNT_PREFILLS, GOAL_TYPES, type AmountPrefill, type GoalType } from './goal-catalog';

/**
 * Runtime schemas for `/api/v1/goals` and `/api/v1/goal-templates`. `null` means "not stated" for
 * the planned contribution and the expected return, and is kept distinct from zero: the API
 * stores them apart and the projection (#88) reads them apart.
 */
export const GoalResponseSchema = z.object({
  id: z.string(),
  name: z.string(),
  type: z.enum(GOAL_TYPES),
  currency: z.enum(['VND', 'USD']),
  targetAmount: z.number(),
  currentAllocatedAmount: z.number(),
  targetDate: z.string(),
  plannedMonthlyContribution: z.number().nullable(),
  expectedAnnualReturnPercent: z.number().nullable(),
  createdAt: z.string(),
  updatedAt: z.string(),
});

export type GoalResponse = z.output<typeof GoalResponseSchema>;

export const GoalListSchema = z.array(GoalResponseSchema);

export const GoalTemplateSchema = z.object({
  type: z.enum(GOAL_TYPES),
  defaultExpectedAnnualReturnPercent: z.number(),
  defaultHorizonMonths: z.number().int(),
  amountPrefill: z.enum(AMOUNT_PREFILLS),
});

export const GoalTemplateListSchema = z.array(GoalTemplateSchema);

export interface Goal {
  id: string;
  name: string;
  type: GoalType;
  targetAmount: DecimalString;
  currentAllocatedAmount: DecimalString;
  targetDate: IsoDate;
  plannedMonthlyContribution: DecimalString | null;
  expectedAnnualReturnPercent: DecimalString | null;
  updatedAt: Date | null;
}

export interface GoalTemplate {
  type: GoalType;
  defaultExpectedAnnualReturnPercent: DecimalString;
  defaultHorizonMonths: number;
  amountPrefill: AmountPrefill;
}

export function toGoal(response: GoalResponse): Goal {
  return {
    id: response.id,
    name: response.name,
    type: response.type,
    targetAmount: fromApiValue(response.targetAmount) as DecimalString,
    currentAllocatedAmount: fromApiValue(response.currentAllocatedAmount) as DecimalString,
    targetDate: parseIsoDate(response.targetDate) as IsoDate,
    plannedMonthlyContribution: fromApiValue(response.plannedMonthlyContribution),
    expectedAnnualReturnPercent: fromApiValue(response.expectedAnnualReturnPercent),
    updatedAt: parseInstant(response.updatedAt),
  };
}

export function toGoalTemplate(response: z.output<typeof GoalTemplateSchema>): GoalTemplate {
  return {
    type: response.type,
    defaultExpectedAnnualReturnPercent: fromApiValue(
      response.defaultExpectedAnnualReturnPercent,
    ) as DecimalString,
    defaultHorizonMonths: response.defaultHorizonMonths,
    amountPrefill: response.amountPrefill,
  };
}
