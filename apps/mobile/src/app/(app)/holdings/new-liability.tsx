import { useLocalSearchParams } from 'expo-router';

import { LiabilityCreateScreen } from '@/features/liabilities';

/** The global create action's `Công nợ` target: category picker, then the form. */
export default function NewLiabilityRoute() {
  const { category } = useLocalSearchParams<{ category?: string }>();

  return <LiabilityCreateScreen category={category} />;
}
