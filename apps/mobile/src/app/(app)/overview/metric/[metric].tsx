import { useLocalSearchParams } from 'expo-router';

import { MetricDetailScreen } from '@/features/dashboard';

/** One KPI's calculation; an unknown metric shows the non-enumerating unavailable state. */
export default function MetricRoute() {
  const { metric } = useLocalSearchParams<{ metric: string }>();

  return <MetricDetailScreen key={metric} metric={metric} />;
}
