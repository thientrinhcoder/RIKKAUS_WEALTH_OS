import {
  convertToReporting,
  decimal,
  formatPercent,
  type Conversion,
  type DecimalString,
  type ExchangeRateSnapshot,
} from '@/money';

import { ASSET_GROUPS, LIQUIDITIES, type AssetGroup, type Liquidity } from './asset-catalog';
import type { Asset } from './asset-schema';

/**
 * Catalog totals in VND. The API publishes no total (the asset resource never converts), and the
 * Product Owner set that the list converts USD at the declared settings rate. Sums are exact: each
 * VND amount is held as whole hundredths of a đồng in a bigint, never as a float.
 */

const SCALE = 100n;

function toHundredths(value: DecimalString): bigint {
  const negative = value.startsWith('-');
  const [integer, fraction = ''] = value.replace('-', '').split('.');
  const hundredths = BigInt(integer) * SCALE + BigInt((fraction + '00').slice(0, 2));

  return negative ? -hundredths : hundredths;
}

function fromHundredths(value: bigint): DecimalString {
  const negative = value < 0n;
  const absolute = negative ? -value : value;
  const integer = absolute / SCALE;
  const fraction = (absolute % SCALE).toString().padStart(2, '0');

  return decimal(`${negative ? '-' : ''}${integer}${fraction === '00' ? '' : `.${fraction}`}`);
}

export function convertAsset(asset: Asset, rate: ExchangeRateSnapshot | null): Conversion {
  return convertToReporting(asset.currentValue, asset.currency, rate);
}

export interface Subtotal {
  /** `null` when a USD asset in the set cannot be converted for want of a rate. */
  amount: DecimalString | null;
  count: number;
  /** Share of the catalog total as a percent string the backend's way would print (`26,5%`). */
  share: string | null;
}

interface Bucket {
  hundredths: bigint;
  count: number;
  unconverted: number;
}

function bucketOf(assets: readonly Asset[], rate: ExchangeRateSnapshot | null): Bucket {
  return assets.reduce<Bucket>(
    (bucket, asset) => {
      const conversion = convertAsset(asset, rate);

      return conversion.status === 'unavailable'
        ? { ...bucket, count: bucket.count + 1, unconverted: bucket.unconverted + 1 }
        : {
            hundredths: bucket.hundredths + toHundredths(conversion.amount),
            count: bucket.count + 1,
            unconverted: bucket.unconverted,
          };
    },
    { hundredths: 0n, count: 0, unconverted: 0 },
  );
}

function shareOf(part: Bucket, whole: Bucket): string | null {
  if (part.unconverted > 0 || whole.unconverted > 0 || whole.hundredths === 0n) return null;

  /** Tenths of a percent, rounded half up, from exact integers. */
  const tenths = (part.hundredths * 2000n + whole.hundredths) / (whole.hundredths * 2n);

  return formatPercent(decimal(`${tenths / 10n}.${tenths % 10n}`), 1);
}

function subtotal(part: Bucket, whole: Bucket): Subtotal {
  return {
    amount: part.unconverted > 0 ? null : fromHundredths(part.hundredths),
    count: part.count,
    share: shareOf(part, whole),
  };
}

export interface CatalogTotals {
  total: Subtotal;
  /** How many USD assets could not be converted because no rate is declared. */
  unconverted: number;
  groups: { group: AssetGroup; assets: Asset[]; subtotal: Subtotal }[];
  liquidity: { liquidity: Liquidity; subtotal: Subtotal }[];
}

export function catalogTotals(
  assets: readonly Asset[],
  rate: ExchangeRateSnapshot | null,
): CatalogTotals {
  const whole = bucketOf(assets, rate);

  return {
    total: subtotal(whole, whole),
    unconverted: whole.unconverted,
    groups: ASSET_GROUPS.map((group) => {
      const members = assets.filter((asset) => group.categories.includes(asset.category));

      return { group, assets: members, subtotal: subtotal(bucketOf(members, rate), whole) };
    }).filter((entry) => entry.assets.length > 0),
    liquidity: LIQUIDITIES.map((liquidity) => ({
      liquidity,
      subtotal: subtotal(
        bucketOf(
          assets.filter((asset) => asset.liquidity === liquidity),
          rate,
        ),
        whole,
      ),
    })),
  };
}
