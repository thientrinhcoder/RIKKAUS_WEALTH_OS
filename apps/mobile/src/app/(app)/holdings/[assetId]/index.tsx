import { useLocalSearchParams } from 'expo-router';

import { AssetDetailScreen } from '@/features/assets';

/**
 * Opens one asset by id. An id that belongs to another account answers `not-found` exactly like
 * one that never existed, and both show the same non-enumerating message.
 */
export default function AssetRoute() {
  const { assetId } = useLocalSearchParams<{ assetId: string }>();

  return <AssetDetailScreen assetId={assetId} key={assetId} />;
}
