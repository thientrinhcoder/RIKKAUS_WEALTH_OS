import {
  keepPreviousData,
  useMutation,
  useQuery,
  useQueryClient,
  type QueryClient,
} from '@tanstack/react-query';

import { isApiError, useApiClient, type ApiClient } from '@/api';

import type { AssetCategory, AssetSort, Liquidity } from './asset-catalog';
import {
  AssetListSchema,
  AssetResponseSchema,
  AssetValuationListSchema,
  AssetValuationSchema,
  DeletionImpactSchema,
  toAsset,
  toValuation,
  type Asset,
  type DeletionImpact,
  type ValuationRecord,
} from './asset-schema';
import type { CreateAssetBody, UpdateAssetBody } from './asset-form-model';
import type { RecordValuationBody } from './valuation-form-model';

export interface AssetListParams {
  q: string;
  category: AssetCategory | '';
  currency: 'VND' | 'USD' | '';
  liquidity: Liquidity | '';
  sort: AssetSort;
}

/**
 * Query keys. Every asset key starts with `['assets']`, so one invalidation after a write refreshes
 * the list under any search or filter, the detail and the valuation history together.
 */
export const assetKeys = {
  all: ['assets'] as const,
  lists: () => [...assetKeys.all, 'list'] as const,
  list: (params: AssetListParams) => [...assetKeys.lists(), params] as const,
  detail: (assetId: string) => [...assetKeys.all, 'detail', assetId] as const,
  valuations: (assetId: string) => [...assetKeys.all, 'detail', assetId, 'valuations'] as const,
};

function listQuery(params: AssetListParams) {
  return {
    q: params.q.trim() === '' ? undefined : params.q.trim(),
    category: params.category === '' ? undefined : [params.category],
    currency: params.currency === '' ? undefined : [params.currency],
    liquidity: params.liquidity === '' ? undefined : [params.liquidity],
    sort: params.sort === '-valuationDate' ? undefined : params.sort,
  };
}

export function useAssetListQuery(params: AssetListParams) {
  const client = useApiClient();

  return useQuery({
    queryKey: assetKeys.list(params),
    queryFn: async ({ signal }) => {
      const { data } = await client.request('get', '/api/v1/assets', {
        query: listQuery(params),
        schema: AssetListSchema,
        signal,
      });

      return data.map(toAsset);
    },
    /** A new search keeps the previous result on screen instead of flashing a skeleton. */
    placeholderData: keepPreviousData,
  });
}

export function useAssetQuery(assetId: string) {
  const client = useApiClient();

  return useQuery({
    queryKey: assetKeys.detail(assetId),
    queryFn: async ({ signal }) => {
      const { data } = await client.request('get', '/api/v1/assets/{assetId}', {
        pathParams: { assetId },
        schema: AssetResponseSchema,
        signal,
      });

      return toAsset(data);
    },
  });
}

export function useAssetValuationsQuery(assetId: string, enabled = true) {
  const client = useApiClient();

  return useQuery({
    queryKey: assetKeys.valuations(assetId),
    enabled,
    queryFn: async ({ signal }) => {
      const { data } = await client.request('get', '/api/v1/assets/{assetId}/valuations', {
        pathParams: { assetId },
        schema: AssetValuationListSchema,
        signal,
      });

      return data.map(toValuation);
    },
  });
}

/**
 * The declared settings rate, read through the settings feature's own query so a new declaration
 * reaches the catalog totals and the create form as soon as it is saved.
 */
export { useExchangeRateQuery } from '@/features/settings/exchange-rate-api';

/** A write changed the catalog: refresh every list and the touched detail. */
function afterWrite(queryClient: QueryClient, asset: Asset) {
  queryClient.setQueryData(assetKeys.detail(asset.id), asset);
  void queryClient.invalidateQueries({ queryKey: assetKeys.lists() });
  void queryClient.invalidateQueries({ queryKey: assetKeys.valuations(asset.id) });
  /** The wealth snapshot and other views read assets too; they refetch when next shown. */
  void queryClient.invalidateQueries({ queryKey: ['wealth-snapshot'] });
}

