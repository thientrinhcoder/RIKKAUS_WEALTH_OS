import { Redirect, Slot, usePathname } from 'expo-router';
import { Platform, View } from 'react-native';

import { AdminShell } from '@/features/admin/admin-shell';
import { useAdminSession } from '@/features/admin/admin-session';
import { useSession } from '@/features/identity';
import { useAppTheme } from '@/ui/theme';

/**
 * The hiding rule for `/admin/**` (feature contract section 3). The portal exists on web only;
 * native sends any deep link to `/`. A signed-in member without `adminPortal` is sent to `/` with
 * no message, before anything admin renders. Everyone else meets the gate until an admin session
 * is live. While the member session is still being restored nothing is drawn, so neither the gate
 * nor the portal can flash for a member.
 */
export default function AdminGroupLayout() {
  const theme = useAppTheme();
  const pathname = usePathname();
  const session = useSession();
  const { admin } = useAdminSession();

  if (Platform.OS !== 'web') return <Redirect href="/" />;

  /** The Google popup's landing page only hands the result back to its opener. */
  if (pathname.startsWith('/admin/auth/callback')) return <Slot />;

  if (session.status === 'restoring') {
    return <View style={{ flex: 1, backgroundColor: theme.colors.background }} />;
  }

  if (session.status === 'signed-in' && session.user?.adminPortal !== true) {
    return <Redirect href="/" />;
  }

  const onGate = pathname === '/admin/sign-in';

  if (!admin) return onGate ? <Slot /> : <Redirect href={'/admin/sign-in' as never} />;

  if (onGate) return <Redirect href={'/admin/members' as never} />;

  return (
    <AdminShell>
      <Slot />
    </AdminShell>
  );
}
