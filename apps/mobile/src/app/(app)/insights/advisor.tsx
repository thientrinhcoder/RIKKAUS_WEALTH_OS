import { useLocalSearchParams } from 'expo-router';

import { AdvisorScreen, type AdvisorParams } from '@/features/advisor';

/**
 * `Báo cáo nhận định`: `?month=YYYY-MM` picks the month and `?finding=<findingId>` opens one item,
 * so the report and each item keep one shareable URL.
 */
export default function AdvisorRoute() {
  const params = useLocalSearchParams<AdvisorParams & Record<string, string>>();

  return <AdvisorScreen key={[params.month, params.finding].join('|')} params={params} />;
}
