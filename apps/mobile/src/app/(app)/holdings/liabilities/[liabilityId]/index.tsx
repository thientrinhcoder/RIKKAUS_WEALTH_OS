import { useLocalSearchParams } from 'expo-router';

import { LiabilityDetailScreen } from '@/features/liabilities';

/**
 * Opens one liability by id. Another account's id answers `not-found` exactly like one that never
 * existed, and both show the same non-enumerating message.
 */
export default function LiabilityRoute() {
  const { liabilityId } = useLocalSearchParams<{ liabilityId: string }>();

  return <LiabilityDetailScreen key={liabilityId} liabilityId={liabilityId} />;
}
