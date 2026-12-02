import { useLocalSearchParams } from 'expo-router';

import { DueDetailScreen } from '@/features/dashboard';

/**
 * One liability's upcoming dues and their trace. Another account's id answers `not-found` like one
 * that never existed, and both show the same non-enumerating message.
 */
export default function DueRoute() {
  const { liabilityId } = useLocalSearchParams<{ liabilityId: string }>();

  return <DueDetailScreen key={liabilityId} liabilityId={liabilityId} />;
}
