import { useQuery } from '@tanstack/react-query';

import { useApiClient } from '@/api';

import {
  FinancialHealthSchema,
  toFinancialHealth,
  type FinancialHealth,
} from './financial-health-schema';

/**
 * The financial-health resource of one month. `null` asks for the current month, which the
 * backend picks in the product time zone. It reads assets, liabilities and cash-flow entries, so it
 * overrides the app's 30-second `staleTime` with zero and refetches whenever a health view mounts,
 * rather than relying on every writer to invalidate it.
 */
export function financialHealthQueryKey(month: string | null) {
  return ['financial-health', month ?? 'current'] as const;
}

export function useFinancialHealthQuery(month: string | null) {
  const client = useApiClient();

  return useQuery<FinancialHealth>({
    queryKey: financialHealthQueryKey(month),
    staleTime: 0,
    queryFn: async ({ signal }) =>
      toFinancialHealth(
        (
          await client.request('get', '/api/v1/financial-health', {
            query: month === null ? undefined : { month },
            schema: FinancialHealthSchema,
            signal,
          })
        ).data,
      ),
  });
}
