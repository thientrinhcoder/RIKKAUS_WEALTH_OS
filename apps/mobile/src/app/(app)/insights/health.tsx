import { useLocalSearchParams } from 'expo-router';

import { FinancialHealthScreen, type FinancialHealthParams } from '@/features/financial-health';

/**
 * `Sức khỏe tài chính`: `?month=YYYY-MM` picks the month; `metric=`, `rule=` or `view=rules` opens
 * the `Cách tính`, a rule's detail or the grouped rules, so every view keeps one shareable URL.
 */
export default function FinancialHealthRoute() {
  const params = useLocalSearchParams<FinancialHealthParams & Record<string, string>>();

  return (
    <FinancialHealthScreen
      key={[params.month, params.view, params.metric, params.rule].join('|')}
      params={params}
    />
  );
}
