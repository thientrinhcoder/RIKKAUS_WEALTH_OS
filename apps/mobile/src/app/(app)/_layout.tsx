import { Slot, usePathname, useRouter } from 'expo-router';
import { View } from 'react-native';

import { AppShell, DESTINATIONS } from '@/components/shell';
import { ImpersonationBanner } from '@/features/admin/impersonation-banner';
import { ImpersonationEndedScreen } from '@/features/admin/impersonation-ended-screen';
import { initialsFor, SessionGate, useSession } from '@/features/identity';
import { useProfileQuery } from '@/features/profile/profile-api';

/**
 * Mounts the shell around every primary destination, behind the session gate: without a live
 * session the shell and its content are never rendered. The shell owns navigation chrome; the
 * slot renders whichever destination the router resolved. No domain logic lives here.
 */
export default function AppGroupLayout() {
  const session = useSession();

  /** A view-as session that ended by itself replaces the member app until acknowledged. */
  if (session.impersonationEnded) return <ImpersonationEndedScreen />;

  return (
    <SessionGate>
      <SignedInShell />
    </SessionGate>
  );
}

/** Top app bar titles for the screens behind the avatar, which are not primary destinations. */
const SETTINGS_TITLES: Record<string, string> = {
  '/settings': 'Hồ sơ & cài đặt',
  '/settings/profile': 'Hồ sơ cá nhân',
  '/settings/exchange-rate': 'Tỷ giá USD/VND',
  '/settings/support-access': 'Lịch sử truy cập hỗ trợ',
};

/** The drill-downs of `Tổng quan` live under this prefix and keep it selected. */
const OVERVIEW_DRILL_DOWN = '/overview';

/**
 * The destination a nested route belongs to, so `/holdings/<id>` keeps `Tài sản & Nợ` selected and
 * titled. The overview route `/` matches only itself and its `/overview/...` drill-downs.
 */
function destinationRouteFor(pathname: string): string {
  if (pathname === OVERVIEW_DRILL_DOWN || pathname.startsWith(`${OVERVIEW_DRILL_DOWN}/`))
    return '/';

  return (
    DESTINATIONS.find(
      (destination) =>
        destination.route !== '/' &&
        (pathname === destination.route || pathname.startsWith(`${destination.route}/`)),
    )?.route ?? pathname
  );
}

/** Mounted only for a live session, so the avatar always belongs to a signed-in user. */
function SignedInShell() {
  const pathname = usePathname();
  const router = useRouter();
  const session = useSession();
  /** The profile is the source of the chosen name, so a rename shows in the avatar at once. */
  const profile = useProfileQuery();

  return (
    <View style={{ flex: 1 }}>
      <ImpersonationBanner />
      <AppShell
        activeRoute={destinationRouteFor(pathname)}
        initials={initialsFor(
          profile.data?.displayName ?? session.user?.displayName ?? session.user?.email,
        )}
        onCreate={(recordType) => router.push(recordType.route as never)}
        onNavigate={(destination) => router.push(destination.route as never)}
        onPressAvatar={() => router.push('/settings' as never)}
        routeTitle={SETTINGS_TITLES[pathname]}
        scrollKey={pathname}
      >
        <Slot />
      </AppShell>
    </View>
  );
}