export function useCreateAssetMutation() {
  const client = useApiClient();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (body: CreateAssetBody) =>
      toAsset(
        (await client.request('post', '/api/v1/assets', { body, schema: AssetResponseSchema })).data,
      ),
    onSuccess: (asset) => afterWrite(queryClient, asset),
  });
}

export function useUpdateAssetMutation(assetId: string) {
  const client = useApiClient();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (body: UpdateAssetBody) =>
      toAsset(
        (
          await client.request('put', '/api/v1/assets/{assetId}', {
            pathParams: { assetId },
            body,
            schema: AssetResponseSchema,
          })
        ).data,
      ),
    onSuccess: (asset) => afterWrite(queryClient, asset),
  });
}

/**
 * Appends a valuation record. Nothing already recorded changes; when the record becomes current the
 * server moves the asset's value, currency and date to it in the same transaction, so the detail,
 * its history and every list (and the totals they carry) refetch.
 */
export function useRecordValuationMutation(assetId: string) {
  const client = useApiClient();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (body: RecordValuationBody): Promise<ValuationRecord> =>
      toValuation(
        (
          await client.request('post', '/api/v1/assets/{assetId}/valuations', {
            pathParams: { assetId },
            body,
            schema: AssetValuationSchema,
          })
        ).data,
      ),
    /**
     * Settled, not only on success: after a lost response the record may have been written, and
     * the screens must show what the server holds before the user tries again.
     */
    onSettled: () => {
      /** The detail key is the prefix of the history key, so both refetch. */
      void queryClient.invalidateQueries({ queryKey: assetKeys.detail(assetId) });
      void queryClient.invalidateQueries({ queryKey: assetKeys.lists() });
      void queryClient.invalidateQueries({ queryKey: ['wealth-snapshot'] });
    },
  });
}

export async function fetchDeletionImpact(
  client: ApiClient,
  assetId: string,
): Promise<DeletionImpact> {
  const { data } = await client.request('get', '/api/v1/assets/{assetId}/deletion-impact', {
    pathParams: { assetId },
    schema: DeletionImpactSchema,
  });

  return data;
}

export function isLinkedRecordsError(error: unknown): boolean {
  return (
    isApiError(error) &&
    error.failure.kind === 'problem' &&
    error.failure.problem.type === 'urn:rikkaus:problem:linked-records'
  );
}

export function useDeleteAssetMutation(assetId: string) {
  const client = useApiClient();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({ confirm }: { confirm: boolean }) => {
      await client.request('delete', '/api/v1/assets/{assetId}', {
        pathParams: { assetId },
        query: confirm ? { confirm: true } : undefined,
      });
    },
    /**
     * The detail entry is removed by the screen after it has navigated away; removing it while
     * the detail is still mounted would refetch the deleted record and flash the unavailable state.
     */
    onSuccess: () => forgetDeletedAsset(queryClient, assetId),
  });
}

/**
 * An asset is gone, deleted here or elsewhere. The lists drop it at once rather than showing it
 * until their refetch returns, and every view that reads assets or their links refetches.
 */
export function forgetDeletedAsset(queryClient: QueryClient, assetId: string) {
  queryClient.setQueriesData<Asset[]>({ queryKey: assetKeys.lists() }, (assets) =>
    assets?.filter((asset) => asset.id !== assetId),
  );
  void queryClient.invalidateQueries({ queryKey: assetKeys.lists() });
  void queryClient.invalidateQueries({ queryKey: ['wealth-snapshot'] });
  /** Unlinked collateral and cash-flow links change those records too. */
  void queryClient.invalidateQueries({ queryKey: ['liabilities'] });
  void queryClient.invalidateQueries({ queryKey: ['cash-flow-entries'] });
}
