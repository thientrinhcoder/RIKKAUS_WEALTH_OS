import { useLocalSearchParams } from 'expo-router';

import { InsightDetailScreen } from '@/features/insights';

/** One rule's explanation; an unknown rule shows the non-enumerating unavailable state. */
export default function InsightDetailRoute() {
  const { ruleId } = useLocalSearchParams<{ ruleId: string }>();

  return <InsightDetailScreen key={ruleId} slug={ruleId} />;
}
