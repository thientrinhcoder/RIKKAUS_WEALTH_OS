import { useLocalSearchParams } from 'expo-router';

import { CashFlowEditScreen } from '@/features/cash-flow';

export default function EditCashFlowEntryRoute() {
  const { entryId } = useLocalSearchParams<{ entryId: string }>();

  return <CashFlowEditScreen entryId={entryId} key={entryId} />;
}
