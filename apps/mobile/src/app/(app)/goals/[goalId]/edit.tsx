import { useLocalSearchParams } from 'expo-router';

import { GoalEditScreen } from '@/features/goals';

export default function EditGoalRoute() {
  const { goalId } = useLocalSearchParams<{ goalId: string }>();

  return <GoalEditScreen goalId={goalId} key={goalId} />;
}
