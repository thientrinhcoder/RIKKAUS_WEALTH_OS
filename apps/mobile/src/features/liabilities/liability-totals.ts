import { decimal, formatPercent, type DecimalString } from '@/money';

import { LIABILITY_CATEGORIES, type LiabilityCategory } from './liability-catalog';
import { balanceInVnd, type Liability } from './liability-schema';

/**
 * Catalog totals in VND, summed the way the wealth snapshot sums them: each line converted at its
 * own rate and rounded to whole đồng first, then added. Sums are exact, held as hundredths of a
 * đồng in a bigint, never as a float. A USD line without a rate of its own makes every total that
 * contains it unavailable rather than silently smaller.
 */

const SCALE = 100n;

function toHundredths(value: DecimalString): bigint {
  const [integer, fraction = ''] = value.split('.');

  return BigInt(integer) * SCALE + BigInt((fraction + '00').slice(0, 2));
}

function fromHundredths(value: bigint): DecimalString {
  const fraction = (value % SCALE).toString().padStart(2, '0');

  return decimal(`${value / SCALE}${fraction === '00' ? '' : `.${fraction}`}`);
}

function shareOf(part: bigint, whole: bigint): string | null {
  if (whole === 0n) return null;
  /** Tenths of a percent, half-up, matching the one-decimal display (`60,1%`). */
  const tenths = (part * 2000n + whole) / (2n * whole);

  return formatPercent(decimal(`${tenths / 10n}.${tenths % 10n}`));
}

export interface CategoryShare {
  category: LiabilityCategory;
  count: number;
  amount: DecimalString | null;
  share: string | null;
}

export interface LiabilityTotals {
  /** `null` when a USD liability in the set has no rate of its own. */
  total: DecimalString | null;
  unconverted: number;
  usdCount: number;
  categories: CategoryShare[];
}

export function liabilityTotals(liabilities: readonly Liability[]): LiabilityTotals {
  let sum = 0n;
  let unconverted = 0;
  const byCategory = new Map<LiabilityCategory, { sum: bigint; count: number; missing: number }>();

  for (const liability of liabilities) {
    const vnd = balanceInVnd(liability);
    const bucket = byCategory.get(liability.category) ?? { sum: 0n, count: 0, missing: 0 };

    bucket.count += 1;
    if (vnd === null) {
      unconverted += 1;
      bucket.missing += 1;
    } else {
      const hundredths = toHundredths(vnd);
      sum += hundredths;
      bucket.sum += hundredths;
    }
    byCategory.set(liability.category, bucket);
  }

  const complete = unconverted === 0;

  return {
    total: complete ? fromHundredths(sum) : null,
    unconverted,
    usdCount: liabilities.filter((liability) => liability.currency === 'USD').length,
    categories: LIABILITY_CATEGORIES.flatMap((category) => {
      const bucket = byCategory.get(category);
      if (bucket === undefined) return [];

      return [
        {
          category,
          count: bucket.count,
          amount: bucket.missing === 0 ? fromHundredths(bucket.sum) : null,
          share: complete && bucket.missing === 0 ? shareOf(bucket.sum, sum) : null,
        },
      ];
    }),
  };
}
