import { useLocalSearchParams } from 'expo-router';

import { ValuationRecordScreen } from '@/features/assets';

export default function ValuationRecordRoute() {
  const { assetId, valuationId } = useLocalSearchParams<{ assetId: string; valuationId: string }>();

  return (
    <ValuationRecordScreen
      assetId={assetId}
      key={`${assetId}:${valuationId}`}
      valuationId={valuationId}
    />
  );
}
