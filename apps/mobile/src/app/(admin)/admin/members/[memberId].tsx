import { useLocalSearchParams } from 'expo-router';

import { MemberDetailScreen } from '@/features/admin/member-detail-screen';

export default function AdminMemberDetailRoute() {
  const { memberId } = useLocalSearchParams<{ memberId: string }>();

  return <MemberDetailScreen key={memberId} memberId={memberId} />;
}
