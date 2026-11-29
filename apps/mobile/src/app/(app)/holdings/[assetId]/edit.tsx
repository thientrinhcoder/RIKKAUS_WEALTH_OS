import { useLocalSearchParams } from 'expo-router';

import { AssetEditScreen } from '@/features/assets';

export default function EditAssetRoute() {
  const { assetId } = useLocalSearchParams<{ assetId: string }>();

  return <AssetEditScreen assetId={assetId} key={assetId} />;
}
