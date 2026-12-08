import { useLocalSearchParams } from 'expo-router';

import { GoalCreateScreen } from '@/features/goals';

/** The global create action's `Mục tiêu` target: the seven templates, then the one goal form. */
export default function NewGoalRoute() {
  const { type } = useLocalSearchParams<{ type?: string }>();

  return <GoalCreateScreen key={type ?? 'picker'} type={type} />;
}
