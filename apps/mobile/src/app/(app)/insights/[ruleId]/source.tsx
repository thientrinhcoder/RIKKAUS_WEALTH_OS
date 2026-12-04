import { useLocalSearchParams } from 'expo-router';

import { InsightSourceScreen } from '@/features/insights';

/** The records and KPIs one rule read, each opening its own source. */
export default function InsightSourceRoute() {
  const { ruleId } = useLocalSearchParams<{ ruleId: string }>();

  return <InsightSourceScreen key={ruleId} slug={ruleId} />;
}
