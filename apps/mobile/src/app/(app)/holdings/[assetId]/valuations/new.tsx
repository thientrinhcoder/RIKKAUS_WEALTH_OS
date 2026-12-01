import { useLocalSearchParams } from 'expo-router';

import { ValuationFormScreen } from '@/features/assets';

/** A new valuation, or with `?corrects=<valuationId>` a correction of that record. */
export default function NewValuationRoute() {
  const { assetId, corrects } = useLocalSearchParams<{
    assetId: string;
    corrects?: string | string[];
  }>();
  /** A repeated `corrects` names no single record, so it resolves to the unavailable state. */
  const correctsValuationId =
    corrects === undefined || corrects === '' ? null : [corrects].flat().join(',');

  return (
    <ValuationFormScreen
      assetId={assetId}
      correctsValuationId={correctsValuationId}
      key={`${assetId}:${correctsValuationId ?? 'new'}`}
    />
  );
}
