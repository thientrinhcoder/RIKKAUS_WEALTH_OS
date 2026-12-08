import { useLocalSearchParams } from 'expo-router';

import { RecurrenceOccurrencesScreen } from '@/features/cash-flow';

/**
 * One entry's schedule: the occurrences the API lists for it. Another account's id answers like an
 * id that never existed, with the same non-enumerating message as the entry detail.
 */
export default function CashFlowEntryOccurrencesRoute() {
  const { entryId } = useLocalSearchParams<{ entryId: string }>();

  return <RecurrenceOccurrencesScreen entryId={entryId} key={entryId} />;
}
