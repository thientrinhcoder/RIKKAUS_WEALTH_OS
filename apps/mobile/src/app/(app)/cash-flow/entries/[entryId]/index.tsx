import { useLocalSearchParams } from 'expo-router';

import { CashFlowDetailScreen } from '@/features/cash-flow';

/**
 * Opens one cash-flow entry by id. Another account's id answers `not-found` exactly like one that
 * never existed, and both show the same non-enumerating message.
 */
export default function CashFlowEntryRoute() {
  const { entryId } = useLocalSearchParams<{ entryId: string }>();

  return <CashFlowDetailScreen entryId={entryId} key={entryId} />;
}
