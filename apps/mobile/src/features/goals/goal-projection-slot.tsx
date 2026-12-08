import type { Goal } from './goal-schema';

export interface GoalProjectionSlotProps {
  goal: Goal;
  /** `row`: the compact summary inside a list card. `detail`: the full block on the detail screen. */
  variant: 'row' | 'detail';
}

/**
 * Where a goal's projection is shown: completion, remaining amount, remaining time, required
 * monthly contribution and status, read from `GET /api/v1/goal-projections` (#88).
 *
 * The catalog (#85) owns the goal's inputs only and computes none of these, so this renders
 * nothing yet. #88 replaces the body of this component; the list row and the detail screen
 * already mount it in the place the accepted design (#84) puts the projection.
 */
export function GoalProjectionSlot(_props: GoalProjectionSlotProps) {
  return null;
}
