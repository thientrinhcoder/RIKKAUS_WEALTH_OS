import { z } from 'zod';

import {
  ASSET_CATEGORIES,
  LIQUIDITIES,
  type AssetCategory,
  type Liquidity,
} from '@/features/assets/asset-catalog';
import {
  LIABILITY_CATEGORIES,
  type LiabilityCategory,
} from '@/features/liabilities/liability-catalog';
import {
  fromApiValue,
  type CurrencyCode,
  type DecimalString,
  type ExchangeRateSnapshot,
} from '@/money';
import { parseIsoDate, type IsoDate } from '@/time';

/**
 * `GET /api/v1/wealth-snapshot`. Every VND figure, total and ratio is the backend's; the client
 * only formats them. Nullable members are read with an explicit `.nullable()`, so a missing member
 * is still a contract mismatch while `null` means "not available" and is never shown as zero.
 */

const money = z.number();
const nullableMoney = z.number().nullable();
const date = z.string();

const TotalSchema = z.object({
  amountVnd: nullableMoney,
  knownAmountVnd: money,
  recordCount: z.number(),
  excludedRecordCount: z.number(),
});

export const WealthSnapshotSchema = z.object({
  asOfDate: date,
  timeZone: z.string(),
  currency: z.enum(['VND', 'USD']),
  exchangeRate: z.object({ usdToVndRate: money, effectiveDate: date }).nullable(),
  complete: z.boolean(),
  kpis: z.object({
    totalAssets: TotalSchema,
    totalLiabilities: TotalSchema,
    netWorth: nullableMoney,
    debtToAssetRatio: nullableMoney,
    liquidAssets: TotalSchema,
    lastDataUpdate: date.nullable(),
  }),
  assetsByCategory: z.array(
    z.object({
      category: z.enum(ASSET_CATEGORIES),
      amountVnd: nullableMoney,
      knownAmountVnd: money,
      recordCount: z.number(),
      excludedRecordCount: z.number(),
    }),
  ),
  assetsByLiquidity: z.array(
    z.object({
      liquidity: z.enum(LIQUIDITIES),
      amountVnd: nullableMoney,
      knownAmountVnd: money,
      recordCount: z.number(),
      excludedRecordCount: z.number(),
    }),
  ),
  largestAssets: z.object({
    items: z.array(
      z.object({
        assetId: z.string(),
        name: z.string(),
        category: z.enum(ASSET_CATEGORIES),
        liquidity: z.enum(LIQUIDITIES),
        valueVnd: money,
        valuationDate: date,
      }),
    ),
    excludedRecordCount: z.number(),
  }),
  upcomingLiabilityDues: z.object({
    windowDays: z.number(),
    windowEnd: date,
    items: z.array(
      z.object({
        liabilityId: z.string(),
        name: z.string(),
        category: z.enum(LIABILITY_CATEGORIES),
        dueKind: z.enum(['PAYMENT', 'MATURITY']),
        dueDate: date,
        overdue: z.boolean(),
        amount: nullableMoney,
        currency: z.enum(['VND', 'USD']),
        amountVnd: nullableMoney,
      }),
    ),
  }),
  sourceDates: z.array(
    z.object({
      sourceType: z.enum(['ASSET', 'LIABILITY', 'EXCHANGE_RATE']),
      sourceId: z.string().nullable(),
      name: z.string().nullable(),
      date,
    }),
  ),
  assets: z.array(
    z.object({
      id: z.string(),
      name: z.string(),
      category: z.enum(ASSET_CATEGORIES),
      liquidity: z.enum(LIQUIDITIES),
      value: money,
      currency: z.enum(['VND', 'USD']),
      valueVnd: nullableMoney,
      valuationDate: date,
    }),
  ),
  liabilities: z.array(
    z.object({
      id: z.string(),
      name: z.string(),
      category: z.enum(LIABILITY_CATEGORIES),
      outstandingBalance: money,
      currency: z.enum(['VND', 'USD']),
      usdToVndRate: nullableMoney,
      rateEffectiveDate: date.nullable(),
      outstandingBalanceVnd: nullableMoney,
      nextPaymentDate: date.nullable(),
      maturityDate: date.nullable(),
      recurringPaymentAmount: nullableMoney,
      recurringPaymentFrequency: z.string().nullable(),
      updatedOn: date,
    }),
  ),
});

export type WealthSnapshotPayload = z.output<typeof WealthSnapshotSchema>;

/** A sum that may leave out USD records for want of a rate. */
export interface SnapshotTotal {
  /** `null` when a record is excluded: the true total is not known. */
  amount: DecimalString | null;
  known: DecimalString;
  count: number;
  excluded: number;
}

export interface SnapshotAsset {
  id: string;
  name: string;
  category: AssetCategory;
  liquidity: Liquidity;
  value: DecimalString;
  currency: CurrencyCode;
  valueVnd: DecimalString | null;
  valuationDate: IsoDate | null;
}

export interface SnapshotLiability {
  id: string;
  name: string;
  category: LiabilityCategory;
  balance: DecimalString;
  currency: CurrencyCode;
  /** The liability's own rate, `null` for VND and for a USD liability without one. */
  rate: ExchangeRateSnapshot | null;
  balanceVnd: DecimalString | null;
  nextPaymentDate: IsoDate | null;
  maturityDate: IsoDate | null;
  updatedOn: IsoDate | null;
}

export interface SnapshotDue {
  liabilityId: string;
  name: string;
  category: LiabilityCategory;
  kind: 'PAYMENT' | 'MATURITY';
  dueDate: IsoDate | null;
  overdue: boolean;
  amount: DecimalString | null;
  currency: CurrencyCode;
  amountVnd: DecimalString | null;
}

