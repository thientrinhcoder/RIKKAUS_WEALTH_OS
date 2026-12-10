import { useQuery } from '@tanstack/react-query';

import { useApiClient } from '@/api';
import { GOAL_PROJECTIONS_KEY } from '@/features/goals/goal-queries';

import {
  GoalProjectionListResponseSchema,
  GoalProjectionResponseSchema,
  toGoalProjection,
} from './projection-schema';

/**
 * Both keys sit under `['goal-projections']`, which every goal create, edit and delete already
 * invalidates, so a saved input is visible in the next read. The Backend computes on every read
 * from today's date, so a mount always refetches rather than trusting a cached projection.
 */
export const projectionKeys = {
  list: () => [...GOAL_PROJECTIONS_KEY, 'list'] as const,
  detail: (goalId: string) => [...GOAL_PROJECTIONS_KEY, 'detail', goalId] as const,
};

export function useGoalProjectionsQuery() {
  const client = useApiClient();

  return useQuery({
    queryKey: projectionKeys.list(),
    staleTime: 0,
    queryFn: async ({ signal }) =>
      (
        await client.request('get', '/api/v1/goal-projections', {
          schema: GoalProjectionListResponseSchema,
          signal,
        })
      ).data.map(toGoalProjection),
  });
}

export function useGoalProjectionQuery(goalId: string) {
  const client = useApiClient();

  return useQuery({
    queryKey: projectionKeys.detail(goalId),
    staleTime: 0,
    queryFn: async ({ signal }) =>
      toGoalProjection(
        (
          await client.request('get', '/api/v1/goal-projections/{goalId}', {
            pathParams: { goalId },
            schema: GoalProjectionResponseSchema,
            signal,
          })
        ).data,
      ),
  });
}
