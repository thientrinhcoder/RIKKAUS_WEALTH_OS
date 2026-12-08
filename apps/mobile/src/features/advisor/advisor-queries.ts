import { useQuery } from '@tanstack/react-query';

import { useApiClient } from '@/api';

import { AdvisorReportSchema, type AdvisorReport } from './advisor-schema';

/**
 * The advisor report of one month. `null` asks for the current month, which the backend picks in
 * the product time zone. It composes assets, liabilities, cash flow and goals, so like the
 * financial-health read it sets `staleTime` to zero and refetches whenever the report mounts,
 * rather than relying on every writer to invalidate it.
 */
export function advisorReportQueryKey(month: string | null) {
  return ['advisor-report', month ?? 'current'] as const;
}

export function useAdvisorReportQuery(month: string | null) {
  const client = useApiClient();

  return useQuery<AdvisorReport>({
    queryKey: advisorReportQueryKey(month),
    staleTime: 0,
    queryFn: async ({ signal }) =>
      (
        await client.request('get', '/api/v1/advisor-report', {
          query: month === null ? undefined : { month },
          schema: AdvisorReportSchema,
          signal,
        })
      ).data,
  });
}