export interface SnapshotSourceDate {
  type: 'ASSET' | 'LIABILITY' | 'EXCHANGE_RATE';
  id: string | null;
  name: string | null;
  date: IsoDate | null;
}

export interface SnapshotGroup<K extends string> {
  key: K;
  amount: DecimalString | null;
  known: DecimalString;
  count: number;
  excluded: number;
}

export interface WealthSnapshot {
  asOfDate: IsoDate | null;
  /** The settings rate every USD asset is converted with. */
  rate: ExchangeRateSnapshot | null;
  complete: boolean;
  totalAssets: SnapshotTotal;
  totalLiabilities: SnapshotTotal;
  netWorth: DecimalString | null;
  /** A six-decimal fraction (`0.127645`), or `null` when it cannot be calculated. */
  debtToAssetRatio: DecimalString | null;
  liquidAssets: SnapshotTotal;
  lastDataUpdate: IsoDate | null;
  byCategory: SnapshotGroup<AssetCategory>[];
  byLiquidity: SnapshotGroup<Liquidity>[];
  largest: {
    assetId: string;
    name: string;
    category: AssetCategory;
    valueVnd: DecimalString;
    valuationDate: IsoDate | null;
  }[];
  largestExcluded: number;
  dueWindowDays: number;
  dues: SnapshotDue[];
  sourceDates: SnapshotSourceDate[];
  assets: SnapshotAsset[];
  liabilities: SnapshotLiability[];
}

const dec = (value: number) => fromApiValue(value) as DecimalString;

function total(payload: z.output<typeof TotalSchema>): SnapshotTotal {
  return {
    amount: fromApiValue(payload.amountVnd),
    known: dec(payload.knownAmountVnd),
    count: payload.recordCount,
    excluded: payload.excludedRecordCount,
  };
}

function rateOf(value: number | null, effective: string | null): ExchangeRateSnapshot | null {
  const rate = fromApiValue(value);
  const effectiveDate = parseIsoDate(effective);

  return rate === null || effectiveDate === null ? null : { usdToVndRate: rate, effectiveDate };
}

export function toSnapshot(payload: WealthSnapshotPayload): WealthSnapshot {
  const { kpis } = payload;

  return {
    asOfDate: parseIsoDate(payload.asOfDate),
    rate: rateOf(
      payload.exchangeRate?.usdToVndRate ?? null,
      payload.exchangeRate?.effectiveDate ?? null,
    ),
    complete: payload.complete,
    totalAssets: total(kpis.totalAssets),
    totalLiabilities: total(kpis.totalLiabilities),
    netWorth: fromApiValue(kpis.netWorth),
    debtToAssetRatio: fromApiValue(kpis.debtToAssetRatio),
    liquidAssets: total(kpis.liquidAssets),
    lastDataUpdate: parseIsoDate(kpis.lastDataUpdate),
    byCategory: payload.assetsByCategory.map((row) => ({
      key: row.category,
      amount: fromApiValue(row.amountVnd),
      known: dec(row.knownAmountVnd),
      count: row.recordCount,
      excluded: row.excludedRecordCount,
    })),
    byLiquidity: payload.assetsByLiquidity.map((row) => ({
      key: row.liquidity,
      amount: fromApiValue(row.amountVnd),
      known: dec(row.knownAmountVnd),
      count: row.recordCount,
      excluded: row.excludedRecordCount,
    })),
    largest: payload.largestAssets.items.map((item) => ({
      assetId: item.assetId,
      name: item.name,
      category: item.category,
      valueVnd: dec(item.valueVnd),
      valuationDate: parseIsoDate(item.valuationDate),
    })),
    largestExcluded: payload.largestAssets.excludedRecordCount,
    dueWindowDays: payload.upcomingLiabilityDues.windowDays,
    dues: payload.upcomingLiabilityDues.items.map((item) => ({
      liabilityId: item.liabilityId,
      name: item.name,
      category: item.category,
      kind: item.dueKind,
      dueDate: parseIsoDate(item.dueDate),
      overdue: item.overdue,
      amount: fromApiValue(item.amount),
      currency: item.currency,
      amountVnd: fromApiValue(item.amountVnd),
    })),
    sourceDates: payload.sourceDates.map((source) => ({
      type: source.sourceType,
      id: source.sourceId,
      name: source.name,
      date: parseIsoDate(source.date),
    })),
    assets: payload.assets.map((asset) => ({
      id: asset.id,
      name: asset.name,
      category: asset.category,
      liquidity: asset.liquidity,
      value: dec(asset.value),
      currency: asset.currency,
      valueVnd: fromApiValue(asset.valueVnd),
      valuationDate: parseIsoDate(asset.valuationDate),
    })),
    liabilities: payload.liabilities.map((liability) => ({
      id: liability.id,
      name: liability.name,
      category: liability.category,
      balance: dec(liability.outstandingBalance),
      currency: liability.currency,
      rate: rateOf(liability.usdToVndRate, liability.rateEffectiveDate),
      balanceVnd: fromApiValue(liability.outstandingBalanceVnd),
      nextPaymentDate: parseIsoDate(liability.nextPaymentDate),
      maturityDate: parseIsoDate(liability.maturityDate),
      updatedOn: parseIsoDate(liability.updatedOn),
    })),
  };
}

/** A user with no record yet: the backend answers zeros and empty arrays, which are not figures. */
export function hasNoRecords(snapshot: WealthSnapshot): boolean {
  return snapshot.totalAssets.count === 0 && snapshot.totalLiabilities.count === 0;
}
