import { useQueries, useQuery } from '@tanstack/react-query';

import { useApiClient, type ApiClient } from '@/api';

import { MonthlyReportSchema, toMonthlyReport, type MonthlyReport } from './report-schema';

/**
 * Every report key starts with `['cash-flow-reports']`, so one invalidation refreshes every month.
 * Entries are edited on other screens, so a report is never trusted from cache: it is shown at
 * once and read again on every visit (`staleTime: 0`).
 */
export const reportKeys = {
  all: ['cash-flow-reports'] as const,
  monthly: (month: string) => [...reportKeys.all, 'monthly', month] as const,
};

function monthlyReportQuery(client: ApiClient, month: string, staleTime = 0) {
  return {
    queryKey: reportKeys.monthly(month),
    staleTime,
    queryFn: async ({ signal }: { signal: AbortSignal }): Promise<MonthlyReport> =>
      toMonthlyReport(
        (
          await client.request('get', '/api/v1/cash-flow-reports/monthly', {
            query: { month },
            schema: MonthlyReportSchema,
            signal,
          })
        ).data,
      ),
  };
}

export function useMonthlyReportQuery(month: string) {
  const client = useApiClient();

  return useQuery(monthlyReportQuery(client, month));
}

/**
 * The months of the comparison chart, one report each. The selected month shares its key with
 * `useMonthlyReportQuery`, so it is requested once.
 */
export function useComparisonQueries(months: readonly string[]) {
  const client = useApiClient();

  /**
   * The chart's other months keep the app's 30-second freshness, so stepping one month does not
   * read all six again; the selected month is still re-read by `useMonthlyReportQuery`.
   */
  return useQueries({
    queries: months.map((month) => monthlyReportQuery(client, month, 30_000)),
  });
}
