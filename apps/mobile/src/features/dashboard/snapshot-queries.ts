import { useQuery } from '@tanstack/react-query';

import { useApiClient } from '@/api';

import { WealthSnapshotSchema, toSnapshot } from './snapshot-schema';

/**
 * Every derived view of the user's records lives under `['wealth-snapshot']`. The asset, valuation,
 * liability and exchange-rate writes invalidate that prefix, so the dashboard and its drill-downs
 * refetch the next time they are shown.
 */
export const WEALTH_SNAPSHOT_QUERY_KEY = ['wealth-snapshot', 'summary'] as const;

/** One read shared by the dashboard and its drill-down screens. */
export function useWealthSnapshotQuery() {
  const client = useApiClient();

  return useQuery({
    queryKey: WEALTH_SNAPSHOT_QUERY_KEY,
    queryFn: async ({ signal }) =>
      toSnapshot(
        (
          await client.request('get', '/api/v1/wealth-snapshot', {
            schema: WealthSnapshotSchema,
            signal,
          })
        ).data,
      ),
  });
}
