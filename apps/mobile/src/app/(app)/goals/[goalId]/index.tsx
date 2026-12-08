import { useLocalSearchParams } from 'expo-router';

import { GoalDetailScreen } from '@/features/goals';

/**
 * Opens one goal by id. Another account's id answers `not-found` exactly like one that never
 * existed, and both show the same non-enumerating message.
 */
export default function GoalRoute() {
  const { goalId } = useLocalSearchParams<{ goalId: string }>();

  return <GoalDetailScreen goalId={goalId} key={goalId} />;
}
