import { ProjectionDetail, ProjectionRow } from '@/features/goal-projection';

import type { Goal } from './goal-schema';

export interface GoalProjectionSlotProps {
  goal: Goal;
  /** `row`: the compact summary inside a list card. `detail`: the full block on the detail screen. */
  variant: 'row' | 'detail';
}

/**
 * Where a goal's projection is shown: completion, remaining amount, remaining time, required
 * monthly contribution and status, read from `GET /api/v1/goal-projections`. The catalog
 * owns the goal's inputs only; the projection feature renders what the Backend computed.
 */
export function GoalProjectionSlot({ goal, variant }: GoalProjectionSlotProps) {
  return variant === 'row' ? <ProjectionRow goal={goal} /> : <ProjectionDetail goal={goal} />;
}
