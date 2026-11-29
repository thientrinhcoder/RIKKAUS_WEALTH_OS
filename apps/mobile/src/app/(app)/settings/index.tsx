import { SettingsHubScreen } from '@/features/settings/settings-hub-screen';
import { useSignOutDialog } from '@/features/identity';

/** Hồ sơ & cài đặt, opened from the top app bar avatar. */
export default function SettingsRoute() {
  const signOut = useSignOutDialog();

  return (
    <>
      <SettingsHubScreen onSignOut={signOut.open} />
      {signOut.dialog}
    </>
  );
}
