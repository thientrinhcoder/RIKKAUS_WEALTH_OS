import { Redirect } from 'expo-router';

import { LoadingState } from '@/components/feedback';
import { useSession } from '@/features/identity';
import { WelcomeScreen } from '@/features/membership/welcome-screen';

/** Nhận lời mời. Only an invited, signed-in member who has not accepted yet ever sees it. */
export default function WelcomeRoute() {
  const session = useSession();

  if (session.status === 'restoring') {
    return <LoadingState accessibilityLabel="Đang kiểm tra phiên đăng nhập" reservedHeight={160} />;
  }

  if (session.status !== 'signed-in') return <Redirect href="/sign-in" />;

  if (session.user?.invitationAccepted !== false || session.impersonation) {
    return <Redirect href="/" />;
  }

  return <WelcomeScreen />;
}
