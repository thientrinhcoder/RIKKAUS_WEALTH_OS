import { useQuery } from '@tanstack/react-query';
import { useMemo } from 'react';

import { useApiClient } from '@/api';
import { AssetListSchema } from '@/features/assets/asset-schema';
import { LiabilityListSchema } from '@/features/liabilities/liability-schema';
import { parseIsoDate } from '@/time';

import { cashFlowCategoryLabel } from './forecast-catalog';
import { CashFlowEntryListSchema, CashFlowForecastSchema, toForecast } from './forecast-schema';
import type { SourceDirectory } from './forecast-schema';

/**
 * Every forecast key starts with `['cash-flow-forecast']`. A write to an entry, a liability, an
 * asset or the exchange rate changes the projection; those features invalidate their own keys, and
 * the forecast refetches whenever its screen mounts, so it never reads a stale catalog for long.
 */
export const forecastKeys = {
  all: ['cash-flow-forecast'] as const,
  forecast: (from: string | null) => [...forecastKeys.all, from ?? 'next'] as const,
  sources: () => [...forecastKeys.all, 'sources'] as const,
};

export function useCashFlowForecastQuery(from: string | null) {
  const client = useApiClient();

  return useQuery({
    queryKey: forecastKeys.forecast(from),
    queryFn: async ({ signal }) => {
      const { data } = await client.request('get', '/api/v1/cash-flow-forecast', {
        query: from === null ? undefined : { from },
        schema: CashFlowForecastSchema,
        signal,
      });

      return toForecast(data);
    },
    refetchOnMount: 'always',
  });
}

/**
 * Names for the records a forecast cites. The forecast response carries ids and categories only, so
 * the three catalogs are read once and joined by id. A failure here never hides a number: the
 * screens fall back to the category label and still link to the record.
 */
export function useForecastSourcesQuery() {
  const client = useApiClient();

  const query = useQuery({
    queryKey: forecastKeys.sources(),
    queryFn: async ({ signal }) => {
      const [entries, liabilities, assets] = await Promise.all([
        client.request('get', '/api/v1/cash-flow-entries', {
          schema: CashFlowEntryListSchema,
          signal,
        }),
        client.request('get', '/api/v1/liabilities', { schema: LiabilityListSchema, signal }),
        client.request('get', '/api/v1/assets', { schema: AssetListSchema, signal }),
      ]);

      return { entries: entries.data, liabilities: liabilities.data, assets: assets.data };
    },
    refetchOnMount: 'always',
  });

  const directory = useMemo<SourceDirectory>(() => {
    const map: SourceDirectory = new Map();
    if (query.data === undefined) return map;

    for (const entry of query.data.entries) {
      const notes = entry.notes?.trim();
      map.set(entry.id, {
        name: notes ? notes : cashFlowCategoryLabel(entry.category),
        effectiveDate: parseIsoDate(entry.effectiveDate),
        endDate: parseIsoDate(entry.endDate),
        linkedLiabilityId: entry.linkedLiabilityId,
      });
    }
    for (const liability of query.data.liabilities) map.set(liability.id, { name: liability.name });
    for (const asset of query.data.assets) map.set(asset.id, { name: asset.name });

    return map;
  }, [query.data]);

  return { directory, isError: query.isError, isPending: query.isPending };
}
