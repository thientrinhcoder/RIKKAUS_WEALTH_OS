import { useLocalSearchParams } from 'expo-router';

import { LiabilityEditScreen } from '@/features/liabilities';

export default function EditLiabilityRoute() {
  const { liabilityId } = useLocalSearchParams<{ liabilityId: string }>();

  return <LiabilityEditScreen key={liabilityId} liabilityId={liabilityId} />;
}
