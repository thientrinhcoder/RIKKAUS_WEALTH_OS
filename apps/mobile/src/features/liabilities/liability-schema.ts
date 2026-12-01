import { z } from 'zod';

import {
  formatAmount,
  formatMoney,
  formatRateValue,
  fromApiValue,
  multiplyDecimal,
  type CurrencyCode,
  type DecimalString,
  type ExchangeRateSnapshot,
} from '@/money';
import { parseInstant, parseIsoDate, type IsoDate } from '@/time';

import {
  LIABILITY_CATEGORIES,
  PAYMENT_FREQUENCIES,
  type LiabilityCategory,
  type PaymentFrequency,
} from './liability-catalog';

/**
 * Runtime schemas for the liability routes. The API sends `null` for every unrecorded optional
 * member; each is read with an explicit `.nullable()` and handed on as `undefined`, so the schema
 * output stays assignable to the generated type the API client checks at compile time.
 */
const optional = <T extends z.ZodType>(schema: T) =>
  schema
    .nullable()
    .optional()
    .transform((value) => value ?? undefined);

export const LiabilityResponseSchema = z.object({
  id: z.string(),
  name: z.string(),
  category: z.enum(LIABILITY_CATEGORIES),
  outstandingBalance: z.number(),
  currency: z.enum(['VND', 'USD']),
  usdToVndRate: optional(z.number()),
  rateEffectiveDate: optional(z.string()),
  interestRate: optional(z.number()),
  startDate: optional(z.string()),
  maturityDate: optional(z.string()),
  recurringPaymentAmount: optional(z.number()),
  recurringPaymentFrequency: optional(z.enum(PAYMENT_FREQUENCIES)),
  nextPaymentDate: optional(z.string()),
  collateralAssetId: optional(z.string()),
  notes: optional(z.string()),
  createdAt: z.string(),
  updatedAt: z.string(),
});

export type LiabilityResponse = z.output<typeof LiabilityResponseSchema>;

export const LiabilityListSchema = z.array(LiabilityResponseSchema);

export interface Liability {
  id: string;
  name: string;
  category: LiabilityCategory;
  outstandingBalance: DecimalString;
  currency: CurrencyCode;
  /** The liability's own rate; `null` for VND and for a USD row saved before rates were per row. */
  rate: ExchangeRateSnapshot | null;
  interestRate: DecimalString | null;
  startDate: IsoDate | null;
  maturityDate: IsoDate | null;
  recurringPaymentAmount: DecimalString | null;
  recurringPaymentFrequency: PaymentFrequency | null;
  nextPaymentDate: IsoDate | null;
  collateralAssetId: string | null;
  notes: string | null;
  updatedAt: Date | null;
}

export function toLiability(response: LiabilityResponse): Liability {
  const rateValue = fromApiValue(response.usdToVndRate);
  const rateDate = parseIsoDate(response.rateEffectiveDate);

  return {
    id: response.id,
    name: response.name,
    category: response.category,
    outstandingBalance: fromApiValue(response.outstandingBalance) as DecimalString,
    currency: response.currency,
    rate:
      rateValue === null || rateDate === null
        ? null
        : { usdToVndRate: rateValue, effectiveDate: rateDate },
    interestRate: fromApiValue(response.interestRate),
    startDate: parseIsoDate(response.startDate),
    maturityDate: parseIsoDate(response.maturityDate),
    recurringPaymentAmount: fromApiValue(response.recurringPaymentAmount),
    recurringPaymentFrequency: response.recurringPaymentFrequency ?? null,
    nextPaymentDate: parseIsoDate(response.nextPaymentDate),
    collateralAssetId: response.collateralAssetId ?? null,
    notes: response.notes ?? null,
    updatedAt: parseInstant(response.updatedAt),
  };
}

/**
 * The balance in VND, converted the way the wealth snapshot does it: at the liability's own rate,
 * rounded half-up to whole đồng, so the catalog and the dashboard never disagree by a rounding.
 * `null` for a USD liability that has no rate of its own yet.
 */
export function balanceInVnd(liability: Liability): DecimalString | null {
  if (liability.currency === 'VND') return liability.outstandingBalance;
  if (liability.rate === null) return null;

  return multiplyDecimal(liability.outstandingBalance, liability.rate.usdToVndRate, 0);
}

/** `Quy đổi USD 10.000 × 25.100 = 251.000.000 ₫`, the design's conversion trace. */
export function formatUsdConversion(balance: DecimalString, usdToVndRate: DecimalString): string {
  return `Quy đổi USD ${formatAmount(balance, 'USD')} × ${formatRateValue(usdToVndRate)} = ${formatMoney(
    multiplyDecimal(balance, usdToVndRate, 0),
    'VND',
  )}`;
}
