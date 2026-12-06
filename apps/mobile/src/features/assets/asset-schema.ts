import { z } from 'zod';

import { fromApiValue, type CurrencyCode, type DecimalString } from '@/money';
import { parseIsoDate, parseInstant, type IsoDate } from '@/time';

import { ASSET_CATEGORIES, LIQUIDITIES, type AssetCategory, type Liquidity } from './asset-catalog';

/**
 * Runtime schemas for the asset routes. The API sends `null` for every unrecorded optional member,
 * and the contract publishes those members as `T | null`. Each is read with an explicit
 * `.nullable()` and handed on as `undefined`, so a value the user never recorded is simply absent
 * downstream and the schema output stays assignable to the generated type, which the API client
 * checks at compile time.
 */
const optional = <T extends z.ZodType>(schema: T) =>
  schema
    .nullable()
    .optional()
    .transform((value) => value ?? undefined);

const CurrencySchema = z.enum(['VND', 'USD']);

export const AssetResponseSchema = z.object({
  id: z.string(),
  name: z.string(),
  category: z.enum(ASSET_CATEGORIES),
  currentValue: z.number(),
  currency: CurrencySchema,
  valuationDate: z.string(),
  liquidity: z.enum(LIQUIDITIES),
  purchaseValue: optional(z.number()),
  purchaseDate: optional(z.string()),
  quantity: optional(z.number()),
  institution: optional(z.string()),
  notes: optional(z.string()),
  symbol: optional(z.string()),
  costPerUnit: optional(z.number()),
  currentPricePerUnit: optional(z.number()),
  interestRate: optional(z.number()),
  termMonths: optional(z.number().int()),
  maturityDate: optional(z.string()),
  createdAt: z.string(),
  updatedAt: z.string(),
});

export type AssetResponse = z.output<typeof AssetResponseSchema>;

export const AssetListSchema = z.array(AssetResponseSchema);

export const AssetValuationSchema = z.object({
  id: z.string(),
  assetId: z.string(),
  value: z.number(),
  currency: CurrencySchema,
  effectiveDate: z.string(),
  usdToVndRate: optional(z.number()),
  rateEffectiveDate: optional(z.string()),
  note: optional(z.string()),
  correctsValuationId: optional(z.string()),
  current: z.boolean(),
  recordedAt: z.string(),
});

export type AssetValuationResponse = z.output<typeof AssetValuationSchema>;

export const AssetValuationListSchema = z.array(AssetValuationSchema);

const RecordTypeSchema = z.enum(['ASSET', 'ASSET_VALUATION', 'LIABILITY', 'CASH_FLOW_ENTRY', 'GOAL']);

export const DeletionImpactSchema = z.object({
  recordType: RecordTypeSchema,
  recordId: z.string(),
  confirmationRequired: z.boolean(),
  linkedEffects: z.array(
    z.object({
      recordType: RecordTypeSchema,
      effect: z.enum(['DELETED', 'UNLINKED']),
      field: optional(z.string()),
      count: z.number(),
      records: z.array(
        z.object({
          id: z.string(),
          label: optional(z.string()),
          category: z.string(),
        }),
      ),
    }),
  ),
  derivedEffects: z.array(
    z.enum(['CASH_FLOW_OCCURRENCES', 'MONTHLY_CASH_FLOW_REPORTS', 'CASH_FLOW_FORECAST']),
  ),
});

export type DeletionImpact = z.output<typeof DeletionImpactSchema>;

/**
 * The category-specific instrument details (#54). Numbers are read as exact decimals, as money is,
 * so a unit price such as `24150.123456` is shown and sent back without float drift.
 */
export interface InstrumentFields {
  symbol: string | null;
  costPerUnit: DecimalString | null;
  currentPricePerUnit: DecimalString | null;
  /** A percent per year: `6.25` is 6,25%. */
  interestRate: DecimalString | null;
  /** A term deposit's term in whole months, as text: `12`. */
  termMonths: string | null;
  /** The date a term deposit matures, as the user stated it. */
  maturityDate: IsoDate | null;
}

export interface Asset {
  id: string;
  name: string;
  category: AssetCategory;
  currentValue: DecimalString;
  currency: CurrencyCode;
  valuationDate: IsoDate | null;
  liquidity: Liquidity;
  purchaseValue: DecimalString | null;
  purchaseDate: IsoDate | null;
  quantity: DecimalString | null;
  institution: string | null;
  notes: string | null;
  instrument: InstrumentFields;
  createdAt: Date | null;
  updatedAt: Date | null;
}

export function toAsset(response: AssetResponse): Asset {
  return {
    id: response.id,
    name: response.name,
    category: response.category,
    /** Money is read without float arithmetic; a required value the API always sends. */
    currentValue: fromApiValue(response.currentValue) as DecimalString,
    currency: response.currency,
    valuationDate: parseIsoDate(response.valuationDate),
    liquidity: response.liquidity,
    purchaseValue: fromApiValue(response.purchaseValue),
    purchaseDate: parseIsoDate(response.purchaseDate),
    quantity: fromApiValue(response.quantity),
    institution: response.institution ?? null,
    notes: response.notes ?? null,
    instrument: {
      symbol: response.symbol ?? null,
      costPerUnit: fromApiValue(response.costPerUnit),
      currentPricePerUnit: fromApiValue(response.currentPricePerUnit),
      interestRate: fromApiValue(response.interestRate),
      termMonths: response.termMonths === undefined ? null : String(response.termMonths),
      maturityDate: parseIsoDate(response.maturityDate),
    },
    createdAt: parseInstant(response.createdAt),
    updatedAt: parseInstant(response.updatedAt),
  };
}

export interface ValuationRecord {
  id: string;
  value: DecimalString;
  currency: CurrencyCode;
  effectiveDate: IsoDate | null;
  rate: { usdToVndRate: DecimalString; effectiveDate: IsoDate } | null;
  /** The user's note, or the reason for a correction. */
  note: string | null;
  /** The earlier record this one corrects; that record is kept unchanged. */
  correctsValuationId: string | null;
  /** Set by the contract on exactly one record; never inferred from list order. */
  current: boolean;
  /** When the server stored the record, distinct from the date the value was true. */
  recordedAt: Date | null;
}

export function toValuation(response: AssetValuationResponse): ValuationRecord {
  const rateValue = fromApiValue(response.usdToVndRate);
  const rateDate = parseIsoDate(response.rateEffectiveDate);

  return {
    id: response.id,
    value: fromApiValue(response.value) as DecimalString,
    currency: response.currency,
    effectiveDate: parseIsoDate(response.effectiveDate),
    rate:
      rateValue === null || rateDate === null
        ? null
        : { usdToVndRate: rateValue, effectiveDate: rateDate },
    note: response.note ?? null,
    correctsValuationId: response.correctsValuationId ?? null,
    current: response.current,
    recordedAt: parseInstant(response.recordedAt),
  };
}
