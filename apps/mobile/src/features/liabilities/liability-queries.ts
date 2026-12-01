import {
  keepPreviousData,
  useMutation,
  useQuery,
  useQueryClient,
  type QueryClient,
} from '@tanstack/react-query';
import { z } from 'zod';

import { isApiError, useApiClient, type ApiClient, type ContractSchemas } from '@/api';
import { DeletionImpactSchema, type DeletionImpact } from '@/features/assets/asset-schema';
import { SNAPSHOT_INSIGHTS_QUERY_KEY } from '@/features/settings/exchange-rate-api';

import type { LiabilityCategory, LiabilitySort } from './liability-catalog';
import {
  LiabilityListSchema,
  LiabilityResponseSchema,
  toLiability,
  type Liability,
} from './liability-schema';

export type CreateLiabilityBody = ContractSchemas['CreateLiabilityRequest'];
export type UpdateLiabilityBody = ContractSchemas['UpdateLiabilityRequest'];

export interface LiabilityListParams {
  q: string;
  category: LiabilityCategory | '';
  currency: 'VND' | 'USD' | '';
  sort: LiabilitySort;
}

export const DEFAULT_LIABILITY_SORT: LiabilitySort = 'nextPaymentDate';

/**
 * Query keys. Every liability key starts with `['liabilities']`, the prefix the asset feature
 * already invalidates when a deleted asset unlinks collateral.
 */
export const liabilityKeys = {
  all: ['liabilities'] as const,
  lists: () => [...liabilityKeys.all, 'list'] as const,
  list: (params: LiabilityListParams) => [...liabilityKeys.lists(), params] as const,
  detail: (liabilityId: string) => [...liabilityKeys.all, 'detail', liabilityId] as const,
};

function listQuery(params: LiabilityListParams) {
  return {
    q: params.q.trim() === '' ? undefined : params.q.trim(),
    category: params.category === '' ? undefined : [params.category],
    currency: params.currency === '' ? undefined : [params.currency],
    sort: params.sort === DEFAULT_LIABILITY_SORT ? undefined : params.sort,
  };
}

export function useLiabilityListQuery(params: LiabilityListParams) {
  const client = useApiClient();

  return useQuery({
    queryKey: liabilityKeys.list(params),
    queryFn: async ({ signal }) => {
      const { data } = await client.request('get', '/api/v1/liabilities', {
        query: listQuery(params),
        schema: LiabilityListSchema,
        signal,
      });

      return data.map(toLiability);
    },
    /** A new search keeps the previous result on screen instead of flashing a skeleton. */
    placeholderData: keepPreviousData,
  });
}

export function useLiabilityQuery(liabilityId: string) {
  const client = useApiClient();

  return useQuery({
    queryKey: liabilityKeys.detail(liabilityId),
    queryFn: async ({ signal }) => {
      const { data } = await client.request('get', '/api/v1/liabilities/{liabilityId}', {
        pathParams: { liabilityId },
        schema: LiabilityResponseSchema,
        signal,
      });

      return toLiability(data);
    },
  });
}

/** A write changed the catalog: refresh every list, the touched detail and the derived views. */
function afterWrite(queryClient: QueryClient, liability: Liability) {
  queryClient.setQueryData(liabilityKeys.detail(liability.id), liability);
  void queryClient.invalidateQueries({ queryKey: liabilityKeys.lists() });
  /** The snapshot, its insights and the due dates read liabilities; they refetch when next shown. */
  void queryClient.invalidateQueries({ queryKey: ['wealth-snapshot'] });
}

export function useCreateLiabilityMutation() {
  const client = useApiClient();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (body: CreateLiabilityBody) =>
      toLiability(
        (
          await client.request('post', '/api/v1/liabilities', {
            body,
            schema: LiabilityResponseSchema,
          })
        ).data,
      ),
    onSuccess: (liability) => afterWrite(queryClient, liability),
  });
}

