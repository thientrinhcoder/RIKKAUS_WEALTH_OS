import { useLocalSearchParams } from 'expo-router';

import { ValuationHistoryScreen } from '@/features/assets';

export default function ValuationHistoryRoute() {
  const { assetId } = useLocalSearchParams<{ assetId: string }>();

  return <ValuationHistoryScreen assetId={assetId} key={assetId} />;
}
