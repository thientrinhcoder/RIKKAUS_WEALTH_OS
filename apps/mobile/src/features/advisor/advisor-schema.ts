import { z } from 'zod';

/**
 * `GET /api/v1/advisor-report`: the rule-based report composed by the backend from the snapshot
 * insights, the financial-health rules and the goal projections. The client formats what the
 * backend grouped and ranked; it never judges a status, merges or re-orders anything itself.
 *
 * Closed vocabularies the client maps to copy (`source`, `status`, `actionFamily`, `actionId`,
 * `noteId`, `sourceType`) are enums, so a new constant is a visible contract mismatch. `ruleId` and
 * `reason` stay open strings: the contract says a new upstream rule or reason may appear without a
 * change to the registry's form, and the catalog has a neutral fallback for both.
 */

export const ADVISOR_SOURCES = ['WEALTH_SNAPSHOT', 'FINANCIAL_HEALTH', 'GOAL_PROJECTION'] as const;
export type AdvisorSourceId = (typeof ADVISOR_SOURCES)[number];

export const ACTION_FAMILIES = [
  'RECONCILE_CASH_WITH_OBLIGATIONS',
  'REVIEW_PERIOD_SPENDING',
  'REVIEW_DEBT_PAYMENTS',
  'RECONCILE_CASH_WITH_RESERVE',
  'REVIEW_INCOME_SOURCES',
  'REVIEW_ASSET_CONCENTRATION',
  'REVIEW_DEBT_LEVEL',
  'REVIEW_GOAL_PLAN',
  'REFRESH_RECORD',
] as const;
export type ActionFamily = (typeof ACTION_FAMILIES)[number];

export const ACTION_IDS = [
  'COMPARE_CASH_WITH_UPCOMING_OBLIGATIONS',
  'REVIEW_LARGEST_PERIOD_EXPENSES',
  'CHECK_DEBT_PAYMENTS_AGAINST_INCOME',
  'COMPARE_LIQUID_ASSETS_WITH_RESERVE',
  'REVIEW_INCOME_SOURCE_MIX',
  'REVIEW_ASSET_CATEGORY_SHARE',
  'REVIEW_LIABILITIES_AGAINST_ASSETS',
  'CONSIDER_GOAL_PLAN_OPTIONS',
  'UPDATE_STALE_RECORD',
] as const;
export type ActionId = (typeof ACTION_IDS)[number];

export const NOTE_IDS = [
  'MANUAL_ENTRY_NOT_RECONCILED',
  'USER_DECLARED_EXCHANGE_RATE',
  'USER_ASSUMED_RETURN',
  'FORECAST_FROM_ENTERED_SCHEDULES',
] as const;
export type NoteId = (typeof NOTE_IDS)[number];

const UNITS = ['FRACTION', 'DAYS', 'MONTHS', 'VND', 'PERCENT'] as const;
export type AdvisorUnit = (typeof UNITS)[number];

const RecordSchema = z.object({
  sourceType: z.enum(['ASSET', 'LIABILITY', 'CASH_FLOW_ENTRY', 'EXCHANGE_RATE', 'GOAL']),
  sourceId: z.string().nullable(),
  name: z.string().nullable(),
  route: z.string(),
});

const FindingSchema = z.object({
  findingId: z.string(),
  source: z.enum(ADVISOR_SOURCES),
  ruleId: z.string(),
  status: z.enum(['OK', 'ATTENTION', 'NOT_EVALUATED']),
  tier: z.number().nullable(),
  actionFamily: z.enum(ACTION_FAMILIES).nullable(),
  observed: z
    .object({
      value: z.number(),
      unit: z.enum(UNITS),
      subject: z.string().nullable(),
      date: z.string().nullable(),
      numeratorVnd: z.number().nullable(),
      denominatorVnd: z.number().nullable(),
    })
    .nullable(),
  threshold: z.object({
    comparison: z.enum(['GREATER_THAN', 'LESS_THAN', 'AT_MOST']),
    value: z.number().nullable(),
    unit: z.enum(UNITS),
    property: z.string().nullable(),
  }),
  affectedRecords: z.array(RecordSchema),
  dueDate: z.string().nullable(),
  relativeDeviation: z.number().nullable(),
  noteId: z.enum(NOTE_IDS),
  reason: z.string().nullable(),
});

const SuggestionSchema = z.object({
  suggestionId: z.string(),
  rank: z.number(),
  priority: z.boolean(),
  tier: z.number(),
  actionFamily: z.enum(ACTION_FAMILIES),
  actionId: z.enum(ACTION_IDS),
  /** Reference English wording only; the screen shows the Vietnamese copy of `actionId`. */
  action: z.string(),
  findingIds: z.array(z.string()),
  affectedRecords: z.array(RecordSchema),
  dueDate: z.string().nullable(),
  relativeDeviation: z.number().nullable(),
  noteIds: z.array(z.enum(NOTE_IDS)),
});

export const AdvisorReportSchema = z.object({
  asOfDate: z.string(),
  timeZone: z.string(),
  month: z.string(),
  /** Reference English wording only; the screen shows the approved Vietnamese note. */
  disclaimer: z.string(),
  priorityMarkerCount: z.number(),
  sources: z.array(
    z.object({ source: z.enum(ADVISOR_SOURCES), route: z.string(), findingCount: z.number() }),
  ),
  unevaluated: z.object({ count: z.number(), findings: z.array(FindingSchema) }),
  positive: z.array(FindingSchema),
  attention: z.array(FindingSchema),
  suggestions: z.array(SuggestionSchema),
});

export type AdvisorReport = z.output<typeof AdvisorReportSchema>;
export type AdvisorFinding = z.output<typeof FindingSchema>;
export type AdvisorSuggestion = z.output<typeof SuggestionSchema>;
export type AdvisorRecord = z.output<typeof RecordSchema>;
export type AdvisorThreshold = AdvisorFinding['threshold'];
export type AdvisorObserved = NonNullable<AdvisorFinding['observed']>;