export function useUpdateLiabilityMutation(liabilityId: string) {
  const client = useApiClient();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (body: UpdateLiabilityBody) =>
      toLiability(
        (
          await client.request('put', '/api/v1/liabilities/{liabilityId}', {
            pathParams: { liabilityId },
            body,
            schema: LiabilityResponseSchema,
          })
        ).data,
      ),
    onSuccess: (liability) => afterWrite(queryClient, liability),
  });
}

export async function fetchLiabilityDeletionImpact(
  client: ApiClient,
  liabilityId: string,
): Promise<DeletionImpact> {
  const { data } = await client.request(
    'get',
    '/api/v1/liabilities/{liabilityId}/deletion-impact',
    { pathParams: { liabilityId }, schema: DeletionImpactSchema },
  );

  return data;
}

export function isLinkedRecordsError(error: unknown): boolean {
  return (
    isApiError(error) &&
    error.failure.kind === 'problem' &&
    error.failure.problem.type === 'urn:rikkaus:problem:linked-records'
  );
}

export function useDeleteLiabilityMutation(liabilityId: string) {
  const client = useApiClient();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({ confirm }: { confirm: boolean }) => {
      await client.request('delete', '/api/v1/liabilities/{liabilityId}', {
        pathParams: { liabilityId },
        query: confirm ? { confirm: true } : undefined,
      });
    },
    /** The screen removes the detail entry after it has navigated away, as the asset detail does. */
    onSuccess: () => forgetDeletedLiability(queryClient, liabilityId),
  });
}

/** A liability is gone: lists drop it at once and every view that reads liabilities refetches. */
export function forgetDeletedLiability(queryClient: QueryClient, liabilityId: string) {
  queryClient.setQueriesData<Liability[]>({ queryKey: liabilityKeys.lists() }, (liabilities) =>
    liabilities?.filter((liability) => liability.id !== liabilityId),
  );
  void queryClient.invalidateQueries({ queryKey: liabilityKeys.lists() });
  void queryClient.invalidateQueries({ queryKey: ['wealth-snapshot'] });
  /** Linked cash-flow entries lose their link. */
  void queryClient.invalidateQueries({ queryKey: ['cash-flow-entries'] });
}

/**
 * Only what the liability screens read from the insights: the due window, and the debt-to-asset
 * rule with its system reference threshold. Cached under its own key, so the partial shape never
 * lands where a full insights query would read it.
 */
const LiabilityInsightsSchema = z.object({
  thresholds: z.object({ dueWindowDays: z.number(), maxDebtToAssetRatio: z.number() }),
  insights: z.array(
    z.object({
      ruleId: z.enum([
        'CATEGORY_CONCENTRATION',
        'DEBT_TO_ASSET_RATIO',
        'LOW_LIQUIDITY_SHARE',
        'UPCOMING_LIABILITY_DUE',
        'STALE_VALUATION',
        'STALE_EXCHANGE_RATE',
      ]),
      status: z.enum(['ATTENTION', 'OK', 'UNAVAILABLE']),
      observed: z
        .object({ value: z.number() })
        .nullable()
        .optional()
        .transform((value) => value ?? undefined),
    }),
  ),
});

export interface LiabilityInsights {
  dueWindowDays: number;
  maxDebtToAssetRatio: number;
  /** Debt over assets as a fraction (`0.127645`), or `null` when it could not be observed. */
  debtToAssetRatio: { value: number; attention: boolean } | null;
}

export function useLiabilityInsightsQuery() {
  const client = useApiClient();

  return useQuery({
    queryKey: [...SNAPSHOT_INSIGHTS_QUERY_KEY, 'liability-due'] as const,
    queryFn: async ({ signal }): Promise<LiabilityInsights> => {
      const { data } = await client.request('get', '/api/v1/wealth-snapshot/insights', {
        schema: LiabilityInsightsSchema,
        signal,
      });
      const debt = data.insights.find((insight) => insight.ruleId === 'DEBT_TO_ASSET_RATIO');

      return {
        dueWindowDays: data.thresholds.dueWindowDays,
        maxDebtToAssetRatio: data.thresholds.maxDebtToAssetRatio,
        debtToAssetRatio:
          debt?.observed === undefined
            ? null
            : { value: debt.observed.value, attention: debt.status === 'ATTENTION' },
      };
    },
  });
}
