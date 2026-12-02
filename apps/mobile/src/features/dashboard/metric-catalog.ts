import { decimal, formatAmount, formatDecimal, formatMoney, multiplyDecimal } from '@/money';

import { formatRatio } from './snapshot-model';
import type { WealthSnapshot } from './snapshot-schema';

/** The five dashboard KPIs a user can trace to their inputs. */
export const METRIC_KEYS = ['net', 'assets', 'liabilities', 'ratio', 'liquid'] as const;

export type MetricKey = (typeof METRIC_KEYS)[number];

export function isMetricKey(value: unknown): value is MetricKey {
  return typeof value === 'string' && (METRIC_KEYS as readonly string[]).includes(value);
}

export function metricHref(metric: MetricKey): string {
  return `/overview/metric/${metric}`;
}

export const METRIC_TITLES: Record<MetricKey, string> = {
  net: 'Tài sản ròng',
  assets: 'Tổng tài sản',
  liabilities: 'Tổng công nợ',
  ratio: 'Nợ trên tài sản',
  liquid: 'Tài sản thanh khoản cao',
};

/** Which source records a metric is summed from. */
export const METRIC_SOURCES: Record<
  MetricKey,
  { assets: 'all' | 'liquid' | 'none'; liabilities: boolean }
> = {
  net: { assets: 'all', liabilities: true },
  assets: { assets: 'all', liabilities: false },
  liabilities: { assets: 'none', liabilities: true },
  ratio: { assets: 'all', liabilities: true },
  liquid: { assets: 'liquid', liabilities: false },
};

export interface MetricExplanation {
  /** The formatted figure, or `undefined` when it cannot be calculated. */
  value?: string;
  /** The calculation written out with the backend's own totals. */
  formula: string;
  /** Why the value is unavailable, when it is. */
  unavailableReason?: string;
}

const vnd = (amount: Parameters<typeof formatAmount>[0]) => formatAmount(amount, 'VND');

function missingRate(count: number): string {
  return `${count} bản ghi USD chưa có tỷ giá nên chưa quy đổi được sang VND.`;
}

/**
 * The calculation behind one KPI, written with the totals the backend returned. Nothing here
 * recomputes a total: the formula only shows how the backend's figures relate.
 */
export function explainMetric(metric: MetricKey, snapshot: WealthSnapshot): MetricExplanation {
  const { totalAssets, totalLiabilities, liquidAssets, netWorth, debtToAssetRatio } = snapshot;
  const excluded = totalAssets.excluded + totalLiabilities.excluded;

  switch (metric) {
    case 'net':
      return netWorth === null || totalAssets.amount === null || totalLiabilities.amount === null
        ? {
            formula: 'Tổng tài sản − Tổng công nợ',
            unavailableReason: missingRate(excluded),
          }
        : {
            value: formatMoney(netWorth, 'VND'),
            formula: `${vnd(totalAssets.amount)} − ${vnd(totalLiabilities.amount)} = ${formatMoney(netWorth, 'VND')}`,
          };
    case 'assets':
      return totalAssets.amount === null
        ? {
            formula: `Tổng ${totalAssets.count} định giá mới nhất, quy đổi sang VND`,
            unavailableReason: `${missingRate(totalAssets.excluded)} Phần đã biết: ${formatMoney(totalAssets.known, 'VND')}.`,
          }
        : {
            value: formatMoney(totalAssets.amount, 'VND'),
            formula: `Tổng ${totalAssets.count} định giá mới nhất đã quy đổi sang VND = ${formatMoney(totalAssets.amount, 'VND')}`,
          };
    case 'liabilities':
      return totalLiabilities.amount === null
        ? {
            formula: `Tổng ${totalLiabilities.count} dư nợ, quy đổi theo tỷ giá riêng của từng công nợ`,
            unavailableReason: `${missingRate(totalLiabilities.excluded)} Phần đã biết: ${formatMoney(totalLiabilities.known, 'VND')}.`,
          }
        : {
            value: formatMoney(totalLiabilities.amount, 'VND'),
            formula: `Tổng ${totalLiabilities.count} dư nợ hiện tại, USD quy đổi theo tỷ giá riêng của từng công nợ = ${formatMoney(totalLiabilities.amount, 'VND')}`,
          };
    case 'ratio':
      if (
        debtToAssetRatio === null ||
        totalAssets.amount === null ||
        totalLiabilities.amount === null
      ) {
        return {
          formula: 'Tổng công nợ ÷ Tổng tài sản × 100',
          unavailableReason:
            excluded > 0 ? missingRate(excluded) : 'Tổng tài sản bằng 0 nên không chia được.',
        };
      }

      return {
        value: formatRatio(debtToAssetRatio),
        formula: `${vnd(totalLiabilities.amount)} ÷ ${vnd(totalAssets.amount)} × 100 = ${formatDecimal(
          multiplyDecimal(debtToAssetRatio, decimal('100'), 4),
          {
            maxFractionDigits: 4,
            fractionStyle: 'trim',
          },
        )}% → ${formatRatio(debtToAssetRatio)}`,
      };
    case 'liquid':
      return liquidAssets.amount === null
        ? {
            formula: 'Tổng các tài sản có thanh khoản Cao, quy đổi sang VND',
            unavailableReason: `${missingRate(liquidAssets.excluded)} Phần đã biết: ${formatMoney(liquidAssets.known, 'VND')}.`,
          }
        : {
            value: formatMoney(liquidAssets.amount, 'VND'),
            formula: `Tổng ${liquidAssets.count} tài sản có thanh khoản Cao = ${formatMoney(liquidAssets.amount, 'VND')}`,
          };
  }
}
