import {
  keepPreviousData,
  useMutation,
  useQuery,
  useQueryClient,
  type QueryClient,
} from '@tanstack/react-query';

import { useApiClient, type ApiClient, type ContractSchemas } from '@/api';
import { DeletionImpactSchema, type DeletionImpact } from '@/features/assets/asset-schema';

import type { GoalSort, GoalType } from './goal-catalog';
import {
  GoalListSchema,
  GoalResponseSchema,
  GoalTemplateListSchema,
  toGoal,
  toGoalTemplate,
  type Goal,
} from './goal-schema';

export type GoalBody = ContractSchemas['GoalRequest'];

/** What the server narrows; the projection status is narrowed on the client, not here. */
export interface GoalListParams {
  q: string;
  type: readonly GoalType[];
  sort: GoalSort;
}

export const DEFAULT_GOAL_SORT: GoalSort = 'targetDate';

/**
 * Query keys. Every goal key starts with `['goals']`, so one invalidation refreshes every list and
 * detail. The projection (#88) reads `['goal-projections']`, a derived view of the same records,
 * and is invalidated with them.
 */
export const goalKeys = {
  all: ['goals'] as const,
  lists: () => [...goalKeys.all, 'list'] as const,
  list: (params: GoalListParams) => [...goalKeys.lists(), params] as const,
  detail: (goalId: string) => [...goalKeys.all, 'detail', goalId] as const,
  templates: ['goal-templates'] as const,
};

export const GOAL_PROJECTIONS_KEY = ['goal-projections'] as const;

/** Only what differs from the default is sent, so an unnarrowed list is the plain request. */
function listQuery(params: GoalListParams) {
  return {
    q: params.q.trim() === '' ? undefined : params.q.trim(),
    type: params.type.length === 0 ? undefined : [...params.type],
    sort: params.sort === DEFAULT_GOAL_SORT ? undefined : params.sort,
  };
}

export function useGoalListQuery(params: GoalListParams) {
  const client = useApiClient();

  return useQuery({
    queryKey: goalKeys.list(params),
    queryFn: async ({ signal }) => {
      const { data } = await client.request('get', '/api/v1/goals', {
        query: listQuery(params),
        schema: GoalListSchema,
        signal,
      });

      return data.map(toGoal);
    },
    /** A new search keeps the previous result on screen instead of flashing a skeleton. */
    placeholderData: keepPreviousData,
  });
}

export function useGoalQuery(goalId: string) {
  const client = useApiClient();

  return useQuery({
    queryKey: goalKeys.detail(goalId),
    queryFn: async ({ signal }) => {
      const { data } = await client.request('get', '/api/v1/goals/{goalId}', {
        pathParams: { goalId },
        schema: GoalResponseSchema,
        signal,
      });

      return toGoal(data);
    },
  });
}

/** The seven templates never change at runtime; they are read once per session. */
export function useGoalTemplatesQuery() {
  const client = useApiClient();

  return useQuery({
    queryKey: goalKeys.templates,
    staleTime: Infinity,
    queryFn: async ({ signal }) => {
      const { data } = await client.request('get', '/api/v1/goal-templates', {
        schema: GoalTemplateListSchema,
        signal,
      });

      return data.map(toGoalTemplate);
    },
  });
}

/** A write changed the catalog: every list and every projection refetches now. */
function afterWrite(queryClient: QueryClient, goal: Goal) {
  queryClient.setQueryData(goalKeys.detail(goal.id), goal);
  void queryClient.invalidateQueries({ queryKey: goalKeys.lists() });
  void queryClient.invalidateQueries({ queryKey: GOAL_PROJECTIONS_KEY });
}

export function useCreateGoalMutation() {
  const client = useApiClient();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (body: GoalBody) =>
      toGoal(
        (await client.request('post', '/api/v1/goals', { body, schema: GoalResponseSchema })).data,
      ),
    onSuccess: (goal) => afterWrite(queryClient, goal),
  });
}

export function useUpdateGoalMutation(goalId: string) {
  const client = useApiClient();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (body: GoalBody) =>
      toGoal(
        (
          await client.request('put', '/api/v1/goals/{goalId}', {
            pathParams: { goalId },
            body,
            schema: GoalResponseSchema,
          })
        ).data,
      ),
    onSuccess: (goal) => afterWrite(queryClient, goal),
  });
}

export async function fetchGoalDeletionImpact(
  client: ApiClient,
  goalId: string,
): Promise<DeletionImpact> {
  const { data } = await client.request('get', '/api/v1/goals/{goalId}/deletion-impact', {
    pathParams: { goalId },
    schema: DeletionImpactSchema,
  });

  return data;
}

export function useDeleteGoalMutation(goalId: string) {
  const client = useApiClient();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async () => {
      await client.request('delete', '/api/v1/goals/{goalId}', { pathParams: { goalId } });
    },
    /** The screen removes the detail entry after it has navigated away, as the liability detail does. */
    onSuccess: () => forgetDeletedGoal(queryClient, goalId),
  });
}

/** A goal is gone: lists drop it at once and refetch, and so do the projections. */
export function forgetDeletedGoal(queryClient: QueryClient, goalId: string) {
  queryClient.setQueriesData<Goal[]>({ queryKey: goalKeys.lists() }, (goals) =>
    goals?.filter((goal) => goal.id !== goalId),
  );
  void queryClient.invalidateQueries({ queryKey: goalKeys.lists() });
  void queryClient.invalidateQueries({ queryKey: GOAL_PROJECTIONS_KEY });
}
