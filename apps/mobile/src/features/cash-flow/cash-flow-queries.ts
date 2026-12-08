import {
  keepPreviousData,
  useMutation,
  useQuery,
  useQueryClient,
  type QueryClient,
} from '@tanstack/react-query';

import { useApiClient, type ApiClient, type ContractSchemas } from '@/api';
import { DeletionImpactSchema, type DeletionImpact } from '@/features/assets/asset-schema';

import type { CashFlowCategory, EntryType, MonthKey, Timing } from './cash-flow-catalog';
import {
  CashFlowEntryListSchema,
  CashFlowEntryResponseSchema,
  MonthlyReportSchema,
  toCashFlowEntry,
  toMonthlyTotals,
  type CashFlowEntry,
} from './cash-flow-schema';

export type CashFlowEntryBody = ContractSchemas['CashFlowEntryRequest'];

export interface CashFlowListParams {
  q: string;
  entryType: EntryType | '';
  timing: Timing | '';
  category: CashFlowCategory | '';
  currency: 'VND' | 'USD' | '';
}

/**
 * Query keys. Every entry key starts with `['cash-flow-entries']`, the prefix the asset and
 * liability features already invalidate when a deleted record unlinks an entry.
 */
export const cashFlowKeys = {
  all: ['cash-flow-entries'] as const,
  lists: () => [...cashFlowKeys.all, 'list'] as const,
  list: (params: CashFlowListParams) => [...cashFlowKeys.lists(), params] as const,
  detail: (entryId: string) => [...cashFlowKeys.all, 'detail', entryId] as const,
  month: (month: MonthKey) => ['cash-flow-reports', 'monthly', month, 'catalog-totals'] as const,
};

function listQuery(params: CashFlowListParams) {
  return {
    q: params.q.trim() === '' ? undefined : params.q.trim(),
    entryType: params.entryType === '' ? undefined : [params.entryType],
    timing: params.timing === '' ? undefined : [params.timing],
    category: params.category === '' ? undefined : [params.category],
    currency: params.currency === '' ? undefined : [params.currency],
  };
}

export function useCashFlowListQuery(params: CashFlowListParams) {
  const client = useApiClient();

  return useQuery({
    queryKey: cashFlowKeys.list(params),
    queryFn: async ({ signal }) => {
      const { data } = await client.request('get', '/api/v1/cash-flow-entries', {
        query: listQuery(params),
        schema: CashFlowEntryListSchema,
        signal,
      });

      return data.map(toCashFlowEntry);
    },
    /** A new search keeps the previous result on screen instead of flashing a skeleton. */
    placeholderData: keepPreviousData,
  });
}

/** The month's income, expense and net exactly as the server reports them; never a client sum. */
export function useMonthlyTotalsQuery(month: MonthKey) {
  const client = useApiClient();

  return useQuery({
    queryKey: cashFlowKeys.month(month),
    queryFn: async ({ signal }) => {
      const { data } = await client.request('get', '/api/v1/cash-flow-reports/monthly', {
        query: { month },
        schema: MonthlyReportSchema,
        signal,
      });

      return toMonthlyTotals(data);
    },
    placeholderData: keepPreviousData,
    /**
     * Always refetched on mount: declaring a USD rate in settings changes these totals without a
     * cash-flow write, so a cached report would contradict the rows' fresh conversions.
     */
    staleTime: 0,
  });
}

export function useCashFlowEntryQuery(entryId: string) {
  const client = useApiClient();

  return useQuery({
    queryKey: cashFlowKeys.detail(entryId),
    queryFn: async ({ signal }) => {
      const { data } = await client.request('get', '/api/v1/cash-flow-entries/{entryId}', {
        pathParams: { entryId },
        schema: CashFlowEntryResponseSchema,
        signal,
      });

      return toCashFlowEntry(data);
    },
  });
}

/**
 * Every view computed from entries: occurrences, monthly reports, the forecast and the health
 * indicators. They are matched by key prefix so a sibling screen's query refetches when next shown.
 */
function invalidateDerivedViews(queryClient: QueryClient) {
  void queryClient.invalidateQueries({
    predicate: (query) => {
      const head = query.queryKey[0];

      /** Details are seeded or removed by the caller; refetching them would re-request a gone id. */
      if (head === cashFlowKeys.all[0] && query.queryKey[1] === 'detail') return false;

      return (
        typeof head === 'string' &&
        (head.startsWith('cash-flow-') ||
          head === 'financial-health' ||
          head === 'advisor-report' ||
          head === 'wealth-snapshot')
      );
    },
  });
}

/** A write changed the catalog: refresh every list, the touched detail and the derived views. */
function afterWrite(queryClient: QueryClient, entry: CashFlowEntry) {
  queryClient.setQueryData(cashFlowKeys.detail(entry.id), entry);
  invalidateDerivedViews(queryClient);
}

export function useCreateCashFlowEntryMutation() {
  const client = useApiClient();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (body: CashFlowEntryBody) =>
      toCashFlowEntry(
        (
          await client.request('post', '/api/v1/cash-flow-entries', {
            body,
            schema: CashFlowEntryResponseSchema,
          })
        ).data,
      ),
    onSuccess: (entry) => afterWrite(queryClient, entry),
  });
}

export function useUpdateCashFlowEntryMutation(entryId: string) {
  const client = useApiClient();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (body: CashFlowEntryBody) =>
      toCashFlowEntry(
        (
          await client.request('put', '/api/v1/cash-flow-entries/{entryId}', {
            pathParams: { entryId },
            body,
            schema: CashFlowEntryResponseSchema,
          })
        ).data,
      ),
    onSuccess: (entry) => afterWrite(queryClient, entry),
  });
}

export async function fetchCashFlowDeletionImpact(
  client: ApiClient,
  entryId: string,
): Promise<DeletionImpact> {
  const { data } = await client.request(
    'get',
    '/api/v1/cash-flow-entries/{entryId}/deletion-impact',
    { pathParams: { entryId }, schema: DeletionImpactSchema },
  );

  return data;
}

export function useDeleteCashFlowEntryMutation(entryId: string) {
  const client = useApiClient();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async () => {
      await client.request('delete', '/api/v1/cash-flow-entries/{entryId}', {
        pathParams: { entryId },
      });
    },
    /** The screen removes the detail entry after it has navigated away. */
    onSuccess: () => forgetDeletedEntry(queryClient, entryId),
  });
}

/** An entry is gone: lists drop it at once and every view computed from entries refetches. */
export function forgetDeletedEntry(queryClient: QueryClient, entryId: string) {
  queryClient.setQueriesData<CashFlowEntry[]>({ queryKey: cashFlowKeys.lists() }, (entries) =>
    entries?.filter((entry) => entry.id !== entryId),
  );
  invalidateDerivedViews(queryClient);
}
