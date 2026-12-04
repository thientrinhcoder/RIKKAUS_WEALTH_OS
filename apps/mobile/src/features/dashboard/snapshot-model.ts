import { CATEGORY_LABELS } from '@/features/assets/asset-catalog';
import { sharePercent, sumAmounts } from '@/features/assets/asset-totals';
import {
  decimal,
  formatDecimal,
  formatMoney,
  formatPercent,
  isZeroDecimal,
  multiplyDecimal,
  type DecimalString,
} from '@/money';

import type { SnapshotTotal, WealthSnapshot } from './snapshot-schema';

/**
 * Display shaping of the snapshot. Every amount and ratio is the backend's; this module only
 * groups the backend's category rows for the chart (section 10: at most five visible groups) and
 * prints shares of the backend's own totals.
 */

/** Section 10: a donut shows at most five groups, so everything past the fourth is `Khác`. */
export const VISIBLE_CATEGORIES = 4;

export const OTHER_LABEL = 'Khác';

export interface ChartSlice {
  key: string;
  label: string;
  /** VND, the backend's known amount for the group. */
  amount: DecimalString;
  /** `26,5%` of the chart whole, or `null` when the whole is zero. */
  share: string | null;
  /** 0..1 for the arc length only; never shown. */
  fraction: number;
  /** Records the backend left out of this group for want of a rate. */
  excluded: number;
}

function fractionOf(part: DecimalString, whole: DecimalString): number {
  const wholeNumber = Number(whole);

  return wholeNumber > 0 ? Math.max(0, Number(part)) / wholeNumber : 0;
}

/** The chart whole: the total when known, else the sum of what was converted. */
export function chartWhole(total: SnapshotTotal): DecimalString {
  return total.amount ?? total.known;
}

/**
 * A printed share of total assets. When the total is not known (a USD asset lacks a rate) no share
 * is printed: a share of the converted part would overstate every group.
 */
function shareOfTotal(part: DecimalString, snapshot: WealthSnapshot): string | null {
  return snapshot.totalAssets.amount === null
    ? null
    : sharePercent(part, snapshot.totalAssets.amount);
}

export function assetShare(part: DecimalString, snapshot: WealthSnapshot): string | null {
  return shareOfTotal(part, snapshot);
}

/** True when not one asset could be converted, so no chart can be drawn. */
export function nothingConverted(snapshot: WealthSnapshot): boolean {
  return (
    snapshot.totalAssets.count > 0 && snapshot.totalAssets.count === snapshot.totalAssets.excluded
  );
}

/**
 * The four largest categories and `Khác`. The backend already orders `assetsByCategory` largest
 * first, so the slices and their legend reconcile with the rows the source table lists.
 */
export function categorySlices(snapshot: WealthSnapshot): ChartSlice[] {
  const whole = chartWhole(snapshot.totalAssets);
  const rows = snapshot.byCategory;
  const shown = rows.length <= VISIBLE_CATEGORIES + 1 ? rows : rows.slice(0, VISIBLE_CATEGORIES);
  const rest = rows.length <= VISIBLE_CATEGORIES + 1 ? [] : rows.slice(VISIBLE_CATEGORIES);

  const slices: ChartSlice[] = shown.map((row) => ({
    key: row.key,
    label: CATEGORY_LABELS[row.key],
    amount: row.known,
    share: shareOfTotal(row.known, snapshot),
    fraction: fractionOf(row.known, whole),
    excluded: row.excluded,
  }));

  if (rest.length > 0) {
    const amount = sumAmounts(rest.map((row) => row.known));

    slices.push({
      key: 'OTHER',
      label: OTHER_LABEL,
      amount,
      share: shareOfTotal(amount, snapshot),
      fraction: fractionOf(amount, whole),
      excluded: rest.reduce((sum, row) => sum + row.excluded, 0),
    });
  }

  return slices;
}

/** The design's liquidity view: assets marked `Thanh khoản cao` against the rest. */
export function liquiditySlices(snapshot: WealthSnapshot): ChartSlice[] {
  const whole = chartWhole(snapshot.totalAssets);
  const liquid = snapshot.liquidAssets.known;
  const restRows = snapshot.byLiquidity.filter((row) => row.key !== 'HIGH');
  const rest = sumAmounts(restRows.map((row) => row.known));

  const slices: ChartSlice[] = [
    {
      key: 'HIGH',
      label: 'Thanh khoản cao',
      amount: liquid,
      share: shareOfTotal(liquid, snapshot),
      fraction: fractionOf(liquid, whole),
      excluded: snapshot.liquidAssets.excluded,
    },
    {
      key: 'REST',
      label: 'Phần còn lại',
      amount: rest,
      share: shareOfTotal(rest, snapshot),
      fraction: fractionOf(rest, whole),
      excluded: restRows.reduce((sum, row) => sum + row.excluded, 0),
    },
  ];

  /** A level with no asset is absent, not a zero slice. */
  return slices.filter((slice) =>
    slice.key === 'HIGH' ? snapshot.liquidAssets.count > 0 : restRows.length > 0,
  );
}

/** `0.127645` → `12,8%`. The fraction is the backend's; this only moves the decimal point. */
export function formatRatio(fraction: DecimalString): string {
  return formatPercent(multiplyDecimal(fraction, decimal('100'), 1), 1);
}

/** `0.127645` → `13`, for the plain-language reading `cứ 100 đồng tài sản có khoảng 13 đồng là nợ`. */
export function ratioPerHundred(fraction: DecimalString): string {
  const rounded = multiplyDecimal(fraction, decimal('100'), 0);

  /** Debt that rounds to zero is still debt. */
  return rounded === '0' && !isZeroDecimal(fraction) ? 'chưa tới 1' : rounded;
}

/**
 * A total, or `undefined` (shown as unavailable) when the backend could not compute it. Only `null`
 * means unavailable: a sum over no record is the backend's true zero, captioned `Chưa có bản ghi`.
 */
export function totalText(total: SnapshotTotal): string | undefined {
  return total.amount === null ? undefined : formatMoney(total.amount, 'VND');
}

/** The KPI caption: what is excluded, that nothing is recorded yet, or the record count. */
export function totalCaption(total: SnapshotTotal, fallback?: string): string {
  if (total.count === 0) return 'Chưa có bản ghi';

  return excludedNote(total) ?? fallback ?? `${total.count} bản ghi`;
}

export function excludedNote(total: SnapshotTotal): string | undefined {
  return total.excluded === 0
    ? undefined
    : `Đã biết ${formatMoney(total.known, 'VND')} · chưa gồm ${total.excluded} bản ghi USD thiếu tỷ giá`;
}

/**
 * The design's compact reading for a chart centre, `12,532 tỷ ₫` or `530 triệu ₫`: the exact amount
 * is always printed beside the chart, so this is a label, not a figure to reconcile.
 */
export function formatCompactVnd(amount: DecimalString): string {
  const billions = multiplyDecimal(amount, decimal('0.000000001'), 3);

  if (Number(billions) >= 1) {
    return `${formatDecimal(billions, { maxFractionDigits: 3, fractionStyle: 'trim' })} tỷ ₫`;
  }

  const millions = multiplyDecimal(amount, decimal('0.000001'), 1);

  return `${formatDecimal(millions, { maxFractionDigits: 1, fractionStyle: 'trim' })} triệu ₫`;
}
