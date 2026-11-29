import { useLocalSearchParams } from 'expo-router';

import { AssetCreateScreen } from '@/features/assets';

/** The global create action's `Tài sản` target: category picker, then the common form. */
export default function NewAssetRoute() {
  const { category } = useLocalSearchParams<{ category?: string }>();

  return <AssetCreateScreen category={category} />;
}
