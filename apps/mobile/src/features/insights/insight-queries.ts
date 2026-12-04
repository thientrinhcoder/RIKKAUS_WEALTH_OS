import { useQuery } from '@tanstack/react-query';

import { useApiClient } from '@/api';

import { SnapshotInsightsSchema, toInsights, type SnapshotInsights } from './insight-schema';

/**
 * The insights resource. It sits under `['wealth-snapshot']`, so every asset, valuation, liability
 * and exchange-rate write that invalidates the snapshot refreshes the insights too.
 */
export const SNAPSHOT_INSIGHTS_QUERY_KEY = ['wealth-snapshot', 'insights'] as const;

/**
 * One read shared by `Nhận định`, the overview strip, the liability screens and the rate screen.
 * A caller that needs only part of the response passes `select`, so the request is made once and
 * every screen reads the same judgement.
 */
export function useSnapshotInsightsQuery<T = SnapshotInsights>(
  select?: (data: SnapshotInsights) => T,
  enabled = true,
) {
  const client = useApiClient();

  return useQuery({
    queryKey: SNAPSHOT_INSIGHTS_QUERY_KEY,
    enabled,
    queryFn: async ({ signal }) =>
      toInsights(
        (
          await client.request('get', '/api/v1/wealth-snapshot/insights', {
            schema: SnapshotInsightsSchema,
            signal,
          })
        ).data,
      ),
    select,
  });
}
