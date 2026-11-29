import { Slot, usePathname, useRouter } from 'expo-router';

import { AppShell } from '@/components/shell';
import { initialsFor, SessionGate, useSession, useSignOutDialog } from '@/features/identity';

/**
 * Mounts the shell around every primary destination, behind the session gate: without a live
 * session the shell and its content are never rendered. The shell owns navigation chrome; the
 * slot renders whichever destination the router resolved. No domain logic lives here.
 */
export default function AppGroupLayout() {
  return (
    <SessionGate>
      <SignedInShell />
    </SessionGate>
  );
}

/** Mounted only for a live session, so the avatar always has a user to sign out. */
function SignedInShell() {
  const pathname = usePathname();
  const router = useRouter();
  const session = useSession();
  const signOut = useSignOutDialog();

  return (
    <>
      <AppShell
        activeRoute={pathname}
        initials={initialsFor(session.user?.displayName ?? session.user?.email)}
        onCreate={(recordType) => router.push(recordType.route as never)}
        onNavigate={(destination) => router.push(destination.route as never)}
        onPressAvatar={signOut.open}
      >
        <Slot />
      </AppShell>
      {signOut.dialog}
    </>
  );
}
